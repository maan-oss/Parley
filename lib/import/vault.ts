// Imported chats for every device of the account. A chat brought in on one device is sealed and stored on the server, so the
// other devices of the account show it too, its files included. Only sealed bytes reach the server (lib/server/vault.ts):
// the chat's document and each file are sealed under one vault key, which is sent to each device in an envelope (the same
// envelopes that carry messages). Nothing here is readable by the server, and a device that doesn't hold the key shows nothing.
//
// The sync is one queue: a run pulls what is new and pushes what is pending, and a removal waits its turn. A change on another
// device arrives as a "vault" event (lib/protocol.ts), and the screens are told about each local change (subscribeImports).

import { ownDevices } from "@/app/actions";
import { openEnvelope, plainFor, rememberPlain, sealKeyFor, signingOut, whenDeviceReady } from "@/lib/e2e/client";
import { ENVELOPE_VERSION, type Payload } from "@/lib/e2e/envelope";
import { encryptFile, toBase64 } from "@/lib/e2e/media";
import { newKey, openWith, sealWith } from "@/lib/e2e/secret";
import { isArchiveDoc } from "@/lib/status-archive-id";
import { isSoundDoc } from "@/lib/sound-id";
import { chatDetails, clearChatMedia, deleteChat, listChats, loadMessages, mediaBlob, putChat, putDetails, putMedia, putMessages, pruneMedia, type ChatDetails, type StoredMessage, type VaultFile } from "./store";

// The vault key as this browser keeps it, and the removals still to be sent to the server.
const KEY_ID = "vault:key";
const DROPS_ID = "vault:drops";
// The most a file may be to be synced. A larger file stays on the device that has it.
const FILE_MAX_BYTES = 100 * 1024 * 1024;
const DOC_VERSION = 1;

// A chat's document, as the server holds it (sealed). The device's own copy of a file is not in it: only the file's vault copy.
type VaultMessage = Omit<StoredMessage, "mediaKey">;
type VaultDoc = { v: typeof DOC_VERSION; chat: Omit<ChatDetails, "rev" | "pending">; messages: VaultMessage[] };
type Drop = { kind: "chat" | "file"; id: string };

// What the server says about this device's account (lib/server/vault.ts, vaultState).
type ServerState = {
  user: string;
  root: boolean;
  key: { cipher: string; from: string | null } | null;
  grant: string[];
  chats: { id: string; rev: number; size: number; media: { id: string; size: number }[] }[];
};

class VaultError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(code);
  }
}

async function call(path: string, init: RequestInit = {}): Promise<Response> {
  // A request that never got an answer (offline, or the page left mid-request) is status 0, kept apart from a server error.
  const res = await fetch(path, { ...init, credentials: "same-origin", cache: "no-store" }).catch(() => {
    throw new VaultError(0, "vault.unreachable");
  });
  if (!res.ok) {
    let code = "vault.failed";
    try {
      const body = (await res.json()) as { error?: string };
      if (typeof body.error === "string") code = body.error;
    } catch {
      // Not JSON: the status says enough.
    }
    throw new VaultError(res.status, code);
  }
  return res;
}

const keyPayload = (key: string): Payload => ({ v: ENVELOPE_VERSION, body: "", meta: { key } });

// The vault key kept on this device, or null when this device doesn't hold it yet.
async function keptKey(): Promise<string | null> {
  const kept = await plainFor(KEY_ID);
  return typeof kept?.meta.key === "string" ? kept.meta.key : null;
}

// Told when this device gets the vault key, so what is sealed under it (reminders, lib/e2e/profile.ts) can be opened.
const keyListeners = new Set<() => void>();
export function onVaultKey(listener: () => void): () => void {
  keyListeners.add(listener);
  return () => keyListeners.delete(listener);
}

async function keepKey(key: string): Promise<void> {
  await rememberPlain(KEY_ID, keyPayload(key));
  for (const listener of keyListeners) listener();
}

// Opens the envelope the server holds for this device. Null when this device can't read it (its sender is gone, say).
async function openKeyFrom(cipher: string, user: string): Promise<string | null> {
  const payload = await openEnvelope(KEY_ID, user, cipher);
  return typeof payload?.meta.key === "string" ? payload.meta.key : null;
}

