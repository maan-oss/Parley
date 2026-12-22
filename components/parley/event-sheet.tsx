"use client";

import { useState } from "react";
import { AnimatePresence } from "motion/react";
import { Clock3, MapPin, Pin, Repeat2, UserPlus } from "lucide-react";
import { Send } from "./glyphs";
import type { Meta } from "@/lib/types";
import { Unfold, Button, ChoiceRow, choiceChip, Sheet, Spinner, Switch } from "./ui";
import { VideoGlyph as Video } from "./call-glyphs";
import { newCallLink } from "@/app/actions";
import { linkUrl } from "./call-link-store";
import { useI18n } from "./i18n";
import { DateTimeCard } from "./schedule";
import { AlarmClock } from "lucide-react";
import { EVENT_REMINDERS, beforeLabel, deviceZone, type EventRepeat } from "@/lib/events";

// The sheet that sends an event from the composer. Kept apart from the other pickers, so the date and time picker
// (schedule.tsx) loads with the composer, not with every screen that opens a sheet.

// A group event: what it is, the day and time it starts (the same date and time card as Schedule message, in the
// device's own formats), and where (optional). The time is this device's, which is the time the people in the group see.
const HOUR = 3_600_000;
// The server takes an event up to two years ahead (checkEvent in lib/server/engine.ts); the calendar stops a day short.
const EVENT_AHEAD = 2 * 365 * 24 * HOUR - 24 * HOUR;

// Asks the open chat's composer to begin an event with a name and time filled in: { chatId, title, at }.
export const EVENT_DRAFT = "parley:event-draft";

export function EventSheet({ open, onClose, onCreate, draft }: { open: boolean; onClose: () => void; onCreate: (meta: Meta, pin: boolean) => void; draft?: { title: string; at: number } | null }) {
  const { t } = useI18n();
  return (
    <Sheet open={open} onClose={onClose} title={t("thread.event.new")}>
      <EventForm
        key={draft ? `${draft.at}:${draft.title}` : "new"}
        draft={draft ?? null}
        onSend={(meta, pin) => {
          onCreate(meta, pin);
          onClose();
        }}
      />
    </Sheet>
  );
}

