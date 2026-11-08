// Custom avatars: the pictures a person can make instead of a photo. Each is drawn on a canvas from a style and a colour
// set, so it is free, needs no upload of anything but the finished picture, and looks the same in every place that shows a
// profile photo. The colour sets are the app's own metal tones (app/globals.css), so an avatar belongs to the same family as
// the buttons and the looks. Nothing here reads from stored data: a style or colour id is looked up in these tables.

export const AVATAR_STYLES = ["metal", "mesh", "sunrise", "arcs", "dots", "figure"] as const;
export type AvatarStyle = (typeof AVATAR_STYLES)[number];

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

function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// The colour mixed toward white (amount 0 to 1) or left as it is, for a light edge on a tone.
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

// A metal disc: a vertical tone, a gloss across its top third, and a fine light rim, as the app's metal buttons are.
function drawMetal(ctx: CanvasRenderingContext2D, S: number, t: AvatarTone, text: string, font: string) {
  ctx.fillStyle = linear(ctx, 0, 0, 0, S, [[0, t.top], [0.55, t.mid], [1, t.bottom]]);
  ctx.fillRect(0, 0, S, S);
  ctx.save();
  ctx.translate(S / 2, S * 0.2);
  ctx.scale(1.6, 1);
  ctx.fillStyle = radial(ctx, 0, 0, S * 0.4, [[0, "rgb(255 255 255 / 0.34)"], [1, "rgb(255 255 255 / 0)"]]);
  ctx.fillRect(-S * 0.4, -S * 0.4, S * 0.8, S * 0.8);
  ctx.restore();
  ctx.strokeStyle = "rgb(255 255 255 / 0.2)";
  ctx.lineWidth = S * 0.014;
  ctx.beginPath();
  ctx.arc(S / 2, S / 2, S * 0.49, 0, Math.PI * 2);
  ctx.stroke();
  letters(ctx, S, text, t.text, font);
}

// Soft blooms of three tones on one base, the way a mesh gradient sits behind a sheet of glass.
function drawMesh(ctx: CanvasRenderingContext2D, S: number, t: AvatarTone, text: string, font: string) {
  ctx.fillStyle = t.mid;
  ctx.fillRect(0, 0, S, S);
  const blooms: [number, number, number, string][] = [
    [0.22, 0.18, 0.78, alpha(t.top, 0.95)],
    [0.82, 0.36, 0.7, alpha(t.bottom, 0.9)],
    [0.48, 0.92, 0.82, alpha(tint(t.top, 255, 0.35), 0.75)],
  ];
  for (const [x, y, r, c] of blooms) {
    ctx.fillStyle = radial(ctx, x * S, y * S, r * S, [[0, c], [1, alpha(t.mid, 0)]]);
    ctx.fillRect(0, 0, S, S);
  }
  letters(ctx, S, text, "#ffffff", font);
}

