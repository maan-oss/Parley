"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { findWallpaper } from "@/lib/look";
import type { Key } from "@/lib/i18n";
import { cn } from "@/lib/cn";
import { livingSceneOf } from "./living-scene";
import { useT } from "./i18n";
import { usePrefersReducedMotion } from "./ui";

const LivingWallpaper = dynamic(() => import("./living-wallpaper").then((m) => m.LivingWallpaper), { ssr: false });
const LivingStill = dynamic(() => import("./living-wallpaper").then((m) => m.LivingStill), { ssr: false });

// What Plus is, shown rather than listed, before it's bought: six whole looks, each a chat as it would be, moving. A look
// is a living wallpaper, the app's colours on its bubbles and buttons, a header, and one thing it shows off most (the
// portrait header, a moving profile photo, a bubble style, the colours themselves). Swiped across; only the one in view
// moves, the others hold a still frame. Words in the chats are drawn as bars, so the looks read the same in every language.

type Show = {
  id: string;
  name: Key;
  perk: Key;
  colour: string;
  wallpaper: string;
  head: "portrait" | "classic";
  bubble?: string;
  moving?: boolean;
  colours?: boolean;
};
const SHOWS: Show[] = [
  { id: "dawn", name: "settings.plus.wallpaper.dawn", perk: "settings.plus.perk.wallpapers", colour: "ink", wallpaper: "plus-dawn", head: "portrait" },
  { id: "tide", name: "settings.plus.colour.tide", perk: "settings.plus.perk.colours", colour: "tide", wallpaper: "plus-lagoon", head: "classic", colours: true },
  { id: "ember", name: "settings.plus.colour.ember", perk: "settings.plus.perk.portrait", colour: "ember", wallpaper: "plus-ember", head: "portrait" },
  { id: "fern", name: "settings.plus.colour.fern", perk: "settings.plus.perk.moving", colour: "fern", wallpaper: "plus-moss", head: "portrait", moving: true },
  { id: "dusk", name: "settings.plus.colour.dusk", perk: "thread.wallpaper.bubbleGroup", colour: "dusk", wallpaper: "plus-nocturne", head: "classic", bubble: "glass" },
  { id: "rose", name: "settings.plus.colour.rose", perk: "settings.plus.perk.looks", colour: "rose", wallpaper: "plus-blossom", head: "portrait", bubble: "pill" },
];
// The colours the App colours look runs through, one after another.
const CYCLE = ["tide", "ember", "fern", "dusk", "rose"];

// The chat in each look: who sent each line (true: you), and how long it is, as a share of the bubble's room.
const LINES: [boolean, number][] = [
  [false, 0.62],
  [true, 0.48],
  [false, 0.74],
  [true, 0.36],
];
const LOOP_S = 7.2;

const CSS = `
.psh-card[data-on] .psh-msg{animation:psh-msg ${LOOP_S}s cubic-bezier(.2,.8,.2,1) infinite both}
.psh-card:not([data-on]) .psh-msg{opacity:1}
.psh-card[data-on] .psh-face{animation:psh-face 9s ease-in-out infinite alternate}
.psh-card[data-on] .psh-ring{animation:psh-ring 2.4s ease-in-out infinite}
.psh-card[data-on] .psh-dots i{animation:psh-dot 1.1s ease-in-out infinite}
.psh-card:not([data-on]) .psh-dots{opacity:0}
.psh-card[data-on] .psh-dots{animation:psh-typing ${LOOP_S}s linear infinite both}
.psh-bubble{transition:background-color .9s ease,color .9s ease,box-shadow .9s ease}
@keyframes psh-msg{0%{opacity:0;transform:translateY(10px) scale(.94)}6%{opacity:1;transform:none}86%{opacity:1;transform:none}94%,100%{opacity:0;transform:translateY(-4px)}}
@keyframes psh-face{0%{background-position:0% 30%;transform:scale(1.08)}100%{background-position:100% 70%;transform:scale(1.22)}}
@keyframes psh-ring{0%,100%{box-shadow:0 0 0 2px var(--metal-mid),0 0 0 0 color-mix(in oklab,var(--metal-mid) 45%,transparent)}50%{box-shadow:0 0 0 2px var(--metal-mid),0 0 0 7px color-mix(in oklab,var(--metal-mid) 0%,transparent)}}
@keyframes psh-dot{0%,100%{opacity:.35;transform:translateY(0)}50%{opacity:1;transform:translateY(-2px)}}
@keyframes psh-typing{0%,40%{opacity:0}43%,52%{opacity:1}55%,100%{opacity:0}}
html[data-reduce-motion="true"] .psh-card *{animation:none!important;transition:none!important}
@media (prefers-reduced-motion: reduce){.psh-card *{animation:none!important}}
`;

