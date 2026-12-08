// How a call screen comes and goes. It opens out of the key that placed or returned to the call: a circle growing from the
// tap (Android's in-call reveal), or, from the call bar, the bar unfolding to the whole screen. Left while the call goes on, it
// folds back into the bar where the bar will be: across the top on a phone, the card at the foot of the chat list on a
// computer. Once the call is over it fades off the screen behind it. Under reduced motion it only fades in, and goes at once.
//
// The folding and fading are done on a copy of the screen held over the page, so the next screen comes in still under it
// (holdNextMove) and nothing waits for the motion; the copy waits for the next screen, and moves once it's there. The copy's pictures are stills: the call's sound stays with the real ones.
import { EASE_CSS } from "./motion";
import { holdNextMove } from "./shell";
import { motionReduced } from "./spring-css";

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
      if (!(e.target instanceof Element && e.target.closest("[data-opens-call]"))) return;
      revealAtTap(e.clientX, e.clientY);
      holdPage();
    },
    { capture: true },
  );
}

// The call's stage starts opening out of the tap at once, on a plain layer of its colour, before the call screen has arrived
// (its code and page take a moment, more on a phone): the tap is answered in the next frame, and when the screen comes it
// takes the circle over from wherever it has got to (enterCall), so the opening is one movement however long it waited.
const REVEAL_MS = 480;
let early: { layer: HTMLElement; x: number; y: number; at: number } | null = null;
function dropEarly(fade = false) {
  const was = early;
  early = null;
  if (!was) return;
  if (!fade) return was.layer.remove();
  const run = was.layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: EASE_CSS, fill: "forwards" });
  run.addEventListener("finish", () => was.layer.remove());
  window.setTimeout(() => was.layer.remove(), 400);
}
function revealAtTap(x: number, y: number) {
  dropEarly();
  if (motionReduced() || !(x || y)) return;
  const w = window.innerWidth;
  const h = window.innerHeight;
  const far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.setAttribute("data-call-opening", "");
  Object.assign(layer.style, { position: "fixed", inset: "0", zIndex: "83", background: "var(--call-stage)", pointerEvents: "none", willChange: "clip-path" });
  document.body.appendChild(layer);
  layer.animate([{ clipPath: `circle(22px at ${x}px ${y}px)` }, { clipPath: `circle(${far}px at ${x}px ${y}px)` }], { duration: REVEAL_MS, easing: EASE_CSS, fill: "forwards" });
  const mine = { layer, x, y, at: performance.now() };
  early = mine;
  // No call screen came (the call couldn't start): the stage goes again rather than standing over the page.
  window.setTimeout(() => {
    if (early === mine) dropEarly(true);
  }, 3000);
}

// A call bar as the fold needs it: where it is, where the person's picture stands in it (its tile, data-call-tile), and how
// round its corners are.
interface Bar {
  box: Box;
  tile: Box | null;
  round: number;
  // The person's face in the tile (data-call-tile-face), kept out of sight while the screen's own is carried to its place.
  face: HTMLElement | null;
}
const boxOf = (r: DOMRect): Box => ({ left: r.left, top: r.top, right: r.right, bottom: r.bottom });
function barOf(el: Element): Bar {
  const tile = el.querySelector("[data-call-tile]")?.getBoundingClientRect();
  return {
    box: boxOf(el.getBoundingClientRect()),
    tile: tile && tile.width > 0 ? boxOf(tile) : null,
    round: parseFloat(getComputedStyle(el).borderTopLeftRadius) || 22,
    face: el.querySelector<HTMLElement>("[data-call-tile-face]"),
  };
}

// The call bar that was tapped to come back to the call (call-mini.tsx).
let bar: { bar: Bar; at: number } | null = null;
export function openFromBar(el: Element | null) {
  if (!el) return;
  bar = { bar: barOf(el), at: performance.now() };
  holdPage();
}

const inset = (b: Box, r: DOMRect, round: number) => `inset(${b.top - r.top}px ${r.right - b.right}px ${r.bottom - b.bottom}px ${b.left - r.left}px round ${round}px)`;
const WHOLE = "inset(0px 0px 0px 0px round 0px)";

