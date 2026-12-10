"use client";

// A picture that is drawn rather than kept as a file (someone's initials on their colour, a banner that is only its tone)
// opened large, as a photo opens: it grows out of where it sits to the middle of the screen over a dimmed page, and goes back
// there when tapped anywhere, or with Escape or the back button. What it grew from is hidden while its large copy is out, so
// there is only ever one of it. Everything moves on the compositor (a transform and an opacity), so it stays smooth on a phone.

import { useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { motionReduced, springCss } from "./spring-css";
import { useLayer } from "./ui";

const OPEN = springCss(0.44, 0.1);
const CLOSE = springCss(0.32, 0);
// What it grew from, hidden while its copy is out (only ever one of it on screen).
function shown(el: HTMLElement | null | undefined, yes: boolean) {
  if (el) el.style.visibility = yes ? "" : "hidden";
}

export function ExpandLook({
  from,
  shape,
  label,
  onClose,
  children,
}: {
  from: RefObject<HTMLElement | null>;
  shape: "circle" | "banner";
  label: string;
  onClose: () => void;
  // The large copy, drawn at its full size (its width in px).
  children: (width: number) => ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const closing = useRef(false);
  const vw = typeof window === "undefined" ? 390 : window.innerWidth;
  const vh = typeof window === "undefined" ? 844 : window.innerHeight;
  const width = shape === "circle" ? Math.round(Math.min(vw * 0.78, vh * 0.56, 440)) : Math.round(Math.min(vw - 24, 980));
  const height = shape === "circle" ? width : Math.round(width / 3);
  const radius = shape === "circle" ? width / 2 : Math.min(28, width * 0.04);

  // Where it grew from, as the large copy's own transform: its box now, so a page that moved meanwhile is followed.
  const fromTransform = (): string | null => {
    const el = box.current;
    const r = from.current?.getBoundingClientRect();
    if (!el || !r || !r.width) return null;
    const t = el.getBoundingClientRect();
    return `translate(${r.left - t.left}px, ${r.top - t.top}px) scale(${r.width / t.width}, ${r.height / t.height})`;
  };

  const close = () => {
    if (closing.current) return;
    closing.current = true;
    const el = box.current;
    const back = fromTransform();
    shade.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: CLOSE.duration * 0.8, easing: "ease-out", fill: "forwards" });
    if (!el || !back || motionReduced()) {
      shown(from.current, true);
      onClose();
      return;
    }
    void el
      .animate([{ transform: "none" }, { transform: back }], { duration: CLOSE.duration, easing: CLOSE.easing, fill: "forwards" })
      .finished.catch(() => {})
      .then(() => {
        shown(from.current, true);
        onClose();
      });
  };
  useLayer(true, close);

  useLayoutEffect(() => {
    const el = box.current;
    const start = fromTransform();
    const source = from.current;
    shown(source, false);
    if (el && start && !motionReduced()) el.animate([{ transform: start }, { transform: "none" }], { duration: OPEN.duration, easing: OPEN.easing });
    shade.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: "ease-out" });
    return () => shown(source, true);
    // Once, as it opens: its own closing runs from close().
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (typeof document === "undefined") return null;
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={label} className="fixed inset-0 z-[470] grid place-items-center" onClick={close}>
      <div ref={shade} aria-hidden className="absolute inset-0 bg-black/55 backdrop-blur-[6px]" />
      <div
        ref={box}
        className="relative overflow-hidden shadow-[0_30px_80px_-30px_rgb(0_0_0/0.7)]"
        style={{ width, height, borderRadius: radius, transformOrigin: "0 0", willChange: "transform" }}
      >
        {children(width)}
      </div>
    </div>,
    document.body,
  );
}
