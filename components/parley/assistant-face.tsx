"use client";

/* eslint-disable @next/next/no-img-element -- the painted layers are stacked pixel for pixel and already small webp files */
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { DOTS, DOT_FILL, DOT_LINE, LASH, RIGS, motion, type Mood, type Move } from "@/lib/assistant-motion";

// Parley AI is a little messenger bird: blue feathers, a cream scarf and a satchel of sealed letters, painted in a storybook
// style. Each of its three moods (idle; thinking, a wing at its chin; happy, holding up a letter when a recap is written) is a
// painting cut into layers that move on their own (public/assistant/, lib/assistant-motion.ts): it breathes, blinks, tilts its
// head, its scarf flutters and its crest bobs; it taps its chin while thinking, with thought dots rising; it hops and waves its
// letter when pleased. A change of mood dissolves from one painting to the next. Still for anyone who asks for less motion.
// The app's copy (AssistantFace.kt) uses the same paintings and the same motion.
//
// Beside a name (the chat list, a chat's header) it is its head and scarf on a round paper plate, light in the dark theme too,
// as the empty screens' drawings are. Larger, in a chat's empty state, the whole bird stands on its own.

export type FaceMood = Mood;

const MOODS: Mood[] = ["idle", "thinking", "happy"];
// A change of mood: the old pose sinks a touch and fades as the new one rises into its place (each pose fades as one picture, so
// no layer shows through another), and a mood is held a moment before the next, so quick changes never flicker.
const FADE_MS = 460;
const HOLD_MS = 650;
const src = (mood: Mood, layer: string) => `/assistant/${mood}-${layer}.webp`;

// Every pose's pictures fetched once, so the first change of mood doesn't wait on them.
let preloaded = false;
function preload() {
  if (preloaded || typeof window === "undefined") return;
  preloaded = true;
  for (const m of MOODS) for (const l of RIGS[m].layers) new Image().src = src(m, l);
}

const move = (m: Move) => `translate(${m.tx.toFixed(2)}px,${m.ty.toFixed(2)}px) rotate(${m.rot.toFixed(2)}deg) scale(${m.sx.toFixed(4)},${m.sy.toFixed(4)})`;
const origin = (p: [number, number] | undefined) => (p ? `${p[0]}px ${p[1]}px` : "50% 50%");
const reduceMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

