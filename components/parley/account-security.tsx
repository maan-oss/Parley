"use client";

import { StepScene, type SceneName } from "./step-scene";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { Check, Copy, ExternalLink, Fingerprint, KeyRound, LifeBuoy, LockKeyhole, ShieldCheck, type LucideIcon } from "lucide-react";
import { browserSupportsWebAuthn, startRegistration } from "@simplewebauthn/browser";
import { confirmTwoStep, disableTwoStep, getDevices, passkeyRegisterFinish, passkeyRegisterOptions, passkeyRemove, passkeysList, regenerateRecoveryCode, securityStatus, setupTwoStep } from "@/app/actions";
import type { PasskeyInfo } from "@/lib/server/passkeys";
import { answered, failure, type Failure } from "@/lib/i18n/errors";
import { copyToClipboard } from "@/lib/clipboard";
import { rememberAccountRows } from "@/lib/viewport";
import { cn } from "@/lib/cn";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { deviceName } from "./device-name";
import { QrPlate } from "./qr-plate";
import { Unfold, Button, ConfirmSheet, FloatField, Sheet, Spinner, StepDots, spring, useIsDesktop, useReduceMotion, Skeleton } from "./ui";

// Two-step verification, passkeys and the recovery code. Each is a row on Settings → Account that opens its own sheet, where
// it is set up or changed, and the security check-up on Settings → Safety opens the same sheets in place, so setting one up
// never sends anyone to another page.

const noopSubscribe = () => () => {};

// Whether two-step is on and how many passkeys there are, asked of the server once a screen that shows them opens.
// `refresh` asks again after a sheet changed one.
// What the server last said, so a page opened again draws its rows at once, as they were, while it asks again.
// Kept for the account it was for: another account on this device starts blank.
let lastSecurity: { who: string; twoStep: boolean | null; passkeys: PasskeyInfo[] | null } = { who: "", twoStep: null, passkeys: null };

export function useSecurityStatus() {
  const who = useApp().state.me.id;
  const [twoStep, setTwoStepState] = useState<boolean | null>(() => (lastSecurity.who === who ? lastSecurity.twoStep : null));
  const [passkeys, setPasskeysState] = useState<PasskeyInfo[] | null>(() => (lastSecurity.who === who ? lastSecurity.passkeys : null));
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let alive = true;
    // Both answers land together, so the rows that wait on them fill in at once rather than one after the other.
    void Promise.all([securityStatus().catch(() => null), passkeysList().catch(() => null)]).then(([a, b]) => {
      if (!alive) return;
      if (a) {
        setTwoStepState(a.twoStep);
        lastSecurity = { ...(lastSecurity.who === who ? lastSecurity : { who, passkeys: null }), twoStep: a.twoStep };
        rememberAccountRows({ twoStep: a.twoStep });
      }
      if (b) {
        setPasskeysState(b.passkeys);
        lastSecurity = { ...(lastSecurity.who === who ? lastSecurity : { who, twoStep: null }), passkeys: b.passkeys };
        rememberAccountRows({ passkeys: b.passkeys.length });
      }
    });
    return () => {
      alive = false;
    };
  }, [tick, who]);
  const setTwoStep = (v: boolean | null) => {
    lastSecurity = { ...(lastSecurity.who === who ? lastSecurity : { who, passkeys: null }), twoStep: v };
    setTwoStepState(v);
  };
  const setPasskeys = (v: PasskeyInfo[] | null) => {
    lastSecurity = { ...(lastSecurity.who === who ? lastSecurity : { who, twoStep: null }), passkeys: v };
    setPasskeysState(v);
  };
  return { twoStep, setTwoStep, passkeys, setPasskeys, refresh: () => setTick((n) => n + 1) };
}

// A short action at a row's end ("Set up"), the size the check-up's are.
export function RowPill({ children, onClick, label }: { children: ReactNode; onClick: () => void; label?: string }) {
  return (
    <Button variant="glass" size="sm" className="h-8 shrink-0 px-3.5 text-[13px]" aria-label={label} onClick={onClick}>
      {children}
    </Button>
  );
}

