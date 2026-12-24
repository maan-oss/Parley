// The status archive: this person's own updates, kept after they have gone from their status, the same on every device of the
// account. An update is end to end encrypted, and the server drops it and its files a day after it was shared
// (lib/server/statuses.ts), so the archive is made from the copies the account's own devices opened.
//
// - Each device keeps what it has open here, in IndexedDB ("parley-status-archive"), as it was shown: the words and look, and
//   the photo, clip or sound as plain files (components/parley/status-archive-keeper.tsx), so one that expires while the app is
//   closed is already kept.
// - And each kept update is sealed into the account's vault (lib/import/vault.ts): a small document of its own
//   (lib/status-archive-id.ts) with its file and still frame as sealed files under it, under the vault's key, which only the
//   account's devices hold. Every device brings in what the others kept, and an update deleted on one goes from them all.
//   The server holds only sealed bytes.
// - One deleted from the status is taken out again when a device sees the deletion (its own Delete, or the server's removal
//   of one deleted elsewhere), and from the vault with it.
// - "Keep my updates in the archive" (Settings → Privacy → Status) is the account's (settings.statusArchive), on unless
//   turned off. Off, nothing new is kept; what is kept stays until it is deleted.
// - Up to ARCHIVE_MAX_KEPT updates are kept; keeping one more drops the oldest, everywhere.
// - Signing out of a browser clears its own copy (lib/e2e/client.ts); the vault keeps the account's.
//
// The Archive screen reads it through useSyncExternalStore (subscribeArchive, archiveSnapshot).

import type { Status, StatusMeta } from "./types";
import { spaced } from "./account-space";
import { archiveDocId } from "./status-archive-id";

const DB = "parley-status-archive";
const VERSION = 1;
const STORE = "updates";
const SWITCH_KEY = "parley.statusArchive";
export const ARCHIVE_MAX_KEPT = 300;

export interface ArchivedUpdate {
  id: string;
  // Whose update it is: the account signed in when it was kept. Another account never sees it.
  owner: string;
  kind: Status["kind"];
  // A text update's words; empty for the other kinds, whose file is `file`.
  body: string;
  bg: string;
  // Its look and words: caption, face, size, length, waveform, link card, mentions, reshare. No file paths or keys.
  meta: StatusMeta;
  createdAt: number;
  close?: boolean;
  // The photo, clip or sound, as opened, and a clip's still frame.
  file?: Blob;
  poster?: Blob;
  keptAt: number;
  // Where it is in the vault, once it is there: its document and the revision this copy matches, and its sealed files.
  vault?: { doc: string; rev: number; file?: VaultRef; poster?: VaultRef };
}

// A sealed file in the vault, and the key that opens it.
type VaultRef = { id: string; key: string; mime: string; size: number };

export interface ArchiveSnapshot {
  // Newest first.
  items: ArchivedUpdate[];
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

// ----- The snapshot the screens read -----

const EMPTY: ArchiveSnapshot = { items: [], loaded: false };
let snapshot: ArchiveSnapshot = EMPTY;
let owner: string | null = null;
let started: Promise<void> | null = null;
const items = new Map<string, ArchivedUpdate>();
const listeners = new Set<() => void>();

function publish() {
  snapshot = { items: [...items.values()].sort((a, b) => b.createdAt - a.createdAt), loaded: true };
  for (const fn of listeners) fn();
}

// Reads what is kept for this account, once per page (and again for another account).
function start(account: string): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (started && owner === account) return started;
  owner = account;
  for (const u of items.values()) letGo(u);
  items.clear();
  started = (async () => {
    if (typeof indexedDB !== "undefined") {
      try {
        const db = await open();
        const all = (await done(db.transaction(STORE).objectStore(STORE).getAll())) as ArchivedUpdate[];
        for (const u of all) if (u.owner === account) items.set(u.id, u);
      } catch {
        // No IndexedDB here (a private window in some browsers): nothing is kept, and the screen says the archive is empty.
      }
    }
    publish();
    // What the account's other devices kept, and this device's own that aren't in the vault yet.
    void syncArchive(account);
  })();
  return started;
}

