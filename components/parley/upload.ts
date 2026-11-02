"use client";

import { failure, type Failure } from "@/lib/i18n/errors";
import { MAX_FILE_BYTES, PART_BYTES, SINGLE_FILE_BYTES, partCount, partKey, plainPartBytes, randomPrefix, sealPart } from "@/lib/e2e/chunks";
import { encryptFile, mediaKey, rememberMediaKey } from "@/lib/e2e/media";
import { finishMedia, startMedia } from "@/app/actions";
import { countSent } from "@/lib/usage";

// Uploads one file as binary, never as text. Three ways, by what the file is:
// - Not encrypted (profile photos, statuses): one request, PUT /media/<id>, up to 12 MB.
// - Encrypted, view once: one request, up to 12 MB, served whole and once (lib/server/view-once.ts).
// - Encrypted, anything else: in parts of 4 MiB (lib/e2e/chunks.ts, app/media/[id]/parts). The file is read and sealed a
//   part at a time and each part is sent as it's sealed. The server says which parts it already has, so an upload that
//   stopped (or a Retry of it) sends only what's missing. Each part sent is also kept on this device, sealed as it went.
// XMLHttpRequest rather than fetch, because only it reports how far a part has got. Resolves with the server's { ok } or
// its refusal; a dropped connection or a cancel resolves with errors.media.uploadFailed. Never rejects.
//
// Without a network, a chat message's file waits on this device instead (Without a network, in the README): every part is
// sealed here, exactly as it would go, and kept with the parts this device keeps of files it has (lib/media-cache.ts), its key
// marked as waiting so nothing takes it off (public/sw-core.js). The upload then resolves { ok: true, kept: true }, the
// message waits with its clock (components/parley/provider.tsx), and sendKept sends the kept parts once the network is back,
// after a reload too. Files up to 100 MB wait this way; a larger one, or a view once file, goes when the network is back
// while Parley stays open, as before.

export const MAX_UPLOAD_BYTES = MAX_FILE_BYTES;
// The largest file whose sealed parts the sender keeps on this device as they go up.
const KEEP_SENT_MAX = 100 * 1024 * 1024;
export const VIEW_ONCE_MAX_BYTES = SINGLE_FILE_BYTES;

type UploadResult = { ok: true; kept?: true } | Failure;

