"use client";

import { useRouter } from "next/navigation";
import { AnimatePresence, MotionConfig, motion, type Variants } from "motion/react";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ArrowLeft, Bell, BellOff, CalendarClock, Check, CircleAlert, MessageCircle, Minus, Phone, TriangleAlert, X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Settings, Visibility } from "@/lib/types";
import type { MeetProfile } from "@/lib/meet";
import { useApp } from "./provider";
import { enablePush, pushState, pushSupported, type PushProblem } from "./push";
import { Avatar, Button, CharCount, DUR, EASE, fade, fadeFast, IconButton, nearLimit, popSpring, Segmented, spring, usePrefersReducedMotion, useReduceMotion, useShake, Tick } from "./ui";
import { EditableBanner, EditablePhoto } from "./profile-photo";
import { AreaEditor, Chip, InterestsEditor, LanguagesEditor, PartLabel, VisibilityChoice } from "./meet-editors";
import { useI18n, useT } from "./i18n";
import { ImportPanel, useChatImport, type ChatImport } from "./import-chats";
import type { Key, Translate } from "@/lib/i18n";

// The first-run setup: one question a screen, then a finish screen. Next saves what changed on that screen, Skip
// leaves it as it was, and Back keeps the edits on screen without saving them. The photo and alerts act at once,
// as their buttons say. Theme and text size aren't asked here; they're in Settings.

const STEPS = [
  { key: "name", label: "setup.step.name" },
  { key: "about", label: "setup.step.about" },
  { key: "chats", label: "setup.step.chats" },
  { key: "speak", label: "setup.step.speak" },
  { key: "interests", label: "setup.step.interests" },
  { key: "nearby", label: "setup.step.nearby" },
  { key: "privacy", label: "setup.step.privacy" },
  { key: "alerts", label: "setup.step.alerts" },
] as const satisfies readonly { key: string; label: Key }[];
type StepKey = (typeof STEPS)[number]["key"];

// The part of the Meet people profile each step saves, so a step saves only what's on its screen.
const MEET_KEYS: Partial<Record<StepKey, (keyof MeetProfile)[]>> = {
  speak: ["languages"],
  interests: ["interests"],
  nearby: ["area", "visibility"],
};

const NAME_MAX = 40;
const ABOUT_MAX = 139;

type PrivacyKey = "lastSeen" | "photoVisibility" | "aboutVisibility" | "readReceipts";
type PrivacyEdit = Partial<Pick<Settings, PrivacyKey>>;
type ProfileEdit = { name?: string; about?: string };
type StepProps = { focus: boolean; value: MeetProfile; onChange: (patch: Partial<MeetProfile>) => void };

function visibilityOptions(t: Translate): { value: Visibility; label: string }[] {
  return [
    { value: "everyone", label: t("settings.visibility.everyone") },
    { value: "contacts", label: t("settings.visibility.contacts") },
    { value: "nobody", label: t("settings.visibility.nobody") },
  ];
}

// Ready-made about lines, written in the person's language.
const ABOUT_IDEAS: Key[] = ["setup.profile.idea.available", "setup.profile.idea.busy", "setup.profile.idea.atWork", "setup.profile.idea.cantTalk"];

// Only a path inside Parley, never another site.
function landing(next: string | null) {
  return next && /^\/(?!\/)[A-Za-z0-9_\-/]*$/.test(next) && !next.startsWith("/setup") ? next : "/chats";
}

