"use client";

import { springCss } from "./spring-css";
import { buildNextPush } from "./screen-push";

// Opening a chat from its row, and its info from the chat's header (and back). In the classic header nothing flies between
// them: a picture travelling across the screen on every open read as busy once it had been seen a few times, and repeated
// quickly it stacked up. The new screen simply comes in (screenEnter in globals.css: a short fade with a small rise).
type Opening = [from: HTMLElement | null, chatId: string, open: () => void, still: boolean];

export function openChatWithFlight(...[, , open]: Opening) {
  open();
}

export function openInfoWithFlight(...[, , open]: Opening) {
  open();
}

// The Plus "Portrait" header (portrait-head.tsx) is the exception, asked for: its picture is the way into the info, so it
// grows into the info's picture, and the name on its pill grows into the info's name, while the info comes in under them.
// Going back, they shrink home into the header. A copy of each flies over everything; the real ones are hidden under it
// until it lands. It follows where its target is on every frame, so a screen still sliding in is landed on exactly. One
// flight at a time: a second tap lands the first at once.

// Out fast and in gently, with a hair of overshoot as it lands, the way a thing set down settles.
const FLY = springCss(0.46, 0.12);

let landing: (() => void) | null = null;

// Where a target will be once the screen it is on has finished coming in: its box now, less the moves of the screens around it
// that are still sliding (a pushed screen on a phone, a pane joining beside the chat). Their scale is left alone: it is small,
// and it is gone by the time the copy lands.
function settledBox(el: HTMLElement): { left: number; top: number; width: number; height: number } {
  const r = el.getBoundingClientRect();
  let dx = 0;
  let dy = 0;
  for (let at = el.parentElement; at && at !== document.body; at = at.parentElement) {
    const t = getComputedStyle(at).transform;
    if (!t || t === "none") continue;
    const m = new DOMMatrixReadOnly(t);
    dx += m.m41;
    dy += m.m42;
  }
  return { left: r.left - dx, top: r.top - dy, width: r.width, height: r.height };
}

// `around`: what is drawn round the picture where it leaves (the info's ring), hidden with it so no empty frame is left.
// `even`: grows by its height alone, as a line of text does, so a name never stretches.
// `soft`: what is round it fades out as it leaves rather than going at once (the portrait header's name tile, which holds more
// than the name: the line under it melts away while the name flies on).
type Piece = { el: HTMLElement; to: () => HTMLElement | null; even?: boolean; around?: HTMLElement | null; soft?: boolean };

function copyOf(el: HTMLElement): HTMLElement {
  const r = el.getBoundingClientRect();
  const copy = el.cloneNode(true) as HTMLElement;
  for (const a of ["id", "data-portrait-avatar", "data-chat-open-avatar", "data-portrait-name", "data-info-avatar"]) copy.removeAttribute(a);
  copy.setAttribute("aria-hidden", "true");
  copy.setAttribute("inert", "");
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
    // The copy keeps the font and colour it had where it was drawn.
    color: getComputedStyle(el).color,
  });
  document.body.append(copy);
  return copy;
}

