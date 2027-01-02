"use client";

// Sending a card to an invite's host and opening one, each over the whole screen (lib/plan-gifts.ts, letter.tsx). Sending is two steps: the
// card, written on where it lies, and the envelope it goes in; then it is sealed, paid in the guest's own way when there is money, and
// posted. Opening: the flap is lifted by a finger (or a tap), and the card comes up.
import "./letter.css";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as Ptr, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { ArrowLeft, ArrowUp, ArrowUpRight, Check, ChevronDown, ChevronUp, Copy, Dices, Gift as GiftIcon, HandHeart, Pencil, QrCode, Undo2, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { copyToClipboard } from "@/lib/clipboard";
import { haptic } from "@/lib/haptics";
import { CURRENCIES, amountFit, amountFromText, deviceCurrency, formatPrice, minorDigits } from "@/lib/money";
import { browserRegion } from "@/lib/region";
import { payWay } from "@/lib/plan-costs";
import { LETTERINGS, LETTER_INKS, LETTER_SETS, LINERS, PAPERS, SEALS, STAMPS, WAXES, dustOf, inkOf, inksFor, type LetterLook } from "@/lib/letter-art";
import { CARD_H, CARD_W, INKS, drawingText, linePath, thin, type Line } from "@/lib/letter-drawing";
import { GIFT_CENTS_MAX, GIFT_DRAWING_MAX, GIFT_NAME, GIFT_THANKS, GIFT_WORDS, UPI_ID, giftAmounts, upiCode, type Gift, type GiftKept, type GiftReply, type PlanGifts } from "@/lib/plan-gifts";
import { useI18n } from "./i18n";
import { Dust, Letter, Note, Paper, inkClass, initialOf, letterFont } from "./letter";
import { letterSrc, paint, picture } from "./letter-paint";
import { ease, moveTo, pulled, readySounds, setPose, sound } from "./letter-fx";
import { QrPlate } from "./qr-plate";
import { Spinner, Unfold, useReduceMotion } from "./ui";

const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));
export type Mark = { words: string; day: string; month: string };

function Desk({ label, onClose, onBack, end, children, foot }: { label: ReactNode; onClose: () => void; onBack?: () => void; end?: ReactNode; children: ReactNode; foot?: ReactNode }) {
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
  return createPortal(
    <motion.div ref={box} role="dialog" aria-modal="true" aria-label={typeof label === "string" && label ? label : t("chats.plan.giftSend")} data-gift-stage className="desk fixed inset-0 z-[60] flex flex-col" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.28 }}>
      <div className="relative z-40 flex shrink-0 items-center gap-3 px-4 pt-[calc(env(safe-area-inset-top)+12px)] pb-1">
        <button ref={shut} type="button" onClick={onBack ?? onClose} aria-label={t(onBack ? "common.back" : "common.close")} className="desk-round" data-gift-close>
          {onBack ? <ArrowLeft size={20} strokeWidth={1.9} aria-hidden className="rtl:-scale-x-100" /> : <X size={20} strokeWidth={1.9} aria-hidden />}
        </button>
        <span className="min-w-0 flex-1 truncate text-center text-[16.5px] font-medium" dir="auto">{label}</span>
        {end ?? <span className="size-11 shrink-0" />}
      </div>
      {children}
      <AnimatePresence mode="wait" initial={false}>
        {foot && <motion.div key="foot" className="desk-panel" initial={{ y: "102%" }} animate={{ y: 0 }} exit={{ y: "102%" }} transition={{ type: "spring", stiffness: 300, damping: 34 }}>{foot}</motion.div>}
      </AnimatePresence>
    </motion.div>,
    document.body,
  );
}

// How wide an envelope lies: room above it for the card it holds, and under it for the panel.
function useWide() {
  const [w, setW] = useState(356);
  useLayoutEffect(() => {
    const read = () => setW(Math.round(Math.max(216, Math.min(420, window.innerWidth * 0.912, (window.innerHeight - 72) / 2))));
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, []);
  return w;
}

// ----- Sending one -----

const PARTS = [
  { id: "paper", name: "chats.plan.giftPaper", back: false },
  { id: "liner", name: "chats.plan.giftLining", back: true },
  { id: "stamp", name: "chats.plan.giftStamp", back: false },
  { id: "seal", name: "chats.plan.giftWax", back: true },
  { id: "font", name: "chats.plan.giftLettering", back: false },
] as const;
type Part = (typeof PARTS)[number]["id"];

const strip = "flex items-center overflow-x-auto px-6 [scrollbar-width:none]";
function Chip({ on, label, onPick, className, children, ...rest }: { on: boolean; label: string; onPick: () => void; className?: string; children: ReactNode } & Record<`data-${string}`, string>) {
  return <button type="button" role="radio" aria-checked={on} aria-label={label} onClick={(e) => { haptic("light"); onPick(); e.currentTarget.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); }} className={cn("desk-chip", className)} {...rest}>{children}</button>;
}