function fromBase64(text: string): Uint8Array<ArrayBuffer> {
  const binary = atob(text);
  const out = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

// Opens a file the vault holds: the first 12 bytes are its nonce, the rest the ciphertext (lib/e2e/media.ts, encryptFile).
async function decryptFile(sealed: ArrayBuffer, raw: Uint8Array<ArrayBuffer>): Promise<ArrayBuffer> {
  const bytes = new Uint8Array(sealed);
  const aes = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["decrypt"]);
  return crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes.slice(0, 12) }, aes, bytes.slice(12));
}

// ---- the server ----

async function readState(): Promise<ServerState> {
  const state = (await (await call("/api/vault")).json()) as ServerState | { device: false };
  // This browser's device isn't registered yet: nothing to sync until it is (syncVault treats it as signed out).
  if ("device" in state) throw new VaultError(401, "session.signInAgain");
  return state;
}

// Makes the account's vault. Answers false when another device made it first.
async function claimVault(): Promise<boolean> {
  const body = (await (await call("/api/vault/root", { method: "POST" })).json()) as { claimed?: boolean };
  return body.claimed === true;
}

// Sends the key to the devices that are waiting for it: one envelope, with an entry for each.
async function sendKey(key: string, waiting: string[]): Promise<void> {
  const res = await ownDevices();
  if (!res.ok) return;
  const devices = res.devices.filter((d) => waiting.includes(d.deviceId));
  if (devices.length === 0) return;
  const cipher = await sealKeyFor(keyPayload(key), devices);
  await call("/api/vault/keys", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ cipher, to: devices.map((d) => d.deviceId) }) });
}

// Stores a chat's sealed document. Answers its new revision.
async function putDoc(chatId: string, sealed: string): Promise<number> {
  const body = (await (await call(`/api/vault/chat/${chatId}`, { method: "PUT", headers: { "content-type": "text/plain" }, body: sealed })).json()) as { rev: number };
  return body.rev;
}

async function getDoc(chatId: string): Promise<string> {
  return (await call(`/api/vault/chat/${chatId}`)).text();
}

async function putFile(chatId: string, fileId: string, sealed: Blob): Promise<void> {
  await call(`/api/vault/media/${fileId}?chat=${chatId}`, { method: "PUT", headers: { "content-type": "application/octet-stream" }, body: sealed });
}

async function getFile(fileId: string): Promise<ArrayBuffer> {
  return (await call(`/api/vault/media/${fileId}`)).arrayBuffer();
}

// Removals: a missing item is already gone, which is what was wanted.
async function removeRemote(path: string): Promise<void> {
  try {
    await call(path, { method: "DELETE" });
  } catch (err) {
    if (!(err instanceof VaultError && err.status === 404)) throw err;
  }
}

// ---- removals still to send, kept on this device until the server has them ----

let dropLock: Promise<unknown> = Promise.resolve();
function withDrops<T>(work: () => Promise<T>): Promise<T> {
  const next = dropLock.then(work, work);
  dropLock = next.catch(() => undefined);
  return next;
}

async function dropsNow(): Promise<Drop[]> {
  const kept = await plainFor(DROPS_ID);
  return Array.isArray(kept?.meta.items) ? (kept.meta.items as Drop[]) : [];
}

async function addDrops(items: Drop[]): Promise<void> {
  if (items.length === 0) return;
  await withDrops(async () => {
    const current = await dropsNow();
    await rememberPlain(DROPS_ID, { v: ENVELOPE_VERSION, body: "", meta: { items: [...current, ...items] } });
  });
}

// Sends the removals waiting here. One that fails stays for the next run.
async function sendDrops(): Promise<void> {
  const items = await withDrops(dropsNow);
  if (items.length === 0) return;
  const sent: Drop[] = [];
  for (const d of items) {
    try {
      await removeRemote(d.kind === "chat" ? `/api/vault/chat/${d.id}` : `/api/vault/media/${d.id}`);
      sent.push(d);
    } catch {
      // Still waiting: it is tried again next time.
    }
  }
  if (sent.length === 0) return;
  await withDrops(async () => {
    const left = (await dropsNow()).filter((x) => !sent.some((y) => y.kind === x.kind && y.id === x.id));
    await rememberPlain(DROPS_ID, { v: ENVELOPE_VERSION, body: "", meta: { items: left } });
  });
}

// ---- one chat at a time ----

