import { all, one } from "./pg";
import { isStatusContact, statusContactsOf } from "./contacts";
import { supervisionOf, supervisionsOf } from "./family-rules";
import type { StatusAudience, Settings } from "../types";

// Who may see a person's status updates. This is the one place that decides it: lib/server/statuses.ts asks it for posting,
// deleting, views, the page a reload gets and the media route, and lib/server/e2e.ts asks it which devices a person may reach
// for an update (an update's key is sealed to them). It sits in its own module so both can use it without importing each other.
//
// Each update is for one of four circles, picked as it is shared:
// - "rule": the owner's status privacy (all contacts, all but some, or only some), read as it is at the moment it is asked.
//   The two must be each other's contacts for status updates (lib/server/contacts.ts, isStatusContact: a one-to-one chat both
//   have said yes to, or added each other; a shared group alone doesn't count).
// - "close": the owner's close friends list, whatever the privacy choice says. The viewer must be on that list and a contact.
// - "group:<chat id>": the members of a group. Nobody has to be a contact: being in the group is what lets them see it.
// - "channel:<channel id>": the followers of a channel. The same: following is what lets them see it.
// Blocks either way hide an update from both sides of a group or channel too.

export type UpdateCircle = "rule" | "close" | `group:${string}` | `channel:${string}`;
export type UpdateScope = { kind: "group" | "channel"; id: string };

export interface StatusRule {
  audience: StatusAudience;
  except: Set<string>;
  only: Set<string>;
  // The owner's close friends: the only people a close friends update goes to.
  close: Set<string>;
}

// Both answers for one viewer: whether they may see the owner's updates shared by the privacy choice, and those shared with
// close friends.
export interface Reach {
  rule: boolean;
  close: boolean;
}

const NONE: Reach = { rule: false, close: false };

// The circle an update was shared to, as the database or a browser gives it: its audience and, for a group or channel, its
// scope (the chat or channel id). Anything unknown is the privacy choice.
export function circleOf(raw: unknown, scope?: unknown): UpdateCircle {
  if (typeof scope === "string" && scope.length > 0) {
    if (raw === "group") return `group:${scope}`;
    if (raw === "channel") return `channel:${scope}`;
  }
  return raw === "close" ? "close" : "rule";
}

// The group or channel an update is shared with, or null for the two circles about the owner's contacts.
export function scopeOf(circle: UpdateCircle): UpdateScope | null {
  if (circle.startsWith("group:")) return { kind: "group", id: circle.slice("group:".length) };
  if (circle.startsWith("channel:")) return { kind: "channel", id: circle.slice("channel:".length) };
  return null;
}

// Whether an update is shared with the owner's contacts (rule or close), as opposed to a group or channel.
export const isContactCircle = (circle: UpdateCircle): circle is "rule" | "close" => circle === "rule" || circle === "close";

// The circle a client names for an update it is sealing: "rule", "close", or "group:<id>" / "channel:<id>". Anything else is null.
export function parseCircle(raw: unknown): UpdateCircle | null {
  if (raw === "rule" || raw === "close") return raw;
  if (typeof raw !== "string") return null;
  return /^(group|channel):[A-Za-z0-9_-]{1,80}$/.test(raw) ? (raw as UpdateCircle) : null;
}

// The owner's choice, read from their saved settings. Accounts from before the choice existed share with all contacts, and
// accounts from before close friends have nobody on that list.
function ruleOf(settings: Partial<Settings> | null | undefined): StatusRule {
  const s = settings ?? {};
  const audience: StatusAudience = s.statusAudience === "except" || s.statusAudience === "only" ? s.statusAudience : "contacts";
  return { audience, except: new Set(s.statusExcept ?? []), only: new Set(s.statusOnly ?? []), close: new Set(Array.isArray(s.statusClose) ? s.statusClose : []) };
}
// A supervised teen whose parent shows their profile to nobody shares their updates with nobody either (lib/family.ts),
// whatever their own choice says. Under "contacts" their own choice stands: updates only ever go to contacts.
const NOBODY: StatusRule = { audience: "only", except: new Set(), only: new Set(), close: new Set() };

