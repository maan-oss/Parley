// A message you send leaves the place you sent it from and flies into the chat. The message box itself turns into the
// bubble, the words riding in it, and draws in to its place (pour); a photo shrinks from its preview into its bubble; a sticker grows out of the tile
// you tapped; a voice note leaves the recording bar. The chat scrolls up under it on the same spring, so the bubble and
// the messages above it arrive together.
//
// The composer arms a flight just before it sends (armText for words, armNext for everything else). When the new
// message's bubble mounts, it takes the flight (takeFlight): the real bubble stays hidden while a copy of it flies from
// the origin to wherever the real one is on each frame, and the real one shows the moment the copy lands.

export type FlightOrigin =
  // The words in the box: where their first line starts, the box's text size and line height.
  // `box` is the message box itself: it is what turns into the bubble.
  | { kind: "text"; x: number; y: number; fontSize: number; lineHeight: number; box?: { left: number; top: number; width: number; height: number } }
  // Anything else: the rectangle it leaves from, and whether it already looks like what lands (a photo preview does).
  | { kind: "rect"; rect: { left: number; top: number; width: number; height: number }; solid: boolean }
  // A sheet that made the message (a poll, an event): the sheet itself shrinks and turns into the bubble. `source` is the
  // sheet's panel, hidden the moment its copy takes over.
  | { kind: "morph"; rect: { left: number; top: number; width: number; height: number }; radius: number; source: HTMLElement };

interface Armed {
  origin: FlightOrigin;
  at: number;
}

// A flight not taken this soon after it was armed is dropped (the send didn't make a bubble here).
const TTL = 2500;
const byId = new Map<string, Armed>();
const byChat = new Map<string, Armed[]>();
const flying = new Set<string>();

// The last press anywhere on the page: a sticker or GIF tile, the button that sent. Kept so a send can leave from it.
let lastPress: { el: Element; at: number } | null = null;
if (typeof window !== "undefined") {
  window.addEventListener("pointerdown", (e) => {
    if (e.target instanceof Element) lastPress = { el: e.target, at: Date.now() };
  }, { capture: true, passive: true });
}

function motionOff() {
  if (typeof window === "undefined") return true;
  return document.documentElement.dataset.reduceMotion === "true" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function rectOf(el: Element) {
  const r = el.getBoundingClientRect();
  // A picture drawn "contain" inside a bigger box: the part the picture covers.
  if (el instanceof HTMLImageElement || el instanceof HTMLVideoElement) {
    const nw = el instanceof HTMLImageElement ? el.naturalWidth : el.videoWidth;
    const nh = el instanceof HTMLImageElement ? el.naturalHeight : el.videoHeight;
    const cs = getComputedStyle(el);
    if (nw && nh && cs.objectFit === "contain") {
      const left = r.left + parseFloat(cs.paddingLeft);
      const top = r.top + parseFloat(cs.paddingTop);
      const w = r.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const h = r.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      const k = Math.min(w / nw, h / nh);
      return { left: left + (w - nw * k) / 2, top: top + (h - nh * k) / 2, width: nw * k, height: nh * k };
    }
  }
  return { left: r.left, top: r.top, width: r.width, height: r.height };
}

function visible(el: Element) {
  const r = el.getBoundingClientRect();
  return r.width > 4 && r.height > 4 && r.bottom > 0 && r.top < window.innerHeight;
}

// The words' origin, read from the message box before it clears.
export function textOrigin(ta: HTMLTextAreaElement): FlightOrigin | null {
  if (motionOff()) return null;
  const r = ta.getBoundingClientRect();
  const cs = getComputedStyle(ta);
  const fontSize = parseFloat(cs.fontSize) || 15;
  const lineHeight = parseFloat(cs.lineHeight) || fontSize * 1.4;
  const rtl = cs.direction === "rtl";
  const x = rtl ? r.right - parseFloat(cs.paddingRight) : r.left + parseFloat(cs.paddingLeft);
  const y = r.top + parseFloat(cs.paddingTop) - ta.scrollTop + lineHeight / 2;
  const box = ta.closest("[data-composer-pill]");
  return { kind: "text", x, y, fontSize, lineHeight, box: box ? rectOf(box) : undefined };
}

// Where anything that isn't words leaves from: a preview marked as the source (the photo being sent, the recording bar),
// else the tile just pressed in a panel (a sticker, a GIF), else the message box.
export function placeOrigin(scope?: Element | null): FlightOrigin | null {
  if (motionOff()) return null;
  // A sheet marked as the thing being sent (its Send button marks it): the sheet morphs into the bubble.
  const sheet = document.querySelector<HTMLElement>("[data-flight-morph]");
  if (sheet && visible(sheet)) {
    sheet.removeAttribute("data-flight-morph");
    return { kind: "morph", rect: rectOf(sheet), radius: parseFloat(getComputedStyle(sheet).borderTopLeftRadius) || 24, source: sheet };
  }
  const sources = [...document.querySelectorAll("[data-flight-source]")].filter(visible);
  if (sources.length) {
    const big = sources.reduce((a, b) => (rectOf(a).width * rectOf(a).height >= rectOf(b).width * rectOf(b).height ? a : b));
    return { kind: "rect", rect: rectOf(big), solid: big.getAttribute("data-flight-source") === "solid" };
  }
  if (lastPress && Date.now() - lastPress.at < 1500) {
    const tile = lastPress.el.closest("[data-flight-tile]");
    if (tile && visible(tile)) return { kind: "rect", rect: rectOf(tile), solid: false };
  }
  const pill = (scope ?? document).querySelector("[data-composer-pill]");
  return pill && visible(pill) ? { kind: "rect", rect: rectOf(pill), solid: false } : null;
}

export function armText(id: string, origin: FlightOrigin | null) {
  if (origin) byId.set(id, { origin, at: Date.now() });
}

// The next message of yours that appears in this chat leaves from here. Several in a row each take one, in order.
export function armNext(chatId: string, origin: FlightOrigin | null) {
  if (!origin) return;
  const list = (byChat.get(chatId) ?? []).filter((a) => Date.now() - a.at < TTL);
  list.push({ origin, at: Date.now() });
  byChat.set(chatId, list);
}

// Whether a flight waits for this message (asked while it first draws, so it can start hidden).
export function hasFlight(id: string, chatId: string): boolean {
  if (motionOff()) return false;
  const own = byId.get(id);
  if (own && Date.now() - own.at < TTL) return true;
  return (byChat.get(chatId) ?? []).some((a) => Date.now() - a.at < TTL);
}

function take(id: string, chatId: string): FlightOrigin | null {
  const own = byId.get(id);
  byId.delete(id);
  if (own && Date.now() - own.at < TTL) return own.origin;
  const list = (byChat.get(chatId) ?? []).filter((a) => Date.now() - a.at < TTL);
  const next = list.shift();
  byChat.set(chatId, list);
  return next?.origin ?? null;
}

// Whether a message is in the air: the chat leaves its scrolling to the flight while it is.
export function isFlying(id: string) {
  return flying.has(id);
}
// Whether any message is in the air: nothing else moves the chat while one is, so it is carried by the flight alone.
export function anyFlying() {
  return flying.size > 0;
}

// One spring, integrated in small steps so it is steady at any frame rate. Critically damped springs settle without a
// bounce; these sit a little under that, so the bubble lands with the faintest give.
function spring(stiffness: number, damping: number) {
  let x = 0;
  let v = 0;
  return {
    step(dt: number) {
      for (let t = 0; t < dt; t += 1 / 240) {
        const h = Math.min(1 / 240, dt - t);
        v += (-stiffness * (x - 1) - damping * v) * h;
        x += v * h;
      }
      return x;
    },
    get value() {
      return x;
    },
    get done() {
      return Math.abs(1 - x) < 0.0015 && Math.abs(v) < 0.01;
    },
  };
}

const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);
const easeOut = (n: number) => 1 - (1 - n) ** 3;

