// Old messages put away (lib/server/archive.ts) and envelopes cut per device (lib/server/envelopes.ts, stripOpened), against
// the database and the blob store, without a browser. One person has two chats: 300 messages from 40 days ago in the first
// (one of them starred), 10 in the second, and one from today. The sweep puts away all but each chat's newest KEEP_PER_CHAT
// and the starred one, into one bundle; the copy then loads with only what stayed, and still reads the whole history a page at a time,
// oldest first, every message once. A star on a put-away message brings it back into the table, and the bundle stops
// listing it. Clearing the chat takes its put-away messages too. Then an envelope with two devices' entries loses one entry
// per open, and is cleared after the second, its clock with it. Last, the account's bundles go with purgeArchive.
// Needs DATABASE_URL. Uses the disk blob store under a fresh directory unless PARLEY_BLOB_STORE says otherwise.
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createJiti } from "jiti";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL must be set");
const DIR = fs.mkdtempSync(path.join(os.tmpdir(), "parley-archive-"));
process.env.PARLEY_BLOB_STORE ??= "disk";
process.env.PARLEY_BLOB_DIR ??= DIR;

const jiti = createJiti(import.meta.url, { alias: { "@": path.resolve(path.dirname(new URL(import.meta.url).pathname), "..") } });
const pg = await jiti.import("../lib/server/pg.ts");
const db = await jiti.import("../lib/server/db.ts");
const docs = await jiti.import("../lib/server/docs.ts");
const archive = await jiti.import("../lib/server/archive.ts");
const envelopes = await jiti.import("../lib/server/envelopes.ts");
const blobs = await jiti.import("../lib/server/blobs.ts");
const { emptyState } = await jiti.import("../lib/defaults.ts");
const { CLEARED_CIPHER } = await jiti.import("../lib/e2e/envelope.ts");
await db.migrate();

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

const DAY = 24 * 60 * 60_000;
const now = Date.now();
const U = `u_arch_${randomUUID().slice(0, 8)}`;
const OTHER = `u_arch_${randomUUID().slice(0, 8)}`;
const C1 = `c_${randomUUID().slice(0, 8)}`;
const C2 = `c_${randomUUID().slice(0, 8)}`;

const user = (id, name) => ({ id, name, handle: id.replace(/[^a-z0-9]/g, ""), phone: "", hue: 1, about: "", photo: "", banner: "", online: false, lastSeen: null, isMe: false });
const chat = (id) => ({ id, kind: "direct", name: "Other", hue: 1, photo: "", description: "", memberIds: [U, OTHER], admins: [], communityId: null, pinned: false, archived: false, mutedUntil: 0, unread: 0, lastAt: now, disappearing: "off", exited: false });
const msg = (chatId, i, at, extra = {}) => ({
  id: `m-${chatId}-${String(i).padStart(4, "0")}`,
  chatId,
  senderId: i % 2 ? OTHER : U,
  kind: "text",
  body: `message ${i} in ${chatId}`,
  meta: {},
  replyToId: null,
  forwarded: false,
  createdAt: at,
  ticks: "read",
  starred: false,
  deleted: false,
  edited: false,
  reactions: {},
  ...extra,
});

