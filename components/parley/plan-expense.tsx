"use client";

// A plan's costs, the hands-on parts: adding an expense on a keypad of its own (the amount rolls in digit by digit, a sort
// picked from a row of pictures, a few words for what it was), and splitting one cost with chosen people by dragging them
// onto it, the cost dividing like a drop of water into one bubble each, joined while they settle (an SVG "goo" filter:
// blurred, then the alpha pulled back hard, so shapes near each other melt together).

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { BedDouble, Check, CupSoda, Delete, MoreHorizontal, ShoppingBag, Ticket, TramFront, Utensils, X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatPrice, minorDigits } from "@/lib/money";
import { COST_KINDS, type CostKind } from "@/lib/plans";
import { haptic } from "@/lib/haptics";
import { useI18n } from "./i18n";
import { Avatar, useLayer, useMounted, useReduceMotion } from "./ui";
import { IrisSweep } from "./iris";

export const COST_ICONS: Record<CostKind, LucideIcon> = { food: Utensils, drinks: CupSoda, transport: TramFront, stay: BedDouble, activities: Ticket, shopping: ShoppingBag, other: MoreHorizontal };
export const COST_HUES: Record<CostKind, number> = { food: 40, drinks: 350, transport: 230, stay: 285, activities: 160, shopping: 320, other: 80 };

// A cost's picture: its sort's icon on a soft round of its colour.
export function CostIcon({ kind, size = 40 }: { kind?: CostKind; size?: number }) {
  const k = kind ?? "other";
  const Icon = COST_ICONS[k];
  return (
    <span
      aria-hidden
      className="grid shrink-0 place-items-center rounded-full"
      style={{ width: size, height: size, background: `oklch(0.93 0.06 ${COST_HUES[k]})`, color: `oklch(0.45 0.14 ${COST_HUES[k]})` }}
    >
      <Icon size={Math.round(size * 0.46)} strokeWidth={2} />
    </span>
  );
}

// ---------- A number that rolls ----------

