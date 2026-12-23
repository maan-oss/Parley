"use client";

import { useState } from "react";
import { useReduceMotion } from "./ui";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import type { Reaction } from "@/lib/channel";
import { useI18n } from "./i18n";

// Thumbs up and thumbs down under a channel's post: two halves of one pill. Pressed, the thumb up leaps right out of its half,
// big, and drops back into it; the thumb down shakes its head. Each half is lit from inside in its colour while it is on, and
// pressed again the light goes out. They are the post's 👍 and 👎, and only one of them can be on.
// A solid hand and its cuff, the cuff cut away from it by a thin gap; turned about, it is the thumb down.
function Hand({ down }: { down?: boolean }) {
  return (
    <svg viewBox="0 0 25 25" width={23} height={23} fill="currentColor" aria-hidden style={down ? { transform: "rotate(180deg)" } : undefined}>
      <path d="M7.2 10.9C5.9 12.7 5.3 14.6 5.3 16.9c0 2.3.8 4.2 2.2 5.7C4 22.9 1.2 20.5 1.2 16.7 1.2 13 3.6 10.7 7.2 10.9Z" />
      <path d="M9.3 11.2C10.9 9.4 13 5.9 14.7 2.4 15.6.6 18.4 1.2 18 3.6 17.7 5.4 17 7 16.5 8.6 16.2 9.5 16.7 10 17.5 10H21.3C23.6 10 24 13 22.5 13.9 23.9 14.7 23.7 16.9 22.3 17.5 23.4 18.4 23 20.3 21.7 20.7 22.2 22.2 21.3 23.4 19.4 23.4H14C9.9 23.4 7 20.6 7 16.8 7 14.5 7.9 12.7 9.3 11.2Z" />
    </svg>
  );
}

const UP = "👍";
const DOWN = "👎";

// The thumb on its leap: a copy of it over the page, kept to its place in the post as the feed moves, the one in the post
// hidden until it is back. In the post itself it would be cut off at the post's edge.
function leap(hand: HTMLElement) {
  const box = document.createElement("div");
  box.className = "thumb-leap";
  box.setAttribute("aria-hidden", "true");
  const copy = hand.cloneNode(true) as HTMLElement;
  box.append(copy);
  // As the page around it is: the theme's colours come from there.
  (hand.closest("section") ?? document.body).append(box);
  const zero = box.getBoundingClientRect();
  const follow = () => {
    const r = hand.getBoundingClientRect();
    box.style.transform = `translate(${r.left - zero.left}px, ${r.top - zero.top}px)`;
  };
  follow();
  const ink = getComputedStyle(hand);
  copy.style.color = ink.color;
  hand.style.visibility = "hidden";
  let raf = requestAnimationFrame(function on() {
    follow();
    copy.style.color = ink.color;
    raf = requestAnimationFrame(on);
  });
  const done = () => {
    cancelAnimationFrame(raf);
    hand.style.visibility = "";
    box.remove();
  };
  copy.addEventListener("animationend", done, { once: true });
  window.setTimeout(done, 1200);
}

export function PostThumbs({ reactions, onReact }: { reactions: Reaction[]; onReact: (emoji: string) => void }) {
  const { format } = useI18n();
  const reduce = useReduceMotion();
  const [jump, setJump] = useState<{ who: string; n: number }>({ who: "", n: 0 });
  const half = (emoji: string) => {
    const r = reactions.find((x) => x.emoji === emoji);
    const other = reactions.find((x) => x.emoji === (emoji === UP ? DOWN : UP));
    const on = !!r?.mine;
    return (
      <button
        type="button"
        aria-pressed={on}
        aria-label={r?.count ? `${emoji} ${format.number(r.count)}` : emoji}
        data-thumb={emoji === UP ? "up" : "down"}
        onClick={(e) => {
          haptic(on ? "selection" : "light");
          const hand = e.currentTarget.querySelector<HTMLElement>("[data-hand]");
          if (!on && emoji === UP && hand && !reduce) leap(hand);
          if (!on) {
            setJump((j) => ({ who: emoji, n: j.n + 1 }));
            if (other?.mine) onReact(other.emoji);
          }
          onReact(emoji);
        }}
        className={cn("thumb-half press-quiet relative flex h-10 min-w-[56px] items-center justify-center gap-1.5 px-4 text-[13px] font-semibold tabular-nums", emoji === UP ? "rounded-s-[20px] rounded-e-[5px]" : "rounded-s-[5px] rounded-e-[20px]", on && "thumb-on")}
      >
        <span aria-hidden className="thumb-glow absolute inset-0 overflow-hidden rounded-[inherit]" />
        <span aria-hidden data-hand key={emoji === DOWN && jump.who === emoji ? jump.n : 0} className={cn("relative z-[2] inline-flex", emoji === DOWN && jump.who === emoji && on && "thumb-jump-down")}>
          <Hand down={emoji === DOWN} />
        </span>
        {!!r?.count && <span className="relative">{format.number(r.count)}</span>}
      </button>
    );
  };
  return (
    <span className="relative z-[1] inline-flex gap-[3px]" data-post-thumbs>
      {half(UP)}
      {half(DOWN)}
    </span>
  );
}
