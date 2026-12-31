import { all, one, run, tx } from "./pg";
import { failure, type Failure } from "../i18n/errors";
import { MAX_FILE_BYTES, SEALED_PART_BYTES, SINGLE_FILE_BYTES, partCount, sealedPartBytes } from "../e2e/chunks";
import { blobKey, createBlob, deleteBlob, putBlob, readBlob } from "./blobs";
import { limitFromEnv } from "./security";
import { partHash } from "./file-supply";

// Uploaded files: photos, videos, voice notes and documents. The browser sends the bytes as they are, never as text.
// There are two ways in, and both keep their bytes in files (lib/server/blobs.ts), with the metadata in the database:
// - One request, PUT /media/<id>: one blob of up to 12 MB. View once files use it (they are served whole, once), and so
//   do the photos of profiles and statuses, which aren't encrypted.
// - Parts, PUT /media/<id>/parts/<n>: any other file up to 4 GB, sent in encrypted parts of 4 MiB (lib/e2e/chunks.ts).
//   It starts with startChunked (a server action) and is finished with finishChunked; a message can use it once it is.
//   Until then its owner can ask which parts are in (GET /media/<id>/parts), so a send that stopped carries on from the
//   next missing part, or cancel it (DELETE /media/<id>/parts), which clears its parts at once.
// The browser makes each id; a stored file belongs to the person who sent it, and nobody can replace it.
export const SINGLE_UPLOAD_BYTES = SINGLE_FILE_BYTES;
const MAX_UPLOAD_BYTES = MAX_FILE_BYTES;

// What one account may have on its way at once, and start in a day, as files in parts. A file is up to 4 GB, so the first
// leaves room for three full-size files going up together (or paused), and the second for a long day of large files, while
// no one account can fill the server's disk. A finished file stops counting as on its way. One that is cancelled, or
// cleared as stale, stops counting for the day as well, since its parts are gone.
const GB = 1024 * 1024 * 1024;
const DAY_MS = 24 * 60 * 60_000;
const PENDING_GB = limitFromEnv("PARLEY_UPLOAD_PENDING_GB", 12);
const DAILY_GB = limitFromEnv("PARLEY_UPLOAD_DAILY_GB", 64);

// Browsers add parameters to some types (audio/webm;codecs=opus), so only the base type is checked and kept.
// application/octet-stream is an encrypted file (lib/e2e/media.ts): the server stores its bytes without looking.
const MEDIA_TYPE = /^(image\/(png|jpeg|gif|webp|heic)|video\/(mp4|webm|quicktime)|audio\/(webm|ogg|mp4|mpeg|wav|aac)|application\/pdf|text\/plain|application\/(zip|msword|octet-stream|vnd\.openxmlformats-officedocument\.[\w.+-]+))$/;
const ID = /^[A-Za-z0-9_-]{8,64}$/;

export type Outcome<T extends object = object> = ({ ok: true } & T) | Failure;

export function uploadType(raw: string | null | undefined): string | null {
  const base = (raw ?? "").split(";")[0].trim().toLowerCase();
  return MEDIA_TYPE.test(base) ? base : null;
}

export function validUploadId(id: unknown): id is string {
  return typeof id === "string" && ID.test(id);
}

// A request from Parley's own pages: one from another site is refused, and so is one from a page with no address of its own (a
// website open in the Parley browser's frame). The apps send no Origin, and are let through. The browser's own word for where a
// request came from is asked too, where it gives one.
export function fromOwnPage(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (/^(cross-site|same-site)$/.test(request.headers.get("sec-fetch-site") ?? "")) return false;
  if (origin === "null") return false;
  if (!origin) return true;
  const host = (request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "").split(",")[0].trim();
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function tooBig(limit: number): Failure {
  // In GB from a gigabyte up ("Files up to 4 GB."), in MB under it ("That file is over 12 MB.").
  return limit >= GB ? failure("media.fileOverLimit", { gb: limit / GB }) : failure("media.uploadTooBig", { mb: limit / 1024 / 1024 });
}

// Reads a request body up to the limit. Stops reading, and says so, as soon as it runs over.
export async function readCapped(body: ReadableStream<Uint8Array> | null, limit = SINGLE_UPLOAD_BYTES): Promise<Uint8Array | "too-big"> {
  if (!body) return new Uint8Array(0);
  const reader = body.getReader();
  const parts: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel().catch(() => {});
      return "too-big";
    }
    parts.push(value);
  }
  const out = new Uint8Array(size);
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.byteLength;
  }
  return out;
}

