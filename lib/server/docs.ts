import { callAtOf } from "./db";
import { all, one, onRollback, run, tx } from "./pg";
import { DAY, normaliseState } from "../defaults";
import { TIMER_MS, keptCallLogs } from "./retention";
import { isLive } from "../status";
import { reduce, type Op } from "../ops";
import { isGroupCipher } from "../e2e/envelope";
import { dropUnreferenced } from "./sender-keys";
import type { Message, Settings, State, Visibility } from "../types";

// Each person has one saved copy of what they see: their chats, messages, statuses and calls.
// Shared things (a message, a membership change) are written into every affected person's copy.
//
// Storage: the copy's settings, chats, statuses and calls are one JSON row (docs). Each message is its own row
// (messages), so saving a message writes that message, not the whole history. The copies used most recently are
// kept in memory, so a change doesn't read them again; every save still goes to the database at once.


// Drops statuses older than 24 hours, messages past a chat's disappearing timer, and call logs past the call history timer.
function pruneState(s: State): State {
  const now = Date.now();
  const statuses = s.statuses.filter((st) => isLive(st, now));
  const calls = keptCallLogs(s.calls, s.settings?.callLogKeep, now);
  const chats = new Map(s.chats.map((c) => [c.id, c] as const));
  const messages: State["messages"] = {};
  for (const [chatId, list] of Object.entries(s.messages)) {
    const chat = chats.get(chatId);
    const ttl = chat && chat.disappearing !== "off" ? TIMER_MS[chat.disappearing] : undefined;
    messages[chatId] = ttl ? list.filter((m) => m.starred || now - m.createdAt < ttl) : list;
  }
  return { ...s, statuses, messages, calls };
}

// One copy in memory. `lists` and `refs` remember what was last saved, so a save writes only what changed.
interface Entry {
  state: State;
  lists: Map<string, Message[]>;
  refs: Map<string, Message>;
  count: number;
  // The row's version when this copy was read or saved (Postgres's xmin, which changes with every update of the row).
  version: string;
}

const g = globalThis as typeof globalThis & { __parleyDocs?: Map<string, Entry> };
const copies: Map<string, Entry> = (g.__parleyDocs ??= new Map());

// Limits on the copies kept in memory (least recently used go first).
const MAX_COPIES = Number(process.env.PARLEY_DOC_CACHE_COPIES) || 500;
const MAX_MESSAGES = Number(process.env.PARLEY_DOC_CACHE_MESSAGES) || 500_000;

// A rollback can undo saves that were already kept here, so every copy in memory is let go and read again.
onRollback(() => copies.clear());

// A copy in memory is checked against the row on every read: if the row was changed by anyone else (another process,
// or a direct edit), the copy is read again. SQLite's data_version did this job before; xmin does it here, and it
// costs one small query, not the whole document.

function totalMessages(): number {
  let n = 0;
  for (const e of copies.values()) n += e.count;
  return n;
}

function keep(userId: string, e: Entry) {
  copies.delete(userId);
  copies.set(userId, e);
  // The newest copy stays, whatever the limits say.
  while (copies.size > 1 && (copies.size > MAX_COPIES || totalMessages() > MAX_MESSAGES)) {
    const oldest = copies.keys().next().value as string;
    if (oldest === userId) break;
    copies.delete(oldest);
  }
}

const UPSERT_MESSAGE =
  "INSERT INTO messages (user_id, id, chat_id, created_at, json) VALUES (?, ?, ?, ?, ?) ON CONFLICT(user_id, id) DO UPDATE SET chat_id = excluded.chat_id, created_at = excluded.created_at, json = excluded.json";

async function upsertMessage(userId: string, chatId: string, m: Message): Promise<void> {
  await run(UPSERT_MESSAGE, [userId, m.id, chatId, m.createdAt, JSON.stringify(m)]);
}

// Moves the messages a copy still keeps in its JSON into rows, and returns the copy's JSON without them (null when there is
// no copy). It runs in one transaction that reads the copy again, so a save made meanwhile is neither overwritten by this
// older read nor lost.
async function copyWithoutLegacy(userId: string): Promise<string | null> {
  return tx<string | null>(async () => {
    const row = await one<{ json: string }>("SELECT json FROM docs WHERE user_id = ?", [userId]);
    if (!row) return null;
    const { messages: legacy, ...rest } = JSON.parse(row.json) as State & { messages?: State["messages"] };
    if (legacy && Object.keys(legacy).length > 0) {
      for (const [chatId, list] of Object.entries(legacy)) for (const m of list) await upsertMessage(userId, chatId, m);
      await run("UPDATE docs SET json = ? WHERE user_id = ?", [JSON.stringify(rest), userId]);
    }
    return JSON.stringify(rest);
  });
}

