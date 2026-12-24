import { randomUUID } from "node:crypto";
import { reservedName } from "../reserved-names";
import { all, one, run, tx } from "./pg";
import { takeTurn } from "./security";
import { failure, type Failure } from "../i18n/errors";
import { hueFor } from "../hues";
import { removeMedia } from "./uploads";
import { usersFor } from "./accounts";
import { scopeMembersChanged } from "./statuses";
import type { User } from "../types";
import {
  CHANNEL_ADMINS_MAX,
  CHANNEL_DESCRIPTION_MAX,
  CHANNEL_FEED_LIMIT,
  CHANNEL_NEWS_PAGE,
  CHANNEL_ID,
  CHANNEL_KEEP_MAX_DAYS,
  CHANNEL_LINK,
  CHANNEL_NAME_MAX,
  CHANNEL_POLL_DURATIONS,
  CHANNEL_POLL_OPTION_MAX,
  CHANNEL_POLL_OPTIONS_MAX,
  CHANNEL_POLL_OPTIONS_MIN,
  CHANNEL_POLL_QUESTION_MAX,
  CHANNEL_POST_MAX,
  PICTURE_ID,
  SINGLE_EMOJI,
  canPost,
  charCount,
  cleanText,
  isChannelVisibility,
  isPollDuration,
  pollClosed,
  CHANNEL_EDIT_WINDOW_MS,
  type ChannelInfo,
  type ChannelInsights,
  type ChannelNews,
  type ChannelOverview,
  type ChannelPerson,
  type ChannelPoll,
  type ChannelPollDraft,
  type ChannelPost,
  CHANNEL_SLOW,
  CHANNEL_STAFF,
  type ChannelRole,
  type ChannelStaff,
  type ChannelView,
  type FollowedChannel,
  type Reaction,
} from "../channel";

// Channels (lib/channel.ts for the shapes). A channel is a feed its owner and admins post to and people follow. Its posts,
// comments and votes are read only by the people who follow it, and the server reads them: they are not end-to-end
// encrypted, as chats are. The tables are in lib/server/db.ts (channels, channel_follows, channel_admins, channel_posts,
// channel_views, channel_reactions, channel_votes, channel_reports, channel_daily). Comments are in channel-comments.ts and
// scheduled posts in channel-schedule.ts; both build on what is here.
// Every function here takes the viewer's id, and the caller has already made sure there is one.

export type Result<T extends object = object> = ({ ok: true } & T) | Failure;

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
// How many times one person may do each thing. A channel is made rarely; posts are what a busy owner does.
const CREATES_PER_DAY = 10;
const POSTS_PER_HOUR = 30;
const FOLLOWS_PER_HOUR = 120;
const REPORTS_PER_HOUR = 20;
const REACTIONS_PER_MINUTE = 120;
const VOTES_PER_MINUTE = 60;
const ADMIN_CHANGES_PER_HOUR = 60;
const DISCOVER_LIMIT = 60;
// The followers the owner is offered when picking an admin, best match first.
const FOLLOWER_SEARCH_LIMIT = 30;
// The most seen posts the insights list.
const TOP_POSTS = 5;

// The columns that describe a channel, with its follower count. `x` is the inner table, so `f` stays free for callers.
const INFO = `c.id, c.name, c.description, c.visibility, c.hue, c.official, c.photo, c.link,
  (SELECT COUNT(*) FROM channel_follows x WHERE x.channel_id = c.id) AS followers`;

interface InfoRow {
  id: string;
  name: string;
  description: string;
  visibility: string;
  hue: number;
  official: boolean | null;
  photo: string | null;
  link: string | null;
  followers: number;
}

function infoOf(row: InfoRow): ChannelInfo {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    visibility: isChannelVisibility(row.visibility) ? row.visibility : "link",
    hue: Number(row.hue),
    followers: Number(row.followers),
    ...(row.photo ? { photo: `/media/${row.photo}` } : {}),
    ...(row.link ? { link: row.link } : {}),
    ...(row.official ? { official: true } : {}),
  };
}

// ----- Who the viewer is in a channel -----

export interface Place {
  ownerId: string;
  role: ChannelRole;
  // Followers may comment on its posts.
  comments: boolean;
  // Seconds between one person's comments (slow mode), 0 for none.
  slow: number;
  // Seconds its posts stay, 0 for always.
  keep: number;
}

const staffOf = (v: string): ChannelStaff => ((CHANNEL_STAFF as readonly string[]).includes(v) ? (v as ChannelStaff) : "admin");

// The viewer's place in a channel, or null when there is no such channel. An admin row without a follow (which unfollowing
// removes, so it shouldn't happen) counts for nothing.
export async function placeIn(viewer: string, channelId: string): Promise<Place | null> {
  const row = await one<{ owner_id: string; comments: boolean; slow_seconds: number | null; keep_seconds: number | null; staff: string | null; follows: boolean }>(
    `SELECT c.owner_id, c.comments, c.slow_seconds, c.keep_seconds,
        (SELECT a.role FROM channel_admins a WHERE a.channel_id = c.id AND a.user_id = ?) AS staff,
        EXISTS (SELECT 1 FROM channel_follows f WHERE f.channel_id = c.id AND f.user_id = ?) AS follows
       FROM channels c WHERE c.id = ?`,
    [viewer, viewer, channelId],
  );
  if (!row) return null;
  const role: ChannelRole = row.owner_id === viewer ? "owner" : row.follows && row.staff ? staffOf(row.staff) : row.follows ? "follower" : null;
  return { ownerId: row.owner_id, role, comments: !!row.comments, slow: Number(row.slow_seconds ?? 0), keep: Number(row.keep_seconds ?? 0) };
}

// Whether the viewer may change or delete a post (or a scheduled one): the owner any, an admin only their own. A post with no
// author is from before admins, so it is the owner's.
export function mayChange(place: Place, viewer: string, authorId: string | null): boolean {
  return place.role === "owner" || ((place.role === "admin" || place.role === "editor") && authorId === viewer);
}

// The refusal for someone who may not change a post: an admin's is about whose post it is.
export function changeRefusal(place: Place | null): Failure {
  return place?.role === "admin" || place?.role === "editor" ? failure("channels.notYourPost") : failure("channels.adminOnly");
}

// How someone is shown in a channel: their name and colour, and their photo as their privacy lets the viewer see it.
export function personOf(user: User): ChannelPerson {
  return { id: user.id, name: user.name, hue: user.hue, photo: user.photo, handle: user.handle };
}

// ----- The counts behind the insights -----

type Counter = "follows" | "unfollows" | "views" | "reactions" | "comments";

// Adds to one of today's counts for a channel (channel_daily). Each is one upsert on a row per channel and day, so the
// insights read at most 30 small rows whatever the channel's size.
export async function countDay(channelId: string, counter: Counter, n = 1, now = Date.now()): Promise<void> {
  if (n <= 0) return;
  const day = Math.floor(now / DAY);
  // The column name is one of the five above, never from a request.
  await run(
    `INSERT INTO channel_daily (channel_id, day, ${counter}) VALUES (?, ?, ?)
     ON CONFLICT (channel_id, day) DO UPDATE SET ${counter} = channel_daily.${counter} + EXCLUDED.${counter}`,
    [channelId, day, n],
  );
}

// ----- Polls -----

// A poll as kept with a post: its end is set when the post goes out.
interface StoredPoll {
  question: string;
  options: string[];
  multi: boolean;
  endsAt?: number;
}

