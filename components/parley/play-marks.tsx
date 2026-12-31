// Play, pause and passing over silences, drawn once for the whole app (the phone app has the same shapes, Recording.kt): solid, round
// at every corner, the two bars well apart.
interface Mark {
  size?: number;
  className?: string;
}

export const PlayMark = ({ size = 20, className }: Mark) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
    <path d="M5 5.2a2.6 2.6 0 0 1 3.9-2.25l11.8 6.8a2.6 2.6 0 0 1 0 4.5l-11.8 6.8A2.6 2.6 0 0 1 5 18.8z" />
  </svg>
);

export const PauseMark = ({ size = 20, className }: Mark) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
    <rect x="4.6" y="3.6" width="5.4" height="16.8" rx="1.9" />
    <rect x="14" y="3.6" width="5.4" height="16.8" rx="1.9" />
  </svg>
);

// Sound, then a jump to what comes after it.
export const SkipQuiet = ({ size = 20, className }: Mark) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
    <path d="M3 10v4M7 6.5v11M11.5 7l5 5-5 5M21 6.5v11" />
  </svg>
);
