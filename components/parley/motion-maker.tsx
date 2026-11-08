"use client";

import { useEffect, useRef, useState } from "react";
import { recordCanvas } from "@/lib/record-loop";
import { useI18n } from "./i18n";
import { Button, Sheet } from "./ui";

// The longest part of a video kept as a moving profile photo. It loops, silent, so a few seconds is enough.
export const CLIP_SECONDS = 6;
// The clip is kept at the same square a profile photo is cropped to.
const FRAME = 512;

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

// A video the person picked, made into a moving profile photo: a clip of up to CLIP_SECONDS from where they choose, cropped to
// a square in the middle and recorded as it plays. The clip loops on the profile, silent, in a circle.
export function MotionMaker({ url, onClose, onUse }: { url: string; onClose: () => void; onUse: (clip: Blob) => Promise<boolean> }) {
  const { t } = useI18n();
  const preview = useRef<HTMLVideoElement>(null);
  const [duration, setDuration] = useState(0);
  const [start, setStart] = useState(0);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<"unreadable" | "notMade" | null>(null);

  // The preview loops the chosen part, so it shows what the profile will show.
  useEffect(() => {
    const video = preview.current;
    if (!video || !duration) return;
    const end = Math.min(duration, start + CLIP_SECONDS);
    let frame = 0;
    const tick = () => {
      if (video.currentTime >= end - 0.05 || video.currentTime < start - 0.1) video.currentTime = start;
      if (video.paused) void video.play().catch(() => {});
      frame = requestAnimationFrame(tick);
    };
    video.currentTime = start;
    void video.play().catch(() => {});
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [duration, start]);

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

  const length = Math.min(CLIP_SECONDS, Math.max(0, duration - start));
  return (
    <Sheet open onClose={onClose} title={t("media.photo.motion.title")}>
      <div className="flex flex-col items-center gap-6 px-5 pb-6">
        <div className="relative size-[208px] overflow-hidden rounded-full bg-black shadow-[0_22px_44px_-18px_rgb(0_0_0/0.45)]">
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

        {duration > CLIP_SECONDS + 0.2 && (
          <label className="flex w-full flex-col gap-2.5">
            <span className="text-[13px] font-medium text-muted-foreground">{t("media.photo.motion.startAt", { time: clock(start) })}</span>
            <input
              type="range"
              min={0}
              max={duration - CLIP_SECONDS}
              step={0.1}
              value={start}
              disabled={busy}
              onChange={(e) => setStart(Number(e.target.value))}
              aria-label={t("media.photo.motion.startAt", { time: clock(start) })}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-full border-0 bg-foreground/15 accent-foreground [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-0 [&::-webkit-slider-thumb]:bg-foreground [&::-webkit-slider-thumb]:shadow-md [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-foreground"
            />
          </label>
        )}

        <p className="max-w-[300px] text-center text-[13px] leading-snug text-muted-foreground">{t("media.photo.motion.hint", { seconds: Math.round(length) || CLIP_SECONDS })}</p>

        {problem && (
          <p role="alert" className="text-center text-[13px] text-destructive">
            {t(problem === "unreadable" ? "errors.media.videoUnreadable" : "media.photo.motion.notMade")}
          </p>
        )}

        <Button className="w-full" disabled={busy || !duration} onClick={() => void make()}>
          {busy ? t("media.photo.motion.making") : t("media.photo.avatar.use")}
        </Button>
      </div>
    </Sheet>
  );
}
