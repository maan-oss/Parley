"use client";

// Making an envelope for an invite's host and opening one, each over the whole screen (lib/plan-gifts.ts, letter.tsx). Making: its paper,
// print, stamp, wax and the rest, or one ready made; the card, with words, a drawing and a gift if they like; then it is sealed, paid in the
// guest's own way when there is money, and posted. Opening: pulled up by a finger (or tapped), the wax breaks and the card comes out.
import "./letter.css";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as Ptr, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { ArrowLeft, ArrowUp, ArrowUpRight, Check, ChevronUp, Copy, Dices, Grid3x3, HandHeart, Layers, Mails, Palette, PartyPopper, Pencil, QrCode, Stamp as SealIcon, Sticker, Type, Undo2, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { copyToClipboard } from "@/lib/clipboard";
import { haptic } from "@/lib/haptics";
import { amountFromText, deviceCurrency, formatPrice, minorDigits } from "@/lib/money";
import { browserRegion } from "@/lib/region";
import { payWay } from "@/lib/plan-costs";
import { BURSTS, LETTERINGS, PAPERS, PATTERN_IDS, READY_LETTERS, SEALS, STAMPS, WAXES, deskOf, lightOf, tileUrl, type LetterLook } from "@/lib/letter-art";
import { CARD_H, CARD_W, INKS, drawingText, linePath, thin, type Line } from "@/lib/letter-drawing";
import { GIFT_CENTS_MAX, GIFT_DRAWING_MAX, GIFT_NAME, GIFT_THANKS, GIFT_WORDS, UPI_ID, giftAmounts, upiCode, type Gift, type GiftKept, type GiftReply, type PlanGifts } from "@/lib/plan-gifts";
import { useI18n } from "./i18n";
import { Burst, Letter, Note } from "./letter";
import { BURST_COLOURS, drawOne, ease, moveTo, pulled, readySounds, setPose, sound } from "./letter-fx";
import { planFontClass } from "./plan-parts";
import { QrPlate } from "./qr-plate";
import { Spinner, Unfold, useReduceMotion } from "./ui";

const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));
export type Mark = { words: string; day: string; month: string };

function Desk({ paper, label, onClose, onBack, end, children, foot }: { paper: string; label: ReactNode; onClose: () => void; onBack?: () => void; end?: ReactNode; children: ReactNode; foot?: ReactNode }) {
  const { t } = useI18n();
  const shut = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });
  useEffect(() => {
    const was = document.activeElement as HTMLElement | null;
    shut.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") (e.stopPropagation(), close.current());
      if (e.key !== "Tab" || !box.current) return;
      const all = [...box.current.querySelectorAll<HTMLElement>("button:not(:disabled), input, textarea, a[href]")].filter((x) => x.offsetParent && x.tabIndex >= 0);
      const [a, z] = [all[0], all[all.length - 1]];
      if (e.shiftKey && document.activeElement === a) (e.preventDefault(), z?.focus());
      else if (!e.shiftKey && document.activeElement === z) (e.preventDefault(), a?.focus());
    };
    document.addEventListener("keydown", key, true);
    const scroll = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", key, true);
      document.documentElement.style.overflow = scroll;
      was?.focus?.({ preventScroll: true });
    };
  }, []);
  const round = "desk-pill grid size-11 shrink-0 place-items-center rounded-full transition-transform active:scale-90";
  return createPortal(
    <motion.div ref={box} role="dialog" aria-modal="true" aria-label={typeof label === "string" ? label : t("chats.plan.giftSend")} data-gift-stage className="desk fixed inset-0 z-[60] flex flex-col overflow-hidden" style={{ "--paper": paper } as CSSProperties} initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} transition={{ type: "spring", stiffness: 330, damping: 34 }}>
      <div className="relative z-20 flex shrink-0 items-center gap-3 px-4 pt-[calc(env(safe-area-inset-top)+12px)] pb-1">
        <button ref={shut} type="button" onClick={onBack ?? onClose} aria-label={t(onBack ? "common.back" : "common.close")} className={round} data-gift-close>
          {onBack ? <ArrowLeft size={20} strokeWidth={2.1} aria-hidden className="rtl:-scale-x-100" /> : <X size={20} strokeWidth={2.1} aria-hidden />}
        </button>
        <span className="min-w-0 flex-1 truncate text-center text-[17px] font-semibold" dir="auto">{label}</span>
        {end ?? <span className="size-11 shrink-0" />}
      </div>
      {children}
      {foot && <div className="relative z-20 mx-auto w-full max-w-[460px] shrink-0 px-5 pt-3 pb-[calc(env(safe-area-inset-bottom)+16px)]">{foot}</div>}
    </motion.div>,
    document.body,
  );
}