// Reads one copy from the database. A copy saved before messages had rows keeps them in its JSON: they are added as rows
// here, and the copy is saved again without them. Adding is safe to repeat, so a conversion stopped part-way is finished
// by the next read; nothing already in the rows is removed.
async function loadEntry(userId: string): Promise<Entry | null> {
  const row = await one<{ json: string; version: string }>("SELECT json, xmin::text AS version FROM docs WHERE user_id = ?", [userId]);
  if (!row) return null;
  const json = row.json.includes('"messages":{"') ? await copyWithoutLegacy(userId) : row.json;
  if (json === null) return null;
  // A converted copy has a newer version than the one read here, so the next read sees the change and reads it again.
  const e: Entry = { state: JSON.parse(json) as State, lists: new Map(), refs: new Map(), count: 0, version: row.version };
  const rows = await all<{ chat_id: string; json: string }>("SELECT chat_id, json FROM messages WHERE user_id = ? ORDER BY created_at, seq", [userId]);
  for (const r of rows) {
    const m = JSON.parse(r.json) as Message;
    const list = e.lists.get(r.chat_id) ?? [];
    list.push(m);
    e.lists.set(r.chat_id, list);
    e.refs.set(m.id, m);
  }
  e.count = rows.length;
  e.state = { ...e.state, messages: Object.fromEntries(e.lists) };
  return e;
}

// Writes the messages that differ from what was last saved: new ones, changed ones, and ones that are gone. A group message's
// one sealed copy goes with the last saved copy that points to it (lib/server/sender-keys.ts).
async function persist(userId: string, e: Entry, messages: State["messages"]): Promise<void> {
  const sealedGone: string[] = [];
  const gone = (m: Message) => {
    if (isGroupCipher(m.cipher)) sealedGone.push(m.id);
  };
  for (const [chatId, list] of Object.entries(messages)) {
    const before = e.lists.get(chatId);
    if (before === list) continue;
    let added = 0;
    for (const m of list) {
      const old = e.refs.get(m.id);
      if (old === m) continue;
      if (old === undefined) added += 1;
      await upsertMessage(userId, chatId, m);
      e.refs.set(m.id, m);
    }
    // Nothing was dropped unless the list is shorter than what it had plus what was added.
    const removed = (before?.length ?? 0) + added - list.length;
    if (removed > 0 && before) {
      const kept = new Set(list.map((m) => m.id));
      for (const m of before) {
        if (kept.has(m.id)) continue;
        await run("DELETE FROM messages WHERE user_id = ? AND id = ?", [userId, m.id]);
        e.refs.delete(m.id);
        gone(m);
      }
    }
    e.count += list.length - (before?.length ?? 0);
    e.lists.set(chatId, list);
  }
  // A chat that is gone from the copy takes its messages with it.
  for (const [chatId, before] of [...e.lists]) {
    if (Object.hasOwn(messages, chatId)) continue;
    for (const m of before) {
      await run("DELETE FROM messages WHERE user_id = ? AND id = ?", [userId, m.id]);
      e.refs.delete(m.id);
      gone(m);
    }
    e.count -= before.length;
    e.lists.delete(chatId);
  }
  if (sealedGone.length) await dropUnreferenced(sealedGone);
}

async function entryOf(userId: string): Promise<Entry | null> {
  const current = await one<{ version: string }>("SELECT xmin::text AS version FROM docs WHERE user_id = ?", [userId]);
  if (!current) {
    copies.delete(userId);
    return null;
  }
  const hit = copies.get(userId);
  if (hit && hit.version === current.version) {
    keep(userId, hit);
    return hit;
  }
  const e = await loadEntry(userId);
  if (!e) return null;
  // A save may have kept a newer copy while this one was being read. The newer copy stands.
  const saved = copies.get(userId);
  const newest = saved && saved !== hit ? saved : e;
  keep(userId, newest);
  return newest;
}

export async function readDoc(userId: string): Promise<State | null> {
  const e = await entryOf(userId);
  return e ? pruneState(normaliseState(e.state)) : null;
}

