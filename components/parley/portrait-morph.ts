"use client";

import { springCss } from "./spring-css";
import { buildNextPush } from "./screen-push";

// The Plus "Portrait" header (portrait-head.tsx) is the exception, asked for: its picture is the way into the info, so it
// grows into the info's picture, and the name on its pill grows into the info's name, while the info comes in under them.
// Going back, they shrink home into the header. A copy of each flies over everything; the real ones (at both ends) are hidden
// by the page's own rule while anything flies (globals.css, :root[data-flying]), so neither shows for a frame before its copy
// arrives. Tapped again mid-air (back and forth quickly), a copy turns round from where it is rather than starting over, and
// when it lands it stays exactly there while it melts into the real one.

// Out fast and in gently, with a hair of overshoot as it lands, the way a thing set down settles.
const FLY = springCss(0.46, 0.12);

// `el`: what flies (none when only a copy already in the air can go: back tapped before the info has drawn). `to`: where.
// `even`: grows by its height alone, as a line of text does, so a name never stretches. `soft`: what is round it fades out as
// it leaves (the portrait header's name tile, which holds more than the name: the line under it melts away).
type Piece = { key: "picture" | "name"; el: HTMLElement | null; to: () => HTMLElement | null; even?: boolean; soft?: HTMLElement | null };

// A copy in the air: the box it was drawn at (its transforms are from there), and its flight.
type Copy = { el: HTMLElement; base: { left: number; top: number; width: number; height: number }; run: Animation | null };
type Flight = { copies: Map<string, Copy>; sources: Set<HTMLElement>; fading: Map<HTMLElement, Animation>; done: boolean; finish: () => void };
let flight: Flight | null = null;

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

function copyOf(el: HTMLElement): Copy {
  const r = el.getBoundingClientRect();
  const copy = el.cloneNode(true) as HTMLElement;
  for (const a of ["id", "data-portrait-avatar", "data-chat-open-avatar", "data-portrait-name", "data-info-avatar", "data-info-name"]) copy.removeAttribute(a);
  copy.setAttribute("aria-hidden", "true");
  copy.setAttribute("inert", "");
  copy.setAttribute("data-flying-copy", "");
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
    visibility: "visible",
    opacity: "1",
    // The copy keeps the font and colour it had where it was drawn.
    color: getComputedStyle(el).color,
  });
  document.body.append(copy);
  return { el: copy, base: { left: r.left, top: r.top, width: r.width, height: r.height }, run: null };
}

// A copy goes: where it is now, it fades into what is under it, then leaves the page.
function melt(c: Copy) {
  const gone = c.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 90, easing: "ease-out", fill: "forwards" });
  gone.onfinish = gone.oncancel = () => c.el.remove();
}

