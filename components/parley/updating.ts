// Updating Parley without asking (shell.tsx, UpdateRunner): the update screen comes up (updating-cover.tsx), the new build
// takes over, and the page loads again from it, showing the same screen from its first frame until the app is drawn, then
// letting it go. The mark on the screen is drawn a piece for each of those steps as it ends (updating-cover.tsx).
// The page before leaves a note for the one after (sessionStorage, this tab only): when it was, the screen's words in the
// person's language, how far the mark was drawn, whether Parley was out of sight at the time, and whether it was locked. The
// lock reads it (app-lock-gate.tsx): an update taken while the app was open and unlocked doesn't ask for the PIN again, one
// taken while it was locked (it can be, from the moment Parley opens) still asks, and one taken while Parley was in the
// background counts the time away from when it went there, as if the page had never loaded again.
import { applyUpdate, checkWaitingNow, serverHasMoved } from "@/lib/sw-client";

const NOTE = "parley.restart";
// `from`: the build the page before ran, so the page after can tell an update that didn't take (the same build again).
// `drawn`: how far the mark was drawn when the page went (0 to 3, a piece a unit).
export type RestartNote = { at: number; title: string; sub: string; awayAt: number | null; from?: string | null; drawn?: number; locked?: boolean };
// When an update last didn't take: Parley doesn't try again by itself for a while, so it never goes round and round.
const MISSED = "parley.update-missed";
// When the screen put up as Parley opened last had to go again, the update not taken (dropEarlyUpdate).
const DROPPED = "parley.update-dropped";
const MISSED_PAUSE_MS = 3 * 60_000;
const pageBuild = () => document.getElementById("parley-build")?.getAttribute("data-build") || null;
export function updateMissedLately(): boolean {
  try {
    return Date.now() - Number(sessionStorage.getItem(MISSED) ?? 0) < MISSED_PAUSE_MS;
  } catch {
    return false;
  }
}

// The drawing's controller, set up by the script in the page (updating-cover.tsx).
type Drawing = { readonly p: number; at: (p: number) => void; begin: (step: number, ms: number) => void; done: (step: number) => void; show: (state: string) => void; finish: () => void; cancel: () => void };
type UpdateWindow = Window & { __parleyUpdate?: Drawing; __parleyUpdateEarly?: boolean };
const drawing = (): Drawing | null => (typeof window === "undefined" ? null : ((window as UpdateWindow).__parleyUpdate ?? null));
// The page's script put the screen up as Parley opened, a new version being ready (updating-cover.tsx).
const shownEarly = () => typeof window !== "undefined" && (window as UpdateWindow).__parleyUpdateEarly === true;

// The screen put up as Parley opened, when the app can't take the update now after all (a message still on its way out, a
// call on, one tried a moment ago): it goes, and Parley carries on; the update waits for a moment that costs nothing.
export function dropEarlyUpdate(): void {
  if (going || !shownEarly()) return;
  (window as UpdateWindow).__parleyUpdateEarly = false;
  drawing()?.cancel();
  // Not put up again as pages load for a while (updating-cover.tsx reads this), so it doesn't come and go on each one.
  try {
    sessionStorage.setItem(DROPPED, String(Date.now()));
  } catch {
    // It may show once more; nothing worse.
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
export function updateGoing(): boolean {
  return going;
}
export function startUpdate(words: { title: string; sub: string }, awayAt: number | null, locked = false): void {
  if (going) return;
  going = true;
  const base: RestartNote = { at: Date.now(), ...words, awayAt, from: pageBuild(), drawn: 0, locked };
  const write = (drawn: number) => {
    try {
      sessionStorage.setItem(NOTE, JSON.stringify({ ...base, drawn } satisfies RestartNote));
    } catch {
      // Without the note the update still happens; the next page just opens as any page does.
    }
  };
  write(0);
  const el = cover();
  const pen = drawing();
  if (el) {
    const title = el.querySelector("[data-updating-title]");
    const sub = el.querySelector("[data-updating-sub]");
    if (title) title.textContent = words.title;
    if (sub) sub.textContent = words.sub;
  }
  // The first step: the new version takes over from this one. The stem is drawn while it does (already begun when the
  // screen was put up as Parley opened, before the app or its lock screen). It is there at once as Parley opens or comes
  // back; over an app in use (the server moved on while it was open) it comes up gently.
  if (!shownEarly()) {
    pen?.at(0);
    pen?.show(awayAt === null && serverHasMoved() ? "in" : "still");
    pen?.begin(0, 1100);
  }
  // As the page goes (loaded again from the new version), the note says how far the mark had come, so the page after
  // carries on from there.
  window.addEventListener("pagehide", () => write(pen?.p ?? 1), { once: true });
  // The screen comes up over the app and settles before the page goes (its rise is over by then, so the page after, which
  // shows it at rest, takes over with nothing moving).
  window.setTimeout(applyUpdate, awayAt === null ? 480 : 0);
  // A worker that never takes over (it shouldn't happen) still gets the new build on a plain reload. Not too soon: a reload
  // while the new version is still taking over loads the old one again, and the update is missed.
  window.setTimeout(() => window.location.reload(), 9000);
}

// The page loaded for an update has its code running: the second piece is done, and the third is drawn while the app draws
// itself under the screen. Two frames later it has; the mark is finished and the screen goes, the app showing through.
let finished = false;
export function finishUpdate(): void {
  if (finished) return;
  finished = true;
  const el = cover();
  const n = restartNote();
  try {
    // Loaded again on the same build: the update didn't take. The app goes on as it is, and Parley waits before trying again.
    if (n?.from && n.from === pageBuild()) sessionStorage.setItem(MISSED, String(Date.now()));
  } catch {
    // Nothing to keep.
  }
  if (!el || el.hidden) {
    try {
      sessionStorage.removeItem(NOTE);
    } catch {
      // Nothing to clear.
    }
    return;
  }
  // Put up as Parley opened, for an update not yet taken: it stays for the update (or goes, dropEarlyUpdate).
  if (!n && shownEarly()) return;
  const pen = drawing();
  if (!pen) {
    el.hidden = true;
    return;
  }
  pen.done(1);
  pen.begin(2, 700);
  requestAnimationFrame(() => requestAnimationFrame(() => pen.finish()));
}

// Whether the app is staying as it is: once it is known whether an update is ready as Parley opens (lib/sw-client.ts), a
// beat for it to start, and the update screen (if one is up) gone. Never, if an update starts: the page is about to load
// again. The lock screen waits for this before it asks for a face or a fingerprint, so the phone's prompt never comes up
// over the update screen, or just before the page goes.
export async function updateSettled(): Promise<void> {
  await checkWaitingNow();
  // A browser can learn of a waiting version a moment after the page opens (lib/sw-client.ts): the first second is given to it.
  await new Promise((r) => window.setTimeout(r, Math.max(80, 1000 - performance.now())));
  const hang = new Promise<void>(() => {});
  if (going) return hang;
  const el = cover();
  if (el && !el.hidden) {
    await new Promise<void>((resolve) => {
      const mo = new MutationObserver(() => {
        if (el.hidden) {
          mo.disconnect();
          resolve();
        }
      });
      mo.observe(el, { attributes: true, attributeFilter: ["hidden"] });
    });
  }
  if (going) return hang;
}