// The head of each sheet: what it is for, under its mark.
function SheetIntro({ icon: Icon, art, text }: { icon?: LucideIcon; art?: SceneName; text: string }) {
  return (
    <div className="flex flex-col items-center gap-3 px-3 pb-1 text-center">
      {art ? (
        <span className="size-[132px]">
          <StepScene name={art} />
        </span>
      ) : (
        Icon && (
          <span className="metal grid size-14 place-items-center rounded-[18px]">
            <Icon size={26} strokeWidth={1.7} aria-hidden />
          </span>
        )
      )}
      <p className="max-w-[340px] text-[14.5px] leading-relaxed text-muted-foreground">{text}</p>
    </div>
  );
}

function ErrorLine({ text }: { text: string | null }) {
  return (
    <AnimatePresence initial={false}>
      {text && (
        <Unfold as="p" key="error" role="alert" className="overflow-hidden px-1 text-[13.5px] text-(--danger)">
          {text}
        </Unfold>
      )}
    </AnimatePresence>
  );
}

// A copy button that ticks once the copy is done.
function CopyButton({ text, idle, done, className }: { text: string; idle: string; done: string; className?: string }) {
  const { t } = useI18n();
  const { toast } = useApp();
  const [ticked, setTicked] = useState(false);
  useEffect(() => {
    if (!ticked) return;
    const id = window.setTimeout(() => setTicked(false), 1600);
    return () => window.clearTimeout(id);
  }, [ticked]);
  return (
    <Button
      variant="glass"
      size="sm"
      aria-live="polite"
      className={cn("h-9 shrink-0 gap-1.5 px-3.5 text-[13.5px]", className)}
      onClick={() =>
        void copyToClipboard(text).then((ok) => {
          if (ok) setTicked(true);
          else toast(t("common.copyFailed"));
        })
      }
    >
      <motion.span key={ticked ? "done" : "idle"} initial={{ opacity: 0, transform: "scale(0.6)" }} animate={{ opacity: 1, transform: "scale(1)" }} transition={spring} className="inline-flex">
        {ticked ? <Check size={15} strokeWidth={2.4} aria-hidden /> : <Copy size={15} strokeWidth={1.9} aria-hidden />}
      </motion.span>
      {ticked ? done : idle}
    </Button>
  );
}

// ----- Two-step verification -----

// A step's page sliding across, as the Meet set-up's do (meet-setup.tsx).
const PAGE = { type: "tween", duration: 0.36, ease: [0.32, 0.72, 0, 1] } as const;

// Off: opening it walks through turning it on, a page at a time. On: turning it off asks for the password. Which of the two
// it is gets settled as the sheet opens, so the page that says it is now on stays put rather than becoming the form that
// turns it off.
export function TwoStepSheet({ open, onClose, on, onChanged }: { open: boolean; onClose: () => void; on: boolean | null; onChanged: (on: boolean) => void }) {
  const { t } = useI18n();
  const [turningOff, setTurningOff] = useState(!!on);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setTurningOff(!!on);
  }
  if (!turningOff) return <TwoStepSetup open={open} onClose={onClose} onChanged={onChanged} />;
  return (
    <Sheet open={open} onClose={onClose} title={t("settings.twoStep.title")}>
      <div className="flex flex-col gap-4 px-5 pt-1 pb-6">
        <TwoStepOff onClose={onClose} onChanged={onChanged} />
      </div>
    </Sheet>
  );
}

