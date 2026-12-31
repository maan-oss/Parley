"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type TouchEvent } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { CalendarDays, ChevronLeft, ChevronRight, Download, ListFilter, MapPin, MessageCircle, Pencil, Plus, Repeat2, Trash2, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { eventPast, googleCalendarUrl, icsFor, icsName, type CalendarEvent } from "@/lib/events";
import { openAnswers, type EventAnswer } from "@/lib/e2e/event";
import { UNSEND_WINDOW_MS } from "@/lib/message-policy";
import { headsOf } from "@/lib/plans";
import type { Id, Message } from "@/lib/types";
import { goBack, useAppRouter } from "./app-nav";
import { PhoneGlyph, VideoGlyph } from "./call-glyphs";
import { addDays, addMonths, barsOf, dayOf, daysBetween, monthOf, tintOf, useDates, type Entry, type OpenedPlan } from "./calendar-dates";
import type { ChatPlan } from "./chat-front";
import { DatedEventSheet } from "./event-sheet";
import { useI18n } from "./i18n";
import { AnimatedPlan } from "./calendar-plan";
import { usePlan } from "./plan-live";
import { PlanCover, coverStyle, usePlanPhoto } from "./plan-parts";
import { useApp } from "./provider";
import { repeatLabel, useAnswerEvent } from "./reminders";
import { ScheduleSheet, firstWeekday } from "./schedule";
import { ActionMenu, Avatar, BackChevron, Button, IconButton, Sheet, spring, useNow, useReduceMotion } from "./ui";

// The calendar: a month of everything the chats have a day for, with the day picked and what comes after it under it (a phone) or
// beside it (a wide window, where each thing is written out in its day). The app's is ui/calendar/CalendarScreen.kt.

const AHEAD_DAYS = 200;
const DAYS_SHOWN = 60;

// Reads a plan and says what it holds, for as long as the calendar is up.
function ReadPlan({ plan, onPlan }: { plan: ChatPlan; onPlan: (id: Id, p: OpenedPlan) => void }) {
  const live = usePlan(plan.id, plan.key, 60_000);
  useEffect(() => {
    if (live.status === "ready") onPlan(plan.id, { plan: live.plan, off: !!live.wire.cancelled, going: live.people.filter((p) => p.answer.choice === "yes").reduce((n, p) => n + headsOf(p.answer), 0) });
  }, [live, plan.id, onPlan]);
  return null;
}

