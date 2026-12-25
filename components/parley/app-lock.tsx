"use client";

// The app lock's screen and its settings. The PIN and its rules live in lib/app-lock.ts; this only shows them.
import { useEffect, useEffectEvent, useRef, useState, type FormEvent } from "react";
import { Fingerprint, KeyRound, ScanFace, ShieldCheck, Timer } from "lucide-react";
import { LOCK_AFTER, changeAppPin, checkAppPin, clearFaceFails, readAppLock, setAppPin, setBiometricUnlock, setFaceLock, setLockAfter, turnOffAppLock, turnOffAppLockChecked, dropFace, type AppLock, type LockAfter } from "@/lib/app-lock";
import { biometricsAvailable, unlockWithBiometrics } from "@/lib/native/biometric";
import { isNativeShell } from "@/lib/native/files";
import { askDeviceLock, deviceLockKind, makePasskeyLock, type PasskeyLock } from "@/lib/face/device-lock";
import { cn } from "@/lib/cn";
import type { Key } from "@/lib/i18n";
import { FaceGlyph } from "./face-glyph";
import { Avatar, Button, FloatField, Group, Reveal, Row, Sheet, Spinner, Switch, useIsComputer } from "./ui";
import { checkMyPassword } from "@/app/actions";
import { answered } from "@/lib/i18n/errors";
import { PinFlow, PinSheet } from "./chat-sheets";
import { useApp } from "./provider";
import { useI18n, useT } from "./i18n";
import { updateSettled } from "./updating";

// The lock over the app while it is locked (app-lock-gate.tsx puts it there): the face, or the PIN. Once it opens, the cover
// fades and grows a little as it goes, and the app is there underneath.
export function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const t = useT();
  const [lock] = useState(() => readAppLock());
  // Opened: a green tick draws itself all the way in the middle (the face's own mark already ends on one), and only once it
  // has finished does the cover go.
  const [phase, setPhase] = useState<"locked" | "done" | "leaving">("locked");
  const going = useRef(false);
  const open = (tick: boolean) => {
    if (going.current) return;
    going.current = true;
    if (tick) setPhase("done");
    window.setTimeout(
      () => {
        setPhase("leaving");
        window.setTimeout(onUnlock, 340);
      },
      tick ? TICK_MS : 0,
    );
  };
  return (
    <div
      role="dialog"
      aria-modal="true"
      // Said, not shown: the screen's one line of words is what to do ("Enter your PIN"), large, in its middle.
      aria-label={t("settings.appLock.lockedTitle")}
      // On a phone the PIN is typed on keys of its own (PinFlow's keypad), so no keyboard comes up as the app opens and
      // nothing slides about; it sits a little below the top, the keys within a thumb's reach. On a computer, in the middle.
      className={cn("app-lock-cover fixed inset-0 z-[400] grid justify-items-center overflow-y-auto bg-background px-6 pt-[max(8dvh,calc(env(safe-area-inset-top)+28px))] pb-[max(24px,env(safe-area-inset-bottom))] md:place-items-center md:py-10", phase === "leaving" && "app-lock-leaving")}
    >
      <div className={cn("app-lock-body flex w-full justify-center", phase !== "locked" && "app-lock-body-done")}>
        {lock?.method === "face" ? <FaceLock lock={lock} onUnlock={open} /> : <PinLock onUnlock={() => open(true)} />}
      </div>
      {phase !== "locked" && (
        <div className="app-lock-tick pointer-events-none fixed inset-0 grid place-items-center" aria-hidden>
          <FaceGlyph state="ok" size={96} />
        </div>
      )}
    </div>
  );
}

// How long the tick takes to draw itself in full (globals.css, face-tick: 110ms in, 440ms long), and a beat to see it done.
const TICK_MS = 680;

