"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, animate, usePresence } from "motion/react";
import * as motion from "motion/react-m";
import { ChevronLeft, Copy, Download, Flashlight, FlashlightOff, Image as ImageIcon, MessageCircle, Palette, QrCode, RotateCw, ScanQrCode, Share2, X } from "lucide-react";
import { contactCard, myContactCode, myContactLink, openContactLink, type Result } from "@/app/actions";
import type { ContactLinkCard } from "@/lib/server/contact-links";
import { useAppRouter } from "./app-nav";
import { copyToClipboard } from "@/lib/clipboard";
import { answered, failure, type Failure } from "@/lib/i18n/errors";
import { qrShape, type QrShape } from "@/lib/qr-shape";
import { quietThemeNext } from "@/lib/theme";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { cn } from "@/lib/cn";
import { ActionMenu, Avatar, Button, ConfirmSheet, useLayer, useReduceMotion, type MenuItem } from "./ui";
import { decodeQrImage } from "./link-with-code";
import { blockedBy, ensureDevice } from "./permission-store";

// Settings → QR code: your own code on a screen of its own, and the camera to read someone else's. Its behaviour follows
// Telegram's QR screen (studied, not copied: Parley's own code, numbers taken from how it behaves).
//
// Opening: the bar's QR button grows into the screen. Its sides and top lead and its bottom follows, its capsule turning into
// the screen's corners, on a spring with a little overshoot; the backdrop paints into it over its first half and the card,
// photo and panel come in over its second. Closing runs it back into the button. Opened from anywhere else (New chat), the
// screen fades up with the panel rising from the bottom.
//
// My code (laid out as Telegram's Android screen): close and Scan QR at the top; the code alone on a white card, rounder
// than a printed one, in a deep shade of the screen's colour. Each opening has a code of its own (two minutes,
// lib/server/contact-links.ts); left open, it is replaced as it runs out, the old one breaking up into dust. At the foot: Share (the picture, the lasting link, Copy link, Reset), the colours and day or night in the middle,
// and Save picture. The colours grow out of their button as a panel of plain colours; a colour picked, or day and night,
// opens across the screen in a circle (from the card, or from the button).
//
// Scan: the Scan QR pill grows into the scanner and it shrinks back into the pill. The camera fills the screen, darkened
// round a square frame whose four corners draw in as it opens. When a code is seen, the frame springs onto it and the rest
// goes darker; then their card comes up from the bottom (Message), or what was wrong. A photo button reads a code from a
// picture, and the flashlight button lights the camera's lamp where it has one.
//
// New chat opens straight on Scan code.

type Problem = Pick<Failure, "error" | "code" | "vars">;
export type QrTab = "mine" | "scan";

// The address a scanned code opens, when it is one of Parley's own links on this server: a contact link, a group's
// invite link (with its key after #), a call link, a parent's family code (Settings → Family, components/parley/family.tsx),
// or the older Share contact link. Anything else is not Parley's.
export function parleyPath(text: string): string | null {
  let url: URL;
  try {
    url = new URL(text.trim());
  } catch {
    return null;
  }
  if (url.origin !== window.location.origin) return null;
  const path = url.pathname;
  if (/^\/add\/[A-Za-z0-9_-]{20,64}$/.test(path)) return path;
  if (/^\/join\/[A-Za-z0-9_-]+$/.test(path)) return `${path}${url.hash}`;
  if (/^\/call-link\/[A-Za-z0-9_-]+$/.test(path)) return path;
  const join = url.searchParams.get("join");
  if (path === "/settings/family" && join && /^\d{6}$/.test(join)) return `/settings/family?join=${join}`;
  const q = url.searchParams.get("q");
  if (path === "/new/chat" && q) return `/new/chat?q=${encodeURIComponent(q.slice(0, 64))}`;
  return null;
}

// ----- The colours -----

// The backdrop's colours, as Telegram's picker has them: a grid of plain colours in rows by family, each a soft gradient.
// The screen takes the colour as a glow lighter in the middle and deeper at the edges, the code is drawn in a deep shade of
// it on the white card (deep enough to read as clearly as ink: QR_INK checks it), and at night the backdrop darkens.
const COLOURS = [
  "#1c1c1e", "#3a3d41", "#3c4650", "#46506b", "#7d8590", "#9aa0aa",
  "#d66f91", "#c9373f", "#e5484d", "#c8502f", "#e8643c", "#b8774a",
  "#e08a5c", "#d0823f", "#cf8a2e", "#d69a12", "#a77b2c", "#9b8a45",
  "#c9a035", "#b09a35", "#8faa45", "#5aa55a", "#63a45e", "#4cbf6c",
  "#47b07a", "#4fb08f", "#3bb59a", "#1aa3a0", "#2ca5e0", "#4f72c9",
  "#2f8de0", "#7f7ee3", "#8b78e8", "#a37ad8", "#8e5ab8", "#a64fd8",
  "#4f3f37", "#8a5240", "#a07e70", "#998b70", "#b36a7b", "#7a5a8a",
  "#2e5a3e", "#2a4d7a", "#5b3f8c", "#7a2f4a", "#1f6f6f", "#6b6b2a",
];
const DEFAULT_COLOUR = "#4f72c9";
const COLOUR_KEY = "parley.qrColour";

