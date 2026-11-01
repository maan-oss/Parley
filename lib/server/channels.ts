import { randomUUID } from "node:crypto";
import { all, one, run, tx } from "./pg";
import { takeTurn } from "./security";
import { failure, type Failure } from "../i18n/errors";
import { hueFor } from "../hues";
import { removeMedia } from "./uploads";
import {
  CHANNEL_DESCRIPTION_MAX,
  CHANNEL_FEED_LIMIT,
  CHANNEL_ID,
  CHANNEL_NAME_MAX,
  CHANNEL_POST_MAX,
  PICTURE_ID,
  SINGLE_EMOJI,
  charCount,
  cleanText,
  isChannelVisibility,
  CHANNEL_EDIT_WINDOW_MS,
  type ChannelInfo,
  type ChannelOverview,
  type ChannelPost,
  type ChannelView,
  type FollowedChannel,
  type Reaction,
} from "../channel";

// Channels (lib/channel.ts for the shapes). A channel is a feed its owner posts to and people follow. Its posts are read
// only by the people who follow it, and the server reads them: they are not end-to-end encrypted, as chats are. The
// tables are in lib/server/db.ts (channels, channel_follows, channel_posts, channel_reactions, channel_reports).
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
const DISCOVER_LIMIT = 60;

// The columns that describe a channel, with its follower count. `x` is the inner table, so `f` stays free for callers.
const INFO = `c.id, c.name, c.description, c.visibility, c.hue,
  (SELECT COUNT(*) FROM channel_follows x WHERE x.channel_id = c.id) AS followers`;

interface InfoRow {
  id: string;
  name: string;
  description: string;
  visibility: string;
  hue: number;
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
  };
}

async function followsChannel(viewer: string, channelId: string): Promise<boolean> {
  return !!(await one("SELECT 1 FROM channel_follows WHERE channel_id = ? AND user_id = ?", [channelId, viewer]));
}

// The reactions on some posts: each post's emoji with how many people used it, and whether the viewer did.
async function reactionsFor(viewer: string, postIds: string[]): Promise<Map<string, Reaction[]>> {
  const by = new Map<string, Reaction[]>();
  if (postIds.length === 0) return by;
  const marks = postIds.map(() => "?").join(",");
  const rows = await all<{ post_id: string; emoji: string; n: number; mine: boolean }>(
    `SELECT post_id, emoji, COUNT(*) AS n, BOOL_OR(user_id = ?) AS mine
       FROM channel_reactions WHERE post_id IN (${marks}) GROUP BY post_id, emoji`,
    [viewer, ...postIds],
  );
  for (const r of rows) {
    const list = by.get(r.post_id) ?? [];
    list.push({ emoji: r.emoji, count: Number(r.n), mine: !!r.mine });
    by.set(r.post_id, list);
  }
  return by;
}

// A channel's newest posts, with their reactions, and for its owner how many followers have seen each.
async function postsOf(viewer: string, channelId: string, owner = false): Promise<ChannelPost[]> {
  const rows = await all<{ id: string; body: string; media: string | null; created_at: number; edited_at: number | null; views: number | null }>(
    `SELECT p.id, p.body, p.media, p.created_at, p.edited_at${owner ? ", (SELECT COUNT(*) FROM channel_views v WHERE v.post_id = p.id) AS views" : ", NULL AS views"}
       FROM channel_posts p WHERE p.channel_id = ? ORDER BY p.created_at DESC, p.id DESC LIMIT ?`,
    [channelId, CHANNEL_FEED_LIMIT],
  );
  const reactions = await reactionsFor(
    viewer,
    rows.map((r) => r.id),
  );
  return rows.map((r) => ({
    id: r.id,
    body: r.body,
    media: r.media,
    at: Number(r.created_at),
    reactions: reactions.get(r.id) ?? [],
    ...(r.edited_at ? { editedAt: Number(r.edited_at) } : {}),
    ...(owner ? { views: Number(r.views ?? 0) } : {}),
  }));
}

