// "Your GIFs": the GIFs this device keeps for the person, so the GIF tab has something to send with or without GIF
// search (lib/server/giphy.ts). Three lists, as the sticker shelf has (lib/sticker-store.ts):
// - Recent: the last GIFs sent from here (up to MAX_RECENT).
// - Favourites: GIFs starred from search, from a chat or from Recent (up to MAX_FAVOURITES).
// - Made by you: clips made here with Make a GIF (up to MAX_OWN; one more drops the oldest).
// Every GIF in them is kept whole, in IndexedDB ("parley-gifs"), as the file that is sent, so it sends again without
// asking anyone. The lists are in localStorage, as ids: "g-<GIPHY id>" for a GIF from search, "m-<upload id>" for one kept
// from a chat (so keeping it twice keeps it once), and a random id for one made here. Nothing here leaves the device.
// Signing out of this browser clears it all (lib/e2e/client.ts). Each account on the browser keeps its own (lib/account-space.ts).

import { spaced } from "./account-space";

const DB = "parley-gifs";
const VERSION = 1;
const STORE = "gifs";
const RECENT_KEY = "parley.gifs.recent";
const FAVOURITES_KEY = "parley.gifs.favourites";
const MAX_RECENT = 12;
const MAX_FAVOURITES = 60;
const MAX_OWN = 30;
// A GIF bigger than this isn't kept (a chat's GIFs are a few megabytes at most).
const MAX_BYTES = 12 * 1024 * 1024;

interface StoredGif {
  id: string;
  added: number;
  blob: Blob;
  w: number;
  h: number;
  // A tiny picture of its first frame (a data: URL), shown while it loads and sent with it.
  thumb?: string;
  own: boolean;
}

export interface KeptGif {
  id: string;
  url: string;
  blob: Blob;
  w: number;
  h: number;
  thumb?: string;
  own: boolean;
}

export interface GifShelf {
  recent: string[];
  favourites: string[];
  // Made here, newest first.
  own: string[];
  gifs: Record<string, KeptGif>;
  loaded: boolean;
}

// ----- IndexedDB -----

let opening: Promise<IDBDatabase> | null = null;

function open(): Promise<IDBDatabase> {
  if (opening) return opening;
  opening = new Promise((resolve, reject) => {
    const request = indexedDB.open(spaced(DB), VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: "id" });
    };
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        opening = null;
      };
      resolve(db);
    };
    request.onerror = () => {
      opening = null;
      reject(request.error);
    };
  });
  return opening;
}

function finished(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

function readList(key: string): string[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(spaced(key)) ?? "[]");
    return Array.isArray(list) ? list.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function writeList(key: string, list: string[]) {
  try {
    localStorage.setItem(spaced(key), JSON.stringify(list));
  } catch {
    // Private windows and blocked storage: the list lasts this visit only.
  }
}

// ----- The snapshot the GIF tab reads -----

const EMPTY: GifShelf = { recent: [], favourites: [], own: [], gifs: {}, loaded: false };
let shelf: GifShelf = EMPTY;
let started = false;
const kept = new Map<string, KeptGif & { added: number }>();
const listeners = new Set<() => void>();

function publish(lists?: { recent?: string[]; favourites?: string[] }) {
  const own = [...kept.values()].filter((g) => g.own).sort((a, b) => b.added - a.added).map((g) => g.id);
  const gifs: Record<string, KeptGif> = {};
  for (const [id, g] of kept) gifs[id] = g;
  shelf = { recent: lists?.recent ?? shelf.recent, favourites: lists?.favourites ?? shelf.favourites, own, gifs, loaded: true };
  for (const fn of listeners) fn();
}

function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  shelf = { ...EMPTY, recent: readList(RECENT_KEY), favourites: readList(FAVOURITES_KEY) };
  if (typeof indexedDB === "undefined") {
    publish();
    return;
  }
  void (async () => {
    try {
      const db = await open();
      const request = db.transaction(STORE).objectStore(STORE).getAll();
      const all = await new Promise<StoredGif[]>((resolve, reject) => {
        request.onsuccess = () => resolve(request.result as StoredGif[]);
        request.onerror = () => reject(request.error);
      });
      for (const g of all) if (!kept.has(g.id)) kept.set(g.id, { ...g, url: URL.createObjectURL(g.blob) });
    } catch {
      // No IndexedDB here: nothing kept, the lists still work for what this visit adds.
    }
    publish();
  })();
}

