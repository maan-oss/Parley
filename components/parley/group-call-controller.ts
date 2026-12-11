import { TAB } from "./call-tab";
import { EMPTY_GROUP } from "./call-idle";
import type { Device, types as ms } from "mediasoup-client";
import { isCallReaction, type CallMode, type GroupEvent } from "@/lib/protocol";
import type { CallMedia, Id, User } from "@/lib/types";
import type { Key } from "@/lib/i18n";
import { failure, type Failure } from "@/lib/i18n/errors";
import { ctime } from "@/lib/client-timing";
import type { CallProblem, CallReaction } from "./call-controller";
import { cameraFacing, cameraVideo, captureForCall, deviceProblem, openCamera, reopenMic } from "./call-media";
import { devicesReady } from "./permission-store";
import { CallCamera, setEffectsChoice, type EffectsChoice } from "./camera-effects";
import { judgeQuality, sampleStats, setDeviceChoice, type CallQuality, type QualitySample } from "./call-devices";
import { MeshCall } from "./group-call-mesh";
import { watchNetwork } from "./call-network";
import { frameCryptoSupported, fromBase64, newFrameKey, openCallKey, sealCallKey, sealCallKeyFor, toBase64, type CallKeyMessage } from "@/lib/call-keys";
import { LESS_LAYER_BPS, VIDEO_LAYERS, layerFor, layerForTile, type TileSize } from "./video-layers";
import { DISPLAY_MEDIA, mixScreenAudio, type ScreenMix } from "./screen-audio";

// "Use less data for calls": the most the microphone sends. The same limit as the one-to-one calls (call-controller.ts).
const LESS_AUDIO_BPS = 32_000;
// The least time between asks for the same person's key (see onWorkerMessage).
const ASK_EVERY_MS = 1500;

// A track with nothing in it: silence for the microphone, black for the camera. It is only ever a producer's first track,
// before the real one takes its place.
function blankTrack(kind: "audio" | "video"): { track: MediaStreamTrack; stop: () => void } {
  if (kind === "audio") {
    const ctx = new AudioContext();
    const track = ctx.createMediaStreamDestination().stream.getAudioTracks()[0] as MediaStreamTrack;
    return {
      track,
      stop: () => {
        track.stop();
        void ctx.close();
      },
    };
  }
  const canvas = document.createElement("canvas");
  canvas.width = 2;
  canvas.height = 2;
  canvas.getContext("2d")?.fillRect(0, 0, 2, 2);
  const track = canvas.captureStream(1).getVideoTracks()[0] as MediaStreamTrack;
  return { track, stop: () => track.stop() };
}

// A video or sound received from someone in the call. For a video: the layer wanted of it (-1 none), the last one the media
// server took, and whether an ask is on its way.
interface Incoming {
  userId: Id;
  consumer: ms.Consumer;
  want?: number;
  sent?: number;
  asking?: boolean;
}

// Browser side of a group call, and of a call link's room. Each person sends their microphone and camera (or screen)
// to the media server once, and receives everyone else's from it: a mediasoup selective forwarding unit
// (lib/server/sfu.ts). So each browser has two connections to the server, one to send and one to receive. The
// server says when a track starts or stops (the "producer" events), and tells a new person who is already sending.
// Who is in the call comes from lib/server/calls.ts. The media travels browser to server, encrypted with DTLS-SRTP.
// The camera and a screen share take turns on one video producer (replaceTrack), so switching between them needs
// no new announcement.

type GroupPhase = "idle" | "incoming" | "live" | "ended";

export interface GroupPeer {
  id: Id;
  video: boolean;
  screen: boolean;
  stream: MediaStream | null;
  connected: boolean;
  failed: boolean;
  // Their microphone is muted, and their hand is raised.
  muted: boolean;
  hand: boolean;
  // When their hand went up, as this browser orders the hands: the time it arrived, or for someone who raised it before this
  // person joined, when they say it went up. Hands are listed oldest first, so the next to speak is first.
  handAt?: number;
  // When they last unmuted themselves: as in WhatsApp, nobody can mute them again for half a minute after.
  unmutedAt?: number;
}

// A short line over the call: someone joined or left, raised a hand, muted this person, or (an admin, in a voice chat) put
// this person's hand down.
export interface CallNotice {
  id: number;
  kind: "joined" | "left" | "hand" | "mutedYou" | "loweredYou";
  userId: Id;
}

// The raised hands in the order they went up: the first is the next to speak.
export function handQueue(peers: GroupPeer[]): GroupPeer[] {
  return peers.filter((p) => p.hand).sort((a, b) => (a.handAt ?? 0) - (b.handAt ?? 0));
}

export interface GroupLive {
  callId: Id;
  count: number;
  media: CallMedia;
  // Who is in it, when the server said (for "Join here" on another device).
  members?: Id[];
  // The group's voice chat: it rang no one, and the group joins it from the chat.
  voiceChat?: boolean;
}


export interface GroupView {
  phase: GroupPhase;
  // A call in a group, or in a call link's room (which belongs to no chat).
  room: "chat" | "link";
  callId: Id | null;
  // The group's chat id, or the call link's id.
  chatId: Id | null;
  chatName: string;
  chatHue: number;
  media: CallMedia;
  // Who rang, and who is in the call already, while the incoming card is up.
  from: User | null;
  ringIn: Id[];
  startedAt: number | null;
  // When it ended here, so the ended screen can say how long it lasted.
  endedAt: number | null;
  muted: boolean;
  cameraOn: boolean;
  sharing: boolean;
  localStream: MediaStream | null;
  screenStream: MediaStream | null;
  peers: GroupPeer[];
  // Group calls going on now, by chat, for the banner and the join button.
  live: Record<Id, GroupLive>;
  endReason: string | null;
  error: CallProblem | null;
  // This person's hand is raised; the reactions floating over the tiles now ("me" for this person's own); the notices up.
  hand: boolean;
  reactions: CallReaction[];
  notices: CallNotice[];
  // The connection to the call dropped and is coming back; how good it is, read every few seconds.
  reconnecting: boolean;
  quality: CallQuality | null;
  // A phone call on the mobile network has this call waiting ("On hold", see setHeld).
  held: boolean;
  // How many times this person has muted each of the others in this call. WhatsApp allows three.
  muteCounts: Record<Id, number>;
  // A call link that needs approval. For its maker: the people waiting to be let in, oldest first. For someone else: they
  // are waiting to be let in, or were turned away. And who took this person out of the call, once someone did.
  lobby: Id[];
  admission: "waiting" | "denied" | null;
  removedBy: Id | null;
  // Which way the camera faces on a phone (switch camera).
  facing: "user" | "environment";
  // This is the group's voice chat (voice-chat.tsx), not a call that rang.
  voiceChat: boolean;
  // When this person's own hand went up (null while it's down).
  handAt: number | null;
  // Joined to listen: the microphone hasn't been opened at all, and opens only when the person unmutes.
  listening: boolean;
  // An admin of the group asked this person to speak (voice chats): who, until they answer.
  speakAsk: Id | null;
  // A call link's room its maker locked: nobody new can come in.
  locked: boolean;
}

type Res = { ok: true } | Failure;
type Joined = { ok: true; callId: string; mode: CallMode; participants: { userId: string; video: boolean; screen: boolean; muted: boolean }[] } | Failure;

// The server's side of a call, as the browser calls it. The media server's parameters are passed through as
// they came (`unknown` here); mediasoup-client's types are applied where they're read.
interface GroupApi {
  // `plain` is true for a browser that can't encrypt media through the media server: the call then runs in mesh mode.
  startGroupCall(
    chatId: Id,
    media: CallMedia,
    plain: boolean,
    ring?: Id[],
    tab?: string,
    kind?: "voiceChat",
  ): Promise<
    | { ok: true; callId: string; status: "ringing" }
    | { ok: true; callId: string; status: "joined"; mode: CallMode; participants: { userId: Id; video: boolean; screen: boolean; muted: boolean }[] }
    | Failure
  >;
  // `tab`: this tab's id (TAB), so joining from another tab or device moves the call there.
  joinGroupCall(callId: Id, plain: boolean, tab?: string): Promise<Joined>;
  joinCallLink(linkId: Id, plain: boolean, tab?: string): Promise<Joined>;
  leaveGroupCall(callId: Id): Promise<Res>;
  groupState(callId: Id, video: boolean, screen: boolean, muted: boolean): Promise<Res>;
  // Rings someone in the group who isn't in the call yet.
  groupRing(callId: Id, userId: Id): Promise<Res>;
  groupMediaRoom(callId: Id): Promise<{ ok: true; rtpCapabilities: unknown; producers: { producerId: Id; userId: Id; kind: string }[]; members: { userId: Id; video: boolean; screen: boolean; muted: boolean }[] } | Failure>;
  groupMediaTransport(callId: Id, direction: "send" | "recv"): Promise<{ ok: true; id: Id; iceParameters: unknown; iceCandidates: unknown; dtlsParameters: unknown } | Failure>;
  groupMediaConnect(callId: Id, direction: "send" | "recv", dtlsParameters: unknown): Promise<Res>;
  groupMediaRestartIce(callId: Id, direction: "send" | "recv"): Promise<{ ok: true; iceParameters: unknown } | Failure>;
  groupMediaProduce(callId: Id, track: "audio" | "video", rtpParameters: unknown): Promise<{ ok: true; id: Id } | Failure>;
  groupMediaConsume(callId: Id, producerIds: Id[], rtpCapabilities: unknown): Promise<{ ok: true; consumers: ({ id: Id; producerId: Id; kind: string; rtpParameters: unknown } | null)[] } | Failure>;
  // Chooses which simulcast layer of one incoming video is sent (0 smallest, 2 largest). See applyLayers.
  groupMediaLayer(callId: Id, consumerId: Id, layer: number): Promise<{ ok: true } | Failure>;
  // Sends a sealed frame-encryption key (or a request for one) to people in the call, one message for all of them.
  sendKey(callId: Id, to: Id[], cipher: string): Promise<Res>;
  // Sends a sealed WebRTC offer or answer to one person in a mesh call (group-call-mesh.ts).
  sendSignal(callId: Id, to: Id, cipher: string): Promise<Res>;
  iceServers(): Promise<RTCIceServer[]>;
  // A call link's waiting room and its maker's controls (lib/server/calls.ts).
  answerJoinRequest(linkId: Id, userId: Id, allow: boolean): Promise<Res>;
  cancelJoinRequest(linkId: Id): Promise<Res>;
  setLinkApproval(linkId: Id, on: boolean): Promise<Res>;
  removeFromCall(callId: Id, userId: Id, block: boolean): Promise<Res>;
  admitAllWaiting(linkId: Id): Promise<Res>;
  lockCallRoom(linkId: Id, on: boolean): Promise<Res>;
}