// Makes a channel, with its maker following it. The name and the description are checked here, whatever the screen sent.
export async function createChannel(owner: string, input: { name: string; description: string; visibility: string }): Promise<Result<{ channelId: string }>> {
  const name = cleanText(input.name, false);
  const description = cleanText(input.description, true);
  if (!name) return failure("channels.nameRequired");
  if (charCount(name) > CHANNEL_NAME_MAX) return failure("channels.nameTooLong", { max: CHANNEL_NAME_MAX });
  if (charCount(description) > CHANNEL_DESCRIPTION_MAX) return failure("channels.descriptionTooLong", { max: CHANNEL_DESCRIPTION_MAX });
  const visibility = input.visibility;
  if (!isChannelVisibility(visibility)) return failure("channels.invalid");
  if (!takeTurn(`channel-create:${owner}`, CREATES_PER_DAY, DAY)) return failure("channels.tooMany");
  const id = randomUUID();
  const now = Date.now();
  await tx(async () => {
    await run("INSERT INTO channels (id, owner_id, name, description, visibility, hue, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)", [
      id,
      owner,
      name,
      description,
      visibility,
      hueFor(name),
      now,
    ]);
    await run("INSERT INTO channel_follows (channel_id, user_id, muted, seen_at, created_at) VALUES (?, ?, FALSE, ?, ?)", [id, owner, now, now]);
  });
  return { ok: true, channelId: id };
}

// What the Channels list shows: the channels the viewer follows (with their newest post and unread count), and the
// discoverable channels they don't follow yet.
export async function overviewFor(viewer: string): Promise<ChannelOverview> {
  const followed = await all<
    InfoRow & { muted: boolean; unread: number; last_body: string | null; last_media: string | null; last_at: number | null }
  >(
    `SELECT ${INFO}, f.muted,
        (SELECT COUNT(*) FROM channel_posts p WHERE p.channel_id = c.id AND p.created_at > f.seen_at) AS unread,
        lp.body AS last_body, lp.media AS last_media, lp.created_at AS last_at
       FROM channel_follows f
       JOIN channels c ON c.id = f.channel_id
       LEFT JOIN LATERAL (
         SELECT body, media, created_at FROM channel_posts p WHERE p.channel_id = c.id ORDER BY p.created_at DESC LIMIT 1
       ) lp ON TRUE
      WHERE f.user_id = ?
      ORDER BY COALESCE(lp.created_at, c.created_at) DESC`,
    [viewer],
  );
  const discover = await all<InfoRow>(
    `SELECT ${INFO} FROM channels c
      WHERE c.visibility = 'discoverable'
        AND NOT EXISTS (SELECT 1 FROM channel_follows f WHERE f.channel_id = c.id AND f.user_id = ?)
      ORDER BY followers DESC, c.created_at DESC
      LIMIT ${DISCOVER_LIMIT}`,
    [viewer],
  );
  return {
    following: followed.map(
      (r): FollowedChannel => ({
        ...infoOf(r),
        muted: !!r.muted,
        unread: Number(r.unread),
        last: r.last_at === null ? null : { body: r.last_body ?? "", picture: !!r.last_media, at: Number(r.last_at) },
      }),
    ),
    discover: discover.map(infoOf),
  };
}

// One channel as the viewer sees it. Null when there is no such channel. Its posts are only for those who follow it.
export async function viewFor(viewer: string, channelId: string): Promise<ChannelView | null> {
  const row = await one<InfoRow & { owner_id: string; muted: boolean | null }>(
    `SELECT ${INFO}, c.owner_id, f.muted
       FROM channels c
       LEFT JOIN channel_follows f ON f.channel_id = c.id AND f.user_id = ?
      WHERE c.id = ?`,
    [viewer, channelId],
  );
  if (!row) return null;
  const following = row.muted !== null && row.muted !== undefined;
  return {
    channel: { ...infoOf(row), owner: row.owner_id === viewer, following, muted: following && !!row.muted },
    posts: following ? await postsOf(viewer, channelId, row.owner_id === viewer) : null,
  };
}

