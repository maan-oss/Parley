import type { Key } from "@/lib/i18n";
import { DEFAULT_RINGTONE, PLUS_RINGTONES, isSoundRingtone, type RingtoneName } from "@/lib/ringtones";
import { soundName } from "@/lib/sound-shelf";

export function ringtoneKey(id: RingtoneName): Key {
  return `settings.ringtone.${id}` as Key;
}

// The name a ring shows on a row: Parley's own, one of Plus's, or a sound of the person's own (by the name it was given).
export function ringtoneName(id: string, t: (k: Key) => string): string {
  if (isSoundRingtone(id)) return soundName(id) ?? t("settings.ringtone.yourSound");
  return (PLUS_RINGTONES as readonly string[]).includes(id) || id === DEFAULT_RINGTONE ? t(ringtoneKey(id as RingtoneName)) : t(ringtoneKey(DEFAULT_RINGTONE));
}

// Each ringtone's cover sits on a colour of its own (its object is rendered on a clear background, public/ringtones/<id>.webp).
export const COVER_BG: Record<RingtoneName, string> = {
  classic: "radial-gradient(120% 100% at 30% 10%, #5a5249, #221e1a)",
  marimba: "radial-gradient(120% 100% at 30% 10%, #ffe2b8, #f0a35a)",
  harbour: "radial-gradient(120% 100% at 30% 10%, #bfe6ff, #3f8fe0)",
  orbit: "radial-gradient(120% 100% at 30% 10%, #6b55e8, #1d1550)",
  pebbles: "radial-gradient(120% 100% at 30% 10%, #e8efe6, #9fb39a)",
  lantern: "radial-gradient(120% 100% at 30% 10%, #5a1f3a, #160812)",
  parade: "radial-gradient(120% 100% at 30% 10%, #ffd36b, #f07a2f)",
  kite: "radial-gradient(120% 100% at 30% 10%, #d7f1ff, #6cc0f5)",
  carnival: "radial-gradient(120% 100% at 30% 10%, #fff1d6, #f6b8a8)",
  murmur: "radial-gradient(120% 100% at 30% 10%, #e7e2ff, #9d8ef0)",
  clockwork: "radial-gradient(120% 100% at 30% 10%, #2c5a5c, #0e2425)",
};
