"use client";

import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { CARRY_ID, CARRY_KEY, HANDOFF_TARGET, type Carry } from "@/lib/first-run";
import { Logo } from "./logo";

// The hand-off kept apart from the opening film (first-run.tsx), so every signed-in page can mount it without downloading
// the film: the app's layout mounts FirstRunHandoff, and only the welcome screen needs the rest.
// ----- The hand-off: the mark carried across a change of page -----
//
// The first run never cuts. Where one screen gives way to another page, the mark is carried across: from the recovery code to
// setup (a full page load, so the mark is put back by the next page's head script, startCarry and lib/first-run.ts), and from
// the last setup screen to Chats. The screen being left says where its mark is (startHandoff) and then moves on. A sheet of the app's canvas
// comes up under the mark, the page changes beneath it, and the mark travels to the thing that is already on the first Chats
// screen: the mark in the start pane on a computer, the drawing of a speech bubble on a phone. The sheet lifts as it goes, so
// Chats appears around the moving mark. With reduced motion, or if Chats has no such thing to land on, the sheet simply lifts.

type Box = { x: number; y: number; w: number; h: number };
// `to`: the start of the path the mark is going to. `arrived`: the mark and its sheet are already drawn (by the head script).
type Handoff = { from: Box; still: boolean; to: string; arrived: boolean };

let handoff: Handoff | null = null;
const watchers = new Set<() => void>();
const tell = () => watchers.forEach((w) => w());
const watch = (w: () => void) => {
  watchers.add(w);
  return () => {
    watchers.delete(w);
  };
};
const isStill = (still: boolean) => still || document.documentElement.dataset.powerSave === "true" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Called by a screen as it leaves for another page of the first run, within the app (no page load). `mark` is the mark on
// that screen; `still` is true when motion is calm.
export function startHandoff(mark: Element | null, still: boolean, to = "/chats") {
  const r = mark?.getBoundingClientRect();
  if (!r || r.width === 0) return;
  handoff = { from: { x: r.left, y: r.top, w: r.width, h: r.height }, still: isStill(still), to, arrived: false };
  tell();
}

// The same, for a page that is about to be loaded afresh: the next page's head script draws the mark where this one had it.
export function startCarry(mark: Element | null, to: string) {
  try {
    const r = mark?.getBoundingClientRect();
    const svg = mark?.querySelector("svg")?.outerHTML;
    if (!r || r.width === 0 || !svg || isStill(false)) return;
    const carry: Carry = { x: r.left, y: r.top, w: r.width, h: r.height, to, at: Date.now(), svg };
    sessionStorage.setItem(CARRY_KEY, JSON.stringify(carry));
  } catch {
    // No storage: the next page simply opens.
  }
}

// Whether a mark is on its way to this page: a screen that is its landing place waits for it (LANDED_EVENT).
export function markOnItsWay(): boolean {
  return handoff !== null || document.documentElement.hasAttribute("data-carry");
}
export const LANDED_EVENT = "parley:mark-landed";

// How long the hand-off waits for the page, and then for the thing to land on, before it simply lifts.
const PAGE_WAIT_MS = 20000;
const TARGET_WAIT_MS = 900;
// The landing place must hold still this long before the mark sets off, or half a second has passed.
const STEADY_MS = 90;
const STEADY_GIVE_UP_MS = 500;
const TRAVEL_MS = 560;
const LIFT_MS = 300;
// Landing on a drawing, the mark goes into it: it ends at about the size of the drawing's own detail and is gone as it arrives.
const ART_SHARE = 0.22;

function landingPlace(): { el: HTMLElement; kind: string } | null {
  let art: HTMLElement | null = null;
  for (const el of document.querySelectorAll<HTMLElement>(`[${HANDOFF_TARGET}]`)) {
    const r = el.getBoundingClientRect();
    if (r.width < 8 || r.height < 8 || r.bottom < 0 || r.top > window.innerHeight) continue;
    if (el.getAttribute(HANDOFF_TARGET) === "mark") return { el, kind: "mark" };
    art ??= el;
  }
  return art ? { el: art, kind: "art" } : null;
}

