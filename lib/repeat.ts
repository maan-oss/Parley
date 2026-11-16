// Repeating scheduled messages: a message booked to go every day, week, month or year. The server can't seal a message, so
// the device that booked it seals the next few times ahead (SERIES_AHEAD) and tops the series up whenever Parley is open on
// it (components/parley/repeat-send.ts). The times are worked out on that device, in its own time zone, so "every day at
// 9:00" stays at 9:00 across a change to or from summer time.

export const REPEATS = ["daily", "weekly", "monthly", "yearly"] as const;
export type Repeat = (typeof REPEATS)[number];

export function isRepeat(value: unknown): value is Repeat {
  return typeof value === "string" && (REPEATS as readonly string[]).includes(value);
}

// How many times of a series are sealed and waiting at once. The device that booked it needs to open Parley once within
// that many times to keep it going: two weeks for a daily message, two months for a weekly one.
export const SERIES_AHEAD: Record<Repeat, number> = { daily: 14, weekly: 8, monthly: 6, yearly: 3 };

// The most repeating messages one person can have.
export const MAX_SERIES = 10;

// The n-th time of a series (0 is the first), in this device's time zone: the same time of day, on the same weekday for a
// weekly one, on the same day of the month for a monthly one (the month's last day when it is shorter: the 31st goes on
// the 30th in April), and on the same date for a yearly one (29 February goes on the 28th in other years).
export function occurrence(anchor: number, rule: Repeat, n: number): number {
  const a = new Date(anchor);
  if (rule === "daily" || rule === "weekly") {
    const d = new Date(anchor);
    d.setDate(a.getDate() + n * (rule === "daily" ? 1 : 7));
    return d.getTime();
  }
  const months = rule === "monthly" ? n : 12 * n;
  const year = a.getFullYear() + Math.floor((a.getMonth() + months) / 12);
  const month = (a.getMonth() + months) % 12;
  const last = new Date(year, month + 1, 0).getDate();
  return new Date(year, month, Math.min(a.getDate(), last), a.getHours(), a.getMinutes(), a.getSeconds(), a.getMilliseconds()).getTime();
}

// The first time of a series after `after`, with its number. Times already past are skipped (the device that keeps it
// was away), not sent late.
export function nextAfter(anchor: number, rule: Repeat, after: number): { n: number; at: number } {
  // A first guess from the longest a step can be (so it never lands past the answer), then forward until it is past `after`.
  const step = rule === "daily" ? 86_400_000 : rule === "weekly" ? 7 * 86_400_000 : rule === "monthly" ? 31 * 86_400_000 : 366 * 86_400_000;
  let n = Math.max(0, Math.floor((after - anchor) / step) - 1);
  let at = occurrence(anchor, rule, n);
  while (at <= after) {
    n += 1;
    at = occurrence(anchor, rule, n);
  }
  return { n, at };
}
