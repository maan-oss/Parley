"use client";

// The face unlock's mark: a face between four corners. Resting, it is still; looking, the corners close in and turn while the
// face dims, a quarter turn at a time; recognized, the corners open out and fade as a tick draws itself in green; not
// recognized, it shakes, as a wrong PIN does. Drawn here, in the app's own line (globals.css, .face-glyph).
import { cn } from "@/lib/cn";

export type FaceGlyphState = "idle" | "scan" | "ok" | "fail";

export function FaceGlyph({ state, size = 88, className }: { state: FaceGlyphState; size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      aria-hidden
      data-state={state}
      // A new key per failure restarts the shake (FaceLockScreen bumps it).
      className={cn("face-glyph", className)}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g className="face-glyph-corners" strokeWidth="5.5" stroke="currentColor">
        <path d="M9 31V22Q9 9 22 9H31" />
        <path d="M69 9H78Q91 9 91 22V31" />
        <path d="M91 69V78Q91 91 78 91H69" />
        <path d="M31 91H22Q9 91 9 78V69" />
      </g>
      <g className="face-glyph-face" strokeWidth="5" stroke="currentColor">
        <path d="M36 37V44" />
        <path d="M64 37V44" />
        <path d="M51 38V55Q51 59 46.5 59" />
        <path d="M36.5 68Q50 77 63.5 68" />
      </g>
      <path className="face-glyph-tick" d="M29 52L44 66.5L72 36" strokeWidth="6.5" pathLength={1} />
    </svg>
  );
}