export function subscribeArchive(account: string, listener: () => void): () => void {
  void start(account);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function archiveSnapshot(): ArchiveSnapshot {
  return snapshot;
}

export function serverArchive(): ArchiveSnapshot {
  return EMPTY;
}

export async function archivedUpdate(account: string, id: string): Promise<ArchivedUpdate | null> {
  await start(account);
  return items.get(id) ?? null;
}

// ----- Addresses on this page for the kept files -----

// Made the first time a file is shown and kept while it is in the archive (the file itself is held on disk by the browser, so
// the address costs little), and let go when the update leaves the archive.
const urls = new WeakMap<Blob, string>();
export function fileUrl(blob: Blob | undefined): string | undefined {
  if (!blob || typeof URL === "undefined") return undefined;
  let url = urls.get(blob);
  if (!url) {
    url = URL.createObjectURL(blob);
    urls.set(blob, url);
  }
  return url;
}
function letGo(u: ArchivedUpdate | undefined) {
  for (const blob of [u?.file, u?.poster]) {
    const url = blob ? urls.get(blob) : undefined;
    if (url) URL.revokeObjectURL(url);
    if (blob) urls.delete(blob);
  }
}

// The picture an archived update shows as: the photo, or a clip's still frame. Voice and text updates draw their own.
export function archivedPicture(u: ArchivedUpdate): string | undefined {
  return fileUrl(u.kind === "video" ? u.poster : u.kind === "photo" ? u.file : undefined);
}

// ----- Keeping -----

const MEDIA = /^\/media\/[A-Za-z0-9_-]{8,64}$/;

// A file of an update, fetched through the service worker, which opens it (public/sw-core.js). Null when it can't be had now.
async function fileOf(src: unknown): Promise<Blob | null> {
  if (typeof src !== "string" || !MEDIA.test(src)) return null;
  try {
    const res = await fetch(src, { credentials: "same-origin" });
    if (!res.ok) return null;
    const blob = await res.blob();
    return blob.size > 0 ? blob : null;
  } catch {
    return null;
  }
}

// What is kept of an update's meta: how it looks and what it says. File paths, keys and the poll's results stay out (a poll
// sticker's key is the poster's alone, and its votes are gone with the update).
function keptMeta(meta: StatusMeta | undefined): StatusMeta {
  const { caption, w, h, thumb, font, ink, words, decor, duration, wave, collage, mentions, reshare, preview, music, sticker } = meta ?? {};
  const out: StatusMeta = {};
  if (caption) out.caption = caption;
  if (w) out.w = w;
  if (h) out.h = h;
  if (thumb) out.thumb = thumb;
  if (font) out.font = font;
  if (ink) out.ink = ink;
  if (words) out.words = words;
  // What was put on it: emoji, stickers, words and names, where they were put.
  if (decor?.length) out.decor = decor;
  if (duration) out.duration = duration;
  if (wave) out.wave = wave;
  if (collage) out.collage = collage;
  if (mentions?.length) out.mentions = mentions;
  if (reshare) out.reshare = reshare;
  if (preview) out.preview = preview;
  // The song's name shows with the update; its sound isn't kept.
  if (music) out.music = { ...music, src: "" };
  if (sticker?.kind === "question") out.sticker = sticker;
  return out;
}

// Whether an update is one this browser has open: its words or its file are there to keep.
function keepable(s: Status, account: string): boolean {
  if (s.userId !== account || s.meta?.undecryptable || s.cipher !== undefined) return false;
  if (s.kind === "text") return !!s.body || !!s.meta?.sticker;
  return MEDIA.test(s.body);
}

const trying = new Map<string, number>();

// Keeps the account's own updates that aren't kept yet, with their files. One whose file can't be fetched now (no network) is
// tried again a minute later, while it is still on the server.
export async function keepUpdates(account: string, statuses: Status[], on = true): Promise<void> {
  if (!on || typeof indexedDB === "undefined") return;
  await start(account);
  const now = Date.now();
  const gone = letGoList(account);
  let added = false;
  for (const s of statuses) {
    if (items.has(s.id) || gone[s.id] || !keepable(s, account)) continue;
    if ((trying.get(s.id) ?? 0) > now - 60_000) continue;
    trying.set(s.id, now);
    let file: Blob | undefined;
    let poster: Blob | undefined;
    if (s.kind !== "text") {
      const got = await fileOf(s.body);
      if (!got) continue;
      file = got;
      if (s.kind === "video") poster = (await fileOf(s.meta?.poster)) ?? undefined;
    }
    const kept: ArchivedUpdate = {
      id: s.id,
      owner: account,
      kind: s.kind,
      body: s.kind === "text" ? s.body : "",
      bg: s.bg,
      meta: keptMeta(s.meta),
      createdAt: s.createdAt,
      ...(s.audience === "close" ? { close: true } : {}),
      ...(file ? { file } : {}),
      ...(poster ? { poster } : {}),
      keptAt: now,
    };
    try {
      const db = await open();
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put(kept);
      await finished(tx);
    } catch {
      // Storage full or blocked: it isn't kept, and is tried again later.
      continue;
    }
    trying.delete(s.id);
    // Another account was opened here meanwhile: kept on disk under its owner, but not shown in that account's archive.
    if (owner !== account) return;
    items.set(s.id, kept);
    await trim();
    publish();
    added = true;
  }
  if (added) void syncArchive(account);
}

// Only the newest MAX_KEPT stay, here and in the vault.
async function trim() {
  const list = [...items.values()].sort((a, b) => b.createdAt - a.createdAt);
  const over = list.slice(ARCHIVE_MAX_KEPT);
  if (over.length && owner) await dropFromVault(owner, over.map((u) => u.id));
  for (const old of over) await forget(old.id).catch(() => {});
}

async function save(u: ArchivedUpdate) {
  const db = await open();
  const tx = db.transaction(STORE, "readwrite");
  tx.objectStore(STORE).put(u);
  await finished(tx);
  items.set(u.id, u);
}

async function forget(id: string) {
  const db = await open();
  const tx = db.transaction(STORE, "readwrite");
  tx.objectStore(STORE).delete(id);
  await finished(tx);
  letGo(items.get(id));
  items.delete(id);
}

// Deletes one update from the archive (from the Archive screen, or because it was deleted from the status: the viewer's Delete,
// and the server's removal of one deleted on another device, lib/e2e/flow.ts).
export async function removeArchived(account: string, id: string): Promise<void> {
  await start(account);
  letGoOf(account, [id]);
  await dropFromVault(account, [id]);
  void syncArchive(account);
  if (!items.has(id)) return;
  await forget(id).catch(() => {});
  publish();
}

// Deletes everything kept for this account here (Settings → Privacy → Status → Clear archive).
export async function clearAccountArchive(account: string): Promise<void> {
  await start(account);
  const ids = [...items.keys()];
  letGoOf(account, ids);
  await dropFromVault(account, ids);
  for (const id of ids) await forget(id).catch(() => {});
  publish();
  void syncArchive(account);
}

// Updates deleted from the archive here, by id: never kept again. One deleted while it is still up on the status was kept
// again at once (the keeper keeps every live update of yours), so a cleared archive filled itself back up. Kept for as long
// as an update can be up (and a little), then let go; a short list in localStorage.
const LET_GO_KEY = "parley.statusArchive.letGo";
const LET_GO_MS = 2 * 24 * 60 * 60_000;
function letGoList(account: string): Record<string, number> {
  try {
    const all = JSON.parse(localStorage.getItem(spaced(LET_GO_KEY)) ?? "{}") as Record<string, Record<string, number>>;
    return all[account] ?? {};
  } catch {
    return {};
  }
}
function letGoOf(account: string, ids: string[]): void {
  try {
    const all = JSON.parse(localStorage.getItem(spaced(LET_GO_KEY)) ?? "{}") as Record<string, Record<string, number>>;
    const now = Date.now();
    const mine = Object.fromEntries(Object.entries(all[account] ?? {}).filter(([, at]) => now - at < LET_GO_MS));
    for (const id of ids) mine[id] = now;
    all[account] = mine;
    localStorage.setItem(spaced(LET_GO_KEY), JSON.stringify(all));
  } catch {
    // Not remembered: a live update cleared here may be kept again.
  }
}

// Forgets everything (signing out of this browser).
export async function clearStatusArchive(): Promise<void> {
  for (const u of items.values()) letGo(u);
  items.clear();
  if (started) publish();
  started = null;
  owner = null;
  try {
    // The device's own switch of before the archive was the account's.
    localStorage.removeItem(spaced(SWITCH_KEY));
  } catch {
    // Nothing kept to remove.
  }
  if (typeof indexedDB === "undefined") return;
  const db = await open();
  const tx = db.transaction(STORE, "readwrite");
  tx.objectStore(STORE).clear();
  await finished(tx);
}

// ----- The same archive on every device (the vault) -----

// What a vault document holds: the update as the archive shows it, and where its sealed files are.
const DOC_VERSION = 1;
type ArchiveDoc = {
  v: typeof DOC_VERSION;
  update: Pick<ArchivedUpdate, "id" | "kind" | "body" | "bg" | "meta" | "createdAt" | "close"> & { file?: VaultRef; poster?: VaultRef };
};
// The most a file may be to go into the vault (as for imported chats). A larger one stays on the device that has it.
const FILE_MAX_BYTES = 100 * 1024 * 1024;

// An update deleted from the archive leaves a marker in its place in the vault, saying so: a device that keeps the update later
// from the live status (one that was away, or a new one) finds the marker and lets the update go, rather than sending it back to
// every device. Markers go once the update can no longer be up (LET_GO_MS).
type GoneDoc = { v: typeof DOC_VERSION; gone: { id: string; at: number } };

// Updates to mark deleted in the vault, by account, kept here until the server has the markers (offline, say). An entry of an
// older build is a bare document id, taken out of the vault as before.
type Drop = string | { doc: string; id: string; files?: string[] };
const DROPS_KEY = "parley.statusArchive.drops";
const dropDoc = (d: Drop) => (typeof d === "string" ? d : d.doc);
function dropsOf(account: string): Drop[] {
  try {
    const all = JSON.parse(localStorage.getItem(spaced(DROPS_KEY)) ?? "{}") as Record<string, Drop[]>;
    return Array.isArray(all[account]) ? all[account].filter((d) => typeof d === "string" || (!!d && typeof d.doc === "string" && typeof d.id === "string")) : [];
  } catch {
    return [];
  }
}
function setDrops(account: string, drops: Drop[]) {
  try {
    const all = JSON.parse(localStorage.getItem(spaced(DROPS_KEY)) ?? "{}") as Record<string, Drop[]>;
    const byDoc = new Map(drops.map((d) => [dropDoc(d), d]));
    if (byDoc.size) all[account] = [...byDoc.values()].slice(-2000);
    else delete all[account];
    localStorage.setItem(spaced(DROPS_KEY), JSON.stringify(all));
  } catch {
    // Not remembered: what is still in the vault comes back on the next sync.
  }
}
// Called while the updates are still here, so their files in the vault can be named for removal too.
async function dropFromVault(account: string, ids: string[]) {
  if (ids.length === 0 || typeof crypto === "undefined" || !crypto.subtle) return;
  const drops = await Promise.all(
    ids.map(async (id): Promise<Drop> => {
      const vault = items.get(id)?.vault;
      const files = [vault?.file?.id, vault?.poster?.id].filter((f): f is string => !!f);
      return { doc: await archiveDocId(id), id, ...(files.length ? { files } : {}) };
    }),
  );
  setDrops(account, [...dropsOf(account), ...drops]);
}

// The markers this device has read (or written), by account: document → its revision and when the update was deleted, so a
// marker is opened once, not at every sync.
const MARKS_KEY = "parley.statusArchive.marks";
type Marks = Record<string, { rev: number; at: number }>;
function marksOf(account: string): Marks {
  try {
    const all = JSON.parse(localStorage.getItem(spaced(MARKS_KEY)) ?? "{}") as Record<string, Marks>;
    return all[account] && typeof all[account] === "object" ? all[account] : {};
  } catch {
    return {};
  }
}
function setMarks(account: string, marks: Marks) {
  try {
    const all = JSON.parse(localStorage.getItem(spaced(MARKS_KEY)) ?? "{}") as Record<string, Marks>;
    if (Object.keys(marks).length) all[account] = marks;
    else delete all[account];
    localStorage.setItem(spaced(MARKS_KEY), JSON.stringify(all));
  } catch {
    // Not remembered: a marker is opened again at the next sync.
  }
}

const isDoc = (doc: unknown): doc is ArchiveDoc => {
  const d = doc as ArchiveDoc | null;
  return !!d && d.v === DOC_VERSION && !!d.update && typeof d.update.id === "string" && typeof d.update.createdAt === "number";
};
const isGone = (doc: unknown): doc is GoneDoc => {
  const d = doc as GoneDoc | null;
  return !!d && d.v === DOC_VERSION && !!d.gone && typeof d.gone.id === "string" && typeof d.gone.at === "number";
};

type Vault = typeof import("./import/vault");
type Secret = typeof import("./e2e/secret");

// This device's update, sealed into the vault: the document first (its files hang off it), then the files.
async function send(v: Vault, sealer: Secret, key: string, u: ArchivedUpdate, doc: string): Promise<void> {
  const { encryptFile, toBase64 } = await import("./e2e/media");
  const refs: { file?: VaultRef; poster?: VaultRef } = {};
  const files: [VaultRef, Blob][] = [];
  for (const part of ["file", "poster"] as const) {
    const blob = u[part];
    if (!blob || blob.size > FILE_MAX_BYTES) continue;
    const { data, key: raw } = await encryptFile(blob);
    const ref = { id: crypto.randomUUID(), key: toBase64(raw), mime: blob.type || "application/octet-stream", size: blob.size };
    refs[part] = ref;
    files.push([ref, data]);
  }
  const update: ArchiveDoc["update"] = { id: u.id, kind: u.kind, body: u.body, bg: u.bg, meta: u.meta, createdAt: u.createdAt, ...(u.close ? { close: true } : {}) };
  // A document has to be in the vault before files can be put under it. Sent first without them (another device leaves an
  // update whose file isn't named yet for later), then again naming them once they are all there.
  let rev = await v.archiveParts.putDoc(doc, await sealer.sealWith(key, { v: DOC_VERSION, update } satisfies ArchiveDoc));
  if (files.length) {
    for (const [ref, data] of files) await v.archiveParts.putFile(doc, ref.id, data);
    rev = await v.archiveParts.putDoc(doc, await sealer.sealWith(key, { v: DOC_VERSION, update: { ...update, ...refs } } satisfies ArchiveDoc));
  }
  await save({ ...u, vault: { doc, rev, ...refs } });
}

// An update that has a file, whose document doesn't name one yet: its files are still on their way (or never got there).
const waitsForFile = (up: ArchiveDoc["update"]) => up.kind !== "text" && !up.file;

async function openDoc(v: Vault, sealer: Secret, key: string, doc: string): Promise<ArchiveDoc | GoneDoc | null> {
  const opened = await sealer.openWith<unknown>(key, await v.archiveParts.getDoc(doc));
  return isDoc(opened) || isGone(opened) ? opened : null;
}

async function runSync(account: string): Promise<void> {
  if (owner !== account || typeof indexedDB === "undefined" || (typeof navigator !== "undefined" && navigator.onLine === false)) return;
  const v = await import("./import/vault");
  const sealer = await import("./e2e/secret");
  watchKey(v, account);
  // A vault is made for the account when this device has something to put in it; with nothing here, there is nothing to make
  // one for (and nothing in one that doesn't exist).
  const key = await v.accountKey(items.size > 0);
  if (!key || owner !== account) return;
  const remote = await v.archiveParts.docs();

  const marks = marksOf(account);
  const now = Date.now();

  // Deletions waiting here: each update's document becomes a marker that it was deleted (its files go), or, for an entry of an
  // older build, the document goes.
  const waiting = dropsOf(account);
  const left: Drop[] = [];
  for (const d of waiting) {
    try {
      if (typeof d === "string") {
        if (remote.has(d)) await v.archiveParts.remove(d);
        remote.delete(d);
        continue;
      }
      const rev = await v.archiveParts.putDoc(d.doc, await sealer.sealWith(key, { v: DOC_VERSION, gone: { id: d.id, at: now } } satisfies GoneDoc));
      for (const f of d.files ?? []) await v.archiveParts.removeFile(f).catch(() => undefined);
      remote.set(d.doc, rev);
      marks[d.doc] = { rev, at: now };
    } catch {
      left.push(d);
    }
  }
  if (waiting.length) {
    const sent = new Set(waiting.map(dropDoc));
    setDrops(account, [...left, ...dropsOf(account).filter((d) => !sent.has(dropDoc(d)))]);
  }
  const dropping = new Set(dropsOf(account).map(dropDoc));
  let changed = false;
  // An update deleted on another device: out of here too, and not kept again from the status while it is still up (the keeper
  // here would put it straight back, on every device).
  const letGoHere = async (id: string) => {
    letGoOf(account, [id]);
    if (items.has(id)) {
      await forget(id).catch(() => {});
      changed = true;
    }
  };

  // Taken out of the vault on another device (by an older build, or a marker that has run its time).
  for (const u of [...items.values()]) if (u.vault && !remote.has(u.vault.doc)) await letGoHere(u.id);

  // Markers: read once each; one past its time is taken out of the vault.
  for (const [doc, mark] of Object.entries(marks)) {
    if (remote.get(doc) !== mark.rev) {
      delete marks[doc];
      continue;
    }
    if (now - mark.at > LET_GO_MS) {
      await v.archiveParts.remove(doc).catch(() => undefined);
      remote.delete(doc);
      delete marks[doc];
    }
  }

  // This device's own, not in the vault yet: sent, or, when another device sent it first, matched to that copy; or let go, when
  // it was deleted on another device while this one wasn't looking.
  for (const u of [...items.values()]) {
    if (u.vault || owner !== account) continue;
    const doc = await archiveDocId(u.id);
    if (dropping.has(doc)) continue;
    const rev = remote.get(doc);
    if (rev !== undefined) {
      if (marks[doc]?.rev === rev) {
        await letGoHere(u.id);
        continue;
      }
      const there = await openDoc(v, sealer, key, doc);
      if (isGone(there)) {
        marks[doc] = { rev, at: there.gone.at };
        await letGoHere(u.id);
        continue;
      }
      // Another device's copy, whole: this one is the same update, so it is matched to it. One sent only part way (its
      // files never got there) is sent again from here.
      if (there && !(waitsForFile(there.update) && u.file)) {
        await save({ ...u, vault: { doc, rev, file: there.update.file, poster: there.update.poster } });
        continue;
      }
    }
    await send(v, sealer, key, u, doc);
    remote.set(doc, items.get(u.id)?.vault?.rev ?? 1);
  }

  // What the other devices kept, that this one doesn't have (or has an older copy of), and what they deleted.
  const byDoc = new Map<string, ArchivedUpdate>();
  for (const u of items.values()) if (u.vault) byDoc.set(u.vault.doc, u);
  const gone = letGoList(account);
  for (const [doc, rev] of remote) {
    if (owner !== account) return;
    const have = byDoc.get(doc);
    if ((have && have.vault?.rev === rev) || dropping.has(doc) || marks[doc]?.rev === rev) continue;
    const there = await openDoc(v, sealer, key, doc);
    if (!there) continue;
    if (isGone(there)) {
      marks[doc] = { rev, at: there.gone.at };
      await letGoHere(there.gone.id);
      continue;
    }
    const up = there.update;
    if (gone[up.id] || waitsForFile(up)) continue;
    const sameFiles = have && have.vault?.file?.id === up.file?.id && have.vault?.poster?.id === up.poster?.id;
    let file = sameFiles ? have.file : undefined;
    let poster = sameFiles ? have.poster : undefined;
    try {
      if (!sameFiles && up.file) file = await v.archiveParts.openFile(up.file);
      if (!sameFiles && up.poster) poster = await v.archiveParts.openFile(up.poster).catch(() => undefined);
    } catch {
      // Its file isn't there yet (the other device is still sending it): the next sync brings it.
      continue;
    }
    const kept: ArchivedUpdate = {
      id: up.id,
      owner: account,
      kind: up.kind,
      body: up.body ?? "",
      bg: up.bg,
      meta: up.meta ?? {},
      createdAt: up.createdAt,
      ...(up.close ? { close: true } : {}),
      ...(file ? { file } : {}),
      ...(poster ? { poster } : {}),
      keptAt: have?.keptAt ?? Date.now(),
      vault: { doc, rev, file: up.file, poster: up.poster },
    };
    if (have && !sameFiles) letGo(have);
    await save(kept);
    changed = true;
  }
  setMarks(account, marks);
  if (changed) {
    await trim();
    publish();
  }
}

// One sync at a time; a call while one waits to start joins it, a call during one runs another after it.
let chain: Promise<void> = Promise.resolve();
let queued = false;
export function syncArchive(account: string | null): Promise<void> {
  if (!account || typeof window === "undefined") return Promise.resolve();
  if (queued) return chain;
  queued = true;
  chain = chain
    .then(async () => {
      queued = false;
      if (owner === account) await runSync(account);
    })
    .catch(async (err: unknown) => {
      queued = false;
      const v = await import("./import/vault").catch(() => null);
      // Offline, signed out or the page leaving: the next connection syncs again, quietly.
      if (v?.archiveParts.offline(err)) return;
      console.error("[status-archive] sync failed", err);
    });
  return chain;
}

// The vault's key reaching this device later (sent by another of the account's devices): what it couldn't open, it opens now.
let keyWatched = false;
function watchKey(v: Vault, account: string) {
  if (keyWatched) return;
  keyWatched = true;
  v.onVaultKey(() => void syncArchive(owner ?? account));
}

// The account's other devices changed the vault, or this one connected again (components/parley/provider.tsx).
export function archiveChanged(account: string): void {
  void start(account).then(() => syncArchive(account));
}
