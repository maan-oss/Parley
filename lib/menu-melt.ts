// A menu coming out of its key and going back into it, as the Android app's (MenuMorph.kt): motion/menu.ts of
// @moerat/liquid-glass (MIT, unzoid), its springs, its moments and its geometry. The panel leaves the key's middle as a drop, the
// key is drawn after it and melts into it, and the two are one piece of glass while they touch. Drawn as one outline that cuts a
// pane of glass laid over both (a browser can't blend two of them), written once a frame.

import { Spring, runner } from "./glass-motion";

type Box = { x: number; y: number; w: number; h: number };
type Frame = { panel: Box; corner: number; key: Box; left: number; merge: number; words: number; scale: number; blur: number; dx: number; dy: number; thick: number };

const clamp = (x: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
const mid = (b: Box) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });

class Morph {
  open = new Spring(0);
  private kick = new Spring(0);
  private group = new Spring(0);
  private size = new Spring(1);
  private round = new Spring(1);
  private label = new Spring(0);
  private trigger = new Spring(1);
  private union = new Spring(0);
  private clock = 0;
  private opening = true;
  private main(s: Spring, to: number) {
    if (this.opening) s.to(to, 0.35, 0.75);
    else s.to(to, 0.49, 0.8);
  }
  go(on: boolean) {
    this.clock = 0;
    this.opening = on;
    const end = on ? 1 : 0;
    this.main(this.open, end);
    this.main(this.trigger, 1 - end);
    this.kick.to(1, 0.14, 1);
    this.group.to(on ? 0 : 1, 0.49, 0.8);
    this.main(this.round, 1);
    this.size.to(2, 0.21, 1);
    this.union.to(20, 0.07, 1);
    this.label.to(end, on ? 0.21 : 0.114, 1);
  }
  // A channel that turns to its next aim at its own moment, even in the middle of a long frame.
  private later(s: Spring, dt: number, at: number, aim: () => void) {
    const a = this.clock - dt;
    if (a < at && this.clock >= at) {
      s.step(at - a);
      aim();
      return s.step(this.clock - at);
    }
    return s.step(dt);
  }
  step(dt: number): boolean {
    this.clock += dt;
    const on = this.opening;
    const moving = [
      this.open.step(dt),
      this.label.step(dt),
      this.trigger.step(dt),
      this.later(this.kick, dt, 0.07, () => this.main(this.kick, 0)),
      this.later(this.group, dt, 0.105, () => this.group.to(0, 0.49, 0.8)),
      this.later(this.size, dt, on ? 0.084 : 0.07, () => this.size.to(1, 0.315, 0.8)),
      this.later(this.union, dt, on ? 0.21 : 0.07, () => this.union.to(0, 0.42, 1)),
      this.later(this.round, dt, 0.07, () => this.main(this.round, on ? 0 : 1)),
    ];
    return moving.some(Boolean);
  }
  get gone() {
    return !this.opening && this.open.value < 0.004 && Math.abs(this.open.velocity) < 0.05 && this.trigger.value > 0.99;
  }
  frame(p: Box, b: Box, edge: 0 | 1, radius: number): Frame {
    const pm = mid(p);
    const bm = mid(b);
    const dx = pm.x - bm.x;
    const dy = pm.y - bm.y;
    const h = Math.max(0, this.open.value);
    const ps = lerp((b.h * 0.5) / Math.max(1, p.w, p.h), 1, h);
    const w = p.w * ps;
    const hh = lerp(p.w, p.h, Math.min(1.2, h)) * ps;
    const thrown = (1 - 2 * edge) * Math.max(0.5, clamp((p.h - 60) / 140));
    const x = bm.x + dx * h - w / 2;
    const y = bm.y + dy * h + 80 * thrown * this.kick.value * ps - hh / 2;
    const flight = smooth((h - 0.06) / 0.2);
    const left = lerp(1, Math.max(0, this.trigger.value), flight);
    const bw = b.w * left;
    const bh = b.h * left;
    const r = Math.max(0, Math.min(w, hh) / 2);
    let tx = dx * 0.25 * h;
    let ty = dy * 0.25 * h - 40 * thrown * this.group.value * left;
    if (left > 0) {
      const vx = x + w / 2 - bm.x - tx;
      const vy = y + r + (hh - 2 * r) * edge - bm.y - ty;
      const join = clamp(1 - (0.86 * (r + Math.min(bw, bh) / 2)) / Math.max(1, Math.hypot(vx, vy))) * clamp(Math.abs(this.open.velocity) / 3);
      tx += vx * join;
      ty += vy * join;
    }
    tx *= flight;
    ty *= flight;
    return {
      panel: { x, y, w, h: hh },
      corner: Math.min(r, lerp(radius, p.w, clamp(this.round.value)) * ps),
      key: { x: bm.x + tx - bw / 2, y: bm.y + ty - bh / 2, w: bw, h: bh },
      left,
      merge: Math.max(0, this.union.value) * flight,
      words: clamp(this.label.value) * clamp(h) ** 1.2,
      scale: 1 + 0.3 * (this.size.value - 1),
      blur: 2.5 * clamp(this.size.value - 1),
      dx: x + w / 2 - pm.x,
      dy: y + hh / 2 - pm.y,
      // Its face is a key's at first, and thickens as it becomes a panel of words.
      thick: smooth((h - 0.1) / 0.5),
    };
  }
}

