// How long a saved item lasts under a timer setting. The same timers apply to messages (disappearing) and to call logs
// (Settings → Chats → Call history). Off keeps the item until it's deleted. This module imports nothing, so the
// retention checks in e2e/call-log-keep.mjs can load it directly.
const DAY = 24 * 60 * 60 * 1000;

export const TIMER_MS: Record<string, number> = { "24h": DAY, "7d": 7 * DAY, "90d": 90 * DAY };

// The parts of a message the timer looks at.
interface Timed {
  kind: string;
  createdAt: number;
  starred?: boolean;
  meta?: { startsAt?: number; eventEnds?: number; allDay?: boolean; repeat?: string; keep?: boolean };
}

// The longest the server keeps an event past its chat's timer: a date can be set two years ahead, and it can't read which.
const EVENT_KEEP = 2 * 365 * DAY;

// Whether a message is past its chat's timer. A starred one stays; so does an event until it is over (one that repeats, until it
// is deleted), as a date agreed on is no use gone before it comes, and an entry of who owes who (meta.keep). The server, which can't open an event, keeps it its two years.
export function outlived(m: Timed, ttl: number, now: number): boolean {
  if (m.starred || m.meta?.keep || now - m.createdAt < ttl) return false;
  if (m.kind !== "event") return true;
  const { startsAt, eventEnds, allDay, repeat } = m.meta ?? {};
  if (startsAt === undefined) return now - m.createdAt >= EVENT_KEEP + ttl;
  return !repeat && now >= Math.max(eventEnds ?? 0, startsAt + (allDay ? DAY : DAY / 24));
}

// The call logs still kept under a call-history setting at time `now`.
export function keptCallLogs<T extends { at: number }>(calls: T[], callLogKeep: string | undefined, now: number): T[] {
  const ttl = callLogKeep && callLogKeep !== "off" ? TIMER_MS[callLogKeep] : undefined;
  return ttl ? calls.filter((c) => now - c.at < ttl) : calls;
}
