"use client";

// The keys at the top of a chat and of its info are one set of glass: while the info slides in over the chat (or a finger pulls
// it off), they don't slide with their pages. The back key and the ⋯ stay where they are, and the call key grows into Edit (and
// back). Each is marked `data-key-morph` with the same name on both screens; one that has no partner goes with its page.
// Only transforms, sizes and opacity of a few small copies move, over both screens; the real keys are hidden for the length of it.

type Rect = { x: number; y: number; w: number; h: number };
export type KeyMorph = {
  // Puts the keys where they are with the info this far off (0: the info's own, 1: the chat's).
  at: (p: number) => void;
  run: (from: number, to: number, ms: number, easing: string) => Animation[];
  end: () => void;
};

const STEPS = 12;
const clamp = (n: number) => Math.min(1, Math.max(0, n));

function keysIn(layer: HTMLElement): Map<string, HTMLElement> {
  const found = new Map<string, HTMLElement>();
  for (const el of layer.querySelectorAll<HTMLElement>("[data-key-morph]")) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0 && !el.closest("[inert]")) found.set(el.dataset.keyMorph!, el);
  }
  return found;
}

// A key's own drawing without its glass, held in the middle of the moving piece.
function faceOf(el: HTMLElement, r: Rect): HTMLElement {
  const copy = el.cloneNode(true) as HTMLElement;
  for (const n of [copy, ...copy.querySelectorAll<HTMLElement>("*")]) {
    n.classList.remove("crisp-face");
    for (const a of [...n.attributes]) if (a.name === "id" || a.name.startsWith("data-") || a.name.startsWith("aria-") || a.name === "title") n.removeAttribute(a.name);
  }
  copy.style.cssText = `position:absolute;left:50%;top:50%;margin:${-r.h / 2}px 0 0 ${-r.w / 2}px;width:${r.w}px;height:${r.h}px;box-shadow:none;transition:none`;
  return copy;
}

export function keyMorph(under: HTMLElement | null, over: HTMLElement | null): KeyMorph | null {
  if (!under || !over) return null;
  const chat = keysIn(under);
  const info = keysIn(over);
  const names = [...info.keys()].filter((n) => chat.has(n));
  if (!names.includes("call") && !names.includes("more")) return null;
  const root = document.createElement("div");
  root.setAttribute("aria-hidden", "true");
  root.dataset.keyMorphing = "";
  root.style.cssText = "position:fixed;inset:0;z-index:48;pointer-events:none;overflow:hidden";
  const hidden: HTMLElement[] = [];
  const pieces = names.map((name) => {
    const a = info.get(name)!;
    const b = chat.get(name)!;
    const box = (el: HTMLElement): Rect => {
      const r = el.getBoundingClientRect();
      return { x: r.left, y: r.top, w: r.width, h: r.height };
    };
    const [from, to] = [box(a), box(b)];
    const el = document.createElement("div");
    el.className = "crisp-face text-foreground";
    el.style.cssText = "position:absolute;left:0;top:0;overflow:hidden;border-radius:22px";
    const [fa, fb] = [faceOf(a, from), faceOf(b, to)];
    el.append(fa, fb);
    root.append(el);
    hidden.push(a, b);
    // The same symbol on both keeps still; a different one takes over from the other.
    const same = a.querySelector("svg")?.innerHTML === b.querySelector("svg")?.innerHTML;
    return { el, fa, fb, from, to, same };
  });
  type Piece = (typeof pieces)[number];
  const place = ({ from, to, same }: Piece, p: number) => {
    const mix = (k: keyof Rect) => from[k] + (to[k] - from[k]) * p;
    const ina = same ? 1 : clamp((0.66 - p) / 0.36);
    const inb = same ? 0 : clamp((p - 0.34) / 0.36);
    return {
      el: { transform: `translate(${mix("x")}px,${mix("y")}px)`, width: `${mix("w")}px`, height: `${mix("h")}px` },
      fa: { opacity: String(ina), transform: `scale(${0.8 + 0.2 * ina})` },
      fb: { opacity: String(inb), transform: `scale(${0.8 + 0.2 * inb})` },
    };
  };
  const at = (p: number) => {
    for (const x of pieces) {
      const now = place(x, p);
      Object.assign(x.el.style, now.el);
      Object.assign(x.fa.style, now.fa);
      Object.assign(x.fb.style, now.fb);
    }
  };
  at(0);
  for (const el of hidden) el.style.visibility = "hidden";
  document.body.append(root);
  let over_ = false;
  return {
    at,
    run: (a, b, ms, easing) =>
      pieces.flatMap((x) => {
        const steps = Array.from({ length: STEPS + 1 }, (_, i) => place(x, a + ((b - a) * i) / STEPS));
        const timing: KeyframeAnimationOptions = { duration: ms, easing, fill: "both" };
        return [x.el.animate(steps.map((s) => s.el), timing), x.fa.animate(steps.map((s) => s.fa), timing), x.fb.animate(steps.map((s) => s.fb), timing)];
      }),
    end: () => {
      if (over_) return;
      over_ = true;
      for (const el of hidden) el.style.removeProperty("visibility");
      root.remove();
    },
  };
}
