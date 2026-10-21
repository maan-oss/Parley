import { isCallReaction, type CallEvent, type SealedSignal, type SignalPayload } from "@/lib/protocol";
import type { CallMedia, User } from "@/lib/types";
import type { Key } from "@/lib/i18n";
import { failure, type Failure } from "@/lib/i18n/errors";
import { cameraFacing, cameraVideo, captureForCall, deviceProblem } from "./call-media";

// Browser side of a call: capture the microphone and camera, set up a WebRTC connection
// with the other person, and use the server only to pass setup messages between the two.
// It lives outside React so a call keeps running when the person moves between screens.
//
// Video is one transceiver per call. The camera or a screen share is put onto it with
// replaceTrack, so turning video on, switching to a screen and back needs no renegotiation.

export type CallPhase = "idle" | "outgoing" | "incoming" | "connecting" | "active" | "ended";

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
}

interface CallApi {
  placeCall(otherId: string, media: CallMedia): Promise<{ ok: true; callId?: string; status?: "ringing" | "unavailable" | "busy" } | Failure>;
  answerCall(callId: string, accept: boolean): Promise<{ ok: true } | Failure>;
  hangUp(callId: string): Promise<{ ok: true } | Failure>;
  // The setup signals go to the server sealed (lib/call-signal.ts): `seal` for the other person's devices, `open` for
  // what they sent. `seal` throws when that person can't receive one yet, with the reason as its code.
  signal(callId: string, payload: SealedSignal): Promise<{ ok: true } | Failure>;
  seal(to: string, payload: SignalPayload): Promise<SealedSignal>;
  open(from: string, sealed: SealedSignal): Promise<SignalPayload | null>;
  iceServers(): Promise<RTCIceServer[]>;
}

// "Use less data for calls": the most each side sends. A video picture at this rate is still clear on a phone screen.
const LESS_VIDEO_BPS = 300_000;
const LESS_AUDIO_BPS = 32_000;

const EMPTY: CallView = {
  phase: "idle",
  callId: null,
  other: null,
  media: "voice",
  direction: "out",
  muted: false,
  cameraOff: false,
  cameraOn: false,
  sharing: false,
  screenStream: null,
  facing: "user",
  remoteVideo: false,
  remoteScreen: false,
  startedAt: null,
  endedAt: null,
  localStream: null,
  remoteStream: null,
  endReason: null,
  error: null,
  remoteMuted: false,
  reactions: [],
};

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
};

export class CallController {
  private view: CallView = EMPTY;
  private listeners = new Set<() => void>();
  private pc: RTCPeerConnection | null = null;
  private videoSender: RTCRtpSender | null = null;
  private screenTrack: MediaStreamTrack | null = null;
  private remoteTracks = new Map<string, MediaStreamTrack>();
  private pendingIce: RTCIceCandidateInit[] = [];
  private remoteDescriptionSet = false;
  private ice: RTCIceServer[] | null = null;
  private api: CallApi;
  private disconnectTimer: ReturnType<typeof setTimeout> | null = null;
  // The signals not yet sent, one after another (see send).
  private outbox: Promise<void> = Promise.resolve();
  private lessData = false;

