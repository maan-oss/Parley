import { all, one } from "./pg";
import { contactListOf, isContact } from "./contacts";
import { supervisionOf, supervisionsOf } from "./family-rules";
import type { StatusAudience, Settings } from "../types";

// Who may see a person's status updates. This is the one place that decides it: lib/server/statuses.ts asks it for posting,
// deleting, views, the page a reload gets and the media route, and lib/server/e2e.ts asks it which devices a person may reach
// for an update (an update's key is sealed to them). It sits in its own module so both can use it without importing each other.

export interface StatusRule {
  audience: StatusAudience;
  except: Set<string>;
  only: Set<string>;
}

// The owner's choice, read from their saved settings. Accounts from before the choice existed share with all contacts.
function ruleOf(settings: Partial<Settings> | null | undefined): StatusRule {
  const s = settings ?? {};
  const audience: StatusAudience = s.statusAudience === "except" || s.statusAudience === "only" ? s.statusAudience : "contacts";
  return { audience, except: new Set(s.statusExcept ?? []), only: new Set(s.statusOnly ?? []) };
}
// A supervised teen whose parent shows their profile to nobody shares their updates with nobody either (lib/family.ts),
// whatever their own choice says. Under "contacts" their own choice stands: updates only ever go to contacts.
const NOBODY: StatusRule = { audience: "only", except: new Set(), only: new Set() };

export async function statusRule(owner: string): Promise<StatusRule> {
  const [row, sup] = await Promise.all([one<{ json: string }>("SELECT json FROM docs WHERE user_id = ?", [owner]), supervisionOf(owner)]);
  if (sup?.rules.profile === "nobody") return NOBODY;
  return ruleOf(row ? (JSON.parse(row.json) as { settings?: Partial<Settings> | null }).settings : null);
}

function ruleAllows(rule: StatusRule, viewer: string): boolean {
  if (rule.audience === "except" && rule.except.has(viewer)) return false;
  if (rule.audience === "only" && !rule.only.has(viewer)) return false;
  return true;
}

async function blockedEitherWay(a: string, b: string): Promise<boolean> {
  return (await one("SELECT 1 FROM blocks WHERE (user_id = ? AND blocked_id = ?) OR (user_id = ? AND blocked_id = ?)", [a, b, b, a])) !== undefined;
}

// Whether this viewer may see the owner's updates: they must be on the owner's contact list
// (lib/server/contacts.ts), allowed by the owner's choice, and neither may have blocked the other.
export async function statusVisibleTo(owner: string, viewer: string, known?: StatusRule): Promise<boolean> {
  if (owner === viewer) return true;
  const rule = known ?? (await statusRule(owner));
  if (!ruleAllows(rule, viewer)) return false;
  if (await blockedEitherWay(owner, viewer)) return false;
  return await isContact(owner, viewer);
}

// Of these owners, the ones who let this viewer see their updates, for owners who already have the viewer on their contact list
// (statusesFor asks it of the people listedBy the viewer). The same rule as statusVisibleTo, in two queries for all of them.
export async function statusOwnersVisibleTo(owners: string[], viewer: string): Promise<Set<string>> {
  const others = [...new Set(owners)].filter((o) => o !== viewer);
  const out = new Set(owners.filter((o) => o === viewer));
  if (others.length === 0) return out;
  const [rules, blocks, sups] = await Promise.all([
    // Only the three status choices come back, each copy's JSON parsed once (OFFSET 0 keeps the inner query whole).
    all<{ user_id: string; s: string }>(
      `SELECT user_id, json_build_object('statusAudience', s->'statusAudience', 'statusExcept', s->'statusExcept', 'statusOnly', s->'statusOnly')::text AS s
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
    if (!ruleAllows(rulesBy.get(owner) ?? ruleOf(null), viewer)) continue;
    if (blocked.has(owner)) continue;
    out.add(owner);
  }
  return out;
}

// Everyone who may see this owner's updates right now.
export async function audienceOf(owner: string): Promise<string[]> {
  const rule = await statusRule(owner);
  const out: string[] = [];
  for (const c of await contactListOf(owner)) if (await statusVisibleTo(owner, c, rule)) out.push(c);
  return out;
}

// Whether one person may reach the other's devices because of their status updates: either one may see the other's
// updates. An encrypted update's key is sealed to the devices of its audience, and the people in it need the poster's
// devices to open it (lib/e2e/client.ts).
export async function statusReaches(a: string, b: string): Promise<boolean> {
  return (await statusVisibleTo(a, b)) || (await statusVisibleTo(b, a));
}
