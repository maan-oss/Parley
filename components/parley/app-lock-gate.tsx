"use client";

// Wraps the app. When Parley has been away for longer than the lock allows, it covers the app with the PIN screen, and
// the app underneath takes no clicks or focus until the PIN is right. The PIN screen's code (app-lock.tsx) loads only when
// the lock is on; until it is there, a plain cover hides the app.
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { awayLimit, justSignedIn, noteSeen, readAppLock, seenWithin } from "@/lib/app-lock";
import { deviceAsked } from "@/lib/device-ask";
import { restartNote } from "./updating";

const LockScreen = dynamic(() => import("./app-lock").then((m) => m.LockScreen), {
  ssr: false,
  loading: () => <div aria-hidden className="fixed inset-0 z-[400] bg-background" />,
});

const noChange = () => () => {};

// Whether the lock screen is up, for what must wait until it is down (an update's restart, shell.tsx): the page loading again
// under someone typing their PIN made the screen vanish, then ask again.
let lockUp = false;
const lockListeners = new Set<() => void>();
export function useLockUp(): boolean {
  return useSyncExternalStore(
    (cb) => {
      lockListeners.add(cb);
      return () => lockListeners.delete(cb);
    },
    () => lockUp,
    () => false,
  );
}
// Read once, at the start: a page opened by signing in with the password isn't locked again. Nor is a page Parley loaded
// again to update itself while it was open and unlocked (updating.ts): the person was already in, and the PIN they just
// typed is not asked for twice. One loaded again while it was still locked (an update taken as Parley opened) stays locked. An update taken while Parley was out of sight counts the time away from when it went, so
// coming back after longer than the lock allows still asks.
let signedInNow: boolean | null = null;
let restartLocks: boolean | null = null;
function openLocked(): boolean {
  signedInNow ??= justSignedIn();
  const lock = readAppLock();
  if (signedInNow || lock === null) return false;
  const restart = restartNote();
  // On a computer, a page opened again soon after Parley was last open and unlocked here is the same person at the same desk.
  restartLocks ??= restart?.locked === true || (!seenWithin(lock) && (!restart || (restart.awayAt !== null && document.visibilityState === "visible" && Date.now() - restart.awayAt >= awayLimit(lock))));
  return restartLocks;
}

export function AppLockGate({ children }: { children: ReactNode }) {
  // Whether the app opens locked. Drawn by the server, the page can't know (the lock lives in this device's localStorage),
  // so it opens unlocked and locks once mounted, as before. Drawn first here (from this device's copy, lib/device-store.ts),
  // it knows at once, so nothing of the app shows before the PIN screen.
  const lockedAtStart = useSyncExternalStore(noChange, openLocked, () => false);
  const [locked, setLocked] = useState<boolean | null>(null);
  const awayAt = useRef<number | null>(null);
  useEffect(() => {
    // The lock lives in localStorage, which exists only after mount, so it is read here once.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLocked((was) => was ?? openLocked());
    // Loaded again for an update while Parley was in the background: the time away runs from when it went there.
    const restart = restartNote();
    if (restart?.awayAt != null && document.visibilityState === "hidden") awayAt.current = restart.awayAt;
    // With a lock set, its screen's code is fetched now, so this device keeps it and can ask for the PIN without a network.
    if (readAppLock()) void import("./app-lock");
    const onVisibility = () => {
      // The phone's own Face ID or passkey sheet over Parley hides the page for a moment: that isn't being away.
      if (deviceAsked()) {
        awayAt.current = null;
        return;
      }
      if (document.visibilityState === "hidden") {
        awayAt.current = Date.now();
        return;
      }
      const since = awayAt.current;
      awayAt.current = null;
      const lock = readAppLock();
      // The screen's code is fetched while the app is out of sight, so it is there when the person comes back.
      if (lock) void import("./app-lock");
      if (lock && since !== null && Date.now() - since >= awayLimit(lock)) setLocked(true);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);
  const shown = locked ?? lockedAtStart;
  useEffect(() => {
    lockUp = shown;
    for (const l of lockListeners) l();
  }, [shown]);
  // While Parley is open, unlocked and in sight, it notes so now and then, and as it goes out of sight or closes: the time a
  // computer's lock counts runs from the last of these (lib/app-lock.ts seenWithin).
  useEffect(() => {
    if (shown || !readAppLock()) return;
    const note = () => {
      if (document.visibilityState === "visible") noteSeen();
    };
    note();
    const every = window.setInterval(note, 30_000);
    const leaving = () => noteSeen();
    const onVisibility = () => {
      if (document.visibilityState === "hidden") noteSeen();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", leaving);
    return () => {
      window.clearInterval(every);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", leaving);
    };
  }, [shown]);
  return (
    <>
      <div inert={shown || undefined}>{children}</div>
      {shown && <LockScreen onUnlock={() => setLocked(false)} />}
    </>
  );
}
