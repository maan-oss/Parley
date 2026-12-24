"use client";

import { useSyncExternalStore } from "react";
import { browserRegion } from "@/lib/region";

// Whether numbers are proved by a text message here (lib/server/phone-proof.ts). Only a proved number finds anyone, so until
// they are, nothing offers to find people by number, and only an account that needs a number is asked for one. Asked once a
// page; until the answer is in, and where it can't be had, it is no.
let proving = false;
let asked = false;
const listeners = new Set<() => void>();

function listen(fn: () => void) {
  listeners.add(fn);
  if (!asked) {
    asked = true;
    fetch("/api/phone-proof")
      .then((r) => r.json() as Promise<{ required?: boolean }>)
      .then((c) => {
        proving = c.required === true;
        for (const l of listeners) l();
      })
      .catch(() => {
        asked = false;
      });
  }
  return () => {
    listeners.delete(fn);
  };
}

export function useNumbersProved(): boolean {
  return useSyncExternalStore(listen, () => proving, () => false);
}

// Whether Settings has a place for a number: where numbers do something, where one is kept already, and in India, where an
// account needs one (lib/session-policy.ts).
export function useNumberShown(phone: string): boolean {
  const proved = useNumbersProved();
  const india = useSyncExternalStore(() => () => {}, () => browserRegion() === "IN", () => false);
  return proved || india || !!phone;
}
