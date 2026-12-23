import { inPhoneApp } from "./native/plugin";
// Appearance's Light, Dark and Automatic (lib/theme.ts), and the QR page's day and night. Kept off the app's first load. Taps go
// through to the page while a circle opens (globals.css, ::view-transition), so another choice can be made at once: going back to
// the colours it came from runs the same circle backwards from where it is, so nothing jumps however fast it is changed.
type VT = { ready: Promise<void>; finished: Promise<void>; skipTransition: () => void };
type Running = { vt: VT; circle: Animation | null; look: Look | null; back: boolean; last: (() => void) | null };
// The colours a page is in before a change and after it (light, dark or black), where the caller knows them.
type Look = { from: string; to: string };
let running: Running | null = null;

// While a circle is opening: `want` are the colours now asked for. True when the circle on screen can take it on.
export function steerReveal(want: string, change: () => void): boolean {
  const r = running;
  if (!r?.look || (want !== r.look.from && want !== r.look.to)) return false;
  const back = want === r.look.from;
  r.last = change;
  if (back !== r.back) {
    r.back = back;
    // Not opening yet (the browser is still taking its picture): it is looked at again as it is about to.
    r.circle?.reverse();
  }
  return true;
}

// While its pictures are up, the browser gives every tap to the page itself, whatever is under the finger (a page being shown as a
// picture is not hit). The control that stands there takes it, so no choice made while a circle opens is lost.
let handing = false;
function handOn(e: MouseEvent): void {
  if (!running || e.target !== document.documentElement) return;
  let hit: HTMLElement | null = null;
  let least = Infinity;
  for (const el of document.querySelectorAll<HTMLElement>("button, a[href], [role=radio], [role=switch]")) {
    const r = el.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom || r.width * r.height >= least) continue;
    if (el.closest("[inert], [aria-hidden=true]") || !el.checkVisibility({ visibilityProperty: true })) continue;
    hit = el;
    least = r.width * r.height;
  }
  hit?.click();
}

// A change to the whole page's colours shown opening out in a circle from a point (a View Transition: the new page is clipped
// to a widening circle over a picture of the old), or crossfading quickly without one. Straight on, with no motion, where it
// can't or shouldn't move. `inward`: the other way round, the old colours closing back into the point with the new ones under
// them (Appearance's day key, as Telegram's sun pulls the night back into itself).
export function circleReveal(at: { x: number; y: number } | null, change: () => void, inward = false, look: Look | null = null, done?: () => void): void {
  const doc = document as Document & { startViewTransition?: (update: () => void) => VT };
  const root = document.documentElement;
  // Not in the phone app: its web view showed the new page, then the picture of the old one over it, then the new again.
  if (inPhoneApp() || !doc.startViewTransition || document.visibilityState !== "visible" || root.dataset.reduceMotion === "true" || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    change();
    done?.();
    return;
  }
  running?.vt.skipTransition();
  if (at) {
    root.style.setProperty("--reveal-x", `${at.x}px`);
    root.style.setProperty("--reveal-y", `${at.y}px`);
    root.dataset.lookReveal = inward ? "in" : "";
  } else delete root.dataset.lookReveal;
  const vt = doc.startViewTransition(change);
  const me: Running = { vt, circle: null, look, back: false, last: null };
  running = me;
  if (!handing) {
    handing = true;
    document.addEventListener("click", handOn, true);
  }
  if (at) {
    const end = Math.hypot(Math.max(at.x, innerWidth - at.x), Math.max(at.y, innerHeight - at.y));
    const [shut, wide] = [`circle(0px at ${at.x}px ${at.y}px)`, `circle(${end}px at ${at.x}px ${at.y}px)`];
    vt.ready
      .then(() => {
        // Turned back before it began: the page is as it was, so there is nothing to show.
        if (me.back) {
          me.last?.();
          me.last = null;
          return vt.skipTransition();
        }
        const circle = root.animate(
          { clipPath: inward ? [wide, shut] : [shut, wide] },
          { duration: 560, easing: inward ? "cubic-bezier(0.55, 0, 0.3, 1)" : "cubic-bezier(0.32, 0.72, 0, 1)", pseudoElement: inward ? "::view-transition-old(root)" : "::view-transition-new(root)", fill: "both" },
        );
        me.circle = circle;
        // The last choice made while it ran is the page's, before the pictures go.
        circle.onfinish = () => {
          me.last?.();
          me.last = null;
          vt.skipTransition();
        };
      })
      .catch(() => {});
  }
  vt.finished
    .finally(() => {
      me.last?.();
      me.last = null;
      done?.();
      if (running !== me) return;
      running = null;
      delete root.dataset.lookReveal;
    })
    .catch(() => {});
}
