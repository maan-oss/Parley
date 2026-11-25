"use client";

// The app lock's screen and its settings. The PIN and its rules live in lib/app-lock.ts; this only shows them.
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Fingerprint, KeyRound, ScanFace, ShieldCheck, Timer } from "lucide-react";
import { FACE_TRIES, LOCK_AFTER, changeAppPin, checkAppPin, clearFaceFails, noteFace, readAppLock, setAppPin, setBiometricUnlock, setLockAfter, turnOffAppLock, turnOffAppLockChecked, dropFace, type AppLock, type LockAfter } from "@/lib/app-lock";
import { biometricsAvailable, unlockWithBiometrics } from "@/lib/native/biometric";
import { isNativeShell } from "@/lib/native/files";
import { askDeviceLock, deviceLockName } from "@/lib/face/device-lock";
import { cn } from "@/lib/cn";
import type { Key } from "@/lib/i18n";
import { FaceGlyph } from "./face-glyph";
import { FaceSetup } from "./face-setup";
import { Button, Group, Reveal, Row, Switch } from "./ui";
import { PinFlow, PinSheet } from "./chat-sheets";
import { useApp } from "./provider";
import { useT } from "./i18n";

// The lock over the app while it is locked (app-lock-gate.tsx puts it there): the face, or the PIN. Once it opens, the cover
// fades and grows a little as it goes, and the app is there underneath.
export function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const [lock] = useState(() => readAppLock());
  const [leaving, setLeaving] = useState(false);
  const open = () => {
    setLeaving(true);
    window.setTimeout(onUnlock, 340);
  };
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-lock-title"
      className={cn("app-lock-cover fixed inset-0 z-[400] grid place-items-center overflow-y-auto bg-background px-6 py-10", leaving && "app-lock-leaving")}
    >
      {lock?.method === "face" ? <FaceLock lock={lock} onUnlock={open} /> : <PinLock onUnlock={open} />}
    </div>
  );
}

function PinLock({ onUnlock }: { onUnlock: () => void }) {
  const t = useT();
  const [biometric, setBiometric] = useState(false);
  const reason = t("settings.appLock.biometricReason");
  const tryBiometric = async () => {
    if (await unlockWithBiometrics(reason)) onUnlock();
  };
  // With face or fingerprint on, the prompt opens by itself once for each lock. A cancel leaves the PIN and the button.
  const offerBiometric = useEffectEvent(() => tryBiometric());
  useEffect(() => {
    let alive = true;
    void (async () => {
      if (!readAppLock()?.biometric || !(await biometricsAvailable()) || !alive) return;
      setBiometric(true);
      await offerBiometric();
    })();
    return () => {
      alive = false;
    };
  }, []);
  return (
    <div className="w-full max-w-[320px]">
      <div className="metal mx-auto mb-5 grid size-14 place-items-center rounded-full">
        <ShieldCheck size={26} aria-hidden />
      </div>
      <h1 id="app-lock-title" className="text-center text-[22px] font-bold tracking-[-0.01em]">{t("settings.appLock.lockedTitle")}</h1>
      <div className="mt-6">
        <PinFlow
          steps={[{ key: "pin", title: t("settings.appLock.enter") }]}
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
  );
}

// How sure the lock has to be. Two frames in a row must be this alike to a look it keeps; the real-face and live checks are
// averaged over the last three frames. A strong match is kept as a new look (lib/face/template.ts, learnFace).
const MATCH = 0.56;
const STRONG = 0.68;
const REAL = 0.5;
const LIVE = 0.5;
// How long one look lasts once a face is in front of the camera, and how long it waits for one at all.
const LOOK_MS = 3500;
const WAIT_MS = 7000;

type FacePhase = "start" | "scan" | "ok" | "fail" | "paused" | "camera" | "pin";

