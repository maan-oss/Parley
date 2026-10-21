"use client";

import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { AnimatePresence, animate, motion, useMotionValue } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { ChevronLeft, Ellipsis, Lock, Mic, MicOff, MessageSquare, MonitorOff, MonitorUp, Phone, PictureInPicture2, RotateCw, SwitchCamera, Video, VideoOff, X } from "lucide-react";
import { cn } from "@/lib/cn";
import type { CallMedia, Id, User } from "@/lib/types";
import { callableUser, openDirect, type Result } from "@/app/actions";
import type { Failure } from "@/lib/i18n/errors";
import { END_KEY, type CallReaction } from "./call-controller";
import { CALL_REACTIONS } from "@/lib/protocol";
import { DEVICE_FIX, problemDevice } from "./call-media";
import { useI18n } from "./i18n";
import { useApp } from "./provider";
import { Avatar, Reveal, spring, useIsDesktop, useLayer, useMounted, useNow } from "./ui";

type Problem = Pick<Failure, "error" | "code" | "vars">;

// One hue, three depths: a clear top light falling into a deep base. Built from a single colour family so it never goes muddy.
export function callBackdrop(hue: number) {
  return `radial-gradient(130% 80% at 50% -10%, hsl(${hue} 62% 50%) 0%, hsl(${hue} 55% 26%) 52%, hsl(${hue} 50% 11%) 100%)`;
}

// A stream in a video element. Its audio plays through the same element, so each stream is played once.
export function StreamView({ stream, muted, fit = "cover", mirror, className, elementRef }: { stream: MediaStream | null; muted?: boolean; fit?: "cover" | "contain"; mirror?: boolean; className?: string; elementRef?: (el: HTMLVideoElement | null) => void }) {
  const ref = useRef<HTMLVideoElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (el && el.srcObject !== stream) el.srcObject = stream;
  }, [stream]);
  return (
    <video
      ref={(el) => {
        ref.current = el;
        elementRef?.(el);
      }}
      autoPlay
      playsInline
      muted={muted}
      className={cn("bg-black", fit === "contain" ? "object-contain" : "object-cover", mirror && "-scale-x-100", className)}
    />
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

// Whether this browser can float a video in a small window over other apps (picture in picture): the standard API, or
// the WebKit one that iPhone and iPad Safari use for video.
export function useCanPip() {
  return useSyncExternalStore(
    () => () => {},
    () => (typeof document !== "undefined" && document.pictureInPictureEnabled === true) || (typeof HTMLVideoElement !== "undefined" && "webkitSupportsPresentationMode" in HTMLVideoElement.prototype),
    () => false,
  );
}

// Floats the other person's picture in a small window, or brings it back. Returns false when the browser refuses.
export async function togglePip(el: HTMLVideoElement | null): Promise<boolean> {
  if (!el) return false;
  try {
    if (document.pictureInPictureElement) {
      await document.exitPictureInPicture();
      return true;
    }
    if (document.pictureInPictureEnabled && typeof el.requestPictureInPicture === "function") {
      await el.requestPictureInPicture();
      return true;
    }
    const webkit = el as HTMLVideoElement & { webkitSupportsPresentationMode?: (mode: string) => boolean; webkitPresentationMode?: string; webkitSetPresentationMode?: (mode: string) => void };
    if (webkit.webkitSupportsPresentationMode?.("picture-in-picture")) {
      webkit.webkitSetPresentationMode?.(webkit.webkitPresentationMode === "picture-in-picture" ? "inline" : "picture-in-picture");
      return true;
    }
  } catch {
    // The browser refused (no video playing yet, or the window is not allowed): nothing to float.
  }
  return false;
}

// How many cameras the device has, kept up to date as they come and go. Two or more means a phone's front
// and back cameras (or a laptop with a second one), so the switch camera button is offered.
function useCameraCount(active: boolean) {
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
export function CallButton({ label, icon: Icon, on, pressed, expanded, disabled, onClick }: { label: string; icon: typeof Mic; on?: boolean; pressed?: boolean; expanded?: boolean; disabled?: boolean; onClick: () => void }) {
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
        "grid size-[52px] shrink-0 place-items-center rounded-full transition-[transform,background-color,color,opacity] duration-200 active:scale-90 focus-light disabled:opacity-35 md:size-14",
        on ? "bg-white text-(--call-stage)" : "bg-(--call-key) text-(--call-ink) hover:bg-(--call-key-hover)",
      )}
    >
      <Icon size={22} strokeWidth={2} />
    </button>
  );
}

