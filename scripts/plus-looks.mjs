// Writes the complete looks' colours (lib/billing-rules.ts, PLUS_LOOKS) into app/globals.css, between the plus-looks markers,
// and the browser bar's colour for each into lib/plus-look-bars.ts. Run it after changing a look below: node scripts/plus-looks.mjs
//
// A look tints every surface of the app (the page, cards, bars, sheets, fields, the glass) towards one hue, in light and at
// night, so the whole app wears it, not only its buttons. Each surface keeps the lightness Parley's own cream gives it, so
// text keeps the same contrast; only the hue and a little colour change. Its sent bubbles get a sheen of two colours laid over
// the chat's own sent colour, so a chat with a colour of its own keeps it. "classic" is Parley's own, for the previews of the
// looks drawn inside a page that wears another.
import fs from "node:fs";

const LOOKS = {
  // hue (OKLCH degrees), how much colour the surfaces take, the sheen's two colours light and dark, the incoming bubble at night
  dawn: { hue: 52, chroma: 0.9, sheen: ["#ffd9b0", "#ffb8cc"], sheenDark: ["#ffbf8f", "#ff9fbd"] },
  tide: { hue: 205, chroma: 1, sheen: ["#a6f2e8", "#86bfff"], sheenDark: ["#6fe6dc", "#5fa8ff"] },
  ember: { hue: 34, chroma: 1.25, sheen: ["#ffc685", "#ff8c6b"], sheenDark: ["#ffb061", "#ff7a57"] },
  fern: { hue: 138, chroma: 0.95, sheen: ["#dcf3ad", "#92d8b4"], sheenDark: ["#c6ea85", "#6fcf9e"] },
  dusk: { hue: 288, chroma: 1.05, sheen: ["#d2c2ff", "#93abff"], sheenDark: ["#b9a3ff", "#7f99ff"] },
  rose: { hue: 352, chroma: 1, sheen: ["#ffcbe2", "#f59fc9"], sheenDark: ["#ffadd2", "#ee84b9"] },
};

