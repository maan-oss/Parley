// "Photos of me" in a plan's album: one selfie, and the photos of it one is in. It all happens on this device: the selfie is
// read into 128 numbers and let go, each photo is fetched and opened with the plan's key as for looking at it, read by a worker
// (public/face/match-1/worker.js, the same engine as the app's, native/face), and what is found is kept in this browser only.
// Other people's numbers are never kept, only one's own.

import { spaced } from "@/lib/account-space";

const FACE_MATCH = "/face/match-1/";
const CODE = 128;
const PER = CODE + 5;

export interface FoundFace {
  // In the photo, 0 to 1: left, top, width, height.
  box: [number, number, number, number];
  code: Float32Array;
}

type Reply = { id: number; error?: string; draws?: boolean; faces?: Float32Array; sure?: number[]; maybe?: number[] };

class Hand {
  private worker = new Worker(`${FACE_MATCH}worker.js`);
  private wait = new Map<number, { ok: (r: Reply) => void; no: (e: Error) => void }>();
  private n = 0;
  busy = 0;
  draws = false;
  ready: Promise<void>;
  constructor() {
    this.worker.onmessage = ({ data }: MessageEvent<Reply>) => {
      const w = this.wait.get(data.id);
      this.wait.delete(data.id);
      if (data.error) w?.no(new Error(data.error));
      else w?.ok(data);
    };
    this.worker.onerror = () => {
      for (const w of this.wait.values()) w.no(new Error("worker"));
      this.wait.clear();
    };
    this.ready = this.ask({ kind: "open" }).then((r) => void (this.draws = !!r.draws));
  }
  async ask(m: Record<string, unknown>, give: Transferable[] = []): Promise<Reply> {
    const id = ++this.n;
    this.busy++;
    try {
      return await new Promise<Reply>((ok, no) => {
        this.wait.set(id, { ok, no });
        this.worker.postMessage({ ...m, id }, give);
      });
    } finally {
      this.busy--;
    }
  }
  end() {
    this.worker.terminate();
    for (const w of this.wait.values()) w.no(new Error("closed"));
    this.wait.clear();
  }
}

let hands: Hand[] = [];
// How many photos are read side by side: a core is left for the page, which is moving meanwhile, and a phone short of memory (each takes
// some 80 MB) reads two.
const most = () => Math.max(1, Math.min(((navigator as { deviceMemory?: number }).deviceMemory ?? 4) > 4 ? 4 : 2, (navigator.hardwareConcurrency || 2) - 1));

async function hand(): Promise<Hand> {
  const idle = hands.find((h) => h.busy === 0);
  if (idle) return idle;
  // The first alone fetches the engine; the others then find it kept.
  if (hands.length === 0 || hands.length < most()) {
    if (hands.length) await hands[0].ready;
    const h = new Hand();
    hands.push(h);
    return h;
  }
  return hands.reduce((a, b) => (b.busy < a.busy ? b : a));
}

// Gets the engine ready ahead of its use (about 8 MB, once). Rejects when it can't be had.
export async function openMatch(): Promise<void> {
  const h = await hand();
  try {
    await h.ready;
  } catch (err) {
    closeMatch();
    throw err;
  }
}
export function closeMatch() {
  for (const h of hands) h.end();
  hands = [];
}

const facesOf = (all: Float32Array): FoundFace[] => Array.from({ length: all.length / PER }, (_, i) => ({ box: [all[i * PER], all[i * PER + 1], all[i * PER + 2], all[i * PER + 3]], code: all.slice(i * PER + 5, (i + 1) * PER) }));

function drawn(from: CanvasImageSource, w: number, h: number): ImageData {
  const k = Math.min(1, 1280 / Math.max(w, h));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w * k));
  c.height = Math.max(1, Math.round(h * k));
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(from, 0, 0, c.width, c.height);
  return g.getImageData(0, 0, c.width, c.height);
}
async function readPixels(h: Hand, d: ImageData): Promise<FoundFace[]> {
  const r = await h.ask({ kind: "read", pixels: d.data.buffer, w: d.width, h: d.height }, [d.data.buffer]);
  return facesOf(r.faces!);
}

// Every face in a picture on the page (the selfie), the biggest first.
export async function facesIn(from: HTMLCanvasElement | ImageBitmap): Promise<FoundFace[]> {
  const h = await hand();
  await h.ready;
  return readPixels(h, drawn(from, from.width, from.height));
}
// Every face in a photo's own bytes.
export async function facesInPhoto(jpeg: Uint8Array<ArrayBuffer>): Promise<FoundFace[]> {
  const h = await hand();
  await h.ready;
  if (h.draws) {
    const own = jpeg.slice().buffer;
    return facesOf((await h.ask({ kind: "read", photo: own }, [own])).faces!);
  }
  const b = await createImageBitmap(new Blob([jpeg], { type: "image/jpeg" }));
  const d = drawn(b, b.width, b.height);
  b.close();
  return readPixels(h, d);
}

export const alike = (a: ArrayLike<number>, b: ArrayLike<number>): number => {
  let s = 0;
  for (let i = 0; i < CODE; i++) s += a[i] * b[i];
  return s;
};
// As sure as this at first sight (native/face LIKE), for what is shown while the rest is still being looked through.
export const LIKE = 0.45;

