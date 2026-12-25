"use client";

// Setting up face unlock, the way an iPhone sets up its face: the camera in a circle, a ring of marks round it that turn green
// as the head turns towards them, twice, then the way in for when the face can't be seen (the device's own lock, or a PIN
// where there is none). The face's numbers are kept sealed on this device (lib/face/template.ts); no picture is kept or sent.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { closeCamera, keepFaceFiles, likeness, loadFace, openCamera, readFace, type FaceRead } from "@/lib/face/engine";
import { keepFace } from "@/lib/face/template";
import { deviceLockKind, deviceLockName, askDeviceLock, makePasskeyLock, type DeviceLockKind } from "@/lib/face/device-lock";
import { setFaceLock } from "@/lib/app-lock";
import { failure } from "@/lib/i18n/errors";
import { cn } from "@/lib/cn";
import { Button, CloseX } from "./ui";
import { PinFlow } from "./chat-sheets";
import { FaceGlyph } from "./face-glyph";
import { useT } from "./i18n";
import type { Key } from "@/lib/i18n";

const TICKS = 72;
// How far the nose has to point from where it started (in face widths) to light the marks that way.
const TURN = 0.06;
// The marks either side of where the nose points that light with it.
const SPREAD = 2;
// Lit this many and the rest light themselves.
const ENOUGH = 62;
const FULL_EVERY_MS = 380;

type Step = "intro" | "scan1" | "between" | "scan2" | "backup" | "done" | "camera";
type Look = { embedding: number[]; m: number; sector: number };

// Where the face is in the circle, as a hint, or null when it is where it should be. The circle shows the middle square of
// the camera's frame (object-cover), so the box is measured against that square.
function placement(r: FaceRead, frameW: number, frameH: number): Key | null {
  if (r.count === 0 || !r.box) return "settings.appLock.faceCenter";
  if (r.count > 1) return "settings.appLock.faceOne";
  const side = Math.min(frameW, frameH);
  const offX = (frameW - side) / 2 / frameW;
  const offY = (frameH - side) / 2 / frameH;
  const scaleX = frameW / side;
  const scaleY = frameH / side;
  const [x, y, w, h] = r.box;
  const cx = (x + w / 2 - offX) * scaleX;
  const cy = (y + h / 2 - offY) * scaleY;
  const width = w * scaleX;
  if (width < 0.3) return "settings.appLock.faceCloser";
  if (width > 0.92) return "settings.appLock.faceBack";
  if (Math.abs(cx - 0.5) > 0.2 || Math.abs(cy - 0.5) > 0.22) return "settings.appLock.faceCenter";
  return null;
}

const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

export function FaceSetup({ open, onClose, onDone, onUsePin }: { open: boolean; onClose: () => void; onDone: () => void; onUsePin: () => void }) {
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);
  if (!mounted || !open) return null;
  return createPortal(<FaceSetupScreen onClose={onClose} onDone={onDone} onUsePin={onUsePin} />, document.body);
}

