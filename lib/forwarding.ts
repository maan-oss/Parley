import type { Chat, Message } from "./types";

// Brakes on forwards, as WhatsApp has them, so rumours and fake forwards spread more slowly through family and community
// groups. Each forwarded copy carries how many times the message has been forwarded so far (meta.forwards), one more
// than the copy it was forwarded from. The count is inside the sealed payload (lib/e2e/flow.ts), so only the people a
// copy reaches can read it; the server drops one sent in the clear (lib/server/engine.ts, cleanMeta). The limits are kept
// by the browser as shipped, the way WhatsApp's are: a modified browser could leave the count out.
//
// - A forward goes to at most FORWARD_MAX_CHATS chats at once.
// - A message that has been forwarded before goes to at most one group at a time.
// - A message forwarded MANY_TIMES times or more reads "Forwarded many times" and goes to one chat at a time.
// - A forward never goes to a broadcast list, which would carry it to up to 256 chats at once.

export const FORWARD_MAX_CHATS = 5;
export const MANY_TIMES = 5;
// A count is a small whole number. Anything larger is held here, so a strange count can't do anything strange.
const COUNT_CAP = 1000;

// How many times this message has been forwarded. A forward from before the count existed counts as one, and a message
// that was never forwarded as none.
export function forwardsOf(m: Pick<Message, "forwarded" | "meta">): number {
  const n = m.meta.forwards;
  if (typeof n === "number" && Number.isFinite(n) && n >= 1) return Math.min(Math.floor(n), COUNT_CAP);
  return m.forwarded ? 1 : 0;
}

export function forwardedManyTimes(m: Pick<Message, "forwarded" | "meta">): boolean {
  return forwardsOf(m) >= MANY_TIMES;
}

// The count a forwarded copy of this message carries.
export function nextForwards(m: Pick<Message, "forwarded" | "meta">): number {
  return Math.min(forwardsOf(m) + 1, COUNT_CAP);
}

export interface ForwardLimit {
  // The most chats one forward may go to, and the most of them that may be groups.
  chats: number;
  groups: number;
  // Why the limit is lower than the usual five: the messages were forwarded many times, or forwarded before.
  reason: "many" | "forwarded" | null;
}

// The limits for forwarding these messages together: the strictest message decides.
export function forwardLimit(messages: readonly Pick<Message, "forwarded" | "meta">[]): ForwardLimit {
  if (messages.some(forwardedManyTimes)) return { chats: 1, groups: 1, reason: "many" };
  if (messages.some((m) => forwardsOf(m) > 0)) return { chats: FORWARD_MAX_CHATS, groups: 1, reason: "forwarded" };
  return { chats: FORWARD_MAX_CHATS, groups: FORWARD_MAX_CHATS, reason: null };
}

// Whether one more chat can be added to the ones picked, under the limit.
export function canAdd(picked: readonly Pick<Chat, "kind">[], next: Pick<Chat, "kind">, limit: ForwardLimit): boolean {
  if (picked.length >= limit.chats) return false;
  if (next.kind !== "direct" && picked.filter((c) => c.kind !== "direct").length >= limit.groups) return false;
  return true;
}

// The text "Search the web" looks for: a message's words, or a photo's or video's caption. Long text is cut, since a search
// engine reads only the first few hundred characters anyway.
const SEARCH_MAX = 500;
export function searchableText(m: Pick<Message, "kind" | "body" | "meta">): string {
  // An edited caption is the message's body (components/parley/messages.tsx, captionOf).
  const captioned = m.kind === "image" || m.kind === "video" || m.kind === "album";
  const text = m.kind === "text" ? m.body : captioned ? m.body || m.meta.caption || "" : "";
  return text.replace(/\s+/g, " ").trim().slice(0, SEARCH_MAX);
}

// Where "Search the web" sends the text: a plain web search, opened in a new tab.
export function webSearchUrl(text: string): string {
  return `https://www.google.com/search?q=${encodeURIComponent(text)}`;
}
