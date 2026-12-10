// The CSS for a colour of the person's own ("c-rrggbb"): its metal, light and dark, and its sent bubbles, worked out from its hue,
// strength and lightness so it reads as one of the sets (the metal deep enough for white words on it in light mode, pale
// enough for dark words in dark mode). Written into one style element the page keeps; only digits ever reach it.
function hsl(hex: string): { h: number; s: number; l: number } {
  const n = parseInt(hex, 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: Math.round((h * 60 + 360) % 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
const tone = (h: number, s: number, l: number) => `hsl(${h} ${Math.round(clamp(s, 0, 100))}% ${Math.round(clamp(l, 0, 100))}%)`;
export function customThemeCss(id: string): string {
  const { h, s, l } = hsl(id.slice(2));
  const mid = clamp(l, 22, 46);
  return [
    `[data-plus-theme="custom"] { --metal-top: ${tone(h, s * 0.85, mid + 13)}; --metal-mid: ${tone(h, s, mid)}; --metal-bottom: ${tone(h, s, mid - 13)}; --metal-text: #fff; }`,
    `.dark [data-plus-theme="custom"], :root.dark[data-plus-theme="custom"] { --metal-top: ${tone(h, Math.min(s, 70) * 0.5, 96)}; --metal-mid: ${tone(h, Math.min(s, 75) * 0.65, 86)}; --metal-bottom: ${tone(h, Math.min(s, 80) * 0.7, 72)}; --metal-text: ${tone(h, 55, 13)}; }`,
    `[data-plus-theme="custom"] [data-chat-bubble] { --bubble-out: ${tone(h, Math.min(s, 80) * 0.8, 80)}; --bubble-out-text: ${tone(h, 60, 11)}; }`,
    `.dark [data-plus-theme="custom"] [data-chat-bubble], :root.dark [data-plus-theme="custom"] [data-chat-bubble], :root.dark[data-plus-theme="custom"] [data-chat-bubble] { --bubble-out: ${tone(h, Math.min(s, 80) * 0.8, 66)}; --bubble-out-text: ${tone(h, 60, 8)}; }`,
  ].join("\n");
}