export function CalendarScreen({ only }: { only?: Id }) {
  const { state } = useApp();
  const { t, locale, format, dir } = useI18n();
  const router = useAppRouter();
  const still = useReduceMotion();
  const tick = useNow(60_000);
  const [opened] = useState(() => Date.now());
  const now = tick ?? opened;
  const today = dayOf(now);
  const { between, plans, onPlan, chatIds } = useDates(state, only);
  const [day, setDay] = useState(() => dayOf(opened));
  const [{ month, way }, setMonth] = useState(() => ({ month: monthOf(opened), way: 0 }));
  const [chat, setChat] = useState<Id | null>(null);
  const [form, setForm] = useState<{ at: number; edit?: Message } | null>(null);
  const [event, setEvent] = useState<{ id: Id; chatId: Id; start: number } | null>(null);
  const [call, setCall] = useState<Entry["call"] | null>(null);
  const [plan, setPlan] = useState<{ entry: Entry; from: HTMLElement } | null>(null);
  const [filter, setFilter] = useState(false);

  const weekStart = (at: number) => addDays(dayOf(at), -((new Date(at).getDay() - (firstWeekday(locale) % 7) + 7) % 7));
  const first = weekStart(month);
  const rows = Math.floor(daysBetween(first, addDays(addMonths(month, 1), -1)) / 7) + 1;
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the month says what the first week is
  const shown = useMemo(() => between(first, addDays(first, rows * 7), chat), [between, month, chat, rows]);
  const days = useMemo(() => {
    const by = new Map<number, Entry[]>([[day, []]]);
    // Each on its first day here, or on the day picked if it is still going then. One that repeats is listed the next time only:
    // the month above shows the rest.
    const again = new Set<Id>();
    for (const e of between(day, addDays(day, AHEAD_DAYS), chat)) {
      const on = Math.max(e.firstDay, day);
      if (e.event?.meta.repeat) {
        if (again.has(e.event.id)) continue;
        again.add(e.event.id);
      }
      by.set(on, [...(by.get(on) ?? []), e]);
    }
    return [...by].sort((a, b) => a[0] - b[0]).slice(0, DAYS_SHOWN);
  }, [between, day, chat]);

  const turn = (n: number) => {
    const next = addMonths(month, n);
    setMonth({ month: next, way: n });
    setDay(monthOf(today) === next ? today : next);
  };
  const pick = (d: number) => {
    setDay(d);
    if (monthOf(d) !== month) setMonth({ month: monthOf(d), way: d > month ? 1 : -1 });
  };
  const touch = useRef<{ x: number; y: number } | null>(null);
  const swipe = {
    onTouchStart: (e: TouchEvent) => (touch.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null),
    onTouchEnd: (e: TouchEvent) => {
      const from = touch.current;
      touch.current = null;
      if (!from) return;
      const dx = e.changedTouches[0].clientX - from.x;
      if (Math.abs(dx) > 48 && Math.abs(dx) > 1.6 * Math.abs(e.changedTouches[0].clientY - from.y)) turn((dx < 0 ? 1 : -1) * (dir === "rtl" ? -1 : 1));
    },
  };
  const open = (e: Entry, from: HTMLElement) => {
    if (e.plan) setPlan({ entry: e, from });
    else if (e.call) setCall(e.call);
    else if (e.event) setEvent({ id: e.event.id, chatId: e.chatId, start: e.start });
  };
  const add = (on: number) => setForm({ at: on === today ? 0 : on + 9 * 3_600_000 });
  const back = () => goBack(router, only ? `/chats/${only}/info` : "/chats");

  const sources = [...chatIds].map((id) => state.chats.find((c) => c.id === id)).filter((c) => !!c);
  const nameOf = (c: (typeof sources)[number]) => (c.kind === "direct" ? (state.users[c.memberIds.find((id) => id !== state.me.id) ?? state.me.id]?.name ?? c.name) : c.name);
  const name = new Intl.DateTimeFormat(locale, { month: "long" }).format(month);
  const year = new Date(month).getFullYear();
  const heads = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(locale, { weekday: "short" }).format(addDays(first, i)));

  return (
    <div className="calendar @container flex min-h-0 w-full flex-1 flex-col" data-calendar>
      {plans.map((p) => (
        <ReadPlan key={p.id} plan={p} onPlan={onPlan} />
      ))}
      <header className="flex items-center gap-2 px-3 pt-[calc(env(safe-area-inset-top)+10px)] pb-2 md:px-6 md:pt-6">
        <IconButton label={t("common.back")} icon={BackChevron} mirror onClick={back} />
        <h1 className="relative ms-1.5 min-w-0 flex-1 overflow-hidden text-[28px] leading-8 font-bold tracking-[-0.02em] @min-[620px]:leading-10" aria-live="polite">
          <AnimatePresence initial={false} mode="popLayout" custom={way}>
            <motion.span key={month} className="block truncate first-letter:uppercase" initial={still ? false : { opacity: 0, y: way * 18 }} animate={{ opacity: 1, y: 0 }} exit={still ? undefined : { opacity: 0, y: way * -18 }} transition={spring}>
              {name}
              {/* (A phone's is small and under the month, so a long name keeps its room.) */}
              {year !== new Date(today).getFullYear() && <span className="block text-[13px] leading-4 font-medium tracking-normal text-muted-foreground @min-[620px]:inline @min-[620px]:text-[28px] @min-[620px]:font-normal @min-[620px]:tracking-[-0.02em]"> {year}</span>}
            </motion.span>
          </AnimatePresence>
        </h1>
        {day !== today || monthOf(today) !== month ? (
          <button type="button" onClick={() => pick(today)} aria-label={t("calls.schedule.today")} data-calendar-today className="glass grid size-11 shrink-0 place-items-center rounded-full transition-[scale] active:scale-[0.93]">
            <span className="grid size-[22px] place-items-center rounded-[7px] border-[1.8px] border-foreground text-[11px] leading-none font-bold tabular-nums">{format.number(new Date(today).getDate())}</span>
          </button>
        ) : null}
        <span className="hidden @min-[620px]:contents">
          <IconButton label={t("thread.schedule.prevMonth")} icon={ChevronLeft} mirror onClick={() => turn(-1)} />
          <IconButton label={t("thread.schedule.nextMonth")} icon={ChevronRight} mirror onClick={() => turn(1)} />
        </span>
        {!only && sources.length > 1 && (
          <IconButton
            label={t("chats.calendar.allChats")}
            icon={ListFilter}
            tone={chat ? "metal" : "glass"}
            onClick={() => setFilter(true)}
          />
        )}
        <IconButton label={t("thread.event.new")} icon={Plus} onClick={() => add(day)} data-calendar-new />
      </header>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-y-contain @min-[900px]:flex-row @min-[900px]:gap-5 @min-[900px]:overflow-hidden @min-[900px]:px-6 @min-[900px]:pb-6">
        <section className="flex shrink-0 flex-col px-2 @min-[620px]:px-5 @min-[900px]:min-h-0 @min-[900px]:flex-1 @min-[900px]:px-0" aria-label={`${name} ${year}`} {...swipe}>
          <div className="grid grid-cols-7 pb-1 text-center text-[11.5px] font-semibold text-muted-foreground" aria-hidden>
            {heads.map((h, i) => (
              <span key={i} className="truncate py-1">{h}</span>
            ))}
          </div>
          <div className="relative overflow-hidden @min-[900px]:min-h-0 @min-[900px]:flex-1 @min-[900px]:rounded-[24px] @min-[900px]:glass">
            <AnimatePresence initial={false} mode="popLayout" custom={way}>
              <motion.div
                key={month}
                className="grid h-full"
                style={{ gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))` }}
                initial={still ? { opacity: 0 } : { opacity: 0, x: `${way * (dir === "rtl" ? -1 : 1) * 40}%` }}
                animate={{ opacity: 1, x: 0 }}
                exit={still ? { opacity: 0 } : { opacity: 0, x: `${way * (dir === "rtl" ? 1 : -1) * 40}%` }}
                transition={spring}
              >
                {Array.from({ length: rows }, (_, r) => (
                  <Week key={r} week={addDays(first, r * 7)} month={month} day={day} today={today} now={now} entries={shown} last={r === rows - 1} onPick={pick} onOpen={open} onAdd={add} />
                ))}
              </motion.div>
            </AnimatePresence>
          </div>
        </section>
        <section className="px-3.5 pt-4 pb-[calc(env(safe-area-inset-bottom)+110px)] @min-[620px]:px-5 @min-[900px]:w-[350px] @min-[900px]:shrink-0 @min-[900px]:overflow-y-auto @min-[900px]:px-1 @min-[900px]:pt-7 @min-[900px]:pb-4 @min-[1200px]:w-[390px]" data-calendar-days>
          <AnimatePresence initial={false} mode="popLayout">
            <motion.ul key={day} role="list" className="flex flex-col gap-3.5" initial={still ? { opacity: 0 } : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={spring}>
              {days.map(([on, entries]) => (
                <DayRow key={on} day={on} today={today} now={now} entries={entries} onOpen={open} onAdd={() => add(on)} />
              ))}
            </motion.ul>
          </AnimatePresence>
        </section>
      </div>
      <ActionMenu
        open={filter}
        onClose={() => setFilter(false)}
        items={[{ key: "all", label: t("chats.calendar.allChats"), checked: chat === null, onSelect: () => setChat(null) }, ...sources.slice(0, 14).map((c) => ({ key: c.id, label: nameOf(c), checked: chat === c.id, onSelect: () => setChat(c.id) }))]}
      />
      <DatedEventSheet open={!!form} onClose={() => setForm(null)} at={form?.at ?? 0} edit={form?.edit} chatId={only ?? chat ?? undefined} />
      <EventPage
        at={event}
        onClose={() => setEvent(null)}
        onEdit={(m) => {
          setEvent(null);
          setForm({ at: 0, edit: m });
        }}
      />
      <ScheduleSheet open={!!call} onClose={() => setCall(null)} initial={call} />
      <AnimatedPlan plan={plan ? { id: plan.entry.plan!.id, key: plan.entry.plan!.key, chatId: plan.entry.chatId } : null} from={plan?.from ?? null} onClose={() => setPlan(null)} />
    </div>
  );
}

// A week: its numbers, a plan's picture in the day it is on, and under them a line for each thing, running on through the days it
// lasts; in a wide window the lines are tall enough to be read, and pressed.
function Week({ week, month, day, today, now, entries, last, onPick, onOpen, onAdd }: { week: number; month: number; day: number; today: number; now: number; entries: Entry[]; last: boolean; onPick: (d: number) => void; onOpen: (e: Entry, from: HTMLElement) => void; onAdd: (d: number) => void }) {
  const { t, format, locale } = useI18n();
  const { bars, more } = useMemo(() => barsOf(week, entries, 3), [week, entries]);
  const long = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long" });
  return (
    <div className={cn("relative grid h-[60px] grid-cols-7 @min-[620px]:h-[104px] @min-[900px]:h-auto @min-[900px]:min-h-[92px]", !last && "@min-[620px]:border-b @min-[620px]:border-foreground/[0.07]")}>
      {Array.from({ length: 7 }, (_, i) => {
        const d = addDays(week, i);
        const on = d === day;
        const isToday = d === today;
        const plan = entries.find((e) => e.plan && e.firstDay === d)?.plan;
        const count = entries.filter((e) => e.firstDay <= d && e.lastDay >= d).length;
        return (
          <button
            key={d}
            type="button"
            data-day={new Date(d).toDateString()}
            aria-pressed={on}
            aria-label={count ? `${long.format(d)}, ${format.number(count)}` : long.format(d)}
            onClick={() => onPick(d)}
            onDoubleClick={() => onAdd(d)}
            className={cn("group focus-inset flex min-w-0 flex-col items-center pt-px transition-colors @min-[900px]:pt-1.5", monthOf(d) !== month && "opacity-35", on && "@min-[900px]:bg-foreground/[0.035]")}
          >
            <span className="relative grid size-[38px] place-items-center text-[17px] tracking-[-0.02em] tabular-nums @min-[900px]:size-9 @min-[900px]:text-[15.5px]">
              {plan ? (
                <>
                  <PlanDot plan={plan} />
                  <span aria-hidden className={cn("absolute inset-0 rounded-full border-2 transition-[scale,opacity] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]", isToday ? "border-(--danger)" : "border-foreground", !on && "scale-75 opacity-0")} />
                </>
              ) : (
                <span aria-hidden className={cn("absolute inset-px rounded-full transition-[scale,opacity] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]", isToday ? "bg-(--danger)" : "bg-foreground", !on && "scale-50 opacity-0")} />
              )}
              <span className={cn("relative transition-colors duration-150", (on || isToday || plan) && "font-semibold", plan ? "text-white" : on ? (isToday ? "text-white" : "text-background") : isToday && "text-(--danger)")}>{format.number(new Date(d).getDate())}</span>
            </span>
            {more[i] > 0 && <span className="mt-auto hidden pb-0.5 text-[11px] font-medium text-muted-foreground @min-[620px]:block">+{format.number(more[i])}</span>}
          </button>
        );
      })}
      {bars.map((b) => {
        const long = b.e.lastDay > b.e.firstDay;
        const over = b.e.end < now;
        const place = { "--from": b.from, "--span": b.to - b.from + 1, "--lane": b.lane, "--tint": tintOf(b.e.hue) } as CSSProperties;
        const title = b.e.title || t(b.e.call?.media === "video" ? "calls.videoCall" : "calls.voiceCall");
        return (
          <span key={b.e.key} style={place} className="contents">
            {/* A phone's: a short dash, or one line through its days, on to the edge where it goes into the next week. */}
            <span
              aria-hidden
              className={cn("pointer-events-none absolute h-[4.5px] rounded-full bg-(--tint) @min-[620px]:hidden", over && "opacity-40")}
              style={{
                top: 42 + b.lane * 7,
                insetInlineStart: long ? `calc(${b.from} * 100% / 7 + ${b.e.firstDay >= week ? 7 : -8}px)` : `calc(${b.from + 0.5} * 100% / 7 - 7px)`,
                width: long ? `calc(${b.to - b.from + 1} * 100% / 7 - ${(b.e.firstDay >= week ? 7 : -8) + (b.e.lastDay <= addDays(week, 6) ? 7 : -8)}px)` : 14,
              }}
            />
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => onOpen(b.e, e.currentTarget)}
              data-calendar-chip
              title={title}
              className={cn("calendar-chip absolute hidden h-[19px] items-center overflow-hidden rounded-[6px] px-1.5 text-start text-[11.5px] leading-none font-medium transition-[filter,scale] hover:brightness-95 active:scale-[0.98] @min-[620px]:flex", over && "opacity-55")}
              style={{ top: 42 + b.lane * 21, insetInlineStart: `calc(${b.from} * 100% / 7 + 4px)`, width: `calc(${b.to - b.from + 1} * 100% / 7 - 8px)` }}
            >
              <span dir="auto" className="truncate">{title}</span>
            </button>
          </span>
        );
      })}
    </div>
  );
}

function PlanDot({ plan }: { plan: NonNullable<Entry["plan"]> }) {
  const own = usePlanPhoto(plan.id, plan.key, plan.plan.photo, true).url;
  return (
    <span aria-hidden className="absolute inset-[2.5px] overflow-hidden rounded-full" style={own ? { backgroundImage: `url(${own})`, backgroundSize: "cover", backgroundPosition: "center" } : coverStyle(plan.plan.cover, null, "tile")}>
      <span className="absolute inset-0 bg-black/25" />
    </span>
  );
}

function useHours() {
  const { t, format, locale } = useI18n();
  return (e: Entry) => {
    const short = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" });
    if (e.allDay) return e.lastDay > e.firstDay ? `${short.format(e.firstDay)} – ${short.format(e.lastDay)}` : t("chats.calendar.allDay");
    if (e.event ? e.event.meta.eventEnds === undefined : e.call ? !e.call.until : !e.plan) return format.clock(e.start);
    return e.lastDay > e.firstDay ? `${format.clock(e.start)} – ${short.format(e.lastDay)} ${format.clock(e.end)}` : `${format.clock(e.start)} – ${format.clock(e.end)}`;
  };
}

// A day of the list: its weekday and number down the side, what is on beside them.
function DayRow({ day, today, now, entries, onOpen, onAdd }: { day: number; today: number; now: number; entries: Entry[]; onOpen: (e: Entry, from: HTMLElement) => void; onAdd: () => void }) {
  const { t, locale, format } = useI18n();
  const isToday = day === today;
  return (
    <li className="flex gap-2.5">
      <div className={cn("flex w-[46px] shrink-0 flex-col items-center pt-1.5", isToday && "text-(--danger)")} suppressHydrationWarning>
        <span className={cn("text-[12px] leading-[15px] font-semibold", !isToday && "text-muted-foreground")}>{new Intl.DateTimeFormat(locale, { weekday: "short" }).format(day)}</span>
        <span className="text-[24px] leading-7 font-semibold tracking-[-0.03em] tabular-nums">{format.number(new Date(day).getDate())}</span>
        {monthOf(day) !== monthOf(today) && <span className="text-[11px] leading-[14px] text-muted-foreground">{new Intl.DateTimeFormat(locale, { month: "short" }).format(day)}</span>}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        {entries.length === 0 && (
          <button type="button" onClick={onAdd} className="flex h-[58px] items-center justify-between rounded-[20px] border-[1.2px] border-foreground/10 px-4 text-[15px] text-muted-foreground transition-[background-color,scale] hover:bg-foreground/[0.03] active:scale-[0.985]">
            {t("chats.calendar.free")}
            <Plus size={18} aria-hidden />
          </button>
        )}
        {entries.map((e) => (e.plan ? <PlanTile key={e.key} e={e} onOpen={onOpen} /> : <EntryTile key={e.key} e={e} over={e.end < now} onOpen={onOpen} />))}
      </div>
    </li>
  );
}

function EntryTile({ e, over, onOpen }: { e: Entry; over: boolean; onOpen: (e: Entry, from: HTMLElement) => void }) {
  const { state } = useApp();
  const { t } = useI18n();
  const hours = useHours();
  const answers = useAnswers(e.event);
  const chat = state.chats.find((c) => c.id === e.chatId);
  const going = Object.entries(answers).filter(([, a]) => a.choice === "yes").map(([id]) => (id === state.me.id ? state.me : state.users[id])).filter((u) => !!u).slice(0, 3);
  const Glyph = e.call?.media === "video" ? VideoGlyph : PhoneGlyph;
  return (
    <button type="button" onClick={(ev) => onOpen(e, ev.currentTarget)} data-calendar-entry style={{ "--tint": tintOf(e.hue) } as CSSProperties} className={cn("calendar-tile glass flex min-h-[58px] w-full items-center gap-3 rounded-[20px] px-3 py-2.5 text-start transition-[scale] active:scale-[0.985]", over && "opacity-60")}>
      <span aria-hidden className="h-9 w-1 shrink-0 rounded-full bg-(--tint)" />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 text-[16px] leading-5 font-semibold tracking-[-0.01em]">
          {e.call && <Glyph size={15} aria-hidden className="shrink-0" />}
          <span dir="auto" className="line-clamp-2 min-w-0 [overflow-wrap:anywhere]">{e.title || t(e.call?.media === "video" ? "calls.videoCall" : "calls.voiceCall")}</span>
        </span>
        <span className="mt-0.5 flex min-w-0 items-center gap-2.5 text-[13px] leading-[17px] text-muted-foreground tabular-nums" suppressHydrationWarning>
          <span className="flex shrink-0 items-center gap-1.5">{hours(e)}{e.event?.meta.repeat && <Repeat2 size={13} role="img" aria-label={repeatLabel(e.event.meta.repeat, t)} />}</span>
          {e.place && (
            <span className="flex min-w-0 items-center gap-1"><MapPin size={12} aria-hidden className="shrink-0" /><span dir="auto" className="truncate">{e.place}</span></span>
          )}
        </span>
      </span>
      {/* Who is going, or whose chat it is in. */}
      <span className="flex shrink-0 -space-x-2.5 rtl:space-x-reverse">
        {going.length ? going.map((u) => <span key={u.id} className="rounded-full ring-2 ring-card"><Avatar name={u.name} hue={u.hue} photo={u.photo} size={28} /></span>) : <Avatar name={e.who} hue={e.hue} photo={chat?.kind === "direct" ? state.users[chat.memberIds.find((id) => id !== state.me.id) ?? ""]?.photo : chat?.photo} size={28} />}
      </span>
    </button>
  );
}

// A plan on its day: its picture, its name on it, when it is and how many are going.
function PlanTile({ e, onOpen }: { e: Entry; onOpen: (e: Entry, from: HTMLElement) => void }) {
  const { t, format } = useI18n();
  const p = e.plan!;
  const own = usePlanPhoto(p.id, p.key, p.plan.photo).url;
  return (
    <button type="button" onClick={(ev) => onOpen(e, ev.currentTarget)} data-calendar-plan className="block w-full rounded-[22px] text-start transition-[scale] active:scale-[0.985]">
      <PlanCover cover={p.plan.cover} photo={own} size="card" className="flex h-[132px] flex-col justify-end rounded-[22px] px-3.5 pb-3">
        <span dir="auto" className="line-clamp-2 text-[19px] leading-[1.15] font-bold tracking-[-0.018em]">{e.title}</span>
        <span className="mt-0.5 flex justify-between gap-3 text-[13px] font-medium opacity-95" suppressHydrationWarning>
          <span>{format.clock(e.start)}</span>
          {p.going > 0 && <span>{t("chats.plan.going", { count: p.going })}</span>}
        </span>
      </PlanCover>
    </button>
  );
}

// Everyone's answers to an event, opened with its key.
function useAnswers(m: Message | undefined): Record<Id, EventAnswer> {
  const [open, setOpen] = useState<Record<Id, EventAnswer>>({});
  const answers = m?.meta.answers;
  const key = m?.meta.key;
  useEffect(() => {
    if (!answers || !key) return;
    let alive = true;
    void openAnswers(key, answers).then((a) => alive && setOpen(a));
    return () => {
      alive = false;
    };
  }, [answers, key]);
  return open;
}

const CHOICES = [
  { choice: "yes", label: "thread.event.going" },
  { choice: "maybe", label: "thread.event.maybe" },
  { choice: "no", label: "thread.event.cantGo" },
] as const;

// An event opened from the calendar: what it is on its chat's own colour, the answer to it, and what can be done with it.
function EventPage({ at, onClose, onEdit }: { at: { id: Id; chatId: Id; start: number } | null; onClose: () => void; onEdit: (m: Message) => void }) {
  const { state } = useApp();
  // What it showed stays while it slides away.
  const [last, setLast] = useState(at);
  if (at && at !== last) setLast(at);
  const m = last ? (state.messages[last.chatId] ?? []).find((x) => x.id === last.id && !x.deleted) : undefined;
  return (
    <Sheet open={!!at && !!m} onClose={onClose} bare>
      {m && last && <EventFace m={m} start={last.start} onClose={onClose} onEdit={onEdit} />}
    </Sheet>
  );
}

function EventFace({ m, start, onClose, onEdit }: { m: Message; start: number; onClose: () => void; onEdit: (m: Message) => void }) {
  const { state, act, toast } = useApp();
  const { t, locale, format } = useI18n();
  const router = useAppRouter();
  const answers = useAnswers(m);
  const answer = useAnswerEvent();
  const [sure, setSure] = useState(false);
  const [now] = useState(() => Date.now());
  const chat = state.chats.find((c) => c.id === m.chatId);
  const who = chat?.kind === "direct" ? (state.users[chat.memberIds.find((id) => id !== state.me.id) ?? state.me.id] ?? state.me) : chat;
  const given = answers[state.me.id]?.choice ?? null;
  const going = Object.entries(answers).filter(([, a]) => a.choice === "yes").map(([id]) => (id === state.me.id ? state.me : state.users[id])).filter((u) => !!u);
  const mine = m.senderId === state.me.id;
  const over = eventPast(m.meta, now);
  const all = mine && now - m.createdAt < UNSEND_WINDOW_MS;
  const length = m.meta.eventEnds !== undefined && m.meta.startsAt !== undefined ? m.meta.eventEnds - m.meta.startsAt : 0;
  const lastDay = m.meta.allDay && length > 86_400_000 ? addDays(start, Math.round(length / 86_400_000) - 1) : null;
  const long = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long" });
  const cal: CalendarEvent = { id: m.id, title: m.meta.title ?? "", startsAt: start, endsAt: length ? start + length : m.meta.allDay ? addDays(start, 1) : undefined, repeat: m.meta.repeat, allDay: m.meta.allDay, place: m.meta.place, details: m.meta.details, callUrl: m.meta.callUrl, note: t("thread.event.calendar.from") };
  const save = () => {
    const url = URL.createObjectURL(new Blob([icsFor(cal)], { type: "text/calendar;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: icsName(cal.title) });
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast(t("thread.event.calendar.saved"));
  };
  const line = "focus-inset flex min-h-[52px] w-full items-center gap-3.5 px-4 py-2 text-start text-[15.5px] font-medium";
  const tap = "transition-colors hover:bg-foreground/[0.05] active:bg-foreground/[0.08]";
  return (
    <div className="flex flex-col gap-3 px-4 pt-4 pb-6" data-event-page>
      <div className="calendar-poster relative isolate flex min-h-[196px] flex-col justify-end overflow-hidden rounded-[26px] px-5 pt-14 pb-[18px] text-white" style={{ "--h": (who?.hue ?? 0) + 25 } as CSSProperties}>
        <span aria-hidden className="absolute end-4 top-1/2 -z-10 -translate-y-1/2 text-[150px] leading-none font-bold tracking-[-0.06em] text-white/[0.17] tabular-nums">{format.number(new Date(start).getDate())}</span>
        <button type="button" onClick={onClose} aria-label={t("common.close")} className="absolute end-3 top-3 grid size-9 place-items-center rounded-full bg-black/20 transition-[background-color,scale] hover:bg-black/30 active:scale-90"><X size={17} strokeWidth={2.4} /></button>
        <h2 dir="auto" className="line-clamp-4 pe-10 text-start text-[27px] leading-[1.15] font-bold tracking-[-0.022em] [overflow-wrap:anywhere]">{m.meta.title}</h2>
        <p className="mt-2 text-[15.5px] leading-5 font-medium text-white/90 first-letter:uppercase" suppressHydrationWarning>{long.format(start)}{lastDay !== null && ` – ${long.format(lastDay)}`}</p>
        <p className="text-[15.5px] leading-5 text-white/80 tabular-nums" suppressHydrationWarning>{m.meta.allDay ? t("chats.calendar.allDay") : length ? `${format.clock(start)} – ${dayOf(start + length - 1) > dayOf(start) ? `${format.date(start + length)} ` : ""}${format.clock(start + length)}` : format.clock(start)}</p>
      </div>
      {!over && m.ticks !== "sending" && (
        <div role="group" aria-label={m.meta.title} className="grid grid-cols-3 gap-2">
          {CHOICES.map(({ choice, label }) => (
            <button key={choice} type="button" aria-pressed={given === choice} onClick={() => answer(m, given === choice ? null : choice)} className={cn("h-[46px] rounded-full px-2 text-[15px] font-semibold transition-[scale] active:scale-95", given === choice ? "metal" : "glass")}>
              <span className="block truncate">{t(label)}</span>
            </button>
          ))}
        </div>
      )}
      <ul className="glass divide-y divide-foreground/[0.07] overflow-hidden rounded-[22px]">
        {chat && who && (
          <li>
            <button type="button" className={cn(line, tap)} onClick={() => { onClose(); router.push(`/chats/${m.chatId}#m-${m.id}`); }}>
              <Avatar name={who.name} hue={who.hue} photo={who.photo} size={28} />
              <span dir="auto" className="min-w-0 flex-1 truncate">{who.name}</span>
              <MessageCircle size={17} aria-hidden className="shrink-0 text-muted-foreground" />
            </button>
          </li>
        )}
        {m.meta.place && (
          <li>
            <a className={cn(line, tap)} href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(m.meta.place)}`} target="_blank" rel="noopener noreferrer">
              <span className="grid w-7 place-items-center"><MapPin size={20} strokeWidth={1.8} aria-hidden /></span>
              <span dir="auto" className="min-w-0 flex-1 truncate">{m.meta.place}</span>
            </a>
          </li>
        )}
        {m.meta.repeat && (
          <li className={line}>
            <span className="grid w-7 place-items-center"><Repeat2 size={20} strokeWidth={1.8} aria-hidden /></span>
            {repeatLabel(m.meta.repeat, t)}
          </li>
        )}
        {going.length > 0 && (
          <li className={line}>
            <span className="flex -space-x-2.5 rtl:space-x-reverse">{going.slice(0, 5).map((u) => <span key={u.id} className="rounded-full ring-2 ring-card"><Avatar name={u.name} hue={u.hue} photo={u.photo} size={30} /></span>)}</span>
            <span dir="auto" className="line-clamp-2 min-w-0 flex-1 text-[14.5px] font-normal text-muted-foreground">{going.map((u) => (u.id === state.me.id ? t("common.you") : u.name.split(" ")[0])).join(", ")}</span>
            <span className="shrink-0 text-[13px] font-normal text-muted-foreground">{t("thread.event.going")}</span>
          </li>
        )}
      </ul>
      {m.meta.details && <p dir="auto" className="px-1.5 text-start text-[15px] leading-[21px] whitespace-pre-line [overflow-wrap:anywhere]">{m.meta.details}</p>}
      {sure ? (
        <div className="grid grid-cols-2 gap-2">
          <Button variant="glass" onClick={() => setSure(false)}>{t("common.cancel")}</Button>
          <Button variant="destructive" onClick={() => { act({ type: "delete", messageId: m.id, forEveryone: all }); onClose(); }} data-event-delete>{t(all ? "thread.msg.deleteForEveryone" : "thread.msg.deleteForMe")}</Button>
        </div>
      ) : (
        <div className="flex justify-center gap-3 pt-0.5">
          {mine && m.ticks !== "sending" && <IconButton label={t("chats.calendar.edit")} icon={Pencil} onClick={() => onEdit(m)} data-event-edit />}
          <IconButton label={t("thread.event.calendar.google")} icon={CalendarDays} onClick={() => window.open(googleCalendarUrl(cal), "_blank", "noopener,noreferrer")} />
          <IconButton label={t("thread.event.calendar.file")} icon={Download} onClick={save} />
          <IconButton label={t("common.delete")} icon={Trash2} onClick={() => setSure(true)} />
        </div>
      )}
    </div>
  );
}