// Turning it on, in three pages and an end, as a phone's own set-up goes: what it does; the key, to scan (on a computer) or
// open in the authenticator app (on a phone), with the key itself to copy; the six digits the app then shows; and a page
// saying it's on. Back and Next stay at the foot the whole way, and the sheet keeps one size from the first page to the last.
function TwoStepSetup({ open, onClose, onChanged }: { open: boolean; onClose: () => void; onChanged: (on: boolean) => void }) {
  const { t, dir, errorText } = useI18n();
  const desktop = useIsDesktop();
  const reduce = useReduceMotion();
  const [step, setStep] = useState(0);
  const [way, setWay] = useState<1 | -1>(1);
  const [setup, setSetup] = useState<{ secret: string; uri: string } | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Parameters<typeof errorText>[0] | null>(null);
  const codeRef = useRef<HTMLInputElement>(null);

  // Each opening starts again from the first page with a new key, made as the sheet opens so it's there by the second.
  const [wasOpen, setWasOpen] = useState(false);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setStep(0);
      setWay(1);
      setSetup(null);
      setCode("");
      setError(null);
    }
  }
  useEffect(() => {
    if (!open) return;
    let alive = true;
    void answered(() => setupTwoStep()).then((res) => {
      if (!alive) return;
      if (!res.ok) return setError(res);
      setSetup({ secret: res.secret, uri: res.uri });
    });
    return () => {
      alive = false;
    };
  }, [open]);

  const go = (to: number) => {
    setWay(to > step ? 1 : -1);
    setStep(to);
    setError(null);
  };
  const digits = code.replace(/\s/g, "");
  const confirm = async (e?: FormEvent) => {
    e?.preventDefault();
    if (digits.length < 6 || busy) return;
    setBusy(true);
    setError(null);
    const res = await answered(() => confirmTwoStep(digits));
    setBusy(false);
    if (!res.ok) return setError(res);
    onChanged(true);
    go(3);
  };

  const sign = (dir === "rtl" ? -1 : 1) * way;
  const done = step === 3;
  const primary =
    step === 0 ? (
      <Button className="min-w-0 flex-1" onClick={() => go(1)}>
        {t("common.next")}
      </Button>
    ) : step === 1 ? (
      <Button className="min-w-0 flex-1" disabled={!setup} onClick={() => go(2)}>
        {t("common.next")}
      </Button>
    ) : step === 2 ? (
      <Button type="submit" form="two-step-code" className="min-w-0 flex-1" disabled={digits.length < 6 || busy}>
        {busy ? <Spinner size={16} /> : t("settings.twoStep.turnOn")}
      </Button>
    ) : (
      <Button className="min-w-0 flex-1" onClick={onClose}>
        {t("common.done")}
      </Button>
    );

  const pages = [
    <div key="about" className="flex flex-col items-center gap-4 text-center">
      <span className="size-[148px]">
        <StepScene name="shield" />
      </span>
      <p className="max-w-[320px] text-[16px] leading-relaxed text-muted-foreground">{t("settings.twoStep.about")}</p>
    </div>,
    <div key="key" className="flex flex-col items-center gap-4">
      {setup ? (
        <>
          {desktop ? (
            <>
              <div className="w-[168px] overflow-hidden rounded-[16px]">
                <QrPlate value={setup.uri} label={t("settings.twoStep.title")} />
              </div>
              <p className="max-w-[300px] text-center text-[14px] leading-snug text-muted-foreground">{t("settings.twoStep.scan")}</p>
            </>
          ) : (
            <>
              <p className="max-w-[300px] text-center text-[15px] leading-snug text-muted-foreground">{t("settings.twoStep.setupText")}</p>
              <a href={setup.uri} className="metal-sheen metal-hover inline-flex h-12 w-full items-center justify-center gap-2 rounded-full px-5 text-[15.5px] font-semibold">
                <ExternalLink size={17} strokeWidth={2} aria-hidden />
                {t("settings.twoStep.openApp")}
              </a>
            </>
          )}
          <div className="glass flex w-full items-center gap-2 rounded-2xl py-1.5 ps-3.5 pe-1.5">
            <code dir="ltr" className="min-w-0 flex-1 truncate font-mono text-[13.5px] tracking-wider select-all">
              {setup.secret}
            </code>
            <CopyButton text={setup.secret} idle={t("common.copy")} done={t("common.copied")} />
          </div>
        </>
      ) : (
        <div className="grid h-[120px]">{!error && <Skeleton kind="lines" count={4} />}</div>
      )}
      <div className="w-full">
        <ErrorLine text={error && errorText(error)} />
      </div>
    </div>,
    <form key="code" id="two-step-code" onSubmit={confirm} className="flex flex-col gap-4">
      <label htmlFor="two-step-code-field" className="text-center text-[20px] leading-tight font-bold tracking-[-0.012em]">
        {t("settings.twoStep.codeLabel")}
      </label>
      <input
        ref={codeRef}
        id="two-step-code-field"
        inputMode="numeric"
        autoComplete="one-time-code"
        dir="ltr"
        value={code}
        onChange={(e) => {
          setCode(e.target.value.replace(/[^\d\s]/g, "").slice(0, 8));
          setError(null);
        }}
        placeholder={t("settings.twoStep.codePlaceholder")}
        aria-label={t("settings.twoStep.codeLabel")}
        className="field h-14 rounded-2xl px-4 text-center font-mono text-[22px] tracking-[0.35em] outline-none placeholder:font-sans placeholder:text-[15.5px] placeholder:tracking-normal placeholder:text-muted-foreground"
      />
      <ErrorLine text={error && errorText(error)} />
    </form>,
    <div key="on" className="flex flex-col items-center gap-4 text-center">
      <motion.span
        initial={reduce ? false : { transform: "scale(0.5)", opacity: 0 }}
        animate={{ transform: "scale(1)", opacity: 1 }}
        transition={reduce ? { duration: 0 } : { ...spring, delay: 0.18 }}
        className="metal grid size-[72px] place-items-center rounded-full"
      >
        <ShieldCheck size={34} strokeWidth={1.8} aria-hidden />
      </motion.span>
      <p className="text-[20px] leading-tight font-bold tracking-[-0.012em]">{t("settings.twoStep.turnedOn")}</p>
    </div>,
  ];

  return (
    <Sheet open={open} onClose={onClose} title={t("settings.twoStep.title")} className="h-[min(78dvh,520px)] md:h-[min(540px,calc(100dvh-48px))]" bodyClassName="flex flex-col overflow-hidden">
      <motion.div initial={false} animate={{ opacity: done ? 0 : 1 }} transition={{ duration: 0.2 }} className="shrink-0">
        <StepDots count={3} at={Math.min(step, 2)} label={t("setup.progress", { step: Math.min(step, 2) + 1, total: 3 })} name={t("settings.twoStep.title")} className="pt-1 pb-3" />
      </motion.div>
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <AnimatePresence initial={false} custom={sign}>
          <motion.div
            key={step}
            custom={sign}
            variants={{
              enter: (s: number) => ({ x: `${100 * s}%` }),
              center: { x: "0%" },
              leave: (s: number) => ({ x: `${-100 * s}%` }),
            }}
            initial="enter"
            animate="center"
            exit="leave"
            transition={reduce ? { duration: 0 } : PAGE}
            // The code's page puts the keys up once it has slid in, not while it's moving.
            onAnimationComplete={(name) => {
              if (name === "center" && step === 2) codeRef.current?.focus({ preventScroll: true });
            }}
            className="scroll-edge absolute inset-0 flex flex-col overflow-y-auto overscroll-contain px-5 pb-4 md:px-6"
          >
            <div className="my-auto w-full py-2">{pages[step]}</div>
          </motion.div>
        </AnimatePresence>
      </div>
      <div data-sheet-pinned className="flex shrink-0 px-5 pt-2 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:px-6 md:pb-6">
        <motion.div
          aria-hidden={step === 0 || done || undefined}
          initial={false}
          animate={{ width: step === 0 || done ? 0 : "auto", marginInlineEnd: step === 0 || done ? 0 : 10, opacity: step === 0 || done ? 0 : 1 }}
          transition={reduce ? { duration: 0 } : { duration: 0.34, ease: [0.32, 0.72, 0, 1], opacity: { duration: 0.24, ease: "easeOut" } }}
          className="shrink-0 overflow-hidden"
        >
          <Button variant="glass" className="px-6 whitespace-nowrap" tabIndex={step === 0 || done ? -1 : undefined} onClick={() => go(step - 1)}>
            {t("common.back")}
          </Button>
        </motion.div>
        {primary}
      </div>
    </Sheet>
  );
}

