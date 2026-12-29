"use client";

import { failure, type Failure } from "@/lib/i18n/errors";
import { MAX_FILE_BYTES, MAX_FILE_GB, PART_BYTES, SINGLE_FILE_BYTES, partCount, partKey, plainPartBytes, randomPrefix, sealPart } from "@/lib/e2e/chunks";
import { encryptFile, mediaKey, rememberMediaKey } from "@/lib/e2e/media";
import { finishMedia, startMedia } from "@/app/actions";
import { countSent } from "@/lib/usage";
import type { Meta, MessageKind } from "@/lib/types";

// Uploads one file as binary, never as text. Three ways, by what the file is:
// - Not encrypted (profile photos, statuses): one request, PUT /media/<id>, up to 12 MB.
// - Encrypted, view once: one request, up to 12 MB, served whole and once (lib/server/view-once.ts).
// - Encrypted, anything else: in parts of 4 MiB (lib/e2e/chunks.ts, app/media/[id]/parts), up to 4 GB. The file is read
//   and sealed a part at a time and each part is sent as it's sealed. The server says which parts it already has, so an
//   upload that stopped (a lost network, a pause, a reload: lib/outgoing-files.ts) sends only what's missing, carrying on
//   from the next missing part. Each part sent is also kept on this device, sealed as it went.
// XMLHttpRequest rather than fetch, because only it reports how far a part has got. Resolves with the server's { ok } or
// its refusal; a dropped connection or a cancel resolves with errors.media.uploadFailed. Never rejects.
//
// Without a network, a smaller chat message's file waits on this device instead (Without a network, in the README): every
// part is sealed here, exactly as it would go, and kept with the parts this device keeps of files it has
// (lib/media-cache.ts), its key marked as waiting so nothing takes it off (public/sw-core.js). The upload then resolves
// { ok: true, kept: true }, the message waits with its clock (components/parley/provider.tsx), and sendKept sends the kept
// parts the server doesn't have once the network is back, after a reload too. This is for files up to 100 MB in a send the
// provider marks (keepWhileOffline). A send over 8 MB that says what its files are (SendSpec) isn't marked: it is kept by
// lib/outgoing-files.ts instead and simply carries on from the server's parts when the network is back. A view once file
// goes when the network is back while Parley stays open, as before.

export const MAX_UPLOAD_BYTES = MAX_FILE_BYTES;
export const MAX_UPLOAD_GB = MAX_FILE_GB;
// The largest file whose sealed parts the sender keeps on this device as they go up.
const KEEP_SENT_MAX = 100 * 1024 * 1024;
export const VIEW_ONCE_MAX_BYTES = SINGLE_FILE_BYTES;
// A part that doesn't get through while the device says it is online (the server restarting, a network that blinked) is
// tried again after these waits before the upload stops. Offline, it stops at once and waits for the network instead.
const PART_RETRY_MS = [1000, 3000, 8000];

type UploadResult = { ok: true; kept?: true; complete?: true } | Failure;

interface UploadOptions {
  onProgress?: (fraction: number) => void;
  signal?: AbortSignal;
  // Sends the file encrypted (lib/e2e/media.ts): the server keeps only ciphertext, and this browser keeps the key, which
  // the message carries to the people it is sent to. Message files use it; profile photos and statuses don't.
  encrypt?: boolean;
  // A view once file goes as one request, so it can be served whole, once.
  once?: boolean;
  // Each part the server now has, for a send kept across reloads (lib/outgoing-files.ts).
  onPart?: (idx: number) => void;
  // A message's file: the server may let its bytes go after a time and fetch them back from a device that kept them
  // (lib/server/file-supply.ts). Profile photos, statuses and the rest are kept for good.
  forMessage?: boolean;
  // Sent ahead of the message (uploadAhead): every part goes up, but the file isn't finished, so it can still be cancelled
  // if the message never goes. Sending it for real then finishes it in one request.
  ahead?: boolean;
}

function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

// The id a file's upload goes under. A retry of the same blob keeps it, so the parts already on the server still count.
const ids = new WeakMap<Blob, string>();
export function mediaIdFor(blob: Blob): string {
  let id = ids.get(blob);
  if (!id) {
    id = newId();
    ids.set(blob, id);
  }
  return id;
}

const enc = encodeURIComponent;

