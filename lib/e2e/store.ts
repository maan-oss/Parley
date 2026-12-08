// The browser's own store for encryption: the device's keys, its sessions with other devices, the text it has
// already read, and the keys of the files in messages. Kept in IndexedDB, which the service worker can read too
// (public/sw-core.js decrypts media from the same database). If IndexedDB isn't there, it falls back to memory for
// this visit: encrypted messages still work until the page is closed. Each account on this browser has a store of its own
// (lib/account-space.ts).
import { spaced } from "../account-space";

const E2E_DB = "parley-e2e";
const VERSION = 1;
const STORES = ["kv", "sessions", "plain", "media"] as const;
export type StoreName = (typeof STORES)[number];

let dbPromise: Promise<IDBDatabase> | null = null;
const memory = new Map<StoreName, Map<string, unknown>>(STORES.map((s) => [s, new Map()]));
let useMemory = false;
// Sign-out seals the store. A write that was still on its way (a sync that was decrypting when the browser signed out)
// is dropped, so nothing from the account is left behind. Sign-in opens it again (ownDevice).
let sealed = false;
export function sealStore(value: boolean): void {
  sealed = value;
}
class SealedError extends Error {}

function open(): Promise<IDBDatabase> {
  dbPromise ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(spaced(E2E_DB), VERSION);
    req.onupgradeneeded = () => {
      for (const name of STORES) if (!req.result.objectStoreNames.contains(name)) req.result.createObjectStore(name);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new Error("e2e database blocked"));
  });
  return dbPromise;
}

// `wipe` is for the sign-out's own clearing, the one write that is allowed while the store is sealed.
async function run<T>(name: StoreName, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>, wipe = false): Promise<T> {
  const db = await open();
  // Checked after the wait for the database, so a write that was waiting when the sign-out began is dropped too.
  if (mode === "readwrite" && sealed && !wipe) throw new SealedError("store sealed");
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(name, mode);
    const req = fn(tx.objectStore(name));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export async function getItem<T>(name: StoreName, key: string): Promise<T | undefined> {
  if (!useMemory && typeof indexedDB !== "undefined") {
    try {
      const value = await run<T | undefined>(name, "readonly", (s) => s.get(key));
      return value ?? undefined;
    } catch {
      useMemory = true;
    }
  }
  return memory.get(name)!.get(key) as T | undefined;
}

export async function setItem(name: StoreName, key: string, value: unknown): Promise<void> {
  if (sealed) return;
  memory.get(name)!.set(key, value);
  if (!useMemory && typeof indexedDB !== "undefined") {
    try {
      await run(name, "readwrite", (s) => s.put(value, key));
    } catch (err) {
      if (err instanceof SealedError) return;
      useMemory = true;
    }
  }
}

// Several values of one store, read in one transaction. Keys with no value are left out of the result.
export async function getItems<T>(name: StoreName, keys: string[]): Promise<Map<string, T>> {
  const out = new Map<string, T>();
  if (keys.length === 0) return out;
  if (!useMemory && typeof indexedDB !== "undefined") {
    try {
      const db = await open();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(name, "readonly");
        const store = tx.objectStore(name);
        for (const key of keys) {
          const req = store.get(key);
          req.onsuccess = () => {
            if (req.result !== undefined) out.set(key, req.result as T);
          };
        }
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      });
      return out;
    } catch {
      useMemory = true;
    }
  }
  for (const key of keys) {
    const value = memory.get(name)!.get(key) as T | undefined;
    if (value !== undefined) out.set(key, value);
  }
  return out;
}

// Writes to several stores in one transaction: all of it is kept, or none of it. Where a message key is used up and what it
// opened is kept in the same breath (client.ts decryptUnlocked), a page closed between the two would otherwise keep the used
// key and lose what it opened, and the message could never be read again on this device.
export interface StoreWrite {
  name: StoreName;
  entries: [string, unknown][];
}
export async function setTogether(writes: StoreWrite[]): Promise<void> {
  const all = writes.filter((w) => w.entries.length > 0);
  if (sealed || all.length === 0) return;
  for (const w of all) for (const [key, value] of w.entries) memory.get(w.name)!.set(key, value);
  if (!useMemory && typeof indexedDB !== "undefined") {
    try {
      const db = await open();
      if (sealed) return;
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction([...new Set(all.map((w) => w.name))], "readwrite");
        for (const w of all) {
          const store = tx.objectStore(w.name);
          for (const [key, value] of w.entries) store.put(value, key);
        }
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      });
    } catch {
      useMemory = true;
    }
  }
}

// Several values of one store, written in one transaction. `mirror: false` keeps them only in IndexedDB, not also in this
// visit's memory, for a restore of a whole backup (lib/e2e/cloud-backup.ts); they go to memory only if IndexedDB fails.
export async function setItems(name: StoreName, entries: [string, unknown][], mirror = true): Promise<void> {
  if (sealed || entries.length === 0) return;
  const keep = () => {
    for (const [key, value] of entries) memory.get(name)!.set(key, value);
  };
  if (mirror) keep();
  if (!useMemory && typeof indexedDB !== "undefined") {
    try {
      const db = await open();
      if (sealed) return;
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(name, "readwrite");
        const store = tx.objectStore(name);
        for (const [key, value] of entries) store.put(value, key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      });
      return;
    } catch {
      useMemory = true;
    }
  }
  if (!mirror) keep();
}

