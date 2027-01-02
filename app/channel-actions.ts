"use server";

// The calls the Channels screens make (components/parley/channel*.tsx). Each one checks who is asking, and the logic is in
// lib/server/channels.ts (with comments in channel-comments.ts and posts booked for later in channel-schedule.ts). Errors are
// codes (lib/i18n/errors.ts) that the screen shows in the person's language.

import { currentUserId } from "@/lib/server/accounts";
import { isGuestId } from "@/lib/server/guests";
import {
  adminsOf,
  createChannel,
  createPost,
  deletePost,
  editPost,
  followersToPick,
  insightsFor,
  markSeen,
  newsFor,
  overviewFor,
  postingChannelsFor,
  reportChannel,
  setAdmin,
  setCommentsOn,
  setSlow,
  setFollow,
  setMuted,
  setReaction,
  viewFor,
  votePoll,
  managedChannelsFor,
  setVisibility,
  clearPosts,
  deleteChannel,
  editChannel,
  linkRefusal,
  removeSubscriber,
  setKeep,
  subscribersOf,
  type Result,
} from "@/lib/server/channels";
import { addComment, deleteComment, editComment, threadFor, watchThread } from "@/lib/server/channel-comments";
import { cancelScheduled, editScheduled, schedulePost, scheduledIn, sendScheduledNow } from "@/lib/server/channel-schedule";
import { channelsAllowed } from "@/lib/server/family-rules";
import { failure } from "@/lib/i18n/errors";
import {
  CHANNEL_ID,
  canPost,
  type ChannelStaff,
  type ChannelComment,
  type ChannelInsights,
  type ChannelNews,
  type ChannelOverview,
  type ChannelPerson,
  type ChannelPoll,
  type ChannelPollDraft,
  type ChannelPost,
  type ChannelView,
  type CommentThread,
  type Reaction,
  type ScheduledChannelPost,
} from "@/lib/channel";

async function signedIn(): Promise<string | null> {
  const id = await currentUserId();
  return id && !isGuestId(id) ? id : null;
}

// Channels are off for a supervised teen unless their parent turned them on (lib/family.ts). Reading, following, posting and
// reacting are refused; unfollowing, muting, reporting and deleting their own posts still work, so nothing is stuck.
async function channelsOff(me: string): Promise<boolean> {
  return !(await channelsAllowed(me));
}

// The Channels list: what I follow, and what I could follow.
export async function channelOverview(): Promise<Result<{ overview: ChannelOverview }>> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  if (await channelsOff(me)) return failure("family.channelsOff");
  return { ok: true, overview: await overviewFor(me) };
}

// Every channel I follow in one feed, newest first, a page at a time.
export async function channelNews(before?: number): Promise<Result<{ news: ChannelNews }>> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  if (await channelsOff(me)) return failure("family.channelsOff");
  return { ok: true, news: await newsFor(me, typeof before === "number" && Number.isFinite(before) ? before : null) };
}

// The channels I own or run, for sharing a status update with their followers. Teens whose channels are off get none.
export async function postingChannels(): Promise<Result<{ channels: { id: string; name: string; hue: number }[] }>> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  if (await channelsOff(me)) return { ok: true, channels: [] };
  return { ok: true, channels: await postingChannelsFor(me) };
}

// One channel: its details, and its posts if I follow it. For its owner and admins, the posts waiting to go out too.
export async function channelView(channelId: string): Promise<Result<{ view: ChannelView }>> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  if (await channelsOff(me)) return failure("family.channelsOff");
  if (typeof channelId !== "string" || !CHANNEL_ID.test(channelId)) return failure("channels.notFound");
  const view = await viewFor(me, channelId);
  if (!view) return failure("channels.notFound");
  if (canPost(view.channel.role)) view.scheduled = await scheduledIn(me, channelId);
  return { ok: true, view };
}

