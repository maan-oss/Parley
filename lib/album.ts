import type { Meta } from "./types";

// What an album holds, in words: so many photos, and a video where there is one.
export function albumWords(meta: Meta, t: (key: "thread.preview.photos" | "thread.preview.video", vars?: Record<string, string | number>) => string): string {
  const clips = meta.clips?.length ?? 0;
  const photos = (meta.items?.length ?? 0) - clips;
  return [photos > 0 || !clips ? t("thread.preview.photos", { count: photos }) : "", clips ? t("thread.preview.video") : ""].filter(Boolean).join(", ");
}