// A copy of the bubble as it looks, without ids or test hooks, inert, at the bubble's own width.
function copyOf(bubble: HTMLElement, width: number) {
  const copy = bubble.cloneNode(true) as HTMLElement;
  for (const el of [copy, ...copy.querySelectorAll<HTMLElement>("*")]) {
    for (const a of [...el.attributes]) if (a.name === "id" || a.name.startsWith("data-")) el.removeAttribute(a.name);
    el.removeAttribute("tabindex");
  }
  copy.setAttribute("inert", "");
  copy.style.cssText = `position:absolute;left:0;top:0;width:${width}px;max-width:none;margin:0;transform:none;opacity:1;visibility:visible`;
  return copy;
}

function scrollerOf(el: Element): HTMLElement | null {
  return el.closest<HTMLElement>("[data-thread-scroll]");
}

// How far the chat is carried down to its foot as the message flies: all the way from up to a screen and a half back, so
// nothing jumps; from further back, most of the way is skipped at once and the flight carries the last half screen.
function carried(scroller: HTMLElement): number {
  const gap = Math.max(0, scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop);
  return gap > scroller.clientHeight * 1.5 ? Math.round(scroller.clientHeight / 2) : gap;
}

// Carries the chat toward its foot: the way left shrinks as the flight goes. If the chat came nearer its foot by itself
// (the bubble above the new one closed up to it, a line left the box), the way left is taken from there, so the chat
// never sinks back before it rises. Returns the distance the rest of the flight carries it from.
function carry(scroller: HTMLElement, fromFoot: number, py: number): number {
  const left = 1 - clamp01(py);
  const gap = Math.max(0, scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop);
  const from = left > 0 && gap < fromFoot * left ? gap / left : fromFoot;
  scroller.scrollTop = scroller.scrollHeight - scroller.clientHeight - from * left;
  return from;
}

// Where the bubble's top will be once the chat has finished moving to its foot. The copy heads there, not after the
// bubble as the chat carries it up: chasing it, the copy sank back toward the box before it rose, the further back the
// chat was the more so.
function landing(d: DOMRect, scroller: HTMLElement | null): number {
  if (!scroller) return d.top;
  return d.top - Math.max(0, scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop);
}

