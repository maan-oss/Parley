import { markOf } from "./at-rest";
import { all, one, run } from "./pg";

// How many people opened someone's profile photo, for people who asked for it (Settings → Privacy, off unless turned on). Never
// who: a view is kept as a mark made from the viewer and the owner together, which says two views were the same person and
// nothing more, and only a count of the last week is ever read. Only people who have it on themselves are counted, and a count
// under three is said as "a few", so no one can be worked out from it.
const DAY = 86_400_000;
const KEPT_DAYS = 7;
export const FEW = 3;

export async function notePhotoView(viewerId: string, ownerId: string): Promise<void> {
  if (viewerId === ownerId) return;
  const on = await all<{ user_id: string }>(`SELECT user_id FROM (SELECT user_id, json::json->'settings' AS s FROM docs WHERE user_id = ANY(?::text[]) OFFSET 0) d WHERE s->>'photoViews' = 'true'`, [[viewerId, ownerId]]);
  if (on.length < 2) return;
  const day = Math.floor(Date.now() / DAY);
  await run("INSERT INTO photo_views (owner_id, day, mark) VALUES (?, ?, ?) ON CONFLICT DO NOTHING", [ownerId, day, markOf(`photo-view\n${ownerId}\n${viewerId}`, "url")]);
  await run("DELETE FROM photo_views WHERE owner_id = ? AND day <= ?", [ownerId, day - KEPT_DAYS]);
}

// The last week's count: null for fewer than three.
export async function photoViewCount(ownerId: string): Promise<{ count: number | null }> {
  const day = Math.floor(Date.now() / DAY);
  const row = await one<{ n: string }>("SELECT COUNT(DISTINCT mark) AS n FROM photo_views WHERE owner_id = ? AND day > ?", [ownerId, day - KEPT_DAYS]);
  const n = Number(row?.n ?? 0);
  return { count: n === 0 || n >= FEW ? n : null };
}
