// A menu coming out of its key and going back into it, as the Android app's (MenuMorph.kt): the springs and moments of
// motion/menu.ts in @moerat/liquid-glass (MIT, unzoid). The glass starts as the key itself, its very shape and place, and flows out
// of it: across first, then down past its size and back, the words coming into focus inside it. Closing, it flows back into the
// key, which gives a little as it lands. The key stays where it is. One outline cuts a pane of glass, written once a frame.

import { Spring, runner } from "./glass-motion";

type Box = { x: number; y: number; w: number; h: number };
type Frame = { panel: Box; corner: number; seen: number; words: number; scale: number; blur: number; dx: number; dy: number; thick: number };

const clamp = (x: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
const smooth = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
const mid = (b: Box) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });

class Morph {
  // How far each way it has flowed: down (or up), and across.
  open = new Spring(0);
  private wide = new Spring(0);
  private label = new Spring(0);
  private opening = true;
  go(on: boolean) {
    this.opening = on;
    if (on) {
      this.wide.to(1, 0.34, 0.8);
      this.open.to(1, 0.43, 0.72);
      this.label.to(1, 0.3, 1);
    } else {
      this.open.to(0, 0.3, 0.92);
      this.wide.to(0, 0.36, 0.92);
      this.label.to(0, 0.15, 1);
    }
  }
  step(dt: number): boolean {
    const a = this.open.step(dt);
    const b = this.wide.step(dt);
    return this.label.step(dt) || a || b;
  }
  get gone() {
    return !this.opening && this.open.value < 0.02 && this.wide.value < 0.03;
  }
  frame(p: Box, b: Box, radius: number, rtl: boolean): Frame {
    const h = this.open.value;
    const across = this.wide.value;
    const left = mix(b.x, p.x, across);
    const right = mix(b.x + b.w, p.x + p.w, across);
    const top = mix(b.y, p.y, h);
    const foot = mix(b.y + b.h, p.y + p.h, h);
    const w = Math.max(1, right - left);
    const hh = Math.max(1, foot - top);
    const grown = clamp(h);
    // The words keep to the edge the symbols are on, so none is cut by the glass on its way out, and to the end by the key.
    const farY = mid(b).y > mid(p).y;
    return {
      panel: { x: left, y: top, w, h: hh },
      corner: Math.min(w / 2, hh / 2, mix(Math.min(b.w, b.h) / 2, radius, smooth(grown / 0.6))),
      seen: smooth(Math.max(h, across) / 0.12),
      words: clamp(this.label.value) * smooth((h - 0.12) / 0.5),
      scale: mix(0.84, 1, h),
      blur: 7 * (1 - smooth(grown / 0.85)),
      dx: rtl ? right - (p.x + p.w) : left - p.x,
      dy: farY ? foot - (p.y + p.h) : top - p.y,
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

export type Melt = { open: () => void; close: () => Promise<void>; drop: () => void };

/**
 * Runs `menu` (the panel, laid out where it opens) out of the key at `from`. Its own glass is put away while the two are apart from
 * how they rest (globals.css [data-melting]) and a pane cut to their one outline stands in for it.
 */
export function meltMenu(menu: HTMLElement, from: DOMRect, opener?: HTMLElement | null): Melt {
  const ROOM = 48;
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
  // Every part turns about that corner of the card, so the parts keep their places in it at any scale.
  const rtl = getComputedStyle(menu).direction === "rtl";
  const cornerX = rtl ? box.w : 0;
  const cornerY = mid(key).y > mid(panel).y ? box.h : 0;
  const pivot = words.map((w) => `${cornerX - w.offsetLeft}px ${cornerY - w.offsetTop}px`);
  // The key gives a little as the glass lands back in it (`scale`, apart from its own press on `transform`).
  const land = () => opener?.isConnected && opener.animate([1, 1.07, 0.985, 1].map((v) => ({ scale: String(v) })), { duration: 320, easing: "ease-in-out" });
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
    const f = m.frame(panel, key, radius, rtl);
    const d = rounded(f.panel, f.corner);
    shade.setAttribute("d", d);
    line.setAttribute("d", d);
    pane.style.setProperty("--thick", `${(f.thick * 100).toFixed(0)}%`);
    host.style.opacity = f.seen.toFixed(3);
    pane.style.clipPath = d ? `path("${d}")` : "";
    const inner = rounded({ x: f.panel.x - panel.x, y: f.panel.y - panel.y, w: f.panel.w, h: f.panel.h }, f.corner);
    menu.style.clipPath = inner ? `path("${inner}")` : "";
    for (const [i, w] of words.entries()) {
      w.style.transformOrigin = pivot[i];
      w.style.opacity = f.words.toFixed(3);
      w.style.transform = `translate(${f.dx.toFixed(1)}px, ${f.dy.toFixed(1)}px) scale(${f.scale.toFixed(3)})`;
      w.style.filter = f.blur > 0.3 ? `blur(${f.blur.toFixed(1)}px)` : "";
    }
  };
  const run = runner((dt) => {
    const more = m.step(dt);
    if (done && m.gone) {
      show(false);
      land();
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
    },
  };
}