function TwoStepOff({ onClose, onChanged }: { onClose: () => void; onChanged: (on: boolean) => void }) {
  const { toast, sync } = useApp();
  const { t, errorText } = useI18n();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Parameters<typeof errorText>[0] | null>(null);
  const turnOff = async (e: FormEvent) => {
    e.preventDefault();
    if (!password || busy) return;
    setBusy(true);
    setError(null);
    const res = await answered(() => disableTwoStep(password));
    setBusy(false);
    if (!res.ok) return setError(res);
    onChanged(false);
    toast(t("settings.twoStep.turnedOff"));
    onClose();
    await sync();
  };
  return (
    <form onSubmit={turnOff} className="flex flex-col gap-4">
      <SheetIntro icon={LockKeyhole} text={t("settings.twoStep.turnedOn")} />
      <FloatField id="two-step-password" type="password" autoComplete="current-password" value={password} onChange={setPassword} label={t("settings.twoStep.yourPassword")} aria-label={t("settings.twoStep.passwordLabel")} invalid={!!error} />
      <ErrorLine text={error && errorText(error)} />
      <Button type="submit" variant="destructive" disabled={!password || busy}>
        {busy ? <Spinner size={16} /> : t("settings.twoStep.turnOffButton")}
      </Button>
    </form>
  );
}

