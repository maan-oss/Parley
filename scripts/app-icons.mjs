// Makes Parley's app and browser icons: the mark on a metal tile, in ink (the default) and in each Plus look's colours.
//
//   node scripts/app-icons.mjs
//
// The mark is the path in public/icon.svg. Each tile takes the metal of its colour set from app/globals.css, so the icon is the
// same metal the app's buttons and Plus swatches show. Writes:
//   public/icon.svg, public/plus-icons/<look>.svg   the browser tab icon (rounded, scalable)
//   public/icon-192.png, public/icon-512.png        rounded, for the manifest's "any" icons
//   public/icon-512-maskable.png                    full-bleed, the mark inside the safe circle (Android masks it)
//   public/apple-icon.png                           180 px, full-bleed (iPhone rounds it)
//   public/plus-icons/<look>-192.png                rounded, for the Plus browser icon
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const file = (p) => path.join(ROOT, p);
const VIEW = 1024;
// The mark's own bounds in the path's coordinates (measured from public/icon.svg): 462 × 525, centred on (232.5, 264.5).
const MARK_H = 525;
const MARK_CX = 232.5;
const MARK_CY = 264.5;
const RADIUS = 0.2237 * VIEW;

// Each look: the metal of its colour set (top, middle, bottom) and the mark's colour on it (metal-text), as app/globals.css has them.
const LOOKS = {
  ink: { top: "#4a4742", mid: "#1f1d1a", bottom: "#12110f", mark: "#f5f1e8" },
  tide: { top: "#3a8a92", mid: "#22616a", bottom: "#163f46", mark: "#effcfc" },
  ember: { top: "#b5532f", mid: "#8a3a1f", bottom: "#5e2412", mark: "#fff4ee" },
  fern: { top: "#5c7f45", mid: "#41602f", bottom: "#2b4220", mark: "#f5faef" },
  dusk: { top: "#6a57a6", mid: "#4a3b7d", bottom: "#32275a", mark: "#f5f2ff" },
  rose: { top: "#a4487a", mid: "#76305a", bottom: "#521f40", mark: "#fff2f8" },
};

const pathD = fs.readFileSync(file("public/icon.svg"), "utf8").match(/<path[^>]*\sd="([^"]+)"/)?.[1];
if (!pathD) throw new Error("the mark's path is missing from public/icon.svg");

// One icon as an SVG document. `mark` is the share of the tile's height the mark takes; `round` gives the rounded tile.
function icon(look, { mark, round }) {
  const c = LOOKS[look];
  const s = (mark * VIEW) / MARK_H;
  const tx = VIEW / 2 - s * MARK_CX;
  const ty = VIEW / 2 - s * MARK_CY;
  const r = round ? RADIUS : 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEW} ${VIEW}" width="${VIEW}" height="${VIEW}">
<defs>
<linearGradient id="metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.top}"/><stop offset="0.55" stop-color="${c.mid}"/><stop offset="1" stop-color="${c.bottom}"/></linearGradient>
<linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.16"/><stop offset="0.5" stop-color="#fff" stop-opacity="0"/></linearGradient>
</defs>
<rect width="${VIEW}" height="${VIEW}" rx="${r}" fill="url(#metal)"/>
<rect x="6" y="6" width="${VIEW - 12}" height="${VIEW - 12}" rx="${r - 6}" fill="none" stroke="url(#sheen)" stroke-width="12"/>
<path fill="${c.mark}" fill-rule="evenodd" transform="matrix(${s} 0 0 ${s} ${tx} ${ty})" d="${pathD}"/>
</svg>
`;
}

async function png(svg, size, out) {
  await sharp(Buffer.from(svg), { density: 96 }).resize(size, size).png({ compressionLevel: 9 }).toFile(file(out));
}

const TAB = { mark: 0.56, round: true };
const APP = { mark: 0.48, round: true };
const SAFE = { mark: 0.42, round: false };
const APPLE = { mark: 0.5, round: false };

// The default icon, and the browser icon of each Plus look.
fs.writeFileSync(file("public/icon.svg"), icon("ink", TAB));
for (const look of Object.keys(LOOKS).filter((l) => l !== "ink")) {
  fs.writeFileSync(file(`public/plus-icons/${look}.svg`), icon(look, TAB));
}
await png(icon("ink", APP), 192, "public/icon-192.png");
await png(icon("ink", APP), 512, "public/icon-512.png");
await png(icon("ink", SAFE), 512, "public/icon-512-maskable.png");
await png(icon("ink", APPLE), 180, "public/apple-icon.png");
for (const look of Object.keys(LOOKS).filter((l) => l !== "ink")) {
  await png(icon(look, APP), 192, `public/plus-icons/${look}-192.png`);
}
console.log("app icons written");
