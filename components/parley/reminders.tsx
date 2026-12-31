"use client";

import { AnimatePresence } from "motion/react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { AlarmClock, BellOff, CalendarClock, CalendarDays, Clock3, Moon, Sunrise, Trash2 } from "lucide-react";
import { sameDay } from "@/lib/format";
import { castAnswer, sealAnswer } from "@/lib/e2e/event";
import { DAY_REMINDERS, EVENT_REMINDERS, beforeLabel, eventStart } from "@/lib/events";
import { messagePreview } from "@/lib/preview";
import { accountKey } from "@/lib/import/vault";
import { sealWith } from "@/lib/e2e/secret";
import type { Translate } from "@/lib/i18n";
import type { Formatters } from "@/lib/i18n/format";
import type { CallMedia, Chat, Id, Message, Meta, RsvpChoice, State } from "@/lib/types";
import { useI18n } from "./i18n";
import { PickerSheet } from "./pickers";
import { DateTimeCard } from "./schedule";
import { uid, useApp } from "./provider";
import { Unfold, Button, useNow, PickMark } from "./ui";
import { openedContent, openedReminders, reminderOf, subscribeReminders, type OpenedReminder, type ReminderContent } from "./reminder-store";

export type { OpenedReminder, ReminderContent };

// Reminders about a message ("Remind me" in its menu) and about an event (its card's Remind me). The server keeps when each is
// due and an opaque id (the Reminder type); what it is about and the words its alert shows are sealed here under the account's
// vault key (lib/import/vault.ts), which only this person's own devices hold. When it is due the scheduler sends the sealed
// alert, which the service worker opens on the device (public/sw.js); with Parley open, a card shows here instead.

const MIN = 60_000;
const DAY = 86_400_000;

// ----- What this device has opened -----

// The reminder set on one message, while it is still to come or due.
export function useReminderFor(messageId: Id): OpenedReminder | undefined {
  return useSyncExternalStore(
    subscribeReminders,
    () => reminderOf(messageId),
    () => undefined,
  );
}

// ----- Setting and removing -----

// Seals a reminder's content for this person's own devices and sets it. Answers false when this device can't seal it yet (the
// vault was made on another device that hasn't sent this one its key).
async function setReminder(act: ReturnType<typeof useApp>["act"], id: Id, at: number, content: ReminderContent): Promise<boolean> {
  const key = await accountKey(true).catch(() => null);
  if (!key) return false;
  const cipher = await sealWith(key, content);
  openedContent.set(cipher, content);
  act({ type: "remind", reminder: { id, at: Math.round(at), cipher } });
  return true;
}

// When a reminder is due, in words: "9:00 PM", "Tomorrow, 9:00 AM", "14 Nov, 9:00 AM".
export function reminderWhen(at: number, now: number, t: Translate, format: Formatters): string {
  const time = format.clock(at);
  if (sameDay(at, now)) return time;
  if (sameDay(at, now + DAY)) return t("chats.reminder.tomorrowAt", { time });
  return t("chats.reminder.dayAt", { day: format.date(at), time });
}

// The alert for a message: who sent it and, with previews on, its words. In a group, the group's name too.
function messageAlert(m: Message, chat: Chat, state: State, t: Translate, lang: State["settings"]["language"]): { title: string; body: string } {
  const mine = m.senderId === state.me.id;
  const name = mine ? t("common.you") : (state.users[m.senderId]?.name.split(" ")[0] ?? t("common.unknown"));
  const group = chat.kind !== "direct";
  const previews = state.settings.notifications.previews;
  const text = messagePreview(m, lang);
  const body = previews
    ? group
      ? t("chats.reminder.bodyIn", { name, chat: chat.name, text })
      : t("chats.reminder.body", { name, text })
    : mine
      ? group
        ? t("chats.reminder.yoursIn", { chat: chat.name })
        : t("chats.reminder.yours")
      : group
        ? t("chats.reminder.fromIn", { name, chat: chat.name })
        : t("chats.reminder.from", { name });
  return { title: t("chats.reminder.alertTitle"), body };
}

