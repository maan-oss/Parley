import os from "node:os";
import * as mediasoup from "mediasoup";

// The media server for group calls and call-link rooms: a mediasoup selective forwarding unit. Each person sends
// their microphone and camera (or screen) once, to the server, and the server sends each of them to everyone else
// in the room. Each browser has a send connection (a transport) and a receive connection, and a producer is one
// track going up, a consumer one coming down. The people in a room (and whether the call is live) come from
// lib/server/calls.ts; this file only moves the media. Encryption is between each browser and the server (DTLS-SRTP).
//
// One mediasoup worker runs per slot (PARLEY_SFU_WORKERS), each in its own process. A room gets one router, on the
// next worker in turn. The workers, rooms and their peers live on globalThis, as the live calls do, so every Next.js
// runtime sees the same ones.

type Worker = mediasoup.types.Worker;
type Router = mediasoup.types.Router;
type WebRtcTransport = mediasoup.types.WebRtcTransport;
type Producer = mediasoup.types.Producer;
type Consumer = mediasoup.types.Consumer;
type MediaKind = mediasoup.types.MediaKind;
type RtpCodecCapability = mediasoup.types.RtpCodecCapability;
type DtlsParameters = mediasoup.types.DtlsParameters;
type RtpCapabilities = mediasoup.types.RtpCapabilities;
type RtpParameters = mediasoup.types.RtpParameters;

// Opus for voice and VP8 for pictures. Both browsers and the server agree on these.
const MEDIA_CODECS: RtpCodecCapability[] = [
  { kind: "audio", mimeType: "audio/opus", clockRate: 48000, channels: 2, preferredPayloadType: 111 },
  { kind: "video", mimeType: "video/VP8", clockRate: 90000, preferredPayloadType: 96 },
];

// Every transport listens on UDP and TCP, and takes a port from this range. Each person has two transports and
// each transport uses one port per protocol, so the range limits how many people can be in calls at once.
const ANNOUNCED_IP = process.env.PARLEY_SFU_ANNOUNCED_IP?.trim() || "127.0.0.1";

function intEnv(name: string, fallback: number, min: number, max: number): number {
  const n = Number(process.env[name]);
  return Number.isInteger(n) && n >= min && n <= max ? n : fallback;
}

// The most people in one group call or call-link room (PARLEY_CALL_MAX, 1 to 32). Read when it is asked, so the
// count the screens show and the count the server enforces are the same.
export function callMax(): number {
  return intEnv("PARLEY_CALL_MAX", 16, 1, 32);
}

export interface TransportParams {
  id: string;
  iceParameters: unknown;
  iceCandidates: unknown;
  dtlsParameters: unknown;
}

export interface RemoteProducer {
  producerId: string;
  userId: string;
  kind: MediaKind;
}

export interface ConsumerParams {
  id: string;
  producerId: string;
  kind: MediaKind;
  rtpParameters: unknown;
}

type Direction = "send" | "recv";

interface Peer {
  send: WebRtcTransport | null;
  recv: WebRtcTransport | null;
  producers: Map<string, Producer>;
  consumers: Map<string, Consumer>;
}

interface Room {
  id: string;
  worker: Worker;
  router: Router;
  peers: Map<string, Peer>;
}

interface Sfu {
  // The running workers, or null until they start (and again after they all die).
  pool: Worker[] | null;
  starting: Promise<Worker[]> | null;
  next: number;
  rooms: Map<string, Room>;
  // Rooms being made, so two joins at once share one router.
  opening: Map<string, Promise<Room>>;
  // Told when a worker dies and takes a room with it, so the call in it can end (lib/server/calls.ts).
  roomLost?: (roomId: string) => void;
}

// Most tracks one person may send (microphone, camera, screen, and a spare), and most they may receive.
const MAX_PRODUCERS = 6;
export const MAX_CONSUMERS = 2 * 32 + 8;

export function onRoomLost(handler: (roomId: string) => void) {
  sfu.roomLost = handler;
}

type Globals = typeof globalThis & { __parleySfu?: Sfu };
const sfu: Sfu = ((globalThis as Globals).__parleySfu ??= { pool: null, starting: null, next: 0, rooms: new Map(), opening: new Map() });

