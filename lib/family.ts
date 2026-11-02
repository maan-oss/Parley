import type { Id, Settings, SettingsPatch } from "./types";

// Family supervision (Settings → Family): a parent or carer links a teen's account and sets who can reach it. The server
// keeps the link and the rules (lib/server/family.ts, lib/server/family-rules.ts) and applies them wherever the thing they
// cover is decided, so a rule holds whatever a browser sends. Messages stay end-to-end encrypted: the parent never sees what
// the teen writes or who they talk to, only the alerts listed in FAMILY_SEES, and Parley can't read the messages either.
//
// Linking takes both people: the parent shows a one-time code, the teen enters it and says yes, then the parent confirms.
// Either can see the link. The parent can end it at once; the teen can ask to end it, and it ends by itself a week later
// unless the parent agrees sooner, so a teen is never held in it.

// Who can start a new chat with the teen: their contacts, or their contacts and anyone else the parent says yes to.
export type FamilyMessages = "contacts" | "approve";
// Who can add the teen to a group: their contacts, anyone the parent says yes to, or nobody (the teen can still join
// with an invite link, which is their own choice).
export type FamilyGroups = "contacts" | "approve" | "nobody";
// Who sees the teen's status updates, profile photo, about and last seen.
export type FamilyProfile = "contacts" | "nobody";

// Minutes after midnight on the teen's own device clock. From 22:00 to 07:00 runs over midnight.
export interface QuietHours {
  from: number;
  to: number;
}

export interface FamilyRules {
  messages: FamilyMessages;
  groups: FamilyGroups;
  channels: boolean;
  meet: boolean;
  profile: FamilyProfile;
  quiet: QuietHours | null;
  // Whether the teen's phone or browser may hold other Parley accounts beside this one (Settings → Accounts). Off, a second
  // account can't be added where the teen's account is signed in, and the teen's account can't be added beside another: an
  // unsupervised account on the same phone would step round every rule above.
  accounts: boolean;
}

// A new link starts here: contacts only, channels and Meet people off, profile for contacts, no quiet hours, no other accounts
// on the teen's devices. The parent changes any of it from their Family screen.
export const DEFAULT_FAMILY_RULES: FamilyRules = { messages: "contacts", groups: "contacts", channels: false, meet: false, profile: "contacts", quiet: null, accounts: false };

// What quiet hours suggest when they are first turned on.
export const DEFAULT_QUIET: QuietHours = { from: 22 * 60, to: 7 * 60 };

// How long a parent's code works, and how long a teen's request to end supervision waits for the parent before it ends
// by itself.
export const FAMILY_CODE_MS = 15 * 60_000;
export const FAMILY_END_WAIT_MS = 7 * 86_400_000;

// The group sizes a parent hears about when a group the teen is in grows past them.
export const FAMILY_GROUP_MARKS = [30, 100, 250] as const;

// A person as the other side of a link sees them: their name and the photo their own privacy lets the viewer see.
export interface FamilyPerson {
  id: Id;
  name: string;
  handle: string;
  hue: number;
  photo: string;
}

export interface FamilyLink {
  // "pending": the teen used the code and said yes, and the parent hasn't confirmed yet. "active": both have.
  state: "pending" | "active";
  parent: FamilyPerson;
  teen: FamilyPerson;
  rules: FamilyRules;
  // When the parent confirmed. Null while pending.
  since: number | null;
  // When the teen asked to end it. It ends FAMILY_END_WAIT_MS after, or when the parent agrees.
  endAskedAt: number | null;
  // How many requests wait for the parent's yes or no (someone new asking to message the teen, or to add them to a group).
  waiting: number;
}

// Something waiting for the parent's yes or no, as their Family screen lists it.
export interface FamilyAsk {
  id: Id;
  kind: "message" | "group";
  // Who wants to message the teen, or who added them: their card as the parent may see it.
  from: FamilyPerson;
  // How many people the group has. 0 for a message.
  members: number;
  at: number;
}

// This account's side of family supervision, as the server keeps it: a parent of one or more teens, or a teen with one
// parent. Null for an account in no family.
export type FamilyView = { role: "parent"; links: FamilyLink[] } | { role: "teen"; link: FamilyLink };

// The settings a supervised account keeps as the parent set them. The server refuses a change to any of them from the teen
// (lib/server/engine.ts), and the teen's Settings show each with a lock.
export const FAMILY_LOCKED = ["lastSeen", "photoVisibility", "aboutVisibility", "messagesFrom", "groupsAdd"] as const;
export type FamilyLockedKey = (typeof FAMILY_LOCKED)[number];

// What each locked setting is under these rules. "Approve" for groups keeps groupsAdd at My contacts; the parent's yes or no
// for everyone else is decided on the server, before the setting is asked.
export function familySettings(rules: FamilyRules): Pick<Settings, FamilyLockedKey> {
  return {
    lastSeen: rules.profile,
    photoVisibility: rules.profile,
    aboutVisibility: rules.profile,
    messagesFrom: "contacts",
    groupsAdd: rules.groups === "nobody" ? "nobody" : "contacts",
  };
}

