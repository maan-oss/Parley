// Channels: one-way feeds that people follow, as WhatsApp's Channels are. Shared by the server (lib/server/channels.ts) and
// the screens (components/parley/channel*.tsx). A channel's posts are read by the server, so they are not end-to-end
// encrypted the way chats are. The screens say so where a channel is made.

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
}

export interface FollowedChannel extends ChannelInfo {
  muted: boolean;
  // Posts made since the viewer last opened it.
  unread: number;
  last: { body: string; picture: boolean; at: number } | null;
}

export interface ChannelOverview {
  following: FollowedChannel[];
  discover: ChannelInfo[];
}

export interface ChannelPost {
  id: string;
  body: string;
  // The id of a picture (PUT /media/<id>), or null for a text post.
  media: string | null;
  at: number;
  reactions: Reaction[];
  // When the owner last changed its words, if they have.
  editedAt?: number;
  // For the owner only: how many followers have seen it.
  views?: number;
}

// The owner can change a post's words for this long after posting it, as WhatsApp's channels allow.
export const CHANNEL_EDIT_WINDOW_MS = 30 * 24 * 60 * 60_000;

export interface ChannelView {
  channel: ChannelInfo & { owner: boolean; following: boolean; muted: boolean };
  // The posts, newest first. Null for someone who doesn't follow the channel: they see its name, not its posts.
  posts: ChannelPost[] | null;
}