async function startWorkers(): Promise<Worker[]> {
  const count = intEnv("PARLEY_SFU_WORKERS", Math.max(1, Math.min(2, os.cpus().length)), 1, 64);
  const rtcMinPort = intEnv("PARLEY_SFU_MIN_PORT", 40000, 1024, 65535);
  const rtcMaxPort = Math.max(rtcMinPort, intEnv("PARLEY_SFU_MAX_PORT", 40100, 1024, 65535));
  // Every worker is started, even if one fails, so a worker that did start is kept rather than left running unused.
  const results = await Promise.allSettled(Array.from({ length: count }, () => mediasoup.createWorker({ logLevel: "warn", rtcMinPort, rtcMaxPort })));
  const started: Worker[] = [];
  let firstError: unknown = null;
  for (const r of results) {
    if (r.status === "fulfilled") started.push(r.value);
    else firstError ??= r.reason;
  }
  if (started.length === 0) throw firstError ?? new Error("no media worker started");
  if (firstError) console.error("[sfu] a media worker did not start", firstError);
  for (const worker of started) {
    worker.on("died", (error) => {
      console.error("[sfu] a media worker died; its rooms are gone", error);
      if (sfu.pool) sfu.pool = sfu.pool.filter((w) => w !== worker);
      for (const [id, room] of [...sfu.rooms]) {
        if (room.worker !== worker) continue;
        sfu.rooms.delete(id);
        sfu.roomLost?.(id);
      }
    });
  }
  return started;
}

function workers(): Promise<Worker[]> {
  if (sfu.pool?.length) return Promise.resolve(sfu.pool);
  sfu.starting ??= startWorkers().then(
    (ws) => {
      sfu.pool = ws;
      sfu.starting = null;
      return ws;
    },
    (err: unknown) => {
      sfu.starting = null;
      throw err;
    },
  );
  return sfu.starting;
}

async function makeRoom(id: string): Promise<Room> {
  const pool = await workers();
  const worker = pool[sfu.next++ % pool.length];
  const router = await worker.createRouter({ mediaCodecs: MEDIA_CODECS });
  return { id, worker, router, peers: new Map() };
}

// The room for a call, made on first use. Resolves with the room once its router is ready.
export function openRoom(roomId: string): Promise<Room> {
  const open = sfu.rooms.get(roomId);
  if (open) return Promise.resolve(open);
  const pending = sfu.opening.get(roomId);
  if (pending) return pending;
  const next: Promise<Room> = makeRoom(roomId).then(
    (room) => {
      // Closed while its router was being made: close the router too.
      if (sfu.opening.get(roomId) !== next) {
        room.router.close();
        throw new Error("room closed");
      }
      sfu.opening.delete(roomId);
      sfu.rooms.set(roomId, room);
      return room;
    },
    (err: unknown) => {
      if (sfu.opening.get(roomId) === next) sfu.opening.delete(roomId);
      throw err;
    },
  );
  sfu.opening.set(roomId, next);
  return next;
}

function roomOf(roomId: string): Room | undefined {
  return sfu.rooms.get(roomId);
}

function peerOf(room: Room, userId: string): Peer {
  let peer = room.peers.get(userId);
  if (!peer) {
    peer = { send: null, recv: null, producers: new Map(), consumers: new Map() };
    room.peers.set(userId, peer);
  }
  return peer;
}

export function routerCapabilities(roomId: string): unknown {
  return roomOf(roomId)?.router.rtpCapabilities;
}

// Creates this person's send or receive transport in the room, replacing one left from before (a reload).
export async function createTransport(roomId: string, userId: string, direction: Direction): Promise<TransportParams> {
  const room = roomOf(roomId);
  if (!room) throw new Error("no such room");
  const peer = peerOf(room, userId);
  (direction === "send" ? peer.send : peer.recv)?.close();
  const transport = await room.router.createWebRtcTransport({
    listenInfos: [
      { protocol: "udp", ip: "0.0.0.0", announcedAddress: ANNOUNCED_IP },
      { protocol: "tcp", ip: "0.0.0.0", announcedAddress: ANNOUNCED_IP },
    ],
    enableUdp: true,
    enableTcp: true,
    preferUdp: true,
    appData: { userId, direction },
  });
  if (direction === "send") peer.send = transport;
  else peer.recv = transport;
  return { id: transport.id, iceParameters: transport.iceParameters, iceCandidates: transport.iceCandidates, dtlsParameters: transport.dtlsParameters };
}

function transportOf(roomId: string, userId: string, direction: Direction): WebRtcTransport {
  const peer = roomOf(roomId)?.peers.get(userId);
  const transport = direction === "send" ? peer?.send : peer?.recv;
  if (!transport) throw new Error("no such transport");
  return transport;
}

export async function connectTransport(roomId: string, userId: string, direction: Direction, dtlsParameters: unknown): Promise<void> {
  await transportOf(roomId, userId, direction).connect({ dtlsParameters: dtlsParameters as DtlsParameters });
}

