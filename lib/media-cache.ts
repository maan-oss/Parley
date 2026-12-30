// Media kept on this device. public/sw-core.js keeps each file's sealed parts (the bytes exactly as the server stores them,
// still encrypted) in the Cache Storage cache MEDIA_CACHE the first time it fetches them, and opens them from there after
// that, so a photo seen once never downloads again. An upload keeps the parts it sends there too (components/parley/
// upload.ts), so a sender never downloads their own photo either. This module is the page's side of it: what is on this
// device and how big it is (Settings → Your data → Manage storage), taking files off this device, which chat each file is
// from, which messages wait for a tap (auto-download, components/parley/media-gate.ts), and the download progress the
// service worker reports. Finding duplicates (lib/media-dupes.ts) and removing old media (lib/media-cleanup.ts) build on it. The file keys stay where they always were (lib/e2e/media.ts); without them the parts here are
// unreadable, and signing out removes both. Each account on this browser keeps its media apart (lib/account-space.ts): the
// cache's name and the lists here carry the account's suffix.
import { fileGoneHere } from "./file-supply";
import { getItem, setItem } from "@/lib/e2e/store";
import { spaced } from "@/lib/account-space";
import { mediaKey } from "@/lib/e2e/media";
import { countReceived } from "@/lib/usage";
import { rateMeter, type RateMeter } from "@/lib/transfer-rate";
import type { Message } from "@/lib/types";

export const MEDIA_CACHE = "parley-media-v1";
// The made-up address each kept part is filed under. It is never fetched from the network; public/sw-core.js builds the same one.
// A file in parts (format 2) keeps part 0, 1, 2…; a file sent in one request keeps "w", the whole sealed file.
const PREFIX = "/__parley-media/";
export type PartName = number | "w";

export function partUrl(id: string, part: PartName, bytes?: number): string {
  const base = `${PREFIX}${encodeURIComponent(id)}/${part}`;
  return bytes === undefined ? base : `${base}?b=${bytes}&t=${Date.now()}`;
}

function parsePart(url: string): { id: string; part: string; bytes: number; at: number } | null {
  let u: URL;
  try {
    u = new URL(url, "http://x");
  } catch {
    return null;
  }
  if (!u.pathname.startsWith(PREFIX)) return null;
  const [id, part] = u.pathname.slice(PREFIX.length).split("/");
  if (!id || !part) return null;
  return { id: decodeURIComponent(id), part, bytes: Number(u.searchParams.get("b")) || 0, at: Number(u.searchParams.get("t")) || 0 };
}

const hasCaches = () => typeof caches !== "undefined";

const MEDIA_PATH = /^\/media\/([A-Za-z0-9_-]{8,64})$/;

// The files a message points to: its own file, its still frame, a motion photo's clip, and each photo of an album.
export function mediaIdsOf(m: Pick<Message, "meta">): string[] {
  const srcs = [m.meta.src, m.meta.poster, m.meta.motionClip, ...(m.meta.items ?? []).map((i) => i.src), ...(m.meta.clips ?? []).map((c) => c.src)];
  const ids: string[] = [];
  for (const s of srcs) {
    const id = MEDIA_PATH.exec(s ?? "")?.[1];
    if (id && !ids.includes(id)) ids.push(id);
  }
  return ids;
}

async function openCache(): Promise<Cache | null> {
  if (!hasCaches()) return null;
  try {
    return await caches.open(spaced(MEDIA_CACHE));
  } catch {
    return null;
  }
}

// ----- What is on this device -----

export interface OnDevice {
  // Sealed bytes kept here, over all the parts kept.
  bytes: number;
  parts: Set<string>;
  // When the newest part was kept (ms).
  at: number;
}

let files: Map<string, OnDevice> | null = null;
let reading: Promise<Map<string, OnDevice>> | null = null;
let version = 0;
const listeners = new Set<() => void>();

function changed() {
  version += 1;
  for (const l of listeners) l();
}

export function subscribeDevice(listener: () => void): () => void {
  listeners.add(listener);
  startMediaCache();
  void readDevice();
  return () => {
    listeners.delete(listener);
  };
}

