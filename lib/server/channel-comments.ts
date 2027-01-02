import { randomUUID } from "node:crypto";
import { all, one, run } from "./pg";
import { takeTurn } from "./security";
import { emit } from "./bus";
import { usersFor } from "./accounts";
import { failure, type Failure } from "../i18n/errors";
import { CHANNEL_COMMENT_MAX, CHANNEL_COMMENTS_SHOWN, CHANNEL_ID, canModerate, charCount, cleanText, type ChannelComment, type ChannelStaff, type CommentThread } from "../channel";
import { countDay, personOf, placeIn, type Place, type Result } from "./channels";

// Comments on channel posts. The owner turns them on or off for the whole channel (channels.comments); while they are on,
// anyone who follows can comment on a post, delete their own comments and report anyone else's. The owner and admins can
// delete any comment. Like the posts, comments are kept by the server as written: they are not end-to-end encrypted.
//
// People with a post's comments open see new ones at once: the sheet tells the server it is open (channel_watchers), and
// each new or deleted comment sends those people a "channel" event over their event stream (lib/server/bus.ts), which
// carries no words. Their sheet then asks for the thread again, as the chat backup screen does on its "backup" event.

const MINUTE = 60_000;
const COMMENTS_PER_MINUTE = 12;
// How long a sheet counts as open without telling the server again. The sheet renews it every minute.
const WATCH_MS = 2 * MINUTE;
// The most people one comment is pushed to. More than this have a sheet open only on a very large channel, and they still
// see it on the sheet's own timer.
const WATCHERS_MAX = 2000;

// The post's channel and the viewer's place in it, when the viewer may read its comments: they follow, and comments are on.
async function threadPlace(viewer: string, postId: string): Promise<{ channelId: string; place: Place } | Failure> {
  if (!CHANNEL_ID.test(postId)) return failure("channels.postNotFound");
  const post = await one<{ channel_id: string }>("SELECT channel_id FROM channel_posts WHERE id = ?", [postId]);
  if (!post) return failure("channels.postNotFound");
  const place = await placeIn(viewer, post.channel_id);
  if (!place) return failure("channels.notFound");
  if (!place.role) return failure("channels.followFirst");
  if (!place.comments) return failure("channels.commentsOff");
  return { channelId: post.channel_id, place };
}

// The ids of a channel's admins.
async function adminIds(channelId: string): Promise<Map<string, ChannelStaff>> {
  return new Map((await all<{ user_id: string; role: ChannelStaff }>("SELECT user_id, role FROM channel_admins WHERE channel_id = ?", [channelId])).map((r) => [r.user_id, r.role]));
}

interface CommentRow {
  id: string;
  user_id: string;
  body: string;
  created_at: number;
  edited_at?: number | null;
}

// Comments as the viewer sees them: each author's name and photo as the author's own privacy lets the viewer see them.
async function commentsOf(viewer: string, rows: CommentRow[], ownerId: string, admins: Map<string, ChannelStaff>): Promise<ChannelComment[]> {
  const people = new Map((await usersFor(viewer, rows.map((r) => r.user_id))).map((u) => [u.id, personOf(u)]));
  return rows.flatMap((r) => {
    const author = people.get(r.user_id);
    if (!author) return [];
    return [
      {
        id: r.id,
        body: r.body,
        at: Number(r.created_at),
        author,
        role: r.user_id === ownerId ? ("owner" as const) : (admins.get(r.user_id) ?? null),
        mine: r.user_id === viewer,
        ...(r.edited_at ? { edited: true } : {}),
      },
    ];
  });
}

// A post's newest comments, oldest first, without those from people the viewer has blocked.
export async function threadFor(viewer: string, postId: string): Promise<Result<{ thread: CommentThread }>> {
  const at = await threadPlace(viewer, postId);
  if ("ok" in at) return at;
  const rows = await all<CommentRow>(
    `SELECT k.id, k.user_id, k.body, k.created_at, k.edited_at FROM channel_comments k
      WHERE k.post_id = ? AND NOT EXISTS (SELECT 1 FROM blocks b WHERE b.user_id = ? AND b.blocked_id = k.user_id)
      ORDER BY k.created_at DESC, k.id DESC LIMIT ?`,
    [postId, viewer, CHANNEL_COMMENTS_SHOWN],
  );
  rows.reverse();
  const total = await one<{ n: number }>("SELECT COUNT(*) AS n FROM channel_comments WHERE post_id = ?", [postId]);
  const comments = await commentsOf(viewer, rows, at.place.ownerId, await adminIds(at.channelId));
  return { ok: true, thread: { comments, total: Number(total?.n ?? 0), moderator: canModerate(at.place.role) } };
}

