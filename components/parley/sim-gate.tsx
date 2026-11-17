"use client";

// India's SIM-binding rule, in the Android app (lib/session-policy.ts). An account whose number is an Indian mobile is tied to
// the SIM it was signed in with: while that SIM isn't in this phone, the app covers itself and nothing under the cover takes a
// click. A browser, an iPhone, and a phone whose app can't list its SIMs have nothing to check here, so nothing is drawn over
// them, and they don't load the checks or the cover either (sim-cover.tsx loads only in the Android app).
import dynamic from "next/dynamic";
import { useCallback, useState, useSyncExternalStore, type ReactNode } from "react";
import { canListSims } from "@/lib/native/sim";
import { simGraceOver } from "@/lib/session-policy";
import { spaced } from "@/lib/account-space";

const SimCover = dynamic(() => import("./sim-cover").then((m) => m.SimCover), { ssr: false });

const noChange = () => () => {};

// What the server last said about this account's binding on this device, kept so the app opens at once next time: "free"
// when there is nothing to check (no Indian number), or the SIM the session is tied to. The checks still ask the server
// again when the app opens and comes back to the front, so a change of number applies without signing in again.
const BINDING_KEY = "parley.simBinding";
export type KnownBinding = { required: false } | { required: true; sim: string | null };

export function knownBinding(): KnownBinding | null {
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(spaced(BINDING_KEY)) ?? "null");
    if (!raw || typeof raw !== "object") return null;
    const b = raw as { required?: unknown; sim?: unknown };
    if (b.required === false) return { required: false };
    if (b.required === true) return { required: true, sim: typeof b.sim === "string" ? b.sim : null };
    return null;
  } catch {
    return null;
  }
}

export function keepBinding(b: KnownBinding) {
  try {
    window.localStorage.setItem(spaced(BINDING_KEY), JSON.stringify(b));
  } catch {
    // Not kept: the next open asks the server before it opens.
  }
}

// When the app first saw the tied SIM missing. It is kept on the device, so an app that restarts doesn't start the hour again;
// if the device can't keep it, the app keeps it for as long as it runs, so the hour can't be reset that way either.
const MISSING_KEY = "parley.simMissingSince";
let remembered: number | null = null;
export function missingSince(): number | null {
  try {
    const v = Number(window.localStorage.getItem(MISSING_KEY));
    return v > 0 ? v : remembered;
  } catch {
    return remembered;
  }
}
export function markMissing(): number {
  const since = missingSince() ?? Date.now();
  remembered = since;
  try {
    window.localStorage.setItem(MISSING_KEY, String(since));
  } catch {
    // Kept for this run of the app only (above).
  }
  return since;
}
export function clearMissing() {
  remembered = null;
  try {
    window.localStorage.removeItem(MISSING_KEY);
  } catch {
    // Nothing kept to clear.
  }
}

// Whether the cover is up, for what draws outside the app's screens: a call doesn't ring through the cover, since it couldn't
// be answered under it (call-gates.tsx, call-native.ts).
let coveredNow = false;
const coverListeners = new Set<() => void>();
function setCovered(on: boolean) {
  if (on === coveredNow) return;
  coveredNow = on;
  for (const l of coverListeners) l();
}
function onCover(change: () => void) {
  coverListeners.add(change);
  return () => coverListeners.delete(change);
}
export const simCovered = () => coveredNow;
export function useSimCovered(): boolean {
  return useSyncExternalStore(onCover, simCovered, () => false);
}

// Before the checks have loaded: covered when this device has never heard from the server (the first open after signing
// in), or when the tied SIM was already gone past its hour. Otherwise the app opens at once while the checks run; a SIM that
// has just gone keeps an hour's grace anyway (simGraceOver), so nothing is shown that the rule would hide.
function startsCovered(): boolean {
  if (!canListSims()) return false;
  const known = knownBinding();
  if (!known) return true;
  const since = known.required ? missingSince() : null;
  return since !== null && simGraceOver(since);
}

export function SimGate({ children }: { children: ReactNode }) {
  const listable = useSyncExternalStore(noChange, canListSims, () => false);
  const [up, setUp] = useState<boolean | null>(null);
  const covered = listable && (up ?? startsCovered());
  const report = useCallback((on: boolean) => {
    setUp(on);
    setCovered(on);
  }, []);
  return (
    <>
      <div className="contents" inert={covered ? true : undefined} aria-hidden={covered || undefined}>
        {children}
      </div>
      {listable && <SimCover onCovered={report} />}
      {/* Covered before the cover's own code has arrived: a plain screen, so nothing under it shows. */}
      {covered && up === null && <div aria-hidden className="fixed inset-0 z-[400] bg-background" />}
    </>
  );
}
