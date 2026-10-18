import { DAY } from "./defaults";
import type { State, Status } from "./types";

// Status updates last 24 hours from when they were shared, on the server and on screen alike.
export const STATUS_TTL = DAY;

export function isLive(s: Pick<Status, "createdAt">, now: number = Date.now()): boolean {
  return now - s.createdAt < STATUS_TTL;
}

// A video update: the same file limits as a video message, and at most 30 seconds long.
export const STATUS_VIDEO_MAX_SECONDS = 30;
export const STATUS_VIDEO_MAX_BYTES = 12 * 1024 * 1024;
export const STATUS_VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];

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
