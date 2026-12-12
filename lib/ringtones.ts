// Call ringtones: the ring an incoming call plays while Parley is open (components/parley/tones.ts makes each one with the Web
// Audio API, no sound files). "classic" is everyone's; the ten after it come with Parley Plus, as WhatsApp Plus has ten.
// The app has one (Settings → Notifications), a chat can have its own (Chat info → Notifications), and a list can set one
// for all its chats (lib/folders.ts, listSetting). The server and the app both read the ids here.

export const DEFAULT_RINGTONE = "classic";
export const PLUS_RINGTONES = ["marimba", "harbour", "orbit", "pebbles", "lantern", "parade", "kite", "carnival", "murmur", "clockwork"] as const;
export type PlusRingtone = (typeof PLUS_RINGTONES)[number];
export type RingtoneName = typeof DEFAULT_RINGTONE | PlusRingtone;
export const RINGTONES: readonly RingtoneName[] = [DEFAULT_RINGTONE, ...PLUS_RINGTONES];

export function isRingtone(id: unknown): id is RingtoneName {
  return typeof id === "string" && (RINGTONES as readonly string[]).includes(id);
}

// One of Plus's: choosing it needs Plus (a lapsed account keeps the one it has).
export function isPremiumRingtone(id: unknown): boolean {
  return isRingtone(id) && id !== DEFAULT_RINGTONE;
}
