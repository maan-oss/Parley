// Custom avatars: the pictures a person can make instead of a photo. Each is drawn on a canvas from a style and a colour
// set, so it is free and looks the same in every place that shows a profile photo. The colour sets are the app's own metal
// tones (app/globals.css), so an avatar belongs to the same family as the buttons and the looks. Every style moves: it is a
// picture of one moment of a loop, `p` from 0 up to 1, and the loop closes on itself, so it can be played over and over, or
// recorded as a short video (lib/record-loop.ts) that is kept as a moving profile photo.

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

const CREAM = "#f7f3ea";
const TAU = Math.PI * 2;

function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// The colour mixed toward `toward` (0 to 255 a channel) by `amount` (0 to 1).
function tint(hex: string, toward: number, amount: number): string {
  const [r, g, b] = rgb(hex);
  const mix = (c: number) => Math.round(c + (toward - c) * amount);
  return `rgb(${mix(r)} ${mix(g)} ${mix(b)})`;
}

function alpha(hex: string, a: number): string {
  const [r, g, b] = rgb(hex);
  return `rgb(${r} ${g} ${b} / ${a})`;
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

// Smooth in and out between 0 and 1, for a move that starts and ends softly.
function ease(x: number): number {
  const c = Math.min(1, Math.max(0, x));
  return c * c * (3 - 2 * c);
}

// The initials, centred, in the tone's text colour with a soft shadow so they read on every tone.
function letters(ctx: CanvasRenderingContext2D, S: number, text: string, color: string, font: string) {
  if (!text) return;
  ctx.save();
  ctx.font = `600 ${Math.round(S * 0.36)}px ${font}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "rgb(0 0 0 / 0.22)";
  ctx.shadowBlur = S * 0.03;
  ctx.shadowOffsetY = S * 0.012;
  ctx.fillStyle = color;
  ctx.fillText(text, S / 2, S * 0.53);
  ctx.restore();
}

// Metal: a polished disc with a vertical tone, a gloss across its top and a fine light rim. Once in each turn a band of light
// sweeps across it, then the disc rests, as light moves over a metal button.
function drawMetal(ctx: CanvasRenderingContext2D, S: number, t: AvatarTone, text: string, font: string, p: number) {
  ctx.fillStyle = linear(ctx, 0, 0, 0, S, [[0, t.top], [0.55, t.mid], [1, t.bottom]]);
  ctx.fillRect(0, 0, S, S);
  ctx.save();
  ctx.translate(S / 2, S * 0.2);
  ctx.scale(1.6, 1);
  ctx.fillStyle = radial(ctx, 0, 0, S * 0.4, [[0, "rgb(255 255 255 / 0.34)"], [1, "rgb(255 255 255 / 0)"]]);
  ctx.fillRect(-S * 0.4, -S * 0.4, S * 0.8, S * 0.8);
  ctx.restore();
  const sweep = 0.5;
  if (p < sweep) {
    const x = S * (-0.5 + 2 * ease(p / sweep));
    ctx.save();
    ctx.beginPath();
    ctx.arc(S / 2, S / 2, S / 2, 0, TAU);
    ctx.clip();
    ctx.translate(x, S / 2);
    ctx.rotate(0.38);
    ctx.fillStyle = linear(ctx, -S * 0.3, 0, S * 0.3, 0, [[0, "rgb(255 255 255 / 0)"], [0.5, "rgb(255 255 255 / 0.24)"], [1, "rgb(255 255 255 / 0)"]]);
    ctx.fillRect(-S * 0.3, -S, S * 0.6, S * 2);
    ctx.restore();
  }
  ctx.strokeStyle = "rgb(255 255 255 / 0.2)";
  ctx.lineWidth = S * 0.014;
  ctx.beginPath();
  ctx.arc(S / 2, S / 2, S * 0.49, 0, TAU);
  ctx.stroke();
  letters(ctx, S, text, t.text, font);
}

// Mesh: soft blooms of three tones on one base, the way a mesh gradient sits behind a sheet of glass. The blooms drift on
// slow orbits, each at its own pace, so the colour moves through the disc.
function drawMesh(ctx: CanvasRenderingContext2D, S: number, t: AvatarTone, text: string, font: string, p: number) {
  ctx.fillStyle = t.mid;
  ctx.fillRect(0, 0, S, S);
  const a = p * TAU;
  const blooms: [number, number, number, string][] = [
    [0.3 + 0.14 * Math.cos(a), 0.26 + 0.12 * Math.sin(a), 0.8, alpha(t.top, 0.95)],
    [0.7 + 0.14 * Math.cos(a + 2.2), 0.42 + 0.14 * Math.sin(a + 2.2), 0.72, alpha(t.bottom, 0.9)],
    [0.5 + 0.2 * Math.cos(2 * a + 1), 0.9 + 0.06 * Math.sin(2 * a), 0.84, alpha(tint(t.top, 255, 0.35), 0.75)],
  ];
  for (const [x, y, r, c] of blooms) {
    ctx.fillStyle = radial(ctx, x * S, y * S, r * S, [[0, c], [1, alpha(t.mid, 0)]]);
    ctx.fillRect(0, 0, S, S);
  }
  letters(ctx, S, text, "#ffffff", font);
}

// Sunrise: a sky lifting over a horizon, and a sun that rises out of it and sets again, with its glow breathing.
function drawSunrise(ctx: CanvasRenderingContext2D, S: number, t: AvatarTone, p: number) {
  const horizon = S * 0.64;
  ctx.fillStyle = linear(ctx, 0, 0, 0, S, [[0, tint(t.top, 255, 0.18)], [0.6, t.mid], [1, t.bottom]]);
  ctx.fillRect(0, 0, S, S);
  const rise = Math.cos(p * TAU);
  const cy = horizon + S * 0.13 * rise;
  const glow = 0.5 + 0.1 * Math.cos(p * TAU * 2);
  ctx.fillStyle = radial(ctx, S / 2, cy, S * 0.62, [[0, `rgb(255 236 200 / ${glow.toFixed(3)})`], [1, "rgb(255 236 200 / 0)"]]);
  ctx.fillRect(0, 0, S, S);
  ctx.fillStyle = radial(ctx, S / 2, cy, S * 0.19, [[0, "#fff8ec"], [0.7, "#ffe6bf"], [1, "#f9d59b"]]);
  ctx.beginPath();
  ctx.arc(S / 2, cy, S * 0.19, 0, TAU);
  ctx.fill();
  ctx.fillStyle = linear(ctx, 0, horizon, 0, S, [[0, alpha(t.bottom, 0.6)], [1, t.bottom]]);
  ctx.fillRect(0, horizon, S, S - horizon);
  ctx.fillStyle = `rgb(255 236 200 / ${(0.22 + 0.06 * rise).toFixed(3)})`;
  ctx.fillRect(S * 0.2, horizon, S * 0.6, S * 0.012);
}

// Arcs: three rings of unequal reach, like an activity ring. Each fills and empties at its own pace, and a bright dot
// travels the outer ring.
function drawArcs(ctx: CanvasRenderingContext2D, S: number, t: AvatarTone, p: number) {
  ctx.fillStyle = linear(ctx, 0, 0, 0, S, [[0, t.mid], [1, t.bottom]]);
  ctx.fillRect(0, 0, S, S);
  const a = p * TAU;
  const rings: [number, number, string, number][] = [
    [0.36, 0.84, tint(t.top, 255, 0.3), 0],
    [0.26, 0.62, "#fff8ec", 2.1],
    [0.16, 0.4, tint(t.top, 255, 0.6), 4.2],
  ];
  ctx.lineCap = "round";
  for (const [r, base, color, phase] of rings) {
    const sweep = base * (0.82 + 0.18 * Math.cos(a + phase));
    ctx.lineWidth = S * 0.06;
    ctx.strokeStyle = "rgb(255 255 255 / 0.1)";
    ctx.beginPath();
    ctx.arc(S / 2, S / 2, S * r, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.arc(S / 2, S / 2, S * r, -Math.PI / 2, -Math.PI / 2 + TAU * sweep);
    ctx.stroke();
  }
  const dot = -Math.PI / 2 + a;
  ctx.fillStyle = "rgb(255 248 236 / 0.95)";
  ctx.beginPath();
  ctx.arc(S / 2 + Math.cos(dot) * S * 0.36, S / 2 + Math.sin(dot) * S * 0.36, S * 0.028, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "#fff8ec";
  ctx.beginPath();
  ctx.arc(S / 2, S / 2, S * 0.045, 0, TAU);
  ctx.fill();
}

// Dots: a field of dots that are large at the centre and small at the edge, so the tone reads as a sphere. A wave of size
// runs out from the centre, once in each turn.
function drawDots(ctx: CanvasRenderingContext2D, S: number, t: AvatarTone, p: number) {
  ctx.fillStyle = linear(ctx, 0, 0, 0, S, [[0, t.top], [1, t.bottom]]);
  ctx.fillRect(0, 0, S, S);
  const n = 9;
  const step = S / n;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const x = (i + 0.5) * step;
      const y = (j + 0.5) * step;
      const d = Math.min(1, Math.hypot(x - S / 2, y - S / 2) / (S * 0.72));
      const wave = 0.5 + 0.5 * Math.sin(p * TAU - d * 6);
      const r = step * 0.42 * (1 - 0.72 * d) * (0.8 + 0.2 * wave);
      if (r < S * 0.012) continue;
      ctx.fillStyle = `rgb(255 255 255 / ${(0.9 * (1 - 0.75 * d) * (0.8 + 0.2 * wave)).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
    }
  }
}

// Figure: the head and shoulders, in cream, on a soft light that breathes with them.
function drawFigure(ctx: CanvasRenderingContext2D, S: number, t: AvatarTone, p: number) {
  const breath = Math.sin(p * TAU);
  ctx.fillStyle = radial(ctx, S * 0.5, S * 0.36, S * (0.8 + 0.03 * breath), [[0, tint(t.top, 255, 0.12)], [1, t.bottom]]);
  ctx.fillRect(0, 0, S, S);
  const lift = breath * S * 0.008;
  ctx.save();
  ctx.shadowColor = "rgb(0 0 0 / 0.2)";
  ctx.shadowBlur = S * 0.04;
  ctx.shadowOffsetY = S * 0.012;
  ctx.fillStyle = CREAM;
  ctx.beginPath();
  ctx.arc(S / 2, S * 0.38 + lift, S * 0.16, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(S / 2, S * 1.02 + lift * 0.5, S * 0.34, S * 0.29, 0, Math.PI, TAU);
  ctx.fill();
  ctx.restore();
}

// Draws one avatar into a square canvas context of `S` pixels, at moment `p` of its loop (0 up to 1). `text` is the person's
// initials; styles that take letters use it, the others leave it out. `font` is the app's text face, so the letters match.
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
export function avatarJpeg(style: AvatarStyle, tone: AvatarTone, text: string, font: string, S = 512): Promise<Blob | null> {
  const canvas = document.createElement("canvas");
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext("2d");
  if (!ctx) return Promise.resolve(null);
  drawAvatar(ctx, S, style, tone, text, font, 0.2);
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), "image/jpeg", 0.92));
}
