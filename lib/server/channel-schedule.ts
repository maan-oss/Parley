import { randomUUID } from "node:crypto";
import { all, one, run, tx } from "./pg";
import { takeTurn } from "./security";
import { removeMedia } from "./uploads";
import { failure, type ErrorCode, type Failure } from "../i18n/errors";
import {
  CHANNEL_ID,
  CHANNEL_POST_MAX,
  CHANNEL_SCHEDULE_AHEAD_MS,
  CHANNEL_SCHEDULED_MAX,
  canPost,
  charCount,
  cleanText,
  isPollDuration,
  type ChannelPollDraft,
  type ScheduledChannelPost,
} from "../channel";
import { changeRefusal, checkDraft, insertPost, mayChange, mediaRefusal, placeIn, type Draft, type Result } from "./channels";

// Channel posts booked to go out later, by the owner or an admin. They run as scheduled chat messages do
// (lib/server/scheduled.ts): the scheduler's five-second tick claims the ones whose time has come, and each goes out through
// the same checks a post made then would meet. One that can't go (its author is no longer an admin, its picture is gone) is
// marked with the reason, not retried, and waits for the owner to change it, send it by hand or cancel it.
// A booked post keeps its words, picture and poll in channel_scheduled until then. A poll's end is counted from when it
// goes out, so "closes in 24 hours" means 24 hours after it is posted.

// The server allows a little under a minute, so a booking isn't refused for travel time. The browser asks for a minute.
const MIN_LEAD_MS = 30_000;
// How long a machine holds the posts it is sending. If it stops before finishing, another machine sends them after this.
const CLAIM_MS = 60_000;
// A post that couldn't go is kept a week for the owner to see, then dropped.
const FAILED_KEEP_MS = 7 * 24 * 3_600_000;
const POSTS_PER_HOUR = 30;

interface Row {
  id: string;
  channel_id: string;
  author_id: string;
  body: string;
  media: string | null;
  poll: string | null;
  send_at: number;
  failed: string | null;
}

const COLUMNS = "id, channel_id, author_id, body, media, poll, send_at, failed";

function readDraftPoll(text: string | null): ChannelPollDraft | null {
  if (!text) return null;
  try {
    const raw = JSON.parse(text) as Partial<ChannelPollDraft>;
    if (typeof raw.question !== "string" || !Array.isArray(raw.options)) return null;
    return { question: raw.question, options: raw.options.filter((o): o is string => typeof o === "string"), multi: raw.multi === true, duration: isPollDuration(raw.duration) ? raw.duration : null };
  } catch {
    return null;
  }
}

function shownAs(row: Row, viewer: string): ScheduledChannelPost {
  const poll = readDraftPoll(row.poll);
  return {
    id: row.id,
    body: row.body,
    media: row.media,
    poll: poll ? { question: poll.question, options: poll.options.length } : null,
    sendAt: Number(row.send_at),
    failed: (row.failed as ErrorCode | null) ?? null,
    byMe: row.author_id === viewer,
  };
}

function timeOk(sendAt: number, now: number): boolean {
  return Number.isFinite(sendAt) && sendAt >= now + MIN_LEAD_MS && sendAt <= now + CHANNEL_SCHEDULE_AHEAD_MS;
}

// A channel's waiting and failed posts, soonest first, for its owner and admins. Anyone else gets none.
export async function scheduledIn(viewer: string, channelId: string): Promise<ScheduledChannelPost[]> {
  if (!CHANNEL_ID.test(channelId)) return [];
  const place = await placeIn(viewer, channelId);
  if (!place || !canPost(place.role)) return [];
  const rows = await all<Row>(`SELECT ${COLUMNS} FROM channel_scheduled WHERE channel_id = ? ORDER BY send_at, id LIMIT ?`, [channelId, CHANNEL_SCHEDULED_MAX]);
  return rows.map((r) => shownAs(r, viewer));
}

