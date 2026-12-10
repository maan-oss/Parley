"use client";

import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { CalendarClock, ChevronDown, ChevronLeft, ChevronRight, ChevronsUpDown, Clock3, Moon, PenLine, Sunrise, Trash2, Users, Wifi, type LucideIcon } from "lucide-react";
import { PhoneGlyph as Phone, VideoGlyph as Video } from "./call-glyphs";
import { cn } from "@/lib/cn";
import { isWhenOnline, WHEN_ONLINE } from "@/lib/when-online";
import { REPEATS, type Repeat } from "@/lib/repeat";
import { playAppSound } from "./tones";
import type { Translate } from "@/lib/i18n";
import type { CallMedia, Id, ScheduledCall, State, User } from "@/lib/types";
import { useI18n } from "./i18n";
import { useApp } from "./provider";
import { ActionMenu, Avatar, Button, ChoiceRow, choiceChip, ConfirmSheet, Folding, IconButton, Reveal, Sheet, spring, stagger, Switch, Tick, useFirstShow, useNow } from "./ui";
import { Popover } from "./date-picker";
import { ContactSheet, TALL_SHEET } from "./pickers";
import { Tail } from "./bubble-tail";
import { useChatLook } from "./chat-look";

const MIN = 60_000;
const DAY = 86_400_000;
const SLOT = 30 * MIN;

// The date pieces the tickets and the day picker show, in the person's locale: "Thu 16 Oct", "Thu", "16".
const dateFormats = new Map<string, { dayTime: Intl.DateTimeFormat; weekday: Intl.DateTimeFormat; dayOfMonth: Intl.DateTimeFormat }>();
function datesFor(locale: string) {
  let f = dateFormats.get(locale);
  if (!f) {
    f = {
      dayTime: new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short" }),
      weekday: new Intl.DateTimeFormat(locale, { weekday: "short" }),
      dayOfMonth: new Intl.DateTimeFormat(locale, { day: "numeric" }),
    };
    dateFormats.set(locale, f);
  }
  return f;
}

function startOfDay(ts: number) {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d;
}

/** "Today", "Tomorrow", or "Thu 16 Oct" relative to the local calendar, in the person's language. */
function scheduleDay(t: Translate, locale: string, at: number, now: number) {
  const days = Math.round((startOfDay(at).getTime() - startOfDay(now).getTime()) / DAY);
  if (days === 0) return t("calls.schedule.today");
  if (days === 1) return t("calls.schedule.tomorrow");
  return datesFor(locale).dayTime.format(at);
}

function countdown(t: Translate, at: number, now: number) {
  const mins = Math.round((at - now) / MIN);
  if (mins <= -2) return t("calls.schedule.passed");
  if (mins <= 1) return t("calls.schedule.startingNow");
  if (mins < 60) return t("calls.schedule.inMinutes", { count: mins });
  const hours = Math.floor(mins / 60);
  const rest = mins % 60;
  if (hours < 24) return rest ? t("calls.schedule.inHoursMinutes", { hours, minutes: rest }) : t("calls.schedule.inHours", { hours });
  return t("calls.schedule.inDays", { count: Math.round(hours / 24) });
}

function callLabel(t: Translate, media: CallMedia) {
  return media === "video" ? t("calls.videoCall") : t("calls.voiceCall");
}

/** A booked call's own menu, from a long press or a right click on it (its card in Calls, its band in the chat): call now,
    change it, or delete it, asked first as the form's Delete asks. `open` takes the call and where the press was. */
export function useScheduledCallMenu(onEdit: (call: ScheduledCall) => void) {
  const { state, act, toast } = useApp();
  const { t } = useI18n();
  const router = useRouter();
  const [menu, setMenu] = useState<{ call: ScheduledCall; x: number; y: number } | null>(null);
  const [confirm, setConfirm] = useState<{ title: string; body: string; label: string; danger?: boolean; run: () => void } | null>(null);
  const start = (s: ScheduledCall) => {
    act({ type: "unschedule", id: s.id });
    toast(t("calls.schedule.calling", { name: state.users[s.userId]?.name.split(" ")[0] ?? "" }));
    router.push(`/call/${s.userId}?media=${s.media}&dir=out`);
  };
  const ask = (s: ScheduledCall) =>
    setConfirm({
      title: t("calls.schedule.deleteTitle"),
      body: t("calls.schedule.deleteBody", { name: state.users[s.userId]?.name.split(" ")[0] ?? t("common.someone") }),
      label: t("calls.schedule.delete"),
      danger: true,
      run: () => {
        act({ type: "unschedule", id: s.id });
        toast(t("calls.schedule.cancelled"));
      },
    });
  const call = menu?.call;
  const node = (
    <>
      <ActionMenu
        open={!!menu}
        onClose={() => setMenu(null)}
        title={call ? state.users[call.userId]?.name : undefined}
        anchor={menu ? { x: menu.x, y: menu.y } : null}
        items={
          call
            ? [
                { key: "start", label: call.media === "video" ? t("calls.videoCall") : t("calls.voiceCall"), icon: call.media === "video" ? Video : Phone, onSelect: () => start(call) },
                { key: "edit", label: t("calls.schedule.editTitle"), icon: PenLine, onSelect: () => onEdit(call) },
                { key: "delete", label: t("calls.schedule.delete"), icon: Trash2, danger: true, divider: true, onSelect: () => ask(call) },
              ]
            : []
        }
      />
      <ConfirmSheet state={confirm} onClose={() => setConfirm(null)} />
    </>
  );
  return { open: (s: ScheduledCall, x: number, y: number) => setMenu({ call: s, x, y }), node };
}

/** The calls ahead, one card each, at the top of the Calls screen. A card is the app's own glass with the time as its one
    large thing and a breath of the person's colour in its corner (their avatar carries the rest); pressing it changes the
    call, and the round button starts it now. A phone shows one card across, or a row of them to swipe when there are more;
    a tablet or computer stacks them, side by side only where each still has the room it needs. */
