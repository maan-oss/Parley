import { isMode } from "../presence";
import type { PresenceMode } from "../types";
import { callAtOf } from "./db";
import { all, ifRolledBack, one, run, tx, txVersions } from "./pg";
import { DAY, normaliseState } from "../defaults";
import { TIMER_MS, keptCallLogs } from "./retention";
import { isLive } from "../status";
import { reduce, type Op } from "../ops";
import { holdsEntries, holdsEnvelope, isGroupCipher } from "../e2e/envelope";
import { dropUnreferenced } from "./sender-keys";
import { HEAVY_ROWS, cutArchive, messageIdsOf, noteHeavy, takeArchived } from "./archive";
import type { Message, State, Visibility } from "../types";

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
  // The highest number from the message_rev sequence that this person's message rows (and removals) have taken: where a
  // device that has seen everything stands for delta sync (lib/sync.ts).
  rev: number;
}

const g = globalThis as typeof globalThis & { __parleyDocs?: Map<string, Entry> };
const copies: Map<string, Entry> = (g.__parleyDocs ??= new Map());

// Limits on the copies kept in memory (least recently used go first).
const MAX_COPIES = Number(process.env.PARLEY_DOC_CACHE_COPIES) || 500;
const MAX_MESSAGES = Number(process.env.PARLEY_DOC_CACHE_MESSAGES) || 500_000;

// A rollback can undo a save that was already kept here: that person's copy is let go and read again (writeDoc, ifRolledBack).
// Only theirs: with a big group's message written to thousands of copies at once, one collision dropping every copy in
// memory made each of them be read again.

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

// Every write of a message row takes the next number from message_rev, so a device can ask for the rows changed since a
// number it has seen (lib/server/sync.ts). The person's copy keeps the highest (docs.rev). sealed_at is when the row first
// took the envelope it holds (lib/server/envelopes.ts): a reaction or a star written later doesn't move it.
const UPSERT_MESSAGE =
  "INSERT INTO messages (user_id, id, chat_id, created_at, json, rev, sealed_at) VALUES (?, ?, ?, ?, ?, nextval('message_rev'), ?) ON CONFLICT(user_id, id) DO UPDATE SET chat_id = excluded.chat_id, created_at = excluded.created_at, json = excluded.json, rev = excluded.rev, sealed_at = CASE WHEN excluded.sealed_at IS NULL THEN NULL ELSE COALESCE(messages.sealed_at, excluded.sealed_at) END RETURNING rev";

// An envelope cut for a person with none of their devices in it (the sender's copy, when they send from their only device) holds
// nothing to clear: it takes no clock, so it never waits for the sweep (lib/server/envelopes.ts) and can be put away with the
// rest of the old messages (lib/server/archive.ts).
async function upsertMessage(userId: string, chatId: string, m: Message): Promise<number> {
  const sealed = holdsEntries(m) ? Date.now() : null;
  const row = await one<{ rev: number }>(UPSERT_MESSAGE, [userId, m.id, chatId, m.createdAt, JSON.stringify(m), sealed]);
  return row?.rev ?? 0;
}

// The envelopes lib/server/envelopes.ts has just cleared in the database, cleared in the copy held here too, so their memory
// goes with them. A copy another process holds keeps them until it is read again. That is harmless: a device opens what it
// kept either way, and a change that process writes to one of those messages only puts its envelope back for another round.
export function clearedInMemory(userId: string, ids: readonly string[], cipher: string): void {
  ciphersInMemory(userId, new Map(ids.map((id) => [id, cipher])));
}

// clearedInMemory with a cipher of its own for each message: the envelopes lib/server/envelopes.ts has just cut down to the
// devices that haven't opened them yet (stripOpened).
export function ciphersInMemory(userId: string, ciphers: ReadonlyMap<string, string>): void {
  const e = copies.get(userId);
  if (!e) return;
  for (const [id, cipher] of ciphers) {
    const m = e.refs.get(id);
    if (!m || !holdsEnvelope(m)) continue;
    const next = { ...m, cipher };
    const list = e.lists.get(m.chatId);
    const at = list ? list.indexOf(m) : -1;
    if (!list || at < 0) continue;
    list[at] = next;
    e.refs.set(id, next);
  }
}

