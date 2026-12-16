// Delta sync's hashes (lib/sync.ts has the rest of the shared rules): what a device says it holds, item by item, and what
// the server compares it with. Both sides hash the same thing: an item as the server sends it, minus the parts the browser
// opens (decrypts) into something else, which are compared through their sealed form instead (`comparable`). An item that
// doesn't match costs a resend, never a wrong copy. Loaded by the browser only when it syncs (lib/sync-client.ts).
import type { SingleKey } from "./sync";
import type { CallLog, Chat, Community, ScheduledCall, Settings, Status, User } from "./types";

// A stable text for any JSON value: object keys sorted, undefined left out (as JSON does), so the same content gives the
// same text whichever order its keys were set in.
export function canonical(value: unknown): string {
  if (value === null || typeof value !== "object") return value === undefined ? "null" : JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map((v) => (v === undefined || typeof v === "function" ? "null" : canonical(v))).join(",")}]`;
  const keys = Object.keys(value as Record<string, unknown>).sort();
  let out = "";
  for (const key of keys) {
    const v = (value as Record<string, unknown>)[key];
    if (v === undefined || typeof v === "function") continue;
    out += `${out ? "," : ""}${JSON.stringify(key)}:${canonical(v)}`;
  }
  return `{${out}}`;
}

// cyrb53: a fast 53-bit string hash (public domain, bryc). Not for secrets: it only says whether two copies of an item are
// the same.
function cyrb53(text: string): number {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
  h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

export function hashOf(value: unknown): string {
  return cyrb53(canonical(value)).toString(36);
}

// A hash no item has: what a device sends for an item it wants again (one it couldn't open).
export const AGAIN = "!";

// ----- What is compared -----

// A chat without what the browser keeps for itself (how far its history has loaded, the opened draft) and, for an encrypted
// group, without the name and description it opens from their sealed copies (which are compared instead).
// A sealed group photo is compared through its sealed reference. A one-to-one chat's photo is the other person's, which is
// compared with them (comparableUser) and put on the chat as the delta is folded in (lib/sync-merge.ts).
function comparableChat(c: Chat): Record<string, unknown> {
  const out: Record<string, unknown> = { ...c };
  delete out.historyMore;
  delete out.draft;
  if (out.draftCipher === "") delete out.draftCipher;
  if (c.nameCipher !== undefined) delete out.name;
  if (c.descriptionCipher !== undefined) delete out.description;
  if (c.photoCipher !== undefined || c.kind === "direct") delete out.photo;
  // A sealed banner is compared through its sealed reference too, as the photo is.
  if (c.bannerCipher !== undefined) delete out.banner;
  return out;
}

// A person without their presence, which is compared for everyone at once (presenceHash). A sealed profile (lib/e2e/profile.ts)
// is compared through its sealed fields, without what this browser opened them into.
function comparableUser(u: User): Record<string, unknown> {
  const out: Record<string, unknown> = { ...u };
  delete out.online;
  delete out.lastSeen;
  if (u.sealed) {
    delete out.about;
    delete out.photo;
    delete out.banner;
  }
  return out;
}

// A community of the communities list, without the name and description a sealed one is opened into.
function comparableCommunity(c: Community): Record<string, unknown> {
  const out: Record<string, unknown> = { ...c };
  if (c.nameCipher !== undefined) {
    delete out.name;
    delete out.description;
  }
  return out;
}

// A status update's content never changes once it is shared, so only what does (who viewed it, reactions, whether it was
// seen) is compared. Its words, look and file are sealed on the server and opened in the browser.
function comparableStatus(s: Status): Record<string, unknown> {
  const out: Record<string, unknown> = { ...s };
  delete out.body;
  delete out.bg;
  delete out.meta;
  delete out.cipher;
  delete out.envelope;
  return out;
}

export function presenceHash(users: Record<string, User>): string {
  const rows = Object.values(users)
    .map((u) => [u.id, u.online ? 1 : 0, u.lastSeen ?? null] as const)
    .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  return hashOf(rows);
}

export function chatHash(c: Chat): string {
  return hashOf(comparableChat(c));
}
export function userHash(u: User): string {
  return hashOf(comparableUser(u));
}
export function statusHash(s: Status): string {
  return hashOf(comparableStatus(s));
}
export function callHash(c: CallLog): string {
  return hashOf(c);
}
// The person themselves (`me`) and the communities list are compared without what this browser opens of them, as people and
// chats are.
export function singleHash(key: SingleKey, value: unknown): string {
  if (key === "me" && value) return hashOf({ k: key, v: comparableUser(value as User) });
  if (key === "communities" && Array.isArray(value)) return hashOf({ k: key, v: (value as Community[]).map(comparableCommunity) });
  // A scheduled call's sealed note is compared as it is sealed, without the words opened here.
  if (key === "scheduled" && Array.isArray(value)) return hashOf({ k: key, v: (value as ScheduledCall[]).map((c) => (c.noteCipher ? { ...c, note: "" } : c)) });
  // A sealed name, and sealed quick replies, are compared as they are sealed, without the words opened here (lib/e2e/own.ts).
  if ((key === "folders" || key === "labels" || key === "broadcasts") && Array.isArray(value)) {
    return hashOf({ k: key, v: (value as { name: string; nameCipher?: string }[]).map((x) => (x.nameCipher ? { ...x, name: "" } : x)) });
  }
  if (key === "settings" && value && ((value as Settings).quickRepliesCipher || (value as Settings).contactCards !== undefined)) {
    const rest: Partial<Settings> = { ...(value as Settings) };
    if (rest.quickRepliesCipher) delete rest.quickReplies;
    // Contact cards are only ever opened here: the server keeps them sealed (contactsCipher).
    delete rest.contactCards;
    return hashOf({ k: key, v: rest });
  }
  return hashOf({ k: key, v: value ?? null });
}
