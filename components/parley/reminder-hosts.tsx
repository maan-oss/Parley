"use client";

import { lazyPart } from "./lazy";
import { useApp } from "./provider";
import { useReminderSync } from "./reminder-sync";
import type { Reminder } from "@/lib/types";

const NO_REMINDERS: Reminder[] = [];

// The cards for reminders that come due (a call back, a message to come back to), loaded only once there is a reminder to
// watch: most people have none, and every signed-in page would otherwise download them first.
const CallbackReminders = lazyPart(() => import("./call-reminder-cards").then((m) => m.CallbackReminders));
const DueReminders = lazyPart(() => import("./reminder-cards").then((m) => m.DueReminders));

export function ReminderHosts() {
  const { state } = useApp();
  // Opened and published here, on every page, so a reminder shows wherever it is read as soon as it is set.
  useReminderSync(state.reminders ?? NO_REMINDERS);
  return (
    <>
      {state.callbacks.length > 0 && <CallbackReminders />}
      {(state.reminders?.length ?? 0) > 0 && <DueReminders />}
    </>
  );
}