const n = (v: number) => v.toFixed(1);
function rounded(b: Box, r0: number): string {
  const r = Math.min(r0, b.w / 2, b.h / 2);
  if (b.w < 0.5 || b.h < 0.5) return "";
  const a = `A${n(r)} ${n(r)} 0 0 1 `;
  return `M${n(b.x + r)} ${n(b.y)}H${n(b.x + b.w - r)}${a}${n(b.x + b.w)} ${n(b.y + r)}V${n(b.y + b.h - r)}${a}${n(b.x + b.w - r)} ${n(b.y + b.h)}H${n(b.x + r)}${a}${n(b.x)} ${n(b.y + b.h - r)}V${n(b.y + r)}${a}${n(b.x + r)} ${n(b.y)}Z`;
}

/** The neck between the panel's nearest round end and the key: two curves that leave each along its own edge. */
function neck(panel: Box, corner: number, key: Box, merge: number): string {
  const r2 = Math.min(key.w, key.h) / 2;
  const r1 = Math.max(corner, Math.min(panel.w, panel.h, 88) / 2);
  if (r2 < 2 || r1 < 2 || merge < 0.5) return "";
  const c2 = mid(key);
  const c1 = { x: clamp(c2.x, panel.x + Math.min(r1, panel.w / 2), panel.x + panel.w - Math.min(r1, panel.w / 2)), y: clamp(c2.y, panel.y + Math.min(r1, panel.h / 2), panel.y + panel.h - Math.min(r1, panel.h / 2)) };
  const d = Math.hypot(c2.x - c1.x, c2.y - c1.y);
  if (d <= Math.abs(r1 - r2) + 0.5 || d > r1 + r2 + merge) return "";
  let u1 = 0;
  let u2 = 0;
  if (d < r1 + r2) {
    u1 = Math.acos(clamp((r1 * r1 + d * d - r2 * r2) / (2 * r1 * d), -1, 1));
    u2 = Math.acos(clamp((r2 * r2 + d * d - r1 * r1) / (2 * r2 * d), -1, 1));
  }
  const toKey = Math.atan2(c2.y - c1.y, c2.x - c1.x);
  const spread = Math.acos(clamp((r1 - r2) / d, -1, 1));
  const v = 0.5 * clamp(merge / 12);
  const at = (c: { x: number; y: number }, a: number, r: number) => ({ x: c.x + Math.cos(a) * r, y: c.y + Math.sin(a) * r });
  const a1 = toKey + u1 + (spread - u1) * v;
  const b1 = toKey - u1 - (spread - u1) * v;
  const a2 = toKey + Math.PI - u2 - (Math.PI - u2 - spread) * v;
  const b2 = toKey - Math.PI + u2 + (Math.PI - u2 - spread) * v;
  const p1a = at(c1, a1, r1);
  const p1b = at(c1, b1, r1);
  const p2a = at(c2, a2, r2);
  const p2b = at(c2, b2, r2);
  const pull = Math.min(v * 2.4, Math.hypot(p1a.x - p2a.x, p1a.y - p2a.y) / (r1 + r2)) * Math.min(1, (d * 2) / (r1 + r2));
  const h1a = at(p1a, a1 - Math.PI / 2, r1 * pull);
  const h2a = at(p2a, a2 + Math.PI / 2, r2 * pull);
  const h2b = at(p2b, b2 - Math.PI / 2, r2 * pull);
  const h1b = at(p1b, b1 + Math.PI / 2, r1 * pull);
  const p = (q: { x: number; y: number }) => `${n(q.x)} ${n(q.y)}`;
  // Clockwise, as the two bodies are, so none of them cuts a hole in another.
  return `M${p(p1b)}C${p(h1b)} ${p(h2b)} ${p(p2b)}L${p(p2a)}C${p(h2a)} ${p(h1a)} ${p(p1a)}Z`;
}

