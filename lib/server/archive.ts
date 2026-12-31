import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { brotliCompressSync, brotliDecompressSync, constants as zlib } from "node:zlib";
import { all, one, run, tx, txVersions } from "./pg";
import { deleteBlob, putColdBlob, readBlob } from "./blobs";
import { TIMER_MS, outlived } from "./retention";
import { GROUP_STUB, holdsEntries } from "../e2e/envelope";
import type { Op } from "../ops";
import type { Message } from "../types";

// Old messages, put away. Each person's copy of a message is a row in `messages` (lib/server/docs.ts), and every row of a
// person is read into memory whenever their copy is (loadEntry). Left alone, both only grow: a year of an active person's
// chats is tens of thousands of rows, all of them on the database's fast disk, in its backups, and read again on every
// load. So once a row is old and quiet it leaves the table and goes, with the person's other old rows, into one
// compressed, encrypted bundle in the blob store (the cold bucket when there is one, lib/server/blobs.ts). The table
// keeps the recent part of each chat; the bundles keep the rest, for good, at about a twentieth of the space.
//
// Nothing changes for anyone:
// - a chat's history still reads all the way back: olderMessages (app/actions.ts) takes what the table has and then
//   what the bundles have (archivedPage);
// - a reaction, an edit, a star, a pin or a delete on an old message brings it back into the table first (docs.ts,
//   thawInto), and it is put away again later;
// - an export holds everything (lib/server/export.ts), and an account's bundles go with it (purgeArchive).
//
// What stays in the table: each chat's newest KEEP_PER_CHAT (30) messages (a chat opens from them at once), everything newer
// than PARLEY_ARCHIVE_DAYS (7 by default; "off" or 0 keeps every row), and whatever may still change on its own: an
// envelope some device hasn't opened yet (lib/server/envelopes.ts), a group message whose sealed copy is still kept, a
// starred or pinned message, a live location, a view once file, an event, an entry of who owes who, a message of a disappearing chat (it goes by itself), and
// your own message that the other side hasn't read yet, for its first 30 days.
//
// A bundle never changes once written. A message brought back from one is listed in its row (dropped), so it is read from
// the table from then on; a chat cleared or left after a bundle was made is noted (message_archive_cuts), and its old
// messages in that bundle are skipped. The bundle is sealed with AES-256-GCM under PARLEY_ARCHIVE_KEY (or a key the
// database makes once), bound to its person and its id, so a bucket on its own reads as nothing.

const DAY = 24 * 60 * 60_000;
// As many as the thread draws first (components/parley/thread.tsx, WINDOW), so a chat opens from the table.
export const KEEP_PER_CHAT = Number(process.env.PARLEY_ARCHIVE_KEEP) || 30;
// A person's old rows wait until there are this many to put away (or the oldest is MAX_WAIT old), so bundles stay few.
const MIN_ROWS = 200;
const MAX_WAIT = 60 * DAY;
const MAX_ROWS = 5000;
// Own messages the other side hasn't read stay this long, so their blue ticks still come.
const UNREAD_KEEP = 30 * DAY;
const FORMAT = 1;

export function archiveAfterMs(value = process.env.PARLEY_ARCHIVE_DAYS): number {
  const v = value?.trim().toLowerCase();
  if (v === "off" || v === "0") return 0;
  const days = v ? Number(v) : NaN;
  return (Number.isFinite(days) && days > 0 ? days : 7) * DAY;
}

// Group messages keep their one sealed copy for PARLEY_ENVELOPE_KEEP_DAYS (lib/server/envelopes.ts). Read here rather than
// imported, so this file doesn't pull in docs.ts.
function groupCopyKeepMs(): number {
  const v = process.env.PARLEY_ENVELOPE_KEEP_DAYS?.trim().toLowerCase();
  if (v === "off" || v === "0") return Infinity;
  const days = v ? Number(v) : NaN;
  return (Number.isFinite(days) && days > 0 ? days : 30) * DAY;
}

// ----- The key -----

let keyOnce: Promise<Buffer> | null = null;