// Books a post to go out at sendAt. The words, picture and poll are checked now as a post's are, and again when it goes.
export async function schedulePost(
  viewer: string,
  channelId: string,
  input: { body: unknown; media: unknown; poll: unknown },
  sendAt: number,
): Promise<Result<{ scheduled: ScheduledChannelPost }>> {
  if (!CHANNEL_ID.test(channelId)) return failure("channels.notFound");
  const place = await placeIn(viewer, channelId);
  if (!place) return failure("channels.notFound");
  if (!canPost(place.role)) return failure("channels.cannotPost");
  const now = Date.now();
  if (!timeOk(sendAt, now)) return failure("channels.scheduleBadTime");
  const checked = await checkDraft(viewer, input);
  if (!checked.ok) return checked;
  if (!takeTurn(`channel-post:${viewer}`, POSTS_PER_HOUR, 3_600_000)) return failure("channels.tooMany");
  const draft = checked.draft;
  const row: Row = { id: randomUUID(), channel_id: channelId, author_id: viewer, body: draft.body, media: draft.media, poll: draft.poll ? JSON.stringify(draft.poll) : null, send_at: sendAt, failed: null };
  try {
    // The count and the insert are one write, so two bookings can't both pass the limit.
    const out = await tx(async (): Promise<Result> => {
      const count = await one<{ n: number }>("SELECT COUNT(*) AS n FROM channel_scheduled WHERE channel_id = ?", [channelId]);
      if (Number(count?.n ?? 0) >= CHANNEL_SCHEDULED_MAX) return failure("channels.scheduleTooMany", { max: CHANNEL_SCHEDULED_MAX });
      await run(
        "INSERT INTO channel_scheduled (id, channel_id, author_id, body, media, poll, send_at, failed, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, NULL, ?)",
        [row.id, channelId, viewer, row.body, row.media, row.poll, sendAt, now],
      );
      return { ok: true };
    });
    if (!out.ok) return out;
  } catch (err) {
    // A picture can be on one booked post only (the unique index on channel_scheduled.media).
    if ((err as { code?: string } | null)?.code === "23505") return failure("channels.mediaUsed");
    throw err;
  }
  return { ok: true, scheduled: shownAs(row, viewer) };
}

// A booked post the viewer may change: the owner any, an admin their own.
async function ownRow(viewer: string, id: string): Promise<{ ok: true; row: Row } | Failure> {
  if (!CHANNEL_ID.test(id)) return failure("channels.scheduleGone");
  const row = await one<Row>(`SELECT ${COLUMNS} FROM channel_scheduled WHERE id = ?`, [id]);
  if (!row) return failure("channels.scheduleGone");
  const place = await placeIn(viewer, row.channel_id);
  if (!place || !mayChange(place, viewer, row.author_id)) return changeRefusal(place);
  return { ok: true, row };
}

// Changes a booked post's words and time. Its picture and poll stay as booked. A post marked as failed is tried again at
// its new time.
export async function editScheduled(viewer: string, id: string, input: { body: unknown; sendAt: unknown }): Promise<Result<{ scheduled: ScheduledChannelPost }>> {
  const found = await ownRow(viewer, id);
  if (!found.ok) return found;
  const body = cleanText(typeof input.body === "string" ? input.body : "", true);
  if (charCount(body) > CHANNEL_POST_MAX) return failure("channels.bodyTooLong", { max: CHANNEL_POST_MAX });
  if (!body && !found.row.media && !found.row.poll) return failure("channels.bodyRequired");
  const now = Date.now();
  const sendAt = Number(input.sendAt);
  if (!timeOk(sendAt, now)) return failure("channels.scheduleBadTime");
  // Not while a machine is sending it: then it is going out as it was.
  const { changes } = await run(
    "UPDATE channel_scheduled SET body = ?, send_at = ?, failed = NULL, claimed_until = NULL WHERE id = ? AND (claimed_until IS NULL OR claimed_until < ?)",
    [body, sendAt, id, now],
  );
  if (!changes) return failure("channels.scheduleGone");
  return { ok: true, scheduled: shownAs({ ...found.row, body, send_at: sendAt, failed: null }, viewer) };
}

