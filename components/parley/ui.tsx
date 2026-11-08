"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, LayoutGroup, useDragControls, useReducedMotionConfig } from "motion/react";
import * as motion from "motion/react-m";
import { createPortal } from "react-dom";
import { memo, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type ButtonHTMLAttributes, type ComponentProps, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode, type MouseEvent as ReactMouseEvent, type RefObject } from "react";
import { Check, CheckCheck, ChevronRight, Clock, Copy, X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { hueGradient } from "@/lib/hues";
import { initials } from "@/lib/format";
import { copyToClipboard } from "@/lib/clipboard";
import { isMotionPath } from "@/lib/photo-path";
import { useApp, useToastList } from "./provider";
import { useI18n } from "./i18n";
import { useTooltip, withTip, type TipSide } from "./tooltip";
import { EmptyArt, EmptyIcon, type EmptyArtVariant } from "./empty-art";
import type { Ticks } from "@/lib/types";

// Current time, refreshed on an interval. Null until mounted, so server and client
// render the same markup and countdowns never cause a hydration mismatch.
export function useNow(every = 30_000): number | null {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = window.setTimeout(tick, 0);
    const id = setInterval(tick, every);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [every]);
  return now;
}

// ----- Motion: the one set of springs, durations and curve the whole app moves with (./motion.ts) -----
export { DUR, EASE, EASE_CSS, spring, popSpring, paneSpring, settleSpring, sheetSpring, progressSpring, statusRingFade, fade, fadeFast, fadeSlow, stagger } from "./motion";
import { DUR, EASE, EASE_CSS, spring, popSpring, settleSpring, sheetSpring, fade, fadeFast } from "./motion";
import { haptic } from "@/lib/haptics";
import { playAppSound } from "./tones";
import { SPLIT_QUERY, matchesAtWidth } from "@/lib/viewport";
import { useServerHint } from "./viewport";
import { drawingFromDevice } from "./first-draw";

// Lists rise in row by row the first time they show in a visit, not every time a screen is opened again: the
// second visit to Calls should feel instant, as it does in WhatsApp. `key` names the list. A list that comes with the page
// itself (the server drew it) shows at once instead: rising in would hide rows the page already has until the app's code
// has loaded and started, which on a slow phone is seconds. The page is marked hydrated once it has (root-motion.tsx).
const shownLists = new Set<string>();
// The same goes for a screen drawn from this device's copy as the app starts (first-draw.ts): it stands in for the server's.
export function useFirstShow(key: string) {
  const [first] = useState(() => !drawingFromDevice() && !shownLists.has(key) && typeof document !== "undefined" && document.documentElement.dataset.hydrated === "true");
  useEffect(() => {
    shownLists.add(key);
  }, [key]);
  return first;
}

// Reduced motion as the app sees it: the device's setting or Parley's own switch (both feed MotionConfig in
// AppShell). Loops (typing dots, pulses, rings) check this and stand still.
export function useReduceMotion() {
  return useReducedMotionConfig() ?? false;
}

// ----- Layers: sheets, menus and viewers stacked over the page -----

// Every open sheet, menu and viewer, the newest last. Escape closes only the newest one, and Tab keeps the
// focus inside it, so a sheet opened over another (or a photo opened over a sheet) comes off one at a time.
interface Layer {
  close: () => void;
  // The element focus stays inside while this layer is on top, if it keeps the focus at all.
  el: (() => HTMLElement | null) | null;
}
const layers: Layer[] = [];

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function trapTab(e: KeyboardEvent, root: HTMLElement) {
  const list = [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.getClientRects().length > 0 && !el.closest("[inert]"));
  const at = document.activeElement as HTMLElement | null;
  if (!list.length) {
    e.preventDefault();
    root.focus({ preventScroll: true });
    return;
  }
  const first = list[0];
  const last = list[list.length - 1];
  const inside = !!at && root.contains(at);
  if (e.shiftKey && (!inside || at === first || at === root)) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && (!inside || at === last)) {
    e.preventDefault();
    first.focus();
  }
}

function onLayerKey(e: KeyboardEvent) {
  const top = layers[layers.length - 1];
  if (!top) return;
  if (e.key === "Escape") {
    if (e.defaultPrevented) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    top.close();
  } else if (e.key === "Tab") {
    const root = top.el?.();
    if (root) trapTab(e, root);
  }
}

// Puts an overlay on the stack while `open`. With `ref`, focus moves into it when it opens (unless something
// inside already took it), stays inside it, and goes back where it was when it closes.
export function useLayer(open: boolean, onClose: () => void, ref?: RefObject<HTMLElement | null>) {
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });
  useEffect(() => {
    if (!open) return;
    const layer: Layer = { close: () => closeRef.current(), el: ref ? () => ref.current : null };
    layers.push(layer);
    if (layers.length === 1) window.addEventListener("keydown", onLayerKey, true);
    const root = ref?.current ?? null;
    const before = ref ? (document.activeElement as HTMLElement | null) : null;
    const frame = root
      ? requestAnimationFrame(() => {
          if (!root.contains(document.activeElement)) root.focus({ preventScroll: true });
        })
      : 0;
    return () => {
      cancelAnimationFrame(frame);
      const at = layers.indexOf(layer);
      if (at >= 0) layers.splice(at, 1);
      if (layers.length === 0) window.removeEventListener("keydown", onLayerKey, true);
      if (!root) return;
      // Focus goes back to what opened it, unless what was chosen moved it somewhere on purpose.
      const now = document.activeElement;
      const unclaimed = !now || now === document.body || root.contains(now);
      if (unclaimed && before && before !== document.body && document.contains(before)) before.focus({ preventScroll: true });
    };
  }, [open, ref]);
}

// Matches Tailwind's md breakpoint. Server render assumes mobile; the client corrects after hydration.
export function useIsDesktop() {
  const { width } = useServerHint();
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia("(min-width: 768px)");
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia("(min-width: 768px)").matches,
    () => matchesAtWidth("(min-width: 768px)", width),
  );
}

function useMedia(query: string) {
  const { width } = useServerHint();
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => matchesAtWidth(query, width),
  );
}

// Wide enough for the chat list beside the open chat (and the settings list beside a section): the `split` variant in
// globals.css, which is SPLIT_QUERY. Narrower windows show one of them at a time, as a phone does.
export function useIsSplit() {
  return useMedia(SPLIT_QUERY);
}

// One screen sliding over another, as on a phone: the new screen comes in from the end of the line (from the
// start when going back), quick, on the app's curve. Skipped when motion is reduced. Started before paint, so
// the first frame drawn is already the start of the slide.
export function slideIn(el: HTMLElement | null, direction: "forward" | "back" | "fade", rtl: boolean) {
  if (!el) return;
  const s = rtl ? -1 : 1;
  const from =
    direction === "forward"
      ? { transform: `translateX(${s * 56}px)`, opacity: 0.35 }
      : direction === "back"
        ? { transform: `translateX(${s * -36}px)`, opacity: 0.5 }
        : { transform: "translateY(6px)", opacity: 0.4 };
  el.animate([from, { transform: "none", opacity: 1 }], { duration: direction === "fade" ? DUR.base * 1000 : DUR.slow * 1000, easing: EASE_CSS });
}