// How a group call (or a call link's room) ended, as the screen says it. Anything else shows the error that
// ended it, or calls.status.ended.
export const GROUP_END_KEY: Record<string, Key> = {
  hangup: "calls.status.ended",
  timeout: "group-call.end.timeout",
  permission: "group-call.end.permission",
  revoked: "group-call.end.revoked",
  expired: "group-call.end.expired",
  lobbyClosed: "group-call.end.lobbyClosed",
  transferred: "group-call.end.transferred",
};


// How long a reaction floats over a tile, and a notice stays at the top of the call.
const REACTION_MS = 2600;
const NOTICE_MS = 3600;
// WhatsApp's limits on muting someone else: three times in a call, and not within half a minute of them unmuting.
export const MUTE_LIMIT = 3;
export const MUTE_AGAIN_MS = 30_000;
// How often the connection's quality is read.
const QUALITY_EVERY_MS = 3000;
// How often a call on the media server is checked against the server (resync), in case an event was lost on the way: a phone's
// connection dropping for a moment loses whatever was sent meanwhile (someone joining, the voice they started sending, a key).
const RESYNC_EVERY_MS = 8000;
// A media server transport whose route dropped asks for a fresh one (mendTransport) after this long, unless it comes back by
// itself first (a Wi-Fi blip), and again this often while it stays down.
const MEND_AFTER_MS = 1500;
const MEND_EVERY_MS = 5000;
// A route to the media server down this long, through every fresh try, ends the call, as a one-to-one call's does
// (call-controller.ts RECONNECT_GIVE_UP_MS), rather than leaving "Reconnecting…" up for good.
const MEND_GIVE_UP_MS = 40_000;

// Whether this person may mute someone now (see MUTE_LIMIT and MUTE_AGAIN_MS). An admin of a group's voice chat keeps it in
// order, so the limits don't hold them back (`admin`).
export function canMuteNow(view: GroupView, peer: GroupPeer, now: number, admin = false): boolean {
  if (peer.muted) return false;
  if (admin) return true;
  if ((view.muteCounts[peer.id] ?? 0) >= MUTE_LIMIT) return false;
  return !peer.unmutedAt || now - peer.unmutedAt >= MUTE_AGAIN_MS;
}
// The least time between two reactions from this person, so a held-down tap can't flood the call.
const REACT_EVERY_MS = 350;

export class GroupCallController {
  private view: GroupView = EMPTY_GROUP;
  private listeners = new Set<() => void>();
  private api: GroupApi;
  private ice: RTCIceServer[] | null = null;
  // Changes whenever this call's media is torn down, so a setup still waiting on the server can see it's no longer wanted.
  private session = 0;
  private device: Device | null = null;
  private sendT: ms.Transport | null = null;
  private recvT: ms.Transport | null = null;
  private videoP: ms.Producer | null = null;
  private audioP: ms.Producer | null = null;
  // "Use less data for calls": the most each of this person's producers sends (see setLessData).
  private lessData = false;
  // When this person last sent a reaction, and the count that numbers reactions and notices.
  private reactedAt = 0;
  private seq = 0;
  // The remote producers received, by producer id, with the person who sent each. For a video: the layer this person wants
  // of it (-1 none), the last one the media server took, and whether an ask is on its way (see askLayer).
  private consumers = new Map<Id, Incoming>();
  // The call link whose join is on its way to the server, if any (see joinLinkRoom).
  private joinInFlight: Id | null = null;
  // How each person's tile shows their picture, reported by the call screen (setTile). Picks the layer each video is sent at.
  private tiles = new Map<Id, TileSize>();
  // The largest layer of this person's own video anyone receives, as the media server last said (the "layers" event). The
  // larger ones are switched off. Until it says, all are on.
  private videoTop: { producerId: Id; top: number } | null = null;
  // Changes to the senders' settings go one at a time: each one starts from the settings the last one left.
  private tuning: Promise<void> = Promise.resolve();
  // Producer ids being received (or received), so an announcement and the room's list don't both start one.
  private seen = new Set<Id>();
  // Resolves once this session's transports are up. Announcements that come earlier wait for it.
  private mediaReady: Promise<void> | null = null;
  private markMediaReady: (() => void) | null = null;
  // Camera and screen changes go out one at a time, so two at once can't make two video producers.
  private videoChain: Promise<void> = Promise.resolve();
  private screenTrack: MediaStreamTrack | null = null;
  // The shared screen's sound mixed with the microphone, sent in the microphone's place while the screen is shared.
  private screenMix: ScreenMix | null = null;
  // Frame encryption (public/call-frames.mjs): the worker that encrypts and decrypts this call's media, this person's
  // own key, and when each person was last asked for their key.
  private worker: Worker | null = null;
  private ownKey: { keyId: number; raw: Uint8Array } | null = null;
  private askedAt = new Map<Id, number>();
  // Producers announced but not yet asked for, and the loop that asks for them (see wantReceive).
  private pendingReceive: { producerId: Id; userId: Id }[] = [];
  private receiving: Promise<void> | null = null;
  // How this call's media travels: "sfu" through the media server, or "mesh" directly between the people in it
  // (group-call-mesh.ts). A browser that can't encrypt through the media server makes the call mesh for everyone in it.
  private mode: CallMode = "sfu";
  private mesh: MeshCall | null = null;
  // The camera as the call sends it: with the person's effects on it, when they have any (camera-effects.ts).
  private camera = new CallCamera();
  // Reads how good the connection is, while the call is live.
  private qualityTimer: ReturnType<typeof setInterval> | null = null;
  // The check against the server every RESYNC_EVERY_MS, and whether one is on its way.
  private syncTimer: ReturnType<typeof setInterval> | null = null;
  private syncing = false;
  // A fresh route being asked for each of this person's transports (mendTransport), and the watch on the network under the
  // call (watchNetwork), with when it last asked.
  private mending = new Map<"send" | "recv", ReturnType<typeof setTimeout>>();
  // Each transport's own drop (since when), so one coming back doesn't clear "Reconnecting…" while the other is still down.
  private down = new Map<"send" | "recv", number>();
  private giveUpTimer: ReturnType<typeof setTimeout> | null = null;
  private unwatchNetwork: (() => void) | null = null;
  private lastFreshRoute = 0;
  private lastSample: QualitySample | null = null;
  // The group's admins, as the voice chat's dock last said (setAdmins): only their "speak" and "lower" asks are taken.
  private admins = new Set<Id>();
  // A listener's microphone being opened, so two taps don't open two.
  private opening: Promise<void> | null = null;

  constructor(api: GroupApi) {
    this.api = api;
  }

  // The admins of the group whose voice chat this is. Kept as a setting, so it costs nothing before a call.
  setAdmins(ids: Id[]) {
    this.admins = new Set(ids);
  }

  // "Protect IP address in calls" (Settings → Privacy): a mesh call's direct connections go only through the server's
  // relay. Calls through the media server never show this person's address to the others anyway.
  private relayOnly = false;
  setRelayOnly(on: boolean) {
    this.relayOnly = on;
  }

  // Turned on or off from Settings → Storage and data. The producers in the call take the new limit at once.
  setLessData(on: boolean) {
    this.lessData = on;
    for (const p of [this.audioP, this.videoP]) if (p) void this.capProducer(p);
    this.mesh?.setLessData(on);
  }

  // Sets the most a producer sends: the sound and the picture are capped with "use less data" on, and left to the browser
  // otherwise. The limit is on the producer's own sender, so it holds through a camera or screen change.
  private capProducer(p: ms.Producer): Promise<void> {
    const run = this.tuning.then(() => this.tune(p));
    this.tuning = run.catch(() => {});
    return run;
  }

  private async tune(p: ms.Producer) {
    const sender = p.rtpSender;
    if (!sender) return;
    try {
      const params = sender.getParameters();
      if (!params.encodings?.length) return;
      if (p.kind === "video") {
        // Each simulcast layer keeps its own limit ("use less data" lowers all of them), and only the layers someone receives
        // are encoded. The smallest always is.
        const top = this.videoTop?.producerId === p.id ? this.videoTop.top : VIDEO_LAYERS.length - 1;
        params.encodings.forEach((e, i) => {
          const layer = Math.min(i, VIDEO_LAYERS.length - 1);
          e.maxBitrate = this.lessData ? LESS_LAYER_BPS[layer] : VIDEO_LAYERS[layer].maxBitrate;
          e.active = i === 0 || i <= top;
        });
      } else {
        const max = this.lessData ? LESS_AUDIO_BPS : undefined;
        for (const e of params.encodings) {
          if (max) e.maxBitrate = max;
          else delete e.maxBitrate;
        }
      }
      await sender.setParameters(params);
    } catch {
      // The browser refused the change; the call goes on at its own rate.
    }
  }

  getView = (): GroupView => this.view;

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  private set(patch: Partial<GroupView>) {
    this.view = { ...this.view, ...patch };
    if (patch.peers) this.applyLayers();
    for (const fn of this.listeners) fn();
  }

  // ----- Starting, joining, leaving -----