export function UpcomingCalls({ onEdit }: { onEdit: (call: ScheduledCall) => void }) {
  const firstShow = useFirstShow("upcoming-calls");
  const { state, act, toast } = useApp();
  const { t, locale, format } = useI18n();
  const router = useRouter();
  const now = useNow(30_000);
  const menu = useScheduledCallMenu(onEdit);
  if (now === null) return null;
  const upcoming = state.scheduled.filter((s) => s.at > now - 5 * MIN && state.users[s.userId]);
  if (upcoming.length === 0) return null;
  const several = upcoming.length > 1;

  const start = (s: ScheduledCall) => {
    act({ type: "unschedule", id: s.id });
    toast(t("calls.schedule.calling", { name: state.users[s.userId]?.name.split(" ")[0] ?? "" }));
    router.push(`/call/${s.userId}?media=${s.media}&dir=out`);
  };

  return (
    <section className="pt-7" aria-label={t("calls.schedule.upcomingLabel")}>
      {menu.node}
      <div className="flex items-baseline justify-between px-5 pb-3 md:px-6">
        <h3 className="text-[12.5px] font-semibold text-muted-foreground">{t("calls.schedule.upcoming")}</h3>
        <span className="text-[12.5px] text-muted-foreground">{t("calls.schedule.count", { count: upcoming.length })}</span>
      </div>
      <div
        className={cn(
          "px-5 pt-1 pb-3 md:grid md:grid-cols-[repeat(auto-fill,minmax(15.5rem,1fr))] md:gap-3 md:overflow-visible md:px-6",
          // (Room under a row that scrolls sideways for the cards' shadows, which it would otherwise cut, taken back below it.)
          several ? "no-scrollbar flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto max-md:-mb-7 max-md:pb-10" : "flex",
        )}
      >
        {upcoming.map((s, i) => {
          const u = state.users[s.userId];
          const left = s.at - now;
          const soon = left < 10 * MIN && left > -2 * MIN;
          const passed = left <= -2 * MIN;
          return (
            <motion.article
              key={s.id}
              initial={firstShow ? { opacity: 0, transform: "translateY(8px)" } : false}
              animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
              transition={{ ...spring, delay: stagger(i, 0.05) }}
              onContextMenu={(e) => {
                e.preventDefault();
                menu.open(s, e.clientX, e.clientY);
              }}
              className={cn("glass group relative min-w-0 overflow-hidden rounded-[26px] select-none [-webkit-touch-callout:none] md:w-auto", several ? "w-[min(19rem,86%)] shrink-0 snap-start" : "w-full")}
            >
              {/* The person's colour, faintly, from the corner the time sits under. */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 rtl:-scale-x-100"
                style={{ background: `radial-gradient(120% 130% at 100% 0%, hsl(${u.hue} 72% 52% / 0.2), hsl(${(u.hue + 40) % 360} 65% 50% / 0.07) 45%, transparent 72%)` }}
              />
              <button
                onClick={() => onEdit(s)}
                className="focus-inset relative block w-full px-[18px] pt-4 pb-3.5 text-start transition-colors duration-150 hover:bg-foreground/[0.03] active:bg-foreground/[0.055]"
                aria-label={t("calls.schedule.edit", { name: u.name })}
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="flex min-w-0 items-center gap-1.5 text-[12.5px] font-semibold text-muted-foreground">
                    <span className="truncate" suppressHydrationWarning>
                      {scheduleDay(t, locale, s.at, now)}
                    </span>
                    <PenLine size={12} strokeWidth={2} aria-hidden className="shrink-0 opacity-0 transition-opacity duration-150 group-hover:opacity-70 group-focus-within:opacity-70" />
                  </span>
                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium tabular-nums",
                      soon ? "metal" : passed ? "bg-foreground/[0.05] text-muted-foreground" : "bg-foreground/[0.06] text-foreground/85",
                    )}
                    suppressHydrationWarning
                  >
                    {soon && <span className="size-1.5 animate-pulse rounded-full bg-current" />}
                    {countdown(t, s.at, now)}
                  </span>
                </span>
                <span className={cn("mt-2.5 flex min-w-0 items-baseline gap-2 text-[34px] leading-[1.05] font-semibold tracking-[-0.035em] tabular-nums", passed && "text-muted-foreground")} suppressHydrationWarning>
                  <span className="shrink-0">{format.clock(s.at)}</span>
                  {/* An end, if it has one: smaller, after the start, so the start stays the one large thing. */}
                  {s.until && s.until > s.at && (
                    <span className="min-w-0 truncate text-[15px] font-medium tracking-normal text-muted-foreground">
                      <span aria-hidden>– </span>
                      {format.clock(s.until)}
                    </span>
                  )}
                </span>
              </button>

              <div aria-hidden className="mx-[18px] border-t border-foreground/[0.07]" />

              <div className="relative flex items-center gap-3 py-3 ps-[18px] pe-3.5">
                <Avatar name={u.name} hue={u.hue} photo={u.photo} size={40} online={u.online} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14.5px] leading-tight font-semibold">{u.name}</p>
                  <p className="mt-0.5 truncate text-[12.5px] text-muted-foreground">{s.note || callLabel(t, s.media)}</p>
                </div>
                <button
                  onClick={() => start(s)}
                  aria-label={t("calls.schedule.startNow", { name: u.name })}
                  className={cn(
                    "grid size-11 shrink-0 place-items-center rounded-full transition-[scale,background-color] duration-200 hover:scale-105 active:scale-[0.92]",
                    soon ? "metal shadow-[0_12px_22px_-12px_rgb(0_0_0/0.7)]" : "bg-foreground/[0.065] text-foreground hover:bg-foreground/[0.1]",
                  )}
                >
                  {s.media === "video" ? <Video size={18} /> : <Phone size={18} />}
                </button>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}

// Where a new call starts: two hours on, at the next half hour, or, if another call sits near that, the first free half hour.
function startFor(now: number, taken: (at: number) => boolean): number {
  const soon = Math.ceil((now + 2 * 60 * MIN) / SLOT) * SLOT;
  return taken(soon) ? firstFreeSlot(now, taken) : soon;
}

// The first half hour at least an hour away that no other call sits near, from seven in the morning to half past eleven
// at night, over the next fortnight.
function firstFreeSlot(now: number, taken: (at: number) => boolean): number {
  const from = now + 60 * MIN;
  for (let day = 0; day < 14; day++) {
    const d = startOfDay(now);
    d.setDate(d.getDate() + day);
    for (let mins = 7 * 60; mins <= 23 * 60 + 30; mins += 30) {
      const at = new Date(d);
      at.setHours(Math.floor(mins / 60), mins % 60, 0, 0);
      if (at.getTime() > from && !taken(at.getTime())) return at.getTime();
    }
  }
  return Math.ceil((now + DAY) / SLOT) * SLOT;
}

// A note on a call: as long as WhatsApp's titles run in a line or two, and what the server keeps of a plain one.
const NOTE_MAX = 120;
// A call's length when an end is first added, and the longest it can run.
const FIRST_LENGTH = 30 * MIN;
const LONGEST = DAY;

/** Book a call, or change or cancel one. The same sheet from Calls, a person's info and a chat. On a phone it stands at its
    full height from the first frame and keeps it, whatever opens inside it (an end time, a picker), so nothing in it jumps. */
export function ScheduleSheet({
  open,
  onClose,
  initial,
  presetUserId,
}: {
  open: boolean;
  onClose: () => void;
  initial?: ScheduledCall | null;
  presetUserId?: Id;
}) {
  const t = useI18n().t;
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={initial ? t("calls.schedule.editTitle") : t("calls.schedule.title")}
      className={TALL_SHEET}
      bodyClassName="flex flex-col"
    >
      <ScheduleForm initial={initial ?? null} presetUserId={presetUserId} onDone={onClose} />
    </Sheet>
  );
}

// Laid out as WhatsApp's own on an iPhone: who and what it is about, then when it starts (and ends, if it has an end), each a
// day and a time in small pills that open their pickers over the form, then the call type, and the button at the foot.
// Nothing opens in place between the rows: a picker floats over them, and the person is chosen in a sheet of its own, so the
// form keeps its shape whatever is picked.
// `pane`: in a computer's pane (calls.tsx) rather than a sheet: the button follows the form, rather than standing at the foot of
// a window that may be much taller than it.
export function ScheduleForm({ initial, presetUserId, onDone, pane = false }: { initial: ScheduledCall | null; presetUserId?: Id; onDone: () => void; pane?: boolean }) {
  const { state, act, toast, uid } = useApp();
  const { t, locale, format } = useI18n();
  const [opened] = useState(() => Date.now());
  const liveNow = useNow(60_000);
  const now = liveNow ?? opened;

  const people = useMemo(() => orderedPeople(state), [state]);
  const [userId, setUserId] = useState<Id>(initial?.userId ?? presetUserId ?? people[0]?.id ?? "");
  // Someone found on Parley in the picker who isn't among the people this account knows yet.
  const [found, setFound] = useState<User | null>(null);
  const [choosing, setChoosing] = useState(false);
  const [media, setMedia] = useState<CallMedia>(initial?.media ?? "voice");
  const [typeOpen, setTypeOpen] = useState(false);
  const typeButton = useRef<HTMLButtonElement>(null);
  const [note, setNote] = useState(initial?.note ?? "");
  const [confirm, setConfirm] = useState<null | { title: string; body: string; label: string; danger?: boolean; run: () => void }>(null);

  // A time is taken if another call sits within half an hour of it.
  const busy = (candidate: number) => state.scheduled.some((s) => s.id !== initial?.id && Math.abs(s.at - candidate) < SLOT);
  const [at, setAt] = useState(() => initial?.at ?? startFor(opened, busy));
  // The end, as a length from the start: moving the start keeps the call as long as it was.
  const [withEnd, setWithEnd] = useState(() => !!initial?.until && initial.until > initial.at);
  const [length, setLength] = useState(() => (initial?.until && initial.until > initial.at ? initial.until - initial.at : FIRST_LENGTH));
  const until = at + length;

  const person: User | undefined = state.users[userId] ?? (found?.id === userId ? found : undefined);
  const first = person?.name.split(" ")[0] ?? "";
  const problem =
    at <= now - 5 * MIN ? t("calls.schedule.past") : busy(at) ? t("calls.schedule.overlap") : withEnd && (length <= 0 || length > LONGEST) ? t("calls.schedule.endBefore") : null;
  const valid = !!person && !problem;
  const summary = t("calls.schedule.when", { day: scheduleDay(t, locale, at, now), time: format.clock(at) });

  const submit = () => {
    if (!valid || !person) return;
    const call = { userId, media, at, note: note.trim(), ...(withEnd ? { until } : {}) };
    if (initial) {
      act({ type: "reschedule", call: { ...initial, ...call, until: withEnd ? until : undefined } });
      toast(t("calls.schedule.updated", { when: summary, name: first }));
    } else {
      act({ type: "schedule", call: { id: uid(), ...call } });
      toast(t("calls.schedule.scheduled", { when: summary, name: first }));
    }
    onDone();
  };

  const cancel = () => {
    if (!initial) return;
    setConfirm({
      title: t("calls.schedule.deleteTitle"),
      body: t("calls.schedule.deleteBody", { name: state.users[initial.userId]?.name.split(" ")[0] ?? t("common.someone") }),
      label: t("calls.schedule.delete"),
      danger: true,
      run: () => {
        act({ type: "unschedule", id: initial.id });
        toast(t("calls.schedule.cancelled"));
        onDone();
      },
    });
  };

  const MediaIcon = media === "video" ? Video : Phone;
  // A changed call keeps its person: the server books a change with the same two people.
  const fixedPerson = !!initial;

  return (
    <div className="flex flex-1 flex-col gap-6 px-5 pt-1 pb-6 md:px-6">
      {/* Who, and what it is about. */}
      <section className={CARD}>
        {people.length === 0 && !person ? (
          <p className="flex items-center gap-3 px-4 py-3.5 text-[14px] leading-snug text-muted-foreground">
            <Users size={17} strokeWidth={1.8} aria-hidden className="shrink-0" />
            {t("calls.schedule.noContacts")}
          </p>
        ) : (
          <button
            type="button"
            disabled={fixedPerson}
            aria-haspopup="dialog"
            onClick={() => setChoosing(true)}
            aria-label={person ? `${t("calls.schedule.with")}: ${person.name}` : t("calls.schedule.with")}
            className={cn(ROW, "focus-inset text-start transition-colors duration-150 enabled:hover:bg-foreground/[0.065] enabled:active:bg-foreground/[0.1]")}
          >
            <span className="shrink-0 text-muted-foreground">{t("calls.schedule.with")}</span>
            {person && (
              <span className="ms-auto flex min-w-0 items-center gap-2.5">
                <Avatar name={person.name} hue={person.hue} photo={person.photo} size={30} />
                <span className="min-w-0 truncate font-semibold" dir="auto">
                  {person.name}
                </span>
              </span>
            )}
            {!fixedPerson && <ChevronRight size={17} strokeWidth={2} aria-hidden className="-me-1 shrink-0 text-muted-foreground/70 rtl:-scale-x-100" />}
          </button>
        )}
        <span aria-hidden className={SEP} />
        <label className="relative block px-4 pt-3 pb-6">
          <span className="sr-only">{t("calls.schedule.note")}</span>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value.slice(0, NOTE_MAX))}
            maxLength={NOTE_MAX}
            rows={3}
            dir="auto"
            placeholder={t("calls.schedule.notePlaceholder")}
            className="block h-[66px] w-full resize-none bg-transparent text-[15.5px] leading-[22px] outline-none placeholder:text-muted-foreground"
          />
          <span aria-hidden className="pointer-events-none absolute end-4 bottom-2 text-[12px] text-muted-foreground/80 tabular-nums">
            {format.number(NOTE_MAX - note.length)}
          </span>
        </label>
      </section>

      {/* When: the start, an end if it has one, and whether it does. */}
      <div>
        <section className={CARD} aria-label={t("calls.schedule.time")}>
          <WhenRow label={t("calls.schedule.starts")} value={at} min={now} max={now + 366 * DAY} onChange={setAt} />
          <Folding show={withEnd} id="ends">
            <span aria-hidden className={SEP} />
            <WhenRow label={t("calls.schedule.ends")} value={until} min={at} max={at + LONGEST} onChange={(end) => setLength(end - at)} />
          </Folding>
          <span aria-hidden className={SEP} />
          <div className={ROW}>
            <span className="min-w-0 flex-1">{t("calls.schedule.includeEnd")}</span>
            <Switch
              checked={withEnd}
              onChange={(on) => {
                setWithEnd(on);
                if (on && (length <= 0 || length > LONGEST)) setLength(FIRST_LENGTH);
              }}
              label={t("calls.schedule.includeEnd")}
            />
          </div>
        </section>
        <Folding show={!!problem} id="problem">
          <p role="alert" className="px-4 pt-2 text-[13px] leading-snug text-(--danger)">
            {problem}
          </p>
        </Folding>
      </div>

      {/* Voice or video, from a small menu, as WhatsApp's Call type is. */}
      <section className={CARD}>
        <button
          ref={typeButton}
          type="button"
          data-popover-anchor
          aria-haspopup="menu"
          aria-expanded={typeOpen}
          onClick={() => setTypeOpen(true)}
          className={cn(ROW, "focus-inset text-start transition-colors duration-150 hover:bg-foreground/[0.065] active:bg-foreground/[0.1]")}
        >
          <span className="min-w-0 flex-1 truncate">{t("calls.callType")}</span>
          <span className="flex shrink-0 items-center gap-2 text-muted-foreground">
            <MediaIcon size={19} strokeWidth={1.9} aria-hidden />
            <span className="text-[16.5px] font-medium">{media === "video" ? t("calls.video") : t("calls.voice")}</span>
            <ChevronsUpDown size={17} strokeWidth={2} aria-hidden />
          </span>
        </button>
      </section>
      <Popover open={typeOpen} onClose={() => setTypeOpen(false)} anchor={typeButton} title={t("calls.callType")} width={250} height={136}>
        <div role="menu" aria-label={t("calls.callType")} className="flex flex-col">
          {(["voice", "video"] as const).map((m) => {
            const Icon = m === "video" ? Video : Phone;
            const on = media === m;
            return (
              <button
                key={m}
                type="button"
                role="menuitemradio"
                aria-checked={on}
                onClick={() => {
                  setMedia(m);
                  setTypeOpen(false);
                }}
                className="focus-inset flex h-[54px] items-center gap-3.5 rounded-[17px] px-3.5 text-start text-[17px] font-medium transition-colors duration-150 hover:bg-foreground/[0.06] active:bg-foreground/[0.09]"
              >
                <Icon size={21} strokeWidth={1.9} aria-hidden className="shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1 truncate">{m === "video" ? t("calls.video") : t("calls.voice")}</span>
                <Tick on={on} size={17} strokeWidth={2.4} />
              </button>
            );
          })}
        </div>
      </Popover>

      {/* Pinned to the foot of the sheet, so the action stays in reach. */}
      <div className={cn("sheet-foot flex flex-col gap-2", pane ? "-mt-2" : "mt-auto")}>
        <Button className="w-full" onClick={submit} disabled={!valid}>
          <MediaIcon size={media === "video" ? 17 : 16} />
          {initial ? t("calls.schedule.save") : t("calls.schedule.submit")}
        </Button>
        {initial && (
          <Button variant="danger" className="w-full" onClick={cancel}>
            <Trash2 size={16} /> {t("calls.schedule.delete")}
          </Button>
        )}
      </div>
      <ContactSheet
        open={choosing}
        onClose={() => setChoosing(false)}
        title={t("calls.pick.title")}
        onPick={(id, who) => {
          setUserId(id);
          setFound(state.users[id] ? null : who);
          setChoosing(false);
        }}
      />
      <ConfirmSheet state={confirm} onClose={() => setConfirm(null)} />
    </div>
  );
}

