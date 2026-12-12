"use client";

import type { Layers } from "./screen-push";
import { springCss } from "./spring-css";

// The Plus "Portrait" header's way into a chat's info and back (chat-morph.ts asks for it, screen-push.tsx plays it): loaded
// with the portrait header (portrait-head.tsx), so no other chat carries it.

// The portrait chat header's way into the info (chat-morph.ts), asked for after another app's: the info grows out of the
// picture that was tapped, from a small page round it to the whole screen, as the chat fades behind it; back is a quick
// cross-fade. Asked for just before the address changes, with where the picture is; good for one move.
let zoomAt = -Infinity;
let zoomPoint: { x: number; y: number } | null = null;
// The screen being left starts to fade the moment the tap lands (`lead`), before the address has changed and the other
// screen is drawn; the move then carries on from wherever that fade has got to.
let leadRun: Animation | null = null;
export function zoomNextPush(at: { x: number; y: number } | null, lead?: HTMLElement | null) {
  zoomAt = performance.now();
  zoomPoint = at;
  leadRun?.cancel();
  // Faded all the way (not held half-way, which read as a grey wash over the chat while the info was drawn).
  leadRun = lead ? lead.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: "cubic-bezier(0.3, 0, 0.2, 1)", fill: "forwards" }) : null;
  const mine = leadRun;
  // If no move comes (the address didn't change), the screen is itself again. (Drawing the next screen can take a second
  // or more on a slow phone.)
  window.setTimeout(() => {
    if (leadRun !== mine) return;
    mine?.cancel();
    leadRun = null;
  }, 2500);
}
// Fast out of the picture and quick to settle, as the other app's does (most of the way in a tenth of a second, still in a
// quarter of a second: a longer tail read as the page creeping); back is a cross-fade short enough not to show both.
const ZOOM_MS = 280;
const ZOOM_EASE = "cubic-bezier(0.2, 0.9, 0.3, 1)";
const ZOOM_FROM = 0.24;
const FADE_MS = 170;
const BACK_MS = 120;
// Where a zoom cut short had got to (back tapped as the info grew, or the info opened again as it faded): the next one turns
// round from there.
export type ZoomState = { opacity: number; transform: string; origin: string; under: number };
export function zoom(layers: Layers, into: boolean, was: ZoomState | null): { anims: Animation[]; origin: string } {
  const { over, under, shade } = layers;
  const at = zoomPoint;
  zoomAt = -Infinity;
  zoomPoint = null;
  // Where the tap's own fade had got to, read before it is let go.
  const lead = { over: Number(getComputedStyle(over ?? document.body).opacity), under: under ? Number(getComputedStyle(under).opacity) : 1 };
  leadRun?.cancel();
  leadRun = null;
  if (!over) return { anims: [], origin: "" };
  const box = over.getBoundingClientRect();
  const origin = was?.origin || (at ? `${at.x - box.left}px ${at.y - box.top}px` : "50% 0px");
  const fill: KeyframeAnimationOptions = { fill: "both" };
  const anims: Animation[] = [];
  if (shade) anims.push(shade.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 1, ...fill }));
  if (into) {
    const from = was?.transform && was.transform !== "none" ? was.transform : was ? "none" : `scale(${ZOOM_FROM})`;
    const opacity = was?.opacity ?? 0;
    // The page's side shadow (for a slide) is left off while it grows.
    const grow = [
      over.animate([{ transformOrigin: origin, transform: from, boxShadow: "none" }, { transformOrigin: origin, transform: "none", boxShadow: "none" }], { duration: from === "none" ? 1 : ZOOM_MS, easing: ZOOM_EASE, ...fill }),
      over.animate([{ opacity }, { opacity: 1 }], { duration: Math.max(40, 110 * (1 - opacity)), easing: "ease-out", ...fill }),
    ];
    // The info is drawn in the frame it arrives, and on a phone that frame (and the next) can take a while; started then, the
    // growth was a third done before it was first seen, and the page jumped in big. It waits, small and unseen, until the
    // page has been drawn, then grows from the start.
    if (!was) {
      for (const g of grow) g.pause();
      requestAnimationFrame(() => requestAnimationFrame(() => grow.forEach((g) => g.playState === "paused" && g.play())));
    }
    anims.push(...grow);
    const u = was?.under ?? lead.under;
    if (under) anims.push(under.animate([{ opacity: u }, { opacity: 0 }], { duration: Math.max(40, FADE_MS * u), easing: "ease-out", ...fill }));
  } else {
    const opacity = was?.opacity ?? lead.over;
    const ms = Math.max(40, BACK_MS * opacity);
    const keep = was?.transform && was.transform !== "none" ? was.transform : "none";
    anims.push(over.animate([{ opacity, transformOrigin: origin, transform: keep, boxShadow: "none" }, { opacity: 0, transformOrigin: origin, transform: keep, boxShadow: "none" }], { duration: ms, easing: "ease-out", ...fill }));
    if (under) anims.push(under.animate([{ opacity: was?.under ?? 1 }, { opacity: 1 }], { duration: ms, easing: "ease-out", ...fill }));
  }
  return { anims, origin };
}

