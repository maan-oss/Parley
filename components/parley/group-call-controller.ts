import type { Device, types as ms } from "mediasoup-client";
import type { GroupEvent } from "@/lib/protocol";
import type { CallMedia, Id, User } from "@/lib/types";
import type { Key } from "@/lib/i18n";
import { failure, type Failure } from "@/lib/i18n/errors";
import type { CallProblem } from "./call-controller";
import { captureForCall, deviceProblem } from "./call-media";

// "Use less data for calls": the most each sender may send. The same limits as the one-to-one calls (call-controller.ts).
const LESS_VIDEO_BPS = 300_000;
const LESS_AUDIO_BPS = 32_000;

// Browser side of a group call, and of a call link's room. Each person sends their microphone and camera (or screen)
// to the media server once, and receives everyone else's from it: a mediasoup selective forwarding unit
// (lib/server/sfu.ts). So each browser has two connections to the server, one to send and one to receive. The
// server says when a track starts or stops (the "producer" events), and tells a new person who is already sending.
// Who is in the call comes from lib/server/calls.ts. The media travels browser to server, encrypted with DTLS-SRTP.
// The camera and a screen share take turns on one video producer (replaceTrack), so switching between them needs
// no new announcement.

export type GroupPhase = "idle" | "incoming" | "live" | "ended";

export interface GroupPeer {
  id: Id;
  video: boolean;
  screen: boolean;
  stream: MediaStream | null;
  connected: boolean;
  failed: boolean;
}

export interface GroupLive {
  callId: Id;
  count: number;
  media: CallMedia;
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
  // Who rang, while the incoming card is up.
  from: User | null;
  startedAt: number | null;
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
}

type Res = { ok: true } | Failure;
type Joined = { ok: true; callId: string; participants: { userId: string; video: boolean; screen: boolean }[] } | Failure;

// The server's side of a call, as the browser calls it. The media server's parameters are passed through as
// they came (`unknown` here); mediasoup-client's types are applied where they're read.
interface GroupApi {
  startGroupCall(chatId: Id, media: CallMedia): Promise<{ ok: true; callId?: string } | Failure>;
  joinGroupCall(callId: Id): Promise<Joined>;
  joinCallLink(linkId: Id): Promise<Joined>;
  leaveGroupCall(callId: Id): Promise<Res>;
  groupState(callId: Id, video: boolean, screen: boolean): Promise<Res>;
  groupMediaRoom(callId: Id): Promise<{ ok: true; rtpCapabilities: unknown; producers: { producerId: Id; userId: Id; kind: string }[] } | Failure>;
  groupMediaTransport(callId: Id, direction: "send" | "recv"): Promise<{ ok: true; id: Id; iceParameters: unknown; iceCandidates: unknown; dtlsParameters: unknown } | Failure>;
  groupMediaConnect(callId: Id, direction: "send" | "recv", dtlsParameters: unknown): Promise<Res>;
  groupMediaProduce(callId: Id, track: "audio" | "video", rtpParameters: unknown): Promise<{ ok: true; id: Id } | Failure>;
  groupMediaConsume(callId: Id, producerId: Id, rtpCapabilities: unknown): Promise<{ ok: true; id: Id; producerId: Id; kind: string; rtpParameters: unknown } | Failure>;
  iceServers(): Promise<RTCIceServer[]>;
}

// How a group call (or a call link's room) ended, as the screen says it. Anything else shows the error that
// ended it, or calls.status.ended.
export const GROUP_END_KEY: Record<string, Key> = {
  hangup: "calls.status.ended",
  timeout: "group-call.end.timeout",
  permission: "group-call.end.permission",
  revoked: "group-call.end.revoked",
  expired: "group-call.end.expired",
};

const EMPTY: GroupView = {
  phase: "idle",
  room: "chat",
  callId: null,
  chatId: null,
  chatName: "",
  chatHue: 200,
  media: "voice",
  from: null,
  startedAt: null,
  muted: false,
  cameraOn: false,
  sharing: false,
  localStream: null,
  screenStream: null,
  peers: [],
  live: {},
  endReason: null,
  error: null,
};

export class GroupCallController {
  private view: GroupView = EMPTY;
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
  // The remote producers received, by producer id, with the person who sent each.
  private consumers = new Map<Id, { userId: Id; consumer: ms.Consumer }>();
  // Producer ids being received (or received), so an announcement and the room's list don't both start one.
  private seen = new Set<Id>();
  // Resolves once this session's transports are up. Announcements that come earlier wait for it.
  private mediaReady: Promise<void> | null = null;
  private markMediaReady: (() => void) | null = null;
  // Camera and screen changes go out one at a time, so two at once can't make two video producers.
  private videoChain: Promise<void> = Promise.resolve();
  private screenTrack: MediaStreamTrack | null = null;