// The quick times for a message: in an hour, tonight at eight (while it's still more than an hour away), tomorrow at nine.
function quickTimes(now: number): { key: "inHour" | "tonight" | "tomorrow"; at: number; icon: typeof Clock3 }[] {
  const evening = new Date(now);
  evening.setHours(20, 0, 0, 0);
  const morning = new Date(now);
  morning.setDate(morning.getDate() + 1);
  morning.setHours(9, 0, 0, 0);
  return [
    { key: "inHour", at: Math.ceil((now + 60 * MIN) / MIN) * MIN, icon: Clock3 },
    ...(evening.getTime() > now + 75 * MIN ? [{ key: "tonight" as const, at: evening.getTime(), icon: Moon }] : []),
    { key: "tomorrow", at: morning.getTime(), icon: Sunrise },
  ];
}

const row = "focus-inset flex min-h-[56px] w-full items-center gap-3.5 px-4 py-3 text-start text-[15.5px] transition-colors hover:bg-foreground/[0.065] focus-visible:bg-foreground/[0.05] active:bg-foreground/[0.1] disabled:pointer-events-none disabled:opacity-40";

// "Remind me about this message": in an hour, tonight, tomorrow, or a day and time picked. Setting it again moves it.
// `suggested`: a time the message itself names (a date or time chip in its words, lib/chips.ts), offered first, with an hour
// before it, and, in a group, making it an event for everyone.
export function RemindMessageSheet({ message, onClose, suggested, onEvent }: { message: Message | null; onClose: () => void; suggested?: number | null; onEvent?: (() => void) | null }) {
  const { state, act, toast } = useApp();
  const { t, lang, format } = useI18n();
  const current = useReminderFor(message?.id ?? "");
  const [picking, setPicking] = useState(false);
  const [openedAt, setOpenedAt] = useState(0);
  const [at, setAt] = useState(0);
  const open = !!message;
  useEffect(() => {
    if (!open) return;
    // Set from a timer, as the sheet opens (an effect doesn't set state as it runs).
    const id = window.setTimeout(() => {
      const now = Date.now();
      setOpenedAt(now);
      setPicking(false);
      setAt(suggested && suggested > now + MIN ? suggested : Math.ceil((now + 3 * 60 * MIN) / (5 * MIN)) * 5 * MIN);
    }, 0);
    return () => window.clearTimeout(id);
  }, [open, suggested]);
  const chat = message ? state.chats.find((c) => c.id === message.chatId) : undefined;

  const set = async (when: number) => {
    if (!message || !chat) return;
    const now = Date.now();
    if (when < now + MIN || when > now + 366 * DAY) return toast(t("chats.reminder.badTime"));
    const alert = messageAlert(message, chat, state, t, lang);
    const done = await setReminder(act, current?.id ?? uid(), when, { v: 1, kind: "message", chatId: chat.id, messageId: message.id, ...alert, url: `/chats/${chat.id}#m-${message.id}` });
    if (!done) return toast(t("errors.chats.reminderLocked"));
    toast(t("chats.reminder.setFor", { when: reminderWhen(when, now, t, format) }));
    onClose();
  };
  const remove = () => {
    if (!current) return;
    act({ type: "unremind", id: current.id });
    toast(t("chats.reminder.removed"));
    onClose();
  };
  const sender = message ? (message.senderId === state.me.id ? t("common.you") : (state.users[message.senderId]?.name ?? t("common.unknown"))) : "";

  return (
    <PickerSheet
      open={open}
      onClose={onClose}
      title={t("chats.reminder.title")}
      footer={
        picking ? (
          <Button className="w-full" onClick={() => void set(at)}>
            <AlarmClock size={16} aria-hidden />
            <span suppressHydrationWarning className="truncate">{t("chats.reminder.setAt", { when: openedAt ? reminderWhen(at, openedAt, t, format) : "" })}</span>
          </Button>
        ) : undefined
      }
    >
      {message && (
        // What the reminder is for: the message, as a quote.
        <div className="mb-3 flex items-start gap-2.5 rounded-[18px] glass-tile px-3.5 py-2.5">
          <span aria-hidden className="mt-0.5 h-9 w-[3px] shrink-0 rounded-full bg-foreground/25" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-semibold">{sender}</span>
            <span dir="auto" className="line-clamp-2 text-start text-[14px] leading-snug text-muted-foreground">{messagePreview(message, lang)}</span>
          </span>
        </div>
      )}
      {current && openedAt > 0 && (
        <p data-reminder-current className="mb-3 flex items-center gap-2 rounded-2xl bg-(--fresh-ink)/10 px-4 py-3 text-[14.5px] text-(--fresh-ink)">
          <AlarmClock size={17} aria-hidden className="shrink-0" />
          <span suppressHydrationWarning>{t("chats.reminder.setFor", { when: reminderWhen(current.at, openedAt, t, format) })}</span>
        </p>
      )}
      <ul className="divide-y divide-foreground/[0.07] overflow-hidden rounded-[20px] glass-tile">
        {openedAt > 0 &&
          suggested &&
          suggested > openedAt + MIN &&
          [suggested, ...(suggested - 60 * MIN > openedAt + 5 * MIN ? [suggested - 60 * MIN] : [])].map((when, i) => (
            <li key={`said-${i}`}>
              <button type="button" data-remind-said={i === 0 ? "" : "before"} onClick={() => void set(when)} className={row}>
                <AlarmClock size={19} strokeWidth={1.9} className="shrink-0 text-muted-foreground" aria-hidden />
                <span className="min-w-0 flex-1">{i === 0 ? t("chats.reminder.atSaid") : t("chats.reminder.hourBefore")}</span>
                <span className="shrink-0 text-[13.5px] text-muted-foreground tabular-nums" suppressHydrationWarning>
                  {reminderWhen(when, openedAt, t, format)}
                </span>
              </button>
            </li>
          ))}
        {openedAt > 0 &&
          !suggested &&
          quickTimes(openedAt).map((q) => (
            <li key={q.key}>
              <button type="button" onClick={() => void set(q.at)} className={row}>
                <q.icon size={19} strokeWidth={1.9} className="shrink-0 text-muted-foreground" aria-hidden />
                <span className="min-w-0 flex-1">{t(`chats.reminder.${q.key}`)}</span>
                <span className="shrink-0 text-[13.5px] text-muted-foreground tabular-nums" suppressHydrationWarning>
                  {q.key === "inHour" ? format.clock(q.at) : reminderWhen(q.at, openedAt, t, format)}
                </span>
              </button>
            </li>
          ))}
        {onEvent && (
          <li>
            <button
              type="button"
              data-remind-event
              onClick={() => {
                onClose();
                onEvent();
              }}
              className={row}
            >
              <CalendarDays size={19} strokeWidth={1.9} className="shrink-0 text-muted-foreground" aria-hidden />
              <span className="min-w-0 flex-1">{t("chats.reminder.makeEvent")}</span>
            </button>
          </li>
        )}
        <li>
          <button type="button" aria-expanded={picking} onClick={() => setPicking((p) => !p)} className={row}>
            <CalendarClock size={19} strokeWidth={1.9} className="shrink-0 text-muted-foreground" aria-hidden />
            <span className="min-w-0 flex-1">{t("chats.reminder.custom")}</span>
          </button>
        </li>
      </ul>
      <AnimatePresence initial={false}>
        {picking && openedAt > 0 && (
          <Unfold key="pick" className="overflow-hidden">
            <div className="pt-3">
              <DateTimeCard value={at} min={openedAt} max={openedAt + 365 * DAY} onChange={setAt} />
            </div>
          </Unfold>
        )}
      </AnimatePresence>
      {current && (
        <button type="button" onClick={remove} className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-[15px] font-medium text-destructive transition-colors hover:bg-destructive/[0.06]">
          <Trash2 size={17} aria-hidden /> {t("chats.reminder.remove")}
        </button>
      )}
    </PickerSheet>
  );
}