// A removed message leaves a note with a number of its own, so a device that had it drops it at its next sync. An empty id
// stands for every message of the chat (it was cleared, or left). The notes are kept for 30 days (pruneGone).
async function noteGone(userId: string, gone: [string, string][]): Promise<number> {
  if (gone.length === 0) return 0;
  const row = await one<{ rev: number | null }>(
    "WITH t AS (INSERT INTO message_gone (user_id, chat_id, id, rev, at) SELECT ?, c, i, nextval('message_rev'), ? FROM unnest(?::text[], ?::text[]) AS u(c, i) RETURNING rev) SELECT max(rev) AS rev FROM t",
    [userId, Date.now(), gone.map((g) => g[0]), gone.map((g) => g[1])],
  );
  return row?.rev ?? 0;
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
      let rev = 0;
      for (const [chatId, list] of Object.entries(legacy)) for (const m of list) rev = Math.max(rev, await upsertMessage(userId, chatId, m));
      await run("UPDATE docs SET json = ?, rev = GREATEST(rev, ?) WHERE user_id = ?", [JSON.stringify(rest), rev, userId]);
      txVersions()?.map.delete(userId);
    }
    return JSON.stringify(rest);
  });
}

// Reads one copy from the database. A copy saved before messages had rows keeps them in its JSON: they are added as rows
// here, and the copy is saved again without them. Adding is safe to repeat, so a conversion stopped part-way is finished
// by the next read; nothing already in the rows is removed.
async function loadEntry(userId: string): Promise<Entry | null> {
  const row = await one<{ json: string; version: string; rev: number | null }>("SELECT json, xmin::text AS version, rev FROM docs WHERE user_id = ?", [userId]);
  if (!row) return null;
  const json = row.json.includes('"messages":{"') ? await copyWithoutLegacy(userId) : row.json;
  if (json === null) return null;
  // A converted copy has a newer version than the one read here, so the next read sees the change and reads it again.
  const e: Entry = { state: JSON.parse(json) as State, lists: new Map(), refs: new Map(), count: 0, version: row.version, rev: row.rev ?? 0 };
  const rows = await all<{ chat_id: string; json: string }>("SELECT chat_id, json FROM messages WHERE user_id = ? ORDER BY created_at, seq", [userId]);
  for (const r of rows) {
    const m = JSON.parse(r.json) as Message;
    const list = e.lists.get(r.chat_id) ?? [];
    list.push(m);
    e.lists.set(r.chat_id, list);
    e.refs.set(m.id, m);
  }
  e.count = rows.length;
  // A copy this big has old rows to put away (lib/server/archive.ts): it is looked at first.
  if (e.count > HEAVY_ROWS) noteHeavy(userId);
  e.state = { ...e.state, messages: Object.fromEntries(e.lists) };
  return e;
}