// Starts the flight for a bubble that has just mounted, if one was armed for it. Returns whether it flies (the bubble is
// hidden until it lands).
export function launch(bubble: HTMLElement, id: string, chatId: string): boolean {
  if (motionOff()) return false;
  const origin = take(id, chatId);
  if (!origin) return false;
  const start = bubble.getBoundingClientRect();
  if (!start.width || !start.height) return false;
  if (origin.kind === "morph") return morph(bubble, id, origin, start);
  // Words, and a recording: the box they were in becomes the bubble.
  const face = bubble.matches("[data-bubble-face]") ? bubble : bubble.querySelector<HTMLElement>("[data-bubble-face]");
  const box = origin.kind === "text" ? origin.box : !origin.solid && origin.rect.height <= 80 && origin.rect.width >= start.width * 0.6 ? origin.rect : undefined;
  if (face && box) return pour(bubble, face, id, origin, box, start);

  // The flight takes the chat's bubble colour and shape with it: it flies outside the chat's stage, where they are set.
  const stage = bubble.closest<HTMLElement>("[data-chat-bubble]");
  const ghost = document.createElement("div");
  ghost.setAttribute("aria-hidden", "true");
  if (stage) {
    ghost.setAttribute("style", stage.getAttribute("style") ?? "");
    ghost.setAttribute("data-chat-bubble", stage.getAttribute("data-chat-bubble") ?? "");
  }
  // Marked with the message it carries, so a Plus sticker's moment can take over from it mid-air (plus-moment.ts).
  ghost.setAttribute("data-flight", id);
  Object.assign(ghost.style, {
    position: "fixed",
    left: "0px",
    top: "0px",
    width: `${start.width}px`,
    height: `${start.height}px`,
    pointerEvents: "none",
    zIndex: "45",
    transformOrigin: "0 0",
    willChange: "transform",
  });
  const look = copyOf(bubble, start.width);
  ghost.appendChild(look);

  // Words: the copy is placed so its first line sits where the box's first line was, in its own colours from the start.
  let clipEnd = 0;
  let clipRtl = false;
  let scale0 = 1;
  let x0: number;
  let y0: number;
  const words = origin.kind === "text" ? bubble.querySelector<HTMLElement>("[data-flight-text]") : null;
  if (origin.kind === "text" && words) {
    const w = words.getBoundingClientRect();
    const fontSize = parseFloat(getComputedStyle(words).fontSize) || origin.fontSize;
    const lineHeight = parseFloat(getComputedStyle(words).lineHeight) || fontSize * 1.42;
    scale0 = origin.fontSize / fontSize;
    const rtl = getComputedStyle(words).direction === "rtl";
    const offX = (rtl ? w.right : w.left) - start.left;
    const offY = w.top - start.top + lineHeight / 2;
    x0 = origin.x - offX * scale0;
    y0 = origin.y - offY * scale0;
    // The bubble's time sits past the words; while the words are still in the box, the copy is cut off before it, so
    // nothing lands on the box's buttons. The cut opens as the bubble rises.
    const stamp = words.querySelector(".float-end");
    clipEnd = stamp ? stamp.getBoundingClientRect().width + 12 : 0;
    clipRtl = rtl;
  } else {
    const o = origin.kind === "rect" ? origin.rect : { left: start.left, top: start.top + 120, width: start.width, height: start.height };
    scale0 = Math.max(0.3, Math.min(2.2, o.width / start.width));
    // From the middle of where it leaves, at that size.
    x0 = o.left + o.width / 2 - (start.width * scale0) / 2;
    y0 = o.top + o.height / 2 - (start.height * scale0) / 2;
    if (!(origin.kind === "rect" && origin.solid)) look.style.opacity = "0";
  }

  bubble.style.visibility = "hidden";
  document.body.appendChild(ghost);
  flying.add(id);

  // Up is a touch quicker than across, so the bubble rises out of the box and sweeps into its place, landing with the
  // faintest give. (Springs as Apple describes them: up with a 0.42 s response at 0.82 damping, across 0.5 s at 0.9,
  // size 0.4 s with no bounce.)
  const sy = spring(224, 24.5);
  const sx = spring(158, 22.6);
  const ss = spring(247, 31.4);
  // The chat is carried by how far it sits from its foot, not by where it was: closing the emoji panel or the keyboard
  // as the message goes changes the chat's height, and the bubble still arrives at the foot.
  // It is measured on the flight's first frame, not here: the box shrinks as its words leave, between the bubble appearing
  // and that frame, and measuring after it keeps the chat where it is on screen, so it only ever moves up.
  const scroller = scrollerOf(bubble);
  let fromFoot = -1;
  const footNow = () => {
    if (!scroller) return 0;
    return carried(scroller);
  };
  const t0 = performance.now();
  let last = t0;
  let raf = 0;

  const finish = () => {
    cancelAnimationFrame(raf);
    flying.delete(id);
    bubble.style.visibility = "";
    ghost.remove();
    land(bubble);
  };

  // Slow motion for checking the flight by eye (set window.__flightSlow = 8 in the console).
  const slow = Math.max(1, Number((window as unknown as { __flightSlow?: number }).__flightSlow) || 1);
  const frame = (now: number) => {
    if (!bubble.isConnected) return finish();
    const dt = Math.min(0.034, (now - last) / 1000) / slow;
    last = now;
    const py = sy.step(dt);
    const px = sx.step(dt);
    const ps = ss.step(dt);
    if (fromFoot < 0) fromFoot = footNow();
    if (scroller) fromFoot = carry(scroller, fromFoot, py);
    const d = bubble.getBoundingClientRect();
    const x = x0 + (d.left - x0) * px;
    const y = y0 + (landing(d, scroller) - y0) * py;
    const s = scale0 + (1 - scale0) * ps;
    ghost.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s})`;
    // The box's placeholder comes back once the words are clear of it (components/parley/composer.tsx hides it).
    if (words && py > 0.5) for (const ta of document.querySelectorAll<HTMLTextAreaElement>("textarea[data-sent]")) delete ta.dataset.sent;
    if (clipEnd) {
      const cut = clipEnd * (1 - clamp01(py / 0.45));
      ghost.style.clipPath = cut > 0.5 ? (clipRtl ? `inset(0 0 0 ${cut}px)` : `inset(0 ${cut}px 0 0)`) : "";
    }
    if (look.style.opacity && look.style.opacity !== "1") look.style.opacity = String(easeOut(clamp01((now - t0) / slow / 170)));
    // Lands at the strength the bubble itself has (a little faded while it is still going, if the chat does that).
    ghost.style.opacity = getComputedStyle(bubble).opacity;
    if ((sy.done && sx.done && ss.done) || (now - t0) / slow > 1400) return finish();
    raf = requestAnimationFrame(frame);
  };
  // Placed at the origin before the first paint, so the copy never shows at the bubble's own place first.
  ghost.style.transform = `translate3d(${x0}px, ${y0}px, 0) scale(${scale0})`;
  raf = requestAnimationFrame(frame);
  return true;
}

// The message box turning into the bubble. A pane the size of the box, in the bubble's colour from the first frame, lifts off it and
// draws in to the bubble's size: its far side sweeps across, its top leaves first and its foot comes after, so for a moment it
// is stretched between the box and the chat like something poured. The words ride inside it, from where they were typed to
// where they are read. Its colour never changes on the way. The box gives a little as it leaves.
function pour(bubble: HTMLElement, face: HTMLElement, id: string, origin: Exclude<FlightOrigin, { kind: "morph" }>, box: { left: number; top: number; width: number; height: number }, start: DOMRect): boolean {
  const cs = getComputedStyle(face);
  const corners = [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius].map((r) => parseFloat(r) || 0);
  const round = Math.min(24, box.height / 2);
  const f = face.getBoundingClientRect();
  // The face within the bubble's own box (a name or a quote may stand outside it).
  const inset = { left: f.left - start.left, top: f.top - start.top, right: start.right - f.right, bottom: start.bottom - f.bottom };

  const ghost = document.createElement("div");
  ghost.setAttribute("aria-hidden", "true");
  const stage = bubble.closest<HTMLElement>("[data-chat-bubble]");
  if (stage) {
    ghost.setAttribute("style", stage.getAttribute("style") ?? "");
    ghost.setAttribute("data-chat-bubble", stage.getAttribute("data-chat-bubble") ?? "");
  }
  ghost.setAttribute("data-flight", id);
  Object.assign(ghost.style, { position: "fixed", left: "0px", top: "0px", width: "0px", height: "0px", pointerEvents: "none", zIndex: "45" });
  const pane = document.createElement("div");
  Object.assign(pane.style, {
    position: "absolute", left: "0px", top: "0px", overflow: "hidden", willChange: "transform, width, height",
    backgroundColor: cs.backgroundColor, backgroundImage: cs.backgroundImage, boxShadow: cs.boxShadow, backdropFilter: cs.backdropFilter,
  });
  // The words, in the bubble's own colours from the first frame.
  const look = copyOf(bubble, start.width);
  look.classList.add("flight-words");
  const stamps = [...look.querySelectorAll<HTMLElement>(".float-end")];
  const words = origin.kind === "text" ? bubble.querySelector<HTMLElement>("[data-flight-text]") : null;
  let scale0 = 1;
  let x0 = box.left;
  let y0 = box.top + (box.height - start.height) / 2;
  if (origin.kind === "text" && words) {
    const w = words.getBoundingClientRect();
    const wcs = getComputedStyle(words);
    const fontSize = parseFloat(wcs.fontSize) || origin.fontSize;
    const lineHeight = parseFloat(wcs.lineHeight) || fontSize * 1.42;
    scale0 = origin.fontSize / fontSize;
    x0 = origin.x - (wcs.direction === "rtl" ? w.right - start.left : w.left - start.left) * scale0;
    y0 = origin.y - (w.top - start.top + lineHeight / 2) * scale0;
  }
  Object.assign(look.style, { transformOrigin: "0 0", willChange: "transform" });
  // Sent bubbles are a shade lighter the higher they stand (globals.css, bubble-light): the pane wears the shade of the place it
  // lands in from the start, so it doesn't step from one to the other as it gets there.
  const shade = document.createElement("div");
  const lit = getComputedStyle(face, "::before");
  const shaded = lit.content !== "none" && lit.display !== "none" && lit.position === "absolute";
  if (shaded) Object.assign(shade.style, { position: "absolute", inset: "0px", backgroundColor: lit.backgroundColor, opacity: lit.opacity });
  pane.append(shade, look);
  // The tail comes out of the corner just before it lands.
  const tail = face.querySelector<SVGElement>(":scope > [data-tail]");
  const tip = tail && getComputedStyle(tail).display !== "none" ? (tail.cloneNode(true) as SVGElement) : null;
  const tipAt = tip ? tail!.getBoundingClientRect() : null;
  if (tip && tipAt) Object.assign(tip.style, { position: "absolute", left: "0px", top: "0px", right: "auto", width: `${tipAt.width}px`, height: `${tipAt.height}px` });
  ghost.append(pane);
  if (tip) ghost.append(tip);

  bubble.style.visibility = "hidden";
  document.body.appendChild(ghost);
  flying.add(id);
  document.querySelector<HTMLElement>("[data-composer-pill]")?.animate(
    { transform: ["scale(1)", "scale(0.988, 0.93)", "scale(1.004, 1.025)", "scale(1)"], offset: [0, 0.2, 0.55, 1] },
    { duration: 460, easing: "ease-out", composite: "add" },
  );

  const top = spring(250, 26);
  const foot = spring(150, 21.5);
  const across = spring(190, 24.5);
  const scroller = scrollerOf(bubble);
  let fromFoot = -1;
  const t0 = performance.now();
  let last = t0;
  let raf = 0;
  const finish = () => {
    cancelAnimationFrame(raf);
    flying.delete(id);
    bubble.style.visibility = "";
    ghost.remove();
    land(bubble);
  };
  const slow = Math.max(1, Number((window as unknown as { __flightSlow?: number }).__flightSlow) || 1);
  const place = (d: { left: number; right: number; top: number; bottom: number }, pt: number, pf: number, pa: number, t: number) => {
    const mix = (a: number, b: number, p: number) => a + (b - a) * p;
    const left = mix(box.left, d.left + inset.left, pa);
    const right = mix(box.left + box.width, d.right - inset.right, pa);
    const up = mix(box.top, d.top + inset.top, pt);
    // Stretched as it goes, but never by more than a little: past that it reads as a slab, not a drop.
    const rest = mix(box.height, d.bottom - d.top - inset.top - inset.bottom, clamp01(pt));
    const down = Math.max(up + 20, Math.min(up + rest + 14, mix(box.top + box.height, d.bottom - inset.bottom, pf)));
    pane.style.transform = `translate3d(${left}px, ${up}px, 0)`;
    pane.style.width = `${right - left}px`;
    pane.style.height = `${down - up}px`;
    pane.style.borderRadius = corners.map((r) => `${mix(round, r, clamp01(pa))}px`).join(" ");
    const s = mix(scale0, 1, clamp01(pa));
    // Stretched, the words stay in the pane's middle rather than at its top.
    const slack = Math.max(0, down - up - rest) * 0.5;
    // Lines as wide as the pane start at its edge, not indented as they were in the box: nothing is cut off on the way.
    const indent = Math.min(mix(x0, d.left, pa) - left, Math.max(-inset.left, right - left - start.width * s));
    const move = `translate3d(${indent}px, ${mix(y0, d.top, pt) - up + slack}px, 0) scale(${s})`;
    look.style.transform = move;
    // One colour all the way: the pane is the bubble's from the moment it leaves the box, and nothing is laid over it.
    if (!words) look.style.opacity = String(easeOut(clamp01((t - 30) / 180)));
    for (const el of stamps) el.style.opacity = String(clamp01((pa - 0.6) / 0.35));
    if (tip && tipAt) {
      const out = clamp01((pa - 0.9) / 0.1);
      const mirrored = getComputedStyle(tail!).transform.startsWith("matrix(-1") || getComputedStyle(tail!).scale.startsWith("-1");
      tip.style.scale = `${mirrored ? -out : out} ${out}`;
      tip.style.transform = "none";
      tip.style.transformOrigin = mirrored ? "0% 0%" : "100% 0%";
      tip.style.translate = `${d.left + (tipAt.left - start.left) + (mirrored ? 0 : 0)}px ${up}px`;
      tip.style.opacity = out > 0 ? "1" : "0";
    }
  };
  const frame = (now: number) => {
    if (!bubble.isConnected) return finish();
    const dt = Math.min(0.034, (now - last) / 1000) / slow;
    last = now;
    const pt = top.step(dt);
    const pf = foot.step(dt);
    const pa = across.step(dt);
    if (scroller) {
      if (fromFoot < 0) fromFoot = carried(scroller);
      fromFoot = carry(scroller, fromFoot, pt);
    }
    const d = bubble.getBoundingClientRect();
    const y = landing(d, scroller);
    place({ left: d.left, right: d.right, top: y, bottom: y + d.height }, pt, pf, pa, (now - t0) / slow);
    if (words && pt > 0.5) for (const ta of document.querySelectorAll<HTMLTextAreaElement>("textarea[data-sent]")) delete ta.dataset.sent;
    if (shaded) shade.style.opacity = lit.opacity;
    if ((top.done && foot.done && across.done) || (now - t0) / slow > 1400) return finish();
    raf = requestAnimationFrame(frame);
  };
  const y = landing(start, scroller);
  place({ left: start.left, right: start.right, top: y, bottom: y + start.height }, 0, 0, 0, 0);
  raf = requestAnimationFrame(frame);
  return true;
}

// The corner of a bubble as drawn: on the bubble itself, or on the first thing inside it that has one.
// A pill-shaped part (a vote's ring, a chip) is not the bubble's corner: only a card-like radius counts.
function radiusOf(bubble: HTMLElement) {
  for (const el of [bubble, ...bubble.querySelectorAll<HTMLElement>(":scope > *")]) {
    const r = parseFloat(getComputedStyle(el).borderTopLeftRadius);
    if (r > 4 && r <= 32) return r;
  }
  return 18;
}

// A sheet turning into the bubble it made: one shape that shrinks from the sheet to the bubble, its corners rounding to
// the bubble's, while what was in the sheet fades out of it and the bubble fades in, both scaled to the shape's width.
function morph(bubble: HTMLElement, id: string, origin: Extract<FlightOrigin, { kind: "morph" }>, start: DOMRect): boolean {
  const o = origin.rect;
  const r1 = radiusOf(bubble);
  const ghost = document.createElement("div");
  ghost.setAttribute("aria-hidden", "true");
  ghost.setAttribute("data-flight", "");
  const stage = bubble.closest<HTMLElement>("[data-chat-bubble]");
  if (stage) {
    ghost.setAttribute("style", stage.getAttribute("style") ?? "");
    ghost.setAttribute("data-chat-bubble", stage.getAttribute("data-chat-bubble") ?? "");
  }
  Object.assign(ghost.style, { position: "fixed", left: "0px", top: "0px", overflow: "hidden", pointerEvents: "none", zIndex: "60", transformOrigin: "0 0", willChange: "transform, width, height" });
  // The sheet as it was, at its own size, kept from moving (it was sliding away as Send was pressed).
  const sheet = origin.source.cloneNode(true) as HTMLElement;
  sheet.setAttribute("inert", "");
  for (const el of [sheet, ...sheet.querySelectorAll<HTMLElement>("*")]) if (el.id) el.removeAttribute("id");
  sheet.style.cssText += `;position:absolute;left:0;top:0;width:${o.width}px;height:${o.height}px;max-height:none;margin:0;transform-origin:0 0;transform:none;border-radius:0`;
  const look = copyOf(bubble, start.width);
  look.style.transformOrigin = "0 0";
  look.style.opacity = "0";
  ghost.append(sheet, look);
  origin.source.style.visibility = "hidden";
  bubble.style.visibility = "hidden";
  document.body.appendChild(ghost);
  flying.add(id);

  const sy = spring(224, 24.5);
  const sx = spring(158, 22.6);
  const ss = spring(200, 27);
  const scroller = scrollerOf(bubble);
  let fromFoot = scroller ? carried(scroller) : 0;
  const t0 = performance.now();
  let last = t0;
  let raf = 0;
  const finish = () => {
    cancelAnimationFrame(raf);
    flying.delete(id);
    bubble.style.visibility = "";
    ghost.remove();
    land(bubble);
  };
  const slow = Math.max(1, Number((window as unknown as { __flightSlow?: number }).__flightSlow) || 1);
  const place = (x: number, y: number, w: number, h: number, radius: number, t: number) => {
    ghost.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    ghost.style.width = `${w}px`;
    ghost.style.height = `${h}px`;
    ghost.style.borderRadius = `${radius}px`;
    sheet.style.transform = `scale(${w / o.width})`;
    look.style.transform = `scale(${w / start.width})`;
    // The sheet's own look goes first; the bubble comes in just behind it, so the shape is never empty.
    sheet.style.opacity = String(1 - easeOut(clamp01(t / 200)));
    look.style.opacity = String(easeOut(clamp01((t - 50) / 190)));
  };
  const frame = (now: number) => {
    if (!bubble.isConnected) return finish();
    const dt = Math.min(0.034, (now - last) / 1000) / slow;
    last = now;
    const py = sy.step(dt);
    const px = sx.step(dt);
    const ps = ss.step(dt);
    if (scroller) fromFoot = carry(scroller, fromFoot, py);
    const d = bubble.getBoundingClientRect();
    place(o.left + (d.left - o.left) * px, o.top + (landing(d, scroller) - o.top) * py, o.width + (d.width - o.width) * ps, o.height + (d.height - o.height) * ps, origin.radius + (r1 - origin.radius) * clamp01(ps), (now - t0) / slow);
    if ((sy.done && sx.done && ss.done) || (now - t0) / slow > 1400) return finish();
    raf = requestAnimationFrame(frame);
  };
  place(o.left, o.top, o.width, o.height, origin.radius, 0);
  raf = requestAnimationFrame(frame);
  return true;
}

// What showed someone typing, recording or sending turns into the message itself: its capsule opens out into the bubble. A
// recording's bars spread along the message and become its waveform as its microphone becomes play; the dots of typing melt
// as the words come up through them; a photo opens out of it. In a group the small photo beside it goes to the message's.
export function grow(bubble: HTMLElement, from: { rect: DOMRect; inside: HTMLElement; photo: { rect: DOMRect; copy: HTMLElement } | null }) {
  const start = bubble.getBoundingClientRect();
  if (motionOff() || !start.width || !start.height || !from.rect.width) return;
  const face = bubble.querySelector<HTMLElement>("[data-bubble-face]");
  const target = face ?? bubble;
  const cs = getComputedStyle(target);
  const corners = face ? [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius].map((r) => parseFloat(r) || 0) : [18, 18, 18, 18];
  const rtl = cs.direction === "rtl";
  const f = target.getBoundingClientRect();
  const inset = { left: f.left - start.left, top: f.top - start.top };
  const ghost = document.createElement("div");
  ghost.setAttribute("aria-hidden", "true");
  ghost.setAttribute("data-grow", "");
  const stage = bubble.closest<HTMLElement>("[data-chat-bubble]");
  if (stage) {
    ghost.setAttribute("style", stage.getAttribute("style") ?? "");
    ghost.setAttribute("data-chat-bubble", stage.getAttribute("data-chat-bubble") ?? "");
  }
  Object.assign(ghost.style, { position: "fixed", left: "0px", top: "0px", width: "0px", height: "0px", pointerEvents: "none", zIndex: "45" });
  const pane = document.createElement("div");
  Object.assign(pane.style, { position: "absolute", left: "0px", top: "0px", overflow: "hidden", willChange: "transform, width, height" });
  if (face) Object.assign(pane.style, { backgroundColor: cs.backgroundColor, backgroundImage: cs.backgroundImage, boxShadow: cs.boxShadow, backdropFilter: cs.backdropFilter });
  const look = copyOf(bubble, start.width);
  look.classList.add("grow-words");
  look.style.opacity = "0";
  pane.append(look);
  // What was in the capsule, at its own size, over it.
  const inside = from.inside;
  inside.removeAttribute("data-typer");
  inside.classList.add("act");
  inside.querySelector("[data-tail]")?.remove();
  // Its microphone's colours are its own from here: the ones it was drawn with go with the row it came from.
  for (const g of inside.querySelectorAll("linearGradient[id]")) {
    const was = g.id;
    g.id = `${was}-grow`;
    for (const el of inside.querySelectorAll("[stroke]")) if (el.getAttribute("stroke") === `url(#${was})`) el.setAttribute("stroke", `url(#${g.id})`);
  }
  Object.assign(inside.style, { position: "absolute", left: "0px", top: "0px", width: `${from.rect.width}px`, height: `${from.rect.height}px`, background: "none", boxShadow: "none", transformOrigin: "0 0" });
  pane.append(inside);
  ghost.append(pane);
  const tail = face?.querySelector<SVGElement>(":scope > [data-tail]");
  const tip = tail && getComputedStyle(tail).display !== "none" ? (tail.cloneNode(true) as SVGElement) : null;
  const tipAt = tip ? tail!.getBoundingClientRect() : null;
  if (tip && tipAt) {
    Object.assign(tip.style, { position: "absolute", left: "0px", top: "0px", right: "auto", width: `${tipAt.width}px`, height: `${tipAt.height}px` });
    ghost.append(tip);
  }
  // Someone's small photo beside it goes to where the message has it.
  const seat = bubble.querySelector<HTMLElement>("[data-sender-photo]");
  const small = from.photo && seat ? from.photo : null;
  if (small) {
    Object.assign(small.copy.style, { position: "absolute", left: "0px", top: "0px", margin: "0", transformOrigin: "0 0" });
    ghost.append(small.copy);
  }
  // A recording: its bars and its microphone, each on its way to the bar and the key it becomes.
  const wave = bubble.querySelector<HTMLElement>("[data-wave]");
  const bars = wave ? [...inside.querySelectorAll<HTMLElement>(".act-voice")] : [];
  const mark = bars.length ? inside.querySelector<SVGElement>("svg") : null;
  document.body.append(ghost);
  const origin = ghost.getBoundingClientRect();
  const base = inside.getBoundingClientRect();
  const barAt = bars.map((b) => b.getBoundingClientRect());
  const markAt = mark?.getBoundingClientRect();
  const ends = wave ? [...wave.children].map((c) => c.getBoundingClientRect()) : [];
  const lastOf = bars.map((_, i) => ends[Math.round((i * (ends.length - 1)) / Math.max(1, bars.length - 1))]);
  const play = bubble.querySelector<HTMLElement>("[data-voice-play]")?.getBoundingClientRect();
  const slow = Math.max(1, Number((window as unknown as { __flightSlow?: number }).__flightSlow) || 1);
  bubble.style.visibility = "hidden";

  const wide = spring(190, 22);
  const high = spring(230, 26);
  const t0 = performance.now();
  let last = t0;
  let raf = 0;
  const mix = (a: number, b: number, p: number) => a + (b - a) * p;
  const finish = () => {
    cancelAnimationFrame(raf);
    bubble.style.visibility = "";
    if (seat) seat.style.visibility = "";
    ghost.remove();
  };
  const place = (pw: number, ph: number) => {
    const d = target.getBoundingClientRect();
    const o = from.rect;
    const left = mix(o.left, d.left, pw) - origin.left;
    const right = mix(o.right, d.right, pw) - origin.left;
    const top = mix(o.top, d.top, ph) - origin.top;
    const bottom = mix(o.bottom, d.bottom, ph) - origin.top;
    const k = clamp01(pw);
    pane.style.transform = `translate3d(${left}px, ${top}px, 0)`;
    pane.style.width = `${Math.max(1, right - left)}px`;
    pane.style.height = `${Math.max(1, bottom - top)}px`;
    const was = rtl ? [21, 0, 21, 21] : [0, 21, 21, 21];
    pane.style.borderRadius = corners.map((r, i) => `${mix(was[i], r, k)}px`).join(" ");
    // The words keep to the side the capsule stands on, coming into focus as there is room for them.
    look.style.transform = `translate3d(${rtl ? right - left - d.width - inset.left : -inset.left}px, ${-inset.top}px, 0)`;
    const seen = clamp01((k - 0.3) / 0.5);
    look.style.opacity = String(seen);
    look.style.filter = seen < 1 ? `blur(${(1 - seen) * 5}px)` : "";
    inside.style.transform = rtl ? `translate3d(${right - left - o.width}px, 0, 0)` : "";
    if (bars.length && wave) {
      // Everything within the pane, which is on its way to being the bubble.
      const at = { x: rtl ? right - left - o.width : 0 };
      bars.forEach((b, i) => {
        const e = lastOf[i];
        if (!e) return;
        // Where the bar is to stand, less where it stands in the capsule.
        const ex = e.left - f.left - (barAt[i].left - base.left) - at.x;
        const ey = e.top + e.height / 2 - f.top - (barAt[i].top + barAt[i].height / 2 - base.top);
        b.style.transform = `translate(${ex * k}px, ${ey * k}px) scaleY(${mix(1, e.height / Math.max(1, barAt[i].height), k)})`;
        b.style.opacity = String(1 - clamp01((k - 0.62) / 0.33));
      });
      if (mark && markAt && play) {
        const ex = play.left + play.width / 2 - f.left - (markAt.left + markAt.width / 2 - base.left) - at.x;
        const ey = play.top + play.height / 2 - f.top - (markAt.top + markAt.height / 2 - base.top);
        const go = clamp01(k / 0.6);
        mark.style.transform = `translate(${ex * k}px, ${ey * k}px) scale(${1 - go * 0.5})`;
        mark.style.opacity = String(1 - go);
        mark.style.filter = `blur(${go * 4}px)`;
      }
    } else {
      const go = clamp01(k / 0.4);
      inside.style.opacity = String(1 - go);
      inside.style.filter = `blur(${go * 5}px)`;
    }
    if (tip && tipAt) tip.style.translate = `${rtl ? right : left - tipAt.width + 2}px ${top}px`;
    if (small && seat) {
      const s = seat.getBoundingClientRect();
      const p = small.rect;
      small.copy.style.transform = `translate3d(${mix(p.left, s.left, pw) - origin.left}px, ${mix(p.top, s.top, ph) - origin.top}px, 0) scale(${mix(1, s.width / p.width, k)})`;
    }
  };
  const frame = (now: number) => {
    if (!bubble.isConnected) return finish();
    const dt = Math.min(0.034, (now - last) / 1000) / slow;
    last = now;
    place(wide.step(dt), high.step(dt));
    if ((wide.done && high.done) || (now - t0) / slow > 1200) return finish();
    raf = requestAnimationFrame(frame);
  };
  place(0, 0);
  raf = requestAnimationFrame(frame);
}