function Studio({ look, change, part, setPart, name, from }: { look: LetterLook; change: (l: Partial<LetterLook>) => void; part: Part; setPart: (p: Part) => void; name: string; from: string }) {
  const { t } = useI18n();
  const label = t(PARTS.find((p) => p.id === part)!.name);
  const own = !(PAPERS as readonly string[]).includes(look.paper);
  const dot = "grid size-11 place-items-center rounded-full";
  return (
    <>
      <div role="tablist" aria-label={t("chats.plan.design")} className="flex justify-between gap-5 overflow-x-auto px-6 [scrollbar-width:none]">
        {PARTS.map((p) => <button key={p.id} type="button" role="tab" aria-selected={p.id === part} onClick={(e) => { haptic("light"); setPart(p.id); e.currentTarget.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); }} className="desk-tab" data-gift-part={p.id}>{t(p.name)}</button>)}
      </div>
      <motion.div key={part} role="tabpanel" aria-label={label} className="flex h-[140px] flex-col justify-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
        {part === "paper" && (
          <div role="radiogroup" aria-label={label} className={cn(strip, "h-full gap-3.5")}>
            {PAPERS.map((c, i) => <Chip key={c} on={look.paper === c} label={`${label} ${i + 1}`} onPick={() => change({ paper: c })} data-gift-paper={String(i)}><Paper part="front" hex={c} w={58} h={84} className="desk-cut h-[84px] w-[58px]" /></Chip>)}
            <label className="desk-chip" aria-checked={own}>
              <span className="desk-cut block h-[84px] w-[58px]" style={{ background: own ? look.paper : "linear-gradient(160deg,#7c1f29,#c98f5a 28%,#e7d6a9 46%,#5f8b74 64%,#22335e 84%,#5b3a57)" }} />
              <input type="color" value={look.paper} onChange={(e) => change({ paper: e.target.value })} aria-label={`${label} ${PAPERS.length + 1}`} className="absolute inset-0 size-full cursor-pointer opacity-0" data-gift-paper="own" />
            </label>
          </div>
        )}
        {part === "liner" && (
          <div role="radiogroup" aria-label={label} className={cn(strip, "h-full gap-3.5")}>
            {LINERS.map((l, i) => <Chip key={l} on={look.liner === l} label={`${label} ${i + 1}`} onPick={() => change({ liner: l })} data-gift-liner={l}><span className="desk-cut block h-[84px] w-[84px] bg-[length:168px]" style={{ backgroundImage: `url(${letterSrc(`in-${l}`)})` }} /></Chip>)}
          </div>
        )}
        {part === "stamp" && (
          <div role="radiogroup" aria-label={label} className={cn(strip, "h-full gap-1.5")}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {STAMPS.map((s, i) => <Chip key={s} on={look.stamp === s} label={`${label} ${i + 1}`} onPick={() => change({ stamp: s })} data-gift-stamp={s}><img src={letterSrc(`st-${s}`)} alt="" draggable={false} loading="lazy" className="size-[96px] max-w-none" /></Chip>)}
          </div>
        )}
        {part === "seal" && (
          <>
            <div role="radiogroup" aria-label={label} className={cn(strip, "h-[70px] gap-2 pb-1")}>
              {WAXES.map((c, i) => <Chip key={c} on={look.wax === c} label={`${label} ${i + 1}`} onPick={() => change({ wax: c })} data-gift-wax={String(i)}><Paper part="wax" hex={c} w={50} className="size-[50px] drop-shadow-[1px_2px_2px_rgb(40_20_8/0.4)]" /></Chip>)}
            </div>
            <div role="radiogroup" aria-label={t("chats.plan.giftWax")} className={cn(strip, "h-[62px] gap-1")}>
              {Object.entries(SEALS).map(([id, d], i) => (
                <Chip key={id} on={look.seal === id} label={`${label} ${WAXES.length + i + 1}`} onPick={() => change({ seal: id })} className={dot} data-gift-seal-shape={id}>
                  {id === "initial" ? <span className="letter-script text-[30px] leading-none">{initialOf(from) || "A"}</span> : <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden><path d={d} fill="currentColor" /></svg>}
                </Chip>
              ))}
            </div>
          </>
        )}
        {part === "font" && (
          <>
            <div role="radiogroup" aria-label={label} className={cn(strip, "h-[74px] gap-7")}>
              {LETTERINGS.map((f, i) => <Chip key={f} on={look.font === f} label={`${label} ${i + 1}`} onPick={() => change({ font: f })} data-gift-font={String(f)}><span className={cn(letterFont(f), "block text-[calc(34px*var(--k))] leading-[46px] whitespace-nowrap")}>{[...name].slice(0, 12).join("")}</span></Chip>)}
            </div>
            <div role="radiogroup" aria-label={t("chats.plan.colours")} className={cn(strip, "h-[58px] gap-3")}>
              {inksFor(look.paper).map((k, i) => <Chip key={k} on={inkOf(look) === k} label={`${t("chats.plan.colours")} ${i + 1}`} onPick={() => change({ ink: k })} data-gift-ink-name={k}><span className={cn("block size-[34px] rounded-full shadow-[inset_0_0_0_1px_rgb(40_20_10/0.16)]", inkClass(k))} style={{ backgroundColor: LETTER_INKS[k], backgroundClip: "border-box", WebkitBackgroundClip: "border-box" }} /></Chip>)}
            </div>
          </>
        )}
      </motion.div>
    </>
  );
}

function Field({ id, label, value, onChange, max, mode }: { id: string; label: string; value: string; onChange: (v: string) => void; max: number; mode?: "decimal" }) {
  return <label className="desk-field"><span>{label}</span><input id={id} value={value} maxLength={max} inputMode={mode} autoComplete="off" onChange={(e) => onChange(e.target.value)} dir="auto" /></label>;
}

