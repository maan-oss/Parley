"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { eventStart } from "@/lib/events";
import { openedReminders, subscribeReminders, type OpenedReminder } from "./reminder-store";
import { useApp } from "./provider";
import { useI18n } from "./i18n";

const MIN = 60_000;
const NONE: OpenedReminder[] = [];

// An event moved to another day or time takes this person's reminder for it along: it stays as long before as it was. One whose new
// time has gone is taken away, as it would otherwise come at the old one. (EventCard.kt followEvents is the app's.)
export function FollowEvents() {
  const { state, act } = useApp();
  const { t, format } = useI18n();
  const all = useSyncExternalStore(subscribeReminders, openedReminders, () => NONE);
  const moving = useRef(new Set<string>());
  useEffect(() => {
    const now = Date.now();
    for (const r of all) {
      if (r.content.kind !== "event" || r.at < now) continue;
      const m = state.messages[r.content.chatId]?.find((x) => x.id === r.content.messageId);
      if (!m || m.deleted || m.meta.startsAt === undefined) continue;
      const before = r.content.before ?? 0;
      const start = r.at + before * MIN;
      if (eventStart(m.meta, start - 1) === start) continue;
      const mark = `${r.id}:${m.meta.startsAt}:${m.meta.repeat ?? ""}`;
      if (moving.current.has(mark)) continue;
      moving.current.add(mark);
      // (reminders.tsx, which seals one, carries the date pickers: it is fetched only when one has to move.)
      void import("./reminders").then(async (all) => {
        if ((await all.remindEvent(act, state, t, format, m, before, r, r.content.auto)) === "past") act({ type: "unremind", id: r.id });
      });
    }
  }, [all, state, act, t, format]);
  return null;
}