export const deviceVersion = () => version;
// Whether the list of kept files has been read in this page yet.
export const deviceRead = () => files !== null;

// Whether any part of the file is on this device. False until the cache has been read.
export function isOnDevice(id: string): boolean {
  return !!files?.has(id);
}

export function deviceFile(id: string): OnDevice | undefined {
  return files?.get(id);
}

function keep(id: string, part: string, bytes: number, at: number) {
  // Not read yet: the read that is coming includes it.
  if (!files) return void readDevice();
  const f = files.get(id) ?? { bytes: 0, parts: new Set<string>(), at: 0 };
  if (!f.parts.has(part)) {
    f.parts.add(part);
    f.bytes += bytes;
  }
  f.at = Math.max(f.at, at);
  files.set(id, f);
}

// Reads the list of kept parts once (and again when asked), building the per-file totals.
export function readDevice(fresh = false): Promise<Map<string, OnDevice>> {
  if (files && !fresh) return Promise.resolve(files);
  if (reading && !fresh) return reading;
  reading = (async () => {
    const cache = await openCache();
    const next = new Map<string, OnDevice>();
    if (cache) {
      try {
        for (const req of await cache.keys()) {
          const p = parsePart(req.url);
          if (!p) continue;
          const f = next.get(p.id) ?? { bytes: 0, parts: new Set<string>(), at: 0 };
          if (!f.parts.has(p.part)) {
            f.parts.add(p.part);
            f.bytes += p.bytes;
          }
          f.at = Math.max(f.at, p.at);
          next.set(p.id, f);
        }
      } catch {
        // The cache can't be listed (storage blocked): nothing counts as kept.
      }
    }
    files = next;
    reading = null;
    changed();
    return next;
  })();
  return reading;
}

// Keeps one sealed part of a file this browser has just uploaded, so it opens from here without being downloaded, or one
// sealed to wait here for the network (components/parley/upload.ts). Resolves whether it was kept.
export async function keepSealedPart(id: string, part: PartName, sealed: Uint8Array<ArrayBuffer> | Blob): Promise<boolean> {
  const cache = await openCache();
  if (!cache) return false;
  const bytes = sealed instanceof Blob ? sealed.size : sealed.byteLength;
  try {
    await cache.put(partUrl(id, part, bytes), new Response(sealed, { headers: { "Content-Type": "application/octet-stream", "Content-Length": String(bytes) } }));
    keep(id, String(part), bytes, Date.now());
    changed();
    return true;
  } catch {
    // Storage full or blocked: the file is fetched from the server when it is next shown, as before.
    return false;
  }
}

// One kept part's sealed bytes, exactly as the server stores them, or null when it isn't here. Read by the duplicate finder
// (lib/media-dupes.ts), which opens them with the file's key; nothing is fetched.
export async function readKeptPart(id: string, part: PartName): Promise<Uint8Array<ArrayBuffer> | null> {
  const cache = await openCache();
  if (!cache) return null;
  try {
    const hit = await cache.match(partUrl(id, part), { ignoreSearch: true });
    return hit ? new Uint8Array(await hit.arrayBuffer()) : null;
  } catch {
    return null;
  }
}

// When a photo or video was last opened here, to the day: what hasn't been for longest makes room first (lib/media-room.ts).
const OPENED_KEY = "parley.openedMedia";
let openedDays: Record<string, number> | null = null;
function opened(): Record<string, number> {
  if (openedDays) return openedDays;
  try {
    openedDays = (JSON.parse(globalThis.localStorage?.getItem(spaced(OPENED_KEY)) ?? "{}") as Record<string, number>) ?? {};
  } catch {
    openedDays = {};
  }
  return openedDays;
}
export const openedAt = (id: string): number => (opened()[id] ?? 0) * 86_400_000;
export function noteOpened(src: string | undefined): void {
  const id = MEDIA_PATH.exec(src ?? "")?.[1];
  const day = Math.floor(Date.now() / 86_400_000);
  if (!id || opened()[id] === day) return;
  const next = Object.entries(opened()).filter(([k]) => k !== id).slice(-1999);
  openedDays = { ...Object.fromEntries(next), [id]: day };
  try {
    globalThis.localStorage?.setItem(spaced(OPENED_KEY), JSON.stringify(openedDays));
  } catch {
    // Remembered until this page is closed.
  }
}

