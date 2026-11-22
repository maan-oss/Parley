"use client";

import { useSyncExternalStore } from "react";

// How many chats are stored on this device, for the Chats list's shelf row. The last count is kept (here, and on the device
// between visits), so the row is there from the list's first frame rather than popping in, and the rows under it jumping down,
// each time the list opens. The store's code loads after the list is on screen, so the list doesn't wait for it; the count is
// put right once it has.
const KEY = "parley:imported-count";
let known: number | null = null;
const listeners = new Set<() => void>();
let started = false;

function read(): number {
  if (known !== null) return known;
  try {
    const v = Number(localStorage.getItem(KEY) ?? "0");
    known = Number.isFinite(v) && v >= 0 ? v : 0;
  } catch {
    known = 0;
  }
  return known;
}

function set(n: number) {
  if (n === known) return;
  known = n;
  try {
    localStorage.setItem(KEY, String(n));
  } catch {
    // Kept for this visit only.
  }
  for (const l of listeners) l();
}

function start() {
  if (started) return;
  started = true;
  void import("@/lib/import/store")
    .then(({ listChats, subscribeImports }) => {
      const again = () =>
        listChats()
          .then((chats) => set(chats.length))
          .catch(() => {});
      void again();
      subscribeImports(() => void again());
    })
    .catch(() => {});
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  start();
  return () => {
    listeners.delete(listener);
  };
}

export function useImportedCount(): number {
  return useSyncExternalStore(subscribe, read, () => 0);
}
