"use client";

// Giving a gift from an invite and opening one, each over the whole screen (lib/plan-gifts.ts, gift.css). Giving: an envelope, an amount
// struck in its coin, a few words; it is folded and sealed; then it is paid in the guest's own UPI app. Opening: the seal falls, the
// card comes out, and its maker ticks it as received and writes back.
import "./gift.css";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { ArrowUpRight, Check, Copy, HandHeart, QrCode, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { copyToClipboard } from "@/lib/clipboard";
import { haptic } from "@/lib/haptics";
import { amountFromText, deviceCurrency, formatPrice, minorDigits, shortPrice } from "@/lib/money";
import { browserRegion } from "@/lib/region";
import { payWay } from "@/lib/plan-costs";
import { ENVELOPES, GIFT_CENTS_MAX, GIFT_NAME, GIFT_WORDS, giftAmounts, upiCode, type Gift, type GiftKept, type GiftReply, type PlanGifts } from "@/lib/plan-gifts";
import { useI18n } from "./i18n";
import { Coin, Envelope, GoldDust, type EnvelopePose } from "./gift-envelope";
import { QrPlate } from "./qr-plate";
import { RollText } from "./roll-text";
import { Button, FloatField, Segmented, Spinner, Unfold, useReduceMotion } from "./ui";

const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

function Stage({ env, label, onClose, children, foot }: { env: number; label: string; onClose: () => void; children: ReactNode; foot?: ReactNode }) {
  const { t } = useI18n();
  const shut = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });
  useEffect(() => {
    const was = document.activeElement as HTMLElement | null;
    shut.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        close.current();
      }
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
    <motion.div ref={box} role="dialog" aria-modal="true" aria-label={label} data-glass-dark data-gift-stage className="invite-sheet gift-stage dark fixed inset-0 z-[60] flex flex-col overflow-hidden text-white" style={{ "--env": ENVELOPES[env]?.stage, colorScheme: "dark" } as React.CSSProperties} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.26 }}>
      <div className="relative z-20 flex shrink-0 items-center gap-3 px-4 pt-[calc(env(safe-area-inset-top)+12px)] pb-1">
        <button ref={shut} type="button" onClick={onClose} aria-label={t("common.close")} className="plan-glass grid size-11 shrink-0 place-items-center rounded-full transition-transform active:scale-90" data-gift-close>
          <X size={20} strokeWidth={2.1} aria-hidden />
        </button>
        <h2 className="min-w-0 flex-1 truncate text-center text-[17px] font-semibold" dir="auto">{label}</h2>
        <span className="size-11 shrink-0" />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain">{children}</div>
      {foot && <div className="relative z-20 mx-auto w-full max-w-[460px] shrink-0 px-5 pt-3 pb-[calc(env(safe-area-inset-bottom)+16px)]">{foot}</div>}
    </motion.div>,
    document.body,
  );
}

