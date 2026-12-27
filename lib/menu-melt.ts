// How every menu comes and goes, as an iPhone's do and as the Android app's (MenuMorph.kt): the key itself is the glass, and opens
// out into the card where it stood, its symbol going as the words come into focus; closing, the card draws in to the key. Quick,
// with the least give at the end. One outline cuts a pane of glass, written once a frame.

import { Spring, runner } from "./glass-motion";

type Box = { x: number; y: number; w: number; h: number };
type Frame = { panel: Box; corner: number; seen: number; words: number; scale: number; blur: number; dx: number; dy: number; thick: number };

const clamp = (x: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
const smooth = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};

class Morph {
  // How far it has come out: across, and down, which comes a moment behind.
  open = new Spring(0);
  private tall = new Spring(0);
  private label = new Spring(0);
  private opening = true;
  go(on: boolean) {
    this.opening = on;
    const to = on ? 1 : 0;
    this.open.to(to, on ? 0.25 : 0.22, on ? 0.82 : 1);
    this.tall.to(to, on ? 0.285 : 0.2, on ? 0.8 : 1);
    this.label.to(to, on ? 0.2 : 0.1, 1);
  }
  step(dt: number): boolean {
    const a = this.open.step(dt);
    const b = this.tall.step(dt);
    const c = this.label.step(dt);
    return a || b || c;
  }
  get gone() {
    return !this.opening && this.open.value < 0.02;
  }
  // What is left of the key itself while its menu is up: it is the glass that opens, so its own goes at once and is back as the
  // card has drawn in to it.
  key(): number {
    return 1 - smooth((this.open.value - 0.02) / 0.2);
  }
  frame(p: Box, b: Box, radius: number): Frame {
    const h = Math.max(0, this.open.value);
    const v = Math.max(0, this.tall.value);
    const l = mix(b.x, p.x, h);
    const r = Math.max(l + 1, mix(b.x + b.w, p.x + p.w, h));
    const t = mix(b.y, p.y, v);
    const f = Math.max(t + 1, mix(b.y + b.h, p.y + p.h, v));
    const near = clamp(h);
    return {
      panel: { x: l, y: t, w: r - l, h: f - t },
      corner: Math.min(Math.min(r - l, f - t) / 2, mix(Math.min(b.w, b.h) / 2, radius, smooth(near))),
      seen: smooth(h / 0.1),
      words: clamp(this.label.value) * smooth((h - 0.2) / 0.55),
      scale: 0.82 + 0.18 * h,
      blur: 7 * (1 - near),
      // The words ride on the middle of the glass, through its give too.
      dx: (l + r) / 2 - (p.x + p.w / 2),
      dy: (t + f) / 2 - (p.y + p.h / 2),
      thick: smooth((h - 0.05) / 0.5),
    };
  }
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const n = (v: number) => v.toFixed(1);
function rounded(b: Box, r0: number): string {
  const r = Math.min(r0, b.w / 2, b.h / 2);
  if (b.w < 0.5 || b.h < 0.5) return "";
  const a = `A${n(r)} ${n(r)} 0 0 1 `;
  return `M${n(b.x + r)} ${n(b.y)}H${n(b.x + b.w - r)}${a}${n(b.x + b.w)} ${n(b.y + r)}V${n(b.y + b.h - r)}${a}${n(b.x + b.w - r)} ${n(b.y + b.h)}H${n(b.x + r)}${a}${n(b.x)} ${n(b.y + b.h - r)}V${n(b.y + r)}${a}${n(b.x + r)} ${n(b.y)}Z`;
}

const KEYS = ".glass, .crisp-face, .bar-button, .glass-tile, .metal, .metal-sheen, .head-key";

export type Melt = { open: () => void; close: () => Promise<void>; drop: () => void };

/**
 * Runs `menu` (the panel, laid out where it opens) out of the key at `from`. Its own glass is put away while the two are apart from
 * how they rest (globals.css [data-melting]) and a pane cut to their one outline stands in for it.
 */
export function meltMenu(menu: HTMLElement, from: DOMRect, opener?: HTMLElement | null): Melt {
  const ROOM = 100;
  const m = new Morph();
  const at = menu.getBoundingClientRect();
  // Laid out, whatever is moving it.
  const box: Box = { x: menu.offsetLeft, y: menu.offsetTop, w: menu.offsetWidth, h: menu.offsetHeight };
  if (Math.abs(at.left - box.x) > 200 || !box.w) Object.assign(box, { x: at.left, y: at.top, w: at.width, h: at.height });
  const ox = Math.min(box.x, from.left) - ROOM;
  const oy = Math.min(box.y, from.top) - ROOM;
  const W = Math.max(box.x + box.w, from.right) + ROOM - ox;
  const H = Math.max(box.y + box.h, from.bottom) + ROOM - oy;
  const panel: Box = { ...box, x: box.x - ox, y: box.y - oy };
  const key: Box = { x: from.left - ox, y: from.top - oy, w: from.width, h: from.height };
  // (A continuous corner is given as a larger radius, globals.css: the round one of the same fullness is what melts.)
  const radius = Math.min(32, parseFloat(getComputedStyle(menu).borderTopLeftRadius) || 32);
  const host = document.createElement("div");
  host.setAttribute("aria-hidden", "true");
  host.dataset.menuMelt = "";
  host.style.cssText = `position:fixed;left:${ox}px;top:${oy}px;width:${W}px;height:${H}px;pointer-events:none`;
  host.innerHTML = `<svg width="${W}" height="${H}" style="position:absolute;inset:0;overflow:visible"><filter id="menu-melt-out" filterUnits="userSpaceOnUse" x="-40" y="-40" width="${W + 80}" height="${H + 80}"><feGaussianBlur in="SourceAlpha" stdDeviation="16"/><feOffset dy="8"/><feComposite in2="SourceAlpha" operator="out"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.16 0"/></filter><path class="menu-melt-shade"/><path class="menu-melt-edge"/></svg><div class="menu-melt-glass"></div>`;
  const shade = host.querySelector<SVGPathElement>(".menu-melt-shade")!;
  const pane = host.querySelector<HTMLElement>(".menu-melt-glass")!;
  const line = host.querySelector<SVGPathElement>(".menu-melt-edge")!;
  let up = false;
  let done: (() => void) | null = null;
  const words = [...menu.children] as HTMLElement[];
  // Every part turns about the middle of the card, so the parts keep their places in it at any scale.
  const pivot = words.map((w) => `${box.w / 2 - w.offsetLeft}px ${box.h / 2 - w.offsetTop}px`);
  // Only a key of glass opens into its menu: a row, a message or plain words stay where they are.
  const goes = opener && from.width <= 120 && from.height <= 80 && opener.matches(KEYS) ? opener : null;
  let ride: Animation | null = null;
  const carry = () => {
    if (!goes?.isConnected) return;
    const at = { opacity: m.key().toFixed(3) };
    if (ride) (ride.effect as KeyframeEffect).setKeyframes([at, at]);
    else ride = goes.animate([at, at], { duration: 1, fill: "forwards" });
  };
  const back = () => {
    ride?.cancel();
    ride = null;
  };
  const show = (on: boolean) => {
    if (on === up) return;
    up = on;
    if (on) {
      menu.parentElement?.insertBefore(host, menu);
      menu.dataset.melting = "";
    } else {
      host.remove();
      delete menu.dataset.melting;
      menu.style.clipPath = "";
      for (const w of words) w.style.cssText = w.style.cssText.replace(/(opacity|transform-origin|transform|filter):[^;]*;?/g, "");
    }
  };
  const draw = () => {
    const f = m.frame(panel, key, radius);
    const d = rounded(f.panel, f.corner);
    shade.setAttribute("d", d);
    line.setAttribute("d", d);
    pane.style.setProperty("--thick", `${(f.thick * 100).toFixed(0)}%`);
    carry();
    host.style.opacity = f.seen.toFixed(3);
    pane.style.clipPath = d ? `path("${d}")` : "";
    const inner = rounded({ x: f.panel.x - panel.x, y: f.panel.y - panel.y, w: f.panel.w, h: f.panel.h }, f.corner);
    menu.style.clipPath = inner ? `path("${inner}")` : "";
    for (const [i, w] of words.entries()) {
      w.style.transformOrigin = pivot[i];
      w.style.opacity = f.words.toFixed(3);
      w.style.transform = `translate(${f.dx.toFixed(1)}px, ${f.dy.toFixed(1)}px) scale(${f.scale.toFixed(3)})`;
      w.style.filter = f.blur > 0.5 ? `blur(${Math.round(f.blur)}px)` : "";
    }
  };
  const run = runner((dt) => {
    const more = m.step(dt);
    if (done && m.gone) {
      show(false);
      back();
      done();
      done = null;
      return false;
    }
    if (!more && !done) {
      show(false);
      return false;
    }
    draw();
    return true;
  });
  return {
    open: () => {
      show(true);
      m.go(true);
      draw();
      run.wake();
    },
    close: () => {
      show(true);
      m.go(false);
      run.wake();
      return new Promise<void>((r) => {
        done = r;
      });
    },
    drop: () => {
      run.stop();
      show(false);
      back();
    },
  };
}
