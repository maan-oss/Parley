// Manage storage → Storage limit: how much media this device may keep. Over it, the files not opened for longest leave this
// device until it is a tenth under, so it doesn't run again at every photo. Nothing is lost by it: a file goes only once the
// server says it keeps its copy for good (app/actions.ts holdFiles), and one that has left the server is sent back first, over
// Wi-Fi. What stays whatever the limit: starred messages' files, Message yourself, chat-theme photos, files waiting to be sent,
// anything kept in the last day, and anything not from a chat. The limit is this device's own: a phone has less room than a
// computer. It runs with the clean-up by age (components/parley/provider.tsx), and at once when a lower limit is chosen.
import { holdFiles } from "@/app/actions";
import type { Id } from "./types";
import { spaced } from "./account-space";
import { sendBack } from "./file-supply-work";
import { keptFiles, type CleanupState } from "./media-cleanup";
import { dropFromDevice, markFreed, mediaIdsOf, mediaOwners, openedAt, readDevice } from "./media-cache";

const GB = 1024 ** 3;
export const LIMITS = [...Array.from({ length: 10 }, (_, i) => (i + 1) * 2 * GB), 0];
const KEY = "parley.mediaLimit";
const DAY = 86_400_000;
const listeners = new Set<() => void>();

// 0: no limit.
export function mediaLimit(): number {
  try {
    return Math.max(0, Number(globalThis.localStorage?.getItem(spaced(KEY))) || 0);
  } catch {
    return 0;
  }
}
export function setMediaLimit(bytes: number): void {
  try {
    globalThis.localStorage?.setItem(spaced(KEY), String(bytes));
  } catch {
    // Not kept by this browser: there is no limit after a reload.
  }
  for (const l of listeners) l();
}
export function subscribeLimit(l: () => void): () => void {
  listeners.add(l);
  return () => void listeners.delete(l);
}

// A phone's own data isn't spent on sending files back; a browser that can't say what it is on is taken as Wi-Fi.
function free(): boolean {
  const c = (navigator as Navigator & { connection?: { type?: string; saveData?: boolean } }).connection;
  return !c?.saveData && c?.type !== "cellular";
}

// Which of these files may leave this device: the ones the server keeps for good from now on.
export async function mayGo(items: { id: string; chatId: string }[], send = free()): Promise<Set<string>> {
  const ok = new Set<string>();
  for (let i = 0; i < items.length; i += 200) {
    const some = items.slice(i, i + 200);
    const res = await holdFiles(some).catch(() => null);
    if (!res) break;
    for (const id of res.held) ok.add(id);
    if (!send) continue;
    const back: string[] = [];
    for (const id of res.gone) if (await sendBack(id).catch(() => false)) back.push(id);
    if (!back.length) continue;
    const again = await holdFiles(some.filter((x) => back.includes(x.id))).catch(() => null);
    for (const id of again?.held ?? []) ok.add(id);
  }
  return ok;
}

export interface RoomMade {
  freed: number;
  files: number;
  // What is still over the limit and could go, but only once it has been sent back over Wi-Fi.
  left: number;
}
let running: Promise<RoomMade> | null = null;
export const makeRoom = (state: CleanupState, limit = mediaLimit(), now = Date.now()): Promise<RoomMade> => (running ??= make(state, limit, now).finally(() => (running = null)));

// How much is over the limit now and could go.
export async function overBy(state: CleanupState, limit: number, now = Date.now()): Promise<number> {
  if (!limit) return 0;
  const [files, owners] = await Promise.all([readDevice(), mediaOwners()]);
  const total = [...files.values()].reduce((n, f) => n + f.bytes, 0);
  if (total <= limit) return 0;
  return Math.min(total - limit * 0.9, candidates(state, files, owners, now).reduce((n, x) => n + x.bytes, 0));
}

function candidates(state: CleanupState, files: Awaited<ReturnType<typeof readDevice>>, owners: Awaited<ReturnType<typeof mediaOwners>>, now: number) {
  const keep = keptFiles(state, owners);
  const from = new Map<string, { m: Id; c: Id }>();
  for (const [c, list] of Object.entries(state.messages)) for (const m of list) for (const id of mediaIdsOf(m)) from.set(id, { m: m.id, c });
  return [...files]
    .map(([id, f]) => ({ id, bytes: f.bytes, at: f.at, used: Math.max(f.at, openedAt(id)), of: from.get(id) ?? (owners[id] ? { m: owners[id].m, c: owners[id].c } : undefined) }))
    .filter((x) => x.of && x.at > 0 && x.at < now - DAY && !keep.has(x.id))
    .sort((a, b) => a.used - b.used) as { id: string; bytes: number; of: { m: Id; c: Id } }[];
}

async function make(state: CleanupState, limit: number, now: number): Promise<RoomMade> {
  const none = { freed: 0, files: 0, left: 0 };
  if (!limit) return none;
  const [files, owners] = await Promise.all([readDevice(true), mediaOwners()]);
  const total = [...files.values()].reduce((n, f) => n + f.bytes, 0);
  if (total <= limit) return none;
  const want = total - limit * 0.9;
  const out = { ...none };
  const list = candidates(state, files, owners, now);
  let could = 0;
  // A few at a time, so no more is asked of the server than has to go.
  for (let i = 0; i < list.length && out.freed < want; ) {
    const some: typeof list = [];
    for (let n = 0; i < list.length && some.length < 40 && out.freed + n < want; i++) (some.push(list[i]), (n += list[i].bytes));
    could += some.reduce((n, x) => n + x.bytes, 0);
    const ok = await mayGo(some.map((x) => ({ id: x.id, chatId: x.of.c })));
    const gone = some.filter((x) => ok.has(x.id));
    if (!gone.length) continue;
    out.freed += await dropFromDevice(gone.map((x) => x.id));
    out.files += gone.length;
    markFreed([...new Set(gone.map((x) => x.of.m))]);
  }
  out.left = Math.max(0, Math.min(want, could) - out.freed);
  return out;
}
