"use client";

// Parley Plus in the app: what it gives, the monthly or yearly choice with Stripe's prices, the hand-off to Stripe's payment page,
// the confirmation when someone comes back from it, and the state of the subscription. The server decides everything that
// matters (lib/server/billing.ts); this only shows it. Hidden in the phone apps, where Plus isn't sold (lib/native/plugin.ts).

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Heart, Palette } from "lucide-react";
import { formatPrice, yearlySavingPercent, type Interval } from "@/lib/billing-rules";
import { findWallpaper } from "@/lib/look";
import { inPhoneApp } from "@/lib/native/plugin";
import type { ErrorCode } from "@/lib/i18n/errors";
import { useI18n, useT } from "./i18n";
import { useApp } from "./provider";
import { Button, Group, Spinner, Sheet, useMounted, usePrefersReducedMotion } from "./ui";
import { spring } from "./motion";
import { playAppSound } from "./tones";

export type PlusStatus = { enabled: boolean; plus: boolean; interval?: Interval; status?: string; endsAt?: number; cancelAtEnd?: boolean };
type PriceView = { amount: number; currency: string; interval: Interval };
type Prices = { monthly: PriceView; yearly: PriceView } | { unavailable: true } | null;

// How long the confirmation waits for the payment to show up (a few seconds, normally), in two-second steps.
const CONFIRM_STEPS = 20;
const CONFIRM_EVERY_MS = 2000;

// What Stripe's return address says: the payment was made (with the session to check), or it was cancelled.
type Return = { kind: "none" } | { kind: "success"; session: string } | { kind: "cancelled" };

// Read once when the panel opens in the browser. The address is cleared straight after, so a reload doesn't celebrate again.
function readReturn(): Return {
  if (typeof window === "undefined") return { kind: "none" };
  const params = new URLSearchParams(window.location.search);
  const session = params.get("session");
  if (params.get("checkout") === "success" && session) return { kind: "success", session };
  if (params.get("checkout") === "cancelled") return { kind: "cancelled" };
  return { kind: "none" };
}

async function call<T>(path: string, body?: unknown): Promise<{ ok: true; data: T } | { ok: false; code: string }> {
  try {
    const res = await fetch(path, {
      method: body === undefined ? "GET" : "POST",
      headers: body === undefined ? undefined : { "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
      credentials: "same-origin",
    });
    const data = (await res.json().catch(() => ({}))) as T & { error?: string };
    if (!res.ok) return { ok: false, code: typeof data.error === "string" ? data.error : "network" };
    return { ok: true, data };
  } catch {
    return { ok: false, code: "network" };
  }
}

// Whether this account has Plus, asked from the server now and again when the window comes back to the front.
export function usePlus(enabled: boolean) {
  const [status, setStatus] = useState<PlusStatus | null>(null);
  const refresh = useCallback(async (): Promise<PlusStatus | null> => {
    const r = await call<PlusStatus>("/api/billing/status");
    if (r.ok) setStatus(r.data);
    return r.ok ? r.data : null;
  }, []);
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    void (async () => {
      const r = await call<PlusStatus>("/api/billing/status");
      if (live && r.ok) setStatus(r.data);
    })();
    const onShow = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    document.addEventListener("visibilitychange", onShow);
    return () => {
      live = false;
      document.removeEventListener("visibilitychange", onShow);
    };
  }, [enabled, refresh]);
  return { status, refresh };
}

// Whether Plus is offered here at all: the server has billing set up, and this is not a phone app.
export function usePlusOffered(): boolean {
  const { state } = useApp();
  return !!state.plusOn && !inPhoneApp();
}

function dateText(ms: number | undefined, lang: string): string {
  if (!ms) return "";
  return new Intl.DateTimeFormat(lang, { dateStyle: "medium" }).format(new Date(ms));
}