export function FirstRunHandoff() {
  const job = useSyncExternalStore(watch, () => handoff, () => null);
  const sheet = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLDivElement>(null);

  // A page that was loaded carrying the mark: take the job over from the head script's picture.
  useLayoutEffect(() => {
    if (handoff || !document.getElementById(CARRY_ID)) return;
    try {
      const c = JSON.parse(sessionStorage.getItem(CARRY_KEY) ?? "null") as Carry | null;
      sessionStorage.removeItem(CARRY_KEY);
      if (c) handoff = { from: { x: c.x, y: c.y, w: c.w, h: c.h }, still: isStill(false), to: c.to, arrived: true };
    } catch {
      // Falls through: the head script's picture is taken down below.
    }
    if (!handoff) {
      document.getElementById(CARRY_ID)?.remove();
      document.documentElement.removeAttribute("data-carry");
    }
    tell();
  }, []);

  useEffect(() => {
    if (!job) return;
    let live = true;
    let raf = 0;
    // This layer is drawn now, in the same place: the head script's picture can go.
    document.getElementById(CARRY_ID)?.remove();
    document.documentElement.removeAttribute("data-carry");
    const end = () => {
      if (!live) return;
      live = false;
      handoff = null;
      tell();
      window.dispatchEvent(new Event(LANDED_EVENT));
    };
    const lift = (ms: number) => sheet.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: "ease-out", fill: "forwards" });
    // The sheet comes up under the mark, quickly, so the page can change behind it.
    if (!job.arrived) sheet.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 140, easing: "ease-out", fill: "forwards" });

    const t0 = performance.now();
    let onPage = 0;
    let steadySince = 0;
    let foundAt = 0;
    let last = "";
    const look = (now: number) => {
      if (!live) return;
      const there = window.location.pathname.startsWith(job.to);
      if (there && !onPage) onPage = now;
      const place = there ? landingPlace() : null;
      const waited = onPage ? now - onPage : 0;
      // Not yet on the page, or its first screen is still drawing: keep looking, for a while.
      if (!place && now - t0 < PAGE_WAIT_MS && (!there || waited < TARGET_WAIT_MS)) {
        raf = requestAnimationFrame(look);
        return;
      }
      if (!place || job.still) {
        // Nothing to land on (an invite's page, a chat list that already has chats), or motion is reduced: the sheet lifts
        // and the mark goes with it.
        mark.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: "ease-out", fill: "forwards" });
        const done = lift(job.still ? 200 : LIFT_MS);
        if (done) done.onfinish = end;
        else end();
        return;
      }
      // The place is found: wait until it holds still (its screen may be rising in), so the mark sets off once, to the right spot.
      const r = place.el.getBoundingClientRect();
      const where = `${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.width)}`;
      if (!foundAt) foundAt = now;
      if (where !== last) {
        last = where;
        steadySince = now;
      }
      if (now - steadySince < STEADY_MS && now - foundAt < STEADY_GIVE_UP_MS) {
        raf = requestAnimationFrame(look);
        return;
      }
      const same = place.kind === "mark";
      // The same mark is hidden while this one is on its way, so the two are never both on screen. A drawing stays: the mark
      // goes into it.
      if (same) place.el.style.visibility = "hidden";
      // Within the app the new screen appears around the moving mark. After a page load the mark goes to its place first, over
      // the plain canvas, and the screen is shown once it is there, so it never crosses the new screen's words.
      if (!job.arrived) lift(LIFT_MS);
      const from = job.from;
      const started = now;
      // The mark still homes in frame by frame, in case the place moves after all. It keeps its own proportions and lands
      // centred.
      const travel = (at: number) => {
        if (!live) return;
        // The place has gone (the person has already moved on): the mark simply goes too.
        if (!place.el.isConnected) {
          end();
          return;
        }
        const k = Math.min(1, (at - started) / TRAVEL_MS);
        const e = 1 - Math.pow(1 - k, 4);
        const to = place.el.getBoundingClientRect();
        const scale = 1 + ((to.height * (same ? 1 : ART_SHARE)) / from.h - 1) * e;
        const dx = (to.left + to.width / 2 - (from.x + from.w / 2)) * e;
        const dy = (to.top + to.height / 2 - (from.y + from.h / 2)) * e;
        if (mark.current) {
          mark.current.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`;
          // Going into a drawing, the mark is gone by the time it arrives.
          if (!same) mark.current.style.opacity = String(1 - Math.max(0, (k - 0.55) / 0.45));
        }
        if (k < 1) {
          raf = requestAnimationFrame(travel);
          return;
        }
        place.el.style.visibility = "";
        if (!job.arrived) {
          end();
          return;
        }
        window.dispatchEvent(new Event(LANDED_EVENT));
        const up = lift(260);
        if (up) up.onfinish = end;
        else end();
      };
      raf = requestAnimationFrame(travel);
    };
    raf = requestAnimationFrame(look);
    return () => {
      live = false;
      cancelAnimationFrame(raf);
    };
  }, [job]);

  if (!job) return null;
  return (
    // The layer takes taps while the mark is on its way, so a late tap meant for the screen being left can't land on the
    // screen arriving under it.
    <div aria-hidden data-first-run-handoff className="fixed inset-0 z-[92]">
      <div ref={sheet} className={job.arrived ? "app-canvas absolute inset-0" : "app-canvas absolute inset-0 opacity-0"} />
      <div ref={mark} className="absolute origin-center" style={{ left: job.from.x, top: job.from.y, width: job.from.w, height: job.from.h }}>
        <Logo size={job.from.w} className="block size-full" />
      </div>
    </div>
  );
}
