"use client";

import { useSyncExternalStore } from "react";
import { failure, type Failure } from "@/lib/i18n/errors";
import type { Id, Status } from "@/lib/types";

// The updates going up in the background (photos, videos, voice updates and collages). My status shows the upload, with a
// Retry if it stops; a photo or video composer also shows the progress itself until the update is shared. Lives apart from
// status-composer.tsx so the chat list can show the progress without loading the composers.

// ----- Updates on their way up -----

export interface PendingStatus {
  key: Id;
  // "text": a text update whose music is going up first.
  kind: "photo" | "video" | "voice" | "text";
  // What My status shows meanwhile: the picture, or the clip's still frame. Empty for a voice update, which shows its colour.
  preview: string;
  // A voice update's background.
  bg?: string;
  // 0 to 1.
  progress: number;
  error: Failure | null;
}

type Job = (report: (fraction: number) => void) => Promise<{ ok: true; status: Status } | Failure>;
interface Entry {
  item: PendingStatus;
  job: Job;
  done: (status: Status) => void;
  cleanup?: () => void;
}

const entries = new Map<Id, Entry>();
const EMPTY: PendingStatus[] = [];
let list: PendingStatus[] = EMPTY;
const listeners = new Set<() => void>();
function publish() {
  list = entries.size ? [...entries.values()].map((e) => e.item) : EMPTY;
  for (const l of listeners) l();
}
function patch(key: Id, change: Partial<PendingStatus>) {
  const e = entries.get(key);
  if (!e) return;
  e.item = { ...e.item, ...change };
  publish();
}
async function run(key: Id) {
  const e = entries.get(key);
  if (!e) return;
  patch(key, { progress: 0, error: null });
  let res: Awaited<ReturnType<Job>>;
  try {
    res = await e.job((f) => patch(key, { progress: Math.min(1, Math.max(0, f)) }));
  } catch {
    res = failure("media.uploadFailed");
  }
  // Discarded while it was going up.
  if (entries.get(key) !== e) return;
  if (!res.ok) return patch(key, { error: res });
  entries.delete(key);
  publish();
  e.done(res.status);
  e.cleanup?.();
}

// Puts an update with files on its way: `job` uploads them and builds the update, `done` shares it.
export function shareInBackground(item: Omit<PendingStatus, "progress" | "error">, job: Job, done: (status: Status) => void, cleanup?: () => void) {
  entries.set(item.key, { item: { ...item, progress: 0, error: null }, job, done, cleanup });
  publish();
  void run(item.key);
}

export function retryStatus(key: Id) {
  void run(key);
}
export function discardStatus(key: Id) {
  const e = entries.get(key);
  if (!e) return;
  entries.delete(key);
  publish();
  e.cleanup?.();
}
export function usePendingStatuses(): PendingStatus[] {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => list,
    () => EMPTY,
  );
}