function fly(pieces: Piece[], open: () => void, still: boolean) {
  const prev = flight && !flight.done ? flight : null;
  if (still || typeof document === "undefined") {
    prev?.finish();
    return open();
  }
  const root = document.documentElement;
  const copies = new Map<string, Copy>();
  const sources = prev?.sources ?? new Set<HTMLElement>();
  const fading = prev?.fading ?? new Map<HTMLElement, Animation>();
  for (const p of pieces) {
    const held = prev?.copies.get(p.key);
    if (held?.el.isConnected) {
      // Mid-air: it turns round from where it is now.
      const now = getComputedStyle(held.el).transform;
      held.run?.cancel();
      held.run = null;
      held.el.style.transform = now === "none" ? "" : now;
      prev!.copies.delete(p.key);
      copies.set(p.key, held);
      continue;
    }
    if (!p.el?.isConnected || p.el.getBoundingClientRect().width === 0) continue;
    copies.set(p.key, copyOf(p.el));
    sources.add(p.el);
    if (p.soft && !fading.has(p.soft)) fading.set(p.soft, p.soft.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: "ease-out", fill: "forwards" }));
  }
  // Heading back where a tile was faded for the way out (the header's name pill), it comes back while the name flies home.
  const softNow = new Set(pieces.map((p) => p.soft).filter((x): x is HTMLElement => !!x));
  for (const [el, out] of fading) {
    if (softNow.has(el)) continue;
    out.cancel();
    if (el.isConnected) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: "ease-out" });
    fading.delete(el);
  }
  // What the last flight had in the air and this one doesn't take on goes where it is.
  if (prev) {
    for (const c of prev.copies.values()) melt(c);
    prev.done = true;
    prev.finish = () => {};
  }
  if (!copies.size) {
    if (prev) settle(sources, fading, new Set());
    return open();
  }
  root.setAttribute("data-flying", "");
  let frame = 0;
  let timer = 0;
  const targets = new Map<string, HTMLElement>();
  const me: Flight = { copies, sources, fading, done: false, finish: () => {} };
  const finish = () => {
    if (me.done) return;
    me.done = true;
    cancelAnimationFrame(frame);
    window.clearTimeout(timer);
    // Each copy stays where its flight left it while it melts: cancelled, it would stand back where it set off for a frame.
    for (const c of copies.values()) melt(c);
    settle(sources, fading, new Set(targets.values()));
    if (flight === me) flight = null;
  };
  me.finish = finish;
  flight = me;
  open();
  const keys = [...copies.keys()];
  let t0 = 0;
  // Wait for the screen it is going to (a frame or two, up to a moment); with nothing to land on, it simply fades where it is.
  // Then each copy flies in one animation the compositor runs, start to end.
  const look = (now: number) => {
    if (me.done) return;
    if (!t0) t0 = now;
    for (const k of keys) {
      if (targets.has(k)) continue;
      const t = pieces.find((p) => p.key === k)?.to() ?? null;
      if (t && t.getBoundingClientRect().width > 0) targets.set(k, t);
    }
    if (targets.size < keys.length) {
      if (now - t0 > 700) return finish();
      frame = requestAnimationFrame(look);
      return;
    }
    const runs: Animation[] = [];
    for (const k of keys) {
      const c = copies.get(k)!;
      const piece = pieces.find((p) => p.key === k);
      const b = settledBox(targets.get(k)!);
      const sx = b.width / c.base.width;
      const sy = b.height / c.base.height;
      const from = c.el.style.transform || "none";
      c.run = c.el.animate([{ transform: from }, { transform: `translate(${b.left - c.base.left}px, ${b.top - c.base.top}px) scale(${piece?.even ? sy : sx}, ${sy})` }], {
        duration: FLY.duration,
        easing: FLY.easing,
        fill: "forwards",
      });
      runs.push(c.run);
    }
    void Promise.all(runs.map((r) => r.finished)).then(finish, () => {});
  };
  frame = requestAnimationFrame(look);
  // Whatever happens, nothing stays hidden for long.
  timer = window.setTimeout(finish, FLY.duration + 900);
}

// The flights are over: the real pictures and names show again, and what the copies left from, where it is still on screen
// (the chat beside its info on a computer), comes back softly. What a copy has just landed on shows at once, under the copy.
function settle(sources: Set<HTMLElement>, fading: Map<HTMLElement, Animation>, landed: Set<HTMLElement>) {
  document.documentElement.removeAttribute("data-flying");
  for (const el of sources) if (!landed.has(el) && el.isConnected && el.getBoundingClientRect().width > 0) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: "ease-out" });
  for (const [el, out] of fading) {
    out.cancel();
    if (el.isConnected) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: "ease-out" });
  }
}

const inFlight = () => !!flight && !flight.done;

// From the portrait header into the chat's info.
export function morphToInfo(from: { avatar: HTMLElement | null; name: HTMLElement | null }, chatId: string, open: () => void, still: boolean) {
  const picture = from.avatar?.querySelector<HTMLElement>("[data-avatar]") ?? null;
  const name = from.name?.querySelector<HTMLElement>("[data-portrait-title]") ?? from.name?.querySelector<HTMLElement>("span") ?? null;
  const pieces: Piece[] = [
    { key: "picture", el: picture, to: () => document.querySelector<HTMLElement>(`[data-info-avatar="${CSS.escape(chatId)}"] [data-avatar]`) },
    { key: "name", el: name, to: () => document.querySelector<HTMLElement>(`[data-info-name="${CSS.escape(chatId)}"]`), even: true, soft: from.name },
  ];
  if (!still) buildInfo("in");
  fly(pieces, open, still);
}