// The portrait header's way into the info, as a morph: the picture leaves the header and becomes the info's own picture, the
// name leaves its tile and becomes the info's title, while the chat fades out and the rest of the info fades in round them.
// Back is the same the other way.
//
// They fly from the tap itself, not once the other screen is drawn: drawing the info takes a moment on a phone (a few tenths
// of a second on a slow one), and a picture that waited for it sat still over an empty page. So the picture and the name are
// copies laid over the page, moved by transform alone (the phone's compositor runs that, whatever the page is busy with),
// straight to where the info's own stood the last time it opened at this width (kept on this device; worked out from the
// info's layout the first time). Once the info is drawn it says where they really go, and a copy that was headed a little
// off is steered there from wherever it has got to, on the same flight. Each lands as its real one shows.
//
// The name is two copies flying together, one set as the header's name and one as the info's title, sized to match at every
// step and crossed over early in the flight: one copy scaled from one size to the other read as the wrong weight at the
// start and soft at the end.
type Box = { l: number; t: number; w: number; h: number };
type Words = { box: Box; font: string; ls: string };
type Spots = { pic: Box; name: Words };
const SPOTS_KEY = "parley.morphSpots";
const FLY = springCss(0.42, 0.1);
const FLY_BACK = springCss(0.36, 0);
// The crossing over of the name's two copies, early in the flight.
const CROSS_MS = 150;
// A copy headed a little off is steered on to where it really goes on this curve.
const STEER = "cubic-bezier(0.2, 0.8, 0.3, 1)";

const boxOf = (r: DOMRect): Box => ({ l: r.left, t: r.top, w: r.width, h: r.height });
function wordsOf(el: HTMLElement, r: DOMRect): Words {
  const cs = getComputedStyle(el);
  return { box: boxOf(r), font: `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize}/${cs.lineHeight} ${cs.fontFamily}`, ls: cs.letterSpacing };
}
function readSpots(): Record<string, { info?: Spots; head?: Spots }> {
  try {
    const all = JSON.parse(localStorage.getItem(SPOTS_KEY) ?? "{}");
    return all && typeof all === "object" ? all : {};
  } catch {
    return {};
  }
}
function spotsOf(side: "info" | "head"): Spots | null {
  return readSpots()[String(window.innerWidth)]?.[side] ?? null;
}
function keepSpots(side: "info" | "head", spots: Spots) {
  const all = readSpots();
  const k = String(window.innerWidth);
  const was = all[k]?.[side];
  // Unchanged: nothing written.
  if (was && Math.abs(was.pic.t - spots.pic.t) < 0.5 && Math.abs(was.pic.l - spots.pic.l) < 0.5 && Math.abs(was.name.box.t - spots.name.box.t) < 0.5 && was.name.font === spots.name.font) return;
  const next = { [k]: { ...all[k], [side]: spots } };
  // A few widths at most (a phone turned on its side, a window resized).
  for (const key of Object.keys(all).slice(-5)) if (key !== k) next[key] = all[key];
  try {
    localStorage.setItem(SPOTS_KEY, JSON.stringify(next));
  } catch {
    // Storage blocked: the info's layout is worked out each time.
  }
}
function safeTop(): number {
  const probe = document.createElement("div");
  probe.style.cssText = "position:fixed;top:0;left:0;width:1px;height:env(safe-area-inset-top);visibility:hidden;pointer-events:none";
  document.body.appendChild(probe);
  const h = probe.offsetHeight;
  probe.remove();
  return h;
}
// Where the info's picture and title stand, from its layout (info.tsx), the first time it opens at this width: its header
// bar, then the band (a third as tall as it is wide, inside the page's margins), the picture over its foot, the name under.
function guessInfo(): Spots {
  const w = window.innerWidth;
  const top = safeTop() + 62 + (w - 32) / 3 - 52;
  const family = getComputedStyle(document.body).fontFamily;
  return {
    pic: { l: (w - 104) / 2, t: top, w: 104, h: 104 },
    name: { box: { l: w / 2, t: top + 114, w: 0, h: 30 }, font: `normal 700 24px/30px ${family}`, ls: "-0.48px" },
  };
}

