"use server";

// The calls the Channels screens make (components/parley/channel*.tsx). Each one checks who is asking, and the logic is in
// lib/server/channels.ts. Errors are codes (lib/i18n/errors.ts) that the screen shows in the person's language.

import { currentUserId } from "@/lib/server/accounts";
import { isGuestId } from "@/lib/server/guests";
import { channelsAllowed } from "@/lib/server/family-rules";
import { createChannel, createPost, deletePost, editPost, markSeen, overviewFor, reportChannel, setFollow, setMuted, setReaction, viewFor, type Result } from "@/lib/server/channels";
import { failure } from "@/lib/i18n/errors";
import { CHANNEL_ID, type ChannelOverview, type ChannelPost, type ChannelView, type Reaction } from "@/lib/channel";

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

// One channel: its details, and its posts if I follow it.
export async function channelView(channelId: string): Promise<Result<{ view: ChannelView }>> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  if (await channelsOff(me)) return failure("family.channelsOff");
  if (typeof channelId !== "string" || !CHANNEL_ID.test(channelId)) return failure("channels.notFound");
  const view = await viewFor(me, channelId);
  return view ? { ok: true, view } : failure("channels.notFound");
}

export async function createChannelAction(input: { name: string; description: string; visibility: string }): Promise<Result<{ channelId: string }>> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  if (await channelsOff(me)) return failure("family.channelsOff");
  return createChannel(me, {
    name: typeof input?.name === "string" ? input.name : "",
    description: typeof input?.description === "string" ? input.description : "",
    visibility: typeof input?.visibility === "string" ? input.visibility : "",
  });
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

export async function reportChannelAction(channelId: string): Promise<Result> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return reportChannel(me, String(channelId));
}

// Posts to a channel I own. `media` is the id of a picture I uploaded first (PUT /media/<id>), when there is one.
export async function postToChannel(channelId: string, body: string, media?: string | null): Promise<Result<{ post: ChannelPost }>> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  if (await channelsOff(me)) return failure("family.channelsOff");
  return createPost(me, String(channelId), { body: typeof body === "string" ? body : "", media: typeof media === "string" && media ? media : null });
}

export async function reactToPost(postId: string, emoji: string, on: boolean): Promise<Result<{ reactions: Reaction[] }>> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  if (await channelsOff(me)) return failure("family.channelsOff");
  return setReaction(me, String(postId), String(emoji), on === true);
}

// Changes the words of a post on a channel I own (within 30 days of posting it).
export async function editChannelPost(postId: string, body: string): Promise<Result<{ post: ChannelPost }>> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  if (await channelsOff(me)) return failure("family.channelsOff");
  return editPost(me, String(postId), { body: typeof body === "string" ? body : "" });
}

// Deletes a post on a channel I own.
export async function deleteChannelPost(postId: string): Promise<Result> {
  const me = await signedIn();
  if (!me) return failure("session.signInAgain");
  return deletePost(me, String(postId));
}