// Stores this device's copy of a chat in the vault: its files that aren't there yet, then its document. A file is recorded as
// stored as soon as it is, so a retry after a failure doesn't store it twice.
// The chat's document as it is now, sealed, and its revision on the server.
async function putChatDoc(chatId: string, details: ChatDetails, messages: StoredMessage[], key: string): Promise<number> {
  const chat = { ...details };
  delete chat.rev;
  delete chat.pending;
  const doc: VaultDoc = {
    v: DOC_VERSION,
    chat,
    messages: messages.map((m) => {
      const copy: StoredMessage = { ...m };
      delete copy.mediaKey;
      return copy;
    }),
  };
  return putDoc(chatId, await sealWith(key, doc));
}

// Sends a chat that this device has but the vault doesn't. The chat's row has to exist on the server before its files can
// be sent to it, so the document goes first, then the files, then the document again with the files it now refers to.
async function pushChat(chatId: string, key: string): Promise<void> {
  const details = await chatDetails(chatId);
  if (!details) return;
  const messages = await loadMessages(chatId);
  let stored = false;
  try {
    let rev = await putChatDoc(chatId, details, messages, key);
    for (const m of messages) {
      if (m.vault || !m.mediaKey || !m.media) continue;
      const blob = await mediaBlob(m.mediaKey);
      if (!blob || blob.size > FILE_MAX_BYTES) continue;
      const { data, key: raw } = await encryptFile(blob);
      const id = crypto.randomUUID();
      await putFile(chatId, id, data);
      m.vault = { id, key: toBase64(raw), mime: m.mime ?? blob.type ?? "application/octet-stream", size: m.size ?? blob.size };
      stored = true;
    }
    if (stored) rev = await putChatDoc(chatId, details, messages, key);
    await putChat({ ...details, rev, pending: false }, messages);
  } catch (err) {
    if (stored) await putMessages(chatId, messages);
    throw err;
  }
}

function isDoc(doc: VaultDoc | null, chatId: string): doc is VaultDoc {
  return !!doc && doc.v === DOC_VERSION && !!doc.chat && doc.chat.id === chatId && Array.isArray(doc.messages);
}

// Brings this device's copy of a chat up to a revision the server has: the document, then its files.
async function pullDoc(chatId: string, rev: number, key: string): Promise<void> {
  const doc = await openWith<VaultDoc>(key, await getDoc(chatId));
  if (!isDoc(doc, chatId)) return;
  const messages: StoredMessage[] = doc.messages.map((m) => ({ ...m }));
  await putChat({ ...doc.chat, id: chatId, rev, pending: false }, messages);
}

// Downloads the files of a chat that this device doesn't have yet, and keeps only the files the chat still uses.
async function fetchFiles(chatId: string): Promise<void> {
  const details = await chatDetails(chatId);
  if (!details || details.pending) return;
  const messages = await loadMessages(chatId);
  let changed = false;
  for (const m of messages) {
    if (!m.vault || !m.media) continue;
    const local = `${chatId}/${m.media}`;
    if (m.mediaKey === local && (await mediaBlob(local))) continue;
    if (!(await mediaBlob(local))) {
      try {
        const plain = await decryptFile(await getFile(m.vault.id), fromBase64(m.vault.key));
        await putMedia(local, new Blob([plain], { type: m.vault.mime }));
      } catch {
        // Not there yet, or it can't be opened: the next run tries again.
        continue;
      }
    }
    m.mediaKey = local;
    m.mime = m.vault.mime;
    m.size = m.vault.size;
    changed = true;
  }
  if (changed) await putMessages(chatId, messages);
  await pruneMedia(chatId, new Set(messages.flatMap((m) => (m.mediaKey ? [m.mediaKey] : []))));
}

// ---- the run ----

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// The same UUID for the same text every time (SHA-256, laid out as a version 5 UUID), so a chat kept twice is the same chat.
export async function vaultIdFor(text: string): Promise<string> {
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`parley.vault:${text}`))).slice(0, 16);
  h[6] = (h[6] & 0x0f) | 0x50;
  h[8] = (h[8] & 0x3f) | 0x80;
  const hex = [...h].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

