import { inPhoneApp } from "./native/plugin";
// A change to the whole page's colours shown opening out in a circle from a point: Appearance's Light, Dark and Automatic
// (lib/theme.ts) and a Plus look taken on (components/parley/plus-looks.tsx). Kept off the app's first load.
type VT = { ready: Promise<void>; finished: Promise<void>; skipTransition: () => void };
let running: VT | null = null;
// A change to the whole page's colours shown opening out in a circle from a point (a View Transition: the new page is clipped
// to a widening circle over a picture of the old), or crossfading quickly without one. Taps go through to the page while it
// runs (globals.css, ::view-transition), so a list can be swiped and another choice made at once: the next change finishes this
// one where it is and opens from its own point. Straight on, with no motion, where it can't or shouldn't move.
// `inward`: the other way round, the old colours closing back into the point with the new ones under them (Appearance's day
// key, as Telegram's sun pulls the night back into itself).
export function circleReveal(at: { x: number; y: number } | null, change: () => void, inward = false): void {
  const doc = document as Document & { startViewTransition?: (update: () => void) => VT };
  const root = document.documentElement;
  // Not in the phone app: its web view showed the new page, then the picture of the old one over it, then the new again.
  if (inPhoneApp() || !doc.startViewTransition || document.visibilityState !== "visible" || root.dataset.reduceMotion === "true" || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    change();
    return;
  }
  running?.skipTransition();
  if (at) {
    root.style.setProperty("--reveal-x", `${at.x}px`);
    root.style.setProperty("--reveal-y", `${at.y}px`);
    root.dataset.lookReveal = inward ? "in" : "";
  } else delete root.dataset.lookReveal;
  const vt = doc.startViewTransition(change);
  running = vt;
  if (at) {
    const end = Math.hypot(Math.max(at.x, innerWidth - at.x), Math.max(at.y, innerHeight - at.y));
    vt.ready
      .then(() => {
        if (inward)
          root.animate({ clipPath: [`circle(${end}px at ${at.x}px ${at.y}px)`, `circle(0px at ${at.x}px ${at.y}px)`] }, { duration: 560, easing: "cubic-bezier(0.55, 0, 0.3, 1)", pseudoElement: "::view-transition-old(root)", fill: "forwards" });
        else root.animate({ clipPath: [`circle(0px at ${at.x}px ${at.y}px)`, `circle(${end}px at ${at.x}px ${at.y}px)`] }, { duration: 560, easing: "cubic-bezier(0.32, 0.72, 0, 1)", pseudoElement: "::view-transition-new(root)", fill: "forwards" });
      })
      .catch(() => {});
  }
  vt.finished
    .finally(() => {
      if (running !== vt) return;
      running = null;
      delete root.dataset.lookReveal;
    })
    .catch(() => {});
}
