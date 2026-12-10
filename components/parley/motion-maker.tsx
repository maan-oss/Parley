"use client";

import { useEffect, useRef, useState } from "react";
import { recordCanvas } from "@/lib/record-loop";
import { cn } from "@/lib/cn";
import { useI18n } from "./i18n";
import { Button, Sheet } from "./ui";

// The longest part of a video kept as a moving profile photo. It loops, silent, so a few seconds is enough.
export const CLIP_SECONDS = 6;
// The clip's square: as large as a moving photo is ever shown opened, so it stays sharp there too.
const FRAME = 720;
// Each frame a touch clearer than the phone's own video, as a photo app's auto-enhance does: a little more contrast and
// colour, the shadows lifted a shade. Subtle on purpose: a face must still look like itself.
const ENHANCE = "contrast(1.06) saturate(1.12) brightness(1.03)";
// The knob's width. The native range input uses a thumb of the same width, so the two line up exactly.
const KNOB = 24;

// m:ss, for the place a clip starts.
function clock(seconds: number): string {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

// Resolves once the video has moved to `at`. A position it is already at needs no wait, and a seek that never lands is let go.
function seek(video: HTMLVideoElement, at: number): Promise<void> {
  if (Math.abs(video.currentTime - at) < 0.02) return Promise.resolve();
  return new Promise((done) => {
    const finish = () => {
      video.removeEventListener("seeked", finish);
      clearTimeout(timer);
      done();
    };
    const timer = setTimeout(finish, 1500);
    video.addEventListener("seeked", finish);
    video.currentTime = at;
  });
}

// Where the clip starts, along the whole video. The bar fills from its start to the knob: the fill grows as the knob moves on and
// empties as it comes back. A pill above the knob shows the time the clip starts at. The native range input sits over the bar, so
// dragging, the keyboard and screen readers all work as they do for any slider.
function StartSlider({ value, max, label, shown, disabled, onChange }: { value: number; max: number; label: string; shown: string; disabled: boolean; onChange: (to: number) => void }) {
  const { dir } = useI18n();
  const rtl = dir === "rtl";
  const share = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  // The bar runs left to right, or right to left in a right-to-left language, so the fill always starts where the bar starts.
  // The knob's centre runs from half a knob in from each end, so the bar's ends are the knob's edges at either end and the bar
  // lines up with the buttons under it. The native input's thumb travels the same way.
  const x = rtl ? 1 - share : share;
  const along = (f: number) => `calc(${KNOB / 2}px + (100% - ${KNOB}px) * ${f.toFixed(4)})`;
  const at = along(x);
  return (
    <div className="relative h-14 w-full touch-none select-none">
      <div aria-hidden className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 overflow-hidden rounded-full bg-foreground/12">
        <div className="absolute inset-y-0 bg-foreground" style={rtl ? { right: 0, width: along(share) } : { left: 0, width: along(share) }} />
      </div>
      <input
        type="range"
        min={0}
        max={max}
        step={0.1}
        value={value}
        disabled={disabled}
        dir={dir}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={label}
        aria-valuetext={shown}
        className={cn(
          "absolute inset-0 m-0 size-full cursor-pointer appearance-none bg-transparent opacity-0 disabled:cursor-default",
          "[&::-webkit-slider-thumb]:size-6 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:border-0 [&::-webkit-slider-thumb]:bg-transparent",
          "[&::-moz-range-thumb]:size-6 [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-transparent",
        )}
      />
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <span
          className="absolute top-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white shadow-[0_2px_10px_rgb(0_0_0/0.22)] ring-1 ring-black/10 transition-shadow"
          style={{ left: at, width: KNOB, height: KNOB }}
        />
        <span
          className="absolute bottom-[calc(50%+17px)] -translate-x-1/2 rounded-full bg-foreground px-2.5 py-[3px] text-[12px] leading-none font-semibold tabular-nums whitespace-nowrap text-background shadow-[0_6px_14px_-6px_rgb(0_0_0/0.4)]"
          style={{ left: at }}
        >
          {shown}
        </span>
      </div>
    </div>
  );
}

// A video the person picked, made into a moving profile photo: a clip of up to CLIP_SECONDS from where they choose, cropped to
// a square in the middle and recorded as it plays. The clip loops on the profile, silent, in a circle.
export function MotionMaker({ url, onClose, onUse }: { url: string; onClose: () => void; onUse: (clip: Blob) => Promise<boolean> }) {
  const { t } = useI18n();
  const preview = useRef<HTMLVideoElement>(null);
  const [duration, setDuration] = useState(0);
  const [start, setStart] = useState(0);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<"unreadable" | "notMade" | null>(null);
  // The start the preview loops from, read each frame, so moving the knob moves the preview without restarting its loop.
  const from = useRef(0);

  // The preview loops the chosen part, so it shows what the profile will show. A seek waits for the one before it to land, so a
  // drag shows the moments it passes without stuttering.
  useEffect(() => {
    const video = preview.current;
    if (!video || !duration) return;
    let frame = 0;
    const tick = () => {
      const begin = from.current;
      const end = Math.min(duration, begin + CLIP_SECONDS);
      const at = video.currentTime;
      if ((at < begin - 0.05 || at >= end - 0.05) && !video.seeking) video.currentTime = begin;
      if (video.paused) void video.play().catch(() => {});
      frame = requestAnimationFrame(tick);
    };
    void video.play().catch(() => {});
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [duration]);

  const pick = (to: number) => {
    from.current = to;
    setStart(to);
  };

  const make = async () => {
    if (!duration) return;
    setBusy(true);
    setProblem(null);
    const clip = document.createElement("video");
    clip.muted = true;
    clip.playsInline = true;
    clip.preload = "auto";
    clip.src = url;
    try {
      await new Promise<void>((ready, failed) => {
        clip.onloadeddata = () => ready();
        clip.onerror = () => failed();
      });
      await seek(clip, start);
      await clip.play().catch(() => {});
      const side = Math.min(clip.videoWidth, clip.videoHeight);
      const sx = (clip.videoWidth - side) / 2;
      const sy = (clip.videoHeight - side) / 2;
      const canvas = document.createElement("canvas");
      canvas.width = FRAME;
      canvas.height = FRAME;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.filter = ENHANCE;
      }
      const picture = () => {
        if (ctx && clip.readyState >= 2) ctx.drawImage(clip, sx, sy, side, side, 0, 0, FRAME, FRAME);
      };
      const made = ctx ? await recordCanvas(canvas, Math.min(CLIP_SECONDS, duration - start), picture) : null;
      clip.pause();
      if (!made) return setProblem("notMade");
      if (await onUse(made.blob)) onClose();
    } catch {
      setProblem("unreadable");
    } finally {
      clip.removeAttribute("src");
      clip.load();
      setBusy(false);
    }
  };

  const longer = duration > CLIP_SECONDS + 0.2;
  return (
    <Sheet open onClose={onClose} title={t("media.photo.motion.title")}>
      <div className="flex flex-col items-center gap-4 px-5 pt-1 pb-5">
        <div className="relative size-[176px] overflow-hidden rounded-full bg-black shadow-[0_18px_36px_-16px_rgb(0_0_0/0.45)]">
          <video
            ref={preview}
            src={url}
            muted
            playsInline
            preload="auto"
            disablePictureInPicture
            aria-hidden
            className="absolute inset-0 size-full object-cover"
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
            onError={() => setProblem("unreadable")}
          />
          <span aria-hidden className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)]" />
        </div>

        {longer && (
          <StartSlider
            value={start}
            max={duration - CLIP_SECONDS}
            label={t("media.photo.motion.startAt", { time: clock(start) })}
            shown={clock(start)}
            disabled={busy}
            onChange={pick}
          />
        )}

        {problem && (
          <p role="alert" className="text-center text-[13px] text-destructive">
            {t(problem === "unreadable" ? "errors.media.videoUnreadable" : "media.photo.motion.notMade")}
          </p>
        )}

        <Button className="h-12 w-full" disabled={busy || !duration} onClick={() => void make()}>
          {busy ? t("media.photo.motion.making") : t("media.photo.avatar.use")}
        </Button>
      </div>
    </Sheet>
  );
}
