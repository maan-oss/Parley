import type { Transition } from "motion/react";

// The one set of springs, durations and curve the whole app moves with. The CSS side of the same tokens is in
// app/globals.css (--ease-out, --dur-fast/base/slow). ui.tsx passes these on, so screens import them from there.

// Seconds, to match --dur-fast, --dur-base and --dur-slow: the timed fades and colour changes.
export const DUR = { fast: 0.1, base: 0.16, slow: 0.22 } as const;
// The curve behind every timed transition: quick out of the gate, a long soft landing.
export const EASE = [0.22, 1, 0.36, 1] as const;
export const EASE_CSS = "cubic-bezier(0.22, 1, 0.36, 1)";

// Movement is physical, as on an iPhone: springs, so a thing keeps the speed it was given (a flick, a drag let go) and
// settles rather than stopping on a curve. visualDuration is how long it looks to take; bounce is how much it gives as it
// lands. Apple's three (WWDC23, "Animate with springs"): smooth, bounce 0, the default for anything that isn't a gesture;
// snappy, about 0.15, a touch of give; bouncy, about 0.3, for a pop. Nothing here goes past 0.3.
// What can run on the compositor does (spring-css.ts turns these into CSS easings): sheets, menus, thumbs, the switch knob,
// the tab pills. Script-driven springs are kept for gestures and for sizes.
//
// Everything that moves into place: sheets, menus, banners, pickers, list rows, pills, the tab bar. Quick, with the
// faintest give.
// A height or width opening up has no give, so what's under it doesn't wobble.
// Every spring runs all the way in (restDelta, restSpeed): by default one stops within half a pixel of where it is going and
// jumps the rest, and that last jump, at the very end of a move, read as a judder.
const REST = { restDelta: 0.01, restSpeed: 0.05 } as const;
export const spring: Transition = {
  type: "spring",
  visualDuration: 0.28,
  // No give: even a faint overshoot read as a judder on anything that moved far (a list sliding, a card moving up).
  bounce: 0,
  ...REST,
  height: { type: "spring", visualDuration: 0.3, bounce: 0, ...REST },
  width: { type: "spring", visualDuration: 0.3, bounce: 0, ...REST },
};
// Small things that pop: a reaction, a tick, a count appearing, a tile in a menu. Quicker, with a little more life.
export const popSpring: Transition = { type: "spring", visualDuration: 0.26, bounce: 0.25 };
// A pane changing width (the chat list folding away or being dragged), and a sheet going away: smooth, no bounce.
export const paneSpring: Transition = { type: "spring", visualDuration: 0.32, bounce: 0, ...REST };
export const settleSpring: Transition = { type: "spring", visualDuration: 0.26, bounce: 0, ...REST };
// A sheet rising from the foot of the screen: no give, or it would lift clear of the edge and show a gap under it.
export const sheetSpring: Transition = { type: "spring", visualDuration: 0.34, bounce: 0, ...REST };
// Fades and colour changes, and the quicker exit that goes with them.
export const fade: Transition = { duration: DUR.base, ease: EASE };
export const fadeFast: Transition = { duration: DUR.fast, ease: EASE };
export const fadeSlow: Transition = { duration: DUR.slow, ease: EASE };

// The delay for the i-th row of a list rising in: short steps, capped so a long list doesn't wait.
export function stagger(i: number, step = 0.03, max = 10) {
  return Math.min(i, max) * step;
}


// The tab bar's lens (the pill behind the open tab): a quick spring with a small overshoot, so it lands with a little life.
export const lensSpring: Transition = { type: "spring", stiffness: 620, damping: 40 };

// A value easing towards where it should be: an upload's ring filling, a poll's bar, a status ring.
export const progressSpring: Transition = { type: "spring", stiffness: 140, damping: 26 };

// A status's ring giving up its colour once seen: slower than a fade, so the change is noticed.
export const statusRingFade: Transition = { duration: DUR.slow * 2, ease: EASE };