// The part of an edit that differs from what is saved, or null when nothing does.
function changes<T extends object>(edit: Partial<T>, saved: T): Partial<T> | null {
  const out: Partial<T> = {};
  for (const key of Object.keys(edit) as (keyof T)[]) {
    if (edit[key] !== undefined && edit[key] !== saved[key]) out[key] = edit[key];
  }
  return Object.keys(out).length ? out : null;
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
  const reduce = state.settings.reduceMotion || deviceReduce;
  // Fixed when the page opens: finishing the first run turns the account to "done" before leaving.
  const [firstRun] = useState(() => state.onboarding === "pending");
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [moved, setMoved] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [finished, setFinished] = useState(false);
  // Counts the presses of Next on the name screen while it's empty, so the field shakes each time.
  const [nameTries, setNameTries] = useState(0);
  const [profile, setProfile] = useState<ProfileEdit>({});
  const [privacy, setPrivacy] = useState<PrivacyEdit>({});
  const [meetEdit, setMeetEdit] = useState<Partial<MeetProfile>>({});
  const scroller = useRef<HTMLDivElement>(null);

  const key = STEPS[step].key;
  const last = step === STEPS.length - 1;
  const alerts = useAlerts(key === "alerts" && !finished);
  const imports = useChatImport();
  // While a file is being read or saved on the chats screen, Next and Skip wait for it.
  const importBusy = key === "chats" && (imports.phase === "reading" || imports.phase === "saving");
  // On the alerts screen, until the browser has been asked, the main button asks it.
  const asking = key === "alerts" && (alerts.status.kind === "checking" || alerts.status.kind === "ready" || alerts.status.kind === "busy");
  const name = profile.name ?? state.me.name;
  const about = profile.about ?? state.me.about;
  const nameMissing = !name.trim();
  const shownPrivacy = { ...state.settings, ...privacy };
  const shownMeet: MeetProfile = { ...state.meet, ...meetEdit };
  const editMeet = (patch: Partial<MeetProfile>) => setMeetEdit((m) => ({ ...m, ...patch }));
  const slide = reduce ? 0 : textDir === "rtl" ? -dir : dir;

  const go = (to: number) => {
    setDir(to > step ? 1 : -1);
    setMoved(true);
    setStep(to);
    scroller.current?.scrollTo({ top: 0 });
  };

  const clearMeet = (keys: (keyof MeetProfile)[]) =>
    setMeetEdit((m) => {
      const rest: Partial<MeetProfile> = { ...m };
      for (const k of keys) delete rest[k];
      return rest;
    });

  // Saves the Meet people fields on this screen that were changed, and nothing else.
  const saveMeet = (keys: (keyof MeetProfile)[]) => {
    const picked: Partial<MeetProfile> = {};
    for (const k of keys) Object.assign(picked, { [k]: meetEdit[k] });
    const patch = changes<MeetProfile>(picked, state.meet);
    if (patch) act({ type: "meet", patch });
    clearMeet(keys);
  };

  // Saves what the person changed on this screen, and nothing else.
  const save = () => {
    if (key === "name" || key === "about") {
      const n = name.trim();
      const a = about.trim();
      if (n !== state.me.name || a !== state.me.about) act({ type: "profile", name: n, about: a });
      setProfile({});
    } else if (key === "privacy") {
      const patch = changes<Pick<Settings, PrivacyKey>>(privacy, state.settings);
      if (patch) act({ type: "settings", patch });
      setPrivacy({});
    } else {
      saveMeet(MEET_KEYS[key] ?? []);
    }
  };

  const discard = () => {
    if (key === "name" || key === "about") setProfile({});
    else if (key === "privacy") setPrivacy({});
    else if (key === "chats") imports.reset();
    else clearMeet(MEET_KEYS[key] ?? []);
  };

  // Skipping the first screen ("Skip setup") leaves the whole setup. Everything is saved before the next page
  // loads, so a reload there can't bring the setup back.
  const leave = async () => {
    if (leaving) return;
    setLeaving(true);
    if (firstRun) act({ type: "onboarded" });
    await flush();
    router.replace(landing(next));
  };

  // The last screen's Finish (or Not now) saves, marks a first run as done, and shows the finish screen. Its
  // button is what leaves.
  const finish = async () => {
    if (leaving) return;
    setLeaving(true);
    if (firstRun) act({ type: "onboarded" });
    await flush();
    setLeaving(false);
    setMoved(true);
    setDir(1);
    setFinished(true);
    scroller.current?.scrollTo({ top: 0 });
  };

  const onNext = () => {
    if (leaving) return;
    if (key === "name" && nameMissing) {
      setNameTries((n) => n + 1);
      return;
    }
    save();
    if (last) void finish();
    else go(step + 1);
  };

  const onSkip = () => {
    if (leaving) return;
    discard();
    if (step === 0) void leave();
    else if (last) void finish();
    else go(step + 1);
  };

  const body: Record<StepKey, ReactNode> = {
    name: (
      <NameStep
        focus={moved}
        name={name}
        nameMissing={nameMissing}
        tries={nameTries}
        onName={(v) => setProfile((p) => ({ ...p, name: v }))}
        onEnter={onNext}
      />
    ),
    about: <AboutStep focus={moved} about={about} onAbout={(v) => setProfile((p) => ({ ...p, about: v }))} onEnter={onNext} />,
    chats: <ChatsStep focus={moved} flow={imports} />,
    speak: <SpeakStep focus={moved} value={shownMeet} onChange={editMeet} />,
    interests: <InterestsStep focus={moved} value={shownMeet} onChange={editMeet} />,
    nearby: <NearbyStep focus={moved} value={shownMeet} onChange={editMeet} />,
    privacy: <PrivacyStep focus={moved} value={shownPrivacy} onChange={(patch) => setPrivacy((p) => ({ ...p, ...patch }))} />,
    alerts: <AlertsStep focus={moved} alerts={alerts} />,
  };

  const primary = asking ? (
    <Button onClick={() => void alerts.turnOn()} disabled={alerts.status.kind !== "ready" || leaving} className="w-full md:order-last md:w-auto md:min-w-[112px]">
      <Bell size={17} strokeWidth={1.9} aria-hidden />
      {alerts.status.kind === "busy" ? t("setup.alerts.turningOn") : t("setup.alerts.turnOn")}
    </Button>
  ) : key === "chats" && imports.phase === "review" ? (
    // The file's chats are chosen; this brings them in, and the footer's Next waits until then.
    <Button onClick={() => void imports.save()} disabled={!imports.ready || leaving} className="w-full md:order-last md:w-auto md:min-w-[112px]">
      {imports.chosen > 0 ? t("settings.import.review.import", { count: imports.chosen }) : t("settings.import.review.none")}
    </Button>
  ) : (
    <Button onClick={onNext} disabled={leaving || importBusy} className="w-full md:order-last md:w-auto md:min-w-[112px]">
      {last ? t("setup.finish") : t("common.next")}
    </Button>
  );

  return (
    // Motion follows the device's reduced-motion setting, and the app's own Reduce motion switch.
    <MotionConfig reducedMotion={state.settings.reduceMotion ? "always" : "user"}>
      <div className="flex min-h-0 flex-1 justify-center md:items-center md:p-6">
        <section
          aria-label={firstRun ? t("setup.label") : t("setup.labelAgain")}
          className="flex min-h-0 w-full flex-1 flex-col md:glass-strong md:h-[min(800px,calc(100dvh-48px))] md:max-w-[600px] md:flex-none md:rounded-[32px]"
        >
          <header className="flex min-h-[calc(env(safe-area-inset-top)+48px)] items-center gap-3 px-5 pt-[calc(env(safe-area-inset-top)+14px)] md:min-h-0 md:px-9 md:pt-8">
            {!finished && <Stepper step={step} onGo={go} />}
            {!firstRun && !finished && <IconButton label={t("setup.close")} icon={X} tone="ghost" size="sm" className="-me-1.5 ms-auto" onClick={() => router.push("/settings/help")} />}
          </header>

          {/* The screen scrolls between the steps and the buttons, fading out at both edges. Its side padding leaves
              room for a focused field's halo. */}
          <div
            ref={scroller}
            className="relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-5 pb-8 [mask-image:linear-gradient(to_bottom,transparent,#000_14px,#000_calc(100%-32px),transparent)] md:px-9"
          >
            <AnimatePresence mode="popLayout" initial={false} custom={slide}>
              <motion.div key={finished ? "done" : key} custom={slide} variants={SCREEN} initial="enter" animate="center" exit="exit">
                {finished ? <DoneStep focus={moved} /> : body[key]}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* On a phone the main button runs the width of the screen with Back and Skip under it; on a computer they
              share one row, the main button at the end. */}
          <footer className="flex flex-col gap-1 px-5 pt-2 pb-[max(12px,env(safe-area-inset-bottom))] md:flex-row md:items-center md:gap-2 md:px-9 md:pb-8">
            {finished ? (
              <Button className="w-full" onClick={() => router.replace(landing(next))}>
                <MessageCircle size={17} strokeWidth={1.9} aria-hidden />
                {t("setup.done.open")}
              </Button>
            ) : (
              <>
                {primary}
                <div className="flex min-h-11 items-center gap-2 md:contents">
                  {step > 0 && (
                    <Button variant="ghost" onClick={() => go(step - 1)} disabled={leaving} className="-ms-2 ps-3 md:glass md:ms-0 md:ps-4">
                      <ArrowLeft size={17} strokeWidth={1.9} aria-hidden className="rtl:-scale-x-100" /> {t("common.back")}
                    </Button>
                  )}
                  <span className="flex-1" />
                  {(!last || asking) && (
                    <Button variant="ghost" onClick={onSkip} disabled={leaving || importBusy} className="-me-2 md:me-0">
                      {step === 0 ? t("setup.skipSetup") : asking ? t("setup.alerts.notNow") : t("common.skip")}
                    </Button>
                  )}
                </div>
              </>
            )}
          </footer>
        </section>
      </div>
    </MotionConfig>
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

// One part of a screen under its own small heading, spaced the same on every screen.
function Part({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="pt-7">
      <PartLabel id={id}>{title}</PartLabel>
      {children}
    </section>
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

// ----- 2. About -----

function AboutStep({ focus, about, onAbout, onEnter }: { focus: boolean; about: string; onAbout: (v: string) => void; onEnter: () => void }) {
  const t = useT();
  return (
    <>
      <StepHead title={t("setup.about.title")} focus={focus}>
        {t("setup.about.text")}
      </StepHead>
      <TextField id="setup-about" label={t("settings.account.about")} value={about} onChange={onAbout} onEnter={onEnter} max={ABOUT_MAX} placeholder={t("setup.profile.aboutPlaceholder")} />
      <FieldNote value={about} max={ABOUT_MAX} />
      <div role="group" aria-label={t("setup.profile.ideas")} className="flex flex-wrap gap-2 pt-5">
        {ABOUT_IDEAS.map((ideaKey) => {
          const idea = t(ideaKey);
          const on = about.trim() === idea;
          return (
            <Chip key={ideaKey} selected={on} onClick={() => onAbout(on ? "" : idea)} className="h-10 px-4">
              <Tick on={on} size={15} strokeWidth={2.4} className="-ms-0.5" />
              {idea}
            </Chip>
          );
        })}
      </div>
    </>
  );
}

// ----- 3, 4 and 5. Meet people: languages, interests, and where you are -----

function SpeakStep({ focus, value, onChange }: StepProps) {
  const t = useT();
  return (
    <>
      <StepHead title={t("meet.speak.title")} focus={focus}>
        {t("meet.speak.text")}
      </StepHead>
      <LanguagesEditor value={value.languages} onChange={(languages) => onChange({ languages })} />
    </>
  );
}

function InterestsStep({ focus, value, onChange }: StepProps) {
  const t = useT();
  return (
    <>
      <StepHead title={t("meet.speak.interests.title")} focus={focus} />
      <InterestsEditor value={value.interests} onChange={(interests) => onChange({ interests })} />
    </>
  );
}

// The place and how far to look, then who can find you. What Parley keeps is said once, under the heading; the
// rest of it is in Settings → Meet people.
function NearbyStep({ focus, value, onChange }: StepProps) {
  const t = useT();
  return (
    <>
      <StepHead title={t("meet.nearby.title")} focus={focus}>
        {t("meet.nearby.text")}
      </StepHead>
      <AreaEditor value={value.area} onChange={(area) => onChange({ area })} />
      <Part title={t("meet.visibility.label")}>
        <VisibilityChoice id="meet-visibility" value={value.visibility} onChange={(visibility) => onChange({ visibility })} />
      </Part>
    </>
  );
}

// ----- 3. Chats (optional): bring in a WhatsApp or Telegram export -----

// The heading follows the import's own step; the picker, the review and the progress are in ImportPanel. Skipping
// the screen keeps nothing from it.
function ChatsStep({ focus, flow }: { focus: boolean; flow: ChatImport }) {
  const t = useT();
  const title =
    flow.phase === "done" ? "settings.import.done.title" : flow.phase === "review" || flow.phase === "saving" ? "settings.import.review.title" : "setup.chats.title";
  const idle = flow.phase === "idle" || flow.phase === "reading";
  return (
    <>
      <StepHead title={t(title)} focus={focus}>
        {idle ? t("setup.chats.text") : undefined}
      </StepHead>
      <ImportPanel flow={flow} inline={false} heading={false} />
    </>
  );
}

// ----- 6. Privacy -----

function PrivacyStep({ focus, value, onChange }: { focus: boolean; value: Settings; onChange: (patch: Partial<Pick<Settings, PrivacyKey>>) => void }) {
  const t = useT();
  const pickers: { id: string; key: "lastSeen" | "photoVisibility" | "aboutVisibility"; label: string; question: string }[] = [
    { id: "setup-ls", key: "lastSeen", label: t("settings.privacy.lastSeen"), question: t("settings.privacy.lastSeenQuestion") },
    { id: "setup-pp", key: "photoVisibility", label: t("settings.privacy.photo"), question: t("settings.privacy.photoQuestion") },
    { id: "setup-ab", key: "aboutVisibility", label: t("settings.privacy.about"), question: t("settings.privacy.aboutQuestion") },
  ];
  return (
    <>
      <StepHead title={t("setup.privacy.title")} focus={focus} />
      <div className="flex flex-col gap-6">
        {pickers.map((p) => (
          <div key={p.id}>
            <PartLabel>{p.label}</PartLabel>
            <Segmented id={p.id} label={p.question} options={visibilityOptions(t)} value={value[p.key]} onChange={(v) => onChange({ [p.key]: v })} />
          </div>
        ))}
        <SeenAs value={value} />
      </div>
    </>
  );
}

// How the person shows up to a contact and to anyone else, with the choices on screen.
function SeenAs({ value }: { value: Settings }) {
  const { state } = useApp();
  const t = useT();
  // `id` is a fixed hook for tests (data-seen-as); `who` is what the person reads.
  const views = [
    { id: "Your contacts see", who: t("setup.seenAs.contacts"), allow: (v: Visibility) => v !== "nobody" },
    { id: "Everyone else sees", who: t("setup.seenAs.others"), allow: (v: Visibility) => v === "everyone" },
  ];
  return (
    <section aria-label={t("setup.seenAs.title")} className="pt-1">
      <PartLabel>{t("setup.seenAs.title")}</PartLabel>
      <div className="glass divide-y divide-foreground/[0.07] overflow-hidden rounded-[22px]">
        {views.map((v) => {
          const photo = v.allow(value.photoVisibility) ? state.me.photo : "";
          const about = v.allow(value.aboutVisibility) ? state.me.about : "";
          const seen = v.allow(value.lastSeen);
          return (
            <div key={v.id} className="flex items-center gap-3 px-4 py-3" data-seen-as={v.id}>
              <Avatar name={state.me.name} hue={state.me.hue} photo={photo} size={42} online={seen} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-medium">{state.me.name}</span>
                <span className="block truncate text-[13px] text-muted-foreground">{[seen ? t("common.presence.online") : "", about].filter(Boolean).join(" · ") || " "}</span>
              </span>
              <span className="shrink-0 text-[12px] text-muted-foreground">{v.who}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

// ----- 7. Alerts -----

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
  if (Notification.permission !== "granted" || !(n.messages && n.groups && n.calls)) return { kind: "ready" };
  if (!pushSupported()) return { kind: "on", closed: "unsupported" };
  return { kind: "on", closed: (await pushState()) === "on" ? "on" : "off" };
}

type Alerts = ReturnType<typeof useAlerts>;

// Where alerts stand, read once the alerts screen is reached. It lives with the setup rather than the screen, so
// the footer's Get alerts button can ask the browser, and Back and forth keeps the answer.
function useAlerts(active: boolean) {
  const { state, act } = useApp();
  const [status, setStatus] = useState<AlertStatus>({ kind: "checking" });
  const [initial] = useState(() => state.settings.notifications);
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

  // Asks the browser, then turns on alerts for messages, groups and calls. Alerts while Parley is
  // closed need Web Push; without it, alerts still show while Parley is open in another tab.
  const turnOn = async () => {
    setStatus({ kind: "busy" });
    let problem: PushProblem | null = null;
    if (pushSupported()) problem = await enablePush();
    else await Notification.requestPermission().catch(() => "default");
    const permission = Notification.permission;
    if (permission !== "granted") return setStatus({ kind: permission === "denied" ? "denied" : "dismissed" });
    const n = state.settings.notifications;
    if (!(n.messages && n.groups && n.calls)) act({ type: "settings", patch: { notifications: { ...n, messages: true, groups: true, calls: true } } });
    setStatus({ kind: "on", closed: !pushSupported() ? "unsupported" : problem ? "failed" : "on", reason: problem ?? undefined });
  };

  const retryClosed = async () => {
    setStatus({ kind: "on", closed: "off" });
    const problem = await enablePush();
    setStatus({ kind: "on", closed: problem ? "failed" : "on", reason: problem ?? undefined });
  };

  return { status, turnOn, retryClosed };
}

// What alerts are for, then where they stand. The footer's main button asks the browser (Get alerts), and once
// it has answered, finishes.
function AlertsStep({ focus, alerts }: { focus: boolean; alerts: Alerts }) {
  const t = useT();
  const { status, turnOn, retryClosed } = alerts;
  const asking = status.kind === "checking" || status.kind === "ready" || status.kind === "busy";
  return (
    <>
      <StepHead title={t("setup.alerts.title")} focus={focus}>
        {t("setup.alerts.text")}
      </StepHead>
      <ul role="list" aria-label={t("setup.alerts.list")} className="glass divide-y divide-foreground/[0.07] overflow-hidden rounded-[22px]">
        {[
          { icon: MessageCircle, text: t("setup.alerts.messages") },
          { icon: Phone, text: t("setup.alerts.calls") },
          { icon: CalendarClock, text: t("setup.alerts.reminders") },
        ].map((r) => (
          <li key={r.text} className="flex items-center gap-3.5 px-4 py-3">
            <span className="metal grid size-9 shrink-0 place-items-center rounded-[11px]">
              <r.icon size={18} strokeWidth={1.8} />
            </span>
            <span className="text-[14.5px]">{r.text}</span>
          </li>
        ))}
      </ul>

      <div className="pt-5" role="status" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={asking ? "asking" : status.kind} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: fadeFast }} transition={fade}>
            {asking && <p className="px-1 text-[13px] leading-relaxed text-muted-foreground">{t("setup.alerts.browserAsks")}</p>}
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

// ----- Finish -----

// The last screen: a check that draws itself on a metal disc, then what's true now. Its button (Open chats) is in
// the footer, where every other screen's main button is.
function DoneStep({ focus }: { focus: boolean }) {
  const t = useT();
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (focus) ref.current?.focus({ preventScroll: true });
  }, [focus]);
  return (
    <div className="flex flex-col items-center pt-12 pb-4 text-center md:pt-16">
      <motion.span initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={popSpring} className="metal grid size-20 place-items-center rounded-full shadow-[0_22px_40px_-18px_rgb(0_0_0/0.5)]">
        <svg viewBox="0 0 24 24" width={36} height={36} fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <motion.path d="M5.5 12.8 10 17.2 18.5 8" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.22, duration: DUR.slow * 1.4, ease: EASE }} />
        </svg>
      </motion.span>
      <h1 ref={ref} tabIndex={-1} className="mt-7 text-[28px] leading-[1.12] font-bold tracking-[-0.02em] outline-none md:text-[30px]">
        {t("setup.allSet")}
      </h1>
      <p className="mt-2.5 max-w-[40ch] text-[15px] leading-relaxed text-muted-foreground">{t("setup.done.text")}</p>
    </div>
  );
}
