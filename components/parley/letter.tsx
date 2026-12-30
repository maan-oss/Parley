"use client";

import "./letter.css";
import { memo, useEffect, useLayoutEffect, useRef, type CSSProperties, type ReactNode, type Ref } from "react";
import { cn } from "@/lib/cn";
import { LETTER_INKS, SEALS, inkOf, lightOf, type LetterLook } from "@/lib/letter-art";
import { CARD_H, CARD_W, INKS, drawingLines, linePath } from "@/lib/letter-drawing";
import { amountFit } from "@/lib/money";
import { RollText } from "./roll-text";
import { DUST_SECONDS, drawDust, setPose, type Pose } from "./letter-fx";
import { letterSrc, paint, type PaperPart } from "./letter-paint";

// An envelope as its sender made it (lib/letter-art.ts) and the card in it. How it lies is set from outside, on `at` (letter-fx.ts).
const FONTS: Record<number, string> = { 12: "letter-script", 13: "letter-book", 6: "letter-italic", 3: "letter-type", 0: "letter-plain" };
export const letterFont = (n: number) => FONTS[n] ?? FONTS[12];
export const inkClass = (ink: string) => (ink === "gold" ? "foil" : ink === "silver" ? "foil foil-silver" : undefined);
export const initialOf = (name: string) => [...name.trim()].find((c) => /\p{L}/u.test(c))?.toLocaleUpperCase() ?? "";

// One part of it, dyed and drawn once (letter-paint.ts).
export function Paper({ part, hex, w, h, liner, className, style }: { part: PaperPart; hex: string; w: number; h?: number; liner?: string; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    let gone = false;
    const px = Math.round(w * Math.min(3, Math.max(1, window.devicePixelRatio || 1)));
    // One taller than it is wide (a sample) is cut from the middle of a wider piece.
    void paint(part, hex, Math.min(1050, h ? Math.round((px * h * 1.6) / w) : px), liner).then((c) => {
      const el = ref.current;
      if (gone || !el) return;
      el.width = h ? px : c.width;
      el.height = h ? Math.round((px * h) / w) : c.height;
      el.getContext("2d")!.drawImage(c, h ? Math.round((px - c.width) / 2) : 0, h ? Math.round((el.height - c.height) / 2) : 0);
    }).catch(() => undefined);
    return () => { gone = true; };
  }, [part, hex, w, h, liner]);
  return <canvas ref={ref} aria-hidden className={className} style={style} />;
}

function Seal({ look, from, half }: { look: LetterLook; from: string; half: "up" | "down" }) {
  return (
    <span className={`letter-wax letter-wax-${half}`}>
      <Paper part="wax" hex={look.wax} w={96} />
      <b style={{ "--wx": look.wax } as CSSProperties}>
        {look.seal === "initial" ? <i>{initialOf(from) || "\u2665\uFE0E"}</i> : <svg viewBox="0 0 24 24" aria-hidden><path d={SEALS[look.seal]} /></svg>}
      </b>
    </span>
  );
}

const Postmark = ({ mark }: { mark: { day: string; month: string } }) => (
  <svg className="letter-mark" viewBox="0 0 150 72" fill="none" stroke="currentColor" strokeWidth="1.15" aria-hidden>
    <circle cx="113" cy="36" r="31" /><circle cx="113" cy="36" r="21" />
    {[14, 25, 36, 47, 58].map((y) => <path key={y} d={`M0 ${y}q10-6 20 0t20 0t20 0t20 0`} />)}
    <g fill="currentColor" stroke="none" textAnchor="middle" fontWeight="600"><text x="113" y="37" fontSize="16">{mark.day}</text><text x="113" y="48" fontSize="9">{mark.month}</text></g>
  </svg>
);

