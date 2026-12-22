"use client";

import { useParams, useRouter, useSearchParams } from "next/navigation";
import { createPortal } from "react-dom";
import { AnimatePresence, animate, useMotionValue } from "motion/react";
import * as motion from "motion/react-m";
import { Fragment, useCallback, useContext, useEffect, useEffectEvent, useLayoutEffect, useRef, useState, useSyncExternalStore, type ComponentType, type CSSProperties, type ReactNode, type RefObject } from "react";
import { Check, ChevronUp, Ellipsis, Hand, Lock, MessageSquareText, Mic, MicOff, Minimize2, MonitorOff, MonitorUp, PictureInPicture2, RotateCw, Smile, SwitchCamera, UserPlus, VideoOff, Volume2, X } from "lucide-react";
import { onRingBeat, type RingKind } from "./tones";
import { motionReduced, springCss } from "./spring-css";
// The camera of a video call, drawn to match the chat header's call keys (call-glyphs.tsx).
import { PhoneGlyph as Phone, VideoGlyph as Video } from "./call-glyphs";
import { cn } from "@/lib/cn";
import type { CallMedia, Id, User } from "@/lib/types";
import { callableUser, openDirect, type Result } from "@/app/actions";
import type { Failure } from "@/lib/i18n/errors";
import { END_KEY, type CallReaction } from "./call-controller";
import { CALL_REACTIONS } from "@/lib/protocol";
import { DEVICE_FIX, problemDevice } from "./call-media";
import { applySpeaker, canPickSpeaker, setDeviceChoice, useCallSink, useCallSpeaker, useDeviceChoice, useDeviceLists, type CallQuality } from "./call-devices";
import { useEffectsSupported } from "./camera-effects";
import { EffectsIcon, EffectsLayer, EffectsTray } from "./call-effects";
import type { Key } from "@/lib/i18n";
import { useI18n } from "./i18n";
import { useApp, useCalmMotion, useCallView } from "./provider";
import { enterCall, fadeAway, foldIfLeft, foldIntoBar, frameOf } from "./call-motion";
import { screenBefore } from "./shell";
import { AutoHeight, Avatar, fade, Reveal, spring, useIsDesktop, useLayer, useMounted, useNow, usePrefersReducedMotion, VideoNoteIcon } from "./ui";
import { ScreenedWords, ScreeningPanel, ScreeningSent } from "./call-screening";
import { useScreenShareGuard } from "./screen-share-guard";
import { useCallPip, useOnePip } from "./call-pip";
import { callBackdrop, callGlow } from "./call-light";
import { DARK_TOP, TopLight, useTopTone, type TopTone } from "./call-tone";
import { aspectOf, noteAspect, onAspect as onStreamAspect } from "./stream-aspect";

type Problem = Pick<Failure, "error" | "code" | "vars">;

// The call stage's light (call-light.ts), here too for the screens that already take it from this file.
export { callBackdrop, callGlow };

// A stream in a video element, its sound in an audio element beside it (unless `muted`). The picture's element never plays
// sound: an iPhone or an iPad won't play a video element that isn't on show (a voice call's, kept out of sight), so a voice
// call there was silent while a video call wasn't. An audio element plays whether or not anything shows. Each stream's
// sound is played once, through the speaker the person picked on a computer (call-devices.ts). The picture's shape is
// noted for picture in picture.
export function StreamView({ stream, muted, fit = "cover", mirror, className, elementRef, onAspect }: { stream: MediaStream | null; muted?: boolean; fit?: "cover" | "contain"; mirror?: boolean; className?: string; elementRef?: (el: HTMLVideoElement | null) => void; onAspect?: (aspect: number) => void }) {
  const ref = useRef<HTMLVideoElement | null>(null);
  const sound = useRef<HTMLAudioElement | null>(null);
  const { speaker } = useDeviceChoice();
  // A new stream for the same picture (effects turned on or off, the microphone changed, the camera turned) restarts the
  // element, which shows black until the new stream's first frame. The last frame is held as the element's poster for
  // that moment instead, so the picture never blinks.
  useEffect(() => {
    const el = ref.current;
    if (!el || el.srcObject === stream) return;
    const held = el.srcObject && stream?.getVideoTracks().some((t) => t.readyState === "live") ? stillOf(el) : null;
    if (held) el.poster = held;
    else el.removeAttribute("poster");
    el.srcObject = stream;
  }, [stream]);
  useEffect(() => {
    const el = sound.current;
    if (el && el.srcObject !== stream) el.srcObject = stream;
  }, [stream, muted]);
  // The speaker key in a phone's browser picks a speaker for the call (call-devices.ts); otherwise the one picked on a computer.
  const sink = useCallSink();
  useEffect(() => {
    if (!muted) applySpeaker(sound.current, sink ?? speaker);
  }, [speaker, sink, muted, stream]);
  // The voice must play, and the picture with it. A browser can hold either back (an iPhone, before the microphone is on, or
  // when the phone takes its sound away for a moment): each is asked again each second while the call shows, and at once on
  // the next tap.
  useEffect(() => {
    if (!stream) return;
    const kick = () => {
      for (const el of [ref.current, muted ? null : sound.current]) if (el && el.paused && el.srcObject) void el.play().catch(() => {});
    };
    kick();
    const timer = window.setInterval(kick, 1000);
    window.addEventListener("pointerdown", kick, true);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("pointerdown", kick, true);
    };
  }, [stream, muted]);
  return (
    <>
      <video
        ref={(el) => {
          ref.current = el;
          elementRef?.(el);
        }}
        autoPlay
        playsInline
        muted
        // Someone else's picture (its sound in the audio element beside it), told apart from this person's own.
        data-call-picture={muted ? undefined : ""}
        onPlaying={(e) => e.currentTarget.removeAttribute("poster")}
        onResize={(e) => {
          const { videoWidth: w, videoHeight: h } = e.currentTarget;
          noteAspect(stream, w, h);
          if (w && h) onAspect?.(w / h);
        }}
        // Cropped to fill, a picture keeps its upper middle, where a face is: an upright phone's picture in a wide tile shows the
        // face rather than a band across the chest.
        className={cn("bg-black", fit === "contain" ? "object-contain" : "object-cover object-[50%_30%]", mirror && "-scale-x-100", className)}
      />
      {!muted && <audio ref={sound} autoPlay playsInline data-call-sound="" className="hidden" />}
    </>
  );
}

// The frame a video element is showing, as a picture (a small JPEG), or null when it has none to give.
function stillOf(el: HTMLVideoElement): string | null {
  const w = el.videoWidth;
  const h = el.videoHeight;
  if (!w || !h || el.readyState < 2) return null;
  try {
    const scale = Math.min(1, 640 / Math.max(w, h));
    const c = document.createElement("canvas");
    c.width = Math.round(w * scale);
    c.height = Math.round(h * scale);
    c.getContext("2d")?.drawImage(el, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.8);
  } catch {
    return null;
  }
}

// Whether a video element has drawn a frame since `on` became true: a picture whose camera has just come on is shown once
// there is something to show, not as a black screen while its first frame travels. A frame the browser hands to the
// screen says so (requestVideoFrameCallback); a browser without it is taken at its picture's size; and after a few seconds
// the picture is shown whatever, so it can never stay hidden.
export function useFirstFrame(on: boolean, element: () => HTMLVideoElement | null): boolean {
  const [drawn, setDrawn] = useState(false);
  if (!on && drawn) setDrawn(false);
  useEffect(() => {
    if (!on) return;
    const el = element();
    let live = true;
    const show = () => {
      if (live) setDrawn(true);
    };
    const timer = window.setTimeout(show, 4000);
    if (!el) return () => window.clearTimeout(timer);
    const sized = () => {
      if (el.videoWidth > 0) show();
    };
    let frame = 0;
    if (typeof el.requestVideoFrameCallback === "function") frame = el.requestVideoFrameCallback(show);
    else {
      el.addEventListener("resize", sized);
      queueMicrotask(sized);
    }
    return () => {
      live = false;
      window.clearTimeout(timer);
      if (frame) el.cancelVideoFrameCallback(frame);
      el.removeEventListener("resize", sized);
    };
  }, [on, element]);
  return on && drawn;
}

// Whether the screen is clearly wider than it is tall, kept up to date as the window changes or the phone turns.
function useStageWide(): boolean {
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener("resize", cb);
      return () => window.removeEventListener("resize", cb);
    },
    () => window.innerWidth > window.innerHeight * 1.15,
    () => false,
  );
}

// A wide window tall enough to stand a phone's upright picture in it as a card of its own (a computer, a tablet on its
// side), not a phone turned on its side.
function useStageRoomy(): boolean {
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener("resize", cb);
      return () => window.removeEventListener("resize", cb);
    },
    () => window.innerHeight >= 600,
    () => false,
  );
}

// The screen held upright (a phone, a tablet stood up).
function useStageUpright(): boolean {
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener("resize", cb);
      return () => window.removeEventListener("resize", cb);
    },
    () => window.innerHeight > window.innerWidth * 1.15,
    () => false,
  );
}

// Whether a picture of this shape (width over height) is the other way round from the screen: an upright phone's picture on
// a wide window, or a wide one (a computer's camera, a phone turned on its side) on an upright phone. Filled, it would be a
// band across the middle magnified two to four times, so it is shown whole instead, over a soft copy of itself, as WhatsApp
// and FaceTime show a picture turned the other way.
function turnedOtherWay(aspect: number | undefined, wide: boolean, upright: boolean): boolean {
  if (!aspect) return false;
  return (wide && aspect < 0.85) || (upright && aspect > 1.15);
}

// The shape of a call picture as its video element last saw it (stream-aspect.ts).
function useStreamAspect(stream: MediaStream | null | undefined): number | undefined {
  return useSyncExternalStore(
    onStreamAspect,
    () => aspectOf(stream),
    () => undefined,
  );
}

// Whether this browser can share a screen. Phone browsers can't, so the button isn't offered there.
export function useCanShareScreen() {
  return useSyncExternalStore(
    () => () => {},
    () => typeof navigator.mediaDevices?.getDisplayMedia === "function",
    () => false,
  );
}

// How many cameras the device has, kept up to date as they come and go. Two or more means a phone's front
// and back cameras (or a laptop with a second one), so the switch camera button is offered.
export function useCameraCount(active: boolean) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!active || !navigator.mediaDevices?.enumerateDevices) return;
    let alive = true;
    const read = () =>
      void navigator.mediaDevices
        .enumerateDevices()
        .then((list) => alive && setCount(list.filter((d) => d.kind === "videoinput").length))
        .catch(() => {});
    read();
    navigator.mediaDevices.addEventListener?.("devicechange", read);
    return () => {
      alive = false;
      navigator.mediaDevices.removeEventListener?.("devicechange", read);
    };
  }, [active]);
  return count;
}

// A round key on the call's control island. As in WhatsApp, a key is white while its thing is on (the camera, a screen
// share, being muted) and slate while it's off.
export function CallButton({ label, icon: Icon, on, pressed, expanded, disabled, badge, onClick }: { label: string; icon: typeof Mic; on?: boolean; pressed?: boolean; expanded?: boolean; disabled?: boolean; badge?: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      aria-haspopup={expanded === undefined ? undefined : "menu"}
      aria-expanded={expanded}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "grid size-[60px] shrink-0 place-items-center rounded-full transition-[transform,background-color,color,opacity] duration-200 active:scale-[0.92] focus-light disabled:opacity-35 md:size-14",
        on ? "bg-white text-(--call-stage)" : "bg-(--call-key) text-(--call-ink) hover:bg-(--call-key-hover)",
        badge && "relative",
      )}
    >
      <Icon size={22} strokeWidth={2} />
      {badge && (
        <span aria-hidden className="absolute -end-1 -top-1 grid size-[22px] place-items-center rounded-full bg-white text-[12px] leading-none shadow-[0_2px_6px_rgb(0_0_0/0.4)]">
          {badge}
        </span>
      )}
    </button>
  );
}

// A handset turned down: WhatsApp's hang-up glyph, on its red key, the decline button and the call bar's end key.
export function HangUp({ size }: { size: number }) {
  return <Phone size={size} fill="currentColor" strokeWidth={1.4} className="rotate-[135deg]" aria-hidden />;
}

