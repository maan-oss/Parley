"use client";

import { useEffect, useRef } from "react";
import { whenDeviceReady } from "@/lib/e2e/client";
import type { User } from "@/lib/types";
import { whenIdle } from "./lazy";

// This person's sealed profile, kept where it should be (lib/e2e/profile.ts, keepProfileKeys): sealed the first time, its key
// sent to the people who should hold it and replaced when someone has to lose it. Runs once the app has settled after it opens,
// every so often while it stays open, and a few seconds after anything that can change who should hold the key (people added
// or gone, a block, a privacy choice: the provider pokes it, pokeProfileKeys). Mounted once, by the provider; it draws nothing.
const EVERY_MS = 15 * 60_000;
const POKE_EVENT = "parley:profile-keys";
// A burst of changes (a group of fifty people made at once) is one run, a moment after the last of them.
const SETTLE_MS = 3000;

export function pokeProfileKeys(): void {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(POKE_EVENT));
}

export function ProfileKeyWatch({ me }: { me: User }) {
  // Read as each run starts, so a run sees this person as they are then (their profile opened, lib/e2e/profile.ts).
  const current = useRef(me);
  useEffect(() => {
    current.current = me;
  });
  const userId = me.id;
  const guest = me.guest === true;

  useEffect(() => {
    if (guest) return;
    let alive = true;
    let timer: number | undefined;
    const run = async () => {
      await whenDeviceReady();
      if (!alive) return;
      const { keepProfileKeys } = await import("@/lib/e2e/profile");
      await keepProfileKeys(() => current.current);
    };
    const soon = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => void run().catch(() => undefined), SETTLE_MS);
    };
    const cancel = whenIdle(run, 5000);
    const every = window.setInterval(() => void run().catch(() => undefined), EVERY_MS);
    window.addEventListener(POKE_EVENT, soon);
    return () => {
      alive = false;
      cancel();
      window.clearTimeout(timer);
      window.clearInterval(every);
      window.removeEventListener(POKE_EVENT, soon);
    };
  }, [userId, guest]);

  return null;
}