function PinLock({ onUnlock }: { onUnlock: () => void }) {
  const t = useT();
  // The PIN's own keypad on any touch screen (a tablet too); a computer types it.
  const desktop = useIsComputer();
  const [biometric, setBiometric] = useState(false);
  const [lock] = useState(() => readAppLock());
  const reason = t("settings.appLock.biometricReason");
  // In the apps the phone is asked; in a browser, the passkey that stands for Face ID or Touch ID here.
  const tryBiometric = async () => {
    const lock = readAppLock();
    if ((await isNativeShell()) ? await unlockWithBiometrics(reason) : await askDeviceLock(lock?.passkey, reason)) onUnlock();
  };
  // With face or fingerprint on, the prompt opens by itself once for each lock. A cancel leaves the PIN and the button.
  const offerBiometric = useEffectEvent(() => tryBiometric());
  useEffect(() => {
    let alive = true;
    void (async () => {
      const lock = readAppLock();
      if (!lock?.biometric || !((await isNativeShell()) ? await biometricsAvailable() : !!lock.passkey) || !alive) return;
      setBiometric(true);
      // Not while Parley is updating itself (updating.ts): the phone's prompt would come up over the update screen, or just
      // before the page loads again. It is offered once the app is staying as it is.
      await updateSettled();
      if (!alive) return;
      await offerBiometric();
    })();
    return () => {
      alive = false;
    };
  }, []);
  return (
    <div className="flex w-full max-w-[440px] flex-col items-center">
      <LockFace />
      <div className="mt-6 w-full md:mt-8">
        <PinFlow
          big
          steps={[{ key: "pin", title: t("settings.appLock.enter"), digits: lock?.digits }]}
          submitLabel={t("settings.appLock.unlock")}
          onSubmit={({ pin }) => checkAppPin(pin)}
          onDone={onUnlock}
          keypad={!desktop}
          autoFocus={desktop}
        />
        {biometric && (
          <Button variant="ghost" onClick={() => void tryBiometric()} className="app-lock-rise mx-auto mt-3 flex w-full max-w-[398px] [--i:4]">
            <Fingerprint size={17} strokeWidth={1.9} aria-hidden />
            {t("settings.appLock.useBiometric")}
          </Button>
        )}
      </div>
    </div>
  );
}

// Whose Parley is locked: the account's own picture over the words, as the account switch shows it on its way here (the
// switch's picture comes to rest on this one, switch-veil.tsx: data-lock-face). Left out on a short phone, where the keys
// need the room.
function LockFace() {
  const { state } = useApp();
  const me = state.me;
  return (
    <div data-lock-face className="app-lock-rise app-lock-face rounded-full shadow-[0_22px_44px_-20px_rgb(0_0_0/0.45)] [--i:0] [@media(max-height:719px)]:hidden md:block!">
      <Avatar name={me.name} hue={me.hue} photo={me.photo} size={76} />
    </div>
  );
}

