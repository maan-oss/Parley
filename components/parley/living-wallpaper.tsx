"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";
import { findWallpaper } from "@/lib/look";
import type { LivingScene } from "./living-scene";

// Parley Plus's living wallpapers: each of the six Plus scenes is a painted picture (public/wallpapers/plus-<id>.webp) that
// drifts very slowly, with a little life of its own drawn over it: sparks rising out of Ember's glow, petals falling past
// Blossom's branch, stars twinkling over Nocturne's lake, sun glinting on Lagoon's shallows, motes floating in Moss's light,
// and Dawn's sun breathing with light rising from the hills. The painting stays what you see; the motion only adds to it.
//
// Kept light: the drawing is small dots and petals on a canvas at most 1.5 times the screen's pixels, on every frame the
// screen shows (every other one on a device that can't draw it in time), and not at all while the chat is out of sight or the tab is in the background. With Reduce motion or Power saving
// on, the painting holds still and nothing moves over it.

type Mote = { x: number; y: number; vx: number; vy: number; r: number; a: number; ph: number; sp: number; rot: number };

// A soft round glow of one colour, drawn once and stamped for every spark and mote.
const sprites = new Map<string, HTMLCanvasElement>();
function glow(colour: string): HTMLCanvasElement {
  const kept = sprites.get(colour);
  if (kept) return kept;
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  // Fades to the same colour with no cover (not to clear black, which leaves a dark ring round each mote).
  const clear = colour.replace(/,\s*1\)$/, ",0)");
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, colour);
  r.addColorStop(0.18, colour.replace(/,\s*1\)$/, ",0.85)"));
  r.addColorStop(0.45, colour.replace(/,\s*1\)$/, ",0.22)"));
  r.addColorStop(1, clear);
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  sprites.set(colour, c);
  return c;
}