// Starts one of this person's tracks going up to the room. Returns the producer's id.
export async function produce(roomId: string, userId: string, kind: MediaKind, rtpParameters: unknown): Promise<string> {
  const room = roomOf(roomId);
  const peer = room?.peers.get(userId);
  if (!room || !peer?.send) throw new Error("no send transport");
  if (peer.producers.size >= MAX_PRODUCERS) throw new Error("too many tracks");
  const transport = peer.send;
  const producer = await transport.produce({ kind, rtpParameters: rtpParameters as RtpParameters, appData: { userId } });
  // The person may have left, or started a new connection, while this was being made: then the track goes too.
  if (room.peers.get(userId) !== peer || peer.send !== transport) {
    producer.close();
    throw new Error("left the room");
  }
  peer.producers.set(producer.id, producer);
  producer.on("transportclose", () => peer.producers.delete(producer.id));
  return producer.id;
}

// Starts receiving someone else's producer on this person's receive transport.
export async function consume(roomId: string, userId: string, producerId: string, rtpCapabilities: unknown): Promise<ConsumerParams> {
  const room = roomOf(roomId);
  if (!room) throw new Error("no such room");
  const owner = findProducer(room, producerId);
  if (!owner || owner.userId === userId) throw new Error("no such producer");
  const peer = peerOf(room, userId);
  if (!peer.recv) throw new Error("no receive transport");
  if (peer.consumers.size >= MAX_CONSUMERS) throw new Error("too many tracks");
  const caps = rtpCapabilities as RtpCapabilities;
  if (!room.router.canConsume({ producerId, rtpCapabilities: caps })) throw new Error("cannot consume");
  const consumer = await peer.recv.consume({ producerId, rtpCapabilities: caps, paused: false, appData: { userId: owner.userId } });
  peer.consumers.set(consumer.id, consumer);
  consumer.on("transportclose", () => peer.consumers.delete(consumer.id));
  // The producer closed (its sender left): this consumer goes with it.
  consumer.on("producerclose", () => {
    peer.consumers.delete(consumer.id);
    consumer.close();
  });
  if (consumer.kind === "video") await consumer.requestKeyFrame().catch(() => {});
  return { id: consumer.id, producerId, kind: consumer.kind, rtpParameters: consumer.rtpParameters };
}

// Chooses which simulcast layer of a video someone else sends this person receives: 0 is the smallest picture, 2 the largest.
// The media server then forwards only that layer, so a small tile costs no more than the picture it shows.
export async function setLayer(roomId: string, userId: string, consumerId: string, layer: 0 | 1 | 2): Promise<void> {
  const consumer = roomOf(roomId)?.peers.get(userId)?.consumers.get(consumerId);
  if (!consumer || consumer.kind !== "video") throw new Error("no such consumer");
  await consumer.setPreferredLayers({ spatialLayer: layer });
}

function findProducer(room: Room, producerId: string): { userId: string; producer: Producer } | undefined {
  for (const [userId, peer] of room.peers) {
    const producer = peer.producers.get(producerId);
    if (producer) return { userId, producer };
  }
  return undefined;
}

// Everyone's producers in the room except this person's, for someone who has just joined.
export function producersOf(roomId: string, exceptUserId: string): RemoteProducer[] {
  const room = roomOf(roomId);
  if (!room) return [];
  const out: RemoteProducer[] = [];
  for (const [userId, peer] of room.peers) {
    if (userId === exceptUserId) continue;
    for (const producer of peer.producers.values()) out.push({ producerId: producer.id, userId, kind: producer.kind });
  }
  return out;
}

// Takes this person out of the room: their transports close, and with them their producers and consumers.
// Returns the ids of the producers that went, so the others can be told.
export function closePeer(roomId: string, userId: string): string[] {
  const room = roomOf(roomId);
  const peer = room?.peers.get(userId);
  if (!room || !peer) return [];
  room.peers.delete(userId);
  const closed = [...peer.producers.keys()];
  peer.send?.close();
  peer.recv?.close();
  return closed;
}

// The call is over (or its link was revoked, or ran out): the room's transports, producers and router all close.
export function closeRoom(roomId: string): void {
  sfu.opening.delete(roomId);
  const room = sfu.rooms.get(roomId);
  if (!room) return;
  sfu.rooms.delete(roomId);
  for (const peer of room.peers.values()) {
    peer.send?.close();
    peer.recv?.close();
  }
  room.peers.clear();
  room.router.close();
}
