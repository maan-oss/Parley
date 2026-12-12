// Draws Parley Plus's app icons: the Parley mark (its three blades, as public/icon.svg has them) in fourteen finishes, as WhatsApp
// Plus has fourteen. Each is an SVG (the browser tab takes it, lib/plus-look.ts) and a 192 px PNG (the manifest's, and the picker's
// tiles, components/parley/plus-pages.tsx).
//
//   node scripts/plus-icons.mjs [id …]     (all of them when none is named)
//
// Writes public/plus-icons/<id>.svg and public/plus-icons/<id>-192.png. Textures (glitter, fur, clay) are SVG filters drawn by
// the browser and by sharp alike, so the PNG is the SVG as it looks.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const file = (p) => path.join(ROOT, p);
const V = 1024;
const R = 229;

// The mark's three blades, and where they sit on the tile, as the default icon has them.
const src = fs.readFileSync(file("public/icon.svg"), "utf8");
const blades = [...new Set([...src.matchAll(/<path d='([^']+)'/g)].map((m) => m[1]))].slice(0, 3);
if (blades.length !== 3) throw new Error("the mark's three blades are missing from public/icon.svg");
const PLACE = "translate(231.846 179.2) scale(1.238866)";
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

// Specks of light: noise kept only where it is brightest.
const specks = (id, freq, seed, cut, colour = "1 1 1") => `<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="2" seed="${seed}"/><feColorMatrix type="matrix" values="0 0 0 0 ${colour.split(" ")[0]}  0 0 0 0 ${colour.split(" ")[1]}  0 0 0 0 ${colour.split(" ")[2]}  0 0 0 ${cut[0]} ${cut[1]}"/></filter>`;

const metal = (top, mid, bottom, markColour) =>
  tile(
    `<rect width="${V}" height="${V}" fill="url(#metal)"/><rect width="${V}" height="${V}" fill="url(#glow)"/><rect width="${V}" height="${V}" fill="url(#sheen)"/>${shadows("#000", 0.9)}${litMark(markColour)}`,
    `<linearGradient id="metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="0.55" stop-color="${mid}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>
<radialGradient id="glow" cx="0.5" cy="0.34" r="0.62"><stop offset="0" stop-color="#fff" stop-opacity="0.16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.14"/><stop offset="0.35" stop-color="#fff" stop-opacity="0"/></linearGradient>${shadowDefs()}`,
  );

const ICONS = {
  // Glossy, as icons were when they shone: a deep blue tile with a wet highlight across its top.
  gloss: () =>
    tile(
      `<rect width="${V}" height="${V}" fill="url(#bg)"/><rect width="${V}" height="${V}" fill="url(#under)"/>${shadows("#0a2a6e", 1.2)}${litMark("#ffffff")}<path d="M-40 470 C 180 330, 844 330, 1064 470 L 1064 -40 L -40 -40 Z" fill="url(#wet)"/>`,
      `<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc8ff"/><stop offset="0.5" stop-color="#2f7cf0"/><stop offset="1" stop-color="#1747b8"/></linearGradient>
<radialGradient id="under" cx="0.5" cy="1.05" r="0.7"><stop offset="0" stop-color="#8fe3ff" stop-opacity="0.55"/><stop offset="1" stop-color="#8fe3ff" stop-opacity="0"/></radialGradient>
<linearGradient id="wet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.62"/><stop offset="1" stop-color="#fff" stop-opacity="0.08"/></linearGradient>${shadowDefs()}`,
    ),
  // Glitter: a night-teal tile dusted with light, and the mark in silver glitter.
  glitter: () =>
    tile(
      `<rect width="${V}" height="${V}" fill="url(#bg)"/><rect width="${V}" height="${V}" filter="url(#dust)" opacity="0.55"/><rect width="${V}" height="${V}" filter="url(#dust2)" opacity="0.8"/>${shadows("#000", 1)}
<g transform="${PLACE}"><g fill="url(#silver)">${markIn()}</g><g clip-path="url(#markclip)"><rect x="-20" y="-20" width="520" height="580" filter="url(#glint)"/></g>${markIn('fill="url(#lift)" opacity="0.6"')}</g>`,
      `<radialGradient id="bg" cx="0.5" cy="0.35" r="0.8"><stop offset="0" stop-color="#1d5357"/><stop offset="0.6" stop-color="#0d3034"/><stop offset="1" stop-color="#051619"/></radialGradient>
<linearGradient id="silver" gradientUnits="userSpaceOnUse" x1="0" y1="${MARK.y1}" x2="0" y2="${MARK.y2}"><stop offset="0" stop-color="#f4f7f8"/><stop offset="1" stop-color="#9eabb0"/></linearGradient>
<clipPath id="markclip">${markIn()}</clipPath>
${specks("dust", "0.9", 7, [14, -9.8], "0.85 1 1")}${specks("dust2", "0.55", 19, [18, -13.2], "1 1 1")}${specks("glint", "1.1", 3, [10, -6.2], "1 1 1")}${shadowDefs()}`,
    ),
  // Clay: a soft green tile with a fine grain, the mark pressed out of pale clay.
  clay: () =>
    tile(
      `<rect width="${V}" height="${V}" fill="url(#bg)"/><rect width="${V}" height="${V}" filter="url(#grain)" opacity="0.22"/>${shadows("#1d4a25", 1.1)}
<g transform="${PLACE}" filter="url(#puff)" fill="#f2ede2">${markIn()}</g>`,
      `<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ccc8b"/><stop offset="1" stop-color="#3f9a57"/></linearGradient>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" seed="4"/><feColorMatrix type="saturate" values="0"/></filter>
<filter id="puff" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur in="SourceAlpha" stdDeviation="18" result="b"/><feSpecularLighting in="b" surfaceScale="7" specularConstant="0.55" specularExponent="16" lighting-color="#ffffff" result="s"><feDistantLight azimuth="235" elevation="48"/></feSpecularLighting><feComposite in="s" in2="SourceAlpha" operator="in" result="sp"/><feDiffuseLighting in="b" surfaceScale="6" diffuseConstant="1.05" lighting-color="#ffffff" result="d"><feDistantLight azimuth="235" elevation="55"/></feDiffuseLighting><feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="0.4" k2="0.62" k3="0" k4="0" result="lit"/><feComposite in="lit" in2="SourceAlpha" operator="in" result="body"/><feMerge><feMergeNode in="body"/><feMergeNode in="sp"/></feMerge></filter>${shadowDefs()}`,
    ),
  // Neon: the mark drawn in electric blue light on a midnight tile.
  neon: () =>
    tile(
      `<rect width="${V}" height="${V}" fill="url(#bg)"/>
<g transform="${PLACE}" fill="none" stroke-linejoin="round" stroke-linecap="round">
<g stroke="#1f6bff" stroke-width="34" opacity="0.7" filter="url(#wide)">${markIn()}</g>
<g stroke="#4aa3ff" stroke-width="20" filter="url(#near)">${markIn()}</g>
<g stroke="#bfe6ff" stroke-width="7">${markIn()}</g>
</g>`,
      `<radialGradient id="bg" cx="0.5" cy="0.45" r="0.75"><stop offset="0" stop-color="#0f2556"/><stop offset="0.7" stop-color="#060f2a"/><stop offset="1" stop-color="#03081a"/></radialGradient>
<filter id="wide" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="26"/></filter>
<filter id="near" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5"/></filter>`,
    ),
  // Nebula: a tile of deep space with a coloured cloud in it, and the mark glowing warm.
  nebula: () =>
    tile(
      `<rect width="${V}" height="${V}" fill="#0b0716"/>
<g filter="url(#cloud)"><circle cx="300" cy="330" r="250" fill="#6a2fe0" opacity="0.85"/><circle cx="760" cy="430" r="230" fill="#d0307f" opacity="0.75"/><circle cx="600" cy="820" r="260" fill="#ff7d3a" opacity="0.6"/><circle cx="220" cy="820" r="180" fill="#2c4bd8" opacity="0.55"/></g>
<rect width="${V}" height="${V}" filter="url(#stars)" opacity="0.9"/>
<g transform="${PLACE}"><g fill="#ff9a6a" opacity="0.8" filter="url(#halo)">${markIn()}</g><g fill="url(#hot)">${markIn()}</g>${markIn('fill="url(#lift)" opacity="0.7"')}</g>`,
      `<filter id="cloud" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="90"/></filter>
${specks("stars", "0.8", 11, [16, -12.4], "1 1 1")}
<filter id="halo" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="22"/></filter>
<linearGradient id="hot" gradientUnits="userSpaceOnUse" x1="0" y1="${MARK.y1}" x2="${MARK.x2}" y2="${MARK.y2}"><stop offset="0" stop-color="#ffe1c2"/><stop offset="0.55" stop-color="#ff9466"/><stop offset="1" stop-color="#ff4f8d"/></linearGradient>${shadowDefs()}`,
    ),
  // Candy: a pale pink tile, the mark in glossy pink glass.
  candy: () =>
    tile(
      `<rect width="${V}" height="${V}" fill="url(#bg)"/>${shadows("#d8336f", 0.7)}
<g transform="${PLACE}"><g fill="url(#pink)">${markIn()}</g><g clip-path="url(#markclip)"><rect x="-20" y="-20" width="520" height="250" fill="url(#gl)"/></g>${markIn('fill="none" stroke="#ffffff" stroke-opacity="0.45" stroke-width="6"')}</g>`,
      `<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1f6"/><stop offset="1" stop-color="#fbd2e2"/></linearGradient>
<linearGradient id="pink" gradientUnits="userSpaceOnUse" x1="0" y1="${MARK.y1}" x2="0" y2="${MARK.y2}"><stop offset="0" stop-color="#ff8db4"/><stop offset="1" stop-color="#ea2f6c"/></linearGradient>
<linearGradient id="gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<clipPath id="markclip">${markIn()}</clipPath>${shadowDefs()}`,
    ),
  // Velvet: purple plush, the mark in lighter plush.
  velvet: () =>
    tile(
      `<rect width="${V}" height="${V}" fill="url(#bg)"/><rect width="${V}" height="${V}" filter="url(#fur)" opacity="0.5"/>${shadows("#24104f", 1)}
<g transform="${PLACE}" filter="url(#fuzz)"><g fill="url(#pale)">${markIn()}</g></g>`,
      `<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5cf0"/><stop offset="1" stop-color="#4d22b0"/></linearGradient>
<filter id="fur" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.035 0.9" numOctaves="3" seed="9"/><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 0.92  0 0 0 0 1  0 0 0 1.6 -0.55"/></filter>
<filter id="fuzz" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="16" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency="0.05 0.95" numOctaves="2" seed="5" result="f"/><feColorMatrix in="f" type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.2  0 0 0 0 0.6  0 0 0 0.9 -0.25" result="strands"/><feComposite in="strands" in2="d" operator="in" result="s"/><feMerge><feMergeNode in="d"/><feMergeNode in="s"/></feMerge></filter>
<linearGradient id="pale" gradientUnits="userSpaceOnUse" x1="0" y1="${MARK.y1}" x2="0" y2="${MARK.y2}"><stop offset="0" stop-color="#f1e8ff"/><stop offset="1" stop-color="#c3a8ff"/></linearGradient>${shadowDefs()}`,
    ),
  // Sunset: a warm orange glow, the mark in cream.
  sunset: () =>
    tile(
      `<rect width="${V}" height="${V}" fill="url(#bg)"/><rect width="${V}" height="${V}" fill="url(#sun)"/>${shadows("#8a2412", 0.9)}${litMark("#fff3e4")}`,
      `<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb26a"/><stop offset="0.55" stop-color="#ff7444"/><stop offset="1" stop-color="#e8442f"/></linearGradient>
<radialGradient id="sun" cx="0.5" cy="0.42" r="0.55"><stop offset="0" stop-color="#ffe3b8" stop-opacity="0.7"/><stop offset="1" stop-color="#ffe3b8" stop-opacity="0"/></radialGradient>${shadowDefs()}`,
    ),
  // Outline: the mark drawn as a line on a pale tile.
  outline: () =>
    tile(
      `<rect width="${V}" height="${V}" fill="#fbfaf6"/><rect x="3" y="3" width="${V - 6}" height="${V - 6}" rx="${R - 3}" fill="none" stroke="#e7e2d8" stroke-width="6"/>
<g transform="${PLACE}" fill="none" stroke="#1f1d1a" stroke-width="18" stroke-linejoin="round">${markIn()}</g>`,
    ),
  // Mono: the mark in black on white.
  mono: () =>
    tile(`<rect width="${V}" height="${V}" fill="#ffffff"/><rect x="3" y="3" width="${V - 6}" height="${V - 6}" rx="${R - 3}" fill="none" stroke="#e9e9e9" stroke-width="6"/>${mark('fill="#111111"')}`),
  // The four metal ones Plus began with (and Fern, kept for an account that chose it), now lit as the default icon is.
  tide: () => metal("#3f949c", "#22616a", "#143a40", "#effcfc"),
  ember: () => metal("#c05d36", "#8a3a1f", "#561f0f", "#fff4ee"),
  fern: () => metal("#668a4c", "#41602f", "#283d1c", "#f5faef"),
  dusk: () => metal("#7461b2", "#4a3b7d", "#2d2353", "#f5f2ff"),
  rose: () => metal("#b05285", "#76305a", "#4a1c39", "#fff2f8"),
};

const only = process.argv.slice(2);
for (const [id, draw] of Object.entries(ICONS)) {
  if (only.length && !only.includes(id)) continue;
  const svg = draw();
  fs.writeFileSync(file(`public/plus-icons/${id}.svg`), svg);
  await sharp(Buffer.from(svg), { density: 72 }).resize(192, 192).png({ compressionLevel: 9 }).toFile(file(`public/plus-icons/${id}-192.png`));
}
console.log("plus icons written");