// ----- Passkeys -----

// Sign in with a fingerprint, face or screen lock: the server's options, the browser's prompt, then the server's check. Null
// when the prompt was closed. PRF is asked for, so the passkey can also lock a chat backup later (lib/e2e/cloud-backup.ts).
async function registerPasskey(name: string): Promise<Awaited<ReturnType<typeof passkeyRegisterFinish>> | Failure | null> {
  try {
    const started = await answered(() => passkeyRegisterOptions());
    if (!started.ok) return started;
    const optionsJSON = { ...started.options, extensions: { ...(started.options.extensions ?? {}), prf: {} } } as typeof started.options;
    const response = await startRegistration({ optionsJSON });
    return await answered(() => passkeyRegisterFinish(response, name));
  } catch (err) {
    if (err instanceof Error && err.name === "NotAllowedError") return null;
    return failure("network");
  }
}

// The passkeys this account has, each with when it was added and last used, and a new one added from this device, named
// after it unless another name is given.
export function PasskeysSheet({ open, onClose, list, onList }: { open: boolean; onClose: () => void; list: PasskeyInfo[] | null; onList: (list: PasskeyInfo[]) => void }) {
  const { toast } = useApp();
  const { t, errorText, format } = useI18n();
  const supported = useSyncExternalStore(noopSubscribe, browserSupportsWebAuthn, () => true);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Parameters<typeof errorText>[0] | null>(null);
  const [removing, setRemoving] = useState<PasskeyInfo | null>(null);

  // The name it gets: this device's, as Linked devices shows it ("Chrome on Windows"), changed here if wanted.
  const [wasOpen, setWasOpen] = useState(false);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setError(null);
      setName("");
    }
  }
  useEffect(() => {
    if (!open) return;
    let alive = true;
    void getDevices().then((r) => {
      const here = r.devices.find((d) => d.current);
      if (alive && here) setName((n) => n || deviceName(here.device, t));
    });
    return () => {
      alive = false;
    };
  }, [open, t]);

  const add = async (e: FormEvent) => {
    e.preventDefault();
    if (busy || list === null) return;
    setBusy(true);
    setError(null);
    const res = await registerPasskey(name.trim() || t("settings.passkeys.defaultName"));
    setBusy(false);
    // Closing the browser's prompt adds nothing, and isn't an error worth showing.
    if (res === null) return;
    if (!res.ok) return setError(res);
    onList([...(list ?? []), res.passkey]);
    toast(t("settings.passkeys.added"));
  };
  const remove = async (p: PasskeyInfo) => {
    const res = await answered(() => passkeyRemove(p.id));
    if (!res.ok) return setError(res);
    onList((list ?? []).filter((x) => x.id !== p.id));
    toast(t("settings.passkeys.removed"));
  };

  return (
    <Sheet open={open} onClose={onClose} title={t("settings.passkeys.title")}>
      <div className="flex flex-col gap-4 px-5 pt-1 pb-6">
        <SheetIntro art="passkey" text={t("settings.passkeys.about")} />
        <AnimatePresence initial={false}>
          {list && list.length > 0 && (
            <Unfold as="ul" key="list" role="list" className="glass overflow-hidden rounded-[22px]">
              <AnimatePresence initial={false}>
                {list.map((p) => (
                  <Unfold as="li" key={p.id} className="border-t border-foreground/[0.07] first:border-t-0">
                    <div className="flex items-center gap-3.5 px-4 py-3">
                      <KeyRound size={20} strokeWidth={1.8} className="shrink-0 text-muted-foreground" aria-hidden />
                      <div className="min-w-0 flex-1">
                        <p dir="auto" className="truncate text-[15px] font-medium">
                          {p.name}
                        </p>
                        <p suppressHydrationWarning className="text-[12.5px] leading-snug text-muted-foreground">
                          {t("settings.passkeys.addedOn", { date: format.date(p.createdAt) })}
                          {" · "}
                          {p.lastUsedAt ? t("settings.passkeys.lastUsed", { date: format.date(p.lastUsedAt) }) : t("settings.passkeys.neverUsed")}
                        </p>
                      </div>
                      <Button size="sm" variant="danger" className="h-8 shrink-0 bg-(--danger)/10 px-3 text-[13px] font-semibold hover:bg-(--danger)/16" onClick={() => setRemoving(p)}>
                        {t("settings.passkeys.remove")}
                      </Button>
                    </div>
                  </Unfold>
                ))}
              </AnimatePresence>
            </Unfold>
          )}
        </AnimatePresence>
        {!supported ? (
          <p className="px-1 text-center text-[14px] text-muted-foreground">{t("settings.passkeys.unsupported")}</p>
        ) : (
          <form onSubmit={add} className="flex flex-col gap-3">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("settings.passkeys.namePlaceholder")}
              aria-label={t("settings.passkeys.namePlaceholder")}
              maxLength={40}
              dir="auto"
              className="field h-12 rounded-2xl px-4 text-[15.5px] outline-none placeholder:text-muted-foreground"
            />
            <ErrorLine text={error && errorText(error)} />
            <Button type="submit" disabled={busy || list === null}>
              {busy ? <Spinner size={16} /> : t("settings.passkeys.add")}
            </Button>
          </form>
        )}
      </div>
      <ConfirmSheet
        state={removing ? { title: t("settings.passkeys.removeTitle"), body: t("settings.passkeys.removeText"), label: t("settings.passkeys.remove"), danger: true, run: () => void remove(removing) } : null}
        onClose={() => setRemoving(null)}
      />
    </Sheet>
  );
}