function rectOk(r: DOMRect | Box) {
  const b = r instanceof DOMRect ? boxOf(r) : r;
  return b.w > 1 && b.h > 1 && b.t + b.h > 0 && b.t < window.innerHeight && b.l + b.w > 0 && b.l < window.innerWidth;
}

// A copy of `el` laid over the page exactly where it is.
function copyAt(el: HTMLElement, r: DOMRect | Box): HTMLElement {
  const b = r instanceof DOMRect ? boxOf(r) : r;
  const copy = el.cloneNode(true) as HTMLElement;
  for (const img of copy.querySelectorAll("img")) img.decoding = "sync";
  copy.removeAttribute("id");
  // Not to be found as the thing it copies (a test, or the next morph, looking for the real one).
  for (const name of copy.getAttributeNames()) if (name.startsWith("data-") && name !== "data-avatar") copy.removeAttribute(name);
  copy.setAttribute("aria-hidden", "true");
  copy.setAttribute("data-morph-copy", "");
  const cs = getComputedStyle(el);
  Object.assign(copy.style, {
    position: "fixed",
    left: `${b.l}px`,
    top: `${b.t}px`,
    width: `${b.w}px`,
    height: `${b.h}px`,
    margin: "0",
    zIndex: "90",
    pointerEvents: "none",
    transformOrigin: "0 0",
    willChange: "transform, opacity",
    color: cs.color,
    font: cs.font,
    letterSpacing: cs.letterSpacing,
    whiteSpace: "nowrap",
    transition: "none",
  });
  document.body.appendChild(copy);
  return copy;
}

function hide(els: HTMLElement[]) {
  for (const el of els) el.style.setProperty("visibility", "hidden");
}
function show(els: HTMLElement[]) {
  for (const el of els) el.style.removeProperty("visibility");
}

// A picture in flight: its copy (drawn as big as it lands, scaled down to where it starts, so it stays sharp as it grows),
// where it started, and how big it was drawn.
type PicFlight = { el: HTMLElement; anim: Animation; from: Box; size: number; hidden: HTMLElement[] };
// A name in flight: its two copies (`to` set as where it lands, `from` as where it left), both centred on the same point.
type NameFlight = { to: HTMLElement; from: HTMLElement; moves: [Animation, Animation]; centre: { x: number; y: number }; heights: { to: number; from: number }; hidden: HTMLElement[] };
// A flight, from the tap until both copies have landed (`landed`), and what it hid along the way (`also`: the page's own
// picture and title it lands on). Only one is ever on the screen: a tap while one is flying (back before the info has
// settled, in again before the chat has) ends the one flying (copies gone, everything it hid shown) and the new one sets off
// from wherever its copies had got to, so it never snaps back to where the last one began.
type Flight = { pic: PicFlight | null; name: NameFlight | null; at: number; into: boolean; landed: boolean; dead: boolean; also: HTMLElement[] };
let pending: Flight | null = null;
const flying = new Set<Flight>();
const makeFlight = (into: boolean, pic: PicFlight | null, name: NameFlight | null): Flight => {
  const f: Flight = { pic, name, at: performance.now(), into, landed: false, dead: false, also: [] };
  flying.add(f);
  return f;
};

