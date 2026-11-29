// The status archive: this person's own updates, kept on this device after they have gone from their status. An update is end
// to end encrypted, and the server drops it and its files a day after it was shared (lib/server/statuses.ts), so the only copy
// that can outlast that is the one this browser opened. It is kept here, in IndexedDB ("parley-status-archive"), as it was
// shown: the words and look, and the photo, clip or sound as plain files. Nothing here leaves the device.
//
// - An update goes in as soon as this browser has it opened (components/parley/status-archive-keeper.tsx), so one that expires
//   while the app is closed is already here. One deleted from the status is taken out again when this browser sees the deletion
//   (its own Delete, or the server's removal of one deleted elsewhere); one deleted while it was away stays, to delete here.
// - "Keep my updates in the archive on this device" (Settings → Privacy → Status) is this device's own choice, in
//   localStorage, on unless turned off. Off, nothing new is kept; what is kept stays until it is deleted.
// - Up to MAX_KEPT updates are kept; keeping one more drops the oldest.
// - Signing out of this browser clears it all (lib/e2e/client.ts), as it clears the stickers.
//
// The Archive screen reads it through useSyncExternalStore (subscribeArchive, archiveSnapshot).

import type { Status, StatusMeta } from "./types";
import { spaced } from "./account-space";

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
}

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

// ----- The switch -----

const switchListeners = new Set<() => void>();

function archiveOn(): boolean {
  try {
    return localStorage.getItem(spaced(SWITCH_KEY)) !== "off";
  } catch {
    return true;
  }
}

export function setArchiveOn(on: boolean) {
  try {
    if (on) localStorage.removeItem(spaced(SWITCH_KEY));
    else localStorage.setItem(spaced(SWITCH_KEY), "off");
  } catch {
    // Blocked storage: the choice lasts this visit only, which the snapshot below still follows.
  }
  switchState = on;
  for (const fn of switchListeners) fn();
}

let switchState: boolean | null = null;
export function subscribeArchiveSwitch(fn: () => void): () => void {
  switchListeners.add(fn);
  return () => {
    switchListeners.delete(fn);
  };
}
export function archiveSwitchSnapshot(): boolean {
  switchState ??= archiveOn();
  return switchState;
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
  const { caption, w, h, thumb, font, duration, wave, collage, mentions, reshare, preview, music, sticker } = meta ?? {};
  const out: StatusMeta = {};
  if (caption) out.caption = caption;
  if (w) out.w = w;
  if (h) out.h = h;
  if (thumb) out.thumb = thumb;
  if (font) out.font = font;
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
export async function keepUpdates(account: string, statuses: Status[]): Promise<void> {
  if (!archiveOn() || typeof indexedDB === "undefined") return;
  await start(account);
  const now = Date.now();
  const gone = letGoList(account);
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
    items.set(s.id, kept);
    await trim();
    publish();
  }
}

// Only the newest MAX_KEPT stay.
async function trim() {
  const list = [...items.values()].sort((a, b) => b.createdAt - a.createdAt);
  for (const old of list.slice(ARCHIVE_MAX_KEPT)) await forget(old.id).catch(() => {});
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
  if (!items.has(id)) return;
  await forget(id).catch(() => {});
  publish();
}

// Deletes everything kept for this account here (Settings → Privacy → Status → Clear archive).
export async function clearAccountArchive(account: string): Promise<void> {
  await start(account);
  const ids = [...items.keys()];
  letGoOf(account, ids);
  for (const id of ids) await forget(id).catch(() => {});
  publish();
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
    localStorage.removeItem(spaced(SWITCH_KEY));
  } catch {
    // Nothing kept to remove.
  }
  switchState = null;
  if (typeof indexedDB === "undefined") return;
  const db = await open();
  const tx = db.transaction(STORE, "readwrite");
  tx.objectStore(STORE).clear();
  await finished(tx);
}