// ----- Recovery code -----

// A new recovery code, for the password: it is shown once, in a sheet that closes only from "I've saved it".
export function RecoverySheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { toast } = useApp();
  const { t, errorText } = useI18n();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Parameters<typeof errorText>[0] | null>(null);
  const [code, setCode] = useState<string | null>(null);
  const [wasOpen, setWasOpen] = useState(false);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setPassword("");
      setError(null);
    }
  }
  const create = async (e: FormEvent) => {
    e.preventDefault();
    if (!password || busy) return;
    setBusy(true);
    setError(null);
    const res = await answered(() => regenerateRecoveryCode(password));
    setBusy(false);
    if (!res.ok) return setError(res);
    setPassword("");
    onClose();
    setCode(res.recoveryCode);
    toast(t("settings.recovery.created"));
  };
  return (
    <>
      <Sheet open={open} onClose={onClose} title={t("settings.recovery.title")}>
        <form onSubmit={create} className="flex flex-col gap-4 px-5 pt-1 pb-6">
          <SheetIntro icon={LifeBuoy} text={t("settings.recovery.about")} />
          <FloatField id="recovery-password" type="password" autoComplete="current-password" value={password} onChange={setPassword} label={t("settings.twoStep.yourPassword")} aria-label={t("settings.recovery.passwordLabel")} invalid={!!error} />
          <ErrorLine text={error && errorText(error)} />
          <Button type="submit" disabled={!password || busy}>
            {busy ? <Spinner size={16} /> : t("settings.recovery.createCode")}
          </Button>
        </form>
      </Sheet>
      {/* The code is shown once. The sheet closes only from its "Saved" button, not from Escape, a drag or a tap outside,
          so the code can't be dismissed before it is written down. */}
      <Sheet open={!!code} onClose={() => undefined} title={t("settings.recovery.sheetTitle")}>
        <div className="flex flex-col gap-4 px-5 pb-6">
          <p className="text-[14px] leading-relaxed text-muted-foreground">{t("settings.recovery.sheetText")}</p>
          <p dir="ltr" className="glass rounded-2xl py-4 text-center font-mono text-[20px] tracking-[0.12em] select-all">
            {code}
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <CopyButton text={code ?? ""} idle={t("common.copy")} done={t("common.copied")} className="h-11 text-[15px]" />
            <Button onClick={() => setCode(null)}>
              <Check size={15} /> {t("settings.recovery.saved")}
            </Button>
          </div>
        </div>
      </Sheet>
    </>
  );
}

// The status a row shows at its end: "On", "Off", a count; nothing while it loads.
export function statusValue(on: boolean | null, t: ReturnType<typeof useI18n>["t"]) {
  return on === null ? undefined : on ? t("settings.security.on") : t("settings.security.off");
}