// Ends every flight on the screen at once, and says where its picture and name were seen last (null: nothing flying).
function settleAll(): { pic: DOMRect | null; name: DOMRect | null } {
  let last: { pic: DOMRect | null; name: DOMRect | null } = { pic: null, name: null };
  for (const f of flying) {
    const name = f.name ? (Number(getComputedStyle(f.name.to).opacity) >= 0.5 ? f.name.to : f.name.from) : null;
    last = { pic: f.pic?.el.isConnected ? f.pic.el.getBoundingClientRect() : null, name: name?.isConnected ? name.getBoundingClientRect() : null };
    end(f);
  }
  flying.clear();
  pending = null;
  return last;
}
function end(f: Flight) {
  f.dead = true;
  flying.delete(f);
  for (const el of [f.pic?.el, f.name?.to, f.name?.from]) {
    if (!el) continue;
    for (const a of el.getAnimations()) a.cancel();
    el.remove();
  }
  show([...(f.pic?.hidden ?? []), ...(f.name?.hidden ?? []), ...f.also]);
}

// Whether a flight that way is under way and hasn't come to rest: a second tap then does nothing (a second back would go
// back twice, past the chat).
export function morphFlying(into: boolean): boolean {
  for (const f of flying) if (f.into === into && !f.landed && performance.now() - f.at < 2500) return true;
  return false;
}

function picFlight(pic: HTMLElement, from: DOMRect, to: Box, timing: { easing: string; duration: number }, ring: boolean): PicFlight {
  const size = to.w;
  const el = copyAt(pic, { l: from.left, t: from.top, w: size, h: size });
  const inner = el.firstElementChild as HTMLElement | null;
  // The initials drawn for the size it lands at (Avatar sets them by its own size).
  if (inner && !inner.querySelector("img")) inner.style.fontSize = `${Math.round(size * 0.36)}px`;
  el.style.setProperty("border-radius", "9999px");
  // The info's picture has the page's colour round it, where it stands over the band.
  if (ring) el.style.setProperty("box-shadow", "0 0 0 5px var(--background)");
  const k = from.width / size;
  el.style.transform = `scale(${k})`;
  const anim = el.animate([{ transform: `scale(${k})` }, { transform: picAt(from, to, size) }], { ...timing, fill: "forwards" });
  return { el, anim, from: boxOf(from), size, hidden: [pic] };
}
const picAt = (from: DOMRect | Box, to: Box, size: number) => {
  const f = from instanceof DOMRect ? boxOf(from) : from;
  return `translate(${px(to.l - f.l)}px, ${px(to.t - f.t)}px) scale(${(to.w / size).toFixed(4)})`;
};

// `src`: the name where it leaves, `dest`: how it is set where it lands (its box, its font).
function nameFlight(src: HTMLElement, r: DOMRect, dest: Words, timing: { easing: string; duration: number }): NameFlight {
  const centre = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  const from = copyAt(src, r);
  from.style.transformOrigin = "50% 50%";
  const to = copyAt(src, r);
  Object.assign(to.style, { font: dest.font, letterSpacing: dest.ls, width: "auto", height: "auto", opacity: "0", transformOrigin: "50% 50%" });
  const w = to.offsetWidth;
  const h = to.offsetHeight;
  to.style.left = `${centre.x - w / 2}px`;
  to.style.top = `${centre.y - h / 2}px`;
  const heights = { to: h, from: r.height };
  const k = r.height / h;
  to.style.transform = `scale(${k})`;
  const moves: [Animation, Animation] = [
    to.animate([{ transform: `scale(${k})` }, { transform: nameAt(centre, dest.box, h, h) }], { ...timing, fill: "forwards" }),
    from.animate([{ transform: "none" }, { transform: nameAt(centre, dest.box, dest.box.h, r.height) }], { ...timing, fill: "forwards" }),
  ];
  // The name set as it lands comes in over the one it leaves as, and only then does that one go: the two are the same size
  // and place all the way, so this reads as one name changing its type, never as two half-faded ones (a flicker).
  to.animate([{ opacity: 0 }, { opacity: 1 }], { duration: CROSS_MS * 0.5, easing: "ease-out", fill: "forwards" });
  from.animate([{ opacity: 1 }, { opacity: 1, offset: 0.45 }, { opacity: 0 }], { duration: CROSS_MS, easing: "linear", fill: "forwards" });
  return { to, from, moves, centre, heights, hidden: [src] };
}
// Moved from `centre` to the middle of `box`, and scaled from its own height `own` to `tall`.
const nameAt = (centre: { x: number; y: number }, box: Box, tall: number, own: number) =>
  `translate(${px(box.l + box.w / 2 - centre.x)}px, ${px(box.t + box.h / 2 - centre.y)}px) scale(${(tall / own).toFixed(4)})`;
