"use client";

import { useSyncExternalStore } from "react";

// Whether the chat list is folded away on desktop, and how wide it is. Remembered for this browser only.
// Reading storage can throw in private windows, so every access is guarded.
const KEY = "parley.chatListHidden";
const WIDTH_KEY = "parley.chatListWidth";
const listeners = new Set<() => void>();
let hidden: boolean | null = null;
let width: number | null = null;

export const LIST_WIDTH = 360;
export const LIST_MIN = 340;
export const LIST_MAX = 480;

export const clampListWidth = (w: number) => Math.round(Math.min(LIST_MAX, Math.max(LIST_MIN, w)));

function read(): boolean {
  if (hidden === null) {
    try {
      hidden = globalThis.localStorage?.getItem(KEY) === "1";
    } catch {
      hidden = false;
    }
  }
  return hidden;
}

function readWidth(): number {
  if (width === null) {
    try {
      const saved = Number(globalThis.localStorage?.getItem(WIDTH_KEY));
      width = saved ? clampListWidth(saved) : LIST_WIDTH;
    } catch {
      width = LIST_WIDTH;
    }
  }
  return width;
}

const notify = () => listeners.forEach((listener) => listener());

export function setListHidden(value: boolean) {
  hidden = value;
  try {
    globalThis.localStorage?.setItem(KEY, value ? "1" : "0");
  } catch {
    // Not remembered, but the layout still changes for this visit.
  }
  notify();
}

// `save` is false while the edge is being dragged; the width is stored once it is let go.
export function setListWidth(value: number, save = true) {
  width = clampListWidth(value);
  if (save) {
    try {
      globalThis.localStorage?.setItem(WIDTH_KEY, String(width));
    } catch {
      // Not remembered, but the width still changes for this visit.
    }
  }
  notify();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// Server render and first client render both show the list, so the page never mismatches.
export function useListHidden(): boolean {
  return useSyncExternalStore(subscribe, read, () => false);
}

export function useListWidth(): number {
  return useSyncExternalStore(subscribe, readWidth, () => LIST_WIDTH);
}
