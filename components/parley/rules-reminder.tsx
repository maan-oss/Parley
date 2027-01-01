"use client";

import { useSyncExternalStore } from "react";
import { X } from "lucide-react";
import { useI18n } from "./i18n";
import { IconButton } from "./ui";

// What breaking the terms can mean, said again every ninety days: India's rules for services like this ask for it at least once
// every three months (IT Rules 2021, rule 3(1)(c), as amended in February 2026). The first time here only starts the clock:
// the terms were just agreed to. The Android app keeps its own (ChatsScreen.kt RulesReminder).
const KEY = "parley-rules-at";
const EVERY_MS = 90 * 86_400_000;
let due: boolean | null = null;
const listeners = new Set<() => void>();

function readDue(): boolean {
  if (due !== null) return due;
  try {
    const at = Number(localStorage.getItem(KEY));
    if (!at) localStorage.setItem(KEY, String(Date.now()));
    due = !!at && Date.now() - at > EVERY_MS;
  } catch {
    due = false;
  }
  return due;
}
function seen() {
  due = false;
  try {
    localStorage.setItem(KEY, String(Date.now()));
  } catch {
    // Not kept: it is said again the next time.
  }
  for (const l of listeners) l();
}
const watch = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function RulesReminder() {
  const { t } = useI18n();
  const shown = useSyncExternalStore(watch, readDue, () => false);
  if (!shown) return null;
  return (
    <div role="status" data-rules-reminder className="menu-surface pointer-events-auto flex w-full max-w-[420px] items-center gap-2 rounded-[20px] py-2.5 ps-4 pe-1.5 text-[13.5px] leading-snug [animation:enter-rise_320ms_var(--ease-out)_both]">
      <span className="min-w-0 flex-1">
        {t("chats.rules.reminder")}{" "}
        <a href="/terms" onClick={seen} className="font-semibold underline underline-offset-2">
          {t("settings.help.terms")}
        </a>
      </span>
      <IconButton label={t("common.close")} icon={X} size="sm" tone="ghost" iconSize={15} onClick={seen} />
    </div>
  );
}