const px = (n: number) => n.toFixed(2);

// A copy headed for `goal`, still on its way or landed: steered on from wherever it is now if `goal` isn't where it was
// going, else left to land. The animation to wait for either way.
function steer(el: HTMLElement, anim: Animation, goal: string): Animation {
  const kf = (anim.effect as KeyframeEffect | null)?.getKeyframes();
  const was = String(kf?.[kf.length - 1]?.transform ?? "");
  if (same(was, goal)) return anim;
  const now = getComputedStyle(el).transform;
  const t = anim.effect?.getComputedTiming();
  const left = Math.max(0, Number(t?.endTime ?? 0) - Number(anim.currentTime ?? 0));
  anim.cancel();
  return el.animate([{ transform: now === "none" ? "none" : now }, { transform: goal }], { duration: Math.max(220, Math.min(420, left)), easing: STEER, fill: "forwards" });
}
// Two transforms of the same form, nearly enough the same (under a pixel, a hundredth of the size).
function same(a: string, b: string) {
  const na = a.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
  const nb = b.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
  if (na.length !== nb.length) return false;
  return na.every((x, i) => Math.abs(x - nb[i]) < (i === na.length - 1 ? 0.01 : 0.75));
}

function dropPending() {
  const p = pending;
  pending = null;
  if (p) end(p);
}
// If no move comes (the address didn't change), everything is put back.
function expire(mine: Flight, fading?: Animation) {
  window.setTimeout(() => {
    if (pending === mine) dropPending();
    if (fading && leadRun === fading) {
      fading.cancel();
      leadRun = null;
    }
  }, 2500);
}

// From the tap: the picture and the name lift off the header and set off for the info's, and the chat starts to fade under
// them.
export function morphNextPush(from: { avatar: HTMLElement | null; name: HTMLElement | null }, lead?: HTMLElement | null) {
  // A flight home still under way (back, then straight in again): it ends, and this one leaves from where it had got to.
  const was = settleAll();
  const pic = from.avatar?.querySelector<HTMLElement>("[data-avatar]") ?? null;
  const title = from.name?.querySelector<HTMLElement>("[data-portrait-title]") ?? null;
  const at = pic?.getBoundingClientRect();
  const tr0 = title?.getBoundingClientRect();
  const land = spotsOf("info") ?? guessInfo();
  // Where the header's stand, for the way back (its picture as big as it stands, not as pressed).
  if (pic && at && title && tr0 && rectOk(at) && rectOk(tr0)) {
    const w = pic.offsetWidth || at.width;
    keepSpots("head", { pic: { l: at.left + at.width / 2 - w / 2, t: at.top + at.height / 2 - w / 2, w, h: w }, name: wordsOf(title, tr0) });
  }
  const pr = was.pic && rectOk(was.pic) ? was.pic : at;
  const tr = was.name && rectOk(was.name) ? was.name : tr0;
  const f = makeFlight(true, pic && pr && rectOk(pr) ? picFlight(pic, pr, land.pic, FLY, true) : null, title && tr && rectOk(tr) ? nameFlight(title, tr, land.name, FLY) : null);
  hide([...(f.pic?.hidden ?? []), ...(f.name?.hidden ?? [])]);
  pending = f;
  // The chat stays as it is until the info is drawn over it (faded at the tap, the screen stood empty for the moment the info
  // took to draw: a flicker). The picture and the name are already on their way.
  void lead;
  zoomNextPush(pr ? { x: pr.left + pr.width / 2, y: pr.top + pr.height / 2 } : null, null);
  expire(f);
}