// Writes the messages that differ from what was last saved: new ones, changed ones, and ones that are gone. A group message's
// one sealed copy goes with the last saved copy that points to it (lib/server/sender-keys.ts). Returns the highest rev the
// writes took, or 0 when no message changed.
async function persist(userId: string, e: Entry, messages: State["messages"]): Promise<number> {
  const sealedGone: string[] = [];
  const notes: [string, string][] = [];
  // Chats emptied (cleared) or gone from the copy: their put-away messages go too (lib/server/archive.ts).
  const cut: string[] = [];
  let top = 0;
  const gone = (m: Message) => {
    if (isGroupCipher(m.cipher)) sealedGone.push(m.id);
  };
  for (const [chatId, list] of Object.entries(messages)) {
    const before = e.lists.get(chatId);
    if (before === list) continue;
    if (list.length === 0) cut.push(chatId);
    let added = 0;
    for (const m of list) {
      const old = e.refs.get(m.id);
      if (old === m) continue;
      if (old === undefined) added += 1;
      top = Math.max(top, await upsertMessage(userId, chatId, m));
      e.refs.set(m.id, m);
    }
    // Nothing was dropped unless the list is shorter than what it had plus what was added.
    const removed = (before?.length ?? 0) + added - list.length;
    if (removed > 0 && before) {
      const kept = new Set(list.map((m) => m.id));
      // A chat emptied at once (cleared) leaves one note for all of it, not one per message.
      if (list.length === 0) notes.push([chatId, ""]);
      for (const m of before) {
        if (kept.has(m.id)) continue;
        await run("DELETE FROM messages WHERE user_id = ? AND id = ?", [userId, m.id]);
        e.refs.delete(m.id);
        gone(m);
        if (list.length > 0) notes.push([chatId, m.id]);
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
    if (before.length) notes.push([chatId, ""]);
    cut.push(chatId);
    e.count -= before.length;
    e.lists.delete(chatId);
  }
  if (sealedGone.length) await dropUnreferenced(sealedGone);
  await cutArchive(userId, cut);
  return Math.max(top, await noteGone(userId, notes));
}

async function entryOf(userId: string): Promise<Entry | null> {
  // Asked again within one transaction (a message goes over its sender's and each reader's copy a dozen times), the version is
  // the one already read, or the one its own save made: under a serializable transaction, or with the row locked, nothing else can
  // change it.
  const versions = txVersions();
  const known = versions?.map.get(userId);
  const held = known === undefined ? undefined : copies.get(userId);
  if (held && held.version === known) {
    keep(userId, held);
    return held;
  }
  const current = await one<{ version: string }>("SELECT xmin::text AS version FROM docs WHERE user_id = ?", [userId]);
  if (!current) {
    copies.delete(userId);
    versions?.map.delete(userId);
    return null;
  }
  if (versions && (versions.still || versions.locked.has(userId))) versions.map.set(userId, current.version);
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

// The copy as readDoc gives it, with the rev its message rows have reached (lib/server/sync.ts). Both come from one read, so
// every message change numbered up to that rev is in the copy, and none above it.
export async function readDocAt(userId: string): Promise<{ state: State; rev: number } | null> {
  const e = await entryOf(userId);
  return e ? { state: pruneState(normaliseState(e.state)), rev: e.rev } : null;
}

// What a save did to the person's message rows: the copy's rev before it and after it. The two are equal when no message changed.
export type RevSpan = [number, number];

// Saves a copy. Reading the copy's messages and writing the save are one transaction, so two saves can't interleave.
// Every save of a person's copy writes their docs row, so two saves of the same copy never both commit side by side: the
// database makes the second run again after the first (lib/server/pg.ts). A person's revs therefore only grow in commit
// order, and a device that has seen rev N has seen every change to their messages numbered N or below.
export async function writeDoc(userId: string, state: State): Promise<RevSpan> {
  return tx(async () => {
    const { messages, ...rest } = state;
    // Loaded before the copy is saved, so an older copy's messages are read from its rows, not lost to the overwrite.
    const e = (await entryOf(userId)) ?? { state, lists: new Map(), refs: new Map(), count: 0, version: "", rev: 0 };
    // persist changes the copy in memory as it writes, so a rollback must take it away (read again next time).
    ifRolledBack(() => copies.delete(userId));
    const from = e.rev;
    const rev = Math.max(from, await persist(userId, e, messages));
    const saved = await one<{ version: string }>(
      "INSERT INTO docs (user_id, json, call_at, rev) VALUES (?, ?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET json = excluded.json, call_at = excluded.call_at, rev = excluded.rev RETURNING xmin::text AS version",
      [userId, JSON.stringify(rest), callAtOf(state), rev],
    );
    keep(userId, { ...e, state, version: saved?.version ?? "", rev });
    // Its own save holds the row until the end.
    if (saved) txVersions()?.map.set(userId, saved.version);
    return [from, rev] as RevSpan;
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
// One person's copy is changed by one save at a time: the row lock taken first makes a second save of the same copy wait
// for the first to commit, and then read what it wrote. Saves of different people's copies don't wait for each other.
// Brings put-away messages (lib/server/archive.ts) that `ids` name back into the copy and its rows, so a change to an old
// message (a reaction, an edit, a star, a delete) finds it. Each takes a new rev, so devices hear of it with the change.
// Run while holding the copy's row. Returns how many came back.
async function thawInto(userId: string, ids: readonly string[]): Promise<number> {
  if (ids.length === 0) return 0;
  const e = await entryOf(userId);
  if (!e) return 0;
  const missing = [...new Set(ids)].filter((id) => !e.refs.has(id));
  if (missing.length === 0) return 0;
  const back = await takeArchived(userId, missing);
  if (back.size === 0) return 0;
  // The copy in memory changes as the rows are written, so a rollback must take it away (read again next time).
  ifRolledBack(() => copies.delete(userId));
  const messages = { ...e.state.messages };
  for (const m of back.values()) {
    e.rev = Math.max(e.rev, await upsertMessage(userId, m.chatId, m));
    const list = e.lists.get(m.chatId) ?? [];
    let at = list.length;
    while (at > 0 && list[at - 1].createdAt > m.createdAt) at--;
    list.splice(at, 0, m);
    e.lists.set(m.chatId, list);
    messages[m.chatId] = list;
    e.refs.set(m.id, m);
    e.count += 1;
  }
  e.state = { ...e.state, messages };
  return back.size;
}

// thawInto on its own, for a check that reads the copy before any change is made to it (lib/server/engine.ts, commitOp): the
// copy's row takes the new rev, so every server reads it again with these messages in it.
export async function thawMessages(userId: string, ids: readonly string[]): Promise<void> {
  if (ids.length === 0) return;
  await tx(
    async () => {
      if (!(await one("SELECT 1 FROM docs WHERE user_id = ? FOR UPDATE", [userId]))) return;
      if ((await thawInto(userId, ids)) === 0) return;
      const e = copies.get(userId);
      if (!e) return;
      const saved = await one<{ version: string }>("UPDATE docs SET rev = GREATEST(rev, ?) WHERE user_id = ? RETURNING xmin::text AS version", [e.rev, userId]);
      e.version = saved?.version ?? "";
      txVersions()?.map.delete(userId);
    },
    { readCommitted: true },
  );
}

async function mutateDoc(userId: string, fn: (s: State) => State, ids: readonly string[] = []): Promise<{ state: State; rev: RevSpan } | null> {
  return tx(
    async () => {
      if (!(await one("SELECT 1 FROM docs WHERE user_id = ? FOR UPDATE", [userId]))) return null;
      txVersions()?.locked.add(userId);
      await thawInto(userId, ids);
      const current = await readDoc(userId);
      if (!current) return null;
      const next = fn(current);
      const rev = await writeDoc(userId, next);
      return { state: next, rev };
    },
    { readCommitted: true },
  );
}

export async function applyOps(userId: string, ops: Op[]): Promise<State | null> {
  if (ops.length === 0) return readDoc(userId);
  return (await mutateDoc(userId, (s) => ops.reduce(reduce, s), messageIdsOf(ops)))?.state ?? null;
}

// applyOps, saying what the save did to the person's message rows, for the live event that tells their tabs (engine.ts send).
export async function applyOpsAt(userId: string, ops: Op[]): Promise<RevSpan | null> {
  if (ops.length === 0) return null;
  return (await mutateDoc(userId, (s) => ops.reduce(reduce, s), messageIdsOf(ops)))?.rev ?? null;
}

// applyOpsAt, only if the copy as it stands passes `when` (a big group's message goes straight into each copy that already
// has the chat, in one transaction, without reading the copy once to check and again to change it). "skipped" when it
// doesn't pass, null when there is no copy. The new copy comes back with the rev span, for the alert that may follow.
export async function applyOpsWhen(userId: string, when: (s: State) => boolean, ops: Op[]): Promise<{ state: State; rev: RevSpan } | "skipped" | null> {
  return tx(
    async () => {
      if (!(await one("SELECT 1 FROM docs WHERE user_id = ? FOR UPDATE", [userId]))) return null;
      txVersions()?.locked.add(userId);
      await thawInto(userId, messageIdsOf(ops));
      const current = await readDoc(userId);
      if (!current) return null;
      if (!when(current)) return "skipped";
      const next = ops.reduce(reduce, current);
      const rev = await writeDoc(userId, next);
      return { state: next, rev };
    },
    { readCommitted: true },
  );
}

// Drops the notes of removed messages older than `days`, and records the highest rev dropped (gone_horizon): a device whose
// cursor is below it may have missed a removal, so it loads everything again instead (lib/server/sync.ts).
export async function pruneGone(days = 30): Promise<void> {
  const row = await one<{ rev: number | null }>("WITH d AS (DELETE FROM message_gone WHERE at < ? RETURNING rev) SELECT max(rev) AS rev FROM d", [Date.now() - days * DAY]);
  if (row?.rev === null || row?.rev === undefined) return;
  await run(
    "INSERT INTO config (key, value) VALUES ('gone_horizon', ?) ON CONFLICT (key) DO UPDATE SET value = GREATEST(config.value::bigint, EXCLUDED.value::bigint)::text",
    [String(row.rev)],
  );
}

interface Privacy {
  lastSeen: Visibility;
  photo: Visibility;
  about: Visibility;
  // The people kept from seeing presence and typing whatever the rule says (Settings.hiddenFrom).
  hidden?: ReadonlySet<string>;
  // Focus or Do Not Disturb (Settings.mode).
  mode?: PresenceMode;
}

// A person's privacy choices, from their saved settings. Accounts made before a choice existed get "everyone".
// Read by Postgres out of the saved copy (docPrivacies), so the copy itself, which for someone in big groups holds thousands of
// people, never crosses to the server to be parsed for three words.
export async function docPrivacy(userId: string): Promise<Privacy> {
  return (await docPrivacies([userId])).get(userId) ?? PRIVACY_DEFAULTS;
}

// Of these people, the ones who let others find them by their phone number (Settings → Privacy, findByNumber). Off unless
// turned on, as Signal keeps it: a number proves an account is a person, and is otherwise never used to reach them.
export async function findableByNumber(userIds: string[]): Promise<Set<string>> {
  const ids = [...new Set(userIds)];
  if (ids.length === 0) return new Set();
  const rows = await all<{ user_id: string }>(
    `SELECT user_id FROM (SELECT user_id, json::json->'settings' AS s FROM docs WHERE user_id = ANY(?::text[]) OFFSET 0) d WHERE s->>'findByNumber' = 'true'`,
    [ids],
  );
  return new Set(rows.map((r) => r.user_id));
}

export const PRIVACY_DEFAULTS: Privacy = { lastSeen: "everyone", photo: "everyone", about: "everyone" };

// docPrivacy for many people in one query. Postgres picks the three choices out of each saved copy, so the copies themselves
// (which hold a person's whole chat list) don't cross the network. Someone with no saved copy isn't in the map.
export async function docPrivacies(userIds: string[]): Promise<Map<string, Privacy>> {
  const ids = [...new Set(userIds)];
  if (ids.length === 0) return new Map();
  // OFFSET 0 keeps the inner query whole, so each copy's JSON is parsed once rather than once for each choice read from it.
  const rows = await all<{ user_id: string; last_seen: string | null; photo: string | null; about: string | null; hidden: string | null; mode: string | null }>(
    `SELECT user_id, s->>'mode' AS mode, s->>'hiddenFrom' AS hidden, s->>'lastSeen' AS last_seen, s->>'photoVisibility' AS photo, s->>'aboutVisibility' AS about
       FROM (SELECT user_id, json::json->'settings' AS s FROM docs WHERE user_id = ANY(?::text[]) OFFSET 0) d`,
    [ids],
  );
  const vis = (v: string | null): Visibility => (v ?? "everyone") as Visibility;
  return new Map(rows.map((r) => [r.user_id, { lastSeen: vis(r.last_seen), photo: vis(r.photo), about: vis(r.about), ...(isMode(r.mode) ? { mode: r.mode } : {}), ...(r.hidden && r.hidden !== "[]" ? { hidden: new Set(JSON.parse(r.hidden) as string[]) } : {}) }]));
}
