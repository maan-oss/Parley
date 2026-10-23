import { all, one, run } from "./pg";
import type { Visibility } from "../types";

// "My contacts", defined once. Every privacy choice set to My contacts (last seen and online,
// profile photo, about) asks this. Someone is your contact when either:
//   - you are both in the same one-to-one chat or the same group (community announcement
//     channels don't count: they can hold everyone in a community), or
//   - you added them (calling someone from the Calls screen adds them).
// It is your list, so it runs one way: you adding someone doesn't make you their contact.
//
// A chat you haven't said yes to doesn't count (lib/server/screening.ts): a one-to-one chat someone outside your contacts
// started stays a message request until you accept or reply, and a group someone outside your contacts added you to stays
// on its safety card until you choose Stay. Until then the people in it get only what you show everyone.
export async function isContact(owner: string, other: string): Promise<boolean> {
  if (owner === other) return true;
  const shared = await one(
    `SELECT 1 FROM chat_members a
       JOIN chat_members b ON b.chat_id = a.chat_id
       JOIN chats c ON c.id = a.chat_id
       WHERE a.user_id = ? AND b.user_id = ? AND c.kind IN ('direct', 'group') AND a.screen IS NULL
       LIMIT 1`,
    [owner, other],
  );
  if (shared) return true;
  return (await one("SELECT 1 FROM contacts WHERE user_id = ? AND contact_id = ?", [owner, other])) !== undefined;
}

// Whether `other` was this person's contact before a call that started at `callStart` (ms): the same rule as isContact,
// leaving out the contact the call itself made, any chat opened during it, and a request accepted by answering it (a
// scammer's usual order: a message, then a call, then "share your screen"). A call makes the two people contacts as it is
// placed, just before it rings, so the warning before sharing a screen in a call asks this (lib/server/calls.ts,
// screenShareRisk). A contact an earlier call made still counts.
const CALL_CONTACT_MARGIN_MS = 60_000;
export async function knownBefore(owner: string, other: string, callStart: number): Promise<boolean> {
  if (owner === other) return true;
  const shared = await one(
    `SELECT 1 FROM chat_members a
       JOIN chat_members b ON b.chat_id = a.chat_id
       JOIN chats c ON c.id = a.chat_id
       WHERE a.user_id = ? AND b.user_id = ? AND c.kind IN ('direct', 'group') AND a.screen IS NULL AND c.created_at < ?
         AND (a.screen_at IS NULL OR a.screen_at < ?)
       LIMIT 1`,
    [owner, other, callStart, callStart],
  );
  if (shared) return true;
  const row = await one("SELECT 1 FROM contacts WHERE user_id = ? AND contact_id = ? AND (via IS NULL OR created_at < ?)", [owner, other, callStart - CALL_CONTACT_MARGIN_MS]);
  return row !== undefined;
}

// Everyone on this person's contact list: the same rule as isContact, for all of them at once.
export async function contactListOf(owner: string): Promise<string[]> {
  const rows = await all<{ id: string }>(
    `SELECT b.user_id AS id FROM chat_members a
       JOIN chat_members b ON b.chat_id = a.chat_id
       JOIN chats c ON c.id = a.chat_id
       WHERE a.user_id = ? AND b.user_id != ? AND c.kind IN ('direct', 'group') AND a.screen IS NULL
       UNION
       SELECT contact_id AS id FROM contacts WHERE user_id = ?`,
    [owner, owner, owner],
  );
  return rows.map((r) => r.id);
}

// Everyone who has this person on their contact list (the reverse of contactListOf).
export async function listedBy(person: string): Promise<string[]> {
  const rows = await all<{ id: string }>(
    `SELECT a.user_id AS id FROM chat_members a
       JOIN chat_members b ON b.chat_id = a.chat_id
       JOIN chats c ON c.id = a.chat_id
       WHERE b.user_id = ? AND a.user_id != ? AND c.kind IN ('direct', 'group') AND a.screen IS NULL
       UNION
       SELECT user_id AS id FROM contacts WHERE contact_id = ?`,
    [person, person, person],
  );
  return rows.map((r) => r.id);
}

