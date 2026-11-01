import { all, one } from "./pg";
import { contactListOf, isContact } from "./contacts";
import { supervisionOf, supervisionsOf } from "./family-rules";
import type { StatusAudience, Settings } from "../types";

// Who may see a person's status updates. This is the one place that decides it: lib/server/statuses.ts asks it for posting,
// deleting, views, the page a reload gets and the media route, and lib/server/e2e.ts asks it which devices a person may reach
// for an update (an update's key is sealed to them). It sits in its own module so both can use it without importing each other.
//
// Each update is for one of two circles, picked as it is shared: "rule", the owner's status privacy (all contacts, all but
// some, or only some), read as it is at the moment it is asked; or "close", the owner's close friends list, whatever the
// privacy choice says. Either way the viewer must be on the owner's contact list and neither may have blocked the other.

export type UpdateCircle = "rule" | "close";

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

// The circle an update was shared to, as the database or a browser gives it. Anything but "close" is the privacy choice.
export function circleOf(raw: unknown): UpdateCircle {
  return raw === "close" ? "close" : "rule";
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

function ruleAllows(rule: StatusRule, viewer: string, circle: UpdateCircle = "rule"): boolean {
  if (circle === "close") return rule.close.has(viewer);
  if (rule.audience === "except" && rule.except.has(viewer)) return false;
  if (rule.audience === "only" && !rule.only.has(viewer)) return false;
  return true;
}

async function blockedEitherWay(a: string, b: string): Promise<boolean> {
  return (await one("SELECT 1 FROM blocks WHERE (user_id = ? AND blocked_id = ?) OR (user_id = ? AND blocked_id = ?)", [a, b, b, a])) !== undefined;
}

// Whether this viewer may see the owner's updates of one circle: they must be on the owner's contact list
// (lib/server/contacts.ts), allowed by the owner's choice for that circle, and neither may have blocked the other.
export async function statusVisibleTo(owner: string, viewer: string, known?: StatusRule, circle: UpdateCircle = "rule"): Promise<boolean> {
  if (owner === viewer) return true;
  const rule = known ?? (await statusRule(owner));
  if (!ruleAllows(rule, viewer, circle)) return false;
  if (await blockedEitherWay(owner, viewer)) return false;
  return await isContact(owner, viewer);
}

// Both circles for one viewer at once, with the contact and block checks asked once.
export async function statusReach(owner: string, viewer: string, known?: StatusRule): Promise<Reach> {
  if (owner === viewer) return { rule: true, close: true };
  const rule = known ?? (await statusRule(owner));
  const reach: Reach = { rule: ruleAllows(rule, viewer, "rule"), close: ruleAllows(rule, viewer, "close") };
  if (!reach.rule && !reach.close) return NONE;
  if (await blockedEitherWay(owner, viewer)) return NONE;
  return (await isContact(owner, viewer)) ? reach : NONE;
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

// Everyone who may see this owner's updates of one circle right now.
export async function audienceOf(owner: string, circle: UpdateCircle = "rule"): Promise<string[]> {
  const rule = await statusRule(owner);
  // A close friends update can only reach people on the list, so only they are checked.
  const candidates = circle === "close" ? (await contactListOf(owner)).filter((c) => rule.close.has(c)) : await contactListOf(owner);
  const out: string[] = [];
  for (const c of candidates) if (await statusVisibleTo(owner, c, rule, circle)) out.push(c);
  return out;
}

// Whether one person may reach the other's devices because of their status updates: either one may see the other's
// updates, of either circle. An encrypted update's key is sealed to the devices of its audience, and the people in it need
// the poster's devices to open it (lib/e2e/client.ts).
export async function statusReaches(a: string, b: string): Promise<boolean> {
  const ab = await statusReach(a, b);
  if (ab.rule || ab.close) return true;
  const ba = await statusReach(b, a);
  return ba.rule || ba.close;
}
