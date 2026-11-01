import type { Transition } from "motion/react";

// The one set of springs, durations and curve the whole app moves with. The CSS side of the same tokens is in
// app/globals.css (--ease-out, --dur-fast/base/slow). ui.tsx passes these on, so screens import them from there.

// Seconds, to match --dur-fast, --dur-base and --dur-slow: the timed fades and colour changes.
export const DUR = { fast: 0.12, base: 0.18, slow: 0.26 } as const;
// The curve behind every timed transition: quick out of the gate, a long soft landing.
export const EASE = [0.22, 1, 0.36, 1] as const;
export const EASE_CSS = "cubic-bezier(0.22, 1, 0.36, 1)";

// Movement is physical, as on an iPhone: springs, so a thing keeps the speed it was given (a flick, a drag let go) and
// settles rather than stopping on a curve. visualDuration is how long it looks to take; bounce is how much it gives as it
// lands (0 none, Apple's "snappy" is about 0.15).
//
// Everything that moves into place: sheets, menus, banners, pickers, list rows, pills, the tab bar. Quick, with the
// faintest give.
// A height or width opening up has no give, so what's under it doesn't wobble.
export const spring: Transition = {
  type: "spring",
  visualDuration: 0.34,
  bounce: 0.14,
  height: { type: "spring", visualDuration: 0.32, bounce: 0 },
  width: { type: "spring", visualDuration: 0.32, bounce: 0 },
};
// Small things that pop: a reaction, a tick, a count appearing, a tile in a menu. Quicker, with a little more life.
export const popSpring: Transition = { type: "spring", visualDuration: 0.26, bounce: 0.3 };
// A pane changing width (the chat list folding away or being dragged), and a sheet going away: smooth, no bounce.
export const paneSpring: Transition = { type: "spring", visualDuration: 0.4, bounce: 0 };
export const settleSpring: Transition = { type: "spring", visualDuration: 0.3, bounce: 0 };
// A sheet rising from the foot of the screen: no give, or it would lift clear of the edge and show a gap under it.
export const sheetSpring: Transition = { type: "spring", visualDuration: 0.38, bounce: 0 };
// Fades and colour changes, and the quicker exit that goes with them.
export const fade: Transition = { duration: DUR.base, ease: EASE };
export const fadeFast: Transition = { duration: DUR.fast, ease: EASE };
export const fadeSlow: Transition = { duration: DUR.slow, ease: EASE };

// The delay for the i-th row of a list rising in: short steps, capped so a long list doesn't wait.
export function stagger(i: number, step = 0.03, max = 10) {
  return Math.min(i, max) * step;
}


// The tab bar's lens (the pill behind the open tab): a quick spring with a small overshoot, so it lands with a little life.
export const lensSpring: Transition = { type: "spring", stiffness: 430, damping: 32 };
// Something held up while it is dragged and set back down: the same spring, with more bounce.
export const liftSpring: Transition = { type: "spring", stiffness: 320, damping: 15 };

// A value easing towards where it should be: an upload's ring filling, a poll's bar, a status ring.
export const progressSpring: Transition = { type: "spring", stiffness: 140, damping: 26 };

// A status's ring giving up its colour once seen: slower than a fade, so the change is noticed.
export const statusRingFade: Transition = { duration: DUR.slow * 2, ease: EASE };