export type Melt = { open: () => void; close: () => Promise<void>; drop: () => void };

/**
 * Runs `menu` (the panel, laid out where it opens) out of `opener`. Its own glass is put away while the two are apart from
 * how they rest (globals.css [data-melting]) and a pane cut to their one outline stands in for it.
 */
export function meltMenu(menu: HTMLElement, opener: HTMLElement, from: DOMRect): Melt {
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
  const edge: 0 | 1 = Math.abs(box.y + box.h - from.bottom) < Math.abs(box.y - from.top) ? 1 : 0;
  const host = document.createElement("div");
  host.setAttribute("aria-hidden", "true");
  host.dataset.menuMelt = "";
  host.style.cssText = `position:fixed;left:${ox}px;top:${oy}px;width:${W}px;height:${H}px;pointer-events:none`;
  host.innerHTML = `<svg width="${W}" height="${H}" style="position:absolute;inset:0;overflow:visible"><filter id="menu-melt-out" filterUnits="userSpaceOnUse" x="-40" y="-40" width="${W + 80}" height="${H + 80}"><feGaussianBlur in="SourceAlpha" stdDeviation="16"/><feOffset dy="8"/><feComposite in2="SourceAlpha" operator="out"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.16 0"/></filter><path class="menu-melt-shade"/><path class="menu-melt-edge"/></svg><div class="menu-melt-glass"></div>`;
  const shade = host.querySelector<SVGPathElement>(".menu-melt-shade")!;
  const pane = host.querySelector<HTMLElement>(".menu-melt-glass")!;
  const line = host.querySelector<SVGPathElement>(".menu-melt-edge")!;
  const sign = opener.querySelector("svg")?.cloneNode(true) as SVGElement | undefined;
  if (sign) {
    const s = opener.querySelector("svg")!.getBoundingClientRect();
    sign.style.cssText = `position:absolute;left:0;top:0;width:${s.width}px;height:${s.height}px;color:${getComputedStyle(opener).color}`;
    host.append(sign);
  }
  const signAt = sign ? { w: parseFloat(sign.style.width), h: parseFloat(sign.style.height) } : null;
  let up = false;
  let done: (() => void) | null = null;
  const words = [...menu.children] as HTMLElement[];
  const show = (on: boolean) => {
    if (on === up) return;
    up = on;
    if (on) {
      menu.parentElement?.insertBefore(host, menu);
      menu.dataset.melting = "";
      opener.style.visibility = "hidden";
    } else {
      host.remove();
      delete menu.dataset.melting;
      menu.style.clipPath = "";
      for (const w of words) w.style.cssText = w.style.cssText.replace(/(opacity|transform|filter):[^;]*;?/g, "");
    }
  };
  const draw = () => {
    const f = m.frame(panel, key, edge, radius);
    const d = rounded(f.panel, f.corner) + (f.left > 0.02 ? rounded(f.key, 999) + neck(f.panel, f.corner, f.key, f.merge) : "");
    shade.setAttribute("d", d);
    line.setAttribute("d", d);
    pane.style.setProperty("--thick", `${(f.thick * 100).toFixed(0)}%`);
    pane.style.clipPath = d ? `path("${d}")` : "";
    const inner = rounded({ x: f.panel.x - panel.x, y: f.panel.y - panel.y, w: f.panel.w, h: f.panel.h }, f.corner);
    menu.style.clipPath = inner ? `path("${inner}")` : "";
    for (const w of words) {
      w.style.opacity = f.words.toFixed(3);
      w.style.transform = `translate(${f.dx.toFixed(1)}px, ${f.dy.toFixed(1)}px) scale(${f.scale.toFixed(3)})`;
      w.style.filter = f.blur > 0.3 ? `blur(${f.blur.toFixed(1)}px)` : "";
    }
    if (sign && signAt) {
      const c = mid(f.key);
      sign.style.opacity = clamp(f.left).toFixed(3);
      sign.style.transform = `translate(${(c.x - signAt.w / 2).toFixed(1)}px, ${(c.y - signAt.h / 2).toFixed(1)}px) scale(${Math.max(0.01, f.left).toFixed(3)})`;
    }
  };
  const run = runner((dt) => {
    const more = m.step(dt);
    if (done && m.gone) {
      show(false);
      opener.style.visibility = "";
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
      opener.style.visibility = "";
    },
  };
}
