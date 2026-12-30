// What is drawn on a gift's card, as one short text: lines parted by ";", each its colour and thickness and then its points, on a card 1000
// across and 1400 down. "c:w:x,y,dx,dy,…" in base 36, the first point as it is and the rest as steps from the one before ("z" in front of one
// that goes back). The app writes and reads the same (LetterArt.kt).
export const INKS = ["#2b2621", "#7c1f29", "#b5553c", "#b08a4a", "#1f4636", "#22335e", "#5b3a57", "#c98f97"] as const;
export const CARD_W = 1000;
export const CARD_H = 1400;
export interface Line {
  c: number;
  w: number;
  p: [number, number][];
}
const step = (n: number) => (n < 0 ? `z${(-n).toString(36)}` : n.toString(36));
const back = (s: string) => (s.startsWith("z") && s.length > 1 ? -parseInt(s.slice(1), 36) : parseInt(s, 36));

export function drawingText(lines: readonly Line[]): string {
  return lines
    .filter((l) => l.p.length)
    .map((l) => {
      let [x, y] = [0, 0];
      const out = l.p.map(([a, b]) => { const [p, q] = [Math.round(a), Math.round(b)]; const s = `${step(p - x)},${step(q - y)}`; [x, y] = [p, q]; return s; });
      return `${l.c}:${l.w}:${out.join(",")}`;
    })
    .join(";");
}
export function drawingLines(text: string | undefined): Line[] {
  if (!text) return [];
  return text.split(";").flatMap((s) => {
    const [c, w, rest] = s.split(":");
    const n = (rest ?? "").split(",").map(back);
    if (n.some((v) => !Number.isFinite(v)) || n.length < 2) return [];
    const p: [number, number][] = [];
    let [x, y] = [0, 0];
    for (let i = 0; i + 1 < n.length; i += 2) p.push([(x += n[i]), (y += n[i + 1])]);
    return [{ c: Math.min(INKS.length - 1, Math.max(0, Number(c) || 0)), w: Math.min(60, Math.max(4, Number(w) || 12)), p }];
  });
}
// A line's own path, soft through its points.
export function linePath(p: readonly (readonly [number, number])[]): string {
  if (p.length === 1) return `M${p[0][0]} ${p[0][1]}h0.1`;
  let d = `M${p[0][0]} ${p[0][1]}`;
  for (let i = 1; i < p.length - 1; i++) d += `Q${p[i][0]} ${p[i][1]} ${(p[i][0] + p[i + 1][0]) / 2} ${(p[i][1] + p[i + 1][1]) / 2}`;
  return `${d}L${p[p.length - 1][0]} ${p[p.length - 1][1]}`;
}
// Fewer points where the line hardly bends, so a drawing stays small.
export function thin(p: readonly [number, number][], near = 3.2): [number, number][] {
  if (p.length < 3) return [...p];
  const [a, b] = [p[0], p[p.length - 1]];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  let far = 0;
  let at = 0;
  for (let i = 1; i < p.length - 1; i++) { const d = Math.abs((b[0] - a[0]) * (a[1] - p[i][1]) - (a[0] - p[i][0]) * (b[1] - a[1])) / len; if (d > far) [far, at] = [d, i]; }
  return far > near ? [...thin(p.slice(0, at + 1), near).slice(0, -1), ...thin(p.slice(at), near)] : [a, b];
}