// The red key that ends a call, or leaves a group call. It sits last on the island.
export function EndButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <>
      {/* On a phone it is a wide key on a row of its own, in the middle under the others. */}
      <span aria-hidden className="h-0 basis-full md:hidden" />
      <button
        type="button"
        data-call-end
        onClick={onClick}
        aria-label={label}
        title={label}
        className="grid h-[68px] w-[172px] shrink-0 place-items-center rounded-full bg-(--call-end) text-white transition-[transform,background-color] duration-200 hover:bg-(--call-end-hover) active:scale-[0.95] focus-light md:size-14"
      >
        <HangUp size={26} />
      </button>
    </>
  );
}

// The call's controls: on a phone, round keys in a row with End, wide, under them; on a computer, a black rounded bar floating
// over the foot of the screen. It fades with the
// rest of the chrome while a picture fills the screen.
export function ControlBar({ hidden, children }: { hidden?: boolean; children: ReactNode }) {
  return (
    <div className={cn("relative z-20 flex justify-center px-3 pt-3 pb-[max(16px,env(safe-area-inset-bottom))] transition-[opacity,transform] duration-300", hidden && "pointer-events-none translate-y-3 opacity-0")}>
      <div data-call-controls className="flex items-center gap-x-5 gap-y-[11px] max-md:w-full max-md:max-w-[340px] max-md:flex-wrap max-md:justify-center md:gap-4 md:rounded-[26px] md:bg-(--call-island) md:px-4 md:py-3 md:shadow-[0_18px_44px_-18px_rgb(0_0_0/0.9)] md:ring-1 md:ring-white/[0.06] md:backdrop-blur-xl">{children}</div>
    </div>
  );
}

// A hairline on the island between the keys and the red one, so ending the call never sits flush with the rest.
export function IslandRule() {
  return <span aria-hidden className="-mx-1 h-8 w-px shrink-0 bg-white/[0.1] md:-mx-1.5" />;
}

// One of the less-used actions in the More sheet.
export interface MoreItem {
  label: string;
  icon: typeof Mic;
  onSelect: () => void;
}

// A switch in the call's dark colours: WhatsApp's green while on.
export function CallSwitch({ on }: { on: boolean }) {
  return (
    <span aria-hidden className={cn("relative inline-flex h-[26px] w-[44px] shrink-0 items-center rounded-full transition-colors duration-200", on ? "bg-(--call-accept)" : "bg-white/25")}>
      <span className={cn("absolute size-[20px] rounded-full bg-white shadow-[0_1px_3px_rgb(0_0_0/0.35)] transition-[inset-inline-start] duration-200", on ? "start-[21px]" : "start-[3px]")} />
    </span>
  );
}

// Three bars that fill to show how good the connection is, in green, amber or red.
function SignalBars({ quality }: { quality: CallQuality }) {
  const filled = quality === "good" ? 3 : quality === "fair" ? 2 : 1;
  const tone = quality === "good" ? "bg-(--call-accept)" : quality === "fair" ? "bg-[#f5b544]" : "bg-(--call-end)";
  return (
    <span aria-hidden className="inline-flex h-3.5 items-end gap-[2px]">
      {[0, 1, 2].map((i) => (
        <span key={i} className={cn("w-[3px] rounded-[1px]", i < filled ? tone : "bg-white/25")} style={{ height: `${5 + i * 4}px` }} />
      ))}
    </span>
  );
}

const QUALITY_KEY: Record<CallQuality, Key> = { good: "calls.quality.good", fair: "calls.quality.fair", poor: "calls.quality.poor" };

// What the More sheet holds, as WhatsApp's does: "End-to-end encrypted" at the top, the six reactions, Raise hand, the
// call's other actions with noise cancellation, and how good the connection is at the foot. `close` runs before an action.
function MoreContent({ close, onReact, hand, items, noise, quality, compact }: { close: () => void; onReact?: (emoji: string) => void; hand?: { up: boolean; toggle: () => void }; items: MoreItem[]; noise?: { on: boolean; set: (on: boolean) => void }; quality: CallQuality | null; compact: boolean }) {
  const { t } = useI18n();
  return (
    <div className={compact ? "py-2.5" : "pb-1"}>
      <p className="flex items-center justify-center gap-1.5 px-5 pb-3 text-[13.5px] text-(--call-dim)">
        <Lock size={13} strokeWidth={2.4} aria-hidden />
        {t("calls.screen.encrypted")}
      </p>
      {onReact && (
        <div role="group" aria-label={t("calls.react.label")} className={cn("flex items-center justify-between", compact ? "px-3 pb-2.5" : "px-4 pb-3.5")}>
          {CALL_REACTIONS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              aria-label={t("calls.react.send", { emoji })}
              onClick={() => {
                close();
                onReact(emoji);
              }}
              className={cn("grid place-items-center rounded-full leading-none transition-[transform,background-color] hover:bg-white/[0.08] active:scale-[0.92] focus-visible:bg-white/[0.1] focus-visible:outline-none", compact ? "size-10 text-[25px]" : "size-12 text-[30px]")}
            >
              {emoji}
            </button>
          ))}
        </div>
      )}
      {hand && (
        <div className={cn(compact ? "px-3 pb-2" : "px-4 pb-2.5")}>
          <button
            type="button"
            aria-pressed={hand.up}
            onClick={() => {
              close();
              hand.toggle();
            }}
            className="flex w-full items-center justify-between gap-3 rounded-[16px] bg-white/[0.07] px-4 py-3.5 text-start text-[15.5px] text-(--call-ink) transition-colors hover:bg-white/[0.11] focus-visible:bg-white/[0.12] focus-visible:outline-none"
          >
            {hand.up ? t("calls.hand.lower") : t("calls.hand.raise")}
            <Hand size={21} strokeWidth={1.9} aria-hidden />
          </button>
        </div>
      )}
      {(items.length > 0 || noise) && (
        <div className={cn("overflow-hidden rounded-[16px] bg-white/[0.07]", compact ? "mx-3" : "mx-4")}>
          {items.map((item, i) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                close();
                item.onSelect();
              }}
              className={cn("flex w-full items-center justify-between gap-3 px-4 py-3.5 text-start text-[15.5px] text-(--call-ink) transition-colors hover:bg-white/[0.05] focus-visible:bg-white/[0.08] focus-visible:outline-none", i > 0 && "border-t border-white/[0.06]")}
            >
              {item.label}
              <item.icon size={20} strokeWidth={1.9} className="shrink-0 text-(--call-ink)" aria-hidden />
            </button>
          ))}
          {noise && (
            <button
              type="button"
              role="switch"
              aria-checked={noise.on}
              onClick={() => noise.set(!noise.on)}
              className={cn("flex w-full items-center justify-between gap-3 px-4 py-3 text-start text-[15.5px] text-(--call-ink) transition-colors hover:bg-white/[0.05] focus-visible:bg-white/[0.08] focus-visible:outline-none", items.length > 0 && "border-t border-white/[0.06]")}
            >
              {t("calls.more.noise")}
              <CallSwitch on={noise.on} />
            </button>
          )}
        </div>
      )}
      {quality && (
        <p className="flex items-center justify-center gap-2 pt-4 pb-1 text-[13.5px] text-(--call-dim)">
          <SignalBars quality={quality} />
          {t(QUALITY_KEY[quality])}
        </p>
      )}
    </div>
  );
}

// The ••• key and what it opens: on a phone, WhatsApp's More sheet from the foot of the screen; on a computer, the same in a
// panel rising above the island, which closes on a choice, a tap elsewhere, or Escape.
export function CallMore({ onReact, hand, items, noise, quality }: { onReact?: (emoji: string) => void; hand?: { up: boolean; toggle: () => void }; items: MoreItem[]; noise?: { on: boolean; set: (on: boolean) => void }; quality: CallQuality | null }) {
  const { t } = useI18n();
  const desktop = useIsDesktop();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useLayer(open && desktop, () => setOpen(false), panel);
  useEffect(() => {
    if (!open || !desktop) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open, desktop]);
  const close = () => setOpen(false);
  return (
    <div ref={box} className="relative">
      <CallButton label={t("thread.moreOptions")} icon={Ellipsis} on={open} expanded={open} onClick={() => setOpen((o) => !o)} badge={hand?.up ? "✋" : undefined} />
      {desktop ? (
        <AnimatePresence>
          {open && (
            <motion.div
              ref={panel}
              role="dialog"
              aria-label={t("thread.moreOptions")}
              tabIndex={-1}
              initial={{ opacity: 0, transform: "translateY(8px) scale(0.97)" }}
              animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
              exit={{ opacity: 0, transform: "translateY(8px) scale(0.97)" }}
              transition={{ duration: 0.16, ease: [0.2, 0.7, 0.3, 1] }}
              className="absolute start-0 bottom-[calc(100%+16px)] z-30 w-[320px] origin-bottom-left rounded-[22px] bg-(--call-card) shadow-[0_24px_56px_-18px_rgb(0_0_0/0.85)] ring-1 ring-white/[0.06] outline-none rtl:origin-bottom-right"
            >
              <MoreContent close={close} onReact={onReact} hand={hand} items={items} noise={noise} quality={quality} compact />
            </motion.div>
          )}
        </AnimatePresence>
      ) : (
        <CallSheet open={open} onClose={close} label={t("thread.moreOptions")}>
          <MoreContent close={close} onReact={onReact} hand={hand} items={items} noise={noise} quality={quality} compact={false} />
        </CallSheet>
      )}
    </div>
  );
}

// A popover that rises above a key on the island, for the computer's reaction and device keys. Closes on a choice, a tap
// elsewhere, or Escape.
function KeyPopover({ open, onClose, label, anchor, width = 280, children }: { open: boolean; onClose: () => void; label: string; anchor: RefObject<HTMLDivElement | null>; width?: number; children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  useLayer(open, onClose, panel);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!anchor.current?.contains(e.target as Node)) onClose();
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open, onClose, anchor]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={panel}
          role="dialog"
          aria-label={label}
          tabIndex={-1}
          initial={{ opacity: 0, transform: "translateY(8px) scale(0.97)" }}
          animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
          exit={{ opacity: 0, transform: "translateY(8px) scale(0.97)" }}
          transition={{ duration: 0.16, ease: [0.2, 0.7, 0.3, 1] }}
          style={{ width }}
          className="absolute start-1/2 bottom-[calc(100%+16px)] z-30 origin-bottom -translate-x-1/2 rounded-[20px] bg-(--call-card) py-2 shadow-[0_24px_56px_-18px_rgb(0_0_0/0.85)] ring-1 ring-white/[0.06] outline-none rtl:translate-x-1/2"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// The computer's reactions key: a smile that opens the six reactions, as WhatsApp's web call bar has.
export function ReactKey({ onReact }: { onReact: (emoji: string) => void }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  return (
    <div ref={box} className="relative">
      <CallButton label={t("calls.react.open")} icon={Smile} on={open} expanded={open} onClick={() => setOpen((o) => !o)} />
      <KeyPopover open={open} onClose={close} label={t("calls.react.label")} anchor={box} width={300}>
        <div role="group" aria-label={t("calls.react.label")} className="flex items-center justify-between px-2.5">
          {CALL_REACTIONS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              aria-label={t("calls.react.send", { emoji })}
              onClick={() => {
                close();
                onReact(emoji);
              }}
              className="grid size-11 place-items-center rounded-full text-[26px] leading-none transition-[transform,background-color] hover:bg-white/[0.08] active:scale-[0.92] focus-visible:bg-white/[0.1] focus-visible:outline-none"
            >
              {emoji}
            </button>
          ))}
        </div>
      </KeyPopover>
    </div>
  );
}

