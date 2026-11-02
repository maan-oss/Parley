// How fast a file is going up or down, and about how long is left, for the bubble's "1.2 GB of 3.4 GB · 4 min left". The
// rate is measured over the last few seconds, so a slow patch shows soon, and smoothed, so the time left doesn't jump
// about from one part to the next. Nothing is said until a second and a half of it has been seen.

export interface TimeLeft {
  unit: "second" | "minute" | "hour";
  count: number;
}

const WINDOW_MS = 8000;
const FIRST_MS = 1500;

export interface RateMeter {
  // Bytes done so far and in all. Returns the seconds left at the recent rate, or null while it isn't known yet.
  note(done: number, total: number, now?: number): number | null;
  // Forgets what it has seen: a pause or a lost network starts the measure again, so the time isn't taken from before.
  reset(): void;
}

export function rateMeter(): RateMeter {
  let samples: { at: number; bytes: number }[] = [];
  let rate: number | null = null;
  return {
    note(done, total, now = performance.now()) {
      samples.push({ at: now, bytes: done });
      while (samples.length > 2 && now - samples[0].at > WINDOW_MS) samples.shift();
      const first = samples[0];
      const span = (now - first.at) / 1000;
      if (span * 1000 >= FIRST_MS && done > first.bytes) {
        const seen = (done - first.bytes) / span;
        rate = rate === null ? seen : rate * 0.7 + seen * 0.3;
      }
      if (!rate) return null;
      return Math.max(0, (total - done) / rate);
    },
    reset() {
      samples = [];
      rate = null;
    },
  };
}

// The seconds left as the bubble says them: in steps of five seconds under a minute, whole minutes under an hour, and
// hours after that.
export function timeLeftOf(seconds: number): TimeLeft {
  if (seconds < 60) return { unit: "second", count: Math.min(55, Math.max(5, Math.ceil(seconds / 5) * 5)) };
  if (seconds < 3600) return { unit: "minute", count: Math.ceil(seconds / 60) };
  return { unit: "hour", count: Math.max(1, Math.round(seconds / 3600)) };
}