// Empties every store. Sign-out uses it: the device's keys and the text it has read belong to the account on this browser.
// `keep` names kv entries that belong to the browser rather than the account (the key directory's pinned key and last head,
// lib/key-directory.ts): they are put back once the rest is gone.
export async function clearAll(keep: readonly string[] = []): Promise<void> {
  const held: [string, unknown][] = [];
  for (const key of keep) {
    const value = await getItem("kv", key);
    if (value !== undefined) held.push([key, value]);
  }
  for (const name of STORES) memory.get(name)!.clear();
  for (const [key, value] of held) memory.get("kv")!.set(key, value);
  // Always tried, even after a fall back to memory: sign-out must clear what an earlier write left in the database.
  if (typeof indexedDB !== "undefined") {
    try {
      for (const name of STORES) await run(name, "readwrite", (s) => s.clear(), true);
      for (const [key, value] of held) await run("kv", "readwrite", (s) => s.put(value, key), true);
    } catch {
      useMemory = true;
    }
  }
}

// Every entry of one store, as key and value pairs. The encrypted backup reads the text this browser has read this way
// (lib/e2e/backup-flow.ts). Without IndexedDB, it is what this visit has kept in memory.
export async function entriesOf(name: StoreName): Promise<[string, unknown][]> {
  if (!useMemory && typeof indexedDB !== "undefined") {
    try {
      const db = await open();
      return await new Promise<[string, unknown][]>((resolve, reject) => {
        const out: [string, unknown][] = [];
        const tx = db.transaction(name, "readonly");
        const req = tx.objectStore(name).openCursor();
        req.onsuccess = () => {
          const cursor = req.result;
          if (!cursor) return;
          out.push([String(cursor.key), cursor.value]);
          cursor.continue();
        };
        tx.oncomplete = () => resolve(out);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      });
    } catch {
      useMemory = true;
    }
  }
  return [...memory.get(name)!.entries()];
}

// The keys a page of a store starts at and stops before: every key, or only those that begin with `prefix`.
function rangeOf(after: string | null, prefix?: string): IDBKeyRange | undefined {
  const high = prefix !== undefined ? `${prefix}￿` : undefined;
  if (after !== null) return high !== undefined ? IDBKeyRange.bound(after, high, true, false) : IDBKeyRange.lowerBound(after, true);
  if (prefix !== undefined) return IDBKeyRange.bound(prefix, high!, false, false);
  return undefined;
}

// One page of a store, in key order: up to `limit` entries after the key `after` (from the start when null), only keys that
// begin with `prefix` when it is given. The chat backup reads the store this way (lib/e2e/cloud-backup.ts), so a store of
// hundreds of thousands of messages is never in memory at once.
export async function entriesPage(name: StoreName, after: string | null, limit: number, prefix?: string): Promise<[string, unknown][]> {
  if (!useMemory && typeof indexedDB !== "undefined") {
    try {
      const db = await open();
      return await new Promise<[string, unknown][]>((resolve, reject) => {
        const tx = db.transaction(name, "readonly");
        const store = tx.objectStore(name);
        const range = rangeOf(after, prefix);
        const keys = store.getAllKeys(range, limit);
        const values = store.getAll(range, limit);
        tx.oncomplete = () => resolve((keys.result as IDBValidKey[]).map((k, i) => [String(k), values.result[i]]));
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      });
    } catch {
      useMemory = true;
    }
  }
  const all = [...memory.get(name)!.entries()]
    .filter(([k]) => (after === null || k > after) && (prefix === undefined || k.startsWith(prefix)))
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return all.slice(0, limit);
}

// How many entries a store holds (only keys that begin with `prefix`, when it is given).
export async function countOf(name: StoreName, prefix?: string): Promise<number> {
  if (!useMemory && typeof indexedDB !== "undefined") {
    try {
      const db = await open();
      return await new Promise<number>((resolve, reject) => {
        const tx = db.transaction(name, "readonly");
        const req = tx.objectStore(name).count(rangeOf(null, prefix));
        tx.oncomplete = () => resolve(req.result);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      });
    } catch {
      useMemory = true;
    }
  }
  let n = 0;
  for (const k of memory.get(name)!.keys()) if (prefix === undefined || k.startsWith(prefix)) n++;
  return n;
}

export async function deleteItem(name: StoreName, key: string): Promise<void> {
  memory.get(name)!.delete(key);
  if (!useMemory && typeof indexedDB !== "undefined") {
    try {
      await run(name, "readwrite", (s) => s.delete(key));
    } catch (err) {
      if (err instanceof SealedError) return;
      useMemory = true;
    }
  }
}