// Mounted as the sheet opens, so each new event starts from now: the next whole hour at least half an hour away.
function EventForm({ onSend, draft }: { onSend: (meta: Meta, pin: boolean) => void; draft: { title: string; at: number } | null }) {
  const { t } = useI18n();
  const [opened] = useState(() => Date.now());
  const [title, setTitle] = useState(() => draft?.title ?? "");
  const [details, setDetails] = useState("");
  const [place, setPlace] = useState("");
  const [at, setAt] = useState(() => (draft && draft.at > opened ? draft.at : Math.ceil((opened + HOUR / 2) / HOUR) * HOUR));
  // An end of its own (off: an hour, as a calendar takes it). It moves with the start, keeping the length.
  const [hasEnd, setHasEnd] = useState(false);
  const [length, setLength] = useState(HOUR);
  const [repeat, setRepeat] = useState<EventRepeat | null>(null);
  const [guests, setGuests] = useState(false);
  const [callLink, setCallLink] = useState(false);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  // Kept at the top of the chat until it is over.
  const [pin, setPin] = useState(false);
  // The reminder for everyone who answers Going, in minutes before it starts, or null for none. An hour before by default.
  const [remind, setRemind] = useState<number | null>(60);
  const past = at < opened;
  const endsAt = at + length;
  const valid = title.trim().length > 0 && !past && length > 0 && !sending;
  const send = async () => {
    if (!valid) return;
    setFailed(false);
    let callUrl: string | undefined;
    if (callLink) {
      // A video call link that lasts until the event is over (for one that repeats, as long as a link can).
      setSending(true);
      const res = await newCallLink("video", false, repeat ? Date.now() + 2 * 365 * 24 * HOUR : endsAt);
      setSending(false);
      if (!res.ok) {
        setFailed(true);
        return;
      }
      callUrl = linkUrl(res.token);
    }
    const zone = deviceZone();
    onSend({
      title: title.trim(),
      startsAt: at,
      ...(hasEnd ? { eventEnds: endsAt } : {}),
      ...(details.trim() ? { details: details.trim() } : {}),
      ...(place.trim() ? { place: place.trim() } : {}),
      ...(repeat ? { repeat } : {}),
      ...(zone ? { tz: zone } : {}),
      ...(guests ? { guests: true } : {}),
      ...(callUrl ? { callUrl } : {}),
      ...(remind !== null ? { remind } : {}),
    }, pin);
  };
  const choices: { value: number | null; label: string }[] = [{ value: null, label: t("thread.event.remind.none") }, ...EVENT_REMINDERS.map((m) => ({ value: m, label: beforeLabel(m, t) }))];
  const repeats: { value: EventRepeat | null; label: string }[] = [
    { value: null, label: t("thread.event.repeat.none") },
    { value: "weekly", label: t("thread.event.repeat.weekly") },
    { value: "monthly", label: t("thread.event.repeat.monthly") },
  ];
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
        <textarea
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder={t("thread.event.details")}
          aria-label={t("thread.event.details")}
          maxLength={500}
          rows={2}
          className="glass min-h-12 resize-none rounded-2xl px-4 py-3 text-[15.5px] leading-snug outline-none [field-sizing:content] placeholder:text-muted-foreground"
        />
        <DateTimeCard value={at} min={opened} max={opened + EVENT_AHEAD} onChange={setAt} />
        <div className="glass flex flex-col rounded-[22px]">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <span className="flex items-center gap-2 text-[15px]">
              <Clock3 size={17} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
              {t("thread.event.ends")}
            </span>
            <Switch checked={hasEnd} onChange={setHasEnd} label={t("thread.event.ends")} />
          </div>
          <AnimatePresence initial={false}>
            {hasEnd && (
              <Unfold key="end" className="overflow-hidden">
                <div className="px-2 pb-2">
                  <DateTimeCard value={endsAt} min={at + 5 * 60_000} max={at + 14 * 24 * HOUR} onChange={(end) => setLength(Math.max(5 * 60_000, end - at))} />
                </div>
              </Unfold>
            )}
          </AnimatePresence>
        </div>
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
        <div className="glass rounded-[22px] px-4 pt-3 pb-3.5">
          <p id="event-repeat" className="flex items-center gap-2 text-[15px]">
            <Repeat2 size={17} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
            {t("thread.event.repeat.label")}
          </p>
          <ChoiceRow chosen={String(repeat)} labelledBy="event-repeat" className="mt-2.5">
            {repeats.map((c) => (
              <button key={String(c.value)} type="button" role="radio" aria-checked={repeat === c.value} data-pill-on={repeat === c.value ? "" : undefined} onClick={() => setRepeat(c.value)} className={choiceChip(repeat === c.value)}>
                {c.label}
              </button>
            ))}
          </ChoiceRow>
        </div>
        {/* A reminder for everyone going: a row of choices, the picked one in metal. */}
        <div className="glass rounded-[22px] px-4 pt-3 pb-3.5">
          <p id="event-remind" className="flex items-center gap-2 text-[15px]">
            <AlarmClock size={17} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
            {t("thread.event.remind.form")}
          </p>
          <ChoiceRow chosen={String(remind)} labelledBy="event-remind" className="mt-2.5">
            {choices.map((c) => (
              <button key={String(c.value)} type="button" role="radio" aria-checked={remind === c.value} data-pill-on={remind === c.value ? "" : undefined} onClick={() => setRemind(c.value)} className={choiceChip(remind === c.value)}>
                {c.label}
              </button>
            ))}
          </ChoiceRow>
        </div>
        <div className="glass flex flex-col rounded-[22px]">
          <div className="flex items-center justify-between gap-3 border-b border-foreground/[0.07] px-4 py-3">
            <span className="flex items-center gap-2 text-[15px]">
              <UserPlus size={17} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
              {t("thread.event.allowGuests")}
            </span>
            <Switch checked={guests} onChange={setGuests} label={t("thread.event.allowGuests")} />
          </div>
          <div className="flex items-center justify-between gap-3 border-b border-foreground/[0.07] px-4 py-3">
            <span className="flex items-center gap-2 text-[15px]">
              <Pin size={17} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
              {t("thread.event.pin")}
            </span>
            <Switch checked={pin} onChange={setPin} label={t("thread.event.pin")} />
          </div>
          <div className="flex flex-col px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-[15px]">
                <Video size={17} aria-hidden className="shrink-0 text-muted-foreground" />
                {t("thread.event.callLink")}
              </span>
              <Switch checked={callLink} onChange={setCallLink} label={t("thread.event.callLink")} />
            </div>
          </div>
        </div>
      </div>
      <div className="sheet-bar flex flex-col gap-2">
        {(past || failed) && (
          <p role="alert" className="text-center text-[12.5px] leading-snug text-(--danger)">
            {failed ? t("thread.event.callLinkFailed") : t("thread.event.past")}
          </p>
        )}
        <Button
          className="w-full"
          disabled={!valid}
          onClick={(e) => {
            // The sheet turns into the event card in the chat (lib/send-flight.ts).
            e.currentTarget.closest("[role=dialog]")?.setAttribute("data-flight-morph", "");
            void send();
          }}
        >
          {sending ? <Spinner size={16} /> : <Send size={16} className="rtl:-scale-x-100" />} {t("thread.event.send")}
        </Button>
      </div>
    </div>
  );
}

// The chats something can be sent on to: open ones you can write in, leaving out archived and (until opened) locked chats,
// message requests and groups still on their safety card (lib/requests.ts), newest first.
