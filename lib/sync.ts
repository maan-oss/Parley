// Delta sync: how a browser that keeps a copy of Parley on the device (lib/device-store.ts) asks the server only for what
// changed since it last synced, instead of the whole state. Shared by the browser and the server (lib/server/sync.ts).
//
// Two kinds of change are tracked differently:
// - Messages: every change to a person's message rows takes the next number from one sequence (messages.rev, and
//   message_gone for removals), and the person's saved copy records the highest it has reached (docs.rev). A device sends
//   the number it has seen (its cursor), and gets the rows above it. Live events carry the numbers too, so a device that is
//   connected keeps its cursor current without asking (see `advance`).
// - Everything else (chats, people, status updates, calls, settings and the rest): the device sends a short hash of each
//   item as it holds it, and the server sends back only the items whose hash differs from its own. Nothing is kept on the
//   server for this, so a device that went wrong somehow is put right at its next sync.
//
// The hashes, and what each one covers, are in lib/sync-hash.ts. This file stays small: the app loads it at once, and the
// hashes only when it syncs.
import type { CallLog, Chat, State, Status, User } from "./types";

export const SYNC_VERSION = 1;

// The sections of the state compared as one value each. Everything in State that isn't one of the keyed collections
// (chats, users, statuses, calls) or the messages.
export const SINGLE_KEYS = [
  "version",
  "me",
  "settings",
  "broadcasts",
  "mutedUpdates",
  "scheduled",
  "reminders",
  "callbacks",
  "shortcuts",
  "folders",
  "labels",
  "communities",
  "favorites",
  "blocked",
  "removedContacts",
  "reports",
  "onboarding",
  "meet",
  "family",
  "callMax",
  "callRelay",
  "senderKeys",
  "androidTelecom",
  "plusOn",
  "plus",
] as const satisfies readonly (keyof State)[];
export type SingleKey = (typeof SINGLE_KEYS)[number];

// What a device holds: per collection, each item's id and hash, in the order it holds them (chats, statuses and calls);
// people by id; a hash for each single section; and one hash over everyone's presence.
export interface SyncHave {
  chats: [string, string][];
  statuses: [string, string][];
  calls: [string, string][];
  users: Record<string, string>;
  one: Partial<Record<SingleKey, string>>;
  presence: string;
}

export interface SyncRequest {
  v: number;
  // Where this device's messages stand: "<epoch>.<rev>" (see cursorOf).
  cursor: string;
  have: SyncHave;
}

// A keyed collection's changes: the items to put in (as the server sends them, still sealed), and, when the device's list
// differs in what it holds or in its order, every id in the server's order. Items not in `ids` are gone.
export interface ListDelta<T> {
  set: T[];
  ids?: string[];
}

export interface SyncDelta {
  v: number;
  // The device's cursor after this delta.
  cursor: string;
  // The cursor is too old, from another database, or ahead of the server: the device loads everything again (fetchState).
  reset?: true;
  chats?: ListDelta<Chat>;
  statuses?: ListDelta<Status>;
  calls?: ListDelta<CallLog>;
  users?: { set: User[]; ids?: string[] };
  // A single section's new value. null: the server has none, so the device drops it.
  one?: Partial<Record<SingleKey, unknown>>;
  // Everyone's presence, when it changed: [id, online (1 or 0), lastSeen].
  presence?: [string, 0 | 1, number | null][];
  // Messages added or changed since the cursor, as the server keeps them (sealed), oldest change first.
  messages?: State["messages"][string];
  // Messages removed since the cursor: [chatId, messageId]. An empty messageId means every message of that chat up to then
  // (the chat was cleared or left).
  gone?: [string, string][];
  // Chats with more changes than one page: their messages above are the newest page, and replace what the device holds.
  // The value says whether older messages are still on the server (historyMore).
  fresh?: Record<string, boolean>;
}

// ----- Cursors -----

export function cursorOf(epoch: string, rev: number): string {
  return `${epoch}.${rev}`;
}

export function parseCursor(cursor: unknown): { epoch: string; rev: number } | null {
  if (typeof cursor !== "string") return null;
  const m = /^([A-Za-z0-9]{4,32})\.(\d{1,18})$/.exec(cursor);
  if (!m) return null;
  const rev = Number(m[2]);
  return Number.isSafeInteger(rev) ? { epoch: m[1], rev } : null;
}

// A live event's message numbers: [the copy's rev before the change, after it]. A device whose cursor is at or past the
// first moves to the second: nothing it hasn't seen lies between. A gap (an event this tab missed) leaves the cursor where
// it was, and the next sync fetches what is missing.
export function advance(cursor: string, rev: readonly [number, number] | undefined): string {
  const at = parseCursor(cursor);
  if (!at || !rev) return cursor;
  const [from, to] = rev;
  if (from > at.rev || to <= at.rev) return cursor;
  return cursorOf(at.epoch, to);
}
