// Channels: one-way feeds that people follow, as WhatsApp's Channels are. Shared by the server (lib/server/channels.ts and
// the channel-*.ts files beside it) and the screens (components/parley/channel*.tsx). A channel's posts, comments and votes
// are read by the server, so they are not end-to-end encrypted the way chats are. The screens say so where a channel is
// made and in its info.

import type { ErrorCode } from "./i18n/errors";

export const CHANNEL_NAME_MAX = 40;
export const CHANNEL_DESCRIPTION_MAX = 240;
export const CHANNEL_POST_MAX = 2000;
// The newest posts a feed holds. Older ones are not shown yet.
export const CHANNEL_FEED_LIMIT = 100;
// The reactions a post starts with, in the order of its row.
export const CHANNEL_QUICK_REACTIONS = ["👍", "❤️", "😂", "😮", "🙏"] as const;
export const CHANNEL_VISIBILITIES = ["discoverable", "link"] as const;
export type ChannelVisibility = (typeof CHANNEL_VISIBILITIES)[number];

export function isChannelVisibility(value: unknown): value is ChannelVisibility {
  return value === "discoverable" || value === "link";
}

// A public channel's address: letters, numbers and _, starting with a letter, 5 to 32 of them.
export const CHANNEL_LINK = /^[a-z][a-z0-9_]{4,31}$/i;
export const CHANNEL_LINK_MAX = 32;
// How long a channel's posts stay before they delete themselves, in seconds (0: always). Any whole number of days up to a
// year can be set.
export const CHANNEL_KEEP = [0, 86_400, 7 * 86_400, 30 * 86_400] as const;
export const CHANNEL_KEEP_MAX_DAYS = 365;

// Channel and post ids are random UUIDs (crypto.randomUUID). A picture's id is the browser's upload id (components/parley/upload.ts),
// in the shape every upload takes.
export const CHANNEL_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
export const PICTURE_ID = /^[A-Za-z0-9_-]{8,64}$/;

// One emoji: a pictograph, a flag, or a sequence of them joined with zero-width joiners, with skin tones (as in lib/status.ts).
export const SINGLE_EMOJI = /^(?:\p{Extended_Pictographic}|\p{Regional_Indicator}{2})(?:\p{Emoji_Modifier}|\u{FE0F}|\u{20E3}|\u{200D}\p{Extended_Pictographic}\u{FE0F}?)*$/u;

// The length of a text in characters a person would count (an emoji is one, not two).
export function charCount(text: string): number {
  return Array.from(text).length;
}

// What a person typed, as text. Line breaks are kept when `lines` is set (a post, a description) and turned into spaces
// when not (a name). Other control characters are dropped, and the ends are trimmed.
export function cleanText(raw: string, lines: boolean): string {
  const unified = raw.replace(/\r\n?/g, "\n").replace(/\t/g, " ");
  const kept = unified
    .split("\n")
    .map((line) => line.replace(/\p{Cc}/gu, ""))
    .join("\n");
  const joined = lines ? kept.replace(/\n{3,}/g, "\n\n") : kept.replace(/\n/g, " ").replace(/ {2,}/g, " ");
  return joined.trim();
}

export interface Reaction {
  emoji: string;
  count: number;
  // The viewer reacted with this emoji.
  mine: boolean;
}

// The reactions after the viewer's own one moves (`on`: they reacted). The screen shows this before the server answers.
export function reactionsWith(list: Reaction[], emoji: string, on: boolean): Reaction[] {
  const found = list.find((r) => r.emoji === emoji);
  if (!found) return on ? [...list, { emoji, count: 1, mine: true }] : list;
  if (found.mine === on) return list;
  const count = Math.max(0, found.count + (on ? 1 : -1));
  return list.map((r) => (r.emoji === emoji ? { emoji, count, mine: on } : r)).filter((r) => r.count > 0);
}

// The reactions a post's row shows: the quick ones (zero when nobody has used them), then any other emoji with a count.
export function reactionRow(list: Reaction[]): { quick: Reaction[]; more: Reaction[] } {
  const quick: Reaction[] = CHANNEL_QUICK_REACTIONS.map((emoji) => list.find((r) => r.emoji === emoji) ?? { emoji, count: 0, mine: false });
  const more = list.filter((r) => r.count > 0 && !(CHANNEL_QUICK_REACTIONS as readonly string[]).includes(r.emoji));
  return { quick, more };
}

