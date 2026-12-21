// Message effects (Telegram's, drawn Parley's own way): a message can be sent with one of these, and it plays once over
// the chat as the message lands, on both sides. The name travels sealed in the message's payload like the rest of its
// meta, so the server never knows a message carried one (lib/e2e/flow.ts). Each is drawn from shapes in
// components/parley/message-effects.tsx; none is an emoji.

export const EFFECTS = ["confetti", "hearts", "fireworks", "stars", "balloons", "snow"] as const;
export type EffectName = (typeof EFFECTS)[number];

export function isEffect(x: unknown): x is EffectName {
  return typeof x === "string" && (EFFECTS as readonly string[]).includes(x);
}

// A message plays its effect the first time it is seen, if it is still new: opening a chat a day later doesn't set off
// yesterday's confetti. Its small mark by the time plays it again.
export const EFFECT_FRESH_MS = 2 * 60_000;
