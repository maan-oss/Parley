// The days on which both people in a chat wrote, in a row (native/android data/Streaks.kt, step for step the same). Worked out in
// this browser from the messages it already has: nothing is asked of the server and nothing about it is sent.
export interface Streak {
  // Days in a row, counting only days both wrote.
  days: number;
  // Yesterday was missed and neither day is lost yet: writing today keeps it.
  frozen: boolean;
  // Both have written today.
  today: boolean;
  // The longest it has been in this chat.
  best: number;
  // This week, Monday first: "y" both wrote, "f" a missed day that was let go, "-" missed, "." still to come or before it began.
  week: string;
}

// Shown from this many days on: two people who wrote yesterday and today aren't a streak yet.
export const STREAK_FROM = 3;
// A plant is grown in this many days; after it, the next one begins.
export const PLANT_DAYS = 21;
const REST = 7;

// Back from `last` (a day both wrote): each missed day between two written ones is let go if it is a week clear of the last.
function runFrom(days: ReadonlySet<number>, last: number) {
  let d = last;
  let count = 0;
  let start = last;
  let let0 = Infinity;
  const frozen: number[] = [];
  for (;;) {
    if (days.has(d)) {
      count++;
      start = d--;
    } else if (days.has(d - 1) && let0 - d >= REST) {
      frozen.push(d);
      let0 = d--;
    } else return { start, count, frozen };
  }
}

export function streakOf(days: ReadonlySet<number>, today: number): Streak {
  const wrote = days.has(today);
  // Today not written yet isn't missed yet.
  const last = wrote ? today : days.has(today - 1) ? today - 1 : days.has(today - 2) ? today - 2 : null;
  let run = last === null ? null : runFrom(days, last);
  const cold = last === today - 2;
  // A day was let go less than a week before this one: it can't be let go too.
  if (cold && run?.frozen.some((d) => today - 1 - d < REST)) run = null;
  let best = run?.count ?? 0;
  const left = new Set(days);
  while (left.size) {
    const r = runFrom(days, Math.max(...left));
    best = Math.max(best, r.count);
    for (const d of left) if (d >= r.start) left.delete(d);
  }
  const monday = today - ((((today + 3) % 7) + 7) % 7);
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = monday + i;
    if (days.has(d)) return "y";
    if (!run || d < run.start || d >= today) return ".";
    return run.frozen.includes(d) || (cold && d === today - 1) ? "f" : "-";
  }).join("");
  return { days: run?.count ?? 0, frozen: !!run && cold, today: wrote, best, week };
}

// A moment as the number of its day on this device's calendar.
export function dayNumber(ms: number): number {
  const d = new Date(ms);
  return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);
}

export function streakIn(messages: readonly { senderId: string; createdAt: number; kind: string }[], me: string, now: number): Streak {
  const mine = new Set<number>();
  const theirs = new Set<number>();
  for (const m of messages) if (m.kind !== "system" && m.senderId) (m.senderId === me ? mine : theirs).add(dayNumber(m.createdAt));
  return streakOf(new Set([...mine].filter((d) => theirs.has(d))), dayNumber(now));
}
