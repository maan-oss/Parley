"use client";

import { useRouter } from "next/navigation";
import { answered } from "@/lib/i18n/errors";
import { AnimatePresence, animate, motion, useDragControls, useMotionValue, useTransform, type MotionValue } from "motion/react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode, type RefObject } from "react";
import { Bell, BellOff, ChevronLeft, ChevronRight, ChevronUp, Eye, MessageCircle, MoreVertical, Pause, Play, Plus, Send, Smile, Trash2, Volume2, VolumeX, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { STATUS_BACKGROUNDS, isLightStatus, statusTextStyle } from "@/lib/look";
import { STATUS_REACTIONS, isLive } from "@/lib/status";
import type { Id, Status, StatusQuote } from "@/lib/types";
import { openDirect } from "@/app/actions";
import { useApp } from "./provider";
import { fadeSlow, fade, ActionMenu, Avatar, Button, Sheet, spring, useIsDesktop, useLayer, useNow, usePrefersReducedMotion } from "./ui";
import { EmojiPanel } from "./pickers";
import { useI18n } from "./i18n";

// The status viewer. Updates play one after another: a segment along the top for each of the person's updates
// fills as it plays, and then the next person's begin. Tap the side a line starts from to go back and the rest
// to go on, hold to pause (the controls step aside), swipe down to close. It opens out of the picture it was
// opened from in the list, and closes back into the picture of whoever is on screen.

const STORY_MS = 5600;
const EASE = [0.32, 0.72, 0, 1] as const;

// "Just now", "5 minutes ago", "Today, 9:12 am", "Yesterday, 9:12 pm": when an update was shared.
export function useStatusTime() {
  const { t, format: f } = useI18n();
  return (ts: number, now: number | null) => {
    const ago = now === null ? Number.POSITIVE_INFINITY : now - ts;
    if (Math.abs(ago) < 60_000) return t("status.time.justNow");
    if (ago < 3_600_000) return f.relative(-Math.max(1, Math.floor(ago / 60_000)), "minute");
    return t("status.time.dayAt", { day: f.dayLabel(ts), time: f.clock(ts) });
  };
}

// A text update's words, in its face, at its size.
export function StatusWords({ status, scale = 1, className }: { status: Pick<Status, "body" | "bg" | "meta">; scale?: number; className?: string }) {
  const look = statusTextStyle(status.body, status.meta?.font, scale);
  const light = isLightStatus(status.bg);
  return (
    <span
      dir="auto"
      className={cn("block text-center tracking-[-0.015em] whitespace-pre-wrap [overflow-wrap:anywhere]", light ? "text-[#1d1b18]" : "text-white", className)}
      style={{ fontFamily: look.fontFamily, fontWeight: look.fontWeight, fontSize: look.fontSize, lineHeight: look.lineHeight }}
    >
      {status.body}
    </span>
  );
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
const boxOf = (r: DOMRect): Box => ({ x: r.left, y: r.top, w: r.width, h: r.height });

// Where a person's picture is in the Updates list, if it's on screen.
function thumbBox(userId: Id): Box | null {
  const el = document.querySelector<HTMLElement>(`[data-status-thumb="${CSS.escape(userId)}"]`);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (r.width === 0 || r.bottom < 0 || r.top > window.innerHeight) return null;
  return boxOf(r);
}

export function StatusViewer({ ids, start, origin, onClose }: { ids: Id[]; start: number; origin: Box | null; onClose: () => void }) {
  const { state } = useApp();
  const { dir, t } = useI18n();
  const desktop = useIsDesktop();
  const reduce = usePrefersReducedMotion();
  // Only the updates of the run still here: one deleted, expired or hidden from you while open drops out.
  const present = useMemo(() => {
    const map = new Map<Id, Status>();
    for (const s of state.statuses) if (ids.includes(s.id) && isLive(s)) map.set(s.id, s);
    return map;
  }, [state.statuses, ids]);
  const [pos, setPos] = useState(start);
  // The update at pos, or if it has gone, the next one still here (else the one before).
  let at = pos;
  if (!present.has(ids[at])) {
    at = ids.findIndex((id, i) => i > pos && present.has(id));
    if (at === -1) at = ids.findLastIndex((id, i) => i < pos && present.has(id));
  }
  if (at !== -1 && at !== pos) setPos(at);
  const current = at === -1 ? undefined : present.get(ids[at]);

  useEffect(() => {
    if (!current) onClose();
  }, [current, onClose]);

  // ----- Opening out of the list, closing back into it -----
  const overlayRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const p = useMotionValue(reduce ? 1 : 0);
  const dragY = useMotionValue(0);
  const drag = useDragControls();
  const from = useRef<Box | null>(origin);
  const rest = useRef<Box & { r: number }>({ x: 0, y: 0, w: 1, h: 1, r: 0 });
  const closing = useRef(false);
  const radius = desktop ? 30 : 0;

  // The card's resting place, unaffected by the pull or the zoom (offsets ignore transforms).
  const measure = () => {
    const el = frameRef.current;
    if (!el) return;
    rest.current = { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight, r: radius };
  };
  useLayoutEffect(() => {
    measure();
    if (reduce || !from.current) {
      animate(p, 1, { duration: reduce ? 0 : 0.22, ease: EASE });
      return;
    }
    animate(p, 1, { duration: 0.38, ease: EASE });
    // Measured once, as it opens: the card doesn't move after that except by a finger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const zoomed = (q: number) => {
    const b = rest.current;
    const f = from.current;
    if (!f) return null;
    const side = Math.min(b.w, b.h);
    const s = f.w / side;
    return {
      x: (f.x + f.w / 2 - (b.x + b.w / 2)) * (1 - q),
      y: (f.y + f.h / 2 - (b.y + b.h / 2)) * (1 - q),
      scale: s + (1 - s) * q,
      ix: ((b.w - side) / 2) * (1 - q),
      iy: ((b.h - side) / 2) * (1 - q),
      r: side / 2 + (b.r - side / 2) * q,
    };
  };
  const zx = useTransform(p, (q) => zoomed(q)?.x ?? 0);
  const zy = useTransform(p, (q) => zoomed(q)?.y ?? 0);
  const zscale = useTransform(p, (q) => zoomed(q)?.scale ?? 0.94 + 0.06 * q);
  const zopacity = useTransform(p, (q) => (from.current ? Math.min(1, q * 4) : q));
  // A pulled card rounds its corners on a phone, as it shrinks away.
  const clip = useTransform([p, dragY], ([q, d]: number[]) => {
    const z = zoomed(q);
    const drift = rest.current.r ? 0 : Math.min(26, Math.max(0, d) * 0.25);
    if (!z) return `inset(0px round ${rest.current.r + drift}px)`;
    return `inset(${z.iy}px ${z.ix}px ${z.iy}px ${z.ix}px round ${z.r + drift * q}px)`;
  });
  const backdrop = useTransform([p, dragY], ([q, d]: number[]) => q * (1 - Math.min(0.85, Math.max(0, d) / 420)));
  const dragScale = useTransform(dragY, [0, 500], [1, 0.84], { clamp: true });
  const chrome = useTransform(p, [0.55, 1], [0, 1]);

  const requestClose = () => {
    if (closing.current) return;
    closing.current = true;
    if (reduce) return onClose();
    measure();
    from.current = current ? thumbBox(current.userId) : null;
    animate(dragY, 0, { duration: 0.3, ease: EASE });
    void animate(p, 0, { duration: from.current ? 0.32 : 0.2, ease: EASE }).then(onClose);
  };

  // ----- Stepping -----
  const nextIndex = ids.findIndex((id, i) => i > at && present.has(id));
  const prevIndex = ids.findLastIndex((id, i) => i < at && present.has(id));
  const goNext = () => (nextIndex === -1 ? requestClose() : setPos(nextIndex));
  const goPrev = () => {
    if (prevIndex !== -1) setPos(prevIndex);
  };

  // A finger pulls the card down; let go far or fast enough and it closes. A pull isn't a tap.
  const dragged = useRef(false);
  const grab = (e: ReactPointerEvent) => {
    dragged.current = false;
    if (desktop || e.pointerType === "mouse") return;
    drag.start(e);
  };
  const wasDragged = () => {
    const was = dragged.current;
    dragged.current = false;
    return was;
  };

  if (!current) return null;
  // The tiny preview made for replies is enough for a blurred backdrop, and cheap to blur.
  const backPhoto = current.kind === "text" ? undefined : (current.meta?.thumb ?? (current.kind === "photo" ? current.body : current.meta?.poster));
  const owner = current.userId === state.me.id ? state.me : state.users[current.userId];
  return (
    <div
      ref={overlayRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={t("status.story.label", { name: owner?.name ?? t("common.someone") })}
      className="focus-light fixed inset-0 z-[60] flex items-center justify-center outline-none md:p-6"
    >
      {/* The backdrop: black, and on a computer the update itself, blurred, behind the card. */}
      <motion.div aria-hidden className="absolute inset-0 overflow-hidden bg-black" style={{ opacity: backdrop }} onClick={requestClose}>
        <div className="absolute inset-0 hidden opacity-45 md:block" style={{ background: current.kind === "text" ? (STATUS_BACKGROUNDS[current.bg] ?? STATUS_BACKGROUNDS.dusk) : undefined }}>
          {backPhoto && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={backPhoto} alt="" className="size-full scale-125 object-cover blur-2xl" />
          )}
        </div>
        <div className="absolute inset-0 hidden bg-gradient-to-b from-black/40 via-black/55 to-black/70 md:block" />
      </motion.div>

      {desktop && (
        <motion.div style={{ opacity: chrome }} className="pointer-events-none absolute inset-0 hidden md:block">
          <SideArrow side="start" label={t("status.story.previous")} disabled={prevIndex === -1} onClick={goPrev} dir={dir} />
          <SideArrow side="end" label={t("status.story.next")} disabled={false} onClick={goNext} dir={dir} />
        </motion.div>
      )}

      <motion.div
        ref={frameRef}
        data-story-frame
        className="relative h-dvh w-full md:h-[min(860px,92vh)] md:max-w-[440px]"
        style={{ y: dragY, scale: dragScale }}
        drag={desktop ? false : "y"}
        dragControls={drag}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0.04, bottom: 0.9 }}
        dragMomentum={false}
        onDragStart={() => {
          dragged.current = true;
        }}
        onDragEnd={(_, info) => {
          if (info.offset.y > 110 || info.velocity.y > 650) requestClose();
          else animate(dragY, 0, spring);
        }}
      >
        <motion.div
          className="absolute inset-0 overflow-hidden will-change-transform md:shadow-[0_40px_90px_-30px_rgb(0_0_0/0.85)]"
          style={{ x: zx, y: zy, scale: zscale, opacity: zopacity, clipPath: clip, WebkitClipPath: clip, background: current.kind === "text" ? (STATUS_BACKGROUNDS[current.bg] ?? STATUS_BACKGROUNDS.dusk) : "#000" }}
        >
          <Story
            ids={ids}
            current={current}
            present={present}
            goNext={goNext}
            goPrev={goPrev}
            requestClose={requestClose}
            grab={grab}
            wasDragged={wasDragged}
            chrome={chrome}
            layerRef={overlayRef}
          />
        </motion.div>
      </motion.div>
    </div>
  );
}

// The arrows beside the card on a computer.
function SideArrow({ side, label, disabled, onClick, dir }: { side: "start" | "end"; label: string; disabled: boolean; onClick: () => void; dir: "ltr" | "rtl" }) {
  const Icon = (side === "start") === (dir === "ltr") ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "glass-dark pointer-events-auto absolute top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full transition-[opacity,transform,background-color] duration-200 hover:scale-105 hover:bg-black/60 active:scale-95 focus-light disabled:pointer-events-none disabled:opacity-0",
        side === "start" ? "start-[max(24px,calc(50%-330px))]" : "end-[max(24px,calc(50%-330px))]",
      )}
    >
      <Icon size={24} strokeWidth={1.8} />
    </button>
  );
}

