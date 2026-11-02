// Parley's copy on this device: the chats, people, settings, status updates, calls and the messages this browser has
// opened, kept in IndexedDB (`parley-device`) so the app opens from it at once, with or without a network, and then asks
// the server only for what changed (lib/sync.ts). Messages are kept as they were opened (their words, not their
// envelopes), like the text in the encryption store (lib/e2e/store.ts); both are cleared on sign-out.
//
// Layout, so a save writes only what changed:
// - meta: "head" (whose copy, the sync cursor, when it was saved), "base" (the settings and the other small parts),
//   "chats", "users", "statuses", "calls", and "layout" (where each chat's messages are cut into records).
// - tails: each chat's newest messages, one record per chat. A new message rewrites only this.
// - chunks: each chat's older messages, in records of a few hundred. They are read after the first screen is drawn.
// A message still on its way out is not kept here: the outbox keeps it (lib/outbox.ts).
// Writing is in lib/device-save.ts, loaded with the first save, and the script that starts reading before the app's code
// has loaded is in lib/device-copy-script.ts.
// Each account on this browser keeps its own copy, in a database of its own (lib/account-space.ts).
import { SINGLE_KEYS } from "./sync";
import { pageAccount, spaced } from "./account-space";
import type { CallLog, Chat, Message, State, Status, User } from "./types";

export const DB = "parley-device";
export const VERSION = 1;
export const SCHEMA = 1;
// Set while a copy for the signed-in account is on this device, so the server can send the app without the state
// ((app)/layout.tsx), and cleared with it. It holds the ids of the accounts with a copy here, joined by COPY_SEP, which the
// server already knows. A cookie from before more than one account was possible holds one id, which reads the same.
export const COPY_COOKIE = "parley_copy";
export const COPY_SEP = ".";

type Base = Omit<State, "messages" | "chats" | "users" | "statuses" | "calls" | "cursor">;
export interface Head {
  v: number;
  owner: string;
  cursor: string;
  savedAt: number;
}
// For each chat: where its tail starts (the createdAt of its oldest message) and where each chunk starts, oldest first.
export type Layout = Record<string, { tail: number; chunks: number[] }>;

export interface DeviceCopy {
  owner: string;
  cursor: string;
  savedAt: number;
  // The newest messages of each chat only. The rest come with loadOlderFromDevice.
  state: State;
}

let dbPromise: Promise<IDBDatabase> | null = null;
let sealed = false;

export function open(): Promise<IDBDatabase> {
  dbPromise ??= new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open(spaced(DB), VERSION);
    req.onupgradeneeded = () => {
      for (const name of ["meta", "tails", "chunks"]) if (!req.result.objectStoreNames.contains(name)) req.result.createObjectStore(name);
    };
    req.onsuccess = () => {
      const db = req.result;
      // Another tab of a newer version wants the database: this one lets go, and opens it again when next needed.
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      resolve(db);
    };
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new Error("device database blocked"));
  }).catch((err) => {
    dbPromise = null;
    throw err;
  });
  return dbPromise;
}

export function done(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error("aborted"));
  });
}

function request<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// ----- What was last read or written, so a save writes only what changed (lib/device-save.ts) -----

export interface Saved {
  owner: string;
  sections: Map<string, unknown>;
  base: Partial<Record<keyof Base, unknown>>;
  sources: Map<string, Message[]>;
  tails: Map<string, Message[]>;
  chunks: Map<string, Message[]>;
  layout: Layout;
  // Older messages have been read back (loadOlderFromDevice): until then a save leaves chunks alone.
  chunksRead: boolean;
}
let saved: Saved | null = null;

export function fresh(owner: string, chunksRead: boolean): Saved {
  return { owner, sections: new Map(), base: {}, sources: new Map(), tails: new Map(), chunks: new Map(), layout: {}, chunksRead };
}

export function savedCopy(): Saved | null {
  return saved;
}