// The uploads that may wait on this device without a network: the provider marks the signal of a chat message's upload, so
// a broadcast list, a status update or a profile photo, which can't wait, never does. It takes the mark off again (`on`
// false) once a send turns out to be one lib/outgoing-files.ts keeps, which waits its own way.
const keepers = new WeakSet<AbortSignal>();
export function keepWhileOffline(signal: AbortSignal, on = true): void {
  if (on) keepers.add(signal);
  else keepers.delete(signal);
}

// Files sealed and kept here in this page that the server doesn't have yet.
const waitingHere = new Set<string>();
export function isWaitingFile(id: string): boolean {
  return waitingHere.has(id);
}

const offline = () => typeof navigator !== "undefined" && navigator.onLine === false;

export async function uploadBlob(id: string, blob: Blob, opts: UploadOptions = {}): Promise<UploadResult> {
  if (!opts.encrypt) {
    if (blob.size > SINGLE_FILE_BYTES) return failure("media.uploadTooBig", { mb: SINGLE_FILE_BYTES / 1024 / 1024 });
    if (opts.signal?.aborted) return failure("media.uploadFailed");
    return putBytes(`/media/${enc(id)}`, blob, blob.type || "application/octet-stream", opts);
  }
  if (opts.signal?.aborted) return failure("media.uploadFailed");
  if (opts.once) return uploadOnce(id, blob, opts);
  return uploadParts(id, blob, opts);
}

// A view once file: encrypted under a new key, as one blob (the format every view once file has always had).
async function uploadOnce(id: string, blob: Blob, opts: UploadOptions): Promise<UploadResult> {
  if (blob.size > SINGLE_FILE_BYTES) return failure("media.viewOnceTooBig", { mb: SINGLE_FILE_BYTES / 1024 / 1024 });
  try {
    const sealed = await encryptFile(blob);
    await rememberMediaKey(id, { key: sealed.key, mime: blob.type || "application/octet-stream" });
    return await putBytes(`/media/${enc(id)}`, sealed.data, "application/octet-stream", opts);
  } catch {
    return failure("media.uploadFailed");
  }
}

// Starts a file in parts and hears what the server has of it, in one request (POST /media/<id>/parts). `finish`: a file whose
// parts all went up ahead is finished by it. A server without the route answers as before: the start, then the look.
async function startParts(id: string, size: number, purpose: "message" | undefined, finish: boolean): Promise<{ ok: true; have: number[]; complete: boolean } | Failure> {
  let res: Response;
  try {
    res = await fetch(`/media/${enc(id)}/parts`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ size, purpose, ...(finish ? { finish: true } : {}) }), cache: "no-store", credentials: "same-origin" });
  } catch {
    return failure("media.uploadFailed");
  }
  if (res.status === 404 || res.status === 405) {
    const started = await startMedia(id, size, purpose);
    if (!started.ok) return started;
    return partsOnServer(id);
  }
  try {
    const body = (await res.json()) as { ok?: boolean; have?: number[]; complete?: boolean } | Failure;
    if (!body.ok) return body.ok === false && "code" in body ? (body as Failure) : failure("media.uploadFailed");
    return { ok: true, have: (body as { have?: number[] }).have ?? [], complete: !!(body as { complete?: boolean }).complete };
  } catch {
    return failure("media.uploadFailed");
  }
}

// What the server holds of a file in parts, from GET /media/<id>/parts.
async function partsOnServer(id: string): Promise<{ ok: true; have: number[]; complete: boolean } | Failure> {
  try {
    const res = await fetch(`/media/${enc(id)}/parts`, { cache: "no-store", credentials: "same-origin" });
    const body = (await res.json()) as { ok?: boolean; have?: number[]; complete?: boolean };
    if (!res.ok || !body.ok) return failure("media.uploadFailed");
    return { ok: true, have: body.have ?? [], complete: !!body.complete };
  } catch {
    return failure("media.uploadFailed");
  }
}

// Cancels a file still going up, so the server clears its parts now rather than after a day. A finished file is left as it
// is. keepalive, so a cancel made as the page goes away still reaches the server.
export function cancelUpload(id: string): Promise<void> {
  return fetch(`/media/${enc(id)}/parts`, { method: "DELETE", credentials: "same-origin", keepalive: true }).then(
    () => undefined,
    () => undefined,
  );
}