// The operating system's reduced-motion setting, live. False on the server.
export function usePrefersReducedMotion() {
  const { reduceMotion } = useServerHint();
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => reduceMotion,
  );
}

// The key that goes with K, N and the other shortcuts: ⌘ on a Mac, iPhone or iPad, Ctrl everywhere else.
export function useModKey() {
  const { t } = useI18n();
  const { apple: appleOnServer } = useServerHint();
  const apple = useSyncExternalStore(
    () => () => {},
    () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent),
    () => appleOnServer,
  );
  return apple ? "⌘" : t("chats.keys.ctrl");
}

// False on the server and during hydration, true once mounted in the browser. For portals.
export function useMounted() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

// The online dot's size, and how far its edge sits in from the picture's box so its centre is on the circle at 45 degrees.
const onlineDot = (size: number) => Math.round(Math.min(16, Math.max(10, size * 0.22)));
const onlineInset = (size: number) => Math.round((size / 2) * (1 - Math.SQRT1_2) - onlineDot(size) / 2);

// A person's or group's picture. With a photo it shows the photo; without one, or while it can't be
// loaded, the initials on the person's colour.
// A moving profile photo: its short clip loops, silent, while it is on screen, and rests on its first frame for people who
// asked for less motion. Off screen it pauses, so a long list of them costs little.
function MotionPhoto({ src, onError }: { src: string; onError: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.muted = true;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || typeof IntersectionObserver === "undefined") return;
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void video.play().catch(() => {});
        else video.pause();
      },
      { rootMargin: "48px" },
    );
    watch.observe(video);
    return () => watch.disconnect();
  }, [src]);
  return (
    <video
      ref={ref}
      src={src}
      muted
      loop
      playsInline
      preload="auto"
      disablePictureInPicture
      disableRemotePlayback
      aria-hidden
      tabIndex={-1}
      draggable={false}
      onError={onError}
      className="absolute inset-0 z-20 size-full object-cover"
    />
  );
}

export function Avatar({
  name,
  hue,
  size = 44,
  online = false,
  glyph,
  photo,
  className,
}: {
  name: string;
  hue: number;
  size?: number;
  online?: boolean;
  glyph?: string;
  photo?: string;
  className?: string;
}) {
  const [failed, setFailed] = useState<string | null>(null);
  const shown = !glyph && !!photo && failed !== photo ? photo : null;
  return (
    <div className={cn("relative shrink-0", className)} style={{ width: size, height: size }} data-avatar={shown ? "photo" : "initials"}>
      <div
        className="relative isolate flex h-full w-full items-center justify-center overflow-hidden rounded-full font-semibold text-white select-none"
        style={{ background: hueGradient(hue), fontSize: Math.round(size * 0.36) }}
      >
        {/* The initials are a picture of the name, which the control around it already says. */}
        <span aria-hidden className="relative z-10 drop-shadow-[0_1px_1px_rgb(0_0_0/0.25)]">{glyph ?? initials(name)}</span>
        {shown && isMotionPath(shown) && <MotionPhoto src={shown} onError={() => setFailed(shown)} />}
        {shown && !isMotionPath(shown) && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={shown} alt="" draggable={false} decoding="async" onError={() => setFailed(shown)} className="absolute inset-0 z-20 size-full object-cover" />
        )}
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-x-0 top-0 z-30 h-1/2 bg-gradient-to-b to-transparent",
            shown ? "from-white/12" : "from-white/35",
          )}
        />
        {shown && <span aria-hidden className="pointer-events-none absolute inset-0 z-30 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)]" />}
      </div>
      {online && (
        // A small dot centred on the circle's edge, low on the far side, as iOS draws it: 10 to 16 px whatever the picture's
        // size (a share of a large picture made a disc), with a ring of the page around it, thicker on a large picture.
        <span
          className="absolute rounded-full bg-(--fresh)"
          style={{
            width: onlineDot(size),
            height: onlineDot(size),
            insetInlineEnd: onlineInset(size),
            bottom: onlineInset(size),
            boxShadow: `0 0 0 ${size >= 64 ? 3 : 2}px var(--background)`,
          }}
        />
      )}
    </div>
  );
}

// The Parley mark lives in logo.tsx, so the marketing pages can use it without this module's app code.
export { Logo } from "./logo";

// A small spinner for buttons that are waiting on the server.
export function Spinner({ size = 16, className }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden className={cn("animate-spin", className)}>
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2.5" />
      <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

// Waiting on something to load: a quiet spinner, with its words for screen readers. It fades in after a beat,
// so a quick load shows nothing at all instead of a flash. `label` replaces "Loading…" when there's a better word.
export function Loading({ label, className, size = 22 }: { label?: string; className?: string; size?: number }) {
  const { t } = useI18n();
  return (
    <div role="status" aria-live="polite" className={cn("flex items-center justify-center gap-2.5 py-8 text-[13.5px] text-muted-foreground", className)}>
      <motion.span className="flex items-center gap-2.5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ ...fade, delay: 0.3 }}>
        <Spinner size={size} />
        {label && <span>{label}</span>}
      </motion.span>
      {!label && <span className="sr-only">{t("common.loading")}</span>}
    </div>
  );
}

// The view once mark: a "1" in a circle. Once opened, an empty dashed circle.
export function ViewOnceIcon({ size = 20, opened = false, className, strokeWidth = 1.8 }: { size?: number; opened?: boolean; className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <circle cx="12" cy="12" r="9" strokeDasharray={opened ? "2.6 3.05" : undefined} />
      {!opened && <path d="M10.2 9.4 12.7 7.6v8.8" />}
    </svg>
  );
}

// The HD mark of the photo editor, the photo tray and the video send screen: the letters in a rounded frame, as the toggle
// for sending photos and videos in HD quality.
export function HdIcon({ size = 20, className, strokeWidth = 1.8 }: { size?: number; className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <rect x="2.5" y="5" width="19" height="14" rx="3.5" />
      <path d="M7 9.25v5.5M7 12h3.6M10.6 9.25v5.5M13.6 9.25v5.5h1.3a2.75 2.75 0 0 0 0-5.5Z" />
    </svg>
  );
}

// "Forwarded many times": the forward arrow with a second head in front of it, drawn in the same line as lucide's own
// Forward, so the two labels read as one family (lib/forwarding.ts).
export function ForwardedManyIcon({ size = 20, className, strokeWidth = 1.8 }: { size?: number; className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d="m10.5 17 5-5-5-5" />
      <path d="m16 17 5-5-5-5" />
      <path d="M3 18v-2a4 4 0 0 1 4-4h8.5" />
    </svg>
  );
}

// The video message mark: a small solid camera inside a ring, as the round clip it stands for. It takes the same props as
// a lucide icon, so it can sit wherever one does (the chat list, quotes, the composer).
export function VideoNoteIcon({ size = 20, className, strokeWidth = 1.8 }: { size?: number; className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <circle cx="12" cy="12" r="9.25" />
      <rect x="7" y="9.1" width="6.9" height="5.8" rx="1.5" fill="currentColor" stroke="none" />
      <path d="M14.6 11.15 17 9.75v4.5l-2.4-1.4Z" fill="currentColor" strokeWidth={1} />
    </svg>
  );
}

// A count on a badge (unread messages): it pops in when it first shows, with a little overshoot, rolls up to the new
// number when it changes, and shrinks away once there is nothing to count. Drawn as it is when its screen first shows.
const BADGE_POP = { type: "spring", stiffness: 620, damping: 22, mass: 0.7 } as const;
export function PopBadge({ show, value, label, quiet, className, children, ...data }: { show: boolean; value: number; label?: string; quiet?: boolean; className?: string; children: ReactNode } & Record<`data-${string}`, string | undefined>) {
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.span
          key="badge"
          {...data}
          aria-label={label}
          aria-hidden={quiet || undefined}
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.3, opacity: 0, transition: fadeFast }}
          transition={BADGE_POP}
          className={cn("relative overflow-hidden", className)}
        >
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span key={value} initial={{ y: "80%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "-80%", opacity: 0 }} transition={{ duration: 0.24, ease: EASE }} className="block">
              {children}
            </motion.span>
          </AnimatePresence>
        </motion.span>
      )}
    </AnimatePresence>
  );
}