function readPoll(text: string | null): StoredPoll | null {
  if (!text) return null;
  try {
    const raw = JSON.parse(text) as Partial<StoredPoll>;
    if (typeof raw.question !== "string" || !Array.isArray(raw.options) || !raw.options.every((o) => typeof o === "string")) return null;
    return { question: raw.question, options: raw.options, multi: raw.multi === true, ...(typeof raw.endsAt === "number" ? { endsAt: raw.endsAt } : {}) };
  } catch {
    return null;
  }
}

// A poll as the composer sent it, checked: a question, 2 to 12 different options, single or multiple choice, and how long it
// stays open (or no end). Null when the post has no poll.
function checkPoll(raw: unknown): { ok: true; poll: ChannelPollDraft | null } | Failure {
  if (raw === null || raw === undefined) return { ok: true, poll: null };
  if (typeof raw !== "object" || Array.isArray(raw)) return failure("channels.pollInvalid");
  const r = raw as Record<string, unknown>;
  const question = cleanText(typeof r.question === "string" ? r.question : "", false);
  if (!question) return failure("channels.pollQuestionRequired");
  if (charCount(question) > CHANNEL_POLL_QUESTION_MAX) return failure("channels.pollQuestionTooLong", { max: CHANNEL_POLL_QUESTION_MAX });
  if (!Array.isArray(r.options) || r.options.length > CHANNEL_POLL_OPTIONS_MAX * 2) return failure("channels.pollInvalid");
  // Empty options are left out, as the chat poll leaves them out.
  const options = r.options.map((o) => cleanText(typeof o === "string" ? o : "", false)).filter(Boolean);
  if (options.some((o) => charCount(o) > CHANNEL_POLL_OPTION_MAX)) return failure("channels.pollOptionTooLong", { max: CHANNEL_POLL_OPTION_MAX });
  const distinct = new Set(options.map((o) => o.toLocaleLowerCase()));
  if (options.length < CHANNEL_POLL_OPTIONS_MIN || options.length > CHANNEL_POLL_OPTIONS_MAX || distinct.size !== options.length) {
    return failure("channels.pollOptions", { min: CHANNEL_POLL_OPTIONS_MIN, max: CHANNEL_POLL_OPTIONS_MAX });
  }
  if (r.duration !== null && r.duration !== undefined && !isPollDuration(r.duration)) return failure("channels.pollInvalid");
  return { ok: true, poll: { question, options, multi: r.multi === true, duration: isPollDuration(r.duration) ? r.duration : null } };
}

// The polls of some posts as the viewer sees them. The owner and admins see each option's votes and how many voted; a
// follower sees the shares once they have voted or the poll has closed, rounded to whole percents.
async function pollsFor(viewer: string, posts: { id: string; poll: StoredPoll }[], staff: boolean, now: number): Promise<Map<string, ChannelPoll>> {
  const out = new Map<string, ChannelPoll>();
  if (posts.length === 0) return out;
  const ids = posts.map((p) => p.id);
  const votes = await all<{ post_id: string; choice: number; n: number; mine: boolean }>(
    "SELECT post_id, choice, COUNT(*) AS n, BOOL_OR(user_id = ?) AS mine FROM channel_votes WHERE post_id = ANY(?::text[]) GROUP BY post_id, choice",
    [viewer, ids],
  );
  const voters = staff
    ? await all<{ post_id: string; n: number }>("SELECT post_id, COUNT(DISTINCT user_id) AS n FROM channel_votes WHERE post_id = ANY(?::text[]) GROUP BY post_id", [ids])
    : [];
  for (const { id, poll } of posts) {
    const counts = poll.options.map(() => 0);
    const mine: number[] = [];
    for (const v of votes) {
      if (v.post_id !== id || v.choice < 0 || v.choice >= counts.length) continue;
      counts[v.choice] = Number(v.n);
      if (v.mine) mine.push(Number(v.choice));
    }
    mine.sort((a, b) => a - b);
    const total = counts.reduce((n, c) => n + c, 0);
    const seen = staff || mine.length > 0 || pollClosed(poll, now);
    const share = (c: number) => (total ? (staff ? c / total : Math.round((c / total) * 100) / 100) : 0);
    out.set(id, {
      question: poll.question,
      options: poll.options,
      multi: poll.multi,
      ...(poll.endsAt !== undefined ? { endsAt: poll.endsAt } : {}),
      mine,
      shares: seen ? counts.map(share) : null,
      ...(staff ? { counts, voters: Number(voters.find((r) => r.post_id === id)?.n ?? 0) } : {}),
    });
  }
  return out;
}

// ----- Posts -----

// The reactions on some posts: each post's emoji with how many people used it, and whether the viewer did.
async function reactionsFor(viewer: string, postIds: string[]): Promise<Map<string, Reaction[]>> {
  const by = new Map<string, Reaction[]>();
  if (postIds.length === 0) return by;
  const rows = await all<{ post_id: string; emoji: string; n: number; mine: boolean }>(
    `SELECT post_id, emoji, COUNT(*) AS n, BOOL_OR(user_id = ?) AS mine
       FROM channel_reactions WHERE post_id = ANY(?::text[]) GROUP BY post_id, emoji ORDER BY MIN(at), emoji`,
    [viewer, postIds],
  );
  for (const r of rows) {
    const list = by.get(r.post_id) ?? [];
    list.push({ emoji: r.emoji, count: Number(r.n), mine: !!r.mine });
    by.set(r.post_id, list);
  }
  return by;
}

interface PostRow {
  id: string;
  body: string;
  media: string | null;
  mime: string | null;
  poll: string | null;
  author_id: string | null;
  created_at: number;
  edited_at: number | null;
  comments: number;
  views: number | null;
}

// A channel's newest posts (or one post), with their reactions, comment counts and polls, and for the owner and admins how
// many followers have seen each.
async function postsIn(viewer: string, channelId: string, place: Place, only?: string): Promise<ChannelPost[]> {
  const staff = canPost(place.role);
  const rows = await all<PostRow>(
    `SELECT p.id, p.body, p.media, (SELECT x.mime FROM media x WHERE x.id = p.media) AS mime, p.poll, p.author_id, p.created_at, p.edited_at,
        (SELECT COUNT(*) FROM channel_comments k WHERE k.post_id = p.id) AS comments,
        ${staff ? "(SELECT COUNT(*) FROM channel_views v WHERE v.post_id = p.id)" : "NULL"} AS views
       FROM channel_posts p WHERE p.channel_id = ?${only ? " AND p.id = ?" : ""}${place.keep ? ` AND p.created_at > ${Date.now() - place.keep * 1000}` : ""}
      ORDER BY p.created_at DESC, p.id DESC LIMIT ?`,
    only ? [channelId, only, 1] : [channelId, CHANNEL_FEED_LIMIT],
  );
  return await postsOf(viewer, rows, staff, place.ownerId);
}

// Rows of posts as the viewer sees them, with their reactions and polls.
async function postsOf<R extends PostRow>(viewer: string, rows: R[], staff: boolean, ownerId: string | null): Promise<ChannelPost[]> {
  const now = Date.now();
  const reactions = await reactionsFor(
    viewer,
    rows.map((r) => r.id),
  );
  const stored = rows.flatMap((r) => {
    const poll = readPoll(r.poll);
    return poll ? [{ id: r.id, poll }] : [];
  });
  const polls = await pollsFor(viewer, stored, staff, now);
  return rows.map((r) => {
    const poll = polls.get(r.id);
    const byMe = r.author_id === viewer || (r.author_id === null && ownerId === viewer);
    return {
      id: r.id,
      body: r.body,
      media: r.media,
      ...(r.mime?.startsWith("video/") ? { video: true } : {}),
      at: Number(r.created_at),
      reactions: reactions.get(r.id) ?? [],
      comments: Number(r.comments ?? 0),
      ...(poll ? { poll } : {}),
      ...(r.edited_at ? { editedAt: Number(r.edited_at) } : {}),
      ...(staff ? { views: Number(r.views ?? 0) } : {}),
      ...(byMe ? { byMe: true } : {}),
    };
  });
}