  constructor(api: CallApi) {
    this.api = api;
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

  // ----- Starting, answering, ending -----

  async start(other: User, media: CallMedia): Promise<void> {
    if (this.view.phase !== "idle" && this.view.phase !== "ended") return;
    this.reset();
    this.set({ phase: "outgoing", other, media, direction: "out", endReason: null, error: null, remoteMuted: false, reactions: [] });
    const { stream: local, problem } = await captureForCall(media);
    // Ended while the devices were being opened (a hang-up can't reach the call before it is placed): they are let go.
    if (this.nowPhase() !== "outgoing") {
      local?.getTracks().forEach((t) => t.stop());
      return;
    }
    if (!local) return this.finish("permission", problem ?? undefined);
    // A camera that can't be used leaves a voice call, with the reason on screen.
    this.set({ localStream: local, cameraOn: local.getVideoTracks().length > 0, error: problem });
    const res = await this.api.placeCall(other.id, media);
    if (this.nowPhase() !== "outgoing") {
      // Ended while the call was being placed: the call that went out is taken back, so the other person isn't left ringing.
      if (res.ok && res.callId && res.status !== "unavailable" && res.status !== "busy") void this.api.hangUp(res.callId).catch(() => {});
      return;
    }
    if (!res.ok) return this.finish("failed", res);
    if (res.status === "unavailable") return this.finish("unavailable");
    if (res.status === "busy") return this.finish("busy");
    this.set({ callId: res.callId ?? null });
  }

  async accept(): Promise<void> {
    const { callId, media } = this.view;
    if (!callId || this.view.phase !== "incoming") return;
    const { stream: local, problem } = await captureForCall(media);
    // The caller gave up while the devices were being opened: they are let go.
    if (this.nowPhase() !== "incoming") {
      local?.getTracks().forEach((t) => t.stop());
      return;
    }
    if (!local) {
      await this.api.answerCall(callId, false);
      return this.finish("permission", problem ?? undefined);
    }
    this.set({ localStream: local, cameraOn: local.getVideoTracks().length > 0, phase: "connecting", error: problem });
    try {
      await this.createPeer(callId, false);
    } catch {
      return this.failCall(callId);
    }
    // The call ended while the connection was being prepared (the other person hung up): nothing more is sent.
    if (this.nowPhase() !== "connecting") return;
    const res = await this.api.answerCall(callId, true);
    if (!res.ok) this.finish("failed", res);
  }

  async decline(): Promise<void> {
    const { callId } = this.view;
    if (callId) await this.api.answerCall(callId, false);
    this.finish("declined");
  }

  async hangUp(): Promise<void> {
    const { callId, phase } = this.view;
    if (callId && phase !== "ended") await this.api.hangUp(callId);
    this.finish("hangup");
  }

  toggleMute() {
    const muted = !this.view.muted;
    this.view.localStream?.getAudioTracks().forEach((t) => (t.enabled = !muted));
    this.set({ muted });
    // The other side shows it, sealed like every other signal.
    if (this.view.callId) this.send(this.view.callId, { kind: "mic", muted });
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
    cam.enabled = !cameraOff;
    this.set({ cameraOff, cameraOn: !cameraOff });
    this.announceVideo();
  }

  // Puts the front camera onto the call. Also ends a screen share, since one video slot carries one picture.
  async startCamera(): Promise<void> {
    if (!this.videoSender || this.view.phase === "ended" || this.view.phase === "idle") return;
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: cameraVideo() });
    } catch (err) {
      this.set({ error: deviceProblem("camera", err) });
      return;
    }
    const track = stream.getVideoTracks()[0];
    if (!track) return;
    this.endScreenTrack();
    const old = this.view.localStream;
    old?.getVideoTracks().forEach((t) => {
      old.removeTrack(t);
      t.stop();
    });
    const local = new MediaStream([...(old?.getAudioTracks() ?? []), track]);
    await this.videoSender.replaceTrack(track);
    this.set({ localStream: local, cameraOff: false, cameraOn: true, sharing: false, screenStream: null, facing: "user", error: null });
    this.announceVideo();
  }

  // Swaps the front and back cameras on a phone. The old camera is stopped first, since many phones can't
  // run both at once; if the other one won't start, the first comes back.
  async flipCamera(): Promise<void> {
    const cam = this.view.localStream?.getVideoTracks()[0];
    if (!cam || this.view.sharing || !this.videoSender) return;
    const was = this.view.facing;
    const facing = was === "user" ? "environment" : "user";
    const enabled = cam.enabled;
    cam.stop();
    let now: "user" | "environment" = facing;
    let track = await cameraFacing(facing);
    if (!track) {
      now = was;
      track = await cameraFacing(was);
    }
    if (!track || !this.videoSender) return;
    track.enabled = enabled;
    await this.videoSender.replaceTrack(track);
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
      stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
    } catch (err) {
      // Cancelling the picker is not an error worth showing.
      if ((err as DOMException)?.name !== "NotAllowedError") this.set({ error: failure("calls.screenFailed") });
      return;
    }
    const track = stream.getVideoTracks()[0];
    if (!track) return;
    track.onended = () => {
      if (this.screenTrack === track) void this.stopScreen();
    };
    this.endScreenTrack();
    this.screenTrack = track;
    await this.videoSender.replaceTrack(track);
    this.set({ sharing: true, screenStream: new MediaStream([track]), error: null });
    this.announceVideo();
  }

  // Ends a screen share and goes back to the camera if it is on.
  async stopScreen(): Promise<void> {
    if (!this.view.sharing) return;
    this.endScreenTrack();
    // The camera goes back onto the slot even when it is switched off. Switching it off only disables the
    // track, so switching it on again needs nothing sent.
    const cam = this.view.localStream?.getVideoTracks()[0] ?? null;
    await this.videoSender?.replaceTrack(cam);
    this.set({ sharing: false, screenStream: null, cameraOn: !!cam && !this.view.cameraOff });
    this.announceVideo();
  }

  // Returns the controller to idle once the person has seen how a call ended.
  reset() {
    this.teardown();
    this.set({ ...EMPTY, startedAt: null });
  }

  // ----- Server events -----

  handle(event: CallEvent): void {
    switch (event.kind) {
      case "ring": {
        if (this.view.phase !== "idle" && this.view.phase !== "ended") return;
        this.reset();
        this.set({ phase: "incoming", callId: event.callId, other: event.from, media: event.media, direction: "in", endReason: null, remoteMuted: false, reactions: [] });
        return;
      }
      case "accepted": {
        if (event.callId !== this.view.callId || this.view.phase !== "outgoing") return;
        this.set({ phase: "connecting" });
        void this.createPeer(event.callId, true)
          .then(async () => {
            const pc = this.pc;
            if (!pc) return;
            await this.sendOn(pc);
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);
            await this.capBitrate();
            this.send(event.callId, { kind: "offer", sdp: offer.sdp ?? "" });
          })
          .catch(() => this.failCall(event.callId));
        return;
      }
      case "declined":
        if (event.callId === this.view.callId) this.finish("declined");
        return;
      case "ended":
        if (this.view.callId && event.callId !== this.view.callId) return;
        if (this.view.phase === "idle") return;
        this.finish(event.reason === "missed" ? "missed" : event.reason);
        return;
      case "signal":
        void this.onSealed(event.callId, event.payload);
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
        try {
          sealed = await this.api.seal(to, payload);
        } catch (err) {
          const code = (err as { code?: unknown })?.code;
          return this.failCall(callId, failure((typeof code === "string" ? code : "e2e.badKeys") as Parameters<typeof failure>[0]));
        }
        await this.api.signal(callId, sealed);
      })
      .catch(() => {});
  }

  private async onSealed(callId: string, sealed: SealedSignal) {
    const from = this.view.other?.id;
    if (!from || callId !== this.view.callId) return;
    const payload = await this.api.open(from, sealed);
    if (payload) await this.onSignal(callId, payload);
  }

  private async onSignal(callId: string, payload: SignalPayload) {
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
    if (!this.pc) return;
    const pc = this.pc;
    if (payload.kind === "ice") {
      if (this.remoteDescriptionSet) await pc.addIceCandidate(payload.candidate).catch(() => {});
      else this.pendingIce.push(payload.candidate);
      return;
    }
    if (payload.kind === "offer") {
      await pc.setRemoteDescription({ type: "offer", sdp: payload.sdp });
      await this.sendOn(pc);
      await this.afterRemoteDescription();
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      await this.capBitrate();
      this.send(callId, { kind: "answer", sdp: answer.sdp ?? "" });
      return;
    }
    if (payload.kind === "answer") {
      await pc.setRemoteDescription({ type: "answer", sdp: payload.sdp });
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
    this.ice ??= await this.api.iceServers();
    const pc = new RTCPeerConnection({ iceServers: this.ice });
    this.pc = pc;
    this.remoteDescriptionSet = false;
    this.pendingIce = [];
    this.remoteTracks.clear();
    if (offering) {
      pc.addTransceiver("audio", { direction: "sendrecv" });
      pc.addTransceiver("video", { direction: "sendrecv" });
    }
    pc.ontrack = (event) => {
      this.remoteTracks.set(event.track.id, event.track);
      this.set({ remoteStream: new MediaStream([...this.remoteTracks.values()]) });
    };
    pc.onicecandidate = (event) => {
      if (event.candidate) this.send(callId, { kind: "ice", candidate: event.candidate.toJSON() });
    };
    pc.onconnectionstatechange = () => {
      const state = pc.connectionState;
      if (state === "connected") {
        if (this.disconnectTimer) clearTimeout(this.disconnectTimer);
        this.disconnectTimer = null;
        if (this.view.phase !== "active") this.set({ phase: "active", startedAt: this.view.startedAt ?? Date.now() });
        this.announceVideo();
        // A microphone muted while it rang shows on the other side from the start.
        if (this.view.muted) this.send(callId, { kind: "mic", muted: true });
      } else if (state === "disconnected") {
        this.disconnectTimer = setTimeout(() => {
          if (this.pc === pc && pc.connectionState !== "connected") this.failCall(this.view.callId);
        }, 6000);
      } else if (state === "failed") {
        this.failCall(this.view.callId);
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
      const isAudio = t.receiver.track.kind === "audio";
      if (!isAudio) this.videoSender = t.sender;
      t.direction = "sendrecv";
      await t.sender.replaceTrack(isAudio ? mic : cam);
    }
    await this.capBitrate();
  }

  // Sets the most each sender may send: with "use less data" on, the picture and the sound are capped; otherwise the
  // browser picks, as before.
  private async capBitrate() {
    const pc = this.pc;
    if (!pc) return;
    for (const t of pc.getTransceivers()) {
      const sender = t.sender;
      const max = this.lessData ? (t.receiver.track.kind === "video" ? LESS_VIDEO_BPS : LESS_AUDIO_BPS) : undefined;
      try {
        const params = sender.getParameters();
        if (!params.encodings?.length) continue;
        for (const e of params.encodings) {
          if (max) e.maxBitrate = max;
          else delete e.maxBitrate;
        }
        await sender.setParameters(params);
      } catch {
        // The browser refused the change; the call goes on at its own rate.
      }
    }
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
  }

  // The connection couldn't be made or kept. The call ends here, and the server is told so the other person's side ends too.
  private failCall(callId: string | null | undefined, detail?: CallProblem) {
    if (this.view.phase === "idle" || this.view.phase === "ended") return;
    if (callId) void this.api.hangUp(callId).catch(() => {});
    this.finish("failed", detail);
  }

  private finish(reason: string, detail?: CallProblem) {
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
      endReason: reason,
      error: detail ?? (reason === "permission" ? failure("calls.permission") : null),
      startedAt: this.view.startedAt,
      endedAt: Date.now(),
      callId: this.view.callId,
    });
  }

  private teardown() {
    if (this.disconnectTimer) clearTimeout(this.disconnectTimer);
    this.disconnectTimer = null;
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
    this.remoteTracks.clear();
    this.remoteDescriptionSet = false;
    this.pendingIce = [];
  }
}
