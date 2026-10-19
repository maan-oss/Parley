// The leak checks read everything the server keeps: every row of every table in the public schema, and every stored file
// (the blobs the database names, from PARLEY_BLOB_DIR, or the R2 bucket when PARLEY_BLOB_STORE=r2). Each row and each file
// is read on its own and checked on its own. The test database is shared by every run and its files are never removed, so
// joining the whole store into one string fails once it has grown past what a string can hold; that is never done here.
import fs from "node:fs";
import path from "node:path";
import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { withDb } from "./db.mjs";

const R2_MODE = (process.env.PARLEY_BLOB_STORE ?? "disk").trim().toLowerCase() === "r2";
const BLOB_ROOT = process.env.PARLEY_BLOB_DIR?.trim() || path.join(process.cwd(), "data", "blobs");
let s3;

// The bytes of one stored file, or null when it isn't there.
export async function blobBytes(key) {
  if (R2_MODE) {
    s3 ??= new S3Client({
      region: "auto",
      endpoint: process.env.R2_ENDPOINT,
      credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY },
    });
    try {
      const res = await s3.send(new GetObjectCommand({ Bucket: process.env.R2_BUCKET, Key: key }));
      return Buffer.from(await res.Body.transformToByteArray());
    } catch (err) {
      if (err.name === "NoSuchKey") return null;
      throw err;
    }
  }
  const file = path.join(BLOB_ROOT, key.slice(0, 2), key);
  return fs.existsSync(file) ? fs.readFileSync(file) : null;
}

// Every blob the database names: a whole file's key when it has no parts, and one key per part.
export async function blobKeys() {
  return withDb(async (db) =>
    (await db.all("SELECT id AS k FROM media WHERE NOT EXISTS (SELECT 1 FROM media_parts p WHERE p.media_id = media.id) UNION ALL SELECT media_id || '.' || idx AS k FROM media_parts")).map((r) => r.k),
  );
}

// Calls each(text) once for every stored row (as JSON, bytes shown by length) and once for every stored file (as latin1).
// The files are every stored file, unless a list of blob keys is given: then only those.
export async function forEachStored(each, blobKeyList) {
  const tables = await withDb(async (db) =>
    (await db.all("SELECT table_name AS name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE'")).map((r) => r.name),
  );
  for (const t of tables) {
    const rows = await withDb((db) => db.all(`SELECT * FROM "${t}"`));
    for (const row of rows) each(JSON.stringify(row, (_k, v) => (v instanceof Uint8Array ? `<bytes ${v.length}>` : v)));
  }
  for (const key of blobKeyList ?? (await blobKeys())) {
    const bytes = await blobBytes(key);
    if (bytes) each(bytes.toString("latin1"));
  }
}

// The needles that appear anywhere in storage (or in the given blobs only, when a list of blob keys is passed), as a set.
export async function storedFinds(needles, blobKeyList) {
  const found = new Set();
  await forEachStored((text) => {
    for (const n of needles) if (text.includes(n)) found.add(n);
  }, blobKeyList);
  return found;
}
