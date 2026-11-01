"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";
import { Send } from "./glyphs";
import { cn } from "@/lib/cn";
import type { Meta } from "@/lib/types";
import { Button, Sheet } from "./ui";
import { useI18n } from "./i18n";
import { DateTimeCard } from "./schedule";
import { AlarmClock } from "lucide-react";
import { EVENT_REMINDERS, beforeLabel } from "@/lib/events";

// The sheet that sends an event from the composer. Kept apart from the other pickers, so the date and time picker
// (schedule.tsx) loads with the composer, not with every screen that opens a sheet.

// A group event: what it is, the day and time it starts (the same date and time card as Schedule message, in the
// device's own formats), and where (optional). The time is this device's, which is the time the people in the group see.
const HOUR = 3_600_000;
// The server takes an event up to two years ahead (checkEvent in lib/server/engine.ts); the calendar stops a day short.
const EVENT_AHEAD = 2 * 365 * 24 * HOUR - 24 * HOUR;

export function EventSheet({ open, onClose, onCreate }: { open: boolean; onClose: () => void; onCreate: (meta: Meta) => void }) {
  const { t } = useI18n();
  return (
    <Sheet open={open} onClose={onClose} title={t("thread.event.new")}>
      <EventForm
        onSend={(meta) => {
          onCreate(meta);
          onClose();
        }}
      />
    </Sheet>
  );
}

// Mounted as the sheet opens, so each new event starts from now: the next whole hour at least half an hour away.
function EventForm({ onSend }: { onSend: (meta: Meta) => void }) {
  const { t } = useI18n();
  const [opened] = useState(() => Date.now());
  const [title, setTitle] = useState("");
  const [place, setPlace] = useState("");
  const [at, setAt] = useState(() => Math.ceil((opened + HOUR / 2) / HOUR) * HOUR);
  // The reminder for everyone who answers Going, in minutes before it starts, or null for none. An hour before by default.
  const [remind, setRemind] = useState<number | null>(60);
  const past = at < opened;
  const valid = title.trim().length > 0 && !past;
  const send = () => {
    if (!valid) return;
    onSend({ title: title.trim(), startsAt: at, ...(place.trim() ? { place: place.trim() } : {}), ...(remind !== null ? { remind } : {}) });
  };
  const choices: { value: number | null; label: string }[] = [{ value: null, label: t("thread.event.remind.none") }, ...EVENT_REMINDERS.map((m) => ({ value: m, label: beforeLabel(m, t) }))];
  return (
    <div className="flex min-h-full flex-col">
      <div className="flex flex-col gap-3 px-5 pb-4 md:px-6">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t("thread.event.title")}
          aria-label={t("thread.event.title")}
          maxLength={120}
          className="glass h-12 rounded-2xl px-4 text-[15.5px] outline-none placeholder:text-muted-foreground"
        />
        <DateTimeCard value={at} min={opened} max={opened + EVENT_AHEAD} onChange={setAt} />
        <label className="glass flex h-12 items-center gap-3 rounded-2xl ps-4 pe-4">
          <MapPin size={18} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
          <input
            value={place}
            onChange={(e) => setPlace(e.target.value)}
            placeholder={t("thread.event.place")}
            aria-label={t("thread.event.place")}
            maxLength={120}
            className="min-w-0 flex-1 bg-transparent text-[15.5px] outline-none placeholder:text-muted-foreground"
          />
        </label>
        {/* A reminder for everyone going: a row of choices, the picked one in metal. */}
        <div className="glass rounded-[22px] px-4 pt-3 pb-3.5">
          <p id="event-remind" className="flex items-center gap-2 text-[15px]">
            <AlarmClock size={17} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
            {t("thread.event.remind.form")}
          </p>
          <div role="radiogroup" aria-labelledby="event-remind" className="no-scrollbar -mx-4 mt-2.5 flex gap-2 overflow-x-auto px-4">
            {choices.map((c) => {
              const on = remind === c.value;
              return (
                <button
                  key={String(c.value)}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setRemind(c.value)}
                  className={cn("h-9 shrink-0 rounded-full px-3.5 text-[13.5px] font-medium transition-[background-color,color] duration-150", on ? "metal" : "bg-foreground/[0.06] text-foreground/80 hover:bg-foreground/[0.09]")}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
          <p className="mt-2.5 text-[12.5px] leading-snug text-muted-foreground">{t("thread.event.remind.formHint")}</p>
        </div>
      </div>
      <div className="sticky bottom-0 mt-auto flex flex-col gap-2 border-t border-foreground/[0.06] bg-[color-mix(in_oklab,var(--card)_86%,transparent)] px-5 pt-3 pb-4 backdrop-blur-xl md:px-6">
        {past && (
          <p role="alert" className="text-center text-[12.5px] leading-snug text-(--danger)">
            {t("thread.event.past")}
          </p>
        )}
        <Button
          className="w-full"
          disabled={!valid}
          onClick={(e) => {
            // The sheet turns into the event card in the chat (lib/send-flight.ts).
            e.currentTarget.closest("[role=dialog]")?.setAttribute("data-flight-morph", "");
            send();
          }}
        >
          <Send size={16} className="rtl:-scale-x-100" /> {t("thread.event.send")}
        </Button>
      </div>
    </div>
  );
}

// The chats something can be sent on to: open ones you can write in, leaving out archived and (until opened) locked chats,
// message requests and groups still on their safety card (lib/requests.ts), newest first.