export interface ChannelInfo {
  id: string;
  name: string;
  description: string;
  visibility: ChannelVisibility;
  // Its colour, from its name (lib/look.ts hueFor).
  hue: number;
  followers: number;
  // Its picture, an address under /media, when it has one.
  photo?: string;
  // Its public address, the part after /c/ (public channels only).
  link?: string;
  // Parley's own channel: the app's mark beside its name (only the server sets it).
  official?: boolean;
}

export interface FollowedChannel extends ChannelInfo {
  muted: boolean;
  // Posts made since the viewer last opened it.
  unread: number;
  // The newest post: its words, whether it has a picture, and its poll's question when it has one.
  last: { body: string; picture: boolean; poll?: string; at: number } | null;
}

export interface ChannelOverview {
  following: FollowedChannel[];
  discover: ChannelInfo[];
}

// ----- Who does what -----

// The viewer's place in a channel. The owner made it; admins (up to CHANNEL_ADMINS_MAX followers the owner picks) post,
// delete comments and see insights; followers read, react, vote and comment. Null: they don't follow it.
// An editor posts and changes their own posts, and nothing else; a moderator looks after the comments, and nothing else.
export const CHANNEL_STAFF = ["admin", "editor", "moderator"] as const;
export type ChannelStaff = (typeof CHANNEL_STAFF)[number];
export type ChannelRole = "owner" | ChannelStaff | "follower" | null;
// How long someone waits between comments in a channel with slow mode on, in seconds (0: off).
export const CHANNEL_SLOW = [0, 10, 30, 60, 300, 900, 3600] as const;
export const CHANNEL_ADMINS_MAX = 16;

// The owner and admins post, schedule posts, see how many saw each post, and read the insights.
export function canPost(role: ChannelRole): boolean {
  return role === "owner" || role === "admin" || role === "editor";
}
// Whether someone in this place may take down other people's comments.
export function canModerate(role: ChannelRole): boolean {
  return role === "owner" || role === "admin" || role === "moderator";
}

// Someone shown in a channel (a commenter, an admin): their name, colour and photo, as their own privacy lets the viewer see it.
export interface ChannelPerson {
  id: string;
  name: string;
  hue: number;
  // An address under /media, or "" when they have none or don't show it to the viewer.
  photo: string;
  handle: string;
}

// ----- Polls -----

export const CHANNEL_POLL_QUESTION_MAX = 120;
export const CHANNEL_POLL_OPTION_MAX = 100;
export const CHANNEL_POLL_OPTIONS_MIN = 2;
// As many options as WhatsApp's polls take, and as the chat poll offers.
export const CHANNEL_POLL_OPTIONS_MAX = 12;
// How long a poll stays open, counted from when it is posted (a scheduled post's poll from when it goes out). Absent: no end.
export const CHANNEL_POLL_DURATIONS = { hour: 3_600_000, day: 86_400_000, threeDays: 3 * 86_400_000, week: 7 * 86_400_000 } as const;
export type ChannelPollDuration = keyof typeof CHANNEL_POLL_DURATIONS;

export function isPollDuration(value: unknown): value is ChannelPollDuration {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(CHANNEL_POLL_DURATIONS, value);
}

// A poll as the composer makes it.
export interface ChannelPollDraft {
  question: string;
  options: string[];
  multi: boolean;
  duration: ChannelPollDuration | null;
}

// A poll as the viewer sees it. Votes are kept per follower on the server; nobody is shown who voted.
export interface ChannelPoll {
  question: string;
  options: string[];
  multi: boolean;
  endsAt?: number;
  // The options the viewer picked, as indexes into `options`.
  mine: number[];
  // Each option's share of the votes, from 0 to 1. Null until the viewer may see results: once they have voted or the
  // poll has closed (the owner and admins always may).
  shares: number[] | null;
  // For the owner and admins: each option's votes, and how many people voted.
  counts?: number[];
  voters?: number;
}

// Whether a poll has stopped taking votes at `now`.
export function pollClosed(poll: { endsAt?: number }, now: number): boolean {
  return poll.endsAt !== undefined && now >= poll.endsAt;
}

