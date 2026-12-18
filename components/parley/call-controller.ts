import { EMPTY_CALL } from "./call-idle";
import { TAB } from "./call-tab";
import { isCallReaction, type CallEvent, type SealedSignal, type SignalPayload } from "@/lib/protocol";
import type { CallMedia, User } from "@/lib/types";
import type { Key } from "@/lib/i18n";
import { failure, type Failure } from "@/lib/i18n/errors";
import { cameraFacing, cameraVideo, captureForCall, deviceProblem, openCamera, openMicOn, preferCodecs, reopenMic, tuned, warmCapture } from "./call-media";
import { devicesReady } from "./permission-store";
import { judgeQuality, sampleStats, setDeviceChoice, type CallQuality, type QualitySample } from "./call-devices";
import { CallCamera, setEffectsChoice, type EffectsChoice } from "./camera-effects";
import { DISPLAY_MEDIA, mixScreenAudio, type ScreenMix } from "./screen-audio";
import { watchNetwork } from "./call-network";
import { ctime } from "@/lib/client-timing";

// Browser side of a call: capture the microphone and camera, set up a WebRTC connection
// with the other person, and use the server only to pass setup messages between the two.
// It lives outside React so a call keeps running when the person moves between screens.
//
// Video is one transceiver per call. The camera or a screen share is put onto it with
// replaceTrack, so turning video on, switching to a screen and back needs no renegotiation.

type CallPhase = "idle" | "outgoing" | "incoming" | "connecting" | "active" | "ended";

// Why something went wrong, kept as its code so the screen shows it in the person's language (errorText).
export type CallProblem = Pick<Failure, "error" | "code" | "vars">;

// A reaction floating up the call screen: who sent it ("me" for this person, "them" for the other person in a one-to-one
// call, or a person's id in a group call), which one (lib/protocol.ts, CALL_REACTIONS), and a number to tell it apart.
export interface CallReaction {
  id: number;
  from: string;
  emoji: string;
}

export interface CallView {
  phase: CallPhase;
  callId: string | null;
  other: User | null;
  media: CallMedia;
  direction: "in" | "out";
  muted: boolean;
  cameraOff: boolean;
  // Our own camera track exists and is on.
  cameraOn: boolean;
  sharing: boolean;
  screenStream: MediaStream | null;
  // Which camera is on: the front one (shown mirrored to its owner) or the back one.
  facing: "user" | "environment";
  // The other person is sending video, and whether that video is their screen.
  remoteVideo: boolean;
  remoteScreen: boolean;
  startedAt: number | null;
  // When it ended, so the ended screen can say how long it lasted.
  endedAt: number | null;
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  endReason: string | null;
  error: CallProblem | null;
  // The other person's microphone is muted; the reactions floating up the screen now.
  remoteMuted: boolean;
  reactions: CallReaction[];
  // The connection dropped and is being made again ("Reconnecting…").
  reconnecting: boolean;
  // A phone call on the mobile network was answered in the Android app (lib/native/call-service.ts): this call waits
  // ("On hold"), with this person's microphone off and the other person's voice silent, until that call is over.
  held: boolean;
  // This person's hand is raised, and the other person's.
  hand: boolean;
  remoteHand: boolean;
  // How good the connection is, read every few seconds once the call is up.
  quality: CallQuality | null;
  // The person called is on another call: it rings for them as a call waiting, and this screen says "In another call".
  calleeBusy: boolean;
  // Another call ringing while this one is on (call waiting). Answering it ends this one.
  waiting: { callId: string; from: User; media: CallMedia } | null;
  // People were added to this call, so it moved to a room of its own (a call link's room): the screen goes there.
  movedTo: string | null;
  // Call filtering: the person being called has this caller say why they're calling first ("screen"), and it's been sent
  // ("sent"). For the person called: why the caller says they're calling (the ring of a screened call), once opened.
  screening: "screen" | "sent" | null;
  reason: string | null;
  // A call this person is in on another tab or device: it can be moved here (moveHere), as WhatsApp's call transfer does.
  elsewhere: { callId: string; other: User; media: CallMedia; since: number } | null;
}

interface CallApi {
  // `tab`: this tab (call-tab.ts), so the person's other tabs and devices can move the call to themselves.
  placeCall(otherId: string, media: CallMedia, tab?: string): Promise<{ ok: true; callId?: string; status?: "ringing" | "waiting" | "unavailable" | "busy" | "screen" } | Failure>;
  screenReason(callId: string, cipher: string): Promise<{ ok: true; status?: string } | Failure>;
  // `answer`: the answer to the offer the caller sent while it rang, sealed for them; it goes with the yes (see accept).
  answerCall(callId: string, accept: boolean, tab?: string, answer?: SealedSignal): Promise<{ ok: true } | Failure>;
  moveCallHere(callId: string, tab: string): Promise<{ ok: true } | Failure>;
  hangUp(callId: string): Promise<{ ok: true } | Failure>;
  // The setup signals go to the server sealed (lib/call-signal.ts): `seal` for the other person's devices, `open` for
  // what they sent. `seal` throws when that person can't receive one yet, with the reason as its code.
  // `listAge`: how old the list of their devices kept on this device may be; 0 asks the server for it (see listAge below).
  signal(callId: string, payload: SealedSignal): Promise<{ ok: true } | Failure>;
  seal(to: string, payload: SignalPayload, listAge?: number): Promise<SealedSignal>;
  // Asks the server for this person's devices now, so the signals that follow are sealed without asking again.
  devices?(userId: string): Promise<boolean>;
  open(from: string, sealed: SealedSignal): Promise<SignalPayload | null>;
  iceServers(): Promise<RTCIceServer[]>;
  addToCall(callId: string, userIds: string[]): Promise<{ ok: true; linkId: string } | Failure>;
}

// "Use less data for calls": the most each side sends. A video picture at this rate is still clear on a phone screen.
const LESS_VIDEO_BPS = 300_000;
const LESS_AUDIO_BPS = 32_000;
const FULL_VIDEO_BPS = 2_500_000;
const FULL_AUDIO_BPS = 64_000;


// The longest reason a screened caller can give.
export const MAX_REASON_CHARS = 300;

// How long a dropped connection is given to come back before the call ends, and how often it is tried again meanwhile.
const RECONNECT_GIVE_UP_MS = 30_000;
// How long one signal is waited on before the next goes (send).
const SIGNAL_WAIT_MS = 6000;
class LineTrouble extends Error {}
function withinMs<T>(work: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new LineTrouble("slow")), ms);
    work.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      (e: unknown) => {
        clearTimeout(timer);
        reject(e);
      },
    );
  });
}
// No answer in time, or the request couldn't be made at all (offline, the line dropped): not a refusal with a reason.
const isLineTrouble = (err: unknown) => err instanceof LineTrouble || err instanceof TypeError || (typeof navigator !== "undefined" && navigator.onLine === false);
// The relay's credentials last twelve hours (lib/server/ice.ts): a page open longer than four asks for fresh ones before a call,
// so the call has at least eight hours before they are refused (a call that needs the relay: most phones on a mobile network).
// Until then a call, made or answered, doesn't wait to ask.
const ICE_FRESH_MS = 4 * 60 * 60_000;

// How long the caller's offer, made while it rings, waits for its addresses before it goes to the other person's phone (most
// networks find theirs well inside half a second; any found later follow it one at a time, so a slow one no longer holds the
// offer back from someone quick to answer), and how long an answer waits for this side's (most were found while it rang).
const EARLY_GATHER_MS = 500;
const ANSWER_GATHER_MS = 300;

// The line of an SDP that names it ("o="): the same offer sent twice has the same one; a fresh offer (an ICE restart) has a new version.
const originOf = (sdp: string | undefined) => (sdp ? /^o=.*$/m.exec(sdp)?.[0] ?? null : null);

// Until the connection has found its addresses, or `ms` has gone by: what it found by then goes inside the offer itself, so
// the other side can reach this one as soon as the offer is in, rather than after a candidate at a time has followed it.
function gathered(pc: RTCPeerConnection, ms: number): Promise<void> {
  if (pc.iceGatheringState === "complete") return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => {
      clearTimeout(timer);
      pc.removeEventListener("icegatheringstatechange", check);
      resolve();
    };
    const check = () => {
      if (pc.iceGatheringState === "complete") done();
    };
    const timer = setTimeout(done, ms);
    pc.addEventListener("icegatheringstatechange", check);
  });
}
const RECONNECT_RETRY_MS = 8000;
// How often the connection's quality is read.
const QUALITY_EVERY_MS = 3000;

// How long a reaction floats up the screen, and the least time between two from this person.
const REACTION_MS = 2600;
const REACT_EVERY_MS = 350;

