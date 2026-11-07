"use client";

import { useRouter } from "next/navigation";
import { AnimatePresence, MotionConfig, type Variants } from "motion/react";
import * as motion from "motion/react-m";
import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
import { ArrowLeft, Bell, BellOff, CalendarClock, Check, CircleAlert, MessageCircle, Minus, Phone, TriangleAlert, X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Settings } from "@/lib/types";
import { useApp, useCalmMotion } from "./provider";
import { enablePush, parseAlertChoice, pushState, pushSupported, readAlertChoiceRaw, subscribeAlertChoice, writeAlertChoice, type AlertKind, type PushProblem } from "./push";
import { Button, CharCount, fade, fadeFast, IconButton, nearLimit, popSpring, spring, usePrefersReducedMotion, useReduceMotion, useShake } from "./ui";
import { EditableBanner, EditablePhoto } from "./profile-photo";
import { useI18n, useT } from "./i18n";
import { ImportPanel, useChatImport, type ChatImport } from "./import-chats";
import { Logo } from "./logo";
import type { Key } from "@/lib/i18n";

// The first-run setup: one question a screen. Next saves what changed on that screen, Skip leaves it as it was, and
// Back keeps the edits on screen without saving them. The photo and alerts act at once, as their buttons say.

// Three screens, as a messenger's first run should be: who you are, the chats you already have, and alerts.
// Everything else (about line, privacy, Meet people, looks) has sensible defaults and lives in Settings.
const STEPS = [
  { key: "name", label: "setup.step.name" },
  { key: "chats", label: "setup.step.chats" },
  { key: "alerts", label: "setup.step.alerts" },
] as const satisfies readonly { key: string; label: Key }[];
type StepKey = (typeof STEPS)[number]["key"];

const NAME_MAX = 40;

// How long the "all set" beat stays before a first run goes on to Chats by itself. The button goes there at once.
const DONE_MS = 1800;

// Only a path inside Parley, never another site.
function landing(next: string | null) {
  return next && /^\/(?!\/)[A-Za-z0-9_\-/]*$/.test(next) && !next.startsWith("/setup") ? next : "/chats";
}

// Enter on a one-line field goes on to the next screen, as it does in a sign-up form.
function enterKey(e: KeyboardEvent<HTMLInputElement>, onEnter: () => void) {
  if (e.key === "Enter") {
    e.preventDefault();
    onEnter();
  }
}

// Screens slide in from the end of the line going forward (from the start going back), mirrored in Arabic, while
// the one they replace slides the other way and fades. The whole screen moves as one piece, heading and fields
// together, on the app's spring. Under reduced motion they only cross-fade.
const SCREEN: Variants = {
  enter: (d: number) => ({ opacity: 0, x: d * 44 }),
  center: { opacity: 1, x: 0, transition: { x: spring, opacity: fade } },
  exit: (d: number) => ({ opacity: 0, x: d * -44, transition: { x: spring, opacity: fadeFast } }),
};

