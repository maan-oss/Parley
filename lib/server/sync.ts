import { all } from "./pg";
import { HISTORY_PAGE, projectBase } from "./projection";
import { archivedChats } from "./archive";
import { hydrateMessages } from "./sender-keys";
import { TIMER_MS } from "./retention";
import { goneHorizon, syncCursor, syncEpoch } from "./sync-epoch";
import { SINGLE_KEYS, SYNC_VERSION, parseCursor, type ListDelta, type SyncDelta, type SyncHave } from "../sync";
import { callHash, chatHash, presenceHash, singleHash, statusHash, userHash } from "../sync-hash";
import type { Message, State } from "../types";

// Delta sync, the server's side (lib/sync.ts has the rules both sides share). A browser with a copy on the device sends
// where its messages stand and a hash of everything else it holds; this answers with what differs. It reads the same
// projection a full load does (lib/server/projection.ts), so what it sends is exactly what a full load would have.

// Requests are checked before anything is read: a list is at most this long, and an id or hash at most this many characters.
const MAX_ITEMS = 20_000;
const MAX_TEXT = 128;

function isText(v: unknown): v is string {
  return typeof v === "string" && v.length <= MAX_TEXT;
}

function pairs(v: unknown): [string, string][] | null {
  if (!Array.isArray(v) || v.length > MAX_ITEMS) return null;
  for (const p of v) if (!Array.isArray(p) || p.length !== 2 || !isText(p[0]) || !isText(p[1])) return null;
  return v as [string, string][];
}

function record(v: unknown): Record<string, string> | null {
  if (!v || typeof v !== "object" || Array.isArray(v)) return null;
  const entries = Object.entries(v as Record<string, unknown>);
  if (entries.length > MAX_ITEMS) return null;
  for (const [k, h] of entries) if (k.length > MAX_TEXT || !isText(h)) return null;
  return v as Record<string, string>;
}

// The request's `have`, checked, or null when it isn't one.
export function readHave(v: unknown): SyncHave | null {
  if (!v || typeof v !== "object") return null;
  const h = v as Record<string, unknown>;
  const chats = pairs(h.chats);
  const statuses = pairs(h.statuses);
  const calls = pairs(h.calls);
  const users = record(h.users);
  const one = record(h.one);
  if (!chats || !statuses || !calls || !users || !one || !isText(h.presence)) return null;
  return { chats, statuses, calls, users, one, presence: h.presence };
}

// The items whose hash differs from the device's, and every id in order when the device's list differs in what it holds
// or how it is ordered.
function diffList<T extends { id: string }>(items: T[], have: [string, string][], hash: (item: T) => string): ListDelta<T> | undefined {
  const known = new Map(have);
  const set = items.filter((item) => known.get(item.id) !== hash(item));
  const sameIds = have.length === items.length && items.every((item, i) => have[i][0] === item.id);
  if (set.length === 0 && sameIds) return undefined;
  return sameIds ? { set } : { set, ids: items.map((i) => i.id) };
}

// Whether a message is still shown under its chat's disappearing timer (docs.ts pruneState keeps the same rule).
function kept(state: State, now: number): (m: Message) => boolean {
  const timers = new Map(state.chats.map((c) => [c.id, c.disappearing !== "off" ? TIMER_MS[c.disappearing] : undefined]));
  return (m) => {
    const ttl = timers.get(m.chatId);
    return !ttl || m.starred || now - m.createdAt < ttl;
  };
}

export async function syncFor(userId: string, cursor: unknown, have: SyncHave): Promise<SyncDelta | null> {
  const base = await projectBase(userId);
  if (!base) return null;
  const { state, rev } = base;
  const next = await syncCursor(rev);
  const at = parseCursor(cursor);
  // A cursor from another database, ahead of this copy (a database restored from a backup), or older than the removal notes
  // still kept: the device can't be brought up to date from it, so it loads everything again.
  if (!at || at.epoch !== (await syncEpoch()) || at.rev > rev || at.rev < (await goneHorizon())) return { v: SYNC_VERSION, cursor: next, reset: true };

  const delta: SyncDelta = { v: SYNC_VERSION, cursor: next };
  const chats = diffList(state.chats, have.chats, chatHash);
  if (chats) delta.chats = chats;
  const statuses = diffList(state.statuses, have.statuses, statusHash);
  if (statuses) delta.statuses = statuses;
  const calls = diffList(state.calls, have.calls, callHash);
  if (calls) delta.calls = calls;

  const users = Object.values(state.users);
  const changedUsers = users.filter((u) => have.users[u.id] !== userHash(u));
  const sameUsers = Object.keys(have.users).length === users.length && users.every((u) => Object.hasOwn(have.users, u.id));
  if (changedUsers.length || !sameUsers) delta.users = sameUsers ? { set: changedUsers } : { set: changedUsers, ids: users.map((u) => u.id) };
  if (have.presence !== presenceHash(state.users)) delta.presence = users.map((u) => [u.id, u.online ? 1 : 0, u.lastSeen ?? null]);

  const one: NonNullable<SyncDelta["one"]> = {};
  for (const key of SINGLE_KEYS) {
    if (have.one[key] !== singleHash(key, state[key])) one[key] = state[key] ?? null;
  }
  if (Object.keys(one).length) delta.one = one;

  // Messages: the rows changed since the cursor, as the copy holds them now. Both reads stop at the copy's rev, so what is
  // sent and the cursor that comes with it describe the same moment.
  if (at.rev < rev) {
    const [changed, gone] = await Promise.all([
      all<{ chat_id: string; id: string }>("SELECT chat_id, id FROM messages WHERE user_id = ? AND rev > ? AND rev <= ? ORDER BY rev", [userId, at.rev, rev]),
      all<{ chat_id: string; id: string }>("SELECT chat_id, id FROM message_gone WHERE user_id = ? AND rev > ? AND rev <= ? ORDER BY rev", [userId, at.rev, rev]),
    ]);
    if (gone.length) delta.gone = gone.map((g) => [g.chat_id, g.id]);
    const byChat = new Map<string, Set<string>>();
    for (const r of changed) {
      let ids = byChat.get(r.chat_id);
      if (!ids) byChat.set(r.chat_id, (ids = new Set()));
      ids.add(r.id);
    }
    const show = kept(state, Date.now());
    const out: Message[] = [];
    let archived: Set<string> | undefined;
    for (const [chatId, ids] of byChat) {
      const list = (state.messages[chatId] ?? []).filter(show);
      if (ids.size > HISTORY_PAGE) {
        // More changed than one page holds: the device takes the newest page instead, and loads the rest as it would after a
        // full load (lib/message-pages.ts).
        const sorted = [...list].sort((a, b) => a.createdAt - b.createdAt);
        out.push(...sorted.slice(-HISTORY_PAGE));
        archived ??= await archivedChats(userId);
        (delta.fresh ??= {})[chatId] = sorted.length > HISTORY_PAGE || archived.has(chatId);
      } else {
        for (const m of list) if (ids.has(m.id)) out.push(m);
      }
    }
    if (out.length) delta.messages = await hydrateMessages(out);
  }
  return delta;
}
