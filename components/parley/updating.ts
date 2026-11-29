// Updating Parley without asking (shell.tsx, UpdateRunner): the update screen comes up (updating-cover.tsx), the new build
// takes over, and the page loads again from it, showing the same screen from its first frame until the app is drawn, then
// letting it go. The page before leaves a note for the one after (sessionStorage, this tab only): when it was, the screen's
// words in the person's language, and whether Parley was out of sight at the time. The lock reads it (app-lock-gate.tsx): an
// update taken while the app was open and unlocked doesn't ask for the PIN again, and one taken while Parley was in the
// background counts the time away from when it went there, as if the page had never loaded again.
import { applyUpdate } from "@/lib/sw-client";
import { UPDATE_DRAWN, UPDATE_LOOP } from "./updating-cover";

const NOTE = "parley.restart";
// `from`: the build the page before ran, so the page after can tell an update that didn't take (the same build again).
export type RestartNote = { at: number; title: string; sub: string; awayAt: number | null; from?: string | null };
// When an update last didn't take: Parley doesn't try again by itself for a while, so it never goes round and round.
const MISSED = "parley.update-missed";
const MISSED_PAUSE_MS = 3 * 60_000;
const pageBuild = () => document.getElementById("parley-build")?.getAttribute("data-build") || null;
export function updateMissedLately(): boolean {
  try {
    return Date.now() - Number(sessionStorage.getItem(MISSED) ?? 0) < MISSED_PAUSE_MS;
  } catch {
    return false;
  }
}

let read = false;
let note: RestartNote | null = null;
// The note this page was loaded with, read once (it is cleared once the screen has gone).
export function restartNote(): RestartNote | null {
  if (read || typeof window === "undefined") return note;
  read = true;
  try {
    const n = JSON.parse(sessionStorage.getItem(NOTE) ?? "null") as RestartNote | null;
    note = n && typeof n.at === "number" && Date.now() - n.at < 60_000 ? n : null;
  } catch {
    note = null;
  }
  return note;
}

const cover = () => document.getElementById("parley-updating");

let going = false;
export function startUpdate(words: { title: string; sub: string }, awayAt: number | null): void {
  if (going) return;
  going = true;
  try {
    sessionStorage.setItem(NOTE, JSON.stringify({ at: Date.now(), ...words, awayAt, from: pageBuild() } satisfies RestartNote));
  } catch {
    // Without the note the update still happens; the next page just opens as any page does.
  }
  const el = cover();
  if (el) {
    const title = el.querySelector("[data-updating-title]");
    const sub = el.querySelector("[data-updating-sub]");
    if (title) title.textContent = words.title;
    if (sub) sub.textContent = words.sub;
    // The drawing starts from nothing as the screen comes up (it is held still while the screen is hidden).
    const svg = el.querySelector<SVGSVGElement>("svg");
    try {
      svg?.setCurrentTime?.(0);
      svg?.unpauseAnimations?.();
    } catch {
      // The mark shows whole without SVG animation.
    }
    el.setAttribute("data-state", awayAt === null ? "in" : "still");
    el.hidden = false;
  }
  // The screen comes up over the app and settles before the page goes (its rise is over by then, so the page after, which
  // shows it at rest, takes over with nothing moving).
  window.setTimeout(applyUpdate, awayAt === null ? 480 : 0);
  // A worker that never takes over (it shouldn't happen) still gets the new build on a plain reload, soon: the screen can't
  // be used while it is up.
  window.setTimeout(() => window.location.reload(), 4500);
}

// The app is drawn under the screen: it goes, the app showing through as it fades, but only once the mark has been drawn in
// full (updating-cover.tsx: the loop lays the ribbon down over its first 62%, rests until 80%, then fades to start again).
// Caught while it is still being laid, it waits for the last piece; caught resting, a beat; caught fading, it waits for the
// next drawing to finish. The drawing is held still as the screen fades, so it never starts over on the way out.
const UPDATE_REST = 0.8;
let finished = false;
export function finishUpdate(): void {
  if (finished) return;
  finished = true;
  const el = cover();
  const n = restartNote();
  try {
    sessionStorage.removeItem(NOTE);
    // Loaded again on the same build: the update didn't take. The app goes on as it is, and Parley waits before trying again.
    if (n?.from && n.from === pageBuild()) sessionStorage.setItem(MISSED, String(Date.now()));
  } catch {
    // Nothing to clear.
  }
  if (!el || el.hidden) return;
  const svg = el.querySelector<SVGSVGElement>("svg");
  const out = () => {
    try {
      svg?.pauseAnimations?.();
    } catch {
      // A browser without SVG animation shows the mark whole anyway.
    }
    el.setAttribute("data-state", "out");
    // Gone, its drawing stays held still (updating-cover.tsx): nothing ticks in the page for a screen no one sees.
    window.setTimeout(() => {
      el.hidden = true;
      el.removeAttribute("data-state");
    }, 460);
  };
  const whenDrawn = () => {
    let at = 0;
    try {
      at = (svg?.getCurrentTime?.() ?? UPDATE_LOOP) % UPDATE_LOOP;
    } catch {
      at = UPDATE_LOOP * UPDATE_DRAWN;
    }
    const drawn = UPDATE_LOOP * UPDATE_DRAWN;
    const beat = 0.22;
    const wait = at < drawn ? drawn - at + beat : at < UPDATE_LOOP * UPDATE_REST - 0.1 ? 0.12 : UPDATE_LOOP - at + drawn + beat;
    window.setTimeout(out, wait * 1000);
  };
  window.setTimeout(whenDrawn, Math.max(0, 600 - performance.now()));
}