// ----- Events -----

function eventAlert(m: Message, before: number, state: State, t: Translate, format: Formatters): { title: string; body: string } {
  // An event that repeats is reminded before its next time.
  const startsAt = eventStart(m.meta, Date.now());
  const time = format.clock(startsAt);
  const previews = state.settings.notifications.previews;
  const title = previews && m.meta.title ? m.meta.title : t("thread.event.remind.alertTitle");
  const body = m.meta.allDay ? t(before < 0 ? "calls.schedule.today" : "calls.schedule.tomorrow") : before === 0 ? t("thread.event.remind.startsNow", { time }) : before >= 1440 ? t("thread.event.remind.startsTomorrow", { time }) : t("thread.event.remind.startsAt", { time });
  return { title, body };
}

// How an event repeats, in words.
export function repeatLabel(repeat: Meta["repeat"], t: Translate): string {
  if (repeat === "daily") return t("thread.schedule.repeatDaily");
  if (repeat === "yearly") return t("chats.calendar.yearly");
  return t(repeat === "weekly" ? "thread.event.repeat.weekly" : repeat === "monthly" ? "thread.event.repeat.monthly" : "thread.event.repeat.none");
}

// Answers an event, sealed with its key, and sets or takes back the reminder that goes with it: Going sets the one the event asks for
// (unless this person has one); leaving Going takes back one Parley set.
export function useAnswerEvent() {
  const { state, act, toast } = useApp();
  const { t } = useI18n();
  const remind = useEventReminder();
  return (m: Message, choice: RsvpChoice | null, guests = 0) => {
    const key = m.meta.key;
    if (key === undefined) act({ type: "rsvp", messageId: m.id, userId: state.me.id, choice });
    else castAnswer(m.id, choice, async (c) => act({ type: "rsvp", messageId: m.id, userId: state.me.id, cipher: await sealAnswer(key, c, guests) }));
    const reminder = openedReminders().findLast((r) => r.content.messageId === m.id);
    if (choice === "yes" && !reminder && typeof m.meta.remind === "number") {
      const before = m.meta.remind;
      void remind(m, before, undefined, true).then((res) => res === "set" && toast(t("thread.event.remind.done", { when: beforeLabel(before, t) })));
    } else if (choice !== "yes" && reminder?.content.auto) act({ type: "unremind", id: reminder.id });
  };
}