// How the call ended, as the screen says it (calls.status.ended for anything not listed).
export const END_KEY: Record<string, Key> = {
  hangup: "calls.status.ended",
  missed: "calls.end.noAnswer",
  timeout: "calls.end.noAnswer",
  declined: "calls.end.declined",
  unavailable: "calls.end.unavailable",
  busy: "calls.end.busy",
  failed: "calls.end.failed",
  permission: "calls.end.permission",
  moved: "group-call.end.transferred",
};

// Whether the ICE servers include a relay (TURN), which "Protect IP address in calls" needs.
export function hasRelay(servers: RTCIceServer[]): boolean {
  return servers.some((s) => (Array.isArray(s.urls) ? s.urls : [s.urls]).some((u) => /^turns?:/.test(u)));
}

export class CallController {
  private view: CallView = EMPTY_CALL;
  private listeners = new Set<() => void>();
  private pc: RTCPeerConnection | null = null;
  private videoSender: RTCRtpSender | null = null;
  private screenTrack: MediaStreamTrack | null = null;
  // The shared screen's sound mixed with the microphone, sent in the microphone's place while the screen is shared.
  private screenMix: ScreenMix | null = null;
  private remoteTracks = new Map<string, MediaStreamTrack>();
  private pendingIce: RTCIceCandidateInit[] = [];
  private remoteDescriptionSet = false;
  private ice: RTCIceServer[] | null = null;
  private iceAt = 0;
  private iceAsking: Promise<RTCIceServer[]> | null = null;
  // While the offer is being made ahead: the addresses found go inside it rather than one by one (see warmOffer).
  private holdIce = false;
  // The caller's connection, made and its offer written while the other phone rings, so an answer is met at once.
  private warm: Promise<RTCPeerConnection> | null = null;
  private api: CallApi;
  private disconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private retryTimer: ReturnType<typeof setTimeout> | null = null;
  private qualityTimer: ReturnType<typeof setInterval> | null = null;
  // Stops watching the network under the call (watchNetwork), and when a fresh route was last asked for (freshRoute).
  private unwatchNetwork: (() => void) | null = null;
  private lastFreshRoute = 0;
  // When this side last made a fresh route's offer (restartIce).
  private offeredAt = 0;
  private lastSample: QualitySample | null = null;
  private audioSender: RTCRtpSender | null = null;
  // The camera as the call sends it: with the person's effects on it, when they have any (camera-effects.ts).
  private camera = new CallCamera();
  // The signals not yet sent, one after another (see send).
  private outbox: Promise<void> = Promise.resolve();
  private lessData = false;
  // This side makes the offers: the caller, or the side the call was moved to. It also asks for a fresh route when the
  // connection drops (startReconnecting).
  private offerer = false;
  // While an outgoing call's microphone and camera are opening (it was placed alongside, see start): an answer waits for it.
  private capturing: Promise<void> | null = null;
  // The caller sent its offer while it rang (sendEarly): an answer that took it needs nothing more from this side.
  private earlySent = false;
  // The signals from the other side, opened and taken in one after another in the order they came (inOrder), and answering
  // with the yes in the same line. While it rings, the caller's offer (made ahead) and addresses are taken in but answered
  // only when this person taps Accept (answerHeld). `seen`: a signal handed over again (a tab opening while it rings,
  // connectionBack) is taken once. `answered`: the offer answered (its "o=" line), so the same one is never answered twice.
  private signals: Promise<void> = Promise.resolve();
  private seen = new Set<string>();
  private answered: string | null = null;
  // The person called: the connection, made while it rings (prepareAnswer), so answering doesn't wait for its addresses.
  private ready: Promise<RTCPeerConnection | null> | null = null;
  // Answering, begun at the tap while the call screen comes up (primeAnswer): the microphone opening and the caller's offer
  // being read, which accept then takes over.
  private primed: { callId: string; camera: boolean; capture: ReturnType<typeof captureForCall>; ready: Promise<RTCPeerConnection> } | null = null;
  // When the other person's list of devices was last asked for in this call (0: not yet). The call's signals are sealed with
  // that list rather than asking again for each one (listAge), so none of them waits on a trip to the server.
  private listAt = 0;

  constructor(api: CallApi) {
    this.api = api;
  }

  // "Protect IP address in calls" (Settings → Privacy): the connection goes only through the server's relay, so the other
  // person never sees this person's address. Applies from the next call. Without a relay on the server it can't apply.
  private relayOnly = false;
  setRelayOnly(on: boolean) {
    this.relayOnly = on;
  }

  // Turned on or off from Settings → Storage and data. Applies to the call in progress as well.
  setLessData(on: boolean) {
    this.lessData = on;
    void this.capBitrate();
  }

  getView = (): CallView => this.view;

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  // When this person last sent a reaction, and the count that numbers reactions.
  private reactedAt = 0;
  private reactionSeq = 0;

  private set(patch: Partial<CallView>) {
    this.view = { ...this.view, ...patch };
    for (const fn of this.listeners) fn();
  }

  // The phase as it is now. Read through a method after an await, so the checks see what changed while waiting.
  private nowPhase(): CallView["phase"] {
    return this.view.phase;
  }

  // The relay's address and credentials, asked for once and again when they are getting old.
  private freshIce(): Promise<RTCIceServer[]> {
    if (this.ice && Date.now() - this.iceAt < ICE_FRESH_MS) return Promise.resolve(this.ice);
    this.iceAsking ??= this.api
      .iceServers()
      .then((ice) => {
        this.ice = ice;
        this.iceAt = Date.now();
        return ice;
      })
      .finally(() => (this.iceAsking = null));
    return this.iceAsking;
  }

  // While it rings for the other person: the connection is made and its offer written, with the addresses it finds put
  // inside, so when they answer the offer goes at once.
  private warmOffer(callId: string) {
    if (this.warm || this.pc) return;
    this.holdIce = true;
    const warm = (async () => {
      const pc = await this.createPeer(callId, true);
      await this.sendOn(pc);
      const offer = tuned(await pc.createOffer());
      await pc.setLocalDescription(offer);
      await this.capBitrate();
      return pc;
    })();
    this.warm = warm;
    warm.then((pc) => this.sendEarly(callId, pc, warm)).catch(() => {
      if (this.warm === warm) this.warm = null;
    });
  }

  // While it still rings: the offer goes to the other person's devices now, with the addresses found inside it. Theirs keeps it
  // sealed and answers it the moment they tap Accept, so nothing has to come back here for it first (accept, answerHeld).
  private async sendEarly(callId: string, pc: RTCPeerConnection, warm: Promise<RTCPeerConnection>) {
    await gathered(pc, EARLY_GATHER_MS);
    if (this.warm !== warm || this.pc !== pc || this.view.callId !== callId || this.nowPhase() !== "outgoing") return;
    this.holdIce = false;
    this.earlySent = true;
    this.send(callId, { kind: "offer", sdp: pc.localDescription?.sdp ?? "" });
  }

  // How old the list of the other person's devices may be for this signal: since it was last asked for in this call, or 0 to
  // ask now (the call's first signal, or after the other person moved the call to another device).
  private listAge(): number {
    return this.listAt ? Date.now() - this.listAt + 1000 : 0;
  }

  // The person called, while it rings: the caller's devices are asked for (the answer is sealed with that list), the files the
  // microphone needs are fetched, and the connection is made and finds its addresses. It reaches only Parley's own servers until
  // this person answers: nothing reaches the caller before then.
  private prepareAnswer(callId: string, from: string) {
    const here = () => this.view.callId === callId && (this.nowPhase() === "incoming" || this.nowPhase() === "connecting");
    const asked = Date.now();
    void this.api.devices?.(from).then((ok) => {
      if (ok && here() && !this.listAt) this.listAt = asked;
    });
    warmCapture();
    const ready = (async () => {
      await this.freshIce();
      if (!here() || this.pc) return null;
      const pc = await this.createPeer(callId, false);
      if (here() && this.pc === pc) return pc;
      // Ended meanwhile (or turned down): let go.
      pc.close();
      if (this.pc === pc) this.pc = null;
      return null;
    })().catch(() => null);
    this.ready = ready;
  }

  // Runs after the signals before it have been taken in, and before any after it.
  private inOrder<T>(work: () => Promise<T>): Promise<T> {
    const step = this.signals.then(work);
    this.signals = step.then(
      () => {},
      () => {},
    );
    return step;
  }

  // The connection to answer on: the one made while it rang (with the caller's offer on it, when one came then), or one made now.
  private async answerPeer(callId: string): Promise<RTCPeerConnection> {
    const made = this.ready ? await this.ready : null;
    this.ready = null;
    ctime("call.ready", callId, made ? "made" : "none");
    // Turned down or ended while that was made: no connection is made now.
    if (this.view.callId !== callId || (this.nowPhase() !== "connecting" && this.nowPhase() !== "incoming")) throw new Error("call over");
    return made && made === this.pc && made.signalingState !== "closed" ? made : this.createPeer(callId, false);
  }