export async function statusRule(owner: string): Promise<StatusRule> {
  const [row, sup] = await Promise.all([one<{ json: string }>("SELECT json FROM docs WHERE user_id = ?", [owner]), supervisionOf(owner)]);
  if (sup?.rules.profile === "nobody") return NOBODY;
  return ruleOf(row ? (JSON.parse(row.json) as { settings?: Partial<Settings> | null }).settings : null);
}

function ruleAllows(rule: StatusRule, viewer: string, circle: "rule" | "close" = "rule"): boolean {
  if (circle === "close") return rule.close.has(viewer);
  if (rule.audience === "except" && rule.except.has(viewer)) return false;
  if (rule.audience === "only" && !rule.only.has(viewer)) return false;
  return true;
}

async function blockedEitherWay(a: string, b: string): Promise<boolean> {
  return (await one("SELECT 1 FROM blocks WHERE (user_id = ? AND blocked_id = ?) OR (user_id = ? AND blocked_id = ?)", [a, b, b, a])) !== undefined;
}

// Whether this viewer is in a group or follows a channel: the only thing a group or channel update asks of them, apart from
// blocks. One lookup, so a member's check costs the same as a contact's. A group someone added them to that is still on its
// safety card (lib/server/screening.ts) doesn't count until they choose Stay: until then nobody in it reaches them this way.
async function inScope(scope: UpdateScope, person: string): Promise<boolean> {
  const row =
    scope.kind === "group"
      ? await one("SELECT 1 FROM chat_members WHERE chat_id = ? AND user_id = ? AND screen IS NULL", [scope.id, person])
      : await one("SELECT 1 FROM channel_follows WHERE channel_id = ? AND user_id = ?", [scope.id, person]);
  return row !== undefined;
}

// Whether this viewer may see the owner's updates of one circle: for a privacy or close friends update, they must be on the
// owner's contact list (lib/server/contacts.ts) and allowed by the owner's choice; for a group or channel update, they must be in
// that group or follow that channel. In every case neither may have blocked the other.
export async function statusVisibleTo(owner: string, viewer: string, known?: StatusRule, circle: UpdateCircle = "rule"): Promise<boolean> {
  if (owner === viewer) return true;
  const scope = scopeOf(circle);
  if (scope) return (await inScope(scope, viewer)) && !(await blockedEitherWay(owner, viewer));
  const rule = known ?? (await statusRule(owner));
  if (!ruleAllows(rule, viewer, circle as "rule" | "close")) return false;
  if (await blockedEitherWay(owner, viewer)) return false;
  return await isStatusContact(owner, viewer);
}

// Both circles for one viewer at once, with the contact and block checks asked once.
export async function statusReach(owner: string, viewer: string, known?: StatusRule): Promise<Reach> {
  if (owner === viewer) return { rule: true, close: true };
  const rule = known ?? (await statusRule(owner));
  const reach: Reach = { rule: ruleAllows(rule, viewer, "rule"), close: ruleAllows(rule, viewer, "close") };
  if (!reach.rule && !reach.close) return NONE;
  if (await blockedEitherWay(owner, viewer)) return NONE;
  return (await isStatusContact(owner, viewer)) ? reach : NONE;
}

// Of these owners, the ones who let this viewer see their updates, for owners who already have the viewer on their contact list
// (statusesFor asks it of the people listedBy the viewer): those whose privacy choice lets them in (`rule`), and those who have
// them on their close friends list (`close`). The same rules as statusVisibleTo, in two queries for all of them.
export async function statusOwnersVisibleTo(owners: string[], viewer: string): Promise<{ rule: Set<string>; close: Set<string> }> {
  const others = [...new Set(owners)].filter((o) => o !== viewer);
  const self = owners.filter((o) => o === viewer);
  const out = { rule: new Set(self), close: new Set(self) };
  if (others.length === 0) return out;
  const [rules, blocks, sups] = await Promise.all([
    // Only the four status choices come back, each copy's JSON parsed once (OFFSET 0 keeps the inner query whole).
    all<{ user_id: string; s: string }>(
      `SELECT user_id, json_build_object('statusAudience', s->'statusAudience', 'statusExcept', s->'statusExcept', 'statusOnly', s->'statusOnly', 'statusClose', s->'statusClose')::text AS s
         FROM (SELECT user_id, json::json->'settings' AS s FROM docs WHERE user_id = ANY(?::text[]) OFFSET 0) d`,
      [others],
    ),
    all<{ user_id: string; blocked_id: string }>(
      "SELECT user_id, blocked_id FROM blocks WHERE (user_id = ? AND blocked_id = ANY(?::text[])) OR (blocked_id = ? AND user_id = ANY(?::text[]))",
      [viewer, others, viewer, others],
    ),
    supervisionsOf(others),
  ]);
  const blocked = new Set(blocks.map((b) => (b.user_id === viewer ? b.blocked_id : b.user_id)));
  const rulesBy = new Map(rules.map((r) => [r.user_id, ruleOf(JSON.parse(r.s) as Partial<Settings>)]));
  for (const [teen, sup] of sups) if (sup.rules.profile === "nobody") rulesBy.set(teen, NOBODY);
  for (const owner of others) {
    if (blocked.has(owner)) continue;
    const rule = rulesBy.get(owner) ?? ruleOf(null);
    if (ruleAllows(rule, viewer, "rule")) out.rule.add(owner);
    if (ruleAllows(rule, viewer, "close")) out.close.add(owner);
  }
  return out;
}

