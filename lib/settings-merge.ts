import type { AutoDownload, MediaAutoDownload, Settings, SettingsPatch } from "./types";

// Reads the media choices as they were saved. Before each kind had its own choice, one choice held for photos and videos,
// and voice messages waited for a tap; that is kept exactly, and the next save writes the per-kind shape. Documents, which
// had no choice before, start at the default (Wi-Fi only).
export function readMediaAutoDownload(saved: AutoDownload | Partial<MediaAutoDownload> | undefined, base: MediaAutoDownload): MediaAutoDownload {
  if (typeof saved === "string") return { ...base, photos: saved, videos: saved, audio: "never" };
  return { ...base, ...saved };
}

// Applies a settings change. The media choices merge kind by kind, so a change to one kind never overwrites another.
// Kept apart from ops.ts so it loads on its own (the unit check in e2e/settings-merge.mjs imports it directly).
export function mergeSettings(settings: Settings, patch: SettingsPatch): Settings {
  const { mediaAutoDownload, ...rest } = patch;
  const media: MediaAutoDownload = mediaAutoDownload ? { ...settings.mediaAutoDownload, ...mediaAutoDownload } : settings.mediaAutoDownload;
  return { ...settings, ...rest, mediaAutoDownload: media };
}
