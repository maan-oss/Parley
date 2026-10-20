"use client";

// The app lock's screen and its settings. The PIN and its rules live in lib/app-lock.ts; this only shows them.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Fingerprint, KeyRound, ShieldCheck, Timer } from "lucide-react";
import { LOCK_AFTER, changeAppPin, checkAppPin, readAppLock, setAppPin, setBiometricUnlock, setLockAfter, turnOffAppLock, type AppLock, type LockAfter } from "@/lib/app-lock";
import { biometricsAvailable, unlockWithBiometrics } from "@/lib/native/biometric";
import { Button, Group, Reveal, Row, Switch } from "./ui";
import { PinFlow, PinSheet } from "./chat-controls";
import { useApp } from "./provider";
import { useT } from "./i18n";

// Wraps the app. When Parley has been away for longer than the lock allows, it covers the app with the PIN screen, and
// the app underneath takes no clicks or focus until the PIN is right.
export function AppLockGate({ children }: { children: ReactNode }) {
  const [locked, setLocked] = useState(false);
  const awayAt = useRef<number | null>(null);
  useEffect(() => {
    // The lock lives in localStorage, which exists only after mount, so it is read here once.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLocked(readAppLock() !== null);
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        awayAt.current = Date.now();
        return;
      }
      const since = awayAt.current;
      awayAt.current = null;
      const lock = readAppLock();
      if (lock && since !== null && Date.now() - since >= lock.lockAfter) setLocked(true);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);
  return (
    <>
      <div inert={locked || undefined}>{children}</div>
      {locked && <LockScreen onUnlock={() => setLocked(false)} />}
    </>
  );
}

function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const t = useT();
  const [biometric, setBiometric] = useState(false);
  const reason = t("settings.appLock.biometricReason");
  const tryBiometric = async () => {
    if (await unlockWithBiometrics(reason)) onUnlock();
  };
  // With face or fingerprint on, the prompt opens by itself once for each lock. A cancel leaves the PIN and the button.
  useEffect(() => {
    let alive = true;
    void (async () => {
      if (!readAppLock()?.biometric || !(await biometricsAvailable()) || !alive) return;
      setBiometric(true);
      await tryBiometric();
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once per lock screen
  }, []);
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="app-lock-title" className="fixed inset-0 z-[400] grid place-items-center overflow-y-auto bg-background px-6 py-10">
      <div className="w-full max-w-[320px]">
        <div className="metal mx-auto mb-5 grid size-14 place-items-center rounded-full">
          <ShieldCheck size={26} aria-hidden />
        </div>
        <h1 id="app-lock-title" className="text-center text-[22px] font-bold tracking-[-0.01em]">{t("settings.appLock.lockedTitle")}</h1>
        <p className="mt-1 text-center text-[14px] text-muted-foreground">{t("settings.appLock.lockedSub")}</p>
        <div className="mt-6">
          <PinFlow
            steps={[{ key: "pin", title: t("settings.appLock.enter"), hint: t("settings.appLock.lockedHint") }]}
            submitLabel={t("settings.appLock.unlock")}
            onSubmit={({ pin }) => checkAppPin(pin)}
            onDone={onUnlock}
          />
          {biometric && (
            <Button variant="ghost" onClick={() => void tryBiometric()} className="mt-3 w-full">
              <Fingerprint size={17} strokeWidth={1.9} aria-hidden />
              {t("settings.appLock.useBiometric")}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

// Settings → Privacy: turn the app lock on or off, change its PIN, and choose how long Parley can be away.
export function AppLockSettings() {
  const t = useT();
  const { toast } = useApp();
  const [lock, setLock] = useState<AppLock | null>(null);
  const [ask, setAsk] = useState<"set" | "change" | "off" | null>(null);
  const [canBiometric, setCanBiometric] = useState(false);
  // The lock lives in localStorage, which exists only after mount, so it is read here once.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setLock(readAppLock()), []);
  useEffect(() => {
    void biometricsAvailable().then(setCanBiometric);
  }, []);
  const refresh = () => setLock(readAppLock());
  const after = (v: LockAfter) => (v === 0 ? t("settings.appLock.now") : v === 60_000 ? t("settings.appLock.oneMinute") : t("settings.appLock.fiveMinutes"));
  const cycle = () => {
    if (!lock) return;
    const next = LOCK_AFTER[(LOCK_AFTER.indexOf(lock.lockAfter) + 1) % LOCK_AFTER.length];
    setLockAfter(next);
    refresh();
  };
  return (
    <Group title={t("settings.appLock.title")} note={t("settings.appLock.note")}>
      <Row
        icon={ShieldCheck}
        title={t("settings.appLock.title")}
        subtitle={lock ? t("settings.appLock.onSub") : t("settings.appLock.offSub")}
        chevron={false}
        trailing={<Switch checked={lock !== null} onChange={(v) => setAsk(v ? "set" : "off")} label={t("settings.appLock.title")} />}
      />
      {lock && (
        <Reveal>
          <Row icon={KeyRound} title={t("settings.appLock.change")} subtitle={t("settings.appLock.changeSub")} chevron={false} onClick={() => setAsk("change")} />
        </Reveal>
      )}
      {lock && canBiometric && (
        <Reveal>
          <Row
            icon={Fingerprint}
            title={t("settings.appLock.biometric")}
            chevron={false}
            trailing={
              <Switch
                checked={lock.biometric}
                onChange={async (v) => {
                  // Turning it on asks for the face or fingerprint once, so it's known to work before it's relied on.
                  if (v && !(await unlockWithBiometrics(t("settings.appLock.biometricReason")))) return;
                  setBiometricUnlock(v);
                  refresh();
                }}
                label={t("settings.appLock.biometric")}
              />
            }
          />
        </Reveal>
      )}
      {lock && (
        <Reveal>
          <Row icon={Timer} title={t("settings.appLock.after")} subtitle={after(lock.lockAfter)} chevron={false} onClick={cycle} />
        </Reveal>
      )}
      <PinSheet
        open={ask === "set"}
        onClose={() => setAsk(null)}
        title={t("settings.appLock.setTitle")}
        steps={[
          { key: "pin", title: t("settings.appLock.newPin"), hint: t("settings.appLock.newPinHint") },
          { key: "again", title: t("settings.appLock.again"), hint: t("info.lock.againHint"), confirms: "pin" },
        ]}
        submitLabel={t("settings.appLock.turnOn")}
        onSubmit={({ pin }) => setAppPin(pin, 60_000)}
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
          { key: "current", title: t("settings.appLock.currentPin"), hint: t("settings.appLock.currentPinHint") },
          { key: "next", title: t("settings.appLock.newPin"), hint: t("settings.appLock.newPinHint") },
          { key: "again", title: t("settings.appLock.again"), hint: t("info.lock.againHint"), confirms: "next" },
        ]}
        submitLabel={t("settings.appLock.change")}
        onSubmit={({ current, next }) => changeAppPin(current, next)}
        onDone={() => toast(t("settings.appLock.changed"))}
      />
      <PinSheet
        open={ask === "off"}
        onClose={() => setAsk(null)}
        title={t("settings.appLock.turnOff")}
        steps={[{ key: "pin", title: t("info.pin.enter"), hint: t("settings.appLock.offHint") }]}
        submitLabel={t("settings.appLock.turnOff")}
        onSubmit={({ pin }) => turnOffAppLock(pin)}
        onDone={() => {
          refresh();
          toast(t("settings.appLock.off"));
        }}
      />
    </Group>
  );
}