// Sets (or moves) this person's reminder on an event, `before` minutes before it starts. Answers false when the time has passed
// or this device can't seal it yet.
export function useEventReminder() {
  const { state, act } = useApp();
  const { t, format } = useI18n();
  return (m: Message, before: number, current: OpenedReminder | undefined, auto = false) => remindEvent(act, state, t, format, m, before, current, auto);
}

export async function remindEvent(act: ReturnType<typeof useApp>["act"], state: State, t: Translate, format: Formatters, m: Message, before: number, current: OpenedReminder | undefined, auto = false): Promise<"set" | "past" | "locked"> {
  const startsAt = eventStart(m.meta, Date.now());
  const at = startsAt - before * MIN;
  if (at < Date.now() + 30_000) return "past";
  const alert = eventAlert(m, before, state, t, format);
  const done = await setReminder(act, current?.id ?? uid(), at, { v: 1, kind: "event", chatId: m.chatId, messageId: m.id, before, auto, ...alert, url: `/chats/${m.chatId}#m-${m.id}` });
  return done ? "set" : "locked";
}

// ----- A call link's call set for a time (call-link.tsx) -----

// Sets (or moves) this person's reminder for a link's call, `before` minutes before it starts. The alert names the kind of call
// and whose it is, and opens the link's room. Answers as useEventReminder does.
export function useLinkReminder() {
  const { state, act } = useApp();
  const { t, format } = useI18n();
  return async (link: { id: Id; startsAt: number; media: CallMedia; creatorId: Id }, before: number, current?: OpenedReminder): Promise<"set" | "past" | "locked"> => {
    const at = link.startsAt - before * MIN;
    if (at < Date.now() + 30_000) return "past";
    const mine = link.creatorId === state.me.id;
    const name = state.users[link.creatorId]?.name.split(" ")[0] ?? t("common.someone");
    const video = link.media === "video";
    const title = mine ? t(video ? "calls.link.remindMineVideo" : "calls.link.remindMineVoice") : t(video ? "calls.link.remindVideo" : "calls.link.remindVoice", { name });
    const time = format.clock(link.startsAt);
    const body = before === 0 ? t("thread.event.remind.startsNow", { time }) : before >= 1440 ? t("thread.event.remind.startsTomorrow", { time }) : t("thread.event.remind.startsAt", { time });
    const done = await setReminder(act, current?.id ?? uid(), at, { v: 1, kind: "link", chatId: link.id, messageId: link.id, before, title, body, url: `/call-room/${link.id}` });
    return done ? "set" : "locked";
  };
}