export function GiveStage({ gifts, title, host, name, mark, onGive, onClose }: { gifts: PlanGifts; title: string; host: string; name: string; mark: Mark; onGive: (g: Gift) => Promise<boolean>; onClose: () => void }) {
  const { t, locale } = useI18n();
  const reduce = useReduceMotion();
  const w = useWide();
  const [look, setLook] = useState<LetterLook>(LETTER_SETS[0]);
  const [part, setPart] = useState<Part>("paper");
  const [step, setStep] = useState<"card" | "envelope" | "seal" | "pay" | "post">("card");
  // What the panel under the card is for just now.
  const [tool, setTool] = useState<"none" | "draw" | "gift">("none");
  // Theirs to choose: an amount is in whatever they pay in.
  const [cur, setCur] = useState(() => gifts.cur ?? deviceCurrency(browserRegion()));
  const pays = !!gifts.ways?.length;
  const amounts = giftAmounts(cur);
  const unit = 10 ** minorDigits(cur);
  // -1: none; -2: an amount of their own.
  const [picked, setPicked] = useState(-1);
  const [typed, setTyped] = useState("");
  const own = amountFromText(typed, cur) ?? 0;
  const cents = !pays || picked === -1 ? 0 : picked === -2 ? (own <= GIFT_CENTS_MAX ? own : 0) : amounts[picked] * unit;
  const [aim, setAim] = useState<string | undefined>(gifts.aims?.[0]);
  const [words, setWords] = useState("");
  const [from, setFrom] = useState(name);
  const [lines, setLines] = useState<Line[]>([]);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  // While it is typed on a phone, the keyboard has the foot to itself and the whole card is seen.
  const [typing, setTyping] = useState(false);
  const type = useCallback((on: boolean) => setTyping(on && matchMedia("(pointer: coarse)").matches), []);
  const env = useRef<HTMLDivElement>(null);
  const place = useRef<HTMLDivElement>(null);
  const live = useRef(true);
  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);
  const change = useCallback((l: Partial<LetterLook>) => setLook((was) => ({ ...was, ...l })), []);
  const drawn = useMemo(() => drawingText(lines), [lines]);
  const sender = from.trim();
  const gift: Gift = { name: sender.slice(0, GIFT_NAME), cents, cur, look: { ...look, ink: inkOf(look) }, ...(words.trim() ? { words: words.trim() } : {}), ...(cents && aim ? { aim } : {}), ...(drawn ? { drawing: drawn } : {}) };
  // Something to send: words, a drawing or a gift; and an amount begun is an amount given.
  const ready = !!sender && (!!words.trim() || !!drawn || cents > 0) && !(picked === -2 && !cents);
  const amount = cents ? formatPrice(cents, cur, locale) : undefined;
  // The envelope is got ready while the card is written.
  useEffect(() => { const px = Math.min(1050, Math.round(w * Math.min(3, window.devicePixelRatio || 1))); for (const p of ["front", "pocket", "flap"] as const) void paint(p, look.paper, px).catch(() => undefined); void picture(`st-${look.stamp}`).catch(() => undefined); }, [w, look.paper, look.stamp]);

  // The side being worked on is the side shown, and a tap on it turns it over. The liner is seen with the flap up.
  const [side, setSide] = useState(false);
  const pick = (p: Part) => { setPart(p); setSide(PARTS.find((x) => x.id === p)!.back); };
  useEffect(() => {
    if (step !== "envelope") return;
    const el = env.current;
    const up = part === "liner" && side ? 1 : 0;
    void (async () => {
      const turn = side ? 1 : 0;
      const open = !!el?.hasAttribute("data-open");
      if (!up) await moveTo(el, { flap: 0 }, reduce || !open ? 0 : 420);
      // Not sealed yet, so there is no wax on a flap that is up.
      if (!up && open) await moveTo(el, { wax: 1 }, reduce ? 0 : 200);
      await moveTo(el, { turn }, reduce ? 0 : 620);
      if (up) await moveTo(el, { wax: 0 }, reduce ? 0 : 160), await moveTo(el, { flap: 1 }, reduce ? 0 : 620);
    })();
    // The envelope sits lower while its flap is up, so all of it is seen.
    place.current?.animate([{ translate: `0 ${up ? w * 0.25 : 0}px` }], { duration: reduce ? 0 : 620, delay: up ? 300 : 0, easing: "cubic-bezier(0.4,0,0.2,1)", fill: "forwards" });
  }, [side, part, step, reduce, w]);

  const at = useRef(0);
  const surprise = () => {
    haptic("light");
    readySounds();
    sound("turn", 0.3);
    at.current = (at.current + 1 + Math.floor(Math.random() * (LETTER_SETS.length - 2))) % LETTER_SETS.length;
    setLook(LETTER_SETS[at.current]);
    if (!reduce) env.current?.animate([{ opacity: 0.2, scale: 0.97 }, { opacity: 1, scale: 1 }], { duration: 420, easing: "ease-out" });
  };

  // The card goes down into its envelope, the flap comes over, and the wax is pressed.
  const seal = async () => {
    if (step !== "envelope") return;
    haptic("light");
    readySounds();
    place.current?.getAnimations().forEach((a) => a.cancel());
    const el = env.current;
    const go = async (...a: Parameters<typeof moveTo> extends [unknown, ...infer R] ? R : never) => { await moveTo(el, a[0], reduce ? 0 : a[1], a[2]); return live.current; };
    setStep("seal");
    if (!(await go({ turn: 1, flap: 0 }, 420))) return;
    setPose(el, { wax: 0, card: 0 });
    if (!reduce) {
      place.current?.animate([{ translate: "0 0" }, { translate: `0 ${w * 0.42}px` }], { duration: 620, easing: "cubic-bezier(0.4,0,0.2,1)", fill: "forwards" });
      if (!(await go({ flap: 1 }, 560))) return;
      setPose(el, { card: 1 });
      const slip = el?.querySelector(".letter-card");
      await slip?.animate([{ opacity: 0, translate: `0 ${-w * 0.18}px` }, { opacity: 1, translate: "0 0" }], { duration: 420, easing: "ease-out" }).finished.catch(() => undefined);
      await wait(420);
      sound("slide", 0.5);
      if (!(await go({ card: 0 }, 860))) return;
      place.current?.animate([{ translate: `0 ${w * 0.42}px` }, { translate: "0 0" }], { duration: 700, easing: "cubic-bezier(0.4,0,0.2,1)", fill: "forwards" });
      sound("turn", 0.35);
      if (!(await go({ flap: 0 }, 620))) return;
    }
    if (!(await go({ wax: 1 }, 300, ease.in))) return;
    sound("thump", 0.55);
    haptic("success");
    await wait(reduce ? 0 : 640);
    if (!live.current) return;
    if (cents) setStep("pay");
    else void post();
  };
  // Turned to its front, postmarked, picked up and gone.
  const post = async () => {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    const ok = await onGive(gift);
    if (!live.current) return;
    setBusy(false);
    if (!ok) {
      setFailed(true);
      setStep((s) => (s === "seal" ? "envelope" : s));
      return;
    }
    setStep("post");
    const el = env.current;
    if (!reduce) {
      await wait(160);
      sound("turn", 0.4);
      await moveTo(el, { turn: 0 }, 640);
      await moveTo(el, { mark: 1 }, 170, ease.in);
      sound("thump", 0.8);
      haptic("success");
      await wait(620);
      sound("slide", 0.5);
      void moveTo(el, { lift: 1 }, 420, ease.out);
      await place.current?.animate([{ transform: "none", easing: "cubic-bezier(0.3,0,0.3,1)" }, { transform: "translateY(10px) scale(1.03)", offset: 0.3, easing: "cubic-bezier(0.6,0,0.9,0.6)" }, { transform: "translateY(-100dvh) rotate(-5deg) scale(1.03)" }], { duration: 1050, fill: "forwards" }).finished.catch(() => undefined);
    }
    if (live.current) onClose();
  };

  const mail = step !== "card";
  const wrong = failed && <p role="alert" className="pb-2.5 text-center text-[13.5px] font-medium text-[#9d2b22]">{t("chats.plan.failed")}</p>;
  return (
    <Desk
      label={step === "card" || step === "envelope" ? title : ""}
      onClose={onClose}
      onBack={step === "envelope" ? () => { setStep("card"); setPart("paper"); setSide(false); } : undefined}
      end={step === "envelope" ? <button type="button" onClick={surprise} aria-label={t("chats.plan.giftShuffle")} className="desk-round" data-gift-shuffle><Dices size={20} strokeWidth={1.8} aria-hidden /></button> : typing ? <button type="button" onClick={() => (document.activeElement as HTMLElement)?.blur?.()} aria-label={t("common.done")} className="desk-round" data-gift-typed><Check size={21} strokeWidth={2.1} aria-hidden /></button> : undefined}
      foot={
        step === "card" ? typing ? undefined : (
          <div className="px-6">
            {tool === "none" && (
              <>
                {!words && !drawn && (
                  <div className="-mx-6 flex gap-5 overflow-x-auto px-6 pb-3 [scrollbar-width:none]">
                    {([1, 2, 3] as const).map((n) => <button key={n} type="button" onClick={() => { haptic("light"); setWords(t(`chats.plan.giftWish${n}`)); }} className="letter-book h-10 shrink-0 text-[19px] whitespace-nowrap underline decoration-[#b98d46]/60 decoration-1 underline-offset-[6px]" data-gift-say={n}>{t(`chats.plan.giftWish${n}`)}</button>)}
                  </div>
                )}
                <div className="flex gap-2.5 pb-2.5">
                  <button type="button" className="desk-quiet flex-1" onClick={() => { haptic("light"); (document.activeElement as HTMLElement)?.blur?.(); setTool("draw"); }} data-gift-draw><Pencil size={17} strokeWidth={1.9} aria-hidden className="shrink-0" /> <span className="truncate">{t("chats.plan.giftDraw")}</span></button>
                  {pays && <button type="button" className="desk-quiet flex-1" onClick={() => { haptic("light"); (document.activeElement as HTMLElement)?.blur?.(); setTool("gift"); }} data-gift-add><GiftIcon size={17} strokeWidth={1.9} aria-hidden className="shrink-0" /> <span className="truncate" style={amount ? { fontSize: `${amountFit(amount, 13)}em` } : undefined}>{amount ?? t("chats.plan.giftAdd")}</span></button>}
                </div>
                <button type="button" className="desk-go" disabled={!ready} onClick={() => { readySounds(); haptic("light"); setStep("envelope"); }} data-gift-write>{t("common.next")}</button>
              </>
            )}
            {tool === "draw" && <Pencils lines={lines} setLines={setLines} onDone={() => setTool("none")} />}
            {tool === "gift" && (
              <div className="flex flex-col gap-3">
                <div role="radiogroup" aria-label={t("chats.plan.costAmount")} className="grid grid-cols-3 gap-2">
                  {amounts.map((n, i) => <button key={n} type="button" role="radio" aria-checked={picked === i} onClick={() => { haptic("light"); setPicked(picked === i ? -1 : i); setTyped(""); }} className={cn("h-12 rounded-full text-[16px] font-semibold tabular-nums transition-[background-color,color,scale] duration-200 active:scale-[0.95]", picked === i ? "bg-(--ink) text-[#fbf6ec]" : "bg-[#efe9de]")} data-gift-amount={n}>{formatPrice(n * unit, cur, locale)}</button>)}
                </div>
                <CurrencyKey cur={cur} onPick={setCur} />
                <Field id="gift-own" label={`${t("chats.plan.giftOther")} (${cur})`} value={typed} onChange={(v) => { setTyped(v); setPicked(v.trim() ? -2 : -1); }} max={18} mode="decimal" />
                {!!gifts.aims?.length && (
                  <div role="radiogroup" aria-label={t("chats.plan.giftAims")} className="-mx-6 flex gap-5 overflow-x-auto px-6 [scrollbar-width:none]">
                    {gifts.aims.map((a) => <button key={a} type="button" role="radio" aria-checked={aim === a} aria-selected={aim === a} onClick={() => { haptic("light"); setAim(a); }} className="desk-tab whitespace-nowrap" dir="auto" data-gift-aim>{a}</button>)}
                  </div>
                )}
                <button type="button" className="desk-go" disabled={picked === -2 && !cents} onClick={() => { haptic("light"); setTool("none"); }} data-gift-tool-done>{t("common.done")}</button>
                <p className="text-center text-[13px] leading-snug text-[#6b6156]">{t("chats.plan.giftPrivate", { name: host })}</p>
              </div>
            )}
          </div>
        ) : step === "envelope" ? (
          <>
            <Studio look={look} change={change} part={part} setPart={pick} name={host} from={sender} />
            <div className="px-6 pt-1">{wrong}<button type="button" className="desk-go" onClick={() => void seal()} data-gift-seal>{t("chats.plan.giftSeal")}</button></div>
          </>
        ) : step === "pay" ? (
          <div className="flex flex-col gap-2.5 px-6 pt-1" data-gift-pay>
            <PayBy gifts={gifts} cents={cents} cur={cur} amount={amount ?? ""} host={host} />
            <div className="pt-1">{wrong}<button type="button" className="desk-go" disabled={busy} onClick={() => void post()} data-gift-sent>{busy ? <Spinner size={17} /> : t("chats.plan.giftSent")}</button></div>
          </div>
        ) : undefined
      }
    >
      <div className="relative min-h-0 flex-1">
        {step === "card" && (
          <div className="absolute inset-0 grid place-items-center overflow-y-auto overscroll-contain px-5 py-3" data-gift-paper-scroll>
            <CardDesk look={look} amount={amount} aim={cents ? aim : undefined} words={words} setWords={setWords} from={from} setFrom={setFrom} lines={lines} setLines={setLines} onType={type} drawing={tool === "draw"} full={drawn.length > GIFT_DRAWING_MAX - 500} />
          </div>
        )}
        {mail && (
          <div className="absolute inset-0 grid place-items-center">
            <div ref={place} className={step === "envelope" ? "cursor-pointer" : undefined} onClick={() => { if (step === "envelope") { haptic("light"); sound("turn", 0.3); setSide((v) => !v); } }} data-gift-envelope={side ? "back" : "front"}>
              <motion.div initial={reduce ? false : { opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 210, damping: 26 }}>
                <Letter at={env} look={look} w={w} to={host} from={sender} mark={mark} card={<Note look={look} amount={amount} words={words.trim()} from={sender} drawing={drawn || undefined} aim={gift.aim} />} />
              </motion.div>
            </div>
          </div>
        )}
      </div>
    </Desk>
  );
}