export function Ticks({ ticks, className }: { ticks: Ticks; className?: string }) {
  const { t } = useI18n();
  if (ticks === "sending") return <Clock className={cn("size-3.5", className)} aria-label={t("thread.info.sending")} />;
  if (ticks === "sent") return <Check className={cn("size-3.5", className)} aria-label={t("thread.info.sent")} />;
  return (
    <CheckCheck
      className={cn("size-3.5", ticks === "read" && "text-(--read)", className)}
      aria-label={ticks === "read" ? t("thread.info.read") : t("thread.info.delivered")}
    />
  );
}

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
  icon: LucideIcon;
  tone?: "glass" | "ghost" | "metal";
  size?: "sm" | "md" | "lg";
  iconSize?: number;
  // Flip the icon in right-to-left languages: back arrows, chevrons, send. Not for icons that mean the same
  // either way round (close, search, a phone).
  mirror?: boolean;
  // A label that shows beside the button after a moment's hover or on keyboard focus (tooltip.tsx), in place of the
  // browser's own title. Without it the button has no tooltip.
  tip?: TipSide;
};

export function IconButton({ label, icon: Icon, tone = "glass", size = "md", iconSize, mirror = false, tip, className, ...rest }: IconButtonProps) {
  const dims = { sm: "size-8", md: "size-10", lg: "size-12" }[size];
  const px = iconSize ?? { sm: 17, md: 20, lg: 22 }[size];
  const bubble = useTooltip(tip ? label : undefined, tip);
  return (
    <>
    <button
      type="button"
      aria-label={label}
      title={tip ? undefined : label}
      className={cn(
        "hit-area relative inline-flex shrink-0 items-center justify-center rounded-full transition-[transform,background-color,color,box-shadow] duration-base active:scale-[0.92] disabled:pointer-events-none disabled:opacity-40",
        dims,
        tone === "glass" && "glass text-foreground hover:bg-foreground/[0.06]",
        tone === "ghost" && "text-foreground hover:bg-foreground/[0.07]",
        tone === "metal" && "metal hover:brightness-110",
        className,
      )}
      {...withTip(rest, bubble.props)}
    >
      <Icon size={px} strokeWidth={1.8} className={mirror ? "rtl:-scale-x-100" : undefined} />
    </button>
    {bubble.node}
    </>
  );
}