export async function createChannelAction(input: { name: string; description: string; visibility: string; link?: string; photo?: string }): Promise<Result<{ channelId: string }>> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  if (await channelsOff(me)) return failure("family.channelsOff");
  return createChannel(me, {
    name: typeof input?.name === "string" ? input.name : "",
    description: typeof input?.description === "string" ? input.description : "",
    visibility: typeof input?.visibility === "string" ? input.visibility : "",
    link: typeof input?.link === "string" ? input.link : "",
    photo: typeof input?.photo === "string" ? input.photo : "",
  });
}

// Whether a public address is free for a channel (its own counts as free), as it is typed.
export async function checkChannelLink(link: string, channelId?: string): Promise<Result> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return (await linkRefusal(String(link).trim(), typeof channelId === "string" ? channelId : null)) ?? { ok: true };
}

// The owner's changes to the channel's name, description, picture and public address.
export async function editChannelAction(channelId: string, input: { name?: string; description?: string; photo?: string; link?: string }): Promise<Result> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  const text = (v: unknown) => (typeof v === "string" ? v : undefined);
  return editChannel(me, String(channelId), { name: text(input?.name), description: text(input?.description), photo: text(input?.photo), link: text(input?.link) });
}

export async function setChannelKeep(channelId: string, seconds: number): Promise<Result> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return setKeep(me, String(channelId), Number(seconds));
}

export async function channelSubscribers(channelId: string, query: string): Promise<Result<{ people: ChannelPerson[]; total: number }>> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return subscribersOf(me, String(channelId), String(query ?? ""));
}

export async function removeChannelSubscriber(channelId: string, userId: string): Promise<Result> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return removeSubscriber(me, String(channelId), String(userId));
}

export async function followChannelAction(channelId: string, follow: boolean): Promise<Result> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  if (follow === true && (await channelsOff(me))) return failure("family.channelsOff");
  return setFollow(me, String(channelId), follow === true);
}

export async function setChannelMuted(channelId: string, muted: boolean): Promise<Result> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return setMuted(me, String(channelId), muted === true);
}

// Called when the feed is opened: the posts up to now are read.
export async function markChannelSeen(channelId: string): Promise<void> {
  const me = await signedIn();
  if (!me || typeof channelId !== "string") return;
  await markSeen(me, channelId);
}

// Reports the channel, or with `commentId` one comment in it.
export async function reportChannelAction(channelId: string, commentId?: string): Promise<Result> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return reportChannel(me, String(channelId), typeof commentId === "string" ? commentId : undefined);
}

// Posts to a channel I own or am an admin of. `media` is the id of a picture I uploaded first (PUT /media/<id>), when there
// is one; `poll` a poll made in the composer.
export async function postToChannel(channelId: string, body: string, media?: string | null, poll?: ChannelPollDraft | null): Promise<Result<{ post: ChannelPost }>> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  if (await channelsOff(me)) return failure("family.channelsOff");
  return createPost(me, String(channelId), { body, media, poll });
}

export async function reactToPost(postId: string, emoji: string, on: boolean): Promise<Result<{ reactions: Reaction[] }>> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  if (await channelsOff(me)) return failure("family.channelsOff");
  return setReaction(me, String(postId), String(emoji), on === true);
}

// My whole ballot on a post's poll: the options I picked, or none to take my vote back.
export async function voteInPoll(postId: string, choices: number[]): Promise<Result<{ poll: ChannelPoll }>> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return votePoll(me, String(postId), choices);
}

// Changes the words of a post (within 30 days of posting it): any post for the owner, my own for an admin.
export async function editChannelPost(postId: string, body: string): Promise<Result<{ post: ChannelPost }>> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  if (await channelsOff(me)) return failure("family.channelsOff");
  return editPost(me, String(postId), { body: typeof body === "string" ? body : "" });
}

// Deletes a post: any post for the owner, my own for an admin.
export async function deleteChannelPost(postId: string): Promise<Result> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return deletePost(me, String(postId));
}

// ----- Comments -----