// `via` says how: "call" when a call made them contacts (lib/server/calls.ts). A contact who was already there keeps how
// they were first made.
export async function addToContacts(owner: string, other: string, via: "call" | null = null) {
  await run("INSERT INTO contacts (user_id, contact_id, created_at, via) VALUES (?, ?, ?, ?) ON CONFLICT (user_id, contact_id) DO NOTHING", [owner, other, Date.now(), via]);
}

// Whether the owner's choice lets this viewer see something of theirs. You always see your own,
// and someone you've blocked sees none of it.
export async function visibleTo(rule: Visibility, owner: string, viewer: string): Promise<boolean> {
  if (owner === viewer) return true;
  if (rule === "nobody") return false;
  if (await one("SELECT 1 FROM blocks WHERE user_id = ? AND blocked_id = ?", [owner, viewer])) return false;
  return rule === "everyone" || (await isContact(owner, viewer));
}

// Whether this person's "Groups" privacy choice lets the adder put them in a group (when it's made, or
// added later). Accounts made before the choice existed allow everyone.
export async function mayAddToGroups(person: string, adder: string): Promise<boolean> {
  if (person === adder) return true;
  return visibleTo((await ruleOf(person, "groupsAdd")) as Visibility, person, adder);
}

// Whether this person's "Messages" privacy choice lets the sender open a new one-to-one chat with them (New chat,
// a broadcast list, a scheduled call, an invite link sent in a chat). A chat they already share with the sender stays
// open whatever the choice. Blocks are checked by the caller.
export async function mayMessage(person: string, sender: string): Promise<boolean> {
  if (person === sender) return true;
  const shared = await one(
    `SELECT 1 FROM chat_members a
       JOIN chat_members b ON b.chat_id = a.chat_id
       JOIN chats c ON c.id = a.chat_id
       WHERE a.user_id = ? AND b.user_id = ? AND c.kind = 'direct'
       LIMIT 1`,
    [person, sender],
  );
  if (shared) return true;
  return visibleTo((await ruleOf(person, "messagesFrom")) as Visibility, person, sender);
}

// The same, for someone who holds the person's own contact link (Settings → QR code, lib/server/contact-links.ts). The
// person shared it, so it counts as letting the holder in under My contacts. Nobody still means nobody, and blocks are
// checked by the caller, as above.
export async function mayMessageByLink(person: string, sender: string): Promise<boolean> {
  if (await mayMessage(person, sender)) return true;
  return (await ruleOf(person, "messagesFrom")) === "contacts";
}

// The saved copy's choice for one "who can" setting (lib/types.ts Settings). Read here rather than in SQL, since the JSON
// is parsed once, as the copy is. Accounts made before a choice existed allow everyone.
async function ruleOf(person: string, setting: "groupsAdd" | "messagesFrom"): Promise<string> {
  const row = await one<{ json: string }>("SELECT json FROM docs WHERE user_id = ?", [person]);
  let rule: string | null = null;
  if (row) {
    const doc = JSON.parse(row.json) as { settings?: Record<string, unknown> } | null;
    const value = doc?.settings?.[setting];
    rule = typeof value === "string" ? value : value === undefined || value === null ? null : JSON.stringify(value);
  }
  return rule ?? "everyone";
}

// Everyone who may have this person's profile on screen: anyone who shares any chat with them,
// and anyone who added them. They get the fresh profile when it or its privacy changes.
export async function audienceOf(userId: string): Promise<string[]> {
  const rows = await all<{ id: string }>(
    `SELECT b.user_id AS id FROM chat_members a
       JOIN chat_members b ON a.chat_id = b.chat_id
       WHERE a.user_id = ? AND b.user_id != ?
       UNION
       SELECT user_id AS id FROM contacts WHERE contact_id = ?`,
    [userId, userId, userId],
  );
  return rows.map((r) => r.id);
}
