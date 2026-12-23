// The Parley AI chat's conversation, kept on this device only (localStorage): it is never sent to Parley's servers, never
// synced to other devices and never in a backup. One conversation, the newest turns kept, cleared from the chat's menu.

import type { Turn } from "./ask";
import { ASSISTANT_ID } from "../small";

const KEY = "parley.ai.chat";
const SHOWN_KEY = "parley.ai.inList";
const MAX_TURNS = 200;

let turns: Turn[] | null = null;
const listeners = new Set<() => void>();
const EMPTY: Turn[] = [];

function read(): Turn[] {
  if (turns) return turns;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    turns = Array.isArray(raw) ? raw.filter((t): t is Turn => !!t && typeof t.text === "string" && (t.role === "user" || t.role === "assistant")) : [];
  } catch {
    turns = [];
  }
  return turns;
}

function write(next: Turn[], keep = true) {
  turns = next.slice(-MAX_TURNS);
  if (keep) {
    try {
      localStorage.setItem(KEY, JSON.stringify(turns));
    } catch {
      // Kept for this visit only.
    }
  }
  for (const l of listeners) l();
}

export const conversation = {
  id: ASSISTANT_ID,
  subscribe(listener: () => void) {
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY) {
        turns = null;
        listener();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  },
  snapshot: (): Turn[] => (typeof window === "undefined" ? EMPTY : read()),
  server: (): Turn[] => EMPTY,
  add(turn: Turn) {
    write([...read(), turn]);
  },
  update(id: string, change: Partial<Turn>) {
    write(read().map((t) => (t.id === id ? { ...t, ...change } : t)));
  },
  // While an answer is being written: shown at once, kept on this device when it's done (update), not at every word.
  live(id: string, change: Partial<Turn>) {
    write(read().map((t) => (t.id === id ? { ...t, ...change } : t)), false);
  },
  remove(id: string) {
    write(read().filter((t) => t.id !== id));
  },
  clear() {
    write([]);
  },
};

// Whether the chat shows in the chat list (Settings → Chats → Parley AI). On unless turned off.
let shown: boolean | null = null;
const shownListeners = new Set<() => void>();
export const inList = {
  subscribe(listener: () => void) {
    shownListeners.add(listener);
    return () => shownListeners.delete(listener);
  },
  snapshot(): boolean {
    if (shown === null) {
      try {
        shown = localStorage.getItem(SHOWN_KEY) !== "off";
      } catch {
        shown = true;
      }
    }
    return shown;
  },
  server: () => false,
  set(on: boolean) {
    shown = on;
    try {
      localStorage.setItem(SHOWN_KEY, on ? "on" : "off");
    } catch {
      // Kept for this visit only.
    }
    for (const l of shownListeners) l();
  },
};