// A post's words, picture and poll as sent, checked. The picture, if any, must be the poster's own uploaded image, not on a
// post or a booked post already. Shared by posting now and booking a post for later (channel-schedule.ts).
export interface Draft {
  body: string;
  media: string | null;
  poll: ChannelPollDraft | null;
}

export async function checkDraft(viewer: string, input: { body: unknown; media: unknown; poll: unknown }): Promise<{ ok: true; draft: Draft } | Failure> {
  const body = cleanText(typeof input.body === "string" ? input.body : "", true);
  if (charCount(body) > CHANNEL_POST_MAX) return failure("channels.bodyTooLong", { max: CHANNEL_POST_MAX });
  const media = typeof input.media === "string" && input.media ? input.media : null;
  if (media !== null && !PICTURE_ID.test(media)) return failure("channels.mediaMissing");
  const polled = checkPoll(input.poll);
  if (!polled.ok) return polled;
  if (!body && media === null && polled.poll === null) return failure("channels.bodyRequired");
  if (media !== null) {
    const refused = await mediaRefusal(viewer, media);
    if (refused) return refused;
    if (await one("SELECT 1 FROM channel_posts WHERE media = ? UNION ALL SELECT 1 FROM channel_scheduled WHERE media = ?", [media, media])) return failure("channels.mediaUsed");
  }
  return { ok: true, draft: { body, media, poll: polled.poll } };
}

// Why a picture can't go on a post by this person, or null when it can: it must be their own finished upload, and an image.
export async function mediaRefusal(author: string, media: string): Promise<Failure | null> {
  const file = await one<{ owner_id: string; mime: string; size: number }>("SELECT owner_id, mime, size FROM media WHERE id = ?", [media]);
  if (!file || file.owner_id !== author || Number(file.size) <= 0) return failure("channels.mediaMissing");
  // A short video, whole in one upload, goes as a picture does.
  if (!file.mime.startsWith("image/") && file.mime !== "video/mp4" && file.mime !== "video/webm") return failure("channels.mediaNotImage");
  return null;
}

// Writes a post. Its poll's end is counted from `now`. Posting the same id again (a booked post whose delivery was cut off
// after the post went in) does nothing, and counts as done.
export async function insertPost(id: string, channelId: string, author: string, draft: Draft, now: number): Promise<Result> {
  const poll: StoredPoll | null = draft.poll
    ? {
        question: draft.poll.question,
        options: draft.poll.options,
        multi: draft.poll.multi,
        ...(draft.poll.duration ? { endsAt: now + CHANNEL_POLL_DURATIONS[draft.poll.duration] } : {}),
      }
    : null;
  try {
    await run(
      "INSERT INTO channel_posts (id, channel_id, body, media, poll, author_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT (id) DO NOTHING",
      [id, channelId, draft.body, draft.media, poll ? JSON.stringify(poll) : null, author, now],
    );
  } catch (err) {
    // A picture can be on one post only (the unique index on channel_posts.media).
    if ((err as { code?: string } | null)?.code === "23505") return failure("channels.mediaUsed");
    throw err;
  }
  return { ok: true };
}

// ----- Channels -----

// Makes a channel, with its maker following it and comments on. The name and the description are checked here, whatever the
// screen sent.
export async function createChannel(owner: string, input: { name: string; description: string; visibility: string; link?: string; photo?: string }): Promise<Result<{ channelId: string }>> {
  const name = cleanText(input.name, false);
  const description = cleanText(input.description, true);
  if (!name) return failure("channels.nameRequired");
  if (reservedName(name)) return failure("auth.nameReserved");
  if (charCount(name) > CHANNEL_NAME_MAX) return failure("channels.nameTooLong", { max: CHANNEL_NAME_MAX });
  if (charCount(description) > CHANNEL_DESCRIPTION_MAX) return failure("channels.descriptionTooLong", { max: CHANNEL_DESCRIPTION_MAX });
  const visibility = input.visibility;
  if (!isChannelVisibility(visibility)) return failure("channels.invalid");
  const link = visibility === "discoverable" ? (input.link ?? "").trim() : "";
  if (link) {
    const refused = await linkRefusal(link, null);
    if (refused) return refused;
  }
  const photo = input.photo ?? "";
  if (photo) {
    const refused = await photoRefusal(owner, photo);
    if (refused) return refused;
  }
  if (!takeTurn(`channel-create:${owner}`, CREATES_PER_DAY, DAY)) return failure("channels.tooMany");
  const id = randomUUID();
  const now = Date.now();
  await tx(async () => {
    await run("INSERT INTO channels (id, owner_id, name, description, visibility, hue, comments, created_at, link, photo) VALUES (?, ?, ?, ?, ?, ?, TRUE, ?, ?, ?)", [
      id,
      owner,
      name,
      description,
      visibility,
      hueFor(name),
      now,
      link || null,
      photo || null,
    ]);
    await run("INSERT INTO channel_follows (channel_id, user_id, muted, seen_at, created_at) VALUES (?, ?, FALSE, ?, ?)", [id, owner, now, now]);
    await countDay(id, "follows", 1, now);
  });
  return { ok: true, channelId: id };
}

// What the Channels list shows: the channels the viewer follows (with their newest post and unread count), and the
// discoverable channels they don't follow yet.
export async function overviewFor(viewer: string): Promise<ChannelOverview> {
  const followed = await all<
    InfoRow & { muted: boolean; unread: number; last_body: string | null; last_media: string | null; last_poll: string | null; last_at: number | null }
  >(
    `SELECT ${INFO}, f.muted,
        (SELECT COUNT(*) FROM channel_posts p WHERE p.channel_id = c.id AND p.created_at > f.seen_at) AS unread,
        lp.body AS last_body, lp.media AS last_media, lp.poll AS last_poll, lp.created_at AS last_at
       FROM channel_follows f
       JOIN channels c ON c.id = f.channel_id
       LEFT JOIN LATERAL (
         SELECT body, media, poll, created_at FROM channel_posts p WHERE p.channel_id = c.id ORDER BY p.created_at DESC LIMIT 1
       ) lp ON TRUE
      WHERE f.user_id = ?
      ORDER BY COALESCE(lp.created_at, c.created_at) DESC`,
    [viewer],
  );
  // Recommended first: the channels that the people who follow what the viewer follows also follow, the most of them first.
  // Someone who follows nothing yet gets the most followed, as before. Only counts are read: no one's follows are named.
  const discover = await all<InfoRow & { fans: number }>(
    `WITH mine AS (SELECT channel_id FROM channel_follows WHERE user_id = ?),
          peers AS (SELECT DISTINCT user_id FROM channel_follows WHERE channel_id IN (SELECT channel_id FROM mine) AND user_id <> ?)
     SELECT ${INFO},
            (SELECT COUNT(*) FROM channel_follows x WHERE x.channel_id = c.id AND x.user_id IN (SELECT user_id FROM peers)) AS fans
       FROM channels c
      WHERE c.visibility = 'discoverable'
        AND NOT EXISTS (SELECT 1 FROM channel_follows f WHERE f.channel_id = c.id AND f.user_id = ?)
      ORDER BY c.official DESC, fans DESC, followers DESC, c.created_at DESC
      LIMIT ${DISCOVER_LIMIT}`,
    [viewer, viewer, viewer],
  );
  return {
    following: followed.map((r): FollowedChannel => {
      const poll = readPoll(r.last_poll);
      return {
        ...infoOf(r),
        muted: !!r.muted,
        unread: Number(r.unread),
        last: r.last_at === null ? null : { body: r.last_body ?? "", picture: !!r.last_media, ...(poll ? { poll: poll.question } : {}), at: Number(r.last_at) },
      };
    }),
    discover: discover.map(infoOf),
  };
}

