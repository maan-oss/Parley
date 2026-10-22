"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AlarmClock, CalendarClock, Clock3, Moon, Phone, Sunrise, Trash2, Video, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { sameDay } from "@/lib/format";
import type { Translate } from "@/lib/i18n";
import type { Formatters } from "@/lib/i18n/format";
import type { CallLog, CallReminder } from "@/lib/types";
import { useI18n } from "./i18n";
import { PickerSheet } from "./pickers";
import { uid, useApp } from "./provider";
import { Avatar, Button, spring, useNow } from "./ui";

// Reminders to call back, for a call this person missed: "Remind me" on the call (its bubble in the chat, or its menu in
// Calls) offers a few times, or a day and time picked. When it's time, Parley says "Call Ben back" — a card in the app
// with Call, or an alert when Parley isn't open (lib/server/scheduler.ts). One reminder per call; setting it again moves it.

// The reminder set on a call, while it is still to come.
export function useCallReminder(callId: string | undefined): CallReminder | undefined {
  const { state } = useApp();
  const now = useNow(30_000);
  if (!callId) return undefined;
  return state.callbacks.find((r) => r.callId === callId && (!now || r.at > now));
}

// When a reminder is due, in words: "6:30 PM", "Tomorrow, 9:00 AM", "14 Nov 2026, 9:00 AM".
export function reminderWhen(at: number, now: number, t: Translate, format: Formatters): string {
  const time = format.clock(at);
  if (sameDay(at, now)) return time;
  if (sameDay(at, now + 86_400_000)) return t("calls.callback.tomorrowAt", { time });
  return t("calls.callback.dayAt", { day: format.date(at), time });
}

const pad = (n: number) => String(n).padStart(2, "0");
const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const timeKey = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

// The quick times offered: soon, later today, this evening (while it's still ahead), tomorrow morning.
function quickTimes(now: number): { key: string; at: number; icon: typeof Clock3 }[] {
  const evening = new Date(now);
  evening.setHours(20, 0, 0, 0);
  const morning = new Date(now);
  morning.setDate(morning.getDate() + 1);
  morning.setHours(9, 0, 0, 0);
  return [
    { key: "in30", at: now + 30 * 60_000, icon: Clock3 },
    { key: "in2h", at: now + 2 * 3_600_000, icon: Clock3 },
    ...(evening.getTime() > now + 2.5 * 3_600_000 ? [{ key: "evening", at: evening.getTime(), icon: Moon }] : []),
    { key: "tomorrow", at: morning.getTime(), icon: Sunrise },
  ];
}

