"use client";

import { useEffect, useState } from "react";
import { openWith } from "@/lib/e2e/secret";
import type { Reminder } from "@/lib/types";
import { openedContent, publishReminders, readContent } from "./reminder-store";

// Opening the person's reminders on this device, apart from the cards that show them when due (reminder-cards.tsx): every
// screen that shows a reminder (a message's bell, a call link's details) reads what this publishes, so it runs on every signed-in
// page (reminder-hosts.tsx), while the cards load only once there is a reminder.

// The account's vault (lib/import/vault.ts) holds the key reminders are sealed with. It loads only once there is a reminder
// to open, so the first screen doesn't carry it.
const vault = () => import("@/lib/import/vault");

// Opens the reminders the person's copy holds, as they change. Called once, in the app's layout (ReminderHosts).
export function useReminderSync(reminders: Reminder[]) {
  const [keyed, setKeyed] = useState(0);
  const any = reminders.length > 0;
  // A device that gets the vault key later opens what it couldn't before.
  useEffect(() => {
    if (!any) return;
    let off: (() => void) | undefined;
    let alive = true;
    void vault().then((m) => {
      if (alive) off = m.onVaultKey(() => setKeyed((n) => n + 1));
    });
    return () => {
      alive = false;
      off?.();
    };
  }, [any]);
  useEffect(() => {
    let alive = true;
    const run = async () => {
      const waiting = reminders.filter((r) => !openedContent.get(r.cipher));
      if (waiting.length) {
        const key = await vault()
          .then((m) => m.accountKey(false))
          .catch(() => null);
        for (const r of waiting) openedContent.set(r.cipher, key ? readContent(await openWith(key, r.cipher)) : null);
      }
      if (alive) publishReminders(reminders);
    };
    void run();
    return () => {
      alive = false;
    };
  }, [reminders, keyed]);
}