// The face lock is the phone's own: Face ID (or the fingerprint, or the phone's code) asked for as Parley opens, as WhatsApp's
// lock is, in the apps through the phone and in a browser through the passkey that stands for it (lib/face/device-lock.ts).
// It asks by itself once; a cancel leaves the button to ask again, and the PIN where the lock has one.
function FaceLock({ lock, onUnlock }: { lock: AppLock; onUnlock: (tick: boolean) => void }) {
  const t = useT();
  // The PIN's own keypad on any touch screen (a tablet too); a computer types it.
  const desktop = useIsComputer();
  const [state, setState] = useState<"asking" | "missed" | "ok">("asking");
  const [pin, setPin] = useState(false);
  const check = async () => {
    if (await askDeviceLock(lock.passkey, t("settings.appLock.biometricReason"))) {
      setState("ok");
      clearFaceFails();
      // The face's mark ends on its own tick: it draws in full before the app opens.
      window.setTimeout(() => onUnlock(false), TICK_MS);
      return;
    }
    setState("missed");
  };
  const ask = () => {
    setState("asking");
    void check();
  };
  const offer = useEffectEvent(() => void check());
  useEffect(() => {
    const id = window.setTimeout(offer, 0);
    return () => window.clearTimeout(id);
  }, []);
  return (
    <div className={cn("flex w-full flex-col items-center text-center", pin ? "max-w-[440px]" : "max-w-[320px]")}>
      {!pin && <FaceGlyph state={state === "ok" ? "ok" : state === "asking" ? "scan" : "fail"} size={88} />}
      {/* With the face asked for, the screen says what it is; typing the PIN, the PIN's own words are its heading. */}
      {!pin && <h1 className="mt-5 text-[22px] font-bold tracking-[-0.01em]">{t("settings.appLock.lockedTitle")}</h1>}
      {pin ? (
        <div className="w-full">
          <PinFlow big steps={[{ key: "pin", title: t("settings.appLock.enter"), digits: lock?.digits }]} submitLabel={t("settings.appLock.unlock")} onSubmit={({ pin: p }) => checkAppPin(p)} onDone={() => onUnlock(true)} keypad={!desktop} autoFocus={desktop} />
        </div>
      ) : (
        <div className="face-step-in mt-7 flex w-full flex-col gap-2">
          <Button onClick={ask} disabled={state !== "missed"}>
            <ScanFace size={17} strokeWidth={1.9} aria-hidden />
            {t("settings.appLock.useBiometric")}
          </Button>
          {lock.hash && (
            <Button variant="ghost" onClick={() => setPin(true)}>
              {t("settings.appLock.faceEnterPin")}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

// Turns face unlock on with the phone's own lock: asked once, so it's known to work before it's relied on (and, in a browser,
// to make the passkey it will be asked with). False when it was turned away or can't be asked here.
async function deviceFaceOn(t: (key: Key) => string): Promise<boolean> {
  let passkey: PasskeyLock | undefined;
  if (await isNativeShell()) {
    if (!(await unlockWithBiometrics(t("settings.appLock.biometricReason")))) return false;
  } else {
    const made = await makePasskeyLock(t("settings.appLock.passkeyName"));
    if (!made) return false;
    passkey = made;
  }
  const done = await setFaceLock({ kind: "device", passkey });
  if (!done.ok) return false;
  // A face kept by the camera lock of before is let go: the phone's own lock is the face now.
  void import("@/lib/face/template").then((m) => m.forgetFace());
  return true;
}

// Settings → Privacy: turn the app lock on or off, change its PIN, and choose how long Parley can be away.
// `onChange`: the lock was turned on or off, or changed (the security check-up on Settings → Safety ticks its step from it).
// `offAsk`: a count that, each time it goes up, asks to turn the lock off (the Safety check-up's switch), the same way this
// group's own switch does.
// `optionsOnly`: Safety's, under its check-up, which already has the lock's on and off switch: only what the lock offers once
// it is on (the face, a new PIN, when it locks), and nothing at all while it is off.
export function AppLockSettings({ onChange, offAsk = 0, optionsOnly = false }: { onChange?: () => void; offAsk?: number; optionsOnly?: boolean } = {}) {
  const t = useT();
  const { toast } = useApp();
  const [lock, setLock] = useState<AppLock | null>(null);
  const [ask, setAsk] = useState<"set" | "change" | "off" | "toPin" | "password" | null>(null);
  const [canBiometric, setCanBiometric] = useState(false);
  // The lock lives in localStorage, which exists only after mount, so it is read here once.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setLock(readAppLock()), []);
  // Face ID or a fingerprint beside the PIN: the phone's own in the apps, a passkey for it in a browser (Safari, Chrome).
  useEffect(() => {
    void (async () => setCanBiometric((await isNativeShell()) ? await biometricsAvailable() : (await deviceLockKind()) === "passkey"))();
  }, []);
  const refresh = () => {
    setLock(readAppLock());
    onChange?.();
  };
  const forget = () => void import("@/lib/face/template").then((m) => m.forgetFace());
  const after = (v: LockAfter) => (v === 0 ? t("settings.appLock.now") : v === 60_000 ? t("settings.appLock.oneMinute") : t("settings.appLock.fiveMinutes"));
  const cycle = () => {
    if (!lock) return;
    const next = LOCK_AFTER[(LOCK_AFTER.indexOf(lock.lockAfter) + 1) % LOCK_AFTER.length];
    setLockAfter(next);
    refresh();
  };
  // Face unlock is the phone's own Face ID (or fingerprint). Where the device has none, the lock is a PIN.
  const faceOnDevice = async () => {
    if (!(await deviceFaceOn(t))) return;
    refresh();
    toast(t("settings.appLock.on"));
  };
  const turnOn = () => (canBiometric ? void faceOnDevice() : setAsk("set"));
  const turnOff = async () => {
    if (!lock) return;
    if (lock.hash) return setAsk("off");
    // A face lock whose way in is the device's lock: the device's lock says it is them. Where it can't be asked (or is
    // turned away), their Parley password does, so the lock can always be turned off.
    if (!(await askDeviceLock(lock.passkey, t("settings.appLock.biometricReason")))) return setAsk("password");
    turnOffAppLockChecked();
    forget();
    refresh();
    toast(t("settings.appLock.off"));
  };
  const asked = useRef(offAsk);
  useEffect(() => {
    if (offAsk === asked.current) return;
    asked.current = offAsk;
    void turnOff();
    // turnOff reads the lock as it is now.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offAsk]);
  const faceToPin = () => {
    if (dropFace()) {
      forget();
      refresh();
      return;
    }
    setAsk("toPin");
  };
  return (
    <Group title={t("settings.appLock.title")} className={optionsOnly && !lock ? "hidden" : undefined}>
      {!optionsOnly && (
        <Row
          icon={ShieldCheck}
          title={t("settings.appLock.title")}
          chevron={false}
          trailing={<Switch checked={lock !== null} onChange={(v) => (v ? turnOn() : void turnOff())} label={t("settings.appLock.title")} />}
        />
      )}
      {lock && (
        <Reveal eased>
          <Row
            icon={ScanFace}
            title={t("settings.appLock.faceTitle")}
            chevron={false}
            trailing={<Switch checked={lock.method === "face"} onChange={(v) => (v ? (canBiometric ? void faceOnDevice() : undefined) : faceToPin())} label={t("settings.appLock.faceTitle")} />}
          />
        </Reveal>
      )}
      {lock && lock.hash !== "" && (
        <Reveal eased>
          <Row icon={KeyRound} title={t("settings.appLock.change")} chevron={false} onClick={() => setAsk("change")} />
        </Reveal>
      )}
      {lock && lock.method === "pin" && canBiometric && (
        <Reveal eased>
          <Row
            icon={Fingerprint}
            title={t("settings.appLock.biometric")}
            chevron={false}
            trailing={
              <Switch
                checked={lock.biometric}
                onChange={async (v) => {
                  // Turning it on asks for the face or fingerprint once, so it's known to work before it's relied on. In a
                  // browser that makes the passkey it will be asked with.
                  if (!v) {
                    setBiometricUnlock(false);
                    return refresh();
                  }
                  if (await isNativeShell()) {
                    if (!(await unlockWithBiometrics(t("settings.appLock.biometricReason")))) return;
                    setBiometricUnlock(true);
                  } else {
                    const passkey = await makePasskeyLock(t("settings.appLock.passkeyName"));
                    if (!passkey) return;
                    setBiometricUnlock(true, passkey);
                  }
                  refresh();
                }}
                label={t("settings.appLock.biometric")}
              />
            }
          />
        </Reveal>
      )}
      {lock && (
        <Reveal eased>
          <Row icon={Timer} title={t("settings.appLock.after")} subtitle={after(lock.lockAfter)} chevron={false} onClick={cycle} />
        </Reveal>
      )}
      <PinSheet
        open={ask === "set" || ask === "toPin"}
        onClose={() => setAsk(null)}
        title={ask === "toPin" ? t("settings.appLock.change") : t("settings.appLock.setTitle")}
        steps={[
          { key: "pin", title: t("settings.appLock.newPin"), digits: 6 },
          { key: "again", title: t("settings.appLock.again"), confirms: "pin", digits: 6 },
        ]}
        submitLabel={ask === "toPin" ? t("common.done") : t("settings.appLock.turnOn")}
        onSubmit={async ({ pin }) => {
          const done = await setAppPin(pin, lock?.lockAfter ?? 60_000);
          if (done.ok) forget();
          return done;
        }}
        onDone={() => {
          refresh();
          toast(t("settings.appLock.on"));
        }}
      />
      <PinSheet
        open={ask === "change"}
        onClose={() => setAsk(null)}
        title={t("settings.appLock.change")}
        steps={[
          { key: "current", title: t("settings.appLock.currentPin"), digits: lock?.digits },
          { key: "next", title: t("settings.appLock.newPin"), digits: 6 },
          { key: "again", title: t("settings.appLock.again"), confirms: "next", digits: 6 },
        ]}
        submitLabel={t("settings.appLock.change")}
        onSubmit={({ current, next }) => changeAppPin(current, next)}
        onDone={() => toast(t("settings.appLock.changed"))}
      />
      <PasswordOffSheet
        open={ask === "password"}
        onClose={() => setAsk(null)}
        onDone={() => {
          setAsk(null);
          turnOffAppLockChecked();
          forget();
          refresh();
          toast(t("settings.appLock.off"));
        }}
      />
      <PinSheet
        open={ask === "off"}
        onClose={() => setAsk(null)}
        title={t("settings.appLock.turnOff")}
        steps={[{ key: "pin", title: t("info.pin.enter"), digits: lock?.digits }]}
        submitLabel={t("settings.appLock.turnOff")}
        onSubmit={async ({ pin }) => {
          const done = await turnOffAppLock(pin);
          if (done.ok) forget();
          return done;
        }}
        onDone={() => {
          refresh();
          toast(t("settings.appLock.off"));
        }}
      />
    </Group>
  );
}

// Turning the app lock on from somewhere other than its own settings (the security check-up on Settings → Safety): the same
// steps as there, the face first where there is a camera and a PIN otherwise, opened right where it was asked for.
export function AppLockSetup({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: () => void }) {
  const t = useT();
  const { toast } = useApp();
  const [step, setStep] = useState<"device" | "pin" | null>(null);
  const [wasOpen, setWasOpen] = useState(false);
  if (open !== wasOpen) {
    setWasOpen(open);
    setStep(open ? "device" : null);
  }
  const close = () => {
    setStep(null);
    onClose();
  };
  // The phone's own Face ID first, where it has one; turned away, or none here, a PIN.
  const tryDevice = useEffectEvent(async () => {
    const ok = (await deviceLockKind()) !== null && (await deviceFaceOn(t));
    if (!ok) return setStep((s) => (s === "device" ? "pin" : s));
    close();
    toast(t("settings.appLock.on"));
    onDone();
  });
  useEffect(() => {
    if (step !== "device") return;
    const id = window.setTimeout(() => void tryDevice(), 0);
    return () => window.clearTimeout(id);
  }, [step]);
  return (
    <>
      <PinSheet
        open={step === "pin"}
        onClose={close}
        title={t("settings.appLock.setTitle")}
        steps={[
          { key: "pin", title: t("settings.appLock.newPin"), digits: 6 },
          { key: "again", title: t("settings.appLock.again"), confirms: "pin", digits: 6 },
        ]}
        submitLabel={t("settings.appLock.turnOn")}
        onSubmit={async ({ pin }) => {
          const done = await setAppPin(pin, readAppLock()?.lockAfter ?? 60_000);
          if (done.ok) void import("@/lib/face/template").then((m) => m.forgetFace());
          return done;
        }}
        onDone={() => {
          toast(t("settings.appLock.on"));
          onDone();
        }}
      />
    </>
  );
}

// Turning off a face lock with the Parley password, for when the device's own lock can't be asked.
function PasswordOffSheet({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: () => void }) {
  const t = useT();
  const { errorText } = useI18n();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Parameters<typeof errorText>[0] | null>(null);
  const [wasOpen, setWasOpen] = useState(false);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setPassword("");
      setError(null);
    }
  }
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!password || busy) return;
    setBusy(true);
    setError(null);
    const res = await answered(() => checkMyPassword(password));
    setBusy(false);
    if (!res.ok) return setError(res);
    onDone();
  };
  return (
    <Sheet open={open} onClose={onClose} title={t("settings.appLock.turnOff")}>
      <form onSubmit={submit} className="flex flex-col gap-4 px-5 pt-1 pb-6">
        <FloatField id="app-lock-password" type="password" autoComplete="current-password" value={password} onChange={setPassword} label={t("settings.twoStep.yourPassword")} invalid={!!error} />
        {error && (
          <p role="alert" className="px-1 text-[13.5px] text-(--danger)">
            {errorText(error)}
          </p>
        )}
        <Button type="submit" disabled={!password || busy}>
          {busy ? <Spinner size={16} /> : t("settings.appLock.turnOff")}
        </Button>
      </form>
    </Sheet>
  );
}