  // With the yes, after everything that came while it rang has been taken in: the answer to the caller's offer, when it is on
  // the connection and not answered yet. This person's microphone and camera go on, and the addresses this side found (while it
  // rang) go inside it, so the caller reaches this side as soon as it is in. Sealed for the caller. Nothing when there is no
  // offer yet: the yes then goes alone, and the caller sends its offer (onSignal answers it).
  private answerHeld(pc: RTCPeerConnection, to: string): Promise<SealedSignal | undefined> {
    return this.inOrder(async () => {
      const origin = originOf(pc.remoteDescription?.sdp);
      if (this.pc !== pc || pc.signalingState !== "have-remote-offer" || this.nowPhase() !== "connecting" || this.answered === origin) return undefined;
      this.answered = origin;
      return this.answerNow(pc, to);
    });
  }

  private async answerNow(pc: RTCPeerConnection, to: string): Promise<SealedSignal> {
    await this.sendOn(pc);
    this.holdIce = true;
    const answer = tuned(await pc.createAnswer());
    await pc.setLocalDescription(answer);
    await gathered(pc, ANSWER_GATHER_MS);
    const sdp = pc.localDescription?.sdp ?? answer.sdp ?? "";
    // Addresses found from now on follow one at a time.
    this.holdIce = false;
    const of = originOf(pc.remoteDescription?.sdp) ?? undefined;
    const sealed = this.api.seal(to, { kind: "answer", sdp, of }, this.listAge());
    void this.capBitrate();
    return sealed;
  }

  // ----- Starting, answering, ending -----

  async start(other: User, media: CallMedia): Promise<void> {
    if (this.view.phase !== "idle" && this.view.phase !== "ended") return;
    this.reset();
    this.set({ phase: "outgoing", other, media, direction: "out", endReason: null, error: null, remoteMuted: false, reactions: [] });
    // The relay's credentials come while the microphone opens.
    void this.freshIce().catch(() => {});
    // With the microphone (and camera) already allowed, the call is placed while they open, so the other phone starts ringing
    // a few hundred milliseconds sooner. Its id is taken as soon as it comes, so an answer that beats the devices is not missed
    // (the answer then waits for them, `capturing`). Otherwise (the first call, or a browser that will ask) it is placed once
    // they are open, as before, so nobody's phone rings for a call held up behind a question.
    const early = (await devicesReady(media === "video" ? ["mic", "camera"] : ["mic"])) && this.nowPhase() === "outgoing" ? this.api.placeCall(other.id, media, TAB) : null;
    const takeBack = () =>
      void early?.then((r) => {
        if (r.ok && r.callId && r.status !== "unavailable" && r.status !== "busy") void this.api.hangUp(r.callId).catch(() => {});
      });
    void early?.then((r) => {
      if (r.ok && r.callId && r.status !== "unavailable" && r.status !== "busy" && this.nowPhase() === "outgoing" && !this.view.callId) this.set({ callId: r.callId });
    });
    let devicesOpen!: () => void;
    this.capturing = new Promise<void>((done) => (devicesOpen = done));
    // Still going: ringing, or already answered (the call went out early and was picked up while the devices opened).
    const going = () => this.nowPhase() === "outgoing" || (this.nowPhase() === "connecting" && !!early);
    let sent: MediaStream;
    try {
      const { stream: local, problem, clean } = await captureForCall(media, true, true);
      // Ended while the devices were being opened (a hang-up can't reach the call before it is placed): they are let go.
      if (!going()) {
        local?.getTracks().forEach((t) => t.stop());
        dropClean(clean);
        return takeBack();
      }
      if (!local) {
        takeBack();
        return this.finish("permission", problem ?? undefined);
      }
      sent = await this.withEffects(local);
      if (!going()) {
        sent.getTracks().forEach((t) => t.stop());
        this.camera.stop();
        dropClean(clean);
        return takeBack();
      }
      // A camera that can't be used leaves a voice call, with the reason on screen.
      this.set({ localStream: sent, cameraOn: sent.getVideoTracks().length > 0, error: problem });
      this.takeClean(sent.getAudioTracks()[0], clean);
    } finally {
      devicesOpen();
      this.capturing = null;
    }
    const res = await (early ?? this.api.placeCall(other.id, media, TAB));
    if (this.nowPhase() !== "outgoing") {
      // Answered already, while this side's devices were opening (the answer took it from there).
      if (this.nowPhase() === "connecting" && res.ok && res.callId === this.view.callId) return;
      // Ended while the call was being placed: the call that went out is taken back, so the other person isn't left ringing.
      if (res.ok && res.callId && res.status !== "unavailable" && res.status !== "busy") void this.api.hangUp(res.callId).catch(() => {});
      return;
    }
    if (!res.ok) return this.finish("failed", res);
    if (res.status === "unavailable") return this.finish("unavailable");
    if (res.status === "busy") return this.finish("busy");
    this.set({ callId: res.callId ?? null, calleeBusy: res.status === "waiting", screening: res.status === "screen" ? "screen" : null });
    if (res.callId && res.status !== "screen") this.warmOffer(res.callId);
  }

  // A screened call (the person being called filters unknown callers): says why this person is calling. The words are
  // sealed to the other person's devices; the server can't read them. Then it rings for them.
  async sendReason(text: string): Promise<{ ok: true } | Failure> {
    const { callId, other, phase, screening } = this.view;
    const words = text.replace(/\s+/g, " ").trim().slice(0, MAX_REASON_CHARS);
    if (!callId || !other || phase !== "outgoing" || screening !== "screen") return failure("calls.ended");
    if (!words) return failure("calls.reasonEmpty");
    let sealed: SealedSignal;
    try {
      sealed = await this.api.seal(other.id, { kind: "reason", text: words });
    } catch {
      return failure("calls.mediaFailed");
    }
    const res = await this.api.screenReason(callId, sealed.cipher);
    if (!res.ok) return res;
    // `reason` holds the words sent, for the caller's screen.
    if (this.view.callId === callId) {
      this.set({ screening: "sent", reason: words });
      this.warmOffer(callId);
    }
    return { ok: true };
  }

  // The tap on Accept, before the call screen is up and calls accept: the microphone starts opening and the caller's offer is
  // read now, so accept finds them under way. The ring stays until then.
  primeAnswer(options: { camera?: boolean } = {}) {
    const { callId, media, other } = this.view;
    if (!callId || !other || this.view.phase !== "incoming" || this.primed?.callId === callId) return;
    const camera = options.camera !== false;
    const capture = captureForCall(camera ? media : "voice", true, true);
    const ready = this.answerPeer(callId);
    ready.catch(() => {});
    this.primed = { callId, camera, capture, ready };
  }

  // A primed answer not taken (the call ended, or it was answered another way): its microphone is let go.
  private dropPrimed() {
    const primed = this.primed;
    this.primed = null;
    void primed?.capture.then(({ stream, clean }) => {
      stream?.getTracks().forEach((t) => t.stop());
      dropClean(clean);
    });
  }

  // Noise cancellation, running a moment after the microphone opened (nothing waits for it): its cleaned sound takes the plain
  // microphone's place on the call, muted or not as it is. The plain microphone feeds it from then on, so it is left on.
  private takeClean(raw: MediaStreamTrack | undefined, clean: Promise<MediaStreamTrack> | undefined) {
    if (!raw || !clean) return;
    void clean.then(async (track) => {
      if (track === raw) return;
      const local = this.view.localStream;
      const over = this.view.phase === "idle" || this.view.phase === "ended";
      // The call is over, or that microphone was replaced meanwhile: the cleaning is let go (with the microphone, stopped already).
      if (over || !local || local.getAudioTracks()[0] !== raw) return track.stop();
      track.enabled = raw.enabled;
      raw.enabled = true;
      this.set({ localStream: new MediaStream([track, ...local.getVideoTracks()]) });
      if (this.screenMix) this.screenMix.setMic(track);
      else await this.audioSender?.replaceTrack(track).catch(() => {});
    });
  }

