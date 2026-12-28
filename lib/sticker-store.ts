// The stickers this device keeps for the person: the ones they made ("Your stickers", from a photo, a video or a GIF),
// the ones they marked as favourites, the ones they sent lately, and the packs added from a chat. Nothing here leaves
// the device.
//
// - Pictures (a sticker made here, someone's own sticker from a chat kept as a favourite, a sticker of an added pack) are
//   in IndexedDB, "parley-stickers", as the file that is sent: a WebP (animated or not), or a looping clip where the
//   browser couldn't write an animated WebP. Up to MAX_OWN made here are kept; making one more drops the oldest.
// - The two lists are in localStorage, as refs: a built-in sticker's id ("1f602"), or "img:<picture id>". So are the
//   added packs: each one's name and its pictures' ids.
//
// The panel reads all of it through useSyncExternalStore (subscribeShelf, shelfSnapshot). Signing out of this browser
// clears it all (lib/e2e/client.ts), as it clears the call backgrounds.

import { isAnimatedWebpHead, stickerLook } from "./stickers";
import { spaced } from "./account-space";

const DB = "parley-stickers";
const VERSION = 1;
const STORE = "pictures";
const RECENT_KEY = "parley.stickers.recent";
const FAVOURITES_KEY = "parley.stickers.favourites";
const PACKS_KEY = "parley.stickers.packs";
// The order things were kept in, the latest first: the stickers made here and the ones saved, together.
const SAVED_KEY = "parley.stickers.saved";
const MAX_PACKS = 20;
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

// A pack added from a chat: its name, the message it came in (so the card can say Added), and its pictures.
export interface AddedPack {
  id: string;
  name: string;
  from: string;
  pictures: string[];
}

export interface Shelf {
  recent: string[];
  favourites: string[];
  // The pictures made here, newest first.
  own: string[];
  // What is kept, as refs, the latest first: the ones made here and the favourites, together.
  saved: string[];
  // Each kept picture's address on this page (an object URL), by picture id.
  urls: Record<string, string>;
  // The pictures that are looping clips rather than pictures, by picture id.
  clips: Record<string, true>;
  packs: AddedPack[];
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

const EMPTY: Shelf = { recent: [], favourites: [], own: [], saved: [], urls: {}, clips: {}, packs: [], loaded: false };
let shelf: Shelf = EMPTY;
let started = false;
let savedOrder: string[] = [];
// Goes to the front of what is kept.
function saveFirst(ref: string) {
  savedOrder = [ref, ...savedOrder.filter((r) => r !== ref)].slice(0, 400);
  writeList(SAVED_KEY, savedOrder);
}
const pictures = new Map<string, { own: boolean; added: number; url: string; blob: Blob }>();
const listeners = new Set<() => void>();

function readPacks(): AddedPack[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(PACKS_KEY) ?? "[]");
    if (!Array.isArray(list)) return [];
    return list.filter(
      (p): p is AddedPack =>
        !!p && typeof p.id === "string" && typeof p.name === "string" && typeof p.from === "string" && Array.isArray(p.pictures) && p.pictures.every((x: unknown) => typeof x === "string"),
    );
  } catch {
    return [];
  }
}

function publish(lists?: { recent?: string[]; favourites?: string[]; packs?: AddedPack[] }) {
  const own = [...pictures.entries()].filter(([, p]) => p.own).sort((a, b) => b[1].added - a[1].added).map(([id]) => id);
  const urls: Record<string, string> = {};
  const clips: Record<string, true> = {};
  for (const [id, p] of pictures) {
    urls[id] = p.url;
    if (p.blob.type.startsWith("video/")) clips[id] = true;
  }
  const favourites = lists?.favourites ?? shelf.favourites;
  const all = new Set([...own.map(pictureRef), ...favourites]);
  const known = savedOrder.filter((r) => all.has(r));
  shelf = {
    recent: lists?.recent ?? shelf.recent,
    favourites,
    own,
    saved: [...new Set([...known, ...all])],
    urls,
    clips,
    packs: lists?.packs ?? shelf.packs,
    loaded: true,
  };
  for (const fn of listeners) fn();
}

