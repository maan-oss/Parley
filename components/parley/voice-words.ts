"use client";

import { useEffect, useSyncExternalStore } from "react";
import { entriesPage, setItem } from "@/lib/e2e/store";
import type { HeardFail } from "./transcript";

// Words written down on this device for voice messages that came without any (voice-transcribe.tsx), and how each is
// going. Kept apart from the writing-down itself so search (search-results.tsx) can read them without loading it. The
// finished words are saved in this device's encryption store, beside the text it has read, so sign-out clears them; they
// are never sent anywhere.

export type Heard =
  // Queued behind another note, or just started.
  | { phase: "waiting" }
  | { phase: "preparing" }
  | { phase: "listening"; progress: number | null }
  | { phase: "done"; text: string }
  | { phase: "failed"; reason: HeardFail };

const KEY = "transcript:";
const heard = new Map<string, Heard>();
const listeners = new Set<() => void>();
// Bumped on each change, so a search runs again when words arrive.
let version = 0;

function changed() {
  version += 1;
  for (const fn of listeners) fn();
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function heardOf(messageId: string): Heard | undefined {
  return heard.get(messageId);
}

export function setHeard(messageId: string, h: Heard) {
  heard.set(messageId, h);
  changed();
  if (h.phase === "done") void setItem("kv", KEY + messageId, h.text).catch(() => {});
}

// The saved words, read once a visit.
let loaded: Promise<void> | null = null;
function load(): Promise<void> {
  loaded ??= (async () => {
    const PAGE = 500;
    let after: string | null = null;
    for (;;) {
      const page: [string, unknown][] = await entriesPage("kv", after, PAGE, KEY);
      for (const [key, value] of page) {
        const id = key.slice(KEY.length);
        if (typeof value === "string" && value && !heard.has(id)) heard.set(id, { phase: "done", text: value });
      }
      if (page.length < PAGE) break;
      after = page[page.length - 1][0];
    }
    changed();
  })().catch(() => {});
  return loaded;
}

// A note's words written down on this device, if any (read without subscribing: search and the thread's menu).
export function localTranscript(messageId: string): string | undefined {
  const h = heard.get(messageId);
  return h?.phase === "done" ? h.text : undefined;
}

// Reads the saved words once `active` (a search is open, or a voice note is on screen), and gives a number that changes
// whenever any words do, for a search's memo to depend on.
export function useLocalTranscripts(active = true): number {
  useEffect(() => {
    if (active) void load();
  }, [active]);
  return useSyncExternalStore(
    subscribe,
    () => version,
    () => 0,
  );
}

export function useHeard(messageId: string): Heard | undefined {
  useEffect(() => {
    void load();
  }, []);
  return useSyncExternalStore(
    subscribe,
    () => heard.get(messageId),
    () => undefined,
  );
}

// The voice messages whose words are open under them, asked for from the message's menu. For this visit only.
const open = new Set<string>();
export function wordsShown(messageId: string): boolean {
  return open.has(messageId);
}
export function showWords(messageId: string, on = true) {
  if (on) open.add(messageId);
  else open.delete(messageId);
  changed();
}
export function useWordsShown(messageId: string): boolean {
  return useSyncExternalStore(
    subscribe,
    () => open.has(messageId),
    () => false,
  );
}