export function Button({
  variant = "metal",
  size = "md",
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  // "danger" is red words on the surface; "destructive" is the filled red button that confirms a deletion.
  variant?: "metal" | "glass" | "ghost" | "danger" | "destructive";
  size?: "sm" | "md";
}) {
  return (
    <button
      type="button"
      // A red button confirms something that can't be taken back, and is felt as such (lib/haptics.ts). A caller can name
      // another kind with its own data-haptic.
      data-haptic={variant === "danger" || variant === "destructive" ? "warning" : undefined}
      className={cn(
        "hit-area relative inline-flex items-center justify-center gap-2 rounded-full font-medium select-none transition-[transform,filter,background-color,opacity] duration-base active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40",
        size === "md" ? "h-11 px-5 text-[15px]" : "h-9 px-4 text-sm",
        variant === "metal" && "metal-sheen hover:brightness-110",
        variant === "glass" && "glass hover:bg-foreground/[0.05]",
        variant === "ghost" && "text-foreground hover:bg-foreground/[0.06]",
        variant === "danger" && "text-(--danger) hover:bg-(--danger)/10",
        variant === "destructive" && "danger-metal hover:brightness-110",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

// A press that does something with a result to show (copy a code, download a key). Its icon turns to a tick and its label
// changes for a moment (1.6 s), with a short pop on the icon, so the press is seen. `onRun` says whether it worked; a failed
// press shows nothing, and the caller says why.
export function ActionButton({
  icon: Icon,
  label,
  doneLabel,
  onRun,
  variant = "glass",
  size = "md",
  disabled,
  className,
}: {
  icon: LucideIcon;
  label: string;
  doneLabel: string;
  onRun: () => boolean | Promise<boolean>;
  variant?: "metal" | "glass" | "ghost";
  size?: "sm" | "md";
  disabled?: boolean;
  className?: string;
}) {
  const reduce = useReduceMotion();
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const id = window.setTimeout(() => setDone(false), 1600);
    return () => window.clearTimeout(id);
  }, [done]);
  return (
    <Button variant={variant} size={size} disabled={disabled} onClick={() => void Promise.resolve(onRun()).then((ok) => ok && setDone(true))} className={cn("min-w-[10.5rem] gap-2", className)}>
      <motion.span
        key={done ? "done" : "idle"}
        aria-hidden
        initial={reduce ? false : { opacity: 0, scale: 0.4 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={reduce ? { duration: 0 } : popSpring}
        className="inline-flex"
      >
        {done ? <Check size={16} strokeWidth={2.4} /> : <Icon size={16} strokeWidth={1.9} />}
      </motion.span>
      <motion.span key={done ? "doneLabel" : "label"} initial={reduce ? false : { opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? { duration: 0 } : fadeFast}>
        {done ? doneLabel : label}
      </motion.span>
    </Button>
  );
}

// Copies a text (a code, a recovery key) and says so on the button: see ActionButton. `onCopied` hears whether it worked.
export function CopyButton({ text, label, doneLabel, onCopied, ...rest }: Omit<ComponentProps<typeof ActionButton>, "icon" | "onRun" | "label" | "doneLabel"> & { text: string; label?: string; doneLabel?: string; onCopied?: (ok: boolean) => void }) {
  const { t } = useI18n();
  return (
    <ActionButton
      {...rest}
      icon={Copy}
      label={label ?? t("common.copy")}
      doneLabel={doneLabel ?? t("common.copied")}
      onRun={async () => {
        const ok = await copyToClipboard(text);
        onCopied?.(ok);
        return ok;
      }}
    />
  );
}

// The track is 50 wide with the knob 3 in from either end. Held down, the knob stretches from 24 to 28 toward the
// middle of the track, as on iOS: it grows from the end it rests at, so it never leaves the track's shape.
const SWITCH = { track: 50, inset: 3, knob: 24, held: 28 } as const;

export function Switch({ checked, onChange, label, disabled = false }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  const { dir } = useI18n();
  const reduce = useReduceMotion();
  const [held, setHeld] = useState(false);
  const width = held && !disabled ? SWITCH.held : SWITCH.knob;
  const travel = checked ? SWITCH.track - SWITCH.inset * 2 - width : 0;
  const release = () => setHeld(false);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-disabled={disabled || undefined}
      // It ticks as it flips, as every switch does (lib/haptics.ts gives role="switch" its tick).
      onClick={() => {
        if (disabled) return;
        onChange(!checked);
      }}
      onPointerDown={(e) => { if (e.button === 0) setHeld(true); }}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      onKeyDown={(e) => { if (e.key === " ") setHeld(true); }}
      onKeyUp={release}
      onBlur={release}
      className={cn(
        "hit-area relative isolate h-[30px] w-[50px] shrink-0 touch-manipulation rounded-full transition-colors duration-slow",
        checked ? "metal" : "bg-foreground/[0.2] shadow-[inset_0_1px_2px_rgb(0_0_0/0.1)] dark:bg-foreground/20",
        disabled && "opacity-50",
      )}
    >
      <motion.span
        aria-hidden
        // At night the switch turns over as the accent does: on, an ivory track with an ink knob.
        className={cn("absolute start-[3px] top-[3px] block h-6 rounded-full bg-white shadow-[0_2px_6px_rgb(0_0_0/0.25),0_0_0_0.5px_rgb(0_0_0/0.04)]", checked && "dark:bg-(--metal-text)")}
        initial={false}
        animate={{ x: dir === "rtl" ? -travel : travel, width }}
        transition={reduce ? { duration: 0 } : spring}
      />
    </button>
  );
}

// The check on a picked choice. It pops in as the choice is picked and shrinks away when it is dropped, so the
// change is seen rather than snapping. Rendered inside the choice's own marker, so the marker keeps its size.
export function Tick({ on, size = 13, strokeWidth = 2.6, className }: { on: boolean; size?: number; strokeWidth?: number; className?: string }) {
  return (
    <AnimatePresence initial={false}>
      {on && (
        <motion.span
          key="tick"
          aria-hidden
          className={cn("grid place-items-center", className)}
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.3, opacity: 0, transition: fadeFast }}
          transition={popSpring}
        >
          <Check size={size} strokeWidth={strokeWidth} />
        </motion.span>
      )}
    </AnimatePresence>
  );
}

// A list of choices inside a sheet: a flat card on the sheet's glass, so no shadow is cut by the sheet's edge.
export const SHEET_CARD = "overflow-hidden rounded-[20px] border border-foreground/[0.07] bg-foreground/[0.035]";

// One choice of a few, each with a line saying what it does: a round marker that fills with a tick when picked. Settings
// and Chat info both use it inside their sheets.
export function Choices<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string; sub: string }[]; onChange: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="divide-y divide-foreground/[0.07]">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className="focus-inset flex min-h-[60px] w-full items-center gap-3.5 px-4 py-3 text-start transition-colors focus-visible:bg-foreground/[0.05] active:bg-foreground/[0.07] md:min-h-[56px] md:py-2.5"
          >
            <span className={cn("grid size-[22px] shrink-0 place-items-center rounded-full border-[1.5px] transition-colors", on ? "metal border-transparent" : "border-foreground/30")}>
              <Tick on={on} size={13} strokeWidth={2.6} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15.5px] leading-snug font-medium">{o.label}</span>
              <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">{o.sub}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  // Kept for callers; the thumb no longer needs a shared name (it used to fly in from where the last one was).
  id: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  const { dir } = useI18n();
  const at = Math.max(0, options.findIndex((o) => o.value === value));
  // Arrow keys move between the options, as in any tab list, following the reading direction.
  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const to = (at + (dir === "rtl" ? -step : step) + options.length) % options.length;
    onChange(options[to].value);
    e.currentTarget.querySelectorAll<HTMLButtonElement>("[role=tab]")[to]?.focus();
  };
  return (
    <div role="tablist" aria-label={label} className="glass relative isolate flex w-full rounded-full p-1" onKeyDown={onKeyDown}>
      {/* One thumb that slides between the options. It starts where the choice is (no flight in when the control first
          shows, as a shared-layout thumb had: it came in from where the last one was, across whatever was below). */}
      <motion.span
        aria-hidden
        className="metal absolute top-1 bottom-1 -z-10 rounded-full"
        style={{ width: `calc((100% - 8px) / ${options.length})`, insetInlineStart: 4 }}
        initial={false}
        animate={{ x: `${(dir === "rtl" ? -at : at) * 100}%` }}
        transition={spring}
      />
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(o.value)}
            className={cn(
              "hit-area relative flex-1 rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors duration-base",
              active ? "text-(--metal-text)" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

// ----- Input feedback: a count near the limit, a shake when a field is refused, a hold to confirm -----

// A field is near its limit three quarters of the way there, which is when a count starts to help.
export function nearLimit(length: number, max: number) {
  return length >= Math.floor(max * 0.75);
}

// How much of a field's limit is used. Nothing shows until the field is near it; at the limit the count gives
// way to the words saying so. Only the limit is announced, not every digit typed.
export function CharCount({ value, max }: { value: string; max: number }) {
  const { t } = useI18n();
  const n = value.length;
  if (!nearLimit(n, max)) return null;
  const full = n >= max;
  return (
    <motion.span
      key={full ? "full" : n}
      initial={{ opacity: 0.35, y: -2 }}
      animate={{ opacity: 1, y: 0 }}
      transition={fadeFast}
      aria-live={full ? "polite" : undefined}
      className={cn("shrink-0 text-[12px] tabular-nums", full ? "font-medium text-foreground" : "text-muted-foreground")}
    >
      {full ? t("common.limitReached") : `${n}/${max}`}
    </motion.span>
  );
}

// Shakes an element once each time `trigger` goes up: a field that was sent with a problem in it. Not under
// reduced motion, where the message under it says the same thing.
export function useShake<T extends HTMLElement>(trigger: number | undefined) {
  const ref = useRef<T>(null);
  const reduce = useReduceMotion();
  useEffect(() => {
    const el = ref.current;
    if (!trigger || reduce || !el) return;
    // The browser's own animation, so the first screen doesn't carry the animation engine for one shake.
    const run = el.animate(
      [0, -8, 8, -6, 6, -3, 3, 0].map((x) => ({ transform: `translateX(${x}px)` })),
      { duration: 420, easing: "ease-out" },
    );
    return () => run.cancel();
  }, [trigger, reduce]);
  return ref;
}

// A button that does its job when it's held for about a second, so a step that can't be undone isn't passed by a
// stray click. A quick click only drains the fill back. The keyboard and screen readers press it at once.
export function HoldButton({ onConfirm, holdMs = 1000, className, children }: { onConfirm: () => void; holdMs?: number; className?: string; children: ReactNode }) {
  const [holding, setHolding] = useState(false);
  const live = useRef(false);
  const release = () => {
    live.current = false;
    setHolding(false);
  };
  return (
    <button
      type="button"
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        live.current = true;
        setHolding(true);
      }}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      onContextMenu={(e) => e.preventDefault()}
      onClick={(e) => {
        if (e.detail === 0) onConfirm();
      }}
      className={cn("relative isolate touch-manipulation overflow-hidden select-none [-webkit-touch-callout:none]", className)}
    >
      <motion.span
        aria-hidden
        className="absolute inset-y-0 start-0 -z-10 bg-(--metal-text)/20"
        initial={{ width: "0%" }}
        animate={{ width: holding ? "100%" : "0%" }}
        transition={holding ? { duration: holdMs / 1000, ease: "linear" } : { duration: DUR.base, ease: EASE }}
        onAnimationComplete={() => {
          if (!live.current) return;
          release();
          haptic("success");
          onConfirm();
        }}
      />
      <span className="relative">{children}</span>
    </button>
  );
}

