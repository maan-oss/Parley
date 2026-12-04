// How a call screen comes and goes. It opens out of the key that placed or returned to the call: a circle growing from the
// tap (Android's in-call reveal), or, from the call bar, the bar unfolding to the whole screen. Left while the call goes on, it
// folds back into the bar where the bar will be: across the top on a phone, the card at the foot of the chat list on a
// computer. Once the call is over it fades off the screen behind it. Under reduced motion it only fades in, and goes at once.
//
// The folding and fading are done on a copy of the screen held over the page, so the next screen comes in still under it
// (holdNextMove) and nothing waits for the motion; the copy waits for the next screen, and moves once it's there. The copy's pictures are stills: the call's sound stays with the real ones.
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

// The page a call screen opens over, held as a copy under it while it opens: the call screen takes the whole window, so
// the page itself is gone by then, and the screen would otherwise grow out of an empty window. Held when a key that opens
// a call is pressed (marked data-opens-call, or the call bar); it lapses on its own if no call screen comes.
let held: { ghost: HTMLElement; at: number } | null = null;
function dropPage() {
  held?.ghost.remove();
  held = null;
}
export function holdPage() {
  dropPage();
  const page = document.querySelector<HTMLElement>("[data-shell-ready]");
  const copy = ghostOf(page, 79);
  if (!copy) return;
  copy.ghost.removeAttribute("data-shell-ready");
  const mine = { ghost: copy.ghost, at: performance.now() };
  held = mine;
  window.setTimeout(() => {
    if (held === mine) dropPage();
  }, 2500);
}
if (typeof window !== "undefined") {
  window.addEventListener(
    "click",
    (e) => {
      if (e.target instanceof Element && e.target.closest("[data-opens-call]")) holdPage();
    },
    { capture: true },
  );
}

// The call bar that was tapped to come back to the call (call-mini.tsx).
let bar: { box: Box; at: number } | null = null;
export function openFromBar(el: Element | null) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  bar = { box: { left: r.left, top: r.top, right: r.right, bottom: r.bottom }, at: performance.now() };
  holdPage();
}

const inset = (b: Box, r: DOMRect, round: number) => `inset(${b.top - r.top}px ${r.right - b.right}px ${r.bottom - b.bottom}px ${b.left - r.left}px round ${round}px)`;
const WHOLE = "inset(0px 0px 0px 0px round 0px)";

