"use client";

// A panel that grows out of the button that opened it and folds back into it, the way a control turns into its menu
// on an iPhone. Its card starts as the button itself (the same place, size and roundness, just behind it) and opens out
// to the panel's own shape on a spring with a little give. What's in it either flies out of the button to its place, one
// after another from nearest to farthest (data-morph-item), or is seen through the card as it grows, the same window
// opening out from the button (data-morph-body). Closing runs it all back: the contents go home into the button first, then the card follows them.
//
// Inside AnimatePresence it opens as it mounts and closes before it leaves. Kept mounted instead (a panel too heavy to
// build each time), `open` shows and hides it, and a hidden one is out of sight, out of the way and out of the tab order.
// The moves run on the page itself (element.animate) with the app's springs as CSS easings, so the first frame is
// already the start of the move and the browser's compositor carries the contents.

import { usePresence } from "motion/react";
import { useLayoutEffect, useRef, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { cn } from "@/lib/cn";
import { motionReduced, springCss } from "./spring-css";

type Props = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  // The button it grows from, looked for in the panel's positioned parent.
  from: string;
  // The card's corner radius at rest.
  radius: number;
  // The card's look: its surface and shadow.
  card: string;
  // For a panel kept mounted: shown or not. Left out, AnimatePresence decides.
  open?: boolean;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
};

const EASE_IN = "cubic-bezier(0.5, 0, 0.75, 0)";
const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";

