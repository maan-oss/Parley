// Draws Parley Plus's app icons: the Parley mark (its three blades, as public/icon.svg has them) on fourteen backgrounds, as
// WhatsApp Plus has fourteen icons. The backgrounds are painted (design/plus-art/icons/<id>.webp, drawn with ChatGPT's image
// model); the mark is the vector one, so it stays exact and sharp at every size. Mono is drawn here entirely. Each icon is an
// SVG (the browser tab takes it, lib/plus-look.ts) and a 192 px PNG (the manifest's, and the picker's tiles,
// components/parley/plus-pages.tsx).
//
//   node scripts/plus-icons.mjs [id …]     (all of them when none is named)
//
// Writes public/plus-icons/<id>.svg and its PNGs: -192 and -512 (the tab and the web app manifest), -180 (Apple's home screen)
// and -512-maskable (Android's home screen, lib/plus-icon.ts and app/plus-manifest).
//
//   node scripts/plus-icons.mjs --native [id …]
//
// Writes the phone apps' own copies instead, for the icon on the home screen of the installed app (ParleyIconPlugin):
// Android's adaptive icon (res/drawable-nodpi/plus_icon_<id>.webp, its layer in res/mipmap-anydpi-v26/ic_plus_<id>.xml) and
// its rounded one for Android 7 (res/mipmap-xxxhdpi/ic_plus_<id>.png), and the iPhone's alternate icon
// (Assets.xcassets/AppIcon-<id>.appiconset).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const file = (p) => path.join(ROOT, p);
const V = 1024;
// The tile's corner and where the mark sits on it: the tab's icon is rounded; the home screens' are square (Apple and Android
// round them themselves), Android's "maskable" one with the mark smaller, inside the circle every launcher's mask keeps.
let R = 229;