// How wide an envelope is on this screen, so the amounts under it stay in reach on a small phone.
function useWide(most: number) {
  const [w, setW] = useState(most);
  useLayoutEffect(() => {
    const read = () => setW(Math.round(Math.min(most, window.innerWidth * 0.72, window.innerHeight * 0.42)));
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, [most]);
  return w;
}

const field = "rounded-[20px]";

export function GiveStage({ gifts, title, host, name, onGive, onClose }: { gifts: PlanGifts; title: string; host: string; name: string; onGive: (g: Gift) => Promise<boolean>; onClose: () => void }) {
  const { t, locale } = useI18n();
  const reduce = useReduceMotion();
  const w = useWide(330);
  const [env, setEnv] = useState(0);
  const [way, setWay] = useState<"upi" | "other">(gifts.upi ? "upi" : "other");
  const abroad = deviceCurrency(browserRegion());
  const cur = way === "upi" ? "INR" : abroad === "INR" && gifts.upi ? "USD" : abroad;
  const amounts = giftAmounts(cur);
  const [picked, setPicked] = useState<number | null>(3);
  const [typed, setTyped] = useState("");
  const own = amountFromText(typed, cur);
  const cents = picked === null ? (own && own <= GIFT_CENTS_MAX ? own : 0) : amounts[picked] * 10 ** minorDigits(cur);
  const [words, setWords] = useState("");
  const [from, setFrom] = useState(name);
  const [step, setStep] = useState<"make" | "seal" | "pay" | "away">("make");
  const [pose, setPose] = useState<EnvelopePose>({});
  const [dust, setDust] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const row = useRef<HTMLDivElement>(null);
  const live = useRef(true);
  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);
  const gift: Gift = { name: from.trim().slice(0, GIFT_NAME), cents, cur, env, ...(words.trim() ? { words: words.trim() } : {}) };
  const ready = cents > 0 && !!gift.name;

  // Each envelope turns as far as it is from the middle, and the one in the middle is the one picked.
  const lean = useCallback(() => {
    const el = row.current;
    if (!el) return;
    const mid = el.scrollLeft + el.clientWidth / 2;
    let best = 0;
    let near = Infinity;
    [...el.children].forEach((c, i) => {
      const k = c as HTMLElement;
      const off = Math.max(-1, Math.min(1, (k.offsetLeft + k.offsetWidth / 2 - mid) / (k.offsetWidth + 4)));
      k.style.setProperty("--off", off.toFixed(3));
      k.style.setProperty("--away", Math.abs(off).toFixed(3));
      if (Math.abs(off) < near) (near = Math.abs(off)), (best = i);
    });
    setEnv((e) => (e === best ? e : (haptic("light"), best)));
  }, []);
  useLayoutEffect(lean, [lean, w, step]);
  const go = (i: number) => {
    const c = row.current?.children[i] as HTMLElement | undefined;
    if (row.current && c) row.current.scrollTo({ left: c.offsetLeft + c.offsetWidth / 2 - row.current.clientWidth / 2, behavior: reduce ? "auto" : "smooth" });
  };

  const seal = async () => {
    if (!ready || step !== "make") return;
    haptic("light");
    setStep("seal");
    if (!reduce) {
      setPose({ side: "back", flap: "open", card: "above", seal: "off" });
      await wait(640);
      if (!live.current) return;
      setPose({ side: "back", flap: "open", card: "in", seal: "off" });
      await wait(640);
      if (!live.current) return;
      setPose({ side: "back", flap: "shut", card: "in", seal: "off" });
      await wait(470);
      if (!live.current) return;
      setPose({ side: "back", flap: "shut", card: "in", seal: "land" });
      await wait(285);
      if (!live.current) return;
      haptic("success");
      setDust(true);
      await wait(620);
      if (!live.current) return;
    } else setPose({ side: "back" });
    setStep("pay");
  };
  const sent = async () => {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    const ok = await onGive(gift);
    if (!live.current) return;
    setBusy(false);
    if (!ok) return setFailed(true);
    haptic("success");
    setStep("away");
    await wait(reduce ? 0 : 820);
    if (live.current) onClose();
  };
  const making = step === "make";
  const small = step === "pay" || step === "away";
  const amount = formatPrice(cents, cur, locale);

  return (
    <Stage
      env={env}
      label={title}
      onClose={onClose}
      foot={
        making ? (
          <Button className="w-full" disabled={!ready} onClick={() => void seal()} data-gift-seal>{t("chats.plan.giftSeal")}</Button>
        ) : small ? (
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: step === "away" ? 0 : 1, y: 0 }} className="flex flex-col gap-2">
            {failed && <p role="alert" className="text-center text-[13px]">{t("chats.plan.failed")}</p>}
            <Button className="w-full" disabled={busy || step === "away"} onClick={() => void sent()} data-gift-sent>{busy ? <Spinner size={16} /> : t("chats.plan.giftSent")}</Button>
          </motion.div>
        ) : undefined
      }
    >
      <div className="relative mx-auto flex min-h-full w-full max-w-[560px] flex-col">
        {making ? (
          <>
            <div ref={row} onScroll={lean} className="gift-row shrink-0 pt-6 pb-9" style={{ "--w": `${w}px` } as React.CSSProperties} role="radiogroup" aria-label={t("chats.plan.giftEnvelope")}>
              {ENVELOPES.map((e, i) => (
                <button key={e.id} type="button" role="radio" aria-checked={env === i} aria-label={`${t("chats.plan.giftEnvelope")} ${i + 1}`} onClick={() => go(i)} className="outline-offset-4" data-gift-env={i}>
                  <Envelope env={i} w={w} shine={env === i} front={<Coin key={`${cents}`} turn={env === i && !reduce} gift={{ cents: cents || 0, cur }} size={w * 0.4} locale={locale} />} />
                </button>
              ))}
            </div>
            <div className="mx-auto flex w-full max-w-[460px] flex-col gap-3.5 px-5 pb-2">
              {gifts.upi && gifts.other && (
                <Segmented id="gift-way" label={t("chats.plan.giftAbroad")} value={way} onChange={(v) => { setWay(v); setPicked(3); setTyped(""); }} options={[{ value: "upi", label: "UPI" }, { value: "other", label: t("chats.plan.giftAbroad") }]} />
              )}
              <div role="radiogroup" aria-label={t("chats.plan.costAmount")} className="grid grid-cols-4 gap-2">
                {amounts.map((n, i) => (
                  <button key={n} type="button" role="radio" aria-checked={picked === i} onClick={() => { haptic("light"); setPicked(i); setTyped(""); }} className={cn("h-[46px] min-w-0 rounded-full text-[15.5px] font-semibold tracking-[-0.01em] tabular-nums transition-[background-color,color,scale] duration-200 active:scale-[0.94]", picked === i ? "bg-white text-[#1a120c]" : "plan-glass")} data-gift-amount={n}>
                    {shortPrice(n * 10 ** minorDigits(cur), cur, locale)}
                  </button>
                ))}
              </div>
              <FloatField id="gift-own" className={field} label={t("chats.plan.giftOther")} value={typed} inputMode="decimal" maxLength={12} onChange={(v) => { setTyped(v); setPicked(v.trim() ? null : 3); }} />
              <FloatField id="gift-words" className={field} label={t("chats.plan.giftWish")} value={words} onChange={setWords} maxLength={GIFT_WORDS} dir="auto" autoComplete="off" />
              <div className="-mx-5 -mt-1 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]">
                {([1, 2, 3] as const).map((n) => {
                  const say = t(`chats.plan.giftWish${n}`);
                  return (
                    <button key={n} type="button" onClick={() => { haptic("light"); setWords(say); }} aria-pressed={words === say} className={cn("h-9 shrink-0 rounded-full px-4 text-[14px] font-medium transition-[background-color,color,scale] active:scale-95", words === say ? "bg-white text-[#1a120c]" : "plan-glass")} data-gift-say={n}>{say}</button>
                  );
                })}
              </div>
              <FloatField id="gift-from" className={field} label={t("chats.plan.giftFrom")} value={from} onChange={setFrom} maxLength={GIFT_NAME} dir="auto" autoComplete="name" />
              <p className="px-2 text-center text-[13px] leading-snug text-white/70">{t("chats.plan.giftPrivate", { name: host })}</p>
            </div>
          </>
        ) : (
          <>
            <div className={cn("flex shrink-0 justify-center transition-[padding] duration-500 ease-[cubic-bezier(0.4,0,0.1,1)]", small ? "pt-[5dvh] pb-7" : "pt-[24dvh]")}>
              <div className={cn(step === "away" && "gift-away")}>
                <Envelope className="transition-[width,height] duration-500 ease-[cubic-bezier(0.4,0,0.1,1)]" env={env} w={small ? Math.round(w * 0.82) : w} pose={pose} front={<Coin gift={gift} size={w * 0.4} locale={locale} />} card={<GiftWords gift={gift} w={w} quiet />} />
              </div>
            </div>
            {dust && <GoldDust y={small ? 0.3 : 0.5} />}
            {small && (
              <motion.div className="mx-auto flex w-full max-w-[460px] flex-col gap-3 px-5 pb-3" initial={{ opacity: 0, y: 28 }} animate={{ opacity: step === "away" ? 0 : 1, y: 0 }} transition={{ type: "spring", stiffness: 240, damping: 28, delay: reduce ? 0 : 0.18 }} data-gift-pay>
                <PayBy gifts={gifts} way={way} cents={cents} cur={cur} amount={amount} host={host} />
              </motion.div>
            )}
          </>
        )}
      </div>
    </Stage>
  );
}