export function subscribeGifs(listener: () => void): () => void {
  start();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function gifsSnapshot(): GifShelf {
  return shelf;
}

export function serverGifs(): GifShelf {
  return EMPTY;
}

export function keptGif(id: string): KeptGif | null {
  return kept.get(id) ?? null;
}

// ----- Changes -----

async function put(g: StoredGif) {
  if (g.blob.size > MAX_BYTES) throw new Error("too big");
  const db = await open();
  const tx = db.transaction(STORE, "readwrite");
  tx.objectStore(STORE).put(g);
  await finished(tx);
  const old = kept.get(g.id);
  if (old) URL.revokeObjectURL(old.url);
  kept.set(g.id, { ...g, url: URL.createObjectURL(g.blob) });
}

async function drop(id: string) {
  const db = await open();
  const tx = db.transaction(STORE, "readwrite");
  tx.objectStore(STORE).delete(id);
  await finished(tx);
  const old = kept.get(id);
  if (old) URL.revokeObjectURL(old.url);
  kept.delete(id);
}

// A GIF kept in neither list, and not made here, is let go.
async function tidy() {
  const used = new Set([...shelf.recent, ...shelf.favourites]);
  for (const g of [...kept.values()]) if (!g.own && !used.has(g.id)) await drop(g.id).catch(() => {});
}

export interface GifEntry {
  id: string;
  blob: Blob;
  w: number;
  h: number;
  thumb?: string;
}

// A GIF just sent goes to the front of Recent, kept whole so it sends again from here.
export async function noteGifSent(entry: GifEntry): Promise<void> {
  start();
  try {
    if (!kept.has(entry.id)) await put({ ...entry, added: Date.now(), own: false });
  } catch {
    return;
  }
  const recent = [entry.id, ...shelf.recent.filter((r) => r !== entry.id)].slice(0, MAX_RECENT);
  writeList(RECENT_KEY, recent);
  publish({ recent });
  await tidy();
  publish();
}

export function isGifFavourite(id: string): boolean {
  start();
  return shelf.favourites.includes(id);
}

// Adds a GIF to the favourites (keeping it first, when it isn't kept yet), or takes it out. False when it couldn't be kept.
export async function setGifFavourite(id: string, on: boolean, entry?: () => Promise<GifEntry | null>): Promise<boolean> {
  start();
  if (on && !kept.has(id)) {
    const got = await entry?.().catch(() => null);
    if (!got) return false;
    try {
      await put({ ...got, id, added: Date.now(), own: false });
    } catch {
      return false;
    }
  }
  const favourites = on ? [id, ...shelf.favourites.filter((r) => r !== id)].slice(0, MAX_FAVOURITES) : shelf.favourites.filter((r) => r !== id);
  writeList(FAVOURITES_KEY, favourites);
  publish({ favourites });
  if (!on) {
    await tidy();
    publish();
  }
  return true;
}

function newId(): string {
  return typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

// Keeps a GIF made here under Made by you, and returns its id. With MAX_OWN already kept, the oldest goes.
export async function addOwnGif(entry: Omit<GifEntry, "id">): Promise<string> {
  start();
  const id = newId();
  const mine = [...kept.values()].filter((g) => g.own).sort((a, b) => a.added - b.added);
  await put({ ...entry, id, added: Math.max(Date.now(), (mine.at(-1)?.added ?? 0) + 1), own: true });
  for (const old of mine.slice(0, Math.max(0, mine.length - (MAX_OWN - 1)))) await drop(old.id).catch(() => {});
  publish();
  return id;
}

// Deletes a GIF made here, and takes it out of both lists.
export async function removeOwnGif(id: string): Promise<void> {
  start();
  const recent = shelf.recent.filter((r) => r !== id);
  const favourites = shelf.favourites.filter((r) => r !== id);
  writeList(RECENT_KEY, recent);
  writeList(FAVOURITES_KEY, favourites);
  await drop(id).catch(() => {});
  publish({ recent, favourites });
}

// ----- A GIF in a chat -----

const MEDIA_PATH = /^\/media\/([A-Za-z0-9_-]{8,64})$/;

// The id a GIF message is kept under: its upload's.
export function gifIdOf(meta: { src?: string }): string | null {
  const media = MEDIA_PATH.exec(meta.src ?? "")?.[1];
  return media ? `m-${media}` : null;
}

// Adds a GIF from a chat to the favourites, or takes it out. Its file is read through the service worker, which opens it
// (public/sw-core.js), and kept here. False when it couldn't be.
export async function favouriteChatGif(meta: { src?: string; w?: number; h?: number; thumb?: string }, on: boolean): Promise<boolean> {
  const id = gifIdOf(meta);
  if (!id) return false;
  return setGifFavourite(id, on, async () => {
    const res = await fetch(meta.src ?? "", { credentials: "same-origin" });
    if (!res.ok) return null;
    const blob = await res.blob();
    if (!/^(video|image)\//.test(blob.type)) return null;
    return { id, blob, w: meta.w ?? 4, h: meta.h ?? 3, thumb: meta.thumb };
  });
}

// Forgets everything (signing out of this browser).
export async function clearGifs(): Promise<void> {
  for (const key of [RECENT_KEY, FAVOURITES_KEY]) {
    try {
      localStorage.removeItem(spaced(key));
    } catch {
      // Nothing kept to remove.
    }
  }
  for (const g of kept.values()) URL.revokeObjectURL(g.url);
  kept.clear();
  if (started) publish({ recent: [], favourites: [] });
  if (typeof indexedDB === "undefined") return;
  const db = await open();
  const tx = db.transaction(STORE, "readwrite");
  tx.objectStore(STORE).clear();
  await finished(tx);
}
