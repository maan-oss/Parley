"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";
import { spaced } from "@/lib/account-space";
import { useApp } from "./provider";
import { useLatch } from "./lazy";

// Live location's sender (live-location.tsx) loads only once this device has a share running: most people never share,
// and every signed-in page would otherwise download it first. Which shares this device started is kept in its storage
// under LIVE_SHARES_KEY (live-location.tsx writes it), so a reload with a share running loads it at once.
export const LIVE_SHARES_KEY = "parley.liveShares";
const LiveLocationSharer = dynamic(() => import("./live-location").then((m) => m.LiveLocationSharer), { ssr: false });

function sharingHere(): boolean {
  try {
    const raw: unknown = JSON.parse(globalThis.localStorage?.getItem(spaced(LIVE_SHARES_KEY)) ?? "[]");
    return Array.isArray(raw) && raw.length > 0;
  } catch {
    return false;
  }
}

// Another tab of this browser starting a share writes the list; this tab hears it.
function onStorage(change: () => void) {
  window.addEventListener("storage", change);
  return () => window.removeEventListener("storage", change);
}

export function LiveLocationHost() {
  // A share starts as its message goes out, so the list is read again whenever the messages change.
  useApp();
  const sharing = useSyncExternalStore(onStorage, sharingHere, () => false);
  return useLatch(sharing) ? <LiveLocationSharer /> : null;
}
