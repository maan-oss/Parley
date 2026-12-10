"use client";

// AnimatePresence for the lists of a kept screen (Chats, Calls, Updates, Channels): rows that came or went while the screen
// was hidden are simply there, or gone, when it shows again.
//
// Every tab's screen stays built and is hidden while another shows (React's <Activity>). A hidden screen still draws what
// changes in it, a call made from Settings, a chat that got a message, but its effects are put away until it shows, and motion
// starts a row's entrance and exit in effects. So a row that arrived while away waited at its first frame (invisible) and a
// row that left waited where it was (an empty space), until the screen showed and they faded in or out and the list closed up:
// on a phone, a list with gaps that filled a beat after coming back to it. Here, when the rows change while the screen is
// hidden, the list's AnimatePresence is started afresh with them as they are now: no entrance to wait for and nothing left to
// leave. Rows that change while the screen is showing animate as before.
//
// "Hidden" is "its effects are put away": a layout effect notes when they are up.

import { AnimatePresence, type AnimatePresenceProps } from "motion/react";
import { Children, isValidElement, useLayoutEffect, useState, type ReactNode } from "react";

class Away {
  private up = false;
  private seen = false;
  private keys = "";
  private round = 0;
  // The round of the list's AnimatePresence for these rows: a new one when they changed while the screen was hidden.
  roundFor(keys: string) {
    if (this.seen && !this.up && keys !== this.keys) this.round += 1;
    this.keys = keys;
    return this.round;
  }
  // The screen's effects up (it shows); the way to note them put away.
  shown() {
    this.up = true;
    this.seen = true;
    return () => {
      this.up = false;
    };
  }
}

export function KeptPresence({ children, initial, ...rest }: AnimatePresenceProps & { children?: ReactNode }) {
  const [away] = useState(() => new Away());
  const round = away.roundFor(
    Children.toArray(children)
      .map((c) => (isValidElement(c) ? String(c.key) : ""))
      .join("\u0001"),
  );
  useLayoutEffect(() => away.shown(), [away]);
  return (
    <AnimatePresence key={round} initial={round > 0 ? false : initial} {...rest}>
      {children}
    </AnimatePresence>
  );
}
