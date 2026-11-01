import { isMuted } from "./mute";
import type { CallLog, Chat, Id, State } from "./types";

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

// ----- Who counts as a contact for what loads by itself -----

// Whether the sender of a message counts as one of your contacts, for media auto-download (lib/auto-download.ts). It is
// the rule in lib/server/contacts.ts, from what this browser has: someone you share a one-to-one chat or a group with that
// you have said yes to, someone you have called or answered (a call makes two people contacts), and, on a group's safety
// card, the people the server listed as your contacts. Two differences, both on the careful side:
//   - The chat the message is in doesn't count when it is a group or a channel, as when the server decides whether someone
//     added to a group starts on its safety card (lib/server/screening.ts, startsScreened): sharing one group of strangers
//     isn't knowing them. A one-to-one chat you have said yes to does count: that yes is what makes them your contact.
//   - A call only counts when you placed it or answered it, not one that only rang.
type KnownChat = Pick<Chat, "id" | "kind" | "screen" | "memberIds">;
const knownOf = new WeakMap<readonly KnownChat[], Map<Id, Id[]>>();
const calledOf = new WeakMap<readonly CallLog[], Set<Id>>();

// For each person, the one-to-one chats and groups you have said yes to that they are in. Worked out once per list of chats.
function sharedChats(chats: readonly KnownChat[], me: Id): Map<Id, Id[]> {
  let map = knownOf.get(chats);
  if (map) return map;
  map = new Map();
  for (const c of chats) {
    if ((c.kind !== "direct" && c.kind !== "group") || c.screen || !c.memberIds.includes(me)) continue;
    for (const id of c.memberIds) {
      if (id === me) continue;
      const list = map.get(id);
      if (list) list.push(c.id);
      else map.set(id, [c.id]);
    }
  }
  knownOf.set(chats, map);
  return map;
}

function calledPeople(calls: readonly CallLog[] | undefined): Set<Id> {
  if (!calls) return new Set();
  let set = calledOf.get(calls);
  if (set) return set;
  set = new Set(calls.filter((c) => !c.chatId && !c.link && (c.direction === "out" || c.result === "answered")).map((c) => c.userId));
  calledOf.set(calls, set);
  return set;
}

export function knownSender(state: Pick<State, "me"> & { chats: readonly KnownChat[]; calls?: readonly CallLog[] }, chat: KnownChat | undefined, senderId: Id): boolean {
  const me = state.me.id;
  if (senderId === me) return true;
  if (chat?.kind === "direct" && !chat.screen) return true;
  if ((sharedChats(state.chats, me).get(senderId) ?? []).some((id) => id !== chat?.id)) return true;
  if (chat?.screen?.kind === "group" && chat.screen.contacts?.includes(senderId)) return true;
  return calledPeople(state.calls).has(senderId);
}