// A pending chat stored under an id the vault won't take, moved to its UUID. Only a chat with no files of its own moves
// (its files are kept under its old id); null when it can't.
async function moveToVaultId(chat: ChatDetails): Promise<string | null> {
  if (chat.mediaCount > 0) return null;
  const id = await vaultIdFor(chat.id);
  const messages = await loadMessages(chat.id);
  await putChat({ ...chat, id }, messages);
  await deleteChat(chat.id);
  return id;
}

async function runSync(): Promise<void> {
  if (signingOut() || (typeof navigator !== "undefined" && navigator.onLine === false)) return;
  let state = await readState();
  let key = await keptKey();
  if (!key && state.key) {
    key = await openKeyFrom(state.key.cipher, state.user);
    if (key) await keepKey(key);
  }

  const local = await listChats();
  const pending = local.filter((c) => c.pending);
  // The first device that imports makes the vault. Another device that imports before it holds the key waits.
  if (!key && pending.length > 0 && !state.root) {
    const fresh = newKey();
    if (await claimVault()) {
      key = fresh;
      await keepKey(fresh);
      state = await readState();
    }
  }
  if (!key) return;

  if (state.grant.length > 0) await sendKey(key, state.grant);
  await sendDrops();
  for (const c of pending) {
    // The vault keeps chats by a UUID. A guest chat kept before its id was one ("guest-…", guest-keep.ts) moves to its UUID
    // first; the server would refuse it, and the refusal used to stop every chat after it from syncing.
    const id = UUID.test(c.id) ? c.id : await moveToVaultId(c);
    if (!id) continue;
    try {
      await pushChat(id, key);
    } catch (err) {
      // One chat the server turns down (too big, a bad file) waits for the next run; the others still go. Anything else
      // (signed out, offline) ends the run as before.
      if (err instanceof VaultError && err.status >= 400 && err.status < 500 && err.status !== 401) {
        console.error("[vault] chat not stored", id, err.code);
        continue;
      }
      throw err;
    }
  }
  await sendDrops();

  state = await readState();
  const current = await listChats();
  const byId = new Map(current.map((c) => [c.id, c]));
  // The status archive's documents and the person's own sounds share the vault (lib/status-archive.ts, lib/custom-sounds.ts)
  // and are theirs to sync.
  const chats = state.chats.filter((c) => !isArchiveDoc(c.id) && !isSoundDoc(c.id));
  const remote = new Set(chats.map((c) => c.id));
  for (const c of chats) {
    const have = byId.get(c.id);
    if (have?.pending) continue;
    if (!have || have.rev !== c.rev) await pullDoc(c.id, c.rev, key);
    await fetchFiles(c.id);
  }
  // A chat this device has stored, which the server no longer has, was removed on another device.
  for (const c of current) {
    if (!c.pending && c.rev !== undefined && !remote.has(c.id)) await deleteChat(c.id);
  }
}

// A request the network dropped: fetch rejects with a TypeError, in each browser's words (Chrome "Failed to fetch",
// Firefox "NetworkError when attempting to fetch resource", Safari "Load failed"). Any other TypeError is a fault.
function droppedConnection(err: unknown): boolean {
  return err instanceof TypeError && /failed to fetch|networkerror|network error|load failed/i.test(err.message);
}

let chain: Promise<void> = Promise.resolve();
let queued = false;

// Brings this device's imported chats in line with the vault: sends what is pending, fetches what is new. One run at a time.
// A call while a run waits to start joins that run; a call during a run starts another after it.
export function syncVault(): Promise<void> {
  if (queued) return chain;
  queued = true;
  chain = chain
    .then(async () => {
      queued = false;
      await runSync();
    })
    .catch((err: unknown) => {
      queued = false;
      // Signed out: there is nothing to sync, and nothing to report.
      if (signingOut() || (err instanceof VaultError && err.status === 401)) return;
      // The connection dropped, or the page went away mid-request (a fetch here, or a server action the sync calls). The
      // next time the stream connects the sync runs again (components/parley/provider.tsx), so nothing is lost and nothing
      // is reported.
      if ((err instanceof VaultError && err.status === 0) || droppedConnection(err)) return;
      console.error("[vault] sync failed", err);
    });
  return chain;
}