// Everyone who may see this owner's updates of one circle right now. For a group or channel, that is its members or followers
// (apart from the owner, and those either side has blocked).
export async function audienceOf(owner: string, circle: UpdateCircle = "rule"): Promise<string[]> {
  const scope = scopeOf(circle);
  if (scope) {
    const rows = await all<{ user_id: string }>(
      scope.kind === "group" ? "SELECT user_id FROM chat_members WHERE chat_id = ? AND screen IS NULL" : "SELECT user_id FROM channel_follows WHERE channel_id = ?",
      [scope.id],
    );
    const ids = rows.map((r) => r.user_id).filter((id) => id !== owner);
    if (ids.length === 0) return [];
    const blocked = await all<{ user_id: string; blocked_id: string }>(
      "SELECT user_id, blocked_id FROM blocks WHERE (user_id = ? AND blocked_id = ANY(?::text[])) OR (blocked_id = ? AND user_id = ANY(?::text[]))",
      [owner, ids, owner, ids],
    );
    const hidden = new Set(blocked.map((b) => (b.user_id === owner ? b.blocked_id : b.user_id)));
    return ids.filter((id) => !hidden.has(id));
  }
  const rule = await statusRule(owner);
  // A close friends update can only reach people on the list, so only they are checked.
  const candidates = circle === "close" ? (await statusContactsOf(owner)).filter((c) => rule.close.has(c)) : await statusContactsOf(owner);
  const out: string[] = [];
  for (const c of candidates) if (await statusVisibleTo(owner, c, rule, circle)) out.push(c);
  return out;
}

// Whether one of two people follows a channel the other owns or runs. A channel's update is sealed to its followers, so a
// follower who isn't anyone's contact still needs the poster's devices, and the poster the follower's.
async function sharesChannel(a: string, b: string): Promise<boolean> {
  if (await blockedEitherWay(a, b)) return false;
  // An admin counts only while they follow the channel, as everywhere else (lib/server/channels.ts, placeIn).
  const runs =
    "(c.owner_id = ? OR EXISTS (SELECT 1 FROM channel_admins x JOIN channel_follows y ON y.channel_id = x.channel_id AND y.user_id = x.user_id WHERE x.channel_id = c.id AND x.user_id = ?))";
  const row = await one(
    `SELECT 1 FROM channel_follows f JOIN channels c ON c.id = f.channel_id
      WHERE (f.user_id = ? AND ${runs}) OR (f.user_id = ? AND ${runs})
      LIMIT 1`,
    [a, b, b, b, a, a],
  );
  return row !== undefined;
}

// Whether one person may reach the other's devices because of their status updates: either one may see the other's
// updates, of either circle, or they follow the same channel's poster. An encrypted update's key is sealed to the devices of
// its audience, and the people in it need the poster's devices to open it (lib/e2e/client.ts).
export async function statusReaches(a: string, b: string): Promise<boolean> {
  if (await sharesChannel(a, b)) return true;
  const ab = await statusReach(a, b);
  if (ab.rule || ab.close) return true;
  const ba = await statusReach(b, a);
  return ba.rule || ba.close;
}
