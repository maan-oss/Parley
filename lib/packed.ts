// Circles set close together around the middle, wider than they are tall: the biggest first, each next one in the nearest place it
// fits (ui/money/Bubbles.kt is the app's). `radii` biggest first; the answer is each one's centre from the middle of a w × h box, and
// how much they were all made smaller to fit it.
export function packed(radii: readonly number[], w: number, h: number, gap = 9): { at: { x: number; y: number }[]; scale: number } {
  const at: { x: number; y: number }[] = [];
  const far = (x: number, y: number) => x * x + y * y * 3.2;
  const fits = (x: number, y: number, r: number) => at.every((p, i) => Math.hypot(p.x - x, p.y - y) >= r + radii[i] + gap - 0.01);
  radii.forEach((r, k) => {
    if (k === 0) return void at.push({ x: 0, y: 0 });
    let best: { x: number; y: number } | null = null;
    const look = (x: number, y: number) => {
      if (fits(x, y, r) && (!best || far(x, y) < far(best.x, best.y) - 0.01)) best = { x, y };
    };
    at.forEach((p, i) => {
      const d = r + radii[i] + gap;
      for (let q = 0; q < 24; q++) look(p.x + d * Math.cos((q * Math.PI) / 12 + k), p.y + d * Math.sin((q * Math.PI) / 12 + k));
      // Resting against two at once.
      for (let j = 0; j < i; j++) {
        const o = at[j];
        const e = r + radii[j] + gap;
        const c = Math.hypot(o.x - p.x, o.y - p.y);
        if (c > d + e || c < Math.abs(d - e) || c === 0) continue;
        const a = (d * d - e * e + c * c) / (2 * c);
        const t = Math.sqrt(Math.max(0, d * d - a * a));
        const ux = (o.x - p.x) / c;
        const uy = (o.y - p.y) / c;
        look(p.x + a * ux - t * uy, p.y + a * uy + t * ux);
        look(p.x + a * ux + t * uy, p.y + a * uy - t * ux);
      }
    });
    at.push(best ?? { x: 0, y: 0 });
  });
  const edge = (f: (p: { x: number; y: number }, r: number) => number) => at.map((p, i) => f(p, radii[i]));
  const left = Math.min(...edge((p, r) => p.x - r));
  const right = Math.max(...edge((p, r) => p.x + r));
  const top = Math.min(...edge((p, r) => p.y - r));
  const bottom = Math.max(...edge((p, r) => p.y + r));
  const scale = Math.min(1, w / (right - left), h / (bottom - top));
  return { at: at.map((p) => ({ x: (p.x - (left + right) / 2) * scale, y: (p.y - (top + bottom) / 2) * scale })), scale };
}
