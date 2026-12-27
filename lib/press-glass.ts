// How a piece of glass answers a finger. Pressed, it swells towards the finger, lifts a little off the page and lights up from
// the spot touched; the finger moved while it is down, the glass leans and stretches after it; let go, it springs back past its
// size and settles. One listener for the whole app, so every key, pill and field made of glass behaves as the same material.
//
// Whatever isn't glass (plain words, a sign, a picture, a card) goes in instead, by five and a half in a hundred, or two for a wide
// one, on the same springs, as the actions of @moerat/liquid-glass do (react/button.tsx useActionPress).
// The swell is an animation added on top of whatever else moves the element, so a key that is also moved by its screen keeps
// both. With motion reduced it only lights up.

const GLASS = ".glass, .crisp-face, .bar-button, .glass-tile, .metal, .metal-sheen, .danger-metal, .head-key";
const PRESSABLE = "button, a[href], [role='button'], label, summary";
// What a pill holding several keys or a field is: touched anywhere, the whole pill answers.
const PILL = "[data-composer-pill], [data-search-field], .crisp-face";
const TALLEST = 72;

type Five = [number, number, number, number, number];
interface Press {
  el: HTMLElement;
  id: number;
  still: boolean;
  // Swell, lean across and down, light, stretch: each with where it is going and how fast.
  at: Five;
  v: Five;
  to: Five;
  w: number;
  h: number;
  x: number;
  y: number;
  box: { x: number; y: number };
  swell: number;
  lean: boolean;
  down: boolean;
  since: number;
  anim: Animation | null;
  raf: number;
}

const live = new Map<HTMLElement, Press>();

function pieceOf(target: Element): HTMLElement | null {
  const key = target.closest<HTMLElement>(PRESSABLE);
  if (key?.matches(":disabled, [aria-disabled='true'], .press-quiet")) return null;
  const small = (el: HTMLElement | null) => (el && el.offsetHeight > 0 && el.offsetHeight <= TALLEST ? el : null);
  if (key?.matches(GLASS)) return small(key) ?? plain(key);
  return small((key ?? target).closest<HTMLElement>(PILL)) ?? plain(key);
}

// Something that acts and isn't a small piece of glass: only what says it gives under a finger (its active:scale class).
const plain = (key: HTMLElement | null): HTMLElement | null => (key && /active:scale-/.test(key.getAttribute("class") ?? "") ? key : null);

function draw(p: Press) {
  const [grown, x, y, light, strain] = p.at;
  // A key that becomes something wider under the finger (the search) grows by the same few points, not by the same share.
  const s = grown * (Math.max(p.w, p.h) / Math.max(p.w, p.h, p.el.offsetWidth));
  if (!p.still) {
    // Leaning, it is longer the way it is pulled and a little thinner across.
    const sx = 1 + s + strain;
    const sy = 1 + s - strain;
    const frame = { transform: [`translate(${x}px, ${y}px) scale(${sx}, ${sy})`, `translate(${x}px, ${y}px) scale(${sx}, ${sy})`] };
    if (p.anim) (p.anim.effect as KeyframeEffect).setKeyframes(frame);
    else p.anim = p.el.animate(frame, { duration: 1, fill: "forwards", composite: "add" });
  }
  p.el.style.setProperty("--press-light", Math.max(0, light).toFixed(3));
}

function end(p: Press) {
  cancelAnimationFrame(p.raf);
  p.anim?.cancel();
  p.el.removeAttribute("data-press");
  p.el.removeAttribute("data-give");
  for (const n of ["light", "x", "y", "base", "shadow", "face"]) p.el.style.removeProperty(`--press-${n}`);
  if (live.get(p.el) === p) live.delete(p.el);
}

function run(p: Press) {
  let last = performance.now();
  const step = (now: number) => {
    if (!p.el.isConnected) return end(p);
    // A quick tap still shows its whole swell: the letting go waits until the glass has risen.
    const held = p.down || now - p.since < 110;
    const to = held ? p.to : [0, 0, 0, 0, 0];
    // The springs an iPhone's glass keys have: held, a 0.26 s response at 0.625 damping; let go, 0.4 s at 0.375, so a small key
    // passes its size and settles, and a wide one, 0.36 s at 0.6, barely does.
    const wide = Math.min(1, Math.max(0, (Math.max(p.w, p.h) - 44) / 116));
    const [response, damping] = held ? [0.262 + 0.052 * wide, 0.625] : [0.4 - 0.04 * wide, 0.375 + 0.225 * wide];
    const om = (2 * Math.PI) / response;
    const dt = Math.min(0.034, (now - last) / 1000);
    last = now;
    for (let t = 0; t < dt; t += 1 / 240) {
      const h = Math.min(1 / 240, dt - t);
      for (let i = 0; i < 5; i++) {
        // The light comes on at once and goes slowly, with no bounce.
        const o = i === 3 ? (held ? 62.8 : 12.6) : om;
        const z = i === 3 ? 1 : damping;
        p.v[i] += (-o * o * (p.at[i] - to[i]) - 2 * z * o * p.v[i]) * h;
        p.at[i] += p.v[i] * h;
      }
    }
    draw(p);
    const near = (i: number, e: number) => Math.abs(p.at[i] - to[i]) < e && Math.abs(p.v[i]) < e * 12;
    const rest = near(0, 0.0006) && near(1, 0.06) && near(2, 0.06) && near(3, 0.01) && near(4, 0.0006);
    if (rest && !held) return end(p);
    p.raf = rest && p.down ? 0 : requestAnimationFrame(step);
  };
  cancelAnimationFrame(p.raf);
  p.raf = requestAnimationFrame(step);
}

