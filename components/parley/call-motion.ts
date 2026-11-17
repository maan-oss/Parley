// How a call screen comes and goes. It opens out of the key that placed or returned to the call: a circle growing from the
// tap (Android's in-call reveal), or, from the call bar, the bar unfolding to the whole screen. Left while the call goes on, it
// folds back into the bar where the bar will be: across the top on a phone, the card at the foot of the chat list on a
// computer. Once the call is over it fades off the screen behind it. Under reduced motion it only fades in, and goes at once.
//
// The folding and fading are done on a copy of the screen held over the page, so the next screen comes in still under it
// (holdNextMove) and nothing waits for the motion. The copy's pictures are stills: the call's sound stays with the real ones.
import { EASE_CSS } from "./motion";
import { holdNextMove } from "./shell";

// The curve a sheet moves on, iOS's: quick to leave, long to settle.
const FOLD = "cubic-bezier(0.32, 0.72, 0, 1)";

interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

// Where the last tap landed, kept for a moment, so the screen it opened can grow out of it.
let tap: { x: number; y: number; at: number } | null = null;
if (typeof window !== "undefined") {
  window.addEventListener(
    "pointerdown",
    (e) => {
      tap = { x: e.clientX, y: e.clientY, at: performance.now() };
    },
    { capture: true, passive: true },
  );
}

// The call bar that was tapped to come back to the call (call-mini.tsx).
let bar: { box: Box; at: number } | null = null;
export function openFromBar(el: Element | null) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  bar = { box: { left: r.left, top: r.top, right: r.right, bottom: r.bottom }, at: performance.now() };
}

const inset = (b: Box, r: DOMRect, round: number) => `inset(${b.top - r.top}px ${r.right - b.right}px ${r.bottom - b.bottom}px ${b.left - r.left}px round ${round}px)`;
const WHOLE = "inset(0px 0px 0px 0px round 0px)";

