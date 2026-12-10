// A still of each moving profile photo, kept on this device, so the picture is there the moment it is drawn and the clip
// fades in over it once it plays: without it the circle stood dark while the clip was fetched and opened (sealed photos are
// opened by the service worker), which on a phone was most of the time. The still is taken from the clip's first frame the
// first time it plays here, small (the size it is drawn at, at most 192 px), and the newest 48 are kept. Taking one is in
// motion-poster-keep.ts, loaded only once a clip has played.

export const POSTERS_KEY = "parley.motionPosters";
let posters: Map<string, string> | null = null;

export function posterStore(): Map<string, string> {
  if (posters) return posters;
  posters = new Map();
  try {
    const raw = localStorage.getItem(POSTERS_KEY);
    if (raw) for (const [k, v] of JSON.parse(raw) as [string, string][]) posters.set(k, v);
  } catch {
    // Storage blocked or spoilt: none kept, and the clips simply load.
  }
  return posters;
}

// The photo's own address, without what only says how this page asked for it.
export const posterKey = (src: string) => src.replace(/&first=1$/, "");

export function posterFor(src: string): string | null {
  if (typeof window === "undefined") return null;
  return posterStore().get(posterKey(src)) ?? null;
}
