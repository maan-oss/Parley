import { openCallSignal, sealCallSignal } from "@/lib/call-signal";
import type { SealedSignal, SignalPayload } from "@/lib/protocol";
import type { Id } from "@/lib/types";
import { LESS_LAYER_BPS, VIDEO_LAYERS, layerFor } from "./video-layers";
import { hasRelay } from "./call-controller";

// A group call in mesh mode: everyone in it connects directly to everyone else, one connection per person, with WebRTC's
// own encryption (DTLS-SRTP). That is how a browser that can't encrypt media through the media server still joins a call
// with end-to-end protection: the server only relays the setup messages, sealed to each person's devices (lib/call-signal.ts),
// so it can't read them, or put its own keys in place of the fingerprints they carry.

// How long the addresses of a connection may take to gather before its offer or answer goes out with the ones found by then.
const GATHER_MS = 4000;
// How many times a setup message that can't be sent yet is tried again, and how long apart.
const SEND_TRIES = 4;
const SEND_EVERY_MS = 1500;
// How many times a connection that failed is set up again, from the side that made its offer.
const RESTARTS = 3;
// An offer that has no answer after this long is sent again (a signal can arrive before the person it is for is ready to take
// it, and it isn't sent again by the server), up to this many times.
const OFFER_WAIT_MS = 6000;
const OFFER_RESENDS = 3;
// "Use less data for calls": the same caps as the media-server calls (group-call-controller.ts).
const LESS_AUDIO_BPS = 32_000;

export interface MeshApi {
  sendSignal(callId: Id, to: Id, cipher: string): Promise<{ ok: boolean }>;
}

export interface MeshHandlers {
  // The person's tracks have changed (one arrived): their stream is the one to show.
  stream(userId: Id, stream: MediaStream): void;
  // The connection to this person changed state.
  state(userId: Id, state: RTCPeerConnectionState): void;
}

interface Link {
  pc: RTCPeerConnection;
  // This person's audio and video transceivers on the connection: an offer makes them, and an answer takes the ones the offer made.
  audio: RTCRtpTransceiver | null;
  video: RTCRtpTransceiver | null;
  remoteAudio: MediaStreamTrack | null;
  remoteVideo: MediaStreamTrack | null;
  // This side made the offer for the connection (the later of the two to join), so it sets the connection up again if it fails.
  offerer: boolean;
  restarts: number;
}

// One person's connections in a mesh call. Each is set up with an offer and an answer, both sealed, with the addresses
// gathered in full first, so one message each way is all it takes. A later person to join makes the offer to each earlier one.
export class MeshCall {
  private links = new Map<Id, Link>();
  private closed = false;
  private audio: MediaStreamTrack | null = null;
  private video: MediaStreamTrack | null = null;
  private lessData = false;
  // Whether the screen, not the camera, is what this person sends (it's read as text, so it goes at the largest layer).
  private screen = false;
  // The ice servers are fetched once, and every connection waits for them.
  private ice: Promise<RTCIceServer[]>;

  constructor(
    private callId: Id,
    private api: MeshApi,
    private handlers: MeshHandlers,
    iceServers: () => Promise<RTCIceServer[]>,
    // "Protect IP address in calls": the connections go only through the server's relay.
    private relayOnly = false,
  ) {
    this.ice = iceServers();
  }

  // This person's microphone and camera (or screen), sent to everyone connected, and to anyone who connects later.
  setAudio(track: MediaStreamTrack | null) {
    this.audio = track;
    for (const link of this.links.values()) void link.audio?.sender.replaceTrack(track).catch(() => {});
  }

  setVideo(track: MediaStreamTrack | null, screen = false) {
    this.video = track;
    this.screen = screen;
    for (const link of this.links.values()) void link.video?.sender.replaceTrack(track).catch(() => {});
    this.recap();
  }

  setLessData(on: boolean) {
    this.lessData = on;
    this.recap();
  }

  // Sets up the connection to this person, making the offer. Gives up if the person leaves meanwhile (their connection is
  // then dropped, and a new one is made when they come back, from their side).
  async connect(userId: Id, restart = false, counted = true): Promise<void> {
    const link = await this.linkTo(userId);
    link.offerer = true;
    if (restart && counted) link.restarts++;
    await this.offerMedia(link);
    const pc = link.pc;
    for (let tries = 1; ; tries++) {
      if (this.closed || this.links.get(userId) !== link) return;
      try {
        await pc.setLocalDescription(await pc.createOffer({ iceRestart: restart }));
        await this.gathered(pc);
        if (this.closed || this.links.get(userId) !== link) return;
        this.cap(link);
        const sdp = pc.localDescription?.sdp;
        if (sdp) await this.send(userId, { kind: "offer", sdp });
        this.resendOffer(userId, link, 1);
        return;
      } catch {
        // The person's devices can't take the message yet (their keys are still being set up). Tried again, a few times.
        if (tries >= SEND_TRIES) return;
        await new Promise((resolve) => setTimeout(resolve, SEND_EVERY_MS));
      }
    }
  }

