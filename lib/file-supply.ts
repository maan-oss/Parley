import { useSyncExternalStore } from "react";

// A message's file whose bytes have left the server (lib/server/file-supply.ts), on this device's side: which files this page
// is waiting for, and how many times each has come back, so a picture or a player asks again at a fresh address. Small on
// purpose: every media bubble reads it. The work (asking the chat, sending a file back) is in lib/file-supply-work.ts,
// loaded the first time it is needed.

const waiting = new Set<string>();
const backs = new Map<string, number>();
const listeners = new Set<() => void>();
let version = 0;

function changed() {
  version += 1;
  for (const l of listeners) l();
}

export function subscribeSupply(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
export const supplyVersion = () => version;
export const isWaitingFor = (id: string | null | undefined): boolean => !!id && waiting.has(id);
export const backCount = (id: string | null | undefined): number => (id ? (backs.get(id) ?? 0) : 0);

// The service worker found the file gone from the server (public/sw-core.js, "media-gone"): the chat is asked for it.
export function fileGoneHere(id: string): void {
  if (waiting.has(id)) return;
  waiting.add(id);
  changed();
  void import("./file-supply-work").then((w) => w.askChat(id)).catch(() => undefined);
}

// The server says a file is whole again (a "file" event with back), or this page found it so: the bubbles showing it ask
// for it again.
export function fileBackHere(id: string): void {
  const was = waiting.delete(id);
  if (!was && !backs.has(id)) return;
  backs.set(id, (backs.get(id) ?? 0) + 1);
  changed();
}

// The address to ask for a file at once it has come back, so the browser doesn't reuse the failed answer.
export function supplySrc(src: string, id: string | null | undefined): string {
  const n = backCount(id);
  if (!n) return src;
  return `${src}${src.includes("?") ? "&" : "?"}back=${n}`;
}

// For a bubble: whether this page is waiting for the file to come back, and how many times it has.
export function useFileSupply(id: string | null | undefined): { waiting: boolean; back: number } {
  useSyncExternalStore(subscribeSupply, supplyVersion, () => 0);
  return { waiting: isWaitingFor(id), back: backCount(id) };
}
