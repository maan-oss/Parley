"use client";

// A live website in the Parley browser (link-browser.tsx, LiveSite) is a frame, and each page opened inside it adds a step to
// the tab's history, as in any browser. Parley can't see those pages (they are another site's), only how many steps there
// are, so this keeps count: the Parley browser's back button goes back through them, and when the browser closes they are
// stepped back over, so Parley's own back (history.back, which Next's router and Parley's back buttons call) goes where it
// should and not to a page of the site that is no longer on screen.
//
// The count is kept from the frame's loads: a load that made the history longer is a new page at its end; one that left it as
// long while the frame was back from its end is a new page after going back (which drops the steps ahead); one at the end that
// left it as long is the page reloading or replacing itself.

type Tracker = { base: number; last: number; at: number; backAt: number; href: string; loads: number };

const live = new Set<Tracker>();
let orig: { back: () => void; go: (delta?: number) => void } | null = null;

// The steps the live sites on screen have added that Parley is now standing on, while Parley is still where it was when they
// opened (a step Parley made after them comes first in any back).
function ahead(): number {
  let n = 0;
  for (const t of live) if (location.href === t.href) n += t.at;
  return n;
}

function patch() {
  if (orig || typeof window === "undefined") return;
  const h = window.history;
  orig = { back: h.back.bind(h), go: h.go.bind(h) };
  const o = orig;
  h.back = () => {
    const n = ahead();
    for (const t of live) if (location.href === t.href) t.at = 0;
    if (n) o.go(-(n + 1));
    else o.back();
  };
  h.go = (delta?: number) => {
    const n = delta && delta < 0 ? ahead() : 0;
    if (n) for (const t of live) if (location.href === t.href) t.at = 0;
    o.go(n ? (delta as number) - n : delta);
  };
}

export type FrameHistory = { load(): void; back(): boolean; depth(): number; release(): void };

export function trackFrame(): FrameHistory {
  patch();
  const t: Tracker = { base: history.length, last: history.length, at: 0, backAt: 0, href: location.href, loads: 0 };
  live.add(t);
  return {
    load() {
      t.loads++;
      const len = history.length;
      if (t.loads === 1) {
        t.base = len;
        t.last = len;
        return;
      }
      // The load of a step back that this asked for.
      if (t.backAt && Date.now() - t.backAt < 2500 && len === t.last) {
        t.backAt = 0;
        return;
      }
      if (len !== t.last || t.at < len - t.base) t.at = Math.max(0, len - t.base);
      t.last = len;
    },
    back() {
      if (t.at <= 0 || location.href !== t.href || !orig) return false;
      t.at--;
      t.backAt = Date.now();
      orig.back();
      return true;
    },
    depth: () => t.at,
    release() {
      live.delete(t);
      // Back over the site's pages, so Parley's back isn't spent on them, unless Parley has moved on since.
      if (t.at > 0 && location.href === t.href && orig) orig.go(-t.at);
      t.at = 0;
    },
  };
}
