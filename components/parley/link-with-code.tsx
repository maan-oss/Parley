"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Camera, CameraOff, Laptop, Smartphone } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Translate } from "@/lib/i18n";
import { failure, type Failure } from "@/lib/i18n/errors";
import { claimDeviceLink, deviceLinkStatus, withdrawDeviceLink } from "@/app/actions";
import { useI18n } from "./i18n";
import { spring } from "./ui";

// What went wrong, as a code (errors.device.*), so it shows in the person's language and follows a change of it.
type Problem = Pick<Failure, "error" | "code" | "vars">;

// The six digits of a link code, one per cell. The same cells show the code on the signed-in device
// and take it on the new one, so the two screens read as one step.
export function CodeCells({ code, active = -1, className }: { code: string; active?: number; className?: string }) {
  return (
    <div aria-hidden dir="ltr" className={cn("grid grid-cols-[repeat(3,1fr)_10px_repeat(3,1fr)] gap-1.5", className)}>
      {Array.from({ length: 6 }, (_, i) => (
        <span
          key={i}
          style={{ gridColumn: i < 3 ? i + 1 : i + 2 }}
          className={cn(
            "glass grid h-14 place-items-center rounded-2xl text-[26px] font-semibold tabular-nums transition-[box-shadow,transform] duration-150",
            i === active && "ring-2 ring-foreground/35",
          )}
        >
          {code[i] ?? ""}
        </span>
      ))}
    </div>
  );
}

// The server names a device "Chrome on Linux" (deviceLabel in lib/server/accounts.ts). The browser and system
// names stay as they are; the words that join them ("{browser} on {os}") and the fallbacks for ones it couldn't
// tell ("Browser", "Unknown device") are put in the person's language here.
export function deviceName(label: string, t: Translate): string {
  const m = /^(.+) on (.+)$/.exec(label);
  if (!m) return label;
  const browser = m[1] === "Browser" ? t("settings.devices.browser") : m[1];
  const os = m[2] === "Unknown device" ? t("settings.devices.unknownOs") : m[2];
  return t("settings.devices.label", { browser, os });
}

// A phone or a computer, going by the browser's name ("Safari on iPhone", "Chrome on Linux").
export function DeviceIcon({ device, size, strokeWidth = 1.6 }: { device: string; size: number; strokeWidth?: number }) {
  return /iPhone|Android/.test(device) ? <Smartphone size={size} strokeWidth={strokeWidth} /> : <Laptop size={size} strokeWidth={strokeWidth} />;
}

type Found = { token: string } | { code: string } | null;

// What a scanned QR code holds: the sign-in address with a link token, or (from another app) just the digits.
function readScan(text: string): Found {
  const raw = text.trim();
  if (/^\d{6}$/.test(raw)) return { code: raw };
  try {
    const url = new URL(raw);
    const token = url.searchParams.get("link");
    if (token && /^[A-Za-z0-9_-]{32,128}$/.test(token)) return { token };
  } catch {
    // Not an address.
  }
  return null;
}

interface Detector {
  detect(source: ImageBitmapSource): Promise<{ rawValue: string }[]>;
}

// The browser's own QR reader, where it has one that reads QR codes.
async function qrDetector(): Promise<Detector | null> {
  const BD = (window as unknown as { BarcodeDetector?: { new (o: { formats: string[] }): Detector; getSupportedFormats?: () => Promise<string[]> } }).BarcodeDetector;
  if (!BD) return null;
  try {
    const formats = (await BD.getSupportedFormats?.()) ?? [];
    return formats.includes("qr_code") ? new BD({ formats: ["qr_code"] }) : null;
  } catch {
    return null;
  }
}

// Reads the QR code in a picture (Scan from a photo): the browser's own reader where it has one, otherwise jsQR, on the
// picture at most 1600 pixels across and again at 800 (a code that fills a large photo reads better smaller). Null when
// there is none it can read; throws when the file isn't a picture.
export async function decodeQrImage(file: Blob): Promise<string | null> {
  const bmp = await createImageBitmap(file);
  try {
    const detector = await qrDetector();
    if (detector) {
      const hit = (await detector.detect(bmp).catch(() => []))[0]?.rawValue;
      if (hit) return hit;
    }
    const jsQR = (await import("jsqr")).default;
    for (const side of [1600, 800]) {
      const k = Math.min(1, side / Math.max(bmp.width, bmp.height));
      const w = Math.max(1, Math.round(bmp.width * k));
      const h = Math.max(1, Math.round(bmp.height * k));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return null;
      ctx.drawImage(bmp, 0, 0, w, h);
      const text = jsQR(ctx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: "attemptBoth" })?.data;
      if (text) return text;
    }
    return null;
  } finally {
    bmp.close();
  }
}