// From the info back into the portrait header, when the chat shows one.
export function morphToChat(chatId: string, open: () => void, still: boolean) {
  const picture = document.querySelector<HTMLElement>(`[data-info-avatar="${CSS.escape(chatId)}"] [data-avatar]`);
  if ((!picture && !inFlight()) || !document.documentElement.hasAttribute("data-chat-portrait")) {
    flight?.finish();
    return open();
  }
  const pieces: Piece[] = [
    { key: "picture", el: picture, to: () => document.querySelector<HTMLElement>(`[data-portrait-avatar="${CSS.escape(chatId)}"] [data-avatar]`) },
    { key: "name", el: document.querySelector<HTMLElement>(`[data-info-name="${CSS.escape(chatId)}"]`), to: () => document.querySelector<HTMLElement>(`[data-portrait-name] [data-portrait-title]`), even: true },
  ];
  if (!still) buildInfo("out");
  fly(pieces, open, still);
}

// The info built in place from the portrait header rather than pushed in from the side: the page's own parts (globals.css,
// [data-info-part]) come down from behind the picture as it lands, the banner growing down from the top, and going back they
// fold up into it; the screen itself only fades over the chat (screen-push.tsx, buildNextPush), so the two pictures are the
// only things that travel.
// A fresh info's parts start hidden from its very first frame by the page's rule (data-info-build="in"). Parts already on the
// screen (back tapped mid-way, or the info opened again while it was going) are moved by script, each from exactly where it
// is now, so a quick back and forth turns them round rather than snapping them to a start.
const PART_END = {
  in: { band: { opacity: "1", transform: "none", clipPath: "inset(0px 0px 0px 0px round 24px)" }, part: { opacity: "1", transform: "none" } },
  out: { band: { opacity: "0.3", transform: "translateY(-14px)", clipPath: "inset(0px 0px 100% 0px round 24px)" }, part: { opacity: "0", transform: "translateY(-22px) scale(0.97)" } },
} as const;
let partRuns: Animation[] = [];
let buildTimer = 0;
function buildInfo(way: "in" | "out") {
  buildNextPush();
  const root = document.documentElement;
  const parts = [...document.querySelectorAll<HTMLElement>("[data-info-part]")].filter((p) => p.getBoundingClientRect().width > 0);
  // Where every part is now (mid-build, its own animation is what shows), read before anything changes.
  const now = parts.map((p) => {
    const cs = getComputedStyle(p);
    return { opacity: cs.opacity, transform: cs.transform, clipPath: cs.clipPath };
  });
  for (const r of partRuns) r.cancel();
  partRuns = [];
  window.clearTimeout(buildTimer);
  const done = () => {
    for (const r of partRuns) r.cancel();
    partRuns = [];
    root.removeAttribute("data-info-build");
  };
  if (way === "in" && !parts.length) {
    root.setAttribute("data-info-build", "in");
    buildTimer = window.setTimeout(done, 900);
    return;
  }
  // Coming in, the page's rule stays on for any part drawn from now on (the info's screen may be drawn afresh), and the script's
  // moves, which win over it, carry the parts already there. Going, only the script moves them ("on").
  root.setAttribute("data-info-build", way === "in" ? "in" : "on");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  parts.forEach((p, n) => {
    const band = p.dataset.infoPart === "band";
    const i = Number(p.style.getPropertyValue("--i") || 0);
    const end = PART_END[way][band ? "band" : "part"];
    const at = now[n];
    const start: Keyframe = band
      ? { opacity: at.opacity, transform: at.transform, clipPath: at.clipPath === "none" ? "inset(0px 0px 0px 0px round 24px)" : at.clipPath }
      : { opacity: at.opacity, transform: at.transform };
    partRuns.push(
      p.animate([start, end], {
        duration: reduce ? 1 : way === "in" ? 380 : 200,
        delay: reduce ? 0 : way === "in" ? i * 35 : (3 - i) * 20,
        easing: way === "in" ? "cubic-bezier(0.2, 0.9, 0.1, 1)" : "cubic-bezier(0.4, 0, 1, 1)",
        fill: "both",
      }),
    );
  });
  buildTimer = window.setTimeout(done, 900);
}
