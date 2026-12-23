import type { Message, Quote } from "./types";

// "Message privately" from a message in a group: the message waits here for the private chat that opens next, which starts
// with it quoted in the reply box. Kept for a short while only, and only for a direct chat other than the one it came from.
const MAX_WAIT_MS = 30_000;
// How much of a text a quote carries. A quote shows a line or two; the whole text stays in the group.
const QUOTE_CHARS = 300;

let pending: { message: Message; at: number } | null = null;

export function setPrivateReply(message: Message) {
  pending = { message, at: Date.now() };
}

// The waiting message, if it is for this direct chat. Reading it changes nothing: the chat clears it once it has shown it.
export function peekPrivateReply(chat: { id: string; kind: string }): Message | null {
  if (!pending) return null;
  if (Date.now() - pending.at > MAX_WAIT_MS) return null;
  if (chat.kind !== "direct" || pending.message.chatId === chat.id) return null;
  return pending.message;
}

export function clearPrivateReply() {
  pending = null;
}

// The copy a reply carries for a message that lives in another chat.
export function quoteOf(message: Message): Quote {
  return { id: message.id, senderId: message.senderId, kind: message.kind, body: message.body.slice(0, QUOTE_CHARS) };
}

// The message a reply answers, for showing its quote: the one in this chat, or the copy the reply carries. A copy of a message
// since deleted where it was said (`all`, every chat's messages by chat) isn't shown: a deleted message leaves nothing anywhere.
export function quotedFrom(m: Message, messages: Message[], all: Record<string, Message[]>): Message | null {
  if (m.replyToId) {
    const here = messages.find((x) => x.id === m.replyToId);
    if (here) return here;
  }
  const q = m.meta.quote;
  if (!q) return null;
  for (const list of Object.values(all)) if (list.some((x) => x.id === q.id && x.deleted)) return null;
  return {
    id: q.id,
    chatId: m.chatId,
    senderId: q.senderId,
    kind: q.kind,
    body: q.body,
    meta: {},
    replyToId: null,
    forwarded: false,
    createdAt: m.createdAt,
    ticks: "read",
    starred: false,
    deleted: false,
    edited: false,
    reactions: {},
  };
}