// Reads QR codes from the camera: the browser's own BarcodeDetector where it has one, otherwise jsQR on
// frames drawn to a canvas. Stops the camera as soon as it finds one, or when it is closed. `hint` is the line
// over the picture once the camera is on (by default, how to scan a link code). Also the Scan code tab of
// Settings → QR code (qr-code.tsx).
export function QrScanner({ onFound, onClose, hint }: { onFound: (text: string) => void; onClose: (problem?: Problem) => void; hint?: string }) {
  const t = useI18n().t;
  const video = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const found = useRef(onFound);
  const close = useRef(onClose);
  useEffect(() => {
    found.current = onFound;
    close.current = onClose;
  });

  useEffect(() => {
    let stream: MediaStream | null = null;
    let timer: number | undefined;
    let stopped = false;
    const canvas = document.createElement("canvas");
    const stop = () => {
      stopped = true;
      window.clearTimeout(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };

    void (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
      } catch {
        if (!stopped) close.current(failure("device.cameraUnavailable"));
        return;
      }
      if (stopped) return stop();
      const el = video.current;
      if (!el) return stop();
      el.srcObject = stream;
      await el.play().catch(() => {});
      setReady(true);
      const detector = await qrDetector();
      const jsQR = detector ? null : (await import("jsqr")).default;
      const scan = async () => {
        if (stopped) return;
        let text: string | null = null;
        if (el.videoWidth > 0) {
          if (detector) {
            text = (await detector.detect(el).catch(() => []))[0]?.rawValue ?? null;
          } else if (jsQR) {
            const w = el.videoWidth;
            const h = el.videoHeight;
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext("2d", { willReadFrequently: true });
            if (ctx) {
              ctx.drawImage(el, 0, 0, w, h);
              text = jsQR(ctx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: "attemptBoth" })?.data ?? null;
            }
          }
        }
        if (stopped) return;
        if (text) {
          stop();
          found.current(text);
          return;
        }
        timer = window.setTimeout(() => void scan(), 220);
      };
      void scan();
    })();
    return stop;
  }, []);

  return (
    <div className="relative overflow-hidden rounded-[26px] bg-black">
      <video ref={video} playsInline muted aria-label={t("calls.device.cameraView")} className="aspect-square w-full object-cover" />
      {/* The frame to aim the code into. */}
      <div aria-hidden className="pointer-events-none absolute inset-[16%]">
        {["top-0 left-0 border-t-[3px] border-l-[3px] rounded-tl-[18px]", "top-0 right-0 border-t-[3px] border-r-[3px] rounded-tr-[18px]", "bottom-0 left-0 border-b-[3px] border-l-[3px] rounded-bl-[18px]", "right-0 bottom-0 border-r-[3px] border-b-[3px] rounded-br-[18px]"].map((c) => (
          <span key={c} className={cn("absolute size-9 border-white/90", c)} />
        ))}
      </div>
      <p className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-4 pt-8 pb-3 text-center text-[13px] text-white/90" role="status">
        {ready ? (hint ?? t("calls.device.pointCamera")) : t("calls.device.startingCamera")}
      </p>
    </div>
  );
}

type Waiting = { device: string };

