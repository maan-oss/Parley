"use client";

// Wraps the app. When Parley has been away for longer than the lock allows, it covers the app with the PIN screen, and
// the app underneath takes no clicks or focus until the PIN is right. The PIN screen's code (app-lock.tsx) loads only when
// the lock is on; until it is there, a plain cover hides the app.
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { justSignedIn, readAppLock } from "@/lib/app-lock";
import { deviceAsked } from "@/lib/device-ask";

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
// Read once, at the start: a page opened by signing in with the password isn't locked again.
let signedInNow: boolean | null = null;
function openLocked(): boolean {
  signedInNow ??= justSignedIn();
  return !signedInNow && readAppLock() !== null;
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
      if (lock && since !== null && Date.now() - since >= lock.lockAfter) setLocked(true);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);
  const shown = locked ?? lockedAtStart;
  useEffect(() => {
    lockUp = shown;
    for (const l of lockListeners) l();
  }, [shown]);
  return (
    <>
      <div inert={shown || undefined}>{children}</div>
      {shown && <LockScreen onUnlock={() => setLocked(false)} />}
    </>
  );
}
