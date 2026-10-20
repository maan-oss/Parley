// Chats brought in from other apps are kept on this device only, in IndexedDB. The server never receives them, so nothing
// here is sent or shared; signing out clears them, as it clears the messages this browser has read. The chat list reads
// only the details of each chat, and a chat's messages load when it is opened.

import type { ImportedMessage } from "./whatsapp";

const DB = "parley-imports";
const VERSION = 1;

export type ImportSource = "whatsapp" | "telegram";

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
};

// A message as it is kept: a file is a key into the media store, and a file the export left out is marked missing.
// `cleared` marks a file that was removed from this device with its chat's media (clearChatMedia).
export type StoredMessage = ImportedMessage & { mediaKey?: string; mime?: string; size?: number; missing?: boolean; cleared?: boolean };

let opening: Promise<IDBDatabase> | null = null;

function open(): Promise<IDBDatabase> {
  if (opening) return opening;
  opening = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB, VERSION);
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
  return result;
}

export async function putChat(details: ChatDetails, messages: StoredMessage[]): Promise<void> {
  await run(["chats", "messages"], "readwrite", (tx) => {
    tx.objectStore("chats").put(details);
    tx.objectStore("messages").put(messages, details.id);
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

export async function loadMessages(chatId: string): Promise<StoredMessage[]> {
  return run(["messages"], "readonly", (tx) => done(tx.objectStore("messages").get(chatId) as IDBRequest<StoredMessage[] | undefined>)).then((m) => m ?? []);
}

// A fresh link to a file's bytes. The caller revokes it when the file is no longer shown.
export async function mediaUrl(key: string): Promise<string | null> {
  const blob = await run(["media"], "readonly", (tx) => done(tx.objectStore("media").get(key) as IDBRequest<Blob | undefined>));
  return blob ? URL.createObjectURL(blob) : null;
}

// Removes a chat with its messages and its files. Its keys begin with its id, so they are found by range.
export async function deleteChat(chatId: string): Promise<void> {
  await run(["chats", "messages", "media"], "readwrite", (tx) => {
    tx.objectStore("chats").delete(chatId);
    tx.objectStore("messages").delete(chatId);
    const range = IDBKeyRange.bound(`${chatId}/`, `${chatId}/￿`);
    tx.objectStore("media").delete(range);
  });
}

// Removes a chat's files from this device and keeps its messages. Each file message is marked cleared, so it says so
// instead of showing a picture that is no longer kept.
export async function clearChatMedia(chatId: string): Promise<void> {
  const messages = await loadMessages(chatId);
  const kept: StoredMessage[] = messages.map((m) => (m.mediaKey ? { ...m, mediaKey: undefined, mime: undefined, size: undefined, cleared: true } : m));
  await run(["messages", "media"], "readwrite", (tx) => {
    tx.objectStore("messages").put(kept, chatId);
    tx.objectStore("media").delete(IDBKeyRange.bound(`${chatId}/`, `${chatId}/￿`));
  });
}

// Sign-out: every imported chat on this device goes.
export async function clearImports(): Promise<void> {
  await run(["chats", "messages", "media"], "readwrite", (tx) => {
    tx.objectStore("chats").clear();
    tx.objectStore("messages").clear();
    tx.objectStore("media").clear();
  });
}
