// Takes the still of a moving profile photo that has just played here and keeps it (motion-poster.ts reads them back).
import { POSTERS_KEY, posterKey, posterStore } from "./motion-poster";

const MAX = 48;
let saveTimer = 0;
export function keepPoster(src: string, video: HTMLVideoElement, size: number) {
  if (typeof window === "undefined" || !video.videoWidth) return;
  const map = posterStore();
  const key = posterKey(src);
  if (map.has(key)) return;
  try {
    const side = Math.min(192, Math.max(48, Math.round(size * Math.min(2, window.devicePixelRatio || 1))));
    const canvas = document.createElement("canvas");
    canvas.width = side;
    canvas.height = side;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const s = Math.min(video.videoWidth, video.videoHeight);
    ctx.drawImage(video, (video.videoWidth - s) / 2, (video.videoHeight - s) / 2, s, s, 0, 0, side, side);
    const url = canvas.toDataURL("image/webp", 0.82);
    if (!url.startsWith("data:image/")) return;
    map.set(key, url);
    while (map.size > MAX) map.delete(map.keys().next().value as string);
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(() => {
      try {
        localStorage.setItem(POSTERS_KEY, JSON.stringify([...map]));
      } catch {
        // Full: the stills stay for this visit only.
      }
    }, 800);
  } catch {
    // A clip from elsewhere can't be read: no still for it.
  }
}
