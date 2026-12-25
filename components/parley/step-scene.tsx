import type { CSSProperties } from "react";
import { SCENES, type Move, type ScenePart } from "./step-scenes";

// The picture over a create-account question, drawn as its own parts so it can move: each part comes in on its beat (the cake,
// then its candle, then the flame), and one of them goes on a few times after (the flame flickers, the key turns), then rests.
// The inks are the theme's, so there is one picture for day and night. The same parts move the same way in the Android app
// (StepArt.kt); both are written by one script. The movement is the browser's own (globals.css, scene-in and scene-idle).
const INK = { I: "var(--scene-ink)", T: "var(--scene-taupe)", S: "var(--scene-sand)", P: "var(--scene-paper)", G: "var(--scene-gap, var(--scene-paper))" } as const;
export type SceneName = keyof typeof SCENES;

const vars = (m: Move, still: number) =>
  ({
    "--x": `${m.x ?? 0}px`,
    "--y": `${m.y ?? 0}px`,
    "--r": `${m.r ?? 0}deg`,
    "--sx": (m.s ?? 1) * (still ? 1 + (m.sx ?? 0) : (m.sx ?? 1)),
    "--sy": still ? 1 + (m.sy ?? 0) : (m.s ?? 1),
    "--a": still ? 1 + (m.a ?? 0) : (m.a ?? 1),
  }) as CSSProperties;

// `loop`: it goes on for as long as it is on screen (chats coming over), rather than a few times.
export function StepScene({ name, loop = false }: { name: SceneName; loop?: boolean }) {
  return (
    <svg viewBox="0 0 720 720" className={"step-scene size-full overflow-visible" + (loop ? " scene-loop" : "")} aria-hidden>
      {(SCENES[name] as readonly ScenePart[]).map(([ox, oy, at, takes, enter, idle, shapes], i) => {
        const origin = `${ox}px ${oy}px`;
        const drawn = shapes.map(([d, ink, line], n) =>
          line ? <path key={n} d={d} fill="none" stroke={INK[ink]} strokeWidth={line} strokeLinecap="round" strokeLinejoin="round" /> : <path key={n} d={d} fill={INK[ink]} />,
        );
        return (
          <g key={i} className="scene-in" style={{ ...vars(enter, 0), transformOrigin: origin, animationDuration: `${takes}ms`, animationDelay: `${at + 120}ms` }}>
            {idle ? (
              <g className={idle.sway ? "scene-sway" : "scene-nudge"} style={{ ...vars(idle, 1), "--bx": 1 - (idle.sx ?? 0), "--by": 1 - (idle.sy ?? 0), transformOrigin: origin, animationDuration: `${idle.ms}ms`, animationDelay: `${at + takes + 120 + (idle.by ?? 0)}ms` } as CSSProperties}>
                {drawn}
              </g>
            ) : (
              drawn
            )}
          </g>
        );
      })}
    </svg>
  );
}