  // `ring`: the people picked to ring (Select people); everyone in the group without it. `voiceChat`: starts the group's
  // voice chat instead, which rings no one.
  async start(chatId: Id, chatName: string, chatHue: number, media: CallMedia, options: { ring?: Id[]; voiceChat?: boolean } = {}): Promise<void> {
    if (this.view.phase === "live" || this.view.phase === "incoming") return;
    this.reset();
    const voiceChat = options.voiceChat === true;
    if (voiceChat) media = "voice";
    // The call shows as live before the server answers. Its id arrives on the event that announces the call.
    this.set({ phase: "live", chatId, chatName, chatHue, media, startedAt: Date.now(), endReason: null, error: null, voiceChat });
    // A browser that can't encrypt media through the media server starts a call in mesh mode, for everyone in it.
    const plain = !this.startCrypto();
    this.mode = plain ? "mesh" : "sfu";
    const session = this.session;
    // With the microphone (and camera) already allowed, the call starts on the server while they open, so it rings for the
    // others sooner (as a one-to-one call is placed). Otherwise (a browser that will ask) it waits for them, as before.
    const begin = () => this.api.startGroupCall(chatId, media, plain, voiceChat ? undefined : options.ring, TAB, voiceChat ? "voiceChat" : undefined);
    const early = (await devicesReady(media === "video" ? ["mic", "camera"] : ["mic"])) && session === this.session ? begin() : null;
    const takeBack = () =>
      void early?.then((r) => {
        if (r.ok && r.callId) void this.api.leaveGroupCall(r.callId).catch(() => {});
      });
    const { stream: local, problem, clean } = await captureForCall(media, false, true);
    if (session !== this.session) {
      local?.getTracks().forEach((t) => t.stop());
      dropClean(clean);
      return takeBack();
    }
    if (!local) {
      takeBack();
      return this.finish("permission", problem ?? undefined);
    }
    const sent = await this.withEffects(local);
    if (session !== this.session) {
      sent.getTracks().forEach((t) => t.stop());
      dropClean(clean);
      takeBack();
      return this.camera.stop();
    }
    this.set({ localStream: sent, cameraOn: sent.getVideoTracks().length > 0, error: problem });
    this.takeClean(sent.getAudioTracks()[0], clean);
    const res = await (early ?? begin());
    if (session !== this.session) {
      // Left while the call was being started: the server is told, so the person isn't left seated in it.
      if (res.ok && res.callId) void this.api.leaveGroupCall(res.callId).catch(() => {});
      return;
    }
    if (!res.ok) return this.finish("failed", res);
    if (res.status === "joined") {
      // The person is already in this chat's call (back on the page after a reload): they are joined again, as a join does it.
      this.mode = res.mode;
      this.set({ callId: res.callId });
      this.seat(res.participants);
      await this.connectCall(res.callId, res.participants.map((p) => p.userId));
      if (this.live(session)) this.announce();
      return;
    }
    if (res.callId) this.set({ callId: res.callId });
    if (!this.view.callId) return this.finish("failed", failure("calls.ended"));
    if (this.live(session)) this.announce();
    await this.connectCall(this.view.callId, []);
  }

  // `camera: false` joins a video call with the camera off ("Turn off your video" on the ring).
  // `listen: true` joins a voice chat to listen: the microphone isn't opened at all (no prompt, no recording light) until the
  // person unmutes, and they show as muted meanwhile.
  async join(chatId: Id, chatName: string, chatHue: number, options: { camera?: boolean; listen?: boolean } = {}): Promise<void> {
    const live = this.view.live[chatId];
    if (!live || this.view.phase === "live") return;
    this.reset();
    const listen = options.listen === true && live.voiceChat === true;
    this.set({ phase: "live", callId: live.callId, chatId, chatName, chatHue, media: live.media, startedAt: Date.now(), endReason: null, error: null, voiceChat: live.voiceChat === true, ...(listen ? { muted: true, listening: true } : {}) });
    const plain = !this.startCrypto();
    this.mode = plain ? "mesh" : "sfu";
    const session = this.session;
    // With the microphone (and camera) already allowed, the join goes to the server while they open. Otherwise (a browser that
    // will ask) it waits for them, as before, so nobody sees this person in the call while they are still being asked.
    let joining: ReturnType<GroupApi["joinGroupCall"]> | null = null;
    const takeBack = () =>
      void joining?.then((r) => {
        if (r.ok) void this.api.leaveGroupCall(r.callId).catch(() => {});
      });
    if (listen) {
      this.set({ localStream: new MediaStream(), cameraOn: false });
    } else {
      const want = options.camera === false ? "voice" : live.media;
      if (await devicesReady(want === "video" ? ["mic", "camera"] : ["mic"])) joining = session === this.session ? this.api.joinGroupCall(live.callId, plain, TAB) : null;
      // Noise cancellation comes in a moment after the microphone opens (takeClean): nothing waits for it.
      const { stream: local, problem, clean } = await captureForCall(want, false, true);
      if (session !== this.session) {
        local?.getTracks().forEach((t) => t.stop());
        dropClean(clean);
        return takeBack();
      }
      if (!local) {
        takeBack();
        return this.finish("permission", problem ?? undefined);
      }
      const sent = await this.withEffects(local);
      if (session !== this.session) {
        sent.getTracks().forEach((t) => t.stop());
        dropClean(clean);
        takeBack();
        return this.camera.stop();
      }
      this.set({ localStream: sent, cameraOn: sent.getVideoTracks().length > 0, error: problem });
      this.takeClean(sent.getAudioTracks()[0], clean);
    }
    const res = await (joining ?? this.api.joinGroupCall(live.callId, plain, TAB));
    if (session !== this.session) {
      // Left while the join was on its way: the server is told, so the person isn't left seated in the call.
      if (res.ok) void this.api.leaveGroupCall(res.callId).catch(() => {});
      return;
    }
    if (!res.ok) return this.finish("failed", res);
    // The server says how this call travels: a call that a browser like this one joined is mesh for everyone in it.
    this.mode = res.mode;
    this.seat(res.participants);
    await this.connectCall(res.callId, res.participants.map((p) => p.userId));
    if (this.live(session)) this.announce();
  }

  // Joins a call link's room, opening it if nobody is in it yet. The server checks the person holds the link.
  // The call's id comes back from the join, or first on the "live" event the join sends to everyone the
  // link concerns, which reaches this browser before any other person's producer can.
  // `camera: false` joins a video call with the camera off.
  async enterLink(linkId: Id, name: string, hue: number, media: CallMedia, options: { camera?: boolean } = {}): Promise<void> {
    if (this.view.phase === "live" || this.view.phase === "incoming") return;
    this.reset();
    this.set({ phase: "live", room: "link", callId: null, chatId: linkId, chatName: name, chatHue: hue, media, startedAt: Date.now(), endReason: null, error: null });
    const plain = !this.startCrypto();
    this.mode = plain ? "mesh" : "sfu";
    const session = this.session;
    // Noise cancellation comes in a moment after the microphone opens (takeClean): nothing waits for it.
    const { stream: local, problem, clean } = await captureForCall(options.camera === false ? "voice" : media, false, true);
    if (session !== this.session) {
      local?.getTracks().forEach((t) => t.stop());
      return dropClean(clean);
    }
    if (!local) return this.finish("permission", problem ?? undefined);
    const sent = await this.withEffects(local);
    if (session !== this.session) {
      sent.getTracks().forEach((t) => t.stop());
      dropClean(clean);
      return this.camera.stop();
    }
    this.set({ localStream: sent, cameraOn: sent.getVideoTracks().length > 0, error: problem });
    this.takeClean(sent.getAudioTracks()[0], clean);
    await this.joinLinkRoom(linkId, session, plain);
  }

  // The join itself, also made again once the link's maker lets this person in. A link that needs approval puts the person
  // in its waiting room first: they wait there, with their microphone and camera ready, until the "admission" event.
  private async joinLinkRoom(linkId: Id, session: number, plain: boolean): Promise<void> {
    // An admission can arrive more than once while a join for this link is still on its way: one join is enough, since a
    // second one would be taken as a rejoin, and the call would be told this person left and came back.
    if (this.joinInFlight === linkId) return;
    this.joinInFlight = linkId;
    const res = await this.api.joinCallLink(linkId, plain, TAB).finally(() => {
      if (this.joinInFlight === linkId) this.joinInFlight = null;
    });
    const after = this.getView();
    const gone = session !== this.session || after.phase !== "live" || after.chatId !== linkId;
    if (!res.ok && res.code === "calls.waitApproval") {
      // Left while asking: the request is taken back.
      if (gone) return void this.api.cancelJoinRequest(linkId).catch(() => {});
      this.set({ admission: "waiting" });
      return;
    }
    if (gone) {
      // Left (or ended) while the join was on its way.
      if (res.ok) void this.api.leaveGroupCall(res.callId);
      return;
    }
    if (!res.ok) return this.finish("failed", res);
    this.mode = res.mode;
    this.set({ callId: res.callId, admission: null, startedAt: Date.now() });
    this.seat(res.participants);
    await this.connectCall(res.callId, res.participants.map((p) => p.userId));
    this.announce();
  }

  // Turned away from a call link's waiting room: asks to be let in again.
  async askAgain(): Promise<void> {
    const { chatId, admission, room } = this.view;
    if (!chatId || room !== "link" || admission !== "denied") return;
    this.set({ admission: "waiting" });
    await this.joinLinkRoom(chatId, this.session, this.mode === "mesh");
  }

  // Gives up waiting to be let in, and leaves the screen's call state.
  async cancelWaiting(): Promise<void> {
    const { chatId, admission, room } = this.view;
    if (!chatId || room !== "link" || !admission) return;
    this.reset();
    if (admission === "waiting") await this.api.cancelJoinRequest(chatId).catch(() => {});
  }

  // ----- A call link's maker -----

  // Lets someone waiting into the call, or turns them away. The list updates at once, and again when the server says.
  async answerRequest(userId: Id, allow: boolean): Promise<Res> {
    const { chatId, room } = this.view;
    if (!chatId || room !== "link") return failure("calls.ended");
    this.set({ lobby: this.view.lobby.filter((id) => id !== userId) });
    return await this.api.answerJoinRequest(chatId, userId, allow);
  }

  // Admit all: one request for everyone waiting. Turning them all away goes one by one, as each is told.
  async answerAll(allow: boolean): Promise<Res> {
    const { chatId, room } = this.view;
    if (!chatId || room !== "link") return failure("calls.ended");
    if (allow) {
      this.set({ lobby: [] });
      return await this.api.admitAllWaiting(chatId);
    }
    for (const id of this.view.lobby) await this.answerRequest(id, false);
    return { ok: true };
  }

  // Locks the room (nobody new comes in) or unlocks it. Shown at once, and put back if the server refuses.
  async setLocked(on: boolean): Promise<Res> {
    const { chatId, room } = this.view;
    if (!chatId || room !== "link") return failure("calls.ended");
    this.set({ locked: on });
    const res = await this.api.lockCallRoom(chatId, on);
    if (!res.ok && this.view.chatId === chatId) this.set({ locked: !on });
    return res;
  }

  async setApproval(on: boolean): Promise<Res> {
    const { chatId, room } = this.view;
    if (!chatId || room !== "link") return failure("calls.ended");
    return await this.api.setLinkApproval(chatId, on);
  }

  // Takes someone out of the call (WhatsApp's Remove, and Remove & block).
  async removePerson(userId: Id, block: boolean): Promise<Res> {
    const { callId, phase } = this.view;
    if (!callId || phase !== "live") return failure("calls.ended");
    return await this.api.removeFromCall(callId, userId, block);
  }

  async accept(options: { camera?: boolean } = {}): Promise<void> {
    const { chatId, chatName, chatHue, phase } = this.view;
    if (!chatId || phase !== "incoming") return;
    await this.join(chatId, chatName, chatHue, options);
  }

  async decline(): Promise<void> {
    const { callId } = this.view;
    if (callId) await this.api.leaveGroupCall(callId);
    this.reset();
  }