// From the info's back arrow: the picture and the name set off for the header's at once (where they stood when the info was
// opened), before the chat is drawn under them; the screens cross over once it is. False when they can't (nothing kept, the
// info scrolled away from them): the move is then a plain cross-fade.
export function morphBackNow(): boolean {
  // A flight in still under way (in, then straight back): it ends, and this one leaves from where it had got to.
  const was = settleAll();
  const over = document.querySelector<HTMLElement>("[data-push-over]");
  const pic = over?.querySelector<HTMLElement>("[data-info-avatar] [data-avatar]") ?? null;
  const title = over?.querySelector<HTMLElement>("[data-info-name]") ?? null;
  const box = was.pic && rectOk(was.pic) ? was.pic : over?.querySelector<HTMLElement>("[data-info-avatar]")?.getBoundingClientRect();
  const tr = was.name && rectOk(was.name) ? was.name : title?.getBoundingClientRect();
  const head = spotsOf("head");
  if (!pic || !title || !box || !tr || !head || !rectOk(box) || !rectOk(tr)) return false;
  const f = makeFlight(false, picFlight(pic, box, head.pic, FLY_BACK, false), nameFlight(title, tr, head.name, FLY_BACK));
  // The picture leaves the info's ring behind it as it goes.
  f.pic?.el.animate([{ boxShadow: "0 0 0 5px var(--background)" }, { boxShadow: "0 0 0 0px var(--background)" }], { duration: 160, easing: "ease-out", fill: "forwards" });
  hide([...(f.pic?.hidden ?? []), ...(f.name?.hidden ?? [])]);
  pending = f;
  zoomAt = performance.now();
  zoomPoint = null;
  // The info stays until the chat is drawn under it, and then dissolves off it (morph, below). Faded here, at the tap, it went
  // with nothing under it yet (the chat isn't drawn while its info is up): the screen emptied and the chat popped in after.
  leadRun?.cancel();
  leadRun = null;
  expire(f);
  return true;
}

// Lands what is flying on the page's own picture and title (`pic`, `name`, where they really stand), each as its copy comes
// to rest and `settled` has (the page's own rise), and returns the moves to wait for.
function land(p: Flight, to: { pic: HTMLElement | null; picBox: Box | null; name: HTMLElement | null; nameBox: Box | null }, settled: Promise<unknown>): Animation[] {
  const out: Animation[] = [];
  // Each lands as its moves and `settled` are done, unless the flight was ended first (another tap): then it was put back
  // already, and nothing more is done.
  let waiting = 0;
  const after = (moves: Animation[], done: () => void) => {
    waiting++;
    let once = false;
    const go = () => {
      if (once || p.dead) return;
      once = true;
      done();
      if (--waiting === 0) {
        p.landed = true;
        flying.delete(p);
      }
    };
    Promise.all([...moves.map((m) => m.finished), settled]).then(go, go);
  };
  if (p.pic && to.pic && to.picBox && rectOk(to.picBox)) {
    const fl = p.pic;
    const real = to.pic;
    hide([real]);
    p.also.push(real);
    const a = steer(fl.el, fl.anim, picAt(fl.from, to.picBox, fl.size));
    out.push(a);
    after([a], () => {
      show([real, ...fl.hidden]);
      fl.el.remove();
    });
  } else if (p.pic) {
    p.pic.el.remove();
    show(p.pic.hidden);
  }
  if (p.name && to.name && to.nameBox && rectOk(to.nameBox)) {
    const fl = p.name;
    const real = to.name;
    hide([real]);
    p.also.push(real);
    const moves = [steer(fl.to, fl.moves[0], nameAt(fl.centre, to.nameBox, to.nameBox.h, fl.heights.to)), steer(fl.from, fl.moves[1], nameAt(fl.centre, to.nameBox, to.nameBox.h, fl.heights.from))];
    out.push(...moves);
    after(moves, () => {
      show([real, ...fl.hidden]);
      fl.to.remove();
      fl.from.remove();
    });
  } else if (p.name) {
    p.name.to.remove();
    p.name.from.remove();
    show(p.name.hidden);
  }
  if (waiting === 0) {
    p.landed = true;
    flying.delete(p);
  }
  return out;
}

