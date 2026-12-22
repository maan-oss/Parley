"use client";

// A plan's costs, the hands-on parts: adding an expense on a keypad of its own (the amount rolls in digit by digit, a sort
// picked from a row of pictures, a few words for what it was), and splitting one cost with chosen people by dragging them
// into it, the cost dividing like thick jelly into a drop each (an SVG "goo" filter: blurred, then the alpha pulled back hard,
// so shapes near each other melt together).

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { Check, Delete, NotebookPen, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatPrice, minorDigits } from "@/lib/money";
import { COST_KINDS, type CostKind } from "@/lib/plans";
import { haptic } from "@/lib/haptics";
import { useI18n } from "./i18n";
import { Avatar, useLayer, useMounted, useReduceMotion } from "./ui";
import { IrisSweep } from "./iris";

// A cost's picture: its sort's object (public/objects, Microsoft's Fluent Emoji 3D, MIT licence).
export function CostIcon({ kind, size = 40 }: { kind?: CostKind; size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/objects/cost-${kind ?? "other"}.webp`} alt="" aria-hidden width={size} height={size} draggable={false} className="shrink-0 object-contain" style={{ width: size, height: size }} />;
}

// ---------- A number that rolls ----------

// Each digit a reel, as on a slot machine: a total going from 110 to 84 turns over to its new figures, and a digit that comes in
// (tapped on a keypad, a number that grew) spins past several before it lands, out of focus while it is fast. Other characters
// (the currency's sign, separators) slide in and out. `spin` is how many a new digit passes on its way.
const REEL = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
export function RollingText({ text, className, spin = 6, fromLeft = false }: { text: string; className?: string; spin?: number; fromLeft?: boolean }) {
  const reduce = useReduceMotion();
  const chars = [...text];
  // Keyed from the right, so the ones keep their column as the number grows; from the left for one being typed, so what is
  // there stays and only the new digit spins.
  return (
    <span className={cn("inline-flex overflow-hidden tabular-nums", className)} aria-label={text} role="text">
      <AnimatePresence initial={false} mode="popLayout">
        {chars.map((ch, i) => {
          const digitsBefore = chars.slice(0, i).filter((c) => /\d/.test(c)).length;
          const key = fromLeft ? `l${digitsBefore}` : `${chars.length - i}`;
          const d = /\d/.test(ch) ? Number(ch) : null;
          return (
            <motion.span
              key={d === null ? `${key}:${ch}` : key}
              layout={!reduce}
              aria-hidden
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: "auto" }}
              exit={{ opacity: 0, width: 0, y: "70%" }}
              transition={{ type: "spring", visualDuration: 0.3, bounce: 0.1 }}
              className="relative inline-block h-[1.15em] leading-[1.15em]"
            >
              {d === null ? <span className="inline-block whitespace-pre">{ch}</span> : <Reel d={d} spin={reduce ? 0 : spin} />}
            </motion.span>
          );
        })}
      </AnimatePresence>
    </span>
  );
}

function Reel({ d, spin }: { d: number; spin: number }) {
  const strip = useRef<HTMLSpanElement>(null);
  const was = useRef<number | null>(null);
  useLayoutEffect(() => {
    const el = strip.current;
    if (!el) return;
    const before = was.current;
    was.current = d;
    // On the second turn of the reel, so there are always figures above it to have come past.
    const to = `${-(d + 10) * 1.15}em`;
    el.style.transform = `translateY(${to})`;
    const from = before === null ? (spin ? d + 10 - spin : null) : before === d ? null : before + 10 < d + 10 ? before + 10 : before;
    if (from === null || !spin) return;
    const far = Math.abs(d + 10 - from);
    const run = el.animate(
      [
        { transform: `translateY(${-from * 1.15}em)`, filter: "blur(0.05em)" },
        { filter: "blur(0.045em)", offset: 0.45 },
        { transform: `translateY(${-(d + 10) * 1.15 - 0.09}em)`, filter: "blur(0em)", offset: 0.82 },
        { transform: `translateY(${to})`, filter: "blur(0em)" },
      ],
      { duration: 300 + far * 38, easing: "cubic-bezier(0.2, 0.75, 0.25, 1)" },
    );
    return () => run.cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d]);
  return (
    <span className="relative inline-block h-[1.15em] overflow-hidden align-top">
      <span className="invisible">0</span>
      <span ref={strip} className="absolute inset-x-0 top-0 flex flex-col items-center will-change-transform" style={{ transform: `translateY(${-(d + 10) * 1.15}em)` }}>
        {REEL.map((n, i) => (
          <span key={i} className="block h-[1.15em] leading-[1.15em]">
            {n}
          </span>
        ))}
      </span>
    </span>
  );
}

// ---------- Adding an expense ----------

export interface NewExpense {
  what: string;
  cents: number;
  kind: CostKind;
}

const MAX_DIGITS = 8;

export function AddExpenseSheet({ open, onClose, currency, onSave, currencyButton }: { open: boolean; onClose: () => void; currency: string; onSave: (cost: NewExpense) => void; currencyButton?: ReactNode }) {
  const { t, locale } = useI18n();
  const mounted = useMounted();
  const reduce = useReduceMotion();
  useLayer(open, onClose);
  const digits = minorDigits(currency);
  const [typed, setTyped] = useState("");
  const [kind, setKind] = useState<CostKind>("food");
  const [what, setWhat] = useState("");
  const [saved, setSaved] = useState(0);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setTyped("");
      setKind("food");
      setWhat("");
      setSaved(0);
    }
  }
  const cents = typed && typed !== "." ? Math.round(Number(typed) * 10 ** digits) : 0;
  // What shows: the amount as it will be written, in the person's own way of writing money, with the decimals typed so far.
  const shown = useMemo(() => {
    const [whole, frac] = typed.split(".");
    const n = Number(whole || "0");
    try {
      const f = new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "narrowSymbol", minimumFractionDigits: frac === undefined ? 0 : frac.length, maximumFractionDigits: digits });
      const value = frac ? Number(`${n}.${frac}`) : n;
      let s = f.format(value);
      if (frac === "") s += new Intl.NumberFormat(locale).formatToParts(1.5).find((p) => p.type === "decimal")?.value ?? ".";
      return s;
    } catch {
      return `${currency} ${typed || "0"}`;
    }
  }, [typed, locale, currency, digits]);
  const press = (key: string) => {
    haptic("light");
    setTyped((v) => {
      if (key === "del") return v.slice(0, -1);
      if (key === ".") return digits === 0 || v.includes(".") ? v : v ? `${v}.` : "0.";
      const [whole, frac] = v.split(".");
      if (frac !== undefined && frac.length >= digits) return v;
      if (frac === undefined && (whole?.length ?? 0) >= MAX_DIGITS) return v;
      if (v === "0") return key;
      return v + key;
    });
  };
  const label = (k: CostKind) => t(`chats.plan.kind.${k}` as never);
  const canSave = cents > 0 && !saved;
  const save = () => {
    if (!canSave) return;
    haptic("success");
    setSaved(Date.now());
    const cost = { what: what.trim().replace(/\s+/g, " ") || label(kind), cents, kind };
    window.setTimeout(() => {
      onSave(cost);
      onClose();
    }, reduce ? 150 : 720);
  };
  // Typing on a computer works too.
  useEffect(() => {
    if (!open) return;
    const on = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === "." || e.key === ",") press(".");
      else if (e.key === "Backspace") press("del");
      else if (e.key === "Enter") save();
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  });
  if (!mounted) return null;
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", digits ? "." : "", "0", "del"];
  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          <motion.div key="shade" className="fixed inset-0 z-[60] bg-black/30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            key="sheet"
            role="dialog"
            aria-label={t("chats.plan.addExpense")}
            data-add-expense
            className="fixed inset-x-0 bottom-0 z-[61] mx-auto flex max-h-[96dvh] w-full max-w-[480px] flex-col rounded-t-[34px] bg-[#f4f4f6] px-5 pt-3 dark:bg-[#161618] pb-[calc(env(safe-area-inset-bottom)+14px)] shadow-[0_-20px_60px_-20px_rgb(0_0_0/0.35)]"
            initial={reduce ? { opacity: 0 } : { y: "100%" }}
            animate={reduce ? { opacity: 1 } : { y: 0 }}
            exit={reduce ? { opacity: 0 } : { y: "100%" }}
            transition={{ type: "spring", visualDuration: 0.42, bounce: 0.06 }}
          >
            <span aria-hidden className="mx-auto mb-2 h-[5px] w-9 rounded-full bg-foreground/15" />
            <div className="flex items-center justify-between">
              <span className="w-[5.5rem]"><button type="button" aria-label={t("common.close")} onClick={onClose} className="grid size-10 place-items-center rounded-full bg-white transition-transform active:scale-90 dark:bg-white/[0.1]">
                <X size={18} strokeWidth={2.2} aria-hidden />
              </button></span>
              <h2 className="text-[16px] font-semibold">{t("chats.plan.addExpense")}</h2>
              <span className="flex h-10 w-[5.5rem] items-center justify-end">{currencyButton}</span>
            </div>
            <div className="flex flex-col items-center pt-4 pb-2">
              <p className="flex items-center text-[54px] leading-none font-bold tracking-[-0.03em]" data-expense-amount>
                <RollingText text={shown} fromLeft spin={8} className={typed ? "" : "text-foreground/25"} />
                <motion.span aria-hidden className="ms-0.5 inline-block h-[0.9em] w-[3px] rounded-full bg-(--accent,currentColor)" animate={{ opacity: [1, 1, 0, 0] }} transition={{ duration: 1, repeat: Infinity, times: [0, 0.5, 0.5, 1] }} />
              </p>
            </div>
            <p className="mt-2 text-[15px] font-semibold">{t("chats.plan.category")}</p>
            {/* The sorts, swiped sideways, the one picked coming to the middle; the row fades out at both edges. */}
            <div role="radiogroup" aria-label={t("chats.plan.category")} className="no-scrollbar -mx-5 mt-1.5 flex snap-x scroll-px-5 gap-2 overflow-x-auto overscroll-x-contain px-5 py-1.5 [mask-image:linear-gradient(to_right,transparent,#000_20px,#000_calc(100%-20px),transparent)]">
              {COST_KINDS.map((k) => {
                const on = k === kind;
                return (
                  <button
                    key={k}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    data-cost-kind={k}
                    onClick={(e) => {
                      haptic("selection");
                      setKind(k);
                      e.currentTarget.scrollIntoView({ behavior: reduce ? "auto" : "smooth", inline: "center", block: "nearest" });
                    }}
                    className="relative flex h-[86px] w-[78px] shrink-0 snap-start flex-col items-center justify-center gap-1.5 rounded-[20px] bg-white transition-transform active:scale-[0.94] dark:bg-white/[0.08]"
                  >
                    {on && <motion.span layoutId="cost-kind-ring" aria-hidden className="absolute inset-0 rounded-[20px] border-2 border-foreground bg-foreground/[0.05]" transition={{ type: "spring", visualDuration: 0.3, bounce: 0.2 }} />}
                    <motion.span className="relative" animate={{ scale: on ? 1.12 : 1, rotate: on ? [0, -7, 5, 0] : 0 }} transition={{ type: "spring", visualDuration: 0.35, bounce: 0.4, rotate: { duration: 0.45 } }}>
                      <CostIcon kind={k} size={38} />
                    </motion.span>
                    <span className={cn("relative max-w-full truncate px-1 text-[12.5px]", on ? "font-semibold" : "font-medium text-foreground/70")}>{label(k)}</span>
                  </button>
                );
              })}
            </div>
            <label className="mt-2 flex h-[50px] items-center gap-2.5 rounded-[18px] bg-white px-4 transition-shadow focus-within:shadow-[0_0_0_2px_var(--foreground)] dark:bg-white/[0.08]">
              <NotebookPen size={18} strokeWidth={1.8} aria-hidden className="shrink-0 text-foreground/50" />
              <input
                value={what}
                onChange={(e) => setWhat(e.target.value.slice(0, 60))}
                placeholder={t("calls.schedule.note")}
                aria-label={t("calls.schedule.note")}
                dir="auto"
                enterKeyHint="done"
                onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
                className="h-full min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-foreground/40"
                data-expense-what
              />
              {what && (
                <button type="button" aria-label={t("chats.search.clear")} onClick={() => setWhat("")} className="-me-2 grid size-8 shrink-0 place-items-center text-foreground/45 active:scale-90">
                  <X size={18} strokeWidth={2} aria-hidden />
                </button>
              )}
            </label>
            <div className="mt-2.5 grid grid-cols-3 gap-1.5">
              {keys.map((k, i) =>
                k ? (
                  <button
                    key={i}
                    type="button"
                    aria-label={k === "del" ? t("chats.plan.deleteDigit") : k}
                    onClick={() => press(k)}
                    data-key={k}
                    className={cn("grid h-[52px] place-items-center rounded-[16px] text-[24px] font-medium transition-[background-color,scale] duration-100 active:scale-[0.95]", /\d/.test(k) ? "bg-white active:bg-foreground/[0.12] dark:bg-white/[0.08]" : "active:bg-foreground/[0.08]")}
                  >
                    {k === "del" ? <Delete size={24} strokeWidth={1.9} aria-hidden className="rtl:-scale-x-100" /> : k === "." ? (new Intl.NumberFormat(locale).formatToParts(1.5).find((p) => p.type === "decimal")?.value ?? ".") : k}
                  </button>
                ) : (
                  <span key={i} />
                ),
              )}
            </div>
            <button
              type="button"
              disabled={!cents}
              onClick={save}
              data-expense-save
              className={cn("relative mt-3 flex h-14 items-center justify-center gap-2 overflow-hidden rounded-full text-[16px] font-semibold transition-[opacity,scale,background-color] active:scale-[0.98] disabled:opacity-40", saved ? "bg-[#2fb457] text-white" : "metal")}
            >
              <AnimatePresence initial={false} mode="popLayout">
                <motion.span key={saved ? "saved" : "save"} className="flex items-center gap-2" initial={{ opacity: 0, y: 14, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -14, filter: "blur(4px)" }} transition={{ type: "spring", visualDuration: 0.3, bounce: 0.2 }}>
                  {saved ? (
                    <>
                      <Check size={19} strokeWidth={2.6} aria-hidden /> {t("chats.plan.saved")}
                    </>
                  ) : (
                    t("chats.plan.saveExpense")
                  )}
                </motion.span>
              </AnimatePresence>
              <IrisSweep play={saved} />
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body,
  );
}

// ---------- Splitting a cost ----------

export interface SplitPerson {
  who: string;
  name: string;
  hue: number;
  photo?: string;
}

type Drop = { id: string; x: number; y: number; r: number };

// Where the drops sit, `ids` being you and then everyone in the order they were dropped in: you alone in the middle; the first
// person to your right, the second to your left; from three, a triangle round you, and more a ring.
function layout(ids: string[], w: number, h: number): Drop[] {
  const cx = w / 2;
  const cy = h / 2;
  const n = ids.length;
  const at = (id: string, x: number, y: number, r: number): Drop => ({ id, x, y, r });
  if (n === 1) return [at(ids[0], cx, cy, Math.min(82, h * 0.3))];
  if (n === 2) {
    const r = Math.min(70, w * 0.205);
    return [at(ids[0], cx - r * 0.93, cy, r), at(ids[1], cx + r * 0.93, cy, r)];
  }
  if (n === 3) {
    const r = Math.min(59, w * 0.168);
    return [at(ids[0], cx, cy, r), at(ids[1], cx + r * 1.86, cy, r), at(ids[2], cx - r * 1.86, cy, r)];
  }
  const ring = n - 1;
  const r = Math.min(ring <= 3 ? 51 : 47, (h - 8) / (ring <= 3 ? 5.1 : 5.6), ring <= 5 ? 60 : 250 / ring);
  const R = Math.max(r * 1.84, (r * 0.93) / Math.sin(Math.PI / ring));
  return [
    at(ids[0], cx, cy + (ring === 3 ? r * 0.3 : 0), r),
    ...ids.slice(1).map((id, i) => {
      const a = -Math.PI / 2 + (i / ring) * Math.PI * 2;
      return at(id, cx + Math.cos(a) * R, cy + (ring === 3 ? r * 0.3 : 0) + Math.sin(a) * R, r);
    }),
  ];
}

type Jelly = Drop & { vx: number; vy: number; vr: number; from?: string };

// The split, after a money app's: a drawer over the plan with the cost as one drop of ink in it. A friend held and carried up from
// the row below into the drop splits it: the new one is drawn out of the old on a neck that thins and lets go, slowly, as
// something thick does, and the shares turn over to their new amounts. Taken off, a drop runs back in. Requested, they all melt
// into one, which is drawn up out of the drawer to the top of the screen and opens there as "Request sent".
export function SplitSheet({
  open,
  onClose,
  title,
  cents,
  currency,
  me,
  people,
  value,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  cents: number;
  currency: string;
  me: string;
  people: SplitPerson[];
  value: string[];
  // What each of them owes, for the message that asks them for it.
  onSave: (withIds: string[], shares: Record<string, number>) => void;
}) {
  const { t, locale } = useI18n();
  const mounted = useMounted();
  const reduce = useReduceMotion();
  const goo = useId().replace(/:/g, "");
  const [picked, setPicked] = useState<string[]>(value);
  const [phase, setPhase] = useState<"split" | "melt" | "gone">("split");
  const [sent, setSent] = useState<{ x: number; y: number; r: number; who: string[]; amount: number } | null>(null);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setPicked(value.filter((v) => people.some((p) => p.who === v)));
      setPhase("split");
      setSent(null);
    }
  }
  useLayer(open, onClose);
  const stage = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 350, h: 290 });
  const live = open && phase !== "gone";
  useLayoutEffect(() => {
    if (!live) return;
    const el = stage.current;
    if (!el) return;
    const read = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [live, mounted]);
  const [drag, setDrag] = useState<{ who: string; near: boolean } | null>(null);
  const held = useRef<{ x: number; y: number; near: boolean } | null>(null);
  const ghost = useRef<HTMLDivElement>(null);
  const shares = useMemo(() => {
    const n = picked.length + 1;
    const base = Math.floor(cents / n);
    let left = cents - base * n;
    return Array.from({ length: n }, () => base + (left-- > 0 ? 1 : 0));
  }, [cents, picked.length]);
  const money = (n: number) => formatPrice(n, currency, locale);
  const ids = useMemo(() => [me, ...picked], [me, picked]);
  const spots = useMemo(() => layout(ids, box.w, box.h), [ids, box.w, box.h]);

  // The jelly: every drop a round on a loose, slow spring to where it sits, squashed along the way it moves, drawn through the goo
  // filter so any two near each other run together. Run only while something moves, straight onto the page.
  const drops = useRef(new Map<string, Jelly>());
  const shapes = useRef(new Map<string, SVGEllipseElement>());
  const faces = useRef(new Map<string, HTMLElement>());
  const necks = useRef<SVGGElement>(null);
  const finger = useRef<SVGCircleElement>(null);
  const frame = useRef(0);
  const goal = useRef({ spots, phase, w: box.w, h: box.h });
  const wake = useRef<() => void>(() => {});
  useLayoutEffect(() => {
    goal.current = { spots, phase, w: box.w, h: box.h };
    if (!live) {
      drops.current.clear();
      return;
    }
    const all = drops.current;
    const mine = spots[0];
    for (const s of spots)
      if (!all.has(s.id)) {
        // Out of the drop it was let go over (or yours), already a little on its way.
        const h = held.current;
        const src = all.get(me);
        const start = h ? { x: h.x, y: h.y } : src ? { x: src.x + (s.x - src.x) * 0.12, y: src.y + (s.y - src.y) * 0.12 } : { x: mine.x, y: mine.y };
        all.set(s.id, { ...s, ...start, r: src ? 24 : reduce ? s.r : 8, vx: 0, vy: 0, vr: 0, from: src ? me : undefined });
        // The one it came out of gives as it goes.
        if (src) {
          src.vx -= (s.x - src.x) * 2.2;
          src.vr -= 90;
        }
      }
    let last = 0;
    const step = (now: number) => {
      let dt = last ? Math.min(0.04, (now - last) / 1000) : 1 / 60;
      last = now;
      const g = goal.current;
      const one = { x: g.w / 2, y: g.h / 2, r: 62 };
      let moving = false;
      const here = new Set(g.spots.map((s) => s.id));
      while (dt > 0) {
        const s = Math.min(dt, 1 / 120);
        dt -= s;
        for (const [id, b] of all) {
          const spot = g.spots.find((x) => x.id === id);
          const src = all.get(g.spots[0].id) ?? b;
          // Taken off, back into yours; melting, all into the middle.
          const to = g.phase !== "split" ? { ...one, r: id === g.spots[0].id ? one.r : 34 } : (spot ?? { x: src.x, y: src.y, r: 0 });
          const stiff = reduce ? 900 : g.phase !== "split" ? 95 : 62;
          const drag = reduce ? 60 : g.phase !== "split" ? 15 : 7.4;
          b.vx += ((to.x - b.x) * stiff - b.vx * drag) * s;
          b.vy += ((to.y - b.y) * stiff - b.vy * drag) * s;
          b.vr += ((to.r - b.r) * 95 - b.vr * 8.5) * s;
          b.x += b.vx * s;
          b.y += b.vy * s;
          b.r = Math.max(0, b.r + b.vr * s);
          if (Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.vr) > 0.8 || Math.abs(to.r - b.r) > 0.15) moving = true;
        }
      }
      for (const [id, b] of [...all]) if (!here.has(id) && b.r < 2) all.delete(id);
      // Drawn: stretched along its way by its speed, its volume kept.
      for (const [id, el] of shapes.current) {
        const b = all.get(id);
        if (!b) {
          el.setAttribute("rx", "0");
          continue;
        }
        const v = Math.hypot(b.vx, b.vy);
        const k = Math.min(0.2, v / 1700);
        el.setAttribute("rx", (b.r * (1 + k)).toFixed(2));
        el.setAttribute("ry", (b.r * (1 - k * 0.8)).toFixed(2));
        el.setAttribute("transform", `translate(${b.x.toFixed(2)} ${b.y.toFixed(2)}) rotate(${((Math.atan2(b.vy, b.vx) * 180) / Math.PI).toFixed(1)})`);
      }
      // The neck between a drop and the one it came out of: thick while they are close, thinning as it is drawn out, gone past a
      // little gap.
      if (necks.current) {
        const src = all.get(g.spots[0].id);
        const lines = necks.current.children;
        let i = 0;
        for (const [id, b] of all) {
          if (id === g.spots[0].id || !src) continue;
          const el = lines[i++];
          if (!el) break;
          const d = Math.hypot(b.x - src.x, b.y - src.y);
          const gap = d - src.r - b.r;
          const wide = Math.max(0, Math.min(b.r, src.r) * 1.15 * (1 - Math.max(0, gap + b.r * 0.55) / (b.r * 0.85)));
          el.setAttribute("x1", src.x.toFixed(1));
          el.setAttribute("y1", src.y.toFixed(1));
          el.setAttribute("x2", b.x.toFixed(1));
          el.setAttribute("y2", b.y.toFixed(1));
          el.setAttribute("stroke-width", wide.toFixed(1));
        }
        for (; i < lines.length; i++) lines[i].setAttribute("stroke-width", "0");
      }
      for (const [id, el] of faces.current) {
        const b = all.get(id);
        if (!b) continue;
        el.style.transform = `translate(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px) translate(-50%, -50%) scale(${Math.min(1.08, b.r / Math.max(1, (g.spots.find((s) => s.id === id)?.r ?? b.r))).toFixed(3)})`;
      }
      const f = finger.current;
      const h = held.current;
      if (f) {
        const size = Number(f.getAttribute("r") ?? 0);
        const want = h?.near ? 34 : 0;
        const next = size + (want - size) * 0.22;
        f.setAttribute("r", next.toFixed(1));
        if (h) {
          f.setAttribute("cx", h.x.toFixed(1));
          f.setAttribute("cy", h.y.toFixed(1));
        }
        if (h || next > 0.4) moving = true;
      }
      if (moving) frame.current = requestAnimationFrame(step);
      else frame.current = 0;
    };
    wake.current = () => {
      if (frame.current) return;
      last = 0;
      frame.current = requestAnimationFrame(step);
    };
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, [spots, phase, live, me, reduce, box.w, box.h]);

  const toggle = (who: string) => {
    haptic(picked.includes(who) ? "light" : "success");
    setPicked((p) => (p.includes(who) ? p.filter((x) => x !== who) : [...p, who]));
  };
  const nearAny = (x: number, y: number) => [...drops.current.values()].some((b) => Math.hypot(b.x - x, b.y - y) < b.r + 40);
  const startDrag = (who: string, e: React.PointerEvent) => {
    const el = stage.current;
    if (!el || phase !== "split") return;
    const r = el.getBoundingClientRect();
    const from = { x: e.clientX, y: e.clientY, far: false };
    const inside = picked.includes(who);
    const follow = (x: number, y: number) => {
      const g = ghost.current;
      if (g) g.style.transform = `translate(${x - 30}px, ${y - 30}px)`;
    };
    // Held still for a moment it comes up into the hand; a quick tap puts them in (or takes them out).
    const lift = () => {
      if (from.far || inside) return;
      from.far = true;
      haptic("rigid");
      held.current = { x: from.x - r.left, y: from.y - r.top, near: false };
      setDrag({ who, near: false });
      requestAnimationFrame(() => follow(from.x - r.left, from.y - r.top));
      wake.current();
    };
    const timer = window.setTimeout(lift, 180);
    const move = (ev: PointerEvent) => {
      if (!from.far) {
        if (Math.hypot(ev.clientX - from.x, ev.clientY - from.y) < 6) return;
        lift();
        if (!from.far) return;
      }
      const x = ev.clientX - r.left;
      const y = ev.clientY - r.top;
      const near = nearAny(x, y);
      if (near !== held.current?.near) {
        if (near) haptic("light");
        setDrag({ who, near });
      }
      held.current = { x, y, near };
      follow(x, y);
      wake.current();
    };
    const up = (ev: PointerEvent) => {
      window.clearTimeout(timer);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      if (!from.far) return void (ev.type === "pointerup" && toggle(who));
      const x = ev.clientX - r.left;
      const y = ev.clientY - r.top;
      if (nearAny(x, y)) {
        haptic("success");
        held.current = { x, y, near: false };
        setPicked((p) => (p.includes(who) ? p : [...p, who]));
      }
      setDrag(null);
      requestAnimationFrame(() => {
        held.current = null;
        wake.current();
      });
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };
  const owed = shares.reduce((n, s, i) => (i === 0 ? n : n + s), 0);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((x) => window.clearTimeout(x)), []);
  const done = () => {
    if (phase !== "split") return;
    haptic("success");
    const each = Object.fromEntries(picked.map((w, i) => [w, shares[i + 1] ?? 0]));
    if (!picked.length) {
      onSave([], {});
      return onClose();
    }
    setPhase("melt");
    timers.current.push(
      window.setTimeout(
        () => {
          // Now one drop: it leaves the drawer from exactly where it is.
          const r = stage.current?.getBoundingClientRect();
          setSent({ x: (r?.left ?? 0) + (r?.width ?? 0) / 2, y: (r?.top ?? 0) + (r?.height ?? 0) / 2, r: 62, who: picked, amount: owed });
          setPhase("gone");
          haptic("light");
          onSave(picked, each);
        },
        reduce ? 60 : 560,
      ),
      window.setTimeout(
        () => {
          setSent(null);
          // Once the pill has gone back up.
          timers.current.push(window.setTimeout(onClose, 500));
        },
        reduce ? 2200 : 4200,
      ),
    );
  };
  if (!mounted) return null;
  const person = (who: string) => people.find((p) => p.who === who) ?? { who, name: "?", hue: 0 };
  const dragged = drag ? person(drag.who) : null;
  const everyone = [...new Set([me, ...people.map((p) => p.who)])];
  return createPortal(
    <>
      <AnimatePresence>
        {live && <motion.div key="shade" className="fixed inset-0 z-[60] bg-black/30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => phase === "split" && onClose()} />}
        {live && (
          <motion.div
            key="split"
            role="dialog"
            aria-label={t("chats.plan.splitTitle", { amount: money(cents) })}
            data-split-sheet
            className="fixed inset-x-0 bottom-0 z-[61] mx-auto flex w-full max-w-[480px] flex-col rounded-t-[34px] bg-[#f4f4f6] px-5 pt-3 pb-[calc(env(safe-area-inset-bottom)+16px)] dark:bg-[#161618]"
            initial={reduce ? { opacity: 0 } : { y: "100%" }}
            animate={reduce ? { opacity: 1 } : { y: 0 }}
            exit={reduce ? { opacity: 0 } : { y: "100%", transition: { type: "spring", visualDuration: 0.5, bounce: 0, delay: sent ? 0.08 : 0 } }}
            transition={{ type: "spring", visualDuration: 0.44, bounce: 0.06 }}
          >
            <span aria-hidden className="mx-auto mb-2.5 h-[5px] w-9 rounded-full bg-foreground/15" />
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="truncate text-[24px] leading-tight font-bold tracking-[-0.02em]">{t("chats.plan.splitTitle", { amount: money(cents) })}</h2>
                <p className="mt-0.5 truncate text-[14.5px] text-foreground/55" dir="auto">
                  {title}
                </p>
              </div>
              <button type="button" aria-label={t("common.close")} onClick={onClose} className="grid size-10 shrink-0 place-items-center rounded-full bg-white transition-transform active:scale-90 dark:bg-white/[0.1]">
                <X size={18} strokeWidth={2.2} aria-hidden />
              </button>
            </div>
            <div ref={stage} className="relative h-[min(300px,38dvh)] touch-none select-none" data-split-stage>
              {/* The drops are only their own flat ink: no light behind them and no shadow under them. */}
              <svg className="absolute inset-0 size-full overflow-visible text-[#17161a] dark:text-white" aria-hidden>
                <defs>
                  <filter id={`${goo}g`} filterUnits="userSpaceOnUse" x={-60} y={-60} width={box.w + 120} height={box.h + 120} colorInterpolationFilters="sRGB">
                    <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="b" />
                    <feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 28 -13" />
                  </filter>
                </defs>
                <g filter={`url(#${goo}g)`} fill="currentColor" stroke="currentColor">
                  <g ref={necks} strokeLinecap="round" strokeWidth="0">
                    {people.map((p) => (
                      <line key={p.who} />
                    ))}
                  </g>
                  {everyone.map((id) => (
                    <ellipse
                      key={id}
                      ref={(el) => {
                        if (el) shapes.current.set(id, el);
                        else shapes.current.delete(id);
                      }}
                      stroke="none"
                      rx="0"
                      ry="0"
                    />
                  ))}
                  <circle ref={finger} r="0" stroke="none" />
                </g>
              </svg>
              <AnimatePresence>
                {ids.map((id, i) => {
                  const mine = id === me;
                  const p = person(id);
                  const r = spots[i]?.r ?? 50;
                  const amount = money(shares[i] ?? 0);
                  return (
                    <motion.div key={id} className="absolute top-0 left-0" initial={{ opacity: 0 }} animate={{ opacity: phase === "split" ? 1 : 0 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={{ duration: 0.22, delay: phase === "split" && !mine ? 0.16 : 0 }}>
                      <button
                        ref={(el) => {
                          if (el) faces.current.set(id, el);
                          else faces.current.delete(id);
                        }}
                        type="button"
                        disabled={mine}
                        onClick={() => !mine && toggle(id)}
                        aria-label={mine ? `${t("chats.plan.youPay")} ${amount}` : `${p.name} ${amount}`}
                        className="absolute flex flex-col items-center justify-center text-center text-white dark:text-[#17161a]"
                        style={{ width: r * 2, height: r * 2, transform: `translate(${spots[i]?.x ?? 0}px, ${spots[i]?.y ?? 0}px) translate(-50%, -50%)` }}
                        data-split-bubble={mine ? "me" : id}
                      >
                        {mine ? <span className="leading-none font-medium opacity-60" style={{ fontSize: Math.max(11, r * 0.2) }}>{t("chats.plan.youPay")}</span> : <Avatar name={p.name} hue={p.hue} photo={p.photo} size={Math.round(r * 0.62)} />}
                        <span className={cn("leading-none font-bold tracking-[-0.035em]", mine ? "mt-1.5" : "mt-1")} style={{ fontSize: Math.min(r * 0.5, (r * 1.62) / Math.max(3, amount.length * 0.58)) }}>
                          <RollingText text={amount} spin={5} />
                        </span>
                      </button>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
              {dragged && (
                <div ref={ghost} className="pointer-events-none absolute top-0 left-0 z-10" data-split-held>
                  <motion.span className="block rounded-full ring-[3px] ring-white" initial={{ scale: 0.8 }} animate={{ scale: drag?.near ? 0.76 : 1.08 }} transition={{ type: "spring", stiffness: 420, damping: 22 }}>
                    <Avatar name={dragged.name} hue={dragged.hue} photo={dragged.photo} size={60} />
                  </motion.span>
                </div>
              )}
            </div>
            <p className="pb-3 text-center text-[14px] text-foreground/55">{t("chats.plan.splitHint")}</p>
            <div className={cn("no-scrollbar -mx-5 flex gap-4 overflow-x-auto px-5 pb-4", people.length <= 5 && "justify-center")} role="group" aria-label={t("chats.plan.splitWith")}>
              {people.map((p) => {
                const on = picked.includes(p.who);
                const lifted = drag?.who === p.who;
                return (
                  <button
                    key={p.who}
                    type="button"
                    aria-pressed={on}
                    onPointerDown={(e) => startDrag(p.who, e)}
                    onContextMenu={(e) => e.preventDefault()}
                    onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), toggle(p.who))}
                    className="flex w-[62px] shrink-0 touch-none flex-col items-center gap-1.5 select-none [-webkit-touch-callout:none]"
                    data-split-person={p.who}
                  >
                    {/* In hand, or already in the split, their place here is left greyed. */}
                    <span className={cn("rounded-full transition-[opacity,scale,filter] duration-200", lifted ? "scale-90 opacity-20 grayscale" : on && "opacity-35 grayscale")}>
                      <Avatar name={p.name} hue={p.hue} photo={p.photo} size={56} />
                    </span>
                    <span className={cn("max-w-full truncate text-[13px] font-medium transition-opacity", (lifted || on) && "opacity-40")}>{p.name}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              disabled={(!picked.length && !value.length) || phase !== "split"}
              onClick={done}
              className={cn("relative h-[54px] overflow-hidden rounded-full text-[17px] font-semibold transition-[background-color,color,scale] duration-300 active:scale-[0.98]", picked.length || value.length ? "metal" : "bg-foreground/[0.07] text-foreground/40")}
              data-split-save
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span key={picked.length ? "req" : "add"} className="inline-flex items-center" initial={{ opacity: 0, y: 12, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -12, filter: "blur(4px)" }}>
                  {picked.length ? (
                    <>
                      {t("chats.plan.splitRequest")}&nbsp;<RollingText text={money(owed)} spin={5} />
                    </>
                  ) : value.length ? (
                    t("chats.plan.splitEveryone")
                  ) : (
                    t("chats.plan.splitAdd")
                  )}
                </motion.span>
              </AnimatePresence>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>{sent && <SentPill key="sent" {...sent} people={sent.who.map(person)} text={t("chats.plan.requestSent")} amount={money(sent.amount)} />}</AnimatePresence>
    </>,
    document.body,
  );
}

// The drop on its way: up from the drawer, drawn long and thin by its speed, in at the top of the screen, and open there as a pill
// saying the request has gone.
function SentPill({ x, y, r, people, text, amount }: { x: number; y: number; r: number; people: SplitPerson[]; text: string; amount: string }) {
  const reduce = useReduceMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [there, setThere] = useState(reduce);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    const box = el.getBoundingClientRect();
    const dx = x - (box.left + box.width / 2);
    const dy = y - (box.top + box.height / 2);
    const k = (r * 2) / 52;
    const fly = el.animate(
      [
        { transform: `translate(${dx}px, ${dy}px) scale(${k})`, easing: "cubic-bezier(0.5, 0, 0.9, 0.5)" },
        { transform: `translate(${dx * 0.8}px, ${dy * 0.86}px) scale(${k * 1.08}, ${k * 0.92})`, offset: 0.22, easing: "cubic-bezier(0.6, 0, 0.8, 0.7)" },
        { transform: `translate(${dx * 0.2}px, ${dy * 0.34}px) scale(${k * 0.42}, ${k * 1.25})`, offset: 0.66, easing: "cubic-bezier(0.2, 0.6, 0.3, 1)" },
        { transform: "translate(0px, 0px) scale(1.12, 0.86)", offset: 0.86 },
        { transform: "translate(0px, 0px) scale(1)" },
      ],
      { duration: 620 },
    );
    fly.onfinish = () => {
      haptic("success");
      setThere(true);
    };
    return () => fly.cancel();
    // Once, as it leaves the drawer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <motion.div className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top)+12px)] z-[90] flex justify-center px-4" exit={{ y: -90, opacity: 0, scale: 0.8 }} transition={{ type: "spring", visualDuration: 0.4, bounce: 0 }}>
      <div ref={ref} role="status" data-split-sent className="flex h-[52px] min-w-[52px] items-center overflow-hidden rounded-[26px] bg-[#17161a] text-white dark:bg-white dark:text-[#17161a]">
        <AnimatePresence initial={reduce}>
          {there && (
            <motion.span key="words" className="flex items-center gap-2.5 whitespace-nowrap" initial={{ width: 0, opacity: 0, filter: "blur(6px)" }} animate={{ width: "auto", opacity: 1, filter: "blur(0px)" }} transition={{ type: "spring", visualDuration: 0.42, bounce: 0.18 }}>
              <span className="flex -space-x-2 ps-2.5">
                {people.slice(0, 3).map((p) => (
                  <span key={p.who} className="rounded-full ring-2 ring-[#17161a] dark:ring-white">
                    <Avatar name={p.name} hue={p.hue} photo={p.photo} size={32} />
                  </span>
                ))}
              </span>
              <span className="text-[15.5px] font-semibold">{text}</span>
              <span className="pe-5 text-[15.5px] font-medium tabular-nums opacity-60">{amount}</span>
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
