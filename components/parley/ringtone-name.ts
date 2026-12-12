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

// Each ringtone's cover sits on a colour of its own, chosen against its picture (plus-art.ts): soft where the picture is
// strong, deep where it glows. "yours" is the tile that makes one from a video or a song.
const bg = (light: string, deep: string) => `radial-gradient(130% 110% at 28% 8%, ${light}, ${deep})`;
export const COVER_BG: Record<RingtoneName | "yours", string> = {
  classic: bg("#34467e", "#141c3d"),
  marimba: bg("#e2f7ec", "#94d6b8"),
  harbour: bg("#e3f4ff", "#86c6ef"),
  orbit: bg("#5a4cc4", "#1a1452"),
  pebbles: bg("#eef1ff", "#b8c2ee"),
  lantern: bg("#26606b", "#0b2a31"),
  parade: bg("#fff5cc", "#f3c64f"),
  kite: bg("#dbf2ff", "#74c2f2"),
  carnival: bg("#f1e9ff", "#bba5f1"),
  murmur: bg("#ffeadb", "#f2a98c"),
  clockwork: bg("#2f6264", "#0e2526"),
  yours: bg("#ffe6f0", "#f3a2c4"),
};
