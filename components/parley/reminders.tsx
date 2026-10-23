"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { AlarmClock, BellOff, CalendarClock, CalendarDays, Clock3, Moon, Sunrise, Trash2, X } from "lucide-react";
import { sameDay } from "@/lib/format";
import { EVENT_REMINDERS, beforeLabel } from "@/lib/events";
import { messagePreview } from "@/lib/preview";
import { accountKey, onVaultKey } from "@/lib/import/vault";
import { openWith, sealWith } from "@/lib/e2e/secret";
import type { Translate } from "@/lib/i18n";
import type { Formatters } from "@/lib/i18n/format";
import type { Chat, Id, Message, Reminder, State } from "@/lib/types";
import { useI18n } from "./i18n";
import { PickerSheet } from "./pickers";
import { DateTimeCard } from "./schedule";
import { uid, useApp } from "./provider";
import { Avatar, Button, spring, useNow } from "./ui";
import { openedContent, openedReminders, publishReminders, readContent, reminderOf, subscribeReminders, type OpenedReminder, type ReminderContent } from "./reminder-store";

export type { OpenedReminder, ReminderContent };

// Reminders about a message ("Remind me" in its menu) and about an event (its card's Remind me). The server keeps when each is
// due and an opaque id (the Reminder type); what it is about and the words its alert shows are sealed here under the account's
// vault key (lib/import/vault.ts), which only this person's own devices hold. When it is due the scheduler sends the sealed
// alert, which the service worker opens on the device (public/sw.js); with Parley open, a card shows here instead.

const MIN = 60_000;
const DAY = 86_400_000;

// ----- What this device has opened -----