// How it is paid. UPI: the code for another phone's camera, or the ID copied for this phone's own app (a tap can't fill a UPI app in for
// a person's ID: lib/plan-gifts.ts).
function PayBy({ gifts, way, cents, cur, amount, host }: { gifts: PlanGifts; way: "upi" | "other"; cents: number; cur: string; amount: string; host: string }) {
  const { t } = useI18n();
  const [phone] = useState(() => typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches);
  const [showing, setShowing] = useState(!phone);
  if (way === "other" || !gifts.upi) {
    const other = gifts.other ?? "";
    const pay = payWay(other, cents, cur, minorDigits(cur), host, "Parley");
    return (
      <>
        <h3 className="text-center text-[22px] leading-tight font-bold tracking-[-0.02em] text-balance">{t("chats.plan.giftPayOther", { amount })}</h3>
        <CopyLine label={gifts.name ?? host} value={other} mark="other" />
        {pay.kind === "link" && (
          <a href={pay.url} target="_blank" rel="noopener noreferrer" className="plan-glass flex h-12 items-center justify-center gap-2 rounded-full text-[15px] font-semibold transition-transform active:scale-[0.98]" data-gift-link>
            <ArrowUpRight size={17} strokeWidth={2.1} aria-hidden /> {new URL(pay.url).hostname.replace(/^www\./, "")}
          </a>
        )}
      </>
    );
  }
  return (
    <>
      <div className="flex flex-col gap-1 text-center">
        <h3 className="text-[22px] leading-tight font-bold tracking-[-0.02em] text-balance">{t("chats.plan.giftPay", { amount })}</h3>
        <p className="text-[14px] leading-snug text-white/72 text-balance">{t(phone ? "chats.plan.giftPayHow" : "thread.chip.scan")}</p>
      </div>
      <CopyLine label={gifts.name ?? t("thread.chip.upiId")} value={gifts.upi} mark="upi" strong={phone} />
      <AnimatePresence initial={false}>
        {showing && (
          <Unfold key="qr" className="flex justify-center">
            <div className="w-[196px] py-1" data-gift-qr>
              <QrPlate value={upiCode(gifts, cents) ?? ""} label={t("chats.plan.giftScan")} />
            </div>
          </Unfold>
        )}
      </AnimatePresence>
      {phone && (
        <button type="button" onClick={() => setShowing((v) => !v)} aria-expanded={showing} className="mx-auto flex h-11 items-center gap-2 rounded-full px-4 text-[14.5px] font-medium text-white/80 transition-transform active:scale-95" data-gift-show-qr>
          <QrCode size={17} strokeWidth={1.9} aria-hidden /> {t("chats.plan.giftScan")}
        </button>
      )}
    </>
  );
}

