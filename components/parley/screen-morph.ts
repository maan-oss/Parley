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

export function morph(layers: Layers, into: boolean): Animation[] | null {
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


// When the next move was asked to be a zoom or a morph.
export function armedAt(): number {
  return zoomAt;
}
