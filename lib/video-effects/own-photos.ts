// The person's own background photos ("Your photo" in the effects tray), kept on this device only, in IndexedDB. Each is
// stored as prepared by preparePicture (a JPEG of the whole photo, at most 2048 on its long side, and a small square for
// the picker). Up to MAX_PHOTOS are kept; adding one more drops the oldest. They are never uploaded: the call sends only the picture made
// with them. Signing out of this browser clears them, with everything else it has read (lib/e2e/client.ts).
//
// Only IndexedDB here, nothing of the effects engine, so the tray and the sign-out code can import it cheaply. Each account on
// this browser keeps its own (lib/account-space.ts).
import { spaced } from "../account-space";

const DB = "parley-call-backgrounds";
const VERSION = 1;
const STORE = "photos";
export const MAX_PHOTOS = 8;

export interface OwnPhoto {
  id: string;
  added: number;
  picture: Blob;
  thumb: Blob;
}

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
      // Another tab deleting the database (signing out there) closes this connection, so the next use opens it again.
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

// Screens showing the photos (the tray), told when they change.
const listeners = new Set<() => void>();

export function subscribeOwnPhotos(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function changed() {
  for (const fn of listeners) fn();
}

// All of them, newest first.
export async function listOwnPhotos(): Promise<OwnPhoto[]> {
  const db = await open();
  const all = await done(db.transaction(STORE).objectStore(STORE).getAll() as IDBRequest<OwnPhoto[]>);
  return all.sort((a, b) => b.added - a.added);
}

export async function getOwnPhoto(id: string): Promise<OwnPhoto | null> {
  const db = await open();
  return ((await done(db.transaction(STORE).objectStore(STORE).get(id))) as OwnPhoto | undefined) ?? null;
}

// Keeps a prepared photo and returns its id. With MAX_PHOTOS already kept, the oldest goes.
export async function addOwnPhoto(picture: Blob, thumb: Blob): Promise<string> {
  const db = await open();
  const id = typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const tx = db.transaction(STORE, "readwrite");
  const store = tx.objectStore(STORE);
  const kept = (await done(store.getAll() as IDBRequest<OwnPhoto[]>)).sort((a, b) => a.added - b.added);
  // Added a moment after the newest kept, even if the clock went back, so the order is the order they were added in.
  const added = Math.max(Date.now(), (kept.at(-1)?.added ?? 0) + 1);
  for (const old of kept.slice(0, Math.max(0, kept.length - (MAX_PHOTOS - 1)))) store.delete(old.id);
  store.put({ id, added, picture, thumb } satisfies OwnPhoto);
  await finished(tx);
  changed();
  return id;
}

export async function removeOwnPhoto(id: string): Promise<void> {
  const db = await open();
  const tx = db.transaction(STORE, "readwrite");
  tx.objectStore(STORE).delete(id);
  await finished(tx);
  changed();
}

// Forgets them all (signing out of this browser).
export async function clearOwnPhotos(): Promise<void> {
  if (typeof indexedDB === "undefined") return;
  const db = await open();
  const tx = db.transaction(STORE, "readwrite");
  tx.objectStore(STORE).clear();
  await finished(tx);
  changed();
}
