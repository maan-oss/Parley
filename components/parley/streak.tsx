"use client";

import "./x-motion.css";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Check, Leaf, Lock, Snowflake } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Chat, Message } from "@/lib/types";
import { dayNumber, PLANT_DAYS, STREAK_FROM, streakOf, type Streak } from "@/lib/streak";
import { PLANTS, plantShapes, SKIES, type PlantKind } from "@/lib/plants";
import { useI18n } from "./i18n";
import { useApp } from "./provider";
import { Button, Row, Sheet, Switch, useReduceMotion } from "./ui";
import { RollText } from "./roll-text";

// Two people's streak: the days both wrote, in a row, shown as a plant that grows with them and a garden of the ones grown before
// (lib/streak.ts, lib/plants.ts). It is worked out here, from the messages this browser has; only the days found are kept, on
// this device, so days whose messages are no longer here still count.

const OFF = "parley.streak.off";
const offListeners = new Set<() => void>();
const isOn = () => {
  try {
    return localStorage.getItem(OFF) !== "1";
  } catch {
    return true;
  }
};
const listen = (f: () => void) => {
  offListeners.add(f);
  return () => void offListeners.delete(f);
};
export function useStreaksOn(): boolean {
  return useSyncExternalStore(listen, isOn, () => false);
}
function turn(on: boolean) {
  try {
    if (on) localStorage.removeItem(OFF);
    else localStorage.setItem(OFF, "1");
  } catch {
    // Without storage it stays as it is.
  }
  offListeners.forEach((f) => f());
}

const EMPTY: Message[] = [];
const keptDays = new Map<string, Set<number>>();
function daysOf(me: string, chatId: string, messages: readonly Message[]): Set<number> {
  const at = `parley.streak.${me}.${chatId}`;
  let days = keptDays.get(at);
  if (!days) {
    try {
      days = new Set((localStorage.getItem(at) ?? "").split(",").filter(Boolean).map(Number));
    } catch {
      days = new Set();
    }
    keptDays.set(at, days);
  }
  const mine = new Set<number>();
  const theirs = new Set<number>();
  for (const m of messages) if (m.kind !== "system" && m.senderId) (m.senderId === me ? mine : theirs).add(dayNumber(m.createdAt));
  let grew = false;
  for (const d of mine)
    if (theirs.has(d) && !days.has(d)) {
      days.add(d);
      grew = true;
    }
  if (grew)
    try {
      localStorage.setItem(at, [...days].sort((a, b) => a - b).slice(-800).join(","));
    } catch {
      // Not kept: worked out again next time.
    }
  return days;
}

// The chat's streak, or null when it isn't one (or streaks are off, or it isn't a chat between two people).
export function useStreak(chat: Chat): Streak | null {
  const { state } = useApp();
  const on = useStreaksOn();
  const messages = state.messages[chat.id] ?? EMPTY;
  const last = messages.at(-1)?.id;
  const two = on && chat.kind === "direct" && chat.memberIds.some((id) => id !== state.me.id);
  // Again only when a message comes or the day turns.
  const [today, setToday] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setToday(dayNumber(Date.now()));
    const first = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, 60_000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, []);
  return useMemo(() => {
    if (!two || today === null) return null;
    const s = streakOf(daysOf(state.me.id, chat.id, messages), today);
    return s.days >= STREAK_FROM ? s : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [two, today, last, messages.length, chat.id, state.me.id]);
}

const plantOf = (days: number): { kind: PlantKind; index: number; day: number } => {
  const index = Math.max(0, Math.floor((days - 1) / PLANT_DAYS));
  return { kind: PLANTS[index % PLANTS.length], index, day: ((Math.max(1, days) - 1) % PLANT_DAYS) + 1 };
};

export function Plant({ kind, day, frozen, sway, className }: { kind: PlantKind; day: number; frozen?: boolean; sway?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden className={className} style={{ overflow: "visible", filter: frozen ? "saturate(0.35) hue-rotate(12deg) brightness(1.14)" : undefined, transition: "filter 600ms ease-out" }}>
      <ellipse cx={100} cy={181} rx={44} ry={6} fill="#000" opacity={0.1} />
      <g className={sway && !frozen ? "plant-sway" : undefined}>
        {plantShapes(kind, day).map((s, i) => (
          <path key={i} d={s.d} fill={s.fill ?? "none"} stroke={s.stroke} strokeWidth={s.w} strokeLinecap="round" />
        ))}
      </g>
    </svg>
  );
}