  // Leaves the call. The others carry on.
  async leave(): Promise<void> {
    const { callId, phase } = this.view;
    if (callId && phase === "live") await this.api.leaveGroupCall(callId);
    this.finish("hangup");
  }

  // Back to idle, once the person has seen how the call ended.
  reset() {
    this.teardown();
    this.set({ ...EMPTY_GROUP, live: this.view.live });
  }

  // ----- Controls -----

  toggleMute() {
    // Someone listening has no microphone open yet: unmuting opens it.
    if (this.view.listening) {
      void this.openMic();
      return;
    }
    const muted = !this.view.muted;
    const held = this.view.held;
    this.view.localStream?.getAudioTracks().forEach((t) => (t.enabled = !muted && !held));
    this.set({ muted, ...(muted ? {} : { speakAsk: null }) });
    this.announce();
  }

  // Opens the microphone of someone who joined to listen, and starts sending it: through the media server (a producer of its
  // own, as the people in the call are told), or on each direct connection of a mesh call. Refused, they go on listening and
  // the call says why.
  openMic(): Promise<void> {
    this.opening ??= (async () => {
      const session = this.session;
      const { stream, problem } = await captureForCall("voice");
      const track = stream?.getAudioTracks()[0] ?? null;
      if (!this.live(session) || !this.view.listening) {
        track?.stop();
        return;
      }
      if (!track) {
        this.set({ error: problem ?? failure("calls.micDenied") });
        return;
      }
      track.enabled = !this.view.held;
      const old = this.view.localStream;
      this.set({ localStream: new MediaStream([track, ...(old?.getVideoTracks() ?? [])]), listening: false, muted: false, speakAsk: null, error: null });
      if (this.mode === "mesh") this.mesh?.setAudio(track);
      else if (this.audioP) await this.audioP.replaceTrack({ track }).catch(() => {});
      else if (this.sendT) {
        // Before the connection to the media server is up, it sends the microphone itself once it is (connectMedia).
        try {
          this.audioP = await this.produceSecure(this.sendT, "audio", track);
          await this.capProducer(this.audioP);
        } catch {
          this.set({ error: failure("calls.mediaFailed") });
        }
      }
      this.announce();
    })().finally(() => {
      this.opening = null;
    });
    return this.opening;
  }

  // An admin's ask to speak, answered: Unmute opens or unmutes the microphone and puts the hand down; Not now leaves it.
  answerSpeak(yes: boolean) {
    if (!this.view.speakAsk) return;
    this.set({ speakAsk: null });
    if (!yes) return;
    if (this.view.hand) this.toggleHand();
    if (this.view.listening || this.view.muted) this.toggleMute();
  }

  // A phone call on the mobile network took the microphone and the earpiece (the Android app says when), or gave them
  // back. Meanwhile this person sends nothing from the microphone and shows as muted, and the others are silent here.
  // Afterwards the microphone is as the person left it. The same as the one-to-one call's setHeld.
  setHeld(held: boolean) {
    if (held === this.view.held || this.view.phase !== "live") return;
    this.view.localStream?.getAudioTracks().forEach((t) => (t.enabled = !held && !this.view.muted));
    for (const p of this.view.peers) p.stream?.getAudioTracks().forEach((t) => (t.enabled = !held));
    this.set({ held });
    this.announce();
  }

  // ----- The call's small moments: reactions, raised hands, muting someone, ringing someone -----
  // Reactions, hands and mute asks go to the others sealed (lib/call-keys.ts), so the server can't read them.

  // Sends a reaction to everyone in the call, and shows it over this person's own tile.
  react(emoji: string) {
    if (!isCallReaction(emoji) || this.view.phase !== "live") return;
    const now = Date.now();
    if (now - this.reactedAt < REACT_EVERY_MS) return;
    this.reactedAt = now;
    this.showReaction("me", emoji);
    void this.tell((callId) => ({ kind: "react", callId, emoji }));
  }

  // Raises this person's hand, or lowers it. Everyone in the call sees it on their tile, and anyone who joins later is told.
  toggleHand() {
    if (this.view.phase !== "live") return;
    const up = !this.view.hand;
    const at = up ? Date.now() : null;
    this.set({ hand: up, handAt: at });
    void this.tell((callId) => ({ kind: "hand", callId, up, ...(at ? { at } : {}) }));
  }

  // Asks someone in the call to mute their microphone, as anyone in a WhatsApp group call can (three times, and not
  // within half a minute of them unmuting). Their browser mutes it and tells them who did. An admin of a group's voice chat
  // isn't held to those limits (`admin`).
  muteOther(userId: Id, admin = false) {
    const peer = this.view.peers.find((p) => p.id === userId);
    if (!peer || !canMuteNow(this.view, peer, Date.now(), admin)) return;
    this.set({ muteCounts: { ...this.view.muteCounts, [userId]: (this.view.muteCounts[userId] ?? 0) + 1 } });
    void this.tell((callId) => ({ kind: "mute", callId }), [userId]);
  }

  // An admin of a group's voice chat asks someone listening (or muted) to speak. It never opens anyone's microphone: they're
  // asked, and choose (answerSpeak).
  inviteToSpeak(userId: Id) {
    if (!this.view.voiceChat || !this.view.peers.some((p) => p.id === userId)) return;
    void this.tell((callId) => ({ kind: "speak", callId }), [userId]);
  }

  // An admin puts someone's hand down (they've had their turn, say). Shown here at once; their browser lowers it for everyone.
  lowerHandOf(userId: Id) {
    if (!this.view.voiceChat || !this.view.peers.some((p) => p.id === userId && p.hand)) return;
    this.updatePeer(userId, { hand: false, handAt: undefined });
    void this.tell((callId) => ({ kind: "lower", callId }), [userId]);
  }

  // Noise cancellation on or off. The microphone is opened again with the new setting, as browsers apply it on opening.
  // Someone listening has no microphone open: the setting is kept for when they open it.
  async setNoise(on: boolean): Promise<void> {
    setDeviceChoice({ noise: on });
    if (this.view.phase !== "live" || this.view.listening) return;
    const track = await reopenMic();
    if (track) await this.replaceMic(track);
  }

  // Another microphone, picked on a computer.
  async switchMic(deviceId: string): Promise<void> {
    setDeviceChoice({ mic: deviceId });
    if (this.view.phase !== "live" || this.view.listening) return;
    const track = await reopenMic();
    if (track) await this.replaceMic(track);
  }

  // Another camera, picked on a computer. While the camera is off or a screen is shared, it's used from the next time.
  async switchCamera(deviceId: string): Promise<void> {
    setDeviceChoice({ camera: deviceId });
    const cam = this.view.localStream?.getVideoTracks()[0];
    if (!cam || this.view.sharing || this.view.phase !== "live") return;
    const opened = await openCamera(deviceId);
    if (!opened) return;
    const enabled = cam.enabled;
    this.camera.stopCamera(cam);
    const track = await this.camera.wrap(opened);
    track.enabled = enabled;
    const audio = this.view.localStream?.getAudioTracks() ?? [];
    await this.putVideo(track);
    this.set({ localStream: new MediaStream([...audio, track]), facing: "user" });
  }

  // Swaps the front and back cameras on a phone. The old camera stops first, since many phones can't run both at once; if
  // the other one won't start, the first comes back.
  // One swap at a time (as in call-controller.ts): a tap while the cameras change over turns it once more after.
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

  private async flipOnce(): Promise<void> {
    const cam = this.view.localStream?.getVideoTracks()[0];
    if (!cam || this.view.sharing || this.view.phase !== "live") return;
    const was = this.view.facing;
    const facing = was === "user" ? "environment" : "user";
    const enabled = cam.enabled;
    this.camera.stopCamera(cam);
    let now: "user" | "environment" = facing;
    let opened = await cameraFacing(facing);
    if (!opened) {
      now = was;
      opened = await cameraFacing(was);
    }
    if (!opened || this.view.phase !== "live") return opened?.stop();
    const track = await this.camera.wrap(opened);
    track.enabled = enabled;
    await this.putVideo(track);
    if (track === cam) return this.set({ facing: now });
    const audio = this.view.localStream?.getAudioTracks() ?? [];
    this.set({ localStream: new MediaStream([...audio, track]), facing: now });
  }

  // Changes the video effects (background, appearance, filter), kept for the next call too.
  async setEffects(patch: Partial<EffectsChoice>): Promise<void> {
    setEffectsChoice(patch);
    await this.applyEffects();
  }

