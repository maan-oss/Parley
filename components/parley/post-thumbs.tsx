"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { useReduceMotion } from "./ui";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import type { Reaction } from "@/lib/channel";
import { useI18n } from "./i18n";

// Thumbs up and thumbs down under a channel's post: two halves of one pill. Pressed, the thumb up leaps right out of its half,
// big, and drops back into it; the thumb down shakes its head. Each half is lit from inside in its colour while it is on, and
// pressed again the light goes out. They are the post's 👍 and 👎, and only one of them can be on (lib/react-line.ts).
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
// hidden until it is back. In the post itself it would be cut off at the post's edge. One leap at a time for a hand: pressed
// again in the air, the copy already up leaps on from where it is, and taken back, it comes home from there. The hand in the
// post never shows in between, which is what read as a flicker.
interface Leap {
  copy: HTMLElement;
  home: () => void;
}
const leaps = new WeakMap<HTMLElement, Leap>();
const UP_MS = 860;
const HOME = "translate(0px, 0px) rotate(0deg) scale(1)";
const UP_MOVES: Keyframe[] = [
  { offset: 0, transform: "translate(0px, 0px) rotate(0deg) scale(0.82)", easing: "cubic-bezier(0.16, 0.9, 0.3, 1)" },
  { offset: 0.27, transform: "translate(-5px, -34px) rotate(-7deg) scale(2.5)", easing: "linear" },
  { offset: 0.41, transform: "translate(-6px, -35px) rotate(-9deg) scale(2.55)", easing: "cubic-bezier(0.55, 0, 0.85, 0.6)" },
  { offset: 0.61, transform: "translate(0px, 0px) rotate(5deg) scale(0.92)", easing: "ease-out" },
  { offset: 0.71, transform: "translate(0px, 2px) rotate(2deg) scale(0.8)", easing: "cubic-bezier(0.3, 0.6, 0.4, 1)" },
  { offset: 0.88, transform: "translate(0px, 0px) rotate(-1deg) scale(1.04)", easing: "ease-in-out" },
  { offset: 1, transform: HOME },
];
const DOWN_MOVES: Keyframe[] = [
  { offset: 0, transform: "translate(0px, 0px) rotate(0deg) scale(0.84)", easing: "cubic-bezier(0.3, 0.6, 0.4, 1)" },
  { offset: 0.2, transform: "translate(-9px, 0px) rotate(-9deg) scale(1)", easing: "cubic-bezier(0.45, 0, 0.45, 1)" },
  { offset: 0.45, transform: "translate(8px, 0px) rotate(13deg) scale(1)", easing: "cubic-bezier(0.45, 0, 0.45, 1)" },
  { offset: 0.66, transform: "translate(-4px, 0px) rotate(-5deg) scale(1)", easing: "ease-in-out" },
  { offset: 0.84, transform: "translate(1.5px, 0px) rotate(2deg) scale(1)", easing: "ease-in-out" },
  { offset: 1, transform: HOME },
];

const poseOf = (el: HTMLElement) => {
  const now = getComputedStyle(el).transform;
  return now === "none" ? HOME : now;
};
// The same moves, from where the thing stands now.
const from = (pose: string, moves: Keyframe[]) => [{ ...moves[0], transform: pose }, ...moves.slice(1)];
// Another run in place of the one going: the new one is up before the old one goes, so nothing is ever drawn between them.
function instead(el: HTMLElement, moves: Keyframe[], options: KeyframeAnimationOptions) {
  const old = el.getAnimations();
  const run = el.animate(moves, options);
  for (const a of old) {
    a.onfinish = null;
    a.cancel();
  }
  return run;
}