function archiveKey(): Promise<Buffer> {
  keyOnce ??= (async () => {
    const set = process.env.PARLEY_ARCHIVE_KEY?.trim();
    if (set) {
      const raw = /^[0-9a-f]{64}$/i.test(set) ? Buffer.from(set, "hex") : Buffer.from(set, "base64");
      if (raw.length !== 32) throw new Error("PARLEY_ARCHIVE_KEY must be 32 bytes, as 64 hex digits or base64");
      return raw;
    }
    await run("INSERT INTO config (key, value) VALUES ('archive_key', ?) ON CONFLICT (key) DO NOTHING", [randomBytes(32).toString("base64")]);
    const row = await one<{ value: string }>("SELECT value FROM config WHERE key = 'archive_key'");
    return Buffer.from(row!.value, "base64");
  })().catch((err) => {
    keyOnce = null;
    throw err;
  });
  return keyOnce;
}

// ----- Bundles -----

type Row = [chatId: string, json: string];

const blobOf = (id: string) => `ar-${id}`;

async function seal(userId: string, id: string, rows: Row[]): Promise<Uint8Array> {
  const plain = brotliCompressSync(Buffer.from(JSON.stringify(rows)), { params: { [zlib.BROTLI_PARAM_QUALITY]: 9, [zlib.BROTLI_PARAM_MODE]: zlib.BROTLI_MODE_TEXT } });
  const nonce = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", await archiveKey(), nonce);
  c.setAAD(Buffer.from(`${userId}\n${id}`));
  const body = Buffer.concat([c.update(plain), c.final()]);
  return Buffer.concat([Buffer.from([FORMAT]), nonce, body, c.getAuthTag()]);
}

async function unseal(userId: string, id: string, data: Uint8Array): Promise<Row[]> {
  const buf = Buffer.from(data);
  if (buf[0] !== FORMAT || buf.length < 1 + 12 + 16) throw new Error("archive bundle: unknown format");
  const d = createDecipheriv("aes-256-gcm", await archiveKey(), buf.subarray(1, 13));
  d.setAAD(Buffer.from(`${userId}\n${id}`));
  d.setAuthTag(buf.subarray(buf.length - 16));
  const plain = Buffer.concat([d.update(buf.subarray(13, buf.length - 16)), d.final()]);
  return JSON.parse(brotliDecompressSync(plain).toString("utf8")) as Row[];
}

// Bundles read lately, opened, by id. A bundle never changes, so what is here is never stale; the limit is on bytes.
const CACHE_BYTES = (Number(process.env.PARLEY_ARCHIVE_CACHE_MB) || 64) * 1024 * 1024;
const g = globalThis as typeof globalThis & { __parleyArchive?: Map<string, { rows: Row[]; bytes: number }> };
const cache: Map<string, { rows: Row[]; bytes: number }> = (g.__parleyArchive ??= new Map());
let cached = 0;

async function bundle(userId: string, id: string): Promise<Row[]> {
  const hit = cache.get(id);
  if (hit) {
    cache.delete(id);
    cache.set(id, hit);
    return hit.rows;
  }
  const data = await readBlob(blobOf(id));
  if (!data) {
    console.error("archive bundle missing", id);
    return [];
  }
  const rows = await unseal(userId, id, data);
  const bytes = rows.reduce((n, r) => n + r[1].length + r[0].length, 0);
  cache.set(id, { rows, bytes });
  cached += bytes;
  while (cached > CACHE_BYTES && cache.size > 1) {
    const [oldest, v] = cache.entries().next().value as [string, { bytes: number }];
    cache.delete(oldest);
    cached -= v.bytes;
  }
  return rows;
}

// A small Bloom filter of each bundle's message ids, kept in its row, so finding one old message (a reaction to it, a delete)
// opens only the bundle that holds it, and about one in a hundred others by chance, rather than every bundle the person has.
const BLOOM_BITS = 10;
const BLOOM_K = 7;