// A microphone or camera key with a small chevron beside it that picks the device, as WhatsApp's web call bar has. The
// microphone's list also holds the speakers, where the browser can pick one.
export function DeviceKey({ kind, children, onPick }: { kind: "mic" | "camera"; children: ReactNode; onPick: (deviceId: string) => void }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  const choice = useDeviceChoice();
  const lists = useDeviceLists(true, (k, n) => t(k === "mic" ? "calls.devices.micN" : k === "camera" ? "calls.devices.cameraN" : "calls.devices.speakerN", { n }));
  const sections =
    kind === "camera"
      ? [{ title: t("calls.devices.camera"), list: lists.cameras, current: choice.camera, pick: (id: string) => onPick(id) }]
      : [
          { title: t("calls.devices.mic"), list: lists.mics, current: choice.mic, pick: (id: string) => onPick(id) },
          ...(canPickSpeaker() && lists.speakers.length > 0 ? [{ title: t("calls.devices.speaker"), list: lists.speakers, current: choice.speaker, pick: (id: string) => setDeviceChoice({ speaker: id }) }] : []),
        ];
  return (
    <div ref={box} className="relative">
      {children}
      <button
        type="button"
        aria-label={kind === "camera" ? t("calls.devices.pickCamera") : t("calls.devices.pickMic")}
        title={kind === "camera" ? t("calls.devices.pickCamera") : t("calls.devices.pickMic")}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="absolute -end-1 -bottom-1 grid size-[22px] place-items-center rounded-full bg-(--call-card) text-(--call-ink) ring-2 ring-(--call-island) transition-colors hover:bg-(--call-key-hover) focus-light"
      >
        <ChevronUp size={13} strokeWidth={2.6} aria-hidden />
      </button>
      <KeyPopover open={open} onClose={close} label={kind === "camera" ? t("calls.devices.pickCamera") : t("calls.devices.pickMic")} anchor={box} width={300}>
        {sections.map((s, si) => (
          <div key={s.title} role="group" aria-label={s.title} className={cn(si > 0 && "mt-1 border-t border-white/[0.06] pt-1")}>
            <p className="px-4 pt-1.5 pb-1 text-[12.5px] font-medium text-(--call-dim)">{s.title}</p>
            {s.list.length === 0 && <p className="px-4 py-2 text-[14px] text-(--call-dim)">{t("calls.devices.none")}</p>}
            {s.list.map((d, i) => {
              // With nothing picked yet, the browser's default (listed first) is the one in use.
              const picked = s.current ? s.current === d.deviceId : i === 0;
              return (
                <button
                  key={d.deviceId}
                  type="button"
                  role="menuitemradio"
                  aria-checked={picked}
                  onClick={() => {
                    close();
                    s.pick(d.deviceId);
                  }}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-start text-[14.5px] text-(--call-ink) transition-colors hover:bg-white/[0.06] focus-visible:bg-white/[0.08] focus-visible:outline-none"
                >
                  <Check size={16} strokeWidth={2.4} className={cn("shrink-0 text-(--call-accept)", !picked && "invisible")} aria-hidden />
                  <span className="min-w-0 truncate">{d.label}</span>
                </button>
              );
            })}
          </div>
        ))}
      </KeyPopover>
    </div>
  );
}

// A round chip at the top of a call screen, WhatsApp's: a dark disc with a white icon (white with a dark icon while `on`).
export function TopButton({ label, onClick, on = false, children }: { label: string; onClick: () => void; on?: boolean; children: ReactNode }) {
  // Over a light picture the chip turns to frosted white with a dark glyph (call-tone.ts), easing across rather than
  // snapping, so it reads over a white wall as well as over the dark stage.
  const light = useContext(TopLight);
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={on || undefined}
      onClick={onClick}
      className={cn(
        "grid size-11 shrink-0 place-items-center rounded-full backdrop-blur-md transition-[transform,background-color,color,box-shadow] duration-300 ease-out active:scale-[0.96] focus-light",
        on ? "bg-white text-(--call-stage)" : light ? "bg-white/[0.78] text-neutral-900 shadow-[0_1px_6px_rgb(0_0_0/0.14)] hover:bg-white/90" : "bg-white/[0.12] text-white hover:bg-white/[0.2]",
      )}
    >
      {children}
    </button>
  );
}

// The top of a call screen, as WhatsApp lays it out: the minimise chip on the start side, the name and the call's status in
// the middle, and chips down the end side (add people, message, flip camera, effects). It fades with the rest of the chrome.
// `large`: no picture fills the screen (a voice call, or a video call before either camera shows), so the name is the
// screen's title, large over the status, as FaceTime and WhatsApp set it. Over a picture it stays small, out of the way.
export function CallHeader({ start, title, status, end, hidden = false, overVideo = false, large = false, tone = DARK_TOP }: { start: ReactNode; title?: string; status?: ReactNode; end?: ReactNode; hidden?: boolean; overVideo?: boolean; large?: boolean; tone?: TopTone }) {
  // Light all along the top (a white wall behind them): the name and status turn dark too, without their shadow.
  const lightTop = overVideo && tone.start && tone.end;
  return (
    <div className={cn("absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 px-3 pt-[max(10px,env(safe-area-inset-top))] transition-opacity duration-300 md:px-4", hidden ? "pointer-events-none opacity-0" : "opacity-100")}>
      <div data-call-col="start" className="flex w-11 shrink-0 flex-col gap-2.5">
        <TopLight.Provider value={tone.start}>{start}</TopLight.Provider>
      </div>
      <div className={cn("min-w-0 flex-1 text-center", large ? "pt-3 md:pt-5" : "pt-1", overVideo && !lightTop && "[text-shadow:0_1px_3px_rgb(0_0_0/0.6)]")}>
        {title && <p className={cn("truncate font-semibold transition-colors duration-300", large ? "text-[26px] leading-[1.15] tracking-[-0.015em] md:text-[30px]" : "text-[17px] leading-tight", lightTop && "text-neutral-900")}>{title}</p>}
        {status && <div className={cn("flex items-center justify-center gap-1.5 transition-colors duration-300", large ? "mt-1 text-[15px]" : "mt-0.5 text-[13.5px]", lightTop ? "text-neutral-900/70" : overVideo ? "text-white/85" : "text-(--call-dim)")}>{status}</div>}
      </div>
      <div data-call-col="end" className="flex w-11 shrink-0 flex-col items-end gap-2.5">
        <TopLight.Provider value={tone.end}>{end}</TopLight.Provider>
      </div>
    </div>
  );
}

// A sheet over the call, in its dark colours: from the foot of the screen on a phone, in the middle on a computer. It
// closes on a tap outside it or on Escape, keeps the focus inside while open, and its first control takes the focus when
// it opens. It is put on the page's body, so nothing it sits in can clip it.
export function CallSheet({ open, onClose, label, children }: { open: boolean; onClose: () => void; label: string; children: ReactNode }) {
  const { t } = useI18n();
  const mounted = useMounted();
  const panel = useRef<HTMLDivElement>(null);
  useLayer(open, onClose, panel);
  useEffect(() => {
    if (!open) return;
    const first = requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>("button")?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(first);
  }, [open]);
  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div key="sheet" className="fixed inset-0 z-[80] flex items-end justify-center md:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
          <button type="button" tabIndex={-1} aria-label={t("common.close")} className="absolute inset-0 cursor-default bg-black/55" onClick={onClose} />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            tabIndex={-1}
            initial={{ transform: "translateY(28px)", opacity: 0 }}
            animate={{ transform: "translateY(0px)", opacity: 1, transitionEnd: { transform: "none" } }}
            exit={{ transform: "translateY(28px)", opacity: 0 }}
            transition={spring}
            className="focus-light relative max-h-[78dvh] w-full overflow-y-auto overscroll-contain rounded-t-[24px] bg-(--call-card) pb-[max(14px,env(safe-area-inset-bottom))] text-(--call-ink) shadow-[0_-24px_60px_-24px_rgb(0_0_0/0.85)] outline-none md:w-[400px] md:rounded-[24px] md:pt-3.5 md:pb-3"
          >
            <span aria-hidden className="block h-3 md:hidden" />
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

// A round check beside a person to pick, as WhatsApp's pickers have: an empty ring, filled green with a tick once picked.
function PickCircle({ on }: { on: boolean }) {
  return (
    <span aria-hidden className={cn("grid size-6 shrink-0 place-items-center rounded-full transition-colors", on ? "bg-(--call-accept) text-white" : "ring-2 ring-white/30 ring-inset")}>
      {on && <Check size={15} strokeWidth={3} />}
    </span>
  );
}

// "Add people", as WhatsApp's: the people who can be rung into the call, each with a check, "{n} of {max} selected", and a
// green Add to call that rings them all. A long list can be searched by name.
export function AddPeopleSheet({ open, onClose, people, onAdd, max }: { open: boolean; onClose: () => void; people: { id: Id; name: string; hue: number; photo?: string }[]; onAdd: (ids: Id[]) => void; max?: number }) {
  const { t } = useI18n();
  const [picked, setPicked] = useState<Id[]>([]);
  const [query, setQuery] = useState("");
  // The picks and the search start empty each time the sheet opens.
  const [wasOpen, setWasOpen] = useState(open);
  if (wasOpen !== open) {
    setWasOpen(open);
    if (open) {
      setPicked([]);
      setQuery("");
    }
  }
  const limit = max ?? people.length;
  const needle = query.trim().toLowerCase();
  const shown = needle ? people.filter((u) => u.name.toLowerCase().includes(needle)) : people;
  const toggle = (id: Id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= limit ? p : [...p, id]));
  return (
    <CallSheet open={open} onClose={onClose} label={t("calls.add.title")}>
      <div className="px-5 pt-1 pb-2">
        <h2 className="text-[16px] font-semibold">{t("calls.add.title")}</h2>
        <p className="text-[13px] text-(--call-dim)">{t("calls.add.count", { count: picked.length, max: Math.min(limit, people.length) })}</p>
      </div>
      {people.length > 8 && (
        <div className="px-5 pb-2">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("calls.add.search")}
            aria-label={t("calls.add.search")}
            className="h-10 w-full rounded-full bg-white/[0.08] px-4 text-[15px] text-(--call-ink) outline-none placeholder:text-(--call-dim) focus-visible:ring-2 focus-visible:ring-white/40"
          />
        </div>
      )}
      {people.length === 0 && <p className="px-5 py-4 text-[14.5px] text-(--call-dim)">{t("calls.add.none")}</p>}
      <ul>
        {shown.map((u) => (
          <li key={u.id}>
            <button type="button" role="checkbox" aria-checked={picked.includes(u.id)} onClick={() => toggle(u.id)} className="flex w-full items-center gap-3 px-5 py-2.5 text-start transition-colors hover:bg-white/[0.05] focus-visible:bg-white/[0.08] focus-visible:outline-none">
              <Avatar name={u.name} hue={u.hue} photo={u.photo} size={40} />
              <span className="min-w-0 flex-1 truncate text-[15.5px]">{u.name}</span>
              <PickCircle on={picked.includes(u.id)} />
            </button>
          </li>
        ))}
      </ul>
      <div className="px-5 pt-3">
        <button
          type="button"
          disabled={picked.length === 0}
          onClick={() => {
            onAdd(picked);
            onClose();
          }}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-(--call-accept) text-[15.5px] font-semibold text-white transition-[transform,background-color,opacity] hover:bg-(--call-accept-hover) active:scale-[0.98] disabled:opacity-40 focus-light"
        >
          <UserPlus size={18} strokeWidth={2.2} aria-hidden />
          {t("calls.add.button")}
        </button>
      </div>
    </CallSheet>
  );
}

// One action in a call sheet: an icon and what it does, with a line under it saying why it can't be used now, when it can't.
export function SheetAction({ icon: Icon, label, onClick, note, disabled = false }: { icon: typeof Mic; label: string; onClick: () => void; note?: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex w-full items-center gap-4 px-5 py-3.5 text-start text-[15.5px] text-(--call-ink) transition-colors hover:bg-white/[0.06] focus-visible:bg-white/[0.08] focus-visible:outline-none disabled:hover:bg-transparent"
    >
      <Icon size={21} className={cn("shrink-0 text-(--call-dim)", disabled && "opacity-50")} aria-hidden />
      <span className="min-w-0">
        <span className={cn("block truncate", disabled && "opacity-50")}>{label}</span>
        {note && <span className="mt-0.5 block text-[13px] leading-snug text-(--call-dim)">{note}</span>}
      </span>
    </button>
  );
}

