// Folding a delta (lib/sync.ts) into the state, once the browser has opened what was sealed in it (lib/sync-client.ts). Pure,
// so the reducer applies it (the "synced" operation in lib/ops.ts) to the state as it is at that moment.
import { SINGLE_KEYS, type ListDelta, type SyncDelta } from "./sync";
import { isMoney } from "./is-money";
import { TIMER_MS, outlived } from "./server/retention";
import { keepOpened } from "./message-pages";
import type { Chat, Message, State, Status, User } from "./types";

// A delta with everything sealed in it opened: the chats (names, drafts), the status updates and the messages.
export interface OpenedDelta {
  delta: SyncDelta;
  chats?: ListDelta<Chat>;
  statuses?: ListDelta<Status>;
  messages: Message[];
}

// Puts a list's changes in: changed items replace the device's, `ids` (when sent) says which items there are and in what
// order. `keep` carries over what the browser keeps for itself on an item.
function mergeList<T extends { id: string }>(current: T[], change: ListDelta<T> | undefined, keep?: (fresh: T, old: T) => T): T[] {
  if (!change) return current;
  const old = new Map(current.map((i) => [i.id, i]));
  const set = new Map(change.set.map((i) => [i.id, i]));
  const pick = (id: string): T | undefined => {
    const next = set.get(id);
    const was = old.get(id);
    if (next) return was && keep ? keep(next, was) : next;
    return was;
  };
  if (change.ids) return change.ids.map(pick).filter((i): i is T => i !== undefined);
  return current.map((i) => pick(i.id) ?? i);
}

// Messages past their chat's disappearing timer, as the server hides them. One marked to be kept is kept only as what that is for: an
// entry of who owes who. Words sent with the mark go like the rest.
function prune(messages: State["messages"], chats: Chat[], now: number): State["messages"] {
  let out = messages;
  for (const c of chats) {
    if (c.disappearing === "off") continue;
    const ttl = TIMER_MS[c.disappearing];
    const list = out[c.id];
    if (!ttl || !list) continue;
    const past = (m: Message) => m.ticks !== "sending" && outlived(m.meta.keep && !isMoney(m) && !m.meta.undecryptable ? { ...m, meta: { ...m.meta, keep: undefined } } : m, ttl, now);
    if (list.some(past)) out = { ...out, [c.id]: list.filter((m) => !past(m)) };
  }
  return out;
}

// The state with an opened delta folded in. Messages still on their way out (ticks "sending") are kept whatever the delta
// says. A chat whose older messages haven't all loaded yet takes no change older than what it holds: those arrive with its
// older pages, as they are. `now` is when the delta was taken, for the disappearing timers.
export function mergeDelta(state: State, opened: OpenedDelta, now: number): State {
  const { delta } = opened;
  const chats = mergeList(state.chats, opened.chats, (fresh, old) => (old.historyMore === undefined ? fresh : { ...fresh, historyMore: old.historyMore }));

  let users = state.users;
  if (delta.users) {
    const next: Record<string, User> = delta.users.ids ? {} : { ...users };
    if (delta.users.ids) for (const id of delta.users.ids) if (users[id]) next[id] = users[id];
    for (const u of delta.users.set) next[u.id] = { ...u, isMe: u.id === state.me.id };
    users = next;
  }
  if (delta.presence) {
    const next = { ...users };
    for (const [id, online, lastSeen] of delta.presence) if (next[id]) next[id] = { ...next[id], online: online === 1, lastSeen };
    users = next;
  }

  let messages = { ...state.messages };
  // Removed: one message, or (an empty id) every message of the chat that the device held.
  for (const [chatId, id] of delta.gone ?? []) {
    const list = messages[chatId];
    if (!list) continue;
    messages[chatId] = id ? list.filter((m) => m.id !== id) : list.filter((m) => m.ticks === "sending");
  }
  const byChat = new Map<string, Message[]>();
  for (const m of opened.messages) {
    let list = byChat.get(m.chatId);
    if (!list) byChat.set(m.chatId, (list = []));
    list.push(m);
  }
  const more = new Map<string, boolean>();
  for (const [chatId, list] of byChat) {
    const had = messages[chatId] ?? [];
    if (delta.fresh && Object.hasOwn(delta.fresh, chatId)) {
      const ids = new Set(list.map((m) => m.id));
      const opened = new Map(had.map((m) => [m.id, m]));
      messages[chatId] = [...list.map((m) => keepOpened(m, opened.get(m.id))), ...had.filter((m) => m.ticks === "sending" && !ids.has(m.id))].sort((a, b) => a.createdAt - b.createdAt);
      more.set(chatId, delta.fresh[chatId]);
      continue;
    }
    const chat = chats.find((c) => c.id === chatId);
    const oldest = had.reduce((min, m) => Math.min(min, m.createdAt), Infinity);
    const index = new Map(had.map((m, i) => [m.id, i]));
    const next = [...had];
    const added: Message[] = [];
    for (const m of list) {
      const at = index.get(m.id);
      if (at !== undefined) next[at] = keepOpened(m, had[at]);
      else if (!(chat?.historyMore && m.createdAt < oldest)) added.push(m);
    }
    messages[chatId] = added.length ? [...next, ...added].sort((a, b) => a.createdAt - b.createdAt) : next;
  }
  // Chats that are gone take their messages with them; a broadcast list's thread stays while the list does.
  if (opened.chats?.ids) {
    const lists = new Set(((delta.one?.broadcasts as State["broadcasts"] | undefined) ?? state.broadcasts).map((b) => b.id));
    const present = new Set(chats.map((c) => c.id));
    for (const chatId of Object.keys(messages)) if (!present.has(chatId) && !lists.has(chatId)) delete messages[chatId];
  }
  const withMore = more.size ? chats.map((c) => (more.has(c.id) ? { ...c, historyMore: more.get(c.id) } : c)) : chats;
  messages = prune(messages, withMore, now);
  // A one-to-one chat shows the other person's photo as this browser has them (a sealed one opened here, lib/e2e/profile.ts):
  // the chat's own photo isn't compared (lib/sync-hash.ts), so a newer person in this delta brings it up to date.
  const shown = withMore.map((c) => {
    if (c.kind !== "direct") return c;
    const partner = users[c.memberIds.find((id) => id !== state.me.id) ?? ""];
    return partner && c.photo !== partner.photo ? { ...c, photo: partner.photo } : c;
  });

  const next: State = {
    ...state,
    chats: shown,
    users,
    statuses: mergeList(state.statuses, opened.statuses),
    calls: mergeList(state.calls, delta.calls),
    messages,
  };
  const loose = next as unknown as Record<string, unknown>;
  for (const [key, value] of Object.entries(delta.one ?? {})) {
    if (!(SINGLE_KEYS as readonly string[]).includes(key)) continue;
    if (value === null) delete loose[key];
    else loose[key] = value;
  }
  // `me` and the people list carry the same person: a newer copy in the people list brings `me` up to date too.
  const meUser = delta.users?.set.find((u) => u.id === next.me.id);
  if (meUser && !delta.one?.me) {
    next.me = { ...next.me, ...meUser, isMe: true };
    // A business profile that was turned off is missing from the newer copy, so it goes here too (lib/ops.ts, upsertUsers).
    if (meUser.business === undefined) delete next.me.business;
  }
  return next;
}
