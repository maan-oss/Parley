// Sends with large files, kept on this device so they carry on after a reload, or after the browser is closed and opened
// again, from the next part the server doesn't have (components/parley/provider.tsx restores them; README "Files"):
// - What the send is: its message, what the message carries once its files are up, each file's id, size and type, and
//   which of its parts the server has taken. Kept in the encryption store's kv as "send:<message id>", beside the texts
//   still on their way (lib/outbox.ts). Each file's key is in the store's file keys, where every file's key is
//   (lib/e2e/media.ts), and it is written there before the file's first part goes. None of it is ever in localStorage, and
//   sign-out clears it with the rest of the store.
// - The file itself: where the browser hands over a handle to the file on the disk (FileSystemFileHandle, from the system
//   picker on a computer), only the handle, which takes no room; the file is read again from the disk and must be the same
//   size and date. Otherwise the File, copied into an IndexedDB database of its own (parley-outgoing, under the account's own
//   name as every store of an account is: lib/account-space.ts), so a write of several gigabytes never holds up the
//   encryption store, and only when the browser says there is room for it. Sign-out empties it too.
import type { Failure } from "@/lib/i18n/errors";
import { failure } from "@/lib/i18n/errors";
import { deleteItem, entriesPage, getItem, setItem } from "@/lib/e2e/store";
import { spaced } from "@/lib/account-space";
import type { Id, Meta, MessageKind } from "@/lib/types";
import type { SendFile } from "@/components/parley/upload";

const PREFIX = "send:";
const DB = "parley-outgoing";
const FILES = "files";
// Left free beside a copied file, so a copy never fills the browser's storage to the brim.
const ROOM_SPARE = 64 * 1024 * 1024;

export interface SavedFile {
  media: string;
  size: number;
  type: string;
  role?: "src" | "poster";
  // The parts the server has taken, as last heard; the server's own list is asked again before anything is sent.
  have?: number[];
}

export interface SavedSend {
  id: Id;
  chatId: Id;
  kind: MessageKind;
  body: string;
  replyToId: Id | null;
  forwarded: boolean;
  // The message as its bubble shows it while it goes, less anything only this page had (blob: addresses).
  shown: Meta;
  // What it carries once its files are on the server, and its kind then.
  meta: Meta;
  sentKind?: MessageKind;
  files: SavedFile[];
  // Paused by the person: it stays paused after a reload until Resume.
  paused?: boolean;
  at: number;
}

// A handle as Chrome hands it out: these two calls aren't in TypeScript's own description of it yet.
type Permissioned = FileSystemFileHandle & {
  queryPermission?: (d: { mode: "read" }) => Promise<PermissionState>;
  requestPermission?: (d: { mode: "read" }) => Promise<PermissionState>;
};

interface FileEntry {
  handle?: FileSystemFileHandle;
  file?: Blob;
  size: number;
  modified?: number;
}

// ----- The send -----

export function keepSend(send: SavedSend): Promise<void> {
  return setItem("kv", PREFIX + send.id, send).catch(() => undefined);
}

export async function savedSends(): Promise<SavedSend[]> {
  const rows = await entriesPage("kv", null, 500, PREFIX).catch(() => [] as [string, unknown][]);
  return rows.map(([, v]) => v as SavedSend).filter((s) => s && typeof s.id === "string" && Array.isArray(s.files));
}

// Changes to one send are made one after another, so two parts arriving together don't write over each other.
const chains = new Map<Id, Promise<void>>();
function change(id: Id, fn: (send: SavedSend) => SavedSend | null): Promise<void> {
  const run = (chains.get(id) ?? Promise.resolve()).then(async () => {
    const send = await getItem<SavedSend>("kv", PREFIX + id);
    if (!send) return;
    const next = fn(send);
    if (next) await setItem("kv", PREFIX + id, next);
  });
  const settled = run.catch(() => undefined);
  chains.set(id, settled);
  void settled.then(() => {
    if (chains.get(id) === settled) chains.delete(id);
  });
  return settled;
}

export function noteSendPart(id: Id, media: string, idx: number): Promise<void> {
  return change(id, (send) => ({
    ...send,
    files: send.files.map((f) => (f.media === media && !(f.have ?? []).includes(idx) ? { ...f, have: [...(f.have ?? []), idx] } : f)),
  }));
}

export function markSendPaused(id: Id, paused: boolean): Promise<void> {
  return change(id, (send) => (!!send.paused === paused ? null : { ...send, paused }));
}

// The send is done with (sent, or deleted): its record and its files' copies go.
export async function forgetSend(id: Id, media: string[]): Promise<void> {
  await (chains.get(id) ?? Promise.resolve());
  await deleteItem("kv", PREFIX + id).catch(() => undefined);
  for (const m of media) await dropCopy(m);
}

// ----- The file -----