// Follows or unfollows a channel. The owner always follows their own channel, so they can't unfollow it.
export async function setFollow(viewer: string, channelId: string, follow: boolean): Promise<Result> {
  if (!CHANNEL_ID.test(channelId)) return failure("channels.notFound");
  if (!takeTurn(`channel-follow:${viewer}`, FOLLOWS_PER_HOUR, HOUR)) return failure("channels.tooMany");
  const channel = await one<{ owner_id: string }>("SELECT owner_id FROM channels WHERE id = ?", [channelId]);
  if (!channel) return failure("channels.notFound");
  if (follow) {
    const now = Date.now();
    await run(
      "INSERT INTO channel_follows (channel_id, user_id, muted, seen_at, created_at) VALUES (?, ?, FALSE, ?, ?) ON CONFLICT (channel_id, user_id) DO NOTHING",
      [channelId, viewer, now, now],
    );
    return { ok: true };
  }
  if (channel.owner_id === viewer) return failure("channels.ownerCannotUnfollow");
  await run("DELETE FROM channel_follows WHERE channel_id = ? AND user_id = ?", [channelId, viewer]);
  return { ok: true };
}

// Mutes or unmutes a channel for the viewer. Nothing is sent for a channel yet, so for now this is kept for later.
export async function setMuted(viewer: string, channelId: string, muted: boolean): Promise<Result> {
  if (!CHANNEL_ID.test(channelId)) return failure("channels.notFound");
  const { changes } = await run("UPDATE channel_follows SET muted = ? WHERE channel_id = ? AND user_id = ?", [muted, channelId, viewer]);
  return changes > 0 ? { ok: true } : failure("channels.followFirst");
}

// Records that the viewer has read the channel up to now, so its unread count clears.
// The posts in the feed count as seen by a follower who isn't the owner (the views the owner sees on each post).
export async function markSeen(viewer: string, channelId: string): Promise<void> {
  if (!CHANNEL_ID.test(channelId)) return;
  const now = Date.now();
  const { changes } = await run("UPDATE channel_follows SET seen_at = ? WHERE channel_id = ? AND user_id = ?", [now, channelId, viewer]);
  if (!changes) return;
  await run(
    `INSERT INTO channel_views (post_id, user_id, at)
       SELECT p.id, ?, ? FROM channel_posts p JOIN channels c ON c.id = p.channel_id
        WHERE p.channel_id = ? AND c.owner_id <> ?
        ORDER BY p.created_at DESC LIMIT ?
     ON CONFLICT (post_id, user_id) DO NOTHING`,
    [viewer, now, channelId, viewer, CHANNEL_FEED_LIMIT],
  );
}

// Reports a channel for the Parley team to look at. The owner isn't told who reported it. One report per person.
export async function reportChannel(viewer: string, channelId: string): Promise<Result> {
  if (!CHANNEL_ID.test(channelId)) return failure("channels.notFound");
  if (!takeTurn(`channel-report:${viewer}`, REPORTS_PER_HOUR, HOUR)) return failure("channels.tooMany");
  const channel = await one("SELECT 1 FROM channels WHERE id = ?", [channelId]);
  if (!channel) return failure("channels.notFound");
  await run("INSERT INTO channel_reports (channel_id, reporter_id, created_at) VALUES (?, ?, ?) ON CONFLICT (channel_id, reporter_id) DO NOTHING", [
    channelId,
    viewer,
    Date.now(),
  ]);
  return { ok: true };
}

