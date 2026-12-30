// Call ringtones: the ring an incoming call plays while Parley is open (components/parley/tones.ts makes each one with the Web
// Audio API, no sound files). "classic" and six more are everyone's, in a plain list as a phone has them; ten others come with Parley Plus, as WhatsApp Plus has ten.
// The app has one (Settings → Notifications), a chat can have its own (Chat info → Notifications), and a list can set one
// for all its chats (lib/folders.ts, listSetting). The server and the app both read the ids here.

export const DEFAULT_RINGTONE = "classic";
export const FREE_RINGTONES = ["glass", "ripple", "pulse", "horizon", "telephone", "digital"] as const;
export const PLUS_RINGTONES = ["marimba", "harbour", "orbit", "pebbles", "lantern", "parade", "kite", "carnival", "murmur", "clockwork"] as const;
export type PlusRingtone = (typeof PLUS_RINGTONES)[number];
export type RingtoneName = typeof DEFAULT_RINGTONE | (typeof FREE_RINGTONES)[number] | PlusRingtone;
// Everyone's, Parley's own first.
export const OPEN_RINGTONES: readonly RingtoneName[] = [DEFAULT_RINGTONE, ...FREE_RINGTONES];
export const RINGTONES: readonly RingtoneName[] = [...OPEN_RINGTONES, ...PLUS_RINGTONES];

export function isRingtone(id: unknown): id is RingtoneName {
  return typeof id === "string" && (RINGTONES as readonly string[]).includes(id);
}

// A sound of the person's own, made from a video or a song (lib/custom-sounds.ts): "sound:" and the sound's id.
export type SoundRingtone = `sound:${string}`;
const SOUND_ID = /^sound:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
export function isSoundRingtone(id: unknown): id is SoundRingtone {
  return typeof id === "string" && SOUND_ID.test(id);
}

// Anything a ring may be set to: one of the list, or a sound of the person's own.
export type RingtoneId = RingtoneName | SoundRingtone;
export function isRingtoneChoice(id: unknown): id is RingtoneId {
  return isRingtone(id) || isSoundRingtone(id);
}

// One of Plus's, or a sound of one's own: choosing it needs Plus (a lapsed account keeps the one it has).
export function isPremiumRingtone(id: unknown): boolean {
  return (isRingtone(id) && !OPEN_RINGTONES.includes(id)) || isSoundRingtone(id);
}