// A file that won't go after all: the server clears its parts, and the sealed copy kept here for the sender's own message goes
// too, or it would stay on the device with no message to show it ("Other files" in Manage storage). Not while a send of the
// same file is on its way, and not once it has gone.
export async function dropUpload(id: string): Promise<void> {
  if (finished.has(id)) return;
  await cancelUpload(id);
  await going.get(id)?.catch(() => undefined);
  if (finished.has(id) || going.has(id)) return;
  await (await import("@/lib/media-cache")).dropFromDevice([id]).catch(() => 0);
}

// A part read from a file that is no longer what was chosen: changed on the disk (NotReadableError), or gone from it.
function readFailure(err: unknown): Failure {
  return err instanceof DOMException && err.name === "NotFoundError" ? failure("media.fileGone") : failure("media.fileChanged");
}

function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(done, ms);
    function done() {
      clearTimeout(timer);
      signal?.removeEventListener("abort", done);
      resolve();
    }
    signal?.addEventListener("abort", done, { once: true });
  });
}

// A file in parts: started, each part sealed and sent in turn, then finished. The progress is the bytes the server has,
// with the part on its way counted by how much of it has gone.
// Files finished in this page, and ones going up now: the same file sent again (a photo that went up ahead while it was in
// the editor, uploadAhead) waits for the one going, and one finished already is done at once.
const finished = new Set<string>();
const going = new Map<string, Promise<UploadResult>>();

async function uploadParts(id: string, blob: Blob, opts: UploadOptions): Promise<UploadResult> {
  if (blob.size > MAX_FILE_BYTES) return failure("media.fileOverLimit", { gb: MAX_FILE_GB });
  if (blob.size === 0) return failure("media.uploadEmpty");
  if (finished.has(id)) {
    opts.onProgress?.(1);
    return { ok: true };
  }
  const before = going.get(id);
  if (before) await before.catch(() => undefined);
  const mayWait = !opts.ahead && !!opts.signal && keepers.has(opts.signal) && blob.size <= KEEP_SENT_MAX;
  if (mayWait && offline()) return keepToSend(id, blob, opts);
  const run = sendParts(id, blob, opts);
  going.set(id, run);
  const sent = await run.finally(() => {
    if (going.get(id) === run) going.delete(id);
  });
  if (sent.ok && !opts.ahead && !sent.kept) finished.add(id);
  // The network went on the way: what is left is sealed here and waits with the rest.
  if (!sent.ok && sent.code === "media.uploadFailed" && mayWait && offline() && !opts.signal?.aborted) return keepToSend(id, blob, opts);
  return sent;
}

async function sendParts(id: string, blob: Blob, opts: UploadOptions): Promise<UploadResult> {
  try {
    const size = blob.size;
    const parts = partCount(size);
    // An earlier try of this same file keeps its key, so the parts already sent still open with the rest.
    const old = await mediaKey(id);
    const same = old?.format === 2 && old.size === size && old.parts === parts && old.prefix ? { key: old.key, prefix: old.prefix } : null;
    // Started, and what the server has heard, in one request; a file whose parts went up ahead is finished by it.
    let listed = await startParts(id, size, opts.forMessage ? "message" : undefined, !opts.ahead);
    if (!listed.ok) return listed;
    // Finished already (the page went away between finishing and sending the message): nothing is left to send.
    if (listed.complete) {
      opts.onProgress?.(1);
      return { ok: true };
    }
    // Parts are on the server but this browser no longer has the key they were sealed with (its store was cleared): they
    // could never open with the rest, so they are cleared and the file starts over under a new key.
    if (!same && listed.have.length) {
      await cancelUpload(id);
      const again = await startMedia(id, size, opts.forMessage ? "message" : undefined);
      if (!again.ok) return again;
      listed = { ok: true, have: [], complete: false };
    }
    let key = same?.key;
    let prefix = same?.prefix;
    if (!key || !prefix) {
      key = crypto.getRandomValues(new Uint8Array(32));
      prefix = randomPrefix();
      // Kept before anything is sent, in the encryption store with the other file keys, so a send that carries on after a
      // reload seals its remaining parts under the same key.
      await rememberMediaKey(id, { key, mime: blob.type || "application/octet-stream", format: 2, size, parts, prefix });
    }
    const have = new Set(listed.have);
    const aes = await partKey(key, "encrypt");
    // The part that completes the file finishes it on the server (storePart), unless it went ahead.
    let complete = false;
    let done = 0;
    for (const i of have) done += plainPartBytes(size, i);
    opts.onProgress?.(done / size);
    for (let i = 0; i < parts; i++) {
      if (opts.signal?.aborted) return failure("media.uploadFailed");
      if (have.has(i)) continue;
      // Only this part is read from the file, and only its bytes are sealed.
      const start = i * PART_BYTES;
      const length = plainPartBytes(size, i);
      let plain: ArrayBuffer;
      try {
        plain = await blob.slice(start, start + length).arrayBuffer();
      } catch (err) {
        return readFailure(err);
      }
      const sealed = await sealPart(aes, prefix, i, parts, size, plain);
      const res = await putPart(id, i, sealed, { signal: opts.signal, finish: !opts.ahead, onProgress: (p) => opts.onProgress?.((done + p * length) / size) });
      if (!res.ok) return res;
      if (res.complete) complete = true;
      done += length;
      opts.onPart?.(i);
      // Kept on this device as sent (lib/media-cache.ts), so the sender's own copy never has to come back down. Waited
      // for, so it is there before the message shows the file from the server. The cache's code loads when something is
      // first sent, so opening the app doesn't carry it.
      // A very large file isn't copied: the device would hold it twice. Its own bubble reads it back from the server.
      if (size <= KEEP_SENT_MAX) await (await import("@/lib/media-cache")).keepSealedPart(id, i, sealed);
    }
    // Gone ahead: left unfinished, so it can still be cancelled (cancelUpload) if the message never goes.
    if (opts.ahead) return { ok: true };
    if (!complete) {
      const done = await finishMedia(id);
      if (!done.ok) return done;
    }
    opts.onProgress?.(1);
    return { ok: true };
  } catch {
    return failure("media.uploadFailed");
  }
}