// The small mark beside a chat's name: a sprout (a flower once it has one) and the days.
export function StreakMark({ chat, className }: { chat: Chat; className?: string }) {
  const s = useStreak(chat);
  const { format } = useI18n();
  if (!s) return null;
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-[2px] text-[12px] font-semibold text-muted-foreground tabular-nums", className)} data-streak={s.days}>
      <svg viewBox="0 0 16 16" width={13} height={13} aria-hidden fill="none">
        <path d="M8 14.5V8.4" stroke={s.frozen ? "#7fb2d6" : "#5b9a4c"} strokeWidth={1.7} strokeLinecap="round" />
        <path d="M8 9C8 5.6 5.6 3.6 1.8 3.7 2 7.200 4.300 9.200 8 9Z" fill={s.frozen ? "#8fc0e0" : "#5b9a4c"} />
        <path d="M8 7.600C8.100 4.400 10.300 2.200 14.200 2.200 14.200 5.900 11.700 8 8 7.600Z" fill={s.frozen ? "#b5d8ee" : "#7fbc63"} />
      </svg>
      {format.number(s.days)}
    </span>
  );
}

// In a contact's info: the streak as a row, opening its plant.
export function StreakRow({ chat }: { chat: Chat }) {
  const s = useStreak(chat);
  const { t, format } = useI18n();
  const [open, setOpen] = useState(false);
  if (!s && !open) return null;
  const p = plantOf(s?.days ?? 1);
  return (
    <>
      {s && <Row leading={<Plant kind={p.kind} day={Math.max(3, p.day)} frozen={s.frozen} className="-my-1 size-8" />} title={t("info.streak.title")} value={format.number(s.days)} onClick={() => setOpen(true)} />}
      <StreakSheet open={open} streak={s} onClose={() => setOpen(false)} />
    </>
  );
}

export function StreakToggleRow() {
  const { t } = useI18n();
  const on = useStreaksOn();
  return <Row icon={Leaf} chevron={false} title={t("info.streak.title")} subtitle={t("info.streak.how")} trailing={<Switch checked={on} onChange={turn} label={t("info.streak.title")} />} />;
}

