import { useEffect, useState } from "react";

// A tab left open across a deploy still runs the old build. When it asks for a script or style of that build the
// server no longer has, the screen fails to draw. Loading the page again picks up the new build, so the error
// screens do that once, instead of showing "Something went wrong".
//
// The deploy keeps earlier builds' scripts and styles (deploy/vm/deploy.sh) and names each build
// (NEXT_DEPLOYMENT_ID), so this is the last resort: a tab older than the files kept, or a server restarted by hand.

const KEY = "parley.newBuildReload";
// One reload a minute at most, so a script that really is missing can't keep the tab reloading.
const ONCE_EVERY_MS = 60_000;

// Turbopack's own error for a chunk it could not load is a ChunkLoadError ("Failed to load chunk …"). The
// browsers' own words cover a script or module that failed to arrive another way.
export function isFromOldBuild(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const { name, message } = error as { name?: unknown; message?: unknown };
  if (name === "ChunkLoadError") return true;
  return typeof message === "string" && /Failed to load chunk|Loading (CSS )?chunk \S+ failed|dynamically imported module|Importing a module script failed/i.test(message);
}

// Whether the page may load again for a new build now. It notes the time, so the next failure within the
// minute shows the error screen instead.
export function mayReloadForNewBuild(): boolean {
  try {
    const last = Number(sessionStorage.getItem(KEY) || 0);
    if (Date.now() - last < ONCE_EVERY_MS) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
    return true;
  } catch {
    // No session storage (a locked-down browser): no way to know it hasn't just tried, so it doesn't.
    return false;
  }
}

// For an error screen: true while the page loads again for the new build, so the screen draws nothing instead
// of flashing the error first. False for any other error, or when it already tried this minute.
export function useReloadForNewBuild(error: unknown): boolean {
  const fromOldBuild = isFromOldBuild(error);
  const [gaveUp, setGaveUp] = useState(false);
  useEffect(() => {
    if (!fromOldBuild) return;
    if (mayReloadForNewBuild()) {
      window.location.reload();
      return;
    }
    const id = window.setTimeout(() => setGaveUp(true), 0);
    return () => window.clearTimeout(id);
  }, [fromOldBuild]);
  return fromOldBuild && !gaveUp;
}
