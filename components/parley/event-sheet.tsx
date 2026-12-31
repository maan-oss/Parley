"use client";

import { useState } from "react";
import { AnimatePresence } from "motion/react";
import { Clock3, MapPin, Pin, Repeat2, Sun, UserPlus } from "lucide-react";
import { Send } from "./glyphs";
import type { Id, Message, Meta } from "@/lib/types";
import { cn } from "@/lib/cn";
import { eventDetails } from "@/lib/event-details";
import { useApp } from "./provider";
import { repeatLabel, useEventReminder } from "./reminders";
import { Avatar, Unfold, Button, ChoiceRow, choiceChip, Sheet, Spinner, Switch } from "./ui";
import { VideoGlyph as Video } from "./call-glyphs";
import { newCallLink, openDirect } from "@/app/actions";
import { answered } from "@/lib/i18n/errors";
import { linkUrl } from "./call-link-store";
import { useI18n } from "./i18n";
import { DateTimeCard } from "./schedule";
import { AlarmClock } from "lucide-react";
import { DAY_REMINDERS, EVENT_REMINDERS, beforeLabel, deviceZone, eventLength, eventStart, type EventRepeat } from "@/lib/events";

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

// The same form from the calendar (calendar.tsx): it asks whose calendar the event goes on, from a row of faces, unless it is one
// chat's already; or, given `edit`, changes an event this person made (its answers stay, under the key they are sealed with).
export function DatedEventSheet({ open, onClose, at, edit, chatId }: { open: boolean; onClose: () => void; at: number; edit?: Message; chatId?: Id }) {
  const { t } = useI18n();
  const { act, send, sync, state, toast } = useApp();
  const { errorText } = useI18n();
  const remindEvent = useEventReminder();
  // Their own, until someone is picked: the form never waits for an answer it didn't ask for aloud.
  const [picked, setPicked] = useState<Id>(ME);
  const to = chatId ?? picked;
  return (
    <Sheet open={open} onClose={onClose} title={t(edit ? "chats.calendar.edit" : "thread.event.new")}>
      {!edit && !chatId && <WithWho chosen={picked} onPick={setPicked} />}
      <EventForm
        key={edit?.id ?? at}
        draft={at ? { title: "", at } : null}
        edit={edit}
        dated
        ready={!!edit || !!to}
        onSend={async (meta) => {
          if (edit) {
            act({ type: "edit", messageId: edit.id, body: "", event: eventDetails(meta) });
            toast(t("chats.calendar.changed"));
            return onClose();
          }
          let chat = to === ME ? state.chats.find((c) => c.kind === "direct" && c.memberIds.every((id) => id === state.me.id))?.id : to;
          if (!chat) {
            const res = await answered(() => openDirect(state.me.id));
            if (!res.ok) return toast(errorText(res));
            await sync();
            chat = res.chatId;
          }
          const id = chat ? send(chat, { kind: "event", meta }) : null;
          if (id && chat && typeof meta.remind === "number") void remindEvent({ id, chatId: chat, meta } as Message, meta.remind, undefined, true);
          setPicked(ME);
          onClose();
        }}
      />
    </Sheet>
  );
}

// This person's own chat, which may not have been opened yet.
const ME = "me";

// Whose calendar it goes on: this person's own, or a chat's.
function WithWho({ chosen, onPick }: { chosen: Id | null; onPick: (id: Id) => void }) {
  const { state } = useApp();
  const { t } = useI18n();
  const me = state.me;
  const chats = state.chats
    .filter((c) => !c.archived && !c.exited && !c.locked && !c.screen && c.kind !== "announcement" && c.memberIds.some((id) => id !== me.id))
    .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || (state.messages[b.id]?.at(-1)?.createdAt ?? 0) - (state.messages[a.id]?.at(-1)?.createdAt ?? 0))
    .slice(0, 24)
    .map((c) => {
      const u = c.kind === "direct" ? state.users[c.memberIds.find((id) => id !== me.id)!] : undefined;
      return { id: c.id, name: u?.name ?? c.name, hue: u?.hue ?? c.hue, photo: u?.photo ?? c.photo };
    });
  return (
    <div role="radiogroup" aria-label={t("calls.schedule.with")} className="flex shrink-0 gap-2 overflow-x-auto px-5 pt-1 pb-4 [scrollbar-width:none] md:px-6" data-event-with>
      {[{ id: ME, name: me.name, hue: me.hue, photo: me.photo, label: t("common.you") }, ...chats].map((w) => {
        const on = chosen === w.id;
        return (
          <button key={w.id} type="button" role="radio" aria-checked={on} onClick={() => onPick(w.id)} className="flex w-16 shrink-0 flex-col items-center gap-1.5 text-[12px] leading-4 transition-[scale] active:scale-95">
            <span className={cn("grid size-[62px] place-items-center rounded-full border-[2.5px] transition-colors duration-200", on ? "border-foreground" : "border-transparent")}>
              <span className={cn("transition-[scale] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]", on && "scale-[0.88]")}><Avatar name={w.name} hue={w.hue} photo={w.photo} size={56} /></span>
            </span>
            <span dir="auto" className={cn("w-full truncate text-center", on ? "font-semibold" : "font-medium text-muted-foreground")}>{"label" in w ? (w.label as string) : w.name.split(" ")[0]}</span>
          </button>
        );
      })}
    </div>
  );
}