// A field, panel or note that comes and goes: it opens to its height and fades in, and folds away. It clips only
// while it's moving: at rest a field's focus halo and a card's shadow show in full instead of being cut at its edge.
export function Reveal({ children }: { children: ReactNode }) {
  const [moving, setMoving] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={spring}
      onAnimationStart={() => setMoving(true)}
      onAnimationComplete={() => setMoving(false)}
      className={moving ? "overflow-hidden" : undefined}
    >
      {children}
    </motion.div>
  );
}

// A closed sheet draws nothing, so while it stays closed it isn't drawn again with the screen around it. Opening and
// closing change `open`, so those still draw, and AnimatePresence plays the way out on its own.
export const Sheet = memo(SheetView, (a, b) => !a.open && !b.open);

function SheetView({
  open,
  onClose,
  title,
  children,
  className,
  bodyClassName,
  layer = "z-50",
  bare = false,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  // Stacking layer for sheets opened over other full-screen layers.
  layer?: string;
  // No title row and no close button: the sheet is pulled up by its handle, and goes away by dragging it or tapping outside.
  bare?: boolean;
}) {
  const mounted = useMounted();
  // The close sound (tones.ts): the moment `open` turns false, before the panel's exit animation. Every way out of a sheet
  // gets here, whether Escape, the backdrop, the close button, a drag, or the sheet's own Done button.
  const wasOpen = useRef(open);
  useEffect(() => {
    if (wasOpen.current && !open) playAppSound("close");
    wasOpen.current = open;
  }, [open]);
  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <SheetPanel key="sheet" onClose={onClose} title={title} className={className} bodyClassName={bodyClassName} layer={layer} bare={bare}>
          {children}
        </SheetPanel>
      )}
    </AnimatePresence>,
    document.body,
  );
}

// Every sheet and dialog in Parley. On a phone it rises from the bottom on a spring, with a handle; dragging the
// handle or the title down (or flicking) closes it. On a computer it is a dialog in the middle of the window.
// Either way the page behind dims and blurs, focus moves into it and stays there, and Escape closes it.
function SheetPanel({
  onClose,
  title,
  children,
  className,
  bodyClassName,
  layer = "z-50",
  bare = false,
}: {
  onClose: () => void;
  title?: string;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  layer?: string;
  bare?: boolean;
}) {
  const desktop = useIsDesktop();
  const { t } = useI18n();
  const panel = useRef<HTMLDivElement>(null);
  const drag = useDragControls();
  const titleId = useId();
  useLayer(true, onClose, panel);
  // A sheet or dialog that opens makes its sound (tones.ts). Its close makes the close sound in SheetView, as the panel starts to leave.
  useEffect(() => {
    playAppSound("open");
  }, []);

  // Only the handle and the title start a drag, so the sheet's own lists still scroll with a finger.
  const grab = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (desktop || (e.target as HTMLElement).closest("button, a, input")) return;
    drag.start(e);
  };

  return (
    <div className={cn("fixed inset-0 flex items-end justify-center md:items-center md:p-6", layer)}>
      <motion.div
        aria-hidden
        className="absolute inset-0 bg-black/30 backdrop-blur-[3px] dark:bg-black/50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={fade}
        onClick={onClose}
      />
      <motion.div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        aria-labelledby={title && !bare ? titleId : undefined}
        tabIndex={-1}
        className={cn(
          "glass-strong relative flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-[28px] border-transparent! pb-[env(safe-area-inset-bottom)] outline-none! md:max-h-[82vh] md:max-w-[520px] md:rounded-[28px] md:pb-0 md:shadow-[inset_0_1px_0_var(--glass-edge),0_40px_80px_-32px_rgb(0_0_0/0.45)]",
          className,
        )}
        initial={desktop ? { opacity: 0, scale: 0.96, y: 10 } : { y: "100%" }}
        animate={desktop ? { opacity: 1, scale: 1, y: 0 } : { y: 0 }}
        // Away on a spring with no bounce, keeping the speed of a flick that sent it.
        exit={desktop ? { opacity: 0, scale: 0.97, y: 6, transition: fadeFast } : { y: "100%", transition: settleSpring }}
        transition={desktop ? spring : sheetSpring}
        drag={desktop ? false : "y"}
        dragControls={drag}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.7 }}
        onDragEnd={(_, info) => {
          if (info.offset.y > 100 || info.velocity.y > 600) onClose();
        }}
      >
        <div onPointerDown={grab} className={cn("shrink-0", !desktop && "cursor-grab touch-none active:cursor-grabbing")}>
          <div className="flex justify-center pt-2.5 pb-1 md:hidden" aria-hidden>
            <span className="h-[5px] w-10 rounded-full bg-foreground/20" />
          </div>
          {title && !bare && (
            <div className="flex items-center gap-3 px-5 pt-2 pb-3 md:pt-5">
              <h2 id={titleId} className="min-w-0 flex-1 text-[17px] leading-snug font-semibold tracking-tight">
                {title}
              </h2>
              <IconButton label={t("common.close")} icon={X} size="sm" className="-me-1" onClick={onClose} />
            </div>
          )}
        </div>
        {/* Its own layout group for each opening: a sliding highlight inside (a chosen tab, a picked colour) starts where
            it is, rather than flying in from where it was when this sheet last closed. */}
        <LayoutGroup id={titleId}>
          <div className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain", bodyClassName)}>{children}</div>
        </LayoutGroup>
      </motion.div>
    </div>
  );
}

// The buttons at the foot of a sheet: the way out first, the action at the end. A destructive action is the
// filled red button.
export function SheetActions({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("grid grid-cols-2 gap-2.5 pt-1", className)}>{children}</div>;
}

