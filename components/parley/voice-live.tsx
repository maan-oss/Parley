"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { useReduceMotion } from "./ui";

// A voice message's words, in a speech bubble of their own over it, as they are said. Opened in the middle of a note, they are
// written out quickly up to where the voice has got to, then keep to it, letter by letter; opened while it isn't playing, they
// are all written out. Played again with the words up, the ones still to be said stand back until they are.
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

// What is written at a time: a letter, or a whole word in the scripts whose letters join up or stack, which can't be drawn apart.
const JOINED = /[\u0590-\u08ff\u0900-\u109f\u1780-\u17ff\u1a00-\u1aff]/;
interface Unit {
  text: string;
  at: number;
}
function unitsOf(words: string[], times: number[]): Unit[] {
  return words.flatMap((w, i) => {
    if (JOINED.test(w)) return [{ text: w, at: times[i] }];
    const letters = [...w];
    // A word is written in the first part of the time it takes to say.
    const long = Math.min(0.05, Math.max(0, (times[i + 1] ?? 1) - times[i]) * 0.7);
    return letters.map((text, k) => ({ text, at: times[i] + (long * k) / letters.length }));
  });
}
const SOFT_MS = 300;

export function VoiceLive({ text, lang, wave, progress, playing, open, mine }: { text: string; lang: string; wave: number[]; progress: number; playing: boolean; open: boolean; mine: boolean }) {
  const reduce = useReduceMotion();
  const words = useMemo(() => split(text, lang), [text, lang]);
  const units = useMemo(() => unitsOf(words, timesOf(words, wave)), [words, wave]);
  const idle = !playing && progress === 0;
  let said = units.length;
  if (!idle) {
    said = 0;
    while (said < units.length && units[said].at <= progress) said++;
  }
  // How many are written out. It only ever grows while the words are up.
  const [shown, setShown] = useState(0);
  const [soft, setSoft] = useState(4);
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
    let owed = 1;
    let at = -1;
    let rate = 0;
    const step = (now: number) => {
      if (at < 0) at = 0;
      setShown((s) => {
        // Far behind, it hurries: whatever the length, it has caught up in about a second.
        rate = Math.max(rate, 42, (goal.current - s) / 0.95);
        owed += ((now - last) / 1000) * rate;
        last = now;
        const n = Math.floor(owed);
        owed -= n;
        return Math.min(goal.current, s + n);
      });
      setSoft(Math.min(40, Math.max(4, Math.ceil((rate * SOFT_MS) / 1000))));
      raf = requestAnimationFrame(step);
    };
    if (reduce) raf = requestAnimationFrame(() => setShown(goal.current));
    else raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [behind, reduce]);

  // The bubble opens a line at a time as the words reach a new one.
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

  const join = (from: number, to: number) => {
    let s = "";
    for (let i = from; i < to; i++) s += units[i].text;
    return s;
  };
  const edge = Math.max(0, shown - soft);
  // The rest of the word being written holds its place, so a word never starts on one line and jumps to the next.
  let end = shown;
  while (end > 0 && end < units.length && !/\s$/.test(units[end - 1].text)) end++;
  const face = mine ? "bg-(--bubble-out) text-(--bubble-out-text) [box-shadow:var(--bubble-out-shadow)]" : "bg-(--bubble-in) text-foreground [box-shadow:var(--bubble-in-shadow)]";

  return (
    <div data-voice-live={open ? "open" : "closed"} className="voice-live relative" style={{ height: open ? tall + 16 : 0 }} aria-hidden>
      <div data-bubble-face data-mine={mine ? "" : undefined} className={cn("voice-live-face relative w-fit max-w-full overflow-hidden rounded-[22px] [backdrop-filter:var(--bubble-backdrop)]", face)} style={{ height: tall }}>
        <p ref={inner} dir="auto" lang={lang} className="min-h-[40px] [overflow-wrap:anywhere] px-4 py-2.5 text-[15px] [font-kerning:none] [font-variant-ligatures:none] leading-[20px]">
          {/* As wide as all the words will be. Letters are drawn one by one at the writing edge, so none are kerned: a line is the
              same width written as it is while being written, and no word hops between lines. */}
          <span className="invisible block h-0 overflow-hidden pe-1">{text}</span>
          {join(0, Math.min(edge, said))}
          {edge > said && <span className="opacity-45">{join(said, edge)}</span>}
          {units.slice(edge, shown).map((u, i) => (
            <span key={edge + i} className="voice-letter" style={edge + i < said ? undefined : { opacity: 0.45 }}>
              {u.text}
            </span>
          ))}
          <span className="opacity-0">{join(shown, end)}</span>
        </p>
      </div>
      <i data-bubble-face data-mine={mine ? "" : undefined} className={cn("voice-puff absolute bottom-[8px] size-[11px] rounded-full", face)} style={{ insetInlineStart: 26 }} />
      <i data-bubble-face data-mine={mine ? "" : undefined} className={cn("voice-puff absolute bottom-[1px] size-[6px] rounded-full", face)} style={{ insetInlineStart: 22 }} />
    </div>
  );
}