// The hills and trees behind the plant, in its own colours, melting into the page.
function Scene({ kind, frozen }: { kind: PlantKind; frozen: boolean }) {
  return (
    <span aria-hidden className="absolute inset-x-0 top-0 h-[340px] [mask-image:linear-gradient(#000_52%,transparent)]">
      {[false, true].map((ice) => {
        const [top, glow] = SKIES[ice ? "ice" : kind];
        return (
          <svg key={ice ? "ice" : kind} viewBox="0 0 400 340" preserveAspectRatio="xMidYMin slice" className="absolute inset-0 size-full transition-opacity duration-700" style={{ opacity: ice === frozen ? 1 : 0 }}>
            <defs>
              <linearGradient id={`sky-${ice ? "ice" : kind}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={top} />
                <stop offset="0.62" stopColor={glow} />
              </linearGradient>
            </defs>
            <rect width="400" height="340" fill={`url(#sky-${ice ? "ice" : kind})`} />
            <g fill={top} opacity={0.5}>
              {[[38, 96, 46], [92, 74, 34], [322, 84, 44], [376, 108, 50]].map(([x, y, r]) => (
                <g key={x}>
                  <circle cx={x} cy={y} r={r} />
                  <rect x={x - 4} y={y} width={8} height={130} />
                </g>
              ))}
            </g>
            <path d="M0 206C70 168 150 176 224 212S350 236 400 204V340H0Z" fill={glow} opacity={0.75} />
            <path d="M0 252C90 214 190 226 262 244S360 250 400 236V340H0Z" fill="#fff" opacity={0.42} />
          </svg>
        );
      })}
    </span>
  );
}

function StreakSheet({ open, streak, onClose }: { open: boolean; streak: Streak | null; onClose: () => void }) {
  const [garden, setGarden] = useState(false);
  const { t } = useI18n();
  return (
    <>
      <Sheet open={open} onClose={onClose} title={t("info.streak.title")}>
        {streak && <StreakPage streak={streak} onGarden={() => setGarden(true)} />}
      </Sheet>
      <Sheet open={open && garden} onClose={() => setGarden(false)} title={t("info.streak.garden")} layer="z-[60]">
        {streak && <Garden streak={streak} />}
      </Sheet>
    </>
  );
}

function StreakPage({ streak, onGarden }: { streak: Streak; onGarden: () => void }) {
  const { t, locale } = useI18n();
  const reduce = useReduceMotion();
  const p = plantOf(streak.days);
  // Opened, the plant grows up to today's size, its number counting with it.
  const [k, setK] = useState(reduce ? 1 : 0);
  useEffect(() => {
    if (reduce) return;
    let raf = 0;
    const t0 = performance.now() + 260;
    const ms = Math.min(2200, 700 + p.day * 90);
    const go = (now: number) => {
      const x = Math.min(1, Math.max(0, (now - t0) / ms));
      setK(1 - Math.pow(1 - x, 2.4));
      if (x < 1) raf = requestAnimationFrame(go);
    };
    raf = requestAnimationFrame(go);
    return () => cancelAnimationFrame(raf);
  }, [reduce, p.day]);
  const day = 1 + (p.day - 1) * k;
  const shown = p.index * PLANT_DAYS + Math.round(day);
  const unit = new Intl.NumberFormat(locale, { style: "unit", unit: "day", unitDisplay: "long" }).formatToParts(streak.days).filter((x) => x.type === "unit").map((x) => x.value).join("");
  const letters = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(locale, { weekday: "narrow", timeZone: "UTC" }).format(new Date(Date.UTC(2024, 0, 1 + i))));
  return (
    <div className="relative -mt-[72px] flex flex-col items-center px-5 pt-[72px] pb-6" data-streak-page>
      <Scene kind={p.kind} frozen={streak.frozen} />
      <Plant kind={p.kind} day={day} frozen={streak.frozen} sway className="relative mt-3 size-[210px]" />
      <span className="relative mt-1 text-[64px] leading-[70px] font-bold tracking-[-0.03em]">
        <RollText text={new Intl.NumberFormat(locale).format(shown)} />
      </span>
      <span className="relative text-[15px] text-muted-foreground">{unit}</span>
      <div className="glass relative mt-5 flex w-full max-w-[360px] justify-between rounded-[22px] px-4 py-3">
        {[...streak.week].map((d, i) => (
          <span key={i} className="flex flex-col items-center gap-1.5">
            <span className={cn("grid size-7 place-items-center rounded-full", d === "y" ? "bg-foreground text-background" : d === "f" ? "bg-[#cfe6f5] text-[#2f6f9d]" : "bg-foreground/[0.07]")}>
              {d === "y" ? <Check size={14} strokeWidth={3} aria-hidden /> : d === "f" ? <Snowflake size={14} strokeWidth={2.2} aria-hidden /> : null}
            </span>
            <span className="text-[11px] text-muted-foreground">{letters[i]}</span>
          </span>
        ))}
      </div>
      <p className="relative mt-4 max-w-[320px] text-center text-[14px] leading-snug text-muted-foreground">{streak.frozen ? t("info.streak.frozen") : t("info.streak.how")}</p>
      <Button variant="glass" className="relative mt-5 w-full max-w-[360px]" onClick={onGarden}>
        {t("info.streak.garden")}
      </Button>
    </div>
  );
}

// The plants grown in this chat, one for every 21 days: the ones there are in colour, the ones to come as shadows, on a path that
// goes from side to side.
function Garden({ streak }: { streak: Streak }) {
  const { t, format } = useI18n();
  const best = Math.max(streak.best, streak.days);
  const grown = Math.floor(best / PLANT_DAYS);
  const now = plantOf(streak.days);
  const rows = Math.max(PLANTS.length, now.index + 2, grown + 1);
  return (
    <div className="px-6 pb-8" data-streak-garden>
      <p className="mx-auto max-w-[300px] pb-5 text-center text-[14px] leading-snug text-muted-foreground">{t("info.streak.gardenHow", { days: format.number(PLANT_DAYS) })}</p>
      <ol className="relative mx-auto flex max-w-[340px] flex-col">
        {Array.from({ length: rows }, (_, i) => {
          const kind = PLANTS[i % PLANTS.length];
          const done = i < grown;
          const growing = !done && i === now.index;
          const [tone] = SKIES[kind];
          return (
            <li key={i} className={cn("relative -mb-7 flex h-[132px] items-center", i % 2 ? "justify-end" : "justify-start")}>
              <span aria-hidden className="absolute inset-y-0 start-1/2 w-[2px] -translate-x-1/2 bg-foreground/[0.08]" style={done ? { background: tone, opacity: 0.55 } : undefined} />
              <span aria-hidden className="absolute start-1/2 top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-4 ring-(--sheet-bg,var(--background))" style={{ background: done || growing ? tone : "color-mix(in srgb, var(--foreground) 18%, var(--background))" }} />
              <span className="flex w-[118px] flex-col items-center">
                <Plant kind={kind} day={done ? PLANT_DAYS : growing ? now.day : PLANT_DAYS} sway={done || growing} frozen={growing && streak.frozen} className={cn("size-[104px]", !done && !growing && "opacity-[0.13] grayscale")} />
                <span className="-mt-1 flex items-center gap-1 text-[12px] text-muted-foreground tabular-nums">
                  {!done && !growing && <Lock size={10} strokeWidth={2.4} aria-hidden />}
                  {format.number(growing ? streak.days : (i + 1) * PLANT_DAYS)}
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
