"use client";

// Rows that scroll sideways (quick picks, filter chips, a strip of cards) scroll with a mouse too: the wheel turns them, and
// they can be dragged, as a finger or a trackpad moves them. A phone and a trackpad already scroll them sideways; a mouse's wheel
// only goes up and down, and a row with its scroll bar hidden gave a mouse no way along it. One handler on the page serves every
// such row, wherever it is drawn: a box that scrolls sideways and not up and down. A drag that moved doesn't count as a click
// on what it started on.

function sideways(el: Element): el is HTMLElement {
  if (!(el instanceof HTMLElement) || el.scrollWidth <= el.clientWidth + 1) return false;
  const cs = getComputedStyle(el);
  if (cs.overflowX !== "auto" && cs.overflowX !== "scroll") return false;
  // A box that also scrolls up and down (a code block, a table, the page) keeps the wheel for that.
  return !(el.scrollHeight > el.clientHeight + 1 && (cs.overflowY === "auto" || cs.overflowY === "scroll"));
}

function rowAt(target: EventTarget | null): HTMLElement | null {
  for (let el = target instanceof Element ? target : null; el && el !== document.body; el = el.parentElement) {
    if (el instanceof HTMLElement && el.dataset.noSideScroll !== undefined) return null;
    if (sideways(el)) return el;
  }
  return null;
}

// How far the row can still go each way, in the direction the wheel turns it.
function room(el: HTMLElement, dx: number): boolean {
  const rtl = getComputedStyle(el).direction === "rtl";
  // In right-to-left the start is at 0 and the row scrolls into negative numbers.
  const at = rtl ? -el.scrollLeft : el.scrollLeft;
  const max = el.scrollWidth - el.clientWidth;
  const towardsEnd = rtl ? dx < 0 : dx > 0;
  return towardsEnd ? at < max - 1 : at > 1;
}

let installed = false;

// The row found for the last wheel turn, kept for a moment: a turn of the wheel sends many events at the same spot, and
// finding the row reads the page's layout (each box's widths, its style), which, done for every event while a chat
// scrolls, made the page work out its layout again and again.
let lastWheel: { target: EventTarget | null; row: HTMLElement | null; at: number } | null = null;
function wheelRow(target: EventTarget | null): HTMLElement | null {
  const now = performance.now();
  if (lastWheel && lastWheel.target === target && now - lastWheel.at < 250) {
    lastWheel.at = now;
    return lastWheel.row;
  }
  const row = rowAt(target);
  lastWheel = { target, row, at: now };
  return row;
}

// Called once by the app.
export function installSideScroll(): void {
  if (installed || typeof document === "undefined") return;
  installed = true;

  document.addEventListener(
    "wheel",
    (e) => {
      // A trackpad's sideways swipe, and a pinch, are left alone; only a wheel's turn up or down is turned sideways.
      if (e.defaultPrevented || e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const el = wheelRow(e.target);
      if (!el) return;
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientWidth : 1;
      const rtl = getComputedStyle(el).direction === "rtl";
      const dx = e.deltaY * unit * (rtl ? -1 : 1);
      // At its end the wheel goes on to scroll the page, as it would past any row.
      if (!room(el, dx)) return;
      e.preventDefault();
      el.scrollBy({ left: dx, behavior: e.deltaMode === 0 && Math.abs(e.deltaY) < 60 ? "auto" : "smooth" });
    },
    { passive: false, capture: true },
  );

  let drag: { el: HTMLElement; id: number; x: number; left: number; moved: boolean; snap: string } | null = null;
  // A press, until it moves far enough to be a drag: which row it is on is only worked out then. Working it out at every
  // press read the layout of everything under the pointer, so every click paid for it before the page could answer it.
  let pressed: { target: Element; id: number; x: number } | null = null;
  let swallow = false;
  document.addEventListener(
    "pointerdown",
    (e) => {
      pressed = null;
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      const t = e.target as Element | null;
      if (!t || t.closest("input, textarea, select, [contenteditable=true], [role=slider], [draggable=true], [data-no-side-scroll]")) return;
      pressed = { target: t, id: e.pointerId, x: e.clientX };
    },
    true,
  );
  document.addEventListener(
    "pointermove",
    (e) => {
      if (!drag && pressed && e.pointerId === pressed.id && Math.abs(e.clientX - pressed.x) >= 6) {
        const el = rowAt(pressed.target);
        const x = pressed.x;
        pressed = null;
        // The row's place as it was at the press: the drag starts from there, so it doesn't jump by the first few pixels.
        if (el) drag = { el, id: e.pointerId, x, left: el.scrollLeft, moved: false, snap: el.style.scrollSnapType };
      }
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved) {
        if (Math.abs(dx) < 6) return;
        drag.moved = true;
        // Snapping is held off while the row follows the mouse, and comes back on letting go, to settle on a card.
        drag.el.style.scrollSnapType = "none";
        drag.el.style.cursor = "grabbing";
        document.documentElement.style.userSelect = "none";
      }
      drag.el.scrollLeft = drag.left - dx;
    },
    true,
  );
  const end = (e: PointerEvent) => {
    if (pressed?.id === e.pointerId) pressed = null;
    if (!drag || e.pointerId !== drag.id) return;
    const was = drag;
    drag = null;
    if (!was.moved) return;
    was.el.style.cursor = "";
    document.documentElement.style.userSelect = "";
    // Back to its own snapping, which settles it on the nearest card.
    const left = was.el.scrollLeft;
    was.el.style.scrollSnapType = was.snap;
    was.el.scrollLeft = left;
    swallow = true;
    window.setTimeout(() => (swallow = false), 0);
  };
  document.addEventListener("pointerup", end, true);
  document.addEventListener("pointercancel", end, true);
  // The click a drag ends with is not a press of the chip it began on.
  document.addEventListener(
    "click",
    (e) => {
      if (!swallow) return;
      swallow = false;
      e.preventDefault();
      e.stopPropagation();
    },
    true,
  );
}