// The event's Remind me: at the time, 15 minutes, an hour or a day before, or none.
export function EventReminderSheet({ message, onClose }: { message: Message | null; onClose: () => void }) {
  const { act, toast } = useApp();
  const { t } = useI18n();
  const current = useReminderFor(message?.id ?? "");
  const remind = useEventReminder();
  const now = useNow(30_000);
  const startsAt = message ? eventStart(message.meta, now ?? 0) : 0;
  const pick = async (before: number) => {
    if (!message) return;
    const res = await remind(message, before, current);
    if (res === "locked") return toast(t("errors.chats.reminderLocked"));
    if (res === "past") return toast(t("chats.reminder.badTime"));
    toast(t("thread.event.remind.done", { when: beforeLabel(before, t) }));
    onClose();
  };
  const remove = () => {
    if (current) act({ type: "unremind", id: current.id });
    toast(t("chats.reminder.removed"));
    onClose();
  };
  return (
    <PickerSheet open={!!message} onClose={onClose} title={t("thread.event.remind.title")}>
      {message && (
        <div className="mb-3 flex items-center gap-3 rounded-[18px] glass-tile px-3.5 py-2.5">
          <span className="metal grid size-9 shrink-0 place-items-center rounded-[11px]">
            <CalendarDays size={17} aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span dir="auto" className="block truncate text-[14.5px] font-semibold">{message.meta.title}</span>
            <EventWhen at={startsAt} allDay={message.meta.allDay} />
          </span>
        </div>
      )}
      <ul role="radiogroup" aria-label={t("thread.event.remind.title")} className="divide-y divide-foreground/[0.07] overflow-hidden rounded-[20px] glass-tile">
        {(message?.meta.allDay ? DAY_REMINDERS : EVENT_REMINDERS).map((before) => {
          const on = current?.content.before === before;
          const past = now !== null && startsAt - before * MIN < now + 30_000;
          return (
            <li key={before} role="none">
              <button type="button" role="radio" aria-checked={on} disabled={past} onClick={() => void pick(before)} className={row}>
                <AlarmClock size={19} strokeWidth={1.9} className="shrink-0 text-muted-foreground" aria-hidden />
                <span className="min-w-0 flex-1">{beforeLabel(before, t)}</span>
                <RadioDot on={on} />
              </button>
            </li>
          );
        })}
        <li role="none">
          <button type="button" role="radio" aria-checked={!current} onClick={remove} className={row}>
            <BellOff size={19} strokeWidth={1.9} className="shrink-0 text-muted-foreground" aria-hidden />
            <span className="min-w-0 flex-1">{t("thread.event.remind.none")}</span>
            <RadioDot on={!current} />
          </button>
        </li>
      </ul>
    </PickerSheet>
  );
}

function EventWhen({ at, allDay }: { at: number; allDay?: boolean }) {
  const { t, format } = useI18n();
  return (
    <span suppressHydrationWarning className="block truncate text-[13px] text-muted-foreground">
      {format.date(at)} · {allDay ? t("chats.calendar.allDay") : format.clock(at)}
    </span>
  );
}

function RadioDot({ on }: { on: boolean }) {
  return (
    <PickMark on={on} />
  );
}