function Stage({ mood, size, plate, on, still: held = false }: { mood: Mood; size: number; plate: boolean; on: boolean; still?: boolean }) {
  const rig = RIGS[mood];
  const uid = useId().replace(/:/g, "");
  const root = useRef<HTMLDivElement>(null);
  const parts = useRef<Partial<Record<"body" | "head" | "crest" | "tail" | "arm" | "sparkle", HTMLElement | null>>>({});
  const lids = useRef<(SVGRectElement | null)[]>([]);
  const lashes = useRef<(SVGPathElement | null)[]>([]);
  const dots = useRef<(SVGCircleElement | null)[]>([]);

  useEffect(() => {
    const draw = (t: number) => {
      const p = motion(mood, t);
      const el = parts.current;
      if (el.body) el.body.style.transform = move(p.body);
      if (el.head) el.head.style.transform = move(p.head);
      if (el.crest) el.crest.style.transform = move(p.crest);
      if (el.tail) el.tail.style.transform = move(p.tail);
      if (el.arm) el.arm.style.transform = move(p.arm);
      if (el.sparkle) {
        el.sparkle.style.transform = move(p.sparkle);
        el.sparkle.style.opacity = String(p.sparkle.o);
      }
      rig.eyes.forEach((e, i) => {
        const c = p.lids[i] ?? 0;
        const top = e.cy - e.ry * 1.15;
        lids.current[i]?.setAttribute("height", String(c * e.ry * 2.3));
        const lash = lashes.current[i];
        if (lash) {
          lash.setAttribute("transform", `translate(0 ${(top + c * e.ry * 2.3).toFixed(2)})`);
          lash.style.opacity = String(Math.max(0, Math.min(1, (c - 0.55) / 0.3)));
        }
      });
      p.dots.forEach((d, i) => {
        const dot = dots.current[i];
        if (!dot) return;
        dot.style.opacity = String(d.o);
        dot.style.transform = `translateY(${d.dy.toFixed(2)}px) scale(${d.s.toFixed(3)})`;
      });
    };
    if (held || reduceMotion()) {
      draw(0);
      return;
    }
    // One clock for every face on the page, so two of them on screen move together.
    let frame = 0;
    let seen = true;
    const tick = () => {
      draw(performance.now() / 1000);
      frame = seen && document.visibilityState === "visible" ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (!frame && seen && document.visibilityState === "visible") frame = requestAnimationFrame(tick);
    };
    const watch = typeof IntersectionObserver !== "undefined" && root.current
      ? new IntersectionObserver(([entry]) => {
          seen = entry?.isIntersecting ?? true;
          wake();
        })
      : null;
    if (root.current) watch?.observe(root.current);
    document.addEventListener("visibilitychange", wake);
    draw(performance.now() / 1000);
    wake();
    return () => {
      cancelAnimationFrame(frame);
      watch?.disconnect();
      document.removeEventListener("visibilitychange", wake);
    };
  }, [mood, rig, held]);

  // The painting's pixels, scaled into the face's square: its head and scarf on a plate, otherwise the whole bird centred.
  const [x0, y0, x1] = rig.plate;
  const k = plate ? size / (x1 - x0) : size / Math.max(rig.w, rig.h);
  const ox = plate ? -x0 * k : (size - rig.w * k) / 2;
  const oy = plate ? -y0 * k : (size - rig.h * k) / 2;
  const layer = (name: "tail" | "crest" | "sparkle") =>
    rig.layers.includes(name) && (
      <img
        ref={(n) => void (parts.current[name] = n)}
        src={src(mood, name)}
        alt=""
        draggable={false}
        decoding="async"
        className="absolute inset-0 size-full max-w-none select-none"
        style={{ transformOrigin: origin(rig.pivots[name]) }}
      />
    );
  return (
    <div
      ref={root}
      className="assistant-face-stage absolute left-0 top-0"
      data-on={on || undefined}
      style={{ width: rig.w, height: rig.h, transformOrigin: "0 0", transform: `translate(${ox}px,${oy}px) scale(${k})` }}
    >
      <div ref={(n) => void (parts.current.body = n)} className="absolute inset-0" style={{ transformOrigin: `${rig.w / 2}px ${rig.h}px` }}>
        <img src={src(mood, "base")} alt="" draggable={false} decoding="async" className="absolute inset-0 size-full max-w-none select-none" />
        {layer("tail")}
        <div ref={(n) => void (parts.current.head = n)} className="absolute inset-0" style={{ transformOrigin: origin(rig.pivots.head) }}>
          <img src={src(mood, "head")} alt="" draggable={false} decoding="async" className="absolute inset-0 size-full max-w-none select-none" />
          {rig.eyes.length > 0 && (
            <svg className="absolute inset-0 size-full overflow-visible" viewBox={`0 0 ${rig.w} ${rig.h}`} aria-hidden>
              <defs>
                {rig.eyes.map((e, i) => (
                  <clipPath key={i} id={`${uid}-eye${i}`}>
                    <ellipse cx={e.cx} cy={e.cy} rx={e.rx * 1.2} ry={e.ry * 1.15} />
                  </clipPath>
                ))}
              </defs>
              {rig.eyes.map((e, i) => (
                <g key={i} clipPath={`url(#${uid}-eye${i})`}>
                  <rect ref={(n) => void (lids.current[i] = n)} x={e.cx - e.rx * 1.3} y={e.cy - e.ry * 1.15} width={e.rx * 2.6} height={0} fill={e.lid} />
                </g>
              ))}
              {rig.eyes.map((e, i) => (
                <path
                  key={i}
                  ref={(n) => void (lashes.current[i] = n)}
                  d={`M${e.cx - e.rx * 1.05} 0Q${e.cx} ${e.ry * 0.45} ${e.cx + e.rx * 1.05} 0`}
                  fill="none"
                  stroke={LASH}
                  strokeWidth={Math.max(3, e.rx * 0.26)}
                  strokeLinecap="round"
                  style={{ opacity: 0 }}
                />
              ))}
            </svg>
          )}
          {layer("crest")}
          {/* The wing at its chin or holding up the letter goes where the head goes, as a hand on a chin does. */}
          {rig.layers.includes("arm") && (
            <div ref={(n) => void (parts.current.arm = n)} className="absolute inset-0" style={{ transformOrigin: origin(rig.pivots.arm) }}>
              <img src={src(mood, "arm")} alt="" draggable={false} decoding="async" className="absolute inset-0 size-full max-w-none select-none" />
              {layer("sparkle")}
            </div>
          )}
        </div>
        {mood === "thinking" && (
          <svg className="absolute inset-0 size-full overflow-visible" viewBox={`0 0 ${rig.w} ${rig.h}`} aria-hidden>
            {DOTS.map(([cx, cy, r], i) => (
              <circle
                key={i}
                ref={(n) => void (dots.current[i] = n)}
                cx={cx}
                cy={cy}
                r={r}
                fill={DOT_FILL}
                stroke={DOT_LINE}
                strokeWidth={2.6}
                style={{ transformBox: "fill-box", transformOrigin: "center", opacity: 0 }}
              />
            ))}
          </svg>
        )}
      </div>
    </div>
  );
}