// Posts to a channel. Only its owner may. The picture, if any, must be the owner's own uploaded image.
export async function createPost(viewer: string, channelId: string, input: { body: string; media: string | null }): Promise<Result<{ post: ChannelPost }>> {
  if (!CHANNEL_ID.test(channelId)) return failure("channels.notFound");
  const body = cleanText(input.body, true);
  if (charCount(body) > CHANNEL_POST_MAX) return failure("channels.bodyTooLong", { max: CHANNEL_POST_MAX });
  const media = input.media ?? null;
  if (media !== null && !PICTURE_ID.test(media)) return failure("channels.mediaMissing");
  if (!body && media === null) return failure("channels.bodyRequired");
  const channel = await one<{ owner_id: string }>("SELECT owner_id FROM channels WHERE id = ?", [channelId]);
  if (!channel) return failure("channels.notFound");
  if (channel.owner_id !== viewer) return failure("channels.notOwner");
  if (!takeTurn(`channel-post:${viewer}`, POSTS_PER_HOUR, HOUR)) return failure("channels.tooMany");
  if (media !== null) {
    const file = await one<{ owner_id: string; mime: string; size: number }>("SELECT owner_id, mime, size FROM media WHERE id = ?", [media]);
    if (!file || file.owner_id !== viewer || Number(file.size) <= 0) return failure("channels.mediaMissing");
    if (!file.mime.startsWith("image/")) return failure("channels.mediaNotImage");
  }
  const id = randomUUID();
  const now = Date.now();
  try {
    await run("INSERT INTO channel_posts (id, channel_id, body, media, created_at) VALUES (?, ?, ?, ?, ?)", [id, channelId, body, media, now]);
  } catch (err) {
    // A picture can be on one post only (the unique index on channel_posts.media).
    if ((err as { code?: string } | null)?.code === "23505") return failure("channels.mediaUsed");
    throw err;
  }
  return { ok: true, post: { id, body, media, at: now, reactions: [] } };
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
    await run("INSERT INTO channel_reactions (post_id, user_id, emoji, at) VALUES (?, ?, ?, ?) ON CONFLICT (post_id, user_id, emoji) DO NOTHING", [
      postId,
      viewer,
      emoji,
      Date.now(),
    ]);
  } else {
    await run("DELETE FROM channel_reactions WHERE post_id = ? AND user_id = ? AND emoji = ?", [postId, viewer, emoji]);
  }
  const reactions = await reactionsFor(viewer, [postId]);
  return { ok: true, reactions: reactions.get(postId) ?? [] };
}

// Changes the words of a post, by the channel's owner, within CHANNEL_EDIT_WINDOW_MS of posting it. A picture post may lose its
// words; a text post can't be left empty.
export async function editPost(viewer: string, postId: string, input: { body: string }): Promise<Result<{ post: ChannelPost }>> {
  if (!CHANNEL_ID.test(postId)) return failure("channels.postNotFound");
  const body = cleanText(input.body, true);
  if (charCount(body) > CHANNEL_POST_MAX) return failure("channels.bodyTooLong", { max: CHANNEL_POST_MAX });
  const post = await one<{ channel_id: string; media: string | null; created_at: number; owner_id: string }>(
    "SELECT p.channel_id, p.media, p.created_at, c.owner_id FROM channel_posts p JOIN channels c ON c.id = p.channel_id WHERE p.id = ?",
    [postId],
  );
  if (!post) return failure("channels.postNotFound");
  if (post.owner_id !== viewer) return failure("channels.notOwner");
  if (Date.now() - Number(post.created_at) > CHANNEL_EDIT_WINDOW_MS) return failure("channels.editWindowClosed");
  if (!body && !post.media) return failure("channels.bodyRequired");
  if (!takeTurn(`channel-post:${viewer}`, POSTS_PER_HOUR, HOUR)) return failure("channels.tooMany");
  const now = Date.now();
  await run("UPDATE channel_posts SET body = ?, edited_at = ? WHERE id = ?", [body, now, postId]);
  const [fresh] = (await postsOf(viewer, post.channel_id, true)).filter((p) => p.id === postId);
  return fresh ? { ok: true, post: fresh } : failure("channels.postNotFound");
}

// Deletes a post, by the channel's owner. Its reactions and views go with it; its picture is no longer served to anyone.
export async function deletePost(viewer: string, postId: string): Promise<Result> {
  if (!CHANNEL_ID.test(postId)) return failure("channels.postNotFound");
  const post = await one<{ media: string | null; owner_id: string }>(
    "SELECT p.media, c.owner_id FROM channel_posts p JOIN channels c ON c.id = p.channel_id WHERE p.id = ?",
    [postId],
  );
  if (!post) return failure("channels.postNotFound");
  if (post.owner_id !== viewer) return failure("channels.notOwner");
  await run("DELETE FROM channel_posts WHERE id = ?", [postId]);
  if (post.media) await removeMedia(post.media);
  return { ok: true };
}