export function MorphPanel({ from, radius, card, open = true, className, ref, children, ...rest }: Props) {
  const [present, safeToRemove] = usePresence();
  const shown = present && open;
  const root = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const running = useRef<Animation[]>([]);
  const mounted = useRef(false);
  const generation = useRef(0);

  useLayoutEffect(() => {
    const el = root.current;
    const bg = cardRef.current;
    if (!el || !bg) return;
    const first = !mounted.current;
    mounted.current = true;
    const gen = ++generation.current;
    for (const a of running.current) a.cancel();
    running.current = [];
    if (first && !shown) {
      el.style.visibility = "hidden";
      el.inert = true;
      return;
    }
    const run = (target: Element, frames: Keyframe[], options: KeyframeAnimationOptions) => {
      const a = target.animate(frames, options);
      running.current.push(a);
      return a;
    };
    const parent = el.offsetParent;
    const button = parent?.querySelector<HTMLElement>(from);
    const r = el.getBoundingClientRect();
    const b = button?.getBoundingClientRect();
    const items = [...el.querySelectorAll<HTMLElement>("[data-morph-item]")];
    const body = el.querySelector<HTMLElement>("[data-morph-body]");
    const still = motionReduced() || !b || !b.width;

    // The button's place and size in the panel's own terms, and the middle everything flies from and back to.
    const bx = (b?.left ?? 0) - r.left;
    const by = (b?.top ?? 0) - r.top;
    const bw = b?.width ?? 0;
    const bh = b?.height ?? 0;
    const asButton: Keyframe = { left: `${bx}px`, top: `${by}px`, width: `${bw}px`, height: `${bh}px`, borderRadius: `${Math.min(bw, bh) / 2}px` };
    const asPanel: Keyframe = { left: "0px", top: "0px", width: `${r.width}px`, height: `${r.height}px`, borderRadius: `${radius}px` };
    // A body is seen only through the card as it grows: a window from the button's shape to the panel's.
    const br = body?.getBoundingClientRect();
    const bodyAsButton = br ? `inset(${b ? b.top - br.top : 0}px ${b ? br.right - b.right : 0}px ${b ? br.bottom - b.bottom : 0}px ${b ? b.left - br.left : 0}px round ${Math.min(bw, bh) / 2}px)` : "";
    const bodyAsPanel = `inset(0px 0px 0px 0px round ${radius}px)`;
    const home = (item: HTMLElement) => {
      const t = item.getBoundingClientRect();
      return { dx: bx + bw / 2 - (t.left - r.left + t.width / 2), dy: by + bh / 2 - (t.top - r.top + t.height / 2) };
    };

    if (shown) {
      el.style.visibility = "";
      el.inert = false;
      el.style.pointerEvents = "";
      if (still) {
        run(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 140, easing: "ease-out" });
        return;
      }
      const grow = springCss(0.42, 0.16);
      const settle = run(bg, [asButton, asPanel], { duration: grow.duration, easing: grow.easing });
      // At rest the card goes back to filling the panel by its own rules, so a later change of size is followed.
      settle.onfinish = () => settle.cancel();
      run(bg, [{ opacity: 0 }, { opacity: 1 }], { duration: 90, easing: "linear" });
      const fly = springCss(0.44, 0.26);
      for (const item of items) {
        const { dx, dy } = home(item);
        const delay = 30 + Math.hypot(dx, dy) * 0.25;
        run(item, [{ transform: `translate(${dx}px, ${dy}px) scale(0.2)` }, { transform: "none" }], { duration: fly.duration, easing: fly.easing, delay, fill: "backwards" });
        run(item, [{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: "ease-out", delay, fill: "backwards" });
      }
      if (body) {
        run(body, [{ clipPath: bodyAsButton }, { clipPath: bodyAsPanel }], { duration: grow.duration, easing: grow.easing });
        run(body, [{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: EASE_OUT, delay: 40, fill: "backwards" });
      }
      return;
    }

    // Closing.
    el.style.pointerEvents = "none";
    el.inert = true;
    const done: Promise<unknown>[] = [];
    if (still) {
      done.push(run(el, [{ opacity: 0 }], { duration: 120, easing: "ease-in", fill: "forwards" }).finished);
    } else {
      // The farthest set off first, so they all reach the button together.
      const homes = items.map((item) => ({ item, ...home(item) }));
      const far = Math.max(1, ...homes.map((h) => Math.hypot(h.dx, h.dy)));
      for (const { item, dx, dy } of homes) {
        const delay = (1 - Math.hypot(dx, dy) / far) * 40;
        done.push(run(item, [{ transform: `translate(${dx}px, ${dy}px) scale(0.2)`, opacity: 0 }], { duration: 230, easing: EASE_IN, delay, fill: "forwards" }).finished);
      }
      const shrink = springCss(0.3, 0);
      if (body) {
        run(body, [{ clipPath: bodyAsButton }], { duration: shrink.duration, easing: shrink.easing, fill: "forwards" });
        run(body, [{ opacity: 0 }], { duration: 160, easing: "ease-in", delay: 60, fill: "forwards" });
      }
      const wait = items.length ? 70 : 0;
      done.push(run(bg, [asButton], { duration: shrink.duration, easing: shrink.easing, delay: wait, fill: "forwards" }).finished);
      // It hands back to the button just as it reaches it.
      done.push(run(bg, [{ opacity: 0 }], { duration: 90, easing: "linear", delay: wait + shrink.duration * 0.55, fill: "forwards" }).finished);
    }
    void Promise.all(done)
      .catch(() => {})
      .then(() => {
        // Opened again before it finished closing: that move has taken over.
        if (gen !== generation.current) return;
        if (!present) return safeToRemove?.();
        // Kept mounted: out of sight until it opens again, with nothing of the move left on it.
        if (root.current && !open) {
          root.current.style.visibility = "hidden";
          for (const a of running.current) a.cancel();
          running.current = [];
        }
      });
    // Only a change of shown starts a move; the rest is read as it stands.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown]);

  useLayoutEffect(
    () => () => {
      for (const a of running.current) a.cancel();
    },
    [],
  );

  return (
    <div
      {...rest}
      ref={(el) => {
        root.current = el;
        if (typeof ref === "function") ref(el);
        else if (ref) (ref as { current: HTMLDivElement | null }).current = el;
      }}
      className={className}
    >
      {/* Placed by left and top (not inset), so moving it from the button works the same in either reading direction. */}
      <div ref={cardRef} aria-hidden className={cn("absolute top-0 left-0 h-full w-full", card)} style={{ borderRadius: radius }} />
      {children}
    </div>
  );
}
