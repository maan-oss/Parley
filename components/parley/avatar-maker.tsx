"use client";

import { useEffect, useRef, useState } from "react";
import * as motion from "motion/react-m";
import { cn } from "@/lib/cn";
import { initials } from "@/lib/format";
import { AVATAR_LOOP_SECONDS, AVATAR_STYLES, AVATAR_TONES, avatarJpeg, drawAvatar, loadAvatarArt, type AvatarStyle } from "@/lib/avatar-art";
import { recordCanvas } from "@/lib/record-loop";
import type { Key } from "@/lib/i18n";
import { useI18n } from "./i18n";
import { Button, Sheet, spring, useReduceMotion } from "./ui";

// The name of each style, and of each colour set (the look's own name, from Plus), for the words under a picture and the
// labels a screen reader gives it.
const STYLE_NAME: Record<AvatarStyle, Key> = {
  metal: "media.photo.avatar.style.metal",
  mesh: "media.photo.avatar.style.mesh",
  sunrise: "media.photo.avatar.style.sunrise",
  arcs: "media.photo.avatar.style.arcs",
  dots: "media.photo.avatar.style.dots",
  figure: "media.photo.avatar.style.figure",
};
const TONE_NAME: Record<string, Key> = {
  dawn: "settings.plus.wallpaper.dawn",
  tide: "settings.plus.colour.tide",
  ember: "settings.plus.colour.ember",
  fern: "settings.plus.colour.fern",
  dusk: "settings.plus.colour.dusk",
  rose: "settings.plus.colour.rose",
};

// The size the moving photo is kept at: the same square a profile photo is cropped to.
const FRAME = 512;

// The app's text face, read from the page, so the letters in a picture match the rest of the app.
function textFace(): string {
  return typeof document === "undefined" ? "sans-serif" : getComputedStyle(document.body).fontFamily || "sans-serif";
}

// One avatar on a canvas at the device's density. Moving, it turns through its loop while it is shown; for people who asked
// for less motion it rests on one moment. Redrawn when its choice changes or the text face arrives.
function AvatarCanvas({ style, tone, text, px, moving = true, className }: { style: AvatarStyle; tone: number; text: string; px: number; moving?: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduce = useReduceMotion();
  const still = reduce || !moving;
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let font = textFace();
    let frame = 0;
    let live = true;
    const began = performance.now();
    const paint = (now: number) => {
      if (!live) return;
      const p = still ? 0.2 : (((now - began) / 1000) % AVATAR_LOOP_SECONDS) / AVATAR_LOOP_SECONDS;
      drawAvatar(ctx, canvas.width, style, AVATAR_TONES[tone], text, font, p);
      if (!still) frame = requestAnimationFrame(paint);
    };
    // The picture waits for its artwork and the text face, so it never shows the plain colour first.
    void Promise.all([loadAvatarArt(), document.fonts?.ready]).then(() => {
      if (!live) return;
      font = textFace();
      paint(performance.now());
    });
    return () => {
      live = false;
      cancelAnimationFrame(frame);
    };
  }, [style, tone, text, px, still]);
  const device = Math.round(px * (typeof window === "undefined" ? 2 : Math.min(2, window.devicePixelRatio || 1)));
  return <canvas ref={ref} width={device} height={device} style={{ width: px, height: px }} className={cn("block rounded-full", className)} aria-hidden />;
}