export function Setup({ next }: { next: string | null }) {
  const { state, act, flush } = useApp();
  const { t, dir: textDir } = useI18n();
  const router = useRouter();
  const deviceReduce = usePrefersReducedMotion();
  const calm = useCalmMotion();
  const reduce = calm || deviceReduce;
  // Fixed when the page opens: finishing the first run turns the account to "done" before leaving.
  const [firstRun] = useState(() => state.onboarding === "pending");
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [moved, setMoved] = useState(false);
  const [leaving, setLeaving] = useState(false);
  // After the last screen of a first run: the "all set" beat is up, and the page is due to go on to Chats.
  const [finished, setFinished] = useState(false);
  // Set once the page starts to leave, so the beat's timer and the button can't both leave.
  const left = useRef(false);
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

  const key = STEPS[step].key;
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
  const slide = reduce ? 0 : textDir === "rtl" ? -dir : dir;

  const go = (to: number) => {
    setDir(to > step ? 1 : -1);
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
    if (firstRun) act({ type: "onboarded" });
    await flush();
    router.replace(firstRun || next ? landing(next) : "/settings/help");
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
    chats: <ChatsStep focus={moved} flow={imports} />,
    alerts: <AlertsStep focus={moved} alerts={alerts} />,
  };

  const primary = finished ? (
    <Button onClick={() => void leave()} disabled={leaving} className="w-full md:order-last md:w-auto md:min-w-[112px]">
      {t("setup.done.open")}
    </Button>
  ) : asksBrowser ? (
    <Button onClick={() => void alerts.turnOn()} disabled={alerts.status.kind !== "ready" || leaving} className="w-full md:order-last md:w-auto md:min-w-[112px]">
      <Bell size={17} strokeWidth={1.9} aria-hidden />
      {alerts.status.kind === "busy" ? t("setup.alerts.turningOn") : t("setup.alerts.turnOn")}
    </Button>
  ) : (
    <Button onClick={onNext} disabled={leaving || importBusy} className="w-full md:order-last md:w-auto md:min-w-[112px]">
      {!last ? t("common.next") : firstRun ? t("setup.done.open") : t("setup.finish")}
    </Button>
  );

  return (
    // Motion follows the device's reduced-motion setting, and the app's own Reduce motion switch.
    <MotionConfig reducedMotion={calm ? "always" : "user"}>
      <div className="flex min-h-0 flex-1 justify-center md:items-center md:p-6">
        <section
          aria-label={firstRun ? t("setup.label") : t("setup.labelAgain")}
          className="flex min-h-0 w-full flex-1 flex-col md:glass-strong md:h-[min(800px,calc(100dvh-48px))] md:max-w-[600px] md:flex-none md:rounded-[32px]"
        >
          <header className="flex min-h-[calc(env(safe-area-inset-top)+48px)] items-center gap-3 px-5 pt-[calc(env(safe-area-inset-top)+14px)] md:min-h-0 md:px-9 md:pt-8">
            <Stepper step={step} onGo={go} />
            {step === 0 && !asking && firstRun ? (
              <Button variant="ghost" onClick={onSkip} disabled={leaving || importBusy} className="-me-2 ms-auto md:me-0">
                {t("setup.skipSetup")}
              </Button>
            ) : (
              !firstRun && <IconButton label={t("setup.close")} icon={X} tone="ghost" size="sm" className="-me-1.5 ms-auto" onClick={() => router.push("/settings/help")} />
            )}
          </header>

          {/* The screen scrolls between the steps and the buttons, fading out at both edges. Its side padding leaves
              room for a focused field's halo. */}
          <div
            ref={scroller}
            className="relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-5 pb-8 [mask-image:linear-gradient(to_bottom,transparent,#000_14px,#000_calc(100%-32px),transparent)] md:px-9"
          >
            {finished ? (
              <DoneStep name={name.trim()} reduce={reduce} />
            ) : (
              <AnimatePresence mode="popLayout" initial={false} custom={slide}>
                <motion.div key={key} custom={slide} variants={SCREEN} initial="enter" animate="center" exit="exit">
                  {body[key]}
                </motion.div>
              </AnimatePresence>
            )}
          </div>

          {/* On a phone the main button runs the width of the screen with Back and Skip under it; on a computer they
              share one row, the main button at the end. */}
          <footer className="flex flex-col gap-1 px-5 pt-2 pb-[max(12px,env(safe-area-inset-bottom))] md:flex-row md:items-center md:gap-2 md:px-9 md:pb-8">
            {primary}
            {!finished && (
              <div className="flex min-h-11 items-center gap-2 md:contents">
                {step > 0 && (
                  <Button variant="ghost" onClick={() => go(step - 1)} disabled={leaving} className="-ms-2 ps-3 md:glass md:ms-0 md:ps-4">
                    <ArrowLeft size={17} strokeWidth={1.9} aria-hidden className="rtl:-scale-x-100" /> {t("common.back")}
                  </Button>
                )}
                <span className="flex-1" />
                {(!last || asking) && (step !== 0 || asking) && (
                  <Button variant="ghost" onClick={onSkip} disabled={leaving || importBusy} className="-me-2 md:me-0">
                    {step === 0 ? t("setup.skipSetup") : asking ? t("setup.alerts.notNow") : t("common.skip")}
                  </Button>
                )}
              </div>
            )}
          </footer>
        </section>
      </div>
    </MotionConfig>
  );
}

