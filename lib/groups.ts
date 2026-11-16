import type { Chat, GroupPermissions, GroupWho, Id, Message, MessageKind, State, Ticks } from "./types";

// The groups you and someone are both in, newest first (a contact's info screen, and searching for a person). Groups you've left
// are not counted; locked groups only while Locked chats are open.
export function groupsInCommon(state: Pick<State, "chats" | "me">, userId: Id, includeLocked = false): Chat[] {
  if (userId === state.me.id) return [];
  return state.chats
    .filter((c) => c.kind === "group" && !c.exited && !c.screen && (includeLocked || !c.locked) && c.memberIds.includes(userId) && c.memberIds.includes(state.me.id))
    .sort((a, b) => b.lastAt - a.lastAt);
}

// Rules about groups and broadcast lists that the browser and the server both need. The browser uses them
// to show only the controls a person may use; the server applies the same rules before anything changes.

// A new group: only admins change its name, description and photo; everyone sends, adds people and sets their own member tag.
export const DEFAULT_PERMISSIONS: GroupPermissions = { editInfo: "admins", send: "all", addMembers: "all", tags: "all", viral: "all" };

export const GROUP_WHO: GroupWho[] = ["all", "admins"];

export const GROUP_NAME_MAX = 60;
export const GROUP_DESCRIPTION_MAX = 300;

// A member tag ("Treasurer", "Class 7B parent"): a short label beside someone's name in a group, sealed under the group's key.
// The browser keeps it to this many characters; the server can only check the sealed text's length (MEMBER_TAG_SEALED_MAX).
export const MEMBER_TAG_MAX = 30;
export const MEMBER_TAG_SEALED_MAX = 400;

// Whether `actor` may set or clear `target`'s member tag in a group, by its rules: an admin anyone's, anyone else their own while
// the group lets everyone set tags. Only encrypted groups have tags (their tags are sealed under the group's key).
export function mayTag(chat: Pick<Chat, "kind" | "admins" | "permissions" | "exited" | "nameCipher">, actor: Id, target: Id): boolean {
  if (chat.kind !== "group" || chat.exited || chat.nameCipher === undefined) return false;
  if (chat.admins.includes(actor)) return true;
  return actor === target && groupPermissions(chat).tags === "all";
}

export function groupPermissions(chat: Pick<Chat, "permissions"> | null | undefined): GroupPermissions {
  return { ...DEFAULT_PERMISSIONS, ...chat?.permissions };
}

export type GroupAction = keyof GroupPermissions;

// Whether this person may do this in a group, by its current rules. Announcement channels are for admins only.
export function mayInGroup(chat: Pick<Chat, "kind" | "admins" | "permissions" | "exited">, userId: Id, action: GroupAction): boolean {
  if (chat.kind === "direct" || chat.exited) return false;
  if (chat.admins.includes(userId)) return true;
  if (chat.kind === "announcement") return false;
  return groupPermissions(chat)[action] === "all";
}

// The line a group shows when its rules change, as its key in the notices namespace (lib/notices.ts):
// "rule.sendAdmins" is "Ada changed this group's settings to allow only admins to send messages to this group".
// `you` picks the line the person who changed it reads.
export function permissionNotice(action: GroupAction, value: GroupWho, you: boolean): `rule.${GroupAction}${"Admins" | "All"}${"" | "You"}` {
  return `rule.${action}${value === "admins" ? "Admins" : "All"}${you ? "You" : ""}`;
}

// ----- Broadcast lists -----

export const BROADCAST_MAX = 256;
export const BROADCAST_NAME_MAX = 60;
export const BROADCAST_ID = /^bl_[A-Za-z0-9-]{8,64}$/;

// What a broadcast list can send: words, photos (one or an album) and voice messages.
export const BROADCAST_KINDS: MessageKind[] = ["text", "image", "album", "voice"];

export function isBroadcastId(id: string): boolean {
  return BROADCAST_ID.test(id);
}

const TICK_ORDER: Ticks[] = ["sending", "sent", "delivered", "read"];

// How far a broadcast message has got: the least far of its copies (read only once everyone has read it).
// Copies a person has since deleted from their own chat are left out.
export function broadcastTicks(message: Message, messages: Record<Id, Message[]>): Ticks {
  const copies = message.meta.copies;
  if (!copies?.length) return message.ticks;
  let lowest = TICK_ORDER.length - 1;
  let found = 0;
  for (const c of copies) {
    const copy = messages[c.chatId]?.find((m) => m.id === c.messageId);
    if (!copy) continue;
    found += 1;
    lowest = Math.min(lowest, Math.max(0, TICK_ORDER.indexOf(copy.ticks)));
  }
  return found ? TICK_ORDER[lowest] : message.ticks;
}
