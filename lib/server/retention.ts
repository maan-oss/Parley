// How long a saved item lasts under a timer setting. The same timers apply to messages (disappearing) and to call logs
// (Settings → Chats → Call history). Off keeps the item until it's deleted. This module imports nothing, so the
// retention checks in e2e/call-log-keep.mjs can load it directly.
const DAY = 24 * 60 * 60 * 1000;

export const TIMER_MS: Record<string, number> = { "24h": DAY, "7d": 7 * DAY, "90d": 90 * DAY };

// The call logs still kept under a call-history setting at time `now`.
export function keptCallLogs<T extends { at: number }>(calls: T[], callLogKeep: string | undefined, now: number): T[] {
  const ttl = callLogKeep && callLogKeep !== "off" ? TIMER_MS[callLogKeep] : undefined;
  return ttl ? calls.filter((c) => now - c.at < ttl) : calls;
}
