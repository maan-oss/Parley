// How every menu comes and goes, as in the Android app (MenuMorph.kt): the key itself is the drop of glass. It swells out of its own
// shape, stays round and runs a little past its place as a liquid does, and settles into the card, its symbol carried along in it
// and going as the words come into focus; closing, the card runs back together into the key. The moments are from motion/menu.ts of
// @moerat/liquid-glass (MIT, unzoid). One outline cuts a pane of glass, written once a frame.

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
  // How far it has come out.
  open = new Spring(0);
  private kick = new Spring(0);
  private swell = new Spring(1);
  private round = new Spring(1);
  private label = new Spring(0);
  private opening = true;
  private since = 0;
  private main(s: Spring, to: number) {
    if (this.opening) s.to(to, 0.275, 0.75);
    else s.to(to, 0.3, 0.86);
  }
  go(on: boolean) {
    this.opening = on;
    this.since = 0;
    this.main(this.open, on ? 1 : 0);
    this.kick.to(1, 0.128, 1);
    this.main(this.round, 1);
    this.swell.to(2, 0.165, 1);
    this.label.to(on ? 1 : 0, on ? 0.16 : 0.095, 1);
  }
  // A spring that turns for home at its own moment, even in the middle of a long frame.
  private later(s: Spring, was: number, dt: number, at: number, turn: () => void): boolean {
    if (was < at && was + dt >= at) {
      s.step(at - was);
      turn();
      s.step(was + dt - at);
      return true;
    }
    return s.step(dt);
  }
  step(dt: number): boolean {
    const was = this.since;
    this.since += dt;
    const a = this.open.step(dt);
    const b = this.label.step(dt);
    const c = this.later(this.kick, was, dt, 0.064, () => this.main(this.kick, 0));
    const d = this.later(this.swell, was, dt, this.opening ? 0.076 : 0.064, () => this.swell.to(1, 0.245, 0.8));
    const e = this.later(this.round, was, dt, 0.064, () => this.main(this.round, this.opening ? 0 : 1));
    return a || b || c || d || e;
  }
  get gone() {
    return !this.opening && this.open.value < 0.02;
  }
  // Where the middle of the glass is: on its way to the card's, thrown a little past it; the throw is spent on the way.
  private middle(p: Box, b: Box, h: number): { x: number; y: number } {
    const to = mid(p);
    const from = mid(b);
    const throws = (to.y >= from.y ? 1 : -1) * Math.max(0.5, clamp((p.h - 60) / 140));
    return { x: mix(from.x, to.x, h), y: mix(from.y, to.y, h) + 26 * throws * this.kick.value * clamp(h) * (1 - smooth((h - 0.35) / 0.6)) };
  }
  // The key's symbol while its menu is up: it goes along in the glass and is gone early; back as the glass is the key again.
  key(p: Box, b: Box): { x: number; y: number; scale: number; alpha: number } {
    const h = Math.max(0, this.open.value);
    const at = this.middle(p, b, h);
    const from = mid(b);
    return { x: at.x - from.x, y: at.y - from.y, scale: 1 + 0.5 * clamp(h), alpha: 1 - smooth((h - 0.02) / 0.22) };
  }
  frame(p: Box, b: Box, radius: number): Frame {
    const h = Math.max(0, this.open.value);
    // From the key's own size and place. As it grows it keeps nearly as tall as it is wide, a drop, until it is most of the way.
    const w = Math.max(1, mix(b.w, p.w, h));
    const tall = Math.max(1, mix(b.h, mix(p.w, p.h, Math.min(1.2, h)), h));
    const at = this.middle(p, b, h);
    const to = mid(p);
    const x = at.x - w / 2;
    const y = at.y - tall / 2;
    return {
      panel: { x, y, w, h: tall },
      corner: Math.max(0, Math.min(w / 2, tall / 2, mix(radius, Math.max(p.w, p.h), clamp(this.round.value)))),
      seen: smooth(h / 0.1),
      words: clamp(this.label.value) * clamp(h) ** 1.2,
      scale: 1 + 0.3 * (this.swell.value - 1),
      blur: 2.5 * clamp(this.swell.value - 1),
      // The words ride on the middle of the glass, through its give too.
      dx: x + w / 2 - to.x,
      dy: y + tall / 2 - to.y,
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
  // Only a key of glass goes into its menu: a row, a message or plain words stay where they are. Added on top of its own press.
  const goes = opener && from.width <= 120 && from.height <= 80 && opener.matches(KEYS) ? opener : null;
  let ride: Animation | null = null;
  const carry = () => {
    if (!goes?.isConnected) return;
    const k = m.key(panel, key);
    const at = { transform: `translate(${k.x.toFixed(1)}px, ${k.y.toFixed(1)}px) scale(${k.scale.toFixed(3)})`, opacity: k.alpha.toFixed(3) };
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
