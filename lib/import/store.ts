// Chats brought in from other apps are kept in IndexedDB on this device, and copied (end-to-end encrypted) to the other devices
// of the account through lib/import/vault.ts. Signing out clears them here, as it clears the messages this browser has read.
// The chat list reads only the details of each chat, and a chat's messages load when it is opened.

import type { ImportedMessage } from "./whatsapp";
import { spaced } from "../account-space";

const DB = "parley-imports";
const VERSION = 1;

// "parley": a guest chat kept on making an account (components/parley/guest-keep.ts).
export type ImportSource = "whatsapp" | "telegram" | "messenger" | "instagram" | "imessage" | "parley";

export type ChatDetails = {
  id: string;
  source: ImportSource;
  title: string;
  me: string; // the sender who is the person who imported the chat; "" when none was picked
  senders: string[];
  messageCount: number;
  mediaCount: number;
  firstAt: number;
  lastAt: number;
  importedAt: number;
  // The revision of the chat's copy in the account's vault, as the server counts it. Absent until it has been stored there.
  rev?: number;
  // True while this device's copy has not been stored in the vault yet (the device is offline, or no key has reached it).
  pending?: boolean;
  // The person on Parley this chat was with, once the importer says who that is: their chat on Parley then opens from here,
  // and this history shows at the top of that chat.
  peer?: string;
};

// A file in the vault: its id there, the key that opens it (base64), and what it is.
export type VaultFile = { id: string; key: string; mime: string; size: number };

// A message as it is kept: a file is a key into the media store, and a file the export left out is marked missing.
// `cleared` marks a file that was removed from this device with its chat's media (clearChatMedia). `vault` is the file's copy
// in the account's vault, once it has one.
export type StoredMessage = ImportedMessage & {
  mediaKey?: string;
  mime?: string;
  size?: number;
  missing?: boolean;
  cleared?: boolean;
  vault?: VaultFile;
};

let opening: Promise<IDBDatabase> | null = null;

function open(): Promise<IDBDatabase> {
  if (opening) return opening;
  opening = new Promise((resolve, reject) => {
    const request = indexedDB.open(spaced(DB), VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("chats")) db.createObjectStore("chats", { keyPath: "id" });
      if (!db.objectStoreNames.contains("messages")) db.createObjectStore("messages");
      if (!db.objectStoreNames.contains("media")) db.createObjectStore("media");
    };
    request.onsuccess = () => resolve(request.result);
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

// Listeners that want to know the imported chats changed (a screen showing them, or the vault sync). They are told once per
// burst of writes, so a long media download doesn't make a screen redraw for every file.
const listeners = new Set<() => void>();
let announcing: ReturnType<typeof setTimeout> | undefined;

export function subscribeImports(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function announce(): void {
  if (announcing !== undefined) return;
  announcing = setTimeout(() => {
    announcing = undefined;
    for (const listener of listeners) listener();
  }, 60);
}

// One transaction over the given stores. Its work is finished when the transaction completes.
async function run<T>(stores: string[], mode: IDBTransactionMode, work: (tx: IDBTransaction) => Promise<T> | T): Promise<T> {
  const db = await open();
  const tx = db.transaction(stores, mode);
  const finished = new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error("the import store was closed"));
  });
  const result = await work(tx);
  await finished;
  if (mode === "readwrite") announce();
  return result;
}

export async function putChat(details: ChatDetails, messages: StoredMessage[]): Promise<void> {
  await run(["chats", "messages"], "readwrite", (tx) => {
    tx.objectStore("chats").put(details);
    tx.objectStore("messages").put(messages, details.id);
  });
}

// Only a chat's details: its revision and whether it is pending, for example, when the vault has taken it.
export async function putDetails(details: ChatDetails): Promise<void> {
  await run(["chats"], "readwrite", (tx) => {
    tx.objectStore("chats").put(details);
  });
}

