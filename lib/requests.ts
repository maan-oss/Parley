import { isMuted } from "./mute";
import type { Chat, State } from "./types";

// Message requests and groups on their safety card, as the screens see them. The server decides which chats these are
// (lib/server/screening.ts) and says so in each chat's `screen`.

// A one-to-one chat someone outside your contacts started, not accepted yet.
export function isRequest(chat: Pick<Chat, "screen">): boolean {
  return chat.screen?.kind === "request";
}

// A group someone outside your contacts added you to, still on its safety card.
export function onSafetyCard(chat: Pick<Chat, "screen">): boolean {
  return chat.screen?.kind === "group";
}

// A chat that makes no sound and raises no alert, and whose unread count stays out of the Chats badge: one that is muted,
// a message request, or a group on its safety card. A mention gets through a mute, never through a request or a card.
export function isQuiet(chat: Pick<Chat, "screen" | "mutedUntil">, now = Date.now()): boolean {
  return !!chat.screen || isMuted(chat, now);
}

// The other person in a one-to-one chat.
function partnerIn(chat: Chat, meId: string): string | undefined {
  return chat.memberIds.find((id) => id !== meId);
}

// The requests listed under Message requests, newest first: chats with something from the other person in them, from
// someone not blocked. A request with nothing in it yet (they opened the chat and haven't written) isn't shown anywhere.
export function requestChats(state: Pick<State, "chats" | "messages" | "blocked" | "me">): Chat[] {
  return state.chats
    .filter((c) => {
      if (!isRequest(c) || c.locked) return false;
      const other = partnerIn(c, state.me.id);
      if (!other || state.blocked.includes(other)) return false;
      return (state.messages[c.id] ?? []).some((m) => m.senderId === other && m.kind !== "system" && m.kind !== "pin");
    })
    .sort((a, b) => b.lastAt - a.lastAt);
}

// Whether a chat belongs in Chats (and search, the forward list and the other places chats are picked from): every chat
// but the message requests, which have their own list.
export function inChats(chat: Pick<Chat, "screen">): boolean {
  return !isRequest(chat);
}
