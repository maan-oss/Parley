"use client";

import "./letter.css";
import { memo, useEffect, useRef, type CSSProperties, type ReactNode, type Ref } from "react";
import { cn } from "@/lib/cn";
import { PATTERNS, SEALS, lightOf, tileUrl, type LetterLook } from "@/lib/letter-art";
import { CARD_H, CARD_W, INKS, drawingLines, linePath } from "@/lib/letter-drawing";
import { planFontClass } from "./plan-parts";
import { RollText } from "./roll-text";
import { BURST_SECONDS, drawBurst, setPose, type Pose } from "./letter-fx";

// An envelope as its sender made it (lib/letter-art.ts): paper and print, a stamp, an address, wax; and the card in it. How it lies is set from
// outside, on `at` (letter-fx.ts).
export const letterVars = (l: LetterLook, w: number) => {
  const dark = lightOf(l.inside) > 0.74;
  return {
    "--w": `${w}px`,
    "--paper": l.paper,
    "--print": l.print,
    "--air": l.print.toLowerCase() === "#2b4ec2" ? "#c8293a" : "#2b4ec2",
    "--pattern": tileUrl(l.pattern, l.print, w / 330) ?? "none",
    "--lining": tileUrl(l.lining, l.inside, (w / 330) * 0.8) ?? "none",
    "--lining2": tileUrl(l.lining === "plain" ? "stripes" : l.lining, l.inside, (w / 330) * 0.5) ?? "none",
    "--inpaper": l.lining === "plain" ? l.inside : dark ? "#4f4136" : "#fff6e6",
    "--waxc": l.wax,
  } as CSSProperties;
};

export const initialOf = (name: string) => [...name.trim()].find((c) => /\p{L}/u.test(c))?.toLocaleUpperCase() ?? "";

export const Letter = memo(function Letter({ look, w, to, from, mark, card, pose, at, className, style }: { look: LetterLook; w: number; to?: string; from?: string; mark?: { words: string; day: string; month: string } | null; card?: ReactNode; pose?: Pose; at?: Ref<HTMLDivElement>; className?: string; style?: CSSProperties }) {
  const box = useRef<HTMLDivElement | null>(null);
  // Its first pose alone: after that it is moved from outside.
  const first = useRef(pose);
  const said = JSON.stringify(pose ?? null);
  useEffect(() => { if (first.current || said !== "null") setPose(box.current, JSON.parse(said) ?? {}); }, [said]);
  const small = w < 130;
  const plate = PATTERNS[look.pattern] !== null;
  const dark = lightOf(look.paper) < 0.5;
  const ink = dark ? "#fffaf0" : "#2c211b";
  const press = `color-mix(in oklab, ${look.wax}, black 52%)`;
  const seal = (
    <b>
      <i />
      {small ? null : look.seal === "initial" ? (
        <span style={{ position: "relative", fontSize: w * 0.092, fontFamily: "invite-5, serif", color: press, textShadow: "0 1px 0.5px rgb(255 255 255 / 0.5)" }}>{initialOf(from ?? "")}</span>
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d={SEALS[look.seal]} fill="#fff" opacity="0.5" transform="translate(0 0.9)" />
          <path d={SEALS[look.seal]} fill={press} />
        </svg>
      )}
    </b>
  );
  return (
    <div ref={(el) => { box.current = el; if (typeof at === "function") at(el); else if (at) at.current = el; }} className={cn("letter shrink-0", className)} style={{ ...letterVars(look, w), ...style }}>
      <div className="letter-turn">
        <div className={cn("letter-face letter-front letter-print", !small && "letter-grain")}>
          {look.air && <span className="letter-air" />}
          <span className="letter-stamp">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/letters/st-${look.stamp}.webp?v=1`} alt="" draggable={false} />
          </span>
          {mark && !small && (
            <svg className="letter-mark" viewBox="0 0 150 80" fill="none" stroke={ink} strokeWidth="1.8" aria-hidden>
              <circle cx="112" cy="40" r="32" />
              <circle cx="112" cy="40" r="21.5" />
              <path d="M2 20q9 -7 18 0t18 0t18 0t18 0M2 33q9 -7 18 0t18 0t18 0t18 0M2 46q9 -7 18 0t18 0t18 0t18 0M2 59q9 -7 18 0t18 0t18 0t18 0" />
              <g fill={ink} stroke="none" fontFamily="var(--font-sans, system-ui)" textAnchor="middle">
                <text x="112" y="40" fontSize="13" fontWeight="800">{mark.day}</text>
                <text x="112" y="50" fontSize="8" fontWeight="700">{mark.month}</text>
              </g>
            </svg>
          )}
          {to && !small && (
            <span className={cn("letter-label", planFontClass(look.font))} data-plate={plate ? "" : undefined} style={plate ? undefined : { color: ink }} dir="auto">
              <span className="line-clamp-2">{to}</span>
              {from && <small className="truncate">{from}</small>}
            </span>
          )}
        </div>
        <div className="letter-face letter-back" aria-hidden>
          <span className="letter-lining letter-in" />
          <div className="letter-card">{card}</div>
          <span className={cn("letter-pocket letter-print", !small && "letter-grain")}><i /><i /><i /></span>
          <span className="letter-flap">
            <span className="letter-in" />
            <span className={cn("letter-print", !small && "letter-grain")} style={{ boxShadow: "inset 0 0 0 100px rgb(255 255 255 / 0.05)" }} />
          </span>
          <span className="letter-wax"><span>{seal}</span><span>{seal}</span></span>
        </div>
      </div>
    </div>
  );
});

// The card: what is given, the words, who it is from, and what was drawn on it.
export function Note({ look, amount, words, from, aim, drawing, children }: { look: LetterLook; amount?: string; words?: string; from?: string; aim?: string; drawing?: string; children?: ReactNode }) {
  const long = (words?.length ?? 0) > 110;
  return (
    <div className="note">
      <span className="note-edge" />
      {drawing && <Drawing text={drawing} className="absolute inset-0 size-full" />}
      <div className="note-words">
        {amount && <span className={cn("leading-[1.08] tracking-[-0.02em] [font-variant-numeric:lining-nums]", planFontClass(look.font), "font-extrabold")} style={{ fontSize: amount.length > 8 ? "11.5cqw" : "14.5cqw" }}><RollText text={amount} /></span>}
        {aim && amount && <span className="max-w-full truncate rounded-full px-[3cqw] py-[0.7cqw] font-semibold" style={{ fontSize: "4cqw", background: "rgb(44 33 27 / 0.08)" }} dir="auto">{aim}</span>}
        {words && <span className={cn(amount ? "line-clamp-4 max-w-[78%]" : "line-clamp-6 max-w-[88%]", "leading-[1.28] font-medium text-balance whitespace-pre-line [overflow-wrap:anywhere]", planFontClass(look.font))} style={{ fontSize: long ? "4.2cqw" : amount ? "5.4cqw" : "7cqw" }} dir="auto">{words}</span>}
        {from && <span className="max-w-full truncate font-semibold opacity-70" style={{ fontSize: "4.1cqw" }} dir="auto">{from}</span>}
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

// What flies out, once, over the whole of what it is in.
export function Burst({ kind, x = 0.5, y = 0.42 }: { kind: string; x?: number; y?: number }) {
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
      if (t < BURST_SECONDS) {
        drawBurst(g, kind, w, h, x * w, y * h, t);
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [kind, x, y]);
  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 z-30 size-full" />;
}