// A handset turned down: WhatsApp's hang-up glyph, on its red key and the decline button.
function HangUp({ size }: { size: number }) {
  return <Phone size={size} fill="currentColor" strokeWidth={1.4} className="rotate-[135deg]" aria-hidden />;
}

// The red key that ends a call, or leaves a group call. It sits last on the island.
export function EndButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="grid size-[52px] shrink-0 place-items-center rounded-full bg-(--call-end) text-white transition-[transform,background-color] duration-200 hover:bg-(--call-end-hover) active:scale-90 focus-light md:size-14"
    >
      <HangUp size={23} />
    </button>
  );
}

// The call's controls: WhatsApp's island, a black rounded bar floating over the foot of the screen. It fades with the
// rest of the chrome while a picture fills the screen.
export function ControlBar({ hidden, children }: { hidden?: boolean; children: ReactNode }) {
  return (
    <div className={cn("relative z-20 flex justify-center px-3 pt-3 pb-[max(16px,env(safe-area-inset-bottom))] transition-[opacity,transform] duration-300", hidden && "pointer-events-none translate-y-3 opacity-0")}>
      <div className="flex items-center gap-3.5 rounded-[26px] bg-(--call-island) px-3.5 py-3 shadow-[0_18px_44px_-18px_rgb(0_0_0/0.9)] ring-1 ring-white/[0.06] backdrop-blur-xl md:gap-4 md:px-4">{children}</div>
    </div>
  );
}

