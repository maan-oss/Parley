// Writes the CSS for Parley Plus's app colours that are made from one colour each (the first five, and Ink, are drawn by hand in
// app/globals.css). Each gets the same parts as those: a metal (light and dark mode), the words on it, and the sent bubbles.
//
//   node scripts/plus-colours.mjs   (prints the block that goes between the markers in app/globals.css)
//
// The dots of the picker (lib/plus-colours.ts) show the colour itself; the metal here is built round it: lighter above, deeper
// below, as brushed metal catches the light. Words on it are white where white reads well enough on the middle of the metal,
// and a deep shade of the same colour where it doesn't (the yellows and the sand).

export const COLOURS = {
  ocean: "#2563eb",
  navy: "#22417a",
  lavender: "#8a6ee0",
  emerald: "#0f8a5f",
  olive: "#6b7428",
  lemon: "#f2cd1d",
  gold: "#d9a31c",
  sand: "#cdb08a",
  cocoa: "#7a4a2e",
  coral: "#ef6a50",
  crimson: "#d22f3c",
  wine: "#7d1f3d",
  graphite: "#4b5059",
};

function rgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function hsl(hex) {
  const [r, g, b] = rgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2, d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s: s * 100, l: l * 100 };
}
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
function toHex(h, s, l) {
  s = clamp(s, 0, 100) / 100;
  l = clamp(l, 0, 100) / 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return "#" + [f(0), f(8), f(4)].map((x) => Math.round(x * 255).toString(16).padStart(2, "0")).join("");
}
function lum(hex) {
  const c = rgb(hex).map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
const contrast = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

export function themeCss(id, hex) {
  const { h, s, l } = hsl(hex);
  const mid = hex;
  const top = toHex(h, s * 0.92, l + 11);
  const bottom = toHex(h, Math.min(100, s * 1.05), l - 12);
  const white = contrast("#ffffff", mid) >= 3.6;
  const text = white ? toHex(h, 40, 98) : toHex(h, 70, 12);
  const dTop = toHex(h, Math.min(s, 70) * 0.5, 96);
  const dMid = toHex(h, Math.min(s, 80) * 0.7, 85);
  const dBottom = toHex(h, Math.min(s, 85) * 0.75, 71);
  const dText = toHex(h, 60, 13);
  const bub = toHex(h, Math.min(s, 85) * 0.85, 81);
  const bubText = toHex(h, 65, 11);
  const dBub = toHex(h, Math.min(s, 85) * 0.85, 67);
  const dBubText = toHex(h, 65, 8);
  return [
    `[data-plus-theme="${id}"] { --metal-top: ${top}; --metal-mid: ${mid}; --metal-bottom: ${bottom}; --metal-text: ${text}; }`,
    `.dark [data-plus-theme="${id}"], :root.dark[data-plus-theme="${id}"] { --metal-top: ${dTop}; --metal-mid: ${dMid}; --metal-bottom: ${dBottom}; --metal-text: ${dText}; }`,
    `[data-plus-theme="${id}"] [data-chat-bubble] { --bubble-out: ${bub}; --bubble-out-text: ${bubText}; }`,
    `.dark [data-plus-theme="${id}"] [data-chat-bubble], :root.dark[data-plus-theme="${id}"] [data-chat-bubble] { --bubble-out: ${dBub}; --bubble-out-text: ${dBubText}; }`,
  ].join("\n");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(Object.entries(COLOURS).map(([id, hex]) => themeCss(id, hex)).join("\n"));
}
