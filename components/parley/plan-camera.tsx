"use client";

// The camera in a plan's Add photos: it stays open, so one photo or many are taken one after another, each dropping into the row
// above the shutter with when it was taken (the album's ruler stands on that), and all of them go together with Done.

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { Check, SwitchCamera, X, Zap, ZapOff } from "lucide-react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { useI18n } from "./i18n";
import { ensureDevice } from "./permission-store";
import { RollingText } from "./plan-expense";
import { useLayer, useMounted, useReduceMotion } from "./ui";

export type Take = { key: string; file: File; url: string; taken: number };
type Facing = "user" | "environment";
const openLens = (facing: Facing) => navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: facing, width: { ideal: 2560 }, height: { ideal: 1440 }, frameRate: { ideal: 30 } } });
const stop = (s: MediaStream | null) => s?.getTracks().forEach((t) => t.stop());

export function PlanCamera({ open, room, onClose, onDone }: { open: boolean; room: number; onClose: () => void; onDone: (takes: Take[]) => void }) {
  const mounted = useMounted();
  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div key="camera" role="dialog" data-plan-camera className="fixed inset-0 z-[80] bg-black text-white" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ type: "spring", visualDuration: 0.34, bounce: 0 }}>
          <Lens room={room} onClose={onClose} onDone={onDone} />
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