export function morph(layers: Layers, into: boolean): Animation[] | null {
  const { over, under, shade } = layers;
  if (!over || !under) return null;
  const infoPic = over.querySelector<HTMLElement>("[data-info-avatar] [data-avatar]");
  const infoName = over.querySelector<HTMLElement>("[data-info-name]");
  const headPic = under.querySelector<HTMLElement>("[data-portrait-avatar] [data-avatar]");
  const headName = under.querySelector<HTMLElement>("[data-portrait-title]");
  const fill: KeyframeAnimationOptions = { fill: "both" };
  const anims: Animation[] = [];
  if (shade) anims.push(shade.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 1, ...fill }));
  const p = pending?.into === into ? pending : null;
  // Anything else still flying (the other way, or an earlier one) ends here: only this move's flight is on the screen.
  for (const f of [...flying]) if (f !== p) end(f);
  pending = null;
  zoomAt = -Infinity;
  zoomPoint = null;
  if (into) {
    // Where the info's picture and title stand, read before anything moves (and kept, for the next tap to fly straight there).
    const picBox = over.querySelector<HTMLElement>("[data-info-avatar]")?.getBoundingClientRect() ?? null;
    const nameBox = infoName?.getBoundingClientRect() ?? null;
    if (picBox && nameBox && infoName && rectOk(picBox) && rectOk(nameBox)) keepSpots("info", { pic: boxOf(picBox), name: wordsOf(infoName, nameBox) });
    const lead = Number(getComputedStyle(under).opacity);
    leadRun?.cancel();
    leadRun = null;
    // The info fades in round the two that fly, rising a little into place; the chat goes on fading from where the tap left it.
    // The chat under it stays whole until the info is all there: the info dissolves in over it, so the screen never shows
    // less than one of them (both fading at once, the page's own ground showed through between them: a flicker).
    const rise = over.animate([{ opacity: 0, transform: "translateY(14px)", boxShadow: "none" }, { opacity: 1, transform: "none", boxShadow: "none" }], { duration: 280, easing: "cubic-bezier(0.2, 0.8, 0.3, 1)", ...fill });
    const fade = under.animate([{ opacity: Math.max(lead, 1) }, { opacity: 1, offset: 0.97 }, { opacity: 0 }], { duration: 280, easing: "linear", ...fill });
    // The info is drawn in the frame it arrives, and on a phone that frame (and the next) can take a while: its rise waits until
    // it has been drawn, then plays from the start. (The copies don't wait: they are already on their way.)
    rise.pause();
    fade.pause();
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (rise.playState === "paused") rise.play();
        if (fade.playState === "paused") fade.play();
      }),
    );
    anims.push(rise, fade);
    if (p) anims.push(...land(p, { pic: infoPic, picBox: picBox && boxOf(picBox), name: infoName, nameBox: nameBox && boxOf(nameBox) }, rise.finished));
    return anims;
  }
  // Back: the info fades and the chat comes back, as the picture and the title come home into the header. Set off from the
  // back arrow already (morphBackNow) they carry on; if not (the phone's own back), they set off now.
  // (The info goes on fading from where the back arrow's fade has got to.)
  // The chat is whole under the info from the first frame, and the info dissolves off it, settling a little as it goes, while
  // the picture and the name fly home.
  const left = Number(getComputedStyle(over).opacity);
  leadRun?.cancel();
  leadRun = null;
  anims.push(over.animate([{ opacity: left, transform: "none", boxShadow: "none" }, { opacity: 0, transform: "translateY(10px)", boxShadow: "none" }], { duration: Math.max(60, 260 * left), easing: "cubic-bezier(0.32, 0, 0.24, 1)", ...fill }));
  anims.push(under.animate([{ opacity: 1 }, { opacity: 1 }], { duration: 260, ...fill }));
  const headPicBox = headPic?.getBoundingClientRect() ?? null;
  const headNameBox = headName?.getBoundingClientRect() ?? null;
  let flight = p;
  if (!flight && infoPic && infoName && headPicBox && headNameBox && rectOk(headPicBox) && rectOk(headNameBox)) {
    const box = over.querySelector<HTMLElement>("[data-info-avatar]")?.getBoundingClientRect();
    const tr = infoName.getBoundingClientRect();
    if (box && rectOk(box) && rectOk(tr)) {
      flight = makeFlight(false, picFlight(infoPic, box, boxOf(headPicBox), FLY_BACK, true), nameFlight(infoName, tr, wordsOf(headName!, headNameBox), FLY_BACK));
      hide([infoPic, infoName]);
    }
  }
  if (flight) anims.push(...land(flight, { pic: headPic, picBox: headPicBox && boxOf(headPicBox), name: headName, nameBox: headNameBox && boxOf(headNameBox) }, Promise.resolve()));
  return anims;
}

// When the next move was asked to be a zoom or a morph.
export function armedAt(): number {
  return zoomAt;
}
