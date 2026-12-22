"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { useI18n } from "./i18n";

// The choices a person makes for an update as they share it, whichever composer it is in (text, photo, video, voice,
// collage): who gets it ("rule", their status privacy; "close", their close friends; or "group" or "channel", the members or
// followers named by `scope`), and whether it goes now or at a time they pick. The Updates screen holds them while a composer is open and lets them go when it closes, so the next update starts
// from the usual: to the status privacy, now. Kept apart from the composers so the list can hold them without loading those.

type ShareCircle = "rule" | "close" | "group" | "channel";

export interface ShareChoice {
  circle: ShareCircle;
  // For a group or a channel: its chat id or channel id, and its name as the sheet shows it. Null otherwise.
  scope: string | null;
  label: string | null;
  // When it is shared, or null for now. A group's or channel's update can't be booked, so this is null for one.
  at: number | null;
}

const USUAL: ShareChoice = { circle: "rule", scope: null, label: null, at: null };

interface ShareChoiceValue {
  choice: ShareChoice;
  setChoice: (next: Partial<ShareChoice>) => void;
}

// Who the next update opened is for, set by a screen that sends someone to the composer (a channel's page, Add story).
// It lapses, and closing the camera drops it, so an update made later is never shared there by surprise.
let nextChoice: Partial<ShareChoice> | null = null;
let nextUntil = 0;
export function shareNextWith(choice: Partial<ShareChoice> | null) {
  nextChoice = choice;
  nextUntil = Date.now() + 180_000;
}
function takeNext(): ShareChoice {
  const c = Date.now() < nextUntil ? { ...USUAL, ...nextChoice } : USUAL;
  nextChoice = null;
  return c;
}

const Ctx = createContext<ShareChoiceValue>({ choice: USUAL, setChoice: () => {} });

// `open`: whether a composer is open. When it closes, the choice goes back to the usual.
export function ShareChoiceProvider({ open, children }: { open: boolean; children: ReactNode }) {
  const [choice, set] = useState<ShareChoice>(USUAL);
  const [wasOpen, setWasOpen] = useState(open);
  if (wasOpen !== open) {
    setWasOpen(open);
    set(open ? takeNext() : USUAL);
  }
  const value = useMemo<ShareChoiceValue>(() => ({ choice, setChoice: (next) => set((c) => ({ ...c, ...next })) }), [choice]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useShareChoice(): ShareChoiceValue {
  return useContext(Ctx);
}

// Said on the window when this tab has booked, moved or cancelled an update for later, so My status reads its list again.
export const SCHEDULED_EVENT = "parley:status-scheduled";

const DAY = 86_400_000;
const dayFormats = new Map<string, Intl.DateTimeFormat>();
function dayFormat(locale: string, options: Intl.DateTimeFormatOptions) {
  const key = `${locale}|${JSON.stringify(options)}`;
  let f = dayFormats.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat(locale, options);
    dayFormats.set(key, f);
  }
  return f;
}
const startOfDay = (ts: number) => new Date(new Date(ts).setHours(0, 0, 0, 0)).getTime();

// When a booked update goes, in the person's words: "Today, 21:00", "Tomorrow, 09:00", "Thu 6 Nov, 18:30". `short`, for a chip
// in a composer's crowded foot: "21:00" today, "Thu 18:30" this week, "6 Nov 18:30" after that.
export function useScheduleWhen() {
  const { t, locale, format } = useI18n();
  return (at: number, now: number = Date.now(), short = false) => {
    const days = Math.round((startOfDay(at) - startOfDay(now)) / DAY);
    if (short) {
      if (days === 0) return format.clock(at);
      const day = dayFormat(locale, days < 7 ? { weekday: "short" } : { day: "numeric", month: "short" }).format(at);
      return t("status.schedule.shortWhen", { day, time: format.clock(at) });
    }
    const day = days === 0 ? t("calls.schedule.today") : days === 1 ? t("calls.schedule.tomorrow") : dayFormat(locale, { weekday: "short", day: "numeric", month: "short" }).format(at);
    return t("status.time.dayAt", { day, time: format.clock(at) });
  };
}