// How a message you've just sent comes down, each bubble style in a way of its own (the app's BubbleStyles.kt landing): the cushion
// gives and springs back, light runs across the glass, the balloon bobs, the sticker is slapped on a little crooked, the comic one
// punches in. Plain simply arrives.
const LANDINGS: Record<string, Keyframe[]> = {
  soft: [{ transform: "scale(1.07, 0.87)" }, { transform: "scale(0.975, 1.045)" }, { transform: "scale(1.012, 0.98)" }, { transform: "none" }],
  pill: [{ transform: "none" }, { transform: "translateY(-6px)" }, { transform: "translateY(2.5px)" }, { transform: "translateY(-1px)" }, { transform: "none" }],
  sticker: [{ transform: "scale(1.12) rotate(-4deg)" }, { transform: "scale(0.97) rotate(1.3deg)" }, { transform: "scale(1.01) rotate(-0.4deg)" }, { transform: "none" }],
  pop: [{ transform: "scale(1.16)" }, { transform: "scale(0.94)" }, { transform: "scale(1.025)" }, { transform: "none" }],
};
function land(bubble: HTMLElement): void {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.reduceMotion === "true") return;
  const style = bubble.closest<HTMLElement>("[data-chat-bubble]")?.dataset.chatBubble ?? "";
  const face = bubble.matches("[data-bubble-face]") ? bubble : (bubble.querySelector<HTMLElement>("[data-bubble-face]") ?? bubble);
  const frames = LANDINGS[style];
  if (frames) {
    const origin = getComputedStyle(face).direction === "rtl" ? "0% 100%" : "100% 100%";
    face.animate(frames.map((f) => ({ ...f, transformOrigin: origin })), { duration: 460, easing: "ease-in-out" });
  } else if (style === "glass") {
    const light = document.createElement("span");
    light.setAttribute("aria-hidden", "true");
    light.style.cssText = "position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:linear-gradient(105deg,transparent 38%,rgb(255 255 255/.5) 50%,transparent 62%) no-repeat 0 0/250% 100%";
    face.append(light);
    light.animate({ backgroundPosition: ["100% 0", "0% 0"], opacity: [1, 0.2] }, { duration: 620, easing: "ease-out" }).finished.finally(() => light.remove());
  }
}
