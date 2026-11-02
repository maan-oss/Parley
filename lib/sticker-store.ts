// The stickers this device keeps for the person: the ones they made from a photo ("Your stickers"), the ones they
// marked as favourites, and the ones they sent lately. Nothing here leaves the device.
//
// - Pictures (a sticker made here, or someone's own sticker from a chat kept as a favourite) are in IndexedDB,
//   "parley-stickers", as the WebP that is sent. Up to MAX_OWN made here are kept; making one more drops the oldest.
// - The two lists are in localStorage, as refs: a built-in sticker's id ("1f602"), or "img:<picture id>".
//
// The panel reads all of it through useSyncExternalStore (subscribeShelf, shelfSnapshot). Signing out of this browser
// clears it all (lib/e2e/client.ts), as it clears the call backgrounds.

import { stickerLook } from "./stickers";
import { spaced } from "./account-space";

const DB = "parley-stickers";
const VERSION = 1;
const STORE = "pictures";
const RECENT_KEY = "parley.stickers.recent";
const FAVOURITES_KEY = "parley.stickers.favourites";
const MAX_OWN = 60;
const MAX_RECENT = 12;
const MAX_FAVOURITES = 60;

interface StickerPicture {
  id: string;
  added: number;
  blob: Blob;
  // Made on this device (shown under "Your stickers"), or kept from a chat as a favourite.
  own: boolean;
}

const PICTURE_REF = "img:";
export const pictureRef = (id: string) => `${PICTURE_REF}${id}`;
export const pictureIdOf = (ref: string) => (ref.startsWith(PICTURE_REF) ? ref.slice(PICTURE_REF.length) : null);

export interface Shelf {
  recent: string[];
  favourites: string[];
  // The pictures made here, newest first.
  own: string[];
  // Each kept picture's address on this page (an object URL), by picture id.
  urls: Record<string, string>;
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

function done<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function finished(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

// ----- The lists -----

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

// ----- The snapshot the panel reads -----

const EMPTY: Shelf = { recent: [], favourites: [], own: [], urls: {}, loaded: false };
let shelf: Shelf = EMPTY;
let started = false;
const pictures = new Map<string, { own: boolean; added: number; url: string; blob: Blob }>();
const listeners = new Set<() => void>();

function publish(lists?: { recent?: string[]; favourites?: string[] }) {
  const own = [...pictures.entries()].filter(([, p]) => p.own).sort((a, b) => b[1].added - a[1].added).map(([id]) => id);
  const urls: Record<string, string> = {};
  for (const [id, p] of pictures) urls[id] = p.url;
  shelf = {
    recent: lists?.recent ?? shelf.recent,
    favourites: lists?.favourites ?? shelf.favourites,
    own,
    urls,
    loaded: true,
  };
  for (const fn of listeners) fn();
}

// Loads the lists and the pictures, once per page.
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
      const all = (await done(db.transaction(STORE).objectStore(STORE).getAll())) as StickerPicture[];
      for (const p of all) if (!pictures.has(p.id)) pictures.set(p.id, { own: p.own, added: p.added, blob: p.blob, url: URL.createObjectURL(p.blob) });
    } catch {
      // No IndexedDB here (a private window in some browsers): no pictures, the lists still work.
    }
    publish();
  })();
}

