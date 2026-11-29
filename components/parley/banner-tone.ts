// The colour of a banner with no picture, kept apart from the photo editor so a chat can draw it without loading that.

// A banner with no picture: the person's own colour as light falls across a wall, brighter at one corner, deeper at the other,
// with a neighbouring hue drifting in from the far side, over a fine grain so it reads as a surface rather than a flat fill.
export function bannerTone(hue: number): string {
  const tone = (h: number, light: string, sat = "var(--tone-sat)") => `hsl(${(h + 360) % 360} ${sat} ${light})`;
  return [
    BANNER_GRAIN,
    `radial-gradient(90% 140% at 8% 0%, ${tone(hue - 12, "calc(var(--tone-hi) + 2%)", "calc(var(--tone-sat) + 8%)")} 0%, transparent 62%)`,
    `radial-gradient(80% 130% at 100% 100%, ${tone(hue + 30, "var(--tone-lo)", "calc(var(--tone-sat) + 14%)")} 0%, transparent 70%)`,
    `linear-gradient(120deg, ${tone(hue, "var(--tone-hi)")}, ${tone(hue, "var(--tone-lo)", "calc(var(--tone-sat) - 5%)")})`,
  ].join(", ");
}
const BANNER_GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.09 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E") 0 0 / 160px 160px`;