  constructor(api: GroupApi) {
    this.api = api;
  }

  // Turned on or off from Settings → Storage and data. The producers in the call take the new limit at once.
  setLessData(on: boolean) {
    this.lessData = on;
    for (const p of [this.audioP, this.videoP]) if (p) void this.capProducer(p);
  }

  // Sets the most a producer sends: the sound and the picture are capped with "use less data" on, and left to the browser
  // otherwise. The limit is on the producer's own sender, so it holds through a camera or screen change.
  private async capProducer(p: ms.Producer) {
    const sender = p.rtpSender;
    if (!sender) return;
    try {
      const params = sender.getParameters();
      if (!params.encodings?.length) return;
      const max = this.lessData ? (p.kind === "video" ? LESS_VIDEO_BPS : LESS_AUDIO_BPS) : undefined;
      for (const e of params.encodings) {
        if (max) e.maxBitrate = max;
        else delete e.maxBitrate;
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
    for (const fn of this.listeners) fn();
  }

  // ----- Starting, joining, leaving -----

  async start(chatId: Id, chatName: string, chatHue: number, media: CallMedia): Promise<void> {
    if (this.view.phase === "live" || this.view.phase === "incoming") return;
    this.reset();
    // The call shows as live before the server answers. Its id arrives on the event that announces the call.
    this.set({ phase: "live", chatId, chatName, chatHue, media, startedAt: Date.now(), endReason: null, error: null });
    const session = this.session;
    const { stream: local, problem } = await captureForCall(media);
    if (session !== this.session) return local?.getTracks().forEach((t) => t.stop());
    if (!local) return this.finish("permission", problem ?? undefined);
    this.set({ localStream: local, cameraOn: local.getVideoTracks().length > 0, error: problem });
    const res = await this.api.startGroupCall(chatId, media);
    if (session !== this.session) {
      // Left while the call was being started: the server is told, so the person isn't left seated in it.
      if (res.ok && res.callId) void this.api.leaveGroupCall(res.callId).catch(() => {});
      return;
    }
    if (!res.ok) return this.finish("failed", res);
    if (res.callId) this.set({ callId: res.callId });
    if (!this.view.callId) return this.finish("failed", failure("calls.ended"));
    if (this.live(session)) this.announce();
    await this.connectMedia(this.view.callId);
  }

  async join(chatId: Id, chatName: string, chatHue: number): Promise<void> {
    const live = this.view.live[chatId];
    if (!live || this.view.phase === "live") return;
    this.reset();
    this.set({ phase: "live", callId: live.callId, chatId, chatName, chatHue, media: live.media, startedAt: Date.now(), endReason: null, error: null });
    const session = this.session;
    const { stream: local, problem } = await captureForCall(live.media);
    if (session !== this.session) return local?.getTracks().forEach((t) => t.stop());
    if (!local) return this.finish("permission", problem ?? undefined);
    this.set({ localStream: local, cameraOn: local.getVideoTracks().length > 0, error: problem });
    const res = await this.api.joinGroupCall(live.callId);
    if (session !== this.session) {
      // Left while the join was on its way: the server is told, so the person isn't left seated in the call.
      if (res.ok) void this.api.leaveGroupCall(res.callId).catch(() => {});
      return;
    }
    if (!res.ok) return this.finish("failed", res);
    this.seat(res.participants);
    await this.connectMedia(res.callId);
    if (this.live(session)) this.announce();
  }

  // Joins a call link's room, opening it if nobody is in it yet. The server checks the person holds the link.
  // The call's id comes back from the join, or first on the "live" event the join sends to everyone the
  // link concerns, which reaches this browser before any other person's producer can.
  async enterLink(linkId: Id, name: string, hue: number, media: CallMedia): Promise<void> {
    if (this.view.phase === "live" || this.view.phase === "incoming") return;
    this.reset();
    this.set({ phase: "live", room: "link", callId: null, chatId: linkId, chatName: name, chatHue: hue, media, startedAt: Date.now(), endReason: null, error: null });
    const session = this.session;
    const { stream: local, problem } = await captureForCall(media);
    if (session !== this.session) return local?.getTracks().forEach((t) => t.stop());
    if (!local) return this.finish("permission", problem ?? undefined);
    this.set({ localStream: local, cameraOn: local.getVideoTracks().length > 0, error: problem });
    const res = await this.api.joinCallLink(linkId);
    if (!res.ok) return this.finish("failed", res);
    // Left (or ended) while the join was on its way.
    const after = this.getView();
    if (after.phase !== "live" || after.chatId !== linkId) {
      void this.api.leaveGroupCall(res.callId);
      return;
    }
    this.set({ callId: res.callId });
    this.seat(res.participants);
    await this.connectMedia(res.callId);
    this.announce();
  }

  async accept(): Promise<void> {
    const { chatId, chatName, chatHue, phase } = this.view;
    if (!chatId || phase !== "incoming") return;
    await this.join(chatId, chatName, chatHue);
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
    this.set({ ...EMPTY, live: this.view.live });
  }

  // ----- Controls -----

  toggleMute() {
    const muted = !this.view.muted;
    this.view.localStream?.getAudioTracks().forEach((t) => (t.enabled = !muted));
    this.set({ muted });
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
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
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
    await this.putVideo(track);
    this.set({ localStream: local, cameraOn: true, sharing: false, screenStream: null, error: null });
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
    await this.putVideo(track);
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
          live: { ...this.view.live, [event.chatId]: { callId: event.callId, count: 0, media: event.media } },
        });
        return;
      }
      case "live": {
        const live = { ...this.view.live };
        if (event.callId) live[event.chatId] = { callId: event.callId, count: event.count, media: event.media };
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
        this.upsertPeer(event.userId, { video: event.video, screen: event.screen, connected: false, failed: false });
        return;
      case "left":
        if (event.callId !== this.view.callId) return;
        this.dropPeer(event.userId);
        this.set({ peers: this.view.peers.filter((p) => p.id !== event.userId) });
        return;
      case "state":
        if (event.callId !== this.view.callId) return;
        this.updatePeer(event.userId, { video: event.video, screen: event.screen });
        return;
      case "producer": {
        if (event.callId !== this.view.callId || this.view.phase !== "live") return;
        const { callId, producerId, userId } = event;
        const session = this.session;
        void this.mediaReady?.then(() => this.receive(session, callId, producerId, userId));
        return;
      }
      case "producerClosed":
        if (event.callId !== this.view.callId) return;
        this.drop(event.producerId);
        return;
      case "ended":
        if (event.callId !== this.view.callId) return;
        if (this.view.phase === "incoming") return this.reset();
        if (this.view.phase === "live") this.finish(event.reason);
        return;
    }
  }

  // ----- Media -----

  // Joins the call's media room. Sets up this person's send and receive connections, sends the microphone and any
  // camera or screen, and receives everyone already sending. Anyone who starts sending after this is announced.
  private async connectMedia(callId: Id): Promise<void> {
    const session = this.session;
    if (!this.live(session)) return;
    this.mediaReady = new Promise<void>((resolve) => (this.markMediaReady = () => resolve()));
    try {
      const room = await this.api.groupMediaRoom(callId);
      if (!this.live(session)) return;
      if (!room.ok) return this.leaveFailed(callId, room);
      // The media library is large and only group calls use it, so it loads when a call's media connects.
      const { Device } = await import("mediasoup-client");
      const device = new Device();
      await device.load({ routerRtpCapabilities: room.rtpCapabilities as ms.RtpCapabilities });
      this.ice ??= await this.api.iceServers();
      const sendT = await this.openTransport(callId, "send", device);
      const recvT = await this.openTransport(callId, "recv", device);
      if (!this.live(session)) {
        sendT.close();
        recvT.close();
        return;
      }
      this.device = device;
      this.sendT = sendT;
      this.recvT = recvT;
      this.markMediaReady?.();
      const audio = this.view.localStream?.getAudioTracks()[0];
      if (audio) this.audioP = await sendT.produce({ track: audio, stopTracks: false, ...this.limit("audio") });
      await this.putVideo(this.outgoingVideo());
      await Promise.all(room.producers.map((p) => this.receive(session, callId, p.producerId, p.userId)));
    } catch {
      if (this.live(session)) this.leaveFailed(callId, failure("calls.mediaFailed"));
    }
  }

  // The media couldn't be set up or kept: the person leaves the call on the server too, so the others don't see them
  // in it, and the screen says why it ended.
  private leaveFailed(callId: Id, detail: CallProblem) {
    void this.api.leaveGroupCall(callId).catch(() => {});
    this.finish("failed", detail);
  }

  private async openTransport(callId: Id, direction: "send" | "recv", device: Device): Promise<ms.Transport> {
    const p = await this.api.groupMediaTransport(callId, direction);
    if (!p.ok) throw new Error(p.error);
    const options = {
      id: p.id,
      iceParameters: p.iceParameters as ms.IceParameters,
      iceCandidates: p.iceCandidates as ms.IceCandidate[],
      dtlsParameters: p.dtlsParameters as ms.DtlsParameters,
      iceServers: this.ice ?? [],
    };
    const transport = direction === "send" ? device.createSendTransport(options) : device.createRecvTransport(options);
    transport.on("connect", ({ dtlsParameters }, ok, fail) => {
      this.api.groupMediaConnect(callId, direction, dtlsParameters).then((r) => (r.ok ? ok() : fail(new Error(r.error))), fail);
    });
    transport.on("connectionstatechange", (state) => {
      if (state === "failed") this.markFailed();
    });
    if (direction === "send") {
      transport.on("produce", ({ kind, rtpParameters }, ok, fail) => {
        this.api.groupMediaProduce(callId, kind === "video" ? "video" : "audio", rtpParameters).then((r) => (r.ok ? ok({ id: r.id }) : fail(new Error(r.error))), fail);
      });
    }
    return transport;
  }

  // Starts receiving one of the call's producers, unless it's already being received.
  private async receive(session: number, callId: Id, producerId: Id, userId: Id): Promise<void> {
    const recvT = this.recvT;
    const device = this.device;
    if (!recvT || !device || this.seen.has(producerId)) return;
    this.seen.add(producerId);
    try {
      const res = await this.api.groupMediaConsume(callId, producerId, device.rtpCapabilities);
      if (!this.live(session)) return;
      if (!res.ok) {
        // Closed before it arrived (its sender left): nothing to receive.
        this.seen.delete(producerId);
        return;
      }
      const consumer = await recvT.consume({ id: res.id, producerId: res.producerId, kind: res.kind as ms.MediaKind, rtpParameters: res.rtpParameters as ms.RtpParameters });
      if (!this.live(session)) {
        consumer.close();
        return;
      }
      this.consumers.set(producerId, { userId, consumer });
      this.upsertPeer(userId, { stream: this.streamOf(userId), connected: true, failed: false });
    } catch {
      this.seen.delete(producerId);
    }
  }

  // The encodings a new producer is made with: a cap on what it sends when "use less data" is on.
  private limit(kind: "audio" | "video"): { encodings?: ms.RtpEncodingParameters[] } {
    if (!this.lessData) return {};
    return { encodings: [{ maxBitrate: kind === "video" ? LESS_VIDEO_BPS : LESS_AUDIO_BPS }] };
  }

  // The camera or the screen goes out on the one video producer. The first track makes it, and later ones take its
  // place. These run one after another, and only for the session they were asked in.
  private putVideo(track: MediaStreamTrack | null): Promise<void> {
    const session = this.session;
    this.videoChain = this.videoChain.then(async () => {
      const sendT = this.sendT;
      if (!sendT || session !== this.session) return;
      try {
        if (this.videoP) await this.videoP.replaceTrack({ track });
        else if (track) {
          this.videoP = await sendT.produce({ track, stopTracks: false, ...this.limit("video") });
          await this.capProducer(this.videoP);
        }
      } catch {
        // The track couldn't be used, so the picture stays as it was.
      }
    });
    return this.videoChain;
  }

  // What the call should send right now: the screen while sharing, otherwise the camera.
  private outgoingVideo(): MediaStreamTrack | null {
    if (this.view.sharing && this.screenTrack) return this.screenTrack;
    return this.view.localStream?.getVideoTracks()[0] ?? null;
  }

  private live(session: number): boolean {
    return session === this.session && this.view.phase === "live";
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
  private seat(participants: { userId: Id; video: boolean; screen: boolean }[]) {
    for (const p of participants) this.upsertPeer(p.userId, { video: p.video, screen: p.screen, connected: false, failed: false });
  }

  private markFailed() {
    this.set({ peers: this.view.peers.map((p) => ({ ...p, connected: false, failed: true })) });
  }

  private upsertPeer(id: Id, patch: Partial<Omit<GroupPeer, "id">>) {
    const peers = this.view.peers;
    if (peers.some((p) => p.id === id)) {
      this.set({ peers: peers.map((p) => (p.id === id ? { ...p, ...patch } : p)) });
    } else {
      this.set({ peers: [...peers, { id, video: false, screen: false, stream: null, connected: false, failed: false, ...patch }] });
    }
  }

  // Changes a person already in the call. Someone who has left stays left.
  private updatePeer(id: Id, patch: Partial<Omit<GroupPeer, "id">>) {
    if (!this.view.peers.some((p) => p.id === id)) return;
    this.set({ peers: this.view.peers.map((p) => (p.id === id ? { ...p, ...patch } : p)) });
  }

  private announce() {
    const { callId, sharing, cameraOn } = this.view;
    if (!callId) return;
    void this.api.groupState(callId, sharing || cameraOn, sharing);
  }

  private endScreenTrack() {
    const track = this.screenTrack;
    this.screenTrack = null;
    track?.stop();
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
      error: detail ?? null,
    });
  }

  private teardown() {
    this.session++;
    this.mediaReady = null;
    this.markMediaReady = null;
    // Closing a transport closes the producers and consumers on it.
    this.sendT?.close();
    this.recvT?.close();
    this.sendT = null;
    this.recvT = null;
    this.device = null;
    this.videoP = null;
    this.audioP = null;
    this.consumers.clear();
    this.seen.clear();
    this.endScreenTrack();
    this.view.localStream?.getTracks().forEach((t) => t.stop());
  }
}