// OKLCH to sRGB hex.
function hex(L, C, h, alpha) {
  const a = C * Math.cos((h * Math.PI) / 180);
  const b = C * Math.sin((h * Math.PI) / 180);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3;
  const m = m_ ** 3;
  const s = s_ ** 3;
  const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  const g = rgb.map((x) => {
    const v = x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
    return Math.round(Math.max(0, Math.min(1, v)) * 255);
  });
  if (alpha !== undefined) return `rgb(${g[0]} ${g[1]} ${g[2]} / ${alpha})`;
  return `#${g.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

function light({ hue: h, chroma: k }) {
  const c = (x) => x * k;
  const ink = hex(0.235, c(0.03), h);
  return {
    "--background": hex(0.955, c(0.03), h),
    "--foreground": ink,
    "--card": hex(0.978, c(0.016), h),
    "--card-foreground": ink,
    "--popover": hex(0.978, c(0.016), h),
    "--popover-foreground": ink,
    "--primary": ink,
    "--primary-foreground": hex(0.955, c(0.03), h),
    "--secondary": hex(0.925, c(0.036), h),
    "--secondary-foreground": ink,
    "--muted": hex(0.922, c(0.038), h),
    "--muted-foreground": hex(0.5, c(0.045), h),
    "--accent": hex(0.922, c(0.038), h),
    "--accent-foreground": ink,
    "--border": hex(0.878, c(0.042), h),
    "--input": hex(0.845, c(0.048), h),
    "--ring": hex(0.6, c(0.06), h),
    "--sidebar": hex(0.932, c(0.038), h),
    "--sidebar-foreground": ink,
    "--sidebar-accent": hex(0.885, c(0.048), h),
    "--sidebar-accent-foreground": ink,
    "--sidebar-border": hex(0.878, c(0.042), h),
    "--sheen": hex(0.992, c(0.01), h),
    "--glass": hex(0.978, c(0.018), h, 0.7),
    "--field": hex(0.972, c(0.02), h),
    "--glass-line": hex(0.3, c(0.05), h, 0.1),
    "--glass-shadow": hex(0.3, c(0.07), h, 0.22),
    "--chrome-fill": hex(0.978, c(0.016), h),
    "--surface": hex(0.978, c(0.016), h),
    // The glass drawn solid (sheets, a page's cards, power saving: app/globals.css), from the look's card colour.
    ...solids(hex(0.978, c(0.016), h), hex(0.978, c(0.016), h), 0.7, 0.88, "65%", "88%"),
  };
}

// The solid glass colours the app works out from the glass over the page and over a sheet, with the look's glass in place
// of the cream (or the warm dark) they are written with.
function solids(glass, strong, a, b, shade, sheet) {
  const pct = (x) => `${Math.round(x * 100)}%`;
  return {
    "--glass-strong": withAlpha(strong, b),
    "--sheet-solid": `color-mix(in srgb, ${strong} ${sheet}, color-mix(in srgb, var(--background) ${shade}, black))`,
    "--sheet-glass": `color-mix(in srgb, ${glass} ${pct(a)}, var(--sheet-solid))`,
    "--sheet-glass-strong": `color-mix(in srgb, ${strong} ${pct(b)}, var(--sheet-solid))`,
    "--page-glass": `color-mix(in srgb, ${glass} ${pct(a)}, var(--background))`,
    "--page-glass-strong": `color-mix(in srgb, ${strong} ${pct(b)}, var(--background))`,
  };
}

function withAlpha(hexColour, a) {
  const n = parseInt(hexColour.slice(1), 16);
  return `rgb(${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255} / ${a})`;
}

function dark({ hue: h, chroma: k }) {
  const c = (x) => x * k;
  const ivory = hex(0.945, c(0.016), h);
  return {
    "--background": hex(0.168, c(0.03), h),
    "--foreground": ivory,
    "--card": hex(0.2, c(0.032), h),
    "--card-foreground": ivory,
    "--popover": hex(0.232, c(0.034), h),
    "--popover-foreground": ivory,
    "--secondary": hex(0.255, c(0.036), h),
    "--secondary-foreground": ivory,
    "--muted": hex(0.245, c(0.034), h),
    "--muted-foreground": hex(0.73, c(0.032), h),
    "--accent": hex(0.255, c(0.036), h),
    "--accent-foreground": ivory,
    "--border": hex(0.3, c(0.034), h),
    "--input": hex(0.34, c(0.038), h),
    "--ring": hex(0.66, c(0.05), h),
    "--sidebar": hex(0.19, c(0.03), h),
    "--sidebar-foreground": ivory,
    "--sidebar-accent": hex(0.255, c(0.036), h),
    "--sidebar-accent-foreground": ivory,
    "--sidebar-border": hex(0.27, c(0.032), h),
    "--sheen": hex(0.2, c(0.03), h),
    "--glass": hex(0.25, c(0.034), h, 0.72),
    "--field": hex(0.215, c(0.03), h),
    "--glass-line": hex(0.94, c(0.02), h, 0.09),
    "--glass-edge": hex(0.97, c(0.02), h, 0.07),
    "--chrome-fill": hex(0.22, c(0.032), h),
    "--surface": hex(0.232, c(0.034), h),
    ...solids(hex(0.25, c(0.034), h), hex(0.235, c(0.034), h), 0.72, 0.9, "45%", "90%"),
  };
}

// Parley's own cream and night, for a preview of "no look" inside a page that wears one.
const CLASSIC_LIGHT = {
  "--background": "#f5f1e8", "--foreground": "#1f1d1a", "--card": "#fbf8f2", "--card-foreground": "#1f1d1a", "--popover": "#fbf8f2", "--popover-foreground": "#1f1d1a", "--primary": "#1f1d1a", "--primary-foreground": "#f5f1e8", "--secondary": "#ece6d8", "--secondary-foreground": "#1f1d1a", "--muted": "#ebe5d6", "--muted-foreground": "#6b655a", "--accent": "#ebe5d6", "--accent-foreground": "#1f1d1a", "--border": "#ddd5c2", "--input": "#d3cab5", "--ring": "#8a8373", "--sidebar": "#e9e2cf", "--sidebar-foreground": "#1f1d1a", "--sidebar-accent": "#dcd3bb", "--sidebar-accent-foreground": "#1f1d1a", "--sidebar-border": "#ddd5c2", "--sheen": "#fffdf7", "--glass": "rgb(251 248 242 / 0.7)", "--field": "rgb(249 246 239)", "--glass-line": "rgb(31 29 26 / 0.1)", "--glass-shadow": "rgb(31 29 26 / 0.22)", "--chrome-fill": "#fbf8f2", "--surface": "#fbf8f2",
};
const CLASSIC_DARK = {
  "--background": "#141311", "--foreground": "#f2ede3", "--card": "#1c1a17", "--card-foreground": "#f2ede3", "--popover": "#23211d", "--popover-foreground": "#f2ede3", "--secondary": "#2a2723", "--secondary-foreground": "#f2ede3", "--muted": "#262420", "--muted-foreground": "#a59e91", "--accent": "#2a2723", "--accent-foreground": "#f2ede3", "--border": "#34312b", "--input": "#3d3932", "--ring": "#958e80", "--sidebar": "#1a1815", "--sidebar-foreground": "#f2ede3", "--sidebar-accent": "#2a2723", "--sidebar-accent-foreground": "#f2ede3", "--sidebar-border": "#2e2b26", "--sheen": "#1d1b17", "--glass": "rgb(38 36 32 / 0.72)", "--field": "rgb(33 31 28)", "--glass-line": "rgb(242 237 227 / 0.09)", "--glass-edge": "rgb(255 248 235 / 0.07)", "--chrome-fill": "#1f1d1a", "--surface": "#23211d",
};

const block = (sel, vars) => `${sel} {\n${Object.entries(vars).map(([k, v]) => `  ${k}: ${v};`).join("\n")}\n}`;

const out = [];
out.push("/* plus-looks:start (scripts/plus-looks.mjs writes this block; change the looks there) */");
out.push(
  "/* A complete look on the page (data-plus-look on <html>, lib/plus-look.ts) or on a preview of it (plus.tsx). Pure black at night keeps its black: the look's night surfaces are for the warm dark. Before the colour sets below, so a colour picked on its own still wins for the controls and bubbles. */",
);
// The previews (components/parley/plus-looks.tsx) draw each look's bubbles from --look-sheen and --look-in, set on the preview
// itself, so a preview shows its own look whatever the page around it wears. Classic resets the metal too.
out.push(block('[data-plus-look="classic"]', { ...CLASSIC_LIGHT, "--metal-top": "#4a4742", "--metal-mid": "#1f1d1a", "--metal-bottom": "#12110f", "--metal-text": "#f5f1e8", "--look-sheen": "linear-gradient(155deg, #34312c, #1f1d1a)", "--look-in": "#ffffff" }));
out.push(block('.dark [data-plus-look="classic"], :root.dark:not(.black)[data-plus-look="classic"]', { ...CLASSIC_DARK, "--metal-top": "#fffcf5", "--metal-mid": "#ece6da", "--metal-bottom": "#cdc6b7", "--metal-text": "#1f1d1a", "--look-sheen": "linear-gradient(155deg, #fffcf5, #ece6da)", "--look-in": "#262420" }));
const bars = {};
for (const [id, look] of Object.entries(LOOKS)) {
  const L = light(look);
  const D = dark(look);
  bars[id] = { light: L["--background"], dark: D["--background"] };
  const inLight = hex(0.995, 0.007 * look.chroma, look.hue);
  const inDark = hex(0.27, 0.036 * look.chroma, look.hue);
  out.push(block(`[data-plus-look="${id}"]`, { ...L, "--look-sheen": `linear-gradient(155deg, ${look.sheen[0]}, ${look.sheen[1]})`, "--look-in": inLight }));
  out.push(block(`.dark [data-plus-look="${id}"], :root.dark:not(.black)[data-plus-look="${id}"]`, { ...D, "--look-sheen": `linear-gradient(155deg, ${look.sheenDark[0]}, ${look.sheenDark[1]})`, "--look-in": inDark }));
  // The received bubble takes the look's lightest surface; the sent one its sheen, over the sent colour, in the shapes that
  // lay the colour on solid (soft, glass and sticker tint it their own way).
  const solid = ["plain", "pill", "pop"];
  out.push(`${solid.map((b) => `[data-plus-look="${id}"] [data-chat-bubble="${b}"]`).join(", ")} { --bubble-in: ${inLight}; }`);
  out.push(`${solid.map((b) => `.dark [data-plus-look="${id}"] [data-chat-bubble="${b}"], :root.dark[data-plus-look="${id}"] [data-chat-bubble="${b}"]`).join(", ")} { --bubble-in: ${inDark}; }`);
  const shapes = solid.map((b) => `[data-plus-look="${id}"] [data-chat-bubble="${b}"] [data-bubble-face][data-mine]`).join(",\n");
  out.push(`${shapes} {\n  background-image: linear-gradient(155deg, color-mix(in oklab, var(--bubble-out) 45%, ${look.sheen[0]}), color-mix(in oklab, var(--bubble-out) 45%, ${look.sheen[1]}));\n}`);
  const shapesDark = solid.map((b) => `.dark [data-plus-look="${id}"] [data-chat-bubble="${b}"] [data-bubble-face][data-mine], :root.dark[data-plus-look="${id}"] [data-chat-bubble="${b}"] [data-bubble-face][data-mine]`).join(",\n");
  out.push(`${shapesDark} {\n  background-image: linear-gradient(155deg, color-mix(in oklab, var(--bubble-out) 45%, ${look.sheenDark[0]}), color-mix(in oklab, var(--bubble-out) 45%, ${look.sheenDark[1]}));\n}`);
}
// Power saving draws the glass solid in the page's own colours (app/globals.css): the look's, under a look.
for (const [id, look] of Object.entries(LOOKS)) {
  out.push(`html[data-power-save="true"][data-plus-look="${id}"] { --glass: ${hex(0.972, 0.02 * look.chroma, look.hue)}; --glass-strong: ${hex(0.978, 0.016 * look.chroma, look.hue)}; }`);
  out.push(`html[data-power-save="true"][data-plus-look="${id}"].dark:not(.black) { --glass: ${hex(0.215, 0.03 * look.chroma, look.hue)}; --glass-strong: ${hex(0.235, 0.034 * look.chroma, look.hue)}; }`);
}
out.push("/* plus-looks:end */");

const cssPath = new URL("../app/globals.css", import.meta.url);
let css = fs.readFileSync(cssPath, "utf8");
const start = css.indexOf("/* plus-looks:start");
const end = css.indexOf("/* plus-looks:end */");
const text = out.join("\n");
if (start >= 0 && end > start) css = css.slice(0, start) + text + css.slice(end + "/* plus-looks:end */".length);
else {
  // First run: just before Plus's colour sets, so they come after it.
  const at = css.indexOf("/* Parley Plus app colours.");
  if (at < 0) throw new Error("no place for the looks in globals.css");
  css = css.slice(0, at) + text + "\n\n" + css.slice(at);
}
fs.writeFileSync(cssPath, css);

const ts = `// Written by scripts/plus-looks.mjs: the browser bar's colour for each complete look, light and at night (the look's page).
export const LOOK_BARS: Record<string, { light: string; dark: string }> = ${JSON.stringify(bars, null, 2)};
`;
fs.writeFileSync(new URL("../lib/plus-look-bars.ts", import.meta.url), ts);
console.log("looks written", Object.keys(LOOKS).join(" "));
