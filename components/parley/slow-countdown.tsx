"use client";

import { useEffect } from "react";
import { useI18n } from "./i18n";
import { useNow } from "./ui";
import { formatWait, slowWaitMs } from "@/lib/slow-mode";

// Slow mode's countdown above the box: how long until this person may send in the group again. It ticks on its own, so
// the composer doesn't redraw each second. Nothing shows once the wait is over. `onWaiting` hears only when the wait starts
// or ends, so the composer can hold a send back while it runs.
export function SlowCountdown({ lastAt, seconds, onWaiting }: { lastAt: number; seconds: number; onWaiting: (waiting: boolean) => void }) {
  const { t } = useI18n();
  const now = useNow(1000);
  // Clamped to the step: a message sent since the last tick can't show more than the whole wait.
  const wait = now === null ? 0 : Math.min(seconds * 1000, slowWaitMs(lastAt, seconds, now));
  const waiting = wait > 0;
  useEffect(() => {
    onWaiting(waiting);
  }, [waiting, onWaiting]);
  // Leaving slow mode (or the chat) ends any wait the composer was holding.
  useEffect(() => () => onWaiting(false), [onWaiting]);
  if (!waiting) return null;
  return (
    <p className="mb-1.5 text-center text-[13px] font-medium tabular-nums text-muted-foreground">
      {t("thread.slowMode.on", { time: formatWait(wait) })}
    </p>
  );
}
