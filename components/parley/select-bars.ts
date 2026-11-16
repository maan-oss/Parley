"use client";

import { useSyncExternalStore } from "react";

// How many select bars are up on a phone. The tab bar steps aside while one is (shell.tsx).
let barsUp = 0;
const barListeners = new Set<() => void>();
export function changeBars(by: number) {
  barsUp += by;
  barListeners.forEach((l) => l());
}
function subscribeBars(listener: () => void) {
  barListeners.add(listener);
  return () => {
    barListeners.delete(listener);
  };
}
export function useSelectBarUp(): boolean {
  return useSyncExternalStore(subscribeBars, () => barsUp > 0, () => false);
}
