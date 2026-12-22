"use client";

// Power saving (Settings → Storage and data), as Telegram has it. When it is on, animated stickers show their still,
// round video messages don't loop, motion is turned down to fades, and the glass surfaces are drawn solid, since a
// blur behind something that moves costs the GPU on every frame. "Automatic" turns it on while the battery is below
// AUTO_BELOW and not charging. Browsers that don't share the battery level (the Battery Status API is Chromium's
// alone) never trigger Automatic, so on those it simply stays off.
//
// The choice is saved with the account like any other setting; whether it is on right now is worked out here, on this
// device, from the choice and this device's battery. The provider applies it (components/parley/provider.tsx).
import { useSyncExternalStore } from "react";
import type { PowerSaving } from "@/lib/types";

export const AUTO_BELOW = 0.2;

export interface BatteryReading {
  // Whether this browser says how charged the device is.
  known: boolean;
  // 0 to 1.
  level: number;
  charging: boolean;
}

interface BatteryManagerLike extends EventTarget {
  level: number;
  charging: boolean;
}

const UNKNOWN: BatteryReading = { known: false, level: 1, charging: true };
let reading: BatteryReading = UNKNOWN;
let started = false;
const listeners = new Set<() => void>();

function start() {
  if (started || typeof navigator === "undefined") return;
  started = true;
  const getBattery = (navigator as Navigator & { getBattery?: () => Promise<BatteryManagerLike> }).getBattery;
  if (typeof getBattery !== "function") return;
  getBattery
    .call(navigator)
    .then((battery) => {
      const read = () => {
        reading = { known: true, level: battery.level, charging: battery.charging };
        for (const l of listeners) l();
      };
      read();
      battery.addEventListener("levelchange", read);
      battery.addEventListener("chargingchange", read);
    })
    .catch(() => {
      // Refused (a permissions policy, an insecure page): Automatic stays off.
    });
}

function subscribe(listener: () => void) {
  start();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// This device's battery, live. Unknown on the server and where the browser doesn't say.
export function useBattery(): BatteryReading {
  return useSyncExternalStore(
    subscribe,
    () => reading,
    () => UNKNOWN,
  );
}

// Whether power saving is on now, for this choice and this battery.
export function powerSaveOn(choice: PowerSaving | undefined, battery: BatteryReading, below = AUTO_BELOW): boolean {
  if (choice === "on") return true;
  return choice === "auto" && battery.known && !battery.charging && battery.level < below;
}