// Each digit a column of 0–9 that slides to its place, so a total going from 110 to 84 turns over like a counter rather than
// swapping; other characters (the currency's sign, separators) fade in and out. New digits come in from below.
export function RollingText({ text, className }: { text: string; className?: string }) {
  const reduce = useReduceMotion();
  const chars = [...text];
  // Keyed from the right, so the ones keep their column as the number grows.
  return (
    <span className={cn("inline-flex overflow-hidden tabular-nums", className)} aria-label={text} role="text">
      <AnimatePresence initial={false} mode="popLayout">
        {chars.map((ch, i) => {
          const key = `${chars.length - i}`;
          const d = /\d/.test(ch) ? Number(ch) : null;
          return (
            <motion.span
              key={d === null ? `${key}:${ch}` : key}
              layout={!reduce}
              aria-hidden
              initial={{ opacity: 0, y: "60%" }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: "-60%" }}
              transition={{ type: "spring", visualDuration: 0.34, bounce: 0.18 }}
              className="relative inline-block h-[1.15em] leading-[1.15em]"
            >
              {d === null ? (
                <span className="inline-block whitespace-pre">{ch}</span>
              ) : (
                <>
                  <span className="invisible">0</span>
                  <motion.span className="absolute inset-x-0 top-0 flex flex-col items-center" initial={false} animate={{ y: `${-d * 1.15}em` }} transition={reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.5, bounce: 0.12 }}>
                    {Array.from({ length: 10 }, (_, n) => (
                      <span key={n} className="block h-[1.15em] leading-[1.15em]">
                        {n}
                      </span>
                    ))}
                  </motion.span>
                </>
              )}
            </motion.span>
          );
        })}
      </AnimatePresence>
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
            className="fixed inset-x-0 bottom-0 z-[61] mx-auto flex max-h-[96dvh] w-full max-w-[480px] flex-col rounded-t-[34px] bg-background px-5 pt-3 pb-[calc(env(safe-area-inset-bottom)+14px)] shadow-[0_-20px_60px_-20px_rgb(0_0_0/0.35)]"
            initial={reduce ? { opacity: 0 } : { y: "100%" }}
            animate={reduce ? { opacity: 1 } : { y: 0 }}
            exit={reduce ? { opacity: 0 } : { y: "100%" }}
            transition={{ type: "spring", visualDuration: 0.42, bounce: 0.06 }}
          >
            <span aria-hidden className="mx-auto mb-2 h-[5px] w-9 rounded-full bg-foreground/15" />
            <div className="flex items-center justify-between">
              <span className="w-[5.5rem]"><button type="button" aria-label={t("common.close")} onClick={onClose} className="grid size-10 place-items-center rounded-full bg-foreground/[0.06] active:scale-95">
                <X size={18} strokeWidth={2.2} aria-hidden />
              </button></span>
              <h2 className="text-[16px] font-semibold">{t("chats.plan.addExpense")}</h2>
              <span className="flex h-10 w-[5.5rem] items-center justify-end">{currencyButton}</span>
            </div>
            <div className="flex flex-col items-center pt-4 pb-2">
              <p className="flex items-center text-[54px] leading-none font-bold tracking-[-0.03em]" data-expense-amount>
                <RollingText text={shown} className={cents ? "" : "text-foreground/30"} />
                <motion.span aria-hidden className="ms-0.5 inline-block h-[0.9em] w-[3px] rounded-full bg-(--accent,currentColor)" animate={{ opacity: [1, 1, 0, 0] }} transition={{ duration: 1, repeat: Infinity, times: [0, 0.5, 0.5, 1] }} />
              </p>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <p className="text-[14px] font-semibold">{t("chats.plan.category")}</p>
            </div>
            <div role="radiogroup" aria-label={t("chats.plan.category")} className="no-scrollbar -mx-5 mt-2 flex gap-1 overflow-x-auto px-4 pb-1">
              {COST_KINDS.map((k) => {
                const on = k === kind;
                return (
                  <button key={k} type="button" role="radio" aria-checked={on} data-cost-kind={k} onClick={() => setKind(k)} className="flex w-[62px] shrink-0 flex-col items-center gap-1.5 py-1">
                    <span className="relative grid place-items-center">
                      <motion.span animate={{ scale: on ? 1.08 : 1 }} transition={{ type: "spring", visualDuration: 0.3, bounce: 0.4 }}>
                        <CostIcon kind={k} size={46} />
                      </motion.span>
                      {on && <motion.span layoutId="cost-kind-ring" aria-hidden className="absolute -inset-[5px] rounded-full border-2" style={{ borderColor: `oklch(0.62 0.16 ${COST_HUES[k]})` }} transition={{ type: "spring", visualDuration: 0.3, bounce: 0.25 }} />}
                    </span>
                    <span className={cn("max-w-full truncate text-[12px]", on ? "font-semibold" : "text-muted-foreground")}>{label(k)}</span>
                  </button>
                );
              })}
            </div>
            <input
              value={what}
              onChange={(e) => setWhat(e.target.value.slice(0, 60))}
              placeholder={t("chats.plan.costWhat")}
              aria-label={t("chats.plan.costWhat")}
              dir="auto"
              className="mt-3 h-12 rounded-[16px] bg-foreground/[0.05] px-4 text-[15px] outline-none placeholder:text-muted-foreground focus:shadow-[0_0_0_2px_var(--ring)]"
              data-expense-what
            />
            <div className="mt-3 grid grid-cols-3 gap-1">
              {keys.map((k, i) =>
                k ? (
                  <button
                    key={i}
                    type="button"
                    aria-label={k === "del" ? t("chats.plan.deleteDigit") : k}
                    onClick={() => press(k)}
                    data-key={k}
                    className="grid h-[54px] place-items-center rounded-[18px] text-[25px] font-medium transition-[background-color,scale] duration-100 active:scale-[0.94] active:bg-foreground/[0.08]"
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
}

interface Blob {
  id: string;
  x: number;
  y: number;
  r: number;
}

// Where the bubbles sit for n people: one in the middle; two or three in a row; more around the payer in the middle.
function layout(n: number, w: number, h: number): { x: number; y: number; r: number }[] {
  const cx = w / 2;
  const cy = h / 2;
  if (n <= 1) return [{ x: cx, y: cy, r: Math.min(78, w * 0.22) }];
  if (n <= 3) {
    const r = Math.min(n === 2 ? 66 : 52, (w - 24) / (n * 2.05));
    const gap = r * 1.86;
    return Array.from({ length: n }, (_, i) => ({ x: cx + (i - (n - 1) / 2) * gap, y: cy, r }));
  }
  const ring = n - 1;
  const r = Math.max(26, Math.min(46, 140 / Math.sqrt(ring + 1)));
  const R = Math.min(w / 2 - r - 8, h / 2 - r - 8, r * 2 + Math.max(0, ring - 3) * 6);
  return [{ x: cx, y: cy, r: r * 1.02 }, ...Array.from({ length: ring }, (_, i) => {
    const a = -Math.PI / 2 + (i / ring) * Math.PI * 2;
    return { x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R, r };
  })];
}

export function SplitSheet({
  open,
  onClose,
  title,
  cents,
  currency,
  me,
  meName,
  meHue,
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
  meName: string;
  meHue: number;
  people: SplitPerson[];
  value: string[];
  onSave: (withIds: string[]) => void;
}) {
  const { t, locale } = useI18n();
  const mounted = useMounted();
  const reduce = useReduceMotion();
  useLayer(open, onClose);
  const goo = useId().replace(/:/g, "");
  const [picked, setPicked] = useState<string[]>(value);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setPicked(value.filter((v) => people.some((p) => p.who === v)));
  }
  const stage = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 340, h: 300 });
  useEffect(() => {
    if (!open) return;
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [open]);
  const [drag, setDrag] = useState<{ who: string; x: number; y: number; over: boolean } | null>(null);
  const shares = useMemo(() => {
    const n = picked.length + 1;
    const base = Math.floor(cents / n);
    let left = cents - base * n;
    return Array.from({ length: n }, () => base + (left-- > 0 ? 1 : 0));
  }, [cents, picked.length]);
  const money = (n: number) => formatPrice(n, currency, locale);
  const spots = layout(picked.length + 1, box.w, box.h);
  const blobs: Blob[] = [{ id: me, ...spots[0] }, ...picked.map((who, i) => ({ id: who, ...spots[i + 1] }))];
  const toggle = (who: string) => {
    haptic("light");
    setPicked((p) => (p.includes(who) ? p.filter((x) => x !== who) : [...p, who]));
  };
  // Dragging a friend: a drop follows the finger, melting into the cost when it comes near; let go over it to add them.
  const startDrag = (who: string, e: React.PointerEvent) => {
    const el = stage.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const moved = { x: e.clientX, y: e.clientY, far: false };
    const move = (ev: PointerEvent) => {
      if (!moved.far && Math.hypot(ev.clientX - moved.x, ev.clientY - moved.y) < 6) return;
      moved.far = true;
      const x = ev.clientX - r.left;
      const y = ev.clientY - r.top;
      const over = blobs.some((b) => Math.hypot(b.x - x, b.y - y) < b.r + 40);
      setDrag((d) => {
        if (over && !d?.over) haptic("light");
        return { who, x, y, over };
      });
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      if (!moved.far) {
        setDrag(null);
        toggle(who);
        return;
      }
      const x = ev.clientX - r.left;
      const y = ev.clientY - r.top;
      const over = blobs.some((b) => Math.hypot(b.x - x, b.y - y) < b.r + 40);
      if (over && !picked.includes(who)) {
        haptic("success");
        setPicked((p) => [...p, who]);
      }
      setDrag(null);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };
  if (!mounted) return null;
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 260, damping: 17, mass: 0.9 };
  const person = (who: string) => (who === me ? { name: meName, hue: meHue } : (people.find((p) => p.who === who) ?? { name: "?", hue: 0 }));
  const total = shares.reduce((n, s, i) => (i === 0 ? n : n + s), 0);
  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          <motion.div key="shade" className="fixed inset-0 z-[60] bg-black/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            key="split"
            role="dialog"
            aria-label={t("chats.plan.splitTitle", { amount: money(cents) })}
            data-split-sheet
            className="fixed inset-x-0 bottom-0 z-[61] mx-auto flex h-[min(640px,92dvh)] w-full max-w-[480px] flex-col rounded-t-[34px] bg-[#111113] px-5 pt-5 pb-[calc(env(safe-area-inset-bottom)+14px)] text-white"
            initial={reduce ? { opacity: 0 } : { y: "100%" }}
            animate={reduce ? { opacity: 1 } : { y: 0 }}
            exit={reduce ? { opacity: 0 } : { y: "100%" }}
            transition={{ type: "spring", visualDuration: 0.42, bounce: 0.06 }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="truncate text-[22px] font-bold tracking-[-0.02em]">{t("chats.plan.splitTitle", { amount: money(cents) })}</h2>
                <p className="mt-0.5 truncate text-[13.5px] text-white/50" dir="auto">
                  {title} · {t("chats.plan.splitHint")}
                </p>
              </div>
              <button type="button" aria-label={t("common.close")} onClick={onClose} className="grid size-9 shrink-0 place-items-center rounded-full bg-white/10 active:scale-95">
                <X size={17} strokeWidth={2.3} aria-hidden />
              </button>
            </div>
            <div ref={stage} className="relative min-h-0 flex-1 touch-none" data-split-stage>
              {/* The goo: white circles only, blurred and sharpened back so near ones join. */}
              <svg className="absolute inset-0 size-full overflow-visible" aria-hidden>
                <defs>
                  <filter id={goo} x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur in="SourceGraphic" stdDeviation="11" result="b" />
                    <feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" />
                  </filter>
                </defs>
                <g filter={`url(#${goo})`} fill="#fff">
                  {blobs.map((b) => (
                    <motion.circle key={b.id} initial={{ cx: box.w / 2, cy: box.h / 2, r: 10 }} animate={{ cx: b.x, cy: b.y, r: b.r }} transition={spring} />
                  ))}
                  {drag && <circle cx={drag.x} cy={drag.y} r={drag.over ? 30 : 24} />}
                </g>
              </svg>
              {/* What each bubble says, over the goo, moving with it. */}
              {blobs.map((b, i) => {
                const p = person(b.id);
                return (
                  <motion.button
                    key={b.id}
                    type="button"
                    disabled={b.id === me}
                    onClick={() => b.id !== me && toggle(b.id)}
                    aria-label={b.id === me ? t("chats.plan.youPay") : `${p.name} ${money(shares[i] ?? 0)}`}
                    className="absolute flex flex-col items-center justify-center text-center text-[#111]"
                    initial={{ left: box.w / 2, top: box.h / 2, opacity: 0, scale: 0.6 }}
                    animate={{ left: b.x, top: b.y, opacity: 1, scale: 1 }}
                    transition={spring}
                    style={{ width: b.r * 2, height: b.r * 2, marginLeft: -b.r, marginTop: -b.r }}
                    data-split-bubble={b.id === me ? "me" : b.id}
                  >
                    {b.id === me ? (
                      <span className="text-[11px] font-medium text-black/45">{t("chats.plan.youPay")}</span>
                    ) : (
                      <Avatar name={p.name} hue={p.hue} size={Math.max(18, Math.round(b.r * 0.42))} />
                    )}
                    <span className="font-bold tabular-nums tracking-[-0.02em]" style={{ fontSize: Math.max(12, Math.round(b.r * (picked.length ? 0.34 : 0.36))) }}>
                      <RollingText text={money(shares[i] ?? 0)} />
                    </span>
                  </motion.button>
                );
              })}
              {drag && (
                <div className="pointer-events-none absolute" style={{ left: drag.x - 22, top: drag.y - 22 }}>
                  <Avatar name={person(drag.who).name} hue={person(drag.who).hue} size={44} />
                </div>
              )}
            </div>
            <div className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5 pt-2 pb-3" role="group" aria-label={t("chats.plan.splitWith")}>
              {people.map((p) => {
                const on = picked.includes(p.who);
                const lifted = drag?.who === p.who;
                return (
                  <button
                    key={p.who}
                    type="button"
                    aria-pressed={on}
                    onPointerDown={(e) => startDrag(p.who, e)}
                    onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), toggle(p.who))}
                    className="flex w-[58px] shrink-0 touch-none flex-col items-center gap-1.5 select-none"
                    data-split-person={p.who}
                  >
                    <span className={cn("relative transition-[opacity,scale] duration-200", lifted && "scale-75 opacity-30", on && "opacity-45")}>
                      <Avatar name={p.name} hue={p.hue} size={48} />
                      {on && (
                        <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -end-0.5 -bottom-0.5 grid size-[19px] place-items-center rounded-full bg-white text-[#111] ring-2 ring-[#111113]">
                          <Check size={11} strokeWidth={3.2} aria-hidden />
                        </motion.span>
                      )}
                    </span>
                    <span className="max-w-full truncate text-[12px] text-white/70">{p.name}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => {
                haptic("success");
                onSave(picked);
                onClose();
              }}
              className="h-14 rounded-full bg-white text-[16px] font-semibold text-[#111] transition-transform active:scale-[0.98]"
              data-split-save
            >
              {picked.length ? t("chats.plan.splitSave", { amount: money(total) }) : t("chats.plan.splitEveryone")}
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body,
  );
}
