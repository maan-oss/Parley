"use client";

import { useEffect, useEffectEvent, useLayoutEffect, useRef, type ReactNode } from "react";
import { usePresence } from "motion/react";
import { cn } from "@/lib/cn";
import { motionReduced, springCss } from "./spring-css";

// Pages that open out of what was pressed, inside the pane they belong to: a channel's page out of its header (its picture and
// name travel to the middle of the page as they grow), and a post's comments out of the post. Both go back the way they came.
type Box = { left: number; top: number; width: number; height: number };
export type HeroFrom = { pic: Box | null; name: Box | null; line?: Box | null; head?: HTMLElement };
const boxOf = (el: Element | null | undefined): Box | null => {
  const r = el?.getBoundingClientRect();
  return r && r.width ? { left: r.left, top: r.top, width: r.width, height: r.height } : null;
};

export function heroFrom(head: HTMLElement, area: HTMLElement | null): HeroFrom {
  void area;
  return { pic: boxOf(head.querySelector("[data-avatar]")), name: boxOf(head.querySelector("[data-head-name]")), line: boxOf(head.querySelector("[data-head-line]")), head };
}
// A box on the screen as one inside `area`, for a page laid over it.
export function within(r: DOMRect, area: HTMLElement | null): DOMRect {
  const a = area?.getBoundingClientRect();
  return a ? new DOMRect(r.left - a.left, r.top - a.top, r.width, r.height) : r;
}

const GO = springCss(0.42, 0.08);
const BACK = { duration: 300, easing: "cubic-bezier(0.32, 0.72, 0, 1)" } as const;

// From where a thing stands now to where it stood in the header, as one transform about its own top-left corner. Words are matched
// by how wide they are, their lines not being equally tall, and stand on the same middle.
function toBox(el: HTMLElement, to: Box): string {
  const r = el.getBoundingClientRect();
  const s = Math.min(to.width / r.width, to.height / r.height);
  return `translate(${(to.left - r.left).toFixed(1)}px, ${(to.top + (to.height - r.height * s) / 2 - r.top).toFixed(1)}px) scale(${s.toFixed(4)})`;
}

// The pieces in the header that travel: there, or away while they are up in the page.
function seen(head: HTMLElement | undefined, on: boolean) {
  for (const x of head?.querySelectorAll<HTMLElement>("[data-avatar], [data-head-name], [data-head-line]") ?? []) x.style.visibility = on ? "" : "hidden";
}

const fading = new WeakMap<Element, Animation>();
function glass(head: HTMLElement | undefined, on: boolean) {
  const pill = head?.closest("[data-channel-pill]");
  if (!pill) return;
  const was = getComputedStyle(pill).opacity;
  fading.get(pill)?.cancel();
  fading.set(pill, pill.animate([{ opacity: was }, { opacity: on ? 1 : 0 }], { duration: on ? 160 : 90, easing: "ease-out", fill: on ? "none" : "forwards" }));
}

// How far through going back the picture and the name are as good as in place.
const LANDED = 0.8;

// What comes up behind the pieces that travel.
const REST = (line: boolean) => (line ? "[data-hero-rest]:not([data-hero-line])" : "[data-hero-rest]");

const PANEL = "absolute inset-0 z-[45] flex flex-col overflow-hidden bg-background";

