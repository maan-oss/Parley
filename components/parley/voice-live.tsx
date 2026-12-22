"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { useReduceMotion } from "./ui";

// A voice message's words over it, as they are said. Opened in the middle of a note, they are written out quickly up to where
// the voice has got to, then keep to it, word by word; opened while it isn't playing, they are all there. Played again with
// the words up, the ones still to be said stand back until they are.
//
// The words come with no times, so each one's is worked out from the note's own loudness: the time is shared out over the parts
// where someone is speaking, by how long each word is, with a breath at each full stop.
function split(text: string, lang: string): string[] {
  if (/\s/.test(text.trim())) return text.trim().split(/(?<=\s)/);
  if (typeof Intl.Segmenter === "function") return [...new Intl.Segmenter(lang, { granularity: "word" }).segment(text)].map((s) => s.segment);
  return [...text];
}
function timesOf(words: string[], wave: number[]): number[] {
  const weight = words.map((w) => Math.max(1, [...w.trim()].length) + 1.5 + (/[.!?…。！？؟।]\s*$/.test(w) ? 5 : /[,;:،、，]\s*$/.test(w) ? 2 : 0));
  const total = weight.reduce((a, b) => a + b, 0) || 1;
  const peak = Math.max(0.01, ...wave);
  const loud = wave.length ? wave.map((v) => (v / peak > 0.16 ? 1 : 0.12)) : [1];
  const all = loud.reduce((a, b) => a + b, 0);
  const out: number[] = [];
  let said = 0;
  let bar = 0;
  let before = 0;
  for (const w of weight) {
    // A word shows as it begins, a touch ahead of the voice, as captions do.
    const share = (said / total) * all;
    while (bar < loud.length - 1 && before + loud[bar] < share) before += loud[bar++];
    out.push(Math.max(0, (bar + Math.min(1, (share - before) / loud[bar])) / loud.length - 0.006));
    said += w;
  }
  return out;
}

export function VoiceLive({ text, lang, wave, progress, playing, open, mine }: { text: string; lang: string; wave: number[]; progress: number; playing: boolean; open: boolean; mine: boolean }) {
  const reduce = useReduceMotion();
  const words = useMemo(() => split(text, lang), [text, lang]);
  const times = useMemo(() => timesOf(words, wave), [words, wave]);
  const idle = !playing && progress === 0;
  let said = words.length;
  if (!idle) {
    said = 0;
    while (said < times.length && times[said] <= progress) said++;
  }
  // How many are written out. It only ever grows while the words are up.
  const [shown, setShown] = useState(0);
  const target = Math.max(shown, said);
  const goal = useRef(target);
  useEffect(() => {
    goal.current = target;
  });
  const behind = open && shown < target;
  useEffect(() => {
    if (!behind) return;
    let raf = 0;
    let last = performance.now();
    let owed = 0;
    const step = (now: number) => {
      owed += ((now - last) / 1000) * Math.max(26, (goal.current - 0) * 1.6);
      last = now;
      const n = Math.floor(owed);
      if (n > 0) {
        owed -= n;
        setShown((s) => Math.min(goal.current, s + n));
      }
      raf = requestAnimationFrame(step);
    };
    if (reduce) raf = requestAnimationFrame(() => setShown(goal.current));
    else raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [behind, reduce]);

  // The bubble opens a line at a time, on a spring, as the words reach a new one.
  const inner = useRef<HTMLParagraphElement>(null);
  const [tall, setTall] = useState(0);
  useLayoutEffect(() => {
    const el = inner.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setTall(el.offsetHeight));
    ro.observe(el);
    setTall(el.offsetHeight);
    return () => ro.disconnect();
  }, []);

  return (
    <div data-voice-live={open ? "open" : "closed"} className="voice-live relative" style={{ height: open ? tall + 15 : 0 }} aria-hidden>
      <div className={cn("voice-live-face overflow-hidden rounded-[17px]", mine ? "bg-(--bubble-out-wash)/14" : "bg-foreground/[0.06]")} style={{ height: tall }}>
        <p ref={inner} dir="auto" lang={lang} className="min-h-[36px] [text-wrap:wrap] px-3 py-2 text-[14.5px] leading-[20px]">
          {words.slice(0, shown).map((w, i) => (
            <span key={i} className="voice-word" style={{ opacity: i < said ? 1 : 0.42 }}>
              {w}
            </span>
          ))}
        </p>
      </div>
      <i className={cn("voice-puff absolute bottom-[4px] size-[8px] rounded-full", mine ? "bg-(--bubble-out-wash)/14" : "bg-foreground/[0.06]")} style={{ insetInlineStart: 22 }} />
      <i className={cn("voice-puff absolute bottom-[-1px] size-[5px] rounded-full", mine ? "bg-(--bubble-out-wash)/14" : "bg-foreground/[0.06]")} style={{ insetInlineStart: 17 }} />
    </div>
  );
}