// Reads exactly `size` bytes of a request body into a buffer of that size. Gives up (null) at the first byte over it,
// or if the body ends short, so a part is never read past its length.
export async function readExact(body: ReadableStream<Uint8Array> | null, size: number): Promise<Uint8Array | null> {
  const out = new Uint8Array(size);
  if (!body) return size === 0 ? out : null;
  const reader = body.getReader();
  let at = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (at + value.byteLength > size) {
      await reader.cancel().catch(() => {});
      return null;
    }
    out.set(value, at);
    at += value.byteLength;
  }
  return at === size ? out : null;
}

// Keeps one uploaded file in one request. A stored file is never replaced: an id already holding a file is accepted
// only when the same bytes come again (a retry), and refused otherwise, so a message that has the file keeps its contents.
export async function storeUpload(owner: string, id: string, type: string, data: Uint8Array): Promise<{ ok: true } | Failure> {
  if (!validUploadId(id)) return failure("media.fileType");
  if (data.byteLength === 0) return failure("media.uploadEmpty");
  if (data.byteLength > SINGLE_UPLOAD_BYTES) return tooBig(SINGLE_UPLOAD_BYTES);
  // Looking for the id and storing the file are one write, so two requests with the same id can't both store it.
  return tx<{ ok: true } | Failure>(async () => {
    if (await chunkedFile(id)) return failure("media.fileType");
    const existing = await one<{ owner_id: string; mime: string; size: number }>("SELECT owner_id, mime, size FROM media WHERE id = ?", [id]);
    if (existing) {
      const same = existing.owner_id === owner && existing.mime === type && existing.size === data.byteLength && sameBytes(await readBlob(blobKey(id)), data);
      return same ? { ok: true } : failure("media.fileType");
    }
    // The bytes are written once, before their row. If a try that did not finish left the same bytes behind, they are
    // kept; any other bytes under this id are refused.
    if (!(await createBlob(blobKey(id), data))) {
      if (!sameBytes(await readBlob(blobKey(id)), data)) return failure("media.fileType");
    }
    await run("INSERT INTO media (id, owner_id, mime, size, created_at) VALUES (?, ?, ?, ?, ?)", [id, owner, type, data.byteLength, Date.now()]);
    return { ok: true };
  });
}

function sameBytes(a: Uint8Array | null, b: Uint8Array): boolean {
  if (!a || a.byteLength !== b.byteLength) return false;
  for (let i = 0; i < a.byteLength; i++) if (a[i] !== b[i]) return false;
  return true;
}

// Deletes a file: its row first (which takes its part records with it), then its bytes, so no row is left pointing at
// bytes that are already gone. Bytes left behind by a crash are harmless and are not read again.
export async function removeMedia(id: string): Promise<void> {
  const chunks = await chunkedFile(id);
  await run("DELETE FROM media WHERE id = ?", [id]);
  if (chunks) for (let i = 0; i < chunks.parts; i++) await deleteBlob(blobKey(id, i));
  await deleteBlob(blobKey(id));
}

// ----- Files in parts (lib/e2e/chunks.ts) -----

// An upload whose parts have gone quiet for this long is abandoned, and its parts are cleared. A browser that comes back
// starts the file again (startChunked keeps nothing that is gone) and sends its parts once more.
const STALE_UPLOAD_MS = Number(process.env.PARLEY_STALE_UPLOAD_MS) || DAY_MS;

export interface ChunkedFile {
  owner_id: string;
  size: number;
  parts: number;
  complete: number;
  // When its bytes left the server (lib/server/file-supply.ts), or null while they are here.
  gone_at: number | null;
}

// The metadata of a file in parts, or undefined for a single upload (or no file at all).
export async function chunkedFile(id: string): Promise<ChunkedFile | undefined> {
  return await one<ChunkedFile>("SELECT c.owner_id, c.size, c.parts, c.complete, m.gone_at FROM media_chunks c JOIN media m ON m.id = c.media_id WHERE c.media_id = ?", [id]);
}