// Browser only: the return address is read when the panel first appears, never during server rendering or hydration.
export function PlusPanel({ onClose }: { onClose?: () => void }) {
  const mounted = useMounted();
  const offered = usePlusOffered();
  if (!mounted || !offered) return null;
  return <PlusPanelBody onClose={onClose} />;
}

function PlusPanelBody({ onClose }: { onClose?: () => void }) {
  const t = useT();
  const { lang, errorText } = useI18n();
  const { status, refresh } = usePlus(true);
  const [ret] = useState<Return>(readReturn);
  const [prices, setPrices] = useState<Prices>(null);
  const [plan, setPlan] = useState<Interval>("yearly");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(ret.kind === "success");
  const [stillWaiting, setStillWaiting] = useState(false);
  const cancelled = ret.kind === "cancelled";
  const [celebrate, setCelebrate] = useState(false);
  const reduce = usePrefersReducedMotion();
  const look = findWallpaper("plus-dawn");

  // Prices, when there is something to buy.
  useEffect(() => {
    if (status?.plus) return;
    let live = true;
    void (async () => {
      const r = await call<Prices>("/api/billing/prices");
      if (live && r.ok) setPrices(r.data ?? { unavailable: true });
    })();
    return () => {
      live = false;
    };
  }, [status?.plus]);

  // Take the return address off the page, once it has been read.
  useEffect(() => {
    if (ret.kind !== "none") window.history.replaceState(null, "", window.location.pathname);
  }, [ret]);

  // Back from a payment: the server checks the session with Stripe, then the status is asked again.
  useEffect(() => {
    const session = ret.kind === "success" ? ret.session : null;
    if (!session) return;
    void (async () => {
      const r = await call<{ plus: boolean; pending: boolean }>("/api/billing/sync", { session });
      if (!r.ok) {
        setConfirming(false);
        setError(r.code);
        return;
      }
      const s = await refresh();
      if (s?.plus) {
        setConfirming(false);
        setStillWaiting(false);
        setCelebrate(true);
      }
    })();
  }, [ret, refresh]);

  // While the payment is being confirmed, ask again every couple of seconds.
  useEffect(() => {
    if (!confirming) return;
    let steps = 0;
    const id = window.setInterval(() => {
      void (async () => {
        steps += 1;
        const s = await refresh();
        if (s?.plus || steps >= CONFIRM_STEPS) {
          window.clearInterval(id);
          setConfirming(false);
          if (s?.plus) setCelebrate(true);
          else setStillWaiting(true);
        }
      })();
    }, CONFIRM_EVERY_MS);
    return () => window.clearInterval(id);
  }, [confirming, refresh]);

  const start = async () => {
    setBusy(true);
    setError(null);
    const r = await call<{ url: string }>("/api/billing/checkout", { plan });
    if (!r.ok) {
      setBusy(false);
      setError(r.code);
      return;
    }
    // A full visit to Stripe's page, not a popup: mobile browsers block popups, and the page returns here afterwards.
    window.location.assign(r.data.url);
  };

  const manage = async () => {
    setBusy(true);
    setError(null);
    const r = await call<{ url: string }>("/api/billing/portal", {});
    if (!r.ok) {
      setBusy(false);
      setError(r.code);
      return;
    }
    window.location.assign(r.data.url);
  };

  const plusNow = !!status?.plus;
  const pastDue = plusNow && status?.status === "past_due";
  const monthly = prices && "monthly" in prices ? prices.monthly : null;
  const yearly = prices && "yearly" in prices ? prices.yearly : null;
  const saving = monthly && yearly ? yearlySavingPercent(monthly, yearly) : 0;
  const chosen = plan === "monthly" ? monthly : yearly;
  const dates = status?.cancelAtEnd ? t("settings.plus.endsOn", { date: dateText(status.endsAt, lang) }) : t("settings.plus.renewsOn", { date: dateText(status?.endsAt, lang) });

  return (
    <div className="flex flex-col gap-5 px-4 pb-10 md:px-5">
      {/* The look, as a preview of what Plus adds. */}
      <div className="glass overflow-hidden rounded-[24px]">
        <div aria-hidden className="relative h-[132px]" style={{ background: look?.css }}>
          <span className="absolute end-5 bottom-5 h-6 w-28 rounded-[16px] rounded-se-[6px] bg-(--bubble-out) shadow-[0_1px_1px_rgb(31_29_26/0.07)]" />
          <span className="absolute start-5 bottom-14 h-5 w-20 rounded-[14px] rounded-ss-[6px] bg-background/85 shadow-[0_1px_1px_rgb(31_29_26/0.07)]" />
        </div>
        <div className="flex flex-col gap-2 p-5">
          <h2 className="text-[22px] font-bold tracking-[-0.02em]">{t("settings.plus.title")}</h2>
          <p className="text-[14.5px] leading-relaxed text-muted-foreground">{t("settings.plus.intro")}</p>
        </div>
      </div>

      <Group>
        <div className="flex items-start gap-3.5 px-4 py-3.5">
          <span className="glass grid size-9 shrink-0 place-items-center rounded-[12px]"><Palette size={18} strokeWidth={1.8} aria-hidden /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-medium">{t("settings.plus.perk.wallpapers")}</span>
            <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">{t("settings.plus.perk.wallpapersNote")}</span>
          </span>
        </div>
        <div className="flex items-start gap-3.5 px-4 py-3.5">
          <span className="glass grid size-9 shrink-0 place-items-center rounded-[12px]"><Heart size={18} strokeWidth={1.8} aria-hidden /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-medium">{t("settings.plus.perk.support")}</span>
            <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">{t("settings.plus.perk.supportNote")}</span>
          </span>
        </div>
      </Group>

      {cancelled && <p className="text-[13.5px] leading-snug text-muted-foreground">{t("settings.plus.cancelledNote")}</p>}

      {error && <p role="alert" className="text-[13.5px] leading-snug text-(--danger)">{errorText({ error: "", code: error as ErrorCode })}</p>}

      {plusNow ? (
        <div className="flex flex-col gap-3">
          <p className="text-[17px] font-semibold">{t("settings.plus.activeTitle")}</p>
          {pastDue ? (
            <p role="status" className="text-[14px] leading-snug text-(--danger)">{t("settings.plus.pastDue")}</p>
          ) : (
            <p className="text-[14px] text-muted-foreground" suppressHydrationWarning>{dates}</p>
          )}
          <Button className="w-full" onClick={() => void manage()} disabled={busy}>
            {busy ? <Spinner size={16} /> : t("settings.plus.manage")}
          </Button>
          <p className="text-[12.5px] leading-snug text-muted-foreground">{t("settings.plus.manageNote")}</p>
        </div>
      ) : confirming ? (
        <div role="status" className="flex items-center gap-3 rounded-[18px] glass px-4 py-4">
          <Spinner size={18} />
          <span className="min-w-0">
            <span className="block text-[15px] font-medium">{t("settings.plus.confirming")}</span>
            <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">{t("settings.plus.confirmingNote")}</span>
          </span>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {stillWaiting && (
            <div className="flex flex-col gap-2 rounded-[18px] glass px-4 py-3.5">
              <p role="status" className="text-[14px] leading-snug text-muted-foreground">{t("settings.plus.stillWaiting")}</p>
              <Button variant="glass" className="w-full" onClick={() => { setStillWaiting(false); setConfirming(true); }}>
                {t("settings.plus.checkAgain")}
              </Button>
            </div>
          )}
          {prices && "unavailable" in prices ? (
            <p role="alert" className="text-[13.5px] leading-snug text-muted-foreground">{t("settings.plus.unavailable")}</p>
          ) : (
            <>
              <div role="radiogroup" aria-label={t("settings.plus.title")} className="glass grid grid-cols-2 gap-1 rounded-full p-1">
                {(["monthly", "yearly"] as const).map((key) => {
                  const on = plan === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setPlan(key)}
                      className="relative h-10 rounded-full text-[14px] font-medium transition-colors"
                    >
                      {on && (
                        <motion.span layoutId="plus-interval" transition={reduce ? { duration: 0 } : spring} aria-hidden className="metal absolute inset-0 rounded-full" />
                      )}
                      <span className={on ? "relative text-(--metal-text)" : "relative text-muted-foreground"}>
                        {key === "monthly" ? t("settings.plus.monthly") : t("settings.plus.yearly")}
                        {key === "yearly" && saving > 0 && <span className="ms-1.5 text-[12px] opacity-80">{t("settings.plus.saving", { percent: saving })}</span>}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="min-h-6 text-center text-[16px] font-semibold" suppressHydrationWarning>
                {chosen
                  ? t(plan === "monthly" ? "settings.plus.perMonth" : "settings.plus.perYear", { price: formatPrice(chosen.amount, chosen.currency, lang) })
                  : <Spinner size={16} />}
              </p>
              <Button className="w-full" onClick={() => void start()} disabled={busy || !chosen}>
                {busy ? t("settings.plus.opening") : t("settings.plus.continue")}
              </Button>
            </>
          )}
        </div>
      )}

      {/* Shown once, and only after coming back from a payment. */}
      <AnimatePresence>
        {celebrate && <Celebration key="celebrate" onDone={() => { setCelebrate(false); onClose?.(); }} />}
      </AnimatePresence>
    </div>
  );
}

// The moment it turns on. A check draws itself, and the ring behind it opens once; with reduced motion, it simply appears.
function Celebration({ onDone }: { onDone: () => void }) {
  const t = useT();
  const reduce = usePrefersReducedMotion();
  useEffect(() => {
    playAppSound("success");
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onDone();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onDone]);
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="plus-welcome"
      className="fixed inset-0 z-[70] grid place-items-center bg-background/60 px-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduce ? 0 : 0.2 }}
    >
      <motion.div
        className="glass flex w-full max-w-[340px] flex-col items-center gap-5 rounded-[28px] p-7 text-center"
        initial={reduce ? false : { scale: 0.94, y: 12 }}
        animate={{ scale: 1, y: 0 }}
        transition={reduce ? { duration: 0 } : spring}
      >
        <span className="relative grid size-20 place-items-center">
          {!reduce && (
            <motion.span
              aria-hidden
              className="absolute inset-0 rounded-full bg-[color-mix(in_oklab,var(--tint-read)_25%,transparent)]"
              initial={{ scale: 0.7, opacity: 0.6 }}
              animate={{ scale: 1.7, opacity: 0 }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            />
          )}
          <span className="metal relative grid size-20 place-items-center rounded-full">
            <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <motion.path
                d="M5 12.5l4.2 4.2L19 7"
                initial={reduce ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: reduce ? 0 : 0.45, delay: reduce ? 0 : 0.15, ease: [0.22, 1, 0.36, 1] }}
              />
            </svg>
          </span>
        </span>
        <div className="flex flex-col gap-1.5">
          <h2 id="plus-welcome" className="text-[22px] font-bold tracking-[-0.02em]">{t("settings.plus.celebrateTitle")}</h2>
          <p className="text-[14.5px] leading-relaxed text-muted-foreground">{t("settings.plus.celebrateBody")}</p>
        </div>
        <Button autoFocus className="w-full" onClick={onDone}>{t("settings.plus.done")}</Button>
      </motion.div>
    </motion.div>
  );
}

// Plus opened from somewhere else in the app (a locked look in the chat theme sheet).
export function PlusSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useT();
  return (
    <Sheet open={open} onClose={onClose} title={t("settings.plus.getPlus")}>
      {open && <PlusPanel onClose={onClose} />}
    </Sheet>
  );
}