// `still`: drawn at rest, without moving (a face repeated down a list, beside answers already given).
export function AssistantFace({ size, mood = "idle", plate = true, still = false, className, label }: { size: number; mood?: FaceMood; plate?: boolean; still?: boolean; className?: string; label?: string }) {
  // The mood shown and, for a moment after a change, the one fading out under it.
  // Changes wait for the one under way to finish and for the hold, and only the latest is kept.
  const [shown, setShown] = useState<{ now: Mood; was: Mood | null }>({ now: mood, was: null });
  const lastAt = useRef(0);
  useEffect(() => {
    preload();
    if (mood === shown.now || shown.was) return;
    const wait = still ? 0 : Math.max(0, HOLD_MS - (Date.now() - lastAt.current));
    const t = setTimeout(() => {
      lastAt.current = Date.now();
      setShown((s) => ({ now: mood, was: s.now }));
    }, wait);
    return () => clearTimeout(t);
  }, [mood, shown, still]);
  useEffect(() => {
    if (!shown.was) return;
    const t = setTimeout(() => setShown((s) => ({ now: s.now, was: null })), still ? 0 : FADE_MS);
    return () => clearTimeout(t);
  }, [shown, still]);
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true as const };
  const stages = (
    <span data-assistant-face={mood} className="relative block overflow-visible" style={{ width: size, height: size }}>
      {shown.was && (
        <span key={shown.was} className="assistant-face-pose">
          <Stage mood={shown.was} size={size} plate={plate} on={false} still={still} />
        </span>
      )}
      <span key={shown.now} className="assistant-face-pose" data-on="">
        <Stage mood={shown.now} size={size} plate={plate} on still={still} />
      </span>
    </span>
  );
  if (!plate) return <span {...a11y} className={cn("inline-grid shrink-0", className)}>{stages}</span>;
  return (
    <span
      {...a11y}
      className={cn("inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-[radial-gradient(circle_at_50%_28%,#FFFDF8,#EFE9DC)] shadow-[inset_0_0_0_1px_rgb(31_29_26/0.08),0_10px_24px_-14px_rgb(0_0_0/0.45)]", className)}
      style={{ width: size, height: size }}
    >
      {stages}
    </span>
  );
}
