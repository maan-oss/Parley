// Settings → Your data → Remove old media from this device. Media this device has kept for longer than the chosen time
// (30 days, 90 days or a year) is taken off it, as Manage storage takes a file off (lib/media-cache.ts, dropFromDevice):
// the message stays, nothing changes on the server or anyone else's phone, and the file downloads again when it is opened.
// It keeps the media of starred messages, the files saved in Message yourself, and the photos used as chat themes. A
// file's age is how long ago this device kept it or it was last opened here.
//
// It runs once the app has settled after it opens and once a day while it stays open (components/parley/provider.tsx),
// and at once when the choice changes. This device remembers when it last ran and what it freed, for the line under the
// setting. Each device does this for its own copies, so a phone short on space can clear more than a computer.
import type { Id, MediaCleanup, State } from "./types";
import { spaced } from "./account-space";
import { CLEANUP_KEY, dropFromDevice, markFreed, mediaIdsOf, mediaOwners, openedAt, readDevice } from "./media-cache";

const DAY = 24 * 60 * 60 * 1000;
const CLEANUP_DAYS: Record<Exclude<MediaCleanup, "off">, number> = { "30d": 30, "90d": 90, "1y": 365 };
// A little under a day, so opening the app at the same time each day still runs it.
const EVERY = DAY - 60 * 60 * 1000;

export interface CleanupRun {
  at: number;
  choice: MediaCleanup;
  freed: number;
  files: number;
}

const listeners = new Set<() => void>();
let last: CleanupRun | null | undefined;

function read(): CleanupRun | null {
  try {
    const raw = JSON.parse(globalThis.localStorage?.getItem(spaced(CLEANUP_KEY)) ?? "null") as Partial<CleanupRun> | null;
    if (!raw || typeof raw.at !== "number" || typeof raw.freed !== "number" || typeof raw.files !== "number") return null;
    return { at: raw.at, freed: raw.freed, files: raw.files, choice: (raw.choice ?? "off") as MediaCleanup };
  } catch {
    return null;
  }
}

function save(run: CleanupRun) {
  last = run;
  try {
    globalThis.localStorage?.setItem(spaced(CLEANUP_KEY), JSON.stringify(run));
  } catch {
    // Not remembered after a reload: it runs again next time, which removes nothing new.
  }
  for (const l of listeners) l();
}

// The last run on this device, or null when it hasn't run here.
export function lastCleanup(): CleanupRun | null {
  if (last === undefined) last = read();
  return last;
}

export function subscribeCleanup(listener: () => void): () => void {
  listeners.add(listener);
  // Another tab's run.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== spaced(CLEANUP_KEY)) return;
    last = read();
    listener();
  };
  globalThis.addEventListener?.("storage", onStorage);
  return () => {
    listeners.delete(listener);
    globalThis.removeEventListener?.("storage", onStorage);
  };
}

export type CleanupState = Pick<State, "me" | "chats" | "messages" | "settings">;

// The files that stay whatever their age: starred messages' media, Message yourself, and chat-theme photos. A message this
// screen hasn't loaded is known by the note each file got when it was shown (lib/media-cache.ts, MediaOwner.s).
export function keptFiles(state: CleanupState, owners: Record<string, { c: string; s?: 1 }>): Set<string> {
  const keep = new Set<string>();
  const self = new Set(state.chats.filter((c) => c.kind === "direct" && c.memberIds.every((id) => id === state.me.id)).map((c) => c.id));
  for (const [chatId, list] of Object.entries(state.messages)) {
    for (const m of list) if (m.starred || self.has(chatId)) for (const id of mediaIdsOf(m)) keep.add(id);
  }
  for (const [id, o] of Object.entries(owners)) if (o.s || self.has(o.c)) keep.add(id);
  for (const w of [...state.settings.wallpaperPhotos, ...state.chats.map((c) => c.wallpaper)]) {
    const id = /^photo:([A-Za-z0-9_-]{8,64})$/.exec(w ?? "")?.[1];
    if (id) keep.add(id);
  }
  return keep;
}

// Takes the old media off this device now and says what went.
export async function cleanUp(state: CleanupState, choice: MediaCleanup, now = Date.now()): Promise<CleanupRun> {
  if (choice === "off") return { at: now, choice, freed: 0, files: 0 };
  const cutoff = now - CLEANUP_DAYS[choice] * DAY;
  const [files, owners] = await Promise.all([readDevice(true), mediaOwners()]);
  const keep = keptFiles(state, owners);
  // A part kept before this device noted when (no time) has no known age, so it stays.
  const old = [...files].filter(([id, f]) => f.at > 0 && Math.max(f.at, openedAt(id)) < cutoff && !keep.has(id)).map(([id]) => id);
  let gone: string[] = [];
  let freed = 0;
  if (old.length) {
    const messageOf = new Map<string, Id>();
    const chatOf = new Map<string, Id>();
    for (const [c, list] of Object.entries(state.messages)) for (const m of list) for (const id of mediaIdsOf(m)) (messageOf.set(id, m.id), chatOf.set(id, c));
    // Only what the server keeps from now on goes (lib/media-room.ts), so nothing is lost by it. What isn't from a chat it always has.
    const ok = await (await import("./media-room")).mayGo(old.map((id) => ({ id, chatId: chatOf.get(id) ?? owners[id]?.c ?? "" })));
    gone = old.filter((id) => ok.has(id));
    freed = await dropFromDevice(gone);
    // As with Manage storage, a message whose file went doesn't load it again by itself until it is tapped.
    markFreed([...new Set(gone.map((id) => messageOf.get(id) ?? owners[id]?.m).filter((m): m is string => !!m))]);
  }
  const run = { at: now, choice, freed, files: gone.length };
  save(run);
  return run;
}

// Runs when it is due: never run here, the choice changed since, or the last run was a day ago. Null when not due.
export async function cleanUpIfDue(state: CleanupState, choice: MediaCleanup, now = Date.now()): Promise<CleanupRun | null> {
  if (choice === "off") return null;
  const was = lastCleanup();
  if (was && was.choice === choice && now - was.at < EVERY) return null;
  // Marked as run before it starts, so another tab opening now doesn't run it as well.
  save({ at: now, choice, freed: 0, files: 0 });
  return cleanUp(state, choice, now);
}
