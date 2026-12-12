"use client";

// Parley Plus in the app: what it gives, the monthly or one-time choice with Stripe's prices, the hand-off to Stripe's payment page,
// the confirmation when someone comes back from it, the app colours and browser icon it adds, and the state of the subscription.
// The server decides everything that matters (lib/server/billing.ts and lib/server/engine.ts); this only shows it. Hidden in the
// phone apps, where Plus isn't sold (lib/native/plugin.ts).

import { startTransition, useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AppWindow, Check, ChevronRight, Film, Gift, Lock, MessageCircle, Palette, Paintbrush, PanelTop, Pipette, Sparkles } from "lucide-react";
import { CHAT_STYLES, DEFAULT_APP_ICON, DEFAULT_APP_THEME, formatPrice, isCustomAppTheme, isPremiumAppIcon, isPremiumAppTheme, isPremiumChatStyle, type ChatStyle, type Interval } from "@/lib/billing-rules";
import { applyPlusLook, setCustomTheme } from "@/lib/plus-look";
import dynamic from "next/dynamic";
import { findWallpaper } from "@/lib/look";
import { livingSceneOf } from "./living-scene";
import { PerkPreview, PlusHero, type PerkKey } from "./plus-showcase";
import { bubbleName } from "./theme-bubbles";
import { AUTO_BUBBLE, bubbleColour, bubbleColourStyle, bubbleShape } from "@/lib/bubbles";
import { cn } from "@/lib/cn";
import { inPhoneApp } from "@/lib/native/plugin";
import type { ErrorCode } from "@/lib/i18n/errors";
import type { Key } from "@/lib/i18n";
import { useI18n, useT } from "./i18n";
import { useApp } from "./provider";
import { Avatar, Button, FitText, Group, IconButton, Spinner, Sheet, useMounted, usePrefersReducedMotion } from "./ui";
import { spring } from "./motion";
import { playAppSound } from "./tones";

// Plus's living scenes: the one this account chose moving on the banner, and a still of each on its tile. Loaded only here.
const LivingWallpaper = dynamic(() => import("./living-wallpaper").then((m) => m.LivingWallpaper), { ssr: false });
export const LivingStill = dynamic(() => import("./living-wallpaper").then((m) => m.LivingStill), { ssr: false });

// The own-colour mixer lives with the pickers (a big module); it loads when the swatch is first opened.
const ColourMixer = dynamic(() => import("./pickers").then((m) => m.ColourMixer), { ssr: false });

export type PlusStatus = { enabled: boolean; plus: boolean; interval?: Interval; status?: string; endsAt?: number; cancelAtEnd?: boolean };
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
  const known = state.plus && state.plusOn ? { enabled: true, ...state.plus } : null;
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
  return { status, refresh };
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

// The colour sets and browser icons Plus includes, in the order they show. "ink" and "default" are what everyone has.
const COLOUR_CHOICES = [DEFAULT_APP_THEME, "tide", "ember", "fern", "dusk", "rose"] as const;
const ICON_CHOICES = [DEFAULT_APP_ICON, "tide", "ember", "fern", "dusk", "rose"] as const;
const COLOUR_NAME = {
  ink: "settings.plus.colour.ink",
  tide: "settings.plus.colour.tide",
  ember: "settings.plus.colour.ember",
  fern: "settings.plus.colour.fern",
  dusk: "settings.plus.colour.dusk",
  rose: "settings.plus.colour.rose",
} as const;
const iconSrc = (id: string) => (id === DEFAULT_APP_ICON ? "/icon.svg" : `/plus-icons/${id}.svg`);