// One channel as the viewer sees it. Null when there is no such channel. Its posts are only for those who follow it. The
// posts waiting to go out are added by the caller for the owner and admins (channel-schedule.ts).
export async function viewFor(viewer: string, channelId: string): Promise<ChannelView | null> {
  const row = await one<InfoRow & { muted: boolean | null }>(
    `SELECT ${INFO}, f.muted
       FROM channels c
       LEFT JOIN channel_follows f ON f.channel_id = c.id AND f.user_id = ?
      WHERE c.id = ?`,
    [viewer, channelId],
  );
  if (!row) return null;
  const place = await placeIn(viewer, channelId);
  if (!place) return null;
  const following = row.muted !== null && row.muted !== undefined;
  return {
    channel: { ...infoOf(row), owner: place.role === "owner", role: place.role, following, muted: following && !!row.muted, comments: place.comments, slow: place.slow, keep: place.keep },
    posts: following ? await postsIn(viewer, channelId, place) : null,
    similar: await similarTo(viewer, channelId),
  };
}

// Every followed channel's posts in one list, newest first, as a follower sees them (counts and who posted stay on the
// channel's own page, for the people who run it). A channel whose posts delete themselves shows none past their time.
export async function newsFor(viewer: string, before: number | null): Promise<ChannelNews> {
  const now = Date.now();
  const rows = await all<PostRow & { channel_id: string }>(
    `SELECT p.id, p.channel_id, p.body, p.media, (SELECT x.mime FROM media x WHERE x.id = p.media) AS mime, p.poll, p.author_id, p.created_at, p.edited_at,
        (SELECT COUNT(*) FROM channel_comments k WHERE k.post_id = p.id) AS comments, NULL AS views
       FROM channel_follows f
       JOIN channels c ON c.id = f.channel_id
       JOIN channel_posts p ON p.channel_id = c.id
      WHERE f.user_id = ? AND p.created_at < ?
        AND (COALESCE(c.keep_seconds, 0) = 0 OR p.created_at > ? - c.keep_seconds::bigint * 1000)
      ORDER BY p.created_at DESC, p.id DESC LIMIT ?`,
    [viewer, before ?? now + MINUTE, now, CHANNEL_NEWS_PAGE + 1],
  );
  const page = rows.slice(0, CHANNEL_NEWS_PAGE);
  const ids = [...new Set(page.map((r) => r.channel_id))];
  const infos = ids.length
    ? await all<InfoRow & { muted: boolean; owner_id: string; comments: boolean; slow_seconds: number | null; keep_seconds: number | null; staff: string | null }>(
        `SELECT ${INFO}, f.muted, c.owner_id, c.comments, c.slow_seconds, c.keep_seconds,
            (SELECT a.role FROM channel_admins a WHERE a.channel_id = c.id AND a.user_id = ?) AS staff
           FROM channels c JOIN channel_follows f ON f.channel_id = c.id AND f.user_id = ?
          WHERE c.id = ANY(?::text[])`,
        [viewer, viewer, ids],
      )
    : [];
  const channels: ChannelNews["channels"] = {};
  for (const r of infos) {
    const owner = r.owner_id === viewer;
    channels[r.id] = { ...infoOf(r), owner, role: owner ? "owner" : r.staff ? staffOf(r.staff) : "follower", following: true, muted: !!r.muted, comments: !!r.comments, slow: Number(r.slow_seconds ?? 0), keep: Number(r.keep_seconds ?? 0) };
  }
  const posts = await postsOf(viewer, page, false, null);
  return { channels, posts: posts.map((p, i) => ({ ...p, channelId: page[i].channel_id })).filter((p) => channels[p.channelId]), more: rows.length > page.length };
}

// Telegram's "similar channels" under a channel: the discoverable ones its followers also follow, the most shared first, then
// the most followed, never the channel itself or one the viewer already follows. Only counts are read: no one's follows are
// named.
const SIMILAR_LIMIT = 12;
async function similarTo(viewer: string, channelId: string): Promise<ChannelInfo[]> {
  const rows = await all<InfoRow & { shared: number }>(
    `WITH fans AS (SELECT user_id FROM channel_follows WHERE channel_id = ? AND user_id <> ?)
     SELECT ${INFO},
            (SELECT COUNT(*) FROM channel_follows x WHERE x.channel_id = c.id AND x.user_id IN (SELECT user_id FROM fans)) AS shared
       FROM channels c
      WHERE c.visibility = 'discoverable' AND c.id <> ?
        AND NOT EXISTS (SELECT 1 FROM channel_follows f WHERE f.channel_id = c.id AND f.user_id = ?)
      ORDER BY shared DESC, c.official DESC, followers DESC, c.created_at DESC
      LIMIT ${SIMILAR_LIMIT}`,
    [channelId, viewer, channelId, viewer],
  );
  return rows.map(infoOf);
}

// The channels this person owns or runs: the ones they may share a status update with, to their followers.
export async function postingChannelsFor(viewer: string): Promise<{ id: string; name: string; hue: number }[]> {
  const rows = await all<{ id: string; name: string; hue: number | string }>(
    "SELECT c.id, c.name, c.hue FROM channels c WHERE c.owner_id = ? OR EXISTS (SELECT 1 FROM channel_admins a JOIN channel_follows f ON f.channel_id = a.channel_id AND f.user_id = a.user_id WHERE a.channel_id = c.id AND a.user_id = ? AND a.role <> 'moderator') ORDER BY c.name",
    [viewer, viewer],
  );
  return rows.map((r) => ({ id: r.id, name: r.name, hue: Number(r.hue) }));
}

// Follows or unfollows a channel. The owner always follows their own channel, so they can't unfollow it. An admin who
// unfollows stops being one.
export async function setFollow(viewer: string, channelId: string, follow: boolean): Promise<Result> {
  if (!CHANNEL_ID.test(channelId)) return failure("channels.notFound");
  if (!takeTurn(`channel-follow:${viewer}`, FOLLOWS_PER_HOUR, HOUR)) return failure("channels.tooMany");
  const channel = await one<{ owner_id: string }>("SELECT owner_id FROM channels WHERE id = ?", [channelId]);
  if (!channel) return failure("channels.notFound");
  if (follow) {
    const now = Date.now();
    const { changes } = await run(
      "INSERT INTO channel_follows (channel_id, user_id, muted, seen_at, created_at) VALUES (?, ?, FALSE, ?, ?) ON CONFLICT (channel_id, user_id) DO NOTHING",
      [channelId, viewer, now, now],
    );
    if (changes > 0) {
      await countDay(channelId, "follows", 1, now);
      await scopeMembersChanged("channel", channelId, [viewer], []);
    }
    return { ok: true };
  }
  if (channel.owner_id === viewer) return failure("channels.ownerCannotUnfollow");
  const { changes } = await run("DELETE FROM channel_follows WHERE channel_id = ? AND user_id = ?", [channelId, viewer]);
  await run("DELETE FROM channel_admins WHERE channel_id = ? AND user_id = ?", [channelId, viewer]);
  if (changes > 0) {
    await countDay(channelId, "unfollows");
    await scopeMembersChanged("channel", channelId, [], [viewer]);
  }
  return { ok: true };
}