export const Letter = memo(function Letter({ look, w, to, from = "", mark, card, pose, at, className, style }: { look: LetterLook; w: number; to?: string; from?: string; mark?: { day: string; month: string } | null; card?: ReactNode; pose?: Pose; at?: Ref<HTMLDivElement>; className?: string; style?: CSSProperties }) {
  const box = useRef<HTMLDivElement | null>(null);
  const said = JSON.stringify(pose ?? null);
  useLayoutEffect(() => { if (said !== "null") setPose(box.current, JSON.parse(said)); }, [said, look]);
  const small = w < 130;
  const ink = inkOf(look);
  const n = [...(to ?? "")].length;
  // Shown from one side for good (a pile, a list): the other isn't made at all.
  const [front, back] = [!pose || !pose.turn || !!at, !!at || !!pose?.turn];
  const opens = !!at || !!pose?.flap;
  return (
    <div ref={(el) => { box.current = el; if (typeof at === "function") at(el); else if (at) at.current = el; }} className={cn("letter shrink-0", className)} style={{ "--w": `${w}px`, "--paper": look.paper, ...style } as CSSProperties}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={letterSrc("shadow")} alt="" draggable={false} className="letter-shadow" />
      <div className="letter-turn">
        {front && (
          <div className="letter-face letter-front">
            <Paper part="front" hex={look.paper} w={w} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={letterSrc(`st-${look.stamp}`)} alt="" draggable={false} className="letter-stamp" />
            {mark && !small && (["off", "on"] as const).map((x) => <span key={x} className={cn("letter-struck", x === "on" && "letter-struck-on")} style={{ color: x === "off" && lightOf(look.paper) < 0.5 ? "#d9cdb4" : "#2b2621" }}><Postmark mark={mark} /></span>)}
            {to && !small && (
              <span className={cn("letter-to", letterFont(look.font))} style={{ "--fit": Math.min(1, 15 / Math.max(1, n)) } as CSSProperties} dir="auto">
                <span className={cn("letter-name", inkClass(ink))} style={{ color: inkClass(ink) ? undefined : LETTER_INKS[ink] }}>{to}</span>
              </span>
            )}
          </div>
        )}
        {back && (
          <div className="letter-face letter-back" aria-hidden>
            {opens && <Paper part="inside" hex={look.paper} liner={look.liner} w={w} className="letter-inside" />}
            {opens && <div className="letter-slot"><div className="letter-card">{card}</div></div>}
            <Paper part="pocket" hex={look.paper} w={w} className="letter-pocket" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={letterSrc("shade")} alt="" draggable={false} className="letter-shade" />
            <Seal look={look} from={from} half="down" />
            <div className="letter-flap">
              {opens && <Paper part="back" hex={look.paper} liner={look.liner} w={w} className="letter-flap-in" />}
              <div className="letter-flap-out"><Paper part="flap" hex={look.paper} w={w} /><Seal look={look} from={from} half="up" /></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
});

// ----- The card in it -----

// How large its words are: a line or two in the hand chosen, more of them in a book face that reads at length.
export function wordsStyle(words: string, font: number): { face: string; size: string; line: number } {
  const n = [...words].length + (words.match(/\n/g)?.length ?? 0) * 18;
  const short = n <= 44;
  const face = short || font !== 12 ? letterFont(font) : letterFont(13);
  const size = n <= 44 ? 10.4 : n <= 100 ? 7.7 : n <= 170 ? 6.6 : 5.8;
  const k = face === "letter-script" ? 1.14 : face === "letter-book" ? 1 : face === "letter-italic" ? 0.8 : face === "letter-type" ? 0.72 : 0.74;
  return { face, size: `${(size * k).toFixed(2)}cqw`, line: face === "letter-script" ? 1.22 : 1.38 };
}

export function Note({ look, amount, words, from, aim, drawing, edit, children }: { look: LetterLook; amount?: string; words?: string; from?: string; aim?: string; drawing?: string; edit?: { words: ReactNode; from: ReactNode }; children?: ReactNode }) {
  const said = wordsStyle(words ?? "", look.font);
  return (
    <div className="note">
      {drawing && <Drawing text={drawing} className="absolute inset-0 size-full" />}
      <div className="note-words">
        {(edit?.words ?? words) && <div className={cn("note-said", said.face)} style={{ fontSize: said.size, lineHeight: said.line }} dir="auto">{edit?.words ?? words}</div>}
        {(edit?.from ?? from) && <div className={cn("note-from", letterFont(look.font))} dir="auto">{edit?.from ?? from}</div>}
        {amount && <div className="note-gift letter-book" style={{ fontSize: `${(8.4 * amountFit(amount, 17)).toFixed(2)}cqw` }}><RollText text={amount} />{aim && <span dir="auto">{aim}</span>}</div>}
      </div>
      {children}
    </div>
  );
}

export function Drawing({ text, className }: { text: string; className?: string }) {
  return (
    <svg viewBox={`0 0 ${CARD_W} ${CARD_H}`} preserveAspectRatio="none" className={className} aria-hidden>
      {drawingLines(text).map((l, i) => <path key={i} d={linePath(l.p)} fill="none" stroke={INKS[l.c]} strokeWidth={l.w} strokeLinecap="round" strokeLinejoin="round" />)}
    </svg>
  );
}

// What drifts out, once, over the whole of what it is in.
export function Dust({ kind, x = 0.5, y = 0.42 }: { kind: string; x?: number; y?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current;
    const g = el?.getContext("2d");
    if (!el || !g || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const d = Math.min(2, window.devicePixelRatio || 1);
    const [w, h] = [el.clientWidth, el.clientHeight];
    el.width = w * d;
    el.height = h * d;
    g.scale(d, d);
    let raf = 0;
    let began = 0;
    const tick = (now: number) => {
      began ||= now;
      const t = (now - began) / 1000;
      g.clearRect(0, 0, w, h);
      if (t < DUST_SECONDS) {
        drawDust(g, kind, w, h, x * w, y * h, t);
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [kind, x, y]);
  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 z-30 size-full" />;
}
