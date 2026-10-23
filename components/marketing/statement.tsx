"use client";

import { useTransform, type MotionValue } from "motion/react";
import * as motion from "motion/react-m";
import { useElementProgress, useMedia } from "./motion-kit";

// The one claim the whole product rests on, written out in full. The words start grey and darken one by one as the
// reader scrolls past them, so the sentence is read at the reader's pace, not all at once.
const WORDS = "Your words are sealed on your phone before they leave it. The server carries the message, and it still can't read the words.".split(" ");

function Word({ word, index, progress, reduce }: { word: string; index: number; progress: MotionValue<number>; reduce: boolean }) {
  const from = index / WORDS.length;
  const to = (index + 1) / WORDS.length;
  const opacity = useTransform(progress, [from, to], [0.14, 1]);
  if (reduce) return <span>{word} </span>;
  return <motion.span style={{ opacity }}>{word} </motion.span>;
}

export function Statement() {
  const reduce = useMedia("(prefers-reduced-motion: reduce)");
  const { ref, progress } = useElementProgress<HTMLElement>(0.92, 0.42);
  return (
    <section ref={ref} aria-label="How your messages are protected" className="relative px-5 pt-28 md:pt-44">
      <p className="mx-auto max-w-[1180px] text-[clamp(2.1rem,8.4vw,5.4rem)] leading-[1.02] font-bold tracking-[-0.045em] text-balance lg:max-w-[1100px] lg:text-[clamp(3rem,5.4vw,5.6rem)]">
        {WORDS.map((word, i) => (
          <Word key={`${word}-${i}`} word={word} index={i} progress={progress} reduce={reduce} />
        ))}
      </p>
    </section>
  );
}