const CARD = "glass overflow-hidden rounded-[22px]";
const ROW = "flex min-h-[52px] w-full flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-2 text-[15.5px]";
const SEP = "ms-4 block h-px bg-foreground/[0.07]";

// One moment of the call (its start, or its end): its name, then the day and the time each in a small pill, as an iPhone's
// date and time read in a form. A pill opens its picker in a card over the form: the month for the day, the wheels for the time.
function WhenRow({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (at: number) => void }) {
  const { locale, format } = useI18n();
  const dayButton = useRef<HTMLButtonElement>(null);
  const timeButton = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState<"day" | "time" | null>(null);
  const otherYear = new Date(value).getFullYear() !== new Date().getFullYear();
  const day = otherYear ? new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short", year: "numeric" }).format(value) : datesFor(locale).dayTime.format(value);
  const longDay = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long" }).format(value);
  const pill = pillClass;
  return (
    <div className={ROW}>
      <span className="min-w-0 flex-1 truncate">{label}</span>
      <span className="ms-auto flex shrink-0 items-center gap-2">
        <button ref={dayButton} type="button" data-popover-anchor aria-haspopup="dialog" aria-expanded={open === "day"} aria-label={`${label}: ${longDay}`} onClick={() => setOpen("day")} className={pill(open === "day")} suppressHydrationWarning>
          {day}
        </button>
        <button ref={timeButton} type="button" data-popover-anchor aria-haspopup="dialog" aria-expanded={open === "time"} aria-label={`${label}: ${format.clock(value)}`} onClick={() => setOpen("time")} className={pill(open === "time")} suppressHydrationWarning>
          {format.clock(value)}
        </button>
      </span>
      <Popover open={open === "day"} onClose={() => setOpen(null)} anchor={dayButton} title={label} width={340} height={372}>
        <MonthCalendar
          key={monthOf(value)}
          value={value}
          min={min}
          max={max}
          onPick={(d) => {
            onChange(withDay(value, d));
            setOpen(null);
          }}
        />
      </Popover>
      <Popover open={open === "time"} onClose={() => setOpen(null)} anchor={timeButton} title={label} width={292} height={256}>
        <p className="px-2 pt-0.5 pb-2 text-[13px] font-semibold text-muted-foreground">{label}</p>
        <TimeWheels value={value} onChange={onChange} />
      </Popover>
    </div>
  );
}