// The ••• key that opens the call's less-used actions, in a menu that rises above the island. It closes on a choice,
// a tap elsewhere, or Escape.
export function CallMenu({ items, onReact }: { items: { label: string; icon: typeof Mic; onSelect: () => void }[]; onReact?: (emoji: string) => void }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  if (items.length === 0 && !onReact) return null;
  return (
    <div ref={box} className="relative">
      <CallButton label={t("thread.moreOptions")} icon={Ellipsis} on={open} expanded={open} onClick={() => setOpen((o) => !o)} />
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label={t("thread.moreOptions")}
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.16, ease: [0.2, 0.7, 0.3, 1] }}
            className="absolute start-0 bottom-[calc(100%+16px)] z-30 min-w-[264px] origin-bottom-left overflow-hidden rounded-[18px] bg-(--call-card) py-1.5 shadow-[0_24px_56px_-18px_rgb(0_0_0/0.85)] ring-1 ring-white/[0.06] rtl:origin-bottom-right"
          >
            {/* The reactions first, a row of WhatsApp's six, then the call's other actions. */}
            {onReact && (
              <div role="group" aria-label={t("calls.react.label")} className="flex items-center justify-between gap-0.5 px-2.5 pt-1 pb-1.5">
                {CALL_REACTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    role="menuitem"
                    aria-label={t("calls.react.send", { emoji })}
                    onClick={() => {
                      setOpen(false);
                      onReact(emoji);
                    }}
                    className="grid size-10 place-items-center rounded-full text-[24px] leading-none transition-[transform,background-color] hover:bg-white/[0.08] active:scale-90 focus-visible:bg-white/[0.1] focus-visible:outline-none"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
            {onReact && items.length > 0 && <div aria-hidden className="mx-3 mb-1 h-px bg-white/[0.08]" />}
            {items.map((item) => (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  item.onSelect();
                }}
                className="flex w-full items-center gap-4 px-4 py-3 text-start text-[15px] text-(--call-ink) transition-colors hover:bg-white/[0.06] focus-visible:bg-white/[0.08] focus-visible:outline-none"
              >
                <item.icon size={20} className="shrink-0 text-(--call-dim)" aria-hidden />
                {item.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// A plain control at the top corners of a call screen: minimise, switch camera, link details.
export function TopButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="grid size-11 shrink-0 place-items-center rounded-full text-white transition-colors hover:bg-white/10 focus-light"
    >
      {children}
    </button>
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
            initial={{ y: 28, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 28, opacity: 0 }}
            transition={spring}
            className="focus-light relative max-h-[78dvh] w-full overflow-y-auto overscroll-contain rounded-t-[24px] bg-(--call-card) pb-[max(14px,env(safe-area-inset-bottom))] text-(--call-ink) shadow-[0_-24px_60px_-24px_rgb(0_0_0/0.85)] outline-none md:w-[400px] md:rounded-[24px] md:pt-3.5 md:pb-3"
          >
            <span aria-hidden className="mx-auto mt-2.5 mb-1.5 block h-1 w-9 rounded-full bg-white/20 md:hidden" />
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

// One action in a call sheet: an icon and what it does.
export function SheetAction({ icon: Icon, label, onClick }: { icon: typeof Mic; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex w-full items-center gap-4 px-5 py-3.5 text-start text-[15.5px] text-(--call-ink) transition-colors hover:bg-white/[0.06] focus-visible:bg-white/[0.08] focus-visible:outline-none">
      <Icon size={21} className="shrink-0 text-(--call-dim)" aria-hidden />
      <span className="min-w-0 truncate">{label}</span>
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

// The short line over a group call that says who joined or left, who raised a hand, or who muted you. It sits just above
// the controls, where it covers no one's name, and above the strip of small tiles while one tile is shown large.
export function CallNotices({ items, lifted = false }: { items: { id: number; text: string }[]; lifted?: boolean }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "pointer-events-none absolute inset-x-0 z-[15] flex flex-col items-center px-4",
        lifted ? "bottom-[calc(max(16px,env(safe-area-inset-bottom))+198px)] md:bottom-[calc(max(16px,env(safe-area-inset-bottom))+214px)]" : "bottom-[calc(max(16px,env(safe-area-inset-bottom))+92px)]",
      )}
    >
      <AnimatePresence initial={false} mode="popLayout">
        {items.map((n) => (
          <motion.span
            key={n.id}
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="max-w-full truncate rounded-full bg-black/80 px-3.5 py-1.5 text-[13.5px] font-medium text-white shadow-[0_8px_24px_-10px_rgb(0_0_0/0.8)] ring-1 ring-white/[0.08] backdrop-blur-md"
          >
            {n.text}
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  );
}

// The back chevron that folds a call away (it goes on in the call bar). It points the reading direction's way back.
export function MinimiseIcon() {
  return <ChevronLeft size={28} strokeWidth={2.2} className="rtl:-scale-x-100" aria-hidden />;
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
export function CallHalo({ name, hue, photo, size, ringing = false }: { name: string; hue: number; photo?: string; size: number; ringing?: boolean }) {
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      {ringing && [0, 1, 2].map((i) => <span key={i} aria-hidden className="call-ring pointer-events-none absolute inset-0 rounded-full border border-white/25" style={{ animationDelay: `${i * 0.8}s` }} />)}
      <Avatar name={name} hue={hue} photo={photo} size={size} />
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
function LabelledKey({ label, tone, onClick, className, children }: { label: string; tone: "end" | "accept" | "key" | "light"; onClick: () => void; className?: string; children: ReactNode }) {
  return (
    <div className="flex w-[88px] flex-col items-center gap-2.5">
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        className={cn(
          "grid size-[68px] place-items-center rounded-full transition-[transform,background-color] duration-200 active:scale-90 focus-light",
          tone === "end" && "bg-(--call-end) text-white hover:bg-(--call-end-hover)",
          tone === "accept" && "bg-(--call-accept) text-white hover:bg-(--call-accept-hover)",
          tone === "key" && "bg-(--call-key) text-(--call-ink) hover:bg-(--call-key-hover)",
          tone === "light" && "bg-white text-(--call-stage)",
          className,
        )}
      >
        {children}
      </button>
      <span aria-hidden className="max-w-full truncate text-[13.5px] text-(--call-ink)">
        {label}
      </span>
    </div>
  );
}

// The keys under an ended call: close it, and (when it never connected) call again, as WhatsApp offers after a call
// nobody answered.
export function EndedActions({ onDone, again }: { onDone: () => void; again?: { label: string; icon?: typeof Phone; onClick: () => void } }) {
  const { t } = useI18n();
  const Again = again?.icon ?? RotateCw;
  return (
    <div className="relative z-20 flex items-start justify-center gap-12 px-6 pt-2 pb-[max(32px,env(safe-area-inset-bottom))]">
      <LabelledKey label={t("common.done")} tone="key" onClick={onDone}>
        <X size={28} strokeWidth={2.2} aria-hidden />
      </LabelledKey>
      {again && (
        <LabelledKey label={again.label} tone={again.icon ? "accept" : "light"} onClick={again.onClick}>
          <Again size={26} strokeWidth={again.icon ? 1.4 : 2.2} fill={again.icon ? "currentColor" : "none"} aria-hidden />
        </LabelledKey>
      )}
    </div>
  );
}

// Decline and accept. On the full screen ring they're WhatsApp's two round keys at the foot, red on the start side and
// green on the end side; on a computer's ring card, two pills side by side.
export function AnswerButtons({ video, onDecline, onAccept, compact = false }: { video: boolean; onDecline: () => void; onAccept: () => void; compact?: boolean }) {
  const { t } = useI18n();
  const Accept = video ? Video : Phone;
  if (compact) {
    return (
      <div className="flex w-full gap-2.5">
        <button
          type="button"
          onClick={onDecline}
          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-(--call-end) text-[15px] font-semibold text-white transition-[transform,background-color] hover:bg-(--call-end-hover) active:scale-[0.97] focus-light"
        >
          <HangUp size={17} />
          {t("calls.decline")}
        </button>
        <button
          type="button"
          onClick={onAccept}
          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-(--call-accept) text-[15px] font-semibold text-white transition-[transform,background-color] hover:bg-(--call-accept-hover) active:scale-[0.97] focus-light"
        >
          <Accept size={17} fill="currentColor" strokeWidth={1.4} aria-hidden />
          {t("calls.accept")}
        </button>
      </div>
    );
  }
  return (
    <div className="flex w-full max-w-[340px] items-start justify-between">
      <LabelledKey label={t("calls.decline")} tone="end" onClick={onDecline}>
        <HangUp size={30} />
      </LabelledKey>
      <LabelledKey label={t("calls.accept")} tone="accept" onClick={onAccept} className="call-answer">
        <Accept size={29} fill="currentColor" strokeWidth={1.4} aria-hidden />
      </LabelledKey>
    </div>
  );
}

const MARGIN = 16;

// Your own picture in a corner of a video call. Drag it anywhere; let go and it settles into the nearest corner.
function SelfView({ stage, stream, mirror, contain, label, top, bottom }: { stage: React.RefObject<HTMLDivElement | null>; stream: MediaStream | null; mirror: boolean; contain: boolean; label: string; top: number; bottom: string }) {
  const el = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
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
      drag
      dragMomentum={false}
      dragConstraints={stage}
      dragElastic={0.08}
      onDragEnd={snap}
      style={{ x, y, bottom }}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={spring}
      onClick={(e) => e.stopPropagation()}
      className="absolute end-3 z-10 h-[164px] w-[108px] cursor-grab touch-none overflow-hidden rounded-[14px] bg-black shadow-[0_18px_40px_-12px_rgb(0_0_0/0.7)] ring-1 ring-white/15 active:cursor-grabbing md:end-6 md:h-[160px] md:w-[240px]"
      aria-label={label}
    >
      <StreamView stream={stream} muted fit={contain ? "contain" : "cover"} mirror={mirror} className="pointer-events-none size-full" />
    </motion.div>
  );
}

export function CallScreen({ id, media, dir }: { id: Id; media: CallMedia; dir: "in" | "out" }) {
  const { state, call, controller, toast } = useApp();
  const { t, format, errorText } = useI18n();
  const router = useRouter();
  const desktop = useIsDesktop();
  const canShare = useCanShareScreen();
  const canPip = useCanPip();
  const remoteVideoEl = useRef<HTMLVideoElement | null>(null);
  const started = useRef(false);
  const stage = useRef<HTMLDivElement>(null);
  const now = useNow(1000);
  const known = state.users[id];
  // Someone found by search isn't in this account's state yet: their card is fetched so the call can start.
  const [lookup, setLookup] = useState<Result<{ user: User }> | null>(null);
  const person = known ?? (lookup?.ok ? lookup.user : undefined);
  const hue = person?.hue ?? 200;
  const name = person?.name ?? t("common.unknown");
  const onThisCall = call.other?.id === id;
  const live = onThisCall && (call.phase === "outgoing" || call.phase === "incoming" || call.phase === "connecting" || call.phase === "active");
  const active = onThisCall && call.phase === "active";
  const remoteVideoOn = active && call.remoteVideo && !!call.remoteStream;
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

  // Starting an outgoing call from this screen. Runs once per visit.
  useEffect(() => {
    if (dir !== "out" || started.current || !person) return;
    if (call.phase !== "idle" && call.phase !== "ended") return;
    started.current = true;
    void controller.start(person, media);
    // Only the first mount should place the call.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dir, media, person?.id]);

  // With video on, the controls fade away after a few quiet seconds and return on movement.
  // Idle is worked out from the last movement and the once-a-second clock, so nothing is set inside an effect.
  const [lastMove, setLastMove] = useState(0);
  const idle = (remoteVideoOn || selfVideoOn) && lastMove > 0 && !!now && now - lastMove > 3500;
  const chrome = !idle;

  const elapsed = call.startedAt && now ? Math.max(0, Math.floor(((call.phase === "ended" && call.endedAt ? call.endedAt : now) - call.startedAt) / 1000)) : 0;
  const ended = call.phase === "ended" || (!onThisCall && call.phase !== "idle");
  const endedHere = onThisCall && call.phase === "ended";
  // A refused or missing microphone ends the call before it starts. That gets its own explanation.
  const deviceStop = endedHere && call.endReason === "permission" && !!call.error;
  const neverConnected = endedHere && !call.startedAt;

  // While the call runs, the status line is its clock: screen readers hear "Connected" once, not every second.
  const timerShown = onThisCall && call.phase === "active";
  const statusText = (() => {
    if (!onThisCall) return call.phase === "ended" ? t("calls.status.ended") : t("calls.status.calling");
    switch (call.phase) {
      case "outgoing":
        // "Calling…" until the other person's Parley is ringing.
        return call.callId ? t("calls.status.ringing") : t("calls.status.placing");
      case "incoming":
        return media === "video" ? t("calls.videoCall") : t("calls.voiceCall");
      case "connecting":
        return t("calls.status.connecting");
      case "active":
        return format.callDuration(elapsed);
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

  const done = () => {
    controller.reset();
    router.replace("/calls");
  };

  const again = () => {
    if (!person) return;
    void controller.start(person, onThisCall ? call.media : media);
  };

  // The call keeps going: the floating call bar takes over once this screen is left.
  const minimise = () => router.push("/chats");
  // Opens this person's chat while the call goes on: the call bar stays at the top until the call ends.
  const messageDuringCall = async () => {
    const r = await openDirect(id);
    if (!r.ok) return toast(errorText(r));
    router.push(`/chats/${r.chatId}`);
  };

  if (!person) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
        <p className="text-muted-foreground">{lookup && !lookup.ok ? errorText(lookup) : dir === "out" ? t("calls.screen.connecting") : t("calls.screen.gone")}</p>
        <button onClick={() => router.replace("/calls")} className="glass h-11 rounded-full px-5 text-[15px] font-medium">{t("calls.backToCalls")}</button>
      </div>
    );
  }

  const incoming = onThisCall && call.phase === "incoming";
  const ringing = onThisCall && (call.phase === "outgoing" || call.phase === "incoming");
  const pill = live && call.error && call.error !== closed ? call.error : null;
  // Below the top bar, and above the controls (which are taller while they show).
  const selfBottom = desktop ? "124px" : "calc(env(safe-area-inset-bottom) + 132px)";

  return (
    <div
      ref={stage}
      onPointerMove={() => setLastMove(Date.now())}
      onClick={() => setLastMove(Date.now())}
      className="focus-light relative flex min-h-0 flex-1 flex-col overflow-hidden bg-(--call-stage) text-white select-none"
    >

      {/* One element carries the other person's picture and voice. Hidden when there is no picture. */}
      {onThisCall && call.remoteStream && (
        <StreamView
          stream={call.remoteStream}
          elementRef={(el) => (remoteVideoEl.current = el)}
          fit={call.remoteScreen ? "contain" : "cover"}
          className={remoteVideoOn ? "absolute inset-0 size-full" : "pointer-events-none absolute size-px opacity-0"}
        />
      )}
      {remoteVideoOn && (
        <>
          <div className={cn("pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/55 to-transparent transition-opacity duration-300", !chrome && "opacity-0")} aria-hidden />
          <div className={cn("pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/55 to-transparent transition-opacity duration-300", !chrome && "opacity-0")} aria-hidden />
        </>
      )}

      {selfVideoOn && (
        <SelfView
          stage={stage}
          stream={call.sharing ? call.screenStream : call.localStream}
          mirror={!call.sharing && call.facing === "user"}
          contain={call.sharing}
          label={t("calls.control.yourVideo")}
          top={76}
          bottom={selfBottom}
        />
      )}

      {/* Top bar: fold the call away, "End-to-end encrypted" (or who, once their picture fills the screen), and the switch
          between front and back cameras. */}
      <div className={cn("absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 px-1.5 pt-[max(8px,env(safe-area-inset-top))] transition-opacity duration-300 md:px-3", chrome || !remoteVideoOn ? "opacity-100" : "pointer-events-none opacity-0")}>
        {live ? (
          <TopButton label={t("calls.control.minimise")} onClick={minimise}>
            <MinimiseIcon />
          </TopButton>
        ) : (
          <span className="size-11 shrink-0" />
        )}
        {remoteVideoOn ? (
          <div className="min-w-0 pt-1 text-center [text-shadow:0_1px_3px_rgb(0_0_0/0.6)]">
            <p className="truncate text-[16px] font-semibold">{name}</p>
            <div className="flex items-center justify-center gap-1.5">
              <CallStatusLine className="text-[13px] tabular-nums text-white/85" text={call.remoteScreen ? t("calls.status.sharing", { status: statusText }) : statusText} running={timerShown} />
              {active && call.remoteMuted && <MicOff size={13} strokeWidth={2.4} className="text-white/85" role="img" aria-label={t("calls.tile.muted")} />}
            </div>
          </div>
        ) : (
          <EncryptedLine className="pt-3.5" />
        )}
        {live && call.cameraOn && !call.sharing && cameras > 1 ? (
          <TopButton label={t("calls.control.flip")} onClick={() => void controller.flipCamera()}>
            <SwitchCamera size={20} />
          </TopButton>
        ) : (
          <span className="size-11 shrink-0" />
        )}
      </div>

      {/* While there is no picture to show: the name and status at the top, as WhatsApp sets them, and the person's
          picture large in the middle. */}
      {!remoteVideoOn && (
        <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center px-6 pt-[calc(max(8px,env(safe-area-inset-top))+64px)] text-center">
          <div className="max-w-full">
            <h1 className="truncate text-[28px] font-semibold tracking-[-0.01em] md:text-[32px]">{name}</h1>
            {!deviceStop && <CallStatusLine className="mt-1 text-[15px] text-(--call-dim) tabular-nums" text={statusText} running={timerShown} />}
            {endedHere && call.startedAt && !deviceStop && <p className="mt-0.5 text-[13.5px] text-(--call-dim) tabular-nums">{format.callDuration(elapsed)}</p>}
            {active && call.remoteMuted && (
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-(--call-key) px-3 py-1 text-[13px] text-(--call-ink)">
                <MicOff size={14} strokeWidth={2.3} aria-hidden />
                {t("calls.tile.muted")}
              </p>
            )}
          </div>
          <div className="flex min-h-0 w-full flex-1 flex-col items-center justify-center gap-6 py-6">
            <CallHalo name={name} hue={hue} photo={person.photo} size={desktop ? 168 : 156} ringing={ringing} />
            {deviceStop && call.error && <ProblemNote problem={call.error} className="w-full max-w-[400px]" />}
          </div>
        </div>
      )}
      {remoteVideoOn && <div className="flex-1" />}

      {/* Reactions float up the screen: the other person's on the start side, this person's own on the end side. */}
      {onThisCall && (
        <>
          <FloatingReactions reactions={call.reactions.filter((r) => r.from !== "me")} className="start-4 bottom-[calc(env(safe-area-inset-bottom)+112px)]" />
          <FloatingReactions reactions={call.reactions.filter((r) => r.from === "me")} className="end-4 bottom-[calc(env(safe-area-inset-bottom)+112px)]" />
        </>
      )}

      {active && call.media === "voice" && switchAsk.on && !switchAsk.dismissed && !call.cameraOn && !call.sharing && (
        <Reveal>
          <div className="relative z-20 mx-auto mb-1 w-[calc(100%-24px)] max-w-[400px] rounded-[22px] bg-(--call-island) p-3.5 shadow-[0_18px_44px_-18px_rgb(0_0_0/0.9)] ring-1 ring-white/[0.06]">
            <p className="px-1 text-[14.5px] text-(--call-ink)">{t("calls.switch.prompt", { name: name.split(" ")[0] })}</p>
            <div className="mt-3 flex gap-2.5">
              <button type="button" onClick={() => setSwitchAsk({ on: true, dismissed: true })} className="h-11 flex-1 rounded-full bg-white text-[15px] font-semibold text-(--call-stage) transition-transform active:scale-[0.97] focus-light">
                {t("meet.card.notNow")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSwitchAsk({ on: true, dismissed: true });
                  controller.toggleCamera();
                }}
                className="h-11 flex-1 rounded-full bg-(--call-accept) text-[15px] font-semibold text-white transition-transform active:scale-[0.97] focus-light"
              >
                {t("calls.switch.yes")}
              </button>
            </div>
          </div>
        </Reveal>
      )}

      {pill && (
        <Reveal>
          <div className={cn("relative z-20 mx-auto mb-1 w-[calc(100%-32px)] max-w-[420px] transition-opacity duration-300", !chrome && remoteVideoOn && "opacity-0")}>
            <ProblemNote problem={pill} onDismiss={() => setClosed(pill)} />
          </div>
        </Reveal>
      )}

      {/* Call controls. */}
      {live && !incoming && (
        <Reveal>
          {/* WhatsApp's order: more, camera, mute, then hang up. A computer adds screen sharing before the red key. */}
          <ControlBar hidden={!chrome && remoteVideoOn}>
            <CallMenu
              onReact={active ? (emoji) => controller.react(emoji) : undefined}
              items={[
                { label: t("thread.contact.message"), icon: MessageSquare, onSelect: () => void messageDuringCall() },
                ...(canPip && remoteVideoOn ? [{ label: t("calls.control.pip"), icon: PictureInPicture2, onSelect: () => void togglePip(remoteVideoEl.current) }] : []),
              ]}
            />
            <CallButton
              label={call.cameraOn ? t("calls.control.cameraOff") : t("calls.control.cameraOn")}
              icon={Video}
              on={call.cameraOn}
              disabled={!hasCamera && !active && call.phase !== "connecting"}
              onClick={() => controller.toggleCamera()}
            />
            <CallButton label={call.muted ? t("calls.control.unmute") : t("calls.control.mute")} icon={MicOff} on={call.muted} pressed={call.muted} onClick={() => controller.toggleMute()} />
            {canShare && (
              <CallButton
                label={call.sharing ? t("calls.control.stopSharing") : t("calls.control.shareScreen")}
                icon={call.sharing ? MonitorOff : MonitorUp}
                on={call.sharing}
                disabled={!active}
                onClick={() => (call.sharing ? void controller.stopScreen() : void controller.startScreen())}
              />
            )}
            <EndButton label={call.phase === "outgoing" ? t("calls.control.cancel") : t("calls.control.end")} onClick={() => void end()} />
          </ControlBar>
        </Reveal>
      )}

      {incoming && (
        <Reveal>
          <div className="relative z-20 flex justify-center px-6 pb-[max(36px,env(safe-area-inset-bottom))]">
            <AnswerButtons video={media === "video"} onDecline={() => void controller.decline().then(() => toast(t("calls.declined")))} onAccept={() => void controller.accept()} />
          </div>
        </Reveal>
      )}

      {ended && (
        <Reveal>
          <EndedActions
            onDone={done}
            again={
              deviceStop
                ? { label: t("calls.end.tryAgain"), onClick: again }
                : (neverConnected && call.direction === "out") || (endedHere && call.endReason === "failed")
                  ? { label: t("calls.end.callAgain"), icon: Phone, onClick: again }
                  : undefined
            }
          />
        </Reveal>
      )}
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