let dbOpen: Promise<IDBDatabase> | null = null;
function openFiles(): Promise<IDBDatabase> {
  dbOpen ??= new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open(spaced(DB), 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(FILES)) req.result.createObjectStore(FILES);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new Error("outgoing files blocked"));
  }).catch((err) => {
    dbOpen = null;
    throw err;
  });
  return dbOpen;
}

async function onFiles<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openFiles();
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(FILES, mode);
    const req = fn(tx.objectStore(FILES));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

async function roomFor(bytes: number): Promise<boolean> {
  try {
    const e = await navigator.storage?.estimate?.();
    if (!e || typeof e.quota !== "number" || typeof e.usage !== "number") return false;
    return e.quota - e.usage > bytes + ROOM_SPARE;
  } catch {
    return false;
  }
}

// Keeps what is needed to read a file again after a reload: its handle, or a copy of it when there is room. Resolves with
// whether it was kept; a file that can't be kept still goes, only not across a reload.
export async function keepFileCopy(file: SendFile): Promise<boolean> {
  if (typeof indexedDB === "undefined") return false;
  const modified = file.blob instanceof File ? file.blob.lastModified : undefined;
  let entry: FileEntry | null = null;
  if (file.handle) entry = { handle: file.handle, size: file.size, modified };
  else if (file.blob && (await roomFor(file.size))) entry = { file: file.blob, size: file.size, modified };
  if (!entry) return false;
  try {
    await onFiles("readwrite", (s) => s.put(entry, file.media));
    return true;
  } catch {
    // Storage full, blocked, or a file the browser can't copy (one only the Android app can read): not kept.
    return false;
  }
}

async function dropCopy(media: string): Promise<void> {
  if (typeof indexedDB === "undefined") return;
  await onFiles("readwrite", (s) => s.delete(media)).catch(() => undefined);
}

// The handle a kept file was chosen with, if it was, so Resume can ask for leave to read it again.
export async function savedHandle(media: string): Promise<FileSystemFileHandle | undefined> {
  if (typeof indexedDB === "undefined") return undefined;
  const entry = await onFiles<FileEntry | undefined>("readonly", (s) => s.get(media)).catch(() => undefined);
  return entry?.handle;
}

async function permissionOf(handle: FileSystemFileHandle): Promise<PermissionState> {
  const h = handle as Permissioned;
  if (!h.queryPermission) return "granted";
  try {
    return await h.queryPermission({ mode: "read" });
  } catch {
    return "denied";
  }
}

// Asks for leave to read these files again. Called straight from a tap (Resume): the browser asks only then.
export async function askFileAccess(handles: FileSystemFileHandle[]): Promise<boolean> {
  const answers = await Promise.all(
    handles.map(async (handle) => {
      const h = handle as Permissioned;
      if (!h.requestPermission) return true;
      try {
        return (await h.requestPermission({ mode: "read" })) === "granted";
      } catch {
        return false;
      }
    }),
  );
  return answers.every(Boolean);
}

// A kept file, read again: from the disk through its handle (it must be the same size and date as when it was chosen, so a
// changed file is never sealed under the nonces its first version used), or the copy kept here.
export async function openKeptFile(file: SendFile): Promise<Blob | Failure> {
  if (typeof indexedDB === "undefined") return failure("media.fileGone");
  const entry = await onFiles<FileEntry | undefined>("readonly", (s) => s.get(file.media)).catch(() => undefined);
  if (!entry) return failure("media.fileGone");
  if (entry.handle) {
    if ((await permissionOf(entry.handle)) !== "granted") return failure("media.fileNeedsAccess");
    let read: File;
    try {
      read = await entry.handle.getFile();
    } catch {
      return failure("media.fileGone");
    }
    if (read.size !== file.size || (entry.modified !== undefined && read.lastModified !== entry.modified)) return failure("media.fileChanged");
    return read;
  }
  if (entry.file && entry.file.size === file.size) return entry.file;
  return failure("media.fileGone");
}

// Sign-out: every kept file goes. (The sends' records are in the encryption store, which sign-out clears with the rest.)
export async function clearSavedSends(): Promise<void> {
  if (typeof indexedDB === "undefined") return;
  await onFiles("readwrite", (s) => s.clear()).catch(() => undefined);
}

// ----- One tab at a time -----

// A send is carried on by one tab only: the one that holds its lock. Another tab open at the same time leaves it alone,
// and a tab that is reloaded or closed lets it go, so the next one takes it over. Resolves with a release, or null when
// another tab has it. Without Web Locks (old browsers) every tab may take it.
export function holdSendLock(id: Id): Promise<(() => void) | null> {
  const locks = typeof navigator !== "undefined" ? navigator.locks : undefined;
  if (!locks) return Promise.resolve(() => {});
  return new Promise((resolve) => {
    locks
      .request(`parley-send:${id}`, { ifAvailable: true }, (lock) => {
        if (!lock) {
          resolve(null);
          return;
        }
        return new Promise<void>((release) => resolve(release));
      })
      .catch(() => resolve(() => {}));
  });
}
