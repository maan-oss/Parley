"use client";

// MapLibre and Parley's style for it (lib/server/map-style.ts), each fetched once and shared by the map you can move
// (people-map.tsx) and the small still ones (map-still.tsx).
export type Ml = typeof import("maplibre-gl");
let lib: Promise<Ml> | null = null;
export function maplibre(): Promise<Ml> {
  return (lib ??= import("maplibre-gl").then((ml) => {
    // The worker is the copy kept beside the site (public/maplibre), from this same origin, as the page's rules allow.
    ml.setWorkerUrl(`/maplibre/maplibre-gl-worker-${ml.getVersion()}.js`);
    return ml;
  }));
}

const styles = new Map<string, Promise<unknown>>();
export function styleFor(theme: "light" | "dark"): Promise<unknown> {
  let got = styles.get(theme);
  if (!got) {
    got = fetch(`/api/map/style/${theme}`)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error("style"))))
      .then((text) => JSON.parse(text.replaceAll("{origin}", window.location.origin)));
    got.catch(() => styles.delete(theme));
    styles.set(theme, got);
  }
  return got;
}

export const hasWebGl = () => {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
};