// The mark's three blades, and where they sit on the tile, as the default icon has them.
const src = fs.readFileSync(file("public/icon.svg"), "utf8");
const blades = [...new Set([...src.matchAll(/<path d='([^']+)'/g)].map((m) => m[1]))].slice(0, 3);
if (blades.length !== 3) throw new Error("the mark's three blades are missing from public/icon.svg");
const PLAIN_PLACE = "translate(231.846 179.2) scale(1.238866)";
const MASKABLE_PLACE = "translate(287.72 245.86) scale(0.99109)";
let PLACE = PLAIN_PLACE;
// The mark's box in its own coordinates (x 2–463.5, y 2–527).
const MARK = { x1: 2, y1: 2, x2: 463.5, y2: 527 };

const mark = (attrs = "") => `<g transform="${PLACE}" ${attrs}>${blades.map((d) => `<path d="${d}"/>`).join("")}</g>`;
const markIn = (attrs = "") => `<g ${attrs}>${blades.map((d) => `<path d="${d}"/>`).join("")}</g>`;
const tile = (inner, defs = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${V} ${V}" width="${V}" height="${V}">
<defs><clipPath id="tile"><rect width="${V}" height="${V}" rx="${R}"/></clipPath>${defs}</defs>
<g clip-path="url(#tile)">${inner}</g>
</svg>
`;
// A soft shadow under the mark, as the default icon has: a wide one and a close one.
const shadowDefs = (colour = "#000") => `
<filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="15"/></filter>
<filter id="tight" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter>
<linearGradient id="shade" gradientUnits="userSpaceOnUse" x1="0" y1="${MARK.y1}" x2="0" y2="${MARK.y2}"><stop offset="0" stop-color="${colour}" stop-opacity="0"/><stop offset="0.6" stop-color="${colour}" stop-opacity="0.05"/><stop offset="1" stop-color="${colour}" stop-opacity="0.26"/></linearGradient>
<linearGradient id="lift" gradientUnits="userSpaceOnUse" x1="0" y1="${MARK.y1}" x2="0" y2="${MARK.y2}"><stop offset="0" stop-color="#fff" stop-opacity="0.55"/><stop offset="0.45" stop-color="#fff" stop-opacity="0.08"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
const shadows = (colour = "#000", strength = 1) =>
  `<g transform="${PLACE}"><g transform="translate(0 22)" opacity="${0.5 * strength}" fill="${colour}" filter="url(#soft)">${markIn()}</g><g transform="translate(0 6)" opacity="${0.32 * strength}" fill="${colour}" filter="url(#tight)">${markIn()}</g></g>`;
// The mark lit from above: its fill, then a light falling off down it and a shade at its foot.
const litMark = (fill) => `<g transform="${PLACE}">${markIn(`fill="${fill}"`)}${markIn('fill="url(#lift)"')}${markIn('fill="url(#shade)"')}</g>`;

// A painted background, carried inside the icon as a 512 px JPEG (what every SVG reader can show).
const PAINT = {};
for (const name of fs.readdirSync(file("design/plus-art/icons"))) {
  if (!name.endsWith(".webp")) continue;
  PAINT[name.slice(0, -5)] = (await sharp(file(`design/plus-art/icons/${name}`)).jpeg({ quality: 88, mozjpeg: true }).toBuffer()).toString("base64");
}
const painted = (id) => `<image width="${V}" height="${V}" preserveAspectRatio="xMidYMid slice" href="data:image/jpeg;base64,${PAINT[id]}"/>`;
// The mark in one colour (or a gradient's url), with a soft shadow of `shade` under it and a faint light down its face.
const onPainting = (id, fill, shade, strength = 1, extraDefs = "") =>
  tile(`${painted(id)}${shadows(shade, strength)}${litMark(fill)}`, `${extraDefs}${shadowDefs()}`);
const vertical = (name, top, bottom) => `<linearGradient id="${name}" gradientUnits="userSpaceOnUse" x1="0" y1="${MARK.y1}" x2="0" y2="${MARK.y2}"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>`;

const ICONS = {
  gloss: () => onPainting("gloss", "#ffffff", "#0a2a8e", 1.2),
  glitter: () => onPainting("glitter", "url(#silver)", "#14051f", 1.1, vertical("silver", "#ffffff", "#d9cdef")),
  clay: () => onPainting("clay", "url(#sage)", "#2f4a2c", 0.55, vertical("sage", "#86a57b", "#57774f")),
  nebula: () => onPainting("nebula", "#ffffff", "#1a0b45", 1.2),
  candy: () => onPainting("candy", "#ffffff", "#c2367a", 0.8),
  velvet: () => onPainting("velvet", "url(#gold)", "#2a0309", 1.2, vertical("gold", "#fff0cf", "#e0b26a")),
  sunset: () => onPainting("sunset", "#fffaf2", "#8a2a1a", 0.9),
  tide: () => onPainting("tide", "#ffffff", "#063c45", 1),
  ember: () => onPainting("ember", "url(#warm)", "#000000", 1.2, vertical("warm", "#fff7e8", "#ffc98a")),
  dusk: () => onPainting("dusk", "#fbf6ff", "#1d1440", 1),
  rose: () => onPainting("rose", "url(#deep)", "#a8325f", 0.55, vertical("deep", "#e2557f", "#b52e5c")),
  fern: () => onPainting("fern", "#f6fbef", "#0f2a14", 1.1),
  // Neon: the mark drawn in electric blue light on a midnight tile.
  neon: () =>
    tile(
      `${painted("neon")}
<g transform="${PLACE}" fill="none" stroke-linejoin="round" stroke-linecap="round">
<g stroke="#1f6bff" stroke-width="34" opacity="0.7" filter="url(#wide)">${markIn()}</g>
<g stroke="#4aa3ff" stroke-width="20" filter="url(#near)">${markIn()}</g>
<g stroke="#bfe6ff" stroke-width="7">${markIn()}</g>
</g>`,
      `<filter id="wide" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="26"/></filter>
<filter id="near" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5"/></filter>`,
    ),
  // Outline: the mark drawn as a line on a pale tile.
  outline: () =>
    tile(
      `${painted("outline")}<rect x="3" y="3" width="${V - 6}" height="${V - 6}" rx="${R - 3}" fill="none" stroke="#e7e2d8" stroke-width="6"/>
<g transform="${PLACE}" fill="none" stroke="#1f1d1a" stroke-width="18" stroke-linejoin="round">${markIn()}</g>`,
    ),
  // Mono: the mark in black on white.
  mono: () =>
    tile(`<rect width="${V}" height="${V}" fill="#ffffff"/><rect x="3" y="3" width="${V - 6}" height="${V - 6}" rx="${R - 3}" fill="none" stroke="#e9e9e9" stroke-width="6"/>${mark('fill="#111111"')}`),
  // Mono: the mark in black on white.
  mono: () =>
    tile(`<rect width="${V}" height="${V}" fill="#ffffff"/><rect x="3" y="3" width="${V - 6}" height="${V - 6}" rx="${R - 3}" fill="none" stroke="#e9e9e9" stroke-width="6"/>${mark('fill="#111111"')}`),
};

const native = process.argv.includes("--native");
const only = process.argv.slice(2).filter((a) => a !== "--native");
for (const [id, draw] of Object.entries(ICONS)) {
  if (only.length && !only.includes(id)) continue;
  if (id !== "mono" && !PAINT[id]) continue;
  if (native) {
    await nativeIcons(id, draw);
    continue;
  }
  R = 229;
  PLACE = PLAIN_PLACE;
  const svg = draw();
  fs.writeFileSync(file(`public/plus-icons/${id}.svg`), svg);
  const png = (svgText, size, name) => sharp(Buffer.from(svgText), { density: 72 }).resize(size, size).png(size > 192 || name === "-180" ? { compressionLevel: 9, palette: true, quality: 92, effort: 10, dither: 0.6 } : { compressionLevel: 9 }).toFile(file(`public/plus-icons/${id}${name}.png`));
  await png(svg, 192, "-192");
  await png(svg, 512, "-512");
  // Square for the home screens: Apple's (it rounds the corners itself) and Android's maskable one.
  R = 0;
  await png(draw(), 180, "-180");
  PLACE = MASKABLE_PLACE;
  await png(draw(), 512, "-512-maskable");
}
console.log(native ? "native plus icons written" : "plus icons written");

async function nativeIcons(id, draw) {
  const res = (p) => file(`android/app/src/main/res/${p}`);
  const out = (p) => {
    fs.mkdirSync(path.dirname(p), { recursive: true });
    return p;
  };
  // Android 8 and later: a square layer the launcher masks to its own shape (a circle, a squircle). It is drawn inset a
  // little in its 108 dp box, so the part every mask keeps (the middle 72 dp) is the maskable icon's safe circle.
  R = 0;
  PLACE = MASKABLE_PLACE;
  await sharp(Buffer.from(draw()), { density: 72 }).resize(432, 432).webp({ quality: 90, effort: 6 }).toFile(out(res(`drawable-nodpi/plus_icon_${id}.webp`)));
  fs.writeFileSync(
    out(res(`mipmap-anydpi-v26/ic_plus_${id}.xml`)),
    `<?xml version="1.0" encoding="utf-8"?>
<!-- Parley Plus's ${id} icon on the home screen, drawn by scripts/plus-icons.mjs. -->
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background>
        <inset android:drawable="@drawable/plus_icon_${id}" android:inset="7.5%" />
    </background>
    <foreground android:drawable="@android:color/transparent" />
</adaptive-icon>
`,
  );
  // Android 7: the rounded tile as it is.
  R = 229;
  PLACE = PLAIN_PLACE;
  await sharp(Buffer.from(draw()), { density: 72 }).resize(192, 192).png({ compressionLevel: 9 }).toFile(out(res(`mipmap-xxxhdpi/ic_plus_${id}.png`)));
  // The iPhone: one square 1024 px picture (it rounds the corners itself), as an alternate app icon.
  R = 0;
  const set = file(`ios/App/App/Assets.xcassets/AppIcon-${id}.appiconset`);
  await sharp(Buffer.from(draw()), { density: 72 }).resize(1024, 1024).flatten({ background: "#ffffff" }).png({ compressionLevel: 9, palette: true, quality: 95, effort: 10, dither: 0.6 }).toFile(out(path.join(set, "icon.png")));
  fs.writeFileSync(path.join(set, "Contents.json"), JSON.stringify({ images: [{ filename: "icon.png", idiom: "universal", platform: "ios", size: "1024x1024" }], info: { author: "xcode", version: 1 } }, null, 2) + "\n");
}
