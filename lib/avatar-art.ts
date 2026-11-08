// Custom avatars: the pictures a person can make instead of a photo. Each style is a piece of artwork (public/avatar-art), drawn on
// a canvas with a small motion of its own, so it looks the same in every place that shows a profile photo. The colour sets are
// the app's own metal tones (app/globals.css). Every style moves, each in its own way: it is one moment of a loop, `p` from 0 up
// to 1, and every motion closes on itself, so it can be played over and over or recorded as a short video (lib/record-loop.ts).

export const AVATAR_STYLES = ["metal", "mesh", "sunrise", "arcs", "dots", "figure"] as const;
export type AvatarStyle = (typeof AVATAR_STYLES)[number];

// One turn of every style's motion, in seconds. The recorded moving photo is one turn, so it joins up with itself.
export const AVATAR_LOOP_SECONDS = 3;

export interface AvatarTone {
  id: string;
  top: string;
  mid: string;
  bottom: string;
  text: string;
}

export const AVATAR_TONES: AvatarTone[] = [
  { id: "dawn", top: "#4a4742", mid: "#34322d", bottom: "#1f1d1a", text: "#f7f4ee" },
  { id: "tide", top: "#3a8a92", mid: "#22616a", bottom: "#163f46", text: "#effcfc" },
  { id: "ember", top: "#b5532f", mid: "#8a3a1f", bottom: "#5e2412", text: "#fff4ee" },
  { id: "fern", top: "#5c7f45", mid: "#41602f", bottom: "#2b4220", text: "#f5faef" },
  { id: "dusk", top: "#6a57a6", mid: "#4a3b7d", bottom: "#32275a", text: "#f5f2ff" },
  { id: "rose", top: "#a4487a", mid: "#76305a", bottom: "#521f40", text: "#fff2f8" },
];

const TAU = Math.PI * 2;

// How much of the tone is laid over each picture. The colour takes the tone's hue and the artwork keeps its light, so a
// sunrise stays a sunrise on every tone and a steel stays steel.
const TINT: Record<AvatarStyle, number> = { metal: 0.4, mesh: 0.5, sunrise: 0.22, arcs: 0.22, dots: 0.3, figure: 0.3 };

// The artwork, one picture per style, loaded once. A picture that doesn't load leaves its style on the plain tone colour.
const art = new Map<AvatarStyle, HTMLImageElement>();
let loading: Promise<void> | null = null;

export function loadAvatarArt(): Promise<void> {
  loading ??= Promise.all(
    AVATAR_STYLES.map(
      (style) =>
        new Promise<void>((done) => {
          const img = new Image();
          img.onload = () => {
            art.set(style, img);
            done();
          };
          img.onerror = () => done();
          img.src = `/avatar-art/${style}.jpg`;
        }),
    ),
  ).then(() => undefined);
  return loading;
}

// Smooth in and out between 0 and 1, for a move that starts and ends softly.
function ease(x: number): number {
  const c = Math.min(1, Math.max(0, x));
  return c * c * (3 - 2 * c);
}

function linear(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, stops: [number, string][]) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, c] of stops) g.addColorStop(at, c);
  return g;
}

function radial(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, stops: [number, string][]) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  for (const [at, c] of stops) g.addColorStop(at, c);
  return g;
}

// The picture for a style, drawn to fill the square at `scale` and moved by (dx, dy), then the tone laid over it. Without the
// artwork (not loaded yet, or offline) it is the tone's own gradient, so the picture is never empty.
function picture(ctx: CanvasRenderingContext2D, S: number, style: AvatarStyle, t: AvatarTone, scale = 1, dx = 0, dy = 0) {
  const img = art.get(style);
  ctx.save();
  if (!img) {
    ctx.fillStyle = linear(ctx, 0, 0, 0, S, [[0, t.top], [0.5, t.mid], [1, t.bottom]]);
    ctx.fillRect(0, 0, S, S);
    ctx.restore();
    return;
  }
  ctx.translate(S / 2 + dx, S / 2 + dy);
  ctx.scale(scale, scale);
  ctx.drawImage(img, -S / 2, -S / 2, S, S);
  ctx.restore();
  ctx.save();
  ctx.globalCompositeOperation = "color";
  ctx.globalAlpha = TINT[style];
  ctx.fillStyle = t.mid;
  ctx.fillRect(0, 0, S, S);
  ctx.restore();
}