function orderedPeople(state: State) {
  const people = Object.values(state.users).filter((u) => !u.isMe && !state.blocked.includes(u.id));
  const rank = (id: Id) => {
    const fav = state.favorites.indexOf(id);
    return fav === -1 ? Number.MAX_SAFE_INTEGER : fav;
  };
  return people.sort((a, b) => rank(a.id) - rank(b.id) || a.name.localeCompare(b.name));
}

// ----- Scheduling a message -----

const YEAR = 365 * DAY;

// The start of the month a time falls in, at local midnight.
function monthOf(ts: number) {
  const d = new Date(ts);
  return new Date(d.getFullYear(), d.getMonth(), 1).getTime();
}

function addMonths(month: number, n: number) {
  const d = new Date(month);
  return new Date(d.getFullYear(), d.getMonth() + n, 1).getTime();
}

// The day a week starts on in the person's locale (1 Monday … 7 Sunday), from Intl where the browser knows it.
function firstWeekday(locale: string): number {
  try {
    const loc = new Intl.Locale(locale) as Intl.Locale & { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } };
    const info = loc.getWeekInfo?.() ?? loc.weekInfo;
    if (info?.firstDay) return info.firstDay;
  } catch {
    // An older browser: the usual answer below.
  }
  return /^en(-US)?$/i.test(locale) || /-(US|CA|BR|IN|JP)$/i.test(locale) || locale === "pt" ? 7 : 1;
}