// The account's vault key, for small values of the person's own that only their own devices may read (reminders,
// lib/e2e/profile.ts). The key kept here, or the one sent to this device. With `create`, an account with no vault yet gets one,
// made here, and the account's other devices are sent its key. Null when the vault was made on another device and this one
// hasn't been sent the key yet (one of the others sends it once it is open), or when the server can't be reached.
export async function accountKey(create: boolean): Promise<string | null> {
  // The usual case, without waiting behind a sync of imported chats: the key is already here.
  const held = await keptKey().catch(() => null);
  if (held) return held;
  const run = chain.then(async () => {
    const kept = await keptKey();
    if (kept) return kept;
    // A new account's first seconds: the server knows this browser only once its device is registered (lib/e2e/client.ts).
    await Promise.race([whenDeviceReady(), new Promise((r) => setTimeout(r, 15_000))]);
    const state = await readState();
    if (state.key) {
      const opened = await openKeyFrom(state.key.cipher, state.user);
      if (opened) {
        await keepKey(opened);
        return opened;
      }
    }
    if (!create || state.root) return null;
    const fresh = newKey();
    if (!(await claimVault())) return null;
    await keepKey(fresh);
    // The account's other devices are waiting for the new key: the next run sends it to them.
    void syncVault();
    return fresh;
  });
  chain = run.then(
    () => undefined,
    () => undefined,
  );
  return run.catch(() => null);
}

// ---- the status archive (lib/status-archive.ts) ----

// The vault's own calls, for the archive's documents and files. Only the archive's documents are listed.
export const archiveParts = {
  async docs(): Promise<Map<string, number>> {
    const state = await readState();
    return new Map(state.chats.filter((c) => isArchiveDoc(c.id)).map((c) => [c.id, c.rev]));
  },
  putDoc,
  getDoc,
  putFile,
  async openFile(ref: { id: string; key: string; mime: string }): Promise<Blob> {
    return new Blob([await decryptFile(await getFile(ref.id), fromBase64(ref.key))], { type: ref.mime });
  },
  remove: (docId: string) => removeRemote(`/api/vault/chat/${docId}`),
  removeFile: (fileId: string) => removeRemote(`/api/vault/media/${fileId}`),
  // Whether a call failed for want of a network rather than an answer (the archive tries again later, quietly).
  offline: (err: unknown) => (err instanceof VaultError && (err.status === 0 || err.status === 401)) || droppedConnection(err),
};

// ---- the person's own sounds (lib/custom-sounds.ts) ----

// The same calls, for the sounds' documents and files. Only the sounds' documents are listed.
export const soundParts = {
  async docs(): Promise<Map<string, number>> {
    const state = await readState();
    return new Map(state.chats.filter((c) => isSoundDoc(c.id)).map((c) => [c.id, c.rev]));
  },
  putDoc,
  getDoc,
  putFile,
  openFile: archiveParts.openFile,
  remove: archiveParts.remove,
  removeFile: archiveParts.removeFile,
  offline: archiveParts.offline,
};

// ---- what the screens do ----

// Removes a chat from this device and from the vault, once the vault can be reached.
export async function removeImportedChat(chatId: string): Promise<void> {
  const details = await chatDetails(chatId);
  const messages = await loadMessages(chatId);
  const drops: Drop[] = [];
  if (details?.rev !== undefined || messages.some((m) => m.vault)) drops.push({ kind: "chat", id: chatId });
  for (const m of messages) if (m.vault) drops.push({ kind: "file", id: m.vault.id });
  await deleteChat(chatId);
  await addDrops(drops);
  void syncVault();
}

// Removes a chat's files from this device and from the vault, and keeps its messages, as clearChatMedia does.
export async function clearImportedMedia(chatId: string): Promise<void> {
  const removed: VaultFile[] = await clearChatMedia(chatId);
  await addDrops(removed.map((v) => ({ kind: "file" as const, id: v.id })));
  const details = await chatDetails(chatId);
  // The chat's document changes (its files are gone), so it is stored again.
  if (details) await putDetails({ ...details, pending: true });
  void syncVault();
}

// Says who on Parley an imported chat was with (or, with null, that it was with no one here), here and on the account's
// other devices.
export async function linkImportedChat(chatId: string, peer: string | null): Promise<void> {
  const details = await chatDetails(chatId);
  if (!details) return;
  const next: ChatDetails = { ...details, pending: true };
  if (peer) next.peer = peer;
  else delete next.peer;
  await putDetails(next);
  void syncVault();
}
