// Glass that bends what is behind it. Every floating piece of glass is softened the same way in CSS (globals.css, --lg-soft); on
// a computer, in a browser that can, the last band at its edge (a quarter of its height, 20 px at most) also pulls what is behind
// inwards along a circular lens, by up to half its height, as thick glass does (the profile and its numbers are those of
// @moerat/liquid-glass, MIT: core/material.ts and render/shaders/glass.frag.glsl).
//
// The bend is an SVG displacement over the softened backdrop, one filter for each size of glass there is, its map drawn once on a
// small canvas. Only Chromium runs an SVG filter over a backdrop; elsewhere, on a phone (whose app bends it natively), with
// power saving on or motion reduced, glass keeps its frost and its rim and nothing here runs.
const PIECES = ".crisp-face, .bar-button, .search-field, .menu-glass, .glass-clear, .glass-dark, .plan-glass, [data-tab-bar] > div";
const NS = "http://www.w3.org/2000/svg";
const MOST = 60; // filters kept

const made = new Map<string, SVGFilterElement>();
const seen = new WeakSet<HTMLElement>();
const waits = new WeakMap<HTMLElement, number>();
let defs: SVGSVGElement | null = null;

function able(): boolean {
  const ua = navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } };
  if (!ua.userAgentData?.brands.some((b) => b.brand === "Chromium")) return false;
  return matchMedia("(hover: hover) and (pointer: fine)").matches && CSS.supports("backdrop-filter", "url(#a)");
}
const off = () => document.documentElement.dataset.powerSave === "true" || document.documentElement.dataset.contrast === "high";

// How far each point is pushed, as a picture: red is across, green is down, the middle grey is not at all.
function mapFor(w: number, h: number, r: number): string {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  const px = ctx.createImageData(w, h);
  const hw = w / 2;
  const hh = h / 2;
  const rim = Math.min(20, Math.min(w, h) * 0.25);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x + 0.5 - hw;
      const dy = y + 0.5 - hh;
      // The depth inside a rounded rectangle, and the way out of it.
      const qx = Math.abs(dx) - (hw - r);
      const qy = Math.abs(dy) - (hh - r);
      let depth: number;
      let nx = 0;
      let ny = 0;
      if (qx > 0 && qy > 0) {
        const d = Math.hypot(qx, qy);
        depth = r - d;
        nx = (qx / d) * Math.sign(dx);
        ny = (qy / d) * Math.sign(dy);
      } else if (qx > qy) {
        depth = r - qx;
        nx = Math.sign(dx);
      } else {
        depth = r - qy;
        ny = Math.sign(dy);
      }
      const t = Math.min(1, Math.max(0, depth / rim));
      const k = 1 - Math.sqrt(t * (2 - t));
      const i = (y * w + x) * 4;
      px.data[i] = Math.round(128 - nx * k * 127);
      px.data[i + 1] = Math.round(128 - ny * k * 127);
      px.data[i + 2] = 128;
      px.data[i + 3] = 255;
    }
  }
  ctx.putImageData(px, 0, 0);
  return c.toDataURL();
}

function filterFor(w: number, h: number, r: number): string {
  const id = `lg-${w}-${h}-${r}`;
  if (made.has(id)) return id;
  if (!defs) {
    defs = document.createElementNS(NS, "svg");
    defs.setAttribute("aria-hidden", "true");
    defs.setAttribute("width", "0");
    defs.setAttribute("height", "0");
    defs.style.position = "absolute";
    document.body.append(defs);
  }
  if (made.size >= MOST) {
    const [old, el] = made.entries().next().value!;
    el.remove();
    made.delete(old);
  }
  const short = Math.min(w, h);
  const bend = (short / 2) * Math.min(1, 120 / short);
  const f = document.createElementNS(NS, "filter");
  const set = (el: Element, a: Record<string, string | number>) => Object.entries(a).forEach(([k, v]) => el.setAttribute(k, String(v)));
  set(f, { id, x: 0, y: 0, width: w, height: h, filterUnits: "userSpaceOnUse", primitiveUnits: "userSpaceOnUse", "color-interpolation-filters": "sRGB" });
  const map = document.createElementNS(NS, "feImage");
  set(map, { href: mapFor(w, h, r), x: 0, y: 0, width: w, height: h, result: "map", preserveAspectRatio: "none" });
  const push = document.createElementNS(NS, "feDisplacementMap");
  set(push, { in: "SourceGraphic", in2: "map", scale: bend * 2, xChannelSelector: "R", yChannelSelector: "G" });
  f.append(map, push);
  defs.append(f);
  made.set(id, f);
  return id;
}

function fit(el: HTMLElement) {
  const w = el.offsetWidth;
  const h = el.offsetHeight;
  if (off() || w < 28 || h < 28 || w > 640 || h > 560) return void el.style.removeProperty("--lg-lens");
  const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2);
  el.style.setProperty("--lg-lens", `url(#${filterFor(w, h, Math.round(r))})`);
}

export function startLiquidGlass(): () => void {
  if (!able()) return () => undefined;
  // While a piece changes size it has only its frost: a map for every step of the way would never be seen.
  const sizes = new ResizeObserver((all) => {
    for (const { target } of all) {
      const el = target as HTMLElement;
      window.clearTimeout(waits.get(el));
      el.style.removeProperty("--lg-lens");
      waits.set(el, window.setTimeout(() => el.isConnected && fit(el), 140));
    }
  });
  let due = 0;
  const look = () => {
    due = 0;
    for (const el of document.querySelectorAll<HTMLElement>(PIECES)) {
      if (seen.has(el)) continue;
      seen.add(el);
      sizes.observe(el);
    }
  };
  const watch = new MutationObserver(() => {
    if (!due) due = window.setTimeout(look, 120);
  });
  watch.observe(document.body, { childList: true, subtree: true });
  look();
  return () => {
    watch.disconnect();
    sizes.disconnect();
    window.clearTimeout(due);
    defs?.remove();
    defs = null;
    made.clear();
  };
}