// Whether the locale tells the time on a 12-hour clock, and the words for morning and afternoon on it.
function clockStyle(locale: string) {
  const cycle = new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions().hourCycle;
  const h12 = cycle === "h12" || cycle === "h11";
  const period = (h: number) => {
    const at = new Date(2024, 0, 1, h);
    return new Intl.DateTimeFormat(locale, { hour: "numeric", hour12: true }).formatToParts(at).find((p) => p.type === "dayPeriod")?.value ?? (h < 12 ? "AM" : "PM");
  };
  return { h12, am: period(9), pm: period(21) };
}

/** Books the composer's words to go later. Quick picks first, then the date and the time, each in a picker of the
 *  app's own: a month calendar, and wheels for the hour and minute. The words show at the top, as they will go. */
// `chat`: the chat it goes to, so the words show in its own bubbles, as they will be sent.
export function ScheduleMessageSheet({
  open,
  words,
  online = false,
  chat,
  onClose,
  onSchedule,
}: {
  open: boolean;
  words: string;
  online?: boolean;
  chat?: { bubble?: string; wallpaper?: string } | null;
  onClose: () => void;
  onSchedule: (sendAt: number, repeat?: Repeat) => Promise<boolean>;
}) {
  const t = useI18n().t;
  return (
    <Sheet open={open} onClose={onClose} title={t("thread.schedule.title")}>
      <ScheduleMessageForm words={words} online={online} chat={chat} onDone={onClose} onSchedule={onSchedule} />
    </Sheet>
  );
}

// The words being scheduled, as the message will look in the chat: its bubble, in the chat's own colour and shape. A long
// message shows its first lines, and opens in full with Show more (and folds again with Show less).
function WordsPreview({ words, chat }: { words: string; chat?: { bubble?: string; wallpaper?: string } | null }) {
  const { t } = useI18n();
  const look = useChatLook(chat);
  const text = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);
  useLayoutEffect(() => {
    const el = text.current;
    if (el && !open) setLong(el.scrollHeight > el.clientHeight + 2);
  }, [words, open]);
  return (
    <div {...look.scope} className="flex justify-end pe-2.5">
      <div className="relative max-w-[86%] min-w-0 rounded-(--bubble-radius) rounded-se-(--bubble-corner) bg-(--bubble-out) text-(--bubble-out-text) [box-shadow:var(--bubble-out-shadow)]">
        <Tail mine />
        <p ref={text} dir="auto" className={cn("px-3.5 pt-2 text-start text-[15px] leading-snug whitespace-pre-wrap [overflow-wrap:anywhere]", open ? "pb-2" : "line-clamp-4 pb-2", long && "pb-0")}>
          {words}
        </p>
        {long && (
          <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="flex items-center gap-1 px-3.5 pt-0.5 pb-2 text-[13.5px] font-semibold opacity-80 transition-opacity hover:opacity-100">
            {open ? t("thread.text.less") : t("thread.text.more")}
            <ChevronDown size={15} strokeWidth={2.2} aria-hidden className={cn("transition-transform duration-200", open && "rotate-180")} />
          </button>
        )}
      </div>
    </div>
  );
}

// `online`: offer "When online" (lib/when-online.ts), which sends as soon as the other person is online rather than at a time.
// The words for each repeat (lib/repeat.ts), "Never" first.
export const REPEAT_KEY = { daily: "thread.schedule.repeatDaily", weekly: "thread.schedule.repeatWeekly", monthly: "thread.schedule.repeatMonthly", yearly: "thread.schedule.repeatYearly" } as const;

