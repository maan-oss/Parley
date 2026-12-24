// A menu coming out of its key and going back into it, as the Android app's (MenuMorph.kt): the springs and moments of
// motion/menu.ts in @moerat/liquid-glass (MIT, unzoid). The panel leaves the key's middle as a drop of glass and swells into its
// place under it; the key stays where it is. One outline cuts a pane of glass, written once a frame.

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
  open = new Spring(0);
  private label = new Spring(0);
  private opening = true;
  go(on: boolean) {
    this.opening = on;
    if (on) this.open.to(1, 0.36, 0.76);
    else this.open.to(0, 0.3, 1);
    this.label.to(on ? 1 : 0, on ? 0.2 : 0.16, 1);
  }
  step(dt: number): boolean {
    const a = this.open.step(dt);
    return this.label.step(dt) || a;
  }
  get gone() {
    return !this.opening && this.open.value < 0.02;
  }
  // The whole card, words and all, at one scale from first to last, as an iPhone's menu: a little past its size and back.
  frame(p: Box, b: Box, radius: number): Frame {
    const pm = mid(p);
    const bm = mid(b);
    const h = Math.max(0, this.open.value);
    const scale = FROM + (1 - FROM) * h;
    const w = p.w * scale;
    const hh = p.h * scale;
    const cx = bm.x + (pm.x - bm.x) * h;
    const cy = bm.y + (pm.y - bm.y) * h;
    const seen = smooth(h / 0.34);
    return {
      panel: { x: cx - w / 2, y: cy - hh / 2, w, h: hh },
      corner: Math.min(w / 2, hh / 2, radius * Math.max(scale, 0.5)),
      seen,
      words: clamp(this.label.value) * seen,
      scale,
      blur: 3 * clamp(1 - h),
      dx: cx - pm.x,
      dy: cy - pm.y,
      thick: smooth((h - 0.1) / 0.5),
    };
  }
}
// How big the card is as it leaves the key (MenuMorph.kt has the same).
const FROM = 0.16;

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
export function meltMenu(menu: HTMLElement, from: DOMRect): Melt {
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
  // Every part turns about the card's own middle, so the parts keep their places in it at any scale.
  const pivot = words.map((w) => `${box.w / 2 - w.offsetLeft}px ${box.h / 2 - w.offsetTop}px`);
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