// Starts a file in parts: its media row (its bytes are in the parts) and the number of parts it takes. Starting it
// again, by the same person with the same size, is fine: the parts already received stay, and the browser sends the rest.
export async function startChunked(owner: string, id: string, size: number, purpose?: "message"): Promise<Outcome<{ parts: number }>> {
  if (!validUploadId(id)) return failure("media.fileType");
  if (!Number.isSafeInteger(size) || size < 0) return failure("media.fileType");
  if (size === 0) return failure("media.uploadEmpty");
  if (size > MAX_UPLOAD_BYTES) return tooBig(MAX_UPLOAD_BYTES);
  const parts = partCount(size);
  // Checking for an existing file and writing the new one are one write, so two starts with one id can't both win.
  return tx<Outcome<{ parts: number }>>(async () => {
    const existing = await chunkedFile(id);
    if (existing) return existing.owner_id === owner && existing.size === size ? { ok: true, parts } : failure("media.fileType");
    if (await one("SELECT 1 FROM media WHERE id = ?", [id])) return failure("media.fileType");
    const now = Date.now();
    // The SUM of a BIGINT is a NUMERIC, which the driver hands back as text, so it is cast back to read as a number.
    const sum = async (where: string, args: unknown[]) => (await one<{ n: number }>(`SELECT CAST(COALESCE(SUM(size), 0) AS BIGINT) AS n FROM media_chunks WHERE ${where}`, args))?.n ?? 0;
    if ((await sum("owner_id = ? AND complete = 0", [owner])) + size > PENDING_GB * GB) return failure("media.uploadsPending", { gb: PENDING_GB });
    if ((await sum("owner_id = ? AND created_at > ?", [owner, now - DAY_MS])) + size > DAILY_GB * GB) return failure("media.uploadDailyLimit", { gb: DAILY_GB });
    // A message's file may leave the server after a time and come back from a device (lib/server/file-supply.ts); others never do.
    await run("INSERT INTO media (id, owner_id, mime, size, created_at, purpose) VALUES (?, ?, 'application/octet-stream', 0, ?, ?)", [id, owner, now, purpose === "message" ? "message" : null]);
    await run("INSERT INTO media_chunks (media_id, owner_id, format, size, parts, complete, created_at, touched_at) VALUES (?, ?, 2, ?, ?, 0, ?, ?)", [id, owner, size, parts, now, now]);
    return { ok: true, parts };
  });
}

// The parts a file has received so far, and how many it takes. Only its owner may ask. An unfinished file also says until
// when the server keeps what it has (a day after its last part, STALE_UPLOAD_MS); a finished one says it is finished.
export async function listParts(owner: string, id: string): Promise<Outcome<{ parts: number; have: number[]; complete: boolean; keptUntil: number | null }>> {
  const file = await one<ChunkedFile & { touched_at: number }>("SELECT owner_id, size, parts, complete, touched_at FROM media_chunks WHERE media_id = ?", [id]);
  if (!file || file.owner_id !== owner) return failure("media.fileType");
  const rows = await all<{ idx: number }>("SELECT idx FROM media_parts WHERE media_id = ? ORDER BY idx", [id]);
  const complete = !!file.complete;
  return { ok: true, parts: file.parts, have: rows.map((r) => r.idx), complete, keptUntil: complete ? null : file.touched_at + STALE_UPLOAD_MS };
}

// Cancels a file that hasn't finished: it goes with its parts at once, rather than after a day. A finished file is left
// alone, since a message may already carry it. A file that isn't there any more (cleared as stale, or cancelled before) is
// fine: there is nothing left to clear.
export async function cancelChunked(owner: string, id: string): Promise<Outcome> {
  const file = await chunkedFile(id);
  if (!file) return { ok: true };
  if (file.owner_id !== owner) return failure("media.fileType");
  if (file.complete) return failure("media.uploadFinished");
  await removeMedia(id);
  return { ok: true };
}

// The stored length a part must have, checked before its bytes are read.
export async function partBytes(owner: string, id: string, idx: number): Promise<Outcome<{ bytes: number }>> {
  const file = await chunkedFile(id);
  if (!file || file.owner_id !== owner) return failure("media.fileType");
  if (file.complete) return failure("media.uploadFinished");
  if (!Number.isSafeInteger(idx) || idx < 0 || idx >= file.parts) return failure("media.fileType");
  return { ok: true, bytes: sealedPartBytes(file.size, idx) };
}

// Stores one part, replacing an earlier try of it. The length has to be the part's exact stored length. `finish`: the part
// that completes the file also finishes it (finishChunked's check, in the same write), so the browser doesn't have to ask
// again; `complete` says it did. A part sent ahead (a photo going up while it is still in the editor) doesn't finish it.
export async function storePart(owner: string, id: string, idx: number, data: Uint8Array, finish = false): Promise<Outcome<{ complete?: true }>> {
  // Checking the file (not finished, this part's length) and writing the part are one write, so a part can't land after
  // the file is finished.
  return tx<Outcome<{ complete?: true }>>(async () => {
    const want = await partBytes(owner, id, idx);
    if (!want.ok) return want;
    if (data.byteLength !== want.bytes) return failure("media.partWrongSize");
    await putBlob(blobKey(id, idx), data);
    // Its hash is kept, so a part sent back later from a device is checked against it (lib/server/file-supply.ts).
    await run(
      "INSERT INTO media_parts (media_id, idx, size, sha256) VALUES (?, ?, ?, ?) ON CONFLICT (media_id, idx) DO UPDATE SET size = EXCLUDED.size, sha256 = EXCLUDED.sha256",
      [id, idx, data.byteLength, partHash(data)],
    );
    await run("UPDATE media_chunks SET touched_at = ? WHERE media_id = ?", [Date.now(), id]);
    if (finish && (await allPartsIn(id))) {
      await run("UPDATE media_chunks SET complete = 1 WHERE media_id = ?", [id]);
      return { ok: true, complete: true };
    }
    return { ok: true };
  });
}