export function subscribeShelf(listener: () => void): () => void {
  start();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function shelfSnapshot(): Shelf {
  return shelf;
}

export function serverShelf(): Shelf {
  return EMPTY;
}

// The picture a ref names, as kept here, or null.
export function pictureBlob(id: string): Blob | null {
  return pictures.get(id)?.blob ?? null;
}

// ----- Changes -----

// A sticker just sent goes to the front of Recent.
export function noteStickerSent(ref: string) {
  start();
  const recent = [ref, ...shelf.recent.filter((r) => r !== ref)].slice(0, MAX_RECENT);
  writeList(RECENT_KEY, recent);
  publish({ recent });
}

export function isFavourite(ref: string): boolean {
  start();
  return shelf.favourites.includes(ref);
}

export function setFavourite(ref: string, on: boolean) {
  start();
  const favourites = on ? [ref, ...shelf.favourites.filter((r) => r !== ref)].slice(0, MAX_FAVOURITES) : shelf.favourites.filter((r) => r !== ref);
  writeList(FAVOURITES_KEY, favourites);
  publish({ favourites });
  if (!on) void tidy();
}

async function putPicture(p: StickerPicture) {
  const db = await open();
  const tx = db.transaction(STORE, "readwrite");
  tx.objectStore(STORE).put(p);
  await finished(tx);
  const old = pictures.get(p.id);
  if (old) URL.revokeObjectURL(old.url);
  pictures.set(p.id, { own: p.own, added: p.added, blob: p.blob, url: URL.createObjectURL(p.blob) });
}

function newId(): string {
  return typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

// Keeps a sticker made here and returns its picture id. With MAX_OWN already kept, the oldest goes.
export async function addOwnSticker(blob: Blob): Promise<string> {
  start();
  const id = newId();
  const kept = [...pictures.entries()].filter(([, p]) => p.own).sort((a, b) => a[1].added - b[1].added);
  const added = Math.max(Date.now(), (kept.at(-1)?.[1].added ?? 0) + 1);
  await putPicture({ id, added, blob, own: true });
  for (const [old] of kept.slice(0, Math.max(0, kept.length - (MAX_OWN - 1)))) await deletePicture(old);
  publish();
  return id;
}

// Keeps a sticker from a chat (someone's own picture) under a stable id, so keeping it twice keeps it once.
async function keepPicture(id: string, blob: Blob): Promise<void> {
  start();
  if (pictures.has(id)) return;
  await putPicture({ id, added: Date.now(), blob, own: false });
  publish();
}

async function deletePicture(id: string) {
  const db = await open();
  const tx = db.transaction(STORE, "readwrite");
  tx.objectStore(STORE).delete(id);
  await finished(tx);
  const old = pictures.get(id);
  if (old) URL.revokeObjectURL(old.url);
  pictures.delete(id);
}

// Deletes a sticker made here, and takes it out of both lists.
export async function removeOwnSticker(id: string): Promise<void> {
  start();
  const ref = pictureRef(id);
  const recent = shelf.recent.filter((r) => r !== ref);
  const favourites = shelf.favourites.filter((r) => r !== ref);
  writeList(RECENT_KEY, recent);
  writeList(FAVOURITES_KEY, favourites);
  await deletePicture(id).catch(() => {});
  publish({ recent, favourites });
}

// A picture kept from a chat that is in neither list any more is let go.
async function tidy() {
  const used = new Set([...shelf.recent, ...shelf.favourites].map(pictureIdOf).filter((id): id is string => !!id));
  let changed = false;
  for (const [id, p] of [...pictures]) {
    if (p.own || used.has(id)) continue;
    await deletePicture(id).catch(() => {});
    changed = true;
  }
  if (changed) publish();
}

// ----- A sticker in a chat -----

const MEDIA_PATH = /^\/media\/([A-Za-z0-9_-]{8,64})$/;

// The ref a sticker message would have in the lists: a built-in sticker's id (an old one's too, by its emoji), or for
// someone's own picture, the picture kept under its upload's id. Null for a sticker that can't be kept (an old one whose
// emoji isn't among the packs).
export function stickerRefOf(meta: { sticker?: string; glyph?: string; src?: string }): string | null {
  const look = stickerLook(meta);
  if (look?.kind === "pack") return look.sticker.id;
  const media = look?.kind === "custom" ? MEDIA_PATH.exec(look.src)?.[1] : undefined;
  return media ? pictureRef(`m-${media}`) : null;
}

// Adds a sticker from a chat to the favourites, or takes it out. Someone's own picture is kept on this device first (the
// service worker opens it, public/sw-core.js), so it can be sent again later. False when it couldn't be.
export async function favouriteSticker(meta: { sticker?: string; glyph?: string; src?: string }, on: boolean): Promise<boolean> {
  const ref = stickerRefOf(meta);
  if (!ref) return false;
  const pid = pictureIdOf(ref);
  if (on && pid && !pictures.has(pid)) {
    try {
      const res = await fetch(meta.src ?? "", { credentials: "same-origin" });
      if (!res.ok) return false;
      const blob = await res.blob();
      if (!blob.type.startsWith("image/")) return false;
      await keepPicture(pid, blob);
    } catch {
      return false;
    }
  }
  setFavourite(ref, on);
  return true;
}

// Forgets everything (signing out of this browser).
export async function clearStickers(): Promise<void> {
  for (const key of [RECENT_KEY, FAVOURITES_KEY]) {
    try {
      localStorage.removeItem(spaced(key));
    } catch {
      // Nothing kept to remove.
    }
  }
  for (const p of pictures.values()) URL.revokeObjectURL(p.url);
  pictures.clear();
  if (started) publish({ recent: [], favourites: [] });
  if (typeof indexedDB === "undefined") return;
  const db = await open();
  const tx = db.transaction(STORE, "readwrite");
  tx.objectStore(STORE).clear();
  await finished(tx);
}
