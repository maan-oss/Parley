// The message history of each chat, in pages. A browser's first copy holds only the newest page of each chat (the server
// trims it, lib/server/projection.ts). The older messages are asked for a page at a time (olderMessages in app/actions.ts)
// and added as they arrive (the "older" operation in lib/ops.ts). Shared by the server and the browser.
import type { Message, State } from "./types";

const byTime = (a: Message, b: Message) => a.createdAt - b.createdAt;

// A message this browser has already opened, sent again (a sync from an older cursor, a full copy after a reload) in an envelope
// it can no longer open: an envelope opens once, and the text kept from it may not have reached the device's store before the
// page went. The copy that came keeps what changed on the server (ticks, reactions, a star), and the text read here stays,
// rather than the message turning into one that waits to be opened. A message deleted for everyone takes the copy that came.
export function keepOpened(fresh: Message, had: Message | undefined): Message {
  if (!had || fresh.deleted || !fresh.meta?.undecryptable || had.meta?.undecryptable || had.deleted) return fresh;
  return { ...fresh, body: had.body, meta: had.meta };
}

// The newest `size` messages of each chat. A chat with more says so (historyMore), so the browser asks for the rest.
export function newestPage(state: State, size: number): State {
  const messages: State["messages"] = {};
  const trimmed = new Set<string>();
  for (const [chatId, list] of Object.entries(state.messages)) {
    if (list.length <= size) {
      messages[chatId] = list;
    } else {
      messages[chatId] = [...list].sort(byTime).slice(-size);
      trimmed.add(chatId);
    }
  }
  return { ...state, messages, chats: state.chats.map((c) => (trimmed.has(c.id) ? { ...c, historyMore: true } : c)) };
}

// The copy the server sends after a resync, joined with what this browser already has: the older messages it loaded stay,
// unless the server no longer has them (the chat was cleared). A chat that finished loading stays finished.
export function keepLoadedHistory(fresh: State, current: State): State {
  const messages: State["messages"] = { ...fresh.messages };
  const chats = fresh.chats.map((c) => {
    const had = current.chats.find((x) => x.id === c.id);
    if (!had) return c;
    const opened = new Map((current.messages[c.id] ?? []).map((m) => [m.id, m]));
    const got = (fresh.messages[c.id] ?? []).map((m) => keepOpened(m, opened.get(m.id)));
    if (got.length) messages[c.id] = got;
    if (got.length) {
      const oldest = got.reduce((min, m) => Math.min(min, m.createdAt), Infinity);
      const older = (current.messages[c.id] ?? []).filter((m) => m.createdAt < oldest);
      if (older.length) messages[c.id] = [...older, ...got];
    }
    return { ...c, historyMore: !!c.historyMore && had.historyMore !== false };
  });
  return { ...fresh, chats, messages };
}