// Cancels a booked post. Its picture, which nobody else has seen, goes with it.
export async function cancelScheduled(viewer: string, id: string): Promise<Result> {
  const found = await ownRow(viewer, id);
  if (!found.ok) return found;
  const gone = await one<{ media: string | null }>("DELETE FROM channel_scheduled WHERE id = ? AND (claimed_until IS NULL OR claimed_until < ?) RETURNING media", [id, Date.now()]);
  if (!gone) return failure("channels.scheduleGone");
  if (gone.media) await removeMedia(gone.media);
  return { ok: true };
}

// Posts a booked post now, instead of at its time.
export async function sendScheduledNow(viewer: string, id: string): Promise<Result> {
  const found = await ownRow(viewer, id);
  if (!found.ok) return found;
  // Claimed first, so the same post can't go from two machines (or from the timer and this button at once).
  const now = Date.now();
  const row = await one<Row>(
    `UPDATE channel_scheduled SET claimed_until = ? WHERE id = ? AND (claimed_until IS NULL OR claimed_until < ?) RETURNING ${COLUMNS}`,
    [now + CLAIM_MS, id, now],
  );
  if (!row) return failure("channels.scheduleGone");
  return deliver(row);
}

// Posts one booked post, as its author, if they may still post to the channel. Gone on success. On a refusal it stays,
// marked with the reason, for the owner to see: the scheduler doesn't retry it.
async function deliver(row: Row): Promise<Result> {
  let out: Result;
  try {
    const place = await placeIn(row.author_id, row.channel_id);
    if (!place || !canPost(place.role)) out = failure("channels.authorCannotPost");
    else {
      const refused = row.media ? await mediaRefusal(row.author_id, row.media) : null;
      const draft: Draft = { body: row.body, media: row.media, poll: readDraftPoll(row.poll) };
      out = refused ?? (await insertPost(row.id, row.channel_id, row.author_id, draft, Date.now()));
    }
  } catch (err) {
    // A booked post that can't be read is marked, not tried every few seconds.
    console.error("scheduled channel post", err);
    out = failure("channels.scheduleFailed");
  }
  if (out.ok) await run("DELETE FROM channel_scheduled WHERE id = ?", [row.id]);
  else await run("UPDATE channel_scheduled SET failed = ?, claimed_until = NULL WHERE id = ?", [out.code ?? "channels.scheduleFailed", row.id]);
  return out;
}

// Posts every booked post whose time has come, oldest first. Called by the scheduler every few seconds on every machine. Each
// run claims its posts in one statement (rows locked by another machine are skipped), so a post goes out once.
export async function deliverDueChannelPosts(now = Date.now()): Promise<number> {
  const expired = await all<{ media: string | null }>("DELETE FROM channel_scheduled WHERE failed IS NOT NULL AND send_at < ? RETURNING media", [now - FAILED_KEEP_MS]);
  for (const { media } of expired) if (media) await removeMedia(media);
  const due = await all<Row>(
    `UPDATE channel_scheduled SET claimed_until = ? WHERE id IN (
       SELECT id FROM channel_scheduled
       WHERE send_at <= ? AND failed IS NULL AND (claimed_until IS NULL OR claimed_until < ?)
       ORDER BY send_at LIMIT 100 FOR UPDATE SKIP LOCKED)
     RETURNING ${COLUMNS}`,
    [now + CLAIM_MS, now, now],
  );
  due.sort((a, b) => Number(a.send_at) - Number(b.send_at));
  let sent = 0;
  for (const row of due) {
    try {
      if ((await deliver(row)).ok) sent += 1;
    } catch (err) {
      console.error("scheduled channel post", err);
    }
  }
  return sent;
}