// The sheet that makes a custom avatar: a picture in one of six styles and one of six colour sets, moving as it is shown. It
// is saved as a moving profile photo (one turn of its loop, recorded), or as a still where the browser can't record. Free for
// everyone; the picture is kept like any other.
export function AvatarMaker({ open, name, onClose, onUse }: { open: boolean; name: string; onClose: () => void; onUse: (file: Blob) => Promise<boolean> }) {
  const { t } = useI18n();
  const reduce = useReduceMotion();
  const [style, setStyle] = useState<AvatarStyle>("metal");
  const [tone, setTone] = useState(0);
  const [busy, setBusy] = useState(false);
  const text = initials(name);

  const use = async () => {
    setBusy(true);
    await Promise.all([document.fonts?.ready, loadAvatarArt()]);
    const font = textFace();
    const canvas = document.createElement("canvas");
    canvas.width = FRAME;
    canvas.height = FRAME;
    const ctx = canvas.getContext("2d");
    const picture = (at: number) => {
      if (ctx) drawAvatar(ctx, FRAME, style, AVATAR_TONES[tone], text, font, at / AVATAR_LOOP_SECONDS);
    };
    const clip = ctx ? await recordCanvas(canvas, AVATAR_LOOP_SECONDS, picture) : null;
    const file = clip?.blob ?? (await avatarJpeg(style, AVATAR_TONES[tone], text, font, FRAME));
    const saved = file ? await onUse(file) : false;
    setBusy(false);
    if (saved) onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title={t("media.photo.makeAvatar")}>
      <div className="flex flex-col items-center gap-7 px-5 pb-6">
        <motion.div
          key={`${style}-${tone}`}
          initial={reduce ? false : { transform: "scale(0.92)", opacity: 0.5 }}
          animate={{ transform: "scale(1)", opacity: 1 }}
          transition={spring}
          className="rounded-full shadow-[0_22px_44px_-18px_rgb(0_0_0/0.45)]"
        >
          <AvatarCanvas style={style} tone={tone} text={text} px={208} />
        </motion.div>

        {/* The name of what is shown: the style, and its colour set beneath it. */}
        <div className="-mt-2 flex flex-col items-center gap-1 text-center" aria-live="polite">
          <motion.p
            key={style}
            initial={reduce ? false : { opacity: 0, transform: "translateY(4px)" }}
            animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
            transition={spring}
            className="text-[18px] leading-tight font-semibold tracking-[-0.015em] text-foreground"
          >
            {t(STYLE_NAME[style])}
          </motion.p>
          <motion.p key={`tone-${tone}`} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} className="text-[13px] font-medium text-muted-foreground">
            {t(TONE_NAME[AVATAR_TONES[tone].id] ?? "settings.plus.colours")}
          </motion.p>
        </div>

        <div role="radiogroup" aria-label={t("media.photo.avatar.styles")} className="grid w-full grid-cols-3 gap-x-2 gap-y-4">
          {AVATAR_STYLES.map((s) => {
            const on = s === style;
            return (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={t(STYLE_NAME[s])}
                onClick={() => setStyle(s)}
                className="flex flex-col items-center gap-2 rounded-[18px] py-1 transition-transform duration-150 active:scale-[0.96]"
              >
                <span className={cn("block rounded-full p-[3px] transition-shadow duration-200", on ? "shadow-[0_0_0_2px_var(--background),0_0_0_3.5px_var(--foreground)]" : "")}>
                  <AvatarCanvas style={s} tone={tone} text={text} px={68} />
                </span>
                <span className={cn("text-[13px] leading-none font-semibold tracking-[-0.005em] transition-colors duration-200", on ? "text-foreground" : "text-foreground/45")}>{t(STYLE_NAME[s])}</span>
              </button>
            );
          })}
        </div>

        <div role="radiogroup" aria-label={t("settings.plus.colours")} className="flex items-center justify-center gap-3">
          {AVATAR_TONES.map((c, i) => {
            const on = i === tone;
            return (
              <button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={t(TONE_NAME[c.id] ?? "settings.plus.colours")}
                onClick={() => setTone(i)}
                className={cn("grid size-11 place-items-center rounded-full transition-transform duration-150 active:scale-[0.92]")}
              >
                <span
                  aria-hidden
                  className={cn("block size-9 rounded-full transition-shadow duration-200", on ? "shadow-[0_0_0_2px_var(--background),0_0_0_3.5px_var(--foreground)]" : "shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)]")}
                  style={{ background: `linear-gradient(${c.top}, ${c.bottom})` }}
                />
              </button>
            );
          })}
        </div>

        <Button className="h-12 w-full" disabled={busy} onClick={() => void use()}>
          {busy ? t("media.photo.avatar.making") : t("media.photo.avatar.use")}
        </Button>
      </div>
    </Sheet>
  );
}