// Loads the lists and the pictures, once per page.
function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  savedOrder = readList(SAVED_KEY);
  shelf = { ...EMPTY, recent: readList(RECENT_KEY), favourites: readList(FAVOURITES_KEY), packs: readPacks() };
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

// What a sticker's message says about how it moves (lib/types.ts, Meta.anim and Meta.clip): read from the file itself.
export async function stickerFlags(blob: Blob): Promise<{ anim?: boolean; clip?: boolean }> {
  if (blob.type.startsWith("video/")) return { clip: true };
  try {
    return isAnimatedWebpHead(new Uint8Array(await blob.slice(0, 32).arrayBuffer())) ? { anim: true } : {};
  } catch {
    return {};
  }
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
  if (on) saveFirst(ref);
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
  saveFirst(pictureRef(id));
  publish();
  return id;
}

// Keeps a sticker from a chat (someone's own picture) or from GIPHY under a stable id, so keeping it twice keeps it once.
export async function keepPicture(id: string, blob: Blob): Promise<void> {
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

// A picture kept from a chat that is in neither list nor an added pack any more is let go.
async function tidy() {
  const used = new Set([...shelf.recent, ...shelf.favourites].map(pictureIdOf).filter((id): id is string => !!id));
  for (const pack of shelf.packs) for (const id of pack.pictures) used.add(id);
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
      if (!/^(image|video)\//.test(blob.type)) return false;
      await keepPicture(pid, blob);
    } catch {
      return false;
    }
  }
  setFavourite(ref, on);
  return true;
}

// ----- Packs sent in a chat -----

export function packAddedFrom(messageId: string): boolean {
  start();
  return shelf.packs.some((p) => p.from === messageId);
}

// Keeps every sticker of a pack message (each read through the service worker, which opens it, public/sw-core.js) as a
// pack of its own, shown in the Stickers tab under its name. False when none could be kept.
export async function addPack(messageId: string, name: string, srcs: string[]): Promise<boolean> {
  start();
  if (packAddedFrom(messageId)) return true;
  const kept: string[] = [];
  for (const [i, src] of srcs.entries()) {
    const media = MEDIA_PATH.exec(src)?.[1];
    if (!media) continue;
    const id = `p-${media}`;
    try {
      if (!pictures.has(id)) {
        const res = await fetch(src, { credentials: "same-origin" });
        if (!res.ok) continue;
        const blob = await res.blob();
        if (!/^(image|video)\//.test(blob.type)) continue;
        await putPicture({ id, added: Date.now() + i, blob, own: false });
      }
      kept.push(id);
    } catch {
      // A sticker that can't be read is left out; the rest are kept.
    }
  }
  if (!kept.length) return false;
  const pack: AddedPack = { id: newId(), name: name.slice(0, 60), from: messageId, pictures: kept };
  const packs = [pack, ...shelf.packs].slice(0, MAX_PACKS);
  writePacks(packs);
  publish({ packs });
  return true;
}

export async function removePack(id: string): Promise<void> {
  start();
  const packs = shelf.packs.filter((p) => p.id !== id);
  writePacks(packs);
  publish({ packs });
  await tidy();
}

function writePacks(packs: AddedPack[]) {
  try {
    localStorage.setItem(PACKS_KEY, JSON.stringify(packs));
  } catch {
    // Blocked storage: the pack lasts this visit only.
  }
}

// Forgets everything (signing out of this browser).
export async function clearStickers(): Promise<void> {
  savedOrder = [];
  for (const key of [RECENT_KEY, FAVOURITES_KEY, PACKS_KEY, SAVED_KEY]) {
    try {
      localStorage.removeItem(spaced(key));
    } catch {
      // Nothing kept to remove.
    }
  }
  for (const p of pictures.values()) URL.revokeObjectURL(p.url);
  pictures.clear();
  if (started) publish({ recent: [], favourites: [], packs: [] });
  if (typeof indexedDB === "undefined") return;
  const db = await open();
  const tx = db.transaction(STORE, "readwrite");
  tx.objectStore(STORE).clear();
  await finished(tx);
}