function useWide(most: number, across = 0.86, down = 0.5) {
  const [w, setW] = useState(most);
  useLayoutEffect(() => {
    const read = () => setW(Math.round(Math.min(most, window.innerWidth * across, window.innerHeight * down)));
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, [most, across, down]);
  return w;
}

// ----- Making one -----

const PARTS = [
  { id: "ready", icon: Mails, name: "chats.plan.giftReady", back: false },
  { id: "paper", icon: Palette, name: "chats.plan.giftPaper", back: false },
  { id: "pattern", icon: Grid3x3, name: "chats.plan.giftPattern", back: false },
  { id: "stamp", icon: Sticker, name: "chats.plan.giftStamp", back: false },
  { id: "font", icon: Type, name: "chats.plan.giftLettering", back: false },
  { id: "seal", icon: SealIcon, name: "chats.plan.giftWax", back: true },
  { id: "lining", icon: Layers, name: "chats.plan.giftLining", back: true },
  { id: "burst", icon: PartyPopper, name: "chats.plan.giftBurst", back: true },
] as const;
type Part = (typeof PARTS)[number]["id"];

const pick = <T,>(all: readonly T[]): T => all[Math.floor(Math.random() * all.length)];
// One at random that still reads: the print never too near its paper.
function shuffled(): LetterLook {
  const paper = pick(PAPERS);
  const far = PAPERS.filter((c) => Math.abs(lightOf(c) - lightOf(paper)) > 0.24);
  const print = pick(far);
  return { paper, print, pattern: pick(PATTERN_IDS.slice(1)), lining: pick(PATTERN_IDS.slice(1)), inside: pick(PAPERS.filter((c) => c !== paper && lightOf(c) < 0.85)), stamp: pick(STAMPS), seal: pick(Object.keys(SEALS)), wax: pick(WAXES), burst: pick(BURSTS), font: pick(LETTERINGS) };
}

const swatch = "relative shrink-0 rounded-full transition-[scale,box-shadow] duration-200 active:scale-90";
const ringed = (on: boolean) => (on ? "shadow-[0_0_0_3px_#fff,0_0_0_5.5px_var(--ink)]" : "shadow-[inset_0_0_0_1px_rgb(40_20_10/0.14)]");

function Colours({ label, value, all, onPick, mark }: { label: string; value: string; all: readonly string[]; onPick: (c: string) => void; mark: string }) {
  const own = !all.includes(value);
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-3 overflow-x-auto px-5 py-2 [scrollbar-width:none]">
      {all.map((c, i) => <button key={c} type="button" role="radio" aria-checked={value === c} aria-label={`${label} ${i + 1}`} onClick={() => { haptic("light"); onPick(c); }} className={cn(swatch, "size-11", ringed(value === c))} style={{ background: c }} data-gift-colour={`${mark}-${i}`} />)}
      <label className={cn(swatch, "size-11 cursor-pointer bg-[conic-gradient(from_90deg,#ef5b4c,#f6c445,#37b679,#3f7ff0,#8a5ed6,#e987b6,#ef5b4c)]", ringed(own))}>
        {own && <span className="absolute inset-[9px] rounded-full" style={{ background: value }} />}
        <input type="color" value={value} onChange={(e) => onPick(e.target.value)} aria-label={`${label}: ${PAPERS.length + 1}`} className="absolute inset-0 size-full cursor-pointer opacity-0" />
      </label>
    </div>
  );
}

function Patterns({ label, value, ground, colour, onPick, mark }: { label: string; value: string; ground: string; colour: string; onPick: (id: string) => void; mark: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-3 overflow-x-auto px-5 py-2 [scrollbar-width:none]">
      {PATTERN_IDS.map((id, i) => <button key={id} type="button" role="radio" aria-checked={value === id} aria-label={`${label} ${i + 1}`} onClick={() => { haptic("light"); onPick(id); }} className={cn("size-[62px] shrink-0 rounded-[18px] transition-[scale,box-shadow] duration-200 active:scale-90", ringed(value === id))} style={{ backgroundColor: ground, backgroundImage: tileUrl(id, colour, 0.8) ?? undefined }} data-gift-pattern={`${mark}-${id}`} />)}
    </div>
  );
}