// The face lock: it looks as soon as it shows. Not recognized, it shakes, and Try again or the way in is there. After
// FACE_TRIES in a row, only the way in opens it (the device's lock, or the PIN).
function FaceLock({ lock, onUnlock }: { lock: AppLock; onUnlock: () => void }) {
  const t = useT();
  const [phase, setPhase] = useState<FacePhase>(lock.faceFails >= FACE_TRIES ? "paused" : "start");
  const [shake, setShake] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [native, setNative] = useState(false);
  useEffect(() => {
    void isNativeShell().then(setNative);
  }, []);

  // One look: the camera opens, frames are read until the face matches or the time is up, and the camera closes.
  useEffect(() => {
    if (phase !== "start") return;
    let alive = true;
    let stream: MediaStream | null = null;
    const videoEl = videoRef.current;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPhase("scan");
    void (async () => {
      const [{ loadFace, openCamera, readFace, bestLikeness }, { readFaceTemplate, looksOf, learnFace }] = await Promise.all([import("@/lib/face/engine"), import("@/lib/face/template")]);
      const template = await readFaceTemplate();
      if (!alive) return;
      if (!template) return setPhase("paused");
      const video = videoEl;
      try {
        await loadFace();
        if (!alive || !video) return;
        stream = await openCamera(video);
        // Left while the camera was opening: it closes at once.
        if (!alive) {
          closeStream(stream, video);
          return;
        }
      } catch {
        if (alive) setPhase("camera");
        return;
      }
      const known = looksOf(template);
      const frames: { sim: number; real: number; live: number }[] = [];
      const began = performance.now();
      let seenAt: number | null = null;
      while (alive) {
        const now = performance.now();
        if (seenAt === null && now - began > WAIT_MS) break;
        if (seenAt !== null && now - seenAt > LOOK_MS) break;
        if (document.visibilityState === "hidden") break;
        let r;
        try {
          r = await readFace(video, true);
        } catch {
          await new Promise((res) => requestAnimationFrame(res));
          continue;
        }
        if (!alive) break;
        if (r.count !== 1 || !r.embedding) continue;
        seenAt ??= performance.now();
        const sim = await bestLikeness(r.embedding, known);
        frames.push({ sim, real: r.real ?? 0, live: r.live ?? 0 });
        const last = frames.slice(-3);
        const two = frames.slice(-2);
        const avg = (k: "real" | "live") => last.reduce((n, f) => n + f[k], 0) / last.length;
        if (two.length === 2 && two.every((f) => f.sim >= MATCH) && last.length === 3 && avg("real") >= REAL && avg("live") >= LIVE) {
          closeStream(stream, video);
          stream = null;
          noteFace(true);
          if (Math.min(...two.map((f) => f.sim)) >= STRONG) void learnFace(r.embedding);
          setPhase("ok");
          window.setTimeout(onUnlock, 560);
          return;
        }
      }
      closeStream(stream, video);
      stream = null;
      if (!alive) return;
      // Nobody in front of the camera isn't a wrong face: it doesn't count against the tries.
      const tries = seenAt === null ? lock.faceFails : noteFace(false);
      setShake((n) => n + 1);
      setPhase(tries >= FACE_TRIES ? "paused" : "fail");
    })();
    return () => {
      alive = false;
      closeStream(stream, videoEl);
    };
    // The look starts once per attempt.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  const again = () => {
    setPhase("start");
    setAttempt((n) => n + 1);
  };

  // Coming back to the app looks again.
  const onShow = useEffectEvent(() => {
    if (document.visibilityState === "visible" && (phase === "fail" || phase === "scan")) again();
  });
  useEffect(() => {
    const listener = () => onShow();
    document.addEventListener("visibilitychange", listener);
    return () => document.removeEventListener("visibilitychange", listener);
  }, []);

  const openWithDevice = async () => {
    if (await askDeviceLock(lock.passkey, t("settings.appLock.biometricReason"))) {
      clearFaceFails();
      setPhase("ok");
      window.setTimeout(onUnlock, 560);
    }
  };

  const status: Key | null =
    phase === "ok"
      ? null
      : phase === "fail"
        ? "settings.appLock.faceNotYou"
        : phase === "paused"
          ? "settings.appLock.faceTooMany"
          : phase === "camera"
            ? "settings.appLock.faceNoCamera"
            : "settings.appLock.faceLooking";
  const name = deviceLockName();
  const deviceLabel: Key = native || name === "phone" ? "settings.appLock.usePhone" : name === "windows" ? "settings.appLock.useWindows" : "settings.appLock.useMac";
  const showWays = phase === "fail" || phase === "paused" || phase === "camera";
  return (
    <div className="flex w-full max-w-[340px] flex-col items-center text-center">
      {/* The camera is never shown on the lock: only the mark says it is looking. */}
      <video ref={videoRef} muted playsInline className="pointer-events-none fixed size-px opacity-0" aria-hidden />
      {/* With the PIN asked for, its own mark stands in for the face's. */}
      {phase !== "pin" && <FaceGlyph key={shake} state={phase === "ok" ? "ok" : phase === "scan" || phase === "start" ? "scan" : "fail"} size={88} />}
      <h1 id="app-lock-title" className={cn("text-[22px] font-semibold tracking-[-0.01em]", phase !== "pin" && "mt-7")}>
        {t("settings.appLock.lockedTitle")}
      </h1>
      {phase !== "pin" && (
        <p aria-live="polite" className="mt-2 min-h-[1.5rem] text-[15px] text-muted-foreground">
          {status ? t(status) : ""}
        </p>
      )}
      {phase === "pin" ? (
        <div className="face-step-in mt-6 w-full">
          <PinFlow
            steps={[{ key: "pin", title: t("settings.appLock.enter") }]}
            submitLabel={t("settings.appLock.unlock")}
            onSubmit={({ pin }) => checkAppPin(pin)}
            onDone={onUnlock}
          />
        </div>
      ) : (
        <div className={cn("mt-9 flex w-full flex-col items-center gap-2 transition-[opacity,transform] duration-300", showWays ? "opacity-100" : "pointer-events-none translate-y-1 opacity-0")} aria-hidden={!showWays}>
          {phase !== "paused" && phase !== "camera" && (
            <Button className="w-full" onClick={again} tabIndex={showWays ? 0 : -1}>
              {t("common.tryAgain")}
            </Button>
          )}
          {lock.backup === "device" ? (
            <Button variant={phase === "paused" || phase === "camera" ? "metal" : "ghost"} className="w-full" onClick={() => void openWithDevice()} tabIndex={showWays ? 0 : -1}>
              {t(deviceLabel)}
            </Button>
          ) : (
            <Button variant={phase === "paused" || phase === "camera" ? "metal" : "ghost"} className="w-full" onClick={() => setPhase("pin")} tabIndex={showWays ? 0 : -1}>
              {t("settings.appLock.faceEnterPin")}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function closeStream(stream: MediaStream | null, video: HTMLVideoElement | null) {
  for (const track of stream?.getTracks() ?? []) track.stop();
  if (video) video.srcObject = null;
}

// Settings → Privacy: turn the app lock on or off, change its PIN, and choose how long Parley can be away.
export function AppLockSettings() {
  const t = useT();
  const { toast } = useApp();
  const [lock, setLock] = useState<AppLock | null>(null);
  const [ask, setAsk] = useState<"set" | "change" | "off" | "toPin" | null>(null);
  const [face, setFace] = useState(false);
  const [canBiometric, setCanBiometric] = useState(false);
  // The lock lives in localStorage, which exists only after mount, so it is read here once.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setLock(readAppLock()), []);
  useEffect(() => {
    void biometricsAvailable().then(setCanBiometric);
  }, []);
  const refresh = () => setLock(readAppLock());
  const forget = () => void import("@/lib/face/template").then((m) => m.forgetFace());
  const after = (v: LockAfter) => (v === 0 ? t("settings.appLock.now") : v === 60_000 ? t("settings.appLock.oneMinute") : t("settings.appLock.fiveMinutes"));
  const cycle = () => {
    if (!lock) return;
    const next = LOCK_AFTER[(LOCK_AFTER.indexOf(lock.lockAfter) + 1) % LOCK_AFTER.length];
    setLockAfter(next);
    refresh();
  };
  // A camera is needed for the face: without one, the lock is a PIN from the start.
  const turnOn = () => (typeof navigator !== "undefined" && typeof navigator.mediaDevices?.getUserMedia === "function" ? setFace(true) : setAsk("set"));
  const turnOff = async () => {
    if (!lock) return;
    if (lock.hash) return setAsk("off");
    // A face lock whose way in is the device's lock: the device's lock says it is them.
    if (!(await askDeviceLock(lock.passkey, t("settings.appLock.biometricReason")))) return;
    turnOffAppLockChecked();
    forget();
    refresh();
    toast(t("settings.appLock.off"));
  };
  const faceToPin = () => {
    if (dropFace()) {
      forget();
      refresh();
      return;
    }
    setAsk("toPin");
  };
  return (
    <Group title={t("settings.appLock.title")}>
      <Row
        icon={ShieldCheck}
        title={t("settings.appLock.title")}
        chevron={false}
        trailing={<Switch checked={lock !== null} onChange={(v) => (v ? turnOn() : void turnOff())} label={t("settings.appLock.title")} />}
      />
      {lock && (
        <Reveal>
          <Row
            icon={ScanFace}
            title={t("settings.appLock.faceTitle")}
            chevron={false}
            trailing={<Switch checked={lock.method === "face"} onChange={(v) => (v ? setFace(true) : faceToPin())} label={t("settings.appLock.faceTitle")} />}
          />
        </Reveal>
      )}
      {lock?.method === "face" && (
        <Reveal>
          <Row icon={ScanFace} title={t("settings.appLock.faceRedo")} chevron={false} onClick={() => setFace(true)} />
        </Reveal>
      )}
      {lock && lock.hash !== "" && (
        <Reveal>
          <Row icon={KeyRound} title={t("settings.appLock.change")} chevron={false} onClick={() => setAsk("change")} />
        </Reveal>
      )}
      {lock && lock.method === "pin" && canBiometric && (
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
      <FaceSetup
        open={face}
        onClose={() => setFace(false)}
        onUsePin={() => {
          setFace(false);
          // Already locked with a PIN: nothing changes. Otherwise a PIN is set.
          if (lock?.method !== "pin") setAsk(lock?.hash ? null : lock ? "toPin" : "set");
        }}
        onDone={() => {
          setFace(false);
          refresh();
          toast(t("settings.appLock.on"));
        }}
      />
      <PinSheet
        open={ask === "set" || ask === "toPin"}
        onClose={() => setAsk(null)}
        title={ask === "toPin" ? t("settings.appLock.change") : t("settings.appLock.setTitle")}
        steps={[
          { key: "pin", title: t("settings.appLock.newPin") },
          { key: "again", title: t("settings.appLock.again"), confirms: "pin" },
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
          { key: "current", title: t("settings.appLock.currentPin") },
          { key: "next", title: t("settings.appLock.newPin") },
          { key: "again", title: t("settings.appLock.again"), confirms: "next" },
        ]}
        submitLabel={t("settings.appLock.change")}
        onSubmit={({ current, next }) => changeAppPin(current, next)}
        onDone={() => toast(t("settings.appLock.changed"))}
      />
      <PinSheet
        open={ask === "off"}
        onClose={() => setAsk(null)}
        title={t("settings.appLock.turnOff")}
        steps={[{ key: "pin", title: t("info.pin.enter") }]}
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
  const [step, setStep] = useState<"face" | "pin" | null>(null);
  const [wasOpen, setWasOpen] = useState(false);
  if (open !== wasOpen) {
    setWasOpen(open);
    setStep(open ? (typeof navigator !== "undefined" && typeof navigator.mediaDevices?.getUserMedia === "function" ? "face" : "pin") : null);
  }
  const close = () => {
    setStep(null);
    onClose();
  };
  return (
    <>
      <FaceSetup
        open={step === "face"}
        onClose={close}
        onUsePin={() => setStep("pin")}
        onDone={() => {
          close();
          toast(t("settings.appLock.on"));
          onDone();
        }}
      />
      <PinSheet
        open={step === "pin"}
        onClose={close}
        title={t("settings.appLock.setTitle")}
        steps={[
          { key: "pin", title: t("settings.appLock.newPin") },
          { key: "again", title: t("settings.appLock.again"), confirms: "pin" },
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