// Takes files off this device. Their messages stay, and they download again from the server when they are next opened.
// Returns the bytes freed.
export async function dropFromDevice(ids: Iterable<string>): Promise<number> {
  // A file still waiting here to be sent (components/parley/upload.ts) is the only copy there is: it stays.
  const list: string[] = [];
  for (const id of new Set(ids)) if (!(await mediaKey(id).catch(() => undefined))?.waiting) list.push(id);
  const cache = await openCache();
  const map = await readDevice();
  let freed = 0;
  for (const id of list) {
    const f = map.get(id);
    if (cache) {
      const parts = f ? [...f.parts] : ["w", "0"];
      await Promise.all(parts.map((part) => cache.delete(partUrl(id, part === "w" ? "w" : Number(part)), { ignoreSearch: true }).catch(() => false)));
    }
    if (f) freed += f.bytes;
    map.delete(id);
  }
  // The service worker also forgets the copies it holds open in memory.
  navigator.serviceWorker?.controller?.postMessage({ type: "drop", ids: list });
  changed();
  return freed;
}

// Sign-out: every kept file goes, with what the page remembers about them.
export async function clearMediaCache(): Promise<void> {
  files = new Map();
  index = {};
  loaded = [];
  freed = [];
  pausedList = [];
  downloads.clear();
  saveAs.clear();
  openedDays = {};
  for (const key of [LOADED_KEY, FREED_KEY, CLEANUP_KEY, PAUSED_KEY, OPENED_KEY]) {
    try {
      localStorage.removeItem(spaced(key));
    } catch {
      // Blocked storage: there is nothing kept to remove.
    }
  }
  if (hasCaches()) await caches.delete(spaced(MEDIA_CACHE)).catch(() => false);
  changed();
}

// How much this browser holds for Parley in all (keys, read text, stickers, media) and how much it may hold.
export async function storageEstimate(): Promise<{ usage: number; quota: number } | null> {
  try {
    const e = await navigator.storage?.estimate?.();
    if (!e || typeof e.usage !== "number" || typeof e.quota !== "number") return null;
    return { usage: e.usage, quota: e.quota };
  } catch {
    return null;
  }
}

// ----- Which chat a file is from -----

// Each file shown in a chat is noted with its chat, its message and its kind, so Manage storage can group what is kept
// by chat even for messages older than the ones this screen has loaded. Kept with the encryption store (kv "mediaIndex"),
// which sign-out clears.
export interface MediaOwner {
  c: string;
  m: string;
  k: string;
  // Set while the message is starred, so removing old media (lib/media-cleanup.ts) keeps it even when the message isn't
  // among the ones this screen has loaded.
  s?: 1;
}
const INDEX_KEY = "mediaIndex";
const INDEX_MAX = 20_000;
let index: Record<string, MediaOwner> | null = null;
let indexLoad: Promise<Record<string, MediaOwner>> | null = null;
let indexDirty = new Set<string>();
let indexTimer: ReturnType<typeof setTimeout> | null = null;

function loadIndex(): Promise<Record<string, MediaOwner>> {
  if (index) return Promise.resolve(index);
  indexLoad ??= getItem<Record<string, MediaOwner>>("kv", INDEX_KEY)
    .catch(() => undefined)
    .then((saved) => {
      index = { ...(saved ?? {}), ...(index ?? {}) };
      return index;
    });
  return indexLoad;
}

function saveIndexSoon() {
  if (indexTimer) return;
  indexTimer = setTimeout(() => {
    indexTimer = null;
    const dirty = indexDirty;
    indexDirty = new Set();
    void (async () => {
      // Read again and merged, so another tab's notes are kept.
      const saved = (await getItem<Record<string, MediaOwner>>("kv", INDEX_KEY).catch(() => undefined)) ?? {};
      const mine = index ?? {};
      const next: Record<string, MediaOwner> = { ...saved };
      for (const id of dirty) if (mine[id]) next[id] = mine[id];
      const keys = Object.keys(next);
      for (const id of keys.slice(0, Math.max(0, keys.length - INDEX_MAX))) delete next[id];
      index = { ...next, ...mine };
      await setItem("kv", INDEX_KEY, next).catch(() => undefined);
    })();
  }, 800);
}