function CopyLine({ label, value, mark, strong }: { label: string; value: string; mark: string; strong?: boolean }) {
  const { t } = useI18n();
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => void copyToClipboard(value).then((ok) => { if (!ok) return; haptic("success"); setDone(true); window.setTimeout(() => setDone(false), 2200); })}
      className="plan-glass flex min-h-[66px] items-center gap-3 rounded-[24px] py-2.5 ps-5 pe-2.5 text-start transition-transform active:scale-[0.985]"
      data-gift-copy={mark}
    >
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] leading-[18px] text-white/70" dir="auto">{label}</span>
        <span className="block text-[17px] leading-[23px] font-semibold [overflow-wrap:anywhere]" dir="ltr">{value}</span>
      </span>
      <span className={cn("flex h-11 min-w-[92px] shrink-0 items-center justify-center gap-1.5 rounded-full px-3.5 text-[14.5px] font-semibold transition-colors", strong && !done ? "bg-white text-[#1a120c]" : "bg-white/16")} aria-live="polite">
        {done ? <Check size={19} strokeWidth={2.6} aria-hidden /> : <Copy size={15} strokeWidth={2.1} aria-hidden />}
        <span className={done ? "sr-only" : undefined}>{t(done ? "common.copied" : "common.copy")}</span>
      </span>
    </button>
  );
}