export function HeroMorphPage({ from, label, className, children }: { from: HeroFrom; label: string; className?: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [present, done] = usePresence();
  const parts = () => {
    const el = root.current;
    return { el, pic: el?.querySelector<HTMLElement>("[data-info-avatar], [data-hero-photo]") ?? null, name: el?.querySelector<HTMLElement>("[data-hero-name]") ?? null, line: from.line ? (el?.querySelector<HTMLElement>("[data-hero-line]") ?? null) : null };
  };
  useLayoutEffect(() => {
    const { el, pic, name, line } = parts();
    if (!el) return;
    // One picture and one name: while they are up here, the header they left has none.
    const back = () => {
      seen(from.head, true);
      glass(from.head, true);
    };
    seen(from.head, false);
    if (motionReduced()) {
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 140 });
      return back;
    }
    el.animate([{ backgroundColor: "transparent" }, { backgroundColor: getComputedStyle(el).backgroundColor }], { duration: 110, easing: "ease-out" });
    // The glass they stood on goes as the page comes, and what is under it is gone before the page's own rows come up.
    glass(from.head, false);
    // The name goes ahead of the picture, so the two never cross.
    for (const [part, box] of [[pic, from.pic], [name, from.name], [line, from.line ?? null]] as const)
      if (part && box) {
        part.style.transformOrigin = "0 0";
        const run = part.animate([{ transform: toBox(part, box) }, { transform: "none" }], { duration: GO.duration * (part === pic ? 1 : 0.7), easing: GO.easing });
        run.onfinish = run.oncancel = () => (part.style.transformOrigin = "");
      }
    // Everything else comes up into place just behind them.
    for (const x of el.querySelectorAll<HTMLElement>(REST(!!line))) x.animate([{ opacity: 0, translate: "0 18px" }, { opacity: 1, translate: "0 0" }], { duration: 320, delay: 110, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" });
    return back;
    // Once, as it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const removed = useEffectEvent(() => done?.());
  useEffect(() => {
    if (present) return;
    const { el, pic, name, line } = parts();
    if (!el) return void removed();
    el.style.pointerEvents = "none";
    if (motionReduced()) return void el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: "forwards" }).finished.then(removed, removed);
    // Scrolled away from its top, there is nothing to fly home: it slides away as any page does.
    const page = el.querySelector<HTMLElement>("[data-scroll-page]");
    const home = (page?.scrollTop ?? 0) < 60;
    // The header takes them over as they land, when the two stand on each other; faded, it is simply there.
    const shown = window.setTimeout(() => seen(from.head, true), home ? BACK.duration * LANDED : 0);
    glass(from.head, true);
    if (!home) {
      const away = getComputedStyle(el).direction === "rtl" ? "-100%" : "100%";
      void el.animate([{ translate: "0 0" }, { translate: `${away} 0` }], { ...BACK, fill: "forwards" }).finished.then(removed, removed);
      return () => window.clearTimeout(shown);
    }
      for (const [part, box] of [[pic, from.pic], [name, from.name], [line, from.line ?? null]] as const)
        if (part && box) {
          part.style.transformOrigin = "0 0";
          part.animate([{ transform: "none" }, { transform: toBox(part, box) }], { ...BACK, fill: "forwards" });
        }
    for (const x of el.querySelectorAll<HTMLElement>(REST(!!line))) x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 90, easing: "ease-out", fill: "forwards" });
    el.animate([{ backgroundColor: getComputedStyle(el).backgroundColor }, { backgroundColor: "transparent" }], { ...BACK, fill: "forwards" });
    void el.animate([{ opacity: 1 }, { opacity: 1, offset: LANDED }, { opacity: 0 }], { duration: BACK.duration, easing: "linear", fill: "forwards" }).finished.then(removed, removed);
    return () => window.clearTimeout(shown);
  }, [present, from]);
  return (
    <div ref={root} role="dialog" aria-label={label} className={cn(PANEL, className)}>
      {children}
    </div>
  );
}

export function GrowPage({ from, label, className, children }: { from: DOMRect; label: string; className?: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [present, done] = usePresence();
  const shut = () => {
    const r = root.current!.getBoundingClientRect();
    const px = (n: number) => `${Math.max(0, Math.round(n))}px`;
    return `inset(${px(from.top)} ${px(r.width - from.right)} ${px(r.height - from.bottom)} ${px(from.left)} round 20px)`;
  };
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    if (motionReduced()) {
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 140 });
      return;
    }
    el.animate([{ clipPath: shut() }, { clipPath: "inset(0px 0px 0px 0px round 0px)" }], { duration: 400, easing: "cubic-bezier(0.32, 0.72, 0, 1)" });
    for (const kid of el.children) (kid as HTMLElement).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, delay: 70, easing: "ease-out", fill: "backwards" });
    // Once, as it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const removed = useEffectEvent(() => done?.());
  const shutNow = useEffectEvent(shut);
  useEffect(() => {
    if (present) return;
    const el = root.current;
    if (!el) return void removed();
    el.style.pointerEvents = "none";
    const run = motionReduced()
      ? el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: "forwards" })
      : el.animate([{ clipPath: "inset(0px 0px 0px 0px round 0px)", opacity: 1 }, { opacity: 1, offset: 0.65 }, { clipPath: shutNow(), opacity: 0 }], { duration: 320, easing: "cubic-bezier(0.32, 0.72, 0, 1)", fill: "forwards" });
    void run.finished.then(removed, removed);
  }, [present]);
  return (
    <div ref={root} role="dialog" aria-label={label} className={cn(PANEL, className)}>
      {children}
    </div>
  );
}