// What each file was last noted with in this page, so a bubble drawn again notes nothing new.
const noted = new Map<string, string>();
const ownerKey = (o: MediaOwner) => `${o.c}|${o.m}|${o.s ? 1 : 0}`;
export function noteMedia(ids: string[], owner: MediaOwner): void {
  if (typeof window === "undefined") return;
  const key = ownerKey(owner);
  const fresh = ids.filter((id) => noted.get(id) !== key);
  if (!fresh.length) return;
  void loadIndex().then((idx) => {
    for (const id of fresh) {
      noted.set(id, key);
      const was = idx[id];
      if (was && ownerKey(was) === key) continue;
      idx[id] = owner;
      indexDirty.add(id);
    }
    if (indexDirty.size) saveIndexSoon();
  });
}

export function mediaOwners(): Promise<Record<string, MediaOwner>> {
  return loadIndex();
}

// ----- Which messages wait for a tap -----

// A message whose media was tapped to load (or loaded by itself) here, and one whose media was taken off this device: a
// file taken off doesn't download again by itself, as on WhatsApp, until it is tapped. Both stay in this browser.
const LOADED_KEY = "parley.loadedMedia";
const FREED_KEY = "parley.freedMedia";
// When old media was last removed from this device, and how much went (lib/media-cleanup.ts).
export const CLEANUP_KEY = "parley.mediaCleanup";
const LOADED_MAX = 600;
const FREED_MAX = 5000;
let loaded: string[] | null = null;
let freed: string[] | null = null;