function Card({ show }: { show: Show }) {
  const t = useT();
  const reduce = usePrefersReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const [on, setOn] = useState(false);
  const [colour, setColour] = useState(show.colour);
  // Moving only while it is mostly in view.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOn(e.intersectionRatio > 0.6), { threshold: [0, 0.6, 1] });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  // The App colours look goes through the colour sets while it's in view.
  useEffect(() => {
    if (!show.colours || !on || reduce) return;
    let i = 0;
    const id = window.setInterval(() => {
      i = (i + 1) % CYCLE.length;
      setColour(CYCLE[i]);
    }, 1800);
    return () => window.clearInterval(id);
  }, [show.colours, on, reduce]);
  const wall = findWallpaper(show.wallpaper);
  const scene = livingSceneOf(show.wallpaper);
  const moving = on && !reduce;
  return (
    <figure
      ref={ref}
      data-plus-theme={colour}
      data-on={moving ? "" : undefined}
      className="psh-card glass relative w-[min(70vw,236px)] shrink-0 snap-center overflow-hidden rounded-[26px]"
      data-plus-show={show.id}
    >
      <div aria-hidden className="relative h-[318px] overflow-hidden" style={{ background: wall?.css }} data-chat-bubble={show.bubble ?? "plain"}>
        {scene && (moving ? <LivingWallpaper scene={scene} still={false} className="absolute inset-0" /> : <LivingStill id={show.wallpaper} className="absolute inset-0 size-full object-cover" />)}
        {show.head === "portrait" ? (
          <div className="absolute inset-x-0 top-3 flex flex-col items-center">
            <span className="psh-ring relative grid size-[54px] place-items-center overflow-hidden rounded-full shadow-[0_0_0_2px_var(--metal-mid)]">
              <span
                className="psh-face absolute inset-[-6px] rounded-full"
                style={{
                  backgroundImage: show.moving
                    ? "radial-gradient(circle at 35% 30%, #ffe2b8 0 18%, transparent 19%), radial-gradient(circle at 50% 95%, #3b5a3a 0 42%, transparent 43%), linear-gradient(160deg, #9cc58a, #4f7d4a 55%, #213a22)"
                    : "linear-gradient(150deg, color-mix(in oklab, var(--metal-top) 70%, white), var(--metal-mid))",
                  backgroundSize: "160% 160%",
                }}
              />
            </span>
            <span className="mt-1.5 flex flex-col items-center gap-[4px] rounded-[9px] bg-(--field) px-2.5 pt-[6px] pb-[5px] shadow-[0_2px_8px_-4px_rgb(0_0_0/0.5)]">
              <span className="h-[7px] w-14 rounded-full bg-foreground/45" />
              <span className="h-[5px] w-8 rounded-full bg-(--fresh)" />
            </span>
          </div>
        ) : (
          <div className="absolute inset-x-0 top-0 flex h-12 items-center gap-2 bg-(--surface)/90 px-3 shadow-[0_1px_0_var(--glass-line)] backdrop-blur-md">
            <span className="size-7 shrink-0 rounded-full" style={{ backgroundImage: "linear-gradient(150deg, color-mix(in oklab, var(--metal-top) 70%, white), var(--metal-mid))" }} />
            <span className="flex flex-col gap-1">
              <span className="h-[7px] w-16 rounded-full bg-foreground/45" />
              <span className="h-[5px] w-10 rounded-full bg-foreground/20" />
            </span>
            <span className="metal ms-auto h-6 w-10 rounded-full" />
          </div>
        )}
        {/* The chat: lines come in one after another, rest, and go, over and over. */}
        <div className="absolute inset-x-3 bottom-3 flex flex-col gap-1.5">
          {LINES.map(([mine, share], i) => (
            <span
              key={i}
              className={cn("psh-msg psh-bubble flex h-7 items-center rounded-(--bubble-radius) px-2.5", mine ? "self-end rounded-ee-(--bubble-corner)" : "self-start rounded-es-(--bubble-corner)")}
              style={{
                width: `${Math.round(share * 100)}%`,
                animationDelay: `${0.25 + i * 0.75}s`,
                background: mine ? "var(--bubble-out)" : "var(--bubble-in)",
                boxShadow: mine ? "var(--bubble-out-shadow)" : "var(--bubble-in-shadow)",
                backdropFilter: "var(--bubble-backdrop)",
              }}
            >
              <span className="h-[6px] w-[72%] rounded-full" style={{ background: mine ? "color-mix(in oklab, var(--bubble-out-text) 55%, transparent)" : "rgb(0 0 0 / 0.22)" }} />
            </span>
          ))}
          <span className="psh-dots flex h-6 w-11 items-center justify-center gap-[3px] self-start rounded-full bg-(--bubble-in)" style={{ animationDelay: "0.25s" }}>
            {[0, 1, 2].map((d) => (
              <i key={d} className="block size-[5px] rounded-full bg-black/35" style={{ animationDelay: `${d * 0.15}s` }} />
            ))}
          </span>
        </div>
      </div>
      <figcaption className="flex flex-col gap-0.5 px-4 pt-3 pb-3.5">
        <span className="text-[16px] font-semibold tracking-[-0.01em]">{t(show.name)}</span>
        <span className="truncate text-[13px] text-muted-foreground">{t(show.perk)}</span>
      </figcaption>
    </figure>
  );
}

export function PlusShowcase() {
  return (
    <section className="-mx-4 -mt-2 md:-mx-5" data-plus-showcase>
      <style>{CSS}</style>
      <div className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pt-1 pb-3 md:scroll-px-5 md:px-5">
        {SHOWS.map((s) => (
          <Card key={s.id} show={s} />
        ))}
      </div>
    </section>
  );
}
