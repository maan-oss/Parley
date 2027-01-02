"use client";

import { AnimatePresence, animate, useIsPresent, useMotionValue, useMotionValueEvent, useTransform, type MotionValue } from "motion/react";
import { PauseMark, PlayMark } from "./play-marks";
import * as motion from "motion/react-m";
import { retrySealed, retrySealedImage } from "./sealed-retry";
import { isMotionPath } from "@/lib/photo-path";
import { forwardRef, useCallback, useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Download, Ellipsis, Film, Forward, Image as ImageIcon, MessageSquareShare, Maximize2, Minimize2, Reply, Share2, Star, StarOff, Volume2, VolumeX, X } from "lucide-react";
import { GlassRange } from "./glass-controls";
import { cn } from "@/lib/cn";
import { noteOpened } from "@/lib/media-cache";
import { haptic } from "@/lib/haptics";
import type { Id } from "@/lib/types";
import { useI18n } from "./i18n";
import { MotionGlyph } from "./motion-glyph";
import { useApp } from "./provider";
import { type MenuItem, ActionMenu, Avatar, ViewOnceIcon, fade, fadeFast, spring, useLayer, useReduceMotion } from "./ui";
import { SaveGlyph, useSaveFile } from "./save-feedback";

// One photo or video in the viewer. `key` names the thumbnail it came from, so a photo can fly out of that tile
// when it opens and fly back into it when it closes. A message's items are keyed `${messageId}-${index}`.
export interface ViewerItem {
  key: string;
  src: string;
  w: number;
  h: number;
  caption?: string;
  sub?: string;
  // A video plays here with the viewer's own controls; its still frame shows until it starts.
  kind?: "image" | "video";
  // A silent loop: a GIF (lib/gifs.ts), as it plays in the chat, or a moving profile photo. It has no controls, only a tap to pause.
  gif?: boolean;
  // A motion photo's clip: it plays over the photo once when the photo comes up, again from the Motion button, and for as
  // long as the photo is pressed and held.
  motion?: string;
  // Which moment of the clip the photo is, in seconds (picked by the sender, or the camera's own), when the message says.
  motionCover?: number;
  poster?: string;
  // Who sent it and when, for the top of the viewer. When left out, they come from the message the key names.
  senderId?: Id;
  at?: number;
  // The message this came from, so the viewer can take you to it in the chat.
  messageId?: Id;
  // Which photo of its album this is, from 0, so a reply can be to this one alone.
  part?: number;
}

const MAX_ZOOM = 4;
const TAP_ZOOM = 2.5;
const TAP_MS = 280;
// How far a finger moves before a press is a drag rather than a tap.
const SLOP = 7;
// How long a finger rests on a motion photo before its clip plays, as a Live Photo's press does.
const HOLD_MS = 280;
// How far down a photo is pulled before letting go closes it.
const DISMISS_AT = 84;

type Size = { w: number; h: number };
type Box = { width: number; height: number };
type How = "now" | "ease";
// How fast the finger was going as it let go, in pixels a second, so a photo flicked away carries on from it.
type Fling = { x: number; y: number };

// A photo's flight between its tile in the chat and the viewer. One spring for its place, with a little give, so it
// lands the way a thrown thing does; one with none for its size and crop, so the edges arrive without wobbling.
const FLY_MOVE = { type: "spring", visualDuration: 0.42, bounce: 0.12 } as const;
const FLY_SIZE = { type: "spring", visualDuration: 0.42, bounce: 0 } as const;
// Opening, the photo grows a hair past full size and settles back, as a thing set down does.
const FLY_GROW = { type: "spring", visualDuration: 0.44, bounce: 0.1 } as const;
// Going back, a flick carries into the flight, but only so far: a hard throw would sail well past the tile.
const FLY_BACK = { type: "spring", visualDuration: 0.32, bounce: 0.06 } as const;
// Its size and crop on the way back, as quick as its place.
const FLY_HOME = { type: "spring", visualDuration: 0.32, bounce: 0 } as const;
const carry = (v: number) => Math.max(-1800, Math.min(1800, v * 0.7));
// The viewer's own rounding of a photo at rest.
const REST_RADIUS = 6;

// The tile a photo opened from, when it's on screen. An album shows four tiles, the fourth with "+N" on it: a photo past the
// fourth has no tile of its own, so it flies from and back to that fourth tile, which stands for the rest.
// The tile a photo opened from and closes back to. The same photo can be on screen twice (in the chat, and in its gallery
// open over it): the one in the sheet or panel on top wins, as that is the one that was tapped.
function tileOf(key: string) {
  const album = /^(.*)-(\d+)$/.exec(key);
  const seen = (k: string) =>
    [...document.querySelectorAll<HTMLElement>(`[data-photo="${CSS.escape(k)}"]`)].filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight;
    });
  let found = seen(key);
  if (!found.length && album && Number(album[2]) >= 4) found = seen(`${album[1]}-3`);
  return found.find((el) => el.closest("[role=dialog]")) ?? found[0] ?? null;
}

// What stands over a tile on the page (a profile photo over the lower edge of a banner: data-photo-above). A photo leaving
// its tile is drawn over everything, so such a thing would be cut off at the tile's edge the moment the photo lifted, and
// stay cut until the viewer had gone again after the photo landed. A copy of each is drawn in the viewer, over the photo,
// exactly where the thing itself is: it melts away as the photo lifts off, and forms again as the photo comes home.
function standingOver(tile: HTMLElement): HTMLElement[] {
  const t = tile.getBoundingClientRect();
  return [...document.querySelectorAll<HTMLElement>("[data-photo-above]")].filter((el) => {
    if (el.contains(tile)) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.left < t.right && r.right > t.left && r.top < t.bottom && r.bottom > t.top;
  });
}
function copyOver(el: HTMLElement, into: HTMLElement): HTMLElement {
  const r = el.getBoundingClientRect();
  const cs = getComputedStyle(el);
  const copy = el.cloneNode(true) as HTMLElement;
  copy.removeAttribute("data-photo-above");
  copy.removeAttribute("id");
  copy.setAttribute("aria-hidden", "true");
  copy.setAttribute("inert", "");
  Object.assign(copy.style, {
    position: "fixed",
    left: `${r.left}px`,
    top: `${r.top}px`,
    width: `${r.width}px`,
    height: `${r.height}px`,
    margin: "0",
    zIndex: "3",
    pointerEvents: "none",
    // Its ring and shadow as they are drawn where it stands (a sheet's own colour doesn't reach a copy outside the sheet).
    boxShadow: cs.boxShadow,
    borderRadius: cs.borderRadius,
    willChange: "opacity, transform",
  });
  into.appendChild(copy);
  return copy;
}

// How round the tile's corners are: its own, or those of the bubble that clips it (a round profile photo counts).
function radiusOf(el: HTMLElement, r: DOMRect) {
  const most = Math.min(r.width, r.height) / 2;
  for (let n: HTMLElement | null = el, i = 0; n && i < 3; n = n.parentElement, i++) {
    const v = getComputedStyle(n).borderTopLeftRadius;
    const px = v.endsWith("%") ? (parseFloat(v) / 100) * Math.min(r.width, r.height) : parseFloat(v);
    if (px > 0) return Math.min(px, most);
  }
  return REST_RADIUS;
}

// Each corner of the tile as the chat shows it (a bubble's corner by its tail is tighter than the others), so the photo flying
// back lands in exactly that shape, not in an even rounding that the tile then snaps out of. Top left, top right, bottom
// right, bottom left.
function cornersOf(el: HTMLElement, r: DOMRect): number[] {
  const most = Math.min(r.width, r.height) / 2;
  const px = (v: string) => (v.endsWith("%") ? (parseFloat(v) / 100) * Math.min(r.width, r.height) : parseFloat(v)) || 0;
  for (let n: HTMLElement | null = el, i = 0; n && i < 3; n = n.parentElement, i++) {
    const cs = getComputedStyle(n);
    const four = [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius].map(px);
    if (four.some((v) => v > 0)) return four.map((v) => Math.min(v, most));
  }
  return [REST_RADIUS, REST_RADIUS, REST_RADIUS, REST_RADIUS];
}

// The largest box a photo or video takes at rest, leaving room for the bars above and below it (and, on a
// computer, for the arrows either side). Zoomed in, it reaches under them.
function fitBox(w: number, h: number, vp: Size, bare = false): Box {
  const wide = vp.w >= 768;
  const maxW = Math.max(120, vp.w - (wide ? 176 : 0));
  // (`bare`: the space given is already clear of the bars.)
  const maxH = Math.max(120, vp.h - (bare ? (wide ? 20 : 0) : wide ? 152 : 136));
  const ratio = w > 0 && h > 0 ? w / h : 4 / 3;
  let width = Math.min(maxW, maxH * ratio);
  let height = width / ratio;
  if (height > maxH) {
    height = maxH;
    width = height * ratio;
  }
  return { width: Math.round(width), height: Math.round(height) };
}

// Swiping between photos, as in Photos on an iPhone: they sit side by side with a dark gap between, the row follows the
// finger exactly, gives way stiffly past the first and the last, and a release carries on at the finger's speed into
// the next one (or back) on a spring with no give.
const PAGE_GAP = 28;
const PAGE = { type: "spring", visualDuration: 0.34, bounce: 0 } as const;
// How far a let-go row would coast, in seconds of its speed, when deciding which photo it lands on.
const COAST = 0.16;
// Past either end the row moves less and less the further it's pulled.
function rubber(x: number, size: number) {
  const s = Math.sign(x);
  return s * (1 - 1 / ((Math.abs(x) * 0.55) / size + 1)) * size;
}

// ----- Size, zoom and gestures, shared by both viewers -----

// The viewer's own size: the window, or the screen while it is full screen.
function useViewport(ref: RefObject<HTMLElement | null>, taken = 0): Size {
  const [size, setSize] = useState<Size>(() => (typeof window === "undefined" ? { w: 390, h: 844 } : { w: window.innerWidth, h: window.innerHeight - taken }));
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

// Full screen for the whole viewer, not the picture alone: the bars, the zoom and the place zoomed to all stay
// as they are, only bigger. Where a page can't go full screen (an iPhone), there is no button.
function useFullscreen(ref: RefObject<HTMLElement | null>) {
  const [can] = useState(() => typeof document !== "undefined" && !!document.fullscreenEnabled);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!can) return;
    const el = ref.current;
    const change = () => setOn(!!el && document.fullscreenElement === el);
    document.addEventListener("fullscreenchange", change);
    return () => {
      document.removeEventListener("fullscreenchange", change);
      // Closing the viewer leaves full screen too.
      if (el && document.fullscreenElement === el) void document.exitFullscreen().catch(() => {});
    };
  }, [can, ref]);
  const toggle = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    if (document.fullscreenElement === el) void document.exitFullscreen().catch(() => {});
    else void el.requestFullscreen({ navigationUI: "hide" }).catch(() => {});
  }, [ref]);
  return { can, on, toggle };
}

