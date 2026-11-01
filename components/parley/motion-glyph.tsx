"use client";

// Motion: a dot inside two rings, the outer one dashed, as the camera's motion mark is drawn.
export function MotionGlyph({ size = 16 }: { size?: number }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="9.6" strokeDasharray="1.6 2.6" strokeLinecap="round" />
    </svg>
  );
}