// A sky lifting over a horizon, with the sun half risen. No letters: the picture is the mark.
function drawSunrise(ctx: CanvasRenderingContext2D, S: number, t: AvatarTone) {
  ctx.fillStyle = linear(ctx, 0, 0, 0, S, [[0, tint(t.top, 255, 0.18)], [0.6, t.mid], [1, t.bottom]]);
  ctx.fillRect(0, 0, S, S);
  const cy = S * 0.6;
  ctx.fillStyle = radial(ctx, S / 2, cy, S * 0.55, [[0, "rgb(255 236 200 / 0.55)"], [1, "rgb(255 236 200 / 0)"]]);
  ctx.fillRect(0, 0, S, S);
  ctx.fillStyle = radial(ctx, S / 2, cy, S * 0.22, [[0, "#fff8ec"], [0.7, "#ffe6bf"], [1, "#f9d59b"]]);
  ctx.beginPath();
  ctx.arc(S / 2, cy, S * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = linear(ctx, 0, cy, 0, S, [[0, alpha(t.bottom, 0.6)], [1, t.bottom]]);
  ctx.fillRect(0, cy, S, S - cy);
}

// Three rings of unequal reach, like an activity ring, over a dark tone.
function drawArcs(ctx: CanvasRenderingContext2D, S: number, t: AvatarTone) {
  ctx.fillStyle = linear(ctx, 0, 0, 0, S, [[0, t.mid], [1, t.bottom]]);
  ctx.fillRect(0, 0, S, S);
  const rings: [number, number, string][] = [
    [0.36, 0.84, tint(t.top, 255, 0.3)],
    [0.26, 0.62, "#fff8ec"],
    [0.16, 0.4, tint(t.top, 255, 0.6)],
  ];
  ctx.lineCap = "round";
  for (const [r, sweep, color] of rings) {
    ctx.lineWidth = S * 0.06;
    ctx.strokeStyle = "rgb(255 255 255 / 0.1)";
    ctx.beginPath();
    ctx.arc(S / 2, S / 2, S * r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.arc(S / 2, S / 2, S * r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * sweep);
    ctx.stroke();
  }
  ctx.fillStyle = "#fff8ec";
  ctx.beginPath();
  ctx.arc(S / 2, S / 2, S * 0.045, 0, Math.PI * 2);
  ctx.fill();
}

// A field of dots that are large at the centre and small at the edge, so the tone reads as a sphere.
function drawDots(ctx: CanvasRenderingContext2D, S: number, t: AvatarTone) {
  ctx.fillStyle = linear(ctx, 0, 0, 0, S, [[0, t.top], [1, t.bottom]]);
  ctx.fillRect(0, 0, S, S);
  const n = 9;
  const step = S / n;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const x = (i + 0.5) * step;
      const y = (j + 0.5) * step;
      const d = Math.hypot(x - S / 2, y - S / 2) / (S * 0.72);
      const r = step * 0.42 * (1 - 0.72 * Math.min(1, d));
      if (r < S * 0.012) continue;
      ctx.fillStyle = `rgb(255 255 255 / ${(0.9 * (1 - 0.75 * Math.min(1, d))).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// A soft light behind a plain figure: the head and shoulders, in cream.
function drawFigure(ctx: CanvasRenderingContext2D, S: number, t: AvatarTone) {
  ctx.fillStyle = radial(ctx, S * 0.5, S * 0.36, S * 0.8, [[0, tint(t.top, 255, 0.12)], [1, t.bottom]]);
  ctx.fillRect(0, 0, S, S);
  ctx.save();
  ctx.shadowColor = "rgb(0 0 0 / 0.2)";
  ctx.shadowBlur = S * 0.04;
  ctx.shadowOffsetY = S * 0.012;
  ctx.fillStyle = CREAM;
  ctx.beginPath();
  ctx.arc(S / 2, S * 0.38, S * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(S / 2, S * 1.02, S * 0.34, S * 0.29, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Draws one avatar into a square canvas context of `S` pixels. `text` is the person's initials; styles that take letters
// use it, the others leave it out. `font` is the app's text face, so the letters match the rest of the app.
export function drawAvatar(ctx: CanvasRenderingContext2D, S: number, style: AvatarStyle, tone: AvatarTone, text: string, font: string) {
  ctx.clearRect(0, 0, S, S);
  switch (style) {
    case "metal":
      return drawMetal(ctx, S, tone, text, font);
    case "mesh":
      return drawMesh(ctx, S, tone, text, font);
    case "sunrise":
      return drawSunrise(ctx, S, tone);
    case "arcs":
      return drawArcs(ctx, S, tone);
    case "dots":
      return drawDots(ctx, S, tone);
    case "figure":
      return drawFigure(ctx, S, tone);
  }
}

// The finished picture: a square JPEG, as the photo cropper saves one. 512 px is the size profile photos are kept at.
export function avatarJpeg(style: AvatarStyle, tone: AvatarTone, text: string, font: string, S = 512): string | null {
  const canvas = document.createElement("canvas");
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  drawAvatar(ctx, S, style, tone, text, font);
  return canvas.toDataURL("image/jpeg", 0.92);
}