// The sheet for setting, moving or removing the reminder on a missed call.
export function RemindSheet({ call, open, onClose }: { call: CallLog | null; open: boolean; onClose: () => void }) {
  const { state, act, toast } = useApp();
  const { t, format } = useI18n();
  const current = useCallReminder(call?.id);
  const [picking, setPicking] = useState(false);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [problem, setProblem] = useState(false);
  // The quick times are worked out when the sheet opens.
  const [openedAt, setOpenedAt] = useState(0);
  useEffect(() => {
    if (!open) return;
    // Set from a timer, as the sheet opens (an effect doesn't set state as it runs).
    const id = window.setTimeout(() => {
      const now = Date.now();
      setOpenedAt(now);
      setPicking(false);
      setProblem(false);
      const soon = new Date(now + 60 * 60_000);
      setDate(dayKey(soon));
      setTime(timeKey(soon));
    }, 0);
    return () => window.clearTimeout(id);
  }, [open]);
  const person = call ? state.users[call.userId] : undefined;
  const first = person?.name.split(" ")[0] ?? t("common.unknown");

  const set = (at: number) => {
    if (!call) return;
    act({ type: "remindCall", reminder: { id: current?.id ?? uid(), callId: call.id, userId: call.userId, media: call.media, at } });
    toast(t("calls.callback.setFor", { when: reminderWhen(at, Date.now(), t, format) }));
    onClose();
  };
  const setPicked = () => {
    const at = new Date(`${date}T${time}`).getTime();
    const now = Date.now();
    if (!Number.isFinite(at) || at < now + 60_000 || at > now + 30 * 86_400_000) {
      setProblem(true);
      return;
    }
    set(at);
  };
  const remove = () => {
    if (!current) return;
    act({ type: "unremindCall", id: current.id });
    toast(t("calls.callback.removed"));
    onClose();
  };
  const row = "flex min-h-[56px] w-full items-center gap-3.5 px-4 py-3 text-start text-[15.5px] transition-colors hover:bg-foreground/[0.04] focus-visible:bg-foreground/[0.05] active:bg-foreground/[0.07] focus-inset";

  return (
    <PickerSheet
      open={open && !!call}
      onClose={onClose}
      title={t("calls.callback.title", { name: first })}
      footer={
        picking ? (
          <Button className="w-full" disabled={!date || !time} onClick={setPicked}>
            <AlarmClock size={16} /> {t("calls.callback.setAction")}
          </Button>
        ) : undefined
      }
    >
      {current && openedAt > 0 && (
        <p className="mb-3 flex items-center gap-2 rounded-2xl bg-(--fresh-ink)/10 px-4 py-3 text-[14.5px] text-(--fresh-ink)">
          <AlarmClock size={17} aria-hidden className="shrink-0" />
          <span suppressHydrationWarning>{t("calls.callback.setFor", { when: reminderWhen(current.at, openedAt, t, format) })}</span>
        </p>
      )}
      <ul className="divide-y divide-foreground/[0.07] overflow-hidden rounded-[20px] border border-foreground/[0.07] bg-foreground/[0.035]">
        {openedAt > 0 &&
          quickTimes(openedAt).map((q) => (
            <li key={q.key}>
              <button type="button" onClick={() => set(q.at)} className={row}>
                <q.icon size={19} strokeWidth={1.9} className="shrink-0 text-muted-foreground" aria-hidden />
                <span className="min-w-0 flex-1">{t(`calls.callback.${q.key}` as "calls.callback.in30")}</span>
                <span className="shrink-0 text-[13.5px] text-muted-foreground tabular-nums" suppressHydrationWarning>
                  {/* "Tomorrow morning" says the day already. */}
                  {q.key === "tomorrow" ? format.clock(q.at) : reminderWhen(q.at, openedAt, t, format)}
                </span>
              </button>
            </li>
          ))}
        <li>
          <button type="button" aria-expanded={picking} onClick={() => setPicking((p) => !p)} className={row}>
            <CalendarClock size={19} strokeWidth={1.9} className="shrink-0 text-muted-foreground" aria-hidden />
            <span className="min-w-0 flex-1">{t("calls.callback.custom")}</span>
          </button>
        </li>
      </ul>
      <AnimatePresence initial={false}>
        {picking && (
          <motion.div key="pick" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2, ease: [0.2, 0.7, 0.3, 1] }} className="overflow-hidden">
            <div className="flex flex-col gap-2.5 pt-3">
              <label className="glass flex h-12 items-center justify-between gap-3 rounded-2xl px-4">
                <span className="text-[15px]">{t("calls.callback.date")}</span>
                <input type="date" value={date} min={openedAt ? dayKey(new Date(openedAt)) : undefined} onChange={(e) => { setDate(e.target.value); setProblem(false); }} className="min-w-0 bg-transparent text-[15px] outline-none" />
              </label>
              <label className="glass flex h-12 items-center justify-between gap-3 rounded-2xl px-4">
                <span className="text-[15px]">{t("calls.callback.time")}</span>
                <input type="time" step={60} value={time} onChange={(e) => { setTime(e.target.value); setProblem(false); }} className="min-w-0 bg-transparent text-[15px] outline-none" />
              </label>
              {problem && (
                <p role="alert" className="px-1 text-[13px] leading-snug text-destructive">
                  {t("calls.callback.badTime")}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {current && (
        <button type="button" onClick={remove} className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-[15px] font-medium text-destructive transition-colors hover:bg-destructive/[0.06]">
          <Trash2 size={17} aria-hidden /> {t("calls.callback.remove")}
        </button>
      )}
      <p className="mt-3 px-1 text-[12.5px] leading-snug text-muted-foreground">{t("calls.callback.note")}</p>
    </PickerSheet>
  );
}

// The reminders whose time has come, while Parley is open: a card for each (the newest on top), with Call and Dismiss.
// Either takes the reminder away; so does its time passing by a day.
export function CallbackReminders() {
  const { state, act } = useApp();
  const { t, format } = useI18n();
  const router = useRouter();
  const now = useNow(15_000);
  if (!now) return null;
  const due = state.callbacks.filter((r) => r.at <= now && r.at > now - 86_400_000).slice(-2);
  return (
    <div className="pointer-events-none fixed inset-x-3 top-[calc(env(safe-area-inset-top)+10px)] z-[65] mx-auto flex max-w-[400px] flex-col gap-2 md:inset-x-auto md:end-6 md:top-6 md:w-[360px]">
      <AnimatePresence initial={false}>
        {due.map((r) => {
          const person = state.users[r.userId];
          const name = person?.name ?? t("common.unknown");
          const call = state.calls.find((c) => c.id === r.callId);
          const video = r.media === "video";
          const done = () => act({ type: "unremindCall", id: r.id });
          return (
            <motion.div
              key={r.id}
              role="alertdialog"
              aria-label={t("calls.callback.dueTitle", { name })}
              layout
              initial={{ opacity: 0, y: -16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={spring}
              className="glass-strong pointer-events-auto rounded-[22px] p-3.5 shadow-[0_24px_60px_-28px_rgb(0_0_0/0.45)]"
            >
              <div className="flex items-center gap-3">
                <span className="relative shrink-0">
                  <Avatar name={name} hue={person?.hue ?? 200} photo={person?.photo} size={44} />
                  <span className="metal absolute -end-1 -bottom-1 grid size-5 place-items-center rounded-full ring-2 ring-(--glass-strong)" aria-hidden>
                    <AlarmClock size={11} strokeWidth={2.4} />
                  </span>
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-[15.5px] font-semibold">{t("calls.callback.dueTitle", { name })}</h2>
                  <p className="truncate text-[13px] text-muted-foreground" suppressHydrationWarning>
                    {call ? t(video ? "calls.callback.dueVideo" : "calls.callback.dueVoice", { time: `${format.dayLabel(call.at)}, ${format.clock(call.at)}` }) : t(video ? "calls.videoCall" : "calls.voiceCall")}
                  </p>
                </div>
                <button type="button" onClick={done} aria-label={t("calls.callback.dismiss")} className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.06]">
                  <X size={18} aria-hidden />
                </button>
              </div>
              <Button
                className={cn("mt-3 w-full")}
                onClick={() => {
                  done();
                  router.push(`/call/${r.userId}?media=${r.media}&dir=out`);
                }}
              >
                {video ? <Video size={17} /> : <Phone size={17} />} {t("calls.callback.call", { name: name.split(" ")[0] })}
              </Button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