  // Answers the call ringing. `camera: false` answers a video call with this person's camera off, as WhatsApp's
  // "Turn off your video" does: their picture can still be turned on later.
  async accept(options: { camera?: boolean } = {}): Promise<void> {
    const { callId, media, other } = this.view;
    if (!callId || !other || this.view.phase !== "incoming") return;
    // Answered: the ring stops and the call screen says it's connecting at once, while the camera and microphone open
    // (a second or more on a phone), rather than leaving the ring up as though the tap hadn't landed.
    this.set({ phase: "connecting" });
    const still = () => this.nowPhase() === "connecting" && this.view.callId === callId;
    ctime("call.accept", callId);
    // Begun at the tap already (primeAnswer), or begun now: the microphone (and camera) opening, and meanwhile the connection
    // made while it rang, with the caller's offer (sent while it rang) put on it. Nothing goes to the caller until the
    // microphone is open (below): an iPhone plays the other person's voice only once this page is using the microphone, and
    // it changes how the sound is played as the microphone opens, so their voice must come after it.
    const camera = options.camera !== false;
    const primed = this.primed?.callId === callId ? this.primed : null;
    // Begun with the camera wanted the other way: the connection is kept, the camera opened again as wanted now.
    if (primed && primed.camera !== camera) this.dropPrimed();
    this.primed = null;
    const ready = primed?.ready ?? this.answerPeer(callId);
    ready.catch(() => {});
    const { stream: local, problem, clean } = await (primed && primed.camera === camera ? primed.capture : captureForCall(camera ? media : "voice", true, true));
    ctime("call.captured", callId);
    // The caller gave up while the devices were being opened: they are let go.
    if (!still()) {
      local?.getTracks().forEach((t) => t.stop());
      dropClean(clean);
      return;
    }
    if (!local) {
      await this.api.answerCall(callId, false);
      return this.finish("permission", problem ?? undefined);
    }
    const sent = await this.withEffects(local);
    if (!still()) {
      sent.getTracks().forEach((t) => t.stop());
      this.camera.stop();
      dropClean(clean);
      return;
    }
    // A mute pressed while the devices were opening holds.
    sent.getAudioTracks().forEach((t) => (t.enabled = !this.view.muted && !this.view.held));
    this.set({ localStream: sent, cameraOn: sent.getVideoTracks().length > 0, error: problem });
    this.takeClean(sent.getAudioTracks()[0], clean);
    let answer: SealedSignal | undefined;
    try {
      const pc = await ready;
      if (this.nowPhase() !== "connecting") return;
      // The answer goes with the yes: the caller connects as soon as it hears it, with no trip back here for its offer.
      answer = await this.answerHeld(pc, other.id);
      ctime("call.answered", callId, answer ? "offer" : "none");
    } catch (err) {
      const code = (err as { code?: unknown })?.code;
      return this.failCall(callId, typeof code === "string" ? failure(code as Parameters<typeof failure>[0]) : undefined);
    }
    // The call ended while the connection was being prepared (the other person hung up): nothing more is sent.
    if (this.nowPhase() !== "connecting") return;
    this.offerer = false;
    const res = await this.api.answerCall(callId, true, TAB, answer);
    if (!res.ok) this.finish("failed", res);
  }

  // Moves the call this person is in on another tab or device to this one. That one leaves the call quietly; the other person
  // stays on, and their side takes the new connection this tab offers.
  async moveHere(): Promise<void> {
    const away = this.view.elsewhere;
    if (!away || (this.view.phase !== "idle" && this.view.phase !== "ended")) return;
    this.teardown();
    this.set({ ...EMPTY_CALL, phase: "connecting", callId: away.callId, other: away.other, media: away.media, direction: "in", startedAt: away.since, elsewhere: null });
    const still = () => this.nowPhase() === "connecting" && this.view.callId === away.callId;
    const back = () => {
      this.teardown();
      this.set({ ...EMPTY_CALL, elsewhere: away });
    };
    const { stream: local, problem } = await captureForCall(away.media, true);
    if (!still()) {
      local?.getTracks().forEach((t) => t.stop());
      return;
    }
    if (!local) {
      back();
      this.set({ error: problem ?? failure("calls.permission") });
      return;
    }
    const sent = await this.withEffects(local);
    if (!still()) {
      sent.getTracks().forEach((t) => t.stop());
      this.camera.stop();
      return;
    }
    this.set({ localStream: sent, cameraOn: sent.getVideoTracks().length > 0, error: problem });
    this.offerer = true;
    try {
      await this.createPeer(away.callId, true);
    } catch {
      return back();
    }
    const res = await this.api.moveCallHere(away.callId, TAB).catch(() => null);
    if (!still()) return;
    if (!res?.ok) {
      // The call ended meanwhile; or it couldn't move, and it goes on where it was.
      if (res && !res.ok && res.code === "calls.ended") return this.finish("hangup");
      return back();
    }
    const pc = this.pc;
    if (!pc) return;
    try {
      await this.sendOn(pc);
      const offer = tuned(await pc.createOffer());
      await pc.setLocalDescription(offer);
      await this.capBitrate();
      this.send(away.callId, { kind: "offer", sdp: offer.sdp ?? "" });
    } catch {
      this.failCall(away.callId);
    }
  }

  // The other person moved the call to another of their devices: this side drops the old connection, keeps its microphone
  // and camera, and takes the new one, which comes as an offer from there. "Reconnecting…" shows meanwhile.
  private async takeHandoff(callId: string) {
    this.stopReconnecting();
    if (this.qualityTimer) clearInterval(this.qualityTimer);
    this.qualityTimer = null;
    if (this.pc) {
      this.pc.ontrack = null;
      this.pc.onicecandidate = null;
      this.pc.onconnectionstatechange = null;
      this.pc.close();
      this.pc = null;
    }
    this.audioSender = null;
    this.videoSender = null;
    this.offerer = false;
    // The device the call moved to may be new: their list of devices is asked for again before anything is sealed for it.
    this.listAt = 0;
    this.set({ reconnecting: true, remoteStream: null, remoteVideo: false, remoteScreen: false, remoteHand: false });
    try {
      const pc = await this.createPeer(callId, false);
      // Nothing from the other device within the usual wait: the call ends, as a drop that doesn't come back does.
      this.disconnectTimer = setTimeout(() => {
        if (this.pc === pc && pc.connectionState !== "connected") this.failCall(this.view.callId);
      }, RECONNECT_GIVE_UP_MS);
    } catch {
      this.failCall(callId);
    }
  }

  async decline(): Promise<void> {
    const { callId } = this.view;
    if (callId) await this.api.answerCall(callId, false);
    this.finish("declined");
  }

  // Call waiting: answering ends the call that's on and takes the one ringing, as WhatsApp's Answer does.
  async acceptWaiting(options: { camera?: boolean } = {}): Promise<User | null> {
    const waiting = this.view.waiting;
    if (!waiting) return null;
    const { callId, phase } = this.view;
    if (callId && phase !== "ended" && phase !== "idle") await this.api.hangUp(callId).catch(() => {});
    this.teardown();
    this.set({ ...EMPTY_CALL, phase: "incoming", callId: waiting.callId, other: waiting.from, media: waiting.media, direction: "in" });
    await this.accept(options);
    return waiting.from;
  }

  // Adds people to this call, as WhatsApp's add-people button does: the call moves to a room of its own with both people in
  // it (the other person's browser is told to move too), and the people added are rung.
  async addPeople(userIds: string[]): Promise<{ ok: true } | Failure> {
    const { callId, phase } = this.view;
    if (!callId || phase !== "active") return failure("calls.ended");
    const res = await this.api.addToCall(callId, userIds);
    if (!res.ok) return res;
    this.moveTo(res.linkId);
    return { ok: true };
  }

  // The screen has gone to the room the call moved to.
  clearMoved() {
    if (this.view.movedTo) this.set({ movedTo: null });
  }

  // Leaves this connection quietly (no "Call ended"): the call goes on in the room.
  private moveTo(linkId: string) {
    this.teardown();
    this.set({ ...EMPTY_CALL, movedTo: linkId });
  }

  // Call waiting: turns the call ringing down, and this one goes on.
  async declineWaiting(): Promise<void> {
    const waiting = this.view.waiting;
    if (!waiting) return;
    this.set({ waiting: null });
    await this.api.answerCall(waiting.callId, false).catch(() => {});
  }

  // Ended here first, then the server is told. The other way round, the server's own word that the call was over came in
  // while this waited ("missed", for a call nobody had picked up yet), and a call cancelled while it rang flashed up "No
  // answer" before "Call ended".
  async hangUp(): Promise<void> {
    const { callId, phase } = this.view;
    this.finish("hangup");
    if (callId && phase !== "ended") await this.api.hangUp(callId);
  }

  toggleMute() {
    const muted = !this.view.muted;
    const held = this.view.held;
    this.view.localStream?.getAudioTracks().forEach((t) => (t.enabled = !muted && !held));
    this.set({ muted });
    // The other side shows it, sealed like every other signal.
    if (this.view.callId) this.send(this.view.callId, { kind: "mic", muted: muted || held });
  }

  // A phone call on the mobile network took the microphone and the earpiece (the Android app says when), or gave them
  // back. Meanwhile this call waits: nothing is sent from the microphone, the other person's voice is silent here, and
  // they see this person muted. Afterwards the microphone is as the person left it.
  setHeld(held: boolean) {
    const { phase, callId } = this.view;
    if (held === this.view.held || phase === "idle" || phase === "ended") return;
    this.view.localStream?.getAudioTracks().forEach((t) => (t.enabled = !held && !this.view.muted));
    for (const t of this.remoteTracks.values()) if (t.kind === "audio") t.enabled = !held;
    this.set({ held });
    if (callId) this.send(callId, { kind: "mic", muted: held || this.view.muted });
  }

