import { one } from "./pg";
import { contactListOf, isContact } from "./contacts";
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
export async function statusRule(owner: string): Promise<StatusRule> {
  const row = await one<{ json: string }>("SELECT json FROM docs WHERE user_id = ?", [owner]);
  const s = (row ? (JSON.parse(row.json) as { settings?: Partial<Settings> | null }).settings ?? {} : {}) as Partial<Settings>;
  const audience: StatusAudience = s.statusAudience === "except" || s.statusAudience === "only" ? s.statusAudience : "contacts";
  return { audience, except: new Set(s.statusExcept ?? []), only: new Set(s.statusOnly ?? []) };
}

async function blockedEitherWay(a: string, b: string): Promise<boolean> {
  return (await one("SELECT 1 FROM blocks WHERE (user_id = ? AND blocked_id = ?) OR (user_id = ? AND blocked_id = ?)", [a, b, b, a])) !== undefined;
}

// Whether this viewer may see the owner's updates: they must be on the owner's contact list
// (lib/server/contacts.ts), allowed by the owner's choice, and neither may have blocked the other.
export async function statusVisibleTo(owner: string, viewer: string, known?: StatusRule): Promise<boolean> {
  if (owner === viewer) return true;
  const rule = known ?? (await statusRule(owner));
  if (rule.audience === "except" && rule.except.has(viewer)) return false;
  if (rule.audience === "only" && !rule.only.has(viewer)) return false;
  if (await blockedEitherWay(owner, viewer)) return false;
  return await isContact(owner, viewer);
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