export function trackGlassPress(): () => void {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let now: Press | null = null;
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0 || !e.isPrimary || !(e.target instanceof Element)) return;
    const el = pieceOf(e.target);
    if (!el) return;
    const root = document.documentElement;
    const again = live.get(el);
    const box = el.getBoundingClientRect();
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const cs = getComputedStyle(el);
    const p: Press = again ?? {
      el, id: 0, still: false, at: [0, 0, 0, 0, 0], v: [0, 0, 0, 0, 0], to: [0, 0, 0, 0, 0], w, h, x: 0, y: 0, box: { x: box.left, y: box.top }, swell: 0, lean: false, down: true, since: 0, anim: null, raf: 0,
    };
    p.id = e.pointerId;
    p.still = root.dataset.reduceMotion === "true" || reduced.matches;
    p.x = e.clientX;
    p.y = e.clientY;
    p.down = true;
    p.since = performance.now();
    // It grows by sixteen points, as an iPhone's does (a tall one by fewer); a key packed inside a pill by half that, so it
    // stays in it.
    const inPill = !!el.parentElement?.closest(PILL);
    p.swell = (inPill ? 8 : 16 - (Math.max(w, h) < 120 ? 0 : 12 * Math.min(1, Math.max(0, (Math.min(w, h) - 44) / 116)))) / Math.max(w, h);
    // A key that is dragged for something of its own (the microphone) doesn't also lean.
    p.lean = cs.touchAction !== "none";
    const give = !(el.matches(GLASS) && h <= TALLEST) && !el.matches(PILL);
    if (give) {
      p.swell = Math.max(w, h) > 200 ? -0.02 : -0.055;
      p.lean = false;
    }
    p.to = [p.swell, 0, 0, give ? 0 : 1, 0];
    if (give) {
      el.setAttribute("data-give", "");
      live.set(el, p);
      now = p;
      return run(p);
    }
    if (!again) {
      el.style.setProperty("--press-base", cs.backgroundImage === "none" ? "linear-gradient(transparent, transparent)" : cs.backgroundImage);
      el.style.setProperty("--press-face", cs.backgroundColor);
      el.style.setProperty("--press-shadow", cs.boxShadow === "none" ? "0 0 0 0 transparent" : cs.boxShadow);
    }
    el.style.setProperty("--press-x", `${Math.round(e.clientX - box.left)}px`);
    el.style.setProperty("--press-y", `${Math.round(e.clientY - box.top)}px`);
    el.setAttribute("data-press", "");
    live.set(el, p);
    now = p;
    run(p);
  };
  const onMove = (e: PointerEvent) => {
    const p = now;
    if (!p || e.pointerId !== p.id || !p.down) return;
    if (!p.lean) return;
    // motion/press.ts (@moerat/liquid-glass, MIT): how far it gives, as a share of its size, the part inside it counting less.
    const box = p.box;
    const long = Math.max(p.w, p.h);
    const t = long < 120 ? 0 : Math.min(1, Math.max(0, (Math.min(p.w, p.h) - 44) / 116));
    const stiff = long < 120 ? 2000 : 6000 + 18000 * t;
    const pull = (at: number, from: number, size: number) => {
      const inside = Math.min(size, Math.max(0, at)) - Math.min(size, Math.max(0, from));
      return Math.sign(at - from) * Math.min(32 / size, (Math.abs(at - from) - 0.75 * Math.abs(inside)) / stiff);
    };
    const dx = pull(e.clientX - box.x, p.x - box.x, p.w);
    const dy = pull(e.clientY - box.y, p.y - box.y, p.h);
    p.to = [p.swell, dx * p.w, dy * p.h, 1, Math.abs(dx) - Math.abs(dy)];
    if (!p.raf) run(p);
  };
  const onUp = (e: PointerEvent) => {
    const p = now;
    if (!p || e.pointerId !== p.id) return;
    now = null;
    p.down = false;
    if (!p.raf) run(p);
  };
  const opts = { capture: true, passive: true } as const;
  const drop = () => {
    if (!now) return;
    const p = now;
    now = null;
    p.down = false;
    if (!p.raf) run(p);
  };
  window.addEventListener("pointerdown", onDown, opts);
  window.addEventListener("pointermove", onMove, opts);
  window.addEventListener("pointerup", onUp, opts);
  window.addEventListener("pointercancel", onUp, opts);
  window.addEventListener("dragstart", drop, opts);
  window.addEventListener("blur", drop);
  return () => {
    window.removeEventListener("pointerdown", onDown, opts);
    window.removeEventListener("pointermove", onMove, opts);
    window.removeEventListener("pointerup", onUp, opts);
    window.removeEventListener("pointercancel", onUp, opts);
    window.removeEventListener("dragstart", drop, opts);
    window.removeEventListener("blur", drop);
    for (const p of [...live.values()]) end(p);
  };
}