export interface MenuItem {
  key: string;
  label: string;
  icon?: LucideIcon;
  onSelect: () => void;
  danger?: boolean;
  hint?: string;
  divider?: boolean;
}

// Like a sheet, a closed menu isn't drawn again while it stays closed.
export const ActionMenu = memo(ActionMenuView, (a, b) => !a.open && !b.open);

function ActionMenuView({
  open,
  onClose,
  items,
  title,
  anchor,
  layer = "z-50",
}: {
  open: boolean;
  onClose: () => void;
  items: MenuItem[];
  title?: string;
  anchor?: { x: number; y: number } | null;
  // Stacking layer for menus opened over full-screen layers (the status viewer).
  layer?: string;
}) {
  const mounted = useMounted();
  const desktop = useIsDesktop();
  const { t } = useI18n();
  const listRef = useRef<HTMLDivElement>(null);
  // Escape closes the menu (and only the menu, when it sits over a sheet). Tab closes it too, below.
  useLayer(open, onClose);

  // On a computer a menu (from a right-click or the keyboard) takes focus, so the arrow keys work in it, and
  // gives it back when it closes. On a phone it's a sheet for a finger, and nothing is shown as focused.
  useEffect(() => {
    if (!open || !desktop) return;
    const before = document.activeElement as HTMLElement | null;
    const menu = listRef.current;
    const id = requestAnimationFrame(() => listRef.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus({ preventScroll: true }));
    return () => {
      cancelAnimationFrame(id);
      // Unless what was chosen moved focus somewhere itself (Reply puts it in the message box).
      const now = document.activeElement;
      const unclaimed = !now || now === document.body || !!menu?.contains(now);
      if (unclaimed && before && document.contains(before)) before.focus({ preventScroll: true });
    };
  }, [open, desktop]);

  const onMenuKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const items = [...(listRef.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? [])];
    if (!items.length) return;
    const at = items.indexOf(document.activeElement as HTMLElement);
    let to = -1;
    if (e.key === "ArrowDown") to = (at + 1) % items.length;
    else if (e.key === "ArrowUp") to = (at - 1 + items.length) % items.length;
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = items.length - 1;
    else if (e.key === "Tab") return onClose();
    if (to < 0) return;
    e.preventDefault();
    items[to].focus();
  };

  if (!mounted) return null;
  const x = anchor ? Math.max(12, Math.min(anchor.x, window.innerWidth - 276)) : 0;
  // A long menu near the bottom of the window opens upwards from the point instead of running off the screen.
  const tall = 12 + items.length * 36 + items.filter((i) => i.divider).length * 13;
  const y = anchor ? Math.max(12, anchor.y + tall > window.innerHeight - 12 ? Math.min(anchor.y, window.innerHeight - 12) - tall : anchor.y) : 0;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className={cn("fixed inset-0", layer)}>
          <motion.div
            className={cn("absolute inset-0", !desktop && "bg-black/30 backdrop-blur-[3px] dark:bg-black/50")}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={fade}
            onClick={onClose}
            onContextMenu={(e) => {
              e.preventDefault();
              onClose();
            }}
          />
          <motion.div
            role="menu"
            aria-label={title ?? t("common.menu")}
            style={desktop && anchor ? { left: x, top: y } : undefined}
            className={cn(
              "menu-surface absolute right-0 bottom-0 left-0 overflow-hidden rounded-t-[26px] pb-[calc(env(safe-area-inset-bottom)+8px)] md:right-auto md:bottom-auto md:w-[264px] md:rounded-[18px] md:p-1.5 md:pb-1.5",
            )}
            // On a computer it opens where it was asked for in a quick fade and scale, not a spring.
            initial={desktop ? { opacity: 0, scale: 0.96 } : { y: "100%" }}
            animate={desktop ? { opacity: 1, scale: 1 } : { y: 0 }}
            exit={desktop ? { opacity: 0, scale: 0.97, transition: fadeFast } : { y: "100%", transition: settleSpring }}
            transition={desktop ? { duration: 0.14, ease: EASE } : sheetSpring}
          >
            {!desktop && (
              <div className="flex justify-center pt-2.5 pb-1">
                <span className="h-1.5 w-10 rounded-full bg-foreground/20" />
              </div>
            )}
            {title && !desktop && <p className="px-5 pt-1.5 pb-2 text-center text-[13px] text-muted-foreground">{title}</p>}
            <div ref={listRef} className="flex flex-col" onKeyDown={onMenuKey}>
              {items.map((item) => (
                <div key={item.key}>
                  {item.divider && <div className="my-1.5 h-px bg-foreground/10 md:mx-2" />}
                  <button
                    role="menuitem"
                    onClick={() => {
                      onClose();
                      item.onSelect();
                    }}
                    className={cn(
                      "focus-inset flex w-full items-center gap-3 px-5 text-start text-[15.5px] transition-colors duration-fast md:rounded-xl md:px-3 md:py-2 md:text-[14px]",
                      desktop ? "py-2" : "py-3.5 active:bg-foreground/[0.06]",
                      item.danger ? "text-(--danger)" : "text-foreground",
                      "focus-inset hover:bg-foreground/[0.06] focus-visible:bg-foreground/[0.08]",
                    )}
                  >
                    {item.icon && <item.icon size={desktop ? 16 : 19} strokeWidth={1.8} className="shrink-0 opacity-80" />}
                    <span className="flex-1">{item.label}</span>
                    {item.hint && <span className="text-[12px] text-muted-foreground">{item.hint}</span>}
                  </button>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

// One line of a settings or info list: an icon tile, a title, a line under it (often the current value), and a
// switch, a value or a chevron at the end. A chevron shows on any row that opens something (a page, a sheet),
// unless `chevron` is false; rows that act at once pass false. Destructive rows tint their tile and words red.
export function Row({
  icon: Icon,
  title,
  subtitle,
  trailing,
  value,
  href,
  onClick,
  danger,
  active,
  className,
  chevron = true,
}: {
  icon?: LucideIcon;
  title: ReactNode;
  subtitle?: ReactNode;
  trailing?: ReactNode;
  // A short value at the end, before the chevron: a count, "None".
  value?: ReactNode;
  href?: string;
  onClick?: () => void;
  danger?: boolean;
  // The page this row opens is the one on screen (the settings list beside a section on a computer).
  active?: boolean;
  className?: string;
  chevron?: boolean;
}) {
  // The row's own content: an icon, the words and a value.
  const main = (
    <>
      {Icon && (
        // The icon sits on the card's own inset, so it lines up with the label over the card and the words start one
        // step after it.
        <span data-row-icon className={cn("grid h-9 w-6 shrink-0 place-items-center", danger ? "text-(--danger)" : "text-foreground")}>
          <Icon size={22} strokeWidth={1.8} />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className={cn("line-clamp-2 text-[15.5px] leading-snug font-medium [overflow-wrap:anywhere]", danger && "text-(--danger)")}>{title}</span>
        {subtitle && <span className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-muted-foreground">{subtitle}</span>}
      </span>
      {value !== undefined && value !== null && <span className="shrink-0 text-[14px] text-muted-foreground tabular-nums">{value}</span>}
    </>
  );
  // A control at the end (a switch, a count). It is never inside the row's own button, so controls are not nested.
  const sideRef = useRef<HTMLDivElement>(null);
  const side = trailing ? (
    <span className="flex shrink-0 items-center" onClick={(e) => e.stopPropagation()}>
      {trailing}
    </span>
  ) : null;
  const chevronEnd = chevron && (href || onClick) && !trailing ? <ChevronRight size={18} aria-hidden className="-me-1 shrink-0 text-muted-foreground/60 rtl:-scale-x-100" /> : null;
  const base = cn(
    "group focus-inset flex min-h-[60px] w-full items-center gap-3.5 px-4 py-3 text-start transition-[background-color,transform] duration-fast hover:bg-foreground/[0.04] active:bg-foreground/[0.07] md:min-h-[56px] md:py-2.5",
    // A row that flips a switch does not shrink when pressed: only the switch changes, as on iOS.
    !trailing && "active:scale-[0.99]",
    active && "bg-foreground/[0.06] hover:bg-foreground/[0.06]",
    className,
  );
  if (href) {
    return (
      <Link href={href} className={cn(base, "focus-inset focus-visible:bg-foreground/[0.06]")} aria-current={active ? "page" : undefined}>
        {main}
        {side}
        {chevronEnd}
      </Link>
    );
  }
  if (onClick && trailing) {
    // The row's action is a button of its own, beside its control, so the control is not nested inside a button.
    return (
      <div className={cn("group flex w-full items-center pe-4 transition-colors duration-fast hover:bg-foreground/[0.04] active:bg-foreground/[0.07]", active && "bg-foreground/[0.06] hover:bg-foreground/[0.06]", className)}>
        <button type="button" onClick={onClick} className="focus-inset flex min-h-[60px] min-w-0 flex-1 items-center gap-3.5 ps-4 py-3 text-start md:min-h-[56px] md:py-2.5">
          {main}
        </button>
        {side}
      </div>
    );
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={cn(base, "focus-inset cursor-pointer focus-visible:bg-foreground/[0.06]")}>
        {main}
        {chevronEnd}
      </button>
    );
  }
  if (trailing) {
    // A row with a switch: tapping anywhere on the row, its padding included, flips the switch. The switch's own
    // taps stop at its wrapper (side), so one tap is one flip.
    return (
      <div
        ref={sideRef}
        onClick={() => sideRef.current?.querySelector<HTMLElement>('[role="switch"]:not([aria-disabled="true"])')?.click()}
        className={cn(base, "cursor-pointer")}
      >
        <span className="flex min-w-0 flex-1 items-center gap-3.5 text-start">{main}</span>
        {side}
        {chevronEnd}
      </div>
    );
  }
  return (
    <div className={base}>
      {main}
      {side}
      {chevronEnd}
    </div>
  );
}

// A row of chips that scrolls sideways: a mouse can drag it (a click after a drag does nothing), and the wheel moves it.
export function useDragScroll<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || el.scrollWidth <= el.clientWidth) return;
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, []);
  return {
    ref,
    onPointerDown: (e: ReactPointerEvent<T>) => {
      if (e.pointerType !== "mouse" || e.button !== 0 || !ref.current) return;
      drag.current = { x: e.clientX, left: ref.current.scrollLeft, moved: false };
    },
    onPointerMove: (e: ReactPointerEvent<T>) => {
      const d = drag.current;
      const el = ref.current;
      if (!d || !el) return;
      const dx = e.clientX - d.x;
      if (!d.moved && Math.abs(dx) < 5) return;
      d.moved = true;
      el.scrollLeft = d.left - dx;
    },
    onPointerUp: () => {
      if (drag.current?.moved) window.setTimeout(() => (drag.current = null), 0);
      else drag.current = null;
    },
    onPointerLeave: () => {
      if (!drag.current?.moved) drag.current = null;
    },
    onClickCapture: (e: ReactMouseEvent<T>) => {
      if (drag.current?.moved) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
  };
}

// The heading over a group of rows, or over a control that stands alone (a segmented choice).
export function SectionLabel({ children, className, id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <h3 id={id} className={cn("px-4 pb-2 text-[12.5px] font-semibold text-muted-foreground", className)}>
      {children}
    </h3>
  );
}

// A card of rows with a heading over it and a note under it. `plain` leaves out the card, for a control that
// has its own surface (a segmented choice), so it still lines up with the groups around it.
export function Group({ title, note, children, className, plain = false }: { title?: string; note?: ReactNode; children: ReactNode; className?: string; plain?: boolean }) {
  return (
    <section className={cn("mb-6", className)}>
      {/* A label and a note sit in from the edge by the same step whether the group is a card or a plain control (a
          segmented row), so every label on a page starts on one line. */}
      {title && <SectionLabel>{title}</SectionLabel>}
      {plain ? children : <div className="glass scroll-rise inset-rows overflow-hidden rounded-[22px]">{children}</div>}
      {note && <p className="px-4 pt-2.5 text-[13px] leading-relaxed text-muted-foreground">{note}</p>}
    </section>
  );
}

// `tight` lifts the block on a phone, so an action at the foot of a list clears the tab bar when the list first shows.
export function Empty({ icon: Icon, title, text, action, art, tight }: { icon: LucideIcon; title: string; text?: string; action?: ReactNode; art?: EmptyArtVariant; tight?: boolean }) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-5 px-8 text-center", tight ? "py-8 md:py-16" : "py-16")}>
      {/* The screen's own picture when it has one, otherwise its icon: both drawn in the mark (empty-art.tsx), so every empty screen is one design. */}
      {art ? <EmptyArt variant={art} /> : <EmptyIcon icon={Icon} />}
      <div>
        <p className="text-[17px] font-semibold tracking-tight">{title}</p>
        {text && <p className="mx-auto mt-1 max-w-[30ch] text-[14px] leading-relaxed text-muted-foreground">{text}</p>}
      </div>
      {action}
    </div>
  );
}

// Every passing notice in Parley, one design: a glass pill with the words and a close button. On a phone they
// rise at the foot of the screen, above the tab bar and the composer; on a computer and an iPad at the bottom
// corner on the end side, the bottom right, whatever is open beside them, above the composer or a call's bar when
// one is showing. At most three, the newest at the foot; each goes after about four seconds, and waits while it is
// pointed at or focused.
// A field that brings up the keyboard (as globals.css names it for the tab bar).
const TEXT_FIELD = 'input:not([type="checkbox"], [type="radio"], [type="range"], [type="button"], [type="submit"], [type="file"], [type="color"]), textarea, [contenteditable="true"], [contenteditable=""]';
// The bars a notice rises above. The chat's whole dock counts, not only the message box inside it: a message request's panel
// sits above the box, and a notice that rose only to the box would cover the panel's Accept.
const LIFTED_BARS = "[data-tab-bar], [data-dock], [data-composer-dock], [data-selection-bar]";

export function Toasts() {
  const { dismissToast } = useApp();
  const toasts = useToastList();
  const { t } = useI18n();
  const box = useRef<HTMLDivElement>(null);
  // On a phone a notice sits low, just above whatever is along the foot of the screen (the tab bar, the message box, the
  // selection bar), or near the bottom edge when nothing is. The lift is set on the document, so the desktop alerts line
  // (alerts-notice.tsx), which sits outside this box, reads it too. Read when a notice shows, on a change of screen and
  // when the window changes size.
  const count = toasts.length;
  const pathname = usePathname();
  useLayoutEffect(() => {
    const measure = () => {
      const vh = window.innerHeight;
      let top = vh;
      // While a field has the keyboard on a phone, the tab bar steps down out of the way (globals.css), so a notice drops
      // into its place; it rises again with the bar. Measured from the bar's place at rest, not mid-glide.
      const typing = document.activeElement?.matches(TEXT_FIELD) === true && window.matchMedia("(width < 48rem) and (pointer: coarse)").matches;
      // A bar along the foot: it reaches to within a few pixels of the bottom edge (the message box floats a little above it).
      for (const bar of document.querySelectorAll<HTMLElement>(LIFTED_BARS)) {
        const tabBar = bar.hasAttribute("data-tab-bar");
        if (tabBar && typing) continue;
        const r = bar.getBoundingClientRect();
        const barTop = tabBar ? vh - bar.offsetHeight : r.top;
        if (r.height > 0 && (tabBar || r.bottom >= vh - 40) && barTop < top) top = barTop;
      }
      document.documentElement.style.setProperty("--toast-lift", `${Math.round(vh - top)}px`);
    };
    measure();
    // A screen change slides its bars in over a moment, so the lift is read again once they have settled.
    const settled = window.setTimeout(measure, 450);
    // A bar that gains or loses something while the screen stays put (a message request's panel arriving on an open chat)
    // moves the lift too. Read once per frame at most, however many changes arrive together.
    let queued = false;
    const watch = new MutationObserver((records) => {
      if (queued || !records.some((r) => r.target instanceof Element && r.target.closest(LIFTED_BARS))) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        measure();
      });
    });
    watch.observe(document.body, { childList: true, subtree: true });
    // The keyboard coming or going moves the tab bar; a notice follows it on the same curve (the bottom's transition).
    const later = () => requestAnimationFrame(measure);
    window.addEventListener("resize", measure);
    window.addEventListener("focusin", later);
    window.addEventListener("focusout", later);
    return () => {
      window.clearTimeout(settled);
      watch.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("focusin", later);
      window.removeEventListener("focusout", later);
    };
  }, [count, pathname]);
  return (
    <div
      ref={box}
      data-toasts
      role="status"
      aria-live="polite"
      aria-relevant="additions text"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(max(var(--toast-lift,0px),env(safe-area-inset-bottom))+12px)] z-[60] flex flex-col items-center gap-2 px-4 transition-[bottom] duration-[280ms] ease-[cubic-bezier(0.32,0.72,0,1)] md:start-auto md:end-6 md:bottom-[calc(var(--toast-lift,0px)+var(--alerts-lift,0px)+24px)] md:items-end md:px-0"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <ToastPill key={toast.id} id={toast.id} text={toast.text} ms={toast.ms} closeLabel={t("common.close")} onDismiss={dismissToast} />
        ))}
      </AnimatePresence>
    </div>
  );
}

