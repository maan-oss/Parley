import { all, one, run } from "./pg";
import { supervisionOf } from "./family-rules";
import type { Visibility } from "../types";

// "My contacts", defined once. Every privacy choice set to My contacts (last seen and online,
// profile photo, about) asks this. Someone is your contact when either:
//   - you are both in the same one-to-one chat or the same group (community announcement
//     channels don't count: they can hold everyone in a community), or
//   - you added them (calling someone from the Calls screen adds them),
// unless you deleted them from your contacts (Chat info → Delete contact, contact_removals): then neither counts until you
// add them again. It is your list, so it runs one way: you adding someone doesn't make you their contact.
//
// A chat you haven't said yes to doesn't count (lib/server/screening.ts): a one-to-one chat someone outside your contacts
// started stays a message request until you accept or reply, and a group someone outside your contacts added you to stays
// on its safety card until you choose Stay. Until then the people in it get only what you show everyone.
export async function isContact(owner: string, other: string): Promise<boolean> {
  if (owner === other) return true;
  if (await isRemoved(owner, other)) return false;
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
  if (await isRemoved(owner, other)) return false;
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
       SELECT contact_id AS id FROM contacts WHERE user_id = ?
       EXCEPT
       SELECT contact_id AS id FROM contact_removals WHERE user_id = ?`,
    [owner, owner, owner, owner],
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
       SELECT user_id AS id FROM contacts WHERE contact_id = ?
       EXCEPT
       SELECT user_id AS id FROM contact_removals WHERE contact_id = ?`,
    [person, person, person, person],
  );
  return rows.map((r) => r.id);
}

// listedBy, asked only about these people: which of them have the person on their contact list. Someone in a group of
// thousands is listed by thousands, so a question about one or two of them shouldn't read every one.
export async function listedByAmong(person: string, among: string[]): Promise<string[]> {
  if (among.length === 0) return [];
  const rows = await all<{ id: string }>(
    `SELECT a.user_id AS id FROM chat_members a
       JOIN chat_members b ON b.chat_id = a.chat_id
       JOIN chats c ON c.id = a.chat_id
       WHERE b.user_id = ? AND a.user_id = ANY(?::text[]) AND a.user_id != ? AND c.kind IN ('direct', 'group') AND a.screen IS NULL
       UNION
       SELECT user_id AS id FROM contacts WHERE contact_id = ? AND user_id = ANY(?::text[])
       EXCEPT
       SELECT user_id AS id FROM contact_removals WHERE contact_id = ?`,
    [person, among, person, person, among, person],
  );
  return rows.map((r) => r.id);
}

// Status updates' "My contacts" is narrower than the rule above, as WhatsApp's is: two people see each other's updates only when
// each has the other as a contact of their own (a one-to-one chat they have each said yes to, or someone they added, a call
// included), and only when neither has deleted the other. Sharing a group isn't enough: joining a big group by its link would
// otherwise put a stranger in front of every member's updates. And someone whose message request is still waiting doesn't get
// the updates of the person they wrote to, nor push their own onto them, until it is accepted.
const DIRECT_LIST = `SELECT b.user_id AS id FROM chat_members a
       JOIN chat_members b ON b.chat_id = a.chat_id
       JOIN chats c ON c.id = a.chat_id
       WHERE a.user_id = ? AND b.user_id != ? AND c.kind = 'direct' AND a.screen IS NULL
       UNION
       SELECT contact_id AS id FROM contacts WHERE user_id = ?
       EXCEPT
       SELECT contact_id AS id FROM contact_removals WHERE user_id = ?`;

// Whether `owner` has `other` as a contact of their own, by a one-to-one chat or by adding them (not by a group).
async function directContact(owner: string, other: string): Promise<boolean> {
  if (await isRemoved(owner, other)) return false;
  const chat = await one(
    `SELECT 1 FROM chat_members a
       JOIN chat_members b ON b.chat_id = a.chat_id
       JOIN chats c ON c.id = a.chat_id
       WHERE a.user_id = ? AND b.user_id = ? AND c.kind = 'direct' AND a.screen IS NULL
       LIMIT 1`,
    [owner, other],
  );
  if (chat) return true;
  return (await one("SELECT 1 FROM contacts WHERE user_id = ? AND contact_id = ?", [owner, other])) !== undefined;
}

// Whether two people count as contacts for each other's status updates (both ways, as above).
export async function isStatusContact(a: string, b: string): Promise<boolean> {
  if (a === b) return true;
  return (await directContact(a, b)) && (await directContact(b, a));
}

// Everyone who counts as this person's contact for status updates: those they list as their own and who list them back.
// The same both ways, so it is also everyone whose updates this person may be shown.
export async function statusContactsOf(person: string): Promise<string[]> {
  const mine = await all<{ id: string }>(DIRECT_LIST, [person, person, person, person]);
  if (mine.length === 0) return [];
  const ids = mine.map((r) => r.id);
  const back = await all<{ id: string }>(
    `SELECT a.user_id AS id FROM chat_members a
       JOIN chat_members b ON b.chat_id = a.chat_id
       JOIN chats c ON c.id = a.chat_id
       WHERE b.user_id = ? AND a.user_id = ANY(?::text[]) AND c.kind = 'direct' AND a.screen IS NULL
       UNION
       SELECT user_id AS id FROM contacts WHERE contact_id = ? AND user_id = ANY(?::text[])
       EXCEPT
       SELECT user_id AS id FROM contact_removals WHERE contact_id = ?`,
    [person, ids, person, ids, person],
  );
  return back.map((r) => r.id);
}

