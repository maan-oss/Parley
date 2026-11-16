"use client";

import { Fragment, useCallback, useEffect, useId, useImperativeHandle, useRef, useState, type Ref } from "react";
import { MARK } from "./mark";

// The Parley mark as the one ribbon it is drawn from. The mark is a single stroke folded twice: up the stem from the speech
// tail, across the top band, and back to the centre in the wedge. Here each of the three pieces can be laid down along its own
// direction, so the mark can be drawn (the first run's opening), and can show how far a thing has got (the setup's three steps).
// At `progress` 3 it is the same picture as <Logo>.

// The mark's path is three closed pieces, in the order the artwork was traced: the wedge, the stem, the band.
const [WEDGE, STEM, BAND] = MARK.d.split(/(?=M)/).map((s) => s.trim());

type Piece = { d: string; angle: number; min: number; max: number; mid: number };

// A piece and the direction its ribbon runs in (degrees, clockwise from pointing right). `min` and `max` are how far the piece
// reaches along that direction, so a sweep from one to the other lays the whole piece down.
function piece(d: string, angle: number): Piece {
  const n = (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  const r = (angle * Math.PI) / 180;
  const cx = Math.cos(r);
  const cy = Math.sin(r);
  let min = Infinity;
  let max = -Infinity;
  // The piece's reach across its direction too: `mid` is the line down the middle of its ribbon.
  let lo = Infinity;
  let hi = -Infinity;
  for (let i = 0; i + 1 < n.length; i += 2) {
    const s = n[i] * cx + n[i + 1] * cy;
    if (s < min) min = s;
    if (s > max) max = s;
    const q = n[i + 1] * cx - n[i] * cy;
    if (q < lo) lo = q;
    if (q > hi) hi = q;
  }
  return { d, angle, min: min - 3, max: max + 3, mid: (lo + hi) / 2 };
}

// In the order the stroke is made: the stem rises from the tail, the band runs down to the right, the wedge comes back in.
const RIBBON: Piece[] = [piece(STEM, -90), piece(BAND, 30), piece(WEDGE, 150)];
export const RIBBON_PIECES = RIBBON.length;
// How long each piece is along its own direction, as a share of the whole stroke. With these, a stroke can be laid at one
// steady speed across the screen rather than one piece at a time.
const SPANS = RIBBON.map((p) => p.max - p.min);
const WHOLE = SPANS.reduce((a, b) => a + b, 0);
// The progress (0 to 3, a piece each) of a stroke that has covered `share` (0 to 1) of its whole length.
export function strokeProgress(share: number): number {
  let left = Math.min(1, Math.max(0, share)) * WHOLE;
  let p = 0;
  for (const span of SPANS) {
    if (left >= span) {
      left -= span;
      p += 1;
    } else return p + left / span;
  }
  return RIBBON_PIECES;
}
// Where the stroke starts: the tip of the speech tail, as a share of the mark's width and height.
export const TAIL_TIP = { x: 151.25 / MARK.width, y: 527 / MARK.height };

// How wide the lit band at the ribbon's leading edge is, in the mark's own units.
const TURN = 54;
const FAR = 4000;

export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const reach = (p: Piece, progress: number, i: number) => p.min + (p.max - p.min) * clamp(progress - i);

// Where the stroke's leading edge is at `progress`, on the middle of the ribbon, as a share of the mark's width and height.
// The opening's light follows it.
export function ribbonHead(progress: number): { x: number; y: number } {
  const p = Math.min(RIBBON_PIECES - 1e-6, Math.max(0, progress));
  const i = Math.floor(p);
  const pc = RIBBON[i];
  const s = reach(pc, p, i);
  const r = (pc.angle * Math.PI) / 180;
  return { x: (s * Math.cos(r) - pc.mid * Math.sin(r)) / MARK.width, y: (s * Math.sin(r) + pc.mid * Math.cos(r)) / MARK.height };
}

export type RibbonHandle = { set: (progress: number) => void };

// `progress` runs from 0 (nothing laid) to 3 (the whole mark). A change to it is drawn, unless `instant`. `handle` lets a
// caller set the progress itself, frame by frame (the opening). `ghost` shows the whole mark faintly under what is laid.
export function RibbonMark({
  progress = RIBBON_PIECES,
  ghost = false,
  instant = false,
  className,
  handle,
}: {
  progress?: number;
  ghost?: boolean;
  instant?: boolean;
  className?: string;
  handle?: Ref<RibbonHandle>;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const clips = useRef<(SVGRectElement | null)[]>([]);
  const grads = useRef<(SVGLinearGradientElement | null)[]>([]);
  const turns = useRef<(SVGPathElement | null)[]>([]);
  // What is drawn now, and what the first render drew (the attributes below are written from it, so the server's picture and
  // the browser's first one agree).
  const cur = useRef(progress);
  const [first] = useState(progress);

  const svg = useRef<SVGSVGElement>(null);
  const apply = useCallback((p: number) => {
    cur.current = p;
    // How much is laid, for anything that needs to read it from the page (the tests do).
    svg.current?.setAttribute("data-laid", p.toFixed(2));
    RIBBON.forEach((pc, i) => {
      const t = clamp(p - i);
      const s = reach(pc, p, i);
      clips.current[i]?.setAttribute("width", String(Math.max(0, s + FAR)));
      const g = grads.current[i];
      if (g) {
        g.setAttribute("x1", String(s - TURN));
        g.setAttribute("x2", String(s));
      }
      const turn = turns.current[i];
      // The lit edge shows only while the piece is being laid, strongest mid-way.
      if (turn) turn.style.opacity = t > 0 && t < 1 ? String(Math.pow(Math.sin(Math.PI * t), 0.6)) : "0";
    });
  }, []);

  useImperativeHandle(handle, () => ({ set: apply }), [apply]);

  // Only a change to `progress` is drawn. A caller that sets the mark itself (through `handle`) is left alone: what it set
  // stays, whatever `progress` was given at the start.
  const asked = useRef(progress);
  useEffect(() => {
    if (asked.current === progress) return;
    asked.current = progress;
    const from = cur.current;
    if (from === progress) return;
    if (instant) {
      apply(progress);
      return;
    }
    const dur = Math.min(720, 380 * Math.abs(progress - from));
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / dur);
      apply(from + (progress - from) * easeInOut(k));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [progress, instant, apply]);

  return (
    <svg ref={svg} data-laid={first.toFixed(2)} viewBox={`0 0 ${MARK.width} ${MARK.height}`} aria-hidden className={className} style={{ aspectRatio: `${MARK.width} / ${MARK.height}` }}>
      <defs>
        {RIBBON.map((pc, i) => {
          const s = reach(pc, first, i);
          return (
            <Fragment key={i}>
              <clipPath id={`${id}c${i}`}>
                <rect
                  ref={(el) => {
                    clips.current[i] = el;
                  }}
                  x={-FAR}
                  y={-FAR}
                  width={Math.max(0, s + FAR)}
                  height={FAR * 2}
                  transform={`rotate(${pc.angle})`}
                />
              </clipPath>
              <linearGradient
                id={`${id}g${i}`}
                ref={(el) => {
                  grads.current[i] = el;
                }}
                gradientUnits="userSpaceOnUse"
                gradientTransform={`rotate(${pc.angle})`}
                x1={s - TURN}
                y1={0}
                x2={s}
                y2={0}
              >
                <stop offset="0" stopColor="var(--ribbon-turn, #8f887b)" stopOpacity="0" />
                <stop offset="1" stopColor="var(--ribbon-turn, #8f887b)" stopOpacity="1" />
              </linearGradient>
            </Fragment>
          );
        })}
      </defs>
      {/* The pieces not yet laid: a faint fill and a clear outline, so what is left to do reads at a glance. */}
      {ghost && RIBBON.map((pc, i) => <path key={i} d={pc.d} fill="var(--logo)" fillOpacity={0.07} stroke="var(--logo)" strokeOpacity={0.5} strokeWidth={11} strokeLinejoin="round" />)}
      {RIBBON.map((pc, i) => (
        <g key={i} clipPath={`url(#${id}c${i})`}>
          <path d={pc.d} fill="var(--logo)" />
          <path
            ref={(el) => {
              turns.current[i] = el;
            }}
            d={pc.d}
            fill={`url(#${id}g${i})`}
            style={{ opacity: 0 }}
          />
        </g>
      ))}
    </svg>
  );
}