// The card on the desk, written on where it lies: its words, who it is from, and a pencil over all of it when that is taken up.
function CardDesk({ look, amount, aim, words, setWords, from, setFrom, lines, setLines, onType, drawing, full }: { look: LetterLook; amount?: string; aim?: string; words: string; setWords: (v: string) => void; from: string; setFrom: (v: string) => void; lines: Line[]; setLines: (f: (l: Line[]) => Line[]) => void; onType: (on: boolean) => void; drawing: boolean; full: boolean }) {
  const { t } = useI18n();
  const [now, setNow] = useState<Line | null>(null);
  const path = useRef<[number, number][]>([]);
  const at = (e: Ptr<SVGSVGElement>): [number, number] => { const r = e.currentTarget.getBoundingClientRect(); return [Math.max(0, Math.min(CARD_W, ((e.clientX - r.left) / r.width) * CARD_W)), Math.max(0, Math.min(CARD_H, ((e.clientY - r.top) / r.height) * CARD_H))]; };
  const end = () => {
    if (!path.current.length) return;
    const l = { c: pen.ink, w: pen.thick, p: thin(path.current) };
    path.current = [];
    setNow(null);
    setLines((all) => [...all, l]);
  };
  return (
    <motion.div onFocus={() => onType(true)} onBlur={() => onType(false)} className="relative aspect-[5/7] h-auto max-h-[min(100%,520px)] w-auto" style={{ width: "min(78vw, 340px, calc((100dvh - 330px) * 0.714))", minWidth: 210 }} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 210, damping: 26 }} data-gift-card>
      <Note
        look={look}
        amount={amount}
        aim={aim}
        words={words}
        edit={{
          words: <span className="note-type"><span aria-hidden>{`${words || t("chats.plan.giftNote")}\u200b`}</span><textarea id="gift-words" rows={1} value={words} maxLength={GIFT_WORDS} onChange={(e) => setWords(e.target.value)} placeholder={t("chats.plan.giftNote")} aria-label={t("chats.plan.giftNote")} dir="auto" tabIndex={drawing ? -1 : 0} /></span>,
          from: <span className="note-type"><span aria-hidden>{`${from || t("chats.plan.giftName")}\u200b`}</span><input id="gift-from" value={from} maxLength={GIFT_NAME} onChange={(e) => setFrom(e.target.value)} placeholder={t("chats.plan.giftName")} aria-label={t("chats.plan.giftFrom")} autoComplete="name" dir="auto" tabIndex={drawing ? -1 : 0} /></span>,
        }}
      >
        <svg viewBox={`0 0 ${CARD_W} ${CARD_H}`} preserveAspectRatio="none" className={cn("absolute inset-0 size-full", drawing ? "cursor-crosshair touch-none" : "pointer-events-none")} data-gift-draw-on={drawing ? "" : undefined}
          onPointerDown={(e) => { if (full) return; e.currentTarget.setPointerCapture(e.pointerId); path.current = [at(e)]; setNow({ c: pen.ink, w: pen.thick, p: [...path.current] }); }}
          onPointerMove={(e) => { if (!path.current.length) return; const p = at(e); const z = path.current[path.current.length - 1]; if (Math.hypot(p[0] - z[0], p[1] - z[1]) < 5) return; path.current.push(p); setNow({ c: pen.ink, w: pen.thick, p: [...path.current] }); }}
          onPointerUp={end} onPointerCancel={end}>
          {(now ? [...lines, now] : lines).map((l, i) => <path key={i} d={linePath(l.p)} fill="none" stroke={INKS[l.c]} strokeWidth={l.w} strokeLinecap="round" strokeLinejoin="round" />)}
        </svg>
      </Note>
    </motion.div>
  );
}

