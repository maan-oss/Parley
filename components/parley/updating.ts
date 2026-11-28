// Updating Parley without asking (shell.tsx, UpdateRunner): the update screen comes up (updating-cover.tsx), the new build
// takes over, and the page loads again from it, showing the same screen from its first frame until the app is drawn, then
// letting it go. The page before leaves a note for the one after (sessionStorage, this tab only): when it was, the screen's
// words in the person's language, and whether Parley was out of sight at the time. The lock reads it (app-lock-gate.tsx): an
// update taken while the app was open and unlocked doesn't ask for the PIN again, and one taken while Parley was in the
// background counts the time away from when it went there, as if the page had never loaded again.
import { applyUpdate } from "@/lib/sw-client";

const NOTE = "parley.restart";
export type RestartNote = { at: number; title: string; sub: string; awayAt: number | null };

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
    sessionStorage.setItem(NOTE, JSON.stringify({ at: Date.now(), ...words, awayAt } satisfies RestartNote));
  } catch {
    // Without the note the update still happens; the next page just opens as any page does.
  }
  const el = cover();
  if (el) {
    const title = el.querySelector("[data-updating-title]");
    const sub = el.querySelector("[data-updating-sub]");
    if (title) title.textContent = words.title;
    if (sub) sub.textContent = words.sub;
    // The drawing starts from nothing as the screen comes up.
    el.querySelector<SVGSVGElement>("svg")?.setCurrentTime?.(0);
    el.setAttribute("data-state", awayAt === null ? "in" : "still");
    el.hidden = false;
  }
  // A beat for the screen to come up over the app before the page goes.
  window.setTimeout(applyUpdate, awayAt === null ? 360 : 0);
  // A worker that never takes over (it shouldn't happen) still gets the new build on a plain reload.
  window.setTimeout(() => window.location.reload(), 8000);
}

// The app is drawn under the screen: it goes, the app showing through as it fades. It stays at least a moment, so it is
// seen to finish rather than flashing.
export function finishUpdate(): void {
  const el = cover();
  try {
    sessionStorage.removeItem(NOTE);
  } catch {
    // Nothing to clear.
  }
  if (!el || el.hidden) return;
  const wait = Math.max(0, 900 - performance.now());
  window.setTimeout(() => {
    el.setAttribute("data-state", "out");
    window.setTimeout(() => {
      el.hidden = true;
      el.removeAttribute("data-state");
    }, 460);
  }, wait);
}
