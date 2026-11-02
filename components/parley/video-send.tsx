"use client";

import * as motion from "motion/react-m";
import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Volume2, VolumeX, X } from "lucide-react";
import { Send } from "./glyphs";
import { VideoGlyph as Video } from "./call-glyphs";
import { cn } from "@/lib/cn";
import { useI18n } from "./i18n";
import { fade, useLayer, useMounted, ViewOnceIcon } from "./ui";
import { sendIconNudge } from "./photo-editor";
import { HdButton, QualityHint, useQualityHint } from "./media-quality";
import type { MediaQuality } from "@/lib/types";
import { planVideo } from "@/lib/media/video-plan";

// A video from the gallery before it goes, as in WhatsApp: the clip plays large on a dark stage (muted, looping; the
// speaker turns the sound on), its length and about how big it will go at the top, HD, a caption under it, and the "1"
// that sends it view once. In standard quality the clip is made smaller before it goes (lib/media/video-plan.ts); HD
// sends it larger. A view once clip goes without a caption or a still frame, as a view once photo does. A clip of six
// seconds or less gets a GIF switch, as in WhatsApp: on, it plays silent on a loop, as it will on the other side, and goes as
// a GIF (made silent and small first, lib/media/gif-clip.ts), so HD, the sound and view once step aside. Escape or the close
// button lets it go.
export function VideoSend({
  file,
  src,
  allowViewOnce,
  viewOnceMax,
  maxCaption = 1000,
  initialQuality = "standard",
  onTooBigForViewOnce,
  gifMax,
  onCancel,
  onSend,
}: {
  file: File;
  // An object URL of the file, made (and let go) by whoever opened this.
  src: string;
  // Off where view once can't be sent (a broadcast list): the "1" isn't shown.
  allowViewOnce: boolean;
  // The largest clip that can go view once, in bytes.
  viewOnceMax: number;
  maxCaption?: number;
  // Standard or HD to start with (Settings → Your data → Media upload quality).
  initialQuality?: MediaQuality;
  onTooBigForViewOnce: () => void;
  // The longest clip that can go as a GIF, in seconds; left out, there is no GIF switch.
  gifMax?: number;
  onCancel: () => void;
  onSend: (choice: { caption: string; viewOnce: boolean; quality: MediaQuality; gif: boolean }) => void;
}) {
  const mounted = useMounted();
  const { t, dir, format } = useI18n();
  const [caption, setCaption] = useState("");
  const [viewOnce, setViewOnce] = useState(false);
  const [sound, setSound] = useState(false);
  const [seconds, setSeconds] = useState<number | null>(null);
  const [shape, setShape] = useState<{ w: number; h: number } | null>(null);
  const [hd, setHd] = useState(initialQuality === "hd");
  const [gifOn, setGifOn] = useState(false);
  const canGif = !!gifMax && seconds !== null && seconds > 0 && seconds <= gifMax + 0.05;
  const gif = canGif && gifOn;
  const [hint, showHint] = useQualityHint();
  const quality: MediaQuality = hd ? "hd" : "standard";
  // About how big the clip goes at this quality: the clip itself when it is already that small.
  const plan = seconds && shape ? planVideo({ bytes: file.size, seconds, width: shape.w, height: shape.h }, quality) : null;
  const goes = plan?.bytes ?? file.size;
  const rootRef = useRef<HTMLDivElement>(null);
  useLayer(true, onCancel, rootRef);
  const rtl = dir === "rtl";

  const toggleOnce = () => {
    if (!viewOnce && goes > viewOnceMax) return onTooBigForViewOnce();
    setViewOnce((v) => !v);
  };
  const toggleHd = () => {
    showHint(hd ? "standard" : "hd");
    setHd((v) => !v);
  };
  const toggleGif = () => {
    if (!gifOn) setViewOnce(false);
    setGifOn((v) => !v);
  };
  const send = () => onSend({ caption: viewOnce ? "" : caption.trim(), viewOnce: viewOnce && !gif, quality, gif });

  if (!mounted) return null;
  const tool = "glass-dark hit-area relative grid size-10 shrink-0 place-items-center rounded-full transition-transform active:scale-90 focus-light";
  return createPortal(
    <motion.div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label={t("media.videoSend.label")}
      tabIndex={-1}
      data-video-send
      className="focus-light fixed inset-0 z-[75] flex flex-col bg-[#0d0d0c] text-white outline-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={fade}
    >
      <div className="relative min-h-0 flex-1">
        <video
          data-flight-source="solid"
          src={src}
          autoPlay
          loop
          playsInline
          muted={!sound || gif}
          aria-label={t("media.videoSend.preview")}
          onLoadedMetadata={(e) => {
            const v = e.currentTarget;
            setSeconds(Number.isFinite(v.duration) ? v.duration : null);
            if (v.videoWidth && v.videoHeight) setShape({ w: v.videoWidth, h: v.videoHeight });
          }}
          className="absolute inset-0 size-full object-contain px-2 pt-[max(64px,calc(env(safe-area-inset-top)+56px))] pb-2"
        />
        <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/55 to-transparent" />
        <div className="absolute inset-x-0 top-0 flex items-center gap-2 px-3 pt-[max(10px,env(safe-area-inset-top))] pb-2">
          <button type="button" aria-label={t("media.videoSend.close")} title={t("media.videoSend.close")} onClick={onCancel} className={tool}>
            <X size={20} strokeWidth={1.8} />
          </button>
          <span className="flex-1" />
          {canGif && (
            <button
              type="button"
              aria-pressed={gif}
              aria-label={t("media.videoSend.gif")}
              title={gif ? t("media.videoSend.gifOn") : t("media.videoSend.gif")}
              onClick={toggleGif}
              data-video-gif
              className={cn("hit-area relative flex h-8 items-center rounded-full px-3 text-[12px] font-bold tracking-[0.06em] transition-[background-color,color,transform] active:scale-95 focus-light", gif ? "metal-bright" : "glass-dark text-white/85")}
            >
              {t("thread.preview.gif")}
            </button>
          )}
          {seconds !== null && !gif && (
            <span className="glass-dark flex h-8 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-semibold tabular-nums" data-video-estimate={goes}>
              <Video size={14} strokeWidth={2} aria-hidden />
              <span dir="ltr">{format.callDuration(Math.max(1, Math.round(seconds)))}</span>
              <span aria-hidden className="text-white/45">·</span>
              <span className="font-medium text-white/80" title={t("media.videoSend.sizeTitle")}>
                {plan?.compress ? t("media.videoSend.about", { size: format.bytes(goes) }) : format.bytes(goes)}
              </span>
            </span>
          )}
          {!gif && <HdButton hd={hd} onToggle={toggleHd} className={hd ? undefined : "glass-dark"} />}
          {!gif && (
            <button type="button" aria-label={sound ? t("media.viewer.mute") : t("media.viewer.unmute")} aria-pressed={sound} onClick={() => setSound((v) => !v)} className={tool}>
              {sound ? <Volume2 size={19} strokeWidth={1.8} /> : <VolumeX size={19} strokeWidth={1.8} />}
            </button>
          )}
        </div>
        <QualityHint quality={hint} className="absolute inset-x-0 top-[max(64px,calc(env(safe-area-inset-top)+56px))]" />
      </div>

      <div className="px-4 pt-3 pb-[max(14px,env(safe-area-inset-bottom))] md:px-6">
        <div className="mx-auto flex w-full max-w-[640px] items-center gap-2">
          <label className="flex h-12 min-w-0 flex-1 items-center gap-1 rounded-full bg-white/10 ps-4 pe-1.5 transition-colors focus-within:bg-white/[0.14]">
            <input
              value={viewOnce ? "" : caption}
              onChange={(e) => setCaption(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  send();
                }
              }}
              disabled={viewOnce}
              maxLength={maxCaption}
              placeholder={viewOnce ? t("media.editor.noCaption") : t("media.editor.caption")}
              aria-label={t("media.editor.captionLabel")}
              dir="auto"
              className="min-w-0 flex-1 bg-transparent text-[15px] text-white outline-none placeholder:text-white/50 disabled:cursor-not-allowed"
            />
            {allowViewOnce && !gif && (
              <button
                type="button"
                aria-label={t("media.viewOnce.title")}
                aria-pressed={viewOnce}
                title={viewOnce ? t("media.editor.viewOnceOn") : t("media.viewOnce.title")}
                onClick={toggleOnce}
                className={cn("hit-area relative grid size-9 shrink-0 place-items-center rounded-full transition-colors", viewOnce ? "metal-bright" : "text-white/75 hover:bg-white/10 hover:text-white")}
              >
                <ViewOnceIcon size={20} strokeWidth={viewOnce ? 2.1 : 1.8} />
              </button>
            )}
          </label>
          {/* The icon is nudged to the optical middle of the circle (see sendIconNudge). */}
          <button
            type="button"
            aria-label={gif ? t("thread.gif.sendMade") : t("media.videoSend.label")}
            title={gif ? t("thread.gif.sendMade") : t("media.videoSend.label")}
            onClick={send}
            className="metal-bright grid size-12 shrink-0 place-items-center rounded-full leading-none transition-transform active:scale-[0.92] focus-light"
          >
            <Send size={20} strokeWidth={2} className="block rtl:-scale-x-100" style={{ translate: sendIconNudge(20, rtl) }} />
          </button>
        </div>
      </div>
    </motion.div>,
    document.body,
  );
}
