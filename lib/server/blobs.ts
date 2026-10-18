import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { all, run } from "./pg";

// The bytes of uploaded files. The database keeps the metadata (owner, type, size, which parts exist), never the bytes,
// so photos and video don't swell the tables that every message, read and sign-in depends on.
//
// Where the bytes go is PARLEY_BLOB_STORE:
// - "disk" (the default): one file per blob under PARLEY_BLOB_DIR (default ./data/blobs). A write goes to a temporary
//   file that is synced first, then renamed (or linked, for create-only writes) into place, so a half-written file is
//   never visible. Fine for one machine and local development.
// - "r2": one object per blob in the Cloudflare R2 bucket named by R2_BUCKET (R2_ENDPOINT and the R2 keys). Any number of
//   machines can share it, it is durable without a volume, and it charges nothing for downloads. A create-only write is
//   a conditional PUT, which R2 refuses when the key already exists (checked against the real bucket).
//
// Keys: a media id for a whole file, and "<id>.<n>" for part n of a file in parts.

const setting = (process.env.PARLEY_BLOB_STORE ?? "disk").trim().toLowerCase();
if (setting !== "disk" && setting !== "r2") throw new Error(`PARLEY_BLOB_STORE must be "disk" or "r2", not "${setting}"`);
const BACKEND: "disk" | "r2" = setting;

const ROOT = process.env.PARLEY_BLOB_DIR?.trim() || path.join(process.cwd(), "data", "blobs");
const KEY = /^[A-Za-z0-9_-]{8,64}(\.[0-9]{1,9})?$/;

export function blobKey(id: string, part?: number): string {
  return part === undefined ? id : `${id}.${part}`;
}

// Every key goes through here first, on both backends, so nothing outside the key format can name a file or an object.
function checkKey(key: string): void {
  if (!KEY.test(key)) throw new Error("invalid blob key");
}

function locate(key: string): string {
  checkKey(key);
  // Spread the files over 4096 folders, so no single folder holds millions of entries. The key was checked above, and
  // ROOT comes from the server's own setting, so this path can't leave the blob folder. The comment stops the bundler
  // from tracing the whole project because of a path it can't see statically.
  return path.join(/*turbopackIgnore: true*/ ROOT, key.slice(0, 2), key);
}

// ---- R2 -------------------------------------------------------------------------------------------------------------

type R2 = { client: S3Client; bucket: string };
function r2(): R2 {
  const g = globalThis as typeof globalThis & { __parleyR2?: R2 };
  if (!g.__parleyR2) {
    const need = (name: string) => {
      const value = process.env[name]?.trim();
      if (!value) throw new Error(`${name} is not set (PARLEY_BLOB_STORE=r2 needs it)`);
      return value;
    };
    g.__parleyR2 = {
      bucket: need("R2_BUCKET"),
      client: new S3Client({
        region: "auto",
        endpoint: need("R2_ENDPOINT"),
        credentials: { accessKeyId: need("R2_ACCESS_KEY_ID"), secretAccessKey: need("R2_SECRET_ACCESS_KEY") },
      }),
    };
  }
  return g.__parleyR2;
}

function httpStatus(err: unknown): number | undefined {
  return (err as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode;
}

// Writes an object. With onlyIfAbsent, R2 refuses (412) when the key already holds an object, and this returns false.
async function r2Put(key: string, data: Uint8Array, onlyIfAbsent: boolean): Promise<boolean> {
  checkKey(key);
  const { client, bucket } = r2();
  try {
    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: data,
        ContentLength: data.byteLength,
        ContentType: "application/octet-stream",
        ...(onlyIfAbsent ? { IfNoneMatch: "*" } : {}),
      }),
    );
    return true;
  } catch (err) {
    if (onlyIfAbsent && httpStatus(err) === 412) return false;
    throw err;
  }
}

// Reads a whole object, or one byte range of it (inclusive), or null when there is none.
async function r2Get(key: string, range?: { start: number; end: number }): Promise<Uint8Array | null> {
  checkKey(key);
  const { client, bucket } = r2();
  try {
    const res = await client.send(
      new GetObjectCommand({ Bucket: bucket, Key: key, Range: range ? `bytes=${range.start}-${range.end}` : undefined }),
    );
    if (!res.Body) return new Uint8Array(0);
    return await res.Body.transformToByteArray();
  } catch (err) {
    if (httpStatus(err) === 404 || (err as { name?: string }).name === "NoSuchKey") return null;
    throw err;
  }
}

// ---- Disk -----------------------------------------------------------------------------------------------------------