// Mounted as the sheet opens, so each new event starts from now: the next whole hour at least half an hour away.
// `dated`: from the calendar, where there is no chat to pin it in.
function EventForm({ onSend, draft, edit, dated = false, ready = true }: { onSend: (meta: Meta, pin: boolean) => void; draft: { title: string; at: number } | null; edit?: Message; dated?: boolean; ready?: boolean }) {
  const { t } = useI18n();
  const [opened] = useState(() => Date.now());
  const [title, setTitle] = useState(() => edit?.meta.title ?? draft?.title ?? "");
  const [details, setDetails] = useState(edit?.meta.details ?? "");
  const [place, setPlace] = useState(edit?.meta.place ?? "");
  const [allDay, setAllDay] = useState(!!edit?.meta.allDay);
  const [at, setAt] = useState(() => (edit?.meta.startsAt !== undefined ? eventStart({ ...edit.meta, repeat: undefined }, opened) : draft && draft.at > opened ? draft.at : Math.ceil((opened + HOUR / 2) / HOUR) * HOUR));
  // An end of its own (off: an hour, as a calendar takes it). It moves with the start, keeping the length.
  const [hasEnd, setHasEnd] = useState(edit?.meta.eventEnds !== undefined);
  // (A whole day's end is kept as midnight after it, and shown as its last day.)
  const [length, setLength] = useState(() => (edit ? eventLength(edit.meta) : HOUR));
  const [repeat, setRepeat] = useState<EventRepeat | null>(edit?.meta.repeat ?? null);
  const [guests, setGuests] = useState(!!edit?.meta.guests);
  const [callLink, setCallLink] = useState(false);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  // Kept at the top of the chat until it is over.
  const [pin, setPin] = useState(false);
  // The reminder for everyone who answers Going, in minutes before it starts, or null for none. An hour before by default.
  const [remind, setRemind] = useState<number | null>(edit ? (edit.meta.remind ?? null) : 60);
  const wholeDay = (on: boolean) => {
    setAllDay(on);
    setRemind((r) => (r === null ? null : on ? DAY_REMINDERS[0] : 60));
    const day = new Date(at).setHours(0, 0, 0, 0);
    setAt(on ? day : day + 9 * HOUR);
    setLength(on ? 24 * HOUR : HOUR);
    if (!on) setHasEnd(false);
  };
  const past = !edit && !repeat && (allDay ? at + length : at) < opened;
  const endsAt = allDay ? new Date(at).setDate(new Date(at).getDate() + Math.round(length / (24 * HOUR))) : at + length;
  const valid = ready && title.trim().length > 0 && !past && length > 0 && !sending;
  const send = async () => {
    if (!valid) return;
    setFailed(false);
    let callUrl = edit?.meta.callUrl;
    if (callLink && !callUrl) {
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
      ...(allDay ? { allDay: true } : {}),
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
  const choices: { value: number | null; label: string }[] = [{ value: null, label: t("thread.event.remind.none") }, ...(allDay ? DAY_REMINDERS : EVENT_REMINDERS).map((m) => ({ value: m, label: beforeLabel(m, t) }))];
  const repeats: { value: EventRepeat | null; label: string }[] = [
    { value: null, label: t("thread.event.repeat.none") },
    ...(["daily", "weekly", "monthly", "yearly"] as const).map((value) => ({ value, label: repeatLabel(value, t) })),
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
          className="field h-[50px] px-5 text-[15.5px] outline-none placeholder:text-muted-foreground"
        />
        <textarea
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder={t("thread.event.details")}
          aria-label={t("thread.event.details")}
          maxLength={500}
          rows={2}
          className="field-many min-h-[50px] resize-none px-5 py-3.5 text-[15.5px] leading-snug outline-none [field-sizing:content] placeholder:text-muted-foreground"
        />
        <DateTimeCard value={at} min={Math.min(at, opened)} max={opened + EVENT_AHEAD} onChange={setAt} dayOnly={allDay} />
        <div className="glass flex flex-col rounded-[22px]">
          <div className="flex items-center justify-between gap-3 border-b border-foreground/[0.07] px-4 py-3">
            <span className="flex items-center gap-2 text-[15px]">
              <Sun size={17} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
              {t("chats.calendar.allDay")}
            </span>
            <Switch checked={allDay} onChange={wholeDay} label={t("chats.calendar.allDay")} />
          </div>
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
                  {allDay ? (
                    <DateTimeCard value={endsAt - 1} min={at} max={at + 60 * 24 * HOUR} dayOnly onChange={(end) => setLength((Math.round((new Date(end).setHours(0, 0, 0, 0) - at) / (24 * HOUR)) + 1) * 24 * HOUR)} />
                  ) : (
                    <DateTimeCard value={endsAt} min={at + 5 * 60_000} max={at + 14 * 24 * HOUR} onChange={(end) => setLength(Math.max(5 * 60_000, end - at))} />
                  )}
                </div>
              </Unfold>
            )}
          </AnimatePresence>
        </div>
        <label className="field flex h-[50px] items-center gap-3 px-5">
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
          {!dated && <div className="flex items-center justify-between gap-3 border-b border-foreground/[0.07] px-4 py-3">
            <span className="flex items-center gap-2 text-[15px]">
              <Pin size={17} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
              {t("thread.event.pin")}
            </span>
            <Switch checked={pin} onChange={setPin} label={t("thread.event.pin")} />
          </div>}
          <div className={cn("flex flex-col px-4 py-3", edit?.meta.callUrl && "hidden")}>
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
            if (!dated) e.currentTarget.closest("[role=dialog]")?.setAttribute("data-flight-morph", "");
            void send();
          }}
        >
          {sending ? <Spinner size={16} /> : edit ? null : <Send size={16} className="rtl:-scale-x-100" />} {t(edit ? "common.save" : "thread.event.send")}
        </Button>
      </div>
    </div>
  );
}

// The chats something can be sent on to: open ones you can write in, leaving out archived and (until opened) locked chats,
// message requests and groups still on their safety card (lib/requests.ts), newest first.