// The call screen arriving. Called as its stage is put in the page, before it is drawn.
export function enterCall(el: HTMLElement, still: boolean) {
  const r = el.getBoundingClientRect();
  const now = performance.now();
  const from = bar && now - bar.at < 1500 ? bar.box : null;
  const at = tap && now - tap.at < 1500 ? tap : null;
  const page = held && now - held.at < 2500 ? held.ghost : null;
  bar = null;
  tap = null;
  held = null;
  // The page it opens over stays under it until it has opened.
  if (page) el.style.zIndex = "81";
  const opened = (run?: Animation) => {
    if (!page) return;
    const done = () => {
      page.remove();
      el.style.zIndex = "";
    };
    if (!run) return done();
    run.addEventListener("finish", done);
    run.addEventListener("cancel", done);
    window.setTimeout(done, 1500);
  };
  if (!r.width || !r.height) return opened();
  if (still) return opened(el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: EASE_CSS }));
  if (from) {
    // Out of the call bar: a copy of the screen opens from the bar's place and shape (windowMove), the screen itself
    // kept out of sight under it until it is whole.
    const copy = ghostOf(el, 82, false);
    if (copy) {
      el.style.visibility = "hidden";
      const run = windowMove(copy.ghost, copy.r, from, true, 420);
      const show = () => {
        el.style.visibility = "";
      };
      run.addEventListener("finish", show);
      run.addEventListener("cancel", show);
      window.setTimeout(show, 1100);
      return opened(run);
    }
    return opened(el.animate([{ clipPath: inset(from, r, 22) }, { clipPath: WHOLE }], { duration: 440, easing: FOLD }));
  }
  if (at && at.x >= r.left && at.x <= r.right && at.y >= r.top && at.y <= r.bottom) {
    const x = at.x - r.left;
    const y = at.y - r.top;
    const far = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
    return opened(el.animate([{ clipPath: `circle(22px at ${x}px ${y}px)` }, { clipPath: `circle(${far}px at ${x}px ${y}px)` }], { duration: 480, easing: EASE_CSS }));
  }
  opened(el.animate([{ opacity: 0, transform: "scale(0.985)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: EASE_CSS }));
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

// The picture a stream is showing right now, taken from a video on the page that plays it, as a small image: a stand-in
// for a video that is about to show the same stream but hasn't drawn yet (the small picture after a swap). Null when no
// video is showing it.
export function frameOf(stream: MediaStream | null, width = 360): string | null {
  if (!stream || typeof document === "undefined") return null;
  for (const v of document.querySelectorAll("video")) {
    if (v.srcObject !== stream || !v.videoWidth || !v.videoHeight || v.readyState < 2) continue;
    const scale = Math.min(1, width / v.videoWidth);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(v.videoWidth * scale);
    canvas.height = Math.round(v.videoHeight * scale);
    try {
      canvas.getContext("2d")?.drawImage(v, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL("image/jpeg", 0.85);
    } catch {
      return null;
    }
  }
  return null;
}

// A copy of the screen, held over the page while it moves. Null when there's nothing to copy. Its pictures are stills of
// what they show now (the call's sound stays with the real ones).
function ghostOf(el: HTMLElement | null, z = 80, hold = true): { ghost: HTMLElement; r: DOMRect } | null {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (!r.width || !r.height) return null;
  const ghost = el.cloneNode(true) as HTMLElement;
  // A copy starts unscrolled: the places that were scrolled (a chat, a list) are scrolled to match once it's in the page.
  const from = el.querySelectorAll("*");
  const to = ghost.querySelectorAll("*");
  const scrolled: [Element, number, number][] = [];
  from.forEach((node, i) => {
    if ((node.scrollTop || node.scrollLeft) && to[i]) scrolled.push([to[i], node.scrollTop, node.scrollLeft]);
  });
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
  Object.assign(ghost.style, { position: "fixed", left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, margin: "0", zIndex: String(z), pointerEvents: "none" });
  document.body.appendChild(ghost);
  for (const [node, top, left] of scrolled) {
    node.scrollTo({ top, left, behavior: "instant" });
  }
  if (hold) holdNextMove();
  return { ghost, r };
}

// The fold's curve, worked out here: the two halves of the fold below are set frame by frame (one is the other's inverse,
// which no single curve on both gives).
function curve(x1: number, y1: number, x2: number, y2: number) {
  return (x: number) => {
    let lo = 0;
    let hi = 1;
    let t = x;
    for (let i = 0; i < 24; i++) {
      t = (lo + hi) / 2;
      const at = 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;
      if (at < x) lo = t;
      else hi = t;
    }
    return 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;
  };
}
const foldCurve = curve(0.32, 0.72, 0, 1);

// The screen as a window that closes down to the call bar, or opens out of it. The copy of the screen stands in a box that
// is moved and scaled from the whole screen to the bar's place and shape, while the copy inside is moved and scaled the
// opposite way: so the box cuts the screen down to the bar without squashing what is in it, the part of the screen where
// the person's picture is travels to the bar's middle, and the whole draws back a little as it goes. Both are moves of
// pictures already drawn, which the phone itself runs: nothing is drawn again, and a page loading underneath at the same
// time can't hold it up. (Before, the copy was cut to shape again at every frame, in step with whatever else the page was
// doing: it stuttered whenever the next screen took a moment to arrive, which was every time.)
function windowMove(ghost: HTMLElement, r: DOMRect, box: Box, opening: boolean, duration: number): Animation {
  const bw = box.right - box.left;
  const bh = box.bottom - box.top;
  const endX = bw / r.width;
  const endY = bh / r.height;
  const win = document.createElement("div");
  win.setAttribute("aria-hidden", "true");
  Object.assign(win.style, {
    position: "fixed",
    left: `${r.left}px`,
    top: `${r.top}px`,
    width: `${r.width}px`,
    height: `${r.height}px`,
    overflow: "hidden",
    // The bar's round corners once it is the bar's size (they are scaled with the box, so set that much larger here).
    borderRadius: `${22 / endX}px / ${Math.min(22 / endY, 140)}px`,
    zIndex: ghost.style.zIndex || "80",
    pointerEvents: "none",
    transformOrigin: "0 0",
    willChange: "transform, opacity",
  });
  Object.assign(ghost.style, { position: "absolute", left: "0px", top: "0px", zIndex: "", transformOrigin: "0 0", willChange: "transform" });
  win.appendChild(ghost);
  document.body.appendChild(win);
  // The point of the screen that goes to the bar's middle: where the person's picture stands.
  const fx = r.width / 2;
  const fy = r.height * 0.36;
  const bx = (box.left + box.right) / 2 - r.left;
  const by = (box.top + box.bottom) / 2 - r.top;
  const outer: Keyframe[] = [];
  const inner: Keyframe[] = [];
  const steps = 30;
  for (let k = 0; k <= steps; k++) {
    const at = k / steps;
    // How far folded: 0 the whole screen, 1 the bar.
    const f = opening ? 1 - foldCurve(at) : foldCurve(at);
    const left = (box.left - r.left) * f;
    const top = (box.top - r.top) * f;
    const sx = 1 + (endX - 1) * f;
    const sy = 1 + (endY - 1) * f;
    const c = 1 - 0.42 * f;
    const x = fx * (1 - c) + (bx - fx) * f - left;
    const y = fy * (1 - c) + (by - fy) * f - top;
    outer.push({ offset: at, transform: `translate(${left.toFixed(2)}px, ${top.toFixed(2)}px) scale(${sx.toFixed(5)}, ${sy.toFixed(5)})` });
    inner.push({ offset: at, transform: `scale(${(1 / sx).toFixed(5)}, ${(1 / sy).toFixed(5)}) translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${c.toFixed(5)})` });
  }
  const timing: KeyframeAnimationOptions = { duration, easing: "linear", fill: "both" };
  const run = win.animate(outer, timing);
  ghost.animate(inner, timing);
  // Closing, it stays the screen until it is most of the way there, then clears off the bar that is waiting under it;
  // opening, it is there almost at once.
  win.animate(opening ? [{ opacity: 0 }, { opacity: 1, offset: 0.22 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 1, offset: 0.45 }, { opacity: 0 }], timing);
  const drop = () => win.remove();
  run.addEventListener("finish", drop);
  run.addEventListener("cancel", drop);
  window.setTimeout(drop, duration + 600);
  return run;
}

function play(ghost: HTMLElement, frames: Keyframe[], duration: number, easing: string) {
  const run = ghost.animate(frames, { duration, easing, fill: "forwards" });
  const drop = () => ghost.remove();
  run.onfinish = drop;
  run.oncancel = drop;
  window.setTimeout(drop, duration + 500);
}

// Copies waiting for their screen to go (playWhenGone).
let waiting = 0;

// The copy holds still over the screen until the screen itself has gone, so the next one is in place under it before it
// moves: a move to another page can take a moment to arrive, and a copy moving over the same screen shows nothing. If the
// screen is still there after a while, it moves anyway.
function playWhenGone(el: HTMLElement, ghost: HTMLElement, frames: Keyframe[], duration: number, easing: string, onStart?: () => void) {
  waiting++;
  const since = performance.now();
  const check = () => {
    if (el.isConnected && performance.now() - since < 1500) return void requestAnimationFrame(check);
    waiting--;
    onStart?.();
    play(ghost, frames, duration, easing);
  };
  requestAnimationFrame(check);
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
  return waiting > 0 || performance.now() - foldedAt < 1200;
}

// Leaving a call screen while the call goes on: the screen folds up into the call bar, still the call's dark until it is
// nearly there, and fades as the bar comes in over it.
export function foldIntoBar(el: HTMLElement | null, still: boolean) {
  if (still) return;
  foldedAt = performance.now();
  const held = ghostOf(el);
  if (!held) return;
  const { ghost, r } = held;
  // Held still over the screen until the screen itself has gone and the next one is in place under it (as playWhenGone).
  waiting++;
  const since = performance.now();
  const check = () => {
    if (el!.isConnected && performance.now() - since < 1500) return void requestAnimationFrame(check);
    waiting--;
    foldedAt = performance.now();
    // Where the bar really is, if it is in the page by now; else where it will be.
    const there = document.querySelector("[data-call-mini], [data-group-call-mini]")?.getBoundingClientRect();
    const box = there && there.width > 0 ? { left: there.left, top: there.top, right: there.right, bottom: there.bottom } : barBox(r);
    windowMove(ghost, r, box, false, 430);
  };
  requestAnimationFrame(check);
}

// Closing a call that's over: the screen fades off the one behind it, easing back a touch as it goes.
export function fadeAway(el: HTMLElement | null, still: boolean) {
  if (still) return;
  const held = ghostOf(el);
  if (!held) return;
  playWhenGone(el!, held.ghost, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(1.015)" }], 300, EASE_CSS);
}