function ScheduleMessageForm({
  words,
  online,
  chat,
  onDone,
  onSchedule,
}: {
  words: string;
  online: boolean;
  chat?: { bubble?: string; wallpaper?: string } | null;
  onDone: () => void;
  onSchedule: (sendAt: number, repeat?: Repeat) => Promise<boolean>;
}) {
  const { t, locale, format } = useI18n();
  const liveNow = useNow(15_000);
  const [opened] = useState(() => Date.now());
  const now = liveNow ?? opened;
  // Opens on an hour from now, on the next five minutes.
  const [at, setAt] = useState(() => Math.ceil((opened + 60 * MIN) / (5 * MIN)) * 5 * MIN);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(false);
  // Repeat: off, or every day, week, month or year from the time picked. "When online" doesn't repeat.
  const [repeat, setRepeat] = useState<Repeat | null>(null);
  const waiting = isWhenOnline(at);
  const tooSoon = !waiting && at < now + MIN;
  const tooFar = !waiting && at > now + YEAR;
  const bad = tooSoon || tooFar;

  const choose = (next: number) => {
    setAt(next);
    setProblem(false);
  };

  const submit = async () => {
    if (bad || busy) {
      setProblem(true);
      return;
    }
    setBusy(true);
    // A request that can't reach the server counts as not booked, so the sheet is usable again.
    const booked = await onSchedule(at, waiting ? undefined : (repeat ?? undefined)).catch(() => false);
    setBusy(false);
    if (booked) {
      playAppSound("success");
      onDone();
    }
  };

  const day = datesFor(locale).dayTime.format(at);
  const time = format.clock(at);

  return (
    <div className="flex min-h-full flex-col">
      <div className="flex flex-col gap-4 px-5 pb-4 md:px-6">
        {/* The words, as they will go. */}
        {words && <WordsPreview words={words} chat={chat} />}

        <QuickTimes value={at} now={now} online={online ? { on: waiting } : undefined} onPick={(key) => choose(key === "online" ? WHEN_ONLINE : quickAt(key, Date.now()))} />

        {/* "When online" has no time and no repeat: they fold away, and open again for a time. */}
        <AnimatePresence initial={false}>
          {!waiting && (
            <Reveal key="when">
              <div className="flex flex-col gap-4">
                <DateTimeCard value={at} min={now} max={now + YEAR} onChange={choose} />
                <div role="group" aria-labelledby="schedule-repeat" className="flex flex-col gap-2">
                  <p id="schedule-repeat" className="px-1 text-[12.5px] font-medium text-muted-foreground">{t("thread.schedule.repeat")}</p>
                  <ChoiceRow chosen={repeat ?? "never"}>
                    {([null, ...REPEATS] as (Repeat | null)[]).map((r) => (
                      <button
                        key={r ?? "never"}
                        type="button"
                        role="radio"
                        aria-checked={repeat === r}
                        onClick={() => setRepeat(r)}
                        data-repeat={r ?? "never"}
                        data-pill-on={repeat === r ? "" : undefined}
                        className={choiceChip(repeat === r)}
                      >
                        {r ? t(REPEAT_KEY[r]) : t("thread.schedule.repeatNever")}
                      </button>
                    ))}
                  </ChoiceRow>
                  <AnimatePresence initial={false}>
                    {repeat && (
                      <Reveal key="note">
                        <p className="px-1 text-[12.5px] leading-snug text-muted-foreground">{t("thread.schedule.repeatNote")}</p>
                      </Reveal>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </Reveal>
          )}
        </AnimatePresence>

      </div>

      <div className="mt-auto flex flex-col gap-2 px-5 pt-1 pb-5 md:px-6">
        {(problem || bad) && (
          <p role="alert" className="text-center text-[12.5px] leading-snug text-(--danger)">
            {t("errors.schedule.badTime")}
          </p>
        )}
        <Button className="w-full" disabled={busy || bad} onClick={() => void submit()}>
          {waiting ? <Wifi size={16} /> : <CalendarClock size={16} />}
          <span suppressHydrationWarning className="truncate">{waiting ? t("thread.schedule.actionOnline") : t("thread.schedule.actionAt", { when: `${day}, ${time}` })}</span>
        </Button>
      </div>
    </div>
  );
}

// The quick picks as a row of equal tiles, each with what it is and the time it comes to, so none of them wraps under the others
// on a phone: an hour on, this evening (left out once it has passed: its time would be tomorrow's), tomorrow morning, and,
// where it applies, when they're next online. The one in hand is lit, and the light glides to the next one picked.
export type QuickTime = "hour" | "evening" | "morning" | "online";
export function QuickTimes({ value, now, onPick, online }: { value: number; now: number; onPick: (key: QuickTime) => void; online?: { on: boolean } }) {
  const { t, format } = useI18n();
  const light = useId();
  const today = new Date(now).toDateString();
  const tiles: { key: QuickTime; icon: LucideIcon; title: string; at: number | null }[] = [
    { key: "hour", icon: Clock3, title: t("chats.reminder.inHour"), at: quickAt("hour", now) },
    ...(new Date(quickAt("evening", now)).toDateString() === today ? [{ key: "evening" as const, icon: Moon, title: t("chats.reminder.tonight"), at: quickAt("evening", now) }] : []),
    { key: "morning", icon: Sunrise, title: t("calls.schedule.tomorrow"), at: quickAt("morning", now) },
    ...(online ? [{ key: "online" as const, icon: Wifi, title: t("thread.schedule.online"), at: null }] : []),
  ];
  const cols = tiles.length === 4 ? "grid-cols-2 min-[440px]:grid-cols-4" : tiles.length === 3 ? "grid-cols-3" : "grid-cols-2";
  return (
    <div className={cn("grid gap-2", cols)} data-quick-times>
      {tiles.map((q) => {
        const on = q.key === "online" ? !!online?.on : !online?.on && q.at !== null && Math.abs(q.at - value) < MIN;
        const Icon = q.icon;
        return (
          // Every tile keeps its own glass under it, picked or not, and the light glides over them from one to the next:
          // nothing under the light appears or goes as it passes. A pointer over a tile washes it a little; it doesn't lift,
          // since a tile is a choice, not a card that opens.
          <button
            key={q.key}
            type="button"
            aria-pressed={on}
            aria-label={q.at === null ? q.title : `${q.title}, ${format.clock(q.at)}`}
            onClick={() => onPick(q.key)}
            data-quick={q.key}
            className={cn(
              "group relative flex min-h-[72px] min-w-0 flex-col items-center justify-center gap-0.5 rounded-[18px] px-2 py-2 text-center transition-[color,scale] duration-200 ease-out active:scale-[0.97]",
              on && "text-(--metal-text)",
            )}
          >
            <span aria-hidden className="glass absolute inset-0 rounded-[18px]" />
            <span aria-hidden className={cn("absolute inset-0 rounded-[18px] bg-foreground/0 transition-colors duration-150", !on && "group-hover:bg-foreground/[0.065]")} />
            {on && <motion.span layoutId={light} aria-hidden className="metal absolute inset-0 rounded-[18px]" transition={spring} />}
            <Icon aria-hidden size={18} strokeWidth={1.9} className={cn("relative mb-0.5 transition-colors duration-200", on ? "text-(--metal-text)/90" : "text-muted-foreground")} />
            <span className="relative w-full truncate text-[13.5px] leading-tight font-semibold">{q.title}</span>
            {q.at !== null && (
              <span suppressHydrationWarning className={cn("relative text-[12px] leading-tight tabular-nums transition-colors duration-200", on ? "text-(--metal-text)/75" : "text-muted-foreground")}>
                {format.clock(q.at)}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// The three quick picks, worked out from a moment: an hour on (to the minute), eight this evening (tomorrow evening once
// that has passed), and nine tomorrow morning. A channel's Schedule post and a status update booked for later offer the same
// three (channel-schedule.tsx, status-schedule.tsx).
export function quickAt(key: "hour" | "evening" | "morning", from: number): number {
  // An hour on, to the next five minutes (9:15, not 9:14), the time a new schedule starts at, so In 1 hour is lit from the start.
  if (key === "hour") return Math.ceil((from + 60 * MIN) / (5 * MIN)) * 5 * MIN;
  const d = new Date(from);
  if (key === "evening") {
    d.setHours(20, 0, 0, 0);
    if (d.getTime() < from + MIN) d.setDate(d.getDate() + 1);
    return d.getTime();
  }
  d.setDate(d.getDate() + 1);
  d.setHours(9, 0, 0, 0);
  return d.getTime();
}

// The same time of day on another day.
function withDay(at: number, day: number) {
  const from = new Date(at);
  const d = new Date(day);
  d.setHours(from.getHours(), from.getMinutes(), 0, 0);
  return d.getTime();
}

// A day and a time, as a card of two rows (Date, Time) in the device's own formats, each with its value in a small pill that
// opens its picker in a card over the form (a month calendar between `min` and `max`, or wheels for the hour and minute), as an
// iPhone's own date and time do: nothing opens between the rows, so the sheet around it keeps its size. A day in another year
// shows its year. Schedule message, a group's New event, reminders and the rest use it.
export function DateTimeCard({ value, min, max, onChange }: { value: number; min: number; max: number; onChange: (at: number) => void }) {
  const { t, locale, format } = useI18n();
  const otherYear = new Date(value).getFullYear() !== new Date(min).getFullYear();
  const day = otherYear ? new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short", year: "numeric" }).format(value) : datesFor(locale).dayTime.format(value);
  return (
    <div className="glass overflow-hidden rounded-[22px]">
      <PillRow label={t("thread.schedule.date")} value={day} width={340} height={372}>
        {(close) => (
          <MonthCalendar
            key={monthOf(value)}
            value={value}
            min={min}
            max={max}
            onPick={(d) => {
              onChange(withDay(value, d));
              close();
            }}
          />
        )}
      </PillRow>
      <span aria-hidden className="mx-4 block h-px bg-foreground/[0.07]" />
      <PillRow label={t("thread.schedule.time")} value={format.clock(value)} width={292} height={256}>
        {() => <TimeWheels value={value} onChange={onChange} />}
      </PillRow>
    </div>
  );
}

// The pill a day or a time sits in, lit while its picker is open.
const pillClass = (on: boolean) =>
  cn(
    "h-9 shrink-0 rounded-[11px] px-3 text-[15px] font-medium tabular-nums transition-[background-color,color,scale] duration-150 active:scale-[0.96]",
    on ? "metal" : "bg-foreground/[0.065] hover:bg-foreground/[0.1]",
  );

// A row of the date and time card: its name, and its value in a pill that opens the picker over the form.
function PillRow({ label, value, width, height, children }: { label: string; value: string; width: number; height: number; children: (close: () => void) => ReactNode }) {
  const pill = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <div className="flex min-h-[52px] flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-2">
      <span className="min-w-0 flex-1 text-[15px]">{label}</span>
      <button ref={pill} type="button" data-popover-anchor aria-haspopup="dialog" aria-expanded={open} aria-label={`${label}: ${value}`} onClick={() => setOpen(true)} className={cn(pillClass(open), "ms-auto")} suppressHydrationWarning>
        {value}
      </button>
      <Popover open={open} onClose={() => setOpen(false)} anchor={pill} title={label} width={width} height={height}>
        {children(() => setOpen(false))}
      </Popover>
    </div>
  );
}

// A day in the past, picked from the same month calendar: between `min` and `max`, with only the days `allowed` says open (a
// chat's search by date opens the days that have messages). Today is ringed.
export function DayCalendar({ value, min, max, allowed, onPick }: { value: number; min: number; max: number; allowed: (day: number) => boolean; onPick: (day: number) => void }) {
  const [today] = useState(() => startOfDay(Date.now()).getTime());
  return <MonthCalendar value={value} min={min} max={max} allowed={allowed} today={today} onPick={onPick} />;
}

// A month at a time: the weekdays across the top in the person's order, today ringed, the chosen day in metal, and days
// before today or more than a year on greyed out (or, given `allowed`, the days it doesn't allow).
function MonthCalendar({ value, min, max, onPick, allowed, today: ringed }: { value: number; min: number; max: number; onPick: (day: number) => void; allowed?: (day: number) => boolean; today?: number }) {
  const { t, locale, format } = useI18n();
  const [month, setMonth] = useState(() => monthOf(value));
  const first = firstWeekday(locale);
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "narrow" });
  const longDay = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", ...(allowed ? { year: "numeric" } : {}) });
  const title = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(month);
  const start = new Date(month);
  // Jan 4 2026 is a Sunday: weekday n (1 Monday … 7 Sunday) is Jan 4 + n.
  const heads = Array.from({ length: 7 }, (_, i) => weekday.format(new Date(2026, 0, 4 + (((first - 1 + i) % 7) + 1))));
  const lead = (start.getDay() + 7 - (first % 7)) % 7;
  const daysIn = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();
  const earliest = startOfDay(min).getTime();
  const today = ringed ?? earliest;
  const last = startOfDay(max).getTime();
  const chosen = startOfDay(value).getTime();
  const canBack = month > monthOf(min);
  const canOn = addMonths(month, 1) <= monthOf(max);
  const cells: (number | null)[] = [...Array.from({ length: lead }, () => null), ...Array.from({ length: daysIn }, (_, i) => new Date(start.getFullYear(), start.getMonth(), i + 1).getTime())];

  return (
    <div className="px-3 pt-1 pb-3">
      <div className="flex items-center gap-1 px-1 pb-1">
        <p className="min-w-0 flex-1 truncate ps-1 text-[14.5px] font-semibold" aria-live="polite">{title}</p>
        <IconButton label={t("thread.schedule.prevMonth")} icon={ChevronLeft} mirror tone="ghost" size="sm" disabled={!canBack} onClick={() => setMonth((m) => addMonths(m, -1))} />
        <IconButton label={t("thread.schedule.nextMonth")} icon={ChevronRight} mirror tone="ghost" size="sm" disabled={!canOn} onClick={() => setMonth((m) => addMonths(m, 1))} />
      </div>
      <div className="grid grid-cols-7 text-center" aria-hidden>
        {heads.map((h, i) => (
          <span key={i} className="py-1.5 text-[11.5px] font-semibold text-muted-foreground">{h}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-1" role="group" aria-label={title}>
        {cells.map((d, i) => {
          if (d === null) return <span key={`b-${i}`} />;
          const off = d < earliest || d > last || (allowed ? !allowed(d) : false);
          const on = d === chosen;
          const isToday = d === today;
          return (
            <span key={d} className="grid place-items-center">
              <button
                type="button"
                disabled={off}
                aria-pressed={on}
                aria-label={longDay.format(d)}
                onClick={() => onPick(d)}
                className={cn(
                  "relative grid size-10 place-items-center rounded-full text-[14.5px] tabular-nums transition-[background-color,transform] duration-150 active:scale-[0.92] disabled:pointer-events-none",
                  on ? "metal font-semibold" : off ? "text-muted-foreground/40" : "hover:bg-foreground/[0.06]",
                  isToday && !on && "font-semibold ring-1 ring-foreground/25 ring-inset",
                )}
              >
                {format.number(new Date(d).getDate())}
              </button>
            </span>
          );
        })}
      </div>
    </div>
  );
}

const WHEEL_ROW = 40;
const WHEEL_SHOWN = 5;

// The hour and minute (and morning or afternoon, on a 12-hour clock) as wheels that scroll and settle on a value, with
// the chosen row lit across all of them. Arrow keys step each wheel.
export function TimeWheels({ value, onChange }: { value: number; onChange: (at: number) => void }) {
  const { t, locale } = useI18n();
  const style = clockStyle(locale);
  const digits = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2, useGrouping: false });
  const plain = new Intl.NumberFormat(locale, { useGrouping: false });
  const d = new Date(value);
  const hours = d.getHours();
  const minutes = d.getMinutes();
  const set = (h: number, m: number) => {
    const next = new Date(value);
    next.setHours(h, m, 0, 0);
    onChange(next.getTime());
  };
  const pm = hours >= 12;
  return (
    <div className="relative mx-4 mb-4 flex justify-center gap-1" dir="ltr">
      <span aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 h-10 -translate-y-1/2 rounded-[14px] bg-foreground/[0.06]" />
      {style.h12 ? (
        <Wheel
          label={t("thread.schedule.hour")}
          values={[12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]}
          value={hours % 12 === 0 ? 12 : hours % 12}
          show={(h) => plain.format(h)}
          onChange={(h) => set((h % 12) + (pm ? 12 : 0), minutes)}
        />
      ) : (
        <Wheel label={t("thread.schedule.hour")} values={Array.from({ length: 24 }, (_, i) => i)} value={hours} show={(h) => digits.format(h)} onChange={(h) => set(h, minutes)} />
      )}
      <span aria-hidden className="grid w-3 place-items-center text-[20px] font-semibold text-muted-foreground">:</span>
      <Wheel label={t("thread.schedule.minute")} values={Array.from({ length: 60 }, (_, i) => i)} value={minutes} show={(m) => digits.format(m)} onChange={(m) => set(hours, m)} />
      {style.h12 && (
        <Wheel label={t("thread.schedule.period")} values={[0, 1]} value={pm ? 1 : 0} show={(p) => (p ? style.pm : style.am)} onChange={(p) => set((hours % 12) + (p ? 12 : 0), minutes)} wide />
      )}
    </div>
  );
}

function Wheel({ label, values, value, show, onChange, wide = false }: { label: string; values: number[]; value: number; show: (v: number) => string; onChange: (v: number) => void; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const settle = useRef<number | undefined>(undefined);
  const index = Math.max(0, values.indexOf(value));
  const first = useRef(true);
  // Where the wheel is gliding to after a value was chosen elsewhere (a quick pick, an arrow key). Until it gets there, its
  // scrolling isn't read as a choice, so a slow glide (a busy phone) can't settle on a row it passes on the way.
  const gliding = useRef<number | null>(null);

  // The wheel follows a value chosen elsewhere, and starts on its value without moving.
  useEffect(() => {
    const el = ref.current;
    const smooth = !first.current;
    first.current = false;
    if (!el || Math.round(el.scrollTop / WHEEL_ROW) === index) return;
    gliding.current = smooth ? index * WHEEL_ROW : null;
    el.scrollTo({ top: index * WHEEL_ROW, behavior: smooth ? "smooth" : "auto" });
  }, [index]);
  useEffect(() => () => window.clearTimeout(settle.current), []);

  const step = (by: number) => {
    const next = values[Math.min(values.length - 1, Math.max(0, index + by))];
    if (next !== undefined && next !== value) onChange(next);
  };

  // With a mouse the wheel can be dragged as a finger drags it: its snapping waits while it moves, and on letting go it glides
  // to the nearest row. A press that didn't move is still a tap on that row.
  const drag = useRef<{ y: number; top: number; moved: boolean; id: number } | null>(null);
  const swallow = useRef(false);
  const endDrag = () => {
    const d = drag.current;
    drag.current = null;
    const el = ref.current;
    if (!d?.moved || !el) return;
    swallow.current = true;
    el.style.scrollSnapType = "";
    el.scrollTo({ top: Math.round(el.scrollTop / WHEEL_ROW) * WHEEL_ROW, behavior: "smooth" });
  };

  return (
    <div
      ref={ref}
      role="spinbutton"
      tabIndex={0}
      aria-label={label}
      aria-valuenow={value}
      aria-valuetext={show(value)}
      aria-valuemin={values[0]}
      aria-valuemax={values[values.length - 1]}
      onKeyDown={(e) => {
        if (e.key === "ArrowUp" || e.key === "ArrowDown") {
          e.preventDefault();
          step(e.key === "ArrowDown" ? 1 : -1);
        }
      }}
      // A finger, a mouse wheel or a tap on a row takes over from a glide.
      onPointerDown={(e) => {
        gliding.current = null;
        if (e.pointerType !== "mouse" || e.button !== 0 || !ref.current) return;
        drag.current = { y: e.clientY, top: ref.current.scrollTop, moved: false, id: e.pointerId };
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        const el = ref.current;
        if (!d || !el || e.pointerId !== d.id) return;
        const dy = e.clientY - d.y;
        if (!d.moved && Math.abs(dy) < 4) return;
        if (!d.moved) {
          d.moved = true;
          el.setPointerCapture(e.pointerId);
          el.style.scrollSnapType = "none";
        }
        el.scrollTop = d.top - dy;
      }}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onClickCapture={(e) => {
        if (!swallow.current) return;
        swallow.current = false;
        e.preventDefault();
        e.stopPropagation();
      }}
      onWheel={() => (gliding.current = null)}
      onScroll={(e) => {
        const el = e.currentTarget;
        window.clearTimeout(settle.current);
        if (gliding.current !== null) {
          if (Math.abs(el.scrollTop - gliding.current) < 2) gliding.current = null;
          return;
        }
        // Once the wheel stops, the row in the middle is the value.
        settle.current = window.setTimeout(() => {
          const at = Math.min(values.length - 1, Math.max(0, Math.round(el.scrollTop / WHEEL_ROW)));
          if (values[at] !== value) onChange(values[at]);
        }, 90);
      }}
      className={cn(
        "no-scrollbar relative cursor-grab snap-y snap-mandatory overflow-y-auto overscroll-contain rounded-[14px] outline-none select-none focus-visible:ring-2 focus-visible:ring-foreground/25 active:cursor-grabbing",
        wide ? "w-[72px]" : "w-16",
      )}
      style={{
        height: WHEEL_ROW * WHEEL_SHOWN,
        paddingBlock: WHEEL_ROW * Math.floor(WHEEL_SHOWN / 2),
        maskImage: "linear-gradient(to bottom, transparent, #000 32%, #000 68%, transparent)",
        WebkitMaskImage: "linear-gradient(to bottom, transparent, #000 32%, #000 68%, transparent)",
      }}
    >
      {values.map((v) => (
        <button
          key={v}
          type="button"
          tabIndex={-1}
          aria-hidden
          onClick={() => ref.current?.scrollTo({ top: values.indexOf(v) * WHEEL_ROW, behavior: "smooth" })}
          className={cn("grid h-10 w-full snap-center place-items-center text-[20px] tabular-nums transition-[color,font-weight] duration-150", v === value ? "font-semibold text-foreground" : "text-muted-foreground")}
        >
          {show(v)}
        </button>
      ))}
    </div>
  );
}