// A steady random: the same scatter every time a scene starts, so it never jumps when a chat reopens.
function seeded(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

// How many of each scene's motes, and how one starts (x and y are fractions of the box, speeds are per second).
const SCENES: Record<LivingScene, { n: number; make: (r: () => number, fresh: boolean) => Mote }> = {
  ember: { n: 46, make: (r, fresh) => ({ x: r(), y: fresh ? 1.02 + r() * 0.08 : 0.35 + r() * 0.7, vx: (r() - 0.5) * 0.01, vy: -(0.025 + r() * 0.05), r: 0.7 + r() * r() * 1.8, a: 0.55 + r() * 0.45, ph: r() * 6.3, sp: 5 + r() * 7, rot: 0 }) },
  blossom: { n: 16, make: (r, fresh) => ({ x: 0.15 + r() * 0.95, y: fresh ? -0.04 - r() * 0.1 : r(), vx: -(0.004 + r() * 0.008), vy: 0.018 + r() * 0.022, r: 3 + r() * 2.6, a: 0.65 + r() * 0.3, ph: r() * 6.3, sp: 0.6 + r() * 0.9, rot: r() * 6.3 }) },
  nocturne: { n: 64, make: (r) => ({ x: r(), y: r() * r() * 0.62, vx: 0, vy: 0, r: 0.45 + r() * r() * 1.1, a: 0.5 + r() * 0.5, ph: r() * 6.3, sp: 0.5 + r() * 1.6, rot: 0 }) },
  lagoon: { n: 54, make: (r) => ({ x: r(), y: 0.12 + r() * 0.88, vx: (r() - 0.5) * 0.004, vy: 0, r: 0.7 + r() * 1.4, a: 0.8, ph: r() * 6.3, sp: 0.7 + r() * 1.1, rot: 0 }) },
  moss: { n: 34, make: (r) => ({ x: r() * 0.85, y: r() * 0.72, vx: (r() - 0.5) * 0.008, vy: -(0.002 + r() * 0.006), r: 0.6 + r() * r() * 1.2, a: 0.35 + r() * 0.45, ph: r() * 6.3, sp: 0.3 + r() * 0.6, rot: 0 }) },
  dawn: { n: 22, make: (r, fresh) => ({ x: 0.2 + r() * 0.8, y: fresh ? 0.7 + r() * 0.15 : 0.35 + r() * 0.5, vx: (r() - 0.5) * 0.006, vy: -(0.006 + r() * 0.01), r: 0.6 + r() * r() * 1.1, a: 0.4 + r() * 0.4, ph: r() * 6.3, sp: 0.4 + r() * 0.6, rot: 0 }) },
};

// One frame of a scene: its motes moved on by dt seconds and drawn at time t.
function drawScene(g: CanvasRenderingContext2D, scene: LivingScene, motes: Mote[], r: () => number, t: number, dt: number, w: number, h: number, k: number) {
  g.clearRect(0, 0, w, h);
  const s = Math.min(w, h * 0.6) / 400; // a mote's size follows the box, so a tile and a chat look alike
  if (scene === "dawn") {
    // The sun's glow over the hills, breathing slowly.
    const cx = w * 0.62, cy = h * 0.74, rad = w * (0.42 + 0.03 * Math.sin(t * 0.35));
    const gr = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
    gr.addColorStop(0, `rgba(255,214,150,${0.16 + 0.05 * Math.sin(t * 0.35)})`);
    gr.addColorStop(1, "rgba(255,214,150,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  }
  if (scene === "moss") {
    // The sunbeams brightening and easing, very gently.
    const gr = g.createLinearGradient(0, 0, w * 0.7, h * 0.7);
    gr.addColorStop(0, `rgba(255,250,225,${0.07 + 0.04 * Math.sin(t * 0.25)})`);
    gr.addColorStop(1, "rgba(255,250,225,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  }
  const def = SCENES[scene];
  for (let i = 0; i < motes.length; i++) {
    const m = motes[i];
    m.x += m.vx * dt + (scene === "ember" ? Math.sin(t * 0.9 + m.ph) * 0.012 * dt : scene === "blossom" ? Math.sin(t * m.sp + m.ph) * 0.03 * dt : 0);
    m.y += m.vy * dt;
    m.rot += (scene === "blossom" ? m.sp : 0) * dt;
    const gone = scene === "ember" ? m.y < 0.3 : scene === "blossom" ? m.y > 1.06 || m.x < -0.08 : scene === "moss" || scene === "dawn" ? m.y < 0.05 || m.x < -0.05 || m.x > 1.05 : false;
    if (gone) motes[i] = def.make(r, true);
    const x = m.x * w, y = m.y * h;
    if (scene === "ember") {
      // Rises from the glow, flickering, and fades as it climbs.
      const life = Math.min(1, (m.y - 0.3) / 0.35) * Math.min(1, (1.06 - m.y) / 0.06);
      const a = m.a * life * (0.65 + 0.35 * Math.sin(t * m.sp + m.ph));
      const d = m.r * s * 9 * k;
      g.globalAlpha = Math.max(0, a);
      g.drawImage(glow("rgba(255,190,110,1)"), x - d / 2, y - d / 2, d, d);
    } else if (scene === "blossom") {
      // A petal tumbling as it falls: an oval that turns and flattens.
      g.globalAlpha = m.a * Math.min(1, (1.06 - m.y) / 0.12);
      g.save();
      g.translate(x, y);
      g.rotate(m.rot);
      g.scale(1, 0.45 + 0.4 * Math.abs(Math.sin(m.rot * 0.7)));
      g.fillStyle = "#f7c6d3";
      g.beginPath();
      g.ellipse(0, 0, m.r * s * 1.6 * k, m.r * s * k, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "rgba(255,236,242,0.7)";
      g.beginPath();
      g.ellipse(-m.r * s * 0.4 * k, -m.r * s * 0.2 * k, m.r * s * 0.7 * k, m.r * s * 0.4 * k, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    } else if (scene === "nocturne") {
      // A star, brightening and dimming on its own beat.
      g.globalAlpha = m.a * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * m.sp + m.ph)));
      const d = m.r * s * 7 * k;
      g.drawImage(glow("rgba(240,244,255,1)"), x - d / 2, y - d / 2, d, d);
    } else if (scene === "lagoon") {
      // The sun catching the water: a brief bright glint, then gone.
      const p = Math.max(0, Math.sin(t * m.sp + m.ph));
      const a = Math.pow(p, 8);
      if (a < 0.02) continue;
      g.globalAlpha = a * 0.9;
      const d = m.r * s * 8 * k;
      g.drawImage(glow("rgba(255,255,255,1)"), x - d / 2, y - d / 2, d, d);
      g.fillStyle = "rgba(255,255,255,0.9)";
      g.fillRect(x - d * 0.45, y - 0.5 * k, d * 0.9, 1 * k);
      g.fillRect(x - 0.5 * k, y - d * 0.3, 1 * k, d * 0.6);
    } else {
      // A mote of light drifting in the air.
      g.globalAlpha = m.a * (0.6 + 0.4 * Math.sin(t * m.sp + m.ph));
      const d = m.r * s * 7 * k;
      g.drawImage(glow(scene === "dawn" ? "rgba(255,226,170,1)" : "rgba(255,248,214,1)"), x - d / 2, y - d / 2, d, d);
    }
  }
  if (scene === "nocturne") {
    // Now and then a shooting star crosses high in the sky.
    const cycle = 13, at = t % cycle;
    if (at < 0.9) {
      const n = Math.floor(t / cycle);
      const rr = seeded(1000 + n);
      const x0 = w * (0.15 + rr() * 0.6), y0 = h * (0.06 + rr() * 0.2), len = w * 0.28, p = at / 0.9;
      const hx = x0 + len * p, hy = y0 + len * 0.35 * p;
      const gr = g.createLinearGradient(hx - len * 0.35, hy - len * 0.12, hx, hy);
      gr.addColorStop(0, "rgba(255,255,255,0)");
      gr.addColorStop(1, `rgba(255,255,255,${0.85 * Math.sin(p * Math.PI)})`);
      g.globalAlpha = 1;
      g.strokeStyle = gr;
      g.lineWidth = 1.4 * k;
      g.beginPath();
      g.moveTo(hx - len * 0.35, hy - len * 0.12);
      g.lineTo(hx, hy);
      g.stroke();
    }
  }
  g.globalAlpha = 1;
}

const DRIFT = `@keyframes plus-drift{from{transform:scale(1.03) translate3d(0,0,0)}to{transform:scale(1.09) translate3d(-1.4%,-1%,0)}}
.plus-drift{animation:plus-drift 46s ease-in-out infinite alternate;will-change:transform}
html[data-reduce-motion="true"] .plus-drift,html[data-power-save="true"] .plus-drift{animation:none;transform:scale(1.03)}
@media (prefers-reduced-motion:reduce){.plus-drift{animation:none;transform:scale(1.03)}}`;

// The scene filling its box: its painting, drifting, with its motion over it. `still`: the painting alone, held. `paused`:
// held where it is (the chat is covered, say).
export function LivingWallpaper({ scene, still: stillAsked, paused = false, className }: { scene: LivingScene; still: boolean; paused?: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);
  useEffect(() => {
    const canvas = ref.current;
    const g = canvas?.getContext("2d");
    if (!canvas || !g) return;
    const root = document.documentElement;
    const isStill = () => stillAsked || root.dataset.powerSave === "true" || root.dataset.reduceMotion === "true" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let still = isStill();
    const r = seeded(scene.length * 7919 + 17);
    const motes = Array.from({ length: SCENES[scene].n }, () => SCENES[scene].make(r, false));
    const start = performance.now();
    let raf = 0;
    let last = 0;
    let cost = 0;
    let odd = false;
    let seen = true;
    const frame = (now: number) => {
      raf = 0;
      odd = !odd;
      if (still || cost < 5 || odd) {
        const began = performance.now();
        const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
        last = now;
        const box = canvas.getBoundingClientRect();
        const k = Math.min(1.5, window.devicePixelRatio || 1);
        const w = Math.max(2, Math.round(box.width * k)), h = Math.max(2, Math.round(box.height * k));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        if (still) g.clearRect(0, 0, w, h);
        else drawScene(g, scene, motes, r, (now - start) / 1000, dt, w, h, k);
        cost += (performance.now() - began - cost) * 0.05;
      }
      if (!still) loop();
    };
    const loop = () => {
      if (raf || !seen || document.hidden || pausedRef.current) return;
      raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) loop();
    });
    io.observe(canvas);
    const onVisible = () => {
      last = 0;
      loop();
    };
    document.addEventListener("visibilitychange", onVisible);
    const mo = new MutationObserver(() => {
      still = isStill();
      raf ||= requestAnimationFrame(frame);
    });
    mo.observe(root, { attributes: true, attributeFilter: ["data-power-save", "data-reduce-motion"] });
    raf = requestAnimationFrame(frame);
    const tick = window.setInterval(() => loop(), 1000);
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(tick);
      io.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [scene, stillAsked]);
  const picture = findWallpaper(`plus-${scene}`)?.css;
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} data-living={scene}>
      <style>{DRIFT}</style>
      <div className={cn("absolute inset-0", !stillAsked && "plus-drift")} style={{ background: picture }} />
      <canvas ref={ref} className="absolute inset-0 size-full" />
    </div>
  );
}

// A Plus scene in a tile or a small preview: its painting is the tile's own picture, so nothing is drawn over it.
export function LivingStill(props: { id: string; className?: string }) {
  void props;
  return null;
}