interface Zoom {
  s: MotionValue<number>;
  x: MotionValue<number>;
  y: MotionValue<number>;
  zoomed: boolean;
  // Zoom to `scale` keeping the screen point (px, py) still.
  about: (scale: number, px: number, py: number, how: How) => void;
  panTo: (x: number, y: number, how: How) => void;
  // To a scale and a pan together, both kept within bounds.
  to: (scale: number, x: number, y: number, how: How) => void;
  reset: (how: How) => void;
  // The pan as far as it can go at a scale: the picture's edge never comes inside the screen's edge.
  limit: (scale: number, x: number, y: number) => { x: number; y: number };
  centre: () => { x: number; y: number };
}

// The zoom: a scale and a pan (in pixels from the middle) on the box the picture sits in. When the box changes
// size (the window resizes, full screen comes on or off) the pan scales with it, so the same spot stays in view.
function useZoom(box: Box, vp: Size, stageRef: RefObject<HTMLElement | null>): Zoom {
  const still = useReduceMotion();
  const s = useMotionValue(1);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const [zoomed, setZoomed] = useState(false);
  useMotionValueEvent(s, "change", (v) => setZoomed(v > 1.01));

  const limit = useCallback(
    (scale: number, px: number, py: number) => {
      const mx = Math.max(0, (box.width * scale - vp.w) / 2);
      const my = Math.max(0, (box.height * scale - vp.h) / 2);
      return { x: Math.min(mx, Math.max(-mx, px)), y: Math.min(my, Math.max(-my, py)) };
    },
    [box.width, box.height, vp.w, vp.h],
  );

  const move = useCallback(
    (ns: number, nx: number, ny: number, how: How) => {
      if (how === "now" || still) {
        s.stop();
        x.stop();
        y.stop();
        s.set(ns);
        x.set(nx);
        y.set(ny);
        return;
      }
      const opts = { type: "spring", stiffness: 420, damping: 40, mass: 0.8 } as const;
      animate(s, ns, opts);
      animate(x, nx, opts);
      animate(y, ny, opts);
    },
    [s, x, y, still],
  );

  const centre = useCallback(() => {
    const r = stageRef.current?.getBoundingClientRect();
    return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: vp.w / 2, y: vp.h / 2 };
  }, [stageRef, vp.w, vp.h]);

  const about = useCallback(
    (scale: number, px: number, py: number, how: How) => {
      const ns = Math.min(MAX_ZOOM, Math.max(1, scale));
      const c = centre();
      const s0 = s.get();
      // The point of the picture under (px, py) stays under it.
      const lx = (px - c.x - x.get()) / s0;
      const ly = (py - c.y - y.get()) / s0;
      const p = limit(ns, px - c.x - lx * ns, py - c.y - ly * ns);
      move(ns, p.x, p.y, how);
    },
    [centre, limit, move, s, x, y],
  );

  const panTo = useCallback(
    (nx: number, ny: number, how: How) => {
      const p = limit(s.get(), nx, ny);
      move(s.get(), p.x, p.y, how);
    },
    [limit, move, s],
  );

  const to = useCallback(
    (scale: number, nx: number, ny: number, how: How) => {
      const ns = Math.min(MAX_ZOOM, Math.max(1, scale));
      const p = limit(ns, nx, ny);
      move(ns, p.x, p.y, how);
    },
    [limit, move],
  );

  const reset = useCallback((how: How) => move(1, 0, 0, how), [move]);

  // A new box: the pan scales with it, then stays within the new edges.
  const last = useRef(box);
  useEffect(() => {
    const prev = last.current;
    last.current = box;
    if (!prev.width || (prev.width === box.width && prev.height === box.height)) return;
    const p = limit(s.get(), x.get() * (box.width / prev.width), y.get() * (box.height / prev.height));
    x.set(p.x);
    y.set(p.y);
  }, [box, limit, s, x, y]);

  return useMemo(() => ({ s, x, y, zoomed, about, panTo, to, reset, limit, centre }), [s, x, y, zoomed, about, panTo, to, reset, limit, centre]);
}

interface Gestures {
  zoom: Zoom;
  mediaRef: RefObject<HTMLElement | null>;
  stageRef: RefObject<HTMLElement | null>;
  // Sideways to the next or previous item, when there is one that way (1 is the next, in reading order).
  // The row of photos: follows a sideways drag (dx), lands where a release sends it (px a second), or goes back.
  swipe?: { drag: (dx: number) => void; release: (dx: number, velocity: number) => void; settle: () => void };
  // Down to close. Left out where closing is final (a view once photo), so a stray drag can't end it.
  dismiss?: { y: MotionValue<number>; close: (fling: Fling) => void };
  onTap: (onMedia: boolean, pointer: string) => void;
  // A motion photo: a finger resting on it plays its clip until it lifts (true as it starts, false as it ends).
  onHold?: (on: boolean) => void;
}

// Pinch and double-tap zoom, a drag to look around a zoomed picture, a swipe to the next one, a pull down to close,
// and a tap. A wheel or a trackpad pinch zooms about the pointer. All of it works the same on a photo and a video.
function useGestures({ zoom, mediaRef, stageRef, swipe, dismiss, onTap, onHold }: Gestures) {
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const g = useRef<{
    kind: "press" | "hold" | "pan" | "swipe" | "dismiss" | "pinch" | "none";
    sx: number;
    sy: number;
    t: number;
    s0: number;
    x0: number;
    y0: number;
    dist: number;
    mx: number;
    my: number;
    moved: boolean;
    vx: number;
    vy: number;
    lx: number;
    ly: number;
    lt: number;
    // Pulled down past the point where letting go closes it (ticked once as it gets there).
    armed?: boolean;
  } | null>(null);
  const lastTap = useRef<{ t: number; x: number; y: number } | null>(null);
  const tapTimer = useRef<number | null>(null);
  const holdTimer = useRef<number | null>(null);
  const holding = useRef(false);
  useEffect(() => () => {
    if (tapTimer.current) window.clearTimeout(tapTimer.current);
    if (holdTimer.current) window.clearTimeout(holdTimer.current);
  }, []);
  const endHold = () => {
    if (holdTimer.current) window.clearTimeout(holdTimer.current);
    holdTimer.current = null;
    if (!holding.current) return;
    holding.current = false;
    onHold?.(false);
  };

  const onMedia = (x: number, y: number) => {
    const r = mediaRef.current?.getBoundingClientRect();
    return !!r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  };

  const startPinch = () => {
    const [a, b] = [...pointers.current.values()];
    const now = performance.now();
    g.current = {
      kind: "pinch",
      sx: 0,
      sy: 0,
      t: now,
      s0: zoom.s.get(),
      x0: zoom.x.get(),
      y0: zoom.y.get(),
      dist: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
      mx: (a.x + b.x) / 2,
      my: (a.y + b.y) / 2,
      moved: true,
      vx: 0,
      vy: 0,
      lx: 0,
      ly: 0,
      lt: now,
    };
    swipe?.settle();
    if (dismiss) animate(dismiss.y, 0, spring);
    endHold();
  };

  const startOne = (x: number, y: number, moved: boolean) => {
    const now = performance.now();
    g.current = { kind: moved ? "pan" : "press", sx: x, sy: y, t: now, s0: zoom.s.get(), x0: zoom.x.get(), y0: zoom.y.get(), dist: 0, mx: 0, my: 0, moved, vx: 0, vy: 0, lx: x, ly: y, lt: now };
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    zoom.s.stop();
    zoom.x.stop();
    zoom.y.stop();
    if (pointers.current.size === 2) startPinch();
    else if (pointers.current.size === 1) {
      startOne(e.clientX, e.clientY, false);
      // A finger resting on a motion photo (not zoomed in) plays its clip once it has rested a moment.
      if (onHold && zoom.s.get() <= 1.01 && onMedia(e.clientX, e.clientY)) {
        const s = g.current;
        if (holdTimer.current) window.clearTimeout(holdTimer.current);
        holdTimer.current = window.setTimeout(() => {
          holdTimer.current = null;
          if (g.current !== s || !s || s.kind !== "press" || s.moved || pointers.current.size !== 1) return;
          s.kind = "hold";
          holding.current = true;
          onHold(true);
        }, HOLD_MS);
      }
    }
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const s = g.current;
    if (!s) return;
    if (s.kind === "pinch") {
      if (pointers.current.size < 2) return;
      const [a, b] = [...pointers.current.values()];
      const dist = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      // A little give below 1, which springs back on release.
      const ns = Math.min(MAX_ZOOM * 1.15, Math.max(0.85, (s.s0 * dist) / s.dist));
      const c = zoom.centre();
      const lx = (s.mx - c.x - s.x0) / s.s0;
      const ly = (s.my - c.y - s.y0) / s.s0;
      zoom.s.set(ns);
      zoom.x.set(mx - c.x - lx * ns);
      zoom.y.set(my - c.y - ly * ns);
      return;
    }
    const dx = e.clientX - s.sx;
    const dy = e.clientY - s.sy;
    const now = performance.now();
    // The finger's speed, smoothed over the last few moves so one jittery sample doesn't decide a flick.
    if (now > s.lt) {
      s.vx = s.vx * 0.35 + ((e.clientX - s.lx) / (now - s.lt)) * 0.65;
      s.vy = s.vy * 0.35 + ((e.clientY - s.ly) / (now - s.lt)) * 0.65;
    }
    s.lx = e.clientX;
    s.ly = e.clientY;
    s.lt = now;
    // Held: the clip plays where the finger rests, and a little drift of the finger doesn't stop it.
    if (s.kind === "hold") return;
    if (!s.moved) {
      if (Math.hypot(dx, dy) < SLOP) return;
      s.moved = true;
      if (holdTimer.current) window.clearTimeout(holdTimer.current);
      holdTimer.current = null;
      if (zoom.s.get() > 1.01) s.kind = "pan";
      else if (swipe && Math.abs(dx) > Math.abs(dy)) s.kind = "swipe";
      else if (dismiss && dy > 0 && Math.abs(dy) > Math.abs(dx)) s.kind = "dismiss";
      else s.kind = "none";
    }
    if (s.kind === "pan") {
      // Past the edge it gives a little, and springs back on release.
      const want = { x: s.x0 + dx, y: s.y0 + dy };
      const p = zoom.limit(zoom.s.get(), want.x, want.y);
      zoom.x.set(p.x + (want.x - p.x) * 0.25);
      zoom.y.set(p.y + (want.y - p.y) * 0.25);
    } else if (s.kind === "swipe" && swipe) {
      swipe.drag(dx);
    } else if (s.kind === "dismiss" && dismiss) {
      dismiss.y.set(Math.max(0, dy));
      // Felt as it passes the point where letting go closes it (lib/haptics.ts).
      const armed = dy > DISMISS_AT;
      if (armed !== !!s.armed) {
        s.armed = armed;
        if (armed) haptic("selection");
      }
    }
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLElement>) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.delete(e.pointerId);
    const s = g.current;
    if (!s) return;
    if (s.kind === "pinch") {
      if (pointers.current.size === 1) {
        // One finger left: it carries on looking around from here.
        const [p] = [...pointers.current.values()];
        startOne(p.x, p.y, true);
        return;
      }
      g.current = null;
      const sc = zoom.s.get();
      if (sc <= 1.02) zoom.reset("ease");
      else {
        const ns = Math.min(MAX_ZOOM, sc);
        const c = zoom.centre();
        // Back within the most zoom, about the middle of the fingers, then within the edges.
        const lx = (s.mx - c.x - zoom.x.get()) / sc;
        const ly = (s.my - c.y - zoom.y.get()) / sc;
        zoom.to(ns, s.mx - c.x - lx * ns, s.my - c.y - ly * ns, "ease");
      }
      return;
    }
    if (pointers.current.size > 0) return;
    g.current = null;
    if (holdTimer.current) window.clearTimeout(holdTimer.current);
    holdTimer.current = null;
    if (s.kind === "hold") return endHold();
    const dx = e.clientX - s.sx;
    const dy = e.clientY - s.sy;
    if (s.kind === "pan") {
      // A flick carries on a little way.
      zoom.panTo(zoom.x.get() + s.vx * 120, zoom.y.get() + s.vy * 120, "ease");
      return;
    }
    if (s.kind === "swipe" && swipe) {
      // A finger that stopped before lifting has no speed left to carry.
      swipe.release(dx, performance.now() - s.lt > 80 ? 0 : s.vx * 1000);
      return;
    }
    if (s.kind === "dismiss" && dismiss) {
      if (dy > DISMISS_AT || s.vy > 0.4) dismiss.close({ x: s.vx * 1000, y: s.vy * 1000 });
      else animate(dismiss.y, 0, spring);
      return;
    }
    if (s.kind !== "press" || performance.now() - s.t > 400) return;
    // A tap. Two quick taps in the same place zoom in there, or back out.
    const now = performance.now();
    const prev = lastTap.current;
    if (prev && now - prev.t < TAP_MS && Math.hypot(e.clientX - prev.x, e.clientY - prev.y) < 32) {
      lastTap.current = null;
      if (tapTimer.current) window.clearTimeout(tapTimer.current);
      tapTimer.current = null;
      if (zoom.s.get() > 1.01) zoom.reset("ease");
      else zoom.about(TAP_ZOOM, e.clientX, e.clientY, "ease");
      return;
    }
    lastTap.current = { t: now, x: e.clientX, y: e.clientY };
    const media = onMedia(e.clientX, e.clientY);
    const kind = e.pointerType;
    if (tapTimer.current) window.clearTimeout(tapTimer.current);
    tapTimer.current = window.setTimeout(() => {
      tapTimer.current = null;
      onTap(media, kind);
    }, TAP_MS);
  };

  const onPointerCancel = (e: ReactPointerEvent<HTMLElement>) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size > 0) return;
    g.current = null;
    endHold();
    swipe?.settle();
    if (dismiss) animate(dismiss.y, 0, spring);
    if (zoom.s.get() < 1) zoom.reset("ease");
  };

  // The wheel, and a trackpad's pinch (a wheel with Ctrl held), zoom about the pointer. Not passive, so the page
  // behind doesn't scroll.
  const zoomRef = useRef(zoom);
  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      const z = zoomRef.current;
      // A sideways trackpad swipe on an unzoomed picture isn't a zoom.
      if (!e.ctrlKey && z.s.get() <= 1.01 && Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      const factor = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0018));
      z.about(z.s.get() * factor, e.clientX, e.clientY, "now");
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [stageRef]);

  return { onPointerDown, onPointerMove, onPointerUp, onPointerCancel };
}

