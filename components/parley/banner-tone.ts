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

// A poster in the person's colour, deep enough for white words on it: their hue from light to a richer neighbour, with a soft
// light in the top corner, for a card with words on it (the first hello in a chat, a bumped contact).
export function posterTone(hue: number): string {
  const h = (x: number) => (x + 360) % 360;
  return [
    "radial-gradient(120% 80% at 20% 0%, rgb(255 255 255 / 0.28), transparent 60%)",
    // A step round the wheel from their picture's own colour and quieter than it, so the picture stands out on it, as a
    // contact's photo does on its poster.
    `linear-gradient(165deg, hsl(${h(hue + 24)} var(--poster-sat) var(--poster-hi)), hsl(${h(hue + 48)} calc(var(--poster-sat) + 6%) var(--poster-lo)))`,
  ].join(", ");
}
