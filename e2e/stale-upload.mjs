// Abandoned uploads. A file in parts whose parts have gone quiet for a day is cleared by the server's sweep, which runs
// every 30 seconds: its media row, chunk record and parts all go. A file still receiving parts, and a finished file, are
// kept. The three rows are planted straight in the database, so this needs only DATABASE_URL and a
// running server. It takes up to about a minute, because it waits for the sweep.
import { randomUUID } from "node:crypto";
import { DB_URL, withDb } from "./support/db.mjs";

if (!DB_URL) throw new Error("DATABASE_URL must be set, to plant the uploads");
const DAY = 24 * 60 * 60_000;
const OWNER = `stale-owner-${randomUUID()}`;
const STALE = randomUUID();
const FRESH = randomUUID();
const DONE = randomUUID();
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

await withDb(async (db) => {
  // A file in one part of ten bytes. complete: 1 for a finished file. touched: when its last part arrived.
  async function plant(id, complete, touched) {
    await db.run("INSERT INTO media (id, owner_id, mime, data, created_at) VALUES (?, ?, 'application/octet-stream', ?, ?)", id, OWNER, new Uint8Array(0), touched);
    await db.run(
      "INSERT INTO media_chunks (media_id, owner_id, format, size, parts, complete, created_at, touched_at) VALUES (?, ?, 2, 10, 1, ?, ?, ?)",
      id, OWNER, complete, touched, touched,
    );
    await db.run("INSERT INTO media_parts (media_id, idx, data) VALUES (?, 0, ?)", id, new Uint8Array(10));
  }
  async function rowsFor(id) {
    const count = async (sql) => (await db.one(sql, id)).n;
    return {
      media: await count("SELECT COUNT(*) AS n FROM media WHERE id = ?"),
      chunks: await count("SELECT COUNT(*) AS n FROM media_chunks WHERE media_id = ?"),
      parts: await count("SELECT COUNT(*) AS n FROM media_parts WHERE media_id = ?"),
    };
  }
  const whole = (r) => r.media === 1 && r.chunks === 1 && r.parts === 1;
  const gone = (r) => r.media === 0 && r.chunks === 0 && r.parts === 0;

  try {
    const now = Date.now();
    await plant(STALE, 0, now - 2 * DAY);
    await plant(FRESH, 0, now);
    await plant(DONE, 1, now - 2 * DAY);
    const deadline = Date.now() + 75_000;
    while (Date.now() < deadline && !gone(await rowsFor(STALE))) await new Promise((r) => setTimeout(r, 2000));

    const stale = await rowsFor(STALE);
    log(gone(stale), "an upload quiet for a day is cleared, with its parts and record", JSON.stringify(stale));
    const fresh = await rowsFor(FRESH);
    log(whole(fresh), "an upload still receiving parts is kept", JSON.stringify(fresh));
    const done = await rowsFor(DONE);
    log(whole(done), "a finished file is kept, even when it is old", JSON.stringify(done));
  } catch (err) {
    log(false, "stopped", String(err.message).split("\n")[0].slice(0, 300));
  } finally {
    await db.run("DELETE FROM media WHERE owner_id = ?", OWNER);
    await db.run("DELETE FROM media WHERE id IN (?, ?)", FRESH, DONE);
  }
});
console.log(failed ? `${failed} FAILED` : "ALL PASS");
process.exitCode = failed ? 1 : 0;