// One update on screen, inside the run it was opened in.
function Story({
  ids,
  current,
  present,
  goNext,
  goPrev,
  requestClose,
  grab,
  wasDragged,
  chrome,
  layerRef,
}: {
  ids: Id[];
  current: Status;
  present: Map<Id, Status>;
  goNext: () => void;
  goPrev: () => void;
  requestClose: () => void;
  grab: (e: ReactPointerEvent) => void;
  wasDragged: () => boolean;
  chrome: MotionValue<number>;
  layerRef: RefObject<HTMLDivElement | null>;
}) {
  const { state, act, send, toast, sync, chat } = useApp();
  const { t, format: f, dir, errorText } = useI18n();
  const router = useRouter();
  const desktop = useIsDesktop();
  const now = useNow(30_000);
  const when = useStatusTime();
  const meId = state.me.id;
  const user = current.userId === meId ? state.me : state.users[current.userId];
  const own = current.userId === meId;
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);
  const [held, setHeld] = useState(false);
  const [still, setStill] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [typing, setTyping] = useState(false);
  const [reply, setReply] = useState("");
  const [reactOpen, setReactOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [viewersOpen, setViewersOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [away, setAway] = useState(false);
  const [burst, setBurst] = useState<{ emoji: string; key: number } | null>(null);
  const [announce, setAnnounce] = useState("");
  // Videos wait for a tap, then play with sound unless muted. The choice to mute carries on to the next clip.
  const [started, setStarted] = useState(false);
  const [muted, setMuted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const isVideo = current.kind === "video";
  // An update this browser has no key for yet (lib/e2e/flow.ts): nothing of it shows, only that it is on its way.
  const waiting = current.meta?.undecryptable === true;
  const sheetOpen = viewersOpen || confirm;
  // The story holds still while you hold it, pause it, type, react, a menu or sheet is over it, or the tab is away.
  const holding = held || stopped || typing || reactOpen || moreOpen || sheetOpen || !!menu || away;

  // Escape puts away the reaction tools first, then closes. Focus stays in the viewer while it's open.
  useLayer(true, () => {
    if (reactOpen || moreOpen) {
      setReactOpen(false);
      setMoreOpen(false);
      return;
    }
    requestClose();
  }, layerRef);

  useEffect(() => {
    const onVisibility = () => setAway(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // A new update starts from the beginning, with any reply tools put away.
  const [shownId, setShownId] = useState(current.id);
  if (shownId !== current.id) {
    setShownId(current.id);
    setProgress(0);
    setStopped(false);
    setStarted(false);
    setReactOpen(false);
    setMoreOpen(false);
  }
  useEffect(() => {
    progressRef.current = 0;
  }, [current.id]);

  useEffect(() => {
    if (!current.viewed) act({ type: "viewStatus", id: current.id });
  }, [current.id, current.viewed, act]);

  // The timer and a clip's end call the latest goNext.
  const nextRef = useRef(goNext);
  useEffect(() => {
    nextRef.current = goNext;
  });

  // Text and photos run on a timer. A video runs for its own length once it's playing.
  useEffect(() => {
    if (holding || isVideo) return;
    const begun = performance.now() - progressRef.current * STORY_MS;
    let raf = 0;
    const tick = (time: number) => {
      const q = (time - begun) / STORY_MS;
      if (q >= 1) return nextRef.current();
      progressRef.current = q;
      setProgress(q);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [current.id, holding, isVideo]);

  useEffect(() => {
    const v = videoRef.current;
    if (!isVideo || !started || !v) return;
    v.muted = muted;
    if (holding) {
      v.pause();
      return;
    }
    v.play().catch(() => {
      // A browser that won't play sound without a fresh tap still plays it muted.
      v.muted = true;
      setMuted(true);
      void v.play().catch(() => {});
    });
    let raf = 0;
    const tick = () => {
      if (v.duration > 0) setProgress(v.currentTime / v.duration);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isVideo, started, holding, muted, current.id]);

  // Keys: arrows step (the arrow toward the end of the line goes forward, so right in English and left in
  // Arabic), Space pauses (or starts a video), M mutes.
  const onKey = (e: KeyboardEvent) => {
    if (sheetOpen || menu || e.defaultPrevented) return;
    if ((e.target as HTMLElement | null)?.closest("input, textarea")) return;
    const forward = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
    const back = dir === "rtl" ? "ArrowRight" : "ArrowLeft";
    if (e.key === forward) goNext();
    else if (e.key === back) goPrev();
    else if (e.key === " " && !(e.target as HTMLElement | null)?.closest("button")) {
      e.preventDefault();
      if (isVideo && !started) setStarted(true);
      else setStopped((v) => !v);
    } else if ((e.key === "m" || e.key === "M") && isVideo) setMuted((v) => !v);
  };
  const keyRef = useRef(onKey);
  useEffect(() => {
    keyRef.current = onKey;
  });
  useEffect(() => {
    const listener = (e: KeyboardEvent) => keyRef.current(e);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  // Holding: the story stops at once; held a moment, the controls step aside so the picture can be seen. Letting
  // go after a hold (or a pull) doesn't count as a tap.
  const holdTimer = useRef(0);
  const longHold = useRef(false);
  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("[data-no-hold]")) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    setHeld(true);
    longHold.current = false;
    clearTimeout(holdTimer.current);
    holdTimer.current = window.setTimeout(() => {
      longHold.current = true;
      setStill(true);
    }, 240);
    grab(e);
  };
  const onUp = () => {
    clearTimeout(holdTimer.current);
    setHeld(false);
    setStill(false);
  };
  useEffect(() => () => clearTimeout(holdTimer.current), []);
  const tap = (go: () => void) => () => {
    const pulled = wasDragged();
    if (longHold.current || pulled) {
      longHold.current = false;
      return;
    }
    go();
  };

  const light = current.kind === "text" && isLightStatus(current.bg);
  const ink = light ? "text-[#1d1b18]" : "text-white";
  const name = user?.name ?? t("common.someone");
  const first = user?.name.split(" ")[0] ?? t("info.them");
  // The bars along the top count this person's updates in the run.
  const group = ids.filter((id) => present.get(id)?.userId === current.userId);
  const mineInGroup = group.indexOf(current.id);
  const mutedPerson = (state.mutedUpdates ?? []).includes(current.userId);

  const react = (emoji: string) => {
    act({ type: "statusReact", statusId: current.id, userId: meId, emoji, at: Date.now() });
    setReactOpen(false);
    setMoreOpen(false);
    setBurst({ emoji, key: Date.now() });
    setAnnounce(t("status.story.reacted", { emoji, name: first }));
  };

  const directChat = () => state.chats.find((c) => c.kind === "direct" && c.memberIds.includes(current.userId) && c.memberIds.includes(meId))?.id;

  // Replies go to the one-to-one chat with the person, started first if there isn't one, quoting the update.
  const sendReply = async (text: string) => {
    const quote: StatusQuote = { id: current.id, ownerId: current.userId, kind: current.kind, text: current.kind === "text" ? current.body : (current.meta?.caption ?? ""), bg: current.bg };
    if (current.meta?.thumb) quote.thumb = current.meta.thumb;
    let chatId = directChat();
    if (!chatId) {
      const res = await answered(() => openDirect(current.userId));
      if (!res.ok) return toast(errorText(res));
      chatId = res.chatId;
      await sync();
      // The fresh copy reaches the screen a moment after it arrives.
      for (let i = 0; i < 30 && !chat(chatId); i++) await new Promise((r) => setTimeout(r, 100));
    }
    send(chatId, { kind: "text", body: text, meta: { status: quote } });
    toast(t("status.story.replySent", { name: first }));
  };

  const message = async () => {
    let chatId = directChat();
    if (!chatId) {
      const res = await answered(() => openDirect(current.userId));
      if (!res.ok) return toast(errorText(res));
      chatId = res.chatId;
    }
    router.push(`/chats/${chatId}`);
  };

  const viewers = current.viewers ?? [];
  const reactions = current.reactions ?? [];
  const dim = typing || reactOpen || moreOpen;
  // A picture about the card's own shape fills it; anything wider or taller shows whole, on black.
  const fit = useFit(current.meta?.w, current.meta?.h);
  const chromeHidden = still;

  return (
    <div
      className="absolute inset-0 touch-none select-none [-webkit-touch-callout:none]"
      onPointerDown={onDown}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onPointerLeave={onUp}
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* The update itself. */}
      {waiting && (
        <div className="absolute inset-0 grid place-items-center px-8 py-28 text-center text-white" role="status">
          <p className="text-[15px] text-white/75">{t("thread.waiting")}</p>
        </div>
      )}
      {!waiting && current.kind === "text" && (
        <div className="absolute inset-0 grid place-items-center overflow-hidden px-8 py-28" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={current.id}
              className="w-full"
              initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -8, filter: "blur(6px)" }}
              transition={fadeSlow}
            >
              <StatusWords status={current} className={cn(!light && "drop-shadow-[0_2px_16px_rgb(0_0_0/0.25)]")} />
            </motion.div>
          </AnimatePresence>
        </div>
      )}
      {!waiting && current.kind === "photo" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={current.id} src={current.body} alt={current.meta?.caption || t("status.story.photoFrom", { name })} draggable={false} className={cn("absolute inset-0 size-full", fit)} />
      )}
      {!waiting && isVideo &&
        (started ? (
          <video
            key={current.id}
            ref={videoRef}
            src={current.body}
            poster={current.meta?.poster}
            playsInline
            preload="auto"
            onEnded={() => nextRef.current()}
            aria-label={current.meta?.caption || t("status.story.videoFrom", { name })}
            className={cn("absolute inset-0 size-full", fit)}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={current.id} src={current.meta?.poster} alt="" draggable={false} className={cn("absolute inset-0 size-full", fit)} />
        ))}

      {current.kind !== "text" && <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-[6] h-36 bg-gradient-to-b from-black/60 to-transparent" />}
      {current.kind !== "text" && <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-[6] h-52 bg-gradient-to-t from-black/70 to-transparent" />}
      <motion.span aria-hidden className="pointer-events-none absolute inset-0 z-[7] bg-black" initial={false} animate={{ opacity: dim ? 0.45 : 0 }} transition={fade} />

      {/* Back is on the side a line starts from: the left in English, the right in Arabic. On a computer the
          arrows beside the card do the same, so these stay out of the way of a screen reader there. */}
      <button type="button" aria-label={t("status.story.previous")} aria-hidden={desktop || undefined} tabIndex={desktop ? -1 : undefined} className="absolute inset-y-0 start-0 z-[5] w-1/3 cursor-default outline-none" onClick={tap(goPrev)} />
      <button type="button" aria-label={t("status.story.next")} aria-hidden={desktop || undefined} tabIndex={desktop ? -1 : undefined} className="absolute inset-y-0 end-0 z-[5] w-2/3 cursor-default outline-none" onClick={tap(goNext)} />

      {/* The play button over a video's still frame. */}
      {!waiting && isVideo && !started && (
        <button
          type="button"
          data-no-hold
          aria-label={t("status.story.playVideo")}
          onClick={(e) => {
            e.stopPropagation();
            setStarted(true);
          }}
          className="absolute top-1/2 left-1/2 z-[8] flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2.5 text-white"
        >
          <span className="metal-bright grid size-[68px] place-items-center rounded-full transition-transform duration-200 hover:scale-105 active:scale-95">
            <Play size={28} fill="currentColor" className="ms-1 rtl:-scale-x-100" />
          </span>
          {current.meta?.duration ? (
            <span dir="ltr" className="glass-dark rounded-full px-2.5 py-0.5 text-[12.5px] font-medium tabular-nums">
              {f.callDuration(Math.max(1, Math.round(current.meta.duration)))}
            </span>
          ) : null}
        </button>
      )}

      {/* The top: a segment for each of the person's updates, then who and when, and the controls. */}
      <motion.div style={{ opacity: chrome }} className="pointer-events-none absolute inset-x-0 top-0 z-10">
        <motion.div initial={false} animate={{ opacity: chromeHidden ? 0 : 1, y: chromeHidden ? -8 : 0 }} transition={fade} className="pointer-events-auto">
          <div className="flex gap-1 px-3 pt-[max(12px,env(safe-area-inset-top))]" aria-hidden>
            {group.map((id, i) => (
              <span key={id} className={cn("h-[3px] flex-1 overflow-hidden rounded-full", light ? "bg-[#1d1b18]/22" : "bg-white/30")}>
                <span
                  className={cn("block h-full origin-left rounded-full rtl:origin-right", light ? "bg-[#1d1b18]" : "bg-white shadow-[0_0_6px_rgb(255_255_255/0.4)]")}
                  style={{ transform: `scaleX(${i < mineInGroup ? 1 : i === mineInGroup ? progress : 0})` }}
                />
              </span>
            ))}
          </div>
          <div data-no-hold className={cn("flex items-center gap-1 px-2 pt-2.5 pb-2", ink)}>
            <Avatar name={user?.name ?? ""} hue={user?.hue ?? 0} photo={user?.photo} size={38} className="ms-1" />
            <div className="ms-2 min-w-0 flex-1">
              <p className="truncate text-[15px] leading-tight font-semibold">{own ? t("status.mine.title") : user?.name}</p>
              <p suppressHydrationWarning className="mt-0.5 flex items-center gap-1.5 text-[12.5px] leading-tight opacity-80">
                <span className="truncate">{when(current.createdAt, now)}</span>
                <AnimatePresence>
                  {stopped && (
                    <motion.span key="paused" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="shrink-0 rounded-full bg-current/15 px-1.5 text-[11px] font-medium">
                      {t("status.story.paused")}
                    </motion.span>
                  )}
                </AnimatePresence>
              </p>
            </div>
            {isVideo && started && (
              <>
                <ViewerButton label={stopped ? t("status.story.play") : t("status.story.pause")} onClick={() => setStopped((v) => !v)}>
                  {stopped ? <Play size={19} fill="currentColor" className="rtl:-scale-x-100" /> : <Pause size={19} fill="currentColor" />}
                </ViewerButton>
                <ViewerButton label={muted ? t("status.story.unmute") : t("status.story.mute")} pressed={muted} onClick={() => setMuted((v) => !v)}>
                  {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                </ViewerButton>
              </>
            )}
            {own ? (
              <ViewerButton label={t("status.story.delete")} onClick={() => setConfirm(true)}>
                <Trash2 size={19} />
              </ViewerButton>
            ) : (
              <ViewerButton
                label={t("status.story.more")}
                haspopup
                onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  setMenu({ x: dir === "rtl" ? r.left : r.right - 264, y: r.bottom + 6 });
                }}
              >
                <MoreVertical size={20} />
              </ViewerButton>
            )}
            <ViewerButton label={t("status.story.close")} onClick={requestClose}>
              <X size={22} />
            </ViewerButton>
          </div>
        </motion.div>
      </motion.div>

      {current.kind !== "text" && current.meta?.caption && (
        <motion.p
          style={{ opacity: chrome }}
          dir="auto"
          className="pointer-events-none absolute inset-x-0 bottom-[calc(max(14px,env(safe-area-inset-bottom))+68px)] z-[8] px-6 text-center text-[15.5px] leading-snug text-white drop-shadow-[0_1px_8px_rgb(0_0_0/0.55)]"
        >
          {current.meta.caption}
        </motion.p>
      )}

      <AnimatePresence>
        {burst && (
          <motion.span
            key={burst.key}
            aria-hidden
            className="pointer-events-none absolute bottom-28 left-1/2 z-20 -ml-7 text-[56px] leading-none"
            initial={{ y: 0, scale: 0.5, opacity: 0 }}
            animate={{ y: -240, scale: [0.5, 1.5, 1.2], opacity: [0, 1, 0] }}
            transition={{ duration: 1.1, ease: "easeOut" }}
            onAnimationComplete={() => setBurst(null)}
          >
            {burst.emoji}
          </motion.span>
        )}
      </AnimatePresence>
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>

      {/* The foot: who has seen your own update, or the reply bar under someone else's. */}
      <motion.div style={{ opacity: chrome }} className="absolute inset-x-0 bottom-0 z-10">
        <motion.div initial={false} animate={{ opacity: chromeHidden ? 0 : 1, y: chromeHidden ? 10 : 0 }} transition={fade}>
          {own ? (
            <div className="flex justify-center px-3 pb-[max(16px,env(safe-area-inset-bottom))]">
              <button
                type="button"
                data-no-hold
                data-viewers-button
                onClick={(e) => {
                  e.stopPropagation();
                  setViewersOpen(true);
                }}
                aria-label={
                  viewers.length === 0 && reactions.length === 0
                    ? t("status.story.noViews")
                    : reactions.length
                      ? t("status.story.viewsAndReactions", { views: t("status.story.views", { count: viewers.length }), reactions: t("status.story.reactions", { count: reactions.length }) })
                      : t("status.story.views", { count: viewers.length })
                }
                className="glass-dark flex flex-col items-center gap-0.5 rounded-[20px] px-5 pt-1.5 pb-2 text-[13.5px] font-medium whitespace-nowrap transition-[transform,background-color] duration-150 hover:bg-black/55 active:scale-[0.97]"
              >
                <ChevronUp size={16} strokeWidth={2.2} className="opacity-70" aria-hidden />
                <span className="flex items-center gap-2">
                  <Eye size={16} aria-hidden />
                  <span>{viewers.length === 0 ? t("status.story.noViews") : t("status.story.views", { count: viewers.length })}</span>
                  {reactions.length > 0 && (
                    <span aria-hidden className="flex items-center gap-1 border-s border-white/20 ps-2">
                      <span className="tracking-[-0.2em]">{Array.from(new Set(reactions.map((r) => r.emoji))).slice(0, 3).join("")}</span>
                      <span className="ms-1 tabular-nums">{f.number(reactions.length)}</span>
                    </span>
                  )}
                </span>
              </button>
            </div>
          ) : (
            <div data-no-hold className="flex flex-col gap-2 px-3 pb-[max(14px,env(safe-area-inset-bottom))]">
              <AnimatePresence>
                {moreOpen && (
                  <motion.div key="more" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={spring}>
                    <EmojiPanel onPick={react} />
                  </motion.div>
                )}
                {reactOpen && !moreOpen && (
                  <motion.div
                    key="quick"
                    role="group"
                    aria-label={t("status.story.quick")}
                    initial={{ opacity: 0, y: 12, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.97 }}
                    transition={spring}
                    className="glass-dark mx-auto flex items-center gap-0.5 rounded-full p-1.5"
                  >
                    {STATUS_REACTIONS.map((emoji, i) => (
                      <motion.button
                        key={emoji}
                        type="button"
                        aria-label={t("status.story.reactWith", { emoji })}
                        aria-pressed={current.myReaction === emoji}
                        initial={{ opacity: 0, y: 8, scale: 0.6 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ ...spring, delay: 0.02 * i }}
                        onClick={() => react(emoji)}
                        className={cn(
                          "grid size-11 place-items-center rounded-full text-[25px] leading-none transition-[transform,background-color] duration-150 hover:scale-110 hover:bg-white/12 active:scale-90",
                          current.myReaction === emoji && "bg-white/20",
                        )}
                      >
                        {emoji}
                      </motion.button>
                    ))}
                    <button
                      type="button"
                      aria-label={t("status.story.moreReactions")}
                      onClick={() => setMoreOpen(true)}
                      className="ms-0.5 grid size-11 place-items-center rounded-full bg-white/12 transition-colors hover:bg-white/20"
                    >
                      <Plus size={20} />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
              <form
                className="flex items-center gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  const text = reply.trim();
                  if (!text) return;
                  setReply("");
                  setReactOpen(false);
                  (document.activeElement as HTMLElement | null)?.blur();
                  void sendReply(text);
                }}
              >
                <div className="glass-dark flex h-12 min-w-0 flex-1 items-center gap-1 rounded-full ps-1.5 pe-4 transition-colors focus-within:bg-black/55">
                  <button
                    type="button"
                    data-react-toggle
                    aria-label={current.myReaction ? t("status.story.reactToMine", { emoji: current.myReaction }) : t("status.story.reactTo")}
                    aria-expanded={reactOpen}
                    onClick={() => {
                      setMoreOpen(false);
                      setReactOpen((v) => !v);
                    }}
                    className="hit-area relative grid size-9 shrink-0 place-items-center rounded-full text-white/80 transition-colors hover:bg-white/12 hover:text-white"
                  >
                    {current.myReaction ? <span className="text-[20px] leading-none">{current.myReaction}</span> : <Smile size={21} strokeWidth={1.8} />}
                  </button>
                  <input
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    onFocus={() => {
                      setTyping(true);
                      setReactOpen(true);
                    }}
                    onBlur={() => setTyping(false)}
                    placeholder={t("status.story.replyTo", { name: first })}
                    dir="auto"
                    className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-white outline-none placeholder:text-white/60"
                    aria-label={t("status.story.replyLabel")}
                    maxLength={4000}
                  />
                </div>
                <motion.button
                  type="submit"
                  aria-label={t("status.story.sendReply")}
                  disabled={!reply.trim()}
                  animate={{ scale: reply.trim() ? 1 : 0.92, opacity: reply.trim() ? 1 : 0.55 }}
                  transition={spring}
                  className="metal-bright grid size-12 shrink-0 place-items-center rounded-full"
                >
                  <Send size={18} className="rtl:-scale-x-100" />
                </motion.button>
              </form>
            </div>
          )}
        </motion.div>
      </motion.div>

      <ActionMenu
        open={!!menu}
        onClose={() => setMenu(null)}
        anchor={menu}
        layer="z-[75]"
        title={name}
        items={[
          mutedPerson
            ? {
                key: "unmute",
                label: t("status.unmute"),
                icon: Bell,
                onSelect: () => {
                  act({ type: "muteUpdates", userId: current.userId, value: false });
                  toast(t("status.unmutedToast", { name: first }));
                },
              }
            : {
                key: "mute",
                label: t("status.mute"),
                icon: BellOff,
                onSelect: () => {
                  act({ type: "muteUpdates", userId: current.userId, value: true });
                  toast(t("status.mutedToast", { name: first }));
                },
              },
          { key: "message", label: t("status.story.message", { name: first }), icon: MessageCircle, onSelect: () => void message() },
        ]}
      />
      {own && <ViewersSheet open={viewersOpen} onClose={() => setViewersOpen(false)} status={current} />}
      <Sheet open={confirm} onClose={() => setConfirm(false)} title={t("status.story.deleteTitle")} layer="z-[70]">
        <div className="flex flex-col gap-4 px-5 pt-1 pb-6">
          <p className="text-[14.5px] leading-relaxed text-muted-foreground">{t("status.story.deleteBody")}</p>
          <div className="grid grid-cols-2 gap-2.5">
            <Button variant="glass" onClick={() => setConfirm(false)}>
              {t("common.cancel")}
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setConfirm(false);
                act({ type: "removeStatus", id: current.id });
                toast(t("status.story.deleted"));
              }}
            >
              <Trash2 size={16} /> {t("common.delete")}
            </Button>
          </div>
        </div>
      </Sheet>
    </div>
  );
}

// object-cover when the picture is within about an eighth of the card's shape, else object-contain.
function useFit(w: number | undefined, h: number | undefined) {
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  useLayoutEffect(() => {
    // The frame is an ancestor, already in the page (its ref isn't attached yet when this runs).
    const el = document.querySelector<HTMLElement>("[data-story-frame]");
    if (!el) return;
    const measure = () => setBox({ w: el.offsetWidth, h: el.offsetHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  if (!w || !h || !box || !box.h) return "object-contain";
  const media = w / h;
  const frame = box.w / box.h;
  return Math.abs(media - frame) / frame < 0.13 ? "object-cover" : "object-contain";
}

function ViewerButton({ label, pressed, haspopup, onClick, children }: { label: string; pressed?: boolean; haspopup?: boolean; onClick: (e: React.MouseEvent<HTMLButtonElement>) => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      aria-haspopup={haspopup ? "menu" : undefined}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        onClick(e);
      }}
      className="hit-area relative grid size-10 shrink-0 place-items-center rounded-full transition-[background-color,transform] duration-150 hover:bg-current/10 active:scale-[0.92] focus-light"
    >
      {children}
    </button>
  );
}

// Who has seen your update and when, newest first, with the reaction each person sent beside them.
function ViewersSheet({ open, onClose, status }: { open: boolean; onClose: () => void; status: Status }) {
  const { state } = useApp();
  const { t, format: f } = useI18n();
  const now = useNow(30_000);
  const when = useStatusTime();
  const reactions = useMemo(() => new Map((status.reactions ?? []).map((r) => [r.id, r])), [status.reactions]);
  const rows = useMemo(() => {
    const seenAt = new Map((status.viewers ?? []).map((v) => [v.id, v.at]));
    for (const r of status.reactions ?? []) if (!seenAt.has(r.id)) seenAt.set(r.id, r.at);
    return [...seenAt.entries()].map(([id, at]) => ({ id, at })).sort((a, b) => b.at - a.at);
  }, [status.viewers, status.reactions]);
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of status.reactions ?? []) m.set(r.emoji, (m.get(r.emoji) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [status.reactions]);
  const viewed = status.viewers?.length ?? 0;
  return (
    <Sheet open={open} onClose={onClose} title={viewed ? t("status.viewers.title", { count: viewed }) : t("status.viewers.views")} layer="z-[70]">
      <div className="px-5 pt-1 pb-6">
        {counts.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-1.5" role="group" aria-label={t("status.viewers.reactions")}>
            {counts.map(([emoji, n]) => (
              <span key={emoji} className="glass flex items-center gap-1.5 rounded-full py-1 ps-2 pe-3 text-[14px]">
                <span className="text-[17px] leading-none">{emoji}</span>
                <span className="text-[12.5px] font-semibold text-muted-foreground tabular-nums">{f.number(n)}</span>
              </span>
            ))}
          </div>
        )}
        {rows.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-10 text-center">
            <span className="glass grid size-14 place-items-center rounded-[20px] text-muted-foreground">
              <Eye size={24} strokeWidth={1.6} />
            </span>
            <p className="max-w-[28ch] text-[14px] leading-relaxed text-muted-foreground">{t("status.viewers.none")}</p>
          </div>
        ) : (
          <ul role="list" className="-mx-2 flex flex-col">
            {rows.map((v, i) => {
              const u = state.users[v.id];
              if (!u) return null;
              const r = reactions.get(v.id);
              return (
                <motion.li
                  key={v.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...spring, delay: 0.04 + Math.min(i, 12) * 0.035 }}
                  className="flex items-center gap-3.5 rounded-2xl px-2 py-2.5"
                >
                  <Avatar name={u.name} hue={u.hue} photo={u.photo} size={44} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15.5px] font-semibold">{u.name}</span>
                    <span suppressHydrationWarning className="block truncate text-[13px] text-muted-foreground">
                      {when(v.at, now)}
                    </span>
                  </span>
                  {r && (
                    <motion.span
                      key={r.emoji}
                      role="img"
                      aria-label={t("status.viewers.reacted", { emoji: r.emoji })}
                      title={t("status.viewers.reacted", { emoji: r.emoji })}
                      initial={{ scale: 0.4, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ ...spring, delay: 0.12 + Math.min(i, 12) * 0.035 }}
                      className="glass grid size-10 shrink-0 place-items-center rounded-full text-[20px] leading-none"
                    >
                      {r.emoji}
                    </motion.span>
                  )}
                </motion.li>
              );
            })}
          </ul>
        )}
      </div>
    </Sheet>
  );
}
