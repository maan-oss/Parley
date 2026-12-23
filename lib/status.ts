import { DAY } from "./defaults";
import { clockOffset } from "./clock";
import type { Chat, Id, Status, User } from "./types";

// Status updates last 24 hours from when they were shared, on the server and on screen alike.
export const STATUS_TTL = DAY;

// `now` is this device's clock; its difference from the server's (lib/clock.ts, learned from the server's own time) is taken
// out, so a phone whose clock runs fast doesn't see updates end early (or a slow one late). On the server the difference is 0.
export function isLive(s: Pick<Status, "createdAt">, now: number = Date.now()): boolean {
  return now + clockOffset() - s.createdAt < STATUS_TTL;
}

// A video update: at most a minute long, as on WhatsApp. A clip is made smaller in the browser before it goes up (standard
// quality, lib/media/video-plan.ts: about 9 MB a minute), so a minute fits well under STATUS_VIDEO_MAX_BYTES. The clip picked
// may be much bigger (STATUS_VIDEO_SOURCE_MAX_BYTES); a browser that can't make it smaller sends it only if it fits as it is.
export const STATUS_VIDEO_MAX_SECONDS = 60;
export const STATUS_VIDEO_MAX_BYTES = 16 * 1024 * 1024;
export const STATUS_VIDEO_SOURCE_MAX_BYTES = 500 * 1024 * 1024;
export const STATUS_VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];

// A voice update: up to 30 seconds, recorded as a voice message is (mono Opus at 24 kbps), shown as this many bars.
export const STATUS_VOICE_MAX_SECONDS = 30;
export const STATUS_VOICE_BARS = 44;

// A collage: two or more photos laid out on one picture (lib/collage.ts).
export const COLLAGE_MIN = 2;
export const COLLAGE_MAX = 30;

// The most people one update may mention, and the lengths of a sticker's words.
export const STATUS_MENTIONS_MAX = 10;
// Emoji and name tags placed on one text update.
export const STATUS_DECOR_MAX = 24;
export const STICKER_PROMPT_MAX = 80;
export const POLL_OPTION_MAX = 40;
export const POLL_OPTIONS_MIN = 2;
export const POLL_OPTIONS_MAX = 4;

// An update booked for later (lib/server/scheduled-statuses.ts) goes at least a minute on (the server allows a little less, for
// the time a booking takes to arrive) and at most this far ahead: its files wait on the server, for the owner alone, until then.
export const STATUS_SCHEDULE_MIN_MS = 60_000;
export const STATUS_SCHEDULE_MAX_MS = 30 * DAY;
// The notes to the people a booked update mentions are booked to go this long after it, so the update is there when they open
// the note. The scheduler shares due updates before it sends due messages, so they go in that order.
export const STATUS_NOTE_GAP_MS = 2_000;

// The six reactions offered under someone's update. Any other emoji is one tap further away.
export const STATUS_REACTIONS = ["❤️", "😂", "😮", "😢", "👏", "🔥"];

// The tiny preview a reply quotes: a small JPEG data: URL, made in the browser when the update is shared.
export const THUMB_MAX_CHARS = 16_000;

// One emoji (with its modifiers and joins), and nothing else.
export const SINGLE_EMOJI = /^(?:\p{Extended_Pictographic}|\p{Regional_Indicator}{2})(?:\p{Emoji_Modifier}|\u{FE0F}|\u{20E3}|\u{200D}(?:\p{Extended_Pictographic})\u{FE0F}?)*$/u;

// The people whose live updates you can see, newest first: each with their updates oldest first, and how many you haven't
// seen. Your own updates are left out (My status shows them); `statuses` should already be live.
export interface StoryPerson {
  userId: Id;
  items: Status[];
  latest: Status;
  unseen: number;
}
// The key a status is listed under: its poster's user id, or for a group's or channel's update, its circle ("group:<id>",
// "channel:<id>"). Every group or channel update gets a row of its own, whoever posted it.
export function storyKeyOf(s: Status): string {
  return (s.audience === "group" || s.audience === "channel") && s.scope ? `${s.audience}:${s.scope}` : s.userId;
}

export const isScopeKey = (key: string) => key.startsWith("group:") || key.startsWith("channel:");

export function storyPeople(statuses: Status[], meId: Id, known: (id: Id) => boolean): StoryPerson[] {
  const by = new Map<Id, Status[]>();
  for (const s of statuses) {
    const key = storyKeyOf(s);
    // Your own updates are left out (My status shows them), except a group's or channel's, which sits in its own row.
    if (!isScopeKey(key) && (s.userId === meId || !known(s.userId))) continue;
    const list = by.get(key);
    if (list) list.push(s);
    else by.set(key, [s]);
  }
  const out: StoryPerson[] = [];
  for (const [userId, items] of by) {
    items.sort((a, b) => a.createdAt - b.createdAt);
    out.push({ userId, items, latest: items[items.length - 1], unseen: items.filter((s) => !s.viewed).length });
  }
  return out.sort((a, b) => b.latest.createdAt - a.latest.createdAt);
}

// The name and colour a group's or channel's row shows: the group's, as this person's chat list has it (its name is sealed, so
// the server doesn't send it), or the channel's, sent with its updates. Undefined when neither is known, as for a group this
// person has left. Shaped as a user so the rows and the viewer can show it as they show a person.
export function scopeUserOf(key: string, chats: Chat[], sample: Status | undefined): User | undefined {
  const id = key.slice(key.indexOf(":") + 1);
  const chat = key.startsWith("group:") ? chats.find((c) => c.id === id) : undefined;
  const name = chat ? chat.name : sample?.scopeName;
  if (name === undefined) return undefined;
  const hue = chat ? chat.hue : (sample?.scopeHue ?? 0);
  return { id: key, name, handle: "", phone: "", hue, about: "", photo: chat?.photo ?? "", banner: "", online: false, lastSeen: null, isMe: false };
}

// The ring split into one piece for each of a person's live updates, oldest first, each marked seen or not (StatusHalo and
// StoryRing draw it): one update is a whole ring, two are two halves, five are five pieces with a gap between each. Empty with
// none (or with their updates muted).
export function storySegmentsOf(statuses: Status[], userId: Id, muted: readonly Id[] = [], now: number = Date.now()): boolean[] {
  if (muted.includes(userId)) return [];
  return statuses
    .filter((s) => s.userId === userId && storyKeyOf(s) === userId && isLive(s, now))
    .sort((a, b) => a.createdAt - b.createdAt)
    .map((s) => !!s.viewed);
}

// The ring round a person's picture in Chats and in their chat (components/parley/status-strip.tsx, StatusHalo): "new" while
// they have a live update you haven't seen, "seen" once you've seen them all, and null with none (or with their updates muted).
export function storyRingOf(statuses: Status[], userId: Id, muted: readonly Id[] = [], now: number = Date.now()): "new" | "seen" | null {
  if (muted.includes(userId)) return null;
  let any = false;
  for (const s of statuses) {
    if (s.userId !== userId || storyKeyOf(s) !== userId || !isLive(s, now)) continue;
    if (!s.viewed) return "new";
    any = true;
  }
  return any ? "seen" : null;
}
