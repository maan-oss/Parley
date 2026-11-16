"use client";

import { useEffect, useRef } from "react";
import { uid, useApp } from "./provider";

// Keeps this device's repeating messages sealed ahead (repeat-send.ts): a while after Parley opens, and every few hours while
// it stays open. Only on a device that booked one (seriesHere), so nobody else loads the code or asks the server.
export function RepeatKeeper() {
  const { state } = useApp();
  const ref = useRef(state);
  useEffect(() => {
    ref.current = state;
  }, [state]);
  const me = state.me?.id;
  useEffect(() => {
    if (!me || !seriesHere(me)) return;
    const run = () => void import("./repeat-send").then((m) => m.keepSeries(() => ref.current, uid)).catch(() => {});
    const first = window.setTimeout(run, 15_000);
    const every = window.setInterval(run, 3 * 3_600_000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(every);
    };
  }, [me]);
  return null;
}

// Whether this device booked a repeating message for this account (set by repeat-send.ts when it books one).
export function seriesHere(account: string): boolean {
  try {
    return localStorage.getItem(`parley.series.${account}`) === "1";
  } catch {
    return false;
  }
}