function toHsl(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l * 100];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s * 100, l * 100];
}
const hsl = (h: number, s: number, l: number) => `hsl(${h.toFixed(1)} ${Math.min(100, Math.max(0, s)).toFixed(1)}% ${Math.min(100, Math.max(0, l)).toFixed(1)}%)`;
function luminance(h: number, s: number, l: number): number {
  // HSL to sRGB, then relative luminance.
  const S = s / 100;
  const L = l / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = S * Math.min(L, 1 - L);
  const f = (n: number) => L - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * lin(f(0)) + 0.7152 * lin(f(8)) + 0.0722 * lin(f(4));
}
// Everything the screen draws from one colour.
type Look = { base: string; light: string; deep: string; ink: string; glass: string; glassText: string; swatch: string };
function lookFor(hex: string, night: boolean): Look {
  const [h, s, l] = toHsl(hex);
  const grey = s < 12;
  // The code: the colour made deeper and richer until it reads as clearly as ink on white (luminance 0.2 or less).
  let il = Math.min(48, l * 0.78);
  const is = grey ? s : Math.min(95, s * 1.2 + 8);
  while (luminance(h, is, il) > 0.2 && il > 12) il -= 2;
  const ink = hsl(h, is, il);
  const base = night ? hsl(h, s * 0.7, Math.max(10, l * 0.42)) : hsl(h, s * 0.85, Math.min(68, l + 4));
  const light = night ? hsl(h, s * 0.6, Math.max(14, l * 0.55)) : hsl(h, s * 0.75, Math.min(78, l + 14));
  const deep = night ? hsl(h, s * 0.7, Math.max(6, l * 0.28)) : hsl(h, s * 0.9, Math.max(20, l - 10));
  return {
    base,
    light,
    deep,
    ink,
    // The keys go with the day or the night, as the backdrop does.
    glass: night ? "rgb(18 18 20 / 0.46)" : "rgb(255 255 255 / 0.8)",
    glassText: night ? "#fff" : "#1f1d1a",
    swatch: `linear-gradient(135deg, ${hsl(h, s, Math.min(80, l + 9))}, ${hsl(h, s, Math.max(8, l - 9))})`,
  };
}
// Each colour's own circle in the panel, worked out once.
const SWATCHES: Record<string, string> = Object.fromEntries(COLOURS.map((hex) => [hex, lookFor(hex, false).swatch]));
const backdrop = (o: Look) => `radial-gradient(120% 75% at 50% 40%, ${o.light} 0%, ${o.base} 45%, ${o.deep} 100%)`;
function readStored(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function store(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}

// ----- The screen -----

export function QrCodeSheet({ open, onClose, tab = "mine", from }: { open: boolean; onClose: () => void; tab?: QrTab; from?: () => HTMLElement | null }) {
  const { t } = useI18n();
  return (
    <AnimatePresence>
      {open && (
        <QrOverlay key="qr" onClose={onClose} from={from} label={t("settings.qr.title")}>
          <QrScreen first={tab} onClose={onClose} />
        </QrOverlay>
      )}
    </AnimatePresence>
  );
}

// The opening and closing springs, and the phases of the one clock (0 the screen under, 1 this one, past both on the
// spring's overshoot) at which each part arrives.
const OPEN = { visualDuration: 0.44, bounce: 0.28 };
const CLOSE = { visualDuration: 0.4, bounce: 0.22 };
const ramp = (v: number, a: number, b: number) => Math.min(1, Math.max(0, (v - a) / (b - a)));
const smooth = (p: number) => p * p * (3 - 2 * p);
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
// The first half faster (0.7 by the middle), still climbing at 1, so the overshoot carries the motion on.
const lead = (x: number) => x + 0.8 * x * (1 - x);

function QrOverlay({ onClose, from, label, children }: { onClose: () => void; from?: () => HTMLElement | null; label: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const glyph = useRef<HTMLDivElement>(null);
  const reduce = useReduceMotion();
  const [present, safeToRemove] = usePresence();
  useLayer(true, onClose, ref);
  const origin = useRef<{ el: HTMLElement; r: DOMRect; glass: string } | null>(null);
  const clock = useRef<{ stop: () => void } | null>(null);
  const at = useRef(0);

  // One frame of the clock: where the growing card is, and how far each layer has come in.
  const paint = (t: number, opening: boolean) => {
    at.current = t;
    const el = ref.current;
    if (!el) return;
    const W = el.clientWidth;
    const H = el.clientHeight;
    const o = origin.current;
    const fill = Math.max(t, 0);
    const fillC = Math.min(fill, 1);
    if (o) {
      const r = o.r;
      const edge = lead(fill);
      const rise = 140 * Math.min(t, 0);
      const minX = mix(r.left, 0, edge);
      const maxX = mix(r.right, W, edge);
      const minY = mix(r.top, 0, edge) + rise;
      const maxY = mix(r.bottom, H, fill) + rise;
      const capsule = Math.max(0, Math.min(maxX - minX, maxY - minY) / 2);
      const round = Math.min(capsule, mix(44, 0, fillC));
      el.style.clipPath = `inset(${minY.toFixed(1)}px ${(W - maxX).toFixed(1)}px ${(H - maxY).toFixed(1)}px ${minX.toFixed(1)}px round ${round.toFixed(1)}px)`;
      // The button's own glyph, fading as the card leaves it, riding the card's corner.
      if (glyph.current) {
        glyph.current.style.opacity = String(1 - smooth(ramp(fill, 0, 0.3)));
        glyph.current.style.transform = `translate3d(${(minX - r.left).toFixed(1)}px, ${(minY - r.top).toFixed(1)}px, 0)`;
      }
    } else {
      el.style.clipPath = "";
    }
    // The backdrop paints into the card; the card, photo and panel come after.
    const bg = o ? (opening ? smooth(ramp(t, 0.06, 0.45)) : 1 - smooth(ramp(1 - t, 0.35, 0.85))) : opening ? smooth(ramp(t, 0, 0.5)) : 1 - smooth(ramp(1 - t, 0.2, 0.7));
    const content = opening ? smooth(ramp(t, o ? 0.45 : 0.2, o ? 0.9 : 0.8)) : 1 - smooth(ramp(1 - t, 0, 0.25));
    el.style.setProperty("--qr-bg", bg.toFixed(3));
    el.style.setProperty("--qr-in", content.toFixed(3));
  };

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const btn = from?.() ?? null;
    const r = btn?.getBoundingClientRect();
    if (btn && r && r.width > 8 && r.bottom > 0 && r.top < window.innerHeight && !reduce) {
      const cs = getComputedStyle(btn);
      origin.current = { el: btn, r, glass: cs.backgroundColor && cs.backgroundColor !== "rgba(0, 0, 0, 0)" ? cs.backgroundColor : "var(--background)" };
      el.style.backgroundColor = origin.current.glass;
      btn.style.visibility = "hidden";
      const g = glyph.current;
      if (g) Object.assign(g.style, { display: "grid", left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    }
    paint(reduce ? 1 : 0, true);
    if (reduce) return;
    clock.current = animate(0, 1, { type: "spring", ...(origin.current ? OPEN : { visualDuration: 0.4, bounce: 0.12 }), onUpdate: (v) => paint(v, true) });
    return () => clock.current?.stop();
    // Once, as it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // The button comes back whatever happens to this screen.
  useEffect(
    () => () => {
      if (origin.current) origin.current.el.style.visibility = "";
    },
    [],
  );
  useEffect(() => {
    if (present) return;
    clock.current?.stop();
    const o = origin.current;
    // Back into the button where it still is on screen, else simply away.
    if (o) {
      const r = o.el.getBoundingClientRect();
      if (r.width > 8 && r.bottom > 0 && r.top < window.innerHeight) o.r = r;
      else origin.current = null;
    }
    const done = () => {
      if (origin.current) origin.current.el.style.visibility = "";
      safeToRemove?.();
    };
    if (reduce) return done();
    clock.current = animate(at.current, 0, {
      type: "spring",
      ...(origin.current ? CLOSE : { visualDuration: 0.3, bounce: 0 }),
      onUpdate: (v) => paint(v, false),
      onComplete: done,
    });
    // Once, as it goes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [present]);

  if (typeof document === "undefined") return null;
  const stop = (e: { stopPropagation: () => void }) => e.stopPropagation();
  return createPortal(
    <div
      ref={ref}
      role="dialog"
      aria-modal
      aria-label={label}
      tabIndex={-1}
      onClick={stop}
      onPointerDown={stop}
      onKeyDown={stop}
      onContextMenu={stop}
      className={cn("fixed inset-0 z-50 overflow-hidden outline-none", !present && "pointer-events-none")}
      style={{ "--qr-bg": 0, "--qr-in": 0 } as CSSProperties}
    >
      {children}
      <div ref={glyph} aria-hidden className="pointer-events-none absolute hidden place-items-center text-foreground">
        <QrCode size={20} strokeWidth={1.8} />
      </div>
    </div>,
    document.body,
  );
}

// The two views. My code is underneath; Scan grows out of its Scan QR pill over it, and goes back into the pill. Opened on
// Scan (New chat), the scanner is the screen and My code comes in over it.
function QrScreen({ first, onClose }: { first: QrTab; onClose: () => void }) {
  const { act } = useApp();
  const [colour, setColour] = useState(() => {
    const kept = readStored(COLOUR_KEY);
    return kept && COLOURS.includes(kept) ? kept : DEFAULT_COLOUR;
  });
  const [night, setNight] = useState(() => {
    return typeof document !== "undefined" && document.documentElement.classList.contains("dark");
  });
  const look = useMemo(() => lookFor(colour, night), [colour, night]);
  const [scan, setScan] = useState<null | { from: DOMRect | null }>(first === "scan" ? { from: null } : null);
  // From the press on Scan until the scanner is back in it: the key's own words wait, so they never stand there twice.
  const [scanning, setScanning] = useState(false);
  const [mine, setMine] = useState(first === "mine");
  // A new colour, or day and night, opens out in a circle from where it was asked for: the backdrop alone, each new one over the
  // last, so the card, the keys and the panel over it never redraw, and any number can be opening at once.
  const [floods, setFloods] = useState<{ id: number; look: Look; at: { x: number; y: number } | null }[]>([]);
  const ids = useRef(0);
  const [ground, setGround] = useState(look);
  const turn = (hex: string, dark: boolean, at: { x: number; y: number } | null) => {
    setColour(hex);
    setNight(dark);
    store(COLOUR_KEY, hex);
    setFloods((f) => [...f, { id: ++ids.current, look: lookFor(hex, dark), at }]);
  };
  const flooded = (id: number) =>
    setFloods((f) => {
      const i = f.findIndex((x) => x.id === id);
      if (i < 0) return f;
      setGround(f[i].look);
      return f.slice(i + 1);
    });
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div aria-hidden className="absolute inset-0" style={{ opacity: "var(--qr-bg, 1)" }}>
        <div className="absolute inset-0" style={{ background: backdrop(ground) }} />
        {floods.map((f) => (
          <Flood key={f.id} look={f.look} at={f.at} onDone={() => flooded(f.id)} />
        ))}
      </div>
      {mine && (
        <MyCode
          look={look}
          colour={colour}
          night={night}
          onColour={(hex, at) => hex !== colour && turn(hex, night, at)}
          onNight={(at) => {
            // The whole app goes with it, once the colours here have covered the screen.
            turn(colour, !night, at);
            window.setTimeout(() => {
              quietThemeNext();
              act({ type: "settings", patch: { theme: night ? "light" : "dark" } });
            }, 420);
          }}
          onScan={(from) => {
            setScan({ from });
            setScanning(true);
          }}
          scanning={scanning}
          onClose={onClose}
        />
      )}
      <AnimatePresence onExitComplete={() => setScanning(false)}>
        {scan && (
          <ScanLayer
            key="scan"
            from={scan.from}
            back={first === "mine"}
            onBack={() => setScan(null)}
            onMine={() => {
              setMine(true);
              setScan(null);
            }}
            onClose={onClose}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// One colour flooding in over the last, in a circle from a point.
function Flood({ look, at, onDone }: { look: Look; at: { x: number; y: number } | null; onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReduceMotion();
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const { x, y } = at ?? { x: innerWidth / 2, y: innerHeight / 2 };
    const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const run = el.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] }, { duration: reduce ? 1 : 620, easing: "cubic-bezier(0.32, 0.72, 0, 1)", fill: "both" });
    run.onfinish = onDone;
    return () => run.cancel();
    // Once, as it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <div ref={ref} className="absolute inset-0 will-change-[clip-path]" style={{ background: backdrop(look), clipPath: "circle(0px)" }} />;
}

// The scanner growing out of the Scan QR pill: the pill's dark glass swells into the screen, its corners easing out, and the
// camera comes up inside; back, it shrinks into the pill again.
function ScanLayer({ from, back, onBack, onMine, onClose }: { from: DOMRect | null; back: boolean; onBack: () => void; onMine: () => void; onClose: () => void }) {
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLDivElement>(null);
  const [present, safeToRemove] = usePresence();
  const reduce = useReduceMotion();
  const at = useRef(0);
  const clock = useRef<{ stop: () => void } | null>(null);
  const paint = (t: number) => {
    at.current = t;
    const el = ref.current;
    if (!el) return;
    if (!from) {
      el.style.opacity = String(Math.min(1, Math.max(0, t)));
      return;
    }
    const W = el.clientWidth;
    const H = el.clientHeight;
    const fill = Math.max(t, 0);
    const edge = lead(fill);
    const minX = mix(from.left, 0, edge);
    const maxX = mix(from.right, W, edge);
    const minY = mix(from.top, 0, edge);
    const maxY = mix(from.bottom, H, fill);
    const cap = Math.max(0, Math.min(maxX - minX, maxY - minY) / 2);
    const round = Math.min(cap, mix(from.height / 2, 0, Math.min(fill, 1)));
    el.style.clipPath = `inset(${minY.toFixed(1)}px ${(W - maxX).toFixed(1)}px ${(H - maxY).toFixed(1)}px ${minX.toFixed(1)}px round ${round.toFixed(1)}px)`;
    el.style.setProperty("--scan-in", smooth(ramp(t, 0.3, 0.8)).toFixed(3));
    if (label.current) {
      label.current.style.opacity = String(1 - smooth(ramp(fill, 0, 0.3)));
      label.current.style.transform = `translate3d(${(maxX - from.right).toFixed(1)}px, ${(minY - from.top).toFixed(1)}px, 0)`;
    }
  };
  useLayoutEffect(() => {
    paint(reduce ? 1 : 0);
    if (reduce) return;
    clock.current = animate(0, 1, { type: "spring", visualDuration: 0.46, bounce: 0.16, onUpdate: paint });
    return () => clock.current?.stop();
    // Once, as it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (present) return;
    clock.current?.stop();
    if (reduce) return void safeToRemove?.();
    clock.current = animate(at.current, 0, { type: "spring", visualDuration: 0.38, bounce: 0.08, onUpdate: paint, onComplete: () => safeToRemove?.() });
    // Once, as it goes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [present]);
  return (
    <div ref={ref} className={cn("absolute inset-0 z-20 bg-black", !present && "pointer-events-none")} style={{ "--scan-in": from ? 0 : 1 } as CSSProperties}>
      <div className="absolute inset-0" style={{ opacity: "var(--scan-in, 1)" }}>
        <ScanCode back={back} onBack={onBack} onMine={onMine} onClose={onClose} />
      </div>
      {from && (
        <div ref={label} aria-hidden className="pointer-events-none absolute flex items-center justify-center gap-2 text-[15px] font-semibold text-white" style={{ left: from.left, top: from.top, width: from.width, height: from.height }}>
          <ScanQrCode size={18} strokeWidth={1.9} /> {t("settings.qr.scanShort")}
        </div>
      )}
    </div>
  );
}

// ----- My code -----

// Every opening shows a new code, there at once: the next one is fetched before it is asked for (while Settings sits idle, and
// again as the screen closes, which ends the one just shown) and waits here unseen. With none ready the card shimmers until one
// comes; a code already shown is never shown again.
type Code = { token: string; deadline: number };
const ready = new Map<string, Code>();
// What is left of a waiting code when it is still worth showing, and when Settings swaps it for a newer one.
const WORTH_MS = 30_000;
const STALE_MS = 45_000;
// The last one shown, kept over a reload: the server gives the same code out again while it runs.
const SEEN_KEY = "parley-qr-seen";
function markSeen(id: string, token: string): void {
  if (ready.get(id)?.token === token) ready.delete(id);
  try {
    localStorage.setItem(SEEN_KEY, token);
  } catch {}
}
const wasSeen = (token: string) => readStored(SEEN_KEY) === token;
const askCode = (fresh: boolean) => answered(() => myContactCode(fresh));
// One fetch at a time: Settings fetching one and the screen asking as it opens share it.
let inflight: Promise<Result<Code>> | null = null;
function fetchCode(id: string, fresh = false): Promise<Result<Code>> {
  inflight ??= askCode(fresh)
    .then((res) => (res.ok && wasSeen(res.token) ? askCode(true) : res))
    .then((res): Result<Code> => {
      if (!res.ok) return res;
      const code = { token: res.token, deadline: Date.now() + (res.expiresAt - res.now) };
      ready.set(id, code);
      return { ok: true, ...code };
    })
    .finally(() => (inflight = null));
  return inflight;
}
// Settings, while it is on screen: keeps an unseen code waiting.
export function warmMyCode(id: string): Promise<unknown> {
  const have = ready.get(id);
  if (have && have.deadline - Date.now() > STALE_MS) return Promise.resolve();
  return fetchCode(id, !!have);
}
// The lasting link (for a saved or shared picture, and Copy link): a code that runs out in two minutes is no use in a photo.
const lasting = new Map<string, string>();

// Where things sit: the card (square, up to 340 across) centred in the room between the top keys and the foot. With the colours
// open it rides up and shrinks into the room above the panel.
type Lay = { side: number; x: number; y: number; img: number; radius: number; panelTop: number; panelH: number; openY: number; openK: number; pillTop: number };
function layout(w: number, h: number, top: number, bottom: number): Lay {
  const pill = 46;
  const below = top + pill;
  const room = bottom - 18 - below - 46;
  const side = Math.floor(Math.max(150, Math.min(340, w - 56, room - 8)));
  const y = Math.floor(below + Math.max(6, (room - side) / 2));
  const panelH = Math.floor(Math.min(440, Math.max(250, h * 0.48)));
  // The panel takes the foot's place: its bottom on the foot's buttons' bottom line.
  const panelTop = bottom + 48 - panelH;
  const openRoom = panelTop - 12 - top;
  const openSide = Math.min(side, Math.max(120, openRoom - 8));
  const openY = Math.floor(top + Math.max(4, (openRoom - openSide) / 2));
  return { side, x: Math.floor((w - side) / 2), y, img: Math.round(side * 0.8), radius: Math.round(side * 0.11), panelTop, panelH, openY, openK: openSide / side, pillTop: top + 4 };
}

function MyCode({ look, colour, night, onColour, onNight, onScan, scanning, onClose }: { look: Look; colour: string; night: boolean; onColour: (hex: string, at: { x: number; y: number } | null) => void; onNight: (at: { x: number; y: number } | null) => void; onScan: (from: DOMRect | null) => void; scanning: boolean; onClose: () => void }) {
  const { state, toast } = useApp();
  const { t, dir, errorText } = useI18n();
  const me = state.me;
  const reduce = useReduceMotion();
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const capsule = useRef<HTMLDivElement>(null);
  const [byNumber, setByNumber] = useState(() => readStored("parley-qr-number") === "1");
  const caption = byNumber && state.me.phone ? state.me.phone : state.me.name;
  const [box, setBox] = useState<{ w: number; h: number; top: number; bottom: number } | null>(null);
  const [code, setCode] = useState<Code | null>(() => {
    const next = ready.get(me.id);
    return next && next.deadline - Date.now() > WORTH_MS ? next : null;
  });
  const [gone, setGone] = useState<{ key: string; shape: QrShape } | null>(null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState<null | DOMRect>(null);
  const fetching = useRef(false);
  const [native] = useState(() => typeof navigator !== "undefined" && typeof navigator.share === "function");

  const url = code ? `${typeof window !== "undefined" ? window.location.origin : ""}/add/${code.token}` : null;
  const shape = useMemo(() => (url ? qrShape(url, { hole: true, disc: true }) : null), [url]);
  const shapeRef = useRef(shape);
  // A new code: the one before it breaks up into dust as the new one comes in.
  const next = async (renew = false) => {
    if (fetching.current) return;
    fetching.current = true;
    const res = await fetchCode(me.id, renew);
    fetching.current = false;
    if (!res.ok) return setProblem(res);
    const fresh = { token: res.token, deadline: res.deadline };
    if (shapeRef.current && !reduce) setGone({ key: fresh.token, shape: shapeRef.current });
    setProblem(null);
    setCode(fresh);
  };
  useEffect(() => {
    shapeRef.current = shape;
  }, [shape]);
  const showing = useRef(code);
  useEffect(() => {
    showing.current = code;
    if (code) markSeen(me.id, code.token);
  }, [code, me.id]);
  const problemRef = useRef(problem);
  useEffect(() => {
    problemRef.current = problem;
  }, [problem]);
  useEffect(() => {
    if (!code) void next(true);
    // Left open past its two minutes, the screen renews its code by itself, a second before the time runs out.
    const id = window.setInterval(() => {
      const c = showing.current;
      if (c && c.deadline - Date.now() <= 1000 && !problemRef.current) void next();
    }, 250);
    return () => {
      window.clearInterval(id);
      // Closed: the one just shown ends, and the next opening's is fetched.
      if (showing.current) void fetchCode(me.id, true);
    };
    // Once, as it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => {
    const measure = () => {
      const el = root.current;
      if (!el) return;
      setBox({ w: el.offsetWidth, h: el.offsetHeight, top: bar.current ? bar.current.offsetHeight : 64, bottom: foot.current ? foot.current.offsetTop : el.offsetHeight - 80 });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (root.current) ro.observe(root.current);
    return () => ro.disconnect();
  }, []);
  const lay = box ? layout(box.w, box.h, box.top, box.bottom) : null;
  const cardCentre = () => {
    const r = card.current?.getBoundingClientRect();
    return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
  };
  const centreOf = (el: Element) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };

  // The lasting link, for a picture, Copy link and Share link.
  const link = async () => {
    const have = lasting.get(me.id);
    if (have) return `${window.location.origin}/add/${have}`;
    const res = await answered(() => myContactLink(false));
    if (!res.ok) {
      toast(errorText(res));
      return null;
    }
    lasting.set(me.id, res.token);
    return `${window.location.origin}/add/${res.token}`;
  };
  const copy = async () => {
    const l = await link();
    if (l) toast((await copyToClipboard(l)) ? t("settings.qr.copied") : t("common.copyFailed"));
  };
  const shareLink = async () => {
    const l = await link();
    if (l) void navigator.share({ title: me.name, text: t("settings.qr.shareText", { name: me.name }), url: l }).catch(() => {});
  };
  const reset = async () => {
    setBusy(true);
    const res = await answered(() => myContactLink(true));
    setBusy(false);
    if (!res.ok) return toast(errorText(res));
    lasting.set(me.id, res.token);
    // The code on screen ended with the reset: the next one takes its place, the old breaking into dust.
    ready.delete(me.id);
    void next();
    toast(t("settings.qr.resetDone"));
  };
  const canShareFiles = useMemo(() => {
    try {
      return typeof navigator !== "undefined" && !!navigator.canShare?.({ files: [new File([""], "x.png", { type: "image/png" })] });
    } catch {
      return false;
    }
  }, []);
  // The picture: the card on its colour, holding the lasting link.
  const picture = async (): Promise<File | null> => {
    const l = await link();
    const s = l ? qrShape(l, { hole: true, disc: true }) : null;
    if (!s) return null;
    const blob = await drawCard(s, look, caption);
    return new File([blob], `parley-${me.handle}.png`, { type: "image/png" });
  };
  const save = async () => {
    setBusy(true);
    try {
      const file = await picture();
      if (!file) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(file);
      a.download = file.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      toast(t("settings.qr.imageSaved"));
    } finally {
      setBusy(false);
    }
  };
  const sharePicture = async () => {
    setBusy(true);
    try {
      const file = await picture();
      if (file) await navigator.share({ files: [file], title: me.name, text: t("settings.qr.shareText", { name: me.name }) }).catch(() => {});
    } finally {
      setBusy(false);
    }
  };
  const items: MenuItem[] = [
    ...(canShareFiles ? [{ key: "picture", label: t("settings.qr.shareImage"), icon: ImageIcon, onSelect: () => void sharePicture() }] : []),
    ...(native ? [{ key: "share", label: t("settings.qr.shareLink"), icon: Share2, onSelect: () => void shareLink() }] : []),
    { key: "copy", label: t("settings.qr.copyLink"), icon: Copy, onSelect: () => void copy() },
    { key: "reset", label: t("settings.qr.reset"), icon: RotateCw, danger: true, divider: true, onSelect: () => setConfirm(true) },
  ];

  const glass: CSSProperties = {
    background: look.glass,
    color: look.glassText,
    boxShadow: "inset 0 0 0 1px rgb(255 255 255 / 0.22), inset 0 1px 0 rgb(255 255 255 / 0.3), 0 8px 24px -12px rgb(0 0 0 / 0.35)",
  };
  const glassClass = "transition-transform duration-200 active:scale-[0.94]";
  const shown = !open;
  const spring = { type: "spring", visualDuration: 0.42, bounce: 0.14 } as const;

  return (
    <div
      ref={root}
      className="absolute inset-0 select-none"
      onClick={(e) => {
        // A tap outside the open colours closes them.
        if (open && !(e.target as HTMLElement).closest("[data-qr-colours]")) setOpen(null);
      }}
    >
      <div ref={bar} className="absolute inset-x-0 top-0 flex h-[calc(env(safe-area-inset-top)+68px)] items-end justify-between px-4 pb-2" style={{ opacity: "var(--qr-in, 1)" }}>
        <button type="button" aria-label={t("common.close")} onClick={onClose} className={cn("grid size-12 place-items-center rounded-full", glassClass)} style={glass}>
          <X size={22} strokeWidth={2} />
        </button>
        <button
          type="button"
          onClick={(e) => onScan(e.currentTarget.getBoundingClientRect())}
          className={cn("flex h-12 items-center gap-2 rounded-full px-[18px] text-[16px] font-semibold", glassClass, scanning && "invisible")}
          style={glass}
        >
          <ScanQrCode size={20} strokeWidth={1.9} aria-hidden /> {t("settings.qr.scanShort")}
        </button>
      </div>

      {lay && (
        <>
          <motion.div
            ref={card}
            data-my-qr
            className="absolute bg-white shadow-[0_30px_60px_-30px_rgb(0_0_0/0.45)]"
            style={{ left: lay.x, top: lay.y, width: lay.side, height: lay.side, borderRadius: lay.radius, transformOrigin: "50% 0%", opacity: "var(--qr-in, 1)" }}
            initial={false}
            animate={open ? { y: lay.openY - lay.y, scale: lay.openK } : { y: 0, scale: 1 }}
            transition={spring}
          >
            <div className="absolute" style={{ left: (lay.side - lay.img) / 2, top: (lay.side - lay.img) / 2, width: lay.img, height: lay.img }}>
              {shape ? (
                <motion.div key={code!.token} className="absolute inset-0" initial={gone ? { opacity: 0, scale: 0.96 } : false} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.45, delay: gone ? 0.25 : 0 }}>
                  <svg viewBox={`0 0 ${shape.size} ${shape.size}`} role="img" aria-label={t("settings.qr.codeLabel", { name: me.name })} className="absolute inset-0 size-full" shapeRendering="geometricPrecision">
                    <path d={shape.path} fill={look.ink} style={{ transition: "fill 0.3s linear" }} />
                  </svg>
                  <motion.img
                    src="/logo-white.svg"
                    alt=""
                    aria-hidden
                    draggable={false}
                    className="absolute top-1/2 left-1/2"
                    style={{ width: ((shape.hole - 1.4) / shape.size) * lay.img * 0.52, x: "-50%", y: "-54%" }}
                    initial={{ scale: 0.3, rotate: -35, opacity: 0 }}
                    animate={{ scale: 1, rotate: 0, opacity: 1 }}
                    transition={{ type: "spring", visualDuration: 0.5, bounce: 0.45, delay: 0.15 }}
                  />
                </motion.div>
              ) : problem ? (
                <p role="alert" className="absolute inset-0 grid place-items-center px-2 text-center text-[13.5px] leading-relaxed text-[#c4352b]">
                  {errorText(problem)}
                </p>
              ) : (
                <div className="absolute inset-0 overflow-hidden rounded-[18px] bg-black/[0.05]">
                  <div className="qr-shimmer absolute inset-0" />
                </div>
              )}
              {gone && <Dust key={gone.key} shape={gone.shape} ink={look.ink} size={lay.img} onDone={() => setGone(null)} />}
            </div>
          </motion.div>
        </>
      )}

      {/* Whose it is, as it is in the picture too: the name, or the number for someone who would rather give that (a press goes
          between them). */}
      {lay && (
        <motion.button
          type="button"
          disabled={!state.me.phone || !!open}
          onClick={() => {
            setByNumber(!byNumber);
            store("parley-qr-number", byNumber ? "0" : "1");
          }}
          className="absolute inset-x-6 truncate text-center text-[21px] leading-tight font-semibold tracking-[-0.015em]"
          style={{ top: lay.y + lay.side + 20, color: sayInk(look) }}
          initial={false}
          animate={{ opacity: open ? 0 : 1 }}
          transition={{ duration: 0.2 }}
          data-qr-caption
        >
          <bdi>{caption}</bdi>
        </motion.button>
      )}

      {/* The foot: Share on one side, Save picture on the other, and in the middle the colours and day or night. */}
      <motion.div
        ref={foot}
        className="absolute inset-x-0 bottom-0 flex items-center justify-between px-4 pb-[max(16px,env(safe-area-inset-bottom))]"
        style={{ opacity: "var(--qr-in, 1)" }}
        initial={false}
        animate={{ opacity: shown ? 1 : 0, y: shown ? 0 : 10 }}
        transition={{ duration: 0.2 }}
      >
        <button
          type="button"
          aria-label={t("common.share")}
          aria-haspopup="menu"
          disabled={busy}
          className={cn("grid size-12 place-items-center rounded-full disabled:opacity-60", glassClass)}
          style={glass}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setMenu({ x: dir === "rtl" ? r.right - 264 : r.left, y: r.top - 8 - 46 * items.length });
          }}
        >
          <Share2 size={21} strokeWidth={1.9} />
        </button>
        <div ref={capsule} className={cn("flex h-12 items-center gap-1 rounded-full px-1.5")} style={glass}>
          <button type="button" aria-label={t("settings.qr.colours")} aria-expanded={!!open} onClick={() => capsule.current && setOpen(capsule.current.getBoundingClientRect())} className="grid size-10 place-items-center rounded-full transition active:scale-[0.9]">
            <Palette size={21} strokeWidth={1.9} />
          </button>
          <button type="button" aria-label={night ? t("settings.qr.light") : t("settings.qr.dark")} onClick={(e) => onNight(centreOf(e.currentTarget))} className="grid size-10 place-items-center rounded-full transition active:scale-[0.9]">
            <DayNight night={night} />
          </button>
        </div>
        <button type="button" aria-label={t("settings.qr.saveImage")} disabled={busy} onClick={() => void save()} className={cn("grid size-12 place-items-center rounded-full disabled:opacity-60", glassClass)} style={glass}>
          <Download size={21} strokeWidth={1.9} />
        </button>
      </motion.div>

      <AnimatePresence>
        {open && lay && box && (
          <ColourPanel
            key="colours"
            from={open}
            root={root.current}
            top={lay.panelTop}
            height={lay.panelH}
            colour={colour}
            look={look}
            onPick={(hex) => onColour(hex, cardCentre())}
          />
        )}
      </AnimatePresence>

      <ActionMenu open={!!menu} onClose={() => setMenu(null)} items={items} anchor={menu} />
      <ConfirmSheet
        state={confirm ? { title: t("settings.qr.resetTitle"), body: t("settings.qr.resetBody"), label: t("settings.qr.resetAction"), danger: true, run: () => void reset() } : null}
        onClose={() => setConfirm(false)}
      />
    </div>
  );
}

// The colours, grown out of the middle button: its glass swells into a panel above the foot, the colours coming up
// inside it as it opens; it shrinks back into the button as it closes. The chosen one is ringed in white.
function ColourPanel({ from, root, top, height, colour, look, onPick }: { from: DOMRect; root: HTMLElement | null; top: number; height: number; colour: string; look: Look; onPick: (hex: string) => void }) {
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const [present, safeToRemove] = usePresence();
  const reduce = useReduceMotion();
  const at = useRef(0);
  const clock = useRef<{ stop: () => void } | null>(null);
  // The button's place inside the panel's own box.
  const rel = () => {
    const box = ref.current?.getBoundingClientRect();
    if (!box) return null;
    return { l: from.left - box.left, r: box.right - from.right, t: from.top - box.top, b: box.bottom - from.bottom, w: box.width, h: box.height };
  };
  const paint = (t: number) => {
    at.current = t;
    const el = ref.current;
    const o = rel();
    if (!el || !o) return;
    const p = Math.max(0, t);
    const e = lead(Math.min(p, 1.2));
    const l = mix(o.l, 0, e);
    const r = mix(o.r, 0, e);
    const tp = mix(o.t, 0, e);
    const b = mix(o.b, 0, p);
    const round = mix(from.height / 2, 42, Math.min(1, p));
    el.style.clipPath = `inset(${tp.toFixed(1)}px ${r.toFixed(1)}px ${b.toFixed(1)}px ${l.toFixed(1)}px round ${round.toFixed(1)}px)`;
    if (grid.current) {
      const c = smooth(ramp(t, 0.25, 0.85));
      grid.current.style.opacity = c.toFixed(3);
      grid.current.style.transform = c < 1 ? `scale(${mix(0.92, 1, c).toFixed(4)})` : "";
    }
  };
  useLayoutEffect(() => {
    // The chosen colour in view.
    const on = grid.current?.querySelector<HTMLElement>("[aria-checked=true]");
    if (on && grid.current) grid.current.scrollTop = Math.max(0, on.offsetTop - grid.current.clientHeight / 2 + on.offsetHeight / 2);
    paint(reduce ? 1 : 0);
    if (reduce) return;
    clock.current = animate(0, 1, { type: "spring", visualDuration: 0.44, bounce: 0.16, onUpdate: paint });
    return () => clock.current?.stop();
    // Once, as it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (present) return;
    clock.current?.stop();
    if (reduce) return void safeToRemove?.();
    clock.current = animate(at.current, 0, { type: "spring", visualDuration: 0.34, bounce: 0, onUpdate: paint, onComplete: () => safeToRemove?.() });
    // Once, as it goes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [present]);
  void root;
  return (
    <div
      ref={ref}
      data-qr-colours
      className={cn("absolute inset-x-[10px] mx-auto max-w-[430px]", !present && "pointer-events-none")}
      style={{ top, height, background: look.glass, boxShadow: "inset 0 0 0 1px rgb(255 255 255 / 0.22), inset 0 1px 0 rgb(255 255 255 / 0.3)" }}
    >
      <div
        ref={grid}
        role="radiogroup"
        aria-label={t("settings.qr.colours")}
        className="no-scrollbar h-full overflow-y-auto overscroll-contain px-[14px] py-[18px] [mask-image:linear-gradient(to_bottom,transparent_0,#000_20px,#000_calc(100%-20px),transparent_100%)]"
      >
        <div className="mx-auto grid max-w-[372px] grid-cols-6 gap-x-[10px] gap-y-[14px]">
          {COLOURS.map((hex) => {
            const on = hex === colour;
            return (
              <button
                key={hex}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={hex}
                onClick={() => onPick(hex)}
                className="relative aspect-square w-full rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)] transition-transform duration-150 active:scale-90"
                style={{ background: SWATCHES[hex] }}
              >
                <span aria-hidden className={cn("absolute inset-[5px] rounded-full border-[2.5px] border-white transition-[opacity,scale] duration-300 ease-[cubic-bezier(0.34,1.4,0.64,1)]", on ? "opacity-100" : "scale-60 opacity-0")} />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// The code breaking into dust: each of its modules lets go as small specks that drift up and to the side and fade, a wave
// running across it from the bottom corner, while the new code comes in under it.
function Dust({ shape, ink, size, onDone }: { shape: QrShape; ink: string; size: number; onDone: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    const c = canvas.current;
    const x = c?.getContext("2d");
    if (!c || !x) return void done.current();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const pad = size * 0.6;
    c.width = Math.round((size + pad * 2) * dpr);
    c.height = Math.round((size + pad * 2) * dpr);
    const cell = size / shape.size;
    type P = { x: number; y: number; vx: number; vy: number; s: number; delay: number; life: number };
    const ps: P[] = [];
    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    for (const [cx, cy] of shape.cells) {
      const wave = (cx + (shape.size - cy)) / (shape.size * 2);
      for (let i = 0; i < 2; i++) {
        ps.push({ x: pad + (cx + rnd(0.1, 0.9)) * cell, y: pad + (cy + rnd(0.1, 0.9)) * cell, vx: rnd(40, 150), vy: rnd(-170, -60), s: cell * rnd(0.35, 0.7), delay: wave * 380 + rnd(0, 120), life: rnd(620, 950) });
      }
    }
    const t0 = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      const t = now - t0;
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.clearRect(0, 0, c.width, c.height);
      x.fillStyle = ink;
      let alive = false;
      for (const p of ps) {
        const k = (t - p.delay) / p.life;
        if (k >= 1) continue;
        alive = true;
        if (k <= 0) {
          x.globalAlpha = 1;
          x.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
          continue;
        }
        const e = 1 - Math.pow(1 - k, 2);
        x.globalAlpha = 1 - k;
        const s = p.s * (1 - k * 0.5);
        x.fillRect(p.x + p.vx * e - s / 2, p.y + p.vy * e - s / 2, s, s);
      }
      if (alive) raf = requestAnimationFrame(frame);
      else done.current();
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // Once, for the code it was given.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const pad = size * 0.6;
  return <canvas ref={canvas} aria-hidden className="pointer-events-none absolute" style={{ left: -pad, top: -pad, width: size + pad * 2, height: size + pad * 2 }} />;
}

// The day-and-night button: a moon by day (to go dark), a sun by night. The moon's bite slides off as it shrinks to the sun's
// core and the rays turn out round it; back again the other way.
function DayNight({ night }: { night: boolean }) {
  const id = useId();
  const spring = { type: "spring", visualDuration: 0.45, bounce: 0.25 } as const;
  return (
    <svg viewBox="0 0 24 24" className="size-[22px]" aria-hidden>
      <mask id={id}>
        <rect width="24" height="24" fill="white" />
        <motion.circle r="6.4" fill="black" initial={false} animate={night ? { cx: 26, cy: -2 } : { cx: 16.8, cy: 7.2 }} transition={spring} />
      </mask>
      <motion.circle cx="12" cy="12" fill="currentColor" mask={`url(#${id})`} initial={false} animate={{ r: night ? 4.4 : 7.6 }} transition={spring} />
      <motion.g
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        style={{ originX: "12px", originY: "12px" }}
        initial={false}
        animate={night ? { opacity: 1, scale: 1, rotate: 0 } : { opacity: 0, scale: 0.4, rotate: -90 }}
        transition={spring}
      >
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
          const rad = (a * Math.PI) / 180;
          return <line key={a} x1={12 + Math.cos(rad) * 7.2} y1={12 + Math.sin(rad) * 7.2} x2={12 + Math.cos(rad) * 9.4} y2={12 + Math.sin(rad) * 9.4} />;
        })}
      </motion.g>
    </svg>
  );
}

// What is written on the colour itself: white, or ink on a light one.
function sayInk(look: Look): string {
  const l = Number(/([\d.]+)%\s*\)$/.exec(look.base)?.[1] ?? 50);
  return l > 62 ? "#1f1d1a" : "#fff";
}

// The picture (Save picture, Share picture): the card on its colour, as the screen shows it, 1080 by 1920, holding the
// lasting link.
async function drawCard(shape: QrShape, look: Look, caption: string): Promise<Blob> {
  const W = 1080;
  const H = 1920;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const x = c.getContext("2d")!;
  // The colour: lighter in the middle, deeper at the edges (an ellipse, as the screen's).
  x.fillStyle = look.deep;
  x.fillRect(0, 0, W, H);
  x.save();
  x.translate(W / 2, H * 0.4);
  x.scale(1.2 * W, 0.75 * H);
  const g = x.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, look.light);
  g.addColorStop(0.45, look.base);
  g.addColorStop(1, look.deep);
  x.fillStyle = g;
  x.fillRect(-1, -1, 2, 2);
  x.restore();
  const side = 800;
  const cx = (W - side) / 2;
  const cy = (H - side) / 2;
  x.save();
  x.shadowColor = "rgb(0 0 0 / 0.25)";
  x.shadowBlur = 80;
  x.shadowOffsetY = 36;
  x.fillStyle = "#fff";
  x.beginPath();
  x.roundRect(cx, cy, side, side, 92);
  x.fill();
  x.restore();
  const img = Math.round(side * 0.8);
  const ix = cx + (side - img) / 2;
  const iy = cy + (side - img) / 2;
  const k = img / shape.size;
  x.save();
  x.setTransform(k, 0, 0, k, ix, iy);
  x.fillStyle = look.ink;
  x.fill(new Path2D(shape.path));
  x.restore();
  const logo = new Image();
  logo.src = "/logo-white.svg";
  await logo.decode().catch(() => {});
  if (logo.naturalWidth) {
    const lw = ((shape.hole - 1.4) / shape.size) * img * 0.52;
    const lh = (lw * logo.naturalHeight) / logo.naturalWidth;
    x.drawImage(logo, W / 2 - lw / 2, iy + img / 2 - lh * 0.54, lw, lh);
  }
  // Whose it is, under the card, as large as fits it.
  if (caption) {
    x.fillStyle = sayInk(look);
    x.textAlign = "center";
    const font = (size: number) => `600 ${size}px ${getComputedStyle(document.body).fontFamily}`;
    let size = 68;
    x.font = font(size);
    while (size > 40 && x.measureText(caption).width > side) x.font = font((size -= 2));
    x.fillText(caption, W / 2, cy + side + 118, side);
  }
  return new Promise((done, fail) => c.toBlob((blob) => (blob ? done(blob) : fail(new Error("no picture"))), "image/png"));
}

// ----- Scan code -----

type Rect = { x: number; y: number; w: number; h: number };
type Seen = { text: string; at: { x: number; y: number }[] | null };

// The frame's resting place: a square a little above the middle, 66 points in from the sides on a phone.
function frameFor(w: number, h: number): Rect {
  const side = Math.round(Math.max(190, Math.min(300, Math.min(w, h * 0.62) - 132)));
  return { x: Math.round((w - side) / 2), y: Math.round((h - side) / 2 - Math.min(40, h * 0.05)), w: side, h: side };
}
const CORNER = 6;
const ARM = 24;
// Round the frame the picture is darkened by half; once a code is caught, by four fifths.
const REST_DARK = 0.5;
const FOCUS_DARK = 0.8;

function ScanCode({ back, onBack, onMine, onClose }: { back: boolean; onBack: () => void; onMine: () => void; onClose: () => void }) {
  const { t, errorText } = useI18n();
  const { sync, toast } = useApp();
  const router = useAppRouter();
  const reduce = useReduceMotion();
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const dim = useRef<SVGPathElement>(null);
  const arms = useRef<(SVGPathElement | null)[]>([]);
  const file = useRef<HTMLInputElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  // starting → live (the camera's picture) → seen (the frame on a code) → result (their card, or what was wrong); off when
  // there is no camera to use.
  const [phase, setPhase] = useState<"starting" | "live" | "seen" | "result" | "off">("starting");
  const [hit, setHit] = useState<{ token: string; card: ContactLinkCard } | null>(null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [opening, setOpening] = useState(false);
  const [reading, setReading] = useState(false);
  const [torch, setTorch] = useState<null | boolean>(null);
  const track = useRef<MediaStreamTrack | null>(null);
  const paused = useRef(false);
  // What's drawn: the frame (and how much of its sides the corners still show, 1 all of them, 0 just the corners) and how dark
  // round it. Written straight to the SVG on each step of a move, not through React.
  const now = useRef({ rect: { x: 0, y: 0, w: 0, h: 0 } as Rect, reveal: 1, dark: REST_DARK });
  const moves = useRef<{ stop: () => void }[]>([]);

  const draw = () => {
    const s = size;
    if (!s) return;
    const { rect: r, reveal, dark } = now.current;
    const c = Math.min(CORNER, r.w / 2, r.h / 2);
    const hole = `M${r.x + c} ${r.y}H${r.x + r.w - c}A${c} ${c} 0 0 1 ${r.x + r.w} ${r.y + c}V${r.y + r.h - c}A${c} ${c} 0 0 1 ${r.x + r.w - c} ${r.y + r.h}H${r.x + c}A${c} ${c} 0 0 1 ${r.x} ${r.y + r.h - c}V${r.y + c}A${c} ${c} 0 0 1 ${r.x + c} ${r.y}Z`;
    dim.current?.setAttribute("d", `M0 0H${s.w}V${s.h}H0Z${hole}`);
    dim.current?.setAttribute("fill-opacity", dark.toFixed(3));
    // Each corner: from the middle of one side, round the corner, to the middle of the next; only the stretch round the
    // corner shows, ARM points each way, as `reveal` falls from the whole line.
    const hw = r.w / 2;
    const hh = r.h / 2;
    const arc = (Math.PI / 2) * c;
    const paths = [
      `M${r.x} ${r.y + hh}V${r.y + c}A${c} ${c} 0 0 1 ${r.x + c} ${r.y}H${r.x + hw}`,
      `M${r.x + hw} ${r.y}H${r.x + r.w - c}A${c} ${c} 0 0 1 ${r.x + r.w} ${r.y + c}V${r.y + hh}`,
      `M${r.x + r.w} ${r.y + hh}V${r.y + r.h - c}A${c} ${c} 0 0 1 ${r.x + r.w - c} ${r.y + r.h}H${r.x + hw}`,
      `M${r.x + hw} ${r.y + r.h}H${r.x + c}A${c} ${c} 0 0 1 ${r.x} ${r.y + r.h - c}V${r.y + hh}`,
    ];
    paths.forEach((d, i) => {
      const el = arms.current[i];
      if (!el) return;
      const first = i % 2 === 0 ? hh - c : hw - c;
      const second = i % 2 === 0 ? hw - c : hh - c;
      const total = first + arc + second;
      const mid = first + arc / 2;
      const half = Math.min(ARM, first, second) + arc / 2;
      const from = (mid - half) * (1 - reveal);
      const to = total - (total - (mid + half)) * (1 - reveal);
      el.setAttribute("d", d);
      el.setAttribute("stroke-dasharray", `${Math.max(0, to - from).toFixed(2)} ${(total * 2).toFixed(2)}`);
      el.setAttribute("stroke-dashoffset", (-from).toFixed(2));
    });
  };
  const drawRef = useRef(draw);
  drawRef.current = draw;

  // A spring from where things are now to `to`.
  const move = (to: Partial<{ rect: Rect; reveal: number; dark: number }>, spring: { visualDuration: number; bounce: number; delay?: number }) => {
    const from = { ...now.current, rect: { ...now.current.rect } };
    const ctl = animate(0, 1, {
      type: "spring",
      visualDuration: reduce ? 0.001 : spring.visualDuration,
      bounce: spring.bounce,
      delay: reduce ? 0 : spring.delay,
      onUpdate: (p) => {
        const l = (a: number, b: number) => a + (b - a) * p;
        if (to.rect) now.current.rect = { x: l(from.rect.x, to.rect.x), y: l(from.rect.y, to.rect.y), w: l(from.rect.w, to.rect.w), h: l(from.rect.h, to.rect.h) };
        if (to.reveal !== undefined) now.current.reveal = l(from.reveal, to.reveal);
        if (to.dark !== undefined) now.current.dark = l(from.dark, to.dark);
        drawRef.current();
      },
    });
    moves.current.push(ctl);
    return ctl;
  };

  useLayoutEffect(() => {
    const measure = () => root.current && setSize({ w: root.current.offsetWidth, h: root.current.offsetHeight });
    measure();
    const ro = new ResizeObserver(measure);
    if (root.current) ro.observe(root.current);
    return () => ro.disconnect();
  }, []);
  const frame = size ? frameFor(size.w, size.h) : null;
  // Opening: the frame grows from four tenths of its size as its corners draw in from whole sides.
  const opened = useRef(false);
  useLayoutEffect(() => {
    if (!frame) return;
    if (!opened.current) {
      opened.current = true;
      const k = 0.4;
      now.current = { rect: { x: frame.x + (frame.w * (1 - k)) / 2, y: frame.y + (frame.h * (1 - k)) / 2, w: frame.w * k, h: frame.h * k }, reveal: 1, dark: REST_DARK };
      draw();
      move({ rect: frame }, { visualDuration: 0.8, bounce: 0, delay: 0.1 });
      move({ reveal: 0 }, { visualDuration: 0.85, bounce: 0.1, delay: 0.15 });
      return;
    }
    if (phase === "live" || phase === "starting" || phase === "off") {
      now.current.rect = frame;
      draw();
    }
    // The frame follows the screen's size; the rest of what it does is in found() and again().
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frame?.x, frame?.y, frame?.w]);
  useEffect(() => () => moves.current.forEach((m) => m.stop()), []);

  // A code read: from the camera the frame springs onto it first and the rest darkens, then it's acted on.
  const found = (seen: Seen, fromCamera: boolean) => {
    paused.current = true;
    if (fromCamera && size && video.current && seen.at?.length) {
      const v = video.current;
      const k = Math.max(size.w / v.videoWidth, size.h / v.videoHeight);
      const ox = (size.w - v.videoWidth * k) / 2;
      const oy = (size.h - v.videoHeight * k) / 2;
      const xs = seen.at.map((p) => p.x * k + ox);
      const ys = seen.at.map((p) => p.y * k + oy);
      const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
      const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
      const side = Math.max(120, Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * 1.18);
      move({ rect: { x: cx - side / 2, y: cy - side / 2, w: side, h: side }, dark: FOCUS_DARK }, { visualDuration: 0.4, bounce: 0.15 });
    } else {
      move({ dark: FOCUS_DARK }, { visualDuration: 0.3, bounce: 0 });
    }
    setPhase("seen");
    window.setTimeout(() => act(seen.text), fromCamera && !reduce ? 520 : 0);
  };
  const act = (text: string) => {
    const path = parleyPath(text);
    if (!path) {
      setProblem(failure("qr.notParley"));
      setPhase("result");
      return;
    }
    const contact = /^\/add\/([A-Za-z0-9_-]{20,64})$/.exec(path);
    if (contact) {
      setReading(true);
      void answered(() => contactCard(contact[1])).then((res) => {
        setReading(false);
        if (!res.ok) setProblem(res);
        else setHit({ token: contact[1], card: res.card });
        setPhase("result");
      });
      return;
    }
    onClose();
    router.push(path);
  };
  const again = () => {
    setHit(null);
    setProblem(null);
    setPhase(track.current ? "live" : "off");
    if (frame) move({ rect: frame, dark: REST_DARK }, { visualDuration: 0.4, bounce: 0.1 });
    paused.current = false;
  };
  // Message: the chat with them, made if it isn't there yet, and on this device before it opens.
  const message = async () => {
    if (!hit) return;
    setOpening(true);
    setProblem(null);
    const res = await answered(() => openContactLink(hit.token));
    if (!res.ok) {
      setOpening(false);
      return setProblem(res);
    }
    await sync().catch(() => {});
    onClose();
    router.push(`/chats/${res.chatId}`);
  };
  const fromPhoto = async (picked: File | undefined) => {
    if (!picked) return;
    setProblem(null);
    setHit(null);
    setReading(true);
    let text: string | null = null;
    try {
      text = await decodeQrImage(picked);
    } catch {
      setReading(false);
      setProblem(failure("qr.photoUnreadable"));
      return setPhase("result");
    }
    setReading(false);
    if (!text) {
      setProblem(failure("qr.noCode"));
      return setPhase("result");
    }
    found({ text, at: null }, false);
  };

  // The camera, and reading it: the browser's own reader where it has one (with the code's corners), else jsQR on frames.
  const foundRef = useRef(found);
  foundRef.current = found;
  useEffect(() => {
    let stream: MediaStream | null = null;
    let timer: number | undefined;
    let stopped = false;
    const canvas = document.createElement("canvas");
    const stop = () => {
      stopped = true;
      window.clearTimeout(timer);
      stream?.getTracks().forEach((x) => x.stop());
      track.current = null;
    };
    void (async () => {
      if (!(await ensureDevice("camera"))) {
        if (!stopped) setPhase("off");
        return;
      }
      if (stopped) return;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      } catch (err) {
        if (!stopped) {
          setPhase("off");
          if (!blockedBy(err, "camera")) setProblem(failure("qr.cameraUnavailable"));
        }
        return;
      }
      if (stopped) return stop();
      const el = video.current;
      if (!el) return stop();
      el.srcObject = stream;
      await el.play().catch(() => {});
      const tr = stream.getVideoTracks()[0] ?? null;
      track.current = tr;
      const caps = (tr?.getCapabilities?.() ?? {}) as { torch?: boolean };
      if (caps.torch) setTorch(false);
      setPhase((p) => (p === "starting" ? "live" : p));
      type Detector = { detect: (s: CanvasImageSource) => Promise<{ rawValue: string; cornerPoints?: { x: number; y: number }[] }[]> };
      const BD = (window as unknown as { BarcodeDetector?: { new (o: { formats: string[] }): Detector; getSupportedFormats?: () => Promise<string[]> } }).BarcodeDetector;
      let detector: Detector | null = null;
      try {
        if (BD && ((await BD.getSupportedFormats?.()) ?? []).includes("qr_code")) detector = new BD({ formats: ["qr_code"] });
      } catch {}
      const jsQR = detector ? null : (await import("jsqr")).default;
      const scan = async () => {
        if (stopped) return;
        let seen: Seen | null = null;
        if (!paused.current && el.videoWidth > 0) {
          if (detector) {
            const r = (await detector.detect(el).catch(() => []))[0];
            if (r?.rawValue) seen = { text: r.rawValue, at: r.cornerPoints ?? null };
          } else if (jsQR) {
            const w = el.videoWidth;
            const h = el.videoHeight;
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext("2d", { willReadFrequently: true });
            if (ctx) {
              ctx.drawImage(el, 0, 0, w, h);
              const r = jsQR(ctx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: "attemptBoth" });
              if (r?.data) seen = { text: r.data, at: [r.location.topLeftCorner, r.location.topRightCorner, r.location.bottomRightCorner, r.location.bottomLeftCorner] };
            }
          }
        }
        if (stopped) return;
        if (seen && !paused.current) foundRef.current(seen, true);
        timer = window.setTimeout(() => void scan(), 200);
      };
      void scan();
    })();
    return stop;
  }, []);
  const flip = async () => {
    const tr = track.current;
    if (!tr || torch === null) return;
    const next = !torch;
    await tr.applyConstraints({ advanced: [{ torch: next } as MediaTrackConstraintSet] }).then(
      () => setTorch(next),
      () => {},
    );
  };

  const who = hit?.card.user;
  const first = who?.name.split(" ")[0] ?? "";
  const why =
    hit?.card.state === "self"
      ? t("chats.contactLink.self")
      : hit?.card.state === "youBlocked"
        ? t("errors.contacts.youBlocked")
        : hit?.card.state === "unreachable"
          ? t("errors.contacts.unreachable")
          : hit?.card.state === "refused"
            ? t("errors.contacts.messagesRefused", { name: first })
            : null;
  const controls = phase === "live" || phase === "starting" || phase === "off";
  const glass = "bg-white/[0.14] text-white backdrop-blur-xl backdrop-saturate-150 hover:bg-white/[0.2]";

  return (
    <div ref={root} className="absolute inset-0 overflow-hidden bg-black text-white" style={{ opacity: "var(--qr-bg, 1)" }}>
      <video ref={video} playsInline muted aria-label={t("calls.device.cameraView")} className="absolute inset-0 size-full object-cover" />
      <svg aria-hidden className="pointer-events-none absolute inset-0 size-full">
        <path ref={dim} fill="#000" fillRule="evenodd" />
        {[0, 1, 2, 3].map((i) => (
          <path
            key={i}
            ref={(el) => {
              arms.current[i] = el;
            }}
            fill="none"
            stroke="#fff"
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
      </svg>

      {/* The bar: back to My code (or close), and My code from New chat. */}
      <div className="absolute inset-x-0 top-0 flex h-[calc(env(safe-area-inset-top)+68px)] items-end justify-between px-4 pb-2">
        <button type="button" aria-label={back ? t("common.back") : t("common.close")} onClick={back ? onBack : onClose} className={cn("grid size-12 place-items-center rounded-full transition active:scale-[0.92]", glass)}>
          {back ? <ChevronLeft size={24} strokeWidth={2} className="rtl:-scale-x-100" /> : <X size={21} strokeWidth={2} />}
        </button>
        {!back && (
          <button type="button" onClick={onMine} className={cn("flex h-12 items-center gap-2 rounded-full px-[18px] text-[16px] font-semibold transition active:scale-[0.96]", glass)}>
            <QrCode size={18} strokeWidth={1.9} aria-hidden /> {t("settings.qr.mine")}
          </button>
        )}
      </div>

      {frame && (
        <motion.div className="pointer-events-none absolute inset-x-0 px-8 text-center" style={{ bottom: size!.h - frame.y + 34 }} animate={{ opacity: controls ? 1 : 0 }} transition={{ duration: 0.2 }}>
          <h2 className="text-[22px] leading-tight font-semibold tracking-[-0.01em]">{t("settings.qr.scanTitle")}</h2>
          <p className="mx-auto mt-2 max-w-[300px] text-[15px] leading-snug text-white/80" role="status">
            {phase === "starting" ? t("calls.device.startingCamera") : t("settings.qr.pointCamera")}
          </p>
        </motion.div>
      )}
      {frame && phase === "off" && problem && (
        <p role="alert" className="absolute grid place-items-center px-6 text-center text-[15px] leading-relaxed text-white/90" style={{ left: frame.x, top: frame.y, width: frame.w, height: frame.h }}>
          {errorText(problem)}
        </p>
      )}
      {frame && (
        <motion.div className="absolute inset-x-0 flex justify-center gap-7" style={{ top: Math.min(frame.y + frame.h + 44, size!.h - 56 - 28) }} animate={{ opacity: controls ? 1 : 0, y: controls ? 0 : 12 }} transition={{ duration: 0.22 }}>
          <button type="button" aria-label={t("settings.qr.fromPhoto")} disabled={reading || !controls} onClick={() => file.current?.click()} className={cn("grid size-14 place-items-center rounded-full transition active:scale-[0.92]", glass)}>
            <ImageIcon size={23} strokeWidth={1.8} />
          </button>
          {/* The flashlight is always there; a camera without one says so when it's pressed. */}
          <button
            type="button"
            aria-label={torch ? t("settings.qr.torchOff") : t("settings.qr.torchOn")}
            aria-pressed={!!torch}
            disabled={!controls}
            onClick={() => (torch === null ? toast(t("settings.qr.noTorch")) : void flip())}
            className={cn("grid size-14 place-items-center rounded-full transition-[transform,background-color,color] duration-200 active:scale-[0.92]", torch ? "bg-white text-black" : glass, torch === null && "opacity-70")}
          >
            {torch ? <FlashlightOff size={23} strokeWidth={1.8} /> : <Flashlight size={23} strokeWidth={1.8} />}
          </button>
        </motion.div>
      )}
      <input
        ref={file}
        type="file"
        accept="image/*"
        hidden
        data-qr-photo
        onChange={(e) => {
          const picked = e.target.files?.[0];
          e.target.value = "";
          void fromPhoto(picked);
        }}
      />

      {/* What was read: their card, or what was wrong, rising from the bottom. */}
      <AnimatePresence>
        {phase === "result" && (
          <motion.div
            key="result"
            className="absolute inset-x-0 bottom-0 flex justify-center p-3 pb-[max(12px,env(safe-area-inset-bottom))] text-foreground"
            initial={{ y: "105%" }}
            animate={{ y: 0 }}
            exit={{ y: "105%" }}
            transition={{ type: "spring", visualDuration: 0.42, bounce: 0.12 }}
          >
            {hit && who ? (
              <div data-scanned-card className="glass-strong flex w-full max-w-[420px] flex-col items-center rounded-[32px] px-6 pt-7 pb-4 text-center">
                <Avatar name={who.name} hue={who.hue} photo={who.photo} size={84} />
                <p className="mt-4 max-w-full text-[22px] leading-tight font-bold tracking-[-0.02em] [overflow-wrap:anywhere]" dir="auto">
                  {who.name}
                </p>
                <p className="mt-1 text-[14px] text-muted-foreground">
                  <bdi dir="ltr">@{who.handle}</bdi>
                </p>
                {who.about && (
                  <p className="mt-3 max-w-full text-[14.5px] leading-relaxed text-foreground/85 [overflow-wrap:anywhere]" dir="auto">
                    {who.about}
                  </p>
                )}
                {why && <p className="mt-3.5 text-[14px] leading-relaxed text-muted-foreground">{why}</p>}
                {problem && (
                  <p role="alert" className="mt-3 text-[14px] leading-relaxed text-(--danger)">
                    {errorText(problem)}
                  </p>
                )}
                {hit.card.state === "open" && (
                  <Button className="mt-6 h-[50px] w-full text-[16px]" disabled={opening} onClick={() => void message()}>
                    <MessageCircle size={18} aria-hidden /> {opening ? t("chats.contactLink.opening") : t("chats.contactLink.message")}
                  </Button>
                )}
                <Button variant="ghost" className="mt-1.5 h-[46px] w-full" disabled={opening} onClick={again}>
                  {t("settings.qr.scanAgain")}
                </Button>
              </div>
            ) : (
              <div className="glass-strong flex w-full max-w-[420px] flex-col items-center rounded-[32px] px-6 pt-6 pb-4 text-center">
                <span className="grid size-14 place-items-center rounded-full glass-tile">
                  <ScanQrCode size={26} strokeWidth={1.6} aria-hidden />
                </span>
                <p role="alert" className="mt-4 text-[16px] leading-relaxed font-medium">
                  {problem ? errorText(problem) : null}
                </p>
                <Button variant="glass" className="mt-5 h-[48px] w-full" onClick={again}>
                  {t("settings.qr.scanAgain")}
                </Button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      {reading && <div aria-hidden className="pointer-events-none absolute inset-0 animate-pulse bg-white/[0.04]" />}
    </div>
  );
}