// Writes the bytes to a new temporary file next to the target, and syncs them to disk.
async function writeTemp(target: string, data: Uint8Array): Promise<string> {
  await fs.mkdir(path.dirname(target), { recursive: true });
  const tmp = `${target}.${randomUUID()}.tmp`;
  const handle = await fs.open(tmp, "wx");
  try {
    await handle.writeFile(data);
    await handle.sync();
  } finally {
    await handle.close();
  }
  return tmp;
}

async function diskPut(key: string, data: Uint8Array): Promise<void> {
  const target = locate(key);
  const tmp = await writeTemp(target, data);
  try {
    await fs.rename(tmp, target);
  } catch (err) {
    await fs.rm(tmp, { force: true });
    throw err;
  }
}

async function diskCreate(key: string, data: Uint8Array): Promise<boolean> {
  const target = locate(key);
  const tmp = await writeTemp(target, data);
  try {
    await fs.link(tmp, target);
    return true;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "EEXIST") return false;
    throw err;
  } finally {
    await fs.rm(tmp, { force: true });
  }
}

async function diskRead(key: string): Promise<Uint8Array | null> {
  try {
    return new Uint8Array(await fs.readFile(/*turbopackIgnore: true*/ locate(key)));
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw err;
  }
}

async function diskReadRange(key: string, start: number, end: number): Promise<Uint8Array | null> {
  let handle: fs.FileHandle;
  try {
    handle = await fs.open(/*turbopackIgnore: true*/ locate(key), "r");
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw err;
  }
  try {
    const length = end - start + 1;
    const out = new Uint8Array(length);
    let read = 0;
    while (read < length) {
      const { bytesRead } = await handle.read(out, read, length - read, start + read);
      if (bytesRead === 0) break;
      read += bytesRead;
    }
    return read === length ? out : out.subarray(0, read);
  } finally {
    await handle.close();
  }
}

// ---- Public ---------------------------------------------------------------------------------------------------------

// Stores the bytes under the key, replacing whatever was there (used for parts, which may be sent again).
export async function putBlob(key: string, data: Uint8Array): Promise<void> {
  if (BACKEND === "r2") {
    await r2Put(key, data, false);
    return;
  }
  await diskPut(key, data);
}

// Stores the bytes only if nothing is stored under the key yet. False when something already is, and then nothing changes.
export async function createBlob(key: string, data: Uint8Array): Promise<boolean> {
  if (BACKEND === "r2") return r2Put(key, data, true);
  return diskCreate(key, data);
}

// The whole of a stored blob, or null when there is none.
export async function readBlob(key: string): Promise<Uint8Array | null> {
  if (BACKEND === "r2") return r2Get(key);
  return diskRead(key);
}

// The bytes from start to end (inclusive) of a stored blob, or null when there is none.
export async function readBlobRange(key: string, start: number, end: number): Promise<Uint8Array | null> {
  if (BACKEND === "r2") return r2Get(key, { start, end });
  return diskReadRange(key, start, end);
}

// Removes a blob. Removing one that is already gone is not an error.
export async function deleteBlob(key: string): Promise<void> {
  if (BACKEND === "r2") {
    checkKey(key);
    const { client, bucket } = r2();
    await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
    return;
  }
  await fs.rm(locate(key), { force: true });
}

// Moves bytes an older database kept in its own rows out to the blob store, a few rows at a time, and clears them from
// the rows. A row is cleared only after its blob is written, so an interrupted run loses nothing and the next start
// finishes it.
export async function moveLegacyMedia(): Promise<number> {
  let moved = 0;
  for (;;) {
    const rows = await all<{ id: string; data: Uint8Array }>("SELECT id, data FROM media WHERE data IS NOT NULL LIMIT 25");
    if (rows.length === 0) break;
    for (const row of rows) {
      if (row.data.byteLength > 0) await putBlob(blobKey(row.id), row.data);
      await run("UPDATE media SET size = ?, data = NULL WHERE id = ?", [row.data.byteLength, row.id]);
      moved++;
    }
  }
  for (;;) {
    const rows = await all<{ media_id: string; idx: number; data: Uint8Array }>("SELECT media_id, idx, data FROM media_parts WHERE data IS NOT NULL LIMIT 25");
    if (rows.length === 0) break;
    for (const row of rows) {
      await putBlob(blobKey(row.media_id, Number(row.idx)), row.data);
      await run("UPDATE media_parts SET size = ?, data = NULL WHERE media_id = ? AND idx = ?", [row.data.byteLength, row.media_id, row.idx]);
      moved++;
    }
  }
  return moved;
}