// The pencil in hand, which both the card and its panel read.
const pen = { ink: 1, thick: 9 };
function Pencils({ lines, setLines, onDone }: { lines: Line[]; setLines: (f: (l: Line[]) => Line[]) => void; onDone: () => void }) {
  const { t } = useI18n();
  const [ink, setInk] = useState(pen.ink);
  const [thick, setThick] = useState(pen.thick);
  return (
    <>
      <div className="flex items-center gap-2 pb-4">
        <button type="button" aria-label={t("chats.plan.undo")} disabled={!lines.length} onClick={() => { haptic("light"); setLines((l) => l.slice(0, -1)); }} className="grid size-11 shrink-0 place-items-center transition-[scale,opacity] active:scale-90 disabled:opacity-30" data-gift-undraw><Undo2 size={20} strokeWidth={1.9} aria-hidden /></button>
        <div role="radiogroup" aria-label={t("chats.plan.colours")} className="flex min-w-0 flex-1 items-center justify-between overflow-x-auto px-2 py-2 [scrollbar-width:none]">
          {INKS.map((c, i) => <button key={c} type="button" role="radio" aria-checked={ink === i} aria-label={`${t("chats.plan.colours")} ${i + 1}`} onClick={() => { haptic("light"); pen.ink = i; setInk(i); }} className={cn("size-[26px] shrink-0 rounded-full transition-[scale,box-shadow] duration-200", ink === i && "scale-110 shadow-[0_0_0_2.5px_#fbf8f2,0_0_0_4px_var(--ink)]")} style={{ background: c }} data-gift-ink={i} />)}
        </div>
        <button type="button" aria-label={t("chats.plan.giftPencil")} onClick={() => { haptic("light"); pen.thick = pen.thick === 5 ? 9 : pen.thick === 9 ? 18 : 5; setThick(pen.thick); }} className="grid size-11 shrink-0 place-items-center transition-transform active:scale-90" data-gift-thick><span className="w-6 rounded-full transition-[height] duration-200" style={{ background: INKS[ink], height: thick === 5 ? 2 : thick === 9 ? 4 : 8 }} /></button>
      </div>
      <button type="button" className="desk-go" onClick={() => { haptic("light"); onDone(); }} data-gift-tool-done>{t("common.done")}</button>
    </>
  );
}