// ----- The pieces on top -----

// A round button on the viewer's dark ground: the app's own size, hit area and icon weight (IconButton's md).
const ViewerButton = forwardRef<HTMLButtonElement, { label: string; onClick: () => void; pressed?: boolean; disabled?: boolean; className?: string; children: ReactNode }>(function ViewerButton(
  { label, onClick, pressed, disabled, className, children },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "glass-clear press-quiet hit-area pointer-events-auto relative grid size-11 shrink-0 place-items-center rounded-full transition-[background-color,transform,opacity] duration-150 active:scale-[0.92] focus-light disabled:pointer-events-none disabled:opacity-0",
        className,
      )}
    >
      {children}
    </button>
  );
});

const ICON = { size: 21, strokeWidth: 2 } as const;

// Who sent it and when, found from the message the item's key names when the item doesn't say.
function useSentBy(item: { key: string; senderId?: Id; at?: number } | null) {
  const { state } = useApp();
  if (!item) return null;
  if (item.senderId && item.at) return { senderId: item.senderId, at: item.at };
  const id = item.key.replace(/-\d+$/, "");
  for (const list of Object.values(state.messages)) {
    const m = list.find((x) => x.id === id);
    if (m) return { senderId: m.senderId, at: m.createdAt };
  }
  return null;
}

// The top of a viewer: close, then the sender's picture with their name and when they sent it ("5:29 pm" today,
// "Yesterday, 5:29 pm" or a date before that), then the viewer's own buttons. With no sender (a profile photo)
// it shows `title` and `sub` instead.
const ViewerTop = forwardRef<HTMLButtonElement, { closeLabel: string; onClose: () => void; by: { senderId: Id; at: number } | null; title?: string; sub?: string; children?: ReactNode }>(function ViewerTop(
  { closeLabel, onClose, by, title, sub, children },
  ref,
) {
  const { t, format } = useI18n();
  const { state } = useApp();
  const mine = !!by && by.senderId === state.me.id;
  const user = by ? (mine ? state.me : state.users[by.senderId]) : undefined;
  const name = by ? (mine ? t("common.you") : (user?.name ?? t("common.unknown"))) : title;
  // listTime is the clock alone for today, so it says whether this was today.
  const when = by ? (format.listTime(by.at) === format.clock(by.at) ? format.clock(by.at) : t("media.viewer.sentAt", { day: format.dayLabel(by.at), time: format.clock(by.at) })) : sub;
  return (
    <div className="flex items-center gap-1 ps-2 pe-2 pt-[max(10px,env(safe-area-inset-top))] pb-2 text-white">
      <ViewerButton ref={ref} label={closeLabel} onClick={onClose}>
        <X {...ICON} />
      </ViewerButton>
      {by && <Avatar name={user?.name ?? "?"} hue={user?.hue ?? 0} photo={user?.photo} size={36} className="ms-1" />}
      <div className={cn("min-w-0 flex-1", by ? "ms-2.5" : "ms-1")}>
        {name && <p className="truncate text-[15px] leading-tight font-semibold">{name}</p>}
        {when && (
          <p suppressHydrationWarning className="mt-0.5 truncate text-[12.5px] leading-tight text-white/75">
            {when}
          </p>
        )}
      </div>
      {/* What can be done with it, side by side on one pill of clear glass (globals.css, .key-row). */}
      {children && <div className="key-row glass-clear pointer-events-auto flex shrink-0 items-center rounded-full empty:hidden">{children}</div>}
    </div>
  );
});

// The top of a photo, as in Apple's Photos: back, who sent it over when in the middle (their picture beside), and the rest behind
// the ⋯. With no sender (a profile photo) there is only the way back.
const PhotoTop = forwardRef<HTMLButtonElement, { closeLabel: string; onClose: () => void; by: { senderId: Id; at: number } | null; sub?: string; menu: MenuItem[] }>(function PhotoTop({ closeLabel, onClose, by, sub, menu }, ref) {
  const { t, format } = useI18n();
  const { state } = useApp();
  const [open, setOpen] = useState(false);
  const mine = !!by && by.senderId === state.me.id;
  const user = by ? (mine ? state.me : state.users[by.senderId]) : undefined;
  const when = by ? (format.listTime(by.at) === format.clock(by.at) ? format.clock(by.at) : t("media.viewer.sentAt", { day: format.dayLabel(by.at), time: format.clock(by.at) })) : sub;
  return (
    <div className="grid h-16 grid-cols-[44px_minmax(0,1fr)_44px] items-center gap-3 px-3.5" style={{ marginTop: "env(safe-area-inset-top)" }}>
      <ViewerButton ref={ref} label={closeLabel} onClick={onClose}>
        <ChevronLeft size={25} strokeWidth={2} className="-translate-x-px rtl:-scale-x-100" />
      </ViewerButton>
      {by || when ? (
        <div className="glass-clear flex h-[46px] max-w-full min-w-0 items-center gap-2.5 justify-self-center rounded-full ps-1.5 pe-[18px]">
          {by && <Avatar name={user?.name ?? "?"} hue={user?.hue ?? 0} photo={user?.photo} size={34} />}
          <span className={cn("min-w-0 text-center", !by && "ps-3")}>
            {by && <span className="block truncate text-[15.5px] leading-[19px] font-semibold" dir="auto">{mine ? t("common.you") : (user?.name ?? t("common.unknown"))}</span>}
            <span suppressHydrationWarning className="block truncate text-[12px] leading-[15px] opacity-75">{when}</span>
          </span>
        </div>
      ) : (
        <span />
      )}
      {menu.length > 0 && (
        <ViewerButton label={t("common.more")} onClick={() => setOpen(true)}>
          <Ellipsis size={23} strokeWidth={2} />
        </ViewerButton>
      )}
      <ActionMenu open={open} onClose={() => setOpen(false)} layer="z-[80]" items={menu} />
    </div>
  );
});