interface UploadOptions {
  onProgress?: (fraction: number) => void;
  signal?: AbortSignal;
  // Sends the file encrypted (lib/e2e/media.ts): the server keeps only ciphertext, and this browser keeps the key, which
  // the message carries to the people it is sent to. Message files use it; profile photos and statuses don't.
  encrypt?: boolean;
  // A view once file goes as one request, so it can be served whole, once.
  once?: boolean;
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
// a broadcast list, a status update or a profile photo, which can't wait, never does.
const keepers = new WeakSet<AbortSignal>();
export function keepWhileOffline(signal: AbortSignal): void {
  keepers.add(signal);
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

// The key record of a file in parts. An earlier try of this same file keeps its key, so the parts already sent still open;
// otherwise a new key is made, and kept before anything is sent.
async function keyFor(id: string, blob: Blob, size: number, parts: number): Promise<{ key: Uint8Array; prefix: Uint8Array }> {
  const old = await mediaKey(id);
  if (old?.format === 2 && old.size === size && old.parts === parts && old.prefix) return { key: old.key, prefix: old.prefix };
  const key = crypto.getRandomValues(new Uint8Array(32));
  const prefix = randomPrefix();
  await rememberMediaKey(id, { key, mime: blob.type || "application/octet-stream", format: 2, size, parts, prefix });
  return { key, prefix };
}

// Which parts the server has, from GET /media/<id>/parts.
async function partsOnServer(id: string): Promise<{ ok: true; have: number[] } | Failure> {
  try {
    const res = await fetch(`/media/${enc(id)}/parts`, { cache: "no-store", credentials: "same-origin" });
    const body = (await res.json()) as { ok?: boolean; have?: number[] };
    if (!res.ok || !body.ok) return failure("media.uploadFailed");
    return { ok: true, have: body.have ?? [] };
  } catch {
    return failure("media.uploadFailed");
  }
}

// A file in parts: started, each part sealed and sent in turn, then finished. The progress is the parts sent out of the
// parts in all, with the part on its way counted by its own bytes.
async function uploadParts(id: string, blob: Blob, opts: UploadOptions): Promise<UploadResult> {
  if (blob.size > MAX_FILE_BYTES) return failure("media.uploadTooBig", { mb: MAX_FILE_BYTES / 1024 / 1024 });
  if (blob.size === 0) return failure("media.uploadEmpty");
  const mayWait = !!opts.signal && keepers.has(opts.signal) && blob.size <= KEEP_SENT_MAX;
  if (mayWait && offline()) return keepToSend(id, blob, opts);
  const sent = await sendParts(id, blob, opts);
  // The network went on the way: what is left is sealed here and waits with the rest.
  if (!sent.ok && sent.code === "media.uploadFailed" && mayWait && offline() && !opts.signal?.aborted) return keepToSend(id, blob, opts);
  return sent;
}

async function sendParts(id: string, blob: Blob, opts: UploadOptions): Promise<UploadResult> {
  try {
    const size = blob.size;
    const parts = partCount(size);
    const { key, prefix } = await keyFor(id, blob, size, parts);
    const started = await startMedia(id, size);
    if (!started.ok) return started;
    const listed = await partsOnServer(id);
    if (!listed.ok) return listed;
    const have = new Set(listed.have);
    const aes = await partKey(key, "encrypt");
    opts.onProgress?.(have.size / parts);
    for (let i = 0; i < parts; i++) {
      if (opts.signal?.aborted) return failure("media.uploadFailed");
      if (have.has(i)) continue;
      // Only this part is read from the file, and only its bytes are sealed.
      const start = i * PART_BYTES;
      const plain = await blob.slice(start, start + plainPartBytes(size, i)).arrayBuffer();
      const sealed = await sealPart(aes, prefix, i, parts, size, plain);
      const res = await putBytes(`/media/${enc(id)}/parts/${i}`, sealed, "application/octet-stream", {
        signal: opts.signal,
        onProgress: (p) => opts.onProgress?.((i + p) / parts),
      });
      if (!res.ok) return res;
      // Kept on this device as sent (lib/media-cache.ts), so the sender's own copy never has to come back down. Waited
      // for, so it is there before the message shows the file from the server. The cache's code loads when something is
      // first sent, so opening the app doesn't carry it.
      // A very large file isn't copied: the device would hold it twice. Its own bubble reads it back from the server.
      if (size <= KEEP_SENT_MAX) await (await import("@/lib/media-cache")).keepSealedPart(id, i, sealed);
    }
    const done = await finishMedia(id);
    if (!done.ok) return done;
    opts.onProgress?.(1);
    return { ok: true };
  } catch {
    return failure("media.uploadFailed");
  }
}

function putBytes(url: string, body: Blob | Uint8Array<ArrayBuffer>, type: string, opts: { onProgress?: (fraction: number) => void; signal?: AbortSignal }): Promise<UploadResult> {
  return new Promise((resolve) => {
    if (opts.signal?.aborted) return resolve(failure("media.uploadFailed"));
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", type);
    xhr.responseType = "json";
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
        return resolve({ ok: true });
      }
      resolve(body && body.ok === false ? body : failure("media.uploadFailed"));
    };
    xhr.onerror = () => resolve(failure("media.uploadFailed"));
    xhr.onabort = () => resolve(failure("media.uploadFailed"));
    opts.signal?.addEventListener("abort", () => xhr.abort(), { once: true });
    xhr.send(body);
  });
}

// ----- Waiting on this device -----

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
      const plain = await blob.slice(start, start + plainPartBytes(size, i)).arrayBuffer();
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

// Sends a file that waited on this device: its kept parts as they were sealed, only those the server doesn't have yet, then
// finished as any upload is. Its key is no longer marked as waiting once the server has it. A file whose parts are no longer
// here (its site data cleared) can't go: errors.media.keptGone.
export async function sendKept(id: string, opts: { onProgress?: (fraction: number) => void; signal?: AbortSignal } = {}): Promise<UploadResult> {
  const record = await mediaKey(id).catch(() => undefined);
  if (!record || record.format !== 2 || !record.size || !record.parts) return failure("media.keptGone");
  const { size, parts } = record;
  try {
    if (opts.signal?.aborted) return failure("media.uploadFailed");
    const started = await startMedia(id, size);
    if (!started.ok) return started;
    const listed = await partsOnServer(id);
    if (!listed.ok) return listed;
    const have = new Set(listed.have);
    const kept = await import("@/lib/media-cache");
    opts.onProgress?.(have.size / parts);
    for (let i = 0; i < parts; i++) {
      if (opts.signal?.aborted) return failure("media.uploadFailed");
      if (have.has(i)) continue;
      const sealed = await kept.readKeptPart(id, i);
      if (!sealed) return failure("media.keptGone");
      const res = await putBytes(`/media/${enc(id)}/parts/${i}`, sealed, "application/octet-stream", {
        signal: opts.signal,
        onProgress: (p) => opts.onProgress?.((i + p) / parts),
      });
      if (!res.ok) return res;
    }
    const done = await finishMedia(id);
    if (!done.ok) return done;
    const sentRecord = { ...record };
    delete sentRecord.waiting;
    await rememberMediaKey(id, sentRecord);
    waitingHere.delete(id);
    opts.onProgress?.(1);
    return { ok: true };
  } catch {
    return failure("media.uploadFailed");
  }
}

// A data: URL (a canvas picture, a cropped photo) as the Blob it stands for, so it can go up as binary.
export async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  return (await fetch(dataUrl)).blob();
}

// A canvas as a JPEG Blob.
export function canvasToJpeg(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("canvas"))), "image/jpeg", quality));
}
