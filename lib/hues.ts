// The looks the app's first screen needs: a chat's colour, and whether a chat theme is a photo of the person's own (the same
// check as lib/look.ts's, which has the wallpapers and the status looks). Kept apart from lib/look.ts, so the first load
// doesn't carry all of that.

// A photo theme is saved as "photo:<media id>".
export function isPhotoWallpaper(id: unknown): id is string {
  return typeof id === "string" && /^photo:[A-Za-z0-9_-]{8,64}$/.test(id);
}

export const CHAT_HUES = [24, 200, 330, 150, 280, 15, 230, 60, 120, 300, 170];

export function hueGradient(hue: number) {
  return `linear-gradient(135deg, hsl(${hue} 70% 62%), hsl(${(hue + 40) % 360} 65% 42%))`;
}

// A stable colour for a new group or community, picked from its name (so nothing random happens during render).
export function hueFor(name: string): number {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return CHAT_HUES[h % CHAT_HUES.length];
}
