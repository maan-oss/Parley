"use client";

// Parley Plus in the app: what it gives, the monthly or one-time choice with Stripe's prices, the hand-off to Stripe's payment page,
// the confirmation when someone comes back from it, the app colours and browser icon it adds, and the state of the subscription.
// The server decides everything that matters (lib/server/billing.ts and lib/server/engine.ts); this only shows it. Hidden in the
// phone apps, where Plus isn't sold (lib/native/plugin.ts).

import { startTransition, useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ChevronRight, Ellipsis, Gem, Sparkles } from "lucide-react";
import { PhoneGlyph, VideoGlyph } from "./call-glyphs";
import { CHAT_STYLES, formatPrice, type ChatStyle, type Interval } from "@/lib/billing-rules";
import { lazyPart } from "./lazy";
import { findWallpaper } from "@/lib/look";
import { PLUS_SETS, stickerSrc, type PlusSetId } from "@/lib/stickers";
import { bubbleName } from "./theme-bubbles";
import { AUTO_BUBBLE, bubbleColour, bubbleColourStyle, bubbleShape } from "@/lib/bubbles";
import { cn } from "@/lib/cn";
import { inPhoneApp } from "@/lib/native/plugin";
import type { ErrorCode } from "@/lib/i18n/errors";
import type { Key } from "@/lib/i18n";
import { useI18n, useT } from "./i18n";
import { useApp } from "./provider";
import { Button, FitText, SectionLabel, Spinner, Sheet, useMounted, usePrefersReducedMotion } from "./ui";
import { spring } from "./motion";
import { playAppSound } from "./tones";
import { MAIN_PERKS, MORE_PERKS, PERKS, PerkMini, PerkSheet, shownPerks, type PerkKey } from "./plus-perks";
import { FoldersSheet, PlusColourSheet, PlusIconSheet, RingtoneSheet } from "./plus-pages";
import { BubbleChat, DECK, PlusDeck } from "./plus-deck";
import { PlusLooks } from "./plus-looks";
import { stickerName } from "./sticker-art";
import { PlusStickerArt } from "./plus-sticker-art";

// Plus's living scenes: a still of each on its tile. Loaded only here.
export const LivingStill = lazyPart(() => import("./living-wallpaper").then((m) => m.LivingStill));

export type PlusStatus = { enabled: boolean; plus: boolean; interval?: Interval; status?: string; endsAt?: number; cancelAtEnd?: boolean; trial?: boolean };
type PriceView = { amount: number; currency: string; interval: Interval };
type Prices = { monthly: PriceView; once: PriceView } | { unavailable: true } | null;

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
  const { state } = useApp();
  const [fetched, setStatus] = useState<PlusStatus | null>(null);
  // What the account's state already says (it came with the rest of the account, projection.ts), until the server is asked.
  const known: PlusStatus | null = state.plus && state.plusOn ? { enabled: true, ...state.plus } : null;
  const status = enabled ? (fetched ?? known) : null;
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
  // `fresh`: the server has answered this time (the account's own copy can lag it, and doesn't say whether the free month is open).
  return { status, refresh, fresh: fetched !== null };
}

// Whether Plus is sold here: the server has billing set up, and this is not a phone app (Play's rules keep it out of the app).
export function usePlusOffered(): boolean {
  const { state } = useApp();
  return !!state.plusOn && !inPhoneApp();
}

// Where Plus has a place, and the account's Plus as the server last said. Plus is shown where it is sold; in the phone app it is
// shown too, with everything it adds, to an account that already has it, but never sold or managed there. `settled` is false
// only while the answer that decides it is still on its way. `enabled` holds the asking back until something needs it.
export function usePlusPlace(enabled = true) {
  const { state } = useApp();
  const offered = usePlusOffered();
  const { status, refresh } = usePlus(!!state.plusOn && enabled);
  const has = !!status?.plus;
  return { offered, has, shown: offered || has, settled: offered || !state.plusOn || status !== null, status, refresh };
}

function dateText(ms: number | undefined, lang: string): string {
  if (!ms) return "";
  return new Intl.DateTimeFormat(lang, { dateStyle: "long" }).format(new Date(ms));
}

// Browser only: the return address is read when the panel first appears, never during server rendering or hydration.
export function PlusPanel({ onClose }: { onClose?: () => void }) {
  const mounted = useMounted();
  const { shown, offered } = usePlusPlace();
  if (!mounted || !shown) return null;
  return <PlusPanelBody onClose={onClose} selling={offered} />;
}

