import { all, one } from "./pg";
import { FAMILY_END_WAIT_MS, inQuietHours, readFamilyRules, type FamilyRules } from "../family";

// The family rules as everything else on the server asks them (lib/family.ts says what they are). This module reads the
// database only, so contacts.ts, statuses, Meet people, channels, calls and push can all ask it without importing the engine.
// Linking, changing and ending a link, and the alerts, are in lib/server/family.ts.

export interface Supervision {
  parentId: string;
  rules: FamilyRules;
  // The teen's device time zone, as their browser last said (null before it has).
  zone: string | null;
}

// A link whose rules hold now: confirmed by both, and not a week past the teen's request to end it. The week is counted
// here, so the rules stop at that moment even before the sweep that tidies the row up has run (sweepFamily).
export const LIVE_LINK = "state = 'active' AND (end_asked_at IS NULL OR end_asked_at > ?)";
export const liveCutoff = () => Date.now() - FAMILY_END_WAIT_MS;

// Who supervises this account, and the rules, or null when nobody does.
export async function supervisionOf(teen: string): Promise<Supervision | null> {
  const row = await one<{ parent_id: string; rules: string; zone: string | null }>(`SELECT parent_id, rules, zone FROM family_links WHERE teen_id = ? AND ${LIVE_LINK}`, [teen, liveCutoff()]);
  return row ? { parentId: row.parent_id, rules: readFamilyRules(row.rules), zone: row.zone } : null;
}

// The supervised accounts among these people, with their rules: one query for all of them.
export async function supervisionsOf(ids: string[]): Promise<Map<string, Supervision>> {
  const out = new Map<string, Supervision>();
  const list = [...new Set(ids)];
  if (list.length === 0) return out;
  const rows = await all<{ teen_id: string; parent_id: string; rules: string; zone: string | null }>(
    `SELECT teen_id, parent_id, rules, zone FROM family_links WHERE teen_id = ANY(?::text[]) AND ${LIVE_LINK}`,
    [list, liveCutoff()],
  );
  for (const r of rows) out.set(r.teen_id, { parentId: r.parent_id, rules: readFamilyRules(r.rules), zone: r.zone });
  return out;
}

// Whether this account takes part in a family at all, on either side and in any state (a link waiting for the parent
// counts): a teen can't supervise anyone, and a parent can't be supervised.
export async function familyRoleOf(userId: string): Promise<"parent" | "teen" | null> {
  if (await one("SELECT 1 FROM family_links WHERE teen_id = ?", [userId])) return "teen";
  if (await one("SELECT 1 FROM family_links WHERE parent_id = ? LIMIT 1", [userId])) return "parent";
  return null;
}

// The members of a chat whose membership is held for a parent's yes ('held') or was turned down ('declined'). Nothing
// that happens in the chat reaches them (lib/server/engine.ts).
export async function heldIn(chatId: string): Promise<Map<string, "held" | "declined">> {
  const rows = await all<{ user_id: string; screen: string }>("SELECT user_id, screen FROM chat_members WHERE chat_id = ? AND screen IN ('held', 'declined')", [chatId]);
  return new Map(rows.map((r) => [r.user_id, r.screen === "held" ? "held" : "declined"] as const));
}

// The minutes after midnight in a time zone, now. Null for a zone this server doesn't know.
function minutesIn(zone: string, at: Date): number | null {
  try {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: zone, hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(at);
    const hour = Number(parts.find((p) => p.type === "hour")?.value);
    const minute = Number(parts.find((p) => p.type === "minute")?.value);
    return Number.isFinite(hour) && Number.isFinite(minute) ? (hour % 24) * 60 + minute : null;
  } catch {
    return null;
  }
}

// Whether a supervised teen is in their quiet hours now, on their device's clock. Until their browser has said which zone
// it is in, quiet hours can't be placed, so alerts go as usual rather than at a wrong hour.
export function quietFor(sup: Supervision | null, at = new Date()): boolean {
  if (!sup?.rules.quiet || !sup.zone) return false;
  const minutes = minutesIn(sup.zone, at);
  return minutes !== null && inQuietHours(sup.rules.quiet, minutes);
}

export async function quietNow(userId: string): Promise<boolean> {
  return quietFor(await supervisionOf(userId));
}

// Meet people and channels, for a supervised teen: off unless the parent turned them on. Everyone else: allowed.
export async function meetAllowed(userId: string): Promise<boolean> {
  const sup = await supervisionOf(userId);
  return !sup || sup.rules.meet;
}

export async function channelsAllowed(userId: string): Promise<boolean> {
  const sup = await supervisionOf(userId);
  return !sup || sup.rules.channels;
}