try {
  for (const id of [U, OTHER]) {
    await pg.run("INSERT INTO users (id, handle, name, hue, password_hash, recovery_hash, created_at) VALUES (?, ?, ?, 1, 'x', 'x', ?)", [id, id.replace(/[^a-z0-9]/g, ""), id, now]);
  }
  const first = Array.from({ length: 300 }, (_, i) => msg(C1, i, now - 40 * DAY + i * 60_000, i === 10 ? { starred: true } : {}));
  const second = Array.from({ length: 10 }, (_, i) => msg(C2, i, now - 40 * DAY + i * 60_000));
  const today = msg(C1, 9999, now - 60_000);
  const state = { ...emptyState(user(U, "Una")), chats: [chat(C1), chat(C2)], users: { [OTHER]: user(OTHER, "Ola") }, messages: { [C1]: [...first, today], [C2]: second } };
  await docs.writeDoc(U, state);
  const count = async () => Number((await pg.one("SELECT COUNT(*) AS n FROM messages WHERE user_id = ?", [U])).n);
  log((await count()) === 311, "the copy starts with 311 rows", String(await count()));

  // ----- The sweep -----
  const moved = await archive.archiveUser(U, now);
  const KEEP = archive.KEEP_PER_CHAT;
  const AWAY = 301 - KEEP - 1;
  log(moved === AWAY, `the sweep puts away all but each chat's newest ${KEEP} and the starred one`, `moved ${moved}`);
  log((await count()) === 311 - AWAY, `the table keeps ${311 - AWAY} rows (${KEEP} + the starred one + 10)`, String(await count()));
  const segs = await pg.all("SELECT id, count, chats, bytes FROM message_archive WHERE user_id = ?", [U]);
  log(segs.length === 1 && segs[0].count === AWAY && segs[0].chats.length === 1 && segs[0].chats[0] === C1, "into one bundle, for the first chat only", JSON.stringify(segs.map((s) => [s.count, s.chats.length])));
  const blob = await blobs.readBlob(`ar-${segs[0].id}`);
  log(!!blob && !Buffer.from(blob).toString("latin1").includes("message 20 in"), "the bundle is in the blob store, and reads as nothing there");
  log(segs[0].bytes < AWAY * 200, "and it is small", `${segs[0].bytes} bytes for ${AWAY} messages`);

  const loaded = await docs.readDoc(U);
  log(loaded.messages[C1].length === KEEP + 1 && loaded.messages[C2].length === 10, "the copy loads with what stayed", `${loaded.messages[C1].length} + ${loaded.messages[C2].length}`);
  log((await archive.archivedChats(U)).has(C1) && !(await archive.archivedChats(U)).has(C2), "the first chat says it has more");

  const row0 = await pg.one("SELECT bloom FROM message_archive WHERE id = ?", [segs[0].id]);
  const away = first.slice(0, AWAY + 1).filter((m) => !m.starred).map((m) => m.id);
  const others = Array.from({ length: 2000 }, (_, i) => `m-none-${i}`);
  const falseHits = others.filter((id) => archive.mayHold(row0.bloom, id)).length;
  log(away.every((id) => archive.mayHold(row0.bloom, id)) && falseHits < 60, "the bundle's filter knows every message in it, and few others", `${falseHits} of 2000 others`);

  // ----- Reading back, a page at a time, as olderMessages does -----
  const seen = new Set();
  let before = Math.min(...loaded.messages[C1].filter((m) => !m.starred).map((m) => m.createdAt)) - 1;
  let pages = 0;
  let order = true;
  for (;;) {
    const page = await archive.archivedPage(U, C1, before, 200);
    pages += 1;
    for (let i = 1; i < page.messages.length; i++) if (page.messages[i - 1].createdAt > page.messages[i].createdAt) order = false;
    for (const m of page.messages) seen.add(m.id);
    if (!page.more || page.messages.length === 0) break;
    before = page.messages[0].createdAt - 1;
    if (pages > 5) break;
  }
  log(seen.size === AWAY && pages === 2 && order, "the whole history reads back in two pages, oldest first, each message once", `${seen.size} in ${pages}`);
  const again = await archive.archivedPage(U, C1, now, 200);
  log(again.messages.length === 200 && again.more, "the newest page of what was put away comes first");

  // ----- A change to an old message brings it back -----
  const old = first[100];
  await docs.applyOps(U, [{ type: "star", messageId: old.id, value: true }]);
  const row = await pg.one("SELECT json FROM messages WHERE user_id = ? AND id = ?", [U, old.id]);
  log(!!row && JSON.parse(row.json).starred === true, "starring a put-away message brings it back into the table, starred");
  const dropped = (await pg.one("SELECT dropped FROM message_archive WHERE id = ?", [segs[0].id])).dropped;
  log(dropped.includes(old.id), "and its bundle lists it as taken out");
  const stillAway = await archive.archivedMessage(U, old.id);
  log(stillAway === null, "so it is no longer read from the bundle");
  log((await docs.readDoc(U)).messages[C1].some((m) => m.id === old.id && m.starred), "the copy has it, starred");

  // ----- Clearing the chat takes what was put away -----
  await docs.applyOps(U, [{ type: "clear", chatId: C1 }]);
  const cleared = await archive.archivedPage(U, C1, now, 200);
  log(cleared.messages.length === 0 && !(await archive.archivedChats(U)).has(C1), "clearing the chat takes its put-away messages with it");

  // ----- Envelopes cut per device -----
  const entry = (n) => ({ t: 1, b: `AAAA${n}` });
  const envelope = JSON.stringify({ v: 1, sd: "SENDERdevice1", c: { DEVICEaaaa01: entry(1), DEVICEbbbb02: entry(2) } });
  const sealedMsg = msg(C2, 500, now, { cipher: envelope, body: "" });
  await docs.applyOps(U, [{ type: "insert", message: sealedMsg, bumpUnread: false }]);
  const rowOf = async () => pg.one("SELECT json, sealed_at FROM messages WHERE user_id = ? AND id = ?", [U, sealedMsg.id]);
  let r = await rowOf();
  log(!!r && Number(r.sealed_at) > 0, "a new envelope takes its clock");
  log((await envelopes.stripOpened(U, "DEVICEaaaa01", [sealedMsg.id])) === 1, "one device's open takes its entry out");
  r = await rowOf();
  const left = JSON.parse(JSON.parse(r.json).cipher);
  log(Object.keys(left.c).join() === "DEVICEbbbb02" && Number(r.sealed_at) > 0, "the other device's entry and the clock stay", Object.keys(left.c).join());
  log((await envelopes.stripOpened(U, "DEVICEaaaa01", [sealedMsg.id])) === 0, "the same open again changes nothing");
  await envelopes.stripOpened(U, "DEVICEbbbb02", [sealedMsg.id]);
  r = await rowOf();
  log(JSON.parse(r.json).cipher === CLEARED_CIPHER && r.sealed_at === null, "the last open clears the envelope and its clock");
  log((await docs.readDoc(U)).messages[C2].find((m) => m.id === sealedMsg.id)?.cipher === CLEARED_CIPHER, "the copy held in memory is cut the same way");
  log(envelopes.withoutDevice('{"v":2}', "DEVICEaaaa01") === null, "a group stub is left alone");

  // ----- The account goes -----
  await archive.purgeArchive(U);
  log((await pg.all("SELECT 1 FROM message_archive WHERE user_id = ?", [U])).length === 0 && (await blobs.readBlob(`ar-${segs[0].id}`)) === null, "an account's bundles go with it");
} catch (err) {
  log(false, "stopped", String(err?.stack ?? err).split("\n").slice(0, 4).join(" | ").slice(0, 500));
} finally {
  await pg.run("DELETE FROM users WHERE id = ANY(?::text[])", [[U, OTHER]]).catch(() => {});
  await pg.close();
  fs.rmSync(DIR, { recursive: true, force: true });
}
console.log(failures ? `${failures} FAILED` : "ALL PASS");
process.exit(failures ? 1 : 0);
