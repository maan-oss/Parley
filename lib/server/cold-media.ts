import { all, run, tx } from "./pg";
import { blobKey, hasColdStore, moveToCold } from "./blobs";
import { fileKeepMs } from "./file-supply";

// Files nobody has opened for a while move to the cold bucket (lib/server/blobs.ts), when one is set. Each device keeps the
// files it has opened (lib/media-cache.ts), so the server is asked for a file mostly in its first days: by the people it
// was sent to, once each. After that the file is rarely read again, and keeping it in R2 (US$15 per TB a month, near the
// people using it) costs more than it needs to; a bucket like Backblaze B2 holds it for less than half that, a little
// further away. Nothing is deleted and nothing changes for anyone: a read looks in both places.
//
// A file moves once neither its upload nor its last read is within PARLEY_MEDIA_HOT_DAYS (30 by default). A read
// (app/media/[id]/route.ts) notes its time at most once a day per file, so a profile photo or a channel's picture that is
// opened every day never moves. A file still being uploaded doesn't move.

const DAY = 24 * 60 * 60_000;
const BATCH = 50;

export function hotMs(value = process.env.PARLEY_MEDIA_HOT_DAYS): number {
  const days = Number(value?.trim());
  return (Number.isFinite(days) && days > 0 ? days : 30) * DAY;
}

// Notes that a file was read, at most once a day per file. Never fails the read it is part of.
export async function noteRead(id: string, now = Date.now()): Promise<void> {
  try {
    await run("UPDATE media SET read_at = ? WHERE id = ? AND (read_at IS NULL OR read_at < ?)", [now, id, now - DAY]);
  } catch {
    // The read matters more than its time.
  }
}

// Moves files past their time to the cold bucket, a few at a time, for at most `budgetMs`. Several processes can run it
// side by side: each claims files the others haven't. Returns how many moved.
export async function moveColdMedia(now = Date.now(), budgetMs = 20_000, keepMs = hotMs()): Promise<number> {
  if (!hasColdStore()) return 0;
  // A message's file that leaves the server within a week of going cold (lib/server/file-supply.ts) isn't copied there first.
  const leaving = fileKeepMs();
  const skipMessages = leaving > 0 && leaving <= keepMs + 7 * DAY;
  const started = Date.now();
  let moved = 0;
  for (;;) {
    // The claim marks them cold before any bytes move. A read in between still finds them in the main store, where they
    // stay until the copy is written.
    const claimed = await tx(
      () =>
        all<{ id: string; parts: number | null }>(
          `UPDATE media m SET cold = true FROM (
             SELECT x.id FROM media x
             WHERE NOT x.cold AND x.data IS NULL AND GREATEST(x.created_at, COALESCE(x.read_at, 0)) < ?
               AND x.gone_at IS NULL AND (NOT ? OR x.purpose IS DISTINCT FROM 'message' OR x.held_at IS NOT NULL)
               AND NOT EXISTS (SELECT 1 FROM media_chunks c WHERE c.media_id = x.id AND c.complete = 0)
             ORDER BY GREATEST(x.created_at, COALESCE(x.read_at, 0)) LIMIT ? FOR UPDATE SKIP LOCKED
           ) due
           WHERE m.id = due.id
           RETURNING m.id, (SELECT c.parts FROM media_chunks c WHERE c.media_id = m.id) AS parts`,
          [now - keepMs, skipMessages, BATCH],
        ),
      { readCommitted: true },
    );
    for (const file of claimed) {
      const keys = file.parts === null ? [blobKey(file.id)] : Array.from({ length: Number(file.parts) }, (_, i) => blobKey(file.id, i));
      try {
        // False: its bytes are in neither place, so there is nothing to move and it stays marked, not tried again.
        if (await moveToCold(keys)) moved += 1;
      } catch (err) {
        // The cold bucket refused or couldn't be reached: the file stays where it is, and is tried again next time.
        console.error("cold media", file.id, err);
        await run("UPDATE media SET cold = false WHERE id = ?", [file.id]);
      }
    }
    if (claimed.length < BATCH || Date.now() - started > budgetMs) return moved;
  }
}
