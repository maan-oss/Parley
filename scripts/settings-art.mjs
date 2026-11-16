// Draws the new empty-state and section pictures (public/empty): settings, business, family and devices. Each is a
// hand-inked line drawing in the same ink, filter and stroke weight as the other empty-state pictures (updates-art.mjs).
// Run once after changing a drawing:
//
//   node scripts/settings-art.mjs
//
// Drawn on a 480 px square; the ink is black on a transparent ground, so it sits on the page with no paper box.
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const INK = "#1f1d1a";
const FILTER = `<filter id="ink" x="-5%" y="-5%" width="110%" height="110%">
<feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="noise"/>
<feDisplacementMap in="SourceGraphic" in2="noise" scale="6" xChannelSelector="R" yChannelSelector="G"/>
</filter>`;
const wrap = (body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 480" width="480" height="480"><defs>${FILTER}</defs><g filter="url(#ink)" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;

// Settings: three sliders, the knobs at different points, one knob filled. The panel of a settings screen, not a gear.
const settings = wrap(`
<path d="M110 150H370M110 240H370M110 330H370"/>
<circle cx="170" cy="150" r="20" fill="${INK}" stroke="none"/>
<circle cx="300" cy="240" r="20" fill="${INK}" stroke="none" opacity="0"/>
<circle cx="300" cy="240" r="20" fill="none"/>
<circle cx="250" cy="330" r="20" fill="none"/>
<path d="M164 150h-4"/>`);

// Business: a shopfront, the awning scalloped along its foot, a window, a door, and a price tag on a string.
const scallops = Array.from({ length: 6 }, (_, i) => {
  const x = 100 + i * 46;
  return `Q${x + 23} ${238} ${x + 46} 200`;
}).join(" ");
const business = wrap(`
<path d="M100 200H376"/>
<path d="M100 200 L100 200 ${scallops}"/>
<path d="M118 200V398H362V200"/>
<rect x="138" y="252" width="110" height="78" rx="4"/>
<path d="M193 252V330"/>
<path d="M288 398V302H328V398"/>
<path d="M328 302h4"/>
<path d="M376 302 L400 278 L412 292 L388 316 Z"/>
<circle cx="398" cy="294" r="3"/>
<path d="M364 234 L384 276"/>`);

// Family: a shield with a grown-up and a child inside it, both as plain head and shoulders.
const family = wrap(`
<path d="M240 88 L362 128 V246 C362 330 312 382 240 408 C168 382 118 330 118 246 V128 Z"/>
<circle cx="210" cy="222" r="25"/>
<path d="M162 338 C162 292 182 262 210 262 C238 262 258 292 258 338 Z"/>
<circle cx="292" cy="258" r="17"/>
<path d="M266 338 C266 306 276 286 292 286 C308 286 318 306 318 338 Z"/>`);

// Devices: a laptop and a phone, joined by a dashed link with a small lock at its middle.
const devices = wrap(`
<rect x="92" y="142" width="196" height="136" rx="10"/>
<path d="M66 292H312L300 312H78Z"/>
<rect x="336" y="184" width="66" height="142" rx="14"/>
<path d="M356 204H372"/>
<path d="M356 306H372"/>
<path d="M290 228H334" stroke-dasharray="8 9" stroke-width="4"/>`);

const drawings = { settings, business, family, devices };
for (const [name, svg] of Object.entries(drawings)) {
  const out = path.join(ROOT, `public/empty/${name}.webp`);
  await sharp(Buffer.from(svg), { density: 144 }).resize(480, 480).webp({ quality: 92, alphaQuality: 100 }).toFile(out);
  console.log("wrote", out);
}