function readList(key: string): string[] {
  try {
    const raw = JSON.parse(globalThis.localStorage?.getItem(spaced(key)) ?? "[]");
    return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}
function writeList(key: string, list: string[]) {
  try {
    globalThis.localStorage?.setItem(spaced(key), JSON.stringify(list));
  } catch {
    // Not remembered after a reload, but it holds for now.
  }
}

export function wasLoaded(messageId: string): boolean {
  loaded ??= readList(LOADED_KEY);
  return loaded.includes(messageId);
}
export function wasFreed(messageId: string): boolean {
  freed ??= readList(FREED_KEY);
  return freed.includes(messageId);
}

export function markLoaded(messageId: string): void {
  loaded ??= readList(LOADED_KEY);
  freed ??= readList(FREED_KEY);
  loaded = [...loaded.filter((x) => x !== messageId), messageId].slice(-LOADED_MAX);
  writeList(LOADED_KEY, loaded);
  if (freed.includes(messageId)) {
    freed = freed.filter((x) => x !== messageId);
    writeList(FREED_KEY, freed);
  }
  changed();
}

export function markFreed(messageIds: string[]): void {
  if (!messageIds.length) return;
  loaded ??= readList(LOADED_KEY);
  freed ??= readList(FREED_KEY);
  const gone = new Set(messageIds);
  loaded = loaded.filter((x) => !gone.has(x));
  freed = [...freed.filter((x) => !gone.has(x)), ...gone].slice(-FREED_MAX);
  writeList(LOADED_KEY, loaded);
  writeList(FREED_KEY, freed);
  changed();
}

// ----- Download progress -----

// While the service worker fetches a file it says how far it has got (sealed bytes of the whole file), so a bubble can
// show a ring, and about how many seconds are left at the recent rate (lib/transfer-rate.ts; null until known). Done files
// are dropped from this list.
export interface Progress {
  loaded: number;
  total: number;
  left?: number | null;
}
const progress = new Map<string, Progress>();
const meters = new Map<string, RateMeter>();
let progressVersion = 0;
const progressListeners = new Set<() => void>();
export function subscribeProgress(listener: () => void): () => void {
  progressListeners.add(listener);
  startMediaCache();
  return () => {
    progressListeners.delete(listener);
  };
}
export const progressVersionNow = () => progressVersion;
export const progressOf = (id: string): Progress | undefined => progress.get(id);
function progressChanged() {
  progressVersion += 1;
  for (const l of progressListeners) l();
}

// ----- Messages from the service worker -----

let started = false;
export function startMediaCache(): void {
  if (started || typeof navigator === "undefined" || !navigator.serviceWorker) return;
  started = true;
  navigator.serviceWorker.addEventListener("message", (event: MessageEvent) => {
    const d = event.data as { type?: string; id?: string; part?: string; bytes?: number; at?: number; loaded?: number; total?: number; done?: boolean } | null;
    if (!d || typeof d.type !== "string") return;
    if (d.type === "media-stored" && d.id && d.part !== undefined) {
      keep(d.id, String(d.part), d.bytes ?? 0, d.at ?? Date.now());
      changed();
    } else if (d.type === "media-progress" && d.id) {
      if (d.done || (d.total && (d.loaded ?? 0) >= d.total)) {
        progress.delete(d.id);
        meters.delete(d.id);
      } else {
        let meter = meters.get(d.id);
        if (!meter) {
          meter = rateMeter();
          meters.set(d.id, meter);
        }
        const loaded = d.loaded ?? 0;
        const total = d.total ?? 0;
        progress.set(d.id, { loaded, total, left: total ? meter.note(loaded, total) : null });
      }
      progressChanged();
    } else if (d.type === "media-net" && typeof d.bytes === "number") {
      // What the service worker really fetched from the network for media, for Network usage. A file opened from this
      // device costs nothing here.
      countReceived(d.bytes, true);
    } else if (d.type === "media-dropped" && d.id) {
      files?.delete(d.id);
      changed();
    } else if (d.type === "media-gone" && d.id) {
      // Its bytes have left the server: the chat is asked for it (lib/file-supply.ts).
      fileGoneHere(d.id);
    }
  });
  // Downloads that stopped when the network went carry on by themselves when it is back, from the parts kept here.
  window.addEventListener("online", () => {
    for (const [src, state] of [...downloads]) {
      if (state !== "waiting") continue;
      downloads.delete(src);
      void prefetchMedia(src);
    }
    progressChanged();
  });
}

// ----- Fetching a file ahead of time -----

// Videos and documents that auto-download allows, and ones tapped to download, are read through once in the background,
// one at a time, so they open at once and without a network later. Reading the whole response is enough: the service
// worker keeps each part as it goes, one part in memory at a time, so a 4 GB file is never held whole. A read that stops
// leaves the parts it got on this device, and the next read takes those from here and fetches only the rest: a download
// carries on rather than starting again.
const queue: { src: string; resolve: () => void }[] = [];
const queued = new Set<string>();
let running = false;
let current: AbortController | null = null;
let currentSrc: string | null = null;

// Where a download stands while it isn't simply done or untouched: on its way (or queued behind another), waiting for the
// network (it carries on by itself when the network is back), paused by the person (it stays paused after a reload, by
// its address in PAUSED_KEY, until Resume), or stopped for another reason after a few tries (Retry).
export type DownloadState = "running" | "waiting" | "paused" | "failed";
const downloads = new Map<string, DownloadState>();
const PAUSED_KEY = "parley.pausedMedia";
const PAUSED_MAX = 300;
let pausedList: string[] | null = null;
// A download that fails with the network up (the server restarting, say) is tried again after these waits.
const RETRY_MS = [2000, 8000];
const tries = new Map<string, number>();
// Files to save once they are all here, by address: the ones Download was tapped on.
const saveAs = new Map<string, string>();

function isPaused(src: string): boolean {
  pausedList ??= readList(PAUSED_KEY);
  return pausedList.includes(src);
}
function setPaused(src: string, on: boolean): void {
  pausedList ??= readList(PAUSED_KEY);
  pausedList = on ? [...pausedList.filter((s) => s !== src), src].slice(-PAUSED_MAX) : pausedList.filter((s) => s !== src);
  writeList(PAUSED_KEY, pausedList);
}
function setDownload(src: string, state: DownloadState | null): void {
  if (state) downloads.set(src, state);
  else downloads.delete(src);
  progressChanged();
}

// A file that has come back to the server (lib/file-supply.ts): a download that stopped on it starts again.
export function retryBack(id: string): void {
  for (const [src, state] of [...downloads]) {
    if (state !== "failed" || !src.includes(id)) continue;
    downloads.delete(src);
    tries.delete(src);
    void prefetchMedia(src);
  }
  progressChanged();
}

export function downloadStateOf(src: string): DownloadState | undefined {
  return downloads.get(src) ?? (isPaused(src) ? "paused" : undefined);
}

export function prefetchMedia(src: string): Promise<void> {
  if (typeof window === "undefined" || queued.has(src) || isPaused(src)) return Promise.resolve();
  queued.add(src);
  setDownload(src, "running");
  return new Promise<void>((resolve) => {
    queue.push({ src, resolve });
    void pump();
  });
}

// Stops a download without anything more said about it (a video's ring): what has come down stays on this device.
export function cancelPrefetch(src: string): void {
  const at = queue.findIndex((q) => q.src === src);
  if (at >= 0) {
    queue.splice(at, 1)[0].resolve();
    queued.delete(src);
    setDownload(src, null);
  }
  if (currentSrc === src) current?.abort();
}

// Pause: the download stops, and the parts that came down stay on this device for Resume, after a reload too.
export function pauseDownload(src: string): void {
  setPaused(src, true);
  cancelPrefetch(src);
  setDownload(src, "paused");
}

// Resume, or Retry: carries on from the parts already kept here.
export function resumeDownload(src: string): void {
  setPaused(src, false);
  tries.delete(src);
  setDownload(src, null);
  void prefetchMedia(src);
}

// Download on a file that isn't on this device: it comes down as above, and is saved once all of it is here.
export function downloadFile(src: string, name: string): void {
  saveAs.set(src, name);
  resumeDownload(src);
}

// Cancel: the download stops and what came down of it is taken off this device. It doesn't come down again by itself.
export async function cancelDownload(src: string, id: string, messageId: string): Promise<void> {
  saveAs.delete(src);
  tries.delete(src);
  setPaused(src, false);
  cancelPrefetch(src);
  setDownload(src, null);
  markFreed([messageId]);
  await dropFromDevice([id]);
}

function saveNow(src: string, name: string): void {
  const a = document.createElement("a");
  a.href = src;
  a.download = name;
  a.rel = "noopener";
  document.body.append(a);
  a.click();
  a.remove();
}

async function pump() {
  if (running) return;
  running = true;
  while (queue.length) {
    const next = queue.shift()!;
    const src = next.src;
    const stop = new AbortController();
    current = stop;
    currentSrc = src;
    let finished = false;
    try {
      const res = await fetch(src, { credentials: "same-origin", signal: stop.signal });
      if (!res.ok) throw new Error(String(res.status));
      const reader = res.body?.getReader();
      if (reader) for (;;) if ((await reader.read()).done) break;
      finished = true;
    } catch {
      // Stopped, offline, or refused: said below.
    }
    queued.delete(src);
    currentSrc = null;
    if (finished) {
      tries.delete(src);
      setDownload(src, null);
      const name = saveAs.get(src);
      saveAs.delete(src);
      if (name) saveNow(src, name);
    } else if (stop.signal.aborted) {
      setDownload(src, isPaused(src) ? "paused" : null);
    } else if (!navigator.onLine) {
      // Carries on when the network is back (the "online" listener in startMediaCache).
      setDownload(src, "waiting");
    } else {
      const n = tries.get(src) ?? 0;
      if (n < RETRY_MS.length) {
        tries.set(src, n + 1);
        setDownload(src, "running");
        window.setTimeout(() => {
          if (downloads.get(src) !== "running" || queued.has(src)) return;
          downloads.delete(src);
          void prefetchMedia(src);
        }, RETRY_MS[n]);
      } else {
        tries.delete(src);
        setDownload(src, "failed");
      }
    }
    next.resolve();
  }
  running = false;
}