function fly(pieces: Piece[], open: () => void, still: boolean) {
  landing?.();
  const live = pieces.filter((p) => p.el.isConnected && p.el.getBoundingClientRect().width > 0);
  if (still || !live.length || typeof document === "undefined") return open();
  const starts = live.map((p) => p.el.getBoundingClientRect());
  const copies = live.map((p) => copyOf(p.el));
  const hidden = new Map<HTMLElement, string>();
  const hide = (el: HTMLElement) => {
    if (hidden.has(el)) return;
    hidden.set(el, el.style.visibility);
    el.style.visibility = "hidden";
  };
  const sources = new Set<HTMLElement>();
  const fading = new Map<HTMLElement, Animation>();
  for (const p of live) {
    hide(p.el);
    sources.add(p.el);
    if (p.around && p.soft) fading.set(p.around, p.around.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: "ease-out", fill: "forwards" }));
    else if (p.around) {
      hide(p.around);
      sources.add(p.around);
    }
  }
  open();
  let frame = 0;
  let done = false;
  const flights: Animation[] = [];
  const finish = () => {
    if (done) return;
    done = true;
    cancelAnimationFrame(frame);
    for (const a of flights) a.cancel();
    for (const [el, was] of hidden) {
      el.style.visibility = was;
      // What the copies left from, where it is still on screen (the chat beside its info on a computer), comes back softly.
      if (sources.has(el) && el.isConnected) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: "ease-out" });
    }
    for (const [el, out] of fading) {
      out.cancel();
      if (el.isConnected) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: "ease-out" });
    }
    // The copies melt into the real thing under them rather than vanishing in one frame.
    for (const c of copies) {
      const gone = c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 90, easing: "ease-out", fill: "forwards" });
      gone.onfinish = gone.oncancel = () => c.remove();
    }
    if (landing === finish) landing = null;
  };
  landing = finish;
  const targets: (HTMLElement | null)[] = live.map(() => null);
  let t0 = 0;
  // Wait for the screen it is going to (a frame or two, up to a moment); with nothing to land on, it simply fades where it is.
  // Then each copy flies in one animation the compositor runs, start to end: nothing is worked out frame by frame on a page
  // busy drawing the screen that is coming, which is what made it stutter on a phone.
  const look = (now: number) => {
    if (done) return;
    if (!t0) t0 = now;
    for (let i = 0; i < live.length; i++) {
      if (targets[i]) continue;
      const t = live[i].to();
      if (t && t.getBoundingClientRect().width > 0) {
        targets[i] = t;
        hide(t);
        // The ring the info draws round its picture goes with it, so no empty circle waits for the picture to land.
        const ring = t.closest<HTMLElement>("[data-info-avatar]");
        if (ring) hide(ring);
      }
    }
    if (targets.some((t) => !t)) {
      if (now - t0 > 700) return finish();
      frame = requestAnimationFrame(look);
      return;
    }
    for (let i = 0; i < live.length; i++) {
      const a = starts[i];
      const b = settledBox(targets[i]!);
      const sx = b.width / a.width;
      const sy = b.height / a.height;
      flights.push(
        copies[i].animate([{ transform: "none" }, { transform: `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${live[i].even ? sy : sx}, ${sy})` }], {
          duration: FLY.duration,
          easing: FLY.easing,
          fill: "forwards",
        }),
      );
    }
    void Promise.all(flights.map((f) => f.finished)).then(finish, () => {});
  };
  frame = requestAnimationFrame(look);
  // Whatever happens, nothing stays hidden for long.
  window.setTimeout(finish, FLY.duration + 900);
}

// From the portrait header into the chat's info.
export function morphToInfo(from: { avatar: HTMLElement | null; name: HTMLElement | null }, chatId: string, open: () => void, still: boolean) {
  const pieces: Piece[] = [];
  const picture = from.avatar?.querySelector<HTMLElement>("[data-avatar]") ?? null;
  if (picture) pieces.push({ el: picture, around: from.avatar, to: () => document.querySelector<HTMLElement>(`[data-info-avatar="${CSS.escape(chatId)}"] [data-avatar]`) });
  const name = from.name?.querySelector<HTMLElement>("[data-portrait-title]") ?? from.name?.querySelector<HTMLElement>("span") ?? null;
  if (name) pieces.push({ el: name, around: from.name, to: () => document.querySelector<HTMLElement>(`[data-info-name="${CSS.escape(chatId)}"]`), even: true, soft: true });
  if (!still) buildInfo("in");
  fly(pieces, open, still);
}

// From the info back into the portrait header, when the chat shows one.
export function morphToChat(chatId: string, open: () => void, still: boolean) {
  const picture = document.querySelector<HTMLElement>(`[data-info-avatar="${CSS.escape(chatId)}"] [data-avatar]`);
  if (!picture || !document.documentElement.hasAttribute("data-chat-portrait")) return open();
  const ring = document.querySelector<HTMLElement>(`[data-info-avatar="${CSS.escape(chatId)}"]`);
  const pieces: Piece[] = [{ el: picture, around: ring, to: () => document.querySelector<HTMLElement>(`[data-portrait-avatar="${CSS.escape(chatId)}"] [data-avatar]`) }];
  const name = document.querySelector<HTMLElement>(`[data-info-name="${CSS.escape(chatId)}"]`);
  if (name) pieces.push({ el: name, to: () => document.querySelector<HTMLElement>(`[data-portrait-name] [data-portrait-title]`), even: true });
  if (!still) buildInfo("out");
  fly(pieces, open, still);
}

// The info built in place from the portrait header rather than pushed in from the side: the page's own parts (globals.css,
// [data-info-part]) come down from behind the picture as it lands, the banner growing down from the top, and going back they
// fold up into it; the screen itself only fades over the chat (screen-push.tsx, buildNextPush), so the two pictures are the
// only things that travel.
function buildInfo(way: "in" | "out") {
  buildNextPush();
  const root = document.documentElement;
  root.setAttribute("data-info-build", way);
  window.clearTimeout(buildTimer);
  buildTimer = window.setTimeout(() => root.removeAttribute("data-info-build"), 900);
}
let buildTimer = 0;
