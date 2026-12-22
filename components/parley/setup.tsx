"use client";

import { InvitePanel } from "./invite";
import { useRouter } from "next/navigation";
import { AnimatePresence, MotionConfig, type Variants } from "motion/react";
import * as motion from "motion/react-m";
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
import { Bell, BellOff, CalendarClock, Camera, Check, ChevronLeft, CircleAlert, ImagePlus, MessageCircle, Minus, TriangleAlert, X, type LucideIcon } from "lucide-react";
import { PhoneGlyph as Phone } from "./call-glyphs";
import { cn } from "@/lib/cn";
import type { Settings } from "@/lib/types";
import { uid, useApp, useCalmMotion } from "./provider";
import { dataUrlToBlob, uploadBlob } from "./upload";
import { photoPath } from "@/lib/photo-path";
import { takeSignupLook } from "@/lib/signup-look";
import { enablePush, parseAlertChoice, pushState, pushSupported, readAlertChoiceRaw, subscribeAlertChoice, writeAlertChoice, type AlertKind, type PushProblem } from "./push";
import { Button, CharCount, fade, fadeFast, FloatField, IconButton, nearLimit, spring, usePrefersReducedMotion, useShake } from "./ui";
import { EditableBanner, EditablePhoto } from "./profile-photo";
import { useI18n, useT } from "./i18n";
import { ImportPanel, useChatImport, type ChatImport } from "./import-chats";
import { RibbonMark, RIBBON_PIECES } from "./ribbon-mark";
import { LANDED_EVENT, markOnItsWay, startHandoff, Words } from "./first-run";
import { HANDOFF_TARGET } from "@/lib/first-run";
import { EASE_CSS } from "./motion";

// The first-run setup: one question a screen. Next saves what changed on that screen, Skip leaves it as it was, and
// Back keeps the edits on screen without saving them. The photo and alerts act at once, as their buttons say.

// As a messenger's first run should be: who you are (only when it is replayed), bringing your people over (Parley has no phone numbers,
// so friends come by your link), the chats you already have, and alerts. Everything else (about line, privacy, Meet people,
// looks) has sensible defaults and lives in Settings.
const ALL_STEPS = ["name", "people", "chats", "alerts"] as const;
type StepKey = (typeof ALL_STEPS)[number];
// A first run comes straight from making the account, which asked for the name and pictures (auth-screen.tsx).
const FIRST_RUN: readonly StepKey[] = ["people", "chats", "alerts"];

const NAME_MAX = 40;

// How long the "all set" beat stays before a first run goes on to Chats by itself. The button goes there at once.
const DONE_MS = 1500;

// Only a path inside Parley, never another site.
// An invite link's key, in this page's fragment (auth-screen.tsx), goes on with it.
function landing(next: string | null) {
  if (!next || !/^\/(?!\/)[A-Za-z0-9_\-/]*$/.test(next) || next.startsWith("/setup")) return "/chats";
  const key = typeof window !== "undefined" && /^#[A-Za-z0-9_-]{8,200}$/.test(window.location.hash) ? window.location.hash : "";
  return next + key;
}

// Enter on a one-line field goes on to the next screen, as it does in a sign-up form.
function enterKey(e: KeyboardEvent<HTMLInputElement>, onEnter: () => void) {
  if (e.key === "Enter") {
    e.preventDefault();
    onEnter();
  }
}

// Each screen rises in whole under the mark, as the create-account questions before it do (auth-screen.tsx), while the one it
// replaces fades where it was. Under reduced motion they only cross-fade.
const SCREEN: Variants = {
  enter: { opacity: 0, y: 14 },
  center: { opacity: 1, y: 0, transition: { y: spring, opacity: fade } },
  exit: { opacity: 0, transition: fadeFast },
};

