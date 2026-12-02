"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { BarChart3, MessageCircleQuestion, Mic, Play, Star } from "lucide-react";
import { cn } from "@/lib/cn";
import { fitStatusText, isLightStatus, isStatusInk, statusBackground, statusTextStyle } from "@/lib/look";
import type { Status } from "@/lib/types";
import { MentionWords } from "./status-mentions";
import { useI18n } from "./i18n";
import { revealWhenLoaded } from "./ui";

// The small parts the Updates list draws from the viewer and the voice composer: when an update was shared, a text update's
// words, a voice update's waveform, an update as a picture, and the close friends mark. Kept apart so the list loads without
// the viewer and the composers, which load when they are first opened (updates.tsx).

// "Just now", "5 minutes ago", "Today, 9:12 am", "Yesterday, 9:12 pm": when an update was shared.
export function useStatusTime() {
  const { t, format: f } = useI18n();
  // `short` is for a small card: today's updates by their time, earlier ones by their day alone ("Yesterday").
  return (ts: number, now: number | null, short = false) => {
    const ago = now === null ? Number.POSITIVE_INFINITY : now - ts;
    if (Math.abs(ago) < 60_000) return t("status.time.justNow");
    if (ago < 3_600_000) return f.relative(-Math.max(1, Math.floor(ago / 60_000)), "minute");
    if (short && now !== null) return new Date(ts).toDateString() === new Date(now).toDateString() ? f.clock(ts) : f.dayLabel(ts);
    return t("status.time.dayAt", { day: f.dayLabel(ts), time: f.clock(ts) });
  };
}

// The card's text area, for fitting words to it (lib/look.ts, fitStatusText): the card's width less the side margins, and a
// height in proportion, so the words break the same way in the composer, the viewer and on every phone of that width.
// On a short screen the words also fit the height there is (`room`). The composer and the viewer fit the words on a card
// 360 wide (textBox(360, …)) and draw them grown to the card they are on (`grow`), with the margins grown the same, so the
// words break alike and keep their size to what is placed beside them on a phone and on a computer.
export const STATUS_TEXT_INSET = 56;
export function textBox(cardWidth: number, room = Infinity) {
  const w = Math.max(120, cardWidth - STATUS_TEXT_INSET * 2);
  return { w, h: Math.max(120, Math.min(Math.round(w * 1.55), room)) };
}

// A text update's words, in its face, at its size: fitted to the card's text area when `box` is given (the viewer), otherwise
// stepped by length and scaled (the small pictures in the list). Mentions are picked out.
// `box` is the space the words are fitted to, on a card 360 wide (textBox), and `grow` how much bigger the card they are drawn
// on is, so the words, and what is placed beside them (status-place.tsx), keep their sizes to each other on every screen.
export function StatusWords({ status, scale = 1, box, grow = 1, className }: { status: Pick<Status, "body" | "bg" | "meta">; scale?: number; box?: { w: number; h: number }; grow?: number; className?: string }) {
  const look = statusTextStyle(status.body, status.meta?.font, scale);
  const light = isLightStatus(status.bg);
  const size = box && box.w > 0 ? fitStatusText(status.body, status.meta?.font, box.w, box.h) * grow : look.fontSize;
  const ink = isStatusInk(status.meta?.ink) ? status.meta.ink : undefined;
  return (
    <span
      dir="auto"
      className={cn("block text-center tracking-[-0.015em] whitespace-pre-wrap [overflow-wrap:anywhere]", light ? "text-[#1d1b18]" : "text-white", className)}
      style={{ fontFamily: look.fontFamily, fontWeight: look.fontWeight, fontStretch: look.fontStretch, fontSize: size, lineHeight: look.lineHeight, color: ink }}
    >
      {status.meta?.mentions?.length ? <MentionWords text={status.body} mentions={status.meta.mentions} light={light} /> : status.body}
    </span>
  );
}

// A text update's words in a small picture: the card itself, made small, so the words break where they do on it ("Sunday
// market haul", never "Sunda / y") and sit at the same size to the card, whatever the frame (a ring, a tile, a grid card).
function MiniWords({ status }: { status: Pick<Status, "body" | "bg" | "meta"> }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [frame, setFrame] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setFrame((f) => (f.w === el.clientWidth && f.h === el.clientHeight ? f : { w: el.clientWidth, h: el.clientHeight }));
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const light = isLightStatus(status.bg);
  // The card the words are laid out on: 360 wide, as tall as the frame is in proportion.
  const cardH = frame.w > 0 ? Math.round((360 * frame.h) / frame.w) : 0;
  return (
    <span ref={ref} className="absolute inset-0 overflow-hidden">
      {cardH > 0 && (
        <span
          className="absolute top-1/2 left-1/2 flex items-center justify-center"
          style={{ width: 360, height: cardH, paddingInline: STATUS_TEXT_INSET, transform: `translate(-50%, -50%) scale(${frame.w / 360})` }}
        >
          <StatusWords status={status} box={textBox(360, Math.max(120, cardH - 112))} className={cn("w-full", !light && "drop-shadow-[0_2px_16px_rgb(0_0_0/0.28)]")} />
        </span>
      )}
    </span>
  );
}

