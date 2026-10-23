// The browser's own store for encryption: the device's keys, its sessions with other devices, the text it has
// already read, and the keys of the files in messages. Kept in IndexedDB, which the service worker can read too
// (public/sw-core.js decrypts media from the same database). If IndexedDB isn't there, it falls back to memory for
// this visit: encrypted messages still work until the page is closed.

const E2E_DB = "parley-e2e";
const VERSION = 1;
const STORES = ["kv", "sessions", "plain", "media"] as const;
type StoreName = (typeof STORES)[number];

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
    const req = indexedDB.open(E2E_DB, VERSION);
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

// Several values of one store, written in one transaction.
export async function setItems(name: StoreName, entries: [string, unknown][]): Promise<void> {
  if (sealed || entries.length === 0) return;
  for (const [key, value] of entries) memory.get(name)!.set(key, value);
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
    } catch {
      useMemory = true;
    }
  }
}

// Empties every store. Sign-out uses it: the device's keys and the text it has read belong to the account on this browser.
export async function clearAll(): Promise<void> {
  for (const name of STORES) memory.get(name)!.clear();
  // Always tried, even after a fall back to memory: sign-out must clear what an earlier write left in the database.
  if (typeof indexedDB !== "undefined") {
    try {
      for (const name of STORES) await run(name, "readwrite", (s) => s.clear(), true);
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