// ----- The first run's moments (components/parley/first-run.tsx, ribbon-mark.tsx) -----
//
// The first run is one object from its first frame to the first Chats frame: Parley's mark, as the single ribbon it is drawn
// from. These are its rules, and anything that joins the first run keeps them.
//
// - The opening is a film (HelloFilm), played once: on a browser's first visit, and the first time the app is opened on a
//   phone. It has its own light, the same in every theme: near black, and the ribbon in the dark theme's cream.
//     0 to 0.42 s      the lights go down: the app's canvas dims to Parley's own dark (#141311, the dark theme's canvas),
//                      flat. Nothing else is on it: no glow, no gradient, no grain. (In the app, the launch screen's mark
//                      goes with it.)
//     0.32 to 2.40 s   the ribbon is laid as one stroke into the mark at a steady speed on a sine ease, in the dark theme's
//                      paper (#f2ede3), its turning edge in the dark theme's shade of it. The view starts so close that the
//                      stem is 82% of the screen's width (2.2 to 3.4 times), turned 7 degrees, with the speech tail's tip
//                      just under the bottom edge, so the ribbon rises out of the edge as a broad band; the view draws back
//                      and up and straightens to the whole mark in the middle of the screen (0.36 to 2.56 s, ease in and
//                      out).
//     2.36 s           it lands: one give (scale 1 to 1.035 and back, 460 ms) and the "light" haptic. Then it is held, alone.
//     3.18 s           the mark rises to its place on the title (720 ms, the app's curve).
//     3.36 s           the title: each letter of the name rises into place from under its own baseline (55 ms apart,
//                      820 ms, expo out), then the line (0.46 s after), then the two ways in (0.76 and 0.82 s after), each
//                      fading up 8 px over 620 ms. The first way in is the one filled thing on the screen (paper on the
//                      dark); the second is words only. Both are 56 px tall.
//   The film rests on its title until Create account or Sign in is chosen. On a phone the two are at the foot, full width;
//   on a computer they follow the line, side by side, and Enter takes the first.
// - It never traps. Any tap or key during the film goes straight to its title (a tap that does so can't also choose a
//   button). A returning browser sees the whole mark for 260 ms and no film. A page that started slowly plays it faster
//   (down to 0.55 of its length).
// - The lights come up (620 ms): the title goes (110 ms) and the dark clears off the first screen. The mark stays on screen:
//   the first screen's own mark, in ink under the dark, moves to its place (420 ms, the app's curve) and the film's mark, in
//   light above it, makes the same move and fades exactly as the dark does, so one mark goes from light to ink. The form
//   rises 170 ms behind it (enter-stagger), on the tab that was chosen. On a computer its first field takes the cursor.
// - Creating an account is one question a screen (auth-screen.tsx). The mark is small at the top, in the middle, with Back
//   beside it and a hairline of progress under it, a part for each of the five screens, each filling over 500 ms. Each
//   screen rises in whole (enter-rise), with its answer ready to type in. Next is at the foot of the screen with the
//   language under it (above the keyboard on a phone); it is a quiet tint of the ink until the answer is ready, and the
//   metal button when it is. On sign in, Create account and the language are at the foot the same way. Between sign in
//   (the mark large, the name under it) and these screens the mark moves and changes size as one thing (380 ms, the app's
//   curve). Create account tapped on the film gives the first question the cursor within the tap, so a phone's keyboard
//   comes up as the dark clears; while the film is up the phone's own bars take its dark, and the page's colour again
//   half way through the lights coming up. The date of birth is three parts in the browser's own order (day, month, year;
//   month first in the US; year first in East Asia), each going on to the next as it is full.
// - The recovery code is the same screen as the questions: the mark stays small at the top and does not move; the code's
//   held button is at the foot where Next was.
// - On a later visit the mark is handed over, never cross-faded: the launch layer has no background and goes at once. The
//   mark's shadow comes in only after it has landed. Nothing in either hand-over runs script per frame.
// - The mark never leaves. It stays at the top over the recovery code. From there to setup the page is loaded afresh, so the
//   mark is carried across the load: the next page's head script draws the canvas and the mark where they were before
//   anything else is drawn, the mark travels to the setup's header over the plain canvas, and only then is the setup shown;
//   the ribbon lifts off at once, leaving the outline.
// - Setup is the same frame again (setup.tsx), at every width: the mark small at the top, in the place it had over the
//   recovery code, so the carried mark lands where it already was; Back beside it from the second screen; one button at the
//   foot. Each screen rises in whole as the questions do (14 px, the app's spring) while the one it replaces fades (fadeFast).
//   Its first screen greets by the name just given. Progress through setup is the mark: a piece is laid for each screen
//   done, the last by finishing (380 ms a piece, ease in and out); pieces to come are outlines. The all-set mark grows out
//   of the progress mark (520 ms, the app's curve) and stays a second.
// - Into Chats there is no cut: a sheet of the canvas comes up under the mark (140 ms), the page changes behind it, the mark
//   waits until its landing place holds still (90 ms without moving), then travels to it (560 ms, a quartic ease out) while
//   the sheet lifts (300 ms). Where the place is the same mark (the start pane on a computer), the travelling mark becomes
//   it; where it is the speech-bubble drawing (a phone), the mark goes into the bubble, shrinking to the size of its dots
//   and gone as it arrives.
// - The first run's questions are still type: they rise in with their screen, not a word at a time. Only the all-set line
//   arrives a word at a time (45 ms apart, each rising 14 px over 440 ms).
// - Still versions. Under reduced motion, and when the phone is saving power, there is no film: the mark is simply whole at
//   every stage. Calm motion and power saving turn the laying of pieces and the hand-off's travel into a plain lift of the
//   sheet.