// The call screen arriving. Called as its stage is put in the page, before it is drawn.
export function enterCall(el: HTMLElement, still: boolean) {
  const r = el.getBoundingClientRect();
  const now = performance.now();
  const from = bar && now - bar.at < 1500 ? bar.bar : null;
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
    // kept out of sight under it until it is whole. The copy then clears off the screen (a picture that has come up on
    // the screen meanwhile, which the copy doesn't have, comes in with that and not at a stroke).
    const copy = ghostOf(el, 82, false);
    if (copy) {
      el.style.visibility = "hidden";
      // The bar it opens out of is on the copy of the page by now.
      const run = windowMove(copy.ghost, copy.r, { ...from, face: page?.querySelector<HTMLElement>("[data-call-tile-face]") ?? null }, true, 420);
      let shown = false;
      const show = () => {
        if (shown) return;
        shown = true;
        el.style.visibility = "";
      };
      run.addEventListener("finish", show);
      run.addEventListener("cancel", show);
      window.setTimeout(show, 1100);
      return opened(run);
    }
    return opened(el.animate([{ clipPath: inset(from.box, r, from.round) }, { clipPath: WHOLE }], { duration: 440, easing: FOLD }));
  }
  // The stage already opening from the tap (revealAtTap): the screen goes on from where it has got to, and the plain layer
  // under it goes. Past its end, the screen is simply there, under a layer that clears off it.
  const opening = early && now - early.at < 3000 ? early : null;
  if (opening) {
    const elapsed = now - opening.at;
    if (elapsed >= REVEAL_MS) {
      dropEarly(true);
      return opened();
    }
    early = null;
    const x = opening.x - r.left;
    const y = opening.y - r.top;
    const far = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
    const run = el.animate([{ clipPath: `circle(22px at ${x}px ${y}px)` }, { clipPath: `circle(${far}px at ${x}px ${y}px)` }], { duration: REVEAL_MS, easing: EASE_CSS, delay: -elapsed });
    // The layer goes once the screen has drawn over it.
    requestAnimationFrame(() => requestAnimationFrame(() => opening.layer.remove()));
    return opened(run);
  }
  if (at && at.x >= r.left && at.x <= r.right && at.y >= r.top && at.y <= r.bottom) {
    const x = at.x - r.left;
    const y = at.y - r.top;
    const far = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
    return opened(el.animate([{ clipPath: `circle(22px at ${x}px ${y}px)` }, { clipPath: `circle(${far}px at ${x}px ${y}px)` }], { duration: REVEAL_MS, easing: EASE_CSS }));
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
  // Theirs is told apart from this person's own and from the soft copy behind a picture shown whole.
  canvas.setAttribute("data-call-still", v.hasAttribute("data-call-picture") ? "theirs" : "");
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
  // A copy's CSS animations would start again from their first frame (a card that grew in would vanish and grow again):
  // the copy shows everything as it stands (globals.css, [data-motion-copy]).
  ghost.setAttribute("data-motion-copy", "");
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

// Whether an element can be seen: not hidden, and not faded out by anything it stands in.
function onShow(el: HTMLElement): boolean {
  if (typeof el.checkVisibility === "function") return el.checkVisibility({ opacityProperty: true, visibilityProperty: true, checkOpacity: true, checkVisibilityCSS: true });
  for (let n: HTMLElement | null = el; n; n = n.parentElement) {
    const style = getComputedStyle(n);
    if (style.visibility === "hidden" || style.display === "none" || Number(style.opacity) === 0) return false;
  }
  return true;
}

// The screen as a window that closes down to the call bar, or opens out of it.
//
// The window is four boxes, one in the next, each the screen's size with the bar's round corners and each cutting off what
// is outside it. Folding, each slides until one of its corners is on the same corner of the bar: what all four still show is
// then exactly the bar, round at every corner, and on the way a window that closes in from every side.
//
// What is carried from the screen to the bar is the person: their face leaves its place on the screen and lands on their
// face in the bar's tile, the same size, and is the bar's own from then on (the bar's is kept out of sight until it has
// landed; nothing fades into anything). The rest of the screen draws back about the face as it goes, and the stage's light
// stays where it is, the window closing over it. A video call's whole picture goes to the tile it fills, the same way.
//
// Every part is a slide, a scale or a fade of pictures already drawn, which the phone itself runs: nothing is drawn again,
// and a page loading underneath at the same time can't hold it up. (Before, the copy was cut to shape again at every
// frame, in step with whatever else the page was doing: it stuttered whenever the next screen took a moment to arrive,
// which was every time.)
function windowMove(ghost: HTMLElement, r: DOMRect, to: Bar, opening: boolean, duration: number): Animation {
  const W = r.width;
  const H = r.height;
  // The bar's edges, measured from the screen's corner.
  const L = to.box.left - r.left;
  const T = to.box.top - r.top;
  const R = to.box.right - r.left;
  const B = to.box.bottom - r.top;
  const z = Number(ghost.style.zIndex) || 80;

  // What is carried, and where it lands. The copy still stands where the screen stood, so its parts can be measured.
  // The other person's picture, where it is drawn (the whole screen, or its card on a wide window); failing that, any
  // picture that fills most of the screen.
  const stills = [...ghost.querySelectorAll<HTMLElement>("[data-call-still]")];
  const theirs = stills.find((el) => el.getAttribute("data-call-still") === "theirs")?.getBoundingClientRect();
  const picture = theirs && theirs.width > 120 && theirs.height > 120 ? theirs : stills.map((el) => el.getBoundingClientRect()).find((b) => b.width * b.height > W * H * 0.6);
  // Their face is carried only where it is on show: under a picture it is still in the page, faded out.
  const faceEl = picture ? null : ghost.querySelector<HTMLElement>("[data-call-face]");
  const faceBox = faceEl?.getBoundingClientRect();
  const face = faceEl && faceBox && faceBox.width > 8 && faceBox.height > 8 && onShow(faceEl) ? { el: faceEl, box: faceBox } : null;
  const tile = to.tile;
  let fx = W / 2;
  let fy = H * 0.36;
  let tx = (L + R) / 2;
  let ty = (T + B) / 2;
  let small = 0.58;
  if (tile && (picture || face)) {
    const tw = tile.right - tile.left;
    const th = tile.bottom - tile.top;
    tx = (tile.left + tile.right) / 2 - r.left;
    ty = (tile.top + tile.bottom) / 2 - r.top;
    if (picture) {
      // The whole picture, down to the tile it fills.
      fx = picture.left + picture.width / 2 - r.left;
      fy = picture.top + picture.height / 2 - r.top;
      small = Math.max(tw / picture.width, th / picture.height);
    } else if (face) {
      // Their face, down to the size it has in the tile.
      fx = face.box.left + face.box.width / 2 - r.left;
      fy = face.box.top + face.box.height / 2 - r.top;
      small = (Math.min(tw, th) * 0.71) / Math.max(face.box.width, face.box.height);
    }
  }

  const ground = getComputedStyle(ghost).backgroundColor;
  const stage = !ground || ground === "transparent" || ground === "rgba(0, 0, 0, 0)" ? "var(--call-stage, #121110)" : ground;
  const layer = (first: boolean) => {
    const el = document.createElement("div");
    Object.assign(el.style, { position: first ? "fixed" : "absolute", left: first ? `${r.left}px` : "0px", top: first ? `${r.top}px` : "0px", width: `${W}px`, height: `${H}px`, pointerEvents: "none", willChange: "transform" });
    return el;
  };
  const pane = (first: boolean) => {
    const el = layer(first);
    Object.assign(el.style, { overflow: "hidden", borderRadius: `${to.round}px` });
    return el;
  };
  const panes = [pane(true), pane(false), pane(false), pane(false)];
  const win = panes[0];
  win.setAttribute("aria-hidden", "true");
  win.inert = true;
  win.style.zIndex = String(z);
  win.style.willChange = "transform, opacity";
  panes[3].style.background = stage;
  panes[0].appendChild(panes[1]);
  panes[1].appendChild(panes[2]);
  panes[2].appendChild(panes[3]);
  // The stage's light, out of the copy and under it: it keeps its place and size (drawn back with the rest, its edge
  // would show against the window's ground).
  const lights = [...ghost.querySelectorAll<HTMLElement>("[data-call-light]")];
  const back = lights.length ? layer(false) : null;
  if (back) {
    for (const light of lights) back.appendChild(light);
    panes[3].appendChild(back);
  }
  Object.assign(ghost.style, { position: "absolute", left: "0px", top: "0px", zIndex: "", background: "transparent", transformOrigin: "0 0", willChange: "transform" });
  panes[3].appendChild(ghost);
  document.body.appendChild(win);

  // Folded, each box has slid until its own corner is the bar's: the first its top start corner, then top end, bottom
  // start, bottom end. Each is moved from where the one round it stands.
  const slides: [number, number][] = [
    [L, T],
    [R - W - L, 0],
    [L - R + W, B - H - T],
    [R - W - L, 0],
  ];
  const timing: KeyframeAnimationOptions = { duration, easing: FOLD, fill: "both" };
  const ends = <K extends Keyframe>(whole: K, folded: K) => (opening ? [folded, whole] : [whole, folded]);
  const slide = (x: number, y: number) => ends({ transform: "translate(0px, 0px)" }, { transform: `translate(${x}px, ${y}px)` });
  const runs = panes.map((el, i) => el.animate(slide(slides[i][0], slides[i][1]), timing));
  // What stands in the last box is kept where it was against that box's slide: the light as it is, the copy drawing
  // back about what is carried.
  back?.animate(slide(W - R, H - B), timing);
  ghost.animate(ends({ transform: "translate(0px, 0px) scale(1)" }, { transform: `translate(${tx - small * fx - (R - W)}px, ${ty - small * fy - (B - H)}px) scale(${small})` }), timing);

  // Their face, on its own over the window, from its place on the screen to its place in the tile.
  let carried: HTMLElement | null = null;
  if (face && tile) {
    carried = face.el.cloneNode(true) as HTMLElement;
    carried.removeAttribute("data-call-face");
    carried.setAttribute("aria-hidden", "true");
    carried.inert = true;
    Object.assign(carried.style, { position: "fixed", left: `${face.box.left}px`, top: `${face.box.top}px`, width: `${face.box.width}px`, height: `${face.box.height}px`, margin: "0", zIndex: String(z + 1), pointerEvents: "none", transformOrigin: "50% 50%", willChange: "transform" });
    face.el.style.visibility = "hidden";
    if (to.face) to.face.style.visibility = "hidden";
    document.body.appendChild(carried);
    carried.animate(ends({ transform: "translate(0px, 0px) scale(1)" }, { transform: `translate(${tx - fx}px, ${ty - fy}px) scale(${small})` }), timing);
  }
  // Landed: the face is the bar's own again (closing), or the screen's (opening: the copy's, until the copy has cleared).
  let landed = false;
  const land = () => {
    if (landed) return;
    landed = true;
    carried?.remove();
    if (to.face) to.face.style.visibility = "";
    if (face) face.el.style.visibility = "";
  };

  const run = runs[0];
  const drop = () => {
    land();
    win.remove();
  };
  if (opening) {
    // It is there almost at once; whole, it clears off the screen that is now under it.
    win.animate([{ opacity: 0 }, { opacity: 1, offset: 0.22 }, { opacity: 1 }], { duration, fill: "both" });
    const clear = () => {
      land();
      const off = win.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: "ease-out", fill: "both" });
      off.addEventListener("finish", drop);
      off.addEventListener("cancel", drop);
    };
    run.addEventListener("finish", clear);
    run.addEventListener("cancel", drop);
    window.setTimeout(drop, duration + 900);
  } else {
    // It stays the screen until it is most of the way there, then clears off the bar that is waiting under it.
    win.animate([{ opacity: 1 }, { opacity: 1, offset: 0.45 }, { opacity: 0 }], { duration, fill: "both" });
    run.addEventListener("finish", drop);
    run.addEventListener("cancel", drop);
    window.setTimeout(drop, duration + 600);
  }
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
function barBox(r: DOMRect): Bar {
  const rtl = document.documentElement.dir === "rtl";
  if (window.matchMedia("(min-width: 768px)").matches) {
    const width = Math.min(336, r.width - 104);
    const left = rtl ? r.right - 88 - width : r.left + 88;
    return { box: { left, right: left + width, top: r.bottom - 20 - 64, bottom: r.bottom - 20 }, tile: null, round: 22, face: null };
  }
  const top = r.top + safeTop() + 6;
  const box = { left: r.left + 12, right: r.right - 12, top, bottom: top + 64 };
  // The picture's tile: 56 by 48, 8 in from the bar's start.
  const tileLeft = rtl ? box.right - 8 - 56 : box.left + 8;
  return { box, tile: { left: tileLeft, right: tileLeft + 56, top: top + 8, bottom: top + 56 }, round: 22, face: null };
}

// When a call screen last folded into its bar: the bar it lands on is in place from the first frame (justFolded), so the
// page under it doesn't move after the fold.
let foldedAt = -Infinity;
export function justFolded() {
  return waiting > 0 || performance.now() - foldedAt < 1200;
}

// A call screen leaving while its call goes on without a key of its own having folded it (the phone's back gesture, the
// browser's back): it folds into the bar all the same. Called as the screen goes, while it is still in the page.
export function foldIfLeft(el: HTMLElement | null, still: boolean) {
  if (waiting > 0 || performance.now() - foldedAt < 600 || !el?.isConnected) return;
  foldIntoBar(el, still);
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
    // Gone means out of the page, or hidden in it (a screen the router keeps for coming back to).
    if (el!.isConnected && el!.getClientRects().length > 0 && performance.now() - since < 1500) return void requestAnimationFrame(check);
    waiting--;
    foldedAt = performance.now();
    // Where the bar really is, if it is in the page by now; else where it will be.
    const there = [...document.querySelectorAll("[data-call-mini], [data-group-call-mini]")].find((el) => !el.closest("[inert]") && el.getBoundingClientRect().width > 0);
    windowMove(ghost, r, there ? barOf(there) : barBox(r), false, 430);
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
