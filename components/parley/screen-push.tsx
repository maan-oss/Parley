"use client";

import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import { flushSync } from "react-dom";
import { appBackAt } from "./app-nav";
import { springCss } from "./spring-css";

// A phone's push, as iOS does it: a new screen slides in over the one it came from, which steps back a little and dims
// under it, and going back slides it off again. Both screens are on the page for the move (the chat list stays mounted
// under an open chat, and a chat under its info), so nothing is faked with a picture of the old screen. From the start
// edge a finger can pull the top screen off: it follows the finger, and on release it goes back or settles, by how far
// and how fast it was moving. Reduced motion and calm mode change screens at once, and the edge does nothing.

// iOS's own curve for a push: quick to leave, long and soft to land.
const EASE = "cubic-bezier(0.32, 0.72, 0, 1)";
// A released pull carries on at the finger's speed and eases to rest.
const RELEASE_EASE = "cubic-bezier(0.2, 0.8, 0.3, 1)";
const IN_MS = 340;
const OUT_MS = 290;
// How far the screen beneath steps back, as a share of the width.
const BACK = 0.28;
// How far a finger moves before it is a pull rather than a tap or a scroll.
const SLOP = 10;

type Move = "in" | "out";
type Layers = { over: HTMLElement | null; under: HTMLElement | null; shade: HTMLElement | null };