function Studio({ look, change, part, setPart, name }: { look: LetterLook; change: (l: Partial<LetterLook>) => void; part: Part; setPart: (p: Part) => void; name: string }) {
  const { t } = useI18n();
  const row = "flex gap-3 overflow-x-auto px-5 py-2 [scrollbar-width:none]";
  const label = t(PARTS.find((p) => p.id === part)!.name);
  return (
    <div className="flex w-full flex-col gap-2.5">
      <div role="tablist" aria-label={t("chats.plan.design")} className="flex gap-1.5 overflow-x-auto px-5 py-1 [scrollbar-width:none] md:justify-center">
        {PARTS.map((p) => {
          const on = p.id === part;
          return (
            <button key={p.id} type="button" role="tab" aria-selected={on} onClick={(e) => { haptic("light"); setPart(p.id); e.currentTarget.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); }} className={cn("flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[14.5px] font-semibold transition-[background-color,color,scale] duration-200 active:scale-95", on ? "bg-(--ink) text-white" : "desk-pill")} data-gift-part={p.id}>
              <p.icon size={17} strokeWidth={2} aria-hidden /> {t(p.name)}
            </button>
          );
        })}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={part} role="tabpanel" aria-label={label} className="flex min-h-[136px] flex-col justify-center" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>
          {part === "ready" && (
            <div role="radiogroup" aria-label={label} className={cn(row, "gap-4 py-3")}>
              {READY_LETTERS.map(({ id, ...l }, i) => {
                const on = JSON.stringify(l) === JSON.stringify(look);
                return (
                  <button key={id} type="button" role="radio" aria-checked={on} aria-label={`${label} ${i + 1}`} onClick={() => { haptic("light"); change({ air: undefined, ...l }); }} className={cn("shrink-0 rounded-[7px] outline-offset-4 transition-[scale,box-shadow] duration-200 active:scale-94", on && "shadow-[0_0_0_3px_var(--desk),0_0_0_5.5px_var(--ink)]")} data-gift-ready={id}>
                    <Letter look={l} w={124} />
                  </button>
                );
              })}
            </div>
          )}
          {part === "paper" && (
            <>
              <Colours label={label} value={look.paper} all={PAPERS} onPick={(paper) => change({ paper })} mark="paper" />
              <div className="px-5 pt-1">
                <button type="button" aria-pressed={!!look.air} onClick={() => { haptic("light"); change({ air: look.air ? undefined : true }); }} className={cn("h-11 rounded-full px-5 text-[14.5px] font-semibold transition-[background-color,color,scale] active:scale-95", look.air ? "bg-(--ink) text-white" : "desk-pill")} data-gift-air>{t("chats.plan.giftAir")}</button>
              </div>
            </>
          )}
          {part === "pattern" && (
            <>
              <Patterns label={label} value={look.pattern} ground={look.paper} colour={look.print} onPick={(pattern) => change({ pattern })} mark="out" />
              <Colours label={t("chats.plan.colours")} value={look.print} all={PAPERS} onPick={(print) => change({ print })} mark="print" />
            </>
          )}
          {part === "stamp" && (
            <div role="radiogroup" aria-label={label} className="grid auto-cols-max grid-flow-col grid-rows-2 gap-x-3 gap-y-2.5 overflow-x-auto px-5 py-2 [scrollbar-width:none]">
              {STAMPS.map((s, i) => (
                <button key={s} type="button" role="radio" aria-checked={look.stamp === s} aria-label={`${label} ${i + 1}`} onClick={() => { haptic("light"); change({ stamp: s }); }} className={cn("size-[62px] overflow-hidden rounded-[10px] border-[3px] border-[#fffdf6] transition-[scale,box-shadow] duration-200 active:scale-90", look.stamp === s ? "shadow-[0_0_0_2.5px_var(--ink)]" : "shadow-[0_1px_3px_rgb(40_20_10/0.24)]")} data-gift-stamp={s}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/letters/st-${s}.webp?v=1`} alt="" draggable={false} className="size-full" />
                </button>
              ))}
            </div>
          )}
          {part === "font" && (
            <div role="radiogroup" aria-label={label} className={row}>
              {LETTERINGS.map((f, i) => (
                <button key={f} type="button" role="radio" aria-checked={look.font === f} aria-label={`${label} ${i + 1}`} onClick={() => { haptic("light"); change({ font: f }); }} className={cn("flex h-[62px] shrink-0 items-center rounded-[20px] px-5 text-[24px] whitespace-nowrap transition-[background-color,color,scale] active:scale-95", look.font === f ? "bg-(--ink) text-white" : "desk-pill")} data-gift-font={f}>
                  <span className={planFontClass(f)} dir="auto">{name}</span>
                </button>
              ))}
            </div>
          )}
          {part === "seal" && (
            <>
              <div role="radiogroup" aria-label={label} className={row}>
                {Object.entries(SEALS).map(([s, d], i) => (
                  <button key={s} type="button" role="radio" aria-checked={look.seal === s} aria-label={`${label} ${i + 1}`} onClick={() => { haptic("light"); change({ seal: s }); }} className={cn("grid size-[62px] shrink-0 place-items-center rounded-[20px] transition-[background-color,color,scale] active:scale-90", look.seal === s ? "bg-(--ink) text-white" : "desk-pill")} data-gift-seal-shape={s}>
                    {d ? <svg viewBox="0 0 24 24" className="size-7" fill="currentColor" aria-hidden><path d={d} /></svg> : <span className="font-[family-name:invite-5,serif] text-[27px] font-bold">A</span>}
                  </button>
                ))}
              </div>
              <Colours label={t("chats.plan.colours")} value={look.wax} all={WAXES} onPick={(wax) => change({ wax })} mark="wax" />
            </>
          )}
          {part === "lining" && (
            <>
              <Patterns label={label} value={look.lining} ground={look.lining === "plain" ? look.inside : lightOf(look.inside) > 0.74 ? "#4f4136" : "#fff6e6"} colour={look.inside} onPick={(lining) => change({ lining })} mark="in" />
              <Colours label={t("chats.plan.colours")} value={look.inside} all={PAPERS} onPick={(inside) => change({ inside })} mark="inside" />
            </>
          )}
          {part === "burst" && (
            <div role="radiogroup" aria-label={label} className={row}>
              {BURSTS.map((b, i) => (
                <button key={b} type="button" role="radio" aria-checked={look.burst === b} aria-label={`${label} ${i + 1}`} onClick={() => { haptic("light"); sound("pop", 0.35); change({ burst: b }); }} className={cn("size-[74px] shrink-0 overflow-hidden rounded-[22px] transition-[background-color,scale] active:scale-90", look.burst === b ? "bg-(--ink)" : "desk-pill", b === "snow" && look.burst !== b && "bg-[#9fb9d3]!")} data-gift-burst={b}><BurstGlyph kind={b} /></button>
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// A still handful of each, drawn by what draws it in the air.
function BurstGlyph({ kind }: { kind: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current;
    const g = el?.getContext("2d");
    if (!el || !g) return;
    el.width = el.height = 148;
    g.scale(2, 2);
    const tones = BURST_COLOURS[kind];
    const at = [[20, 22], [50, 18], [36, 38], [18, 54], [56, 52], [38, 60]];
    at.forEach(([x, y], i) => drawOne(g, kind, x, y, kind === "gold" ? 2.6 + (i % 3) * 1.6 : kind === "balloons" ? 8.5 : kind === "bubbles" ? 5 + (i % 3) * 3 : kind === "snow" ? 3 + (i % 3) * 1.6 : 7, tones[i % tones.length], i, i * 0.9));
  }, [kind]);
  return <canvas ref={ref} aria-hidden className="size-full" />;
}

function Field({ id, label, value, onChange, max, rows, mode, auto }: { id: string; label: string; value: string; onChange: (v: string) => void; max: number; rows?: number; mode?: "decimal"; auto?: string }) {
  return (
    <label className="desk-field">
      <span>{label}</span>
      {rows ? <textarea id={id} value={value} rows={rows} maxLength={max} onChange={(e) => onChange(e.target.value)} dir="auto" /> : <input id={id} value={value} maxLength={max} inputMode={mode} autoComplete={auto ?? "off"} onChange={(e) => onChange(e.target.value)} dir="auto" />}
    </label>
  );
}

export function GiveStage({ gifts, title, host, name, mark, onGive, onClose }: { gifts: PlanGifts; title: string; host: string; name: string; mark: Mark; onGive: (g: Gift) => Promise<boolean>; onClose: () => void }) {
  const { t, locale } = useI18n();
  const reduce = useReduceMotion();
  const w = useWide(400, 0.86, 0.46);
  const [look, setLook] = useState<LetterLook>(() => { const { id: _, ...l } = READY_LETTERS[0]; return l; });
  const [part, setPart] = useState<Part>("ready");
  const [step, setStep] = useState<"design" | "write" | "seal" | "pay" | "post">("design");
  const cur = gifts.cur ?? deviceCurrency(browserRegion());
  const pays = !!gifts.ways?.length;
  const amounts = giftAmounts(cur);
  const unit = 10 ** minorDigits(cur);
  // -1: a note alone; -2: an amount of their own.
  const [picked, setPicked] = useState(-1);
  const [typed, setTyped] = useState("");
  const own = amountFromText(typed, cur) ?? 0;
  const cents = !pays || picked === -1 ? 0 : picked === -2 ? (own <= GIFT_CENTS_MAX ? own : 0) : amounts[picked] * unit;
  const [aim, setAim] = useState<string | undefined>(gifts.aims?.[0]);
  const [words, setWords] = useState("");
  const [from, setFrom] = useState(name);
  const [lines, setLines] = useState<Line[]>([]);
  const [drawing, setDrawing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [posted, setPosted] = useState(false);
  const env = useRef<HTMLDivElement>(null);
  const slip = useRef<HTMLDivElement>(null);
  const live = useRef(true);
  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);
  const change = useCallback((l: Partial<LetterLook>) => setLook((was) => { const next = { ...was, ...l }; if (!next.air) delete next.air; return next; }), []);
  const drawn = useMemo(() => drawingText(lines), [lines]);
  const sender = from.trim();
  const gift: Gift = { name: sender.slice(0, GIFT_NAME), cents, cur, look, ...(words.trim() ? { words: words.trim() } : {}), ...(cents && aim ? { aim } : {}), ...(drawn ? { drawing: drawn } : {}) };
  // Something to send: words, a drawing or a gift; and an amount begun is an amount given.
  const ready = !!sender && (!!words.trim() || !!drawn || cents > 0) && !(picked === -2 && !cents);
  const amount = cents ? formatPrice(cents, cur, locale) : undefined;

  // The side being worked on is the side shown.
  const back = PARTS.find((p) => p.id === part)!.back;
  const side = useRef(false);
  useEffect(() => {
    if (step !== "design" || side.current === back) return;
    side.current = back;
    sound("turn", 0.3);
    void moveTo(env.current, { turn: back ? 1 : 0 }, reduce ? 0 : 560);
  }, [back, step, reduce]);
  const shake = () => {
    haptic("success");
    readySounds();
    sound("turn", 0.35);
    setLook(shuffled());
    if (!reduce) env.current?.animate([{ transform: "rotate(0) scale(1)" }, { transform: "rotate(-3.5deg) scale(1.03)" }, { transform: "rotate(3deg) scale(1.02)" }, { transform: "rotate(0) scale(1)" }], { duration: 380, easing: "ease-out" });
  };

  const seal = async () => {
    if (!ready || step !== "write") return;
    haptic("light");
    readySounds();
    setDrawing(false);
    setStep("seal");
    await wait(30);
    const el = env.current;
    const go = async (...a: Parameters<typeof moveTo> extends [unknown, ...infer R] ? R : never) => { await moveTo(el, a[0], reduce ? 0 : a[1], a[2]); return live.current; };
    setPose(el, { turn: 1, flap: 1, card: 2, wax: 0, mark: 0 });
    if (!reduce) await wait(260);
    sound("slide", 0.5);
    if (!(await go({ card: 0 }, 620, ease.out))) return;
    sound("turn", 0.35);
    if (!(await go({ flap: 0 }, 420))) return;
    if (!(await go({ wax: 1 }, 260, ease.in))) return;
    sound("thump", 0.55);
    haptic("success");
    if (!reduce) el?.animate([{ transform: "none" }, { transform: "translateY(5px) scale(0.985)" }, { transform: "none" }], { duration: 260, easing: "ease-out" });
    await wait(reduce ? 0 : 560);
    if (!live.current) return;
    if (cents) setStep("pay");
    else void post();
  };
  const post = async () => {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    const ok = await onGive(gift);
    if (!live.current) return;
    setBusy(false);
    if (!ok) {
      setFailed(true);
      setStep((s) => (s === "seal" ? "write" : s));
      return;
    }
    setStep("post");
    const el = env.current;
    if (!reduce) {
      await wait(120);
      sound("turn", 0.4);
      await moveTo(el, { turn: 0 }, 520);
      await moveTo(el, { mark: 1 }, 190, ease.in);
      sound("thump", 0.8);
      haptic("success");
      el?.animate([{ transform: "none" }, { transform: "translateY(4px) rotate(-0.8deg)" }, { transform: "none" }], { duration: 220 });
      await wait(520);
      setPosted(true);
      await wait(560);
      sound("slide", 0.6);
      const down = slip.current;
      if (down) {
        const slot = down.parentElement!.getBoundingClientRect().bottom;
        const by = slot - (el?.getBoundingClientRect().top ?? 0) + 8;
        // Drawn in to the width of the slot, held over it, and in.
        await down.animate([{ transform: "none", easing: "cubic-bezier(0.4,0,0.2,1)" }, { transform: `translateY(${by - w * 0.69}px) scale(0.84)`, offset: 0.46, easing: "cubic-bezier(0.5,0,0.7,0.6)" }, { transform: `translateY(${by}px) scale(0.84)` }], { duration: 1150, fill: "forwards" }).finished.catch(() => undefined);
      }
      sound("thump", 0.35);
      haptic("light");
      await wait(420);
    }
    if (live.current) onClose();
  };

  const making = step === "design";
  const mail = step === "seal" || step === "pay" || step === "post";
  return (
    <Desk
      paper={deskOf(look)}
      label={making || step === "write" ? title : ""}
      onClose={onClose}
      onBack={step === "write" ? () => { side.current = false; setPart("ready"); setStep("design"); } : undefined}
      end={
        making ? (
          <button type="button" onClick={shake} aria-label={t("chats.plan.giftShuffle")} className="desk-pill grid size-11 shrink-0 place-items-center rounded-full transition-transform active:scale-90 active:rotate-45" data-gift-shuffle><Dices size={20} strokeWidth={2} aria-hidden /></button>
        ) : undefined
      }
      foot={
        making ? (
          <button type="button" className="desk-go" onClick={() => { readySounds(); haptic("light"); setStep("write"); }} data-gift-write>{t("common.next")}</button>
        ) : step === "write" ? (
          <>
            {failed && <p role="alert" className="pb-2 text-center text-[13.5px] font-medium text-[#b3261e]">{t("chats.plan.failed")}</p>}
            <button type="button" className="desk-go" disabled={!ready} onClick={() => void seal()} data-gift-seal>{t("chats.plan.giftSeal")}</button>
          </>
        ) : step === "pay" ? (
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
            {failed && <p role="alert" className="pb-2 text-center text-[13.5px] font-medium text-[#b3261e]">{t("chats.plan.failed")}</p>}
            <button type="button" className="desk-go" disabled={busy} onClick={() => void post()} data-gift-sent>{busy ? <Spinner size={17} /> : t("chats.plan.giftSent")}</button>
          </motion.div>
        ) : undefined
      }
    >
      {making && (
        <>
          <div className="grid min-h-0 flex-1 place-items-center px-4">
            <div className="relative">
              <Letter at={env} look={look} w={w} to={host} from={sender || undefined} pose={undefined} />
              {part === "burst" && <span className="pointer-events-none absolute inset-[-60%]"><Burst key={look.burst} kind={look.burst} y={0.5} /></span>}
            </div>
          </div>
          <div className="shrink-0"><Studio look={look} change={change} part={part} setPart={setPart} name={host} /></div>
        </>
      )}
      {step === "write" && (
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="mx-auto flex w-full max-w-[460px] flex-col gap-3 px-5 pt-3 pb-3">
            <DrawCard look={look} on={drawing} setOn={setDrawing} lines={lines} setLines={setLines} full={drawn.length > GIFT_DRAWING_MAX - 500} amount={amount} words={words.trim()} from={sender} aim={cents ? aim : undefined} />
            <Field id="gift-words" label={t("chats.plan.giftNote")} value={words} onChange={setWords} max={GIFT_WORDS} rows={2} />
            <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-0.5 [scrollbar-width:none]">
              {([1, 2, 3] as const).map((n) => {
                const say = t(`chats.plan.giftWish${n}`);
                return <button key={n} type="button" onClick={() => { haptic("light"); setWords(say); }} aria-pressed={words === say} className={cn("h-10 shrink-0 rounded-full px-4 text-[14.5px] font-medium transition-[background-color,color,scale] active:scale-95", words === say ? "bg-(--ink) text-white" : "desk-pill")} data-gift-say={n}>{say}</button>;
              })}
            </div>
            <Field id="gift-from" label={t("chats.plan.giftFrom")} value={from} onChange={setFrom} max={GIFT_NAME} auto="name" />
            {pays && (
              <div role="radiogroup" aria-label={t("chats.plan.costAmount")} className="grid grid-cols-4 gap-2 pt-1">
                {[-1, ...amounts.keys()].map((i) => {
                  const on = picked === i;
                  return <button key={i} type="button" role="radio" aria-checked={on} onClick={() => { haptic("light"); setPicked(i); setTyped(""); }} className={cn(i < 0 && "col-span-2", "h-12 min-w-0 rounded-full px-1 text-[15px] font-semibold tabular-nums transition-[background-color,color,scale] duration-200 active:scale-[0.94]", on ? "bg-(--ink) text-white" : "desk-pill")} data-gift-amount={i < 0 ? 0 : amounts[i]}>{i < 0 ? t("chats.plan.giftJustNote") : formatPrice(amounts[i] * unit, cur, locale)}</button>;
                })}
              </div>
            )}
            {pays && <Field id="gift-own" label={`${t("chats.plan.giftOther")} (${cur})`} value={typed} onChange={(v) => { setTyped(v); setPicked(v.trim() ? -2 : -1); }} max={12} mode="decimal" />}
            {pays && !!gifts.aims?.length && (
              <AnimatePresence initial={false}>
                {cents > 0 && (
                  <Unfold key="aims">
                    <div role="radiogroup" aria-label={t("chats.plan.giftAims")} className="flex flex-wrap gap-2">
                      {gifts.aims.map((a) => <button key={a} type="button" role="radio" aria-checked={aim === a} onClick={() => { haptic("light"); setAim(a); }} className={cn("h-10 max-w-full truncate rounded-full px-4 text-[14.5px] font-medium transition-[background-color,color,scale] active:scale-95", aim === a ? "bg-(--ink) text-white" : "desk-pill")} dir="auto" data-gift-aim>{a}</button>)}
                    </div>
                  </Unfold>
                )}
              </AnimatePresence>
            )}
            <p className="px-3 text-center text-[13px] leading-snug opacity-70">{t("chats.plan.giftPrivate", { name: host })}</p>
          </div>
        </div>
      )}
      {mail && (
        <div className="relative min-h-0 flex-1">
          <div className={cn("absolute inset-0 overflow-x-hidden overscroll-contain", step === "pay" ? "overflow-y-auto" : "overflow-hidden")}>
            <div className="flex justify-center transition-[padding] duration-500 ease-[cubic-bezier(0.4,0,0.1,1)]" style={{ paddingTop: step === "pay" ? 18 : step === "post" ? "min(12dvh, 90px)" : `calc(${Math.round(w * 0.6)}px + 2dvh)` }}>
              {/* What has gone into the slot isn't seen: the envelope is cut off at its lip. */}
              <div className="flex justify-center" style={posted ? { position: "absolute", inset: "0 0 calc(48% - 97px)", paddingTop: "min(12dvh, 90px)", overflow: "hidden", zIndex: 5 } : undefined}>
                <div ref={slip}>
                  <Letter at={env} look={look} w={w} to={host} from={sender} mark={mark} card={<Note look={look} amount={amount} words={words.trim()} from={sender} drawing={drawn || undefined} aim={gift.aim} />} />
                </div>
              </div>
            </div>
            {step === "pay" && (
              <motion.div className="mx-auto flex w-full max-w-[460px] flex-col gap-3 px-5 pt-7 pb-3" initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 240, damping: 28 }} data-gift-pay>
                <PayBy gifts={gifts} cents={cents} cur={cur} amount={amount ?? ""} host={host} />
              </motion.div>
            )}
          </div>
          <AnimatePresence>
            {posted && (
              <motion.div key="box" className="postbox" initial={{ y: "100%" }} animate={{ y: 0 }} transition={{ type: "spring", stiffness: 190, damping: 24 }} aria-hidden>
                <span className="postbox-slot" />
                <span className={cn("postbox-name truncate", planFontClass(look.font))} dir="auto">{host}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </Desk>
  );
}

// The card, drawn on with a finger: a pencil in each colour, three thicknesses, and one line back at a time.
function DrawCard({ look, on, setOn, lines, setLines, full, ...note }: { look: LetterLook; on: boolean; setOn: (v: boolean) => void; lines: Line[]; setLines: (f: (l: Line[]) => Line[]) => void; full: boolean; amount?: string; words?: string; from?: string; aim?: string }) {
  const { t } = useI18n();
  const [ink, setInk] = useState(1);
  const [thick, setThick] = useState(12);
  const [now, setNow] = useState<Line | null>(null);
  const path = useRef<[number, number][]>([]);
  const at = (e: Ptr<SVGSVGElement>): [number, number] => { const r = e.currentTarget.getBoundingClientRect(); return [Math.max(0, Math.min(CARD_W, ((e.clientX - r.left) / r.width) * CARD_W)), Math.max(0, Math.min(CARD_H, ((e.clientY - r.top) / r.height) * CARD_H))]; };
  const end = () => {
    if (!path.current.length) return;
    const l = { c: ink, w: thick, p: thin(path.current) };
    path.current = [];
    setNow(null);
    setLines((all) => [...all, l]);
  };
  const shown = now ? [...lines, now] : lines;
  return (
    <div className="flex flex-col gap-3">
      <div className="relative w-full" style={{ aspectRatio: `${CARD_W} / ${CARD_H}`, ...({ "--lining2": tileUrl(look.lining === "plain" ? "stripes" : look.lining, look.inside, 0.62) ?? "none" } as CSSProperties) }} data-gift-card>
        <div className="absolute inset-0 drop-shadow-[0_10px_24px_rgb(60_36_16/0.18)]">
          <Note look={look} {...note} from={note.from || undefined}>
            <svg viewBox={`0 0 ${CARD_W} ${CARD_H}`} preserveAspectRatio="none" className={cn("absolute inset-0 size-full", on ? "cursor-crosshair touch-none" : "pointer-events-none")} data-gift-draw-on={on ? "" : undefined}
              onPointerDown={(e) => { if (full) return; e.currentTarget.setPointerCapture(e.pointerId); path.current = [at(e)]; setNow({ c: ink, w: thick, p: [...path.current] }); }}
              onPointerMove={(e) => { if (!path.current.length) return; const p = at(e); const z = path.current[path.current.length - 1]; if (Math.hypot(p[0] - z[0], p[1] - z[1]) < 5) return; path.current.push(p); setNow({ c: ink, w: thick, p: [...path.current] }); }}
              onPointerUp={end} onPointerCancel={end}>
              {shown.map((l, i) => <path key={i} d={linePath(l.p)} fill="none" stroke={INKS[l.c]} strokeWidth={l.w} strokeLinecap="round" strokeLinejoin="round" />)}
            </svg>
          </Note>
        </div>
      </div>
      <div className="flex min-h-11 items-center gap-2">
        <button type="button" aria-pressed={on} onClick={(e) => { haptic("light"); setOn(!on); if (!on) e.currentTarget.closest(".overflow-y-auto")?.scrollTo({ top: 0, behavior: "smooth" }); }} className={cn("flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[14.5px] font-semibold transition-[background-color,color,scale] active:scale-95", on ? "bg-(--ink) text-white" : "desk-pill")} data-gift-draw>
          {on ? <Check size={17} strokeWidth={2.5} aria-hidden /> : <Pencil size={16} strokeWidth={2} aria-hidden />} {t(on ? "common.done" : "chats.plan.giftDraw")}
        </button>
        {on && (
          <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto px-1 py-1.5 [scrollbar-width:none]" role="radiogroup" aria-label={t("chats.plan.colours")}>
            <button type="button" aria-label={t("chats.plan.undo")} disabled={!lines.length} onClick={() => { haptic("light"); setLines((l) => l.slice(0, -1)); }} className="desk-pill grid size-10 shrink-0 place-items-center rounded-full transition-[scale,opacity] active:scale-90 disabled:opacity-40" data-gift-undraw><Undo2 size={17} strokeWidth={2} aria-hidden /></button>
            <button type="button" aria-label={t("chats.plan.giftPencil")} onClick={() => { haptic("light"); setThick((v) => (v === 7 ? 12 : v === 12 ? 24 : 7)); }} className="desk-pill grid size-10 shrink-0 place-items-center rounded-full transition-transform active:scale-90" data-gift-thick><span className="rounded-full transition-[width,height]" style={{ background: INKS[ink], width: thick === 7 ? 7 : thick === 12 ? 12 : 21, height: thick === 7 ? 7 : thick === 12 ? 12 : 21 }} /></button>
            {INKS.map((c, i) => <button key={c} type="button" role="radio" aria-checked={ink === i} aria-label={`${t("chats.plan.colours")} ${i + 1}`} onClick={() => { haptic("light"); setInk(i); }} className={cn(swatch, "size-8", ringed(ink === i))} style={{ background: c }} data-gift-ink={i} />)}
          </motion.div>
        )}
      </div>
    </div>
  );
}

// How it is paid: each way its host gave. A UPI ID by its code or copied (a tap can't fill a UPI app in for a person's ID: lib/plan-gifts.ts), a
// link opened with the amount where the service takes it, anything else copied.
function PayBy({ gifts, cents, cur, amount, host }: { gifts: PlanGifts; cents: number; cur: string; amount: string; host: string }) {
  const { t } = useI18n();
  const [phone] = useState(() => typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches);
  const [showing, setShowing] = useState(!phone);
  const code = upiCode(gifts, cents);
  return (
    <>
      <h3 className="text-center text-[23px] leading-tight font-bold tracking-[-0.02em] text-balance">{t(code && gifts.ways!.length === 1 ? "chats.plan.giftPay" : "chats.plan.giftPayOther", { amount })}</h3>
      {gifts.ways!.map((way) => {
        const pay = payWay(way, cents, cur, minorDigits(cur), host, "Parley");
        if (pay.kind === "link") {
          return (
            <a key={way} href={pay.url} target="_blank" rel="noopener noreferrer" className="desk-pill flex min-h-[64px] items-center gap-3 rounded-[24px] py-2 ps-5 pe-3 transition-transform active:scale-[0.985]" data-gift-link>
              <span className="min-w-0 flex-1"><span className="block text-[17px] font-semibold">{new URL(pay.url).hostname.replace(/^www\./, "")}</span>{gifts.name && <span className="block truncate text-[13px] opacity-70" dir="auto">{gifts.name}</span>}</span>
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-(--ink) text-white"><ArrowUpRight size={19} strokeWidth={2.2} aria-hidden /></span>
            </a>
          );
        }
        return <CopyLine key={way} label={UPI_ID.test(way) && cur === "INR" ? [t("thread.chip.upiId"), gifts.name].filter(Boolean).join(", ") : (gifts.name ?? host)} value={way} />;
      })}
      {code && (
        <>
          {phone && <p className="text-center text-[14px] leading-snug text-balance opacity-75">{t("chats.plan.giftPayHow")}</p>}
          <AnimatePresence initial={false}>
            {showing && <Unfold key="qr" className="flex justify-center"><div className="w-[188px] py-1" data-gift-qr><QrPlate value={code} label={t("chats.plan.giftScan")} /></div></Unfold>}
          </AnimatePresence>
          <button type="button" onClick={() => setShowing((v) => !v)} aria-expanded={showing} className="mx-auto flex h-11 items-center gap-2 rounded-full px-4 text-[14.5px] font-medium opacity-85 transition-transform active:scale-95" data-gift-show-qr><QrCode size={17} strokeWidth={1.9} aria-hidden /> {t("chats.plan.giftScan")}</button>
        </>
      )}
    </>
  );
}

function CopyLine({ label, value }: { label: string; value: string }) {
  const { t } = useI18n();
  const [done, setDone] = useState(false);
  return (
    <button type="button" onClick={() => void copyToClipboard(value).then((ok) => { if (!ok) return; haptic("success"); setDone(true); window.setTimeout(() => setDone(false), 2200); })} className="desk-pill flex min-h-[66px] items-center gap-3 rounded-[24px] py-2.5 ps-5 pe-2.5 text-start transition-transform active:scale-[0.985]" data-gift-copy>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] leading-[18px] opacity-70" dir="auto">{label}</span>
        <span className="block text-[17px] leading-[23px] font-semibold [overflow-wrap:anywhere]" dir="auto">{value}</span>
      </span>
      <span className={cn("flex h-11 min-w-[92px] shrink-0 items-center justify-center gap-1.5 rounded-full px-3.5 text-[14.5px] font-semibold text-white transition-colors", done ? "bg-[#2f8f5b]" : "bg-(--ink)")} aria-live="polite">
        {done ? <Check size={19} strokeWidth={2.6} aria-hidden /> : <Copy size={15} strokeWidth={2.1} aria-hidden />}
        <span className={done ? "sr-only" : undefined}>{t(done ? "common.copied" : "common.copy")}</span>
      </span>
    </button>
  );
}

// ----- Opening -----

export function OpenStage({ list, start, title, host, mark, onReply, onClose }: { list: GiftKept[]; start: string; title: string; host: string; mark: Mark; onReply: (g: GiftKept, r: GiftReply) => Promise<boolean>; onClose: () => void }) {
  const { t } = useI18n();
  // The ones opened in this sitting, in the order they came: fixed as it starts, so opening one doesn't move the rest.
  const [order] = useState(() => {
    const fresh = list.filter((g) => !g.reply.opened && !g.cash).map((g) => g.id);
    return fresh.includes(start) ? [start, ...fresh.filter((x) => x !== start)] : [start];
  });
  const [at, setAt] = useState(0);
  const gift = list.find((g) => g.id === order[at]);
  const shut = useRef(onClose);
  useEffect(() => { shut.current = onClose; });
  useEffect(() => { if (!gift) shut.current(); }, [gift]);
  if (!gift) return null;
  return (
    <Desk paper={deskOf(gift.look)} label={title} onClose={onClose}>
      <OpenOne key={gift.id} gift={gift} host={host} mark={mark} left={order.length - at - 1} onReply={onReply} onNext={() => (at + 1 < order.length ? setAt(at + 1) : onClose())} nextWords={at + 1 < order.length ? t("chats.plan.giftNext") : t("common.done")} />
    </Desk>
  );
}

function OpenOne({ gift, host, mark, left, onReply, onNext, nextWords }: { gift: GiftKept; host: string; mark: Mark; left: number; onReply: (g: GiftKept, r: GiftReply) => Promise<boolean>; onNext: () => void; nextWords: string }) {
  const { t, locale, format } = useI18n();
  const reduce = useReduceMotion();
  const w = useWide(420, 0.88, 0.5);
  const env = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<"come" | "shut" | "open">("come");
  const [shown, setShown] = useState(false);
  const [counted, setCounted] = useState(false);
  const [burst, setBurst] = useState(false);
  const [thanks, setThanks] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const live = useRef(true);
  const say = (r: GiftReply) => onReply(gift, { ...gift.reply, opened: true, ...r });
  // It lands on its front, for who it is from to be read, and is turned over to be opened.
  useEffect(() => {
    live.current = true;
    readySounds();
    void (async () => {
      setPose(env.current, { mark: 1 });
      await wait(reduce ? 0 : 1250);
      if (!live.current) return;
      sound("turn", 0.4);
      await moveTo(env.current, { turn: 1 }, reduce ? 0 : 620);
      if (live.current) setStage((s) => (s === "come" ? "shut" : s));
    })();
    return () => { live.current = false; };
  }, [reduce]);

  // Pulled by a finger: held at how far it has come, let go past a third it goes on by itself, and before that it falls shut again.
  const hand = useRef<{ y: number; x: number; broke: boolean } | null>(null);
  const finish = async (from: number) => {
    if (stage === "open") return;
    setStage("open");
    haptic("light");
    if (!gift.reply.opened) void say({});
    const el = env.current;
    const began = performance.now();
    const ms = reduce ? 0 : 1050 * (1 - from);
    let [broke, flew] = [from > 0.16, false];
    await new Promise<void>((done) => {
      const tick = (now: number) => {
        const x = ms ? Math.min(1, from + ((now - began) / 1050)) : 1;
        setPose(el, pulled(x));
        if (!broke && x > 0.14) (broke = true), sound("crack", 0.6), haptic("light");
        if (!flew && x > 0.55) (flew = true), setBurst(true), sound("pop", 0.55), sound("slide", 0.4), haptic("success");
        if (x < 1 && live.current) requestAnimationFrame(tick);
        else done();
      };
      requestAnimationFrame(tick);
    });
    if (!live.current) return;
    setCounted(true);
    await wait(reduce ? 0 : 480);
    if (live.current) setShown(true);
  };
  const down = (e: Ptr<HTMLButtonElement>) => {
    if (stage !== "shut") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    hand.current = { y: e.clientY, x: 0, broke: false };
  };
  const move = (e: Ptr<HTMLButtonElement>) => {
    const h = hand.current;
    if (!h) return;
    h.x = Math.max(0, Math.min(1, (h.y - e.clientY) / (w * 0.75)));
    if (!h.broke && h.x > 0.14) (h.broke = true), sound("crack", 0.6), haptic("light");
    setPose(env.current, pulled(h.x));
  };
  const up = () => {
    const h = hand.current;
    hand.current = null;
    if (!h) return;
    // A tap opens it too.
    if (h.x < 0.02 || h.x > 0.33) void finish(h.x);
    else {
      const from = h.x;
      const began = performance.now();
      const tick = (now: number) => { const x = from * (1 - Math.min(1, (now - began) / 240)); if (hand.current) return; setPose(env.current, pulled(x)); if (x > 0) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }
  };
  const full = gift.cents ? formatPrice(gift.cents, gift.cur, locale) : undefined;
  const amount = full && (counted ? full : full.replace(/\p{Nd}/gu, (d) => String.fromCodePoint(d.codePointAt(0)! - digitOf(d))));
  return (
    <div className="relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain">
      <div className="mx-auto flex min-h-full w-full max-w-[460px] flex-col items-center px-5 pb-[calc(env(safe-area-inset-bottom)+20px)]" style={{ paddingTop: `calc(${Math.round(w * 0.44)}px + 1dvh)` }}>
        <motion.div initial={reduce ? false : { y: "-80dvh", rotate: -14, x: 40 }} animate={{ y: 0, rotate: 0, x: 0 }} transition={{ type: "spring", stiffness: 110, damping: 15, mass: 0.9 }}>
          <button type="button" disabled={stage === "open"} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClick={(e) => { if (e.detail === 0 && stage !== "open") void (stage === "come" ? moveTo(env.current, { turn: 1 }, 0) : Promise.resolve()).then(() => finish(0)); }} aria-label={`${gift.name}. ${t("chats.plan.tapOpen")}`} className="block touch-none outline-offset-8" data-gift-open={stage}>
            <Letter at={env} look={gift.look} w={w} to={host} from={gift.name} mark={mark} card={<Note look={gift.look} amount={amount} words={gift.words} from={gift.name} aim={gift.aim} drawing={gift.drawing} />} />
          </button>
        </motion.div>
        {burst && <Burst kind={gift.look.burst} y={0.36} />}
        <div className="mt-7 grid w-full flex-1 content-start">
          {stage !== "open" && (
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: stage === "shut" ? 1 : 0 }} className="pointer-events-none mx-auto flex flex-col items-center gap-0.5 text-[16.5px] font-semibold">
              <motion.span animate={reduce ? undefined : { y: [4, -5, 4] }} transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}><ChevronUp size={26} strokeWidth={2.4} aria-hidden /></motion.span>
              {t("chats.plan.giftPull")}
            </motion.span>
          )}
          {shown && (
            <motion.div className="flex w-full flex-col gap-2.5" initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 260, damping: 28 }}>
              {gift.cents > 0 && !gift.cash && (
                <button type="button" role="checkbox" aria-checked={!!gift.reply.got} onClick={() => { haptic(gift.reply.got ? "light" : "success"); void say({ got: gift.reply.got ? undefined : true }); }} className="desk-pill flex min-h-[64px] items-center gap-3.5 rounded-[24px] px-4 py-2.5 text-start transition-transform active:scale-[0.985]" data-gift-got={gift.reply.got ? "yes" : "no"}>
                  <span aria-hidden className={cn("grid size-8 shrink-0 place-items-center rounded-full transition-[background-color,color,box-shadow] duration-300", gift.reply.got ? "bg-[#2f9e5e] text-white" : "shadow-[inset_0_0_0_2px_rgb(38_29_23/0.4)]")}>{gift.reply.got && <Check size={18} strokeWidth={2.8} />}</span>
                  <span className="min-w-0"><span className="block text-[16px] font-semibold">{t("chats.plan.giftGot")}</span><span className="block text-[13px] leading-snug opacity-70">{t("chats.plan.giftCheck")}</span></span>
                </button>
              )}
              {gift.cash ? null : gift.reply.thanks ? (
                <p className="desk-pill flex items-center gap-3.5 rounded-[24px] px-5 py-3.5 text-[15.5px] leading-snug" data-gift-thanked><HandHeart size={21} strokeWidth={1.9} aria-hidden className="shrink-0" /><span className="min-w-0 [overflow-wrap:anywhere]" dir="auto">{gift.reply.thanks}</span></p>
              ) : thanks === null ? (
                <button type="button" onClick={() => setThanks(t("chats.plan.giftThanks", { name: gift.name }).slice(0, GIFT_THANKS))} className="desk-pill flex h-[52px] items-center justify-center gap-2 rounded-full text-[16px] font-semibold transition-transform active:scale-[0.97]" data-gift-thank><HandHeart size={18} strokeWidth={2} aria-hidden /> {t("chats.plan.giftThank")}</button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="min-w-0 flex-1"><Field id="gift-thanks" label={t("chats.plan.giftThank")} value={thanks} onChange={setThanks} max={GIFT_THANKS} /></span>
                  <button type="button" aria-label={t("thread.composer.send")} disabled={!thanks.trim() || busy} onClick={() => { setBusy(true); void say({ thanks: thanks.trim() }).then((ok) => { setBusy(false); if (ok) haptic("success"); }); }} className="grid size-[52px] shrink-0 place-items-center rounded-full bg-(--ink) text-white transition-[scale,opacity] active:scale-90 disabled:opacity-35" data-gift-thank-send><ArrowUp size={21} strokeWidth={2.4} aria-hidden /></button>
                </div>
              )}
              <button type="button" className="desk-go" onClick={onNext} data-gift-next>{nextWords}{left > 0 && <span className="tabular-nums opacity-60">{format.number(left)}</span>}</button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

// A digit's worth, whichever script it is written in: the amount rolls up from that script's own noughts.
function digitOf(d: string): number {
  const c = d.codePointAt(0)!;
  let z = c;
  while (c - z < 9 && /\p{Nd}/u.test(String.fromCodePoint(z - 1))) z--;
  return c - z;
}