function ToastPill({ id, text, ms, closeLabel, onDismiss }: { id: string; text: string; ms: number; closeLabel: string; onDismiss: (id: string) => void }) {
  const [paused, setPaused] = useState(false);
  const left = useRef(ms);
  useEffect(() => {
    if (paused) return;
    const started = Date.now();
    const timer = window.setTimeout(() => onDismiss(id), left.current);
    return () => {
      window.clearTimeout(timer);
      left.current = Math.max(800, left.current - (Date.now() - started));
    };
  }, [paused, id, onDismiss]);
  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: 14, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      // It leaves the way it came in, down the 14 px it rose by, so a toast that goes reads as moving out, not just dimming.
      exit={{ opacity: 0, y: 14, scale: 0.96, transition: fadeFast }}
      transition={spring}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      // Solid white, like the menus: it reads the same over any chat or page. One line when it fits, two or more when
      // it doesn't, never cut off.
      className="menu-surface pointer-events-auto flex max-w-[min(420px,calc(100vw-var(--list-reserve,0px)-32px))] items-center gap-1 rounded-[20px] py-1.5 ps-4 pe-1.5 text-[14px] font-medium"
    >
      <span className="min-w-0 flex-1 py-1 leading-snug [overflow-wrap:anywhere]">{text}</span>
      <button
        type="button"
        aria-label={closeLabel}
        title={closeLabel}
        onClick={() => onDismiss(id)}
        className="hit-area relative grid size-7 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors duration-fast hover:bg-foreground/[0.07] hover:text-foreground"
      >
        <X size={15} strokeWidth={2} />
      </button>
    </motion.div>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="rounded-md border border-foreground/15 bg-foreground/[0.04] px-1.5 py-px font-sans text-[11px] text-muted-foreground">
      {children}
    </kbd>
  );
}