export async function channelComments(postId: string): Promise<Result<{ thread: CommentThread }>> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return threadFor(me, String(postId));
}

// `commentId`: one of the viewer's own, changed to these words, rather than a new one.
export async function commentOnPost(postId: string, body: string, commentId?: string): Promise<Result<{ comment: ChannelComment; total: number }>> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  const words = typeof body === "string" ? body : "";
  return typeof commentId === "string" ? editComment(me, String(postId), commentId, words) : addComment(me, String(postId), words);
}

export async function deleteChannelComment(commentId: string): Promise<Result<{ postId: string; total: number }>> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return deleteComment(me, String(commentId));
}

// The comments sheet is open on this post (sent again every minute while it stays open), or has closed.
export async function watchChannelComments(postId: string, on: boolean): Promise<Result> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return watchThread(me, String(postId), on === true);
}

// Turns comments on or off for a channel I own.
export async function setChannelComments(channelId: string, on: boolean): Promise<Result> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return setCommentsOn(me, String(channelId), on === true);
}

export async function setChannelSlow(channelId: string, seconds: number): Promise<Result> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return setSlow(me, String(channelId), Number(seconds));
}

// ----- Admins -----

export async function channelAdmins(channelId: string): Promise<Result<{ owner: ChannelPerson | null; admins: (ChannelPerson & { role: ChannelStaff })[] }>> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return adminsOf(me, String(channelId));
}

// Followers of a channel I own that I could make admins, matching what I typed.
export async function findChannelFollowers(channelId: string, query: string): Promise<Result<{ people: ChannelPerson[] }>> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return followersToPick(me, String(channelId), typeof query === "string" ? query : "");
}

export async function setChannelAdmin(channelId: string, userId: string, on: boolean, role: ChannelStaff = "admin"): Promise<Result> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return setAdmin(me, String(channelId), String(userId), on === true, role);
}

// ----- Insights -----

export async function channelInsights(channelId: string): Promise<Result<{ insights: ChannelInsights }>> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return insightsFor(me, String(channelId));
}

// ----- Posts booked for later -----

export async function scheduleChannelPost(
  channelId: string,
  input: { body: string; media: string | null; poll: ChannelPollDraft | null },
  sendAt: number,
): Promise<Result<{ scheduled: ScheduledChannelPost }>> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return schedulePost(me, String(channelId), { body: input?.body, media: input?.media, poll: input?.poll }, Number(sendAt));
}

export async function editScheduledChannelPost(id: string, body: string, sendAt: number): Promise<Result<{ scheduled: ScheduledChannelPost }>> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return editScheduled(me, String(id), { body, sendAt });
}

export async function cancelScheduledChannelPost(id: string): Promise<Result> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return cancelScheduled(me, String(id));
}

export async function sendScheduledChannelPostNow(id: string): Promise<Result> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return sendScheduledNow(me, String(id));
}

export async function managedChannels(): Promise<Result<{ channels: Awaited<ReturnType<typeof managedChannelsFor>> }>> {
  const userId = await signedIn();
  if (!userId) return failure("session.signInAgain");
  return { ok: true, channels: await managedChannelsFor(userId) };
}

export async function setChannelVisibility(channelId: string, visibility: string): Promise<Result> {
  const userId = await signedIn();
  if (!userId) return failure("session.signInAgain");
  if (typeof channelId !== "string" || typeof visibility !== "string") return failure("channels.invalid");
  return setVisibility(userId, channelId, visibility);
}

export async function clearChannelPosts(channelId: string): Promise<Result> {
  const userId = await signedIn();
  if (!userId) return failure("session.signInAgain");
  if (typeof channelId !== "string") return failure("channels.notFound");
  return clearPosts(userId, channelId);
}

export async function deleteChannelAction(channelId: string): Promise<Result> {
  const userId = await signedIn();
  if (!userId) return failure("session.signInAgain");
  if (typeof channelId !== "string") return failure("channels.notFound");
  return deleteChannel(userId, channelId);
}