function leap(hand: HTMLElement) {
  const up = leaps.get(hand);
  if (up) {
    instead(up.copy, from(poseOf(up.copy), UP_MOVES), { duration: UP_MS, fill: "forwards" }).onfinish = up.home;
    return;
  }
  const box = document.createElement("div");
  box.className = "thumb-leap";
  box.setAttribute("aria-hidden", "true");
  const copy = hand.cloneNode(true) as HTMLElement;
  box.append(copy);
  // As the page around it is: the theme's colours come from there.
  (hand.closest("section") ?? document.body).append(box);
  const zero = box.getBoundingClientRect();
  const ink = getComputedStyle(hand);
  const follow = () => {
    const r = hand.getBoundingClientRect();
    box.style.transform = `translate(${r.left - zero.left}px, ${r.top - zero.top}px)`;
    copy.style.color = ink.color;
  };
  follow();
  hand.style.visibility = "hidden";
  let raf = requestAnimationFrame(function on() {
    follow();
    // The post left the page with its hand in the air.
    if (!hand.isConnected) return home();
    raf = requestAnimationFrame(on);
  });
  const home = () => {
    if (!leaps.delete(hand)) return;
    cancelAnimationFrame(raf);
    hand.style.visibility = "";
    box.remove();
  };
  leaps.set(hand, { copy, home });
  copy.animate(UP_MOVES, { duration: UP_MS, fill: "forwards" }).onfinish = home;
}

function land(hand: HTMLElement) {
  const up = leaps.get(hand);
  if (up) instead(up.copy, [{ transform: poseOf(up.copy) }, { transform: HOME }], { duration: 240, easing: "cubic-bezier(0.32, 0.72, 0, 1)", fill: "forwards" }).onfinish = up.home;
}

function shake(hand: HTMLElement, on: boolean) {
  const moving = hand.getAnimations().length > 0;
  const pose = poseOf(hand);
  if (on) instead(hand, moving ? from(pose, DOWN_MOVES) : DOWN_MOVES, { duration: 760 });
  else if (moving) instead(hand, [{ transform: pose }, { transform: HOME }], { duration: 200, easing: "ease-out" });
}

export function PostThumbs({ reactions, onReact }: { reactions: Reaction[]; onReact: (emoji: string) => void }) {
  const { format } = useI18n();
  const reduce = useReduceMotion();
  const row = useRef<HTMLSpanElement>(null);
  const up = !!reactions.find((x) => x.emoji === UP)?.mine;
  const down = !!reactions.find((x) => x.emoji === DOWN)?.mine;
  // The hands move with what is on, whichever tap turned it: turning one on brings the other home.
  const was = useRef({ up, down });
  useLayoutEffect(() => {
    const before = was.current;
    was.current = { up, down };
    if (reduce) return;
    const hand = (which: string) => row.current?.querySelector<HTMLElement>(`[data-thumb="${which}"] [data-hand]`);
    const u = hand("up");
    const d = hand("down");
    if (u && up !== before.up) (up ? leap : land)(u);
    if (d && down !== before.down) shake(d, down);
  }, [up, down, reduce]);
  const half = (emoji: string) => {
    const r = reactions.find((x) => x.emoji === emoji);
    const on = !!r?.mine;
    return (
      <button
        type="button"
        aria-pressed={on}
        aria-label={r?.count ? `${emoji} ${format.number(r.count)}` : emoji}
        data-thumb={emoji === UP ? "up" : "down"}
        onClick={() => {
          haptic(on ? "selection" : "light");
          onReact(emoji);
        }}
        className={cn(
          "thumb-half press-quiet relative flex h-10 min-w-[72px] items-center justify-center px-4 text-[13px] font-semibold tabular-nums",
          emoji === UP ? "rounded-s-[20px] rounded-e-[5px]" : "rounded-s-[5px] rounded-e-[20px]",
          on && "thumb-on",
        )}
      >
        <span aria-hidden className="thumb-glow absolute inset-0 overflow-hidden rounded-[inherit]" />
        <span aria-hidden data-hand className="relative z-[2] inline-flex">
          <Hand down={emoji === DOWN} />
        </span>
        <ThumbCount n={r?.count ?? 0} text={format.number(r?.count ?? 0)} />
      </button>
    );
  };
  return (
    <span ref={row} className="relative z-[1] inline-flex gap-[3px]" data-post-thumbs>
      {half(UP)}
      {half(DOWN)}
    </span>
  );
}

// The number beside a hand opens and closes its own room, so the hand slides over for it rather than jumping, and the half keeps
// its size: the other thumb stays where the finger expects it. The last number stays readable while its room closes.
function ThumbCount({ n, text }: { n: number; text: string }) {
  const [last, setLast] = useState(text);
  if (n > 0 && last !== text) setLast(text);
  return (
    <span aria-hidden className="thumb-count" data-none={n > 0 ? undefined : ""}>
      <span>{n > 0 ? text : last}</span>
    </span>
  );
}