  // Puts the effects as they are now on the camera: after a change, or when "Allow camera effects" is turned on or off.
  async applyEffects(): Promise<void> {
    const cam = this.view.localStream?.getVideoTracks()[0];
    if (!cam || this.view.phase !== "live") return;
    const swap = await this.camera.apply(cam);
    if (!swap || this.view.localStream?.getVideoTracks()[0] !== cam) return swap?.done();
    swap.track.enabled = cam.enabled;
    if (!this.view.sharing) await this.putVideo(swap.track);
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
  // Noise cancellation, running a moment after the microphone opened (nothing waits for it): its cleaned sound takes the plain
  // microphone's place on the call, muted or not as it is. The plain microphone feeds it from then on, so it is left on.
  private takeClean(raw: MediaStreamTrack | undefined, clean: Promise<MediaStreamTrack> | undefined) {
    if (!raw || !clean) return;
    const session = this.session;
    void clean.then(async (track) => {
      if (track === raw) return;
      const local = this.view.localStream;
      // Left, or that microphone was replaced meanwhile: the cleaning is let go (with the microphone, stopped already).
      if (!this.live(session) || !local || local.getAudioTracks()[0] !== raw) return track.stop();
      track.enabled = raw.enabled;
      raw.enabled = true;
      this.set({ localStream: new MediaStream([track, ...local.getVideoTracks()]) });
      if (this.screenMix) this.screenMix.setMic(track);
      else await this.sendAudio(track);
    });
  }

  private async replaceMic(track: MediaStreamTrack) {
    if (this.view.phase !== "live") {
      track.stop();
      return;
    }
    track.enabled = !this.view.muted && !this.view.held;
    // While a screen is shared with its sound, the new microphone goes into that mix instead.
    if (this.screenMix) this.screenMix.setMic(track);
    else await this.sendAudio(track);
    const old = this.view.localStream;
    old?.getAudioTracks().forEach((t) => t.stop());
    this.set({ localStream: new MediaStream([track, ...(old?.getVideoTracks() ?? [])]) });
  }

  // Reads how good the connection is every few seconds while the call is live: the media server's two connections, or each
  // connection of a mesh call.
  private watchQuality() {
    if (this.qualityTimer) return;
    this.lastSample = null;
    const session = this.session;
    const read = async () => {
      if (!this.live(session)) return;
      try {
        const reports = this.mode === "mesh" ? ((await this.mesh?.stats()) ?? []) : await Promise.all([this.sendT, this.recvT].filter((t): t is ms.Transport => t !== null).map((t) => t.getStats()));
        if (reports.length === 0 || !this.live(session)) return;
        const sample = sampleStats(reports);
        const quality = judgeQuality(sample, this.lastSample);
        this.lastSample = sample;
        if (quality !== this.view.quality) this.set({ quality });
      } catch {
        // No reading this time.
      }
    };
    this.qualityTimer = setInterval(() => void read(), QUALITY_EVERY_MS);
  }

  // The call checked against the server, for a page that may have missed some of its events: when its event stream comes back
  // after a drop (the provider calls this on the stream's hello), and every few seconds while the call is on the media server.
  // Whoever joined meanwhile is seated and sent this person's key; whoever left meanwhile goes; and anyone sending who isn't
  // being received yet is received. Without it, a newcomer whose arrival was missed was never heard.
  resync() {
    const callId = this.view.callId;
    const session = this.session;
    if (this.view.phase !== "live" || !callId || this.mode !== "sfu" || !this.recvT || this.syncing) return;
    this.syncing = true;
    // Only someone seated before the question went can be taken as gone: someone whose join arrives while it is on its way
    // may not be in the answer yet.
    const before = new Set(this.view.peers.map((p) => p.id));
    void this.api
      .groupMediaRoom(callId)
      .then((room) => {
        if (!room.ok || !this.sfuLive(session) || this.view.callId !== callId || this.view.phase !== "live") return;
        const here = new Set(room.members.map((m) => m.userId));
        const arrived = room.members.filter((m) => !this.view.peers.some((p) => p.id === m.userId));
        for (const m of arrived) this.upsertPeer(m.userId, { video: m.video, screen: m.screen, muted: m.muted === true, connected: false, failed: false });
        if (arrived.length) this.shareKey(callId, arrived.map((m) => m.userId));
        const gone = this.view.peers.filter((p) => before.has(p.id) && !here.has(p.id)).map((p) => p.id);
        if (gone.length) {
          for (const id of gone) this.dropPeer(id);
          this.set({ peers: this.view.peers.filter((p) => !gone.includes(p.id)) });
          // Whoever left may still hold this person's key.
          this.rotateKey(callId);
        }
        const unheard = room.producers.filter((p) => !this.seen.has(p.producerId) && here.has(p.userId));
        if (unheard.length) this.wantReceive(session, callId, unheard.map((p) => ({ producerId: p.producerId, userId: p.userId })));
      })
      .catch(() => {})
      .finally(() => {
        this.syncing = false;
      });
  }

  // Rings someone in the group who isn't in the call yet.
  async ring(userId: Id): Promise<Res> {
    const callId = this.view.callId;
    if (!callId || this.view.phase !== "live") return failure("calls.ended");
    return this.api.groupRing(callId, userId);
  }

  // Seals one of the call's small messages to these people (everyone else in the call by default) and sends it.
  private async tell(make: (callId: Id) => CallKeyMessage, to?: Id[]) {
    const callId = this.view.callId;
    const ids = to ?? this.view.peers.map((p) => p.id);
    if (!callId || this.view.phase !== "live" || ids.length === 0) return;
    try {
      const cipher = await sealCallKeyFor(ids, make(callId));
      await this.api.sendKey(callId, ids, cipher);
    } catch {
      // Someone's devices couldn't be sealed to just now: the moment passes, as a missed reaction would.
    }
  }

  // A reaction floats over the tile of whoever sent it for a moment, then goes.
  private showReaction(from: Id, emoji: string) {
    const reaction: CallReaction = { id: ++this.seq, from, emoji };
    this.set({ reactions: [...this.view.reactions.slice(-19), reaction] });
    const session = this.session;
    setTimeout(() => {
      if (this.session === session) this.set({ reactions: this.view.reactions.filter((r) => r.id !== reaction.id) });
    }, REACTION_MS);
  }

  // Closes a notice before its time is up (its ✕).
  dismissNotice(id: number) {
    this.set({ notices: this.view.notices.filter((n) => n.id !== id) });
  }

  // A notice shows over the call for a moment, one at a time: a newer one takes the place of the one up.
  private notice(kind: CallNotice["kind"], userId: Id) {
    const notice: CallNotice = { id: ++this.seq, kind, userId };
    this.set({ notices: [notice] });
    const session = this.session;
    setTimeout(() => {
      if (this.session === session) this.set({ notices: this.view.notices.filter((n) => n.id !== notice.id) });
    }, NOTICE_MS);
  }

  // With a camera on, this switches it off and on. Without one, it turns one on.
  toggleCamera() {
    const cam = this.view.localStream?.getVideoTracks()[0];
    if (!cam || this.view.sharing) {
      void this.startCamera();
      return;
    }
    const on = !cam.enabled;
    cam.enabled = on;
    this.set({ cameraOn: on });
    this.announce();
  }

  // Puts the front camera on the call. This also ends a screen share.
  async startCamera(): Promise<void> {
    if (this.view.phase !== "live") return;
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: cameraVideo() });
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
    await this.putVideo(track);
    this.set({ localStream: local, cameraOn: true, sharing: false, screenStream: null, error: null, facing: "user" });
    this.announce();
  }

  async startScreen(): Promise<void> {
    if (this.view.phase !== "live") return;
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
    await this.putVideo(track);
    // The screen's sound, when "Share audio" was ticked, goes with the microphone (screen-audio.ts). Someone only listening
    // (a voice chat's audience) sends no sound at all.
    if (!this.view.listening) {
      const mix = mixScreenAudio(this.view.localStream?.getAudioTracks()[0], stream.getAudioTracks()[0]);
      if (mix) {
        this.screenMix = mix;
        await this.sendAudio(mix.track);
      }
    } else stream.getAudioTracks().forEach((t) => t.stop());
    this.set({ sharing: true, screenStream: new MediaStream([track]), error: null });
    this.announce();
  }

  async stopScreen(): Promise<void> {
    if (!this.view.sharing) return;
    this.endScreenTrack();
    const cam = this.view.localStream?.getVideoTracks()[0] ?? null;
    await this.putVideo(cam);
    this.set({ sharing: false, screenStream: null });
    this.announce();
  }

  // ----- Server events -----

  handle(event: GroupEvent): void {
    switch (event.kind) {
      case "invite": {
        if (this.view.phase === "live") return;
        this.reset();
        this.set({
          phase: "incoming",
          callId: event.callId,
          chatId: event.chatId,
          chatName: event.chatName,
          chatHue: event.chatHue,
          media: event.media,
          from: event.from,
          room: event.room === "link" ? "link" : "chat",
          ringIn: Array.isArray(event.inCall) ? event.inCall : [],
          live: { ...this.view.live, [event.chatId]: { callId: event.callId, count: 0, media: event.media } },
        });
        return;
      }
      case "live": {
        const live = { ...this.view.live };
        if (event.callId) live[event.chatId] = { callId: event.callId, count: event.count, media: event.media, ...(Array.isArray(event.members) ? { members: event.members } : {}), ...(event.voiceChat ? { voiceChat: true } : {}) };
        else delete live[event.chatId];
        this.set({ live });
        // The call we are starting learns its id from this event, which comes before anyone else can join.
        if (event.callId && this.view.phase === "live" && this.view.chatId === event.chatId && !this.view.callId) {
          this.set({ callId: event.callId });
        }
        return;
      }
      case "joined":
        if (event.callId !== this.view.callId || this.view.phase !== "live") return;
        this.upsertPeer(event.userId, { video: event.video, screen: event.screen, muted: event.muted, hand: false, connected: false, failed: false });
        this.notice("joined", event.userId);
        // A raised hand stays raised for the newcomer too, with when it went up, so they see the hands in order.
        if (this.view.hand) void this.tell((callId) => ({ kind: "hand", callId, up: true, replay: true, ...(this.view.handAt ? { at: this.view.handAt } : {}) }), [event.userId]);
        // The newcomer is sent this person's key, to decrypt their media with. A mesh call has no keys: WebRTC encrypts
        // each connection, and the newcomer makes the connection to this person.
        if (this.mode === "sfu") this.shareKey(event.callId, [event.userId]);
        return;
      case "left":
        if (event.callId !== this.view.callId) return;
        if (this.view.phase === "live" && this.view.peers.some((p) => p.id === event.userId)) this.notice("left", event.userId);
        this.dropPeer(event.userId);
        this.mesh?.drop(event.userId);
        this.set({ peers: this.view.peers.filter((p) => p.id !== event.userId) });
        // Whoever left may still hold this person's key, so everyone still in the call gets a new one.
        if (this.view.phase === "live" && this.mode === "sfu") this.rotateKey(event.callId);
        return;
      case "mode":
        // The call moved from the media server to direct connections, because a browser that can't encrypt joined it.
        if (event.callId !== this.view.callId || this.view.phase !== "live") return;
        this.connectMesh(event.callId, event.offerTo);
        return;
      case "signal": {
        if (event.callId !== this.view.callId || this.view.phase !== "live" || !this.mesh) return;
        // The server passes on signals only from people in the call, so one from someone not seated here is from someone whose
        // join this page missed (its event stream dropped for a moment): they are seated, and their connection made, rather
        // than left unheard. A signal after their leave can't come: the server sends the leave after their last signal.
        if (!this.view.peers.some((p) => p.id === event.from)) this.upsertPeer(event.from, { connected: false, failed: false });
        void this.mesh.onSignal(event.from, event.payload);
        return;
      }
      case "keys":
        // Media keys are for the media server's calls only; reactions, hands and mute asks come this way in either mode.
        if (event.callId !== this.view.callId || this.view.phase !== "live") return;
        void this.onKeys(event.callId, event.from, event.cipher);
        return;
      case "state": {
        if (event.callId !== this.view.callId) return;
        const was = this.view.peers.find((p) => p.id === event.userId);
        const unmuted = was?.muted === true && !event.muted;
        this.updatePeer(event.userId, { video: event.video, screen: event.screen, muted: event.muted, ...(unmuted ? { unmutedAt: Date.now() } : {}) });
        return;
      }
      case "producer": {
        if (event.callId !== this.view.callId || this.view.phase !== "live" || this.mode !== "sfu") return;
        this.wantReceive(this.session, event.callId, [{ producerId: event.producerId, userId: event.userId }]);
        return;
      }
      case "producerClosed":
        if (event.callId !== this.view.callId) return;
        this.drop(event.producerId);
        return;
      case "layers":
        if (event.callId !== this.view.callId || this.mode !== "sfu") return;
        this.videoTop = { producerId: event.producerId, top: event.top };
        if (this.videoP?.id === event.producerId) void this.capProducer(this.videoP);
        return;
      case "ended":
        if (event.callId !== this.view.callId) return;
        if (this.view.phase === "incoming") return this.reset();
        if (this.view.phase === "live") this.finish(event.reason);
        return;
      case "lobby":
        if (this.view.room !== "link" || this.view.chatId !== event.linkId) return;
        this.set({ lobby: event.waiting });
        return;
      case "lock":
        if (this.view.room !== "link" || this.view.chatId !== event.linkId) return;
        this.set({ locked: event.locked });
        return;
      case "admission": {
        const { room, chatId, admission, phase } = this.view;
        if (room !== "link" || chatId !== event.linkId || !admission || phase !== "live") return;
        if (event.state === "admitted") void this.joinLinkRoom(event.linkId, this.session, this.mode === "mesh");
        else if (event.state === "denied") this.set({ admission: "denied" });
        else this.finish("lobbyClosed");
        return;
      }
      case "moved":
        // Joined from another tab or device: the call goes on there.
        if (event.callId !== this.view.callId || this.view.phase !== "live" || event.tab === TAB) return;
        this.finish("transferred");
        return;
      case "removed":
        if (event.callId !== this.view.callId || this.view.phase !== "live") return;
        this.finish("removed");
        this.set({ removedBy: event.by });
        return;
    }
  }

  // ----- Media -----

  // Joins the call's media room. Sets up this person's send and receive connections, sends the microphone and any
  // camera or screen, and receives everyone already sending. Anyone who starts sending after this is announced.
  private async connectMedia(callId: Id): Promise<void> {
    const session = this.session;
    if (!this.sfuLive(session)) return;
    this.mediaReady = new Promise<void>((resolve) => (this.markMediaReady = () => resolve()));
    try {
      // Asked for side by side (app/api/group-media takes them together): the room, both transports, the relay's credentials,
      // and the media library, which is large and only group calls use, so it loads when a call's media connects.
      const roomAsk = this.api.groupMediaRoom(callId);
      const sendAsk = this.api.groupMediaTransport(callId, "send");
      const recvAsk = this.api.groupMediaTransport(callId, "recv");
      const lib = import("mediasoup-client");
      const ice = this.iceFor();
      // Not waited for below if something else fails first: their failures are the ones that come anyway.
      for (const p of [sendAsk, recvAsk, lib, ice]) p.catch(() => {});
      const room = await roomAsk;
      ctime("group.room", callId);
      if (!this.sfuLive(session)) return;
      if (!room.ok) return this.leaveFailed(callId, room);
      const { Device } = await lib;
      ctime("group.lib", callId);
      const device = new Device();
      await device.load({ routerRtpCapabilities: room.rtpCapabilities as ms.RtpCapabilities });
      ctime("group.device", callId);
      await ice;
      const [sendT, recvT] = await Promise.all([this.openTransport(callId, "send", device, sendAsk), this.openTransport(callId, "recv", device, recvAsk)]);
      ctime("group.transports", callId);
      if (!this.sfuLive(session)) {
        sendT.close();
        recvT.close();
        return;
      }
      this.device = device;
      this.sendT = sendT;
      this.recvT = recvT;
      this.markMediaReady?.();
      // This person's key is sent to everyone already in the call before any of their media goes out.
      this.shareKey(callId, this.view.peers.map((p) => p.id));
      // Sending and receiving start together: they go over different transports.
      const sending = (async () => {
        // A screen shared with its sound sends the mix (screen-audio.ts).
        const audio = this.view.localStream?.getAudioTracks()[0];
        if (audio) this.audioP = await this.produceSecure(sendT, "audio", this.screenMix?.track ?? audio);
        // The microphone changed while that went on (noise cancellation came in, takeClean): the one in use now goes.
        const now = this.view.localStream?.getAudioTracks()[0];
        if (this.audioP && now && now !== audio && !this.screenMix) await this.audioP.replaceTrack({ track: now }).catch(() => {});
        ctime("group.sending", callId);
        await this.putVideo(this.outgoingVideo());
      })();
      await Promise.all([sending, this.receive(session, callId, room.producers)]);
      if (this.sfuLive(session) && !this.syncTimer) this.syncTimer = setInterval(() => this.resync(), RESYNC_EVERY_MS);
    } catch {
      if (this.sfuLive(session)) this.leaveFailed(callId, failure("calls.mediaFailed"));
    }
  }

  // The media couldn't be set up or kept: the person leaves the call on the server too, so the others don't see them
  // in it, and the screen says why it ended.
  private leaveFailed(callId: Id, detail: CallProblem) {
    void this.api.leaveGroupCall(callId).catch(() => {});
    this.finish("failed", detail);
  }

  // `asked`: the transport's parameters, when they were asked for already (connectMedia asks alongside the room).
  private async openTransport(callId: Id, direction: "send" | "recv", device: Device, asked?: ReturnType<GroupApi["groupMediaTransport"]>): Promise<ms.Transport> {
    const p = await (asked ?? this.api.groupMediaTransport(callId, direction));
    if (!p.ok) throw new Error(p.error);
    const options = {
      id: p.id,
      iceParameters: p.iceParameters as ms.IceParameters,
      iceCandidates: p.iceCandidates as ms.IceCandidate[],
      dtlsParameters: p.dtlsParameters as ms.DtlsParameters,
      iceServers: this.ice ?? [],
    };
    const transport = direction === "send" ? device.createSendTransport(options) : device.createRecvTransport(options);
    // Connecting isn't waited for: the browser first finds its route to the media server (a round trip at least), and this
    // reaches the server before the encryption handshake that needs it can start. So the first track sent or received goes
    // out alongside it, a round trip sooner. Tried again once; if the server still refuses, the media can't flow and the
    // call ends here, as it did when this was waited for.
    transport.on("connect", ({ dtlsParameters }, ok) => {
      ok();
      const session = this.session;
      const tell = async (again: boolean): Promise<void> => {
        const r = await this.api.groupMediaConnect(callId, direction, dtlsParameters).catch(() => null);
        if (r?.ok || !this.sfuLive(session) || transport.closed) return;
        if (again) return tell(false);
        this.leaveFailed(callId, r ?? failure("calls.mediaFailed"));
      };
      void tell(true);
    });
    transport.on("connectionstatechange", (state) => {
      if (state === "failed") this.markFailed();
      // A dropped connection shows "Reconnecting…" until it's back (both ways, sending and receiving), and asks the media
      // server for a fresh route meanwhile.
      const dropped = state === "disconnected" || state === "failed";
      if (dropped && !this.down.has(direction)) this.down.set(direction, Date.now());
      if (state === "connected") this.down.delete(direction);
      if (dropped || state === "connected") this.showDown(callId);
      if (dropped) this.mendTransport(callId, direction, transport, state === "failed");
      if (state === "connected") {
        const timer = this.mending.get(direction);
        if (timer) clearTimeout(timer);
        this.mending.delete(direction);
        // A failed transport marked everyone failed; back on its route, the people it carries are back too.
        if (direction === "recv") for (const p of this.view.peers) if (p.failed) this.updatePeer(p.id, { failed: false, connected: !!p.stream });
        this.watchQuality();
        this.unwatchNetwork ??= watchNetwork(() => this.freshRoute(callId));
      }
    });
    if (direction === "send") {
      transport.on("produce", ({ kind, rtpParameters }, ok, fail) => {
        this.api.groupMediaProduce(callId, kind === "video" ? "video" : "audio", rtpParameters).then((r) => (r.ok ? ok({ id: r.id }) : fail(new Error(r.error))), fail);
      });
    }
    return transport;
  }

  // A transport whose route dropped: after a moment (most drops come back by themselves), and then every few seconds while it
  // stays down, the media server is asked for fresh credentials and the browser looks for a route again with them (an ICE
  // restart). The transport and its tracks stay, so the people in the call never see this person leave and come back.
  private mendTransport(callId: Id, direction: "send" | "recv", transport: ms.Transport, now: boolean) {
    if (this.mending.has(direction)) return;
    const session = this.session;
    // Asked fresh each time: the state moves on while the media server is being asked.
    const settled = () => !this.sfuLive(session) || this.view.callId !== callId || transport.closed || transport.connectionState === "connected";
    const go = async () => {
      this.mending.delete(direction);
      if (settled()) return;
      await this.restartTransport(callId, direction, transport);
      if (settled()) return;
      this.mending.set(direction, setTimeout(() => void go(), MEND_EVERY_MS));
    };
    this.mending.set(direction, setTimeout(() => void go(), now ? 0 : MEND_AFTER_MS));
  }

  // "Reconnecting…" while either route is down, and the call ended if one stays down through every try.
  private showDown(callId: Id) {
    const down = this.down.size > 0;
    if (down !== this.view.reconnecting) this.set({ reconnecting: down });
    if (!down) {
      if (this.giveUpTimer) clearTimeout(this.giveUpTimer);
      this.giveUpTimer = null;
      return;
    }
    if (this.giveUpTimer) return;
    const session = this.session;
    this.giveUpTimer = setTimeout(() => {
      this.giveUpTimer = null;
      if (!this.sfuLive(session) || this.view.callId !== callId || this.down.size === 0) return;
      void this.api.leaveGroupCall(callId).catch(() => {});
      this.finish("failed");
    }, MEND_GIVE_UP_MS);
  }

  private async restartTransport(callId: Id, direction: "send" | "recv", transport: ms.Transport) {
    try {
      const fresh = await this.api.groupMediaRestartIce(callId, direction);
      if (fresh.ok && !transport.closed) await transport.restartIce({ iceParameters: fresh.iceParameters as ms.IceParameters });
    } catch {
      // No fresh route this time; the next try may.
    }
  }

  // The network under the call changed (call-network.ts): fresh routes at once, rather than after the seconds of silence it
  // takes the browser to call the old ones lost. On the media server both transports; in a mesh call each connection this
  // side made. At most once every two seconds.
  private freshRoute(callId: Id) {
    if (this.view.phase !== "live" || this.view.callId !== callId) return;
    if (Date.now() - this.lastFreshRoute < 2000) return;
    this.lastFreshRoute = Date.now();
    if (this.mode === "mesh") {
      this.mesh?.freshRoutes();
      return;
    }
    for (const [direction, transport] of [
      ["send", this.sendT],
      ["recv", this.recvT],
    ] as const) {
      if (transport && !transport.closed) void this.restartTransport(callId, direction, transport);
    }
  }

  // Producers to receive, asked for together. While one request is in flight, the next announcements gather here, and the
  // next request takes them all: a call of seven people sends a dozen announcements in a few moments, and each person's
  // page can only make one request at a time (server actions queue up behind each other).
  private wantReceive(session: number, callId: Id, producers: { producerId: Id; userId: Id }[]) {
    this.pendingReceive.push(...producers);
    if (this.receiving) return;
    this.receiving = this.drainReceive(session, callId).finally(() => {
      this.receiving = null;
    });
  }

  private async drainReceive(session: number, callId: Id): Promise<void> {
    await this.mediaReady;
    while (this.pendingReceive.length > 0 && this.sfuLive(session)) {
      const batch = this.pendingReceive.splice(0);
      await this.receive(session, callId, batch);
    }
    if (!this.sfuLive(session)) this.pendingReceive = [];
  }

  // Starts receiving some of the call's producers, unless each is already being received. They're asked for in one request:
  // every request from this page waits its turn behind the others, so asking one at a time made each stream wait for all the rest.
  private async receive(session: number, callId: Id, producers: { producerId: Id; userId: Id }[]): Promise<void> {
    const recvT = this.recvT;
    const device = this.device;
    const wanted = producers.filter((p) => !this.seen.has(p.producerId));
    if (!recvT || !device || wanted.length === 0) return;
    for (const p of wanted) this.seen.add(p.producerId);
    const forget = () => {
      for (const p of wanted) this.seen.delete(p.producerId);
    };
    let res: Awaited<ReturnType<GroupApi["groupMediaConsume"]>>;
    try {
      res = await this.api.groupMediaConsume(callId, wanted.map((p) => p.producerId), device.rtpCapabilities);
    } catch {
      forget();
      return;
    }
    if (!this.sfuLive(session)) return;
    if (!res.ok) return forget();
    for (const [i, { producerId, userId }] of wanted.entries()) {
      const item = res.consumers[i];
      // Closed before it arrived (its sender left): nothing to receive.
      if (!item) {
        this.seen.delete(producerId);
        continue;
      }
      try {
        const consumer = await recvT.consume({ id: item.id, producerId: item.producerId, kind: item.kind as ms.MediaKind, rtpParameters: item.rtpParameters as ms.RtpParameters });
        if (!this.sfuLive(session)) {
          consumer.close();
          return;
        }
        // Their left event came while this consume was on its way: they stay left, so nothing is received from them.
        if (!this.view.peers.some((p) => p.id === userId)) {
          consumer.close();
          this.seen.delete(producerId);
          continue;
        }
        // Frames are decrypted with the sender's key before the browser decodes them.
        const receiver = consumer.rtpReceiver;
        if (!receiver) {
          consumer.close();
          throw new Error("no receiver");
        }
        receiver.transform = new RTCRtpScriptTransform(this.frames(), { mode: "decrypt", senderId: userId });
        this.consumers.set(producerId, { userId, consumer });
        this.updatePeer(userId, { stream: this.streamOf(userId), connected: true, failed: false });
      } catch {
        this.seen.delete(producerId);
      }
    }
  }

  // ----- Frame encryption -----
  // Every frame of this person's media is encrypted with their own key before it leaves the browser, and every frame
  // received is decrypted with its sender's key (public/call-frames.mjs). Keys reach the others sealed to their devices,
  // through the server, which only carries them and can't read them.

  // The worker that encrypts and decrypts this call's media. Made when the call starts.
  private frames(): Worker {
    if (!this.worker) {
      const worker = new Worker("/call-frames.mjs", { type: "module" });
      worker.onmessage = (event: MessageEvent) => this.onWorkerMessage(event.data);
      this.worker = worker;
    }
    return this.worker;
  }

  // Readies the encryption for a call that is starting: the worker, and this person's own key. False when this browser
  // can't encrypt media through the media server, and the call then runs in mesh mode instead.
  private startCrypto(): boolean {
    if (!frameCryptoSupported()) return false;
    try {
      this.frames();
    } catch {
      return false;
    }
    this.ownKey = newFrameKey();
    this.sendOwnKey();
    return true;
  }

  private sendOwnKey() {
    const own = this.ownKey;
    if (own) this.frames().postMessage({ type: "send", keyId: own.keyId, raw: own.raw });
  }

  // A new key for this person's media, sent to everyone still in the call.
  private rotateKey(callId: Id) {
    this.ownKey = newFrameKey();
    this.sendOwnKey();
    this.shareKey(callId, this.view.peers.map((p) => p.id));
  }

  // Sends this person's current key to each of these people, sealed to their devices. Someone who can't take it simply
  // doesn't get it; they ask again when they need it.
  private shareKey(callId: Id, userIds: Id[]) {
    const own = this.ownKey;
    if (!own || userIds.length === 0) return;
    const msg = { kind: "key" as const, callId, keyId: own.keyId, key: toBase64(own.raw) };
    // One sealed message for all of them, since it's the same key for each: every device opens its own part of it.
    void sealCallKeyFor(userIds, msg)
      .then((cipher) => this.api.sendKey(callId, userIds, cipher))
      .catch(() => {});
  }

  // A key message from someone in the call. A key goes to the worker, to decrypt that person's media with. An ask gets
  // this person's key sent back.
  private async onKeys(callId: Id, from: Id, cipher: string) {
    const msg = await openCallKey(from, cipher).catch(() => null);
    if (!msg || msg.callId !== callId || this.view.phase !== "live" || this.view.callId !== callId) return;
    const inCall = this.view.peers.some((p) => p.id === from);
    if (msg.kind === "react") {
      if (inCall) this.showReaction(from, msg.emoji);
      return;
    }
    if (msg.kind === "hand") {
      if (!inCall) return;
      const peer = this.view.peers.find((p) => p.id === from);
      const was = peer?.hand === true;
      // A hand keeps its place in the queue while it stays up. One that went up before this person joined takes the time its
      // sender gives (never later than now); any other, the time it arrived.
      const now = Date.now();
      const handAt = !msg.up ? undefined : was ? peer?.handAt : msg.replay && msg.at ? Math.min(msg.at, now) : now;
      this.updatePeer(from, { hand: msg.up, handAt });
      if (msg.up && !was && !msg.replay) this.notice("hand", from);
      return;
    }
    if (msg.kind === "mute") {
      if (!inCall) return;
      if (!this.view.muted) this.toggleMute();
      this.notice("mutedYou", from);
      return;
    }
    // A voice chat's admins only: an ask to speak waits for this person's answer; a lowered hand goes down for everyone.
    if (msg.kind === "speak") {
      if (inCall && this.view.voiceChat && this.admins.has(from) && (this.view.muted || this.view.listening)) this.set({ speakAsk: from });
      return;
    }
    if (msg.kind === "lower") {
      if (!inCall || !this.view.voiceChat || !this.admins.has(from) || !this.view.hand) return;
      this.toggleHand();
      this.notice("loweredYou", from);
      return;
    }
    if (this.mode !== "sfu") return;
    if (msg.kind === "ask") return this.shareKey(callId, [from]);
    this.frames().postMessage({ type: "recv", senderId: from, keyId: msg.keyId, raw: fromBase64(msg.key) });
  }

  // The worker has frames from someone whose key it doesn't have, so that person is asked for their key again. Asks are
  // spaced out, so a key that never comes doesn't flood the server.
  private onWorkerMessage(msg: { type?: string; senderId?: Id }) {
    if (msg?.type !== "need" || !msg.senderId) return;
    const callId = this.view.callId;
    if (!callId || this.view.phase !== "live") return;
    const senderId = msg.senderId;
    const now = Date.now();
    if (now - (this.askedAt.get(senderId) ?? 0) < ASK_EVERY_MS) return;
    this.askedAt.set(senderId, now);
    void sealCallKey(senderId, { kind: "ask", callId })
      .then((cipher) => this.api.sendKey(callId, [senderId], cipher))
      .catch(() => {});
  }

  // Sends one of this person's tracks. The producer's first track is a blank one, and the encryption is put on its sender
  // before the real track takes its place, so none of the person's own media goes out unencrypted.
  private async produceSecure(sendT: ms.Transport, kind: "audio" | "video", real: MediaStreamTrack): Promise<ms.Producer> {
    const blank = blankTrack(kind);
    let producer: ms.Producer | null = null;
    try {
      // Opus sends almost nothing while the microphone hears silence (DTX), and carries enough to rebuild a lost packet (FEC).
      const codecOptions = kind === "audio" ? { opusDtx: true, opusFec: true } : undefined;
      producer = await sendT.produce({ track: blank.track, stopTracks: false, codecOptions, ...this.limit(kind) });
      const sender = producer.rtpSender;
      if (!sender) throw new Error("no sender");
      sender.transform = new RTCRtpScriptTransform(this.frames(), { mode: "encrypt", kind });
      await producer.replaceTrack({ track: real });
      return producer;
    } catch (err) {
      producer?.close();
      throw err;
    } finally {
      blank.stop();
    }
  }

  // The encodings a new producer is made with: a cap on what it sends when "use less data" is on.
  private limit(kind: "audio" | "video"): { encodings?: ms.RtpEncodingParameters[] } {
    if (kind === "video") return { encodings: this.videoEncodings() };
    if (!this.lessData) return {};
    return { encodings: [{ maxBitrate: LESS_AUDIO_BPS }] };
  }

  // The camera's encodings: one per simulcast layer, with the most each sends (less with "use less data"). Each has three
  // temporal layers (30, 15 and 7.5 frames a second), so the media server can also lower a picture's frame rate.
  private videoEncodings(): ms.RtpEncodingParameters[] {
    return VIDEO_LAYERS.map((layer, i) => ({
      rid: `r${i}`,
      scaleResolutionDownBy: layer.scaleResolutionDownBy,
      maxBitrate: this.lessData ? LESS_LAYER_BPS[i] : layer.maxBitrate,
      scalabilityMode: "L1T3",
    }));
  }

  // How the call screen shows someone's picture: the tile's size and whether it's on screen, or null when their tile is gone
  // (the call is minimised, say). The layer their video comes at follows from it.
  setTile(userId: Id, tile: TileSize | null) {
    if (tile) this.tiles.set(userId, tile);
    else this.tiles.delete(userId);
    this.applyLayers();
  }

  // The layer of each incoming video this person needs (wantFor). Only a change is sent to the media server.
  private applyLayers() {
    const callId = this.view.callId;
    if (!callId || this.mode !== "sfu") return;
    for (const entry of this.consumers.values()) {
      if (entry.consumer.kind !== "video") continue;
      const peer = this.view.peers.find((p) => p.id === entry.userId);
      if (!peer) continue;
      entry.want = this.wantFor(peer);
      if (entry.sent !== entry.want) this.askLayer(callId, entry);
    }
  }

  // What this person wants of someone's video: nothing while their tile is off screen, the largest layer for a shared
  // screen, otherwise the smallest layer that fills the tile on this screen. Before the tile is measured, it goes by how many
  // people are in the call. Pixel density counts up to 2: a sharper screen than that doesn't show a tile's picture better.
  private wantFor(peer: GroupPeer): number {
    const tile = this.tiles.get(peer.id);
    if (!tile) return layerFor(this.view.peers.length, peer.screen);
    if (!tile.visible) return -1;
    if (peer.screen) return 2;
    return layerForTile(tile, Math.min(globalThis.devicePixelRatio || 1, 2));
  }

  // Asks the media server for one video's layer. One ask at a time per video, so an older ask can't land after a newer one:
  // a change made meanwhile goes once the ask before it is answered.
  private askLayer(callId: Id, entry: Incoming) {
    if (entry.asking || entry.want === undefined) return;
    const want = entry.want;
    entry.asking = true;
    this.api.groupMediaLayer(callId, entry.consumer.id, want).then(
      (res) => {
        entry.asking = false;
        entry.sent = res.ok ? want : undefined;
        if (res.ok && entry.want !== want && callId === this.view.callId) this.askLayer(callId, entry);
      },
      () => {
        entry.asking = false;
        entry.sent = undefined;
      },
    );
  }

  // The camera or the screen goes out on the one video producer. The first track makes it, and later ones take its
  // place. These run one after another, and only for the session they were asked in.
  private putVideo(track: MediaStreamTrack | null): Promise<void> {
    // In a mesh call the camera or screen goes straight to the connections.
    if (this.mode === "mesh") {
      this.mesh?.setVideo(track, this.isScreen(track));
      return Promise.resolve();
    }
    const session = this.session;
    this.videoChain = this.videoChain.then(async () => {
      const sendT = this.sendT;
      if (!sendT || session !== this.session) return;
      try {
        if (this.videoP) await this.videoP.replaceTrack({ track });
        else if (track) {
          this.videoP = await this.produceSecure(sendT, "video", track);
          await this.capProducer(this.videoP);
        }
      } catch {
        // The track couldn't be used, so the picture stays as it was.
      }
    });
    return this.videoChain;
  }

  // Whether a track is the screen being shared, as opposed to the camera.
  private isScreen(track: MediaStreamTrack | null): boolean {
    return !!track && track === this.screenTrack;
  }

  // What the call should send right now: the screen while sharing, otherwise the camera.
  private outgoingVideo(): MediaStreamTrack | null {
    if (this.view.sharing && this.screenTrack) return this.screenTrack;
    return this.view.localStream?.getVideoTracks()[0] ?? null;
  }

  private live(session: number): boolean {
    return session === this.session && this.view.phase === "live";
  }

  // The media server path is still wanted: the call is live, on the server, and hasn't moved to mesh.
  private sfuLive(session: number): boolean {
    return this.live(session) && this.mode === "sfu";
  }

  // Connects the call's media: through the media server, or directly to the people in it when the call is mesh.
  // `offerTo` are the people this person makes the connection to (the ones who joined before, in a mesh call).
  private async connectCall(callId: Id, offerTo: Id[]): Promise<void> {
    if (this.mode === "mesh") return this.connectMesh(callId, offerTo);
    return this.connectMedia(callId);
  }

  // A mesh call: this person's microphone and camera go to each connection, and each connection is set up with an offer
  // from this person to each of `offerTo`. Anyone who joins later makes their own offer to this person.
  private connectMesh(callId: Id, offerTo: Id[]) {
    if (this.mesh) return;
    this.leaveMediaServer();
    this.mode = "mesh";
    const mesh = new MeshCall(
      callId,
      this.api,
      {
        stream: (userId, stream) => this.updatePeer(userId, { stream, connected: true, failed: false }),
        state: (userId, state) => {
          this.updatePeer(userId, { connected: state === "connected", failed: state === "failed" });
          if (state === "connected") {
            this.watchQuality();
            this.unwatchNetwork ??= watchNetwork(() => this.freshRoute(callId));
          }
        },
      },
      () => this.iceFor(),
      this.relayOnly,
    );
    this.mesh = mesh;
    mesh.setLessData(this.lessData);
    mesh.setAudio(this.screenMix?.track ?? this.view.localStream?.getAudioTracks()[0] ?? null);
    const video = this.outgoingVideo();
    mesh.setVideo(video, this.isScreen(video));
    for (const id of offerTo) void mesh.connect(id);
  }

  // The ice servers (the routes between two browsers), fetched once and again before a call when the relay's credentials
  // are getting old (they last some hours; app/actions.ts).
  private iceAt = 0;
  private async iceFor(): Promise<RTCIceServer[]> {
    if (!this.ice || Date.now() - this.iceAt > 20 * 60_000) {
      const ice = await this.api.iceServers().catch(() => null);
      if (ice) {
        this.ice = ice;
        this.iceAt = Date.now();
      }
      this.ice ??= [];
    }
    return this.ice;
  }

  // Takes this person off the media server: their transports close with their producers and consumers, and the frame
  // worker and key go with them. Local tracks stay, since a mesh call still sends them.
  private leaveMediaServer() {
    for (const timer of this.mending.values()) clearTimeout(timer);
    this.mending.clear();
    this.down.clear();
    if (this.giveUpTimer) clearTimeout(this.giveUpTimer);
    this.giveUpTimer = null;
    if (this.syncTimer) clearInterval(this.syncTimer);
    this.syncTimer = null;
    this.syncing = false;
    this.mediaReady = null;
    this.markMediaReady = null;
    this.pendingReceive = [];
    this.receiving = null;
    this.sendT?.close();
    this.recvT?.close();
    this.sendT = null;
    this.recvT = null;
    this.device = null;
    this.videoP = null;
    this.audioP = null;
    this.consumers.clear();
    this.seen.clear();
    this.worker?.terminate();
    this.worker = null;
    this.ownKey = null;
    this.askedAt.clear();
  }

  // A producer closed: its track stops, and the person's picture or voice goes with it.
  private drop(producerId: Id) {
    this.seen.delete(producerId);
    const entry = this.consumers.get(producerId);
    if (!entry) return;
    this.consumers.delete(producerId);
    entry.consumer.close();
    this.updatePeer(entry.userId, { stream: this.streamOf(entry.userId) });
  }

  // Everything received from this person goes: they left the call.
  private dropPeer(userId: Id) {
    for (const [producerId, entry] of Array.from(this.consumers)) {
      if (entry.userId !== userId) continue;
      entry.consumer.close();
      this.consumers.delete(producerId);
      this.seen.delete(producerId);
    }
  }

  private streamOf(userId: Id): MediaStream {
    return new MediaStream(Array.from(this.consumers.values()).filter((c) => c.userId === userId).map((c) => c.consumer.track));
  }

  // The people already in the call, as the server listed them when this person joined.
  private seat(participants: { userId: Id; video: boolean; screen: boolean; muted: boolean }[]) {
    for (const p of participants) this.upsertPeer(p.userId, { video: p.video, screen: p.screen, muted: p.muted === true, connected: false, failed: false });
  }

  private markFailed() {
    this.set({ peers: this.view.peers.map((p) => ({ ...p, connected: false, failed: true })) });
  }

  private upsertPeer(id: Id, patch: Partial<Omit<GroupPeer, "id">>) {
    this.holdQuiet(patch.stream);
    const peers = this.view.peers;
    if (peers.some((p) => p.id === id)) {
      this.set({ peers: peers.map((p) => (p.id === id ? { ...p, ...patch } : p)) });
    } else {
      this.set({ peers: [...peers, { id, video: false, screen: false, stream: null, connected: false, failed: false, muted: false, hand: false, ...patch }] });
    }
  }

  // Changes a person already in the call. Someone who has left stays left.
  private updatePeer(id: Id, patch: Partial<Omit<GroupPeer, "id">>) {
    if (!this.view.peers.some((p) => p.id === id)) return;
    this.holdQuiet(patch.stream);
    this.set({ peers: this.view.peers.map((p) => (p.id === id ? { ...p, ...patch } : p)) });
  }

  // Someone's sound that arrives while the call is on hold stays silent until it's taken off hold.
  private holdQuiet(stream: MediaStream | null | undefined) {
    if (this.view.held) stream?.getAudioTracks().forEach((t) => (t.enabled = false));
  }

  private announce() {
    const { callId, sharing, cameraOn, muted, held } = this.view;
    if (!callId) return;
    void this.api.groupState(callId, sharing || cameraOn, sharing, muted || held);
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
      const mic = this.view.localStream?.getAudioTracks()[0];
      if (mic && !this.view.listening) void this.sendAudio(mic);
    }
  }

  // What the call sends as this person's sound: to each person in a mesh call, or as the media server's audio.
  private async sendAudio(track: MediaStreamTrack): Promise<void> {
    if (this.mode === "mesh") this.mesh?.setAudio(track);
    else await this.audioP?.replaceTrack({ track }).catch(() => {});
  }

  private finish(reason: string, detail?: CallProblem) {
    this.teardown();
    this.set({
      phase: "ended",
      callId: this.view.callId,
      localStream: null,
      screenStream: null,
      sharing: false,
      cameraOn: false,
      muted: false,
      peers: [],
      endReason: reason,
      endedAt: Date.now(),
      error: detail ?? null,
      hand: false,
      reactions: [],
      notices: [],
      reconnecting: false,
      quality: null,
      held: false,
      muteCounts: {},
      lobby: [],
      admission: null,
      handAt: null,
      listening: false,
      speakAsk: null,
      locked: false,
    });
  }

  private teardown() {
    this.session++;
    this.opening = null;
    this.unwatchNetwork?.();
    this.unwatchNetwork = null;
    if (this.qualityTimer) clearInterval(this.qualityTimer);
    this.qualityTimer = null;
    this.lastSample = null;
    this.leaveMediaServer();
    this.mesh?.close();
    this.mesh = null;
    this.mode = "sfu";
    this.endScreenTrack();
    this.view.localStream?.getTracks().forEach((t) => t.stop());
    this.camera.stop();
  }
}

// Cleaned sound from noise cancellation that won't be used (the call ended while the microphone opened): let go.
function dropClean(clean: Promise<MediaStreamTrack> | undefined) {
  void clean?.then((t) => t.stop()).catch(() => {});
}
