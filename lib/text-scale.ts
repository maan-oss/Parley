// The text sizes Appearance's slider stops at (Telegram's is a slider of fine steps, not four buttons). 1 is the app's own
// size; the setup's Look step offers four of these. The page sets --text-scale to one (lib/theme.ts), and the server reads the
// saved one for the first paint (lib/server/language.ts).
export const TEXT_STEPS: readonly number[] = [0.85, 0.9, 0.95, 1, 1.05, 1.1, 1.15, 1.2, 1.25, 1.3, 1.35, 1.4];

// The words in messages have a size of their own (Telegram's "Message text size"), from 12 to 30 pixels, over the app's text size.
export const MESSAGE_SIZE_MIN = 12;
export const MESSAGE_SIZE_MAX = 30;
export const MESSAGE_SIZE = 15;
export const isMessageSize = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v) && v >= MESSAGE_SIZE_MIN && v <= MESSAGE_SIZE_MAX;

export function isTextScale(v: unknown): v is number {
  // Any size between the ends: the steps were others before, and an older app still sends those.
  return typeof v === "number" && v >= TEXT_STEPS[0] && v <= TEXT_STEPS[TEXT_STEPS.length - 1];
}