// The card inside: the words, and who they are from.
function GiftWords({ gift, w, quiet, amount }: { gift: Pick<Gift, "name" | "words" | "cents" | "cur">; w: number; quiet?: boolean; amount?: string }) {
  return (
    <span className="absolute inset-0 flex flex-col items-center justify-center gap-[3%] px-[8%] text-center" style={{ fontSize: w * 0.05 }}>
      {amount !== undefined && <span className="font-bold tracking-[-0.03em]" style={{ fontSize: w * 0.135, lineHeight: 1.1 }}><RollText text={amount} /></span>}
      {gift.words && <span className="line-clamp-4 leading-[1.3] text-balance" dir="auto">{gift.words}</span>}
      <span className={cn("max-w-full truncate font-semibold", quiet && "opacity-80")} style={{ fontSize: w * 0.046 }} dir="auto">{gift.name}</span>
    </span>
  );
}

// ----- Opening -----

export function OpenStage({ list, start, title, onReply, onClose }: { list: GiftKept[]; start: string; title: string; onReply: (g: GiftKept, r: GiftReply) => Promise<boolean>; onClose: () => void }) {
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
    <Stage env={gift.env} label={title} onClose={onClose}>
      <OpenOne key={gift.id} gift={gift} left={order.length - at - 1} onReply={onReply} onNext={() => (at + 1 < order.length ? setAt(at + 1) : onClose())} nextWords={at + 1 < order.length ? t("chats.plan.giftNext") : t("common.done")} />
    </Stage>
  );
}