// Mutes or unmutes a channel for the viewer. Nothing is sent for a channel yet, so for now this is kept for later.
export async function setMuted(viewer: string, channelId: string, muted: boolean): Promise<Result> {
  if (!CHANNEL_ID.test(channelId)) return failure("channels.notFound");
  const { changes } = await run("UPDATE channel_follows SET muted = ? WHERE channel_id = ? AND user_id = ?", [muted, channelId, viewer]);
  return changes > 0 ? { ok: true } : failure("channels.followFirst");
}

// Records that the viewer has read the channel up to now, so its unread count clears.
// The posts in the feed count as seen by a follower who isn't the owner or an admin (the views the owner and admins see on
// each post, and in the insights).
export async function markSeen(viewer: string, channelId: string): Promise<void> {
  if (!CHANNEL_ID.test(channelId)) return;
  const now = Date.now();
  const { changes } = await run("UPDATE channel_follows SET seen_at = ? WHERE channel_id = ? AND user_id = ?", [now, channelId, viewer]);
  if (!changes) return;
  const seen = await run(
    `INSERT INTO channel_views (post_id, user_id, at)
       SELECT p.id, ?, ? FROM channel_posts p JOIN channels c ON c.id = p.channel_id
        WHERE p.channel_id = ? AND c.owner_id <> ?
          AND NOT EXISTS (SELECT 1 FROM channel_admins a WHERE a.channel_id = p.channel_id AND a.user_id = ?)
        ORDER BY p.created_at DESC LIMIT ?
     ON CONFLICT (post_id, user_id) DO NOTHING`,
    [viewer, now, channelId, viewer, viewer, CHANNEL_FEED_LIMIT],
  );
  await countDay(channelId, "views", seen.changes, now);
}

// Reports a channel, or one comment in it, for the Parley team to look at. Nobody in the channel is told who reported it. One
// report per person for each. A comment's words are kept with its report, so the report can be read once it is deleted.
export async function reportChannel(viewer: string, channelId: string, commentId?: string): Promise<Result> {
  if (!CHANNEL_ID.test(channelId)) return failure("channels.notFound");
  if (!takeTurn(`channel-report:${viewer}`, REPORTS_PER_HOUR, HOUR)) return failure("channels.tooMany");
  const channel = await one("SELECT 1 FROM channels WHERE id = ?", [channelId]);
  if (!channel) return failure("channels.notFound");
  const now = Date.now();
  if (commentId === undefined) {
    await run("INSERT INTO channel_reports (channel_id, reporter_id, created_at) VALUES (?, ?, ?) ON CONFLICT (channel_id, reporter_id) DO NOTHING", [channelId, viewer, now]);
    return { ok: true };
  }
  if (!CHANNEL_ID.test(commentId)) return failure("channels.commentNotFound");
  // Only someone who can read the comments can report one.
  if (!(await followsChannel(viewer, channelId))) return failure("channels.followFirst");
  const comment = await one<{ user_id: string; body: string }>(
    "SELECT k.user_id, k.body FROM channel_comments k JOIN channel_posts p ON p.id = k.post_id WHERE k.id = ? AND p.channel_id = ?",
    [commentId, channelId],
  );
  if (!comment) return failure("channels.commentNotFound");
  if (comment.user_id === viewer) return failure("channels.reportOwn");
  await run(
    `INSERT INTO channel_comment_reports (comment_id, reporter_id, channel_id, author_id, body, created_at) VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT (comment_id, reporter_id) DO NOTHING`,
    [commentId, viewer, channelId, comment.user_id, comment.body, now],
  );
  return { ok: true };
}

async function followsChannel(viewer: string, channelId: string): Promise<boolean> {
  return !!(await one("SELECT 1 FROM channel_follows WHERE channel_id = ? AND user_id = ?", [channelId, viewer]));
}

// Turns comments on or off for a channel. Only its owner may. Turned off, the comments already there are hidden, not deleted.
export async function setCommentsOn(viewer: string, channelId: string, on: boolean): Promise<Result> {
  if (!CHANNEL_ID.test(channelId)) return failure("channels.notFound");
  const place = await placeIn(viewer, channelId);
  if (!place) return failure("channels.notFound");
  if (place.role !== "owner") return failure("channels.ownerOnly");
  await run("UPDATE channels SET comments = ? WHERE id = ?", [on, channelId]);
  return { ok: true };
}

// Slow mode: how long each person waits between comments. Its owner's and admins' to set; it never holds the people who run it.
export async function setSlow(viewer: string, channelId: string, seconds: number): Promise<Result> {
  if (!CHANNEL_ID.test(channelId) || !(CHANNEL_SLOW as readonly number[]).includes(seconds)) return failure("channels.notFound");
  const place = await placeIn(viewer, channelId);
  if (!place) return failure("channels.notFound");
  if (place.role !== "owner" && place.role !== "admin") return failure("channels.ownerOnly");
  await run("UPDATE channels SET slow_seconds = ? WHERE id = ?", [seconds, channelId]);
  return { ok: true };
}

// The owner's own changes to the whole channel: who can find it, wiping its posts, and deleting it.
async function ownerOf(viewer: string, channelId: string): Promise<Failure | null> {
  if (!CHANNEL_ID.test(channelId)) return failure("channels.notFound");
  const place = await placeIn(viewer, channelId);
  if (!place) return failure("channels.notFound");
  if (place.role !== "owner") return failure("channels.ownerOnly");
  return null;
}

export async function setVisibility(viewer: string, channelId: string, visibility: string): Promise<Result> {
  const refused = await ownerOf(viewer, channelId);
  if (refused) return refused;
  if (!isChannelVisibility(visibility)) return failure("channels.invalid");
  // A private channel has no public address: it is given up, for anyone else to take.
  await run(`UPDATE channels SET visibility = ?${visibility === "link" ? ", link = NULL" : ""} WHERE id = ?`, [visibility, channelId]);
  return { ok: true };
}

// Why an address can't be a channel's, or null when it can: its shape, a name Parley keeps for itself, or one already taken.
export async function linkRefusal(link: string, channelId: string | null): Promise<Failure | null> {
  if (!CHANNEL_LINK.test(link)) return failure("channels.linkShape");
  if (reservedName(link)) return failure("channels.linkTaken");
  const taken = await one<{ id: string }>("SELECT id FROM channels WHERE LOWER(link) = LOWER(?)", [link]);
  return taken && taken.id !== channelId ? failure("channels.linkTaken") : null;
}

// A channel's picture must be its owner's own finished image, not already a post's.
async function photoRefusal(owner: string, photo: string): Promise<Failure | null> {
  if (!PICTURE_ID.test(photo)) return failure("channels.mediaMissing");
  const refused = await mediaRefusal(owner, photo);
  if (refused) return refused;
  const file = await one<{ mime: string }>("SELECT mime FROM media WHERE id = ?", [photo]);
  return file?.mime.startsWith("image/") ? null : failure("channels.mediaNotImage");
}