// One sealed part, tried again a few times while the device says it is online (PART_RETRY_MS).
async function putPart(id: string, i: number, sealed: Uint8Array<ArrayBuffer>, opts: { onProgress?: (fraction: number) => void; signal?: AbortSignal; finish?: boolean }): Promise<UploadResult> {
  const put = () => putBytes(`/media/${enc(id)}/parts/${i}${opts.finish ? "?finish=1" : ""}`, sealed, "application/octet-stream", opts);
  let res = await put();
  for (let tries = 0; !res.ok && res.code === "media.uploadFailed" && tries < PART_RETRY_MS.length; tries++) {
    if (opts.signal?.aborted || !navigator.onLine) break;
    await wait(PART_RETRY_MS[tries], opts.signal);
    if (opts.signal?.aborted || !navigator.onLine) break;
    res = await put();
  }
  return res;
}

function putBytes(url: string, body: Blob | Uint8Array<ArrayBuffer>, type: string, opts: { onProgress?: (fraction: number) => void; signal?: AbortSignal }): Promise<UploadResult> {
  return new Promise((resolve) => {
    if (opts.signal?.aborted) return resolve(failure("media.uploadFailed"));
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", type);
    xhr.responseType = "json";
    // The device saying it has gone offline stops the part at once: a request on a network that has gone can hang for
    // minutes before it fails by itself.
    const offline = () => xhr.abort();
    window.addEventListener("offline", offline);
    const settle = (out: UploadResult) => {
      window.removeEventListener("offline", offline);
      resolve(out);
    };
    // The bytes sent count toward Settings → Storage and data as they go, and the rest when the upload ends.
    const size = body instanceof Blob ? body.size : body.byteLength;
    let counted = 0;
    const count = (to: number) => {
      if (to > counted) countSent(to - counted, true);
      counted = Math.max(counted, to);
    };
    xhr.upload.onprogress = (e) => {
      if (e.loaded > 0) count(e.loaded);
      if (e.lengthComputable && e.total > 0) opts.onProgress?.(Math.min(1, e.loaded / e.total));
    };
    xhr.onload = () => {
      count(size);
      const body = xhr.response as UploadResult | null;
      if (xhr.status >= 200 && xhr.status < 300) {
        opts.onProgress?.(1);
        return settle(body && body.ok && body.complete ? { ok: true, complete: true } : { ok: true });
      }
      settle(body && body.ok === false ? body : failure("media.uploadFailed"));
    };
    xhr.onerror = () => settle(failure("media.uploadFailed"));
    xhr.onabort = () => settle(failure("media.uploadFailed"));
    opts.signal?.addEventListener("abort", () => xhr.abort(), { once: true });
    xhr.send(body);
  });
}