export function setSavedCopy(s: Saved): void {
  saved = s;
}

// Sign-out has cleared the copy: nothing may be written until the next sign-in (unsealDeviceCopy).
export function copySealed(): boolean {
  return sealed;
}

// ----- Reading -----

type EarlyWindow = Window & { __parleyCopy?: Promise<RawCopy | null>; __parleyCopyNow?: RawCopy | null };

// The copy the page's early script has finished reading, at once: undefined while it is still reading (or never started),
// null when there is no copy. Lets the app draw from the copy in the same frame it starts in.
export function takeDeviceCopyNow(): DeviceCopy | null | undefined {
  if (typeof window === "undefined") return undefined;
  const w = window as EarlyWindow;
  if (!("__parleyCopyNow" in w)) return undefined;
  const raw = w.__parleyCopyNow ?? null;
  delete w.__parleyCopyNow;
  w.__parleyCopy = undefined;
  try {
    return raw ? assemble(raw) : null;
  } catch {
    return null;
  }
}

// What the page started reading before its code arrived ((app)/layout.tsx puts DEVICE_COPY_SCRIPT in the page), or a
// fresh read. Null when there is no copy, or none that can be read.
export async function loadDeviceCopy(): Promise<DeviceCopy | null> {
  if (typeof indexedDB === "undefined") return null;
  const w = window as EarlyWindow;
  const early = w.__parleyCopy;
  w.__parleyCopy = undefined;
  delete w.__parleyCopyNow;
  let raw: RawCopy | null = null;
  try {
    raw = early ? await early : await readRaw();
  } catch {
    raw = null;
  }
  if (!raw) {
    try {
      raw = early ? await readRaw() : null;
    } catch {
      raw = null;
    }
  }
  return raw ? assemble(raw) : null;
}

// The copy as the page's early script reads it: every meta record and every tail.
interface RawCopy {
  meta: Record<string, unknown>;
  tails: Record<string, Message[]>;
}

async function readRaw(): Promise<RawCopy | null> {
  const db = await open();
  const tx = db.transaction(["meta", "tails"], "readonly");
  const metaStore = tx.objectStore("meta");
  const tailStore = tx.objectStore("tails");
  const [metaKeys, metaValues, tailKeys, tailValues] = await Promise.all([
    request(metaStore.getAllKeys()),
    request(metaStore.getAll()),
    request(tailStore.getAllKeys()),
    request(tailStore.getAll()),
  ]);
  const meta: Record<string, unknown> = {};
  metaKeys.forEach((k, i) => (meta[String(k)] = metaValues[i]));
  const tails: Record<string, Message[]> = {};
  tailKeys.forEach((k, i) => (tails[String(k)] = tailValues[i] as Message[]));
  return meta.head ? { meta, tails } : null;
}

function assemble(raw: RawCopy): DeviceCopy | null {
  const head = raw.meta.head as Head | undefined;
  const base = raw.meta.base as Base | undefined;
  const chats = raw.meta.chats as Chat[] | undefined;
  if (!head || head.v !== SCHEMA || !base || !chats || typeof head.owner !== "string" || typeof head.cursor !== "string") return null;
  // Who was online when the copy was saved says nothing about now: nobody shows as online until the server says so (the
  // sync brings presence), so an online dot is never a stale one.
  const keptUsers = (raw.meta.users as Record<string, User> | undefined) ?? {};
  const users: Record<string, User> = {};
  for (const [id, u] of Object.entries(keptUsers)) users[id] = u.online ? { ...u, online: false } : u;
  const statuses = (raw.meta.statuses as Status[] | undefined) ?? [];
  const calls = (raw.meta.calls as CallLog[] | undefined) ?? [];
  const layout = (raw.meta.layout as Layout | undefined) ?? {};
  const messages: State["messages"] = {};
  for (const [chatId, list] of Object.entries(raw.tails)) messages[chatId] = list;
  const state = { ...base, chats, users, statuses, calls, messages } as State;
  // What was read is what is on the device now, so the next save compares against it.
  const s = fresh(head.owner, false);
  s.sections.set("chats", chats);
  s.sections.set("users", users);
  s.sections.set("statuses", statuses);
  s.sections.set("calls", calls);
  for (const key of SINGLE_KEYS) s.base[key] = base[key];
  for (const [chatId, list] of Object.entries(raw.tails)) {
    s.tails.set(chatId, list);
    s.sources.set(chatId, list);
  }
  s.layout = layout;
  saved = s;
  return { owner: head.owner, cursor: head.cursor, savedAt: head.savedAt, state };
}