// The first run's last beat: the mark with a check on it, the name, and one line. It is a moment, not a screen to act on,
// so the footer's button is its only control. The heading takes focus, so a screen reader reads the news first.
function DoneStep({ name, reduce }: { name: string; reduce: boolean }) {
  const t = useT();
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);
  const instant = { duration: 0 };
  return (
    <div className="flex h-full min-h-[280px] flex-col items-center justify-center pb-6 text-center">
      <motion.div initial={reduce ? false : { scale: 0.72, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={reduce ? instant : spring} className="relative">
        <Logo size={96} className="drop-shadow-[0_18px_26px_rgb(0_0_0/0.24)]" />
        <motion.span
          initial={reduce ? false : { scale: 0 }}
          animate={{ scale: 1 }}
          transition={reduce ? instant : { ...popSpring, delay: 0.22 }}
          className="metal absolute -end-1.5 -bottom-1 grid size-10 place-items-center rounded-full ring-4 ring-background"
        >
          <Check size={19} strokeWidth={2.4} aria-hidden />
        </motion.span>
      </motion.div>
      <motion.h1
        ref={ref}
        tabIndex={-1}
        initial={reduce ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reduce ? instant : { ...fade, delay: 0.32 }}
        className="mt-8 text-[28px] leading-[1.12] font-bold tracking-[-0.02em] outline-none md:text-[30px]"
      >
        {t("setup.done.title", { name })}
      </motion.h1>
      <motion.p
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reduce ? instant : { ...fade, delay: 0.42 }}
        className="mt-3 max-w-[30ch] text-[15px] leading-relaxed text-muted-foreground"
      >
        {t("setup.done.text")}
      </motion.p>
    </div>
  );
}

// ----- Steps -----

// One small button per screen, close together. The current one opens into a pill with its name, which rises into
// place as the pill widens; screens already done are filled with a tick and go back there when tapped; the ones
// still to come are quiet dots. The list keeps "Step 2 of 7" as its name for screen readers.
function Stepper({ step, onGo }: { step: number; onGo: (to: number) => void }) {
  const t = useT();
  const reduce = useReduceMotion();
  const move = reduce ? { duration: 0 } : spring;
  return (
    <ol role="list" aria-label={t("setup.progress", { step: step + 1, total: STEPS.length })} className="flex min-w-0 flex-1 items-center gap-1">
      {STEPS.map((s, i) => {
        const done = i < step;
        const current = i === step;
        const label = t(s.label);
        return (
          <li key={s.key} className={cn("flex", current ? "min-w-0" : "shrink-0")}>
            <motion.button
              type="button"
              aria-label={t(done ? "setup.stepper.done" : current ? "setup.stepper.current" : "setup.stepper.next", { step: label })}
              aria-current={current ? "step" : undefined}
              disabled={!done && !current}
              onClick={() => {
                if (done) onGo(i);
              }}
              initial={false}
              animate={{ width: current ? "auto" : 22 }}
              transition={move}
              className={cn(
                "hit-area relative flex h-[22px] max-w-full min-w-[22px] items-center justify-center rounded-full transition-[background-color,filter,opacity] duration-base",
                current && "metal cursor-default px-2.5",
                done && "metal hover:brightness-110",
                !done && !current && "pointer-events-none bg-foreground/[0.08]",
              )}
            >
              {/* The clip for the rising name sits inside the button, so the button's own touch area isn't clipped. */}
              <span className="relative flex h-full min-w-0 items-center justify-center overflow-hidden">
                <AnimatePresence initial={false} mode="popLayout">
                  {current ? (
                    <motion.span
                      key="label"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8, transition: fadeFast }}
                      transition={move}
                      className="block min-w-0 truncate text-[12px] leading-[18px] font-semibold"
                    >
                      {label}
                    </motion.span>
                  ) : done ? (
                    <motion.span key="done" initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, transition: fadeFast }} transition={popSpring} className="grid place-items-center">
                      <Check size={12} strokeWidth={3} aria-hidden />
                    </motion.span>
                  ) : (
                    <motion.span key="dot" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: fadeFast }} transition={fade} className="size-1.5 rounded-full bg-foreground/30" />
                  )}
                </AnimatePresence>
              </span>
            </motion.button>
          </li>
        );
      })}
    </ol>
  );
}