// What a ballot looks like after the viewer taps option `index`: in a single-choice poll the vote moves to it (or is taken
// back when it was the one picked); in a multiple-choice poll it is added or removed.
export function ballotWith(mine: number[], index: number, multi: boolean): number[] {
  const on = mine.includes(index);
  if (multi) return on ? mine.filter((i) => i !== index) : [...mine, index].sort((a, b) => a - b);
  return on ? [] : [index];
}

// ----- Posts -----

export interface ChannelPost {
  id: string;
  body: string;
  // The id of a picture or a short video (PUT /media/<id>), or null for a text post.
  media: string | null;
  video?: boolean;
  at: number;
  reactions: Reaction[];
  // How many comments it has.
  comments: number;
  poll?: ChannelPoll;
  // When its words were last changed, if they have been.
  editedAt?: number;
  // For the owner and admins only: how many followers have seen it.
  views?: number;
  // The viewer posted it. An admin may change and delete their own posts; the owner may change and delete any.
  byMe?: boolean;
}

// Every channel the viewer follows in one feed, newest first ("All posts"): each post with the channel it is from. `before` asks
// for the ones older than a time; `more` says there are some.
export interface ChannelNewsPost extends ChannelPost {
  channelId: string;
}
export interface ChannelNews {
  channels: Record<string, ChannelView["channel"]>;
  posts: ChannelNewsPost[];
  more: boolean;
}
export const CHANNEL_NEWS_PAGE = 30;

// The owner can change a post's words for this long after posting it, as WhatsApp's channels allow.
export const CHANNEL_EDIT_WINDOW_MS = 30 * 24 * 60 * 60_000;

// ----- Comments -----

export const CHANNEL_COMMENT_MAX = 500;
// The newest comments a post's thread shows.
export const CHANNEL_COMMENTS_SHOWN = 200;

export interface ChannelComment {
  id: string;
  body: string;
  at: number;
  author: ChannelPerson;
  // The author's place in the channel, for the tag beside their name.
  role: "owner" | ChannelStaff | null;
  // The viewer wrote it.
  mine: boolean;
  // Its writer has changed it since.
  edited?: boolean;
}

export interface CommentThread {
  // Oldest first, so the newest is at the bottom, beside the box to write one.
  comments: ChannelComment[];
  // Every comment on the post, including any the viewer's blocks hide.
  total: number;
  // The viewer may delete anyone's comment (the owner and admins).
  moderator: boolean;
}

// ----- Scheduled posts -----

// The browser asks for at least a minute ahead; the server allows a little less, so travel time doesn't refuse a booking.
export const CHANNEL_SCHEDULE_LEAD_MS = 60_000;
export const CHANNEL_SCHEDULE_AHEAD_MS = 365 * 24 * 60 * 60_000;
// How many posts one channel may have waiting.
export const CHANNEL_SCHEDULED_MAX = 50;

export interface ScheduledChannelPost {
  id: string;
  body: string;
  media: string | null;
  poll: { question: string; options: number } | null;
  sendAt: number;
  // Why it couldn't go at its time. It waits, marked, until it is changed, sent by hand or cancelled.
  failed: ErrorCode | null;
  // The viewer booked it. An admin may change and cancel their own; the owner any.
  byMe: boolean;
}

// ----- Insights -----

// Two windows the insights compare: the last 7 days and the last 30, today included.
interface ChannelWindows {
  week: number;
  month: number;
}

export interface ChannelInsights {
  followers: number;
  // Follows less unfollows in each window.
  change: ChannelWindows;
  views: ChannelWindows;
  reactions: ChannelWindows;
  comments: ChannelWindows;
  // Views on each of the last 30 days, oldest first, today last.
  daily: number[];
  // The most seen posts of the last 30 days, most first.
  top: { id: string; body: string; picture: boolean; poll: string | null; at: number; views: number }[];
}

export interface ChannelView {
  channel: ChannelInfo & { owner: boolean; role: ChannelRole; following: boolean; muted: boolean; comments: boolean; slow: number; keep: number };
  // The posts, newest first. Null for someone who doesn't follow the channel: they see its name, not its posts.
  posts: ChannelPost[] | null;
  // For the owner and admins: the posts waiting to go out, soonest first.
  scheduled?: ScheduledChannelPost[];
  // Channels like this one (its followers also follow them), for "Similar channels" on its page.
  similar?: ChannelInfo[];
}
