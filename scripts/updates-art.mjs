// Draws the Updates empty-state picture (public/empty/updates.webp): the Updates glyph (components/parley/nav-glyphs.tsx) and
// the story ring (components/parley/status-strip.tsx) as a hand-inked drawing, in the same ink and stroke weight as the other
// empty-state pictures. Run once after changing the drawing:
//
//   node scripts/updates-art.mjs
//
// The glyph is drawn on a 24-unit grid; here it is scaled 18 times and centred on (240, 240), a 480 px picture.
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const INK = "#1f1d1a";
const K = 18;
const at = (x, y) => [240 + (x - 12) * K, 240 + (y - 12) * K];
const [hx, hy] = at(12, 9.6);
const [sx, sy] = at(7.7, 18);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 480" width="480" height="480">
<defs>
<filter id="ink" x="-5%" y="-5%" width="110%" height="110%">
<feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="noise"/>
<feDisplacementMap in="SourceGraphic" in2="noise" scale="7" xChannelSelector="R" yChannelSelector="G"/>
</filter>
</defs>
<g filter="url(#ink)" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round">
<circle cx="240" cy="240" r="${9.5 * K}"/>
</g>
<g filter="url(#ink)" fill="${INK}">
<circle cx="${hx}" cy="${hy}" r="${2.6 * K}"/>
<path d="M${sx} ${sy} c${0.5 * K} ${-2.6 * K} ${2.2 * K} ${-4.1 * K} ${4.3 * K} ${-4.1 * K} s${3.8 * K} ${1.5 * K} ${4.3 * K} ${4.1 * K} z"/>
</g>
</svg>`;
const out = path.join(ROOT, "public/empty/updates.webp");
await sharp(Buffer.from(svg), { density: 144 }).resize(480, 480).webp({ quality: 92, alphaQuality: 100 }).toFile(out);
console.log("wrote", out);