// `via` says how: "call" when a call made them contacts (lib/server/calls.ts). A contact who was already there keeps how
// they were first made.
export async function addToContacts(owner: string, other: string, via: "call" | null = null) {
  await run("INSERT INTO contacts (user_id, contact_id, created_at, via) VALUES (?, ?, ?, ?) ON CONFLICT (user_id, contact_id) DO NOTHING", [owner, other, Date.now(), via]);
  await run("DELETE FROM contact_removals WHERE user_id = ? AND contact_id = ?", [owner, other]);
}

// Whether the owner deleted this person from their contacts (and hasn't added them back).
export async function isRemoved(owner: string, other: string): Promise<boolean> {
  return (await one("SELECT 1 FROM contact_removals WHERE user_id = ? AND contact_id = ?", [owner, other])) !== undefined;
}

// Chat info → Delete contact: the person stops being a contact (whatever chats are shared), until they are added back,
// which `value` false does here and any other way of adding someone does too (addToContacts).
export async function setRemoved(owner: string, other: string, value: boolean): Promise<void> {
  if (value) {
    await run("DELETE FROM contacts WHERE user_id = ? AND contact_id = ?", [owner, other]);
    await run("INSERT INTO contact_removals (user_id, contact_id, at) VALUES (?, ?, ?) ON CONFLICT (user_id, contact_id) DO NOTHING", [owner, other, Date.now()]);
  } else {
    await run("DELETE FROM contact_removals WHERE user_id = ? AND contact_id = ?", [owner, other]);
  }
}

// Whether the owner's choice lets this viewer see something of theirs. You always see your own,
// and someone you've blocked sees none of it.
export async function visibleTo(rule: Visibility, owner: string, viewer: string): Promise<boolean> {
  if (owner === viewer) return true;
  if (rule === "nobody") return false;
  if (await one("SELECT 1 FROM blocks WHERE user_id = ? AND blocked_id = ?", [owner, viewer])) return false;
  return rule === "everyone" || (await isContact(owner, viewer));
}

// What a supervised teen's family rules say about someone reaching them (lib/family.ts): let them in, hold it for the
// parent's yes, or refuse. Null when nobody supervises the person, and their own choices decide.
export type FamilyGate = "open" | "hold" | "refuse";

// Someone starting a one-to-one chat with the teen. The parent and the teen's contacts get in; anyone else waits for the
// parent ("approve") or is refused ("contacts"). The teen starting a chat themselves isn't asked here: their own reach is theirs.
export async function messageGate(teen: string, other: string): Promise<FamilyGate | null> {
  if (teen === other) return null;
  const sup = await supervisionOf(teen);
  if (!sup) return null;
  if (other === sup.parentId || (await isContact(teen, other))) return "open";
  return sup.rules.messages === "approve" ? "hold" : "refuse";
}

// Someone adding the teen to a group. The parent always may. Under "approve" everyone else waits for the parent's yes, the
// teen's contacts too; under "contacts" only contacts may; under "nobody" nobody else may.
export async function groupGate(teen: string, adder: string): Promise<FamilyGate | null> {
  if (teen === adder) return null;
  const sup = await supervisionOf(teen);
  if (!sup) return null;
  if (adder === sup.parentId) return "open";
  if (sup.rules.groups === "approve") return "hold";
  if (sup.rules.groups === "contacts" && (await isContact(teen, adder))) return "open";
  return "refuse";
}

// Whether this person's "Groups" privacy choice lets the adder put them in a group (when it's made, or
// added later). Accounts made before the choice existed allow everyone. A supervised teen's family rules decide for them.
export async function mayAddToGroups(person: string, adder: string): Promise<boolean> {
  if (person === adder) return true;
  const gate = await groupGate(person, adder);
  if (gate) return gate === "open";
  return visibleTo((await ruleOf(person, "groupsAdd")) as Visibility, person, adder);
}

// Whether this person's "Messages" privacy choice lets the sender open a new one-to-one chat with them (New chat,
// a broadcast list, a scheduled call, an invite link sent in a chat). A chat they already share with the sender stays
// open whatever the choice, unless it is held for a parent's yes or the parent said no (lib/server/family.ts). Blocks are
// checked by the caller. A supervised teen's family rules decide for them; one held for the parent counts as not yet.
export async function mayMessage(person: string, sender: string): Promise<boolean> {
  if (person === sender) return true;
  const shared = await one(
    `SELECT 1 FROM chat_members a
       JOIN chat_members b ON b.chat_id = a.chat_id
       JOIN chats c ON c.id = a.chat_id
       WHERE a.user_id = ? AND b.user_id = ? AND c.kind = 'direct' AND COALESCE(a.screen, '') NOT IN ('held', 'declined')
       LIMIT 1`,
    [person, sender],
  );
  if (shared) return true;
  const gate = await messageGate(person, sender);
  if (gate) return gate === "open";
  return visibleTo((await ruleOf(person, "messagesFrom")) as Visibility, person, sender);
}

// The same, for someone who holds the person's own contact link (Settings → QR code, lib/server/contact-links.ts). The
// person shared it, so it counts as letting the holder in under My contacts. Nobody still means nobody, and blocks are
// checked by the caller, as above. A supervised teen's code doesn't get round the family rules: a link can travel further
// than the teen meant it to.
// Someone without an account writing from a contact link (a guest chat): as anyone from the link, unless the owner takes messages
// from no one new, or is a supervised teen (a guest has no account for a parent to look at).
export async function mayGuestMessage(person: string): Promise<boolean> {
  if (await supervisionOf(person)) return false;
  const rule = await ruleOf(person, "messagesFrom");
  return rule === null || rule === "everyone" || rule === "contacts";
}

export async function mayMessageByLink(person: string, sender: string): Promise<boolean> {
  if (await mayMessage(person, sender)) return true;
  if (await supervisionOf(person)) return false;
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