export function Setup({ next }: { next: string | null }) {
  const { state, act, flush, toast } = useApp();
  const { t, errorText } = useI18n();
  const router = useRouter();
  const deviceReduce = usePrefersReducedMotion();
  const calm = useCalmMotion();
  const reduce = calm || deviceReduce;
  // Fixed when the page opens: finishing the first run turns the account to "done" before leaving.
  const [firstRun] = useState(() => state.onboarding === "pending");
  const STEPS: readonly StepKey[] = firstRun ? FIRST_RUN : ALL_STEPS;
  const [step, setStep] = useState(0);
  const [moved, setMoved] = useState(false);
  const [leaving, setLeaving] = useState(false);
  // After the last screen of a first run: the "all set" beat is up, and the page is due to go on to Chats.
  const [finished, setFinished] = useState(false);
  // Where the progress mark was when the last screen was finished: the all-set beat's mark grows from there.
  const [progressAt, setProgressAt] = useState<DOMRect | null>(null);
  // Set once the page starts to leave, so the beat's timer and the button can't both leave.
  const left = useRef(false);
  // The photo and banner chosen while making the account go up now that there is an account to hold them.
  const looked = useRef(false);
  const saveLook = useEffectEvent(async () => {
    const look = takeSignupLook(state.me.handle);
    if (!look) return;
    const seal = !!state.me.sealed;
    for (const what of ["photo", "banner"] as const) {
      const data = look[what];
      if (!data) continue;
      const id = uid();
      const res = await uploadBlob(id, await dataUrlToBlob(data), seal ? { encrypt: true, once: true } : {});
      if (!res.ok) toast(errorText(res));
      else act({ type: what, src: what === "photo" ? photoPath(id, false) : `/media/${id}` });
    }
  });
  useEffect(() => {
    if (!firstRun || looked.current) return;
    looked.current = true;
    void saveLook();
  }, [firstRun]);
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  // Counts the presses of Next on the name screen while it's empty, so the field shakes each time.
  const [nameTries, setNameTries] = useState<number>(0);
  const [nameEdit, setNameEdit] = useState<string | null>(null);
  const scroller = useRef<HTMLDivElement>(null);

  const key = STEPS[step];
  const last = step === STEPS.length - 1;
  const alerts = useAlerts(key === "alerts");
  const imports = useChatImport();
  // While a file is being read or saved on the chats screen, Next and Skip wait for it.
  const importBusy = key === "chats" && (imports.phase === "reading" || imports.phase === "saving");
  // On the alerts screen, until the browser has been asked, the main button asks it (when some alert is wanted).
  const asking = key === "alerts" && (alerts.status.kind === "checking" || alerts.status.kind === "ready" || alerts.status.kind === "busy");
  const asksBrowser = asking && alerts.anyOn;
  const name = nameEdit ?? state.me.name;
  const nameMissing = !name.trim();

  const go = (to: number) => {
    setMoved(true);
    setStep(to);
    scroller.current?.scrollTo({ top: 0 });
  };

  // Saves what the person changed on this screen, and nothing else.
  const save = () => {
    if (key !== "name") return;
    const n = name.trim();
    if (n !== state.me.name) act({ type: "profile", name: n, about: state.me.about });
    setNameEdit(null);
  };

  const discard = () => {
    if (key === "name") setNameEdit(null);
    else if (key === "chats") imports.reset();
  };

  // Skip setup on the first screen, and the last screen's main button (or Not now), leave the setup. A first run is
  // marked done and everything is saved before the next page loads, so a reload there can't bring the setup back. A
  // first run lands on Chats (or the invite link opened before signing up); the replay goes back to Help.
  const leave = async () => {
    if (leaving || left.current) return;
    left.current = true;
    setLeaving(true);
    const to = firstRun || next ? landing(next) : "/settings/help";
    // A first run that goes on to Chats takes its mark with it, so the two screens are one picture (first-run.tsx).
    if (firstRun && to === "/chats") startHandoff(document.querySelector("[data-first-run-mark]"), reduce);
    if (firstRun) act({ type: "onboarded" });
    await flush();
    router.replace(to);
  };

  const onNext = () => {
    if (leaving) return;
    if (key === "name" && nameMissing) {
      setNameTries((n) => n + 1);
      return;
    }
    save();
    if (key === "alerts") alerts.saveChoice();
    if (!last) return go(step + 1);
    if (!firstRun) return void leave();
    // The first run's last screen ends on the "all set" beat, then goes on to Chats; the button there goes at once.
    setProgressAt(document.querySelector("[data-first-run-mark]")?.getBoundingClientRect() ?? null);
    setFinished(true);
    window.setTimeout(() => {
      if (mounted.current) void leave();
    }, DONE_MS);
  };

  const onSkip = () => {
    if (leaving) return;
    discard();
    if (step === 0 || last) void leave();
    else go(step + 1);
  };

  const body: Record<StepKey, ReactNode> = {
    name: <NameStep focus={moved} name={name} nameMissing={nameMissing} tries={nameTries} onName={setNameEdit} onEnter={onNext} />,
    people: <PeopleStep focus={moved} />,
    chats: <ChatsStep focus={moved} flow={imports} />,
    alerts: <AlertsStep focus={moved} alerts={alerts} />,
  };

  // The foot's one button, the size and weight of the create-account screens' Next.
  const main = "h-14 w-full text-[17px] font-semibold";
  const primary = finished ? (
    <Button onClick={() => void leave()} disabled={leaving} className={main}>
      {t("setup.done.open")}
    </Button>
  ) : asksBrowser ? (
    <Button onClick={() => void alerts.turnOn()} disabled={alerts.status.kind !== "ready" || leaving} className={main}>
      <Bell size={17} strokeWidth={1.9} aria-hidden />
      {alerts.status.kind === "busy" ? t("setup.alerts.turningOn") : t("setup.alerts.turnOn")}
    </Button>
  ) : (
    <Button
      onClick={onNext}
      // Pressed with the name's field in use, the cursor stays in it (and a phone's keyboard stays up).
      onMouseDown={(e) => document.activeElement?.matches("input, textarea") && e.preventDefault()}
      disabled={leaving || importBusy}
      className={main}
    >
      {/* The label turns over when the last screen is reached: Next becomes Finish. */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={last ? "finish" : "next"}
          initial={{ opacity: 0, transform: "translateY(8px)" }}
          animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
          exit={{ opacity: 0, transform: "translateY(-8px)" }}
          transition={{ duration: 0.18 }}
          className="inline-block"
        >
          {last ? t("setup.finish") : t("common.next")}
        </motion.span>
      </AnimatePresence>
    </Button>
  );

  const quiet = "-me-2 shrink-0 whitespace-nowrap text-foreground/70 hover:text-foreground";
  return (
    // Motion follows the device's reduced-motion setting, and the app's own Reduce motion switch.
    <MotionConfig reducedMotion={calm ? "always" : "user"}>
      {/* The same frame as the create-account questions before it (auth-screen.tsx), at every width: one column, the mark small at
          the top with Back on one side and the way out on the other, the question under it, and one button at the foot. The
          mark is in the same place as on those screens, so going on from the recovery code it doesn't move. */}
      <section
        aria-label={firstRun ? t("setup.label") : t("setup.labelAgain")}
        // On a first run the mark's first piece is laid as the screen opens (Progress); a replay rises in once.
        className="mx-auto flex min-h-0 w-full max-w-[440px] flex-1 flex-col px-5 pt-[calc(env(safe-area-inset-top)+1rem)] md:max-w-[620px] md:px-10 md:pt-[11vh]"
      >
        {/* On a first run the mark arrives carried from the recovery code and stays put; a replay's top rises in with the rest. */}
        <header className={cn("relative flex h-[46px] shrink-0 items-center justify-center", !firstRun && "[animation:enter-rise_480ms_var(--ease-out)_both]")}>
          {step > 0 && !finished && (
            <button
              type="button"
              onClick={() => go(step - 1)}
              disabled={leaving || importBusy}
              aria-label={t("common.back")}
              className="hit-area absolute start-0 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full text-foreground/70 transition-[background-color,color,scale] duration-150 hover:bg-foreground/[0.06] hover:text-foreground active:scale-[0.96] disabled:opacity-40 rtl:-scale-x-100 [animation:enter-rise_320ms_var(--ease-out)_both]"
            >
              <ChevronLeft size={24} strokeWidth={2} />
            </button>
          )}
          {finished ? null : <Progress step={step} total={STEPS.length} still={reduce} />}
          <div className="absolute end-0 top-1/2 flex -translate-y-1/2 justify-end">
            {finished ? null : asking ? (
              <Button variant="ghost" size="sm" onClick={onSkip} disabled={leaving} className={quiet}>
                {t("setup.alerts.notNow")}
              </Button>
            ) : step === 0 && firstRun ? (
              <Button variant="ghost" size="sm" onClick={onSkip} disabled={leaving} className={quiet}>
                {t("setup.skipSetup")}
              </Button>
            ) : key === "people" || key === "chats" ? (
              <Button variant="ghost" size="sm" onClick={onSkip} disabled={leaving || importBusy} className={quiet}>
                {t("common.skip")}
              </Button>
            ) : !firstRun ? (
              <IconButton label={t("setup.close")} icon={X} tone="ghost" size="sm" className="-me-1.5" onClick={() => router.push("/settings/help")} />
            ) : null}
          </div>
        </header>

        {/* The screen scrolls between the mark and the foot, fading out at both edges. Its side padding leaves room for a
            focused field's halo. */}
        <div
          ref={scroller}
          className="relative -mx-5 min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-5 pt-12 pb-8 [animation:enter-rise_480ms_var(--ease-out)_both] [mask-image:linear-gradient(to_bottom,transparent,#000_14px,#000_calc(100%-32px),transparent)] md:-mx-10 md:px-10 md:pt-20"
        >
          {finished ? (
            <DoneStep name={name.trim().split(/\s+/)[0] ?? ""} reduce={reduce} from={progressAt} />
          ) : (
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div key={key} variants={SCREEN} initial="enter" animate="center" exit="exit">
                {body[key]}
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        <footer className="shrink-0 pt-3 pb-[max(0.9rem,env(safe-area-inset-bottom))] [animation:enter-rise_640ms_var(--ease-out)_140ms_both] md:pb-7">{primary}</footer>
      </section>
    </MotionConfig>
  );
}

// The first run's last beat: the finished mark, grown from the progress at the top, and the name. It is a moment, not a screen to act on,
// so the footer's button is its only control. The heading takes focus, so a screen reader reads the news first.
function DoneStep({ name, reduce, from }: { name: string; reduce: boolean; from: DOMRect | null }) {
  const t = useT();
  const ref = useRef<HTMLHeadingElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);
  // Finishing lays the last piece: the mark arrives with two and is whole a moment later.
  const [whole, setWhole] = useState(reduce);
  useEffect(() => {
    const id = window.setTimeout(() => setWhole(true), 60);
    return () => window.clearTimeout(id);
  }, []);
  // The mark starts where the progress mark was, at its size, and grows into its place here.
  useLayoutEffect(() => {
    const el = mark.current;
    if (!el || !from || reduce) return;
    const to = el.getBoundingClientRect();
    if (to.width === 0) return;
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    el.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${from.width / to.width})` }, { transform: "none" }], { duration: 520, easing: EASE_CSS });
  }, [from, reduce]);
  const instant = { duration: 0 };
  return (
    <div className="flex h-full min-h-[280px] flex-col items-center justify-center pb-6 text-center">
      {/* The mark from the top of the screen, whole now, grown into the middle. It is the tick. */}
      <div ref={mark} data-first-run-mark className="w-24">
        <RibbonMark ghost progress={whole ? RIBBON_PIECES : RIBBON_PIECES - 1} instant={reduce} className="block w-full overflow-visible" />
      </div>
      <motion.h1
        ref={ref}
        tabIndex={-1}
        initial={reduce ? false : { opacity: 0, transform: "translateY(10px)" }}
        animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
        transition={reduce ? instant : { ...fade, delay: 0.32 }}
        className="mt-8 text-[30px] leading-[1.1] font-bold tracking-[-0.025em] text-balance outline-none md:text-[44px]"
      >
        <Words text={t("setup.done.title", { name })} delay={reduce ? 0 : 260} />
      </motion.h1>
    </div>
  );
}

// ----- Steps -----

// Progress through the setup, with no words: Parley's mark, laid down a piece for each screen done (the stem, the band,
// the wedge), over an outline of the whole. The first run opens by laying the same ribbon (first-run.tsx), so the mark
// a person saw drawn is the one they finish. The all-set beat's mark grows out of this one.
function Progress({ step, total, still }: { step: number; total: number; still: boolean }) {
  const t = useT();
  const position = t("setup.progress", { step: step + 1, total });
  // How the mark opens. Arriving from the recovery code, the whole mark is carried here (first-run.tsx): it lands whole, and
  // at once the ribbon lifts off, leaving the outline to be laid again, a piece for each screen done. Otherwise it is the
  // outline from the start.
  const [open, setOpen] = useState<"whole" | "empty" | "shown">(still ? "shown" : "empty");
  useEffect(() => {
    if (still) return;
    if (!markOnItsWay()) {
      const id = window.setTimeout(() => setOpen("shown"), 120);
      return () => window.clearTimeout(id);
    }
    // Whichever comes first wins: if the mark has already landed, the whole mark is never put up after it.
    let landed = false;
    const whole = window.setTimeout(() => {
      if (!landed) setOpen("whole");
    }, 0);
    const show = () => {
      landed = true;
      setOpen("shown");
    };
    window.addEventListener(LANDED_EVENT, show, { once: true });
    const late = window.setTimeout(show, 4000);
    return () => {
      window.removeEventListener(LANDED_EVENT, show);
      window.clearTimeout(whole);
      window.clearTimeout(late);
    };
  }, [still]);
  // A piece for each screen done: nothing on the first screen, and the last piece is laid by finishing (the all-set mark).
  const laid = open === "whole" ? RIBBON_PIECES : open === "empty" ? 0 : (step * RIBBON_PIECES) / total;
  return (
    <div role="progressbar" aria-label={t("setup.label")} aria-valuemin={1} aria-valuemax={total} aria-valuenow={step + 1} aria-valuetext={position} className="flex min-w-0 flex-1 items-center justify-center">
      <div data-first-run-mark {...{ [HANDOFF_TARGET]: "mark" }} className="w-10">
        <RibbonMark ghost progress={laid} instant={still || open === "whole"} className="block w-full overflow-visible" />
      </div>
    </div>
  );
}

// A screen's heading: the question, set as the create-account questions are (auth-screen.tsx), with its reason under it when
// it has one.
function StepHead({ title, reason, focus }: { title: string; reason?: string; focus: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null);
  // When the screen changes, focus moves to its heading so a screen reader starts there.
  useEffect(() => {
    if (focus) ref.current?.focus({ preventScroll: true });
  }, [focus]);
  return (
    // On a short window (a phone turned sideways) the heading takes less room, so the question still fits above the fold.
    <div className="mb-7 md:mb-9 [@media(max-height:560px)]:mb-3">
      <h1 ref={ref} tabIndex={-1} className="text-[30px] leading-[1.1] font-bold tracking-[-0.025em] text-balance outline-none md:text-[44px]">
        {title}
      </h1>
      {reason && <p className="mt-2.5 text-[15px] leading-relaxed text-muted-foreground md:mt-4 md:text-[17px]">{reason}</p>}
    </div>
  );
}

// What a field says under itself: its problem, and how much of its limit is used once that's near.
function FieldNote({ id, error, value, max }: { id?: string; error?: string | null; value: string; max?: number }) {
  const counted = max !== undefined && nearLimit(value.length, max);
  if (!error && !counted) return null;
  return (
    <div className="flex items-start justify-between gap-3 px-1 pt-2">
      <div className="min-w-0 flex-1">
        <AnimatePresence initial={false}>
          {error && (
            <motion.p key="error" id={id} role="alert" initial={{ opacity: 0, transform: "translateY(-3px)" }} animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }} exit={{ opacity: 0, transform: "translateY(0px)" }} transition={fadeFast} className="flex items-start gap-1.5 text-[13px] leading-snug text-destructive">
              <CircleAlert size={14} className="mt-[2px] shrink-0" />
              {error}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      {max !== undefined && <CharCount value={value} max={max} />}
    </div>
  );
}

// A one-line text field with its name inside it, which glides up onto the outline once it's used (FloatField).
function TextField({ id, label, value, onChange, onEnter, max, invalid, describedBy, placeholder, autoComplete }: { id: string; label: string; value: string; onChange: (v: string) => void; onEnter: () => void; max: number; invalid?: boolean; describedBy?: string; placeholder?: string; autoComplete?: string }) {
  return (
    <FloatField
      id={id}
      label={label}
      value={value}
      onChange={onChange}
      onKeyDown={(e) => enterKey(e, onEnter)}
      maxLength={max}
      placeholder={placeholder}
      autoComplete={autoComplete}
      dir="auto"
      size="lg"
      invalid={invalid}
      aria-describedby={describedBy}
    />
  );
}

// ----- 1. Name (and a photo, which is optional) -----

function NameStep({ focus, name, nameMissing, tries, onName, onEnter }: { focus: boolean; name: string; nameMissing: boolean; tries: number; onName: (v: string) => void; onEnter: () => void }) {
  const { state, act, toast } = useApp();
  const t = useT();
  const showError = nameMissing && tries > 0;
  const field = useShake<HTMLDivElement>(tries, "field", showError);
  const photoPick = useRef<(() => void) | null>(null);
  const shown = name.trim() || state.me.name;
  return (
    <>
      <StepHead title={t("setup.name.title")} reason={t("setup.name.photoReason")} focus={focus} />
      {/* Portrait: the profile as it will show, on a card: the banner with the photo over its lower edge, the photo's own
          button, then the name. A short window: the photo beside the name, and no banner. */}
      <div className="glass rounded-[30px] p-2.5 pb-5 [@media(max-height:560px)]:grid [@media(max-height:560px)]:grid-cols-[auto_minmax(0,1fr)] [@media(max-height:560px)]:items-start [@media(max-height:560px)]:gap-x-5 [@media(max-height:560px)]:p-4">
        <div className="flex flex-col items-center pb-5 [@media(max-height:560px)]:gap-2.5 [@media(max-height:560px)]:pb-0">
          <div className="w-full [@media(max-height:560px)]:hidden">
            <EditableBanner
              name={shown}
              hue={state.me.hue}
              banner={state.me.banner}
              seal={!!state.me.sealed}
              onSave={(src) => {
                act({ type: "banner", src });
                toast(src ? t("settings.profile.bannerUpdated") : t("settings.profile.bannerRemoved"));
              }}
            >
              {/* What a tap on the banner does, in words (the banner itself is the button). */}
              <span aria-hidden className="solid-face pointer-events-none absolute start-3 top-3 flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold shadow-[0_6px_16px_-8px_rgb(0_0_0/0.35)]">
                <ImagePlus size={15} strokeWidth={2} />
                {state.me.banner ? t("media.banner.change") : t("media.banner.add")}
              </span>
            </EditableBanner>
          </div>
          <div className="relative z-10 -mt-12 flex flex-col items-center gap-3 [@media(max-height:560px)]:mt-0">
            <EditablePhoto
              name={shown}
              hue={state.me.hue}
              photo={state.me.photo}
              size={104}
              canEdit
              subject="profile"
              seal={!!state.me.sealed}
              pickRef={photoPick}
              onSave={(src) => {
                act({ type: "photo", src });
                toast(src ? t("settings.account.photoUpdated") : t("settings.account.photoRemoved"));
              }}
            />
            <Button variant="glass" size="sm" onClick={() => photoPick.current?.()} className="gap-1.5">
              <Camera size={15} strokeWidth={2} aria-hidden />
              {state.me.photo ? t("setup.name.changePhoto") : t("setup.name.addPhoto")}
            </Button>
          </div>
        </div>
        <div ref={field} className="min-w-0 px-2.5 [@media(max-height:560px)]:px-0">
          <TextField
            id="setup-name"
            label={t("settings.account.name")}
            value={name}
            onChange={onName}
            onEnter={onEnter}
            max={NAME_MAX}
            autoComplete="name"
            invalid={showError}
            describedBy={showError ? "setup-name-error" : undefined}
          />
          <FieldNote id="setup-name-error" error={showError ? t("setup.profile.nameMissing") : null} value={name} max={NAME_MAX} />
        </div>
      </div>
    </>
  );
}

// ----- 2. Chats (optional): bring in a WhatsApp or Telegram export -----

// The heading follows the import's own step; the source tiles, the progress and the result are in ImportPanel. Skipping
// the screen keeps nothing from it.
// ----- 2. Your people -----

// Parley finds no one through a phone's contacts. The people you talk to come by your own link, sent through the app you
// already talk to them on: opening it starts a chat with you (and lets them make an account first).
function PeopleStep({ focus }: { focus: boolean }) {
  const t = useT();
  return (
    <>
      <StepHead title={t("settings.invite.title")} focus={focus} />
      <InvitePanel />
    </>
  );
}

// ----- 3. Chats from other apps -----

function ChatsStep({ focus, flow }: { focus: boolean; flow: ChatImport }) {
  const t = useT();
  const title = flow.phase === "done" ? "settings.import.done.title" : flow.phase === "saving" ? "setup.chats.saving" : "setup.chats.title";
  return (
    <>
      <StepHead title={t(title)} focus={focus} />
      <ImportPanel flow={flow} heading={false} />
    </>
  );
}

// ----- 4. Alerts -----

type AlertStatus =
  | { kind: "checking" }
  | { kind: "ready" }
  | { kind: "busy" }
  | { kind: "on"; closed: "on" | "off" | "unsupported" | "failed"; reason?: PushProblem }
  | { kind: "dismissed" }
  | { kind: "denied" }
  | { kind: "unsupported" };

async function readAlerts(n: Settings["notifications"]): Promise<AlertStatus> {
  if (!("Notification" in window)) return { kind: "unsupported" };
  if (Notification.permission === "denied") return { kind: "denied" };
  if (Notification.permission !== "granted" || !(n.messages && n.groups && n.calls && n.reminders)) return { kind: "ready" };
  if (!pushSupported()) return { kind: "on", closed: "unsupported" };
  return { kind: "on", closed: (await pushState()) === "on" ? "on" : "off" };
}

type Alerts = ReturnType<typeof useAlerts>;

const noAlertChoice = () => null;

// Where alerts stand, read once the alerts screen is reached. It lives with the setup rather than the screen, so
// the footer's Get alerts button can ask the browser, and Back and forth keeps the answer. The choice of kinds is this
// device's (kept on the device, see push.ts); the browser is asked only when one of them is wanted, and the account's
// alert settings follow the choice once it's made.
function useAlerts(active: boolean) {
  const { state, act } = useApp();
  const [status, setStatus] = useState<AlertStatus>({ kind: "checking" });
  const [initial] = useState(() => state.settings.notifications);
  // This device's own choice, if it kept one; until the page is up (and on the server) the account's. Read through
  // useSyncExternalStore, so the server's markup and the first browser render agree.
  const stored = useSyncExternalStore(subscribeAlertChoice, readAlertChoiceRaw, noAlertChoice);
  const choice = parseAlertChoice(stored, { messages: initial.messages && initial.groups, calls: initial.calls, reminders: initial.reminders });
  const anyOn = choice.messages || choice.calls || choice.reminders;
  const checking = status.kind === "checking";

  useEffect(() => {
    if (!active || !checking) return;
    let alive = true;
    void readAlerts(initial).then((s) => {
      if (alive) setStatus(s);
    });
    return () => {
      alive = false;
    };
  }, [active, checking, initial]);

  const set = (kind: AlertKind, on: boolean) => writeAlertChoice({ ...choice, [kind]: on });

  // The account's alert settings take the choice: messages cover one-to-one and group chats, calls cover incoming calls.
  const saveChoice = () => {
    const n = state.settings.notifications;
    const want = { messages: choice.messages, groups: choice.messages, calls: choice.calls, reminders: choice.reminders };
    if (n.messages === want.messages && n.groups === want.groups && n.calls === want.calls && n.reminders === want.reminders) return;
    act({ type: "settings", patch: { notifications: { ...n, ...want } } });
  };

  // Asks the browser, then turns on the kinds wanted. Alerts while Parley is closed need Web Push; without it, alerts
  // still show while Parley is open in another tab.
  const turnOn = async () => {
    if (!anyOn) return;
    setStatus({ kind: "busy" });
    let problem: PushProblem | null = null;
    if (pushSupported()) problem = await enablePush();
    else await Notification.requestPermission().catch(() => "default");
    const permission = Notification.permission;
    if (permission !== "granted") return setStatus({ kind: permission === "denied" ? "denied" : "dismissed" });
    saveChoice();
    setStatus({ kind: "on", closed: !pushSupported() ? "unsupported" : problem ? "failed" : "on", reason: problem ?? undefined });
  };

  const retryClosed = async () => {
    setStatus({ kind: "on", closed: "off" });
    const problem = await enablePush();
    setStatus({ kind: "on", closed: problem ? "failed" : "on", reason: problem ?? undefined });
  };

  return { status, choice, anyOn, set, saveChoice, turnOn, retryClosed };
}

// What alerts are for, then where they stand. Each kind is a switch the person can flip; the footer's main button asks
// the browser for the kinds that are on (Get alerts), or finishes when none are.
function AlertsStep({ focus, alerts }: { focus: boolean; alerts: Alerts }) {
  const t = useT();
  const { status, choice, set, turnOn, retryClosed } = alerts;
  const asking = status.kind === "checking" || status.kind === "ready" || status.kind === "busy";
  const rows: { kind: AlertKind; icon: LucideIcon; text: string }[] = [
    { kind: "messages", icon: MessageCircle, text: t("setup.alerts.messages") },
    { kind: "calls", icon: Phone, text: t("setup.alerts.calls") },
    { kind: "reminders", icon: CalendarClock, text: t("setup.alerts.reminders") },
  ];
  return (
    <>
      <StepHead title={t("setup.alerts.title")} focus={focus} />
      <ul role="list" aria-label={t("setup.alerts.list")} className="glass divide-y divide-foreground/[0.07] overflow-hidden rounded-[22px]">
        {rows.map((r) => (
          <AlertToggle key={r.kind} icon={r.icon} text={r.text} on={choice[r.kind]} onChange={(on) => set(r.kind, on)} />
        ))}
      </ul>

      <div className="pt-5" role="status" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={asking ? "asking" : status.kind} initial={{ opacity: 0, transform: "translateY(6px)" }} animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }} exit={{ opacity: 0, transition: fadeFast, transform: "translateY(0px)" }} transition={fade}>
            {status.kind === "on" && (
              <div className="glass rounded-[22px] p-4">
                <p className="flex items-center gap-2.5 text-[15.5px] font-semibold">
                  <span className="metal grid size-7 place-items-center rounded-full">
                    <Check size={15} strokeWidth={2.4} />
                  </span>
                  {t("setup.alerts.on")}
                </p>
                {/* Only a closed app that won't get alerts needs a line, and a way to try again. */}
                {status.closed !== "on" && (
                  <ul role="list" className="mt-3 text-[14px]">
                    <AlertLine
                      warn={status.closed !== "unsupported"}
                      text={
                        status.closed === "unsupported"
                          ? t("setup.alerts.closedUnsupported")
                          : status.closed === "failed" && status.reason
                            ? t(status.reason === "signIn" ? "setup.alerts.closedSignIn" : "setup.alerts.closedFailed")
                            : t("setup.alerts.closedNotYet")
                      }
                    />
                  </ul>
                )}
                {(status.closed === "off" || status.closed === "failed") && (
                  <Button variant="glass" size="sm" className="mt-3.5" onClick={() => void retryClosed()}>
                    {status.closed === "failed" ? t("common.tryAgain") : t("setup.alerts.turnOnClosed")}
                  </Button>
                )}
              </div>
            )}
            {status.kind === "dismissed" && (
              <Problem icon={BellOff} title={t("setup.alerts.dismissedTitle")}>
                {t("setup.alerts.dismissedText")}
                <Button variant="glass" size="sm" className="mt-3.5" onClick={() => void turnOn()}>
                  {t("common.tryAgain")}
                </Button>
              </Problem>
            )}
            {status.kind === "denied" && (
              <Problem icon={BellOff} title={t("setup.alerts.deniedTitle")}>
                {t("setup.alerts.deniedText")}
              </Problem>
            )}
            {status.kind === "unsupported" && (
              <Problem icon={BellOff} title={t("setup.alerts.unsupportedTitle")}>
                {t("setup.alerts.unsupportedText")}
              </Problem>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </>
  );
}

// One kind of alert as a row with a switch. The whole row is the switch, so a tap anywhere on it flips it.
function AlertToggle({ icon: Icon, text, on, onChange }: { icon: LucideIcon; text: string; on: boolean; onChange: (on: boolean) => void }) {
  return (
    <li>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        onClick={() => onChange(!on)}
        className="focus-inset flex w-full items-center gap-3.5 px-4 py-3.5 text-start transition-colors hover:bg-foreground/[0.065] active:bg-foreground/[0.1]"
      >
        <Icon size={22} strokeWidth={1.8} aria-hidden className={cn("shrink-0 transition-colors duration-base", on ? "text-(--metal-mid)" : "text-muted-foreground/60")} />
        <span className={cn("min-w-0 flex-1 text-[14.5px] leading-snug transition-colors duration-base", !on && "text-muted-foreground")}>{text}</span>
        <span aria-hidden className={cn("relative h-[30px] w-[50px] shrink-0 rounded-full transition-[background-color] duration-slow", on ? "metal" : "bg-foreground/15 shadow-[inset_0_1px_2px_rgb(0_0_0/0.08)]")}>
          <span className={cn("absolute start-[3px] top-[3px] block h-6 w-6 rounded-full bg-white shadow-[0_2px_6px_rgb(0_0_0/0.25),0_0_0_0.5px_rgb(0_0_0/0.04)] transition-transform duration-slow ease-[cubic-bezier(0.22,1,0.36,1)]", on && "translate-x-5 rtl:-translate-x-5 dark:bg-(--metal-text)")} />
        </span>
      </button>
    </li>
  );
}

function AlertLine({ text, warn }: { text: string; warn?: boolean }) {
  const Icon = warn ? TriangleAlert : Minus;
  return (
    <li className="flex items-start gap-2.5">
      <Icon size={16} strokeWidth={2.1} className="mt-0.5 shrink-0 text-muted-foreground" />
      <span className="text-muted-foreground">{text}</span>
    </li>
  );
}

function Problem({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: ReactNode }) {
  return (
    <div className="glass flex gap-3.5 rounded-[22px] p-4">
      <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-foreground/[0.07] text-muted-foreground">
        <Icon size={18} strokeWidth={1.8} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-semibold">{title}</p>
        <div className="mt-1 text-[13.5px] leading-relaxed text-muted-foreground">{children}</div>
      </div>
    </div>
  );
}