// Each chat's older messages, read after the first screen is drawn. Saves leave chunks alone until this has run.
export async function loadOlderFromDevice(): Promise<Record<string, Message[]>> {
  const out: Record<string, Message[]> = {};
  try {
    const db = await open();
    const tx = db.transaction("chunks", "readonly");
    const store = tx.objectStore("chunks");
    const [keys, values] = await Promise.all([request(store.getAllKeys()), request(store.getAll())]);
    keys.forEach((k, i) => {
      const v = values[i] as { chatId: string; messages: Message[] };
      saved?.chunks.set(String(k), v.messages);
      (out[v.chatId] ??= []).push(...v.messages);
    });
  } catch {
    // Unreadable: the chats load their older messages from the server instead.
  }
  if (saved) saved.chunksRead = true;
  for (const list of Object.values(out)) list.sort((a, b) => a.createdAt - b.createdAt);
  return out;
}

// ----- Clearing -----

export async function clearStores(): Promise<void> {
  const db = await open();
  const tx = db.transaction(["meta", "tails", "chunks"], "readwrite");
  for (const name of ["meta", "tails", "chunks"]) tx.objectStore(name).clear();
  await done(tx);
}

// Sign-out: the copy goes, and nothing still on its way is written after it. Signing in opens it again (unsealDeviceCopy).
// `reopen`: a copy of another account goes, and this account's is written from now on.
export async function clearDeviceCopy(reopen = false): Promise<void> {
  sealed = !reopen;
  saved = null;
  clearCopyCookie(pageAccount());
  if (typeof indexedDB === "undefined") return;
  try {
    await clearStores();
  } catch {
    // Nothing to clear, or storage is blocked: try removing the whole database.
    await new Promise<void>((resolve) => {
      const req = indexedDB.deleteDatabase(spaced(DB));
      req.onsuccess = req.onerror = req.onblocked = () => resolve();
    });
  }
}

export function unsealDeviceCopy(): void {
  sealed = false;
}

// Forgets what was last written, so the next save writes everything (a copy replaced wholesale, as after a full load).
export function forgetSavedCopy(): void {
  saved = null;
}

function cookieSuffix(): string {
  return `; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
}

// The accounts the cookie says keep a copy here.
function copyOwners(): string[] {
  const raw = document.cookie.split("; ").find((c) => c.startsWith(`${COPY_COOKIE}=`))?.slice(COPY_COOKIE.length + 1) ?? "";
  return decodeURIComponent(raw).split(COPY_SEP).filter(Boolean);
}

function writeCopyOwners(owners: string[]) {
  document.cookie = owners.length ? `${COPY_COOKIE}=${owners.join(COPY_SEP)}${cookieSuffix()}` : `${COPY_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
}

export function setCopyCookie(owner: string) {
  try {
    const owners = copyOwners();
    if (!owners.includes(owner)) writeCopyOwners([...owners, owner]);
  } catch {
    // No cookies: the server sends the full state each time, and the copy still opens offline.
  }
}

// `owner`: only that account's copy has gone; without one (nobody is signed in here any more), every account's.
export function clearCopyCookie(owner?: string) {
  try {
    writeCopyOwners(owner ? copyOwners().filter((o) => o !== owner) : []);
  } catch {
    // No cookies to clear.
  }
}
