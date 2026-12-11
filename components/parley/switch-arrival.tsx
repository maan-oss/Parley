"use client";

import { useLayoutEffect, useState } from "react";
import dynamic from "next/dynamic";
import { clearCssVeil, takeArrival, type Arrival } from "@/lib/switch-veil";
import { readAppLock } from "@/lib/app-lock";

// The page that loaded in from an account switch (switch-veil.tsx has the movement). Most pages load without one, so only this
// much is in every page: it reads, before the first paint after hydration, whether there was a switch. Without one the
// page's own veil (the CSS one the head script put up) comes down at once; with one it stays up, as it is, until the veil
// that lifts it has loaded and takes its place.
const ArrivalVeil = dynamic(() => import("./switch-veil").then((m) => m.ArrivalVeil), { ssr: false });

export function SwitchArrival() {
  const [arrival, setArrival] = useState<Arrival | null>(null);
  useLayoutEffect(() => {
    const a = takeArrival();
    if (!a) {
      clearCssVeil();
      return;
    }
    // A locked account's screen waits to rise in until the veil lifts onto it (globals.css, data-lock-arrival): marked now, so
    // it doesn't show first and rise again once the veil has loaded.
    if (readAppLock() !== null) document.documentElement.setAttribute("data-lock-arrival", "");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setArrival(a);
  }, []);
  return arrival ? <ArrivalVeil arrival={arrival} /> : null;
}
