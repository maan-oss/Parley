// The cold bucket (lib/server/blobs.ts, lib/server/cold-media.ts), against an S3 stand-in. Four files: one uploaded 40
// days ago and never read since, one in three parts just as old, one as old but read yesterday, and one in parts that never
// finished uploading. The sweep moves the first two to the cold bucket (written there, then taken out of the main one) and
// leaves the others; every byte of the moved files still reads the same, whole or in a range; a read is noted at most once
// a day; and a delete takes a file out of the cold bucket too. Needs DATABASE_URL and an S3-compatible endpoint in
// S3_TEST_ENDPOINT (e.g. `moto_server -p 9000`, then S3_TEST_ENDPOINT=http://127.0.0.1:9000); without one it is skipped.
import { randomBytes, randomUUID } from "node:crypto";
import { createJiti } from "jiti";
import { CreateBucketCommand, GetObjectCommand, HeadObjectCommand, S3Client } from "@aws-sdk/client-s3";

const ENDPOINT = process.env.S3_TEST_ENDPOINT?.trim();
if (!ENDPOINT) {
  console.log("SKIP cold-media: set S3_TEST_ENDPOINT to an S3 stand-in");
  process.exit(0);
}
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL must be set");
const HOT = `hot-${randomUUID().slice(0, 8)}`;
const COLD = `cold-${randomUUID().slice(0, 8)}`;
Object.assign(process.env, {
  PARLEY_BLOB_STORE: "r2",
  R2_BUCKET: HOT,
  R2_ENDPOINT: ENDPOINT,
  R2_ACCESS_KEY_ID: "test",
  R2_SECRET_ACCESS_KEY: "test",
  COLD_BUCKET: COLD,
  COLD_ENDPOINT: ENDPOINT,
  COLD_REGION: "us-east-1",
  COLD_ACCESS_KEY_ID: "test",
  COLD_SECRET_ACCESS_KEY: "test",
  PARLEY_S3_PATH_STYLE: "1",
});

const s3 = new S3Client({ region: "us-east-1", endpoint: ENDPOINT, forcePathStyle: true, credentials: { accessKeyId: "test", secretAccessKey: "test" } });
await s3.send(new CreateBucketCommand({ Bucket: HOT }));
await s3.send(new CreateBucketCommand({ Bucket: COLD }));

const jiti = createJiti(import.meta.url);
const pg = await jiti.import("../lib/server/pg.ts");
const db = await jiti.import("../lib/server/db.ts");
const blobs = await jiti.import("../lib/server/blobs.ts");
const coldMedia = await jiti.import("../lib/server/cold-media.ts");
await db.migrate();

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const has = async (bucket, key) => {
  try {
    await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
    return true;
  } catch {
    return false;
  }
};
const same = (a, b) => !!a && !!b && a.byteLength === b.byteLength && Buffer.from(a).equals(Buffer.from(b));
const DAY = 24 * 60 * 60_000;
const now = Date.now();
const OWNER = `u_cold_${randomUUID().slice(0, 8)}`;
const newId = () => randomBytes(16).toString("base64url");

const whole = { id: newId(), bytes: randomBytes(5000) };
const parted = { id: newId(), parts: [randomBytes(3000), randomBytes(3000), randomBytes(1200)] };
const readLately = { id: newId(), bytes: randomBytes(800) };
const unfinished = { id: newId(), parts: [randomBytes(900), randomBytes(900)] };
const ids = [whole.id, parted.id, readLately.id, unfinished.id];