// "Link with a code" on the sign-in screen. The person scans the QR code or types the six digits, then
// waits here while their other device decides. Nothing about the password is asked for or sent.
export function LinkWithCode({ initialToken, onSignedIn, onBack }: { initialToken: string | null; onSignedIn: () => void; onBack: () => void }) {
  const [code, setCode] = useState("");
  const [focused, setFocused] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Problem | null>(null);
  const [waiting, setWaiting] = useState<Waiting | null>(null);
  const { t, errorText } = useI18n();
  const tried = useRef(false);
  const still = useReducedMotion();
  const done = useRef(onSignedIn);
  useEffect(() => {
    done.current = onSignedIn;
  });

  const claim = async (input: { code?: string; token?: string }) => {
    setBusy(true);
    setError(null);
    try {
      const res = await claimDeviceLink(input);
      if (!res.ok) {
        setError(res);
        setCode("");
        return;
      }
      setWaiting({ device: res.device });
    } catch {
      setError(failure("network"));
    } finally {
      setBusy(false);
    }
  };

  // Opened from a phone's camera: the address carries the token, so it is used straight away, once.
  useEffect(() => {
    if (!initialToken || tried.current) return;
    tried.current = true;
    window.history.replaceState(null, "", window.location.pathname);
    void Promise.resolve().then(() => claim({ token: initialToken }));
  }, [initialToken]);

  // While waiting, ask how the request stands every second and a half.
  useEffect(() => {
    if (!waiting) return;
    let alive = true;
    let timer: number | undefined;
    const poll = async () => {
      const res = await deviceLinkStatus().catch(() => ({ state: "waiting" as const }));
      if (!alive) return;
      if (res.state === "approved") return done.current();
      if (res.state === "waiting") {
        timer = window.setTimeout(() => void poll(), 1500);
        return;
      }
      setWaiting(null);
      setError(
        failure(res.state === "denied" ? "device.denied" : res.state === "expired" ? "device.noAnswer" : res.state === "cancelled" ? "device.cancelled" : "device.gone"),
      );
    };
    timer = window.setTimeout(() => void poll(), 1200);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [waiting]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (code.length !== 6) return setError(failure("device.allDigits"));
    void claim({ code });
  };

  const onScanned = (text: string) => {
    setScanning(false);
    const found = readScan(text);
    if (!found) return setError(failure("device.notParleyQr"));
    void claim(found);
  };

  if (waiting) {
    // The device's name stands out in the sentence, wherever the language puts it.
    const [before, after = ""] = t("calls.device.waitingText", { device: "\u0000" }).split("\u0000");
    return (
      <div className="flex flex-col items-center gap-5 pt-2 text-center">
        <span className="relative grid size-24 place-items-center">
          {/* A slow pulse while waiting. Without motion, a still ring. */}
          <motion.span
            aria-hidden
            className="absolute inset-0 rounded-full border border-foreground/25"
            animate={still ? { scale: 1.12, opacity: 0.5 } : { scale: [1, 1.35], opacity: [0.7, 0] }}
            transition={still ? { duration: 0 } : { duration: 1.8, repeat: Infinity, ease: "easeOut" }}
          />
          <span className="metal grid size-20 place-items-center rounded-full">
            <DeviceIcon device={waiting.device} size={34} />
          </span>
        </span>
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.01em]">{t("calls.device.waiting")}</h1>
          <p className="mx-auto mt-2 max-w-[32ch] text-[15px] leading-relaxed text-muted-foreground" role="status">
            {before}
            <bdi className="font-medium text-foreground">{deviceName(waiting.device, t)}</bdi>
            {after}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setWaiting(null);
            void withdrawDeviceLink();
          }}
          className="glass inline-flex h-11 items-center justify-center rounded-full px-6 text-[15px] font-medium"
        >
          {t("common.cancel")}
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="text-center">
        <h1 className="text-[24px] font-bold tracking-[-0.01em]">{t("auth.link.withCode")}</h1>
        <p className="mx-auto mt-2 max-w-[34ch] text-[14.5px] leading-relaxed text-muted-foreground">
          {t("calls.device.howTo", { settings: t("chats.nav.settings"), devices: t("settings.section.devices"), link: t("calls.device.title") })}
        </p>
      </div>

      <AnimatePresence initial={false} mode="wait">
        {scanning ? (
          <motion.div key="scan" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }} transition={spring} className="flex flex-col gap-3">
            <QrScanner
              onFound={onScanned}
              onClose={(problem) => {
                setScanning(false);
                if (problem) setError(problem);
              }}
            />
            <button type="button" onClick={() => setScanning(false)} className="glass inline-flex h-11 items-center justify-center gap-2 rounded-full text-[15px] font-medium">
              <CameraOff size={17} /> {t("calls.device.stopScanning")}
            </button>
          </motion.div>
        ) : (
          <motion.button
            key="start"
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setError(null);
              setScanning(true);
            }}
            disabled={busy}
            className="glass inline-flex h-12 items-center justify-center gap-2 rounded-full text-[15.5px] font-semibold disabled:opacity-40"
          >
            <Camera size={18} /> {t("calls.device.scan")}
          </motion.button>
        )}
      </AnimatePresence>

      <form onSubmit={onSubmit} className="flex flex-col gap-3">
        <p className="text-center text-[13px] text-muted-foreground">{t("calls.device.orTypeDigits")}</p>
        <label className="relative block">
          <input
            aria-label={t("calls.device.codeField")}
            value={code}
            onChange={(e) => {
              const next = e.target.value.replace(/\D/g, "").slice(0, 6);
              setCode(next);
              setError(null);
              if (next.length === 6 && !busy) void claim({ code: next });
            }}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            disabled={busy}
            className="absolute inset-0 z-10 w-full cursor-text opacity-0"
          />
          <CodeCells code={code} active={focused ? Math.min(code.length, 5) : -1} />
        </label>

        {error && (
          <p role="alert" className="rounded-2xl bg-(--danger)/10 px-4 py-3 text-[14px] leading-relaxed text-(--danger)">
            {errorText(error)}
          </p>
        )}

        <button type="submit" disabled={busy || code.length !== 6} className="metal inline-flex h-12 w-full items-center justify-center rounded-full text-[15.5px] font-semibold transition-transform active:scale-[0.98] disabled:opacity-40">
          {busy ? t("calls.device.checking") : t("calls.device.linkThis")}
        </button>
      </form>

      <button type="button" onClick={onBack} className="self-center text-[14px] font-medium text-muted-foreground underline-offset-4 hover:underline">
        {t("auth.link.backToSignIn")}
      </button>
    </div>
  );
}
