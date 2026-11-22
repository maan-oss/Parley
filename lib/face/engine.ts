// Face unlock's eyes: finding a face in the camera, where it points, what it looks like as numbers, and whether it is a real
// face in front of the camera rather than a photo or a screen. It all runs on this device, in the browser's GPU, with the
// open models of the Human library (MIT, public/face/<version>/). Nothing it sees leaves the device.
//
// The library and its models (about 13 MB) load only when the face is used: setting it up, or the lock screen. The service
// worker keeps them once fetched (public/sw-core.js, faceFile), so the lock screen works without a network after that.
import type { Config, FaceResult, Human } from "@vladmandic/human";

export const FACE_VERSION = "3.3.6";
const BASE = `/face/${FACE_VERSION}/`;
const FILES = ["human.esm.js", "blazeface.json", "blazeface.bin", "facemesh.json", "facemesh.bin", "faceres.json", "faceres.bin", "antispoof.json", "antispoof.bin", "liveness.json", "liveness.bin"];

type HumanModule = typeof import("@vladmandic/human");

// Every face model this needs, and nothing else (no body, hands, emotion or age). Each frame is read afresh: a lock that
// reused an earlier frame's answer could be shown a photo after a real face.
const CONFIG: Partial<Config> = {
  backend: "webgl",
  modelBasePath: BASE,
  debug: false,
  async: true,
  warmup: "none",
  cacheSensitivity: 0,
  filter: { enabled: true, equalization: true, flip: false },
  face: {
    enabled: true,
    detector: { enabled: true, rotation: true, maxDetected: 2, minConfidence: 0.45, modelPath: "blazeface.json", skipFrames: 0, skipTime: 0 },
    mesh: { enabled: true, modelPath: "facemesh.json" },
    iris: { enabled: false },
    attention: { enabled: false },
    emotion: { enabled: false },
    gear: { enabled: false },
    description: { enabled: true, modelPath: "faceres.json", skipFrames: 0, skipTime: 0 },
    antispoof: { enabled: true, modelPath: "antispoof.json", skipFrames: 0, skipTime: 0 },
    liveness: { enabled: true, modelPath: "liveness.json", skipFrames: 0, skipTime: 0 },
  },
  body: { enabled: false },
  hand: { enabled: false },
  object: { enabled: false },
  gesture: { enabled: false },
  segmentation: { enabled: false },
};

// A frame read only for where the face is and where it points (the setup's ring): the heavy models stay off.
const TRACK: Partial<Config> = { face: { description: { enabled: false }, antispoof: { enabled: false }, liveness: { enabled: false } } as Config["face"] };
const FULL: Partial<Config> = { face: { description: { enabled: true }, antispoof: { enabled: true }, liveness: { enabled: true } } as Config["face"] };

let loading: Promise<{ human: Human; mod: HumanModule }> | null = null;

// The library, loaded and warmed up once per page.
export function loadFace(): Promise<{ human: Human; mod: HumanModule }> {
  loading ??= (async () => {
    const url = `${BASE}human.esm.js`;
    const mod = (await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ url)) as HumanModule;
    const human = new mod.Human(CONFIG);
    await human.load();
    // One pass over a blank frame builds the GPU programs, so the first real look isn't the slow one.
    try {
      const blank = document.createElement("canvas");
      blank.width = 64;
      blank.height = 64;
      await human.detect(blank, FULL);
    } catch {
      // Warming up is only for speed.
    }
    return { human, mod };
  })().catch((err) => {
    loading = null;
    throw err;
  });
  return loading;
}

// Fetches every file once, so the service worker keeps them all (setting up asks for this, so the lock opens offline).
export async function keepFaceFiles(): Promise<void> {
  await Promise.all(FILES.map((f) => fetch(`${BASE}${f}`, { cache: "force-cache" }).then((r) => r.arrayBuffer()).catch(() => undefined)));
}

// The front camera, small: a face needs no more than 640 by 480.
export async function openCamera(video: HTMLVideoElement): Promise<MediaStream> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 } } });
  video.srcObject = stream;
  video.muted = true;
  video.playsInline = true;
  await video.play().catch(() => undefined);
  if (video.readyState < 2) await new Promise<void>((resolve) => video.addEventListener("loadeddata", () => resolve(), { once: true }));
  return stream;
}

export function closeCamera(stream: MediaStream | null, video?: HTMLVideoElement | null): void {
  for (const track of stream?.getTracks() ?? []) track.stop();
  if (video) video.srcObject = null;
}

export interface FaceRead {
  // How many faces are in the frame.
  count: number;
  // The face's box in the frame, 0 to 1 (x, y, width, height), as the camera sees it (not mirrored).
  box?: [number, number, number, number];
  // Where the nose points, as the person sees themselves in the mirrored preview: x to their right, y down, in face widths.
  turn?: { x: number; y: number };
  // How sure the detector is that it is a face.
  score?: number;
  // What the face looks like, as numbers (only on a full read).
  embedding?: number[];
  // How sure the models are that it is a real face (not a photo or a screen) and a live one: 0 to 1 (only on a full read).
  real?: number;
  live?: number;
}

function turnOf(face: FaceResult): { x: number; y: number } | undefined {
  const m = face.meshRaw;
  if (!m || m.length < 455) return undefined;
  const top = m[10];
  const chin = m[152];
  const left = m[234];
  const right = m[454];
  const nose = m[1];
  const width = Math.hypot(right[0] - left[0], right[1] - left[1]);
  const height = Math.hypot(chin[0] - top[0], chin[1] - top[1]);
  if (!width || !height) return undefined;
  const cx = (left[0] + right[0]) / 2;
  const cy = (top[1] + chin[1]) / 2;
  // The preview is mirrored, so the camera's x is turned round.
  return { x: -(nose[0] - cx) / width, y: (nose[1] - cy) / height };
}

// Reads one frame. `full` adds the face's numbers and the real and live checks.
export async function readFace(video: HTMLVideoElement, full: boolean): Promise<FaceRead> {
  const { human } = await loadFace();
  const result = await human.detect(video, full ? FULL : TRACK);
  const faces = (result.face ?? []).filter((f) => (f.boxScore ?? f.score) >= 0.45);
  if (faces.length === 0) return { count: 0 };
  // The biggest face is the one in front.
  const face = faces.reduce((a, b) => (b.boxRaw[2] * b.boxRaw[3] > a.boxRaw[2] * a.boxRaw[3] ? b : a));
  return {
    count: faces.length,
    box: face.boxRaw as [number, number, number, number],
    turn: turnOf(face),
    score: face.score,
    embedding: full && face.embedding?.length ? Array.from(face.embedding) : undefined,
    real: full ? face.real : undefined,
    live: full ? face.live : undefined,
  };
}

// How alike two faces' numbers are, 0 to 1. Above about 0.5 is likely the same person; face unlock asks for more.
export async function likeness(a: number[], b: number[]): Promise<number> {
  const { mod } = await loadFace();
  return mod.match.similarity(a, b, { order: 2, multiplier: 25, min: 0.2, max: 0.8 });
}

export async function bestLikeness(embedding: number[], known: number[][]): Promise<number> {
  let best = 0;
  for (const k of known) best = Math.max(best, await likeness(embedding, k));
  return best;
}