// Whether every part of a file in parts is on the server. Inside a write that holds the file.
async function allPartsIn(id: string): Promise<boolean> {
  const file = await one<{ parts: number }>("SELECT parts FROM media_chunks WHERE media_id = ?", [id]);
  const { n } = (await one<{ n: number }>("SELECT COUNT(*) AS n FROM media_parts WHERE media_id = ?", [id])) as { n: number };
  return !!file && n === file.parts;
}

// Starts a file in parts (or finds it started) and says what the server has of it, in one go: startChunked, then listParts.
// `finish`: a file whose parts are all in already (they went up ahead) is finished here too.
export async function startAndList(owner: string, id: string, size: number, purpose?: "message", finish = false): Promise<Outcome<{ parts: number; have: number[]; complete: boolean }>> {
  const started = await startChunked(owner, id, size, purpose);
  if (!started.ok) return started;
  const listed = await listParts(owner, id);
  if (!listed.ok) return listed;
  if (finish && !listed.complete && listed.have.length === listed.parts) {
    const done = await finishChunked(owner, id);
    if (!done.ok) return done;
    return { ok: true, parts: listed.parts, have: listed.have, complete: true };
  }
  return { ok: true, parts: listed.parts, have: listed.have, complete: listed.complete };
}


// Clears the abandoned uploads (the media row goes, and its parts and chunk record with it). Only unfinished files are
// touched. Returns how many were cleared.
export async function sweepStaleUploads(now = Date.now()): Promise<number> {
  const stale = await all<{ media_id: string }>("SELECT media_id FROM media_chunks WHERE complete = 0 AND touched_at < ?", [now - STALE_UPLOAD_MS]);
  for (const { media_id } of stale) await removeMedia(media_id);
  return stale.length;
}

// Marks a file finished once every part is in. A message can only use a finished file (mediaUnusable).
export async function finishChunked(owner: string, id: string): Promise<Outcome> {
  // Counting the parts and marking the file finished are one write, so a part can't go missing after the mark.
  return tx<Outcome>(async () => {
    const file = await chunkedFile(id);
    if (!file || file.owner_id !== owner) return failure("media.fileType");
    if (file.complete) return { ok: true };
    const { n } = (await one<{ n: number }>("SELECT COUNT(*) AS n FROM media_parts WHERE media_id = ?", [id])) as { n: number };
    if (n !== file.parts) return failure("media.uploadIncomplete");
    await run("UPDATE media_chunks SET complete = 1 WHERE media_id = ?", [id]);
    return { ok: true };
  });
}

// Why a message can't use this file yet, or null when it can. A file in parts must be finished, and a view once file
// must be a single upload (view once files are served whole, once).
export async function mediaUnusable(id: string, viewOnce: boolean): Promise<Failure | null> {
  const file = await chunkedFile(id);
  if (!file) return null;
  if (viewOnce) return failure("media.viewOnceTooBig", { mb: SINGLE_UPLOAD_BYTES / 1024 / 1024 });
  return file.complete ? null : failure("media.uploadIncomplete");
}

// The stored bytes of a file in parts, from byte start to byte end (inclusive). One part is read at a time, so a
// whole file is never held in memory. Each part is read from its file as the stream pulls it.
export function streamSealed(id: string, start: number, end: number): ReadableStream<Uint8Array> {
  let at = start;
  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      if (at > end) return controller.close();
      const idx = Math.floor(at / SEALED_PART_BYTES);
      const data = await readBlob(blobKey(id, idx));
      if (!data) return controller.error(new Error(`part ${idx} of ${id} is missing`));
      const first = idx * SEALED_PART_BYTES;
      const last = Math.min(end, first + data.byteLength - 1);
      controller.enqueue(data.subarray(at - first, last - first + 1));
      at = last + 1;
    },
  });
}