  // Sends the same offer again while it has no answer: an offer can reach the person before they are ready to take it, and
  // the server doesn't resend it. Stops once the answer is in, or the connection is gone.
  private resendOffer(userId: Id, link: Link, round: number) {
    setTimeout(() => void this.resendRound(userId, link, round), OFFER_WAIT_MS);
  }

  private async resendRound(userId: Id, link: Link, round: number): Promise<void> {
    if (this.closed || this.links.get(userId) !== link || link.pc.signalingState !== "have-local-offer") return;
    if (round > OFFER_RESENDS) return;
    const sdp = link.pc.localDescription?.sdp;
    if (sdp) {
      try {
        await this.send(userId, { kind: "offer", sdp });
      } catch {
        // Refused for now: the next round tries again.
      }
    }
    this.resendOffer(userId, link, round + 1);
  }

  // A sealed offer or answer from someone in the call. One that doesn't fit the connection (late, or out of order) is dropped.
  async onSignal(from: Id, sealed: SealedSignal): Promise<void> {
    if (this.closed) return;
    try {
      const payload = await openCallSignal(from, sealed).catch(() => null);
      if (!payload || this.closed) return;
      await this.apply(from, payload);
    } catch {
      // The connection is left as it is; the person's next offer, or a restart from the offering side, sets it up.
    }
  }

  // Ends the connection to someone who left the call.
  drop(userId: Id) {
    const link = this.links.get(userId);
    if (!link) return;
    this.links.delete(userId);
    link.pc.close();
    this.recap();
  }

  // The connections' counters, for how good the call's connection is (call-devices.ts).
  async stats(): Promise<RTCStatsReport[]> {
    const reports = await Promise.all([...this.links.values()].map((link) => link.pc.getStats().catch(() => null)));
    return reports.filter((r): r is RTCStatsReport => r !== null);
  }

  // The network under the call changed (call-network.ts): each connection this side made looks for a fresh route now (an ICE
  // restart), without counting against the restarts a failing connection gets. The others are restarted from their side.
  freshRoutes() {
    for (const [userId, link] of this.links) if (link.offerer && link.pc.connectionState !== "closed") void this.connect(userId, true, false);
  }

  close() {
    this.closed = true;
    for (const link of this.links.values()) link.pc.close();
    this.links.clear();
  }

  private async apply(from: Id, payload: SignalPayload): Promise<void> {
    if (payload.kind !== "offer" && payload.kind !== "answer") return;
    const link = await this.linkTo(from);
    if (this.closed) return;
    const pc = link.pc;
    if (payload.kind === "offer") {
      // The same offer again: the first answer may not have arrived, so this one is answered again, as it was.
      if (pc.remoteDescription?.sdp === payload.sdp) {
        const answer = pc.localDescription;
        if (answer?.type === "answer" && answer.sdp && pc.signalingState === "stable") await this.send(from, { kind: "answer", sdp: answer.sdp });
        return;
      }
      // The offer makes the audio and video transceivers. This side's tracks go on them before the answer is made, so the
      // answer sends them: a transceiver with no track is answered as one that only receives.
      await pc.setRemoteDescription({ type: "offer", sdp: payload.sdp });
      await this.answerMedia(link);
      await pc.setLocalDescription(await pc.createAnswer());
      await this.gathered(pc);
      this.cap(link);
      const sdp = pc.localDescription?.sdp;
      if (sdp) await this.send(from, { kind: "answer", sdp });
      return;
    }
    // An answer is for the offer this side made. Anything else is a stale message, and is ignored.
    if (link.offerer && pc.signalingState === "have-local-offer") await pc.setRemoteDescription({ type: "answer", sdp: payload.sdp });
  }