// The owner's changes to what a channel is: its name, description, picture and public address. Only what is given is changed.
export async function editChannel(viewer: string, channelId: string, input: { name?: string; description?: string; photo?: string; link?: string }): Promise<Result> {
  const refused = await ownerOf(viewer, channelId);
  if (refused) return refused;
  const set: string[] = [];
  const values: (string | null)[] = [];
  if (input.name !== undefined) {
    const name = cleanText(input.name, false);
    if (!name) return failure("channels.nameRequired");
    if (reservedName(name)) return failure("auth.nameReserved");
    if (charCount(name) > CHANNEL_NAME_MAX) return failure("channels.nameTooLong", { max: CHANNEL_NAME_MAX });
    set.push("name = ?");
    values.push(name);
  }
  if (input.description !== undefined) {
    const description = cleanText(input.description, true);
    if (charCount(description) > CHANNEL_DESCRIPTION_MAX) return failure("channels.descriptionTooLong", { max: CHANNEL_DESCRIPTION_MAX });
    set.push("description = ?");
    values.push(description);
  }
  if (input.link !== undefined) {
    const link = input.link.trim();
    if (link) {
      const bad = await linkRefusal(link, channelId);
      if (bad) return bad;
      set.push("visibility = 'discoverable'");
    }
    set.push("link = ?");
    values.push(link || null);
  }
  let old: string | null = null;
  if (input.photo !== undefined) {
    if (input.photo) {
      const bad = await photoRefusal(viewer, input.photo);
      if (bad) return bad;
    }
    old = (await one<{ photo: string | null }>("SELECT photo FROM channels WHERE id = ?", [channelId]))?.photo ?? null;
    set.push("photo = ?");
    values.push(input.photo || null);
  }
  if (!set.length) return { ok: true };
  try {
    await run(`UPDATE channels SET ${set.join(", ")} WHERE id = ?`, [...values, channelId]);
  } catch (err) {
    // Two people taking the same address at once: the index lets only one.
    if ((err as { code?: string } | null)?.code === "23505") return failure("channels.linkTaken");
    throw err;
  }
  if (old && old !== input.photo) await removeMedia(old);
  return { ok: true };
}

// The channel at a public address, for /c/<link>.
export async function channelAtLink(link: string): Promise<{ id: string; name: string; description: string } | null> {
  if (!CHANNEL_LINK.test(link)) return null;
  return (await one<{ id: string; name: string; description: string }>("SELECT id, name, description FROM channels WHERE LOWER(link) = LOWER(?) AND visibility = 'discoverable'", [link])) ?? null;
}

// How long posts stay before they delete themselves: the owner's and admins' to set, in whole days up to a year.
export async function setKeep(viewer: string, channelId: string, seconds: number): Promise<Result> {
  if (!CHANNEL_ID.test(channelId)) return failure("channels.notFound");
  if (!Number.isInteger(seconds) || seconds < 0 || seconds % 86_400 !== 0 || seconds > CHANNEL_KEEP_MAX_DAYS * 86_400) return failure("channels.invalid");
  const place = await placeIn(viewer, channelId);
  if (!place) return failure("channels.notFound");
  if (place.role !== "owner" && place.role !== "admin") return failure("channels.ownerOnly");
  await run("UPDATE channels SET keep_seconds = ? WHERE id = ?", [seconds, channelId]);
  return { ok: true };
}

// Posts past their channel's time go, with their files. Called by the scheduler, a batch at a time.
export async function sweepOldPosts(now = Date.now()): Promise<number> {
  const rows = await all<{ id: string; media: string | null }>(
    "SELECT p.id, p.media FROM channel_posts p JOIN channels c ON c.id = p.channel_id WHERE c.keep_seconds > 0 AND p.created_at < ? - c.keep_seconds::BIGINT * 1000 LIMIT 200",
    [now],
  );
  await dropPosts(rows);
  return rows.length;
}
async function dropPosts(rows: { id: string; media: string | null }[]): Promise<void> {
  if (!rows.length) return;
  await run("DELETE FROM channel_posts WHERE id = ANY(?::text[])", [rows.map((r) => r.id)]);
  for (const r of rows) if (r.media) await removeMedia(r.media);
}