// Reactions floating up from a spot on the call screen, each drifting a little its own way, gone after a couple of seconds.
export function FloatingReactions({ reactions, className }: { reactions: CallReaction[]; className?: string }) {
  if (reactions.length === 0) return null;
  return (
    <div aria-hidden className={cn("pointer-events-none absolute z-20 h-44 w-16", className)}>
      {reactions.map((r) => (
        <span key={r.id} className="call-float absolute bottom-0 text-[34px] leading-none drop-shadow-[0_2px_6px_rgb(0_0_0/0.45)]" style={{ insetInlineStart: `${(r.id * 37) % 26}px` }}>
          {r.emoji}
        </span>
      ))}
    </div>
  );
}

// One notice over a group call, as WhatsApp shows them: the person's picture, their name, and what happened ("Joined the
// call"), with a cross to close it. It sits just above the controls, where it covers no one's name, and above the strip of
// small tiles while one tile is shown large.
export interface NoticeItem {
  id: number;
  name: string;
  hue: number;
  photo?: string;
  line: string;
  // The whole notice in one sentence ("Ben joined"), for screen readers.
  text: string;
}

export function CallNotices({ items, lifted = false, onDismiss, before }: { items: NoticeItem[]; lifted?: boolean; onDismiss: (id: number) => void; before?: ReactNode }) {
  const { t } = useI18n();
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-x-0 z-[15] flex flex-col items-center px-3",
        lifted ? "bottom-[calc(max(16px,env(safe-area-inset-bottom))+272px)] md:bottom-[calc(max(16px,env(safe-area-inset-bottom))+214px)]" : "bottom-[calc(max(16px,env(safe-area-inset-bottom))+170px)] md:bottom-[calc(max(16px,env(safe-area-inset-bottom))+96px)]",
      )}
    >
      <p role="status" aria-live="polite" className="sr-only">
        {items.map((n) => n.text).join(". ")}
      </p>
      {before}
      <AnimatePresence initial={false} mode="popLayout">
        {items.map((n) => (
          <motion.div
            key={n.id}
            aria-hidden
            initial={{ opacity: 0, transform: "translateY(10px) scale(0.97)" }}
            animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
            exit={{ opacity: 0, transform: "translateY(6px) scale(0.98)" }}
            transition={{ duration: 0.2 }}
            className="pointer-events-auto flex w-full max-w-[360px] items-center gap-3 rounded-[18px] bg-(--call-card)/95 py-2 ps-2.5 pe-1.5 text-(--call-ink) shadow-[0_14px_36px_-14px_rgb(0_0_0/0.85)] ring-1 ring-white/[0.07] backdrop-blur-md"
          >
            <Avatar name={n.name} hue={n.hue} photo={n.photo} size={36} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[14.5px] leading-tight font-semibold">{n.name}</span>
              <span className="block truncate text-[13px] text-(--call-dim)">{n.line}</span>
            </span>
            <button type="button" tabIndex={-1} onClick={() => onDismiss(n.id)} aria-label={t("common.close")} className="grid size-8 shrink-0 place-items-center rounded-full text-(--call-dim) transition-colors hover:bg-white/10 hover:text-white">
              <X size={16} aria-hidden />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

// WhatsApp's minimise glyph on the chip that folds a call away (it goes on in the call bar): two arrows pointing in.
export function MinimiseIcon() {
  return <Minimize2 size={19} strokeWidth={2.2} aria-hidden />;
}

// The line at the top of a call while no picture fills the screen: a lock and "End-to-end encrypted", as WhatsApp shows it.
export function EncryptedLine({ className }: { className?: string }) {
  const { t } = useI18n();
  return (
    <p className={cn("flex min-w-0 items-center justify-center gap-1.5 text-[12.5px] font-medium text-(--call-dim)", className)}>
      <Lock size={12} strokeWidth={2.5} className="shrink-0" aria-hidden />
      <span className="truncate">{t("calls.screen.encrypted")}</span>
    </p>
  );
}

// The person's picture while there is no video: large and plain, with rings spreading out from it while the call rings.
// `children` hang under it (a mute, the choice of camera on a ring) without moving it, so the picture holds its place from
// the ring to the call to its end.
// The picture moves with the ring it shows, on the very moment each sound of it is heard (tones.ts, onRingBeat): a ring goes
// out from the picture, the light behind it brightens, and the picture gives a small push, the caller's a firmer one with each
// purr of the ringback, the one being called a softer one with each figure of the ring. Each sound is announced a little ahead
// with how long until it plays, so every move is set to start on that exact moment, on the compositor.
export function useRingBeats(kind: RingKind | null, parts: { box: RefObject<HTMLElement | null>; face: RefObject<HTMLElement | null>; aura?: RefObject<HTMLElement | null>; color: string }) {
  const { box, face, aura, color } = parts;
  useEffect(() => {
    if (!kind) return;
    return onRingBeat((heard, inMs) => {
      if (heard !== kind || motionReduced()) return;
      const host = box.current;
      if (!host) return;
      const ring = document.createElement("span");
      ring.setAttribute("aria-hidden", "true");
      ring.className = "pointer-events-none absolute inset-0 rounded-full border-[1.5px]";
      ring.style.borderColor = color;
      ring.style.opacity = "0";
      host.insertBefore(ring, face.current);
      const out = ring.animate([{ transform: "scale(1)", opacity: 0.65 }, { transform: "scale(1.95)", opacity: 0 }], { duration: 1250, delay: inMs, easing: "cubic-bezier(0.12, 0.75, 0.3, 1)" });
      out.onfinish = () => ring.remove();
      out.oncancel = () => ring.remove();
      const push = kind === "outgoing" ? 1.05 : 1.03;
      face.current?.animate([{ transform: "scale(1)" }, { transform: `scale(${push})`, offset: 0.16, easing: "cubic-bezier(0.3, 0, 0.2, 1)" }, { transform: "scale(1)" }], { duration: 440, delay: inMs, easing: "cubic-bezier(0.25, 0.1, 0.25, 1)" });
      aura?.current?.animate([{ opacity: 0.55, transform: "scale(0.94)" }, { opacity: 1, transform: "scale(1.04)", offset: 0.14 }, { opacity: 0.55, transform: "scale(0.94)" }], { duration: 950, delay: inMs, easing: "cubic-bezier(0.3, 0, 0.2, 1)" });
    });
  }, [kind, box, face, aura, color]);
}

// The person's picture while there is no video: large and plain, moving with the ring while it rings (useRingBeats). The
// caller, while the call is still being put through ("Calling…"), sees a light run round the picture instead, reaching.
// `children` hang under it (a mute, the choice of camera on a ring) without moving it, so the picture holds its place from
// the ring to the call to its end.
export function CallHalo({ name, hue, photo, size, ringing = false, calling = null, children }: { name: string; hue: number; photo?: string; size: number; ringing?: boolean; calling?: "placing" | "ringing" | null; children?: ReactNode }) {
  const tint = { "--halo": `${hue} 75% 80%` } as CSSProperties;
  const beat: RingKind | null = calling === "ringing" ? "outgoing" : ringing ? "incoming" : null;
  const box = useRef<HTMLDivElement>(null);
  const face = useRef<HTMLSpanElement>(null);
  const aura = useRef<HTMLSpanElement>(null);
  useRingBeats(beat, { box, face, aura, color: `hsl(${hue} 75% 80% / 0.5)` });
  return (
    <div ref={box} className="relative grid place-items-center" style={{ width: size, height: size, ...tint }}>
      {(beat || calling === "placing") && (
        <span
          ref={aura}
          aria-hidden
          className={cn("pointer-events-none absolute -inset-[30%] rounded-full", calling === "placing" ? "call-aura" : "opacity-55 [transform:scale(0.94)]")}
          style={{ background: `radial-gradient(circle closest-side, hsl(${hue} 70% 60% / 0.42) 0%, hsl(${hue} 65% 52% / 0.2) 45%, hsl(${hue} 60% 45% / 0.07) 72%, transparent 100%)` }}
        />
      )}
      {calling === "placing" && <span aria-hidden className="call-orbit pointer-events-none absolute -inset-[7px] rounded-full" />}
      {/* data-call-face: what the fold into the call bar carries to the bar's picture (call-motion.ts). */}
      <span ref={face} data-call-face className="grid place-items-center">
        <Avatar name={name} hue={hue} photo={photo} size={size} />
      </span>
      {children && <div className="absolute top-full left-1/2 mt-6 flex w-[min(360px,calc(100vw-48px))] -translate-x-1/2 flex-col items-center gap-3">{children}</div>}
    </div>
  );
}

// What went wrong with the microphone or camera, said plainly, with how to put it right.
export function ProblemNote({ problem, onDismiss, className }: { problem: Problem; onDismiss?: () => void; className?: string }) {
  const { t, errorText } = useI18n();
  const device = problemDevice(problem);
  const fix = problem.code ? DEVICE_FIX[problem.code] : undefined;
  const Icon = device === "camera" ? VideoOff : device === "mic" ? MicOff : null;
  return (
    <div role="alert" className={cn("flex items-start gap-3 rounded-[18px] bg-(--call-card) p-3.5 text-start text-(--call-ink) ring-1 ring-white/[0.06]", className)}>
      {Icon && (
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-(--call-key)">
          <Icon size={18} />
        </span>
      )}
      <div className="min-w-0 flex-1 self-center">
        <p className="text-[14.5px] leading-snug font-semibold">{errorText(problem)}</p>
        {fix && <p className="mt-0.5 text-[13px] leading-relaxed text-(--call-dim)">{t(fix)}</p>}
      </div>
      {onDismiss && (
        <button type="button" onClick={onDismiss} aria-label={t("common.close")} className="hit-area relative -me-1 -mt-1 grid size-8 shrink-0 place-items-center rounded-full text-white/70 hover:bg-white/10 hover:text-white">
          <X size={16} />
        </button>
      )}
    </div>
  );
}

// A round key with its name under it, for the moments a call asks for a choice: answering, and after it ends.
export function LabelledKey({ label, tone, onClick, className, mark, children }: { label: string; tone: "end" | "accept" | "key" | "light"; onClick: () => void; className?: string; mark?: string; children: ReactNode }) {
  return (
    <div className="flex w-[96px] flex-col items-center gap-2.5">
      <button
        type="button"
        onClick={onClick}
        data-call-key={mark}
        aria-label={label}
        className={cn(
          "grid size-[68px] place-items-center rounded-full transition-[transform,background-color] duration-200 active:scale-[0.92] focus-light",
          tone === "end" && "bg-(--call-end) text-white hover:bg-(--call-end-hover)",
          tone === "accept" && "bg-(--call-accept) text-white hover:bg-(--call-accept-hover)",
          tone === "key" && "bg-(--call-key) text-(--call-ink) hover:bg-(--call-key-hover)",
          tone === "light" && "bg-white text-(--call-stage)",
          className,
        )}
      >
        {children}
      </button>
      <span aria-hidden className="max-w-full text-center text-[13.5px] leading-snug text-(--call-ink)">
        {label}
      </span>
    </div>
  );
}

// The keys under an ended call, as WhatsApp sets them after a call nobody answered: close it (Cancel, or Done), record a
// voice message for them instead, and call again. The middle and last keys show only when they apply.
export function EndedActions({ onDone, doneLabel, again, record }: { onDone: () => void; doneLabel?: string; again?: { label: string; icon?: typeof Phone; onClick: () => void }; record?: { label: string; icon?: ComponentType<{ size?: number; strokeWidth?: number; className?: string }>; onClick: () => void } }) {
  const { t } = useI18n();
  const Again = again?.icon ?? RotateCw;
  const Record = record?.icon ?? Mic;
  return (
    <div className="relative z-20 flex items-start justify-center gap-6 px-4 pt-2 pb-[max(32px,env(safe-area-inset-bottom))] md:gap-10">
      <LabelledKey label={doneLabel ?? t("common.done")} tone="light" onClick={onDone}>
        <X size={28} strokeWidth={2.2} aria-hidden />
      </LabelledKey>
      {record && (
        <LabelledKey label={record.label} tone="key" onClick={record.onClick}>
          <Record size={27} strokeWidth={2} aria-hidden />
        </LabelledKey>
      )}
      {again && (
        <LabelledKey label={again.label} tone={again.icon ? "accept" : "key"} onClick={again.onClick}>
          <Again size={26} strokeWidth={again.icon ? 1.4 : 2.2} fill={again.icon ? "currentColor" : "none"} aria-hidden />
        </LabelledKey>
      )}
    </div>
  );
}

// Answering a ring from the ring screen (incoming-call.tsx): the call screen opens under the ring, and answers once it is on
// screen, so the ring fades off the call itself rather than off the chat list behind it. If the screen hasn't come up in a
// moment (a slow network), the call is answered anyway.
let pendingAnswer: { callId: string; timer: number; run: () => void } | null = null;
export function answerWhenShown(callId: string, run: () => void) {
  if (pendingAnswer) window.clearTimeout(pendingAnswer.timer);
  const timer = window.setTimeout(() => takeAnswer(callId)?.(), 2500);
  pendingAnswer = { callId, timer, run };
}
function takeAnswer(callId: string | null): (() => void) | null {
  const a = pendingAnswer;
  if (!a || a.callId !== callId) return null;
  window.clearTimeout(a.timer);
  pendingAnswer = null;
  return a.run;
}

// Answering a ring. On the full screen ring they're WhatsApp's round keys at the foot: decline in red on the start side,
// accept in green, and (for a one-to-one call) a message key on the end side to turn it down with a quick reply. On a
// computer's ring card, two pills side by side. A group call's keys read Ignore and Join.
export function AnswerButtons({ video, onDecline, onAccept, onMessage, declineLabel, acceptLabel, compact = false }: { video: boolean; onDecline: () => void; onAccept: () => void; onMessage?: () => void; declineLabel?: string; acceptLabel?: string; compact?: boolean }) {
  const { t } = useI18n();
  const Accept = video ? Video : Phone;
  const decline = declineLabel ?? t("calls.decline");
  const accept = acceptLabel ?? t("calls.accept");
  if (compact) {
    return (
      <div className="flex w-full gap-2.5">
        <button
          type="button"
          onClick={onDecline}
          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-(--call-end) text-[15px] font-semibold text-white transition-[transform,background-color] hover:bg-(--call-end-hover) active:scale-[0.96] focus-light"
        >
          <HangUp size={17} />
          {decline}
        </button>
        <button
          type="button"
          onClick={onAccept}
          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-(--call-accept) text-[15px] font-semibold text-white transition-[transform,background-color] hover:bg-(--call-accept-hover) active:scale-[0.96] focus-light"
        >
          <Accept size={17} fill="currentColor" strokeWidth={1.4} aria-hidden />
          {accept}
        </button>
      </div>
    );
  }
  return (
    <div className={cn("flex w-full items-start", onMessage ? "max-w-[360px] justify-between" : "max-w-[340px] justify-between")}>
      <LabelledKey label={decline} tone="end" onClick={onDecline}>
        <HangUp size={30} />
      </LabelledKey>
      <LabelledKey label={accept} tone="accept" onClick={onAccept} className="call-answer" mark="answer">
        <Accept size={29} fill="currentColor" strokeWidth={1.4} aria-hidden />
      </LabelledKey>
      {onMessage && (
        <LabelledKey label={t("calls.incoming.message")} tone="key" onClick={onMessage}>
          <MessageSquareText size={27} strokeWidth={1.9} aria-hidden />
        </LabelledKey>
      )}
    </div>
  );
}

// "Turn off your video": answering a video call without the camera, as WhatsApp offers on its ring. A pill that toggles.
export function VideoOffPill({ off, onToggle, className }: { off: boolean; onToggle: () => void; className?: string }) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      aria-pressed={off}
      onClick={onToggle}
      className={cn(
        "inline-flex h-10 items-center gap-2 rounded-full px-4 text-[14px] font-medium transition-[transform,background-color,color] active:scale-[0.96] focus-light",
        off ? "bg-white text-(--call-stage)" : "bg-white/[0.12] text-(--call-ink) hover:bg-white/[0.18]",
        className,
      )}
    >
      <VideoOff size={16} strokeWidth={2.1} aria-hidden />
      {off ? t("calls.incoming.videoIsOff") : t("calls.incoming.turnOffVideo")}
    </button>
  );
}

const MARGIN = 16;

// The small picture in a corner of a video call: your own, or the other person's after a tap swaps the two, as WhatsApp
// does. Drag it anywhere; let go and it settles into the nearest corner.
// This person's own picture: one element that fills the screen while the other person's picture isn't on (a video call
// ringing, or the camera just turned on in a voice call), as FaceTime and WhatsApp show it, and sits in the corner once
// theirs comes. Going from one to the other it doesn't fade and pop up again: the same picture, still playing, shrinks into
// the corner (or grows back out of it), its corners rounding as it goes and its picture cropped to whatever shape it has
// on the way, over theirs, which is already showing underneath. Size and place are moved, not scaled, so the picture is
// never stretched.
const SHRINK = springCss(0.46, 0.08);
// `wide`: the picture in the corner is a wide one on an upright phone, so the corner turns wide with it rather than cropping
// it to an upright strip (its middle magnified).
function SelfView({ stage, full, stream, mirror, contain, wide = false, label, top, bottom, onTap }: { stage: React.RefObject<HTMLDivElement | null>; full: boolean; stream: MediaStream | null; mirror: boolean; contain: boolean; wide?: boolean; label: string; top: number; bottom: string; onTap?: () => void }) {
  const el = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  // Full, it shows once its first frame is drawn (a camera opening shows nothing for a moment), fading up over the stage
  // rather than as a black screen first.
  const videoEl = useCallback(() => el.current?.querySelector("video") ?? null, []);
  const drawn = useFirstFrame(true, videoEl);
  // Where it was on screen before it changed between full and the corner, relative to the stage.
  const was = useRef<{ full: boolean; rect: DOMRect | null; box: DOMRect | null }>({ full, rect: null, box: null });
  useLayoutEffect(() => {
    const me = el.current;
    // The stage it sits in is its own parent (its ref may not be set yet on the first draw, which runs before the stage's).
    const box = (me?.parentElement ?? stage.current)?.getBoundingClientRect() ?? null;
    if (!me || !box) return;
    const before = was.current;
    const rect = me.getBoundingClientRect();
    was.current = { full, rect, box };
    if (before.full === full || !before.rect || !before.box || motionReduced()) return;
    // From the old place to the new, in the stage's own pixels (left and top, with the end and the foot set free).
    x.set(0);
    y.set(0);
    const at = (r: DOMRect, round: number) => ({ left: `${r.left - box.left}px`, top: `${r.top - box.top}px`, width: `${r.width}px`, height: `${r.height}px`, right: "auto", bottom: "auto", borderRadius: `${round}px` });
    const run = me.animate([at(before.rect, before.full ? 0 : 14), at(rect, full ? 0 : 14)], { duration: SHRINK.duration, easing: SHRINK.easing });
    return () => run.cancel();
  }, [full, stage, x, y]);
  const snap = () => {
    const box = stage.current?.getBoundingClientRect();
    const me = el.current?.getBoundingClientRect();
    if (!box || !me) return;
    // Where it sits with no offset: the bottom corner at the end of the line.
    const homeLeft = me.left - x.get();
    const homeTop = me.top - y.get();
    const left = me.left + me.width / 2 < box.left + box.width / 2 ? box.left + MARGIN : box.right - MARGIN - me.width;
    const toTop = me.top + me.height / 2 < box.top + box.height / 2;
    void animate(x, left - homeLeft, spring);
    void animate(y, toTop ? box.top + top - homeTop : 0, spring);
  };
  // A corner on the far side stays a corner when the window changes size.
  useEffect(() => {
    const onResize = () => {
      x.set(0);
      y.set(0);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [x, y]);
  return (
    <motion.div
      ref={el}
      drag={!full}
      dragMomentum={false}
      dragConstraints={stage}
      dragElastic={0.08}
      onDragEnd={snap}
      onTap={full ? undefined : onTap}
      style={{ x, y, bottom: full ? 0 : bottom }}
      initial={full ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
      animate={{ opacity: full && !drawn ? 0 : 1, scale: 1 }}
      exit={{ opacity: 0, transition: fade }}
      transition={full ? fade : spring}
      onClick={(e) => e.stopPropagation()}
      className={cn(
        "absolute overflow-hidden",
        full
          ? "pointer-events-none inset-0"
          : cn("end-3 z-10 cursor-grab touch-none rounded-[14px] bg-black shadow-[0_18px_40px_-12px_rgb(0_0_0/0.7)] ring-1 ring-white/15 active:cursor-grabbing md:end-6 md:h-[160px] md:w-[240px]", wide ? "h-[108px] w-[164px]" : "h-[164px] w-[108px]"),
      )}
      aria-label={full ? undefined : label}
      aria-hidden={full || undefined}
    >
      <SmallPicture stream={stream} mirror={mirror} contain={contain} clear={full} />
    </motion.div>
  );
}

// The small picture's video. When it changes to another stream (the two pictures swapped), the one it showed stays until the
// new one has a frame to draw, which then fades up over it: never a black square between them.
function SmallPicture({ stream, mirror, contain, clear = false }: { stream: MediaStream | null; mirror: boolean; contain: boolean; clear?: boolean }) {
  const [shown, setShown] = useState<{ stream: MediaStream | null; mirror: boolean; poster?: string | null }[]>([{ stream, mirror }]);
  const latest = shown[shown.length - 1];
  // A new picture starts from a still of that stream as the big picture shows it now (a swap), so the same face isn't
  // in both places while its video starts; with no still, the old picture stays until the new one draws.
  if (latest.stream !== stream) setShown([latest, { stream, mirror, poster: frameOf(stream) }]);
  else if (latest.mirror !== mirror) setShown([...shown.slice(0, -1), { ...latest, mirror }]);
  const top = useRef<HTMLVideoElement | null>(null);
  const topEl = useCallback(() => top.current, []);
  const changing = shown.length > 1;
  const drawn = useFirstFrame(changing, topEl);
  if (changing && drawn) setShown([shown[shown.length - 1]]);
  return (
    <>
      {shown.map((layer, i) => {
        const last = i === shown.length - 1;
        return (
          <Fragment key={layer.stream?.id ?? "none"}>
            {last && changing && layer.poster ? (
              // eslint-disable-next-line @next/next/no-img-element -- a still drawn on this device, shown for a moment
              <img
                src={layer.poster}
                alt=""
                aria-hidden
                className={cn("pointer-events-none absolute inset-0 size-full bg-black", contain ? "object-contain" : "object-cover object-[50%_30%]", layer.mirror && "-scale-x-100")}
              />
            ) : null}
            <StreamView
              stream={layer.stream}
              muted
              fit={contain ? "contain" : "cover"}
              mirror={layer.mirror}
              elementRef={last ? (el) => (top.current = el) : undefined}
              className={cn("pointer-events-none absolute inset-0 size-full", clear && "bg-transparent", last && changing && !drawn && "opacity-0")}
            />
          </Fragment>
        );
      })}
    </>
  );
}

// A hand raised by the other person in a one-to-one call: WhatsApp's large hand at the foot of the screen, on the start side.
function RaisedHand({ label, className }: { label: string; className?: string }) {
  return (
    <motion.span
      role="img"
      aria-label={label}
      initial={{ opacity: 0, transform: "scale(0.6) rotate(-12deg)" }}
      animate={{ opacity: 1, transform: "scale(1) rotate(0deg)" }}
      exit={{ opacity: 0, transform: "scale(0.7) rotate(0deg)" }}
      transition={spring}
      className={cn("pointer-events-none absolute start-4 z-20 text-[54px] leading-none drop-shadow-[0_4px_12px_rgb(0_0_0/0.45)] md:start-6", className)}
    >
      ✋
    </motion.span>
  );
}

// "Poor connection", under the call's name while the connection is bad.
export function PoorConnection({ className }: { className?: string }) {
  const { t } = useI18n();
  return (
    <p role="status" className={cn("pointer-events-none mx-auto flex w-fit items-center gap-2 rounded-full bg-black/55 px-3 py-1 text-[13px] font-medium text-white backdrop-blur-md", className)}>
      <SignalBars quality="poor" />
      {t("calls.quality.poor")}
    </p>
  );
}

// The call screen for the address it is on (/call/<id>?media=&dir=), read here on the device rather than on the server, so the
// route is the same for every call and opening it needs nothing from the network: a tap on a call key shows the call at once.
export function CallScreenHere() {
  const { id } = useParams<{ id: string }>();
  const query = useSearchParams();
  return <CallScreen id={id} media={query.get("media") === "video" ? "video" : "voice"} dir={query.get("dir") === "in" ? "in" : "out"} />;
}

export function CallScreen({ id, media, dir }: { id: Id; media: CallMedia; dir: "in" | "out" }) {
  const { state, controller, toast } = useApp();
  const call = useCallView();
  const { t, format, errorText } = useI18n();
  const router = useRouter();
  const desktop = useIsDesktop();
  const canShare = useCanShareScreen();
  const choice = useDeviceChoice();
  const remoteVideoEl = useRef<HTMLVideoElement | null>(null);
  // Picture in picture: Parley's own floating window on a computer, the browser's floating video elsewhere, the phone's
  // in the Android app (call-pip.tsx).
  const pipCall = useOnePip();
  const remoteVideo = useCallback(() => remoteVideoEl.current, []);
  const pip = useCallPip(pipCall && call.other?.id === id ? pipCall : null, remoteVideo);
  const started = useRef(false);
  const stage = useRef<HTMLDivElement>(null);
  const calmMotion = useCalmMotion();
  const reduceMotion = usePrefersReducedMotion() || calmMotion;
  const now = useNow(1000, true);
  const known = state.users[id];
  // Someone found by search isn't in this account's state yet: their card is fetched so the call can start.
  const [lookup, setLookup] = useState<Result<{ user: User }> | null>(null);
  const person = known ?? (lookup?.ok ? lookup.user : undefined);
  const hue = person?.hue ?? 200;
  const name = person?.name ?? t("common.unknown");
  const firstName = name.split(" ")[0];
  const onThisCall = call.other?.id === id;
  const live = onThisCall && (call.phase === "outgoing" || call.phase === "incoming" || call.phase === "connecting" || call.phase === "active");
  const active = onThisCall && call.phase === "active";
  const remoteVideoOn = active && call.remoteVideo && !!call.remoteStream;
  // Shown once it has a frame to draw (useFirstFrame). Coming back to a call whose picture is already on (from the bar, or
  // the chat), the stage starts from a still of it, taken from the bar's small picture as this screen opens, so their photo
  // doesn't stand in for the moment the video takes to start again.
  const drawnFrame = useFirstFrame(remoteVideoOn, remoteVideo);
  const [poster, setPoster] = useState(() => (remoteVideoOn ? frameOf(call.remoteStream, 960) : null));
  if (poster && (drawnFrame || !remoteVideoOn)) setPoster(null);
  const pictured = drawnFrame || (!!poster && remoteVideoOn);
  // The other person's picture fills the screen, except one turned the other way round from it (turnedOtherWay): an upright
  // phone's picture on a computer's wide window, or a computer's wide picture (or a phone held on its side) on an upright
  // phone, is shown whole.
  // Its shape is known from the first moment when the picture has been showing anywhere (the call bar's small picture,
  // this screen before it was folded away): coming back to the call, the picture stands as it will, not filled first.
  const [seenAspect, setRemoteAspect] = useState(0);
  const notedAspect = useStreamAspect(call.remoteStream);
  const remoteAspect = seenAspect || notedAspect || 0;
  const stageWide = useStageWide();
  const stageUpright = useStageUpright();
  const remoteFit: "cover" | "contain" = turnedOtherWay(remoteAspect, stageWide, stageUpright) ? "contain" : "cover";
  // An upright phone's picture on a computer's wide window stands in it as it does on a phone: a card of the picture's own
  // shape and about a phone's size, between the name and the keys, over a soft copy of itself. (Made as tall as the window
  // it was a face a metre high on a big screen, soft from being stretched, and cut off dead at the top and the foot.)
  const stageRoomy = useStageRoomy();
  const framed = remoteVideoOn && remoteFit === "contain" && stageWide && stageRoomy && !call.remoteScreen;
  // This person's own picture filling the screen is shown whole too when the camera gives it the other way round.
  const ownAspect = useStreamAspect(call.sharing ? call.screenStream : call.localStream);
  const selfVideoOn = onThisCall && (call.cameraOn || call.sharing) && !!call.localStream;
  const hasCamera = onThisCall && !!call.localStream?.getVideoTracks().length;
  const cameras = useCameraCount(onThisCall && call.cameraOn);
  // A problem the person has read and closed stays closed until a new one comes.
  const [closed, setClosed] = useState<Problem | null>(null);
  // In a voice call, the other person turning their camera on asks this person whether to switch too, as WhatsApp asks.
  // The ask is dismissed for as long as their camera stays on, and comes back the next time they turn it on.
  const remoteOn = onThisCall && call.phase === "active" && call.remoteVideo && !!call.remoteStream;
  const [switchAsk, setSwitchAsk] = useState({ on: false, dismissed: false });
  if (switchAsk.on !== remoteOn) setSwitchAsk({ on: remoteOn, dismissed: false });
  // A tap on the small picture swaps it with the large one, while both people's pictures are on.
  const [swapped, setSwapped] = useState(false);
  // "Add people": the people this person knows, other than the one on the call, to ring into it.
  const [adding, setAdding] = useState(false);
  const swap = swapped && pictured && selfVideoOn;
  const swapVideoEl = useRef<HTMLVideoElement | null>(null);
  // The speaker key of the phone apps: at the ear for a voice call, on the loudspeaker once there's video.
  const routeMic = useCallback((id: string) => void controller.routeMic(id), [controller]);
  const speaker = useCallSpeaker(live && call.phase !== "incoming" && !!call.localStream, onThisCall && (call.cameraOn || remoteVideoOn), { micLabel: call.localStream?.getAudioTracks()[0]?.label, routeMic });
  // Video effects: the wand chip while the camera is on, which opens the effects tray over the call.
  const effectsOk = useEffectsSupported() && state.settings.allowCameraEffects !== false;
  const [effects, setEffects] = useState(false);
  const effectsShown = effects && effectsOk && onThisCall && call.cameraOn && !call.sharing && live;
  // Sharing the screen with someone who wasn't a contact before this call asks first (screen-share-guard.tsx).
  const shareGuard = useScreenShareGuard(active ? call.callId : null, id);
  const toggleShare = () => (call.sharing ? void controller.stopScreen() : shareGuard.guard(() => void controller.startScreen()));

  const knownHere = !!known;
  useEffect(() => {
    if (dir !== "out" || knownHere) return;
    let live = true;
    void callableUser(id).then((res) => {
      if (live) setLookup(res);
    });
    return () => {
      live = false;
    };
  }, [dir, id, knownHere]);

  // Starting an outgoing call from this screen. Runs once per visit: only the first mount places the call.
  const placeCall = useEffectEvent(() => {
    if (dir !== "out" || started.current || !person) return;
    if (call.phase !== "idle" && call.phase !== "ended") return;
    started.current = true;
    void controller.start(person, media);
  });
  const personId = person?.id;
  useEffect(() => {
    placeCall();
  }, [dir, media, personId]);

  // With video on, the controls fade away after a few quiet seconds and return on movement.
  // Idle is worked out from the last movement and the once-a-second clock, so nothing is set inside an effect.
  const [lastMove, setLastMove] = useState(0);
  const idle = (pictured || selfVideoOn) && lastMove > 0 && !!now && now - lastMove > 3500;
  const chrome = !idle;

  // The call's clock starts the moment it is answered (the connection comes up a moment after, while the person already
  // sees the call on and can start talking), so the screen never says "Connecting…" over an answered call.
  const [answer, setAnswer] = useState<{ phase: string; at: number | null }>({ phase: call.phase, at: null });
  if (answer.phase !== call.phase) setAnswer({ phase: call.phase, at: call.phase === "connecting" ? (now ?? null) : call.phase === "active" ? answer.at : null });
  // Answered on the ring, which then opened this screen: the clock starts as it opens.
  else if (call.phase === "connecting" && answer.at === null && now) setAnswer({ phase: call.phase, at: now });
  const since = call.startedAt && answer.at ? Math.min(call.startedAt, answer.at) : (call.startedAt ?? (call.phase === "connecting" ? answer.at : null));
  const elapsed = since && now ? Math.max(0, Math.floor(((call.phase === "ended" && call.endedAt ? call.endedAt : now) - since) / 1000)) : 0;
  // The clock as it reads: 0:00 in its first second too (the duration alone says nothing for nothing).
  const clock = format.callDuration(elapsed) || `${format.number(0)}:${format.number(0)}${format.number(0)}`;
  const ended = call.phase === "ended" || (!onThisCall && call.phase !== "idle");
  const endedHere = onThisCall && call.phase === "ended";
  // A refused or missing microphone ends the call before it starts. That gets its own explanation.
  const deviceStop = endedHere && call.endReason === "permission" && !!call.error;
  const neverConnected = endedHere && !call.startedAt;
  // A call this person made that nobody picked up: WhatsApp's "No answer", with Record voice message and Call again.
  const noAnswer = neverConnected && call.direction === "out" && (call.endReason === "missed" || call.endReason === "timeout");

  // While the call runs, the status line is its clock: screen readers hear "Connected" once, not every second.
  const timerShown = onThisCall && call.phase === "active" && !call.reconnecting && !call.held;
  const statusText = (() => {
    if (!onThisCall) return call.phase === "ended" ? t("calls.status.ended") : t("calls.status.calling");
    switch (call.phase) {
      case "outgoing":
        // "Calling…" until the other person's Parley is ringing, and "In another call" when they're on one.
        if (call.calleeBusy) return t("calls.status.inAnotherCall");
        if (call.screening === "screen") return t("calls.screening.status");
        return call.callId ? t("calls.status.ringing") : t("calls.status.placing");
      case "incoming":
        return call.media === "video" ? t("calls.incoming.video") : t("calls.incoming.voice");
      case "connecting":
        return t("calls.status.connecting");
      case "active":
        if (call.reconnecting) return t("calls.status.reconnecting");
        return call.held ? t("calls.status.onHold") : clock;
      case "ended":
        // A refusal from the server says what happened better than "the connection dropped".
        if (call.error && !problemDevice(call.error)) return errorText(call.error);
        return t((call.endReason && END_KEY[call.endReason]) || "calls.status.ended");
      default:
        return "";
    }
  })();

  const end = async () => {
    if (live) await controller.hangUp();
  };

  // Closing the call screen once the call is over: back to wherever it was opened from (the chat, the chat list, Calls),
  // or Calls when it was opened on its own. The screen fades off the one behind it.
  const done = () => {
    fadeAway(stage.current, reduceMotion);
    controller.reset();
    const from = screenBefore();
    if (from && !/^\/(call|group-call|call-room)\//.test(from)) router.back();
    else router.replace("/calls");
  };
  // A call that was on and ended plainly closes by itself after a moment, as WhatsApp's does, once its end and how long it
  // lasted have shown. One that leaves a choice (no answer, a dropped connection, a device refused) waits for it.
  const closesItself = endedHere && !!call.startedAt && call.endReason === "hangup";
  const closeNow = useEffectEvent(() => done());
  useEffect(() => {
    if (!closesItself) return;
    const timer = window.setTimeout(closeNow, 2400);
    return () => window.clearTimeout(timer);
  }, [closesItself]);

  // Answered on the ring: the screen is up under it now, so the call is answered (answerWhenShown).
  const ringingHere = onThisCall && call.phase === "incoming";
  const ringCallId = call.callId;
  useEffect(() => {
    if (ringingHere) takeAnswer(ringCallId)?.();
  }, [ringingHere, ringCallId]);

  // The screen's way in, as its stage is put in the page (call-motion.ts). Opened under the ring, it is already covered and
  // needs none: the ring fades off it.
  const entered = useRef(false);
  const placeStage = (el: HTMLDivElement | null) => {
    stage.current = el;
    if (!el || entered.current) return;
    entered.current = true;
    if (!ringingHere) enterCall(el, reduceMotion);
  };

  // Left by the phone's back gesture (or the browser's back) while the call goes on: the screen folds into the call bar, as
  // its own key folds it (call-motion.ts foldIfLeft; a fold its key already made is not made twice).
  const leaving = useRef({ live, reduceMotion });
  useLayoutEffect(() => {
    leaving.current = { live, reduceMotion };
  });
  useLayoutEffect(
    () => () => {
      if (leaving.current.live) foldIfLeft(stage.current, leaving.current.reduceMotion);
    },
    [],
  );

  const again = () => {
    if (!person) return;
    void controller.start(person, onThisCall ? call.media : media);
  };

  // The call keeps going: the floating call bar takes over once this screen is left. The screen folds up into that bar as the
  // chats come in under it.
  const minimise = () => {
    foldIntoBar(stage.current, reduceMotion);
    router.replace("/chats");
  };
  // Opens this person's chat while the call goes on: the call bar stays at the top until the call ends. The call folds away
  // into the bar, uncovering the chat.
  // The chat with them is opened at once when it's already here (folding the call into its bar on the tap); a first chat is
  // made first. Its page is fetched while the call is on, so it's there by the tap.
  const knownChat = state.chats.find((c) => c.kind === "direct" && c.memberIds.length === 2 && c.memberIds.includes(id) && c.memberIds.includes(state.me.id) && !c.exited)?.id;
  useEffect(() => {
    if (knownChat && active) router.prefetch(`/chats/${knownChat}`);
  }, [knownChat, active, router]);
  const messageDuringCall = async () => {
    const r = knownChat ? { ok: true as const, chatId: knownChat } : await openDirect(id);
    if (!r.ok) return toast(errorText(r));
    foldIntoBar(stage.current, reduceMotion);
    // Back to the chat when the call was opened from it, or the chat in the call screen's place: never pushed on top of the
    // call, so the chat's back arrow doesn't open the call screen again.
    if (screenBefore() === `/chats/${r.chatId}`) router.back();
    else router.replace(`/chats/${r.chatId}`);
  };
  // After nobody answered: opens the chat already recording a message for them, as WhatsApp offers: a voice message after
  // a voice call, a video message (the round kind) after a video call.
  const recordMessage = async (kind: "voice" | "video") => {
    const r = await openDirect(id);
    if (!r.ok) return toast(errorText(r));
    controller.reset();
    router.replace(`/chats/${r.chatId}?record=${kind}`);
  };
  const recordKind = (onThisCall ? call.media : media) === "video" ? "video" : "voice";
  // Their Parley is ringing (the picture's rings keep its time). The ringing tone itself, and every other sound of a call,
  // is made in call-sounds.tsx, which is there whether or not this screen is.
  const ringingThem = onThisCall && call.phase === "outgoing" && !!call.callId && call.screening !== "screen" && !call.calleeBusy;
  // The top chips turn dark over a light picture (call-tone.ts): whichever picture fills the stage.
  const swapMirror = !call.sharing && call.facing === "user";
  const fullVideo = useCallback(() => (swap ? swapVideoEl.current : remoteVideoEl.current), [swap]);
  const topTone = useTopTone((pictured || swap) && !ended && chrome, stage, fullVideo, swap ? !call.sharing : !call.remoteScreen && remoteFit === "cover", swap && swapMirror);

  if (!person) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
        <p className="text-muted-foreground">{lookup && !lookup.ok ? errorText(lookup) : dir === "out" ? t("calls.screen.connecting") : t("calls.screen.gone")}</p>
        <button onClick={() => router.replace("/calls")} className="glass h-11 rounded-full px-5 text-[15px] font-medium">{t("calls.backToCalls")}</button>
      </div>
    );
  }

  const incoming = onThisCall && call.phase === "incoming";
  const screeningShown = onThisCall && call.phase === "outgoing" && call.screening === "screen";
  const ringing = onThisCall && (call.phase === "outgoing" || call.phase === "incoming");
  const pill = live && call.error && call.error !== closed ? call.error : null;
  // Below the top bar, and above the controls (which are taller while they show).
  const selfBottom = desktop ? "124px" : "calc(max(16px, env(safe-area-inset-bottom)) + 176px)";
  const ownPicture = call.sharing ? call.screenStream : call.localStream;
  const ownMirror = !call.sharing && call.facing === "user";
  // Your own picture fills the screen while theirs isn't on (a video call ringing, or your camera just turned on in a voice
  // call), as FaceTime and WhatsApp show it, rather than a small square over their photo; when their picture comes, yours
  // goes to the corner.
  const selfFull = selfVideoOn && !pictured && !swap && !ended;
  const callAgainIcon = (onThisCall ? call.media : media) === "video" ? Video : Phone;
  const moreItems: MoreItem[] = [
    ...(canShare && !desktop && active ? [{ label: call.sharing ? t("calls.control.stopSharing") : t("calls.control.shareScreen"), icon: call.sharing ? MonitorOff : MonitorUp, onSelect: toggleShare }] : []),
    ...(!desktop && pip.available ? [{ label: pip.open ? t("calls.pip.close") : t("calls.control.pip"), icon: PictureInPicture2, onSelect: () => void pip.toggle() }] : []),
    { label: t("calls.more.message"), icon: MessageSquareText, onSelect: () => void messageDuringCall() },
  ];
  const cameraKey = (
    <CallButton
      label={call.cameraOn ? t("calls.control.cameraOff") : t("calls.control.cameraOn")}
      icon={Video}
      on={call.cameraOn}
      disabled={!hasCamera && !active && call.phase !== "connecting"}
      onClick={() => controller.toggleCamera()}
    />
  );
  const micKey = <CallButton label={call.muted ? t("calls.control.unmute") : t("calls.control.mute")} icon={MicOff} on={call.muted} pressed={call.muted} onClick={() => controller.toggleMute()} />;
  const speakerKey = speaker.available ? <CallButton label={speaker.on ? t("calls.control.speakerOff") : t("calls.control.speakerOn")} icon={Volume2} on={speaker.on} pressed={speaker.on} onClick={speaker.toggle} /> : null;

  return (
    <div
      ref={placeStage}
      onPointerMove={() => setLastMove(Date.now())}
      onClick={() => setLastMove(Date.now())}
      className="focus-light relative flex min-h-0 flex-1 flex-col overflow-hidden bg-(--call-stage) text-white select-none"
    >
      {/* A picture whose shape is the other way round from the screen's (a phone held upright, on a computer) is shown whole,
          over a soft, dim copy of itself, rather than cropped to a band across the middle of a face. */}
      {remoteVideoOn && !swap && remoteFit === "contain" && !call.remoteScreen && (
        <StreamView stream={call.remoteStream} muted className={cn("pointer-events-none absolute inset-0 size-full", framed ? "scale-125 opacity-35 blur-3xl" : "scale-110 opacity-45 blur-2xl")} />
      )}
      {/* One element carries the other person's picture and voice. Hidden when there is no picture; while the pictures are
          swapped it stays under this person's own (and the small one shows it too, muted). It stands in two boxes that are
          always there, so it is never taken out and put back (its sound would break): the room it has, and its frame. They
          are the whole stage, except for an upright picture on a wide window (framed): then the room is what is between
          the name and the keys, and the frame a card in the middle of it, the picture's shape and at most a phone's height. */}
      {onThisCall && call.remoteStream && (
        <div className={cn("absolute", framed ? "pointer-events-none inset-x-0 top-20 bottom-[124px] grid place-items-center" : "inset-0")}>
          <div
            data-call-frame={framed ? "" : undefined}
            className={framed ? "relative h-full max-h-[720px] max-w-full overflow-hidden rounded-[32px] bg-black shadow-[0_0_0_1px_rgb(255_255_255/0.1),0_36px_90px_-24px_rgb(0_0_0/0.8),0_10px_28px_-10px_rgb(0_0_0/0.5)]" : "absolute inset-0"}
            style={framed ? { aspectRatio: String(Math.max(0.42, remoteAspect)) } : undefined}
          >
            <StreamView
              stream={call.remoteStream}
              elementRef={(el) => (remoteVideoEl.current = el)}
              onAspect={setRemoteAspect}
              fit={call.remoteScreen ? "contain" : framed ? "cover" : remoteFit}
              className={remoteVideoOn ? cn("absolute inset-0 size-full", remoteFit === "contain" && !framed && "bg-transparent") : "pointer-events-none absolute size-px opacity-0"}
            />
            {poster && remoteVideoOn && !swap && (
              // eslint-disable-next-line @next/next/no-img-element -- a still drawn on this device, shown until the video draws
              <img src={poster} alt="" aria-hidden data-call-still="theirs" className={cn("pointer-events-none absolute inset-0 size-full", framed ? "object-cover" : call.remoteScreen || remoteFit === "contain" ? "object-contain" : "object-cover object-[50%_30%]")} />
            )}
          </div>
        </div>
      )}
      {/* Their camera's "on" comes a moment before its first frame (a second or two on a slow network). Until a frame is
          drawn the stage stays as it was, their picture and colour, and then the picture comes up through it. */}
      {/* With this person's own picture filling the screen meanwhile, theirs simply comes in under it, ready for the moment
          their first frame is drawn and the own picture goes to the corner: nothing dark shows between the two. */}
      {remoteVideoOn && !swap && !selfVideoOn && <div aria-hidden className={cn("pointer-events-none absolute inset-0 bg-(--call-stage) transition-opacity duration-300", pictured && "opacity-0")} />}
      {/* With no picture on the stage, it takes the person's colour as a soft light behind them. It fades as their picture
          comes in, and dims once the call is over. */}
      <div aria-hidden data-call-light className={cn("pointer-events-none absolute inset-0 transition-opacity duration-500 ease-out", pictured || swap || selfFull ? "opacity-0" : ended ? "opacity-40" : "opacity-100")} style={{ background: callGlow(hue) }} />
      {/* This person's own picture: full while theirs isn't on, in the corner once it is, moving between the two (SelfView). */}
      {/* Swapped, the corner shows theirs instead, the same element changing picture (SmallPicture holds the old one until the
          new one draws). */}
      <AnimatePresence>
        {selfVideoOn && !ended && (
          <SelfView
            key="self"
            stage={stage}
            full={selfFull}
            stream={swap ? call.remoteStream : ownPicture}
            mirror={swap ? false : ownMirror}
            contain={swap ? call.remoteScreen : call.sharing || (selfFull && turnedOtherWay(ownAspect, stageWide, stageUpright))}
            wide={!selfFull && stageUpright && ((swap ? remoteAspect : ownAspect) ?? 0) > 1.15}
            label={swap ? t("calls.control.theirVideo", { name: firstName }) : t("calls.control.yourVideo")}
            top={76}
            bottom={selfBottom}
            onTap={pictured ? () => setSwapped((s) => !s) : undefined}
          />
        )}
      </AnimatePresence>
      {/* Swapped: this person's own picture large, coming up over the other's, which stays under it. */}
      <AnimatePresence>
        {swap && (
          <motion.div key="swap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade} className="absolute inset-0">
            <StreamView stream={ownPicture} muted elementRef={(el) => (swapVideoEl.current = el)} fit={call.sharing ? "contain" : "cover"} mirror={ownMirror} className="size-full bg-transparent" />
          </motion.div>
        )}
      </AnimatePresence>
      {(pictured || selfFull) && (
        <>
          {/* (Not over a framed picture: the name and the keys are clear of it, on the dim copy, and these would shade the
              card's head and foot.) */}
          <div className={cn("pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/55 to-transparent transition-opacity duration-300", (!chrome || (framed && !swap) || (topTone.start && topTone.end)) && "opacity-0")} aria-hidden />
          <div className={cn("pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/55 to-transparent transition-opacity duration-300", (!chrome || (framed && !swap)) && "opacity-0")} aria-hidden />
        </>
      )}



      {/* The top, as WhatsApp lays it out: the minimise chip, the name with the call's status (the lock and "End-to-end
          encrypted" while it connects), and chips down the end side: message, and flip camera while the camera is on. Once
          the call has ended the name stays where it was, over how it ended and how long it lasted, and the light dims. */}
      {ended && !deviceStop && (
        <CallHeader
          large
          start={null}
          title={name}
          status={
            <>
              <CallStatusLine className="truncate" text={statusText} running={false} />
              {endedHere && call.startedAt && (
                <>
                  <span aria-hidden>·</span>
                  <span className="shrink-0 tabular-nums">{format.callDuration(elapsed)}</span>
                </>
              )}
            </>
          }
        />
      )}
      {!ended && (
        <CallHeader
          hidden={!chrome && pictured}
          overVideo={pictured || swap}
          tone={topTone}
          large={!pictured && !swap}
          start={
            live ? (
              <TopButton label={t("calls.control.minimise")} onClick={minimise}>
                <MinimiseIcon />
              </TopButton>
            ) : null
          }
          title={name}
          status={
            call.phase === "connecting" ? (
              <CallStatusLine className="truncate tabular-nums" text={answer.at ? clock : t("calls.status.connecting")} running={!!answer.at} />
            ) : (
              <>
                <CallStatusLine className="truncate tabular-nums" text={call.remoteScreen && pictured ? t("calls.status.sharing", { status: statusText }) : statusText} running={timerShown} />
                {active && call.remoteMuted && <MicOff size={13} strokeWidth={2.4} className="shrink-0" role="img" aria-label={t("calls.tile.muted")} />}
              </>
            )
          }
          end={
            live && !incoming ? (
              <>
                {active && (
                  <TopButton label={t("calls.participants.add")} onClick={() => setAdding(true)}>
                    <UserPlus size={19} strokeWidth={2.1} />
                  </TopButton>
                )}
                <TopButton label={t("calls.more.message")} onClick={() => void messageDuringCall()}>
                  <MessageSquareText size={19} strokeWidth={2} />
                </TopButton>
                {call.cameraOn && !call.sharing && cameras > 1 && (
                  <TopButton label={t("calls.control.flip")} onClick={() => void controller.flipCamera()}>
                    <SwitchCamera size={19} strokeWidth={2} />
                  </TopButton>
                )}
                {call.cameraOn && !call.sharing && effectsOk && (
                  <TopButton label={t("calls.effects.open")} onClick={() => setEffects(true)}>
                    <EffectsIcon size={19} strokeWidth={2} />
                  </TopButton>
                )}
              </>
            ) : null
          }
        />
      )}
      {active && call.quality === "poor" && !call.reconnecting && chrome && <PoorConnection className="absolute inset-x-0 top-[calc(max(10px,env(safe-area-inset-top))+60px)] z-20" />}

      {/* While there is no picture to show: the person's picture large in the middle, with their mute under it. After the
          call: the name large at the top, with how it ended, as WhatsApp shows "No answer". While a picture fills the
          screen it stays in its place, faded out under it, so the picture can come up over it and go back to it. */}
      <div aria-hidden={pictured || swap || selfFull || undefined} className={cn("relative z-10 flex min-h-0 flex-1 flex-col items-center px-6 text-center transition-opacity duration-300", deviceStop ? "pt-[calc(max(8px,env(safe-area-inset-top))+48px)]" : "pt-[calc(max(8px,env(safe-area-inset-top))+96px)]", (pictured || swap || selfFull) && "pointer-events-none opacity-0")}>
        {deviceStop && <h1 className="max-w-full truncate text-[28px] font-semibold tracking-[-0.01em] md:text-[32px]">{name}</h1>}
        <div className="flex min-h-0 w-full flex-1 flex-col items-center justify-center gap-5 py-6">
          <CallHalo
            name={name}
            hue={hue}
            photo={person.photo}
            size={screeningShown ? (desktop ? 120 : 104) : desktop ? 168 : 156}
            ringing={ringing && !screeningShown && call.phase === "incoming"}
            calling={onThisCall && call.phase === "outgoing" && !screeningShown ? (ringingThem ? "ringing" : "placing") : null}
          >
            {/* Their mute hangs under their picture without moving it. */}
            <AnimatePresence>
              {active && call.remoteMuted && (
                <motion.p
                  key="muted"
                  initial={{ opacity: 0, transform: "translateY(-4px)" }}
                  animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
                  exit={{ opacity: 0, transform: "translateY(-4px)" }}
                  transition={spring}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.1] px-3 py-1 text-[13px] whitespace-nowrap text-(--call-ink)"
                >
                  <MicOff size={14} strokeWidth={2.3} aria-hidden />
                  {t("calls.tile.muted")}
                </motion.p>
              )}
            </AnimatePresence>
          </CallHalo>
          {/* A screened call: the caller says why they're calling before it rings; then their words, sent. The person
              called sees the words on the ring. */}
          {screeningShown && <ScreeningPanel name={firstName} onSend={(text) => controller.sendReason(text)} />}
          {onThisCall && call.phase === "outgoing" && call.screening === "sent" && call.reason && <ScreeningSent name={firstName} text={call.reason} />}
          {incoming && call.reason && <ScreenedWords text={call.reason} className="w-full max-w-[360px]" />}
          {deviceStop && call.error && <ProblemNote problem={call.error} className="w-full max-w-[400px]" />}
        </div>
      </div>

      {/* A hand the other person raised, and the reactions, at the foot of the screen on the start side, as WhatsApp shows them. */}
      <AnimatePresence>{active && call.remoteHand && <RaisedHand key="hand" label={t("calls.notice.hand", { name: firstName })} className="bottom-[calc(env(safe-area-inset-bottom)+194px)] md:bottom-[calc(env(safe-area-inset-bottom)+120px)]" />}</AnimatePresence>
      {onThisCall && <FloatingReactions reactions={call.reactions} className={cn("start-3 md:start-5", active && call.remoteHand ? "bottom-[calc(env(safe-area-inset-bottom)+260px)] md:bottom-[calc(env(safe-area-inset-bottom)+186px)]" : "bottom-[calc(env(safe-area-inset-bottom)+186px)] md:bottom-[calc(env(safe-area-inset-bottom)+112px)]")} />}

      {active && call.media === "voice" && switchAsk.on && !switchAsk.dismissed && !call.cameraOn && !call.sharing && (
        <Reveal>
          <div className="relative z-20 mx-auto mb-1 w-[calc(100%-24px)] max-w-[400px] rounded-[22px] bg-(--call-island) p-3.5 shadow-[0_18px_44px_-18px_rgb(0_0_0/0.9)] ring-1 ring-white/[0.06]">
            <p className="px-1 text-[14.5px] text-(--call-ink)">{t("calls.switch.prompt", { name: firstName })}</p>
            <div className="mt-3 flex gap-2.5">
              <button type="button" onClick={() => setSwitchAsk({ on: true, dismissed: true })} className="h-11 flex-1 rounded-full bg-white text-[15px] font-semibold text-(--call-stage) transition-transform active:scale-[0.96] focus-light">
                {t("calls.switch.decline")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSwitchAsk({ on: true, dismissed: true });
                  controller.toggleCamera();
                }}
                className="h-11 flex-1 rounded-full bg-(--call-accept) text-[15px] font-semibold text-white transition-transform active:scale-[0.96] focus-light"
              >
                {t("calls.switch.yes")}
              </button>
            </div>
          </div>
        </Reveal>
      )}

      {pill && (
        <Reveal>
          <div className={cn("relative z-20 mx-auto mb-1 w-[calc(100%-32px)] max-w-[420px] transition-opacity duration-300", !chrome && pictured && "opacity-0")}>
            <ProblemNote problem={pill} onDismiss={() => setClosed(pill)} />
          </div>
        </Reveal>
      )}

      {/* The foot of the screen: the call's controls while it rings and runs, and the keys after it ends. One gives way to the
          other in place: the old fades as the new rises, while the space between them eases to its new height. The controls
          are in WhatsApp's order: more, camera, mute, then hang up. A computer picks devices from the camera and microphone
          keys, has the reactions, screen sharing and picture in picture on the island, and a hairline before the red key.
          Raise hand is in More on every size. */}
      <AutoHeight eased className="relative z-20 shrink-0">
        {/* As tall as the keys after a call (and the ring's), so the person's picture above stays where it is from the ring
            to the end. */}
        <div data-call-keys className="flex min-h-[calc(max(16px,env(safe-area-inset-bottom))+162px)] flex-col justify-end md:min-h-[calc(max(32px,env(safe-area-inset-bottom))+105px)]">
          <AnimatePresence initial={false} mode="popLayout">
            {live && !incoming ? (
              // The old keys clear quickly, before the new are much in: the two rows were seen over each other for a moment.
              <motion.div key="controls" exit={{ opacity: 0, y: 10, transition: { duration: 0.12, ease: [0.4, 0, 1, 1] } }}>
                <ControlBar hidden={!chrome && pictured}>
                  <CallMore
                    onReact={active ? (emoji) => controller.react(emoji) : undefined}
                    hand={active ? { up: call.hand, toggle: () => controller.toggleHand() } : undefined}
                    items={moreItems}
                    noise={{ on: choice.noise, set: (on) => void controller.setNoise(on) }}
                    quality={active ? call.quality : null}
                  />
                  {desktop ? (
                    <DeviceKey kind="camera" onPick={(deviceId) => void controller.switchCamera(deviceId)}>
                      {cameraKey}
                    </DeviceKey>
                  ) : (
                    cameraKey
                  )}
                  {speakerKey}
                  {desktop ? (
                    <DeviceKey kind="mic" onPick={(deviceId) => void controller.switchMic(deviceId)}>
                      {micKey}
                    </DeviceKey>
                  ) : (
                    micKey
                  )}
                  {desktop && active && <ReactKey onReact={(emoji) => controller.react(emoji)} />}
                  {canShare && desktop && (
                    <CallButton
                      label={call.sharing ? t("calls.control.stopSharing") : t("calls.control.shareScreen")}
                      icon={call.sharing ? MonitorOff : MonitorUp}
                      on={call.sharing}
                      disabled={!active}
                      onClick={toggleShare}
                    />
                  )}
                  {desktop && pip.available && <CallButton label={pip.open ? t("calls.pip.close") : t("calls.control.pip")} icon={PictureInPicture2} on={pip.open} pressed={pip.open} onClick={() => void pip.toggle()} />}
                  {desktop && <IslandRule />}
                  <EndButton label={call.phase === "outgoing" ? t("calls.control.cancel") : t("calls.control.end")} onClick={() => void end()} />
                </ControlBar>
              </motion.div>
            ) : ended ? (
              <motion.div
                key="ended"
                initial={{ opacity: 0, transform: "translateY(18px)" }}
                animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
                transition={{ ...spring, opacity: { duration: 0.2, delay: 0.07, ease: [0, 0, 0.2, 1] } }}
              >
                <EndedActions
                  onDone={done}
                  doneLabel={noAnswer ? t("common.cancel") : undefined}
                  record={noAnswer ? { label: recordKind === "video" ? t("calls.end.recordVideo") : t("calls.end.recordVoice"), icon: recordKind === "video" ? VideoNoteIcon : Mic, onClick: () => void recordMessage(recordKind) } : undefined}
                  again={
                    deviceStop
                      ? { label: t("calls.end.tryAgain"), onClick: again }
                      : (neverConnected && call.direction === "out") || (endedHere && call.endReason === "failed")
                        ? { label: t("calls.end.callAgain"), icon: callAgainIcon, onClick: again }
                        : undefined
                  }
                />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </AutoHeight>
      {pip.portal}

      <AnimatePresence>
        {effectsShown && (
          <EffectsLayer key="effects">
            <EffectsTray stream={ownPicture} mirror={ownMirror} onChange={(patch) => void controller.setEffects(patch)} onClose={() => setEffects(false)} />
          </EffectsLayer>
        )}
      </AnimatePresence>

      <AddPeopleSheet
        open={adding}
        onClose={() => setAdding(false)}
        max={(state.callMax ?? 16) - 2}
        people={Object.values(state.users)
          .filter((u) => !u.isMe && u.id !== id)
          .sort((a, b) => a.name.localeCompare(b.name))
          .map((u) => ({ id: u.id, name: u.name, hue: u.hue, photo: u.photo }))}
        onAdd={(ids) =>
          void controller.addPeople(ids).then((r) => {
            if (!r.ok) toast(errorText(r));
          })
        }
      />
      {shareGuard.sheet}
    </div>
  );
}

// A call's status line ("Ringing…", then its clock, then "Call ended"). It is a status for screen readers, but
// while the clock runs they hear "Connected" once (the line beside it) rather than every second ticking by.
export function CallStatusLine({ text, running, className }: { text: string; running: boolean; className?: string }) {
  const { t } = useI18n();
  return (
    <>
      <p className={className} role="status" aria-live={running ? "off" : "polite"}>
        {text}
      </p>
      <span className="sr-only" role="status" aria-live="polite">
        {running ? t("calls.status.connected") : ""}
      </span>
    </>
  );
}
