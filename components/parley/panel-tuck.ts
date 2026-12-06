"use client";

import { useRef, useState } from "react";

// The search at the top of the emoji and sticker panels, tucked away as the list is scrolled down by hand and brought back
// as it is scrolled up (or reaches its top), so the panel's room goes to what is in it. Not while the search is in use.
// The panel's column (globals.css `tuck-col`) is as tall as the panel and the search together and slides up by the search's
// height: a move of the whole column, run by the phone itself, never a change of layout under a finger that is scrolling.
// `onBrowse`: the first tuck, for the panel's holder (the composer's dock grows then).
export function useTuck(onBrowse?: () => void) {
  const [tucked, setTucked] = useState(false);
  // `user`: until when the list's scrolling is a finger's or a wheel's (a jump to a section, or the list put back where it
  // was, moves it too, and tucks nothing away). `calm`: a moment after a change, while the list settles.
  const m = useRef({ top: 0, travel: 0, calm: 0, user: 0 });
  const tuck = (on: boolean, now: number) => {
    m.current.travel = 0;
    m.current.calm = now + 360;
    setTucked(on);
    if (on) onBrowse?.();
  };
  return {
    tucked,
    // Where the list was put back to as the panel opened: no one scrolled it.
    restore(list: HTMLElement, now: number) {
      m.current = { top: list.scrollTop, travel: 0, calm: now + 400, user: 0 };
    },
    // A finger or a wheel on the list (a flick carries on a moment after the finger lifts).
    byHand(e: { timeStamp: number }) {
      m.current.user = e.timeStamp + 900;
    },
    // Each scroll of the list: which way it is going, by how far it has gone that way (a finger's wobble changes nothing).
    // `busy`: the search is in use (words in it, the keys up for it, a picker open under it).
    follow(list: HTMLElement, now: number, busy: boolean) {
      const s = m.current;
      const top = list.scrollTop;
      const d = top - s.top;
      s.top = top;
      if (top <= 4) {
        s.travel = 0;
        if (tucked) tuck(false, now);
        return;
      }
      if (busy || now < s.calm || now > s.user || !d) return;
      // Held at the end, a list that has just changed pulls back a little: that isn't scrolling back up.
      if (d < 0 && top + list.clientHeight >= list.scrollHeight - 2) return;
      s.travel = Math.sign(d) === Math.sign(s.travel) ? s.travel + d : d;
      if (!tucked && s.travel > 28) tuck(true, now);
      else if (tucked && s.travel < -40) tuck(false, now);
    },
  };
}