// Saves a copy. Reading the copy's messages and writing the save are one transaction, so two saves can't interleave.
export async function writeDoc(userId: string, state: State): Promise<void> {
  await tx(async () => {
    const { messages, ...rest } = state;
    // Loaded before the copy is saved, so an older copy's messages are read from its rows, not lost to the overwrite.
    const e = (await entryOf(userId)) ?? { state, lists: new Map(), refs: new Map(), count: 0, version: "" };
    const saved = await one<{ version: string }>(
      "INSERT INTO docs (user_id, json, call_at) VALUES (?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET json = excluded.json, call_at = excluded.call_at RETURNING xmin::text AS version",
      [userId, JSON.stringify(rest), callAtOf(state)],
    );
    await persist(userId, e, messages);
    keep(userId, { ...e, state, version: saved?.version ?? "" });
  });
}

// Copies saved before messages had rows still keep them in their JSON. This moves them a few copies at a time, in the
// background (lib/server/scheduler.ts), so a large database converts without a slow first load. Returns how many copies
// it looked at; 0 once every copy is done.
export async function moveLegacyMessages(batch: number): Promise<number> {
  if (await one("SELECT 1 FROM config WHERE key = 'legacy_messages'")) return 0;
  const cursor = (await one<{ value: string }>("SELECT value FROM config WHERE key = 'legacy_cursor'"))?.value ?? "";
  const rows = await all<{ user_id: string; json: string }>("SELECT user_id, json FROM docs WHERE user_id > ? ORDER BY user_id LIMIT ?", [cursor, batch]);
  for (const row of rows) {
    if (!row.json.includes('"messages":{"')) continue;
    try {
      await loadEntry(row.user_id);
    } catch (err) {
      // A copy that doesn't read is left as it is; the rest still move.
      console.error("moving a copy's messages", row.user_id, err);
    }
  }
  if (rows.length < batch) await run("INSERT INTO config (key, value) VALUES ('legacy_messages', '1') ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value");
  else await run("INSERT INTO config (key, value) VALUES ('legacy_cursor', ?) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value", [rows[rows.length - 1].user_id]);
  return rows.length;
}

// Forgets a copy that was removed from the database (an account deleted), so nothing is kept for it.
export function forgetDoc(userId: string) {
  copies.delete(userId);
}

// The read, the change and the save are one transaction: nothing else can save this copy in between.
async function mutateDoc(userId: string, fn: (s: State) => State): Promise<State | null> {
  return tx<State | null>(async () => {
    const current = await readDoc(userId);
    if (!current) return null;
    const next = fn(current);
    await writeDoc(userId, next);
    return next;
  });
}

export async function applyOps(userId: string, ops: Op[]): Promise<State | null> {
  if (ops.length === 0) return readDoc(userId);
  return mutateDoc(userId, (s) => ops.reduce(reduce, s));
}

interface Privacy {
  lastSeen: Visibility;
  photo: Visibility;
  about: Visibility;
}

// A person's privacy choices, from their saved settings. Accounts made before a choice existed get "everyone".
export async function docPrivacy(userId: string): Promise<Privacy> {
  const row = await one<{ json: string }>("SELECT json FROM docs WHERE user_id = ?", [userId]);
  const settings = row ? (JSON.parse(row.json) as { settings?: Partial<Settings> | null }).settings : null;
  const s: Partial<Settings> = settings ?? {};
  return { lastSeen: s.lastSeen ?? "everyone", photo: s.photoVisibility ?? "everyone", about: s.aboutVisibility ?? "everyone" };
}

export const PRIVACY_DEFAULTS: Privacy = { lastSeen: "everyone", photo: "everyone", about: "everyone" };

// docPrivacy for many people in one query. Postgres picks the three choices out of each saved copy, so the copies themselves
// (which hold a person's whole chat list) don't cross the network. Someone with no saved copy isn't in the map.
export async function docPrivacies(userIds: string[]): Promise<Map<string, Privacy>> {
  const ids = [...new Set(userIds)];
  if (ids.length === 0) return new Map();
  // OFFSET 0 keeps the inner query whole, so each copy's JSON is parsed once rather than once for each choice read from it.
  const rows = await all<{ user_id: string; last_seen: string | null; photo: string | null; about: string | null }>(
    `SELECT user_id, s->>'lastSeen' AS last_seen, s->>'photoVisibility' AS photo, s->>'aboutVisibility' AS about
       FROM (SELECT user_id, json::json->'settings' AS s FROM docs WHERE user_id = ANY(?::text[]) OFFSET 0) d`,
    [ids],
  );
  const vis = (v: string | null): Visibility => (v ?? "everyone") as Visibility;
  return new Map(rows.map((r) => [r.user_id, { lastSeen: vis(r.last_seen), photo: vis(r.photo), about: vis(r.about) }]));
}