// Whether a change the teen sent would move a locked setting away from what the rules hold it at. A change that sends the
// same value again (strict mode turning on sends them all) moves nothing, so it is let through.
export function familyRefuses(rules: FamilyRules, patch: SettingsPatch): boolean {
  const held = familySettings(rules);
  return FAMILY_LOCKED.some((k) => k in patch && patch[k] !== held[k]);
}

// The same change without the locked settings: what a supervised teen's own screens send (strict mode turning off puts back
// what it had kept, which may be looser than the rules allow).
export function withoutLocked(patch: SettingsPatch): SettingsPatch {
  const out: Record<string, unknown> = { ...patch };
  for (const k of FAMILY_LOCKED) delete out[k];
  if (out.strictBefore && typeof out.strictBefore === "object") {
    const before: Record<string, unknown> = { ...(out.strictBefore as Record<string, unknown>) };
    for (const k of FAMILY_LOCKED) delete before[k];
    out.strictBefore = before;
  }
  return out as SettingsPatch;
}

const DAY_MINUTES = 24 * 60;
const minuteOk = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v) && v >= 0 && v < DAY_MINUTES;

// Rules as a browser sent them, checked: every field present and one of its choices. Null when anything is off, so a
// change is taken whole or not at all.
export function cleanFamilyRules(value: unknown): FamilyRules | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const v = value as Record<string, unknown>;
  if (v.messages !== "contacts" && v.messages !== "approve") return null;
  if (v.groups !== "contacts" && v.groups !== "approve" && v.groups !== "nobody") return null;
  if (typeof v.channels !== "boolean" || typeof v.meet !== "boolean") return null;
  if (v.profile !== "contacts" && v.profile !== "nobody") return null;
  // Added after the others: a screen that doesn't send it leaves it off, as a new link starts.
  if (v.accounts !== undefined && typeof v.accounts !== "boolean") return null;
  let quiet: QuietHours | null = null;
  if (v.quiet !== null && v.quiet !== undefined) {
    const q = v.quiet as Record<string, unknown>;
    if (!q || typeof q !== "object" || !minuteOk(q.from) || !minuteOk(q.to) || q.from === q.to) return null;
    quiet = { from: q.from, to: q.to };
  }
  return { messages: v.messages, groups: v.groups, channels: v.channels, meet: v.meet, profile: v.profile, quiet, accounts: v.accounts === true };
}

// Saved rules read back. Anything a newer or older Parley wrote that doesn't check out falls back to the defaults, field by
// field, so a link never loses its protection to a bad row.
export function readFamilyRules(json: string | null | undefined): FamilyRules {
  let v: Record<string, unknown> = {};
  try {
    const parsed = json ? (JSON.parse(json) as unknown) : null;
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) v = parsed as Record<string, unknown>;
  } catch {
    // An unreadable row keeps the defaults.
  }
  const d = DEFAULT_FAMILY_RULES;
  const q = v.quiet as Record<string, unknown> | null | undefined;
  return {
    messages: v.messages === "approve" ? "approve" : d.messages,
    groups: v.groups === "approve" || v.groups === "nobody" ? v.groups : d.groups,
    channels: typeof v.channels === "boolean" ? v.channels : d.channels,
    meet: typeof v.meet === "boolean" ? v.meet : d.meet,
    profile: v.profile === "nobody" ? "nobody" : d.profile,
    quiet: q && typeof q === "object" && minuteOk(q.from) && minuteOk(q.to) && q.from !== q.to ? { from: q.from, to: q.to } : null,
    accounts: typeof v.accounts === "boolean" ? v.accounts : d.accounts,
  };
}

// Whether a time (minutes after midnight) falls in quiet hours. A span that runs over midnight (22:00 to 07:00) counts the
// late evening and the early morning.
export function inQuietHours(quiet: QuietHours | null | undefined, minutes: number): boolean {
  if (!quiet || quiet.from === quiet.to) return false;
  return quiet.from < quiet.to ? minutes >= quiet.from && minutes < quiet.to : minutes >= quiet.from || minutes < quiet.to;
}

// Whether this device is in the teen's quiet hours now, on its own clock. False for anyone not supervised.
export function quietNow(family: FamilyView | null | undefined, at = new Date()): boolean {
  if (family?.role !== "teen" || family.link.state !== "active") return false;
  return inQuietHours(family.link.rules.quiet, at.getHours() * 60 + at.getMinutes());
}

// The teen's live link, when this account is supervised now: the rules hold from the parent's confirmation until it ends.
export function supervisedBy(family: FamilyView | null | undefined): FamilyLink | null {
  return family?.role === "teen" && family.link.state === "active" ? family.link : null;
}

// When a teen's request to end supervision ends it by itself.
export function endsAt(link: Pick<FamilyLink, "endAskedAt">): number | null {
  return link.endAskedAt === null ? null : link.endAskedAt + FAMILY_END_WAIT_MS;
}
