// What face unlock remembers of a face: a few dozen numbers per look, never a picture. They are kept on this device only,
// in IndexedDB (each account its own, lib/account-space.ts), sealed with AES-256-GCM under a key that Web Crypto made here
// and won't hand out (not extractable). Turning the lock off, or setting the face up again, deletes them.
import { spaced } from "../account-space";

const DB = "parley-lock";
const STORE = "kv";
const KEY = "key";
const TEMPLATE = "face";

export interface FaceTemplate {
  v: 1;
  // The looks taken while setting up: they stay as they are.
  enrolled: number[][];
  // Looks taken on strong unlocks since, newest last, so the lock keeps up with a beard, glasses or a haircut.
  adaptive: number[][];
  at: number;
}

const ADAPTIVE_MAX = 6;

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(spaced(DB), 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new Error("blocked"));
  });
}

async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const req = fn(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(req.result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

async function sealKey(create: boolean): Promise<CryptoKey | null> {
  const kept = await run<CryptoKey | undefined>("readonly", (s) => s.get(KEY));
  if (kept) return kept;
  if (!create) return null;
  const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  await run("readwrite", (s) => s.put(key, KEY));
  return key;
}

// Each look as 4-byte floats, so the sealed record stays small.
function pack(list: number[][]): string[] {
  return list.map((v) => {
    const bytes = new Uint8Array(new Float32Array(v).buffer);
    let s = "";
    for (const b of bytes) s += String.fromCharCode(b);
    return btoa(s);
  });
}

function unpack(list: unknown): number[][] {
  if (!Array.isArray(list)) return [];
  return list
    .filter((x): x is string => typeof x === "string")
    .map((x) => {
      const s = atob(x);
      const bytes = new Uint8Array(s.length);
      for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);
      return Array.from(new Float32Array(bytes.buffer));
    });
}

export async function keepFace(t: Omit<FaceTemplate, "v" | "at">): Promise<boolean> {
  try {
    const key = await sealKey(true);
    if (!key) return false;
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const body = new TextEncoder().encode(JSON.stringify({ v: 1, enrolled: pack(t.enrolled), adaptive: pack(t.adaptive.slice(-ADAPTIVE_MAX)), at: Date.now() }));
    const sealed = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, body);
    await run("readwrite", (s) => s.put({ iv, sealed }, TEMPLATE));
    return true;
  } catch {
    return false;
  }
}

export async function readFaceTemplate(): Promise<FaceTemplate | null> {
  try {
    const key = await sealKey(false);
    const kept = await run<{ iv: Uint8Array<ArrayBuffer>; sealed: ArrayBuffer } | undefined>("readonly", (s) => s.get(TEMPLATE));
    if (!key || !kept) return null;
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: kept.iv }, key, kept.sealed);
    const v = JSON.parse(new TextDecoder().decode(plain)) as { enrolled?: unknown; adaptive?: unknown; at?: unknown };
    const enrolled = unpack(v.enrolled);
    if (!enrolled.length) return null;
    return { v: 1, enrolled, adaptive: unpack(v.adaptive), at: Number(v.at) || 0 };
  } catch {
    return null;
  }
}

// A strong unlock's look joins the adaptive ones (the oldest goes past ADAPTIVE_MAX).
export async function learnFace(look: number[]): Promise<void> {
  const t = await readFaceTemplate();
  if (!t) return;
  await keepFace({ enrolled: t.enrolled, adaptive: [...t.adaptive, look].slice(-ADAPTIVE_MAX) });
}

// Forgets the face and its key.
export async function forgetFace(): Promise<void> {
  try {
    await run("readwrite", (s) => s.delete(TEMPLATE));
    await run("readwrite", (s) => s.delete(KEY));
  } catch {
    // Nothing kept.
  }
}

export const looksOf = (t: FaceTemplate): number[][] => [...t.enrolled, ...t.adaptive];