function FaceSetupScreen({ onClose, onDone, onUsePin }: { onClose: () => void; onDone: () => void; onUsePin: () => void }) {
  const t = useT();
  const [step, setStep] = useState<Step>("intro");
  const [lit, setLit] = useState<boolean[]>(() => Array(TICKS).fill(false));
  const [hint, setHint] = useState<Key>("settings.appLock.faceReady");
  const [ready, setReady] = useState(false);
  const [mismatch, setMismatch] = useState(false);
  const [lockKind, setLockKind] = useState<DeviceLockKind | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  // The camera's picture shows as soon as the camera is on, not once the face models have arrived (about 13 MB, which on a
  // phone's connection kept the circle blank for a long while).
  const [streaming, setStreaming] = useState(false);
  const looks = useRef<{ scan1: Look[]; scan2: Look[] }>({ scan1: [], scan2: [] });
  const scanning = step === "scan1" || step === "scan2";
  const cameraOn = scanning || step === "between";

  // The library starts loading as soon as the screen opens, and the device's lock is looked up for the last step.
  useEffect(() => {
    void loadFace().catch(() => undefined);
    void keepFaceFiles();
    void deviceLockKind().then(setLockKind);
  }, []);

  // Escape leaves, as on every sheet.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  // The camera, on from the first scan to the end of the second.
  useEffect(() => {
    if (!cameraOn || streamRef.current) return;
    let alive = true;
    const video = videoRef.current;
    if (!video) return;
    // A camera that hasn't started in 15 seconds is given up on (and closed if it starts after).
    const opening = openCamera(video);
    let gaveUp = false;
    void Promise.race([opening, new Promise<MediaStream>((_, no) => setTimeout(() => no(new Error("camera too slow")), 15_000))])
      .catch((err: unknown) => {
        gaveUp = true;
        void opening.then((late) => closeCamera(late, video), () => undefined);
        throw err;
      })
      .then((stream) => {
        if (gaveUp) return;
        if (!alive) return closeCamera(stream, video);
        streamRef.current = stream;
        setStreaming(true);
      })
      .catch(() => alive && setStep("camera"));
    return () => {
      alive = false;
    };
  }, [cameraOn]);
  useEffect(() => {
    if (cameraOn) return;
    closeCamera(streamRef.current, videoRef.current);
    streamRef.current = null;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStreaming(false);
  }, [cameraOn]);
  useEffect(() => () => closeCamera(streamRef.current, videoRef.current), []);

  // One scan: the ring lights where the nose points, and looks are taken along the way.
  useEffect(() => {
    if (!scanning) return;
    let alive = true;
    const which = step === "scan1" ? "scan1" : "scan2";
    const marks = Array<boolean>(TICKS).fill(false);
    const taken: Look[] = [];
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLit(marks.slice());
    let base: { x: number; y: number } | null = null;
    const starts: { x: number; y: number }[] = [];
    let lastFull = 0;
    let finishing = false;
    void (async () => {
      // The face models are about 13 MB: on a slow line they can take a while, but never forever. Past half a minute the
      // screen says the camera can't be used here, with the PIN as the way on, rather than "Getting ready" for good.
      try {
        await Promise.race([loadFace(), new Promise((_, no) => setTimeout(() => no(new Error("face models too slow")), 30_000))]);
      } catch {
        if (alive) setStep("camera");
        return;
      }
      if (alive) {
        setReady(true);
        setHint("settings.appLock.faceCenter");
      }
      while (alive) {
        const video = videoRef.current;
        if (!video || video.readyState < 2 || !streamRef.current) {
          await nextFrame();
          continue;
        }
        const now = performance.now();
        const full = now - lastFull > FULL_EVERY_MS;
        let r: FaceRead;
        try {
          r = await readFace(video, full);
        } catch {
          await nextFrame();
          continue;
        }
        if (!alive) return;
        if (full) lastFull = now;
        const off = placement(r, video.videoWidth || 640, video.videoHeight || 480);
        if (off || !r.turn) {
          // Only "centre your face" until it is first placed; after that the ring stays, and the hint says what is wrong.
          setHint(off ?? "settings.appLock.faceCenter");
          await nextFrame();
          continue;
        }
        if (!base) {
          starts.push(r.turn);
          if (starts.length < 5) {
            setHint("settings.appLock.faceCenter");
            await nextFrame();
            continue;
          }
          const xs = starts.map((s) => s.x).sort((a, b) => a - b);
          const ys = starts.map((s) => s.y).sort((a, b) => a - b);
          base = { x: xs[2], y: ys[2] };
        }
        // Only in a build made for testing (NEXT_PUBLIC_PARLEY_FACE_TEST=1): a test turns the head for a camera that can't (a
        // still photo as the camera). Any other build leaves this out.
        const fake = process.env.NEXT_PUBLIC_PARLEY_FACE_TEST === "1" ? (window as Window & { __parleyFaceTurn?: { x: number; y: number } }).__parleyFaceTurn : undefined;
        const dx = fake ? fake.x : r.turn.x - base.x;
        const dy = fake ? fake.y : r.turn.y - base.y;
        const m = Math.hypot(dx, dy);
        const angle = (Math.atan2(dy, dx) + 2 * Math.PI) % (2 * Math.PI);
        const sector = Math.round((angle / (2 * Math.PI)) * TICKS) % TICKS;
        if (m >= TURN) {
          let changed = false;
          for (let k = -SPREAD; k <= SPREAD; k++) {
            const i = (sector + k + TICKS) % TICKS;
            if (!marks[i]) {
              marks[i] = true;
              changed = true;
            }
          }
          if (changed) setLit(marks.slice());
        }
        if (full && r.embedding) {
          // A few looks straight on, and one for each part of the ring the head has turned to.
          const straight = taken.filter((l) => l.m < TURN * 0.8);
          if (m < TURN * 0.8 ? straight.length < 3 : taken.filter((l) => l.m >= TURN * 0.8 && Math.abs(l.sector - sector) < 9).length === 0 && taken.length < 10) {
            taken.push({ embedding: r.embedding, m, sector });
          }
        }
        const count = marks.filter(Boolean).length;
        const hasStraight = taken.some((l) => l.m < TURN * 0.8);
        if (count >= ENOUGH && !finishing) {
          if (!hasStraight) {
            setHint("settings.appLock.faceLookStraight");
            await nextFrame();
            continue;
          }
          finishing = true;
          // The rest of the ring lights round in a sweep, as the last of it is done.
          for (let i = 0; i < TICKS; i++) {
            if (marks[i]) continue;
            marks[i] = true;
            setLit(marks.slice());
            await new Promise((res) => setTimeout(res, 14));
          }
          looks.current[which] = taken;
          if (which === "scan2") {
            // The second scan must be the same person as the first.
            const a = looks.current.scan1.filter((l) => l.m < TURN * 0.8)[0]?.embedding;
            const b = taken.filter((l) => l.m < TURN * 0.8)[0]?.embedding;
            if (a && b && (await likeness(a, b)) < 0.5) {
              looks.current = { scan1: [], scan2: [] };
              if (alive) {
                setMismatch(true);
                setStep("scan1");
              }
              return;
            }
          }
          await new Promise((res) => setTimeout(res, 380));
          if (!alive) return;
          setMismatch(false);
          setStep(which === "scan1" ? "between" : "backup");
          return;
        }
        setHint(which === "scan1" ? "settings.appLock.faceCircle" : "settings.appLock.faceAgain");
        await nextFrame();
      }
    })();
    return () => {
      alive = false;
    };
  }, [scanning, step]);

  const enrolled = () => [...looks.current.scan1, ...looks.current.scan2].map((l) => l.embedding);

  const finish = async (way: Parameters<typeof setFaceLock>[0]) => {
    setSaveFailed(false);
    if (!(await keepFace({ enrolled: enrolled(), adaptive: [] }))) return setSaveFailed(true);
    const done = await setFaceLock(way);
    if (!done.ok) return setSaveFailed(true);
    setStep("done");
  };

  const addDeviceLock = async () => {
    if (busy) return;
    setBusy(true);
    try {
      if (lockKind === "native") {
        if (await askDeviceLock(undefined, t("settings.appLock.biometricReason"))) await finish({ kind: "device" });
      } else if (lockKind === "passkey") {
        const passkey = await makePasskeyLock(t("settings.appLock.passkeyName"));
        if (passkey) await finish({ kind: "device", passkey });
      }
    } finally {
      setBusy(false);
    }
  };

  const name = deviceLockName();
  const backupLine: Key = lockKind === "native" || name === "phone" ? "settings.appLock.backupPhone" : name === "windows" ? "settings.appLock.backupWindows" : "settings.appLock.backupMac";

  let body: ReactNode;
  if (step === "intro") {
    body = (
      <Stage
        top={<FaceGlyph state="idle" size={96} className="face-glyph-intro" />}
        title={t("settings.appLock.faceIntroTitle")}
        text={t("settings.appLock.faceIntroBody")}
        actions={
          <>
            <Button className="w-full" onClick={() => setStep("scan1")}>
              {t("settings.appLock.faceStart")}
            </Button>
            <Button variant="ghost" className="w-full" onClick={onUsePin}>
              {t("settings.appLock.faceUsePin")}
            </Button>
          </>
        }
      />
    );
  } else if (step === "camera") {
    body = (
      <Stage
        top={<FaceGlyph state="fail" size={96} />}
        title={t("settings.appLock.faceNoCamera")}
        text={t("settings.appLock.faceNoCameraBody")}
        actions={
          <>
            <Button className="w-full" onClick={() => setStep("scan1")}>
              {t("common.tryAgain")}
            </Button>
            <Button variant="ghost" className="w-full" onClick={onUsePin}>
              {t("settings.appLock.faceUsePin")}
            </Button>
          </>
        }
      />
    );
  } else if (step === "backup") {
    body = (
      <Stage
        // Choosing a PIN shows the PIN's own mark, so the face's steps aside.
        top={lockKind === null ? null : <FaceGlyph state="idle" size={96} />}
        title={t("settings.appLock.backupTitle")}
        text={lockKind ? t(backupLine) : t("settings.appLock.backupPin")}
        actions={
          lockKind === undefined ? null : lockKind ? (
            <>
              <Button className="w-full" disabled={busy} onClick={() => void addDeviceLock()}>
                {t("settings.appLock.faceContinue")}
              </Button>
              <Button variant="ghost" className="w-full" onClick={() => setLockKind(null)}>
                {t("settings.appLock.faceUsePin")}
              </Button>
            </>
          ) : (
            <div className="w-full">
              <PinFlow
                steps={[
                  { key: "pin", title: t("settings.appLock.newPin"), digits: 6 },
                  { key: "again", title: t("settings.appLock.again"), confirms: "pin", digits: 6 },
                ]}
                submitLabel={t("settings.appLock.faceContinue")}
                onSubmit={async ({ pin }) => {
                  if (!(await keepFace({ enrolled: enrolled(), adaptive: [] }))) return failure("appLock.storage");
                  return setFaceLock({ kind: "pin", pin });
                }}
                onDone={() => setStep("done")}
              />
            </div>
          )
        }
        note={saveFailed ? t("errors.appLock.storage") : undefined}
      />
    );
  } else if (step === "done") {
    body = (
      <Stage
        top={<FaceGlyph state="ok" size={96} />}
        title={t("settings.appLock.faceDone")}
        text={t("settings.appLock.faceDoneBody")}
        actions={
          <Button className="w-full" onClick={onDone}>
            {t("common.done")}
          </Button>
        }
      />
    );
  }

  const ringStep = step === "scan1" || step === "scan2" || step === "between";
  const title = step === "between" ? t("settings.appLock.faceFirstDone") : mismatch && step === "scan1" ? t("settings.appLock.faceMismatch") : t("settings.appLock.faceIntroTitle");
  return (
    <div role="dialog" aria-modal="true" aria-label={t("settings.appLock.faceIntroTitle")} className="face-setup fixed inset-0 z-[460] flex flex-col bg-background text-foreground">
      <div className="flex h-[calc(env(safe-area-inset-top)+56px)] shrink-0 items-center justify-end px-3 pt-[env(safe-area-inset-top)]">
        {step !== "done" && <CloseX label={t("common.cancel")} onClick={onClose} />}
      </div>
      {/* The camera stays in the page through both scans, so it opens once. */}
      <div className={cn("flex min-h-0 flex-1 flex-col items-center justify-center px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]", !ringStep && "hidden")}>
        <h1 key={title} className="face-step-in text-center text-[22px] font-semibold tracking-[-0.01em]">
          {title}
        </h1>
        <p aria-live="polite" className="mt-2 min-h-[2.75rem] max-w-[320px] text-center text-[15px] leading-snug text-muted-foreground">
          {step === "between" ? t("settings.appLock.faceFirstDoneBody") : ready ? t(hint) : t("settings.appLock.faceReady")}
        </p>
        <Viewfinder lit={lit} videoRef={videoRef} live={streaming && (scanning || step === "between")} done={step === "between"} />
        <div className="mt-8 flex h-11 w-full max-w-[340px] items-center justify-center">
          {step === "between" && (
            <Button className="face-step-in w-full" onClick={() => setStep("scan2")}>
              {t("settings.appLock.faceContinue")}
            </Button>
          )}
        </div>
      </div>
      {!ringStep && <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">{body}</div>}
    </div>
  );
}

function Stage({ top, title, text, actions, note }: { top: ReactNode; title: string; text: string; actions: ReactNode; note?: string }) {
  return (
    <div key={title} className="face-step-in flex w-full max-w-[340px] flex-col items-center text-center">
      {top}
      <h1 className={cn("text-[24px] font-semibold tracking-[-0.015em]", top && "mt-7")}>{title}</h1>
      <p className="mt-2.5 text-[15.5px] leading-relaxed text-muted-foreground">{text}</p>
      {note && <p className="mt-3 text-[14px] text-(--danger)">{note}</p>}
      <div className="mt-9 flex w-full flex-col items-center gap-2">{actions}</div>
    </div>
  );
}

// The camera in a circle, mirrored like a mirror, inside a ring of marks.
function Viewfinder({ lit, videoRef, live, done }: { lit: boolean[]; videoRef: React.RefObject<HTMLVideoElement | null>; live: boolean; done: boolean }) {
  const size = 300;
  const c = size / 2;
  const inner = c - 26;
  const outer = c - 14;
  return (
    <div className="relative mt-6 aspect-square w-[min(78vw,300px)]">
      <svg viewBox={`0 0 ${size} ${size}`} className={cn("face-ring absolute inset-0 size-full", done && "face-ring-done")} aria-hidden>
        {lit.map((on, i) => (
          <g key={i} transform={`rotate(${(i * 360) / TICKS + 90} ${c} ${c})`}>
            <line x1={c} y1={c - inner} x2={c} y2={c - outer} data-on={on || undefined} style={{ transitionDelay: on ? "0ms" : undefined }} />
          </g>
        ))}
      </svg>
      <div className="absolute inset-[34px] overflow-hidden rounded-full bg-foreground/[0.06]">
        <video ref={videoRef} muted playsInline autoPlay className={cn("size-full -scale-x-100 object-cover transition-opacity duration-500", live ? "opacity-100" : "opacity-0")} />
        {!live && !done && <div className="face-shimmer absolute inset-0" />}
      </div>
    </div>
  );
}