// Which of the faces are `me`: photo and face, the likeliest first. `yes` and `no`: photos answered for already.
export async function sortMine(me: Float32Array, faces: { photo: number; code: Float32Array }[], yes: number[], no: number[]): Promise<{ sure: [number, number][]; maybe: [number, number][] }> {
  const all = new Float32Array(CODE + faces.length * (CODE + 1) + yes.length + no.length);
  all.set(me, 0);
  faces.forEach((f, i) => {
    all[CODE + i * (CODE + 1)] = f.photo;
    all.set(f.code, CODE + i * (CODE + 1) + 1);
  });
  all.set([...yes, ...no], CODE + faces.length * (CODE + 1));
  const h = await hand();
  await h.ready;
  const r = await h.ask({ kind: "sort", numbers: all.buffer, faces: faces.length, yes: yes.length, no: no.length }, [all.buffer]);
  const pairs = (l: number[]) => Array.from({ length: l.length / 2 }, (_, i) => [l[i * 2], l[i * 2 + 1]] as [number, number]);
  return { sure: pairs(r.sure!), maybe: pairs(r.maybe!) };
}

// ----- What is kept, in this browser only (each account its own, gone as it signs out: lib/account-space.ts) -----

export interface MyAlbum {
  // Photos I'm in, and the ones to ask about with where the face is.
  mine: string[];
  maybe: { id: string; box: [number, number, number, number] }[];
  // My own face as it is in those found (never anyone else's), so photos added later are found as well.
  own: Record<string, string>;
  no: string[];
  // Photos already looked through.
  seen: string[];
}
const ME = "parley-face-me";
const ALBUM = "parley-face-album:";

// Numbers of a face as text: a byte each is as good (they are all between -1 and 1).
const pack = (c: Float32Array) => btoa(String.fromCharCode(...Array.from(c, (v) => Math.round(Math.max(-1, Math.min(1, v * 2)) * 127) & 255)));
function unpack(s: string): Float32Array | null {
  try {
    const c = Float32Array.from(atob(s), (x) => ((x.charCodeAt(0) << 24) >> 24) / 254);
    if (c.length !== CODE) return null;
    const n = Math.sqrt(alike(c, c)) || 1;
    return c.map((v) => v / n);
  } catch {
    return null;
  }
}
export function myFace(): Float32Array | null {
  try {
    return unpack(localStorage.getItem(spaced(ME)) ?? "");
  } catch {
    return null;
  }
}
export function keepMyFace(c: Float32Array) {
  try {
    localStorage.setItem(spaced(ME), pack(c));
  } catch {}
}
export function myAlbum(plan: string): MyAlbum | null {
  try {
    return JSON.parse(localStorage.getItem(spaced(ALBUM + plan)) ?? "null") as MyAlbum | null;
  } catch {
    return null;
  }
}
export function keepMyAlbum(plan: string, a: MyAlbum) {
  try {
    localStorage.setItem(spaced(ALBUM + plan), JSON.stringify(a));
  } catch {}
}
// My face and everything found with it, gone from this browser.
export function forgetMyFace() {
  try {
    for (const k of Object.keys(localStorage)) if (k === spaced(ME) || (k.startsWith(ALBUM) && k === spaced(k.split("@")[0]))) localStorage.removeItem(k);
  } catch {}
}

// Looks through the photos not looked through yet (all of them, for a new selfie). `bytes` fetches one, opened; `told` hears of each
// as it is done, and whether I'm in it at first sight. What couldn't be fetched is left for next time.
export async function lookThrough(photos: string[], me: Float32Array, before: MyAlbum | null, bytes: (id: string) => Promise<Uint8Array<ArrayBuffer> | null>, told: (id: string, hit: boolean) => void, stopped: () => boolean): Promise<MyAlbum> {
  const there = new Set(photos);
  const was: MyAlbum = before ?? { mine: [], maybe: [], own: {}, no: [], seen: [] };
  const seen = new Set(was.seen.filter((id) => there.has(id)));
  const queue = photos.filter((id) => !seen.has(id));
  const faces: { id: string; face: FoundFace }[] = [];
  let missed = 0;
  const work = async () => {
    for (let id = queue.shift(); id !== undefined && !stopped(); id = queue.shift()) {
      const b = await bytes(id).catch(() => null);
      if (stopped()) return;
      if (!b) {
        missed++;
        told(id, false);
        continue;
      }
      const l = await facesInPhoto(b).catch(() => null);
      if (stopped()) return;
      if (l) for (const face of l) faces.push({ id, face });
      seen.add(id);
      told(id, !!l?.some((f) => alike(f.code, me) > LIKE));
    }
  };
  // One more at a time than are read, so there is always one fetched and waiting.
  await Promise.all(Array.from({ length: most() + 2 }, work));
  if (stopped()) return was;
  if (missed && faces.length === 0 && seen.size === 0) throw new Error("network");
  // Those found before stand for my face alongside the new ones.
  const mine = was.mine.filter((id) => there.has(id));
  const known = mine.flatMap((id) => {
    const code = was.own[id] ? unpack(was.own[id]) : null;
    return code ? [{ id, face: { box: [0, 0, 0, 0], code } as FoundFace }] : [];
  });
  const all = [...known, ...faces];
  const ids = [...new Set(all.map((f) => f.id))];
  const at = new Map(ids.map((id, i) => [id, i]));
  const no = was.no.filter((id) => there.has(id));
  const got = await sortMine(me, all.map((f) => ({ photo: at.get(f.id)!, code: f.face.code })), known.map((f) => at.get(f.id)!), no.flatMap((id) => at.get(id) ?? []));
  const own: Record<string, string> = {};
  for (const [p, f] of got.sure) own[ids[p]] = pack(all[f].face.code);
  const sure = new Set([...mine, ...got.sure.map(([p]) => ids[p])]);
  const asked = got.maybe.map(([p, f]) => ({ id: ids[p], box: all[f].face.box })).filter((m) => !sure.has(m.id));
  const again = was.maybe.filter((m) => there.has(m.id) && !sure.has(m.id) && !asked.some((q) => q.id === m.id));
  return { mine: [...sure], maybe: [...asked, ...again], own, no, seen: [...seen] };
}