// The strip of small pictures under the photo: the one shown stands wider with room round it, in the middle, and they pass from one
// to the next as the photos are swiped (`at`, a place between them). Drawn along with a finger it runs through them; a tap goes to one.
const THUMB = 26;
const THUMB_WIDE = 38;
const THUMB_GAP = 2;
const THUMB_ROOM = 8;
const AROUND = 14;
function FilmStrip({ items, index, at, sign, onScrub, onPick }: { items: ViewerItem[]; index: number; at: MotionValue<number>; sign: number; onScrub: (p: number) => void; onPick: (i: number) => void }) {
  const { t } = useI18n();
  const row = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; from: number; on: boolean } | null>(null);
  const dragged = useRef(false);
  const first = Math.max(0, index - AROUND);
  const shown = items.slice(first, index + AROUND + 1);
  const place = useCallback(
    (p: number) => {
      const el = row.current;
      if (!el) return;
      const near = (i: number) => Math.min(1, Math.max(0, 1 - Math.abs(i - p)));
      const kids = [...el.children] as HTMLElement[];
      let x = 0;
      const starts: number[] = [];
      const widths: number[] = [];
      kids.forEach((_, k) => {
        const n = near(first + k);
        x += THUMB_ROOM * n;
        starts.push(x);
        widths.push(THUMB + (THUMB_WIDE - THUMB) * n);
        x += widths[k] + THUMB_ROOM * n + THUMB_GAP;
      });
      const mid = (i: number) => {
        const k = Math.min(kids.length - 1, Math.max(0, i - first));
        return starts[k] + widths[k] / 2;
      };
      const lo = Math.floor(p);
      const here = mid(lo) + (mid(Math.ceil(p)) - mid(lo)) * (p - lo);
      kids.forEach((kid, k) => {
        kid.style.width = `${widths[k]}px`;
        kid.style.transform = `translateX(${sign > 0 ? starts[k] - here : here - starts[k] - widths[k]}px)`;
      });
    },
    [first, sign],
  );
  useLayoutEffect(() => {
    place(at.get());
  }, [place, at, shown.length]);
  useMotionValueEvent(at, "change", place);
  return (
    <div
      data-film-strip
      className="pointer-events-auto relative h-[38px] w-full touch-none overflow-hidden select-none [mask-image:linear-gradient(to_right,transparent,black_28px,black_calc(100%-28px),transparent)]"
      onPointerDown={(e) => {
        drag.current = { id: e.pointerId, x: e.clientX, from: at.get(), on: false };
        dragged.current = false;
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        const dx = e.clientX - d.x;
        if (!d.on && Math.abs(dx) < SLOP) return;
        if (!d.on) {
          d.on = dragged.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
        }
        onScrub(Math.min(items.length - 1, Math.max(0, d.from - (dx * sign) / (THUMB + THUMB_GAP))));
      }}
      onPointerUp={() => {
        if (drag.current?.on) onPick(Math.round(at.get()));
        drag.current = null;
      }}
      onPointerCancel={() => {
        if (drag.current?.on) onPick(Math.round(at.get()));
        drag.current = null;
      }}
    >
      <div ref={row} className="absolute inset-y-0 left-1/2">
        {shown.map((it, k) => {
          const i = first + k;
          const still = it.kind === "video" ? it.poster : it.src;
          return (
            <button
              key={it.key}
              type="button"
              tabIndex={-1}
              aria-label={t("media.viewer.label", { index: i + 1, count: items.length })}
              aria-current={i === index || undefined}
              onClick={() => {
                if (!dragged.current) onPick(i);
              }}
              className="absolute inset-y-0 left-0 overflow-hidden rounded-[5px] bg-current/10 outline-none"
              style={{ width: THUMB }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {still && <img src={still} alt="" draggable={false} onError={retrySealedImage} className="size-full object-cover" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// Whether this device can hand a picture to another app (a phone's share sheet).
const canShareFiles = () => {
  try {
    return typeof navigator !== "undefined" && !!navigator.canShare?.({ files: [new File([new Uint8Array(1)], "a.jpg", { type: "image/jpeg" })] });
  } catch {
    return false;
  }
};
async function shareItem(src: string) {
  try {
    const blob = await (await fetch(src)).blob();
    const ext = blob.type.split("/")[1]?.replace("jpeg", "jpg").split(";")[0] || "jpg";
    await navigator.share({ files: [new File([blob], `Parley.${ext}`, { type: blob.type })] });
  } catch {
    // Put away without sharing: nothing to say.
  }
}

// "1:05" or "1:02:03" with the language's digits, "0:00" included.
function videoTime(seconds: number, locale: string) {
  const n = Math.max(0, Math.floor(seconds || 0));
  const two = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2, useGrouping: false });
  const one = new Intl.NumberFormat(locale, { useGrouping: false });
  const h = Math.floor(n / 3600);
  const m = Math.floor((n % 3600) / 60);
  const s = n % 60;
  return h ? `${one.format(h)}:${two.format(m)}:${two.format(s)}` : `${one.format(m)}:${two.format(s)}`;
}

interface Playback {
  playing: boolean;
  at: number;
  length: number;
  muted: boolean;
}
const STOPPED: Playback = { playing: false, at: 0, length: 0, muted: false };

// A video's own controls, under it: play or pause, where it is, the bar to move through it, and the sound.
function VideoBar({ video, play: told, onToggle, onSeek, onMute }: { video: RefObject<HTMLVideoElement | null>; play: Playback; onToggle: () => void; onSeek: (to: number) => void; onMute: () => void }) {
  const { t, locale, dir } = useI18n();
  // The element says where it is four times a second; while it plays, the bar asks it on every frame, so it glides.
  const [at, setAt] = useState<number | null>(null);
  useEffect(() => {
    if (!told.playing) return;
    let raf = requestAnimationFrame(function tick() {
      setAt(video.current?.currentTime ?? null);
      raf = requestAnimationFrame(tick);
    });
    return () => {
      cancelAnimationFrame(raf);
      setAt(null);
    };
  }, [told.playing, video]);
  const play = at === null ? told : { ...told, at };
  return (
    <div dir="ltr" className="pointer-events-auto flex items-center gap-1.5">
      <ViewerButton label={play.playing ? t("media.viewer.pause") : t("media.viewer.play")} onClick={onToggle}>
        {play.playing ? <PauseMark size={ICON.size} /> : <PlayMark size={ICON.size} />}
      </ViewerButton>
      <span className="w-[3.25rem] shrink-0 text-end text-[12px] font-medium opacity-85 tabular-nums">{videoTime(play.at, locale)}</span>
      <GlassRange
        dark
        min={0}
        max={play.length || 1}
        step={0.01}
        value={Math.min(play.at, play.length || 1)}
        aria-label={t("media.viewer.seek")}
        aria-valuetext={`${videoTime(play.at, locale)} / ${videoTime(play.length, locale)}`}
        dir={dir}
        onChange={(e) => onSeek(Number(e.target.value))}
      />
      <span className="w-[3.25rem] shrink-0 text-[12px] font-medium opacity-60 tabular-nums">{videoTime(play.length, locale)}</span>
      <ViewerButton
        label={play.muted ? t("media.viewer.unmute") : t("media.viewer.mute")}
        pressed={play.muted}
        onClick={onMute}
      >
        {play.muted ? <VolumeX {...ICON} /> : <Volume2 {...ICON} />}
      </ViewerButton>
    </div>
  );
}

// A clip the browser recorded has no length in its file, so the video reports it as infinite until it has been played to its end.
// This asks for that end once, then comes back to the start, so the bar and the time show the real length.
const settling = new WeakSet<HTMLVideoElement>();
function settleLength(v: HTMLVideoElement) {
  if (v.duration !== Infinity || settling.has(v)) return;
  settling.add(v);
  const back = () => {
    if (!Number.isFinite(v.duration)) return;
    v.removeEventListener("durationchange", back);
    settling.delete(v);
    v.currentTime = 0;
  };
  v.addEventListener("durationchange", back);
  v.currentTime = 1e101;
}

// The video element's events, kept as state for the controls.
function playbackHandlers(set: (fn: (p: Playback) => Playback) => void) {
  return {
    onError: retrySealed,
    onPlay: () => set((p) => ({ ...p, playing: true })),
    onPause: () => set((p) => ({ ...p, playing: false })),
    onEnded: () => set((p) => ({ ...p, playing: false })),
    onTimeUpdate: (e: { currentTarget: HTMLVideoElement }) => {
      const at = e.currentTarget.currentTime;
      set((p) => (Math.abs(p.at - at) < 0.05 ? p : { ...p, at }));
    },
    onDurationChange: (e: { currentTarget: HTMLVideoElement }) => {
      const v = e.currentTarget;
      settleLength(v);
      const length = v.duration;
      set((p) => ({ ...p, length: Number.isFinite(length) ? length : 0 }));
    },
    onVolumeChange: (e: { currentTarget: HTMLVideoElement }) => {
      const muted = e.currentTarget.muted;
      set((p) => ({ ...p, muted }));
    },
  };
}

// The big round play button over a paused video, as on a video in a chat.
function PlayOverlay({ show, label, onPlay }: { show: boolean; label: string; onPlay: () => void }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.button
          key="play"
          type="button"
          aria-label={label}
          onClick={onPlay}
          initial={{ opacity: 0, transform: "scale(0.85)" }}
          // A moment's wait, so it doesn't flash up while a video that plays by itself is starting.
          animate={{ opacity: 1, transform: "scale(1)", transition: { ...fade, delay: 0.3 } }}
          exit={{ opacity: 0, transform: "scale(0.85)", transition: fade }}
          className="pointer-events-auto absolute top-1/2 left-1/2 z-10 -mt-8 -ml-8 grid size-16 place-items-center rounded-full glass-clear text-white shadow-[0_8px_24px_-8px_rgb(0_0_0/0.6)] ring-1 ring-white/25 transition-transform hover:scale-105 active:scale-[0.96] focus-light"
        >
          <PlayMark size={26} />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

// The bars fade away with a tap on the picture (on a touch screen), and while the viewer is pulled down to close. They
// slide a little way in from their own edge as they come, and back out to it as they go.
function Chrome({ shown, fadeOut, edge, plain, children }: { shown: boolean; fadeOut: MotionValue<number>; edge: "top" | "bottom"; plain?: boolean; children: ReactNode }) {
  const away = edge === "top" ? -14 : 14;
  const y = useTransform(fadeOut, (v) => (1 - v) * away);
  return (
    <motion.div style={{ opacity: fadeOut, y }} className={cn("pointer-events-none absolute inset-x-0 z-20", edge === "top" ? "top-0" : "bottom-0")}>
      <motion.div
        initial={false}
        animate={shown ? { opacity: 1, y: 0, visibility: "visible" } : { opacity: 0, y: away, transitionEnd: { visibility: "hidden" } }}
        transition={{ ...fade, y: { type: "spring", visualDuration: 0.3, bounce: 0 } }}
        // A soft shade behind the bars, so they read over a bright or zoomed-in picture.
        className={plain ? undefined : edge === "top" ? "bg-gradient-to-b from-black/60 via-black/25 to-transparent pb-6" : "bg-gradient-to-t from-black/65 via-black/30 to-transparent pt-8"}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

// ----- The photo and video viewer -----

// Full-screen viewer for photos and videos. Mount it inside AnimatePresence: the close animation returns the photo
// to its tile when the tile is still on screen. Pinch, double-tap, the wheel or + and − zoom; a drag looks around.
// Right to left, the next item is to the left: the arrows, the swipe and the slide all follow reading order.
// canSave is off in a chat with advanced chat privacy on: the viewer then has no way to save the photo or video.
export function PhotoViewer({ items, start = 0, onClose, canSave = true, onShowInChat, onReply, onForward, onStar, starred }: { items: ViewerItem[]; start?: number; onClose: () => void; canSave?: boolean; onShowInChat?: (messageId: Id, index: number) => void; onReply?: (messageId: Id, part: number | undefined) => void; onForward?: (messageId: Id) => void; onStar?: (messageId: Id) => void; starred?: (messageId: Id) => boolean }) {
  const { t, dir: textDir } = useI18n();
  const sign = textDir === "rtl" ? -1 : 1;
  const [index, setIndex] = useState(start);
  // What is looked at here is the last to leave this device to make room (lib/media-room.ts).
  useEffect(() => noteOpened(items[index]?.src), [items, index]);
  const [chrome, setChrome] = useState(true);
  const [play, setPlay] = useState<Playback>(STOPPED);
  const [natural, setNatural] = useState<{ key: string; w: number; h: number } | null>(null);
  // Each tap of the Motion button plays a motion photo's clip again; pressing and holding the photo plays it while held.
  const [replay, setReplay] = useState(0);
  const [held, setHeld] = useState(false);
  // Save on a motion photo asks which: the photo, or its clip as a video.
  const [saveMenu, setSaveMenu] = useState<{ x: number; y: number } | null>(null);
  // The save button shows the file coming down, then a tick (save-feedback.tsx).
  const [saved, saveItem] = useSaveFile();

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const count = items.length;
  const item = items[index];
  const video = item.kind === "video";
  // The photo stands clear between the bars; with them put away it has the whole window.
  const topRoom = chrome ? 64 : 0;
  const footRoom = chrome ? 76 + (count > 1 ? 72 : 0) + (item.caption ? 24 * Math.min(4, Math.ceil(item.caption.length / 44)) + 10 : 0) + (video && !item.gif ? 54 : 0) : 0;
  const vp = useViewport(stageRef, topRoom + footRoom);
  const full = useFullscreen(rootRef);
  const size = natural && natural.key === item.key ? natural : item;
  const box = fitBox(size.w, size.h, vp, true);
  const zoom = useZoom(box, vp, stageRef);
  const toggleVideo = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) void v.play().catch(() => {});
    else v.pause();
  };
  const seekVideo = (to: number) => {
    const v = videoRef.current;
    if (v) v.currentTime = to;
  };
  const muteVideo = () => {
    const v = videoRef.current;
    if (v) v.muted = !v.muted;
  };

  // The photo's own place, size and crop, driven by hand as it flies out of its tile and back into it. It keeps its
  // shape all the way: it grows evenly while the crop the tile showed opens out to the whole picture, so a square tile
  // never stretches into a tall photo, and its corners round off to the tile's as it lands.
  const reduce = useReduceMotion();
  // A moving profile photo (a short looping clip, its path marked as moving) flies as a photo does: it is the picture on the
  // tile, playing. A chat's video or GIF still fades in and out as it always has.
  const moving = video && !!item.gif && isMotionPath(item.src);
  const flies = !video || moving;
  const [flight] = useState(() => !reduce && start === index && flies && typeof document !== "undefined" && !!tileOf(item.key));
  const [flying, setFlying] = useState(false);
  const fx = useMotionValue(0);
  const fy = useMotionValue(0);
  const fk = useMotionValue(1);
  const cx = useMotionValue(0);
  const cy = useMotionValue(0);
  const cr = useMotionValue(REST_RADIUS);
  // The corners on the way back: each follows the tile's own (cornersOf); otherwise all four are `cr`.
  const ctl = useMotionValue(-1);
  const ctr = useMotionValue(-1);
  const cbr = useMotionValue(-1);
  const cbl = useMotionValue(-1);
  // Down while pulling to close: the black thins as it's pulled, and the photo's corners round off as it comes away,
  // like a card lifted out of the screen.
  const dragY = useMotionValue(0);
  const clip = useTransform([cx, cy, cr, dragY, fk, ctl, ctr, cbr, cbl], ([x, y, r, d, k, a, b, c, e]: number[]) => {
    const lift = Math.min(18, Math.max(0, d) / 8) / Math.max(0.2, k);
    const round = a < 0 ? `${Math.max(0, r + lift)}px` : [a, b, c, e].map((v) => `${Math.max(0, v + lift)}px`).join(" ");
    return `inset(${Math.max(0, y)}px ${Math.max(0, x)}px round ${round})`;
  });
  const ground = useTransform(dragY, [0, 320], [1, 0.25]);
  // The black behind the photo comes up as the photo leaves its tile, and clears as it flies back, so the chat shows
  // through at once. The bars come in as it lands.
  const dim = useMotionValue(flight ? 0 : 1);
  const intro = useMotionValue(flight ? 0 : 1);
  const backdrop = useTransform([ground, dim], ([g, d]: number[]) => g * d);
  const barsFade = useTransform([dragY, intro], ([d, i]: number[]) => Math.min(1, Math.max(0, 1 - d / 140)) * i);
  const shrink = useTransform(dragY, [0, 600], [1, 0.82]);
  // The tile under a flight, hidden so the photo isn't seen twice; shown again as the photo lands back on it.
  const covered = useRef<{ el: HTMLElement; was: string } | null>(null);
  const cover = (el: HTMLElement) => {
    if (covered.current?.el === el) return;
    uncover();
    covered.current = { el, was: el.style.visibility };
    el.style.visibility = "hidden";
  };
  const uncover = () => {
    const c = covered.current;
    if (c) c.el.style.visibility = c.was;
    covered.current = null;
  };
  useEffect(() => uncover, []);

  // Opening: the photo leaves its tile, cropped as the tile showed it, and grows to fill the screen. Once, as the viewer
  // opens; the photo's size is fixed by then.
  const flyOpen = useEffectEvent(() => {
    const img = mediaRef.current;
    const tile = flight ? tileOf(item.key) : null;
    if (!img || !tile) return;
    const from = tile.getBoundingClientRect();
    const to = img.getBoundingClientRect();
    const k = Math.max(from.width / box.width, from.height / box.height);
    fx.set(from.left + from.width / 2 - (to.left + to.width / 2));
    fy.set(from.top + from.height / 2 - (to.top + to.height / 2));
    fk.set(k);
    cx.set((box.width - from.width / k) / 2);
    cy.set((box.height - from.height / k) / 2);
    cr.set(radiusOf(tile, from) / k);
    // A moving photo leaves with the frame its tile shows, so it is never blank while the clip loads in the viewer.
    if (img instanceof HTMLVideoElement && !img.poster) {
      const frame = tile.querySelector("video");
      if (frame && frame.readyState >= 2 && frame.videoWidth) {
        try {
          const c = document.createElement("canvas");
          c.width = frame.videoWidth;
          c.height = frame.videoHeight;
          c.getContext("2d")?.drawImage(frame, 0, 0);
          img.poster = c.toDataURL("image/jpeg", 0.85);
          img.currentTime = frame.currentTime;
        } catch {
          // A frame that can't be read leaves the clip to show when it loads.
        }
      }
    }
    cover(tile);
    // What stood over the tile stays in front as the photo lifts off, and melts away as it grows.
    const root = rootRef.current;
    if (root)
      for (const el of standingOver(tile)) {
        const copy = copyOver(el, root);
        const gone = copy.animate([{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(0.9)" }], { duration: 200, easing: "cubic-bezier(0.32, 0.72, 0, 1)", fill: "forwards" });
        gone.onfinish = gone.oncancel = () => copy.remove();
      }
    animate(fx, 0, FLY_MOVE);
    animate(fy, 0, FLY_MOVE);
    animate(fk, 1, FLY_GROW);
    animate(cx, 0, FLY_SIZE);
    animate(cy, 0, FLY_SIZE);
    animate(cr, REST_RADIUS, FLY_SIZE);
    animate(dim, 1, { duration: 0.3, ease: "easeOut" });
    animate(intro, 1, { duration: 0.26, ease: "easeOut", delay: 0.18 });
  });
  useLayoutEffect(() => {
    flyOpen();
  }, []);

  // The row of photos. Each sits at its own place in it, a screen and a gap apart (right to left in Arabic), and the row
  // is moved so the one shown is in the middle. Moving to another one is a move of the row, so it never jumps.
  const pitch = vp.w + PAGE_GAP;
  const placeOf = (i: number) => i * pitch * sign;
  const trackX = useMotionValue(-placeOf(start));
  const dragging = useRef(false);
  // A new size of screen: straight to where the photo shown now sits.
  const snapTrack = useEffectEvent(() => {
    if (!dragging.current && !trackX.isAnimating()) trackX.set(-placeOf(index));
  });
  useLayoutEffect(() => {
    snapTrack();
  }, [pitch]);
  const turnTo = useCallback(
    (next: number, velocity = 0) => {
      const to = Math.max(0, Math.min(count - 1, next));
      if (to !== index) {
        zoom.reset("now");
        setPlay(STOPPED);
        setHeld(false);
        setIndex(to);
      }
      animate(trackX, -to * pitch * sign, { ...PAGE, velocity });
    },
    [count, index, zoom, trackX, pitch, sign],
  );
  const go = useCallback((step: number) => turnTo(index + step), [turnTo, index]);
  const swipe = {
    drag: (dx: number) => {
      dragging.current = true;
      trackX.stop();
      // Past the first or the last, the row gives way stiffly.
      const ahead = -dx * sign;
      const end = (ahead > 0 && index === count - 1) || (ahead < 0 && index === 0);
      trackX.set(-placeOf(index) + (end ? rubber(dx, vp.w) : dx));
    },
    release: (dx: number, velocity: number) => {
      dragging.current = false;
      // Where the row would coast to at this speed decides the photo it lands on: past half a screen, the next one.
      const ahead = -(dx + velocity * COAST) * sign;
      const step = ahead > pitch / 2 ? 1 : ahead < -pitch / 2 ? -1 : 0;
      turnTo(index + step, velocity);
    },
    settle: () => {
      dragging.current = false;
      if (trackX.get() !== -placeOf(index)) animate(trackX, -placeOf(index), PAGE);
    },
  };
  // Where the row is between the photos, for the strip under them; and the strip run through by hand.
  const place = useTransform(trackX, (x) => Math.min(count - 1, Math.max(0, (-x * sign) / pitch)));
  const scrub = (p: number) => {
    trackX.stop();
    const to = Math.round(p);
    if (to !== index) {
      zoom.reset("now");
      setPlay(STOPPED);
      setHeld(false);
      setIndex(to);
      haptic("light");
    }
    trackX.set(-p * pitch * sign);
  };
  // The photos either side hide while the one shown is pulled down to close, so they don't edge in as it shrinks.
  const sides = useTransform(dragY, [0, 36], [1, 0]);

  // Closing. The photo shown flies back into its tile, so the thumbnail is the last thing seen (a photo past an album's fourth
  // goes back into the fourth, the one with "+N" on it). A video, a zoomed photo, or a photo whose tile is scrolled away just
  // fades out.
  // A flick sends it on its way at the finger's speed, and it curves round into the tile from there.
  const fly = (fling: Fling) => {
    if (flying) return;
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    const img = mediaRef.current;
    const tile = tileOf(item.key);
    // Whichever photo is shown flies home to its own tile, when that tile is in the chat on screen.
    if (reduce || !img) return onClose();
    // With no tile to go back to (a video or a GIF, a zoomed photo, one scrolled away): the photo sinks back a little as it
    // fades and the dark lifts, rather than the whole viewer just fading.
    if (!tile || !flies || zoom.s.get() > 1.01 || document.fullscreenElement) {
      setFlying(true);
      void animate(dim, 0, { duration: 0.26, ease: "easeOut" });
      void animate(intro, 0, { duration: 0.18, ease: "easeOut" });
      animate(fk, fk.get() * 0.88, { duration: 0.28, ease: [0.32, 0.72, 0, 1] });
      img.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: "ease-out", fill: "forwards" });
      const mine = ++trip.current;
      window.setTimeout(() => {
        if (trip.current === mine) onClose();
      }, 210);
      return;
    }
    const to = tile.getBoundingClientRect();
    const now = img.getBoundingClientRect();
    // How much everything around the photo is scaled (the pull-down shrinks it), so its own moves are in its own terms.
    const around = now.width / box.width / fk.get() || 1;
    const k = Math.max(to.width / box.width, to.height / box.height);
    cover(tile);
    setFlying(true);
    const mine = ++trip.current;
    // What stands over the tile forms again over the photo as it comes in, so the photo lands under it as the tile lies.
    const root = rootRef.current;
    const over = root ? standingOver(tile).map((el) => copyOver(el, root)) : [];
    // (Late in the flight, when the photo is nearly on its tile: any sooner and it hangs over the photo far from home.)
    for (const copy of over) copy.animate([{ opacity: 0, transform: "scale(0.94)" }, { opacity: 1, transform: "scale(1)" }], { duration: 200, delay: 190, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" });
    homing.current = () => {
      for (const copy of over) {
        const gone = copy.animate([{ opacity: getComputedStyle(copy).opacity }, { opacity: 0 }], { duration: 120, easing: "ease-out", fill: "forwards" });
        gone.onfinish = gone.oncancel = () => copy.remove();
      }
    };
    void animate(dim, 0, { duration: 0.2, ease: "easeOut" });
    const runs = [
      animate(fx, fx.get() + (to.left + to.width / 2 - (now.left + now.width / 2)) / around, { ...FLY_BACK, velocity: carry(fling.x) / around }),
      animate(fy, fy.get() + (to.top + to.height / 2 - (now.top + now.height / 2)) / around, { ...FLY_BACK, velocity: carry(fling.y) / around }),
      animate(fk, k / around, FLY_HOME),
      animate(cx, (box.width - to.width / k) / 2, FLY_HOME),
      animate(cy, (box.height - to.height / k) / 2, FLY_HOME),
      animate(cr, radiusOf(tile, to) / k, FLY_HOME),
      // Each corner from where the photo's are now to the tile's own.
      ...cornersOf(tile, to).map((v, i) => {
        const corner = [ctl, ctr, cbr, cbl][i];
        corner.set(cr.get());
        return animate(corner, v / k, FLY_HOME);
      }),
    ];
    // Landed: the tile shows again under the photo, exactly where and as big as the photo now is, and the viewer goes. It
    // waits for the flight itself to end, not for a clock: on a busy page the flight runs behind, and a viewer gone early
    // left the photo to snap from wherever it had got to into the tile's shape.
    let landed = false;
    const done = () => {
      document.removeEventListener("pointerdown", again, true);
      homing.current = null;
    };
    const land = () => {
      if (landed || trip.current !== mine) return;
      landed = true;
      done();
      uncover();
      onClose();
    };
    // Pressed again where it is landing (the tile is out of sight under it until it has landed, and takes no press itself):
    // it comes straight back up from where it has got to.
    const again = (e: PointerEvent) => {
      if (landed || trip.current !== mine) return done();
      if (e.clientX < to.left || e.clientX > to.right || e.clientY < to.top || e.clientY > to.bottom) return;
      e.preventDefault();
      e.stopPropagation();
      done();
      comeBack();
    };
    document.addEventListener("pointerdown", again, true);
    void Promise.all(runs.map((r) => r.finished)).then(land, land);
    // Home as soon as it is there to the eye: a spring takes a long while to come quite to rest, and all that while the
    // tile under it would take no press and the viewer would still be up.
    // (The whole photo's own box, of which the tile shows the middle: as wide and as tall as it is at the tile's size.)
    const home = { left: to.left + (to.width - box.width * k) / 2, top: to.top + (to.height - box.height * k) / 2, width: box.width * k, height: box.height * k };
    const watch = () => {
      if (landed || trip.current !== mine) return;
      const at = img.getBoundingClientRect();
      if (Math.abs(at.left - home.left) < 0.75 && Math.abs(at.top - home.top) < 0.75 && Math.abs(at.width - home.width) < 1 && Math.abs(at.height - home.height) < 1) return land();
      requestAnimationFrame(watch);
    };
    requestAnimationFrame(watch);
    window.setTimeout(land, 900);
  };
  // Opened again while it was flying home (the same photo tapped as it landed): the same viewer is handed back, so it comes
  // back up from wherever it got to, rather than staying where it landed, over the chat, taking no touches, for good.
  const trip = useRef(0);
  // What a flight home put up for itself (the copies over the tile), to take down if the flight is turned round.
  const homing = useRef<(() => void) | null>(null);
  const present = useIsPresent();
  // Back up from wherever it has got to on its way home.
  const comeBack = () => {
    trip.current++;
    homing.current?.();
    homing.current = null;
    setFlying(false);
    const tile = tileOf(item.key);
    if (tile) cover(tile);
    for (const a of mediaRef.current?.getAnimations() ?? []) a.cancel();
    dragY.set(0);
    animate(fx, 0, FLY_MOVE);
    animate(fy, 0, FLY_MOVE);
    animate(fk, 1, FLY_GROW);
    animate(cx, 0, FLY_SIZE);
    animate(cy, 0, FLY_SIZE);
    animate(cr, REST_RADIUS, FLY_SIZE);
    for (const c of [ctl, ctr, cbr, cbl]) c.set(-1);
    animate(dim, 1, { duration: 0.24, ease: "easeOut" });
    animate(intro, 1, { duration: 0.24, ease: "easeOut" });
  };
  const reopen = useEffectEvent(() => {
    if (flying) comeBack();
  });
  useEffect(() => {
    if (!present) return;
    const id = window.setTimeout(reopen, 0);
    return () => window.clearTimeout(id);
  }, [present]);
  const close = () => fly({ x: 0, y: 0 });

  // Escape closes the viewer (and only the viewer, when it was opened over a sheet). Tab stays inside it.
  useLayer(true, close, rootRef);
  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea")) return;
      const c = zoom.centre();
      if (e.key === "+" || e.key === "=") zoom.about(zoom.s.get() + 0.5, c.x, c.y, "ease");
      else if (e.key === "-" || e.key === "_") zoom.about(zoom.s.get() - 0.5, c.x, c.y, "ease");
      else if (e.key === "0") zoom.reset("ease");
      else if (zoom.s.get() > 1.01 && e.key.startsWith("Arrow")) {
        // Zoomed in, the arrows look around.
        e.preventDefault();
        const d = 60;
        const [mx, my] = e.key === "ArrowLeft" ? [d, 0] : e.key === "ArrowRight" ? [-d, 0] : e.key === "ArrowUp" ? [0, d] : [0, -d];
        zoom.panTo(zoom.x.get() + mx, zoom.y.get() + my, "ease");
      } else if (e.key === "ArrowRight") go(sign);
      else if (e.key === "ArrowLeft") go(-sign);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, sign, zoom]);

  // Load the neighbouring photos in the background, so swiping shows them at once.
  useEffect(() => {
    for (const n of [items[index - 1], items[index + 1]]) {
      if (n && n.kind !== "video") new window.Image().src = n.src;
    }
  }, [items, index]);

  const gestures = useGestures({
    zoom,
    mediaRef,
    stageRef,
    swipe: count > 1 ? swipe : undefined,
    dismiss: { y: dragY, close: fly },
    // A light tap as the clip starts under the finger, as a Live Photo's press gives.
    onHold:
      !video && item.motion
        ? (on) => {
            if (on) haptic("light");
            setHeld(on);
          }
        : undefined,
    onTap: (onMedia, pointer) => {
      if (!onMedia) return close();
      if (pointer !== "mouse") return setChrome((c) => !c);
      // A click on a video plays or pauses it, as video players do.
      if (video) toggleVideo();
    },
  });

  const by = useSentBy(item);
  const label = video ? t("media.viewer.video") : t("media.viewer.photo", { index: index + 1 });
  const [shares] = useState(canShareFiles);
  const id = item.messageId;
  const isStarred = !!id && !!starred?.(id);
  // The left of the foot: hand it to another app where that can be done, or the whole screen on a computer.
  const screenKey = full.can && { key: "screen", label: full.on ? t("media.viewer.exitFullscreen") : t("media.viewer.fullscreen"), icon: full.on ? Minimize2 : Maximize2, onSelect: full.toggle };
  const menu: MenuItem[] = [];
  if (onShowInChat && id) menu.push({ key: "chat", label: t("chats.reminder.open"), icon: MessageSquareShare, onSelect: () => onShowInChat(id, index) });
  if (shares && canSave && screenKey) menu.push(screenKey);

  // Drawn over the whole page, wherever it was opened from: inside a page or a sheet that moves, clips or is its own
  // picture, a box "fixed to the screen" is held to that page instead, and the opened photo was cut off by its edges.
  return createPortal(
    <motion.div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label={t("media.viewer.label", { index: index + 1, count })}
      // While the photo flies back, the chat under it already takes taps.
      data-alone={chrome ? undefined : ""}
      className={cn("photo-page focus-light fixed inset-0 z-[70] overflow-hidden outline-none", flying && "pointer-events-none")}
      initial={flight ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={fade}
    >
      {/* The page's own ink, not a flat black. The chat shows through only while it comes up, and again as the photo is
          pulled down to close (`backdrop`); at rest it is solid, so no ghost of the chat sits behind the photo. */}
      <motion.div aria-hidden className="photo-ground absolute inset-0" style={{ opacity: backdrop }} />

      <div
        ref={stageRef}
        className={cn("absolute inset-x-0 touch-none transition-[top,bottom] duration-200 ease-out select-none", zoom.zoomed ? "cursor-grab active:cursor-grabbing" : video ? "cursor-default" : "cursor-zoom-in")}
        style={{ top: chrome ? `calc(${topRoom}px + env(safe-area-inset-top))` : 0, bottom: chrome ? `calc(${footRoom}px + env(safe-area-inset-bottom))` : 0 }}
        {...gestures}
      >
        <motion.div className="absolute inset-0" style={{ y: dragY, scale: shrink }}>
          <motion.div className="absolute inset-0" style={{ x: trackX }}>
            {items.map((it, i) => {
              // The one shown and one either side are drawn; the rest of an album waits its turn.
              if (Math.abs(i - index) > 1) return null;
              const here = i === index;
              const place = { transform: `translateX(${placeOf(i)}px)` };
              if (!here) {
                const b = fitBox(it.w, it.h, vp);
                const still = it.kind === "video" ? it.poster : it.src;
                return (
                  <motion.div key={it.key} aria-hidden className="absolute inset-0 flex items-center justify-center" style={{ ...place, opacity: sides }}>
                    {still ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={still} alt="" draggable={false} onError={retrySealedImage} className="block max-w-none rounded-[6px] object-contain select-none" style={{ width: b.width, height: b.height }} />
                    ) : (
                      <span className="block rounded-[6px] bg-white/[0.06]" style={{ width: b.width, height: b.height }} />
                    )}
                  </motion.div>
                );
              }
              return (
                <div key={it.key} className="absolute inset-0 flex items-center justify-center" style={place}>
                  <motion.div className="relative" style={{ width: box.width, height: box.height, x: zoom.x, y: zoom.y, scale: zoom.s }}>
                    {moving ? (
                      // A moving photo: a short clip that loops without sound, shaped and flown as a photo is.
                      <motion.video
                        ref={(el) => {
                          videoRef.current = el;
                          mediaRef.current = el;
                        }}
                        src={item.src}
                        poster={item.poster}
                        autoPlay
                        playsInline
                        loop
                        muted
                        preload="auto"
                        disablePictureInPicture
                        aria-label={item.caption ?? label}
                        className="block max-w-none rounded-[6px] object-cover select-none"
                        style={{ width: box.width, height: box.height, x: fx, y: fy, scale: fk, clipPath: clip }}
                        {...playbackHandlers(setPlay)}
                      />
                    ) : video ? (
                      <video
                        ref={(el) => {
                          videoRef.current = el;
                          mediaRef.current = el;
                        }}
                        src={item.src}
                        poster={item.poster}
                        autoPlay
                        playsInline
                        loop={item.gif}
                        muted={item.gif}
                        preload="metadata"
                        disablePictureInPicture
                        controlsList="nodownload noplaybackrate"
                        aria-label={item.caption ?? label}
                        className="block size-full rounded-[6px] bg-black object-contain"
                        onLoadedMetadata={(e) => {
                          const v = e.currentTarget;
                          if (v.videoWidth && v.videoHeight) setNatural({ key: item.key, w: v.videoWidth, h: v.videoHeight });
                        }}
                        {...playbackHandlers(setPlay)}
                      />
                    ) : (
                      <motion.img
                        ref={(el) => {
                          mediaRef.current = el;
                        }}
                        src={item.src}
                        alt={item.caption ?? label}
                        width={box.width}
                        height={box.height}
                        draggable={false}
                        onError={retrySealedImage}
                        // Its own shape, where the size given for it was only a guess (a banner, kept whole or cut to its band).
                        onLoad={(e) => {
                          const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
                          if (w && h && Math.abs(w / h / (item.w / item.h) - 1) > 0.02) setNatural({ key: item.key, w, h });
                        }}
                        className="block max-w-none rounded-[6px] select-none"
                        style={{ width: box.width, height: box.height, x: fx, y: fy, scale: fk, clipPath: clip }}
                      />
                    )}
                    {!video && item.motion && !flying && <MotionClip key={`${item.key}:${replay}`} src={item.motion} held={held} cover={item.motionCover} />}
                  </motion.div>
                </div>
              );
            })}
          </motion.div>
        </motion.div>
      </div>

      <Chrome plain shown={chrome && !flying && !held} fadeOut={barsFade} edge="top">
        <PhotoTop ref={closeRef} closeLabel={t("media.viewer.close")} onClose={close} by={by} sub={by ? undefined : item.sub} menu={menu} />
      </Chrome>

      {count > 1 && (
        <>
          <button
            type="button"
            aria-label={t("media.viewer.previous")}
            title={t("media.viewer.previous")}
            onClick={() => go(-1)}
            disabled={index === 0}
            className="absolute start-4 top-1/2 z-20 hidden size-11 -translate-y-1/2 place-items-center rounded-full glass-clear transition-[background-color,opacity] focus-light disabled:pointer-events-none disabled:opacity-0 md:grid"
          >
            <ChevronLeft size={22} strokeWidth={1.8} className="rtl:-scale-x-100" />
          </button>
          <button
            type="button"
            aria-label={t("media.viewer.next")}
            title={t("media.viewer.next")}
            onClick={() => go(1)}
            disabled={index === count - 1}
            className="absolute end-4 top-1/2 z-20 hidden size-11 -translate-y-1/2 place-items-center rounded-full glass-clear transition-[background-color,opacity] focus-light disabled:pointer-events-none disabled:opacity-0 md:grid"
          >
            <ChevronRight size={22} strokeWidth={1.8} className="rtl:-scale-x-100" />
          </button>
        </>
      )}

      {/* A moving photo loops on its own: it has nothing to start. */}
      {video && !moving && <PlayOverlay show={!play.playing && chrome && !zoom.zoomed} label={t("media.viewer.play")} onPlay={toggleVideo} />}

      {/* A motion photo saves as the photo or as its clip, a video of its own (an MP4, as the camera made it). */}
      <ActionMenu
        open={!!saveMenu}
        onClose={() => setSaveMenu(null)}
        anchor={saveMenu}
        layer="z-[80]"
        title={t("media.viewer.saveMenu")}
        items={
          item.motion
            ? [
                { key: "photo", label: t("media.viewer.save"), icon: ImageIcon, onSelect: () => void saveItem(item.src) },
                { key: "video", label: t("media.viewer.saveMotionVideo"), icon: Film, onSelect: () => void saveItem(item.motion!, `${mediaName(item.motion!)}.mp4`) },
              ]
            : []
        }
      />

      <Chrome plain shown={chrome && !flying && !held} fadeOut={barsFade} edge="bottom">
        <div className="mx-auto flex w-full max-w-[720px] flex-col items-center" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
          {item.caption && <p dir="auto" className={cn("pointer-events-auto mb-2.5 max-h-24 w-full overflow-y-auto px-5 text-center text-[15px] leading-6 transition-opacity", zoom.zoomed && "opacity-0")}>{item.caption}</p>}
          {/* A loop plays by itself, silent, with no bar: a tap on the picture pauses it, and its play button shows when it stops. */}
          {video && !item.gif && (
            <div className="mb-2.5 w-full px-3">
              <VideoBar video={videoRef} play={play} onToggle={toggleVideo} onSeek={seekVideo} onMute={muteVideo} />
            </div>
          )}
          {count > 1 && (
            <>
              <p data-photo-count className={cn("h-[18px] text-[13px] leading-[18px] font-medium tabular-nums opacity-65 transition-opacity", zoom.zoomed && "opacity-0")}>{t("media.viewer.position", { index: index + 1, count })}</p>
              <div className={cn("mt-2 mb-1 w-full transition-opacity", zoom.zoomed && "pointer-events-none opacity-0")}>
                <FilmStrip items={items} index={index} at={place} sign={sign} onScrub={scrub} onPick={turnTo} />
              </div>
            </>
          )}
          <div className="grid h-[76px] w-full grid-cols-[44px_1fr_44px] items-center px-3.5">
            {shares && canSave ? (
              <ViewerButton label={t("common.share")} onClick={() => void shareItem(item.src)}>
                <Share2 {...ICON} />
              </ViewerButton>
            ) : screenKey ? (
              <ViewerButton label={screenKey.label} pressed={full.on} onClick={full.toggle}>
                {full.on ? <Minimize2 {...ICON} /> : <Maximize2 {...ICON} />}
              </ViewerButton>
            ) : (
              <span />
            )}
            {/* What can be done with the message it came in, side by side on one pill of glass (globals.css, .key-row). */}
            <div className="key-row glass-clear pointer-events-auto flex h-[46px] items-center justify-self-center rounded-full px-1.5 empty:invisible">
              {!video && item.motion && (
                <ViewerButton label={t("media.viewer.playMotion")} onClick={() => setReplay((n) => n + 1)}>
                  <MotionGlyph size={20} />
                </ViewerButton>
              )}
              {/* Reply to this photo: one of an album is quoted on its own, as WhatsApp does. */}
              {onReply && id && (
                <ViewerButton label={t("thread.msg.reply")} onClick={() => onReply(id, item.part)}>
                  <Reply {...ICON} />
                </ViewerButton>
              )}
              {onStar && id && (
                <ViewerButton label={isStarred ? t("thread.msg.unstar") : t("thread.msg.star")} onClick={() => onStar(id)}>
                  {isStarred ? <StarOff {...ICON} /> : <Star {...ICON} />}
                </ViewerButton>
              )}
              {onForward && id && (
                <ViewerButton label={t("thread.msg.forward")} onClick={() => onForward(id)}>
                  <Forward {...ICON} />
                </ViewerButton>
              )}
            </div>
            {canSave && !video && item.motion ? (
            <ViewerButton
              label={t("media.viewer.saveMenu")}
              onClick={() => {
                const r = document.activeElement instanceof HTMLElement ? document.activeElement.getBoundingClientRect() : null;
                setSaveMenu({ x: r ? r.right - 264 : window.innerWidth - 276, y: r ? r.top - 120 : 64 });
              }}
            >
              <SaveGlyph state={saved} icon={<Download {...ICON} />} />
            </ViewerButton>
          ) : (
            canSave && (
              <button
                type="button"
                onClick={() => {
                  if (saved.phase !== "saving") void saveItem(item.src);
                }}
                aria-label={video ? t("media.viewer.saveVideo") : t("media.viewer.save")}
                aria-busy={saved.phase === "saving"}
                title={video ? t("media.viewer.saveVideo") : t("media.viewer.save")}
                className="glass-clear press-quiet hit-area pointer-events-auto relative grid size-11 shrink-0 place-items-center rounded-full transition-[background-color,transform] duration-150 active:scale-[0.92] focus-light"
              >
                <SaveGlyph state={saved} icon={<Download {...ICON} />} />
              </button>
            )
          )}
          </div>
        </div>
      </Chrome>
    </motion.div>,
    document.body,
  );
}

// ----- View once -----

// A view once photo or video, full screen. It plays from a copy held only in this page (a blob: address), since
// the server serves the file once. There is no save button, and closing it is final. It zooms like any other.
// `senderId` and `at` put the sender and the time at the top; without them `sub` is shown.
// `round`: a video message, shown round as it is in the chat.
export function ViewOnceViewer({ src, kind, sub, senderId, at, round = false, onClose }: { src: string; kind: "image" | "video"; sub?: string; senderId?: Id; at?: number; round?: boolean; onClose: () => void }) {
  const t = useI18n().t;
  const closeRef = useRef<HTMLButtonElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [chrome, setChrome] = useState(true);
  const [play, setPlay] = useState<Playback>(STOPPED);
  const [natural, setNatural] = useState<{ w: number; h: number } | null>(null);
  const vp = useViewport(rootRef);
  const full = useFullscreen(rootRef);
  // A video message is square (shown round) from the first frame, before its size is known.
  const box = round ? fitBox(1, 1, vp) : fitBox(natural?.w ?? 3, natural?.h ?? 4, vp);
  const zoom = useZoom(box, vp, stageRef);
  const toggleVideo = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) void v.play().catch(() => {});
    else v.pause();
  };
  const seekVideo = (to: number) => {
    const v = videoRef.current;
    if (v) v.currentTime = to;
  };
  const muteVideo = () => {
    const v = videoRef.current;
    if (v) v.muted = !v.muted;
  };
  const dragY = useMotionValue(0);
  const ground = useTransform(dragY, [0, 320], [1, 0.25]);
  const barsFade = useTransform(dragY, [0, 140], [1, 0]);
  const shrink = useTransform(dragY, [0, 600], [1, 0.82]);

  // On the stack of layers: Escape closes it only when it's on top, and Tab stays inside it.
  useLayer(true, onClose, rootRef);
  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const c = zoom.centre();
      if (e.key === "+" || e.key === "=") zoom.about(zoom.s.get() + 0.5, c.x, c.y, "ease");
      else if (e.key === "-" || e.key === "_") zoom.about(zoom.s.get() - 0.5, c.x, c.y, "ease");
      else if (e.key === "0") zoom.reset("ease");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoom]);

  const gestures = useGestures({
    zoom,
    mediaRef,
    stageRef,
    onTap: (onMedia, pointer) => {
      if (!onMedia) return;
      if (pointer !== "mouse") return setChrome((c) => !c);
      if (kind === "video") toggleVideo();
    },
  });

  const by = senderId && at ? { senderId, at } : null;
  const label = kind === "video" ? t("media.viewOnce.videoTitle") : t("media.viewOnce.photoTitle");
  return (
    <motion.div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      tabIndex={-1}
      className="focus-light fixed inset-0 z-[70] overflow-hidden text-white outline-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={fade}
      onContextMenu={(e) => e.preventDefault()}
    >
      <motion.div aria-hidden className="absolute inset-0 bg-black" style={{ opacity: ground }} />
      <div ref={stageRef} className={cn("absolute inset-0 touch-none select-none", zoom.zoomed ? "cursor-grab active:cursor-grabbing" : kind === "image" ? "cursor-zoom-in" : "cursor-default")} {...gestures}>
        {/* The photo or video rises into place as it opens and sinks back as it closes, under the dark coming and going. */}
        <motion.div className="absolute inset-0" initial={{ opacity: 0, transform: "scale(0.9)" }} animate={{ opacity: 1, transform: "scale(1)" }} exit={{ opacity: 0, transform: "scale(0.94)", transition: fadeFast }} transition={spring}>
        <motion.div className="absolute inset-0 flex items-center justify-center" style={{ y: dragY, scale: shrink }}>
          <motion.div className="relative" style={{ width: box.width, height: box.height, x: zoom.x, y: zoom.y, scale: zoom.s }}>
            {kind === "video" ? (
              <video
                ref={(el) => {
                  videoRef.current = el;
                  mediaRef.current = el;
                }}
                src={src}
                autoPlay
                playsInline
                disablePictureInPicture
                controlsList="nodownload noplaybackrate"
                aria-label={label}
                className={cn("block size-full bg-black", round ? "rounded-full object-cover" : "object-contain")}
                onLoadedMetadata={(e) => {
                  const v = e.currentTarget;
                  if (v.videoWidth && v.videoHeight) setNatural({ w: v.videoWidth, h: v.videoHeight });
                }}
                {...playbackHandlers(setPlay)}
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                ref={(el) => {
                  mediaRef.current = el;
                }}
                src={src}
                alt={label}
                draggable={false}
                onError={retrySealedImage}
                onLoad={(e) => {
                  const img = e.currentTarget;
                  if (img.naturalWidth && img.naturalHeight) setNatural({ w: img.naturalWidth, h: img.naturalHeight });
                }}
                className="block size-full object-contain select-none"
              />
            )}
          </motion.div>
        </motion.div>
        </motion.div>
      </div>

      <Chrome shown={chrome} fadeOut={barsFade} edge="top">
        <ViewerTop ref={closeRef} closeLabel={kind === "video" ? t("media.viewer.closeOnceVideo") : t("media.viewer.closeOncePhoto")} onClose={onClose} by={by} title={label} sub={sub}>
          {full.can && (
            <ViewerButton label={full.on ? t("media.viewer.exitFullscreen") : t("media.viewer.fullscreen")} pressed={full.on} onClick={full.toggle}>
              {full.on ? <Minimize2 {...ICON} /> : <Maximize2 {...ICON} />}
            </ViewerButton>
          )}
        </ViewerTop>
      </Chrome>

      {kind === "video" && <PlayOverlay show={!play.playing && chrome && !zoom.zoomed} label={t("media.viewer.play")} onPlay={toggleVideo} />}

      <Chrome shown={chrome} fadeOut={barsFade} edge="bottom">
        <div className="mx-auto flex w-full max-w-[720px] flex-col items-center gap-2.5 px-3 pb-[max(14px,env(safe-area-inset-bottom))]">
          {kind === "video" && (
            <div className="w-full">
              <VideoBar video={videoRef} play={play} onToggle={toggleVideo} onSeek={seekVideo} onMute={muteVideo} />
            </div>
          )}
          <p className="px-3 text-center text-[13px] text-balance text-white/75 [&>svg]:me-2 [&>svg]:inline-block [&>svg]:align-[-3px]">
            <ViewOnceIcon size={16} />
            {kind === "video" ? t("media.viewer.onceVideo") : t("media.viewer.oncePhoto")}
          </p>
        </div>
      </Chrome>
    </motion.div>
  );
}

// A motion photo's few seconds, over the photo: it fades in once it is playing, plays once without sound, and fades back to the
// photo as it ends, as a Live Photo does. It covers the photo exactly (same box, same rounding), so the hand-over can't be seen.
// `held`: a finger is pressing the photo. It plays again from the start, and fades back to the photo as the finger lifts.
// `cover`: the moment of the clip the photo is. A clip that ends away from it fades back more slowly, so the jump from its last
// frame to the photo reads as the clip settling, not as a cut.
function MotionClip({ src, held = false, cover }: { src: string; held?: boolean; cover?: number }) {
  const [state, setState] = useState<"waiting" | "playing" | "done">("waiting");
  const ref = useRef<HTMLVideoElement>(null);
  // The finger lifting hands back to the photo at once.
  const [wasHeld, setWasHeld] = useState(held);
  if (held !== wasHeld) {
    setWasHeld(held);
    if (!held) setState("done");
  }
  const playedFor = useRef(false);
  useEffect(() => {
    const v = ref.current;
    if (!v || held === playedFor.current) return;
    playedFor.current = held;
    if (!held) return v.pause();
    v.currentTime = 0;
    void v.play().catch(() => {});
  }, [held]);
  // How long the clip runs, once known, to tell whether it ends far from the photo's moment.
  const [length, setLength] = useState(0);
  const settle = cover !== undefined && length > 0 && length - cover > 0.4 ? 0.62 : 0.42;
  return (
    <motion.video
      ref={ref}
      aria-hidden
      data-motion-clip={state}
      data-held={held || undefined}
      data-cover={cover}
      src={src}
      autoPlay
      muted
      playsInline
      disablePictureInPicture
      onLoadedMetadata={(e) => setLength(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0)}
      onPlaying={() => setState("playing")}
      onEnded={() => setState("done")}
      // Asked to play once it can, as well as by autoPlay: a clip whose first try didn't take (fetched again after its key
      // came, or the browser passing over autoplay for a video added while it was busy) stayed on the photo, unplayed.
      onCanPlay={(e) => {
        if (state === "waiting" && e.currentTarget.paused) void e.currentTarget.play().catch(() => {});
      }}
      // A clip asked for a moment before its key was stored here is asked for again (sealed-retry.ts) before it gives up.
      onError={(e) => {
        if (!retrySealed(e)) setState("done");
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: state === "playing" ? 1 : 0 }}
      transition={{ duration: state === "playing" ? 0.18 : settle, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-none absolute inset-0 size-full rounded-[6px] object-cover"
    />
  );
}

// A file's id from its address (/media/<id>), for the name a saved clip gets.
function mediaName(src: string): string {
  return src.split("/").pop() || "motion";
}
