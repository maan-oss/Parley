// The person's own sounds: ringtones made from a video or a song (Parley Plus). Chosen like any ringtone, by the id
// "sound:<uuid>" (lib/ringtones.ts), for the whole app, a chat or a folder.
//
// - A sound is the part picked from the file (up to MAX_SECONDS), mixed to one channel at 22.05 kHz and kept as a WAV, with a
//   short fade at each end so it loops without a click (made in components/parley/sound-maker.tsx).
// - Each device keeps its copy in IndexedDB ("parley-sounds", under the account's own name), and each sound is sealed into
//   the account's vault (lib/import/vault.ts `soundParts`) as a small document with the WAV as a sealed file under it, so the
//   account's other devices ring with it too. The server holds only sealed bytes.
// - The ring (components/parley/tones.ts) plays a sound only once it is decoded here; one that isn't (a device that hasn't
//   fetched it yet) rings with Parley's own instead.
//
// Screens read the list through useSyncExternalStore (subscribeSounds, soundsSnapshot).

import { spaced } from "./account-space";
import { soundDocId } from "./sound-id";
import { soundBuffers as buffers, soundNames as names } from "./sound-shelf";

export const MAX_SECONDS = 20;
export const MIN_SECONDS = 3;
export const MAX_SOUNDS = 12;
export const SOUND_RATE = 22050;
const DB = "parley-sounds";
const STORE = "sounds";
const DOC_VERSION = 1;
const DROPS = "parley.sounds.drops";

type VaultRef = { id: string; key: string; mime: string; size: number };
export interface CustomSound {
  id: string;
  name: string;
  duration: number;
  // The loudness of the sound in 48 steps (0 to 1), for its picture.
  peaks: number[];
  createdAt: number;
  wav?: Blob;
  vault?: { doc: string; rev: number; file?: VaultRef };
}
export type SoundListing = Omit<CustomSound, "wav" | "vault">;
interface SoundDoc {
  v: number;
  sound: SoundListing & { file?: VaultRef };
}

let owner: string | null = null;
let started: Promise<void> | null = null;
const items = new Map<string, CustomSound>();
const listeners = new Set<() => void>();
let snapshot: SoundListing[] = [];
const EMPTY: SoundListing[] = [];

function publish() {
  snapshot = [...items.values()].sort((a, b) => a.createdAt - b.createdAt).map(({ id, name, duration, peaks, createdAt }) => ({ id, name, duration, peaks, createdAt }));
  for (const l of listeners) l();
}

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(spaced(DB), 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "id" });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
function done<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
// Sounds deleted on this device in this visit. A sync already under way when one was deleted (uploading it, or bringing it in
// from another device) must not put it back: it showed again for a moment and went at the next sync.
const gone = new Set<string>();
async function save(s: CustomSound) {
  if (gone.has(s.id)) return;
  items.set(s.id, s);
  names.set(s.id, s.name);
  try {
    const db = await open();
    await done(db.transaction(STORE, "readwrite").objectStore(STORE).put(s));
  } catch {
    // No IndexedDB here: the sound lasts as long as the page.
  }
}
async function forget(id: string) {
  items.delete(id);
  names.delete(id);
  buffers.delete(id);
  try {
    const db = await open();
    await done(db.transaction(STORE, "readwrite").objectStore(STORE).delete(id));
  } catch {
    // Nothing kept to forget.
  }
}

function start(account: string): Promise<void> {
  if (started && owner === account) return started;
  owner = account;
  items.clear();
  names.clear();
  buffers.clear();
  started = (async () => {
    if (typeof indexedDB !== "undefined") {
      try {
        const db = await open();
        const all = (await done(db.transaction(STORE).objectStore(STORE).getAll())) as CustomSound[];
        for (const s of all) {
          items.set(s.id, s);
          names.set(s.id, s.name);
        }
      } catch {
        // Nothing kept here.
      }
    }
    publish();
    await Promise.all([...items.values()].map((s) => decode(s)));
    void sync(account);
  })();
  return started;
}