// Where everything sits with the top screen `p` of the way off (0: in place, 1: gone).
function placeAt(sign: number, p: number) {
  return {
    over: `translate3d(${sign * p * 100}%,0,0)`,
    under: `translate3d(${-sign * BACK * (1 - p) * 100}%,0,0)`,
    shade: String(1 - p),
  };
}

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
  // If no move comes (the address didn't change), the screen is itself again.
  window.setTimeout(() => {
    if (leadRun !== mine) return;
    mine?.cancel();
    leadRun = null;
  }, 1500);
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
type ZoomState = { opacity: number; transform: string; origin: string; under: number };
function zoom(layers: Layers, into: boolean, was: ZoomState | null): { anims: Animation[]; origin: string } {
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
// name leaves its tile and becomes the info's title, while the chat fades out and the rest of the info fades in around them.
// Back is the same the other way. The picture and the name that fly are copies laid over the page (the real ones are hidden
// while they fly, and shown as they land), so they move by transform alone, on the compositor, whatever either screen is
// doing. The copies are made the moment the picture is tapped, so the tap is answered at once, before the info is drawn.
type Flier = { el: HTMLElement; hidden: HTMLElement[] };
let pending: { avatar: Flier | null; name: Flier | null; at: number } | null = null;
const FLY = springCss(0.42, 0.1);
const FLY_BACK = springCss(0.34, 0);

function rectOk(r: DOMRect) {
  return r.width > 1 && r.height > 1 && r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth;
}

// A copy of `el` laid over the page exactly where it is.
function copyAt(el: HTMLElement, r: DOMRect): HTMLElement {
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
    left: `${r.left}px`,
    top: `${r.top}px`,
    width: `${r.width}px`,
    height: `${r.height}px`,
    margin: "0",
    zIndex: "90",
    pointerEvents: "none",
    transformOrigin: "0 0",
    willChange: "transform",
    color: cs.color,
    font: cs.font,
    letterSpacing: cs.letterSpacing,
    whiteSpace: "nowrap",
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

function dropPending() {
  const p = pending;
  pending = null;
  for (const f of [p?.avatar, p?.name]) {
    if (!f) continue;
    f.el.remove();
    show(f.hidden);
  }
}

// From the tap: the picture and the name lift off the header where they are, and the chat starts to fade under them.
export function morphNextPush(from: { avatar: HTMLElement | null; name: HTMLElement | null }, lead?: HTMLElement | null) {
  dropPending();
  const pic = from.avatar?.querySelector<HTMLElement>("[data-avatar]") ?? null;
  const title = from.name?.querySelector<HTMLElement>("[data-portrait-title]") ?? null;
  const pr = pic?.getBoundingClientRect();
  const tr = title?.getBoundingClientRect();
  const avatar = pic && pr && rectOk(pr) ? { el: copyAt(pic, pr), hidden: [pic] } : null;
  const name = title && tr && rectOk(tr) ? { el: copyAt(title, tr), hidden: [title] } : null;
  hide([...(avatar?.hidden ?? []), ...(name?.hidden ?? [])]);
  const mine = { avatar, name, at: performance.now() };
  pending = mine;
  zoomNextPush(pr ? { x: pr.left + pr.width / 2, y: pr.top + pr.height / 2 } : null, lead);
  // If no move comes (the address didn't change), everything is put back.
  window.setTimeout(() => {
    if (pending === mine) dropPending();
  }, 1500);
}

// Flies `copy` (laid at `from`) to `to`, scaling it to fit, and lands it: the copy goes and what it stood for shows.
function fly(copy: HTMLElement, from: DOMRect, to: DOMRect, timing: { easing: string; duration: number }, land: HTMLElement[], centre: boolean): Animation {
  const k = centre ? to.height / Math.max(1, from.height) : to.width / Math.max(1, from.width);
  // The copy starts where it is; it ends where the other sits, as big as it. A name is matched by its height and centred.
  const dx = centre ? to.left + to.width / 2 - (from.left + (from.width * k) / 2) : to.left - from.left;
  const dy = centre ? to.top + to.height / 2 - (from.top + (from.height * k) / 2) : to.top - from.top;
  const a = copy.animate([{ transform: "none" }, { transform: `translate(${dx}px, ${dy}px) scale(${k})` }], { duration: timing.duration, easing: timing.easing, fill: "forwards" });
  const end = () => {
    show(land);
    copy.remove();
  };
  a.addEventListener("finish", end);
  a.addEventListener("cancel", end);
  return a;
}

function morph(layers: Layers, into: boolean): Animation[] | null {
  const { over, under, shade } = layers;
  if (!over || !under) return null;
  const headPic = under.querySelector<HTMLElement>("[data-portrait-avatar] [data-avatar]");
  const headName = under.querySelector<HTMLElement>("[data-portrait-title]");
  const infoPic = over.querySelector<HTMLElement>("[data-info-avatar] [data-avatar]");
  const infoName = over.querySelector<HTMLElement>("[data-info-name]");
  // Where the info's picture and title will stand, read before anything moves: from the picture's box (the picture itself
  // grows in from a little smaller as the info opens), and before the info's own rise is set going.
  const infoPicBox = over.querySelector<HTMLElement>("[data-info-avatar]")?.getBoundingClientRect() ?? null;
  const infoNameBox = infoName?.getBoundingClientRect() ?? null;
  const fill: KeyframeAnimationOptions = { fill: "both" };
  const anims: Animation[] = [];
  if (shade) anims.push(shade.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 1, ...fill }));
  if (into) {
    const p = pending;
    pending = null;
    const lead = Number(getComputedStyle(under).opacity);
    leadRun?.cancel();
    leadRun = null;
    zoomAt = -Infinity;
    zoomPoint = null;
    // The info fades in round the two that fly, rising a little; the chat goes on fading from where the tap left it.
    anims.push(over.animate([{ opacity: 0, transform: "translateY(14px)", boxShadow: "none" }, { opacity: 1, transform: "none", boxShadow: "none" }], { duration: 260, easing: "cubic-bezier(0.2, 0.8, 0.3, 1)", ...fill }));
    const fade = under.animate([{ opacity: lead }, { opacity: 0 }], { duration: Math.max(40, 200 * lead), easing: "ease-out", ...fill });
    if (p?.avatar && infoPic && infoPicBox) {
      const to = infoPicBox;
      const from = p.avatar.el.getBoundingClientRect();
      if (rectOk(to)) {
        // Drawn as big as it will land, and scaled down to where it is, so it stays sharp as it grows.
        const k = from.width / to.width;
        const inner = p.avatar.el.firstElementChild as HTMLElement | null;
        Object.assign(p.avatar.el.style, { width: `${to.width}px`, height: `${to.height}px`, transform: `scale(${k})` });
        if (inner) inner.style.fontSize = `${Math.round(to.width * 0.36)}px`;
        p.avatar.el.style.setProperty("box-shadow", "0 0 0 5px var(--background)");
        p.avatar.el.style.setProperty("border-radius", "9999px");
        hide([infoPic]);
        const a = p.avatar.el.animate([{ transform: `scale(${k})` }, { transform: `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(1)` }], { duration: FLY.duration, easing: FLY.easing, fill: "forwards" });
        const fl = p.avatar;
        const end = () => {
          show([infoPic, ...fl.hidden]);
          fl.el.remove();
        };
        a.addEventListener("finish", end);
        a.addEventListener("cancel", end);
        anims.push(a);
      } else {
        p.avatar.el.remove();
        show(p.avatar.hidden);
      }
    } else if (p?.avatar) {
      p.avatar.el.remove();
      show(p.avatar.hidden);
    }
    if (p?.name && infoName && infoNameBox) {
      const to = infoNameBox;
      const was = p.name.el.getBoundingClientRect();
      if (rectOk(to)) {
        // The info's own title, laid where the header's name is and as small: it grows into its place.
        const copy = copyAt(infoName, to);
        const k = was.height / to.height;
        copy.style.transformOrigin = "50% 50%";
        const dx = was.left + was.width / 2 - (to.left + to.width / 2);
        const dy = was.top + was.height / 2 - (to.top + to.height / 2);
        p.name.el.remove();
        hide([infoName]);
        const a = copy.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${k})` }, { transform: "none" }], { duration: FLY.duration, easing: FLY.easing, fill: "both" });
        const fl = p.name;
        const end = () => {
          show([infoName, ...fl.hidden]);
          copy.remove();
        };
        a.addEventListener("finish", end);
        a.addEventListener("cancel", end);
        anims.push(a);
      } else {
        p.name.el.remove();
        show(p.name.hidden);
      }
    } else if (p?.name) {
      p.name.el.remove();
      show(p.name.hidden);
    }
    // The info is drawn in the frame it arrives, and on a phone that frame (and the next) can take a while: everything waits
    // where it starts until the page has been drawn, then moves from the start (the copies already hold the picture and the
    // name where they were, over the chat).
    for (const a of anims) a.pause();
    requestAnimationFrame(() => requestAnimationFrame(() => anims.forEach((a) => a.playState === "paused" && a.play())));
    // The chat's fade carries straight on from the tap's: held, it stood half-faded while the info was drawn.
    anims.push(fade);
    return anims;
  }
  // Back: the info's picture and title fly home into the header as the info fades and the chat comes back.
  dropPending();
  zoomAt = -Infinity;
  zoomPoint = null;
  anims.push(over.animate([{ opacity: 1, boxShadow: "none" }, { opacity: 0, boxShadow: "none" }], { duration: 180, easing: "ease-out", ...fill }));
  anims.push(under.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: "ease-out", ...fill }));
  if (infoPic && headPic && infoPicBox) {
    const from = infoPicBox;
    const to = headPic.getBoundingClientRect();
    if (rectOk(from) && rectOk(to)) {
      const copy = copyAt(infoPic, from);
      copy.style.setProperty("box-shadow", "0 0 0 5px var(--background)");
      copy.style.setProperty("border-radius", "9999px");
      hide([infoPic, headPic]);
      anims.push(fly(copy, from, to, FLY_BACK, [headPic], false));
    }
  }
  if (infoName && headName && infoNameBox) {
    const from = infoNameBox;
    const to = headName.getBoundingClientRect();
    if (rectOk(from) && rectOk(to)) {
      const copy = copyAt(infoName, from);
      hide([infoName, headName]);
      anims.push(fly(copy, from, to, FLY_BACK, [headName], true));
    }
  }
  return anims;
}

function run(layers: Layers, sign: number, from: number, to: number, ms: number, easing: string): Animation[] {
  const a = placeAt(sign, from);
  const b = placeAt(sign, to);
  const timing: KeyframeAnimationOptions = { duration: ms, easing, fill: "both" };
  return [
    layers.over?.animate([{ transform: a.over }, { transform: b.over }], timing),
    layers.under?.animate([{ transform: a.under }, { transform: b.under }], timing),
    layers.shade?.animate([{ opacity: a.shade }, { opacity: b.shade }], timing),
  ].filter((x): x is Animation => !!x);
}

// How far off the top screen is now, read from the page (a move cut short starts the next one from here).
function offsetOf(el: HTMLElement | null, sign: number): number | null {
  if (!el) return null;
  const t = getComputedStyle(el).transform;
  if (!t || t === "none") return null;
  const m = new DOMMatrixReadOnly(t);
  return Math.min(1, Math.max(0, (sign * m.m41) / (el.offsetWidth || 1)));
}

// The three layers of a push, made by the screen that uses it (with useRef): the screen beneath, the one over it, and
// the shade between.
export interface PushLayers {
  under: RefObject<HTMLDivElement | null>;
  over: RefObject<HTMLDivElement | null>;
  shade: RefObject<HTMLDivElement | null>;
}

function iosBrowser(): boolean {
  const standalone = (navigator as Navigator & { standalone?: boolean }).standalone === true || window.matchMedia("(display-mode: standalone)").matches;
  return /iP(hone|ad|od)/.test(navigator.userAgent) && !standalone;
}

export interface Push {
  // Both screens are on the page: moving, or being pulled. The top one sits over the other, out of the flow.
  both: boolean;
  // Handlers for the strip along the start edge that starts a pull; null when there is nothing to pull.
  edge: {
    onPointerDown: (e: ReactPointerEvent<HTMLDivElement>) => void;
    onPointerMove: (e: ReactPointerEvent<HTMLDivElement>) => void;
    onPointerUp: (e: ReactPointerEvent<HTMLDivElement>) => void;
    onPointerCancel: (e: ReactPointerEvent<HTMLDivElement>) => void;
  } | null;
}

// `top`: the top screen is the one shown. `onBack`: what a finished pull does (moves the address back).
export function usePush(
  { under, over, shade }: PushLayers,
  { top, enabled, rtl, still, onBack }: { top: boolean; enabled: boolean; rtl: boolean; still: boolean; onBack: () => void },
): Push {
  const sign = rtl ? -1 : 1;
  const [move, setMove] = useState<Move | null>(null);
  const [was, setWas] = useState(top);
  // A pull: "on" while the finger has it or it settles, "gone" once it has carried the top screen off and the address is
  // on its way back (the move that follows is not played again).
  const [pull, setPull] = useState<null | "on" | "gone">(null);
  if (was !== top) {
    setWas(top);
    if (pull === "gone") {
      setPull(null);
      setMove(null);
    } else if (pull === null) setMove(enabled && !still ? (top ? "in" : "out") : null);
  }

  // A browser that plays its own slide for a swipe back (Chrome's back gesture on Android, Safari on an iPhone) says so on
  // the move (hasUAVisualTransition); the move back that follows is then not played a second time. Safari on an iPhone,
  // in the browser rather than from the Home Screen, is taken to have slid when it doesn't say.
  const popped = useRef(-Infinity);
  const browserSlid = useRef<boolean | undefined>(undefined);
  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      popped.current = performance.now();
      // Parley's own back arrow stepped back (app-nav.ts goBack): no browser slid, so the move is played here.
      browserSlid.current = performance.now() - appBackAt < 400 ? false : (e as PopStateEvent & { hasUAVisualTransition?: boolean }).hasUAVisualTransition;
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // The push itself. A move cut short by the next one (back tapped mid-slide) hands over from where it had got to.
  const from = useRef<number | null>(null);
  // A screen that has slid off keeps its place off screen until it is taken off the page. Let go at once, it stood back in
  // its own place for the frame or two before that, over the screen beneath: a flash of the screen just closed. It is let go
  // when the next move starts, or when the screens change otherwise.
  const parked = useRef<Animation[]>([]);
  // A zoom (the info out of the portrait header's picture) cut short: where its screens had got to, for the next move.
  const zoomWas = useRef<ZoomState | null>(null);
  // The top screen came in by a zoom: going back from it by any way (the phone's back button, a keyboard, the browser's back)
  // is the zoom's cross-fade too, not a slide, unless a finger is pulling it.
  const zoomedIn = useRef(false);
  useLayoutEffect(() => {
    for (const a of parked.current) a.cancel();
    parked.current = [];
  }, [top, enabled, still]);
  useLayoutEffect(() => {
    if (!move) return;
    for (const a of parked.current) a.cancel();
    parked.current = [];
    const layers = { over: over.current, under: under.current, shade: shade.current };
    const start = from.current ?? (move === "in" ? 1 : 0);
    from.current = null;
    const end = move === "in" ? 0 : 1;
    const slidAlready = move === "out" && performance.now() - popped.current < 400 && (browserSlid.current ?? iosBrowser());
    const ms = slidAlready ? 1 : (move === "in" ? IN_MS : OUT_MS) * Math.max(0.4, Math.abs(end - start));
    const was = zoomWas.current;
    zoomWas.current = null;
    const zooming =
      was !== null || (start === (move === "in" ? 1 : 0) && (performance.now() - zoomAt < 900 || (move === "out" && zoomedIn.current && !slidAlready)));
    zoomedIn.current = move === "in" && zooming;
    // The portrait header's picture and name fly into the info's (and back); where they can't be found, the info grows out of
    // the picture as before.
    const morphed = zooming && was === null ? morph(layers, move === "in") : null;
    const zoomed = zooming && !morphed ? zoom(layers, move === "in", was) : null;
    const anims = morphed ?? (zoomed ? zoomed.anims : run(layers, sign, start, end, ms, EASE));
    // The screen being left takes no taps while it moves: going back, the top screen slides off to the side and the corner
    // it leaves last is where the screen beneath has its own buttons (Channels' + over Chats' +), so a tap meant for the
    // screen coming back landed on the one going. The screen arriving keeps its taps (back can be tapped mid-slide).
    const leaving = move === "out" ? layers.over : layers.under;
    leaving?.style.setProperty("pointer-events", "none");
    let live = true;
    let done = false;
    Promise.all(anims.map((a) => a.finished)).then(
      () => {
        done = true;
        if (live) setMove(null);
      },
      () => {},
    );
    return () => {
      leaving?.style.removeProperty("pointer-events");
      live = false;
      // A zoom's screen is scaled, not slid: the next move starts from where the zoom was, not from an offset read off it.
      from.current = done || zoomed || morphed ? null : offsetOf(layers.over, sign);
      if (zoomed && !done && layers.over) {
        const o = getComputedStyle(layers.over);
        zoomWas.current = { opacity: Number(o.opacity), transform: o.transform, origin: zoomed.origin, under: layers.under ? Number(getComputedStyle(layers.under).opacity) : 1 };
      }
      for (const a of anims) {
        if (done && move === "out" && a.effect instanceof KeyframeEffect && a.effect.target === layers.over) parked.current.push(a);
        else a.cancel();
      }
    };
  }, [move, sign, over, under, shade]);
  // Between moves the next one starts from its own end, not from where an earlier one stopped.
  useEffect(() => {
    if (move) return;
    from.current = null;
    zoomWas.current = null;
  }, [move]);

  // The pull. The finger sets the place directly (no render per move); on release the rest is an animation, kept until
  // the screens have settled (or the address has moved back).
  const gesture = useRef<{ id: number; x: number; y: number; w: number; on: boolean; trail: { t: number; x: number }[] } | null>(null);
  const settle = useRef<Animation[]>([]);
  const paint = (p: number) => {
    const at = placeAt(sign, p);
    over.current?.style.setProperty("transform", at.over);
    under.current?.style.setProperty("transform", at.under);
    shade.current?.style.setProperty("opacity", at.shade);
  };
  const clearPaint = () => {
    over.current?.style.removeProperty("transform");
    under.current?.style.removeProperty("transform");
    shade.current?.style.removeProperty("opacity");
  };
  useLayoutEffect(() => {
    if (pull !== null) return;
    settle.current.forEach((a) => a.cancel());
    settle.current = [];
  }, [pull]);
  // If the address never moves back after a pull went through, the screen comes back rather than staying off.
  useEffect(() => {
    if (pull !== "gone") return;
    const id = window.setTimeout(() => setPull(null), 1200);
    return () => clearTimeout(id);
  }, [pull]);

  const release = (e: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const g = gesture.current;
    gesture.current = null;
    if (!g || g.id !== e.pointerId || !g.on) return;
    const p = Math.min(1, Math.max(0, ((e.clientX - g.x) * sign) / g.w));
    // The finger's speed over its last tenth of a second, in px/s along the pull.
    const recent = g.trail.find((s) => e.timeStamp - s.t <= 100) ?? g.trail[0];
    const dt = Math.max(16, e.timeStamp - recent.t);
    const v = (((e.clientX - recent.x) * sign) / dt) * 1000;
    const go = !cancelled && (p > 0.42 ? v > -250 : v > 450);
    const to = go ? 1 : 0;
    const ms = Math.min(340, Math.max(150, ((Math.abs(to - p) * g.w) / Math.max(Math.abs(v), 1100)) * 1000));
    settle.current = run({ over: over.current, under: under.current, shade: shade.current }, sign, p, to, ms, RELEASE_EASE);
    clearPaint();
    // Pulled off, the top screen takes no more taps on its way (as a move back, above).
    const leaving = go ? over.current : null;
    leaving?.style.setProperty("pointer-events", "none");
    Promise.all(settle.current.map((a) => a.finished)).then(
      () => {
        leaving?.style.removeProperty("pointer-events");
        if (!go) return setPull(null);
        setPull("gone");
        onBack();
      },
      () => leaving?.style.removeProperty("pointer-events"),
    );
  };

  const edge: Push["edge"] =
    enabled && !still && top && !move
      ? {
          onPointerDown: (e) => {
            if (e.pointerType === "mouse" || !e.isPrimary) return;
            const w = over.current?.offsetWidth || window.innerWidth;
            gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY, w, on: false, trail: [{ t: e.timeStamp, x: e.clientX }] };
          },
          onPointerMove: (e) => {
            const g = gesture.current;
            if (!g || g.id !== e.pointerId) return;
            const dx = (e.clientX - g.x) * sign;
            const dy = e.clientY - g.y;
            if (!g.on) {
              if (Math.abs(dy) > SLOP && Math.abs(dy) > Math.abs(dx)) {
                gesture.current = null;
                return;
              }
              if (dx < SLOP) return;
              g.on = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              // The screen beneath goes on the page before the first frame of the pull.
              flushSync(() => setPull("on"));
            }
            g.trail.push({ t: e.timeStamp, x: e.clientX });
            if (g.trail.length > 12) g.trail.shift();
            paint(Math.min(1, Math.max(0, dx / g.w)));
          },
          onPointerUp: (e) => release(e, false),
          onPointerCancel: (e) => release(e, true),
        }
      : null;

  return { both: move !== null || pull !== null, edge };
}

// The top screen of a push while both screens are on the page: over the one beneath, out of the flow, opaque, with one
// soft shadow on the edge that leads.
export const PUSHED = "max-split:absolute max-split:inset-0 max-split:z-20 max-split:bg-background max-split:shadow-[-16px_0_36px_-14px_rgb(0_0_0/0.28)] rtl:max-split:shadow-[16px_0_36px_-14px_rgb(0_0_0/0.28)]";

// The strip along the start edge of a pushed screen where a finger starts pulling it back off. It sits below the header,
// so the back button keeps its whole target.
export function PullEdge({ push }: { push: Push }) {
  if (!push.edge) return null;
  return <div aria-hidden {...push.edge} className="absolute start-0 bottom-0 top-[calc(env(safe-area-inset-top)+64px)] z-40 w-5 touch-none split:hidden" />;
}

// The moves a push plays on a phone, which AppShell leaves to it: in the chats area (ChatsFrame, ChatPane) the list and a
// chat (or a chat's info), and a chat and its own info; in Settings (SettingsFrame) the list and a section; in Channels
// (ChannelsFrame) the list and a channel; in Communities (CommunitiesFrame) the list and a community.
const CHANNEL_PATH = /^\/channels(?:\/([^/]+))?\/?$/;
const COMMUNITY_PATH = /^\/communities(?:\/([^/]+))?\/?$/;
const CHAT_PATH = /^\/chats(?:\/([^/]+)(\/info)?)?\/?$/;
const SETTINGS_PATH = /^\/settings(?:\/([^/]+))?\/?$/;
export function pushedOnPhone(a: string, b: string): boolean {
  const sa = SETTINGS_PATH.exec(a);
  const sb = SETTINGS_PATH.exec(b);
  if (sa && sb) return !sa[1] !== !sb[1];
  const ca = CHANNEL_PATH.exec(a);
  const cb = CHANNEL_PATH.exec(b);
  if (ca && cb) return !ca[1] !== !cb[1];
  const ma = COMMUNITY_PATH.exec(a);
  const mb = COMMUNITY_PATH.exec(b);
  if (ma && mb) return !ma[1] !== !mb[1];
  const x = CHAT_PATH.exec(a);
  const y = CHAT_PATH.exec(b);
  if (!x || !y) return false;
  if (!x[1] !== !y[1]) return true;
  return !!x[1] && x[1] === y[1] && !x[2] !== !y[2];
}