// A screen's heading, and under it one short line when the question needs one.
function StepHead({ title, focus, children }: { title: string; focus: boolean; children?: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  // When the screen changes, focus moves to its heading so a screen reader starts there.
  useEffect(() => {
    if (focus) ref.current?.focus({ preventScroll: true });
  }, [focus]);
  return (
    // On a short window (a phone turned sideways) the heading takes less room, so the question still fits above the fold.
    <div className="pt-7 pb-7 md:pt-9 [@media(max-height:560px)]:pt-3 [@media(max-height:560px)]:pb-4">
      <h1 ref={ref} tabIndex={-1} className="text-[28px] leading-[1.12] font-bold tracking-[-0.02em] outline-none md:text-[30px]">
        {title}
      </h1>
      {children && <p className="mt-2.5 max-w-[46ch] text-[15px] leading-relaxed text-muted-foreground [@media(max-height:560px)]:mt-1.5">{children}</p>}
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
            <motion.p key="error" id={id} role="alert" initial={{ opacity: 0, y: -3 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={fadeFast} className="flex items-start gap-1.5 text-[13px] leading-snug text-destructive">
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

// A one-line text field with its label inside, as on the name and about screens.
function TextField({ id, label, value, onChange, onEnter, max, invalid, describedBy, placeholder, autoComplete }: { id: string; label: string; value: string; onChange: (v: string) => void; onEnter: () => void; max: number; invalid?: boolean; describedBy?: string; placeholder?: string; autoComplete?: string }) {
  return (
    <div className="field flex flex-col gap-1 rounded-[20px] px-4 pt-3 pb-2.5" data-invalid={invalid ? "true" : undefined}>
      <label htmlFor={id} className={cn("text-[12px] font-medium", invalid ? "text-destructive" : "text-muted-foreground")}>
        {label}
      </label>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => enterKey(e, onEnter)}
        maxLength={max}
        placeholder={placeholder}
        autoComplete={autoComplete}
        dir="auto"
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className="bg-transparent text-[16px] leading-6 outline-none placeholder:text-muted-foreground"
      />
    </div>
  );
}

// ----- 1. Name (and a photo, which is optional) -----

function NameStep({ focus, name, nameMissing, tries, onName, onEnter }: { focus: boolean; name: string; nameMissing: boolean; tries: number; onName: (v: string) => void; onEnter: () => void }) {
  const { state, act, toast } = useApp();
  const t = useT();
  const field = useShake<HTMLDivElement>(tries);
  const showError = nameMissing && tries > 0;
  return (
    <>
      <StepHead title={t("setup.name.title")} focus={focus}>
        {t("setup.name.text")}
      </StepHead>
      {/* Portrait: the profile as it will show, the banner with the photo over its lower edge, then the name. A short
          window: the photo beside the name, and no banner. */}
      <div className="[@media(max-height:560px)]:grid [@media(max-height:560px)]:grid-cols-[auto_minmax(0,1fr)] [@media(max-height:560px)]:items-start [@media(max-height:560px)]:gap-x-5">
        <div className="flex flex-col items-center pb-7 [@media(max-height:560px)]:gap-2.5 [@media(max-height:560px)]:pb-0">
          <div className="w-full [@media(max-height:560px)]:hidden">
            <EditableBanner
              name={name.trim() || state.me.name}
              hue={state.me.hue}
              banner={state.me.banner}
              seal={!!state.me.sealed}
              onSave={(src) => {
                act({ type: "banner", src });
                toast(src ? t("settings.profile.bannerUpdated") : t("settings.profile.bannerRemoved"));
              }}
            />
          </div>
          <div className="relative z-10 -mt-12 flex flex-col items-center gap-2.5 [@media(max-height:560px)]:mt-0">
            <EditablePhoto
              name={name.trim() || state.me.name}
              hue={state.me.hue}
              photo={state.me.photo}
              size={96}
              canEdit
              subject="profile"
              seal={!!state.me.sealed}
              onSave={(src) => {
                act({ type: "photo", src });
                toast(src ? t("settings.account.photoUpdated") : t("settings.account.photoRemoved"));
              }}
            />
            <p className="text-[13px] text-muted-foreground">{state.me.photo ? t("setup.name.changePhoto") : t("setup.name.addPhoto")}</p>
          </div>
        </div>
        <div ref={field} className="min-w-0">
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
function ChatsStep({ focus, flow }: { focus: boolean; flow: ChatImport }) {
  const t = useT();
  const title = flow.phase === "done" ? "settings.import.done.title" : flow.phase === "saving" ? "setup.chats.saving" : "setup.chats.title";
  const idle = flow.phase === "idle" || flow.phase === "reading";
  return (
    <>
      <StepHead title={t(title)} focus={focus}>
        {idle ? t("setup.chats.text") : undefined}
      </StepHead>
      <ImportPanel flow={flow} heading={false} />
    </>
  );
}

// ----- 3. Alerts -----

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
  const { status, choice, anyOn, set, turnOn, retryClosed } = alerts;
  const asking = status.kind === "checking" || status.kind === "ready" || status.kind === "busy";
  const rows: { kind: AlertKind; icon: LucideIcon; text: string }[] = [
    { kind: "messages", icon: MessageCircle, text: t("setup.alerts.messages") },
    { kind: "calls", icon: Phone, text: t("setup.alerts.calls") },
    { kind: "reminders", icon: CalendarClock, text: t("setup.alerts.reminders") },
  ];
  return (
    <>
      <StepHead title={t("setup.alerts.title")} focus={focus}>
        {t("setup.alerts.text")}
      </StepHead>
      <ul role="list" aria-label={t("setup.alerts.list")} className="glass divide-y divide-foreground/[0.07] overflow-hidden rounded-[22px]">
        {rows.map((r) => (
          <AlertToggle key={r.kind} icon={r.icon} text={r.text} on={choice[r.kind]} onChange={(on) => set(r.kind, on)} />
        ))}
      </ul>
      {!anyOn && <p className="px-1 pt-3 text-[13px] leading-relaxed text-muted-foreground">{t("setup.alerts.noneOn")}</p>}

      <div className="pt-5" role="status" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={asking ? "asking" : status.kind} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: fadeFast }} transition={fade}>
            {asking && anyOn && <p className="px-1 text-[13px] leading-relaxed text-muted-foreground">{t("setup.alerts.browserAsks")}</p>}
            {status.kind === "on" && (
              <div className="glass rounded-[22px] p-4">
                <p className="flex items-center gap-2.5 text-[15.5px] font-semibold">
                  <span className="metal grid size-7 place-items-center rounded-full">
                    <Check size={15} strokeWidth={2.4} />
                  </span>
                  {t("setup.alerts.on")}
                </p>
                <ul role="list" className="mt-3 flex flex-col gap-2 ps-0.5 text-[14px]">
                  <AlertLine ok text={t("setup.alerts.openTab")} />
                  {status.closed === "on" && <AlertLine ok text={t("setup.alerts.closedOn")} />}
                  {status.closed === "unsupported" && <AlertLine text={t("setup.alerts.closedUnsupported")} />}
                  {(status.closed === "off" || status.closed === "failed") && (
                    <AlertLine
                      warn
                      text={status.closed === "failed" && status.reason ? (status.reason === "signIn" ? t("setup.alerts.closedSignIn") : t("setup.alerts.closedFailed")) : t("setup.alerts.closedNotYet")}
                    />
                  )}
                </ul>
                {(status.closed === "off" || status.closed === "failed") && (
                  <Button variant="glass" size="sm" className="mt-3.5" onClick={() => void retryClosed()}>
                    {status.closed === "failed" ? t("common.tryAgain") : t("setup.alerts.turnOnClosed")}
                  </Button>
                )}
                <p className="mt-3.5 text-[13px] leading-relaxed text-muted-foreground">{t("setup.alerts.choose")}</p>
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
        className="focus-inset flex w-full items-center gap-3.5 px-4 py-3.5 text-start transition-colors hover:bg-foreground/[0.03] active:bg-foreground/[0.05]"
      >
        <Icon size={22} strokeWidth={1.8} aria-hidden className={cn("shrink-0 transition-colors duration-base", on ? "text-(--metal-mid)" : "text-muted-foreground/60")} />
        <span className={cn("min-w-0 flex-1 text-[14.5px] leading-snug transition-colors duration-base", !on && "text-muted-foreground")}>{text}</span>
        <span aria-hidden className={cn("relative h-[30px] w-[50px] shrink-0 rounded-full transition-colors duration-slow", on ? "metal" : "bg-foreground/15 shadow-[inset_0_1px_2px_rgb(0_0_0/0.08)]")}>
          <span className={cn("absolute start-[3px] top-[3px] block h-6 w-6 rounded-full bg-white shadow-[0_2px_6px_rgb(0_0_0/0.25),0_0_0_0.5px_rgb(0_0_0/0.04)] transition-transform duration-slow ease-[cubic-bezier(0.22,1,0.36,1)]", on && "translate-x-5 rtl:-translate-x-5 dark:bg-(--metal-text)")} />
        </span>
      </button>
    </li>
  );
}

function AlertLine({ text, ok, warn }: { text: string; ok?: boolean; warn?: boolean }) {
  const Icon = ok ? Check : warn ? TriangleAlert : Minus;
  return (
    <li className="flex items-start gap-2.5">
      <Icon size={16} strokeWidth={2.1} className={cn("mt-0.5 shrink-0", ok ? "text-(--fresh-ink)" : "text-muted-foreground")} />
      <span className={ok ? "" : "text-muted-foreground"}>{text}</span>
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