try {
  const media = (id, size, extra = {}) =>
    pg.run("INSERT INTO media (id, owner_id, mime, data, created_at, size, read_at) VALUES (?, ?, 'image/jpeg', NULL, ?, ?, ?)", [id, OWNER, now - 40 * DAY, size, extra.readAt ?? null]);
  await media(whole.id, whole.bytes.byteLength);
  await blobs.putBlob(blobs.blobKey(whole.id), whole.bytes);
  await media(parted.id, 7200);
  await pg.run("INSERT INTO media_chunks (media_id, owner_id, format, size, parts, complete, created_at) VALUES (?, ?, 2, 7200, 3, 1, ?)", [parted.id, OWNER, now - 40 * DAY]);
  for (const [i, part] of parted.parts.entries()) await blobs.putBlob(blobs.blobKey(parted.id, i), part);
  await media(readLately.id, readLately.bytes.byteLength, { readAt: now - DAY });
  await blobs.putBlob(blobs.blobKey(readLately.id), readLately.bytes);
  await media(unfinished.id, 1800);
  await pg.run("INSERT INTO media_chunks (media_id, owner_id, format, size, parts, complete, created_at) VALUES (?, ?, 2, 1800, 2, 0, ?)", [unfinished.id, OWNER, now - 40 * DAY]);
  for (const [i, part] of unfinished.parts.entries()) await blobs.putBlob(blobs.blobKey(unfinished.id, i), part);

  log(blobs.hasColdStore(), "the cold bucket is set up from COLD_*");
  const moved = await coldMedia.moveColdMedia(now, 15_000);
  log(moved >= 2, "the sweep moves the old files", `moved ${moved}`);

  const flags = Object.fromEntries((await pg.all("SELECT id, cold FROM media WHERE owner_id = ?", [OWNER])).map((r) => [r.id, r.cold]));
  log(flags[whole.id] === true && flags[parted.id] === true, "both are marked cold");
  log(flags[readLately.id] === false, "a file read yesterday stays");
  log(flags[unfinished.id] === false, "a file still uploading stays");

  const wholeKey = blobs.blobKey(whole.id);
  log(!(await has(HOT, wholeKey)) && (await has(COLD, wholeKey)), "the whole file is in the cold bucket and out of the main one");
  const partsOk = await Promise.all(parted.parts.map(async (_, i) => !(await has(HOT, blobs.blobKey(parted.id, i))) && (await has(COLD, blobs.blobKey(parted.id, i)))));
  log(partsOk.every(Boolean), "so is every part of the file in parts");
  log(await has(HOT, blobs.blobKey(readLately.id)), "the file read yesterday is still in the main bucket");

  log(same(await blobs.readBlob(wholeKey), whole.bytes), "the moved file reads the same");
  log(same(await blobs.readBlobRange(wholeKey, 100, 1099), whole.bytes.subarray(100, 1100)), "and a byte range of it too");
  const partReads = await Promise.all(parted.parts.map(async (part, i) => same(await blobs.readBlob(blobs.blobKey(parted.id, i)), part)));
  log(partReads.every(Boolean), "every moved part reads the same");
  const coldBody = await (await s3.send(new GetObjectCommand({ Bucket: COLD, Key: wholeKey }))).Body.transformToByteArray();
  log(same(coldBody, whole.bytes), "the cold copy is the bytes as stored (still sealed by the browser, never opened here)");

  log((await coldMedia.moveColdMedia(now, 15_000)) === 0 || !(await has(HOT, wholeKey)), "a second sweep has nothing more of these to move");

  await coldMedia.noteRead(whole.id, now);
  const first = (await pg.one("SELECT read_at FROM media WHERE id = ?", [whole.id])).read_at;
  await coldMedia.noteRead(whole.id, now + 60_000);
  const second = (await pg.one("SELECT read_at FROM media WHERE id = ?", [whole.id])).read_at;
  log(Number(first) === now && Number(second) === now, "a read is noted, and only once a day");

  await blobs.deleteBlob(wholeKey);
  log(!(await has(COLD, wholeKey)) && (await blobs.readBlob(wholeKey)) === null, "deleting a file takes it out of the cold bucket too");
} catch (err) {
  log(false, "stopped", String(err?.stack ?? err).split("\n").slice(0, 3).join(" | ").slice(0, 400));
} finally {
  for (const id of ids) {
    for (let i = 0; i < 3; i++) await blobs.deleteBlob(blobs.blobKey(id, i)).catch(() => {});
    await blobs.deleteBlob(blobs.blobKey(id)).catch(() => {});
  }
  await pg.run("DELETE FROM media WHERE owner_id = ?", [OWNER]).catch(() => {});
  await pg.close();
}
console.log(failures ? `${failures} FAILED` : "ALL PASS");
process.exit(failures ? 1 : 0);