// Adds the viewer's comment to a post. Returns it as the viewer sees it, with the post's comment count now.
export async function addComment(viewer: string, postId: string, raw: string): Promise<Result<{ comment: ChannelComment; total: number }>> {
  const at = await threadPlace(viewer, postId);
  if ("ok" in at) return at;
  const body = cleanText(raw, true);
  if (!body) return failure("channels.commentRequired");
  if (charCount(body) > CHANNEL_COMMENT_MAX) return failure("channels.commentTooLong", { max: CHANNEL_COMMENT_MAX });
  if (!takeTurn(`channel-comment:${viewer}`, COMMENTS_PER_MINUTE, MINUTE)) return failure("channels.tooMany");
  if (at.place.slow > 0 && at.place.role === "follower") {
    const last = await one<{ at: number | null }>("SELECT MAX(k.created_at) AS at FROM channel_comments k JOIN channel_posts p ON p.id = k.post_id WHERE p.channel_id = ? AND k.user_id = ?", [at.channelId, viewer]);
    const wait = Math.ceil((Number(last?.at ?? 0) + at.place.slow * 1000 - Date.now()) / 1000);
    if (wait > 0) return failure("channels.slowWait", { seconds: wait });
  }
  const row: CommentRow = { id: randomUUID(), user_id: viewer, body, created_at: Date.now() };
  await run("INSERT INTO channel_comments (id, post_id, user_id, body, created_at) VALUES (?, ?, ?, ?, ?)", [row.id, postId, viewer, body, row.created_at]);
  await countDay(at.channelId, "comments", 1, row.created_at);
  void tellWatchers(postId);
  const [comment] = await commentsOf(viewer, [row], at.place.ownerId, await adminIds(at.channelId));
  const total = await one<{ n: number }>("SELECT COUNT(*) AS n FROM channel_comments WHERE post_id = ?", [postId]);
  return comment ? { ok: true, comment, total: Number(total?.n ?? 0) } : failure("channels.commentNotFound");
}

// Changes a comment's words: only whoever wrote it may, by the same rules as writing one.
export async function editComment(viewer: string, postId: string, commentId: string, raw: string): Promise<Result<{ comment: ChannelComment; total: number }>> {
  if (!CHANNEL_ID.test(commentId)) return failure("channels.commentNotFound");
  const at = await threadPlace(viewer, postId);
  if ("ok" in at) return at;
  const body = cleanText(raw, true);
  if (!body) return failure("channels.commentRequired");
  if (charCount(body) > CHANNEL_COMMENT_MAX) return failure("channels.commentTooLong", { max: CHANNEL_COMMENT_MAX });
  if (!takeTurn(`channel-comment:${viewer}`, COMMENTS_PER_MINUTE, MINUTE)) return failure("channels.tooMany");
  const row = await one<CommentRow>("SELECT id, user_id, body, created_at FROM channel_comments WHERE id = ? AND post_id = ?", [commentId, postId]);
  if (!row) return failure("channels.commentNotFound");
  if (row.user_id !== viewer) return failure("channels.notYourComment");
  const now = Date.now();
  await run("UPDATE channel_comments SET body = ?, edited_at = ? WHERE id = ? AND user_id = ?", [body, now, commentId, viewer]);
  void tellWatchers(postId);
  const [comment] = await commentsOf(viewer, [{ ...row, body, edited_at: now }], at.place.ownerId, await adminIds(at.channelId));
  const total = await one<{ n: number }>("SELECT COUNT(*) AS n FROM channel_comments WHERE post_id = ?", [postId]);
  return comment ? { ok: true, comment, total: Number(total?.n ?? 0) } : failure("channels.commentNotFound");
}

// Deletes a comment: its author may, and so may the channel's owner and admins. Returns the post's comment count now.
export async function deleteComment(viewer: string, commentId: string): Promise<Result<{ postId: string; total: number }>> {
  if (!CHANNEL_ID.test(commentId)) return failure("channels.commentNotFound");
  const comment = await one<{ post_id: string; user_id: string; channel_id: string }>(
    "SELECT k.post_id, k.user_id, p.channel_id FROM channel_comments k JOIN channel_posts p ON p.id = k.post_id WHERE k.id = ?",
    [commentId],
  );
  if (!comment) return failure("channels.commentNotFound");
  if (comment.user_id !== viewer) {
    const place = await placeIn(viewer, comment.channel_id);
    if (!place || !canModerate(place.role)) return failure("channels.notYourComment");
  }
  await run("DELETE FROM channel_comments WHERE id = ?", [commentId]);
  void tellWatchers(comment.post_id);
  const total = await one<{ n: number }>("SELECT COUNT(*) AS n FROM channel_comments WHERE post_id = ?", [comment.post_id]);
  return { ok: true, postId: comment.post_id, total: Number(total?.n ?? 0) };
}

// The viewer's sheet for a post's comments opened (or is still open), or closed. While it is open the viewer is sent a
// "channel" event when a comment comes or goes.
export async function watchThread(viewer: string, postId: string, on: boolean): Promise<Result> {
  if (!CHANNEL_ID.test(postId)) return failure("channels.postNotFound");
  if (!on) {
    await run("DELETE FROM channel_watchers WHERE post_id = ? AND user_id = ?", [postId, viewer]);
    return { ok: true };
  }
  const at = await threadPlace(viewer, postId);
  if ("ok" in at) return at;
  await run(
    "INSERT INTO channel_watchers (post_id, user_id, until) VALUES (?, ?, ?) ON CONFLICT (post_id, user_id) DO UPDATE SET until = EXCLUDED.until",
    [postId, viewer, Date.now() + WATCH_MS],
  );
  return { ok: true };
}

// Tells everyone with this post's comments open that they changed. The event carries only the post's id.
async function tellWatchers(postId: string): Promise<void> {
  try {
    const rows = await all<{ user_id: string }>("SELECT user_id FROM channel_watchers WHERE post_id = ? AND until > ? LIMIT ?", [postId, Date.now(), WATCHERS_MAX]);
    for (const { user_id } of rows) emit(user_id, { type: "channel", postId });
  } catch (err) {
    // The comment is saved either way; the sheets still read it on their own timer.
    console.error("channel comment watchers", err);
  }
}

// Drops the open-sheet rows that have run out (a sheet closed without saying so: a tab shut, a phone asleep). Called by the
// scheduler.
export async function sweepWatchers(now = Date.now()): Promise<void> {
  await run("DELETE FROM channel_watchers WHERE until < ?", [now]);
}