// The call screen arriving. Called as its stage is put in the page, before it is drawn.
export function enterCall(el: HTMLElement, still: boolean) {
  const r = el.getBoundingClientRect();
  const now = performance.now();
  const from = bar && now - bar.at < 1500 ? bar.box : null;
  const at = tap && now - tap.at < 1500 ? tap : null;
  bar = null;
  tap = null;
  if (!r.width || !r.height) return;
  if (still) {
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: EASE_CSS });
    return;
  }
  if (from) {
    el.animate([{ clipPath: inset(from, r, 22), opacity: 0.6 }, { opacity: 1, offset: 0.35 }, { clipPath: WHOLE, opacity: 1 }], { duration: 440, easing: FOLD });
    return;
  }
  if (at && at.x >= r.left && at.x <= r.right && at.y >= r.top && at.y <= r.bottom) {
    const x = at.x - r.left;
    const y = at.y - r.top;
    const far = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
    el.animate([{ clipPath: `circle(22px at ${x}px ${y}px)` }, { clipPath: `circle(${far}px at ${x}px ${y}px)` }], { duration: 480, easing: EASE_CSS });
    return;
  }
  el.animate([{ opacity: 0, transform: "scale(0.985)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: EASE_CSS });
}

// A still of what a video element is showing, drawn as it is drawn on the page (filled or whole, where its picture is
// placed, mirrored), for a copy of the screen. Null when it has nothing to show yet.
function stillOf(v: HTMLVideoElement): HTMLCanvasElement | null {
  const { clientWidth: w, clientHeight: h, videoWidth: vw, videoHeight: vh } = v;
  if (!w || !h || !vw || !vh) return null;
  const canvas = document.createElement("canvas");
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const style = getComputedStyle(v);
  const fit = style.objectFit === "contain" ? Math.min : Math.max;
  const scale = fit(canvas.width / vw, canvas.height / vh);
  const [px, py] = style.objectPosition.split(" ").map((part) => (part.endsWith("%") ? parseFloat(part) / 100 : 0.5));
  const dw = vw * scale;
  const dh = vh * scale;
  try {
    ctx.drawImage(v, (canvas.width - dw) * (px ?? 0.5), (canvas.height - dh) * (py ?? 0.5), dw, dh);
  } catch {
    return null;
  }
  canvas.className = v.className;
  canvas.style.cssText = v.style.cssText;
  canvas.setAttribute("aria-hidden", "true");
  return canvas;
}

// A copy of the screen, held over the page while it moves. Null when there's nothing to copy. Its pictures are stills of
// what they show now (the call's sound stays with the real ones).
function ghostOf(el: HTMLElement | null): { ghost: HTMLElement; r: DOMRect } | null {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (!r.width || !r.height) return null;
  const ghost = el.cloneNode(true) as HTMLElement;
  const live = [...el.querySelectorAll("video")];
  ghost.querySelectorAll("video").forEach((copy, i) => {
    const still = live[i] ? stillOf(live[i]) : null;
    if (still) copy.replaceWith(still);
    else copy.remove();
  });
  ghost.querySelectorAll("audio, canvas:not([aria-hidden])").forEach((v) => v.remove());
  ghost.removeAttribute("id");
  ghost.setAttribute("aria-hidden", "true");
  ghost.inert = true;
  Object.assign(ghost.style, { position: "fixed", left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, margin: "0", zIndex: "80", pointerEvents: "none" });
  document.body.appendChild(ghost);
  holdNextMove();
  return { ghost, r };
}

function play(ghost: HTMLElement, frames: Keyframe[], duration: number, easing: string) {
  const run = ghost.animate(frames, { duration, easing, fill: "forwards" });
  const drop = () => ghost.remove();
  run.onfinish = drop;
  run.oncancel = drop;
  window.setTimeout(drop, duration + 500);
}

// The height of the phone's status bar, which the call bar sits under.
function safeTop() {
  const probe = document.createElement("div");
  probe.style.cssText = "position:fixed;top:0;visibility:hidden;padding-top:env(safe-area-inset-top)";
  document.body.appendChild(probe);
  const h = parseFloat(getComputedStyle(probe).paddingTop) || 0;
  probe.remove();
  return h;
}

// Where the call bar will be once the screen is left (call-mini.tsx): across the top of a phone, under its status bar; a card
// at the foot of the chat list on a computer, beside the rail.
function barBox(r: DOMRect): Box {
  if (window.matchMedia("(min-width: 768px)").matches) {
    const rtl = document.documentElement.dir === "rtl";
    const width = Math.min(336, r.width - 104);
    const left = rtl ? r.right - 88 - width : r.left + 88;
    return { left, right: left + width, top: r.bottom - 20 - 64, bottom: r.bottom - 20 };
  }
  const top = r.top + safeTop() + 6;
  return { left: r.left + 12, right: r.right - 12, top, bottom: top + 64 };
}

// When a call screen last folded into its bar: the bar it lands on is in place from the first frame (justFolded), so the
// page under it doesn't move after the fold.
let foldedAt = -Infinity;
export function justFolded() {
  return performance.now() - foldedAt < 1200;
}

// Leaving a call screen while the call goes on: the screen folds up into the call bar, still the call's dark until it is
// nearly there, and fades as the bar comes in over it.
export function foldIntoBar(el: HTMLElement | null, still: boolean) {
  if (still) return;
  foldedAt = performance.now();
  const held = ghostOf(el);
  if (!held) return;
  const { ghost, r } = held;
  const to = inset(barBox(r), r, 22);
  play(ghost, [{ clipPath: WHOLE, opacity: 1 }, { clipPath: to, opacity: 0.92, offset: 0.7 }, { clipPath: to, opacity: 0 }], 460, FOLD);
}

// Closing a call that's over: the screen fades off the one behind it, easing back a touch as it goes.
export function fadeAway(el: HTMLElement | null, still: boolean) {
  if (still) return;
  const held = ghostOf(el);
  if (!held) return;
  play(held.ghost, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(1.015)" }], 300, EASE_CSS);
}