// The people who follow a channel, for its owner and admins: newest first, or those matching the words typed.
export async function subscribersOf(viewer: string, channelId: string, query: string): Promise<Result<{ people: ChannelPerson[]; total: number }>> {
  if (!CHANNEL_ID.test(channelId)) return failure("channels.notFound");
  const place = await placeIn(viewer, channelId);
  if (!place) return failure("channels.notFound");
  if (place.role !== "owner" && place.role !== "admin") return failure("channels.adminOnly");
  const needle = cleanText(query, false).slice(0, 60).toLowerCase();
  const like = `%${needle.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
  const rows = await all<{ user_id: string }>(
    `SELECT f.user_id FROM channel_follows f JOIN users u ON u.id = f.user_id
      WHERE f.channel_id = ? AND f.user_id <> ? AND (? = '' OR LOWER(u.name) LIKE ? ESCAPE '\\' OR u.handle LIKE ? ESCAPE '\\')
      ORDER BY f.created_at DESC LIMIT 100`,
    [channelId, place.ownerId, needle, like, like],
  );
  const total = await one<{ n: number }>("SELECT COUNT(*) AS n FROM channel_follows WHERE channel_id = ? AND user_id <> ?", [channelId, place.ownerId]);
  const people = new Map((await usersFor(viewer, rows.map((r) => r.user_id))).map((u) => [u.id, personOf(u)]));
  return { ok: true, people: rows.flatMap((r) => people.get(r.user_id) ?? []), total: Number(total?.n ?? 0) };
}

// Takes someone off a channel: its owner may take off anyone else, an admin only people who don't help run it.
export async function removeSubscriber(viewer: string, channelId: string, userId: string): Promise<Result> {
  if (!CHANNEL_ID.test(channelId)) return failure("channels.notFound");
  const place = await placeIn(viewer, channelId);
  if (!place) return failure("channels.notFound");
  if (place.role !== "owner" && place.role !== "admin") return failure("channels.adminOnly");
  const theirs = await placeIn(userId, channelId);
  if (!theirs?.role) return { ok: true };
  if (theirs.role === "owner" || (place.role === "admin" && theirs.role !== "follower")) return failure("channels.ownerOnly");
  const { changes } = await run("DELETE FROM channel_follows WHERE channel_id = ? AND user_id = ?", [channelId, userId]);
  await run("DELETE FROM channel_admins WHERE channel_id = ? AND user_id = ?", [channelId, userId]);
  if (changes > 0) {
    await countDay(channelId, "unfollows");
    await scopeMembersChanged("channel", channelId, [], [userId]);
  }
  return { ok: true };
}

// Every post (and with them their comments, reactions and votes) gone; the channel and its followers stay.
export async function clearPosts(viewer: string, channelId: string): Promise<Result> {
  const refused = await ownerOf(viewer, channelId);
  if (refused) return refused;
  await dropPosts(await all<{ id: string; media: string | null }>("SELECT id, media FROM channel_posts WHERE channel_id = ?", [channelId]));
  return { ok: true };
}

// The channel itself gone, for everyone: posts, follows, admins and all go with it (their tables cascade).
export async function deleteChannel(viewer: string, channelId: string): Promise<Result> {
  const refused = await ownerOf(viewer, channelId);
  if (refused) return refused;
  const files = await all<{ media: string }>(
    "SELECT media FROM channel_posts WHERE channel_id = ? AND media IS NOT NULL UNION SELECT media FROM channel_scheduled WHERE channel_id = ? AND media IS NOT NULL UNION SELECT photo FROM channels WHERE id = ? AND photo IS NOT NULL",
    [channelId, channelId, channelId],
  );
  await run("DELETE FROM channels WHERE id = ?", [channelId]);
  for (const f of files) await removeMedia(f.media);
  return { ok: true };
}

// The channels this person owns or runs, for Settings: their name, colour, follower count, their part in it, and who
// can find it.
export async function managedChannelsFor(viewer: string): Promise<{ id: string; name: string; hue: number; role: "owner" | "admin"; followers: number; visibility: string; comments: boolean }[]> {
  const rows = await all<{ id: string; name: string; hue: number | string; owner_id: string; visibility: string; comments: boolean; followers: number | string }>(
    "SELECT c.id, c.name, c.hue, c.owner_id, c.visibility, c.comments, (SELECT COUNT(*) FROM channel_follows f WHERE f.channel_id = c.id) AS followers FROM channels c WHERE c.owner_id = ? OR EXISTS (SELECT 1 FROM channel_admins a JOIN channel_follows f ON f.channel_id = a.channel_id AND f.user_id = a.user_id WHERE a.channel_id = c.id AND a.user_id = ?) ORDER BY c.name",
    [viewer, viewer],
  );
  return rows.map((r) => ({ id: r.id, name: r.name, hue: Number(r.hue), role: r.owner_id === viewer ? "owner" : "admin", followers: Number(r.followers), visibility: r.visibility, comments: !!r.comments }));
}

// ----- Posting -----

// Posts to a channel, by its owner or an admin. Returns the post as the poster sees it.
export async function createPost(viewer: string, channelId: string, input: { body: unknown; media: unknown; poll: unknown }): Promise<Result<{ post: ChannelPost }>> {
  if (!CHANNEL_ID.test(channelId)) return failure("channels.notFound");
  const place = await placeIn(viewer, channelId);
  if (!place) return failure("channels.notFound");
  if (!canPost(place.role)) return failure("channels.cannotPost");
  const checked = await checkDraft(viewer, input);
  if (!checked.ok) return checked;
  if (!takeTurn(`channel-post:${viewer}`, POSTS_PER_HOUR, HOUR)) return failure("channels.tooMany");
  const id = randomUUID();
  const made = await insertPost(id, channelId, viewer, checked.draft, Date.now());
  if (!made.ok) return made;
  const [post] = await postsIn(viewer, channelId, place, id);
  return post ? { ok: true, post } : failure("channels.postNotFound");
}

// Adds or removes the viewer's reaction with one emoji on a post they can read. Returns the post's reactions as they are now.
export async function setReaction(viewer: string, postId: string, emoji: string, on: boolean): Promise<Result<{ reactions: Reaction[] }>> {
  if (!CHANNEL_ID.test(postId)) return failure("channels.postNotFound");
  if (!SINGLE_EMOJI.test(emoji) || emoji.length > 16) return failure("channels.emojiInvalid");
  const post = await one<{ channel_id: string }>("SELECT channel_id FROM channel_posts WHERE id = ?", [postId]);
  if (!post) return failure("channels.postNotFound");
  if (!(await followsChannel(viewer, post.channel_id))) return failure("channels.followFirst");
  if (!takeTurn(`channel-react:${viewer}`, REACTIONS_PER_MINUTE, MINUTE)) return failure("channels.tooMany");
  if (on) {
    const now = Date.now();
    const { changes } = await run("INSERT INTO channel_reactions (post_id, user_id, emoji, at) VALUES (?, ?, ?, ?) ON CONFLICT (post_id, user_id, emoji) DO NOTHING", [
      postId,
      viewer,
      emoji,
      now,
    ]);
    await countDay(post.channel_id, "reactions", changes, now);
  } else {
    await run("DELETE FROM channel_reactions WHERE post_id = ? AND user_id = ? AND emoji = ?", [postId, viewer, emoji]);
  }
  const reactions = await reactionsFor(viewer, [postId]);
  return { ok: true, reactions: reactions.get(postId) ?? [] };
}

// Sets the viewer's whole ballot on a post's poll: the options picked (none takes the vote back). One option at most in a
// single-choice poll. Refused once the poll has closed. Returns the poll as the viewer now sees it.
export async function votePoll(viewer: string, postId: string, choices: unknown): Promise<Result<{ poll: ChannelPoll }>> {
  if (!CHANNEL_ID.test(postId)) return failure("channels.postNotFound");
  const post = await one<{ channel_id: string; poll: string | null }>("SELECT channel_id, poll FROM channel_posts WHERE id = ?", [postId]);
  if (!post) return failure("channels.postNotFound");
  const poll = readPoll(post.poll);
  if (!poll) return failure("channels.notPoll");
  const place = await placeIn(viewer, post.channel_id);
  if (!place?.role) return failure("channels.followFirst");
  const now = Date.now();
  if (pollClosed(poll, now)) return failure("channels.pollClosed");
  if (!Array.isArray(choices) || !choices.every((c) => Number.isInteger(c) && c >= 0 && c < poll.options.length)) return failure("channels.voteInvalid");
  const picked = [...new Set(choices as number[])];
  if (!poll.multi && picked.length > 1) return failure("channels.voteInvalid");
  if (!takeTurn(`channel-vote:${viewer}`, VOTES_PER_MINUTE, MINUTE)) return failure("channels.tooMany");
  await tx(async () => {
    await run("DELETE FROM channel_votes WHERE post_id = ? AND user_id = ?", [postId, viewer]);
    for (const choice of picked) await run("INSERT INTO channel_votes (post_id, user_id, choice, at) VALUES (?, ?, ?, ?)", [postId, viewer, choice, now]);
  });
  const fresh = (await pollsFor(viewer, [{ id: postId, poll }], canPost(place.role), now)).get(postId);
  return fresh ? { ok: true, poll: fresh } : failure("channels.notPoll");
}

// Changes the words of a post within CHANNEL_EDIT_WINDOW_MS of posting it: the owner any post, an admin their own. A post
// with a picture or a poll may lose its words; a text post can't be left empty. A poll's question and options stay as posted.
export async function editPost(viewer: string, postId: string, input: { body: string }): Promise<Result<{ post: ChannelPost }>> {
  if (!CHANNEL_ID.test(postId)) return failure("channels.postNotFound");
  const body = cleanText(input.body, true);
  if (charCount(body) > CHANNEL_POST_MAX) return failure("channels.bodyTooLong", { max: CHANNEL_POST_MAX });
  const post = await one<{ channel_id: string; media: string | null; poll: string | null; created_at: number; author_id: string | null }>(
    "SELECT channel_id, media, poll, created_at, author_id FROM channel_posts WHERE id = ?",
    [postId],
  );
  if (!post) return failure("channels.postNotFound");
  const place = await placeIn(viewer, post.channel_id);
  if (!place || !mayChange(place, viewer, post.author_id)) return changeRefusal(place);
  if (Date.now() - Number(post.created_at) > CHANNEL_EDIT_WINDOW_MS) return failure("channels.editWindowClosed");
  if (!body && !post.media && !post.poll) return failure("channels.bodyRequired");
  if (!takeTurn(`channel-post:${viewer}`, POSTS_PER_HOUR, HOUR)) return failure("channels.tooMany");
  await run("UPDATE channel_posts SET body = ?, edited_at = ? WHERE id = ?", [body, Date.now(), postId]);
  const [fresh] = await postsIn(viewer, post.channel_id, place, postId);
  return fresh ? { ok: true, post: fresh } : failure("channels.postNotFound");
}

// Deletes a post: the owner any post, an admin their own. Its reactions, votes, comments and views go with it; its picture is
// no longer served to anyone.
export async function deletePost(viewer: string, postId: string): Promise<Result> {
  if (!CHANNEL_ID.test(postId)) return failure("channels.postNotFound");
  const post = await one<{ channel_id: string; media: string | null; author_id: string | null }>("SELECT channel_id, media, author_id FROM channel_posts WHERE id = ?", [postId]);
  if (!post) return failure("channels.postNotFound");
  const place = await placeIn(viewer, post.channel_id);
  if (!place || !mayChange(place, viewer, post.author_id)) return changeRefusal(place);
  await run("DELETE FROM channel_posts WHERE id = ?", [postId]);
  if (post.media) await removeMedia(post.media);
  return { ok: true };
}

// ----- Admins -----

// The channel's owner and its admins, in the order they were made admins, for anyone who follows it.
export async function adminsOf(viewer: string, channelId: string): Promise<Result<{ owner: ChannelPerson | null; admins: (ChannelPerson & { role: ChannelStaff })[] }>> {
  if (!CHANNEL_ID.test(channelId)) return failure("channels.notFound");
  const place = await placeIn(viewer, channelId);
  if (!place) return failure("channels.notFound");
  if (!place.role) return failure("channels.followFirst");
  const rows = await all<{ user_id: string; role: string }>("SELECT user_id, role FROM channel_admins WHERE channel_id = ? ORDER BY added_at, user_id", [channelId]);
  const people = new Map((await usersFor(viewer, [place.ownerId, ...rows.map((r) => r.user_id)])).map((u) => [u.id, personOf(u)]));
  return {
    ok: true,
    owner: people.get(place.ownerId) ?? null,
    admins: rows.flatMap((r) => {
      const p = people.get(r.user_id);
      return p ? [{ ...p, role: staffOf(r.role) }] : [];
    }),
  };
}

// The channel's followers the owner could make admins: not the owner, not admins already, matching the words typed in their
// name or username. With nothing typed, the newest followers first.
export async function followersToPick(viewer: string, channelId: string, query: string): Promise<Result<{ people: ChannelPerson[] }>> {
  if (!CHANNEL_ID.test(channelId)) return failure("channels.notFound");
  const place = await placeIn(viewer, channelId);
  if (!place) return failure("channels.notFound");
  if (place.role !== "owner") return failure("channels.ownerOnly");
  const needle = cleanText(query, false).slice(0, 60).toLowerCase();
  // The words are matched as they are: a % or _ typed is a letter, not a wildcard.
  const like = `%${needle.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
  const rows = await all<{ user_id: string }>(
    `SELECT f.user_id FROM channel_follows f JOIN users u ON u.id = f.user_id
      WHERE f.channel_id = ? AND f.user_id <> ?
        AND NOT EXISTS (SELECT 1 FROM channel_admins a WHERE a.channel_id = f.channel_id AND a.user_id = f.user_id)
        AND (? = '' OR LOWER(u.name) LIKE ? ESCAPE '\\' OR u.handle LIKE ? ESCAPE '\\')
      ORDER BY f.created_at DESC LIMIT ?`,
    [channelId, viewer, needle, like, like, FOLLOWER_SEARCH_LIMIT],
  );
  const people = await usersFor(
    viewer,
    rows.map((r) => r.user_id),
  );
  return { ok: true, people: people.map(personOf) };
}

// Makes a follower an admin, or stops them being one. Only the owner may, and a channel has at most CHANNEL_ADMINS_MAX.
export async function setAdmin(viewer: string, channelId: string, userId: string, on: boolean, as: ChannelStaff = "admin"): Promise<Result> {
  if (!CHANNEL_ID.test(channelId)) return failure("channels.notFound");
  const role = staffOf(as);
  if (typeof userId !== "string" || !userId || userId.length > 100) return failure("channels.adminNotFollower");
  const place = await placeIn(viewer, channelId);
  if (!place) return failure("channels.notFound");
  if (place.role !== "owner") return failure("channels.ownerOnly");
  if (userId === viewer) return failure("channels.adminNotFollower");
  if (!takeTurn(`channel-admin:${viewer}`, ADMIN_CHANGES_PER_HOUR, HOUR)) return failure("channels.tooMany");
  if (!on) {
    await run("DELETE FROM channel_admins WHERE channel_id = ? AND user_id = ?", [channelId, userId]);
    return { ok: true };
  }
  // The follow check, the count and the insert are one write, so two picks at once can't pass the limit together.
  return tx(async (): Promise<Result> => {
    if (!(await followsChannel(userId, channelId))) return failure("channels.adminNotFollower");
    const already = await one("SELECT 1 FROM channel_admins WHERE channel_id = ? AND user_id = ?", [channelId, userId]);
    if (already) {
      await run("UPDATE channel_admins SET role = ? WHERE channel_id = ? AND user_id = ?", [role, channelId, userId]);
      return { ok: true };
    }
    const count = await one<{ n: number }>("SELECT COUNT(*) AS n FROM channel_admins WHERE channel_id = ?", [channelId]);
    if (Number(count?.n ?? 0) >= CHANNEL_ADMINS_MAX) return failure("channels.adminsFull", { max: CHANNEL_ADMINS_MAX });
    await run("INSERT INTO channel_admins (channel_id, user_id, added_at, role) VALUES (?, ?, ?, ?)", [channelId, userId, Date.now(), role]);
    return { ok: true };
  });
}

// ----- Insights -----

// What the owner and admins see of how the channel is doing: its followers now and how that changed over the last 7 and 30
// days, its views, reactions and comments over the same days, views on each of the last 30 days, and its most seen recent
// posts. The counts come from channel_daily (30 rows at most); the top posts from the views of the last 30 days' posts.
export async function insightsFor(viewer: string, channelId: string): Promise<Result<{ insights: ChannelInsights }>> {
  if (!CHANNEL_ID.test(channelId)) return failure("channels.notFound");
  const place = await placeIn(viewer, channelId);
  if (!place) return failure("channels.notFound");
  if (!canPost(place.role)) return failure("channels.adminOnly");
  const now = Date.now();
  const today = Math.floor(now / DAY);
  const days = await all<{ day: number; follows: number; unfollows: number; views: number; reactions: number; comments: number }>(
    "SELECT day, follows, unfollows, views, reactions, comments FROM channel_daily WHERE channel_id = ? AND day > ?",
    [channelId, today - 30],
  );
  const followers = await one<{ n: number }>("SELECT COUNT(*) AS n FROM channel_follows WHERE channel_id = ?", [channelId]);
  const top = await all<{ id: string; body: string; media: string | null; poll: string | null; created_at: number; views: number }>(
    `SELECT p.id, p.body, p.media, p.poll, p.created_at, COUNT(v.user_id) AS views
       FROM channel_posts p LEFT JOIN channel_views v ON v.post_id = p.id
      WHERE p.channel_id = ? AND p.created_at >= ?
      GROUP BY p.id ORDER BY views DESC, p.created_at DESC LIMIT ?`,
    [channelId, now - 30 * DAY, TOP_POSTS],
  );
  const sum = (pick: (d: (typeof days)[number]) => number, within: number) =>
    days.filter((d) => Number(d.day) > today - within).reduce((n, d) => n + pick(d), 0);
  const windows = (pick: (d: (typeof days)[number]) => number) => ({ week: sum(pick, 7), month: sum(pick, 30) });
  const daily = Array.from({ length: 30 }, (_, i) => Number(days.find((d) => Number(d.day) === today - 29 + i)?.views ?? 0));
  return {
    ok: true,
    insights: {
      followers: Number(followers?.n ?? 0),
      change: windows((d) => Number(d.follows) - Number(d.unfollows)),
      views: windows((d) => Number(d.views)),
      reactions: windows((d) => Number(d.reactions)),
      comments: windows((d) => Number(d.comments)),
      daily,
      top: top.map((p) => ({ id: p.id, body: p.body, picture: !!p.media, poll: readPoll(p.poll)?.question ?? null, at: Number(p.created_at), views: Number(p.views) })),
    },
  };
}
