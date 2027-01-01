import { inFolder } from "./folders";
import { SINGLE_EMOJI } from "./status";
import type { Chat, ChatFolder, FocusTime, Settings } from "./types";

// Focus times (Parley Plus): hours of the week when one folder is the only one that can alert. The server keeps its push alerts
// to it, and each open Parley its own sounds; messages still arrive, calls still ring, and nothing is hidden. The hours are on
// the clock of `focusZone`, the time zone of the device they were last set or opened on.
export const MAX_FOCUS_TIMES = 10;

const MINUTES = 24 * 60;
const minuteOk = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) < MINUTES;

/** The focus times as they arrive from a device: each known field and nothing else, or null when any of it isn't right. */
export function cleanFocusTimes(raw: unknown): FocusTime[] | null {
  if (!Array.isArray(raw) || raw.length > MAX_FOCUS_TIMES) return null;
  const out: FocusTime[] = [];
  for (const r of raw as Partial<FocusTime>[]) {
    if (!r || typeof r !== "object") return null;
    if (typeof r.id !== "string" || !r.id || r.id.length > 64 || typeof r.folderId !== "string" || !r.folderId || r.folderId.length > 64) return null;
    if (!minuteOk(r.from) || !minuteOk(r.to) || r.from === r.to) return null;
    if (!Array.isArray(r.days) || !r.days.length || r.days.length > 7 || new Set(r.days).size !== r.days.length || !r.days.every((d) => Number.isInteger(d) && d >= 0 && d <= 6)) return null;
    if (out.some((f) => f.id === r.id)) return null;
    out.push({ id: r.id, folderId: r.folderId, days: [...r.days].sort((a, b) => a - b), from: r.from, to: r.to, ...(r.off === true ? { off: true } : {}) });
  }
  return out;
}

const clocks = new Map<string, Intl.DateTimeFormat>();
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** A time zone this server or browser knows. */
export function zoneOk(zone: unknown): zone is string {
  if (typeof zone !== "string" || !zone || zone.length > 64) return false;
  if (clocks.has(zone)) return true;
  try {
    const f = new Intl.DateTimeFormat("en-US", { timeZone: zone, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    if (clocks.size < 600) clocks.set(zone, f);
    return true;
  } catch {
    return false;
  }
}

/** The day of the week (0 is Sunday) and the minutes after midnight, in a zone; the device's own without one. */
export function clockIn(zone: string | undefined, now: number): { day: number; minute: number } {
  if (!zoneOk(zone)) {
    const d = new Date(now);
    return { day: d.getDay(), minute: d.getHours() * 60 + d.getMinutes() };
  }
  const at: Record<string, string> = {};
  for (const p of (clocks.get(zone) ?? new Intl.DateTimeFormat("en-US", { timeZone: zone, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })).formatToParts(now)) at[p.type] = p.value;
  return { day: DAYS.indexOf(at.weekday), minute: Number(at.hour) * 60 + Number(at.minute) };
}

/** How many minutes of a focus time are left, or 0 when it isn't running. One that runs over midnight belongs to the day it began. */
export function focusLeft(f: FocusTime, at: { day: number; minute: number }): number {
  if (f.off) return 0;
  const on = (d: number) => f.days.includes(d);
  if (f.from < f.to) return on(at.day) && at.minute >= f.from && at.minute < f.to ? f.to - at.minute : 0;
  if (on(at.day) && at.minute >= f.from) return MINUTES - at.minute + f.to;
  return on((at.day + 6) % 7) && at.minute < f.to ? f.to - at.minute : 0;
}

type Held = Pick<Settings, "focusTimes" | "focusZone" | "focusPaused">;
export type Running = { time: FocusTime; folder: ChatFolder; until: number };

/** The focus times running now, the one that lasts longest first. None while they are ended for now (`focusPaused`). */
export function focusRunning(s: Held, folders: readonly ChatFolder[] | undefined, now: number): Running[] {
  if (!s.focusTimes?.length || !folders?.length || (s.focusPaused ?? 0) > now) return [];
  const at = clockIn(s.focusZone, now);
  const out: Running[] = [];
  for (const time of s.focusTimes) {
    const left = focusLeft(time, at);
    const folder = left ? folders.find((f) => f.id === time.folderId) : undefined;
    if (folder) out.push({ time, folder, until: (Math.floor(now / 60_000) + left) * 60_000 });
  }
  return out.sort((a, b) => b.until - a.until);
}

/** Whether a focus time keeps this chat quiet now: one is running, and the chat is in none of the folders it lets through. */
export function focusQuiets(s: Held, folders: readonly ChatFolder[] | undefined, chat: Pick<Chat, "id" | "kind" | "unread" | "mutedUntil">, now: number): boolean {
  const running = focusRunning(s, folders, now);
  return running.length > 0 && !running.some((r) => inFolder(r.folder, chat, now));
}

// ----- The reactions over a held message (Parley Plus): the person's own six. -----

export const REACTION_PICKS = 6;
export function reactionPicksOk(v: unknown): v is string[] {
  return Array.isArray(v) && v.length === REACTION_PICKS && new Set(v).size === v.length && v.every((e) => typeof e === "string" && e.length <= 32 && SINGLE_EMOJI.test(e));
}