// A chat photo sent ahead of its message, while it is still in the editor (photo-editor.tsx): sealed and sent in parts, but
// left unfinished. Sending the message with this same file then finishes it in one request (uploadParts waits for this one
// first). Returns a stop for when the photo won't go after all: the upload stops and the server clears what it has.
export function uploadAhead(id: string, blob: Blob): () => void {
  // Not on a connection the person has asked to spare (data saver): there, nothing goes before Send.
  const saving = typeof navigator !== "undefined" && (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
  if (saving || offline() || blob.size > PART_BYTES) return () => {};
  const ctl = new AbortController();
  void uploadBlob(id, blob, { encrypt: true, forMessage: true, ahead: true, signal: ctl.signal });
  return () => {
    ctl.abort();
    void dropUpload(id);
  };
}

// ----- Waiting on this device -----

// The key record of a file in parts, without asking the server (there is no network). An earlier try of this same file keeps
// its key, so the parts already sent still open with the rest; otherwise a new key is made, and kept before anything is
// sealed.
async function keyFor(id: string, blob: Blob, size: number, parts: number): Promise<{ key: Uint8Array; prefix: Uint8Array }> {
  const old = await mediaKey(id);
  if (old?.format === 2 && old.size === size && old.parts === parts && old.prefix) return { key: old.key, prefix: old.prefix };
  const key = crypto.getRandomValues(new Uint8Array(32));
  const prefix = randomPrefix();
  await rememberMediaKey(id, { key, mime: blob.type || "application/octet-stream", format: 2, size, parts, prefix });
  return { key, prefix };
}

// Seals every part of a file and keeps it here, ready to go. A part already kept (sent before the network went) is kept as it
// is: sealing it again would make the same bytes. Anything that can't be kept (storage full) leaves it to go the old way.
async function keepToSend(id: string, blob: Blob, opts: UploadOptions): Promise<UploadResult> {
  try {
    const size = blob.size;
    const parts = partCount(size);
    const { key, prefix } = await keyFor(id, blob, size, parts);
    const kept = await import("@/lib/media-cache");
    const aes = await partKey(key, "encrypt");
    for (let i = 0; i < parts; i++) {
      if (opts.signal?.aborted) return failure("media.uploadFailed");
      if (await kept.readKeptPart(id, i)) continue;
      const start = i * PART_BYTES;
      let plain: ArrayBuffer;
      try {
        plain = await blob.slice(start, start + plainPartBytes(size, i)).arrayBuffer();
      } catch (err) {
        return readFailure(err);
      }
      const sealed = await sealPart(aes, prefix, i, parts, size, plain);
      if (!(await kept.keepSealedPart(id, i, sealed))) return failure("media.uploadFailed");
    }
    const record = await mediaKey(id);
    if (!record) return failure("media.uploadFailed");
    await rememberMediaKey(id, { ...record, waiting: true });
    waitingHere.add(id);
    return { ok: true, kept: true };
  } catch {
    return failure("media.uploadFailed");
  }
}

// Sends a file that waited on this device: its kept parts as they were sealed, only those the server doesn't have yet (so a
// send the network cut part way carries on from the next missing part), then finished as any upload is. Its key is no
// longer marked as waiting once the server has it. A file whose parts are no longer here (its site data cleared) can't go:
// errors.media.keptGone.
export async function sendKept(id: string, opts: { onProgress?: (fraction: number) => void; signal?: AbortSignal } = {}): Promise<UploadResult> {
  const record = await mediaKey(id).catch(() => undefined);
  if (!record || record.format !== 2 || !record.size || !record.parts) return failure("media.keptGone");
  const { size, parts } = record;
  const sent = async () => {
    const sentRecord = { ...record };
    delete sentRecord.waiting;
    await rememberMediaKey(id, sentRecord);
    waitingHere.delete(id);
    opts.onProgress?.(1);
    return { ok: true } as const;
  };
  try {
    if (opts.signal?.aborted) return failure("media.uploadFailed");
    const listed = await startParts(id, size, "message", true);
    if (!listed.ok) return listed;
    // Finished already (the page went away between finishing and sending the message).
    if (listed.complete) return await sent();
    const have = new Set(listed.have);
    let complete = false;
    const kept = await import("@/lib/media-cache");
    let done = 0;
    for (const i of have) done += plainPartBytes(size, i);
    opts.onProgress?.(done / size);
    for (let i = 0; i < parts; i++) {
      if (opts.signal?.aborted) return failure("media.uploadFailed");
      if (have.has(i)) continue;
      const sealed = await kept.readKeptPart(id, i);
      if (!sealed) return failure("media.keptGone");
      const length = plainPartBytes(size, i);
      const res = await putPart(id, i, sealed, { signal: opts.signal, finish: true, onProgress: (p) => opts.onProgress?.((done + p * length) / size) });
      if (!res.ok) return res;
      if (res.complete) complete = true;
      done += length;
    }
    if (!complete) {
      const done = await finishMedia(id);
      if (!done.ok) return done;
    }
    return await sent();
  } catch {
    return failure("media.uploadFailed");
  }
}

// ----- A message's files, as one send -----

// One file of a message, under the id it goes up as. `blob` is the file itself; after a reload it isn't in memory yet, and
// is opened from its handle or from this device's copy when the upload reaches it (lib/outgoing-files.ts).
export interface SendFile {
  media: string;
  size: number;
  type: string;
  blob?: Blob;
  // The file on the disk, where the browser hands one over (a document chosen with the system picker on a computer): a
  // send kept across reloads reads it again from there instead of keeping a copy.
  handle?: FileSystemFileHandle;
  // Which of the message's addresses it is, so a preview can be shown again after a reload.
  role?: "src" | "poster";
}

// A message's files and what the message carries once they are all on the server. Plain data, so it can be kept on this
// device and carried on after a reload (lib/outgoing-files.ts).
export interface SendSpec {
  files: SendFile[];
  meta: Meta;
  kind?: MessageKind;
}

export function sendFile(media: string, blob: Blob, extra: { handle?: FileSystemFileHandle; role?: "src" | "poster" } = {}): SendFile {
  return { media, size: blob.size, type: blob.type || "application/octet-stream", blob, ...extra };
}

// The bytes of a message's files sent so far and in all, alongside the share of them.
export type TransferBytes = { done: number; total: number };
export type Report = (fraction: number, phase?: "preparing", bytes?: TransferBytes) => void;
export type UploadOutcome = { ok: true; meta: Meta; kind?: MessageKind } | Failure;

export interface SpecHooks {
  // Opens a file that isn't in memory (a send carried on after a reload): the file, or why it can't be read.
  open?: (file: SendFile) => Promise<Blob | Failure>;
  // A part of one of the files that the server now has.
  onPart?: (media: string, idx: number) => void;
}

// Sends a message's files one after another, encrypted, in parts; the progress is by bytes over all of them. Resolves with
// what the message carries, or the first refusal. Without a network, a file of a marked send (keepWhileOffline) is sealed
// and kept here instead, and the next one is too; the provider sees which (isWaitingFile) and the message waits for them.
export async function uploadSpec(spec: SendSpec, report: Report, signal: AbortSignal, hooks: SpecHooks = {}): Promise<UploadOutcome> {
  const total = spec.files.reduce((n, f) => n + f.size, 0) || 1;
  let before = 0;
  let kept = false;
  for (const f of spec.files) {
    if (signal.aborted) return failure("media.uploadFailed");
    const opened = f.blob ?? (hooks.open ? await hooks.open(f) : failure("media.fileGone"));
    if (!(opened instanceof Blob)) return opened;
    const res = await uploadBlob(f.media, opened, {
      encrypt: true,
      forMessage: true,
      signal,
      onProgress: (p) => report((before + p * f.size) / total, undefined, { done: before + p * f.size, total }),
      onPart: (i) => hooks.onPart?.(f.media, i),
    });
    if (!res.ok) return res;
    if (res.kept) kept = true;
    before += f.size;
  }
  // A send whose files wait here hasn't gone: its ring doesn't fill before it shows the clock.
  if (!kept) report(1, undefined, { done: total, total });
  return { ok: true, meta: spec.meta, ...(spec.kind ? { kind: spec.kind } : {}) };
}

// A data: URL (a canvas picture, a cropped photo) as the Blob it stands for, so it can go up as binary.
export async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  return (await fetch(dataUrl)).blob();
}

// A canvas as a JPEG Blob.
export function canvasToJpeg(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("canvas"))), "image/jpeg", quality));
}
