"use client";

import { MotionConfig } from "motion/react";
import { useEffect, type ReactNode } from "react";
import { replayEarlyTaps } from "@/lib/early-taps";

// Every page, signed in or not (the welcome screen, an invite, a call link), follows the device's reduced-motion
// setting: movement and scaling stop, fades stay. Inside the app, AppShell adds Parley's own Reduce motion switch.
//
// This is also where the page says it has hydrated. The effect runs after React's first client render has attached the
// page's event handlers, so from then on a click does something. Taps made before that are queued by the head script
// (lib/early-taps.ts) and performed here, in order, so a tap on a button is not lost. The end-to-end suites wait for
// this mark after every navigation (e2e/wait-for-hydration.mjs).
export function RootMotion({ children }: { children: ReactNode }) {
  useEffect(() => {
    document.documentElement.dataset.hydrated = "true";
    replayEarlyTaps();
  }, []);
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
