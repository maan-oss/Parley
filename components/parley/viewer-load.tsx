"use client";

import { useEffect } from "react";
import { lazyPart, whenIdle } from "./lazy";

// The full-screen photo and video viewer (viewer.tsx) loads the first time something is opened in it, so a chat opens
// without it. A chat fetches it once it has settled (usePreloadViewer), so the first tap on a photo doesn't wait.
export const loadViewer = () => import("./viewer");
export const PhotoViewer = lazyPart(() => loadViewer().then((m) => m.PhotoViewer));
export const ViewOnceViewer = lazyPart(() => loadViewer().then((m) => m.ViewOnceViewer));

export function usePreloadViewer() {
  useEffect(() => whenIdle(loadViewer, 2500), []);
}