function OpenOne({ gift, left, onReply, onNext, nextWords }: { gift: GiftKept; left: number; onReply: (g: GiftKept, r: GiftReply) => Promise<boolean>; onNext: () => void; nextWords: string }) {
  const { t, locale, format } = useI18n();
  const reduce = useReduceMotion();
  const w = useWide(340);
  const [pose, setPose] = useState<EnvelopePose>({});
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);
  const [counted, setCounted] = useState(false);
  const [dust, setDust] = useState(false);
  const [thanks, setThanks] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const live = useRef(true);
  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);
  const say = (r: GiftReply) => onReply(gift, { ...gift.reply, opened: true, ...r });
  const go = async () => {
    if (open) return;
    setOpen(true);
    haptic("light");
    if (!gift.reply.opened) void say({});
    if (!reduce) {
      setPose({ side: "back" });
      await wait(620);
      if (!live.current) return;
      setPose({ side: "back", seal: "fall" });
      await wait(230);
      if (!live.current) return;
      setPose({ side: "back", seal: "fall", flap: "open" });
      setDust(true);
      haptic("success");
      await wait(400);
      if (!live.current) return;
    }
    setPose({ side: "back", seal: "off", flap: "open", card: "up" });
    await wait(reduce ? 0 : 380);
    if (!live.current) return;
    setCounted(true);
    await wait(reduce ? 0 : 420);
    if (live.current) setShown(true);
  };
  const full = shortPrice(gift.cents, gift.cur, locale);
  const amount = counted ? full : full.replace(/\p{Nd}/gu, (d) => String.fromCodePoint(d.codePointAt(0)! - digitOf(d)));
  return (
    <div className="relative mx-auto flex min-h-full w-full max-w-[460px] flex-col items-center px-5 pb-[calc(env(safe-area-inset-bottom)+20px)]">
      <motion.div className="mt-[max(15dvh,calc(var(--gw)*0.44))]" style={{ "--gw": `${w}px` } as React.CSSProperties} initial={reduce ? false : { y: "-70dvh", rotate: -9 }} animate={{ y: 0, rotate: 0 }} transition={{ type: "spring", stiffness: 120, damping: 17, mass: 0.9 }}>
        <button type="button" onClick={() => void go()} disabled={open} aria-label={`${gift.name}. ${t("chats.plan.tapOpen")}`} className="block outline-offset-8" data-gift-open={open ? "open" : "closed"}>
          <Envelope
            env={gift.env}
            w={w}
            pose={pose}
            shine
            front={<span className="max-w-[60%] text-center text-[23px] leading-[1.18] font-semibold tracking-[-0.01em] text-balance [overflow-wrap:anywhere]" style={{ fontFamily: "var(--font-serif, ui-serif), Georgia, serif" }} dir="auto">{gift.name}</span>}
            card={<GiftWords gift={gift} w={w} amount={amount} />}
          />
        </button>
      </motion.div>
      {dust && <GoldDust y={0.36} n={130} reach={1.25} />}
      <div className="relative mt-8 grid w-full flex-1 place-items-start">
        {!open && (
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="plan-glass pointer-events-none mx-auto flex h-[50px] items-center rounded-full px-7 text-[16.5px] font-semibold">{t("chats.plan.tapOpen")}</motion.span>
        )}
        {shown && (
          <motion.div className="flex w-full flex-col gap-3" initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 260, damping: 28 }}>
            {!gift.cash && (
              <button type="button" role="checkbox" aria-checked={!!gift.reply.got} onClick={() => { haptic(gift.reply.got ? "light" : "success"); void say({ got: gift.reply.got ? undefined : true }); }} className="plan-glass flex min-h-[64px] items-center gap-3.5 rounded-[24px] px-4 py-2.5 text-start transition-transform active:scale-[0.985]" data-gift-got={gift.reply.got ? "yes" : "no"}>
                <span aria-hidden className={cn("grid size-8 shrink-0 place-items-center rounded-full transition-[background-color,color,box-shadow] duration-300", gift.reply.got ? "bg-[#37c46b] text-white" : "shadow-[inset_0_0_0_2px_rgb(255_255_255/0.5)]")}>
                  {gift.reply.got && <Check size={18} strokeWidth={2.8} />}
                </span>
                <span className="min-w-0">
                  <span className="block text-[16px] font-semibold">{t("chats.plan.giftGot")}</span>
                  <span className="block text-[13px] leading-snug text-white/70">{t("chats.plan.giftCheck")}</span>
                </span>
              </button>
            )}
            {gift.cash ? null : gift.reply.thanks ? (
              <p className="plan-glass flex items-center gap-3.5 rounded-[24px] px-4 py-3.5 text-[15px] leading-snug" data-gift-thanked>
                <HandHeart size={22} strokeWidth={1.8} aria-hidden className="mx-1 shrink-0 text-[#ffd98a]" />
                <span dir="auto">{gift.reply.thanks}</span>
              </p>
            ) : thanks === null ? (
              <Button variant="glass" className="w-full" onClick={() => setThanks(t("chats.plan.giftThanks", { name: gift.name }).slice(0, GIFT_WORDS))} data-gift-thank>
                <HandHeart size={18} strokeWidth={1.9} aria-hidden /> {t("chats.plan.giftThank")}
              </Button>
            ) : (
              <div className="flex items-center gap-2">
                <FloatField id="gift-thanks" className={cn(field, "min-w-0 flex-1")} label={t("chats.plan.giftThank")} value={thanks} onChange={setThanks} maxLength={GIFT_WORDS} dir="auto" />
                <Button disabled={!thanks.trim() || busy} onClick={() => { setBusy(true); void say({ thanks: thanks.trim() }).then((ok) => { setBusy(false); if (ok) haptic("success"); }); }} data-gift-thank-send>{t("thread.composer.send")}</Button>
              </div>
            )}
            <Button className="w-full" onClick={onNext} data-gift-next>
              {nextWords}
              {left > 0 && <span className="ms-1 opacity-60 tabular-nums">{format.number(left)}</span>}
            </Button>
          </motion.div>
        )}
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
