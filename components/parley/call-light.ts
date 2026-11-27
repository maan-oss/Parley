// The light on a call's dark stage, in the other person's (or the group's) colour. Kept in a file of its own so the
// small call surfaces (the picture-in-picture window, the ring) can use it without loading the whole call screen.

// A small call stage, for the call bar's picture and a call link's lobby: the warm dark of the call screen with the
// person's colour lit behind them, as on the voice stage.
export function callBackdrop(hue: number) {
  return `radial-gradient(80% 72% at 50% 42%, hsl(${hue} 50% 44% / 0.55) 0%, hsl(${hue} 45% 28% / 0.24) 58%, transparent 92%), var(--call-stage)`;
}

// A fine grain over the light, too faint to see as grain: a long, dark gradient on most screens shows steps (bands of
// colour) where its shades run out, and the grain breaks them up. A tile of its own size, repeated.
const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .045 0'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23g)'/%3E%3C/svg%3E")`;

// The voice stage's light: a soft round glow in the other person's colour behind their picture, as wide as the screen's
// shorter side allows (round on a wide window too, not a band across it), easing out over many steps so it has no edge;
// a faint wash of it from the top; and the grain over both. The call feels like theirs without the colour taking over.
export function callGlow(hue: number) {
  return [
    GRAIN,
    `radial-gradient(circle min(72vmin, 600px) at 50% 46%, hsl(${hue} 62% 56% / 0.36) 0%, hsl(${hue} 60% 50% / 0.27) 14%, hsl(${hue} 56% 44% / 0.18) 30%, hsl(${hue} 52% 38% / 0.1) 50%, hsl(${hue} 48% 34% / 0.04) 72%, transparent 100%)`,
    `radial-gradient(150% 62% at 50% -14%, hsl(${hue} 42% 40% / 0.17) 0%, hsl(${hue} 40% 34% / 0.07) 38%, transparent 66%)`,
  ].join(", ");
}