// How it is paid: each way its host gave. A UPI ID by its code or copied (a tap can't fill a UPI app in for a person's ID: lib/plan-gifts.ts), a
// link opened with the amount where the service takes it, anything else copied.
// The currency given in: the device's own list, over its name and flag.
function CurrencyKey({ cur, onPick }: { cur: string; onPick: (cur: string) => void }) {
  const { t } = useI18n();
  return (
    <label className="relative mx-auto flex h-10 items-center gap-2 rounded-full bg-[#efe9de] ps-3.5 pe-3 text-[15px] font-semibold transition-[scale] active:scale-[0.96]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/flags/${cur.toLowerCase()}.svg`} alt="" className="size-5 rounded-full object-cover" />
      {cur}
      <ChevronDown size={15} strokeWidth={2.2} aria-hidden className="opacity-60" />
      <select value={cur} aria-label={t("chats.plan.currency")} onChange={(e) => onPick(e.target.value)} className="absolute inset-0 cursor-pointer text-[16px] opacity-0" data-gift-cur>
        {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>
    </label>
  );
}

function PayBy({ gifts, cents, cur, amount, host }: { gifts: PlanGifts; cents: number; cur: string; amount: string; host: string }) {
  const { t } = useI18n();
  const [phone] = useState(() => typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches);
  const [showing, setShowing] = useState(!phone);
  const code = upiCode(gifts, cur === "INR" ? cents : undefined);
  return (
    <>
      <h3 className="text-center text-[20px] leading-tight font-semibold tracking-[-0.015em] text-balance">{t(code && gifts.ways!.length === 1 ? "chats.plan.giftPay" : "chats.plan.giftPayOther", { amount })}</h3>
      {gifts.ways!.map((way) => {
        const pay = payWay(way, cents, cur, minorDigits(cur), host, "Parley");
        if (pay.kind === "link") {
          return (
            <a key={way} href={pay.url} target="_blank" rel="noopener noreferrer" className="flex min-h-[64px] bg-[#efe9de] items-center gap-3 rounded-[20px] py-2 ps-5 pe-3 transition-transform active:scale-[0.985]" data-gift-link>
              <span className="min-w-0 flex-1"><span className="block text-[17px] font-semibold">{new URL(pay.url).hostname.replace(/^www\./, "")}</span>{gifts.name && <span className="block truncate text-[13px] text-[#6b6156]" dir="auto">{gifts.name}</span>}</span>
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-(--ink) text-white"><ArrowUpRight size={19} strokeWidth={2.2} aria-hidden /></span>
            </a>
          );
        }
        return <CopyLine key={way} label={UPI_ID.test(way) && cur === "INR" ? [t("thread.chip.upiId"), gifts.name].filter(Boolean).join(", ") : (gifts.name ?? host)} value={way} />;
      })}
      {code && (
        <>
          {phone && <p className="text-center text-[14px] leading-snug text-balance text-[#6b6156]">{t("chats.plan.giftPayHow")}</p>}
          <AnimatePresence initial={false}>
            {showing && <Unfold key="qr" className="flex justify-center"><div className="w-[188px] py-1" data-gift-qr><QrPlate value={code} label={t("chats.plan.giftScan")} /></div></Unfold>}
          </AnimatePresence>
          <button type="button" onClick={() => setShowing((v) => !v)} aria-expanded={showing} className="mx-auto flex h-11 items-center gap-2 rounded-full px-4 text-[14.5px] font-medium transition-transform active:scale-95" data-gift-show-qr><QrCode size={17} strokeWidth={1.9} aria-hidden /> {t("chats.plan.giftScan")}</button>
        </>
      )}
    </>
  );
}

function CopyLine({ label, value }: { label: string; value: string }) {
  const { t } = useI18n();
  const [done, setDone] = useState(false);
  return (
    <button type="button" onClick={() => void copyToClipboard(value).then((ok) => { if (!ok) return; haptic("success"); setDone(true); window.setTimeout(() => setDone(false), 2200); })} className="flex min-h-[66px] bg-[#efe9de] items-center gap-3 rounded-[20px] py-2.5 ps-5 pe-2.5 text-start transition-transform active:scale-[0.985]" data-gift-copy>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] leading-[18px] text-[#6b6156]" dir="auto">{label}</span>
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
  return <OpenOne key={gift.id} gift={gift} title={title} host={host} mark={mark} left={order.length - at - 1} onReply={onReply} onNext={() => (at + 1 < order.length ? setAt(at + 1) : onClose())} onClose={onClose} />;
}

function OpenOne({ gift, title, host, mark, left, onReply, onNext, onClose }: { gift: GiftKept; title: string; host: string; mark: Mark; left: number; onReply: (g: GiftKept, r: GiftReply) => Promise<boolean>; onNext: () => void; onClose: () => void }) {
  const { t, locale, format } = useI18n();
  const reduce = useReduceMotion();
  const w = useWide();
  const env = useRef<HTMLDivElement>(null);
  const place = useRef<HTMLButtonElement>(null);
  const [stage, setStage] = useState<"come" | "shut" | "open">("come");
  const [shown, setShown] = useState(false);
  const [counted, setCounted] = useState(false);
  const [dust, setDust] = useState(false);
  const [thanks, setThanks] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const live = useRef(true);
  const say = (r: GiftReply) => onReply(gift, { ...gift.reply, opened: true, ...r });
  // It lies in the middle of the desk, and goes down it as its card comes up.
  const lay = (x: number) => { if (place.current) place.current.style.translate = `0 ${Math.round(x * w * 0.38 * 10) / 10}px`; };
  const [held, setHeld] = useState(false);
  const hold = (x: number) => {
    setHeld(x > 0.04);
    const p = pulled(x); setPose(env.current, p); lay(Math.max(p.card ?? 0, (p.flap ?? 0) * 0.55)); };
  // It lands on its front, for who it is for to be read, and is turned over to be opened.
  useEffect(() => {
    live.current = true;
    readySounds();
    void (async () => {
      setPose(env.current, { mark: 1 });
      await wait(reduce ? 0 : 1350);
      if (!live.current) return;
      sound("turn", 0.4);
      await moveTo(env.current, { turn: 1 }, reduce ? 0 : 700);
      if (live.current) setStage((s) => (s === "come" ? "shut" : s));
    })();
    return () => { live.current = false; };
  }, [reduce]);

  // Lifted by a finger: held at how far it has come, let go past a third it goes on by itself, and before that it falls shut again.
  const hand = useRef<{ y: number; x: number; broke: boolean } | null>(null);
  const finish = async (from: number) => {
    if (stage === "open") return;
    setStage("open");
    haptic("light");
    if (!gift.reply.opened) void say({});
    const all = 1700;
    const ms = reduce ? 0 : all * (1 - from);
    const began = performance.now();
    let [broke, flew] = [from > 0.1, false];
    await new Promise<void>((done) => {
      const tick = (now: number) => {
        const x = ms ? Math.min(1, from + (now - began) / all) : 1;
        hold(x);
        if (!broke && x > 0.08) (broke = true), sound("crack", 0.6), haptic("light");
        if (!flew && x > 0.6) (flew = true), setDust(true), sound("slide", 0.5), haptic("success");
        if (x < 1 && live.current) requestAnimationFrame(tick);
        else done();
      };
      requestAnimationFrame(tick);
    });
    if (!live.current) return;
    setCounted(true);
    await wait(reduce ? 0 : 520);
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
    h.x = Math.max(0, Math.min(1, (h.y - e.clientY) / (w * 1.05)));
    if (!h.broke && h.x > 0.08) (h.broke = true), sound("crack", 0.6), haptic("light");
    hold(h.x);
  };
  const up = () => {
    const h = hand.current;
    hand.current = null;
    if (!h) return;
    // A tap opens it too.
    if (h.x < 0.02 || h.x > 0.3) void finish(h.x);
    else {
      const from = h.x;
      const began = performance.now();
      const tick = (now: number) => { const x = from * (1 - ease.io(Math.min(1, (now - began) / 340))); if (hand.current) return; hold(x); if (x > 0) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }
  };
  const full = gift.cents ? formatPrice(gift.cents, gift.cur, locale) : undefined;
  const amount = full && (counted ? full : full.replace(/\p{Nd}/gu, (d) => String.fromCodePoint(d.codePointAt(0)! - digitOf(d))));
  const next = <button type="button" className="desk-go px-3" onClick={onNext} data-gift-next>{t(left > 0 ? "chats.plan.giftNext" : "common.done")}{left > 0 && <span className="tabular-nums opacity-60">{format.number(left)}</span>}</button>;
  return (
    <Desk
      label={stage === "open" ? "" : title}
      onClose={onClose}
      foot={
        shown && (
          <div className="flex flex-col gap-2.5 px-6">
            {gift.cents > 0 && !gift.cash && (
              <button type="button" role="checkbox" aria-checked={!!gift.reply.got} onClick={() => { haptic(gift.reply.got ? "light" : "success"); void say({ got: gift.reply.got ? undefined : true }); }} className="flex min-h-[52px] items-center gap-3.5 text-start" data-gift-got={gift.reply.got ? "yes" : "no"}>
                <span aria-hidden className={cn("grid size-7 shrink-0 place-items-center rounded-full transition-[background-color,color,box-shadow] duration-300", gift.reply.got ? "bg-[#1f4636] text-white" : "shadow-[inset_0_0_0_1.5px_rgb(35_29_23/0.45)]")}>{gift.reply.got && <Check size={16} strokeWidth={2.6} />}</span>
                <span className="min-w-0"><span className="block text-[16px] font-semibold">{t("chats.plan.giftGot")}</span></span>
              </button>
            )}
            {gift.cash ? next : gift.reply.thanks ? (
              <>
                <p className="flex items-center gap-3.5 py-1 text-[15.5px] leading-snug" data-gift-thanked><HandHeart size={22} strokeWidth={1.7} aria-hidden className="mx-[3px] shrink-0" /><span className="min-w-0 [overflow-wrap:anywhere]" dir="auto">{gift.reply.thanks}</span></p>
                {next}
              </>
            ) : thanks === null ? (
              <div className="grid grid-cols-[1fr_1.2fr] gap-2.5">
                <button type="button" onClick={() => setThanks(t("chats.plan.giftThanks", { name: gift.name }).slice(0, GIFT_THANKS))} className="desk-quiet h-[54px]!" data-gift-thank><span className="truncate">{t("chats.plan.giftThank")}</span></button>
                {next}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="min-w-0 flex-1"><Field id="gift-thanks" label={t("chats.plan.giftThank")} value={thanks} onChange={setThanks} max={GIFT_THANKS} /></span>
                <button type="button" aria-label={t("thread.composer.send")} disabled={!thanks.trim() || busy} onClick={() => { setBusy(true); void say({ thanks: thanks.trim() }).then((ok) => { setBusy(false); if (ok) haptic("success"); }); }} className="grid size-[52px] shrink-0 place-items-center rounded-full bg-(--ink) text-[#fbf6ec] transition-[scale,opacity] active:scale-90 disabled:opacity-35" data-gift-thank-send><ArrowUp size={21} strokeWidth={2.2} aria-hidden /></button>
              </div>
            )}
          </div>
        )
      }
    >
      {/* Over the panel's place too: the panel comes up over the foot of the envelope, and nothing moves. */}
      <div className="pointer-events-none absolute inset-0 grid place-items-center">
        <motion.div initial={reduce ? false : { y: "-90dvh", rotate: -9, x: 30 }} animate={{ y: 0, rotate: 0, x: 0 }} transition={{ type: "spring", stiffness: 95, damping: 18, mass: 0.9 }}>
          <button ref={place} type="button" disabled={stage === "open"} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClick={(e) => { if (e.detail === 0 && stage !== "open") void (stage === "come" ? moveTo(env.current, { turn: 1 }, 0) : Promise.resolve()).then(() => finish(0)); }} aria-label={`${gift.name}. ${t("chats.plan.tapOpen")}`} className="pointer-events-auto block touch-none outline-offset-8 will-change-[translate]" data-gift-open={stage}>
            <Letter at={env} look={gift.look} w={w} to={host} from={gift.name} mark={mark} card={<Note look={gift.look} amount={amount} words={gift.words} from={gift.name} aim={gift.aim} drawing={gift.drawing} />} />
          </button>
        </motion.div>
        {stage !== "open" && (
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: stage === "shut" && !held ? 1 : 0 }} className="absolute inset-x-0 flex flex-col items-center gap-1 text-[15.5px] font-medium" style={{ top: `calc(50% + ${Math.round(w * 0.345 + 44)}px)` }}>
            <motion.span animate={reduce ? undefined : { y: [3, -4, 3] }} transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}><ChevronUp size={22} strokeWidth={1.8} aria-hidden /></motion.span>
            {t("chats.plan.giftPull")}
          </motion.span>
        )}
      </div>
      {dust && <Dust kind={dustOf(gift.look)} y={0.42} />}
      <div className="flex-1" />
    </Desk>
  );
}

// A digit's worth, whichever script it is written in: the amount rolls up from that script's own noughts.
function digitOf(d: string): number {
  const c = d.codePointAt(0)!;
  let z = c;
  while (c - z < 9 && /\p{Nd}/u.test(String.fromCodePoint(z - 1))) z--;
  return c - z;
}
