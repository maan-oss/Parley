// The light on a call's dark stage, in the other person's (or the group's) colour. Kept in a file of its own so the
// small call surfaces (the picture-in-picture window, the ring) can use it without loading the whole call screen.

// A small call stage, for the call bar's picture and a call link's lobby: the warm dark of the call screen with the
// person's colour lit behind them, as on the voice stage.
export function callBackdrop(hue: number) {
  return `radial-gradient(80% 72% at 50% 42%, hsl(${hue} 50% 44% / 0.55) 0%, hsl(${hue} 45% 28% / 0.24) 58%, transparent 92%), var(--call-stage)`;
}

// The voice stage's light: a soft glow in the other person's colour behind their picture, and a faint wash of it from the
// top, on the warm dark stage. The call feels like theirs without the colour taking over.
export function callGlow(hue: number) {
  return `radial-gradient(50% 38% at 50% 47%, hsl(${hue} 50% 45% / 0.3) 0%, hsl(${hue} 45% 30% / 0.12) 55%, transparent 78%), radial-gradient(120% 60% at 50% -12%, hsl(${hue} 35% 35% / 0.18) 0%, transparent 62%)`;
}