function Lens({ room, onClose, onDone }: { room: number; onClose: () => void; onDone: (takes: Take[]) => void }) {
  const { t, format } = useI18n();
  const reduce = useReduceMotion();
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const strip = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"asking" | "on" | "refused">("asking");
  const [facing, setFacing] = useState<Facing>("environment");
  const [lamp, setLamp] = useState(false);
  const [hasLamp, setHasLamp] = useState(false);
  const [turning, setTurning] = useState(false);
  const [blink, setBlink] = useState(0);
  const [takes, setTakes] = useState<Take[]>([]);
  const held = useRef(takes);
  useEffect(() => {
    held.current = takes;
  }, [takes]);
  const drop = useCallback(() => {
    for (const x of held.current) URL.revokeObjectURL(x.url);
    onClose();
  }, [onClose]);
  useLayer(true, drop);

  const start = useCallback(async (want: Facing) => {
    stop(stream.current);
    const s = await openLens(want);
    stream.current = s;
    const track = s.getVideoTracks()[0];
    const is = (track?.getSettings().facingMode as Facing | undefined) ?? (matchMedia("(pointer: coarse)").matches ? want : "user");
    setHasLamp(!!(track?.getCapabilities?.() as { torch?: boolean } | undefined)?.torch);
    setLamp(false);
    setFacing(is);
    const v = video.current;
    if (!v) return stop(s);
    v.srcObject = s;
    await v.play().catch(() => undefined);
  }, []);
  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        if (!(await ensureDevice("camera"))) throw new Error("refused");
        await start("environment");
        if (live) setState("on");
        else stop(stream.current);
      } catch {
        if (live) setState("refused");
      }
    })();
    return () => {
      live = false;
      stop(stream.current);
    };
  }, [start]);
  const turn = async () => {
    if (turning) return;
    haptic("rigid");
    setTurning(true);
    const was = facing;
    await start(was === "user" ? "environment" : "user").catch(() => start(was).catch(() => setState("refused")));
    setTurning(false);
  };
  const light = () => {
    const on = !lamp;
    setLamp(on);
    void stream.current?.getVideoTracks()[0]?.applyConstraints({ advanced: [{ torch: on } as MediaTrackConstraintSet] }).catch(() => setLamp(false));
  };
  const full = takes.length >= room;
  const shoot = async () => {
    const v = video.current;
    if (state !== "on" || turning || full || !v?.videoWidth) return;
    haptic("rigid");
    const taken = Date.now();
    setBlink((n) => n + 1);
    const c = document.createElement("canvas");
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext("2d")!.drawImage(v, 0, 0);
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.92));
    if (!blob) return;
    setTakes((l) => (l.length >= room ? l : [...l, { key: `c${taken}-${l.length}`, file: new File([blob], `photo-${taken}.jpg`, { type: "image/jpeg", lastModified: taken }), url: URL.createObjectURL(blob), taken }]));
    requestAnimationFrame(() => strip.current?.scrollTo({ left: strip.current.scrollWidth * (document.dir === "rtl" ? -1 : 1), behavior: reduce ? "auto" : "smooth" }));
  };
  const key = "grid size-12 place-items-center rounded-full glass-clear transition-[scale,opacity] duration-150 active:scale-90 disabled:opacity-40";
  return (
    <div className="flex h-dvh flex-col pt-[calc(env(safe-area-inset-top)+10px)] pb-[calc(env(safe-area-inset-bottom)+18px)]">
      <div className="relative mx-auto min-h-0 w-full max-w-[560px] flex-1 overflow-hidden rounded-[34px] bg-white/[0.06]">
        <video ref={video} muted playsInline className={cn("size-full object-cover transition-[opacity,filter] duration-300", state === "on" ? "opacity-100" : "opacity-0", facing === "user" && "-scale-x-100", turning && "blur-xl")} data-plan-camera-view />
        {state === "refused" && <p className="absolute inset-0 grid place-items-center px-10 text-center text-[16px] text-white/80">{t("media.permission.cameraBlocked")}</p>}
        {blink > 0 && !reduce && <span key={blink} aria-hidden className="me-blink pointer-events-none absolute inset-0 bg-white" />}
        <div className="absolute inset-x-3.5 top-3.5 flex justify-between">
          <button type="button" onClick={drop} aria-label={t("common.close")} className={key}>
            <X size={22} aria-hidden />
          </button>
          {hasLamp && (
            <button type="button" onClick={light} aria-label={t(lamp ? "settings.qr.torchOff" : "settings.qr.torchOn")} aria-pressed={lamp} className={cn(key, lamp && "bg-white text-black")}>
              {lamp ? <Zap size={20} fill="currentColor" aria-hidden /> : <ZapOff size={20} aria-hidden />}
            </button>
          )}
        </div>
        {/* What has been taken, the last at the end. */}
        <div ref={strip} className="absolute inset-x-0 bottom-0 flex gap-2 overflow-x-auto bg-[linear-gradient(180deg,transparent,rgb(0_0_0/0.4))] px-3.5 pt-10 pb-3.5 [scrollbar-width:none]" data-plan-camera-takes>
          <AnimatePresence initial={false}>
            {takes.map((x) => (
              <motion.div key={x.key} layout="position" className="relative h-[76px] w-[58px] shrink-0 overflow-hidden rounded-[14px] shadow-[0_0_0_1.5px_rgb(255_255_255/0.85),0_8px_20px_rgb(0_0_0/0.35)]" initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 2.1, y: 66 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.6 }} transition={{ type: "spring", visualDuration: 0.4, bounce: 0.24 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={x.url} alt={format.clock(x.taken)} draggable={false} className="size-full object-cover" />
                <button
                  type="button"
                  aria-label={t("calls.remove.remove")}
                  onClick={() => {
                    URL.revokeObjectURL(x.url);
                    setTakes((l) => l.filter((y) => y.key !== x.key));
                  }}
                  className="absolute end-1 top-1 grid size-5 place-items-center rounded-full bg-black/60 after:absolute after:-inset-2.5"
                >
                  <X size={11} strokeWidth={3} aria-hidden />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
      <div className="mx-auto grid w-full max-w-[420px] shrink-0 grid-cols-3 items-center px-7 pt-5">
        <button type="button" onClick={() => void turn()} disabled={state !== "on" || turning} aria-label={t("calls.control.flip")} className={cn(key, "justify-self-start")}>
          <motion.span animate={{ rotate: facing === "user" ? 180 : 0 }} transition={{ type: "spring", visualDuration: 0.4, bounce: 0.2 }}>
            <SwitchCamera size={22} aria-hidden />
          </motion.span>
        </button>
        <button type="button" onClick={() => void shoot()} disabled={state !== "on" || full} aria-label={t("media.attach.camera")} className="grid size-[78px] place-items-center justify-self-center rounded-full border-[4px] border-white transition-opacity disabled:opacity-35 [&:active>span]:scale-[0.86]" data-plan-camera-shoot>
          <span className="size-[62px] rounded-full bg-white transition-[scale] duration-100" />
        </button>
        <AnimatePresence>
          {takes.length > 0 && (
            <motion.button key="done" type="button" onClick={() => onDone(takes)} aria-label={t("common.done")} className="flex h-12 items-center gap-1.5 justify-self-end bg-white text-black rounded-full px-4 text-[17px] font-semibold tabular-nums" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={{ type: "spring", visualDuration: 0.34, bounce: 0.3 }} whileTap={{ scale: 0.94 }} data-plan-camera-done>
              <Check size={19} strokeWidth={2.6} aria-hidden />
              <RollingText text={format.number(takes.length)} />
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
