// A person's Meet profile on the server: the languages, interests and area they've chosen, and who can find them.
// Reads and writes the users table only, so the engine, the projection and Meet can all use it without cycles.
import { one, run, tx } from "./pg";
import { failure, type Failure } from "../i18n/errors";
import * as M from "../meet";
import type { Visibility } from "../types";

const VISIBILITY: Visibility[] = ["everyone", "contacts", "nobody"];

interface MeetRow {
  languages: string;
  interests: string;
  area_label: string;
  area_lat: number | null;
  area_lng: number | null;
  area_range: number;
  meet_visibility: string;
}

export function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function profileOf(row: MeetRow): M.MeetProfile {
  const languages = M.cleanLanguages(parseJson(row.languages)) ?? [];
  const interests = M.cleanInterests(parseJson(row.interests)) ?? [];
  const area =
    row.area_lat === null || row.area_lng === null || !M.isRange(row.area_range)
      ? null
      : { label: row.area_label, lat: row.area_lat, lng: row.area_lng, range: row.area_range };
  const visibility = VISIBILITY.includes(row.meet_visibility as Visibility) ? (row.meet_visibility as Visibility) : "everyone";
  return { languages, interests, area, visibility };
}

// A person's Meet profile, as they see it in Settings and in the setup steps.
export async function meetOf(userId: string): Promise<M.MeetProfile> {
  const row = await one<MeetRow>("SELECT languages, interests, area_label, area_lat, area_lng, area_range, meet_visibility FROM users WHERE id = ?", [userId]);
  return row ? profileOf(row) : M.EMPTY_MEET;
}

// Saves the part of the profile that was sent. Anything that doesn't check out is refused whole.
export async function saveMeet(userId: string, patch: Partial<M.MeetProfile>): Promise<{ ok: true; profile: M.MeetProfile } | Failure> {
  const sets: string[] = [];
  const values: (string | number | null)[] = [];
  if ("languages" in patch) {
    const languages = M.cleanLanguages(patch.languages);
    if (!languages) return failure("meet.invalid");
    sets.push("languages = ?");
    values.push(JSON.stringify(languages));
  }
  if ("interests" in patch) {
    const interests = M.cleanInterests(patch.interests);
    if (!interests) return failure("meet.invalid");
    sets.push("interests = ?");
    values.push(JSON.stringify(interests));
  }
  if ("area" in patch) {
    if (patch.area === null) {
      sets.push("area_label = '', area_lat = NULL, area_lng = NULL");
    } else {
      const area = M.cleanArea(patch.area);
      if (!area || !area.label) return failure("meet.invalid");
      sets.push("area_label = ?, area_lat = ?, area_lng = ?, area_range = ?");
      values.push(area.label, area.lat, area.lng, area.range);
    }
  }
  if ("visibility" in patch) {
    if (!patch.visibility || !VISIBILITY.includes(patch.visibility)) return failure("meet.invalid");
    sets.push("meet_visibility = ?");
    values.push(patch.visibility);
  }
  if (sets.length > 0) await run(`UPDATE users SET ${sets.join(", ")} WHERE id = ?`, [...values, userId]);
  return { ok: true, profile: await meetOf(userId) };
}

// Removes what Meet keeps about someone who deletes their account.
export async function forgetMeet(userId: string) {
  await tx(async () => {
    await run("DELETE FROM connections WHERE from_id = ? OR to_id = ?", [userId, userId]);
    await run("DELETE FROM meet_hidden WHERE user_id = ? OR other_id = ?", [userId, userId]);
  });
}