// Opens the reminders the person's copy holds, as they change. Rendered once, in the app's layout (DueReminders).
function useReminderSync(reminders: Reminder[]) {
  const [keyed, setKeyed] = useState(0);
  // A device that gets the vault key later opens what it couldn't before.
  useEffect(() => onVaultKey(() => setKeyed((n) => n + 1)), []);
  useEffect(() => {
    let alive = true;
    const run = async () => {
      const waiting = reminders.filter((r) => !openedContent.get(r.cipher));
      if (waiting.length) {
        const key = await accountKey(false).catch(() => null);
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

const EMPTY: OpenedReminder[] = [];
export function useOpenedReminders(): OpenedReminder[] {
  return useSyncExternalStore(subscribeReminders, openedReminders, () => EMPTY);
}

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

const row = "focus-inset flex min-h-[56px] w-full items-center gap-3.5 px-4 py-3 text-start text-[15.5px] transition-colors hover:bg-foreground/[0.04] focus-visible:bg-foreground/[0.05] active:bg-foreground/[0.07] disabled:pointer-events-none disabled:opacity-40";

// "Remind me about this message": in an hour, tonight, tomorrow, or a day and time picked. Setting it again moves it.
export function RemindMessageSheet({ message, onClose }: { message: Message | null; onClose: () => void }) {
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
      setAt(Math.ceil((now + 3 * 60 * MIN) / (5 * MIN)) * 5 * MIN);
    }, 0);
    return () => window.clearTimeout(id);
  }, [open]);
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
        <div className="mb-3 flex items-start gap-2.5 rounded-[18px] bg-foreground/[0.045] px-3.5 py-2.5">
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
      <ul className="divide-y divide-foreground/[0.07] overflow-hidden rounded-[20px] border border-foreground/[0.07] bg-foreground/[0.035]">
        {openedAt > 0 &&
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
        <li>
          <button type="button" aria-expanded={picking} onClick={() => setPicking((p) => !p)} className={row}>
            <CalendarClock size={19} strokeWidth={1.9} className="shrink-0 text-muted-foreground" aria-hidden />
            <span className="min-w-0 flex-1">{t("chats.reminder.custom")}</span>
          </button>
        </li>
      </ul>
      <AnimatePresence initial={false}>
        {picking && openedAt > 0 && (
          <motion.div key="pick" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2, ease: [0.2, 0.7, 0.3, 1] }} className="overflow-hidden">
            <div className="pt-3">
              <DateTimeCard value={at} min={openedAt} max={openedAt + 365 * DAY} onChange={setAt} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {current && (
        <button type="button" onClick={remove} className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-[15px] font-medium text-destructive transition-colors hover:bg-destructive/[0.06]">
          <Trash2 size={17} aria-hidden /> {t("chats.reminder.remove")}
        </button>
      )}
      <p className="mt-3 px-1 text-[12.5px] leading-snug text-muted-foreground">{t("chats.reminder.note")}</p>
    </PickerSheet>
  );
}

// ----- Events -----

function eventAlert(m: Message, before: number, state: State, t: Translate, format: Formatters): { title: string; body: string } {
  const startsAt = m.meta.startsAt ?? 0;
  const time = format.clock(startsAt);
  const previews = state.settings.notifications.previews;
  const title = previews && m.meta.title ? m.meta.title : t("thread.event.remind.alertTitle");
  const body = before === 0 ? t("thread.event.remind.startsNow", { time }) : before >= 1440 ? t("thread.event.remind.startsTomorrow", { time }) : t("thread.event.remind.startsAt", { time });
  return { title, body };
}

// Sets (or moves) this person's reminder on an event, `before` minutes before it starts. Answers false when the time has passed
// or this device can't seal it yet.
export function useEventReminder() {
  const { state, act } = useApp();
  const { t, format } = useI18n();
  return async (m: Message, before: number, current: OpenedReminder | undefined, auto = false): Promise<"set" | "past" | "locked"> => {
    const startsAt = m.meta.startsAt ?? 0;
    const at = startsAt - before * MIN;
    if (at < Date.now() + 30_000) return "past";
    const alert = eventAlert(m, before, state, t, format);
    const done = await setReminder(act, current?.id ?? uid(), at, { v: 1, kind: "event", chatId: m.chatId, messageId: m.id, before, auto, ...alert, url: `/chats/${m.chatId}#m-${m.id}` });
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
  const startsAt = message?.meta.startsAt ?? 0;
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
        <div className="mb-3 flex items-center gap-3 rounded-[18px] bg-foreground/[0.045] px-3.5 py-2.5">
          <span className="metal grid size-9 shrink-0 place-items-center rounded-[11px]">
            <CalendarDays size={17} aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span dir="auto" className="block truncate text-[14.5px] font-semibold">{message.meta.title}</span>
            <EventWhen at={startsAt} />
          </span>
        </div>
      )}
      <ul role="radiogroup" aria-label={t("thread.event.remind.title")} className="divide-y divide-foreground/[0.07] overflow-hidden rounded-[20px] border border-foreground/[0.07] bg-foreground/[0.035]">
        {EVENT_REMINDERS.map((before) => {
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
      <p className="mt-3 px-1 text-[12.5px] leading-snug text-muted-foreground">{t("chats.reminder.note")}</p>
    </PickerSheet>
  );
}

function EventWhen({ at }: { at: number }) {
  const { format } = useI18n();
  return (
    <span suppressHydrationWarning className="block truncate text-[13px] text-muted-foreground">
      {format.date(at)} · {format.clock(at)}
    </span>
  );
}

function RadioDot({ on }: { on: boolean }) {
  return (
    <span aria-hidden className={`grid size-[22px] shrink-0 place-items-center rounded-full border-[1.5px] transition-colors duration-150 ${on ? "border-foreground bg-foreground" : "border-foreground/30"}`}>
      {on && <span className="size-2 rounded-full bg-background" />}
    </span>
  );
}

// ----- When one is due -----

// Opens a chat at one message. On the chat already, the chat jumps to it (thread.tsx listens for JUMP_EVENT).
export const JUMP_EVENT = "parley:jump";
export function openAt(router: ReturnType<typeof useRouter>, chatId: Id, messageId: Id) {
  if (window.location.pathname === `/chats/${chatId}`) {
    window.dispatchEvent(new CustomEvent(JUMP_EVENT, { detail: { chatId, messageId } }));
    return;
  }
  router.push(`/chats/${chatId}#m-${messageId}`);
}

// The reminders whose time has come, while Parley is open: a card for each (the newest two), with the message or the event and
// a way to it. Opening or dismissing takes the reminder away, and so does its time passing by a day. Also opens the message an
// alert pointed at when the device couldn't read the alert (/chats?reminder=<id>).
export function DueReminders() {
  const { state, act } = useApp();
  useReminderSync(state.reminders ?? EMPTY_REMINDERS);
  const { t, lang, format } = useI18n();
  const router = useRouter();
  const now = useNow(15_000);
  const all = useOpenedReminders();
  // An alert this device couldn't open points here with the reminder's id: once it opens, it goes to the message.
  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get("reminder");
    if (!asked) return;
    const r = all.find((x) => x.id === asked);
    if (!r) return;
    window.history.replaceState(window.history.state, "", window.location.pathname);
    act({ type: "unremind", id: r.id });
    openAt(router, r.content.chatId, r.content.messageId);
  }, [all, act, router]);
  if (!now) return null;
  const due = all.filter((r) => r.at <= now && r.at > now - DAY).slice(-2);
  return (
    <div className="pointer-events-none fixed inset-x-3 top-[calc(env(safe-area-inset-top)+10px)] z-[65] mx-auto flex max-w-[400px] flex-col gap-2 md:inset-x-auto md:end-6 md:top-6 md:w-[360px]">
      <AnimatePresence initial={false}>
        {due.map((r) => {
          const chat = state.chats.find((c) => c.id === r.content.chatId);
          const m = (state.messages[r.content.chatId] ?? []).find((x) => x.id === r.content.messageId && !x.deleted);
          const event = r.content.kind === "event";
          const sender = m ? state.users[m.senderId] : undefined;
          const title = event ? (m?.meta.title ?? r.content.title) : t("chats.reminder.alertTitle");
          const line = !m
            ? r.content.body || t("chats.reminder.gone")
            : event
              ? `${format.date(m.meta.startsAt ?? 0)} · ${format.clock(m.meta.startsAt ?? 0)}`
              : `${m.senderId === state.me.id ? t("common.you") : (sender?.name.split(" ")[0] ?? t("common.unknown"))}: ${messagePreview(m, lang)}`;
          const done = () => act({ type: "unremind", id: r.id });
          return (
            <motion.div
              key={r.id}
              role="alertdialog"
              data-due-reminder={r.content.kind}
              aria-label={title}
              layout
              initial={{ opacity: 0, y: -16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={spring}
              className="glass-strong pointer-events-auto rounded-[22px] p-3.5 shadow-[0_24px_60px_-28px_rgb(0_0_0/0.45)]"
            >
              <div className="flex items-center gap-3">
                <span className="relative shrink-0">
                  {event || !chat ? (
                    <span className="metal grid size-11 place-items-center rounded-full">
                      <CalendarDays size={19} aria-hidden />
                    </span>
                  ) : (
                    <Avatar name={chat.name} hue={chat.hue} photo={chat.photo} size={44} />
                  )}
                  <span className="metal absolute -end-1 -bottom-1 grid size-5 place-items-center rounded-full ring-2 ring-(--glass-strong)" aria-hidden>
                    <AlarmClock size={11} strokeWidth={2.4} />
                  </span>
                </span>
                <div className="min-w-0 flex-1">
                  <h2 dir="auto" className="truncate text-start text-[15.5px] font-semibold">{title}</h2>
                  <p dir="auto" suppressHydrationWarning className="line-clamp-2 text-start text-[13px] leading-snug text-muted-foreground">
                    {chat && !event && chat.kind !== "direct" ? <span className="font-medium text-foreground/70">{chat.name} · </span> : null}
                    {line}
                  </p>
                </div>
                <button type="button" onClick={done} aria-label={t("chats.reminder.dismiss")} className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.06]">
                  <X size={18} aria-hidden />
                </button>
              </div>
              {chat && (
                <Button
                  className="mt-3 w-full"
                  onClick={() => {
                    done();
                    openAt(router, r.content.chatId, r.content.messageId);
                  }}
                >
                  {event ? <CalendarDays size={17} /> : <AlarmClock size={17} />} {event ? t("thread.event.remind.open") : t("chats.reminder.open")}
                </Button>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

const EMPTY_REMINDERS: Reminder[] = [];