// A soft band of light crossing the picture at angle `tilt`, centred at x, and lit at `peak`.
function glint(ctx: CanvasRenderingContext2D, S: number, x: number, tilt: number, peak: number) {
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.translate(x, S / 2);
  ctx.rotate(tilt);
  ctx.fillStyle = linear(ctx, -S * 0.14, 0, S * 0.14, 0, [[0, "rgb(255 255 255 / 0)"], [0.5, `rgb(255 255 255 / ${peak})`], [1, "rgb(255 255 255 / 0)"]]);
  ctx.fillRect(-S * 0.14, -S, S * 0.28, S * 2);
  ctx.restore();
}

// The initials, centred, in the tone's text colour with a soft shadow so they read on every tone.
function letters(ctx: CanvasRenderingContext2D, S: number, text: string, color: string, font: string) {
  if (!text) return;
  ctx.save();
  ctx.font = `600 ${Math.round(S * 0.36)}px ${font}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "rgb(0 0 0 / 0.25)";
  ctx.shadowBlur = S * 0.02;
  ctx.shadowOffsetY = S * 0.008;
  ctx.fillStyle = color;
  ctx.fillText(text, S / 2, S * 0.53);
  ctx.restore();
}

// Metal: the steel moves under the light. One glint crosses it in each turn and rests off the edge, and a fine rim catches it.
function drawMetal(ctx: CanvasRenderingContext2D, S: number, t: AvatarTone, text: string, font: string, p: number) {
  picture(ctx, S, "metal", t);
  const hold = 0.55;
  if (p < hold) glint(ctx, S, S * (-0.7 + 2.0 * ease(p / hold)), -0.5, 0.3);
  ctx.strokeStyle = "rgb(255 255 255 / 0.18)";
  ctx.lineWidth = S * 0.012;
  ctx.beginPath();
  ctx.arc(S / 2, S / 2, S * 0.493, 0, TAU);
  ctx.stroke();
  letters(ctx, S, text, t.text, font);
}

// Mesh: the colour fields drift through the picture on slow, different orbits, like light moving through frosted glass.
function drawMesh(ctx: CanvasRenderingContext2D, S: number, t: AvatarTone, text: string, font: string, p: number) {
  const a = p * TAU;
  picture(ctx, S, "mesh", t, 1.08, S * 0.03 * Math.cos(a), S * 0.03 * Math.sin(2 * a));
  letters(ctx, S, text, t.text, font);
}

// Sunrise: the sun breathes on the horizon, and the light on the water shimmers in rows that move out of step with each other.
function drawSunrise(ctx: CanvasRenderingContext2D, S: number, t: AvatarTone, p: number) {
  const a = p * TAU;
  picture(ctx, S, "sunrise", t, 1.03, 0, S * 0.008 * Math.sin(a));
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const glow = 0.16 + 0.08 * Math.sin(a);
  ctx.fillStyle = radial(ctx, S / 2, S * 0.42, S * 0.42, [[0, `rgb(255 214 160 / ${glow.toFixed(3)})`], [1, "rgb(255 214 160 / 0)"]]);
  ctx.fillRect(0, 0, S, S);
  for (let k = 0; k < 5; k++) {
    const w = S * (0.36 - k * 0.05);
    const alpha = (0.12 - k * 0.012) * (0.6 + 0.4 * Math.sin(a + k * 0.9));
    ctx.fillStyle = `rgb(255 232 196 / ${alpha.toFixed(3)})`;
    ctx.fillRect(S / 2 - w / 2, S * (0.7 + k * 0.05), w, S * 0.012);
  }
  ctx.restore();
}

// Arcs: a light sweep turns once round the rings, the way the rings of an activity ring catch the light as they fill.
function drawArcs(ctx: CanvasRenderingContext2D, S: number, t: AvatarTone, p: number) {
  const a = p * TAU;
  picture(ctx, S, "arcs", t, 1.02);
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const sweep = ctx.createConicGradient(a, S / 2, S / 2);
  sweep.addColorStop(0, "rgb(255 255 255 / 0)");
  sweep.addColorStop(0.46, "rgb(255 255 255 / 0)");
  sweep.addColorStop(0.5, "rgb(255 255 255 / 0.2)");
  sweep.addColorStop(0.56, "rgb(255 255 255 / 0)");
  sweep.addColorStop(1, "rgb(255 255 255 / 0)");
  ctx.fillStyle = sweep;
  ctx.fillRect(0, 0, S, S);
  ctx.restore();
}

// Dots: a ring of light leaves the centre of the halftone sphere once in each turn and fades as it goes out to the edge.
function drawDots(ctx: CanvasRenderingContext2D, S: number, t: AvatarTone, p: number) {
  picture(ctx, S, "dots", t, 1.02 + 0.012 * Math.sin(p * TAU));
  const r = S * (0.08 + 0.66 * p);
  const fade = Math.sin(Math.PI * p);
  const R = r * 1.12;
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.fillStyle = radial(ctx, S / 2, S / 2, R, [
    [0, "rgb(255 230 190 / 0)"],
    [0.82, "rgb(255 230 190 / 0)"],
    [r / R, `rgb(255 230 190 / ${(0.3 * fade).toFixed(3)})`],
    [1, "rgb(255 230 190 / 0)"],
  ]);
  ctx.fillRect(0, 0, S, S);
  ctx.restore();
}

// Figure: the marble turns a little in the light and breathes, and the light crosses it once in each turn.
function drawFigure(ctx: CanvasRenderingContext2D, S: number, t: AvatarTone, p: number) {
  const a = p * TAU;
  picture(ctx, S, "figure", t, 1.02 + 0.012 * Math.sin(a), 0, S * 0.004 * Math.sin(a));
  const hold = 0.6;
  if (p < hold) glint(ctx, S, S * (-0.6 + 1.9 * ease(p / hold)), 0.12, 0.2);
}

// Draws one avatar into a square canvas context of `S` pixels, at moment `p` of its loop (0 up to 1). `text` is the person's
// initials; styles that take letters use it, the others leave it out. `font` is the app's text face, so the letters match.
// The artwork must be loaded first (loadAvatarArt); until then the picture is the tone's plain gradient.
export function drawAvatar(ctx: CanvasRenderingContext2D, S: number, style: AvatarStyle, tone: AvatarTone, text: string, font: string, p = 0.2) {
  const at = ((p % 1) + 1) % 1;
  ctx.clearRect(0, 0, S, S);
  switch (style) {
    case "metal":
      return drawMetal(ctx, S, tone, text, font, at);
    case "mesh":
      return drawMesh(ctx, S, tone, text, font, at);
    case "sunrise":
      return drawSunrise(ctx, S, tone, at);
    case "arcs":
      return drawArcs(ctx, S, tone, at);
    case "dots":
      return drawDots(ctx, S, tone, at);
    case "figure":
      return drawFigure(ctx, S, tone, at);
  }
}

// The picture as one still JPEG: a square, as the photo cropper saves one. 512 px is the size profile photos are kept at.
// Used where a clip can't be recorded, so the avatar still goes on the profile.
export async function avatarJpeg(style: AvatarStyle, tone: AvatarTone, text: string, font: string, S = 512): Promise<Blob | null> {
  await loadAvatarArt();
  const canvas = document.createElement("canvas");
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  drawAvatar(ctx, S, style, tone, text, font, 0.2);
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), "image/jpeg", 0.92));
}