function fnv(s: string, seed: number): number {
  let h = (0x811c9dc5 ^ seed) >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function bloomBits(id: string, m: number): number[] {
  const a = fnv(id, 0);
  const b = fnv(id, 0x9e3779b9) | 1;
  return Array.from({ length: BLOOM_K }, (_, i) => ((a + Math.imul(i, b)) >>> 0) % m);
}

export function bloomOf(ids: readonly string[]): Buffer {
  const buf = Buffer.alloc(Math.ceil(Math.max(64, ids.length * BLOOM_BITS) / 8));
  const m = buf.length * 8;
  for (const id of ids) for (const bit of bloomBits(id, m)) buf[bit >> 3] |= 1 << (bit & 7);
  return buf;
}

// Whether a bundle may hold the message. A bundle without a filter may hold anything.
export function mayHold(bloom: Uint8Array | null | undefined, id: string): boolean {
  if (!bloom || bloom.length === 0) return true;
  const m = bloom.length * 8;
  return bloomBits(id, m).every((bit) => (bloom[bit >> 3] & (1 << (bit & 7))) !== 0);
}

interface Segment {
  id: string;
  first_at: number;
  last_at: number;
  chats: string[];
  dropped: string[];
  created_at: number;
  bloom: Uint8Array | null;
}

// A person's bundles, newest first, with the chats each holds and what has been taken back out of it.
async function segmentsOf(userId: string, chatId?: string): Promise<Segment[]> {
  const rows = await all<Segment>(
    chatId === undefined
      ? "SELECT id, first_at, last_at, chats, dropped, created_at, bloom FROM message_archive WHERE user_id = ? ORDER BY last_at DESC"
      : "SELECT id, first_at, last_at, chats, dropped, created_at, bloom FROM message_archive WHERE user_id = ? AND ? = ANY(chats) ORDER BY last_at DESC",
    chatId === undefined ? [userId] : [userId, chatId],
  );
  return rows.map((r) => ({ ...r, first_at: Number(r.first_at), last_at: Number(r.last_at), created_at: Number(r.created_at) }));
}

// When each of a person's chats was last cleared or left: a bundle made before that holds nothing of it any more.
async function cutsOf(userId: string): Promise<Map<string, number>> {
  const rows = await all<{ chat_id: string; at: number }>("SELECT chat_id, at FROM message_archive_cuts WHERE user_id = ?", [userId]);
  return new Map(rows.map((r) => [r.chat_id, Number(r.at)]));
}

// Whether a bundle's copy of a message still stands: not taken back out, its chat not cleared or left since, and not past
// the chat's disappearing timer (one switched on later takes the older messages too, as it does in the table).
function stands(seg: Segment, chatId: string, m: Message, cuts: Map<string, number>, timers: Map<string, number>, now: number): boolean {
  if (seg.dropped.includes(m.id)) return false;
  const cut = cuts.get(chatId);
  if (cut !== undefined && seg.created_at <= cut) return false;
  const ttl = timers.get(chatId);
  return !(ttl && outlived(m, ttl, now));
}

// The disappearing timers of a person's chats that have one on, read out of their saved copy by Postgres.
async function timersOf(userId: string): Promise<Map<string, number>> {
  const rows = await all<{ id: string; timer: string }>(
    "SELECT c->>'id' AS id, c->>'disappearing' AS timer FROM (SELECT json::json->'chats' AS cs FROM docs WHERE user_id = ?) d, json_array_elements(d.cs) c WHERE coalesce(c->>'disappearing', 'off') <> 'off'",
    [userId],
  );
  const out = new Map<string, number>();
  for (const r of rows) if (TIMER_MS[r.timer]) out.set(r.id, TIMER_MS[r.timer]);
  return out;
}

// ----- Reading -----

// The chats of a person that have messages put away, so a load says there is more (historyMore) even when the table holds
// the whole of what is left of the chat in it.
export async function archivedChats(userId: string): Promise<Set<string>> {
  const [segs, cuts] = await Promise.all([segmentsOf(userId), cutsOf(userId)]);
  const out = new Set<string>();
  for (const s of segs) for (const c of s.chats) if (!(cuts.has(c) && s.created_at <= cuts.get(c)!)) out.add(c);
  return out;
}

// The put-away messages of one chat sent at or before `before`, the newest `limit` of them, oldest first, and whether there
// are older ones still.
// Bundles whose newest message is older than `floor` aren't read: the caller has a full page newer than that already.
// `ttl`: the chat's disappearing timer as the caller's copy has it (0 for none), so the person's saved copy isn't read again.
export async function archivedPage(userId: string, chatId: string, before: number, limit: number, floor = -Infinity, ttl?: number): Promise<{ messages: Message[]; more: boolean }> {
  const older = (await segmentsOf(userId, chatId)).filter((s) => s.first_at <= before);
  const segs = older.filter((s) => s.last_at >= floor);
  if (segs.length === 0) return { messages: [], more: older.length > 0 };
  const [cuts, timers] = await Promise.all([cutsOf(userId), ttl === undefined ? timersOf(userId) : new Map(ttl ? [[chatId, ttl]] : [])]);
  const now = Date.now();
  const found: Message[] = [];
  let i = 0;
  // Bundles are read newest first until one page is full and no unread bundle can hold anything newer than its oldest.
  for (; i < segs.length; i++) {
    if (found.length > limit) {
      const oldest = [...found].sort((a, b) => b.createdAt - a.createdAt)[limit].createdAt;
      if (segs[i].last_at < oldest) break;
    }
    for (const [c, json] of await bundle(userId, segs[i].id)) {
      if (c !== chatId) continue;
      const m = JSON.parse(json) as Message;
      if (m.createdAt <= before && stands(segs[i], c, m, cuts, timers, now)) found.push(m);
    }
  }
  found.sort((a, b) => a.createdAt - b.createdAt);
  const more = found.length > limit || i < segs.length || older.length > segs.length;
  return { messages: found.slice(-limit), more };
}

// Every put-away message of a person, by chat, oldest first: for an export.
export async function archivedAll(userId: string): Promise<Map<string, Message[]>> {
  const segs = await segmentsOf(userId);
  const [cuts, timers] = await Promise.all([cutsOf(userId), timersOf(userId)]);
  const now = Date.now();
  const out = new Map<string, Message[]>();
  for (const s of segs) {
    for (const [c, json] of await bundle(userId, s.id)) {
      const m = JSON.parse(json) as Message;
      if (!stands(s, c, m, cuts, timers, now)) continue;
      out.set(c, [...(out.get(c) ?? []), m]);
    }
  }
  for (const list of out.values()) list.sort((a, b) => a.createdAt - b.createdAt);
  return out;
}

// A put-away message of a person, by id, read only (a translation, Ask again, a share of earlier messages).
export async function archivedMessage(userId: string, messageId: string, chatId?: string): Promise<Message | null> {
  const found = await lookup(userId, [messageId], chatId);
  return found.get(messageId)?.message ?? null;
}

async function lookup(userId: string, asked: readonly string[], chatId?: string): Promise<Map<string, { segment: string; message: Message }>> {
  const want = new Set(asked);
  const ids = [...want];
  const out = new Map<string, { segment: string; message: Message }>();
  if (want.size === 0) return out;
  // Only the bundles whose filter says they may hold one of the ids are opened.
  const segs = (await segmentsOf(userId, chatId)).filter((s) => ids.some((id) => mayHold(s.bloom, id)));
  if (segs.length === 0) return out;
  const [cuts, timers] = await Promise.all([cutsOf(userId), timersOf(userId)]);
  const now = Date.now();
  for (const s of segs) {
    if (!ids.some((id) => !out.has(id) && mayHold(s.bloom, id))) continue;
    for (const [c, json] of await bundle(userId, s.id)) {
      if (chatId !== undefined && c !== chatId) continue;
      // Only a row that names one of the ids is parsed.
      if (!ids.some((id) => json.includes(id))) continue;
      const m = JSON.parse(json) as Message;
      if (!want.has(m.id) || out.has(m.id)) continue;
      if (stands(s, c, m, cuts, timers, now)) out.set(m.id, { segment: s.id, message: m });
    }
    if (out.size === want.size) break;
  }
  return out;
}

// Takes messages back out of a person's bundles, to go back into the table (docs.ts, thawInto): each is listed as dropped in
// its bundle, so it is read from the table from now on. Run inside the transaction that holds the person's copy. Returns
// them by id; an id in no bundle isn't in it.
export async function takeArchived(userId: string, ids: readonly string[]): Promise<Map<string, Message>> {
  const found = await lookup(userId, ids);
  const bySegment = new Map<string, string[]>();
  for (const [id, f] of found) bySegment.set(f.segment, [...(bySegment.get(f.segment) ?? []), id]);
  for (const [segment, taken] of bySegment) {
    await run("UPDATE message_archive SET dropped = dropped || ?::text[] WHERE id = ? AND user_id = ?", [taken, segment, userId]);
  }
  return new Map([...found].map(([id, f]) => [id, f.message]));
}

// The message ids an operation changes: the ones that must be in the table before it is applied. Ticks aren't among them: an
// old message whose ticks would move is kept in the table until then (UNREAD_KEEP), and one older than that keeps its ticks.
export function messageIdsOf(ops: readonly Op[]): string[] {
  const out: string[] = [];
  for (const op of ops) {
    switch (op.type) {
      case "react":
      case "delete":
      case "star":
      case "pin":
      case "edit":
      case "vote":
      case "rsvp":
      case "viewOnceOpened":
      case "viewOnceAsked":
      case "viewOnceResent":
      case "linkPreview":
      case "liveLocation":
      case "liveStop":
        out.push(op.messageId);
    }
  }
  return out;
}

// ----- Writing -----

// A chat was cleared or left, or is gone from the person's copy: what of it is in their bundles goes with it. Bundles made
// after this hold only what came later.
export async function cutArchive(userId: string, chatIds: readonly string[], at = Date.now()): Promise<void> {
  if (chatIds.length === 0) return;
  if (!(await one("SELECT 1 FROM message_archive WHERE user_id = ? AND chats && ?::text[] LIMIT 1", [userId, [...chatIds]]))) return;
  await run(
    "INSERT INTO message_archive_cuts (user_id, chat_id, at) SELECT ?, c, ? FROM unnest(?::text[]) AS c ON CONFLICT (user_id, chat_id) DO UPDATE SET at = GREATEST(message_archive_cuts.at, EXCLUDED.at)",
    [userId, at, [...chatIds]],
  );
}

// Whether a row may be put away now (see the top of this file).
function mayGo(m: Message, userId: string, now: number, timers: Map<string, number>): boolean {
  if (m.starred || m.pinnedAt || m.meta?.live || m.meta?.viewOnce) return false;
  // The calendar and who owes who are made of these, wherever they are in the chat.
  if (m.kind === "event" || m.meta?.keep) return false;
  if (holdsEntries(m)) return false;
  if (m.cipher === GROUP_STUB && now - m.createdAt < groupCopyKeepMs()) return false;
  if (timers.has(m.chatId)) return false;
  if (m.senderId === userId && m.ticks !== "read" && !m.deleted && now - m.createdAt < UNREAD_KEEP) return false;
  return true;
}

// Puts away what is due of one person's rows. The bundle is written first, outside any lock; then, holding the person's copy,
// only the rows still exactly as they were read are taken out of the table (a row changed meanwhile stays, and is listed as
// dropped in the bundle). The copy's row is written too, so every server reads the copy again. Returns how many rows went.
export async function archiveUser(userId: string, now = Date.now(), afterMs = archiveAfterMs()): Promise<number> {
  if (!afterMs) return 0;
  const rows = await all<{ id: string; chat_id: string; created_at: number; json: string; rev: number | null }>(
    `SELECT id, chat_id, created_at, json, rev FROM (
       SELECT id, chat_id, created_at, json, rev, sealed_at, row_number() OVER (PARTITION BY chat_id ORDER BY created_at DESC, seq DESC) AS rn
       FROM messages WHERE user_id = ?
     ) x WHERE rn > ? AND created_at < ? AND sealed_at IS NULL ORDER BY created_at LIMIT ?`,
    [userId, KEEP_PER_CHAT, now - afterMs, MAX_ROWS],
  );
  if (rows.length === 0) return 0;
  const timers = await timersOf(userId);
  const going: typeof rows = [];
  for (const r of rows) {
    let m: Message;
    try {
      m = JSON.parse(r.json) as Message;
    } catch {
      continue;
    }
    if (mayGo({ ...m, chatId: r.chat_id }, userId, now, timers)) going.push(r);
  }
  if (going.length === 0) return 0;
  if (going.length < MIN_ROWS && now - Number(going[0].created_at) < MAX_WAIT) return 0;

  const id = randomBytes(16).toString("base64url");
  const data = await seal(userId, id, going.map((r) => [r.chat_id, r.json]));
  await putColdBlob(blobOf(id), data);
  const taken = await tx(
    async () => {
      if (!(await one("SELECT 1 FROM docs WHERE user_id = ? FOR UPDATE", [userId]))) return [];
      const gone = await all<{ id: string }>(
        "DELETE FROM messages m USING unnest(?::text[], ?::bigint[]) AS u(id, rev) WHERE m.user_id = ? AND m.id = u.id AND m.rev IS NOT DISTINCT FROM u.rev RETURNING m.id",
        [going.map((r) => r.id), going.map((r) => r.rev), userId],
      );
      if (gone.length === 0) return [];
      const left = new Set(gone.map((g) => g.id));
      const kept = going.filter((r) => left.has(r.id));
      await run(
        "INSERT INTO message_archive (id, user_id, first_at, last_at, count, bytes, chats, dropped, created_at, bloom) VALUES (?, ?, ?, ?, ?, ?, ?::text[], ?::text[], ?, ?)",
        [
          id,
          userId,
          Math.min(...kept.map((r) => Number(r.created_at))),
          Math.max(...kept.map((r) => Number(r.created_at))),
          kept.length,
          data.byteLength,
          [...new Set(kept.map((r) => r.chat_id))],
          going.filter((r) => !left.has(r.id)).map((r) => r.id),
          now,
          bloomOf(kept.map((r) => r.id)),
        ],
      );
      // A new version of the copy's row: every server holding the copy in memory reads it again, without these rows.
      await run("UPDATE docs SET rev = rev WHERE user_id = ?", [userId]);
      txVersions()?.map.delete(userId);
      return gone;
    },
    { readCommitted: true },
  );
  if (taken.length === 0) await deleteBlob(blobOf(id)).catch(() => undefined);
  return taken.length;
}

// Removes every bundle of a person: their account is being deleted. The rows go with the account.
export async function purgeArchive(userId: string): Promise<void> {
  const segs = await all<{ id: string }>("SELECT id FROM message_archive WHERE user_id = ?", [userId]);
  for (const s of segs) {
    await deleteBlob(blobOf(s.id)).catch((err) => console.error("archive purge", s.id, err));
    cache.delete(s.id);
  }
  await run("DELETE FROM message_archive WHERE user_id = ?", [userId]);
  await run("DELETE FROM message_archive_cuts WHERE user_id = ?", [userId]);
}

// ----- The sweep -----

// People whose copy was read with many rows lately (docs.ts): they are looked at first.
const heavy = new Set<string>();
export function noteHeavy(userId: string): void {
  if (heavy.size < 10_000) heavy.add(userId);
}
export const HEAVY_ROWS = 2000;

// Looks at a few people each run, for at most `budgetMs`: the heavy ones first, then the rest in turn (a cursor over every
// copy, kept in the database so each server carries on where the last stopped). A person just looked at waits a while
// before the next look. Returns how many rows went.
export async function sweepArchive(now = Date.now(), budgetMs = 4000): Promise<number> {
  if (!archiveAfterMs()) return 0;
  const started = Date.now();
  let moved = 0;
  const visit = async (userId: string) => {
    const state = await one<{ next_at: number }>("SELECT next_at FROM archive_state WHERE user_id = ?", [userId]);
    if (state && Number(state.next_at) > now) return;
    const n = await archiveUser(userId, now);
    moved += n;
    await run(
      "INSERT INTO archive_state (user_id, next_at) VALUES (?, ?) ON CONFLICT (user_id) DO UPDATE SET next_at = EXCLUDED.next_at",
      [userId, now + (n > 0 ? DAY / 4 : 2 * DAY)],
    );
  };
  for (const userId of [...heavy]) {
    heavy.delete(userId);
    try {
      await visit(userId);
    } catch (err) {
      console.error("archive", userId, err);
    }
    if (Date.now() - started > budgetMs) return moved;
  }
  const cursor = (await one<{ value: string }>("SELECT value FROM config WHERE key = 'archive_cursor'"))?.value ?? "";
  const users = await all<{ user_id: string; next_at: number | null }>(
    "SELECT d.user_id, a.next_at FROM (SELECT user_id FROM docs WHERE user_id > ? ORDER BY user_id LIMIT 200) d LEFT JOIN archive_state a ON a.user_id = d.user_id ORDER BY d.user_id",
    [cursor],
  );
  let last = cursor;
  for (const { user_id, next_at } of users) {
    try {
      // Most aren't due: said by the one query above, not by one for each.
      if (next_at === null || Number(next_at) <= now) await visit(user_id);
    } catch (err) {
      console.error("archive", user_id, err);
    }
    last = user_id;
    if (Date.now() - started > budgetMs) break;
  }
  const next = users.length === 0 || (last === users[users.length - 1]?.user_id && users.length < 200) ? "" : last;
  await run("INSERT INTO config (key, value) VALUES ('archive_cursor', ?) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value", [next]);
  return moved;
}
