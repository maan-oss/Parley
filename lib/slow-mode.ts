// Slow mode in a group: how long each member waits between their messages. The server enforces it (lib/server/engine.ts)
// and the browser shows the choices and the countdown, so the rules live here, with no imports.

// The waits an admin can choose, in seconds. 0 is off.
export const SLOW_STEPS = [0, 10, 30, 60, 300, 900, 3600] as const;

// The wait a chat's stored value means: an unknown number is off, so a bad value can't hold anyone back.
export function slowStep(seconds: unknown): number {
  const n = Number(seconds);
  return (SLOW_STEPS as readonly number[]).includes(n) ? n : 0;
}

// Milliseconds still to wait after a member's last message, at `now`. Zero when they may send.
export function slowWaitMs(lastSentAt: number | null | undefined, seconds: number, now: number): number {
  if (!lastSentAt || seconds <= 0) return 0;
  return Math.max(0, lastSentAt + seconds * 1000 - now);
}

// A wait as m:ss (or h:mm:ss), for the countdown. Digits only, so it reads the same in every language.
export function formatWait(ms: number): string {
  const total = Math.ceil(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}