  // Raises this person's hand, or lowers it. The other person sees a hand at the foot of their screen.
  toggleHand() {
    const { callId, phase } = this.view;
    if (!callId || phase !== "active") return;
    const up = !this.view.hand;
    this.set({ hand: up });
    this.send(callId, { kind: "hand", up });
  }

  // Noise cancellation on or off. The microphone is opened again with the new setting, as browsers apply it on opening.
  async setNoise(on: boolean): Promise<void> {
    setDeviceChoice({ noise: on });
    if (this.view.phase === "idle" || this.view.phase === "ended") return;
    const track = await reopenMic();
    if (track) await this.replaceMic(track);
  }

  // Another microphone, picked on a computer.
  async switchMic(deviceId: string): Promise<void> {
    setDeviceChoice({ mic: deviceId });
    if (this.view.phase === "idle" || this.view.phase === "ended") return;
    const track = await reopenMic();
    if (track) await this.replaceMic(track);
  }

  // The speaker key in Chrome on an Android phone: the call's sound moves with the microphone (call-devices.ts), so the
  // microphone for that place is opened for this call, without becoming the person's choice for the next.
  routeMic = async (deviceId: string): Promise<void> => {
    if (this.view.phase === "idle" || this.view.phase === "ended") return;
    const track = await openMicOn(deviceId);
    if (track) await this.replaceMic(track);
  };

  // Another camera, picked on a computer. While the camera is off or a screen is shared, it's used from the next time.
  async switchCamera(deviceId: string): Promise<void> {
    setDeviceChoice({ camera: deviceId });
    const cam = this.view.localStream?.getVideoTracks()[0];
    if (!cam || this.view.sharing || this.view.phase === "idle" || this.view.phase === "ended") return;
    const opened = await openCamera(deviceId, true);
    if (!opened) return;
    const enabled = cam.enabled;
    this.camera.stopCamera(cam);
    const track = await this.camera.wrap(opened);
    track.enabled = enabled;
    await this.videoSender?.replaceTrack(this.sendable(track)).catch(() => {});
    const audio = this.view.localStream?.getAudioTracks() ?? [];
    this.set({ localStream: new MediaStream([...audio, track]), facing: "user" });
  }

  // Changes the video effects (background, appearance, filter), kept for the next call too. The camera's picture
  // changes at once; turning effects on or all off swaps the track sent, without renegotiating.
  async setEffects(patch: Partial<EffectsChoice>): Promise<void> {
    setEffectsChoice(patch);
    await this.applyEffects();
  }

  // Puts the effects as they are now on the camera: after a change, or when "Allow camera effects" is turned on or off.
  async applyEffects(): Promise<void> {
    const cam = this.view.localStream?.getVideoTracks()[0];
    if (!cam || this.view.phase === "idle" || this.view.phase === "ended") return;
    const swap = await this.camera.apply(cam);
    if (!swap || this.view.localStream?.getVideoTracks()[0] !== cam) return swap?.done();
    swap.track.enabled = cam.enabled;
    if (!this.view.sharing) await this.videoSender?.replaceTrack(this.sendable(swap.track)).catch(() => {});
    swap.done();
    const audio = this.view.localStream?.getAudioTracks() ?? [];
    this.set({ localStream: new MediaStream([...audio, swap.track]) });
  }

  // The local stream with the camera as the call sends it (effects on it, when there are any).
  private async withEffects(local: MediaStream): Promise<MediaStream> {
    const cam = local.getVideoTracks()[0];
    if (!cam) return local;
    const out = await this.camera.wrap(cam);
    return out === cam ? local : new MediaStream([...local.getAudioTracks(), out]);
  }

  // Puts a newly opened microphone in place of the old one, keeping the mute as it was.
  private async replaceMic(track: MediaStreamTrack) {
    if (this.view.phase === "idle" || this.view.phase === "ended") {
      track.stop();
      return;
    }
    track.enabled = !this.view.muted && !this.view.held;
    // While a screen is shared with its sound, the new microphone goes into that mix instead.
    if (this.screenMix) this.screenMix.setMic(track);
    else await this.audioSender?.replaceTrack(track).catch(() => {});
    const old = this.view.localStream;
    old?.getAudioTracks().forEach((t) => t.stop());
    this.set({ localStream: new MediaStream([track, ...(old?.getVideoTracks() ?? [])]) });
  }

  // Sends a reaction to the other person, and floats it up this person's own screen.
  react(emoji: string) {
    const { callId, phase } = this.view;
    if (!callId || phase !== "active" || !isCallReaction(emoji)) return;
    const now = Date.now();
    if (now - this.reactedAt < REACT_EVERY_MS) return;
    this.reactedAt = now;
    this.showReaction("me", emoji);
    this.send(callId, { kind: "react", emoji });
  }

  private showReaction(from: string, emoji: string) {
    const reaction: CallReaction = { id: ++this.reactionSeq, from, emoji };
    const callId = this.view.callId;
    this.set({ reactions: [...this.view.reactions.slice(-19), reaction] });
    setTimeout(() => {
      if (this.view.callId === callId) this.set({ reactions: this.view.reactions.filter((r) => r.id !== reaction.id) });
    }, REACTION_MS);
  }

  // With a camera on, this switches it off and on. A voice call has no camera yet, so it turns one on.
  toggleCamera() {
    const cam = this.view.localStream?.getVideoTracks()[0];
    if (!cam || this.view.sharing) {
      void this.startCamera();
      return;
    }
    const cameraOff = !this.view.cameraOff;
    this.set({ cameraOff, cameraOn: !cameraOff });
    this.announceVideo();
    void this.sendCamera(cam, !cameraOff);
  }

  // The camera leaves the call by taking its picture off the connection rather than sending a dark one: until the other
  // side hears it went off, they keep its last picture, not a black frame, and then their screen goes to this person's
  // photo. Off, the camera's track is also disabled, so its light goes out. Turned back on quickly, the later choice wins.
  private async sendCamera(cam: MediaStreamTrack, on: boolean) {
    if (on) {
      cam.enabled = true;
      if (!this.view.sharing) await this.videoSender?.replaceTrack(cam).catch(() => {});
      return;
    }
    if (!this.view.sharing) await this.videoSender?.replaceTrack(null).catch(() => {});
    if (this.view.cameraOff) cam.enabled = false;
  }

  // What goes on the call's video slot for this camera track: nothing while the camera is switched off.
  private sendable(track: MediaStreamTrack | null): MediaStreamTrack | null {
    return this.view.cameraOff ? null : track;
  }

