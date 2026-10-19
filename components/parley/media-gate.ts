"use client";

import { useSyncExternalStore } from "react";
import type { AutoMediaKind } from "@/lib/types";
import { useApp } from "./provider";

// Media auto-download. Photos, videos and voice messages from other people load by themselves on any network, only on
// Wi-Fi, or never, each kind on its own choice in Settings → Chats. A voice message that waits still plays on a tap. Anything else shows a placeholder until tapped. What's been
// tapped is remembered in this browser, so it doesn't ask again. Your own media always shows.

const KEY = "parley.loadedMedia";
const KEEP = 600;
const listeners = new Set<() => void>();
let loaded: string[] | null = null;

function list(): string[] {
  if (loaded === null) {
    try {
      const raw = JSON.parse(globalThis.localStorage?.getItem(KEY) ?? "[]");
      loaded = Array.isArray(raw) ? raw.filter((x): x is string => typeof x === "string") : [];
    } catch {
      loaded = [];
    }
  }
  return loaded;
}

function markLoaded(id: string) {
  const next = [...list().filter((x) => x !== id), id].slice(-KEEP);
  loaded = next;
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(next));
  } catch {
    // Not remembered after a reload, but it shows now.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

type Connection = EventTarget & { type?: string };
const connection = (): Connection | undefined => (globalThis.navigator as Navigator & { connection?: Connection } | undefined)?.connection;

// Only some phone browsers say which network they're on. Everywhere else counts as Wi-Fi.
function onCellular(): boolean {
  return connection()?.type === "cellular";
}

function subscribeNetwork(listener: () => void) {
  const c = connection();
  c?.addEventListener("change", listener);
  return () => c?.removeEventListener("change", listener);
}

export function useMediaGate(messageId: string, mine: boolean, kind: AutoMediaKind): { show: boolean; load: () => void } {
  const { state } = useApp();
  const pref = state.settings.mediaAutoDownload[kind];
  const tapped = useSyncExternalStore(subscribe, () => list().includes(messageId), () => false);
  const cellular = useSyncExternalStore(subscribeNetwork, onCellular, () => false);
  const auto = mine || pref === "cellular" || (pref === "wifi" && !cellular);
  return { show: auto || tapped, load: () => markLoaded(messageId) };
}