export function subscribeSounds(account: string, listener: () => void): () => void {
  void start(account);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
export function soundsSnapshot(): SoundListing[] {
  return snapshot;
}
export function serverSounds(): SoundListing[] {
  return EMPTY;
}

// Loads this account's sounds and gets each one ready to ring (called when the app opens, components/parley/incoming-call.tsx).
export function loadSounds(account: string): Promise<void> {
  return start(account);
}

// A sound ready to play, or undefined while it isn't (not here, or not decoded yet).
export { soundBuffer, soundName } from "./sound-shelf";

let decoder: AudioContext | null = null;
async function decode(s: CustomSound): Promise<void> {
  if (!s.wav || buffers.has(s.id) || typeof window === "undefined" || typeof window.AudioContext !== "function") return;
  try {
    decoder ??= new AudioContext({ sampleRate: SOUND_RATE });
    buffers.set(s.id, await decoder.decodeAudioData(await s.wav.arrayBuffer()));
  } catch {
    // Not a sound this browser can read: it rings with Parley's own.
  }
}

export async function addSound(account: string, input: { name: string; wav: Blob; peaks: number[]; duration: number }): Promise<string> {
  await start(account);
  const id = crypto.randomUUID();
  const s: CustomSound = { id, name: input.name.trim().slice(0, 32), duration: input.duration, peaks: input.peaks.slice(0, 48), createdAt: Date.now(), wav: input.wav };
  await save(s);
  await decode(s);
  publish();
  void sync(account);
  return `sound:${id}`;
}

export async function deleteSound(account: string, ref: string): Promise<void> {
  await start(account);
  const id = ref.replace(/^sound:/, "");
  const s = items.get(id);
  if (!s) return;
  gone.add(id);
  const doc = s.vault?.doc ?? (await soundDocId(id));
  setDrops([...dropsOf().filter((d) => d.doc !== doc), { doc, file: s.vault?.file?.id }]);
  await forget(id);
  publish();
  void sync(account);
}

// ----- The same sounds on every device (the vault) -----

type Drop = { doc: string; file?: string };
function dropsOf(): Drop[] {
  try {
    const v = JSON.parse(localStorage.getItem(spaced(DROPS)) ?? "[]") as unknown;
    return Array.isArray(v) ? v.filter((d): d is Drop => !!d && typeof (d as Drop).doc === "string") : [];
  } catch {
    return [];
  }
}
function setDrops(drops: Drop[]) {
  try {
    if (drops.length) localStorage.setItem(spaced(DROPS), JSON.stringify(drops));
    else localStorage.removeItem(spaced(DROPS));
  } catch {
    // Blocked storage: what is left in the vault comes back on the next sync.
  }
}

let running: Promise<void> = Promise.resolve();
let keyWatched = false;
export function sync(account: string): Promise<void> {
  running = running.then(() => runSync(account)).catch(() => undefined);
  return running;
}

async function runSync(account: string): Promise<void> {
  if (owner !== account || typeof indexedDB === "undefined" || (typeof navigator !== "undefined" && navigator.onLine === false)) return;
  const v = await import("./import/vault");
  const sealer = await import("./e2e/secret");
  if (!keyWatched) {
    keyWatched = true;
    v.onVaultKey(() => void sync(owner ?? account));
  }
  const key = await v.accountKey(items.size > 0);
  if (!key || owner !== account) return;
  const remote = await v.soundParts.docs();

  // Deletions made here: their documents and files go.
  const left: Drop[] = [];
  for (const d of dropsOf()) {
    try {
      if (remote.has(d.doc)) await v.soundParts.remove(d.doc);
      if (d.file) await v.soundParts.removeFile(d.file).catch(() => undefined);
      remote.delete(d.doc);
    } catch {
      left.push(d);
    }
  }
  setDrops(left);
  const dropping = new Set(left.map((d) => d.doc));
  let changed = false;

  // This device's sounds that aren't in the vault yet, or were taken out of it on another device.
  for (const s of [...items.values()]) {
    if (s.vault && !remote.has(s.vault.doc)) {
      await forget(s.id);
      changed = true;
      continue;
    }
    if (!s.vault && s.wav) {
      try {
        await send(v, sealer, key, s);
      } catch {
        // Tried again on the next sync.
      }
    }
  }

  // The others' sounds that aren't here yet.
  const known = new Set([...items.values()].map((s) => s.vault?.doc).filter(Boolean));
  for (const [doc, rev] of remote) {
    if (known.has(doc) || dropping.has(doc) || dropsOf().some((d) => d.doc === doc)) continue;
    try {
      const opened = await sealer.openWith<SoundDoc>(key, await v.soundParts.getDoc(doc));
      if (!opened || opened.v !== DOC_VERSION || !opened.sound?.file) continue;
      const { file, ...listing } = opened.sound;
      if (gone.has(listing.id)) continue;
      const wav = await v.soundParts.openFile(file);
      const s: CustomSound = { ...listing, wav, vault: { doc, rev, file } };
      await save(s);
      await decode(s);
      changed = true;
    } catch {
      // Not ready yet (its file still on its way): the next sync brings it.
    }
  }
  if (changed) publish();
}

async function send(v: typeof import("./import/vault"), sealer: typeof import("./e2e/secret"), key: string, s: CustomSound) {
  if (!s.wav) return;
  const { encryptFile, toBase64 } = await import("./e2e/media");
  const doc = await soundDocId(s.id);
  const { data, key: raw } = await encryptFile(s.wav);
  const file: VaultRef = { id: crypto.randomUUID(), key: toBase64(raw), mime: s.wav.type || "audio/wav", size: s.wav.size };
  const listing: SoundListing = { id: s.id, name: s.name, duration: s.duration, peaks: s.peaks, createdAt: s.createdAt };
  // A document has to be in the vault before a file can go under it: sent first without it, then naming it.
  await v.soundParts.putDoc(doc, await sealer.sealWith(key, { v: DOC_VERSION, sound: listing } satisfies SoundDoc));
  await v.soundParts.putFile(doc, file.id, data);
  const rev = await v.soundParts.putDoc(doc, await sealer.sealWith(key, { v: DOC_VERSION, sound: { ...listing, file } } satisfies SoundDoc));
  // Deleted while it went up: it comes straight out of the vault again at the next sync.
  if (gone.has(s.id)) {
    setDrops([...dropsOf().filter((d) => d.doc !== doc), { doc, file: file.id }]);
    return;
  }
  await save({ ...s, vault: { doc, rev, file } });
}

// The account's other devices changed the vault (components/parley/provider.tsx), or this one came back online.
export function soundsChanged(account: string): void {
  if (owner === account) void sync(account);
}

// ----- Making a sound from a file -----

// The loudness in `n` steps, 0 to 1, for a sound's picture.
export function peaksOf(data: Float32Array, n = 48): number[] {
  const out: number[] = [];
  const step = Math.max(1, Math.floor(data.length / n));
  let top = 0;
  for (let i = 0; i < n; i++) {
    let sum = 0;
    const from = i * step;
    const to = Math.min(data.length, from + step);
    for (let j = from; j < to; j += 4) sum += data[j] * data[j];
    const rms = Math.sqrt(sum / Math.max(1, (to - from) / 4));
    out.push(rms);
    top = Math.max(top, rms);
  }
  return out.map((x) => (top ? Math.round((x / top) * 100) / 100 : 0));
}

// One channel of 16-bit samples in a WAV file.
export function wavOf(data: Float32Array, rate = SOUND_RATE): Blob {
  const bytes = new ArrayBuffer(44 + data.length * 2);
  const v = new DataView(bytes);
  const text = (at: number, s: string) => [...s].forEach((ch, i) => v.setUint8(at + i, ch.charCodeAt(0)));
  text(0, "RIFF");
  v.setUint32(4, 36 + data.length * 2, true);
  text(8, "WAVE");
  text(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  text(36, "data");
  v.setUint32(40, data.length * 2, true);
  for (let i = 0; i < data.length; i++) {
    const x = Math.max(-1, Math.min(1, data[i]));
    v.setInt16(44 + i * 2, x < 0 ? x * 0x8000 : x * 0x7fff, true);
  }
  return new Blob([bytes], { type: "audio/wav" });
}

// The part from `from` to `to` seconds of a decoded file: one channel at SOUND_RATE, gently faded in and out, its loudest
// point brought to a common level so a quiet song rings as loud as the others.
export async function cut(buffer: AudioBuffer, from: number, to: number, fade = true): Promise<Float32Array> {
  const length = Math.max(1, Math.round((to - from) * SOUND_RATE));
  const off = new OfflineAudioContext(1, length, SOUND_RATE);
  const src = off.createBufferSource();
  src.buffer = buffer;
  const g = off.createGain();
  const end = to - from;
  if (fade) {
    const f = Math.min(0.6, end / 6);
    g.gain.setValueAtTime(0, 0);
    g.gain.linearRampToValueAtTime(1, f);
    g.gain.setValueAtTime(1, Math.max(f, end - f));
    g.gain.linearRampToValueAtTime(0, end);
  }
  src.connect(g).connect(off.destination);
  src.start(0, from, end);
  const out = (await off.startRendering()).getChannelData(0);
  let top = 0;
  for (let i = 0; i < out.length; i++) top = Math.max(top, Math.abs(out[i]));
  if (top > 0.001) {
    const k = 0.89 / top;
    for (let i = 0; i < out.length; i++) out[i] *= k;
  }
  return out;
}