export async function putMessages(chatId: string, messages: StoredMessage[]): Promise<void> {
  await run(["messages"], "readwrite", (tx) => {
    tx.objectStore("messages").put(messages, chatId);
  });
}

export async function putMedia(key: string, blob: Blob): Promise<void> {
  await run(["media"], "readwrite", (tx) => {
    tx.objectStore("media").put(blob, key);
  });
}

export async function listChats(): Promise<ChatDetails[]> {
  return run(["chats"], "readonly", (tx) => done(tx.objectStore("chats").getAll() as IDBRequest<ChatDetails[]>));
}

export async function chatDetails(chatId: string): Promise<ChatDetails | undefined> {
  return run(["chats"], "readonly", (tx) => done(tx.objectStore("chats").get(chatId) as IDBRequest<ChatDetails | undefined>));
}

export async function loadMessages(chatId: string): Promise<StoredMessage[]> {
  return run(["messages"], "readonly", (tx) => done(tx.objectStore("messages").get(chatId) as IDBRequest<StoredMessage[] | undefined>)).then((m) => m ?? []);
}

// A file's bytes as kept here, or undefined when this device doesn't hold them.
export async function mediaBlob(key: string): Promise<Blob | undefined> {
  return run(["media"], "readonly", (tx) => done(tx.objectStore("media").get(key) as IDBRequest<Blob | undefined>)).then((b) => b ?? undefined);
}

// A fresh link to a file's bytes. The caller revokes it when the file is no longer shown.
export async function mediaUrl(key: string): Promise<string | null> {
  const blob = await mediaBlob(key);
  return blob ? URL.createObjectURL(blob) : null;
}

// The keys of the files kept for one chat. Its keys begin with its id, so they are found by range.
export async function mediaKeysOf(chatId: string): Promise<string[]> {
  const keys = await run(["media"], "readonly", (tx) => done(tx.objectStore("media").getAllKeys(IDBKeyRange.bound(`${chatId}/`, `${chatId}/￿`))));
  return keys.map(String);
}

// Removes a chat with its messages and its files.
export async function deleteChat(chatId: string): Promise<void> {
  await run(["chats", "messages", "media"], "readwrite", (tx) => {
    tx.objectStore("chats").delete(chatId);
    tx.objectStore("messages").delete(chatId);
    const range = IDBKeyRange.bound(`${chatId}/`, `${chatId}/￿`);
    tx.objectStore("media").delete(range);
  });
}

// Removes the files of a chat that the chat no longer refers to (`keep` holds the keys still in use).
export async function pruneMedia(chatId: string, keep: Set<string>): Promise<void> {
  const stale = (await mediaKeysOf(chatId)).filter((key) => !keep.has(key));
  if (stale.length === 0) return;
  await run(["media"], "readwrite", (tx) => {
    for (const key of stale) tx.objectStore("media").delete(key);
  });
}

// Removes a chat's files from this device and keeps its messages. Each file message is marked cleared, so it says so instead
// of showing a picture that is no longer kept. Returns the vault copies those files had, so the caller can remove them too.
export async function clearChatMedia(chatId: string): Promise<VaultFile[]> {
  const messages = await loadMessages(chatId);
  const removed: VaultFile[] = [];
  const kept: StoredMessage[] = messages.map((m) => {
    if (m.vault) removed.push(m.vault);
    return m.mediaKey || m.vault ? { ...m, mediaKey: undefined, mime: undefined, size: undefined, vault: undefined, cleared: true } : m;
  });
  await run(["messages", "media"], "readwrite", (tx) => {
    tx.objectStore("messages").put(kept, chatId);
    tx.objectStore("media").delete(IDBKeyRange.bound(`${chatId}/`, `${chatId}/￿`));
  });
  return removed;
}

// Sign-out: every imported chat on this device goes.
export async function clearImports(): Promise<void> {
  await run(["chats", "messages", "media"], "readwrite", (tx) => {
    tx.objectStore("chats").clear();
    tx.objectStore("messages").clear();
    tx.objectStore("media").clear();
  });
}