// An update as a picture that fills its frame: the words on their background, the photo, a video's still frame, or a voice
// update's waveform on its colour. `image`: the picture to show instead of the update's own path (the archive's copy kept on
// this device, lib/status-archive.ts). `play`: a small play mark on a video, for a grid of them.
export function UpdateThumb({ status, size, image, play = false }: { status: Pick<Status, "kind" | "body" | "bg" | "meta">; size: number; image?: string; play?: boolean }) {
  const light = isLightStatus(status.bg);
  const sticker = status.meta?.sticker;
  if (status.kind === "text") {
    // An update of only emoji put on it shows its first.
    const first = Array.isArray(status.meta?.decor) ? status.meta.decor.find((d) => d?.kind === "emoji") : undefined;
    const emoji = first?.kind === "emoji" && typeof first.e === "string" ? first.e : "";
    return (
      <span className="absolute inset-0 grid place-items-center overflow-hidden" style={{ background: statusBackground(status.bg) }}>
        {status.body ? (
          <MiniWords status={status} />
        ) : sticker ? (
          <span className={light ? "text-[#1d1b18]" : "text-white"}>{sticker.kind === "poll" ? <BarChart3 size={size * 0.4} strokeWidth={2} /> : <MessageCircleQuestion size={size * 0.4} strokeWidth={2} />}</span>
        ) : emoji ? (
          <span aria-hidden className="emoji-text leading-none" style={{ fontSize: size * 0.42 }}>
            {emoji}
          </span>
        ) : null}
      </span>
    );
  }
  if (status.kind === "voice") {
    return (
      <span className="absolute inset-0 grid place-items-center overflow-hidden" style={{ background: statusBackground(status.bg) }}>
        <span className={cn("flex flex-col items-center gap-0.5", light ? "text-[#1d1b18]" : "text-white")}>
          <Mic size={size * 0.3} strokeWidth={2} />
          {status.meta?.wave && <WaveBars wave={status.meta.wave.filter((_, i) => i % 4 === 0)} progress={1} light={light} className="h-[22%] w-[60%] gap-[1.5px] [&>span]:w-[2px]" />}
        </span>
      </span>
    );
  }
  const src = image ?? (status.kind === "video" ? status.meta?.poster : status.body);
  return (
    <span className="absolute inset-0 overflow-hidden bg-[#12110f]">
      {status.meta?.thumb && <span aria-hidden className="absolute inset-0 scale-110 bg-cover bg-center blur-[2px]" style={{ backgroundImage: `url(${status.meta.thumb})` }} />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src && <img ref={revealWhenLoaded} src={src} alt="" draggable={false} loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />}
      {play && status.kind === "video" && (
        <span aria-hidden className="absolute end-1.5 bottom-1.5 grid size-6 place-items-center rounded-full bg-black/45 text-white backdrop-blur-sm">
          <Play size={11} fill="currentColor" className="ms-px rtl:-scale-x-100" />
        </span>
      )}
    </span>
  );
}

// The close friends mark: a small green star, on its own (on a picture, `size` across) or as a pill with the words (in a list,
// the viewer, the composer). The green is the status screens' one colour besides the ink, so the mark reads at a glance.
export function CloseMark({ size = 16, className }: { size?: number; className?: string }) {
  return (
    <span aria-hidden data-close-mark className={cn("grid shrink-0 place-items-center rounded-full bg-(--close) text-(--close-ink)", className)} style={{ width: size, height: size }}>
      <Star size={Math.round(size * 0.6)} strokeWidth={2.4} fill="currentColor" />
    </span>
  );
}

export function ClosePill({ light = false, onPicture = false, className }: { light?: boolean; onPicture?: boolean; className?: string }) {
  const { t } = useI18n();
  return (
    <span
      data-close-friends
      className={cn(
        "inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-full py-0.5 ps-0.5 pe-2.5 text-[12px] font-semibold",
        onPicture ? (light ? "bg-[#1d1b18]/[0.08] text-[#1d1b18]" : "glass-dark text-white") : "bg-(--close)/[0.12] text-(--close-text)",
        className,
      )}
    >
      <CloseMark size={18} />
      <span className="truncate">{t("status.close.title")}</span>
    </span>
  );
}

// The bars of a waveform, filled up to `progress` (0 to 1). Big on the card; small in the list.
export function WaveBars({ wave, progress = 0, light = false, className, live = false }: { wave: number[]; progress?: number; light?: boolean; className?: string; live?: boolean }) {
  return (
    <div aria-hidden className={cn("flex items-center justify-center gap-[3px]", className)} data-status-wave>
      {wave.map((v, i) => {
        const on = live || (i + 0.5) / wave.length <= progress;
        return (
          <span
            key={i}
            className={cn("w-[4px] shrink-0 rounded-full transition-[height,background-color] duration-150", light ? (on ? "bg-[#1d1b18]" : "bg-[#1d1b18]/30") : on ? "bg-white" : "bg-white/35")}
            style={{ height: `${Math.max(10, Math.min(100, v * 100))}%` }}
          />
        );
      })}
    </div>
  );
}