// A look is one choice of the three things Plus adds, set together: the app colours, the chat wallpaper that every chat
// without its own uses, and the browser icon. Each part is still changed on its own below. Every look is named for the
// colour set it carries, so the names are the ones the colour sets already have.
type Look = { id: string; name: Key; colour: string; wallpaper: string; icon: string };
const LOOKS: Look[] = [
  { id: "dawn", name: "settings.plus.wallpaper.dawn", colour: DEFAULT_APP_THEME, wallpaper: "plus-dawn", icon: DEFAULT_APP_ICON },
  { id: "tide", name: "settings.plus.colour.tide", colour: "tide", wallpaper: "plus-lagoon", icon: "tide" },
  { id: "ember", name: "settings.plus.colour.ember", colour: "ember", wallpaper: "plus-ember", icon: "ember" },
  { id: "fern", name: "settings.plus.colour.fern", colour: "fern", wallpaper: "plus-moss", icon: "fern" },
  { id: "dusk", name: "settings.plus.colour.dusk", colour: "dusk", wallpaper: "plus-nocturne", icon: "dusk" },
  { id: "rose", name: "settings.plus.colour.rose", colour: "rose", wallpaper: "plus-blossom", icon: "rose" },
];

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
  const { state } = useApp();
  const { status, refresh } = usePlus(true);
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
  // A member's card wears the look they chose (its wallpaper, its bubble colour); everyone else sees Dawn.
  const chosenWall = state.settings.wallpaperDefault;
  const look = findWallpaper(status?.plus && chosenWall.startsWith("plus-") ? chosenWall : "plus-dawn") ?? findWallpaper("plus-dawn");
  // A browser's tab icon means nothing in the phone app, so it isn't offered there.
  const icons = !inPhoneApp();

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
  const chosen = plan === "monthly" ? monthly : once;
  // A one-time payment never ends: it has no renewal or end date, and nothing to manage.
  const forever = status?.interval === "once";
  const dates = forever
    ? t("settings.plus.forever")
    : status?.cancelAtEnd
      ? t("settings.plus.endsOn", { date: dateText(status.endsAt, lang) })
      : t("settings.plus.renewsOn", { date: dateText(status?.endsAt, lang) });

  // The choice of plan, or that a payment is being confirmed, or that Plus is coming. A member's Plus is in the banner card instead.
  const subscription = (
    confirming ? (
        <div role="status" className="flex items-center gap-4 rounded-[18px] glass px-4 py-4">
          <SealWait reduce={reduce} />
          <span className="min-w-0">
            <span className="block text-[15px] font-medium">{t("settings.plus.confirming")}</span>
          </span>
        </div>
      ) : !selling ? (
        <div role="status" className="glass flex items-center gap-3.5 rounded-[20px] px-4 py-4">
          <span className="metal grid size-10 shrink-0 place-items-center rounded-full">
            <Sparkles size={18} strokeWidth={1.9} aria-hidden />
          </span>
          <span className="min-w-0">
            <span className="block text-[16px] font-semibold">{t("settings.plus.soon")}</span>
            <span className="block text-[13.5px] leading-snug text-muted-foreground">{t("settings.plus.soonText")}</span>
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
                {(["monthly", "once"] as const).map((key) => {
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
                        {key === "monthly" ? t("settings.plus.monthly") : t("settings.plus.once")}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="min-h-6 text-center text-[16px] font-semibold" suppressHydrationWarning>
                {chosen
                  ? t(plan === "monthly" ? "settings.plus.perMonth" : "settings.plus.perOnce", { price: formatPrice(chosen.amount, chosen.currency, lang) })
                  : <span aria-hidden className="skeleton-bar inline-block h-[18px] w-36 rounded-full bg-foreground/[0.07] align-middle" />}
              </p>
              <Button className="w-full" onClick={() => void start()} disabled={busy || !chosen}>
                {busy ? t("settings.plus.opening") : t("settings.plus.continue")}
              </Button>
            </>
          )}
        </div>
      )
  );

  return (
    <div className="flex flex-col gap-5 px-4 pb-10 md:px-5">
      {/* A member's card is theirs: the wallpaper of the look they chose, their picture large at its corner in a ring of the
          Plus metal, "You have Parley Plus" beside it. Before it's bought the looks below are the whole of the top of the page
          (the page's own title already says what it is). */}
      {plusNow ? (
        <div className="glass overflow-hidden rounded-[26px]">
          <div aria-hidden className="relative h-[120px]" style={{ background: look?.css }}>
            {livingSceneOf(look?.id) && <LivingWallpaper scene={livingSceneOf(look?.id)!} still={reduce} />}
            <span data-chat-bubble className="absolute end-5 bottom-5 h-6 w-28 rounded-[16px] rounded-se-[6px] bg-(--bubble-out) shadow-[0_1px_1px_rgb(31_29_26/0.07)]" />
            <span className="absolute end-12 bottom-14 h-5 w-20 rounded-[14px] rounded-ss-[6px] bg-background/85 shadow-[0_1px_1px_rgb(31_29_26/0.07)]" />
          </div>
          <div className="flex flex-col gap-3 px-4 pb-4" data-plus-member>
            <div className="flex items-end gap-3.5">
              <span className="relative -mt-12 block shrink-0 rounded-full bg-background p-[3px]">
                <span className="metal block rounded-full p-[3px]">
                  <span className="block rounded-full bg-background p-[2px]">
                    <Avatar name={state.me.name} hue={state.me.hue} photo={state.me.photo} size={88} />
                  </span>
                </span>
              </span>
              <h2 className="min-w-0 pb-2 text-[21px] leading-tight font-bold tracking-[-0.02em]">{t("settings.plus.activeTitle")}</h2>
            </div>
            {pastDue && <p role="status" className="text-[13.5px] leading-snug text-(--danger)">{t("settings.plus.pastDue")}</p>}
          </div>
        </div>
      ) : (
        <h2 className="sr-only">{t("settings.plus.title")}</h2>
      )}

      {plusNow ? (
        <>
          {/* A member's page is what Plus lets them set. */}
          <ChatStylePicker style={state.settings.chatStyle} premium={plusNow} />
          <PlusLooks colour={state.settings.plusTheme} icon={state.settings.appIcon} wallpaper={state.settings.wallpaperDefault} premium={plusNow} icons={icons} />
          <PlusBubbles choice={state.settings.bubbleDefault} wallpaper={state.settings.wallpaperDefault} />
        </>
      ) : (
        // Before it's bought, what it is, as WhatsApp shows its Plus: the artwork (a phone going through the looks), then what
        // Plus gives, each opening a drawer that shows that one thing. Not the settings themselves.
        <>
          <PlusHero />
          <PerkList icons={icons} onOpen={setPerk} />
        </>
      )}

      {cancelled && <p className="text-[13.5px] leading-snug text-muted-foreground">{t("settings.plus.cancelledNote")}</p>}

      {error && <p role="alert" className="text-[13.5px] leading-snug text-(--danger)">{errorText({ error: "", code: error as ErrorCode })}</p>}

      {/* At the very foot: without Plus, the choice of plan and the way to pay (or that a payment is being confirmed); with it,
          when it next renews (or ends, or that it is theirs for good), the way to manage it, and a monthly subscription's way
          out (it runs to the end of the period it is in) or, once set to end, the way to keep it after all. */}
      {!plusNow ? (
        <div className="pt-1" data-plus-buy>
          {subscription}
        </div>
      ) : (
        <div className="flex flex-col gap-2.5 pt-3" data-plus-renewal>
          {!pastDue && (
            <FitText min={0.8} className="px-1 text-center text-[13.5px] text-muted-foreground">
              <span suppressHydrationWarning data-plus-dates>{dates}</span>
            </FitText>
          )}
          {!forever && selling && (
            <>
              <Button className="w-full" onClick={() => void manage()} disabled={busy}>
                {busy ? <Spinner size={16} /> : t("settings.plus.manage")}
              </Button>
              {status?.cancelAtEnd ? (
                <Button variant="glass" className="w-full" onClick={() => void renewal(true)} disabled={busy}>
                  {busy ? <Spinner size={16} /> : t("settings.plus.keep")}
                </Button>
              ) : (
                <Button variant="glass" className="w-full text-(--danger)" onClick={() => setAsking(true)} disabled={busy}>
                  {busy ? <Spinner size={16} /> : t("settings.plus.cancel")}
                </Button>
              )}
            </>
          )}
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

      {/* One thing Plus gives, shown on its own, with the way to get Plus under it. */}
      <Sheet open={!!perk} onClose={() => setPerk(null)} title={perk ? t(PERK_WORDS[perk].title) : ""}>
        {perk && (
          <div className="flex flex-col gap-4 px-5 pb-6" data-plus-perk={perk}>
            <PerkPreview perk={perk} />
            <p className="text-center text-[15px] leading-snug text-pretty text-muted-foreground">{t(PERK_WORDS[perk].text)}</p>
            {selling && (
              <Button
                className="w-full"
                onClick={() => {
                  setPerk(null);
                  // To the plans at the foot of the page, where it's bought.
                  window.setTimeout(() => document.querySelector("[data-plus-buy]")?.scrollIntoView({ behavior: "smooth", block: "end" }), 260);
                }}
              >
                {t("settings.plus.getPlus")}
              </Button>
            )}
          </div>
        )}
      </Sheet>

      {/* Shown once, and only after coming back from a payment. */}
      <AnimatePresence>
        {celebrate && <Celebration key="celebrate" onDone={() => { setCelebrate(false); onClose?.(); }} />}
      </AnimatePresence>
    </div>
  );
}

// What Plus gives, each with its icon and a line on what it does: the list before Plus is bought, as the gift's sheet has it.
// Each opens its own drawer (PerkPreview). The browser icon isn't offered in the phone app.
const PERK_WORDS: Record<PerkKey, { title: Key; text: Key; icon: typeof Sparkles }> = {
  looks: { title: "settings.plus.perk.looks", text: "settings.plus.perkText.looks", icon: Sparkles },
  wallpapers: { title: "settings.plus.perk.wallpapers", text: "settings.plus.perkText.wallpapers", icon: Palette },
  colours: { title: "settings.plus.perk.colours", text: "settings.plus.perkText.colours", icon: Paintbrush },
  bubbles: { title: "thread.wallpaper.bubbleGroup", text: "thread.wallpaper.bubbleHint", icon: MessageCircle },
  portrait: { title: "settings.plus.perk.portrait", text: "settings.plus.perkText.portrait", icon: PanelTop },
  moving: { title: "settings.plus.perk.moving", text: "settings.plus.perkText.moving", icon: Film },
  icon: { title: "settings.plus.perk.icon", text: "settings.plus.perkText.icon", icon: AppWindow },
};
function PerkList({ icons, onOpen }: { icons: boolean; onOpen: (perk: PerkKey) => void }) {
  const t = useT();
  const keys = (Object.keys(PERK_WORDS) as PerkKey[]).filter((k) => icons || k !== "icon");
  return (
    <section aria-labelledby="plus-perks" className="flex flex-col gap-2">
      <h3 id="plus-perks" className="px-1 text-[17px] font-semibold">{t("settings.plus.whatYouGet")}</h3>
      <ul className="glass flex flex-col overflow-hidden rounded-[22px] py-1" data-plus-perks-list>
        {keys.map((key) => {
          const { title, text, icon: Icon } = PERK_WORDS[key];
          return (
            <li key={key}>
              <button type="button" onClick={() => onOpen(key)} className="flex w-full items-center gap-3.5 px-4 py-3 text-start transition-colors hover:bg-foreground/[0.04] active:bg-foreground/[0.07]" data-plus-perk-row={key}>
                <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-[color-mix(in_oklab,var(--metal-mid)_12%,transparent)] text-(--metal-mid) dark:text-(--metal-top)">
                  <Icon size={19} strokeWidth={1.9} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] leading-snug font-semibold">{t(title)}</span>
                  <span className="mt-0.5 block text-[13.5px] leading-snug text-pretty text-muted-foreground">{t(text)}</span>
                </span>
                <ChevronRight size={18} strokeWidth={2} aria-hidden className="shrink-0 text-muted-foreground/70 rtl:rotate-180" />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// The gift in the Plus page's title row: what Plus gives, and for a member that it is theirs, in a sheet.
export function PlusGiftButton() {
  const t = useT();
  const { state } = useApp();
  const offered = usePlusOffered();
  const mounted = useMounted();
  const [open, setOpen] = useState(false);
  const member = !!state.plusOn && !!state.plus?.plus;
  if (!mounted || !(offered || member)) return null;
  return (
    <>
      <IconButton label={t(member ? "settings.plus.whatYouHave" : "settings.plus.whatYouGet")} icon={Gift} tone="bar" onClick={() => setOpen(true)} data-plus-gift />
      <PlusPerksSheet open={open} onClose={() => setOpen(false)} />
    </>
  );
}

// Everything Plus adds, each with a line on what it does. A member's list is what they have (each ticked, with how long it
// lasts under the title); anyone else's is what they would get.
function PlusPerksSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useT();
  const { lang } = useI18n();
  const { status } = usePlus(open);
  const { state } = useApp();
  const member = status ? !!status.plus : !!state.plus?.plus;
  const icons = !inPhoneApp();
  const perks = (Object.keys(PERK_WORDS) as PerkKey[]).filter((k) => icons || k !== "icon").map((key) => ({ key, ...PERK_WORDS[key] }));
  const lasts =
    member && status
      ? status.interval === "once"
        ? t("settings.plus.forever")
        : status.cancelAtEnd
          ? t("settings.plus.endsOn", { date: dateText(status.endsAt, lang) })
          : t("settings.plus.renewsOn", { date: dateText(status.endsAt, lang) })
      : undefined;
  return (
    <Sheet open={open} onClose={onClose} title={t(member ? "settings.plus.whatYouHave" : "settings.plus.whatYouGet")} description={lasts}>
      <ul className="flex flex-col px-4 pb-6" data-plus-perks>
        {perks.map(({ key, icon: Icon, title, text }) => (
          <li key={key} className="flex items-start gap-3.5 py-2.5">
            <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-[color-mix(in_oklab,var(--metal-mid)_12%,transparent)] text-(--metal-mid) dark:text-(--metal-top)">
              <Icon size={19} strokeWidth={1.9} />
            </span>
            <span className="min-w-0 flex-1 pt-px">
              <span className="block text-[15px] leading-snug font-semibold">{t(title)}</span>
              <span className="mt-0.5 block text-[13.5px] leading-snug text-pretty text-muted-foreground">{t(text)}</span>
            </span>
            {member && <Check size={18} strokeWidth={2.2} aria-hidden className="mt-2.5 shrink-0 text-(--metal-mid) dark:text-(--metal-top)" />}
          </li>
        ))}
      </ul>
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

// "Make it yours": the colour sets and browser icon. Subscribers pick them here, and the choice is saved to the account. Everyone
// else sees the same choices, with the ones that need Plus locked. A swatch is the metal itself, so it shows the set as it looks.
function PlusLooks({ colour: savedColour, icon: savedIcon, wallpaper: savedWallpaper, premium, icons }: { colour: string; icon: string; wallpaper: string; premium: boolean; icons: boolean }) {
  const t = useT();
  const { act, state } = useApp();
  const bubbleStyle = state.settings.bubbleDefault === AUTO_BUBBLE ? "plain" : bubbleShape(state.settings.bubbleDefault);
  const [shown, show] = useQuickPick({ colour: savedColour, icon: savedIcon, wallpaper: savedWallpaper });
  const { colour, icon, wallpaper } = shown;
  const pick = (patch: { plusTheme?: string; appIcon?: string }) => {
    if (!premium) return;
    const next = { colour: patch.plusTheme ?? colour, icon: patch.appIcon ?? icon, wallpaper };
    show(next);
    applyPlusLook(next.colour, next.icon);
    later(() => act({ type: "settings", patch }));
  };
  const apply = (look: Look) => {
    if (!premium) return;
    show({ colour: look.colour, icon: look.icon, wallpaper: look.wallpaper });
    applyPlusLook(look.colour, look.icon);
    later(() => act({ type: "settings", patch: { plusTheme: look.colour, appIcon: look.icon, wallpaperDefault: look.wallpaper } }));
  };
  // A colour of one's own, mixed here: the whole app takes it as the knob moves, and keeps it when Done is pressed.
  const [mixing, setMixing] = useState(false);
  const custom = isCustomAppTheme(colour) ? colour : null;
  const live = (hex: string | null) => applyPlusLook(hex ? `c-${hex.replace("#", "").toLowerCase()}` : colour, icon);
  const commit = (hex: string) => {
    const id = `c-${hex.replace("#", "").toLowerCase()}`;
    void setCustomTheme(id);
    pick({ plusTheme: id });
  };
  return (
    <>
    <section aria-labelledby="plus-look-set" className="flex flex-col gap-3">
      <div className="flex flex-col gap-1 px-1">
        <h3 id="plus-look-set" className="text-[17px] font-semibold">{t("settings.plus.looks")}</h3>
        {!premium && <p className="text-[13.5px] leading-snug text-muted-foreground">{t("settings.plus.makeYoursLocked")}</p>}
      </div>
      <div role="radiogroup" aria-label={t("settings.plus.looks")} className="grid grid-cols-2 gap-3">
        {LOOKS.map((look) => {
          const on = look.colour === colour && look.icon === icon && look.wallpaper === wallpaper;
          const locked = !premium;
          const name = t(look.name);
          return (
            <button
              key={look.id}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={name}
              onClick={() => apply(look)}
              disabled={locked}
              className={`glass relative overflow-hidden rounded-[20px] text-start transition-transform duration-150 active:scale-[0.98] ${on ? "ring-2 ring-foreground ring-offset-2 ring-offset-background" : ""}`}
            >
              {/* The look as a chat wears it: its wallpaper, its picture ring and its colours on the bubbles (in the bubble
                  style chosen), and its icon. */}
              <span aria-hidden data-plus-theme={look.colour} className="relative block h-[124px] overflow-hidden" style={{ background: findWallpaper(look.wallpaper)?.css }}>
                <LivingStill id={look.wallpaper} className="absolute inset-0 size-full object-cover" />
                <span data-chat-bubble={bubbleStyle} className="absolute inset-0 flex flex-col justify-end gap-1.5 p-2.5">
                  <span className="absolute start-2.5 top-2.5 flex items-center gap-1.5">
                    <span className="size-6 rounded-full bg-[linear-gradient(150deg,color-mix(in_oklab,var(--metal-top)_70%,white),var(--metal-mid))] shadow-[0_0_0_2px_var(--metal-mid)]" />
                    <span className="h-[6px] w-10 rounded-full bg-foreground/40" />
                  </span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={iconSrc(look.icon)} alt="" className="absolute end-2.5 top-2.5 size-6 rounded-[7px] shadow-[0_2px_6px_-2px_rgb(0_0_0/0.4)]" />
                  <span data-bubble-face className="h-5 w-[62%] self-start rounded-(--bubble-radius) rounded-es-(--bubble-corner) bg-(--bubble-in) [box-shadow:var(--bubble-in-shadow)] [backdrop-filter:var(--bubble-backdrop)]" />
                  <span data-bubble-face data-mine className="h-5 w-[48%] self-end rounded-(--bubble-radius) rounded-ee-(--bubble-corner) bg-(--bubble-out) [box-shadow:var(--bubble-out-shadow)] [backdrop-filter:var(--bubble-backdrop)]" />
                </span>
              </span>
              <span className="flex items-center justify-between gap-2 px-3.5 py-3">
                <span className="truncate text-[14.5px] font-medium">{name}</span>
                {locked ? <Lock size={13} strokeWidth={2} aria-hidden className="shrink-0 text-muted-foreground" /> : on ? <Check size={16} strokeWidth={2.2} aria-hidden className="shrink-0" /> : null}
              </span>
            </button>
          );
        })}
      </div>
    </section>
    <section aria-labelledby="plus-looks" className="flex flex-col gap-3">
      <div className="flex flex-col gap-1 px-1">
        <h3 id="plus-looks" className="text-[17px] font-semibold">{t("settings.plus.makeYours")}</h3>
        {!premium && <p className="text-[13.5px] leading-snug text-muted-foreground">{t("settings.plus.makeYoursLocked")}</p>}
      </div>
      <Group>
        <div className="flex flex-col gap-3 px-4 py-3.5">
          <p className="text-[15px] font-medium">{t("settings.plus.colours")}</p>
          <div role="radiogroup" aria-label={t("settings.plus.colours")} className="grid grid-cols-4 justify-items-center gap-3 sm:grid-cols-7 sm:gap-2.5">
            {COLOUR_CHOICES.map((id) => {
              const locked = isPremiumAppTheme(id) && !premium;
              const on = id === colour;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  aria-label={t(COLOUR_NAME[id])}
                  onClick={() => pick({ plusTheme: id })}
                  disabled={locked}
                  className="relative grid size-12 place-items-center rounded-full transition-transform duration-150 active:scale-[0.96]"
                >
                  {on && <span aria-hidden className="absolute inset-0 rounded-full ring-2 ring-foreground ring-offset-2 ring-offset-background" />}
                  <span data-plus-theme={id} aria-hidden className="metal relative grid size-9 place-items-center rounded-full">
                    {locked && <Lock size={13} strokeWidth={2} aria-hidden />}
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              role="radio"
              aria-checked={!!custom}
              aria-label={t("thread.wallpaper.customColour")}
              title={t("thread.wallpaper.customColour")}
              onClick={() => premium && setMixing((m) => !m)}
              disabled={!premium}
              className="relative grid size-12 place-items-center rounded-full transition-transform duration-150 active:scale-[0.96]"
            >
              {custom && <span aria-hidden className="absolute inset-0 rounded-full ring-2 ring-foreground ring-offset-2 ring-offset-background" />}
              <span
                aria-hidden
                data-plus-theme={custom ? "custom" : undefined}
                className={cn("relative grid size-9 place-items-center rounded-full", custom ? "metal" : "")}
                style={custom ? undefined : { background: "conic-gradient(from 200deg, #e8615a, #e8b35a, #8ccf6a, #4fc2c9, #6b7cf0, #c66be0, #e8615a)" }}
              >
                {premium ? <Pipette size={14} strokeWidth={2} className={custom ? "" : "text-white drop-shadow-[0_1px_1px_rgb(0_0_0/0.4)]"} /> : <Lock size={13} strokeWidth={2} className="text-white" />}
              </span>
            </button>
          </div>
          {/* The mixer for a colour of one's own (the one a chat's custom colour uses), under the swatches. */}
          {mixing && premium && (
            <ColourMixer hex={custom ? `#${custom.slice(2)}` : "#3a7bd5"} onLive={live} onCommit={commit} onDone={() => setMixing(false)} />
          )}
        </div>
        {icons && <div id="plus-icons" className="flex flex-col gap-3 px-4 py-3.5">
          <div className="flex flex-col gap-0.5">
            <p className="text-[15px] font-medium">{t("settings.plus.icon")}</p>
          </div>
          <div role="radiogroup" aria-label={t("settings.plus.icon")} className="grid grid-cols-3 justify-items-center gap-3 sm:grid-cols-6 sm:gap-2.5">
            {ICON_CHOICES.map((id) => {
              const locked = isPremiumAppIcon(id) && !premium;
              const on = id === icon;
              const name = id === DEFAULT_APP_ICON ? t("settings.plus.iconDefault") : t(COLOUR_NAME[id]);
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  aria-label={name}
                  onClick={() => pick({ appIcon: id })}
                  disabled={locked}
                  className="relative grid size-12 place-items-center rounded-[14px] transition-transform duration-150 active:scale-[0.96]"
                >
                  {on && <span aria-hidden className="absolute inset-0 rounded-[14px] ring-2 ring-foreground ring-offset-2 ring-offset-background" />}
                  {/* A static 40 px tile of a tiny SVG: next/image would add nothing here. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={iconSrc(id)} alt="" width={40} height={40} className={`block size-10 rounded-[11px] ${locked ? "opacity-55" : ""}`} />
                  {locked && (
                    <span aria-hidden className="absolute -bottom-0.5 -end-0.5 grid size-4 place-items-center rounded-full bg-background shadow-[0_1px_2px_rgb(31_29_26/0.2)]">
                      <Lock size={9} strokeWidth={2.2} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>}
      </Group>
    </section>
    </>
  );
}

// How a chat's header looks: the classic bar, or Plus's portrait (portrait-head.tsx). Each is drawn small as it looks, over the
// chat's wallpaper, so the choice is made by sight. Classic is everyone's; Portrait is locked without Plus.
// Bubble styles: the shape and finish every chat's bubbles take (a chat with a style of its own keeps it). Plain is everyone's;
// the rest come with Plus. Each is shown as it draws, two lines on the member's wallpaper.
const PLUS_BUBBLES = ["plain", "soft", "glass", "pill", "sticker", "pop"] as const;
function PlusBubbles({ choice: saved, wallpaper }: { choice: string; wallpaper: string }) {
  const t = useT();
  const { act } = useApp();
  const [choice, show] = useQuickPick(saved);
  const shape = choice === AUTO_BUBBLE ? "plain" : bubbleShape(choice);
  const colour = bubbleColour(choice);
  const wall = findWallpaper(wallpaper.startsWith("plus-") ? wallpaper : "plus-dawn");
  return (
    <section aria-labelledby="plus-bubbles" className="flex flex-col gap-3">
      <h3 id="plus-bubbles" className="px-1 text-[17px] font-semibold">{t("thread.wallpaper.bubbleGroup")}</h3>
      <div role="radiogroup" aria-labelledby="plus-bubbles" className="grid grid-cols-3 gap-2.5">
        {PLUS_BUBBLES.map((id) => {
          const on = shape === id;
          const name = bubbleName(id, t);
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={name}
              data-plus-bubble={id}
              onClick={() => {
                // Plain keeps "match theme" where that was the choice; a colour picked for the bubbles stays with the shape.
                const next = id === "plain" && saved === AUTO_BUBBLE ? AUTO_BUBBLE : colour ? `${id}@${colour}` : id;
                show(next);
                later(() => act({ type: "settings", patch: { bubbleDefault: next } }));
              }}
              className={cn("glass relative overflow-hidden rounded-[18px] text-start transition-transform duration-150 active:scale-[0.97]", on && "ring-2 ring-foreground ring-offset-2 ring-offset-background")}
            >
              <span aria-hidden data-chat-bubble={id} className="relative flex h-[84px] flex-col justify-end gap-1.5 overflow-hidden p-2.5" style={{ background: wall?.css, ...(colour ? bubbleColourStyle(`${id}@${colour}`) : {}) }}>
                <span data-bubble-face className="h-5 w-[64%] self-start rounded-(--bubble-radius) rounded-es-(--bubble-corner) bg-(--bubble-in) [box-shadow:var(--bubble-in-shadow)] [backdrop-filter:var(--bubble-backdrop)]" />
                <span data-bubble-face data-mine className="h-5 w-[52%] self-end rounded-(--bubble-radius) rounded-ee-(--bubble-corner) bg-(--bubble-out) [box-shadow:var(--bubble-out-shadow)] [backdrop-filter:var(--bubble-backdrop)]" />
              </span>
              <span className="flex items-center justify-between gap-1.5 px-3 py-2.5">
                <span className="truncate text-[13.5px] font-medium">{name}</span>
                {on && <Check size={15} strokeWidth={2.2} aria-hidden className="shrink-0" />}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

const STYLE_NAME = { classic: "settings.plus.chatStyle.classic", portrait: "settings.plus.chatStyle.portrait" } as const satisfies Record<ChatStyle, Key>;
function ChatStylePicker({ style: saved, premium }: { style: string; premium: boolean }) {
  const t = useT();
  const { act } = useApp();
  const [style, show] = useQuickPick(saved);
  const look = findWallpaper("plus-lagoon");
  return (
    <section aria-labelledby="plus-chat-style" className="flex flex-col gap-3">
      <div className="flex flex-col gap-1 px-1">
        <h3 id="plus-chat-style" className="text-[17px] font-semibold">{t("settings.plus.chatStyle")}</h3>
        {!premium && <p className="text-[13.5px] leading-snug text-muted-foreground">{t("settings.plus.makeYoursLocked")}</p>}
      </div>
      <div role="radiogroup" aria-label={t("settings.plus.chatStyle")} className="grid grid-cols-2 gap-3">
        {CHAT_STYLES.map((id) => {
          const on = (style === "portrait" ? "portrait" : "classic") === id;
          const locked = isPremiumChatStyle(id) && !premium;
          const name = t(STYLE_NAME[id]);
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={name}
              data-chat-style={id}
              disabled={locked}
              onClick={() => {
                show(id);
                later(() => act({ type: "settings", patch: { chatStyle: id } }));
              }}
              className={`glass relative overflow-hidden rounded-[20px] text-start transition-transform duration-150 active:scale-[0.98] ${on ? "ring-2 ring-foreground ring-offset-2 ring-offset-background" : ""}`}
            >
              <span aria-hidden className="relative block h-[112px] overflow-hidden" style={{ background: look?.css }}>
                {id === "classic" ? (
                  <span className="absolute inset-x-0 top-0 flex h-9 items-center gap-1.5 bg-(--surface) px-2.5 shadow-[0_1px_0_var(--glass-line)]">
                    <span className="size-[18px] shrink-0 rounded-full bg-foreground/25" />
                    <span className="flex flex-col gap-1">
                      <span className="h-1.5 w-12 rounded-full bg-foreground/45" />
                      <span className="h-1 w-8 rounded-full bg-foreground/20" />
                    </span>
                    <span className="ms-auto h-3.5 w-8 rounded-full bg-foreground/[0.08]" />
                  </span>
                ) : (
                  <>
                    <span className="absolute start-2.5 top-2.5 size-[18px] rounded-full bg-(--field) shadow-[0_2px_6px_-3px_rgb(0_0_0/0.5)]" />
                    <span className="absolute end-2.5 top-2.5 flex gap-1">
                      <span className="size-[18px] rounded-full bg-(--field) shadow-[0_2px_6px_-3px_rgb(0_0_0/0.5)]" />
                      <span className="size-[18px] rounded-full bg-(--field) shadow-[0_2px_6px_-3px_rgb(0_0_0/0.5)]" />
                    </span>
                    <span className="absolute start-1/2 top-2 flex -translate-x-1/2 flex-col items-center rtl:translate-x-1/2">
                      <span className="size-[30px] rounded-full bg-foreground/30 ring-2 ring-[color-mix(in_oklab,var(--background)_75%,transparent)]" />
                      <span className="mt-1 flex flex-col items-center gap-[3px] rounded-[7px] bg-(--field) px-2 pt-[5px] pb-1 shadow-[0_2px_6px_-3px_rgb(0_0_0/0.5)]">
                        <span className="h-1.5 w-10 rounded-full bg-foreground/45" />
                        <span className="h-1 w-6 rounded-full bg-(--fresh)" />
                      </span>
                    </span>
                  </>
                )}
                <span className="absolute start-3 bottom-8 h-3.5 w-16 rounded-[8px] rounded-ss-[3px] bg-background/85" />
                <span className="absolute end-3 bottom-3 h-3.5 w-14 rounded-[8px] rounded-se-[3px] bg-(--bubble-out)" />
              </span>
              <span className="flex items-center justify-between gap-2 px-3.5 py-3">
                <span className="truncate text-[14.5px] font-medium">{name}</span>
                {locked ? <Lock size={13} strokeWidth={2} aria-hidden className="shrink-0 text-muted-foreground" /> : on ? <Check size={16} strokeWidth={2.2} aria-hidden className="shrink-0" /> : null}
              </span>
            </button>
          );
        })}
      </div>
    </section>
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