// `selling`: Plus can be bought and managed here. In the phone app it can't, and the page is only what the account's Plus gives.
function PlusPanelBody({ onClose, selling }: { onClose?: () => void; selling: boolean }) {
  const t = useT();
  const { lang, errorText } = useI18n();
  const { state, act } = useApp();
  const { status, refresh, fresh } = usePlus(true);
  const [ret] = useState<Return>(readReturn);
  const [prices, setPrices] = useState<Prices>(null);
  const [plan, setPlan] = useState<Interval>("monthly");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(ret.kind === "success");
  const [stillWaiting, setStillWaiting] = useState(false);
  const cancelled = ret.kind === "cancelled";
  const [celebrate, setCelebrate] = useState(false);
  // Cancelling asks first (a sheet), then tells Stripe; keeping it after all is one tap.
  const [asking, setAsking] = useState(false);
  // The drawer of one thing Plus gives, opened from the list before it's bought.
  const [perk, setPerk] = useState<PerkKey | null>(null);
  const reduce = usePrefersReducedMotion();

  // Prices, when there is something to buy.
  useEffect(() => {
    if (status?.plus || !selling) return;
    let live = true;
    void (async () => {
      const r = await call<Prices>("/api/billing/prices");
      if (live && r.ok) setPrices(r.data ?? { unavailable: true });
    })();
    return () => {
      live = false;
    };
  }, [status?.plus, selling]);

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

  const start = async (chosen: Interval) => {
    setPlan(chosen);
    setBusy(true);
    setError(null);
    const r = await call<{ url: string }>("/api/billing/checkout", { plan: chosen });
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

  const renewal = async (renew: boolean) => {
    setBusy(true);
    setError(null);
    const r = await call<{ cancelAtEnd: boolean; endsAt: number }>("/api/billing/renewal", { renew });
    if (!r.ok) setError(r.code);
    else await refresh();
    setBusy(false);
  };

  const plusNow = !!status?.plus;
  const pastDue = plusNow && status?.status === "past_due";
  const monthly = prices && "monthly" in prices ? prices.monthly : null;
  const once = prices && "once" in prices ? prices.once : null;
  // The first month free, for an account that never had Plus (the server says, lib/server/billing.ts).
  const trial = !plusNow && !!status?.trial;
  // A one-time payment never ends: it has no renewal or end date, and nothing to manage.
  const forever = status?.interval === "once";
  const dates = forever
    ? t("settings.plus.forever")
    : status?.cancelAtEnd
      ? t("settings.plus.endsOn", { date: dateText(status.endsAt, lang) })
      : t("settings.plus.renewsOn", { date: dateText(status?.endsAt, lang) });

  // Where the way to pay is: in view, the button that floats at the foot of the page steps aside.
  const [buyRef, buyInView] = useSeen<HTMLDivElement>();
  // Each thing Plus gives opens a drawer: what it is before it's bought, and the thing itself with Plus.
  const [open, setOpen] = useState<PerkKey | null>(null);
  const openPerk = (key: PerkKey) => {
    if (!plusNow) return setPerk(key);
    setOpen(key);
  };
  const closeOpen = () => setOpen(null);
  const rows = shownPerks([...MAIN_PERKS, ...MORE_PERKS]);
  const deck = DECK.filter((k) => rows.includes(k));

  // The way in: the free month (or the monthly plan), the one-time payment beside it, or that a payment is being confirmed,
  // or that Plus is coming.
  const subscription = confirming ? (
    <div role="status" className="flex w-full items-center gap-4 rounded-[18px] glass px-4 py-4 text-start">
      <SealWait reduce={reduce} />
      <span className="min-w-0">
        <span className="block text-[15px] font-medium">{t("settings.plus.confirming")}</span>
      </span>
    </div>
  ) : !selling ? (
    <div role="status" className="glass flex w-full items-center gap-3.5 rounded-[20px] px-4 py-4 text-start">
      <span className="metal grid size-10 shrink-0 place-items-center rounded-full">
        <Sparkles size={18} strokeWidth={1.9} aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block text-[16px] font-semibold">{t("settings.plus.soon")}</span>
        <span className="block text-[13.5px] leading-snug text-muted-foreground">{t("settings.plus.soonText")}</span>
      </span>
    </div>
  ) : (
    <div className="flex w-full flex-col items-center gap-2.5">
      {stillWaiting && (
        <div className="flex w-full flex-col gap-2 rounded-[18px] glass px-4 py-3.5 text-start">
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
          <Button className="h-[52px] w-full text-[16px]" onClick={() => void start("monthly")} disabled={busy || !monthly || !fresh} data-plus-try>
            {busy && plan === "monthly" ? <Spinner size={16} /> : <Gem size={17} strokeWidth={2.2} aria-hidden />}
            {/* The words wait for the server to say whether the free month is open, so they never change under the finger. */}
            {fresh ? (trial ? t("settings.plus.tryFree") : t("settings.plus.getPlus")) : <span aria-hidden className="skeleton-bar inline-block h-[14px] w-48 rounded-full bg-current/20 align-middle" />}
          </Button>
          <p className="min-h-5 px-2 text-[13px] leading-snug text-muted-foreground" suppressHydrationWarning data-plus-terms>
            {monthly && fresh ? (
              trial ? t("settings.plus.trialNote", { price: formatPrice(monthly.amount, monthly.currency, lang) }) : `${t("settings.plus.perMonth", { price: formatPrice(monthly.amount, monthly.currency, lang) })} · ${t("settings.plus.renewNote")}`
            ) : (
              <span aria-hidden className="skeleton-bar inline-block h-[13px] w-52 rounded-full bg-foreground/[0.07] align-middle" />
            )}
          </p>
          {once && (
            <button type="button" onClick={() => void start("once")} disabled={busy} className="rounded-full px-3 py-1.5 text-[14px] font-semibold text-foreground/85 underline-offset-4 transition-colors hover:underline disabled:opacity-50" data-plus-once suppressHydrationWarning>
              {busy && plan === "once" ? <Spinner size={14} /> : t("settings.plus.orOnce", { price: formatPrice(once.amount, once.currency, lang) })}
            </button>
          )}
        </>
      )}
    </div>
  );

  return (
    <div className="@container/plus px-4 pb-10 md:px-5" data-plus-page={plusNow ? "member" : "offer"}>
      {/* As WhatsApp Plus opens: the stack of what Plus gives, its name, and the way in; then every way to make Parley yours,
          a row each, each opening its drawer. A computer has room for two columns: the stack and the way in stay in view on
          the left while the list goes on at the right. */}
      <div className="grid grid-cols-1 gap-x-10 @[40rem]/plus:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] @[40rem]/plus:items-start">
        <div className="flex flex-col items-center pt-5 text-center @[40rem]/plus:sticky @[40rem]/plus:top-2 @[40rem]/plus:overflow-x-clip @[40rem]/plus:pt-8" data-plus-hero>
          <PlusDeck keys={deck} onOpen={openPerk} paused={open !== null || perk !== null || asking} />
          <h2 className="mt-6 text-[28px] leading-tight font-bold tracking-[-0.024em] text-balance">{plusNow ? t("settings.plus.activeTitle") : t("settings.plus.title")}</h2>
          {plusNow ? (
            <>
              {pastDue && <p role="status" className="mt-1.5 text-[13.5px] leading-snug text-(--danger)">{t("settings.plus.pastDue")}</p>}
              {!pastDue && (
                <FitText min={0.8} className="mt-1.5 text-[14px] text-muted-foreground">
                  <span suppressHydrationWarning data-plus-dates>{dates}</span>
                </FitText>
              )}
            </>
          ) : (
            <>
              <p className="mt-1.5 max-w-[340px] text-[15px] leading-snug text-pretty text-muted-foreground">{t("settings.plus.offerText")}</p>
              <div ref={buyRef} className="mt-6 flex w-full max-w-[380px] flex-col items-center" data-plus-buy>
                {subscription}
              </div>
            </>
          )}
        </div>

        <div className="flex flex-col gap-6 pt-8 @[40rem]/plus:pt-8">
          <PerkRows keys={rows} onOpen={openPerk} label={plusNow ? t("settings.plus.offerTitle") : t("settings.plus.moreWays")} member={plusNow} />

          {cancelled && <p className="px-1 text-[13.5px] leading-snug text-muted-foreground">{t("settings.plus.cancelledNote")}</p>}
          {error && <p role="alert" className="px-1 text-[13.5px] leading-snug text-(--danger)">{errorText({ error: "", code: error as ErrorCode })}</p>}

          {/* A member's page ends on their plan: what it is and how long it runs, and for a monthly plan the way out (it runs to
              the end of the period it is in) or, once set to end, the way to keep it after all. Managing the payment itself is on
              the web only, where Plus is sold. */}
          {plusNow && (
            <section className="glass flex flex-col gap-3 rounded-[24px] p-4" data-plus-renewal>
              <div className="flex items-center gap-3">
                <span className="metal grid size-10 shrink-0 place-items-center rounded-full">
                  <Gem size={17} strokeWidth={2.1} aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block text-[15.5px] font-semibold">{t("settings.plus.title")}</span>
                  <span className="block text-[13.5px] leading-snug text-muted-foreground" suppressHydrationWarning>
                    {/* The plan, not its dates again: they stand under the page's title. */}
                    {forever ? t("settings.plus.once") : t("settings.plus.monthly")}
                  </span>
                </span>
              </div>
              {!forever && (
                <div className="flex flex-col gap-2">
                  {selling && (
                    <Button variant="glass" className="w-full" onClick={() => void manage()} disabled={busy}>
                      {busy ? <Spinner size={16} /> : t("settings.plus.manage")}
                    </Button>
                  )}
                  {status?.cancelAtEnd ? (
                    <Button variant="glass" className="w-full" onClick={() => void renewal(true)} disabled={busy}>
                      {busy ? <Spinner size={16} /> : t("settings.plus.keep")}
                    </Button>
                  ) : (
                    <Button variant="glass" className="w-full text-(--danger)" onClick={() => setAsking(true)} disabled={busy}>
                      {busy ? <Spinner size={16} /> : t("settings.plus.cancel")}
                    </Button>
                  )}
                </div>
              )}
            </section>
          )}
        </div>
      </div>

      {/* The way in, floating at the foot of the page as WhatsApp keeps its button in reach, until the one under the stack is
          in view again. */}
      {!plusNow && selling && !confirming && monthly && fresh && (
        <div className="pointer-events-none sticky bottom-[calc(env(safe-area-inset-bottom)+14px)] z-10 mt-4 flex justify-center @[40rem]/plus:hidden">
          <AnimatePresence initial={false}>
            {!buyInView && (
              <motion.div
                key="get"
                className="pointer-events-auto"
                initial={reduce ? false : { opacity: 0, transform: "translateY(14px) scale(0.96)" }}
                animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
                exit={reduce ? undefined : { opacity: 0, transform: "translateY(14px) scale(0.96)", transition: { duration: 0.16 } }}
                transition={spring}
              >
                <Button className="h-12 px-7 text-[16px] shadow-[0_16px_32px_-14px_rgb(0_0_0/0.5)]" onClick={() => void start("monthly")} disabled={busy} data-plus-get>
                  <Gem size={17} strokeWidth={2.2} aria-hidden />
                  {trial ? t("settings.plus.tryFree") : t("settings.plus.getPlus")}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      <Sheet open={asking} onClose={() => setAsking(false)} title={t("settings.plus.cancelTitle")}>
        <div className="flex flex-col gap-4 px-5 pt-0.5 pb-6">
          <p className="text-[14.5px] leading-relaxed text-muted-foreground" suppressHydrationWarning>
            {t("settings.plus.cancelBody", { date: dateText(status?.endsAt, lang) })}
          </p>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Button variant="glass" onClick={() => setAsking(false)}>{t("settings.plus.keep")}</Button>
            <Button
              variant="destructive"
              onClick={() => {
                setAsking(false);
                void renewal(false);
              }}
            >
              {t("settings.plus.cancel")}
            </Button>
          </div>
        </div>
      </Sheet>

      {/* Before it's bought, one thing Plus gives on its own (plus-perks.tsx): its picture, what it is, and the way in. */}
      <PerkSheet perk={perk} onClose={() => setPerk(null)} onGet={selling && monthly ? () => void window.setTimeout(() => void start("monthly"), 260) : undefined} getLabel={trial ? t("settings.plus.tryFree") : undefined} member={plusNow} onOpen={() => {}} />
      {/* With Plus, each thing itself, in its drawer. */}
      {plusNow && (
        <>
          <StickersSheet open={open === "stickers"} onClose={closeOpen} />
          <PlusIconSheet open={open === "icon"} onClose={closeOpen} />
          <PlusColourSheet open={open === "colours"} onClose={closeOpen} />
          <RingtoneSheet open={open === "ringtones"} onClose={closeOpen} value={state.settings.ringtone} onPick={(id) => act({ type: "settings", patch: { ringtone: id } })} />
          <FoldersSheet open={open === "lists"} onClose={closeOpen} />
          <LooksSheet open={open === "looks" || open === "wallpapers"} onClose={closeOpen} />
          <BubbleSheet open={open === "bubbles"} onClose={closeOpen} choice={state.settings.bubbleDefault} wallpaper={state.settings.wallpaperDefault} />
          <HeaderSheet open={open === "portrait"} onClose={closeOpen} style={state.settings.chatStyle} />
          <PerkSheet perk={open === "pins" || open === "moving" ? open : null} onClose={closeOpen} member onOpen={() => {}} />
        </>
      )}

      {/* Shown once, and only after coming back from a payment. */}
      <AnimatePresence>
        {celebrate && <Celebration key="celebrate" onDone={() => { setCelebrate(false); onClose?.(); }} />}
      </AnimatePresence>
    </div>
  );
}

// Whether an element is on screen (half of it or more).
function useSeen<T extends Element>(): [(el: T | null) => void, boolean] {
  const [el, setEl] = useState<T | null>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, [el]);
  return [setEl, seen];
}

// Every way Plus makes Parley yours, a row each as WhatsApp Plus lists them: the thing's own picture on its tile, what it lets
// you do, and a chevron. Each opens its drawer: what it is before it's bought, the thing itself with Plus.
function PerkRows({ keys, onOpen, label, member }: { keys: PerkKey[]; onOpen: (key: PerkKey) => void; label: string; member: boolean }) {
  const t = useT();
  return (
    <section aria-labelledby="plus-rows" data-plus-perks-list={member ? "member" : "offer"}>
      <SectionLabel id="plus-rows">{label}</SectionLabel>
      <ul className="glass overflow-hidden rounded-[24px]">
        {keys.map((key, i) => (
          <li key={key} className="relative">
            <button
              type="button"
              onClick={() => onOpen(key)}
              data-plus-perk-row={key}
              className="group flex w-full items-center gap-3.5 px-3.5 py-2.5 text-start transition-colors duration-150 hover:bg-foreground/[0.04] active:bg-foreground/[0.07]"
            >
              <PerkMini perk={key} />
              <span className="min-w-0 flex-1 text-[15.5px] leading-snug font-medium text-balance">{t(PERKS[key].row)}</span>
              <ChevronRight size={17} strokeWidth={2.1} aria-hidden className="shrink-0 text-muted-foreground/70 transition-transform duration-200 group-hover:translate-x-0.5 rtl:-scale-x-100" />
            </button>
            {i < keys.length - 1 && <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 ms-[72px] h-px bg-(--glass-line)" />}
          </li>
        ))}
      </ul>
    </section>
  );
}

// A member's stickers: the three sets, one at a time on its own ground, all playing, and where to find them.
function StickersSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useT();
  const reduce = usePrefersReducedMotion();
  const [at, setAt] = useState<PlusSetId>("ziggy");
  const set = PLUS_SETS.find((s) => s.id === at) ?? PLUS_SETS[0];
  return (
    <Sheet open={open} onClose={onClose} title={t("settings.plus.row.stickers")}>
      <div className="flex flex-col gap-4 px-5 pt-1 pb-6" data-plus-stickers-sheet>
        <div role="tablist" aria-label={t("settings.plus.row.stickers")} className="glass grid grid-cols-3 gap-1 rounded-full p-1">
          {PLUS_SETS.map((s) => {
            const on = s.id === at;
            return (
              <button key={s.id} type="button" role="tab" aria-selected={on} onClick={() => setAt(s.id)} data-plus-set={s.id} className="relative flex h-10 items-center justify-center gap-1.5 rounded-full text-[14px] font-medium">
                {on && <motion.span layoutId="plus-set" transition={reduce ? { duration: 0 } : spring} aria-hidden className="absolute inset-0 rounded-full bg-(--surface) shadow-[0_2px_8px_-3px_rgb(0_0_0/0.3)]" />}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={stickerSrc(s.icon, true)} alt="" draggable={false} className="relative size-6" />
                <span className={on ? "relative" : "relative text-muted-foreground"}>{s.title}</span>
              </button>
            );
          })}
        </div>
        {/* All three sets are drawn from the first open, one over the other, and a tap on a name only shows its own: switching
            never waits for a set's pictures (they flashed empty, then popped in), and the one going and the one coming cross
            over on the compositor. Only the set shown plays. */}
        <div className="grid">
          {PLUS_SETS.map((s) => {
            const on = s.id === set.id;
            return (
              <div
                key={s.id}
                role="tabpanel"
                aria-hidden={!on || undefined}
                inert={!on || undefined}
                className={cn("col-start-1 row-start-1 grid grid-cols-4 gap-1.5 rounded-[26px] p-2.5 transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]", on ? "z-[1] opacity-100" : reduce ? "opacity-0" : "scale-[0.985] opacity-0")}
                style={{ background: s.bg }}
                data-plus-set-panel={s.id}
              >
                {s.stickers.map((st) => (
                  <span key={st.id} className="block size-full p-[5%]">
                    <PlusStickerArt id={st.id} playing={on && open && !reduce} alt={stickerName(st, t)} />
                  </span>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </Sheet>
  );
}

// A member's looks: the row of whole looks (plus-looks.tsx), in its drawer.
function LooksSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useT();
  return (
    <Sheet open={open} onClose={onClose} title={t("settings.plus.row.looks")}>
      <div className="px-4 pb-6 md:px-5" data-plus-sheet="looks">
        <PlusLooks premium />
      </div>
    </Sheet>
  );
}

// A pick shows at once, however fast one follows another: the page takes its colours there and then (applyPlusLook puts them on
// the root), the ring moves to it, and the app's own state, with the save to the account, follows at a lower priority. Before,
// each pick was a cross-fade of the whole page (a view transition) that waited for the whole app to be drawn again first, and
// trying one look after another, each took its turn.
function useQuickPick<T>(value: T): [T, (next: T) => void] {
  const [held, setHeld] = useState<{ v: T } | null>(null);
  const same = (a: T, b: T) => JSON.stringify(a) === JSON.stringify(b);
  // Held until the app says the same, then the app's own value again (a change made elsewhere shows as it comes).
  if (held && same(held.v, value)) setHeld(null);
  return [held ? held.v : value, (next: T) => setHeld({ v: next })];
}

function later(change: () => void) {
  startTransition(change);
}

// Bubble styles, in their drawer: the chat as it will look, one bubble each way large on the member's wallpaper, easing from
// one style to the next as a name is tapped. Plain keeps "match theme" where that was the choice; a colour picked for the
// bubbles stays with the shape.
const PLUS_BUBBLES = ["plain", "soft", "glass", "pill", "sticker", "pop"] as const;
function BubbleSheet({ open, onClose, choice: saved, wallpaper }: { open: boolean; onClose: () => void; choice: string; wallpaper: string }) {
  const t = useT();
  const { act } = useApp();
  const reduce = usePrefersReducedMotion();
  const [choice, show] = useQuickPick(saved);
  const shape = choice === AUTO_BUBBLE ? "plain" : bubbleShape(choice);
  const colour = bubbleColour(choice);
  const wall = findWallpaper(wallpaper.startsWith("plus-") ? wallpaper : "plus-dawn");
  return (
    <Sheet open={open} onClose={onClose} title={t("settings.plus.row.bubbles")}>
      <div className="flex flex-col gap-4 px-5 pt-1 pb-6" data-plus-sheet="bubbles">
        {/* A chat in the style chosen, as it will look: the bubbles ease from one style's shape and finish into the next. */}
        <div aria-hidden data-chat-bubble={shape} className="relative flex h-[176px] flex-col justify-center overflow-hidden rounded-[26px] px-4" style={{ background: wall?.css, ...(colour ? bubbleColourStyle(`${shape}@${colour}`) : {}) }}>
          <BubbleChat big />
        </div>
        {/* Each style as a small swatch of itself (a received bubble and a sent one, in that style), its name under it; the
            chosen one ringed, the ring gliding to the next. */}
        <div role="radiogroup" aria-label={t("thread.wallpaper.bubbleGroup")} className="grid grid-cols-3 gap-2">
          {PLUS_BUBBLES.map((id) => {
            const on = shape === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={on}
                data-plus-bubble={id}
                onClick={() => {
                  const next = id === "plain" && saved === AUTO_BUBBLE ? AUTO_BUBBLE : colour ? `${id}@${colour}` : id;
                  show(next);
                  later(() => act({ type: "settings", patch: { bubbleDefault: next } }));
                }}
                className="relative flex flex-col items-stretch gap-1.5 rounded-[20px] p-1.5 pb-2 transition-transform duration-150 active:scale-[0.97]"
              >
                {on && <motion.span layoutId="plus-bubble-on" transition={reduce ? { duration: 0 } : spring} aria-hidden className="absolute inset-0 rounded-[20px] bg-foreground/[0.05] shadow-[inset_0_0_0_2px_var(--metal-mid)]" />}
                <span
                  aria-hidden
                  data-chat-bubble={id}
                  className="relative flex h-[60px] flex-col justify-center gap-[5px] overflow-hidden rounded-[14px] px-2.5"
                  style={{ background: wall?.css, ...(colour ? bubbleColourStyle(`${id}@${colour}`) : {}) }}
                >
                  <span data-bubble-face className="h-[17px] w-[54%] self-start rounded-[calc(var(--bubble-radius)*0.55)] rounded-es-[calc(var(--bubble-corner)*0.55)] bg-(--bubble-in) [box-shadow:var(--bubble-in-shadow)] [backdrop-filter:var(--bubble-backdrop)]" />
                  <span data-bubble-face data-mine className="h-[20px] w-[68%] self-end rounded-[calc(var(--bubble-radius)*0.55)] rounded-ee-[calc(var(--bubble-corner)*0.55)] bg-(--bubble-out) [box-shadow:var(--bubble-out-shadow)] [backdrop-filter:var(--bubble-backdrop)]" />
                </span>
                <span className={cn("relative text-center text-[13.5px] transition-colors duration-200", on ? "font-semibold text-foreground" : "font-medium text-foreground/70")}>{bubbleName(id, t)}</span>
              </button>
            );
          })}
        </div>
      </div>
    </Sheet>
  );
}

// The chat header, in its drawer: the two styles side by side, each the top of a chat as it will look, with Parley itself as
// the person (its icon as the picture, "Parley" and online). The bar is the classic header; the portrait one has the picture
// large, the name tile under it, and its round keys, the call key opening into voice and video and folding back by itself.
// The one in use is ringed; a tap takes the other.
const STYLE_NAME = { classic: "settings.plus.chatStyle.classic", portrait: "settings.plus.chatStyle.portrait" } as const satisfies Record<ChatStyle, Key>;
function HeaderSheet({ open, onClose, style: saved }: { open: boolean; onClose: () => void; style: string }) {
  const t = useT();
  const { act, state } = useApp();
  const [style, show] = useQuickPick(saved);
  const current: ChatStyle = style === "portrait" ? "portrait" : "classic";
  const icon = state.settings.appIcon === "default" || !state.settings.appIcon ? "/icon-192.png" : `/plus-icons/${state.settings.appIcon}-192.png`;
  return (
    <Sheet open={open} onClose={onClose} title={t("settings.plus.chatStyle")}>
      <div className="px-4 pt-1 pb-6" data-plus-sheet="portrait">
        <div role="radiogroup" aria-label={t("settings.plus.chatStyle")} className="grid grid-cols-2 gap-3">
          {CHAT_STYLES.map((id) => {
            const on = current === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={on}
                data-chat-style={id}
                onClick={() => {
                  show(id);
                  later(() => act({ type: "settings", patch: { chatStyle: id } }));
                }}
                className="group flex flex-col items-stretch gap-2 text-start"
              >
                <span
                  aria-hidden
                  className={cn(
                    "relative block h-[208px] overflow-hidden rounded-[24px] transition-[box-shadow,transform] duration-200 group-active:scale-[0.97]",
                    on ? "shadow-[0_0_0_2.5px_var(--background),0_0_0_4.5px_var(--foreground),0_14px_28px_-18px_rgb(0_0_0/0.5)]" : "shadow-[0_0_0_1px_var(--border),0_0_0_0_var(--foreground),0_14px_28px_-18px_rgb(0_0_0/0.4)]",
                  )}
                  style={{ background: findWallpaper("plus-lagoon")?.css }}
                >
                  {id === "classic" ? <MiniClassic icon={icon} online={t("common.presence.online")} /> : <MiniPortrait icon={icon} online={t("common.presence.online")} play={open && on} />}
                  <span className="absolute inset-x-2.5 bottom-3 flex flex-col gap-1.5">
                    <span className="h-6 w-[62%] self-start rounded-[12px] rounded-es-[4px] bg-white/90 shadow-[0_1px_1px_rgb(0_0_0/0.06)]" />
                    <span className="h-6 w-[52%] self-end rounded-[12px] rounded-ee-[4px] bg-(--bubble-out)" />
                  </span>
                </span>
                <span className={cn("text-center text-[14px] transition-colors duration-200", on ? "font-semibold text-foreground" : "font-medium text-muted-foreground")}>{t(STYLE_NAME[id])}</span>
              </button>
            );
          })}
        </div>
      </div>
    </Sheet>
  );
}

// The bar: back, the picture, the name with online under it, and the call keys at its end.
function MiniClassic({ icon, online }: { icon: string; online: string }) {
  return (
    <span className="absolute inset-x-0 top-0 flex h-[46px] items-center gap-1.5 bg-(--surface)/92 px-2 shadow-[0_1px_0_var(--glass-line)] backdrop-blur-md">
      <ArrowLeft size={14} strokeWidth={2.2} className="shrink-0 rtl:-scale-x-100" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={icon} alt="" width={26} height={26} draggable={false} className="size-[26px] shrink-0 rounded-full" />
      <span className="flex min-w-0 flex-1 flex-col leading-none">
        <span className="truncate text-[12px] font-semibold text-foreground">Parley</span>
        <span className="mt-[3px] truncate text-[9.5px] font-medium text-(--live-ink)">{online}</span>
      </span>
      <VideoGlyph size={14} className="shrink-0 text-foreground" />
      <PhoneGlyph size={13} className="shrink-0 text-foreground" />
    </span>
  );
}

// The portrait: a round back key, the picture large with the name tile under it, and the call key and … at the other side;
// the call key opens into its two calls and folds back, again and again, while the drawer shows it.
function MiniPortrait({ icon, online, play }: { icon: string; online: string; play: boolean }) {
  const key = "glass solid-face grid size-6 shrink-0 place-items-center rounded-full text-foreground shadow-[0_4px_10px_-6px_rgb(0_0_0/0.5)]";
  return (
    <span className="absolute inset-x-0 top-0 grid grid-cols-[1fr_auto_1fr] items-start gap-1 px-2 pt-2" data-mini-portrait={play ? "on" : undefined}>
      <span className="flex justify-start">
        <span className={key}>
          <ArrowLeft size={12} strokeWidth={2.2} className="rtl:-scale-x-100" />
        </span>
      </span>
      <span className="flex flex-col items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={icon} alt="" width={44} height={44} draggable={false} className="size-11 rounded-full shadow-[0_8px_18px_-10px_rgb(0_0_0/0.6)] ring-2 ring-[color-mix(in_oklab,var(--background)_78%,transparent)]" />
        <span className="glass solid-face mt-1.5 flex flex-col items-center rounded-[10px] px-2 pt-[3px] pb-1 leading-none shadow-[0_6px_14px_-10px_rgb(0_0_0/0.55)]">
          <span className="text-[11px] font-semibold text-foreground">Parley</span>
          <span className="mt-[2px] flex items-center gap-[3px] text-[8.5px] font-medium text-(--live-ink)">
            <span className="size-[4px] rounded-full bg-(--live)" />
            {online}
          </span>
        </span>
      </span>
      <span className="flex items-start justify-end gap-1">
        <span className="relative block size-6 shrink-0">
          <span className="mini-call-pill glass solid-face absolute start-0 top-0 block h-6 w-6 rounded-full shadow-[0_4px_10px_-6px_rgb(0_0_0/0.5)]" />
          <span className="relative z-[1] grid size-6 place-items-center text-foreground">
            <PhoneGlyph size={11} />
          </span>
          <span className="mini-call-video absolute start-0 top-[26px] z-[1] grid size-6 place-items-center text-foreground opacity-0">
            <VideoGlyph size={12} />
          </span>
        </span>
        <span className={key}>
          <Ellipsis size={12} strokeWidth={2} />
        </span>
      </span>
    </span>
  );
}

// The moment it turns on, in stages: a metal seal comes in with a ring around it, a light crosses the metal and a few sparks
// leave it. Then a live preview of a chat, in the colours chosen, and the words. Under reduced motion it all appears at once.
const SPARKS = 10;
function Celebration({ onDone }: { onDone: () => void }) {
  const t = useT();
  const reduce = usePrefersReducedMotion();
  const look = findWallpaper("plus-dawn");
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
  const ease = [0.22, 1, 0.36, 1] as const;
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="plus-welcome"
      className="fixed inset-0 z-[70] grid place-items-center bg-background/60 px-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduce ? 0 : 0.25 }}
    >
      <motion.div
        className="glass flex w-full max-w-[340px] flex-col items-center gap-5 rounded-[28px] p-7 text-center"
        initial={reduce ? false : { transform: "translateY(12px) scale(0.94)" }}
        animate={{ transform: "translateY(0px) scale(1)" }}
        transition={reduce ? { duration: 0 } : spring}
      >
        <Seal reduce={reduce} />

        {/* A chat in the look chosen: the wallpaper fades in under it, then the two bubbles, in the colours of the Plus set. */}
        <motion.div
          aria-hidden
          className="relative h-[120px] w-full overflow-hidden rounded-[18px] bg-foreground/[0.05]"
          initial={reduce ? false : { opacity: 0, transform: "translateY(10px)" }}
          animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
          transition={{ duration: reduce ? 0 : 0.45, delay: reduce ? 0 : 0.7, ease }}
        >
          <motion.span
            className="absolute inset-0"
            style={{ background: look?.css }}
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: reduce ? 0 : 0.9, delay: reduce ? 0 : 0.85, ease: "easeOut" }}
          />
          <motion.span
            data-chat-bubble="plain"
            className="absolute start-4 top-4 inline-flex h-7 items-center rounded-[14px] rounded-ss-[6px] bg-background/90 px-3 text-[13px] text-foreground shadow-[0_1px_1px_rgb(31_29_26/0.07)]"
            initial={reduce ? false : { opacity: 0, transform: "translateY(6px)" }}
            animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
            transition={{ duration: reduce ? 0 : 0.35, delay: reduce ? 0 : 1.05, ease }}
          >
            {t("settings.plus.previewIn")}
          </motion.span>
          <motion.span
            data-chat-bubble="plain"
            className="absolute end-4 bottom-4 inline-flex h-7 items-center rounded-[14px] rounded-se-[6px] bg-(--bubble-out) px-3 text-[13px] text-(--bubble-out-text) shadow-[0_1px_1px_rgb(31_29_26/0.07)]"
            initial={reduce ? false : { opacity: 0, transform: "scale(0.9)" }}
            animate={{ opacity: 1, transform: "scale(1)" }}
            transition={{ duration: reduce ? 0 : 0.4, delay: reduce ? 0 : 1.25, ease }}
          >
            {t("settings.plus.previewOut")}
          </motion.span>
        </motion.div>

        <div className="flex flex-col gap-1.5">
          <motion.h2
            id="plus-welcome"
            className="text-[22px] font-bold tracking-[-0.02em]"
            initial={reduce ? false : { opacity: 0, transform: "translateY(8px)", filter: "blur(6px)" }}
            animate={{ opacity: 1, transform: "translateY(0px)", filter: "blur(0px)", transitionEnd: { transform: "none" } }}
            transition={{ duration: reduce ? 0 : 0.55, delay: reduce ? 0 : 0.95, ease }}
          >
            {t("settings.plus.celebrateTitle")}
          </motion.h2>
          <motion.p
            className="text-[14.5px] leading-relaxed text-muted-foreground"
            initial={reduce ? false : { opacity: 0, transform: "translateY(6px)" }}
            animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
            transition={{ duration: reduce ? 0 : 0.5, delay: reduce ? 0 : 1.1, ease }}
          >
            {t("settings.plus.celebrateBody")}
          </motion.p>
        </div>
        <motion.div
          className="w-full"
          initial={reduce ? false : { opacity: 0, transform: "translateY(6px)" }}
          animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
          transition={{ duration: reduce ? 0 : 0.4, delay: reduce ? 0 : 1.4, ease }}
        >
          <Button autoFocus className="w-full" onClick={onDone}>{t("settings.plus.done")}</Button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

// The seal: a metal disc with a check, a ring drawn round it, a soft glow that leaves, a light across the metal and sparks.
function Seal({ reduce }: { reduce: boolean }) {
  const ease = [0.22, 1, 0.36, 1] as const;
  return (
    <span className="relative grid size-24 place-items-center">
      {!reduce && (
        <motion.span
          aria-hidden
          className="absolute inset-0 rounded-full bg-[color-mix(in_oklab,var(--metal-top)_32%,transparent)]"
          initial={{ transform: "scale(0.6)", opacity: 0.8 }}
          animate={{ transform: "scale(1.9)", opacity: 0 }}
          transition={{ duration: 1.2, delay: 0.35, ease }}
        />
      )}
      {!reduce &&
        Array.from({ length: SPARKS }, (_, i) => {
          const angle = (i / SPARKS) * Math.PI * 2 + 0.3;
          return (
            <motion.span
              key={i}
              aria-hidden
              className="absolute left-1/2 top-1/2 size-1.5 rounded-full bg-(--metal-top)"
              style={{ marginLeft: -3, marginTop: -3 }}
              initial={{ x: 0, y: 0, opacity: 0, scale: 0.6 }}
              animate={{ x: Math.cos(angle) * 58, y: Math.sin(angle) * 58, opacity: [0, 1, 0], scale: [0.6, 1, 0.3] }}
              transition={{ duration: 0.9, delay: 0.5 + (i % 3) * 0.04, ease }}
            />
          );
        })}
      <span className="metal relative grid size-20 place-items-center overflow-hidden rounded-full">
        {!reduce && (
          <motion.span
            aria-hidden
            className="absolute inset-y-0 w-1/2 -skew-x-12 bg-linear-to-r from-transparent via-white/45 to-transparent"
            initial={{ transform: "translateX(-120%)" }}
            animate={{ transform: "translateX(240%)" }}
            transition={{ duration: 0.85, delay: 0.55, ease: "easeInOut" }}
          />
        )}
        <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <motion.path
            d="M5 12.5l4.2 4.2L19 7"
            initial={reduce ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: reduce ? 0 : 0.45, delay: reduce ? 0 : 0.7, ease }}
          />
        </svg>
      </span>
      <svg aria-hidden viewBox="0 0 100 100" className="absolute inset-0 size-full -rotate-90">
        <motion.circle
          cx="50"
          cy="50"
          r="48"
          fill="none"
          stroke="var(--metal-mid)"
          strokeWidth="2"
          strokeLinecap="round"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: reduce ? 0 : 0.75, delay: reduce ? 0 : 0.2, ease }}
        />
      </svg>
    </span>
  );
}

// While the payment is confirmed: the seal, with a ring turning slowly. Under reduced motion the ring stays still.
function SealWait({ reduce }: { reduce: boolean }) {
  return (
    <span className="relative grid size-14 shrink-0 place-items-center">
      <motion.svg
        aria-hidden
        viewBox="0 0 100 100"
        className="absolute inset-0 size-full"
        animate={reduce ? undefined : { rotate: 360 }}
        transition={reduce ? undefined : { duration: 2.4, repeat: Infinity, ease: "linear" }}
      >
        <circle cx="50" cy="50" r="46" fill="none" stroke="var(--metal-mid)" strokeOpacity="0.18" strokeWidth="5" />
        <circle cx="50" cy="50" r="46" fill="none" stroke="var(--metal-mid)" strokeWidth="5" strokeLinecap="round" pathLength={1} strokeDasharray="0.28 0.72" />
      </motion.svg>
      <span className="metal grid size-8 place-items-center rounded-full">
        <span aria-hidden className="block size-1.5 rounded-full bg-current" />
      </span>
    </span>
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
