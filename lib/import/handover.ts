// Files the phone handed to Parley for import (lib/native/files.ts), waiting for the Imports screen to take them. A file
// is taken once: the screen reads it, and it is discarded from the device when its import is done.
import type { SharedFileInfo } from "@/lib/native/files";

let waiting: SharedFileInfo[] = [];
const listeners = new Set<() => void>();

// Adds a file, unless it is already waiting (the same file can be announced twice on a cold start).
export function handOver(file: SharedFileInfo): void {
  if (waiting.some((f) => f.id === file.id)) return;
  waiting = [...waiting, file];
  for (const listen of listeners) listen();
}

// The next file waiting, or undefined. It leaves the queue.
export function takeHandedOver(): SharedFileInfo | undefined {
  const [next, ...rest] = waiting;
  waiting = rest;
  return next;
}

// Calls `listen` when a file is handed over. Returns the function that stops it.
export function onHandedOver(listen: () => void): () => void {
  listeners.add(listen);
  return () => void listeners.delete(listen);
}
