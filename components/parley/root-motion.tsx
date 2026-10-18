"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

// Every page, signed in or not (the welcome screen, an invite, a call link), follows the device's reduced-motion
// setting: movement and scaling stop, fades stay. Inside the app, AppShell adds Parley's own Reduce motion switch.
export function RootMotion({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