  // The connection to this person, made if it isn't yet. Waiting for the ice servers first means nothing is made twice.
  private async linkTo(userId: Id): Promise<Link> {
    const iceServers = await this.ice;
    const existing = this.links.get(userId);
    if (existing) return existing;
    const pc = new RTCPeerConnection({ iceServers, iceTransportPolicy: this.relayOnly && hasRelay(iceServers) ? "relay" : "all" });
    const link: Link = { pc, audio: null, video: null, remoteAudio: null, remoteVideo: null, offerer: false, restarts: 0 };
    // The stream the tile shows: this person's audio and video as they are now.
    const publish = () => {
      const tracks = [link.remoteAudio, link.remoteVideo].filter((t): t is MediaStreamTrack => t !== null);
      this.handlers.stream(userId, new MediaStream(tracks));
    };
    pc.ontrack = (event) => {
      if (event.track.kind === "audio") link.remoteAudio = event.track;
      else link.remoteVideo = event.track;
      publish();
      // A received track is muted until its first packets arrive, and a player that loaded it while muted may not show it
      // afterwards (WebKit). So the stream is handed over again once the track plays.
      event.track.addEventListener("unmute", publish);
    };
    pc.onconnectionstatechange = () => {
      if (this.closed || this.links.get(userId) !== link) return;
      this.handlers.state(userId, pc.connectionState);
      if (pc.connectionState === "failed" && link.offerer && link.restarts < RESTARTS) void this.connect(userId, true);
      // Dropped: a fresh route after a moment if it hasn't come back by itself, rather than waiting for the browser to give
      // up on it (half a minute).
      if (pc.connectionState === "disconnected" && link.offerer)
        setTimeout(() => {
          if (!this.closed && this.links.get(userId) === link && pc.connectionState === "disconnected" && link.restarts < RESTARTS) void this.connect(userId, true);
        }, 2000);
    };
    this.links.set(userId, link);
    this.recap();
    return link;
  }

  // The transceivers for an offer: made here, with this side's tracks on them.
  private async offerMedia(link: Link): Promise<void> {
    if (link.audio && link.video) return;
    link.audio = link.pc.addTransceiver("audio", { direction: "sendrecv" });
    link.video = link.pc.addTransceiver("video", { direction: "sendrecv" });
    await Promise.all([
      link.audio.sender.replaceTrack(this.audio).catch(() => {}),
      link.video.sender.replaceTrack(this.video).catch(() => {}),
    ]);
  }

  // The transceivers for an answer: the ones the offer just made, with this side's tracks on them and sending.
  private async answerMedia(link: Link): Promise<void> {
    const made = link.pc.getTransceivers();
    if (!link.audio) link.audio = made.find((t) => t.receiver.track.kind === "audio") ?? null;
    if (!link.video) link.video = made.find((t) => t.receiver.track.kind === "video") ?? null;
    const sends: Promise<void>[] = [];
    for (const [transceiver, track] of [
      [link.audio, this.audio],
      [link.video, this.video],
    ] as const) {
      if (!transceiver) continue;
      transceiver.direction = "sendrecv";
      sends.push(transceiver.sender.replaceTrack(track).catch(() => {}));
    }
    await Promise.all(sends);
  }

  // Waits until the addresses are all gathered, or the time runs out, so the message carries them all.
  private gathered(pc: RTCPeerConnection): Promise<void> {
    if (pc.iceGatheringState === "complete") return Promise.resolve();
    return new Promise((resolve) => {
      const done = () => {
        if (pc.iceGatheringState !== "complete") return;
        clearTimeout(timer);
        pc.removeEventListener("icegatheringstatechange", done);
        resolve();
      };
      const timer = setTimeout(() => {
        pc.removeEventListener("icegatheringstatechange", done);
        resolve();
      }, GATHER_MS);
      pc.addEventListener("icegatheringstatechange", done);
    });
  }

  // Sends a sealed offer or answer to one person. Throws when they can't receive it yet.
  private async send(to: Id, payload: SignalPayload): Promise<void> {
    const sealed = await sealCallSignal(to, payload);
    const res = await this.api.sendSignal(this.callId, to, sealed.cipher);
    if (!res.ok) throw new Error("signal refused");
  }

  // Sets every connection's send limits again, when the call's people or the picture being sent change.
  private recap() {
    for (const link of this.links.values()) this.cap(link);
  }

  // Sets what one connection's audio and video send. A picture is only as big as its tile, so the more people in the call,
  // the smaller each picture is sent (layerFor). "Use less data" sends less again.
  private cap(link: Link) {
    const layer = layerFor(this.links.size, this.screen);
    for (const [transceiver, kind] of [
      [link.audio, "audio"],
      [link.video, "video"],
    ] as const) {
      if (!transceiver) continue;
      try {
        const sender = transceiver.sender;
        const params = sender.getParameters();
        if (!params.encodings?.length) continue;
        for (const e of params.encodings) {
          if (kind === "video") {
            e.scaleResolutionDownBy = VIDEO_LAYERS[layer].scaleResolutionDownBy;
            e.maxBitrate = this.lessData ? LESS_LAYER_BPS[layer] : VIDEO_LAYERS[layer].maxBitrate;
          } else if (this.lessData) {
            e.maxBitrate = LESS_AUDIO_BPS;
          } else {
            delete e.maxBitrate;
          }
        }
        void sender.setParameters(params).catch(() => {});
      } catch {
        // The browser doesn't allow the change yet; the call goes on at its own rate.
      }
    }
  }
}
