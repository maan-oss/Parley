import { DAY } from "./defaults";
import type { Id, State, Status } from "./types";

// Status updates last 24 hours from when they were shared, on the server and on screen alike.
export const STATUS_TTL = DAY;

export function isLive(s: Pick<Status, "createdAt">, now: number = Date.now()): boolean {
  return now - s.createdAt < STATUS_TTL;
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

// A collage: two to six photos laid out on one picture (lib/collage.ts).
export const COLLAGE_MIN = 2;
export const COLLAGE_MAX = 6;

// The most people one update may mention, and the lengths of a sticker's words.
export const STATUS_MENTIONS_MAX = 10;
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
export const THUMB_PATTERN = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/;

// One emoji (with its modifiers and joins), and nothing else.
export const SINGLE_EMOJI = /^(?:\p{Extended_Pictographic}|\p{Regional_Indicator}{2})(?:\p{Emoji_Modifier}|\u{FE0F}|\u{20E3}|\u{200D}(?:\p{Extended_Pictographic})\u{FE0F}?)*$/u;

// Whether someone you haven't muted has an update you haven't seen. The Updates tab shows a dot for it.
export function hasFreshUpdates(state: Pick<State, "statuses" | "mutedUpdates" | "me">, now: number = Date.now()): boolean {
  const muted = state.mutedUpdates ?? [];
  return state.statuses.some((s) => s.userId !== state.me.id && !s.viewed && isLive(s, now) && !muted.includes(s.userId));
}

// The people whose live updates you can see, newest first: each with their updates oldest first, and how many you haven't
// seen. Your own updates are left out (My status shows them); `statuses` should already be live.
export interface StoryPerson {
  userId: Id;
  items: Status[];
  latest: Status;
  unseen: number;
}
export function storyPeople(statuses: Status[], meId: Id, known: (id: Id) => boolean): StoryPerson[] {
  const by = new Map<Id, Status[]>();
  for (const s of statuses) {
    if (s.userId === meId || !known(s.userId)) continue;
    const list = by.get(s.userId);
    if (list) list.push(s);
    else by.set(s.userId, [s]);
  }
  const out: StoryPerson[] = [];
  for (const [userId, items] of by) {
    items.sort((a, b) => a.createdAt - b.createdAt);
    out.push({ userId, items, latest: items[items.length - 1], unseen: items.filter((s) => !s.viewed).length });
  }
  return out.sort((a, b) => b.latest.createdAt - a.latest.createdAt);
}