// The title of a top-level screen (Chats, Updates, Calls, Settings). The row is always as tall as its buttons,
// so a title with none sits at the same height as one with them, and level with the sub-page headers beside it
// on a computer (a settings section, New chat, Starred).
export function PageTitle({ title, trailing, className }: { title: string; trailing?: ReactNode; className?: string }) {
  return (
    <header className={cn("flex min-h-[calc(env(safe-area-inset-top)+66px)] items-center justify-between gap-3 px-4 pt-[calc(env(safe-area-inset-top)+14px)] pb-3 md:min-h-[80px] md:px-6 md:pt-6 md:pb-4", className)}>
      <h1 className="text-[30px] leading-none font-bold tracking-[-0.02em] md:text-[26px]">{title}</h1>
      {trailing && <div className="flex items-center gap-3 md:gap-2">{trailing}</div>}
    </header>
  );
}

// A question before something that can't be undone: what it does, Cancel, and the button that does it.
// Nothing to ask: not drawn again while it stays so.
export const ConfirmSheet = memo(ConfirmSheetView, (a, b) => !a.state && !b.state);

function ConfirmSheetView({
  state,
  onClose,
}: {
  state: null | { title: string; body: string; label: string; danger?: boolean; run: () => void };
  onClose: () => void;
}) {
  const { t } = useI18n();
  return (
    <Sheet open={!!state} onClose={onClose} title={state?.title}>
      <div className="flex flex-col gap-4 px-5 pt-0.5 pb-6">
        <p className="text-[14.5px] leading-relaxed text-muted-foreground">{state?.body}</p>
        <div className="grid grid-cols-2 gap-2.5">
          <Button variant="glass" onClick={onClose}>{t("common.cancel")}</Button>
          <Button
            variant={state?.danger ? "destructive" : "metal"}
            onClick={() => {
              state?.run();
              onClose();
            }}
          >
            {state?.label}
          </Button>
        </div>
      </div>
    </Sheet>
  );
}
