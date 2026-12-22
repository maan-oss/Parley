"use client";

import { BellOff, CalendarClock } from "lucide-react";
import { ViewOnceIcon } from "./ui";

// Message effects, after Telegram's: hold Send (or right-click it) and pick one, and the message goes out with it. It
// plays once over the chat as the message lands, on both sides, and its small mark by the time plays it again. Every
// effect is drawn here from plain shapes on one canvas laid over the page for two or three seconds, then removed.

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { EFFECTS, type EffectName } from "@/lib/effects";
import type { Key } from "@/lib/i18n";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { useT } from "./i18n";
import { useReduceMotion } from "./ui";

export const EFFECT_LABEL: Record<EffectName, Key> = {
  confetti: "thread.effects.confetti",
  hearts: "thread.effects.hearts",
  fireworks: "thread.effects.fireworks",
  stars: "thread.effects.stars",
  balloons: "thread.effects.balloons",
  snow: "thread.effects.snow",
};

// ----- The marks -----

// Each effect's own small picture, in its colours, on nothing: no tile behind it.
export function EffectGlyph({ name, size = 24, className }: { name: EffectName; size?: number; className?: string }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", className, "aria-hidden": true as const };
  switch (name) {
    case "confetti":
      return (
        <svg {...common}>
          <rect x="3" y="6" width="4" height="7" rx="1" transform="rotate(-24 5 9.5)" fill="#ff6b5e" />
          <rect x="10" y="3" width="4" height="7" rx="1" transform="rotate(18 12 6.5)" fill="#ffc53d" />
          <rect x="16" y="8" width="4" height="7" rx="1" transform="rotate(-12 18 11.5)" fill="#3fb7ff" />
          <rect x="7" y="14" width="4" height="7" rx="1" transform="rotate(30 9 17.5)" fill="#7a6cff" />
          <rect x="14" y="15" width="4" height="6" rx="1" transform="rotate(-36 16 18)" fill="#34c27a" />
        </svg>
      );
    case "hearts":
      return (
        <svg {...common}>
          <path d="M12 20.5s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.8a4.2 4.2 0 0 1 7.5 2.7c0 5.4-7.5 10-7.5 10Z" fill="#f2486b" />
          <path d="M8.2 9.3a2 2 0 0 1 2.2-1.1" stroke="#fff" strokeOpacity=".55" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "fireworks":
      return (
        <svg {...common} fill="none" strokeLinecap="round">
          {Array.from({ length: 10 }, (_, i) => {
            const a = (i / 10) * Math.PI * 2;
            const c = i % 2 ? "#ffb02e" : "#ff5f8f";
            return <line key={i} x1={12 + Math.cos(a) * 3.4} y1={12 + Math.sin(a) * 3.4} x2={12 + Math.cos(a) * 9} y2={12 + Math.sin(a) * 9} stroke={c} strokeWidth="1.9" />;
          })}
          <circle cx="12" cy="12" r="1.7" fill="#ffd25e" />
        </svg>
      );
    case "stars":
      return (
        <svg {...common}>
          <path d="M11 2.5c.6 4.4 2.6 6.4 7 7-4.4.6-6.4 2.6-7 7-.6-4.4-2.6-6.4-7-7 4.4-.6 6.4-2.6 7-7Z" fill="#ffbf1f" />
          <path d="M18.5 14c.3 2 1.2 2.9 3.2 3.2-2 .3-2.9 1.2-3.2 3.2-.3-2-1.2-2.9-3.2-3.2 2-.3 2.9-1.2 3.2-3.2Z" fill="#ffd76a" />
        </svg>
      );
    case "balloons":
      return (
        <svg {...common} fill="none">
          <path d="M9.5 15.5c.6 2.2-.9 3.4-.2 6" stroke="#9a8f84" strokeWidth="1.1" strokeLinecap="round" />
          <ellipse cx="9.5" cy="9" rx="5" ry="6" fill="#ff5d6c" />
          <path d="M8.7 15h1.6l-.8 1.2Z" fill="#ff5d6c" />
          <path d="M16 17c.4 1.6-.6 2.4 0 4.5" stroke="#9a8f84" strokeWidth="1.1" strokeLinecap="round" />
          <ellipse cx="16" cy="12" rx="3.8" ry="4.6" fill="#4aa8ff" />
          <path d="M7.4 6.2a2.6 2.6 0 0 1 2-1.4" stroke="#fff" strokeOpacity=".6" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case "snow":
      return (
        <svg {...common} fill="none" stroke="#5aa9ee" strokeWidth="1.7" strokeLinecap="round">
          {[0, 60, 120].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 12 12)`}>
              <line x1="12" y1="3" x2="12" y2="21" />
              <path d="M9.6 5.2 12 7.4l2.4-2.2M9.6 18.8 12 16.6l2.4 2.2" />
            </g>
          ))}
        </svg>
      );
  }
}

// ----- Playing one -----

type Particle = { x: number; y: number; vx: number; vy: number; r: number; spin: number; rot: number; size: number; colour: string; born: number; life: number; kind: number; px: number; py: number; sway: number };

const CONFETTI = ["#ff6b5e", "#ffc53d", "#3fb7ff", "#7a6cff", "#34c27a", "#ff8fc8", "#ffffff"];
const HEARTS = ["#f2486b", "#ff6f8e", "#e0335d", "#ff97ad"];
const SPARKS = ["#ffd25e", "#ff8a3d", "#ff5f8f", "#8fd3ff", "#b79dff", "#ffffff"];
const GOLD = ["#ffbf1f", "#ffd76a", "#fff1b8", "#ffffff"];
const BALLOONS = ["#ff5d6c", "#4aa8ff", "#ffc53d", "#7a6cff", "#34c27a", "#ff8fc8"];

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];

function heartPath(c: CanvasRenderingContext2D, s: number) {
  c.beginPath();
  c.moveTo(0, s * 0.35);
  c.bezierCurveTo(-s * 1.1, -s * 0.25, -s * 0.55, -s * 1.05, 0, -s * 0.45);
  c.bezierCurveTo(s * 0.55, -s * 1.05, s * 1.1, -s * 0.25, 0, s * 0.35);
  c.closePath();
}
function sparklePath(c: CanvasRenderingContext2D, s: number) {
  c.beginPath();
  c.moveTo(0, -s);
  c.quadraticCurveTo(s * 0.12, -s * 0.12, s, 0);
  c.quadraticCurveTo(s * 0.12, s * 0.12, 0, s);
  c.quadraticCurveTo(-s * 0.12, s * 0.12, -s, 0);
  c.quadraticCurveTo(-s * 0.12, -s * 0.12, 0, -s);
  c.closePath();
}

let running = 0;

// Plays an effect from a bubble's box, over everything, and takes itself away when it is done. With reduced motion, the
// bubble only glows once.
export function playEffect(name: EffectName, from: DOMRect, reduce = false) {
  if (typeof document === "undefined") return;
  if (reduce) {
    const bubble = document.elementFromPoint(from.left + from.width / 2, from.top + from.height / 2)?.closest<HTMLElement>("[data-bubble]");
    bubble?.animate([{ filter: "brightness(1)" }, { filter: "brightness(1.18)" }, { filter: "brightness(1)" }], { duration: 700, easing: "ease-out" });
    return;
  }
  // Two at once at most: a burst of effect messages doesn't pile canvases up.
  if (running >= 2) return;
  running++;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = window.innerWidth;
  const H = window.innerHeight;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  canvas.setAttribute("aria-hidden", "true");
  canvas.dataset.effect = name;
  Object.assign(canvas.style, { position: "fixed", inset: "0", width: `${W}px`, height: `${H}px`, pointerEvents: "none", zIndex: "80" });
  document.body.appendChild(canvas);
  const c = canvas.getContext("2d");
  if (!c) {
    canvas.remove();
    running--;
    return;
  }
  c.scale(dpr, dpr);
  const cx = from.left + from.width / 2;
  const top = from.top;
  const mid = from.top + from.height / 2;
  const ps: Particle[] = [];
  const add = (p: Partial<Particle> & { x: number; y: number }) => ps.push({ vx: 0, vy: 0, r: 0, spin: 0, rot: 0, size: 6, colour: "#fff", born: 0, life: 2, kind: 0, px: p.x, py: p.y, sway: Math.random() * 6.28, ...p });

  let length = 2.6;
  if (name === "confetti") {
    for (let i = 0; i < 110; i++) {
      const a = -Math.PI / 2 + rand(-0.95, 0.95);
      const v = rand(520, 1150);
      add({ x: cx + rand(-from.width / 3, from.width / 3), y: top + 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v, rot: rand(0, 6.28), spin: rand(-12, 12), size: rand(5, 9), colour: pick(CONFETTI), born: rand(0, 0.12), life: rand(1.9, 2.6), kind: Math.random() < 0.25 ? 1 : 0 });
    }
  } else if (name === "hearts") {
    for (let i = 0; i < 30; i++) {
      add({ x: cx + rand(-from.width / 2, from.width / 2), y: mid, vx: rand(-60, 60), vy: rand(-340, -170), size: rand(8, 17), colour: pick(HEARTS), born: rand(0, 0.7), life: rand(1.5, 2.2), rot: rand(-0.3, 0.3) });
    }
  } else if (name === "fireworks") {
    const bursts = [0, 0.32, 0.62];
    for (const [n, at] of bursts.entries()) {
      const bx = Math.min(W - 40, Math.max(40, cx + rand(-110, 110)));
      const by = Math.max(70, top - rand(90, 230) + n * 20);
      const colourA = pick(SPARKS);
      const colourB = pick(SPARKS);
      const count = 46;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + rand(-0.05, 0.05);
        const v = rand(170, 330);
        add({ x: bx, y: by, vx: Math.cos(a) * v, vy: Math.sin(a) * v, size: rand(1.6, 2.6), colour: i % 2 ? colourA : colourB, born: at, life: rand(1, 1.45), kind: 1 });
      }
      // The flash at the centre.
      add({ x: bx, y: by, size: 26, colour: "#fff6d6", born: at, life: 0.28, kind: 2 });
    }
    length = 2.3;
  } else if (name === "stars") {
    for (let i = 0; i < 38; i++) {
      const a = rand(0, Math.PI * 2);
      const v = rand(140, 420);
      add({ x: cx, y: mid, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, size: rand(4, 10), colour: pick(GOLD), born: rand(0, 0.15), life: rand(1.1, 1.8), sway: rand(0, 6.28) });
    }
    length = 2.1;
  } else if (name === "balloons") {
    for (let i = 0; i < 10; i++) {
      add({ x: Math.min(W - 30, Math.max(30, cx + rand(-150, 150))), y: Math.min(H + 60, mid + rand(80, 220)), vy: rand(-260, -180), size: rand(17, 25), colour: pick(BALLOONS), born: rand(0, 0.6), life: 3.4 });
    }
    length = 4.1;
  } else {
    for (let i = 0; i < 80; i++) {
      add({ x: rand(0, W), y: rand(-60, -6), vy: rand(70, 150), size: rand(1.8, 4.2), colour: "#ffffff", born: rand(0, 1.2), life: 3, sway: rand(0, 6.28), kind: Math.random() < 0.3 ? 1 : 0 });
    }
    length = 4.3;
  }

  const start = performance.now();
  let last = start;
  const frame = (now: number) => {
    const t = (now - start) / 1000;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    c.clearRect(0, 0, W, H);
    for (const p of ps) {
      const age = t - p.born;
      if (age < 0 || age > p.life) continue;
      const k = age / p.life;
      p.px = p.x;
      p.py = p.y;
      if (name === "confetti") {
        p.vx *= Math.pow(0.18, dt);
        p.vy = p.vy * Math.pow(0.35, dt) + 1500 * dt;
        p.x += p.vx * dt + Math.sin(age * 5 + p.sway) * 18 * dt;
        p.y += p.vy * dt;
        p.rot += p.spin * dt;
        c.save();
        c.globalAlpha = k > 0.75 ? 1 - (k - 0.75) / 0.25 : 1;
        c.translate(p.x, p.y);
        c.rotate(p.rot);
        c.scale(1, Math.cos(age * 9 + p.sway));
        c.fillStyle = p.colour;
        if (p.kind === 1) {
          c.beginPath();
          c.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
          c.fill();
        } else c.fillRect(-p.size / 2, -p.size * 0.32, p.size, p.size * 0.64);
        c.restore();
      } else if (name === "hearts") {
        p.vy += -40 * dt;
        p.x += (p.vx + Math.sin(age * 3.2 + p.sway) * 40) * dt;
        p.y += p.vy * dt;
        const grow = Math.min(1, age / 0.22);
        const pop = grow < 1 ? 1 - Math.pow(1 - grow, 3) * 1 + Math.sin(grow * Math.PI) * 0.25 : 1;
        c.save();
        c.globalAlpha = k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1;
        c.translate(p.x, p.y);
        c.rotate(p.rot + Math.sin(age * 2.6 + p.sway) * 0.18);
        c.scale(pop, pop);
        heartPath(c, p.size);
        c.fillStyle = p.colour;
        c.fill();
        c.restore();
      } else if (name === "fireworks") {
        if (p.kind === 2) {
          c.save();
          c.globalAlpha = 1 - k;
          const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * (0.6 + k));
          g.addColorStop(0, p.colour);
          g.addColorStop(1, "rgba(255,246,214,0)");
          c.fillStyle = g;
          c.beginPath();
          c.arc(p.x, p.y, p.size * (0.6 + k), 0, Math.PI * 2);
          c.fill();
          c.restore();
          continue;
        }
        p.vx *= Math.pow(0.12, dt);
        p.vy = p.vy * Math.pow(0.12, dt) + 260 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        c.save();
        c.globalAlpha = (k > 0.55 ? 1 - (k - 0.55) / 0.45 : 1) * (0.75 + 0.25 * Math.sin(age * 40 + p.sway));
        c.strokeStyle = p.colour;
        c.lineWidth = p.size;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(p.px - p.vx * 0.045, p.py - p.vy * 0.045);
        c.lineTo(p.x, p.y);
        c.stroke();
        c.restore();
      } else if (name === "stars") {
        p.vx *= Math.pow(0.2, dt);
        p.vy = p.vy * Math.pow(0.2, dt) + 120 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const tw = 0.7 + 0.3 * Math.sin(age * 14 + p.sway);
        const grow = Math.min(1, age / 0.18);
        c.save();
        c.globalAlpha = k > 0.55 ? 1 - (k - 0.55) / 0.45 : 1;
        c.translate(p.x, p.y);
        c.rotate(age * 1.5 + p.sway);
        c.scale(grow * tw, grow * tw);
        sparklePath(c, p.size);
        c.fillStyle = p.colour;
        c.shadowColor = "rgba(255,200,60,0.65)";
        c.shadowBlur = 8;
        c.fill();
        c.restore();
      } else if (name === "balloons") {
        p.y += p.vy * dt;
        p.x += Math.sin(age * 1.7 + p.sway) * 22 * dt;
        const s = p.size;
        c.save();
        c.globalAlpha = Math.min(1, age / 0.25) * (k > 0.8 ? 1 - (k - 0.8) / 0.2 : 1);
        c.translate(p.x, p.y);
        c.rotate(Math.sin(age * 1.7 + p.sway) * 0.09);
        // The string, then the balloon, its knot and a shine.
        c.strokeStyle = "rgba(120,110,100,0.7)";
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(0, s * 1.2);
        c.bezierCurveTo(s * 0.35, s * 1.7, -s * 0.35, s * 2.2, s * 0.1, s * 2.9);
        c.stroke();
        const g = c.createRadialGradient(-s * 0.35, -s * 0.45, s * 0.1, 0, 0, s * 1.25);
        g.addColorStop(0, "rgba(255,255,255,0.55)");
        g.addColorStop(0.25, p.colour);
        g.addColorStop(1, p.colour);
        c.fillStyle = g;
        c.beginPath();
        c.ellipse(0, 0, s * 0.85, s * 1.08, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = p.colour;
        c.beginPath();
        c.moveTo(-s * 0.14, s * 1.2);
        c.lineTo(s * 0.14, s * 1.2);
        c.lineTo(0, s * 1.04);
        c.closePath();
        c.fill();
        c.restore();
      } else {
        p.y += p.vy * dt;
        p.x += Math.sin(age * 1.3 + p.sway) * 26 * dt;
        c.save();
        c.globalAlpha = 0.9 * Math.min(1, age / 0.4) * (k > 0.75 ? 1 - (k - 0.75) / 0.25 : 1);
        c.fillStyle = p.colour;
        c.strokeStyle = p.colour;
        c.shadowColor = "rgba(90,140,200,0.55)";
        c.shadowBlur = 3;
        if (p.kind === 1) {
          c.translate(p.x, p.y);
          c.rotate(age * 0.8 + p.sway);
          c.lineWidth = 1.1;
          c.lineCap = "round";
          for (let a = 0; a < 3; a++) {
            c.rotate(Math.PI / 3);
            c.beginPath();
            c.moveTo(-p.size * 1.5, 0);
            c.lineTo(p.size * 1.5, 0);
            c.stroke();
          }
        } else {
          c.beginPath();
          c.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          c.fill();
        }
        c.restore();
      }
    }
    if (t < length) requestAnimationFrame(frame);
    else {
      canvas.remove();
      running--;
    }
  };
  requestAnimationFrame(frame);
}

// Plays a message's effect from its bubble, when the bubble is on screen.
export function playMessageEffect(messageId: string, name: EffectName, reduce: boolean): boolean {
  const bubble = document.querySelector<HTMLElement>(`[data-message="${CSS.escape(messageId)}"]`);
  if (!bubble) return false;
  const r = bubble.getBoundingClientRect();
  if (r.bottom < 0 || r.top > window.innerHeight || r.width === 0) return false;
  playEffect(name, r, reduce);
  return true;
}

// ----- Picking one -----

// The panel held Send opens: the effects in a row on glass above the button, growing out of it. A tap sends the message
// with that effect.
// Held, Send opens these over itself, and the same hold picks one: slide up to it and let go (or let go at once and tap). Quietly,
// once, or later, as a short menu by the button; the effects in a row above it.
export function SendEffects({ anchor, who, onPick, onSilent, onViewOnce, onSchedule, onClose }: { anchor: DOMRect | null; who?: string; onPick: (name: EffectName) => void; onSilent?: () => void; onViewOnce?: () => void; onSchedule?: () => void; onClose: () => void }) {
  const t = useT();
  const reduce = useReduceMotion();
  const panel = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  useLayoutEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!anchor) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const onDown = (e: PointerEvent) => {
      if (!panel.current?.contains(e.target as Node)) onClose();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown, true);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown, true);
    };
  }, [anchor, onClose]);
  useEffect(() => {
    if (anchor) panel.current?.querySelector<HTMLButtonElement>("button")?.focus({ preventScroll: true });
  }, [anchor]);
  // The finger that held Send, still down: what it slides over lights up, and letting go there picks it.
  const [over, setOver] = useState<string | null>(null);
  useEffect(() => {
    if (!anchor) return;
    let at: HTMLElement | null = null;
    let live = true;
    const find = (e: PointerEvent) => document.elementsFromPoint(e.clientX, e.clientY).map((el) => (el as HTMLElement).closest<HTMLElement>("[data-fx-pick]")).find(Boolean) ?? null;
    const move = (e: PointerEvent) => {
      if (!live || (e.pointerType === "mouse" && !e.buttons)) return;
      const el = find(e);
      if (el === at) return;
      at = el;
      if (el) haptic("selection");
      setOver(el?.dataset.fxPick ?? null);
    };
    const up = () => {
      if (!live) return;
      live = false;
      setOver(null);
      if (at) at.click();
    };
    window.addEventListener("pointermove", move, true);
    window.addEventListener("pointerup", up, true);
    window.addEventListener("pointercancel", up, true);
    return () => {
      window.removeEventListener("pointermove", move, true);
      window.removeEventListener("pointerup", up, true);
      window.removeEventListener("pointercancel", up, true);
    };
  }, [anchor]);
  if (!mounted) return null;
  const vw = typeof window !== "undefined" ? window.innerWidth : 400;
  const hour = new Date().getHours();
  const late = hour >= 22 || hour < 7;
  const rows = [
    { key: "silent", icon: <BellOff size={20} strokeWidth={1.9} aria-hidden />, label: t("thread.send.silent"), sub: who ? t(late ? "thread.send.silentLate" : "thread.send.silentSub", { name: who }) : null, run: onSilent, hook: { "data-send-silent": "" } },
    { key: "once", icon: <ViewOnceIcon size={20} />, label: t("thread.send.viewOnce"), sub: t("thread.send.viewOnceSub"), run: onViewOnce, hook: { "data-send-view-once": "" } },
    { key: "later", icon: <CalendarClock size={20} strokeWidth={1.9} aria-hidden />, label: t("thread.schedule.title"), sub: null, run: onSchedule, hook: { "data-send-later": "" } },
  ].filter((r) => r.run);
  const width = Math.min(vw - 16, 300);
  const right = anchor ? Math.max(8, vw - anchor.right - 4) : 8;
  const bottom = anchor ? window.innerHeight - anchor.top + 10 : 0;
  const originX = anchor ? width - (vw - right - (anchor.left + anchor.width / 2)) : width;
  return createPortal(
    <AnimatePresence>
      {anchor && (
        <motion.div
          key="effects"
          ref={panel}
          role="dialog"
          aria-label={t("thread.effects.title")}
          data-send-effects
          initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.4, filter: "blur(6px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.6, filter: "blur(4px)", transition: { duration: 0.18 } }}
          transition={{ type: "spring", duration: 0.42, bounce: 0.24 }}
          style={{ position: "fixed", right, bottom, width, transformOrigin: `${originX}px 100%`, zIndex: 70 }}
          className="flex flex-col items-end gap-2"
        >
          <div className="menu-glass max-w-full overflow-hidden rounded-[30px]" role="group" aria-label={t("thread.effects.title")}>
            <div className="no-scrollbar flex gap-0.5 overflow-x-auto p-1.5">
              {EFFECTS.map((name, i) => (
                <motion.button
                  key={name}
                  type="button"
                  data-effect={name}
                  data-fx-pick={name}
                  aria-label={t(EFFECT_LABEL[name])}
                  title={t(EFFECT_LABEL[name])}
                  onClick={() => {
                    haptic("light");
                    onPick(name);
                  }}
                  initial={reduce ? false : { opacity: 0, scale: 0.4 }}
                  animate={{ opacity: 1, scale: over === name ? 1.28 : 1, y: over === name ? -4 : 0 }}
                  transition={{ type: "spring", duration: 0.4, bounce: 0.35, delay: reduce || over ? 0 : 0.03 + i * 0.025 }}
                  className="focus-ring grid size-11 shrink-0 place-items-center rounded-full transition-colors hover:bg-foreground/[0.07]"
                >
                  <EffectGlyph name={name} size={27} />
                </motion.button>
              ))}
            </div>
          </div>
          <div className="menu-glass w-full overflow-hidden rounded-[24px] p-1.5">
            {rows.map((r) => (
              <button
                key={r.key}
                type="button"
                {...r.hook}
                data-fx-pick={r.key}
                onClick={() => {
                  haptic("light");
                  r.run?.();
                }}
                className={cn("focus-ring flex min-h-[48px] w-full items-center gap-3 rounded-[18px] px-3 py-1.5 text-start transition-colors hover:bg-foreground/[0.06] active:bg-foreground/[0.09]", over === r.key && "bg-foreground/[0.1]")}
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[16px] leading-tight font-medium">{r.label}</span>
                  {r.sub && <span className="mt-0.5 block truncate text-[13px] leading-tight text-muted-foreground">{r.sub}</span>}
                </span>
                <span className="shrink-0">{r.icon}</span>
              </button>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

// The small mark a message with an effect carries by its time: a tap plays the effect again.
export function EffectReplay({ messageId, name }: { messageId: string; name: EffectName }) {
  const t = useT();
  const reduce = useReduceMotion();
  return (
    <button
      type="button"
      data-effect-replay={name}
      aria-label={t("thread.effects.replay", { name: t(EFFECT_LABEL[name]) })}
      title={t(EFFECT_LABEL[name])}
      onClick={(e) => {
        e.stopPropagation();
        playMessageEffect(messageId, name, reduce);
      }}
      className="pointer-events-auto relative -my-1 grid size-[18px] place-items-center rounded-full transition-transform active:scale-90"
    >
      <EffectGlyph name={name} size={13} />
    </button>
  );
}
