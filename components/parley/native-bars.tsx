"use client";

import { useEffect } from "react";
import { hasNativePlugin, nativePlugin } from "@/lib/native/plugin";

// The phone's own bars (the clock and battery at the top, the gesture bar at the foot) in the Android app follow Parley's
// theme, not the phone's. Left to the phone, a phone in dark mode drew its clock and battery in white over Parley's light
// screen, where they couldn't be seen, until a sheet's shade came down and they flashed into view.
// The page says which theme it is in by the class on <html> (lib/theme.ts), so that is what is watched.
type Bars = { setStyle: (options: { style: "DARK" | "LIGHT" }) => Promise<void> };
const systemBars = nativePlugin<Bars>("SystemBars");

export function NativeBars() {
  useEffect(() => {
    if (!hasNativePlugin("SystemBars", "android")) return;
    const root = document.documentElement;
    let last: boolean | null = null;
    const set = () => {
      // A page whose top is dark in a light theme (the Plus page's colour, plus.tsx PlusBackdrop) says so on <html>.
      const dark = root.classList.contains("dark") || root.hasAttribute("data-dark-top");
      if (dark === last) return;
      last = dark;
      // "DARK" is the style for a dark screen (light clock and icons); "LIGHT" for a light one.
      void systemBars()
        .then(({ plugin }) => plugin.setStyle({ style: dark ? "DARK" : "LIGHT" }))
        .catch(() => {});
    };
    set();
    const watch = new MutationObserver(set);
    watch.observe(root, { attributes: true, attributeFilter: ["class", "data-dark-top"] });
    return () => watch.disconnect();
  }, []);
  return null;
}
