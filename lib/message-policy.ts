// The message rules both the browser and the server apply, so each shows the same choices as the server allows.

// A sender can change a text message's words for this long after sending it.
export const EDIT_WINDOW_MS = 15 * 60_000;

// A sender can delete a message for everyone for this long after sending it (WhatsApp allows 60 hours).
// A group or channel admin can delete anyone's message for everyone at any time.
export const UNSEND_WINDOW_MS = 60 * 60 * 60_000;

// Undo, just after sending: for this long a sender can take a message back with nothing left in its place. The button shows for
// UNDO_SHOWN_MS; the rest is for a slow connection.
export const UNDO_SHOWN_MS = 5_000;
export const UNDO_WINDOW_MS = 60_000;

// How long a pinned message stays at the top of its chat.
export const PIN_DURATIONS = {
  day: 24 * 60 * 60_000,
  week: 7 * 24 * 60 * 60_000,
  month: 30 * 24 * 60 * 60_000,
} as const;
// "always": until someone unpins it, as WhatsApp's pins in a chat also can be.
export type PinFor = keyof typeof PIN_DURATIONS | "always";

// A chat keeps at most this many pinned messages at once (WhatsApp keeps three). A pin past it pushes out the oldest.
export const MAX_PINS = 10;

// A pin's length must be one of PIN_DURATIONS, allowing a little for the clocks of the browser and the server.
export function pinSpanOk(span: number): boolean {
  return Object.values(PIN_DURATIONS).some((d) => Math.abs(span - d) < 2 * 60_000);
}

// Pinned now. Pins from before timed pins have no end, and stay until they're unpinned.
export function isPinned(m: { pinnedAt?: number; pinnedUntil?: number }, now: number): boolean {
  return !!m.pinnedAt && (m.pinnedUntil === undefined || m.pinnedUntil > now);
}