  // Puts the front camera onto the call. Also ends a screen share, since one video slot carries one picture.
  async startCamera(): Promise<void> {
    if (!this.videoSender || this.view.phase === "ended" || this.view.phase === "idle") return;
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: cameraVideo(true) });
    } catch (err) {
      this.set({ error: deviceProblem("camera", err) });
      return;
    }
    const opened = stream.getVideoTracks()[0];
    if (!opened) return;
    this.endScreenTrack();
    const old = this.view.localStream;
    old?.getVideoTracks().forEach((t) => {
      old.removeTrack(t);
      t.stop();
    });
    this.camera.stop();
    const track = await this.camera.wrap(opened);
    const local = new MediaStream([...(old?.getAudioTracks() ?? []), track]);
    if (!this.videoSender) return track.stop();
    await this.videoSender.replaceTrack(track);
    this.set({ localStream: local, cameraOff: false, cameraOn: true, sharing: false, screenStream: null, facing: "user", error: null });
    this.announceVideo();
  }

  // Swaps the front and back cameras on a phone. The old camera is stopped first, since many phones can't
  // run both at once; if the other one won't start, the first comes back.
  // One swap at a time: a second tap while the cameras change over turns it once more after this one (a third cancels
  // that), rather than both opening a camera at once, which leaves the picture frozen on the one that lost.
  private flipping: Promise<void> | null = null;
  private flipAgain = false;
  flipCamera(): Promise<void> {
    if (this.flipping) {
      this.flipAgain = !this.flipAgain;
      return this.flipping;
    }
    this.flipping = this.flipOnce().finally(() => {
      this.flipping = null;
      if (!this.flipAgain) return;
      this.flipAgain = false;
      void this.flipCamera();
    });
    return this.flipping;
  }

  // Works while it rings and connects too, before the connection carries anything: the other camera shows here at once,
  // and goes on the call as it connects (sendOn sends what the local stream holds).
  private async flipOnce(): Promise<void> {
    const cam = this.view.localStream?.getVideoTracks()[0];
    const over = () => this.view.phase === "idle" || this.view.phase === "ended";
    if (!cam || this.view.sharing || over()) return;
    const was = this.view.facing;
    const facing = was === "user" ? "environment" : "user";
    const enabled = cam.enabled;
    this.camera.stopCamera(cam);
    let now: "user" | "environment" = facing;
    let opened = await cameraFacing(facing, true);
    if (!opened) {
      now = was;
      opened = await cameraFacing(was, true);
    }
    // Neither camera would open again (another app took it): said, rather than leaving the last picture standing still.
    if (!opened) return this.set({ error: deviceProblem("camera", { name: "NotReadableError" }) });
    if (over()) return opened.stop();
    const track = await this.camera.wrap(opened);
    track.enabled = enabled;
    if (!this.view.sharing) await this.videoSender?.replaceTrack(this.sendable(track)).catch(() => {});
    // With effects on, the same outgoing track carries on, fed by the new camera: only the mirroring changes.
    if (track === cam) return this.set({ facing: now });
    const audio = this.view.localStream?.getAudioTracks() ?? [];
    this.set({ localStream: new MediaStream([...audio, track]), facing: now });
  }

  // Shares the whole screen, a window or a tab in place of the camera.
  async startScreen(): Promise<void> {
    if (!this.videoSender || this.view.phase !== "active") return;
    if (!navigator.mediaDevices?.getDisplayMedia) {
      this.set({ error: failure("calls.screenUnsupported") });
      return;
    }
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getDisplayMedia(DISPLAY_MEDIA);
    } catch (err) {
      // Cancelling the picker is not an error worth showing.
      if ((err as DOMException)?.name !== "NotAllowedError") this.set({ error: failure("calls.screenFailed") });
      return;
    }
    const track = stream.getVideoTracks()[0];
    // A screen is read, not watched: the browser keeps its letters sharp and drops frames on a slow line, rather than blurring it.
    if (track) {
      try {
        track.contentHint = "detail";
      } catch {
        // Not every browser lets it be set; the screen goes as before.
      }
    }
    if (!track) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    track.onended = () => {
      if (this.screenTrack === track) void this.stopScreen();
    };
    this.endScreenTrack();
    this.screenTrack = track;
    await this.videoSender.replaceTrack(track);
    // The screen's sound, when "Share audio" was ticked, goes with the microphone (screen-audio.ts).
    const mix = mixScreenAudio(this.view.localStream?.getAudioTracks()[0], stream.getAudioTracks()[0]);
    if (mix) {
      this.screenMix = mix;
      await this.audioSender?.replaceTrack(mix.track).catch(() => {});
    }
    this.set({ sharing: true, screenStream: new MediaStream([track]), error: null });
    this.announceVideo();
  }

  // Ends a screen share and goes back to the camera if it is on.
  async stopScreen(): Promise<void> {
    if (!this.view.sharing) return;
    this.endScreenTrack();
    // The camera goes back onto the slot, unless it is switched off: then the slot stays empty until it is turned on.
    const cam = this.view.localStream?.getVideoTracks()[0] ?? null;
    await this.videoSender?.replaceTrack(this.sendable(cam));
    this.set({ sharing: false, screenStream: null, cameraOn: !!cam && !this.view.cameraOff });
    this.announceVideo();
  }

  // Returns the controller to idle once the person has seen how a call ended.
  reset() {
    this.teardown();
    // A call on another device goes on there: it stays offered here.
    this.set({ ...EMPTY_CALL, startedAt: null, elsewhere: this.view.elsewhere });
  }

  // ----- Server events -----

  handle(event: CallEvent): void {
    switch (event.kind) {
      case "ring": {
        if (this.view.phase !== "idle" && this.view.phase !== "ended") {
          // A call coming in while this one is on: call waiting, unless one is waiting already.
          if (event.callId !== this.view.callId && !this.view.waiting && this.view.phase !== "incoming") this.set({ waiting: { callId: event.callId, from: event.from, media: event.media } });
          return;
        }
        this.reset();
        this.set({ phase: "incoming", callId: event.callId, other: event.from, media: event.media, direction: "in", endReason: null, remoteMuted: false, reactions: [], reason: null });
        // Answering is got ready while it rings, with what the caller sends meanwhile (onSealed).
        this.prepareAnswer(event.callId, event.from.id);
        // A screened call: why they're calling, opened on this device.
        if (typeof event.reason === "string") {
          const callId = event.callId;
          void this.api
            .open(event.from.id, { kind: "sealed", cipher: event.reason })
            .then((payload) => {
              if (payload?.kind === "reason" && this.view.callId === callId) this.set({ reason: payload.text });
            })
            .catch(() => {});
        }
        return;
      }
      case "accepted": {
        if (event.callId !== this.view.callId || this.view.phase !== "outgoing") return;
        this.offerer = true;
        this.set({ phase: "connecting" });
        // Answered on the offer that went while it rang: their answer follows straight after this.
        if (event.early && this.earlySent) {
          this.warm = null;
          return;
        }
        const callId = event.callId;
        void (async () => {
          // Answered before this side's microphone was open (the call went out while it opened): the offer carries it.
          if (this.capturing) await this.capturing;
          const warm = this.warm;
          // The offer made while it rang, with the addresses found since inside it; or, without one, made now.
          let pc = warm ? await warm.catch(() => null) : null;
          if (this.view.callId !== callId || this.nowPhase() !== "connecting") return;
          if (!pc || this.pc !== pc || pc.signalingState === "closed") {
            this.holdIce = true;
            pc = await this.createPeer(callId, true);
            await this.sendOn(pc);
            const offer = tuned(await pc.createOffer());
            await pc.setLocalDescription(offer);
            await this.capBitrate();
          }
          await gathered(pc, 250);
          if (this.view.callId !== callId || this.pc !== pc) return;
          this.warm = null;
          this.holdIce = false;
          this.send(callId, { kind: "offer", sdp: pc.localDescription?.sdp ?? "" });
        })().catch(() => this.failCall(callId));
        return;
      }
      case "declined":
        if (event.callId === this.view.callId) this.finish("declined");
        return;
      case "ended":
        if (this.view.elsewhere?.callId === event.callId) this.set({ elsewhere: null });
        // The call waiting stopped ringing (the caller gave up): it goes, and this call carries on.
        if (this.view.waiting?.callId === event.callId) {
          this.set({ waiting: null });
          return;
        }
        if (this.view.callId && event.callId !== this.view.callId) return;
        // Ended here already (hung up, or moved to another device): it keeps the reason it ended with here.
        if (this.view.phase === "idle" || this.view.phase === "ended") return;
        this.finish(event.reason === "missed" ? "missed" : event.reason);
        return;
      case "signal":
        void this.onSealed(event.callId, event.payload);
        return;
      case "upgrade":
        // The other person added people: this call moves to their room.
        if (event.callId === this.view.callId) this.moveTo(event.linkId);
        return;
      case "live": {
        // This tab is the one in the call.
        if (event.tab === TAB) {
          if (this.view.elsewhere?.callId === event.callId) this.set({ elsewhere: null });
          return;
        }
        const away = { callId: event.callId, other: event.with, media: event.media, since: event.since };
        const { phase, callId } = this.view;
        if (callId === event.callId && phase !== "idle" && phase !== "ended") {
          // A tab that didn't say which it is (an older one) can't be told apart from this one: nothing changes here.
          if (event.tab === null) return;
          // Answered on another tab or device: the ring stops here. Moved to another one: this tab leaves the call quietly.
          if (phase === "incoming") {
            this.teardown();
            this.set({ ...EMPTY_CALL, elsewhere: away });
          } else {
            this.finish("moved");
            this.set({ elsewhere: away });
          }
          return;
        }
        this.set({ elsewhere: away });
        return;
      }
      case "handoff":
        if (event.callId !== this.view.callId || (this.view.phase !== "active" && this.view.phase !== "connecting")) return;
        void this.takeHandoff(event.callId);
        return;
    }
  }

  // Signals go out one at a time, in the order they were made, so the other side reads the offer before the candidates
  // that follow it. A signal that can't be sealed ends the call, with the reason.
  private send(callId: string, payload: SignalPayload) {
    const to = this.view.other?.id;
    if (!to) return;
    this.outbox = this.outbox
      .then(async () => {
        if (this.view.callId !== callId || this.view.phase === "ended" || this.view.phase === "idle") return;
        let sealed: SealedSignal;
        const asked = Date.now();
        const listAge = this.listAge();
        try {
          sealed = await withinMs(this.api.seal(to, payload, listAge), SIGNAL_WAIT_MS);
          if (!listAge && this.view.callId === callId) this.listAt ||= asked;
        } catch (err) {
          // The line is bad (no answer in time, or no network): this signal is let go, and the ones after it still go.
          // A call that is up mends itself with fresh offers; failing it here ended a call on a bad line as if the
          // other person's keys were wrong.
          if (isLineTrouble(err) && (this.view.phase === "active" || this.view.phase === "connecting")) return;
          // While it still rings, only the offer sent ahead (sendEarly) and its addresses go, and one that can't be sealed
          // isn't a failed call: a stranger can't seal to someone who silences unknown callers (nothing of theirs is reachable
          // until they answer), and the caller hears it ring as before. The offer goes when they answer, as it did before it
          // was sent ahead, with the addresses held till then.
          if (this.view.callId === callId && this.nowPhase() === "outgoing") {
            this.earlySent = false;
            this.holdIce = true;
            return;
          }
          const code = (err as { code?: unknown })?.code;
          return this.failCall(callId, failure((typeof code === "string" ? code : "e2e.badKeys") as Parameters<typeof failure>[0]));
        }
        // Not waited on past a few seconds: on a bad line a request can hang for a minute, and every signal after it (the
        // fresh route's offer among them) waited behind it.
        await withinMs(this.api.signal(callId, sealed), SIGNAL_WAIT_MS).catch(() => {});
      })
      .catch(() => {});
  }

  private async onSealed(callId: string, sealed: SealedSignal) {
    const from = this.view.other?.id;
    // A tab that has left the call (it moved to another tab or device) doesn't open its signals: on the same device, opening
    // one uses its key up, and the tab the call is in then couldn't.
    if (!from || callId !== this.view.callId || this.view.phase === "ended" || this.view.phase === "idle") return;
    if (this.seen.has(sealed.cipher)) return;
    this.seen.add(sealed.cipher);
    // While it rings: taken in, not answered yet (answerHeld). Every tab ringing on this device opens them; the first to open
    // one uses its key, and a tab answering without the offer gets it again from the caller once it has said yes.
    const ringing = this.view.phase === "incoming";
    return this.inOrder(async () => {
      if (callId !== this.view.callId || this.view.phase === "ended" || this.view.phase === "idle") return;
      const payload = await this.api.open(from, sealed).catch(() => null);
      if (!payload) return;
      ctime("call.opened", callId, payload.kind);
      await this.onSignal(callId, payload, ringing).catch((err: unknown) => {
        // The call ended while this was being taken in (hung up the moment it was answered): its connection was closed under
        // it, and answering on it threw. Nothing is left to do; anything else is still an error.
        if (callId !== this.view.callId || this.nowPhase() === "ended" || this.nowPhase() === "idle") return;
        throw err;
      });
    });
  }

  // `ringing`: it came while the call rang. An offer then is taken in but not answered: it is answered with the yes (answerHeld).
  private async onSignal(callId: string, payload: SignalPayload, ringing = false) {
    if (callId !== this.view.callId) return;
    if (payload.kind === "video") {
      this.set({ remoteVideo: payload.on, remoteScreen: payload.on && payload.screen });
      return;
    }
    if (payload.kind === "mic") {
      this.set({ remoteMuted: payload.muted });
      return;
    }
    if (payload.kind === "react") {
      if (this.view.phase === "active") this.showReaction("them", payload.emoji);
      return;
    }
    if (payload.kind === "hand") {
      this.set({ remoteHand: payload.up });
      return;
    }
    // The connection made while it rings may still be on its way (prepareAnswer).
    if (!this.pc && ringing && this.ready) await this.ready;
    if (!this.pc) return;
    const pc = this.pc;
    if (payload.kind === "restart") {
      // The other side's network changed or its route dropped: the side that made the call makes the fresh route. Over an
      // offer of its own still unanswered after a few seconds too: that offer, or its answer, was lost on the way.
      if (this.offerer && this.view.phase === "active") void this.restartIce(pc, callId, Date.now() - this.offeredAt > 3000);
      return;
    }
    if (payload.kind === "ice") {
      if (this.remoteDescriptionSet) await pc.addIceCandidate(payload.candidate).catch(() => {});
      else this.pendingIce.push(payload.candidate);
      return;
    }
    if (payload.kind === "offer") {
      // The same offer twice (sent while it rang and again after the yes): taken in once, answered once.
      const origin = originOf(payload.sdp);
      if (!(pc.remoteDescription?.type === "offer" && originOf(pc.remoteDescription.sdp) === origin)) {
        await pc.setRemoteDescription(tuned({ type: "offer", sdp: payload.sdp }));
        preferCodecs(pc);
        await this.afterRemoteDescription();
      }
      if (ringing || this.answered === origin || pc.signalingState !== "have-remote-offer") return;
      this.answered = origin;
      await this.sendOn(pc);
      const answer = tuned(await pc.createAnswer());
      await pc.setLocalDescription(answer);
      // The answer goes before the addresses this side finds from now on, which follow it in the same queue.
      this.send(callId, { kind: "answer", sdp: answer.sdp ?? "", of: origin ?? undefined });
      await this.capBitrate();
      return;
    }
    if (payload.kind === "answer") {
      // An answer to an offer this side isn't waiting on (one it already has) is left, and so is one to an older offer
      // than the one out now: on a slow line a fresh route's offer can go before the last one's answer comes, and taking
      // that answer for it left the two sides looking for each other with different keys, "Reconnecting…" for good.
      if (pc.signalingState !== "have-local-offer") return;
      if (payload.of && payload.of !== originOf(pc.localDescription?.sdp)) return;
      await pc.setRemoteDescription(tuned({ type: "answer", sdp: payload.sdp }));
      await this.afterRemoteDescription();
    }
  }

  private async afterRemoteDescription() {
    this.remoteDescriptionSet = true;
    const queued = this.pendingIce.splice(0);
    for (const c of queued) await this.pc?.addIceCandidate(c).catch(() => {});
  }

  // ----- WebRTC plumbing -----

  // The offering side makes the transceivers, audio then video, in the same order on both sides. The answering
  // side takes the ones the offer brings in (see sendOn). Adding its own would leave the offer's video with no
  // sender, so the answer would not send video back.
  private async createPeer(callId: string, offering: boolean) {
    const ice = await this.freshIce();
    const pc = new RTCPeerConnection({ iceServers: ice, iceTransportPolicy: this.relayOnly && hasRelay(ice) ? "relay" : "all", iceCandidatePoolSize: 1 });
    this.pc = pc;
    this.remoteDescriptionSet = false;
    this.pendingIce = [];
    this.remoteTracks.clear();
    if (offering) {
      pc.addTransceiver("audio", { direction: "sendrecv" });
      pc.addTransceiver("video", { direction: "sendrecv" });
      preferCodecs(pc);
    }
    pc.ontrack = (event) => {
      if (this.view.held && event.track.kind === "audio") event.track.enabled = false;
      this.remoteTracks.set(event.track.id, event.track);
      this.set({ remoteStream: new MediaStream([...this.remoteTracks.values()]) });
    };
    pc.onicecandidate = (event) => {
      // Held while the offer is made ahead: what is found goes inside it (see warmOffer).
      if (event.candidate && !(this.holdIce && this.pc === pc)) this.send(callId, { kind: "ice", candidate: event.candidate.toJSON() });
    };
    pc.onconnectionstatechange = () => {
      const state = pc.connectionState;
      if (state === "connected") {
        this.stopReconnecting();
        if (this.view.phase !== "active") this.set({ phase: "active", startedAt: this.view.startedAt ?? Date.now() });
        this.announceVideo();
        // A microphone muted, or a hand raised, before the connection came up shows on the other side from the start.
        if (this.view.muted || this.view.held) this.send(callId, { kind: "mic", muted: true });
        if (this.view.hand) this.send(callId, { kind: "hand", up: true });
        this.watchQuality(pc);
        this.unwatchNetwork ??= watchNetwork(() => this.freshRoute(callId));
      } else if (state === "disconnected" || state === "failed") {
        // Only a call that was up reconnects; one that never connected ends.
        if (this.view.phase !== "active") {
          if (state === "failed") this.failCall(this.view.callId);
          return;
        }
        this.startReconnecting(pc, callId, state === "failed");
      }
    };
    return pc;
  }

  // Puts this person's microphone and camera on the connection's transceivers, and keeps the video sender for
  // switching to a screen share later.
  private async sendOn(pc: RTCPeerConnection) {
    const local = this.view.localStream;
    const cam = local?.getVideoTracks()[0] ?? null;
    const mic = local?.getAudioTracks()[0] ?? null;
    for (const t of pc.getTransceivers()) {
      // The call can end while a track goes on (the caller gave up): a closed connection takes no more.
      if (pc.signalingState === "closed") return;
      const isAudio = t.receiver.track.kind === "audio";
      if (isAudio) this.audioSender = t.sender;
      else this.videoSender = t.sender;
      t.direction = "sendrecv";
      await t.sender.replaceTrack(isAudio ? mic : cam).catch((e: unknown) => {
        if (pc.signalingState !== "closed") throw e;
      });
      // The microphone changed while that went on (noise cancellation came in, takeClean): the one in use now goes on.
      const now = this.view.localStream?.getAudioTracks()[0] ?? null;
      if (isAudio && now !== mic && !isClosed(pc)) await t.sender.replaceTrack(now).catch(() => {});
    }
    if (pc.signalingState === "closed") return;
    await this.capBitrate();
  }

  // Sets the most each sender may send: with "use less data" on, the picture and the sound are capped; otherwise the
  // browser picks, as before.
  private async capBitrate() {
    const pc = this.pc;
    if (!pc) return;
    for (const t of pc.getTransceivers()) {
      const sender = t.sender;
      const video = t.receiver.track.kind === "video";
      // Otherwise a voice gets room for clear, full-band sound and goes ahead of the picture when the line is tight, and the
      // picture may use up to 2.5 Mbps at 30 frames a second (the browser sends less on a slower line by itself).
      const max = this.lessData ? (video ? LESS_VIDEO_BPS : LESS_AUDIO_BPS) : video ? FULL_VIDEO_BPS : FULL_AUDIO_BPS;
      try {
        const params = sender.getParameters();
        if (!params.encodings?.length) continue;
        for (const e of params.encodings) {
          e.maxBitrate = max;
          if (video) e.maxFramerate = 30;
          e.priority = video ? "medium" : "high";
          e.networkPriority = video ? "medium" : "high";
        }
        // A browser that doesn't know the priorities refuses the whole change; it gets the rates without them.
        await sender.setParameters(params).catch(() => {
          for (const e of params.encodings) {
            delete e.priority;
            delete e.networkPriority;
          }
          return sender.setParameters(params);
        });
      } catch {
        // The browser refused the change; the call goes on at its own rate.
      }
    }
  }

  // The connection dropped mid-call. The screen says "Reconnecting…" while the side that made the call asks for a fresh
  // route (an ICE restart), now and then again every few seconds; the network may come back on its own too. If nothing
  // has come back after half a minute, the call ends.
  private startReconnecting(pc: RTCPeerConnection, callId: string, failed: boolean) {
    if (!this.view.reconnecting) this.set({ reconnecting: true });
    this.disconnectTimer ??= setTimeout(() => {
      if (this.pc === pc && pc.connectionState !== "connected") this.failCall(this.view.callId);
    }, RECONNECT_GIVE_UP_MS);
    if (this.retryTimer) return;
    const restart = async () => {
      this.retryTimer = null;
      if (this.pc !== pc || pc.connectionState === "connected" || this.view.callId !== callId) return;
      // The side that made the call makes the fresh route; the other side asks it to, as it may not have noticed yet (only
      // one side's network may have changed, and the other hears silence for several seconds before it calls it a drop).
      if (this.offerer) await this.restartIce(pc, callId, true);
      else this.send(callId, { kind: "restart" });
      this.retryTimer = setTimeout(() => void restart(), RECONNECT_RETRY_MS);
    };
    // A short wait first: most drops (a Wi-Fi blip) come back by themselves.
    this.retryTimer = setTimeout(() => void restart(), failed ? 0 : 1500);
  }

  // The network under the call changed (call-network.ts): a fresh route now, rather than after the seconds of silence it
  // takes the browser to call the old one lost. At most one every two seconds (a phone can report a change twice).
  private freshRoute(callId: string) {
    const pc = this.pc;
    if (!pc || this.view.callId !== callId || this.view.phase !== "active") return;
    if (Date.now() - this.lastFreshRoute < 2000) return;
    this.lastFreshRoute = Date.now();
    if (this.offerer) void this.restartIce(pc, callId);
    else this.send(callId, { kind: "restart" });
  }

  // An ICE restart: a new offer with fresh credentials, so both sides look for a route again (over whatever network each is
  // on now) while the old one, if it still works, carries the call meanwhile. Not over an offer still waiting for its
  // answer, unless the call has already dropped (`dropped`: that answer may be the one that got lost).
  private async restartIce(pc: RTCPeerConnection, callId: string, dropped = false) {
    if (this.pc !== pc || this.view.callId !== callId) return;
    if (!dropped && pc.signalingState !== "stable") return;
    try {
      const offer = tuned(await pc.createOffer({ iceRestart: true }));
      await pc.setLocalDescription(offer);
      this.offeredAt = Date.now();
      this.send(callId, { kind: "offer", sdp: offer.sdp ?? "" });
    } catch {
      // The browser couldn't make a new offer just now; the next try may.
    }
  }

  private stopReconnecting() {
    if (this.disconnectTimer) clearTimeout(this.disconnectTimer);
    if (this.retryTimer) clearTimeout(this.retryTimer);
    this.disconnectTimer = null;
    this.retryTimer = null;
    if (this.view.reconnecting) this.set({ reconnecting: false });
  }

  // Reads how good the connection is every few seconds while the call is up.
  private watchQuality(pc: RTCPeerConnection) {
    if (this.qualityTimer) return;
    this.lastSample = null;
    const read = async () => {
      if (this.pc !== pc) return;
      try {
        const sample = sampleStats([await pc.getStats()]);
        const quality = judgeQuality(sample, this.lastSample);
        this.lastSample = sample;
        if (quality !== this.view.quality) this.set({ quality });
      } catch {
        // No reading this time.
      }
    };
    void read();
    this.qualityTimer = setInterval(() => void read(), QUALITY_EVERY_MS);
  }

  // Tells the other side what this person is sending, so their screen shows the right picture.
  private announceVideo() {
    const { callId, sharing, localStream, cameraOff } = this.view;
    if (!callId || !this.pc) return;
    const on = sharing || (!!localStream?.getVideoTracks()[0] && !cameraOff);
    this.send(callId, { kind: "video", on, screen: sharing });
  }

  private endScreenTrack() {
    const track = this.screenTrack;
    this.screenTrack = null;
    track?.stop();
    // The microphone goes back on its own.
    const mix = this.screenMix;
    this.screenMix = null;
    if (mix) {
      mix.stop();
      void this.audioSender?.replaceTrack(this.view.localStream?.getAudioTracks()[0] ?? null).catch(() => {});
    }
  }

  // The connection couldn't be made or kept. The call ends here, and the server is told so the other person's side ends too.
  private failCall(callId: string | null | undefined, detail?: CallProblem) {
    if (this.view.phase === "idle" || this.view.phase === "ended") return;
    if (callId) void this.api.hangUp(callId).catch(() => {});
    this.finish("failed", detail);
  }

  private finish(reason: string, detail?: CallProblem) {
    // A call waiting when this one ends goes on ringing, as a call coming in.
    const waiting = this.view.waiting;
    this.teardown();
    this.set({
      phase: "ended",
      localStream: null,
      remoteStream: null,
      screenStream: null,
      sharing: false,
      cameraOn: false,
      remoteVideo: false,
      remoteScreen: false,
      remoteMuted: false,
      reactions: [],
      reconnecting: false,
      held: false,
      hand: false,
      remoteHand: false,
      quality: null,
      waiting: null,
      endReason: reason,
      error: detail ?? (reason === "permission" ? failure("calls.permission") : null),
      startedAt: this.view.startedAt,
      endedAt: Date.now(),
      callId: this.view.callId,
    });
    if (waiting) this.set({ ...EMPTY_CALL, phase: "incoming", callId: waiting.callId, other: waiting.from, media: waiting.media, direction: "in" });
  }

  private teardown() {
    if (this.disconnectTimer) clearTimeout(this.disconnectTimer);
    if (this.retryTimer) clearTimeout(this.retryTimer);
    if (this.qualityTimer) clearInterval(this.qualityTimer);
    this.unwatchNetwork?.();
    this.unwatchNetwork = null;
    this.disconnectTimer = null;
    this.retryTimer = null;
    this.qualityTimer = null;
    this.lastSample = null;
    this.audioSender = null;
    if (this.pc) {
      this.pc.ontrack = null;
      this.pc.onicecandidate = null;
      this.pc.onconnectionstatechange = null;
      this.pc.close();
      this.pc = null;
    }
    this.videoSender = null;
    this.endScreenTrack();
    this.view.localStream?.getTracks().forEach((t) => t.stop());
    this.camera.stop();
    this.remoteTracks.clear();
    this.remoteDescriptionSet = false;
    this.pendingIce = [];
    this.holdIce = false;
    this.warm = null;
    this.earlySent = false;
    this.signals = Promise.resolve();
    this.seen.clear();
    this.answered = null;
    this.ready = null;
    this.listAt = 0;
    if (this.primed) this.dropPrimed();
  }
}

// Read through a call, so a check made after an await sees the connection as it is now.
const isClosed = (pc: RTCPeerConnection) => pc.signalingState === "closed";

// Cleaned sound from noise cancellation that won't be used (the call ended while the microphone opened): let go.
function dropClean(clean: Promise<MediaStreamTrack> | undefined) {
  void clean?.then((t) => t.stop()).catch(() => {});
}
