// Draws the doodle wallpapers' tiles (public/wallpapers/doodles): for each set, line shapes from lucide's icons (ISC licence,
// https://lucide.dev) scattered on a staggered grid, each turned a little, with small sparks between, the way lib/look.ts draws
// the everyday doodles. Each set gets a full tile and a small one with thicker lines for the theme sheet's tiles. The colours
// under them are CSS (lib/look.ts, DOODLE_WALLPAPERS), so one tile serves the light theme and the dark.
// Run: node scripts/doodle-wallpapers.mjs
import fs from "node:fs";
import path from "node:path";
const ICONS = "node_modules/lucide-react/dist/esm/icons";
const OUT = "public/wallpapers/doodles";
export const SETS = {
  travel: ["plane", "map", "compass", "camera", "tree-palm", "tent", "mountain", "luggage", "ship", "train-front", "car", "bike", "globe", "map-pin", "ticket", "backpack", "binoculars", "anchor", "sailboat", "sun"],
  food: ["coffee", "pizza", "ice-cream-cone", "cake-slice", "cookie", "croissant", "apple", "cherry", "sandwich", "soup", "cup-soda", "wine", "egg-fried", "carrot", "banana", "citrus", "popcorn", "donut", "salad", "candy"],
  music: ["music", "music-2", "headphones", "guitar", "piano", "mic", "disc-3", "radio", "drum", "speaker", "audio-lines", "music-4", "headset", "mic-vocal", "volume-2", "boom-box", "cassette-tape", "keyboard-music"],
  space: ["rocket", "orbit", "moon", "star", "sparkles", "satellite", "telescope", "sun", "earth", "moon-star", "sparkle", "zap", "eclipse", "radar", "atom", "satellite-dish"],
  nature: ["leaf", "flower", "flower-2", "trees", "tree-pine", "sprout", "clover", "cloud", "sun", "cloud-rain", "snowflake", "mountain-snow", "bird", "bug", "shell", "waves", "tree-deciduous", "feather"],
  pets: ["cat", "dog", "paw-print", "fish", "bird", "rabbit", "turtle", "bone", "squirrel", "snail", "rat", "worm", "egg", "fish-symbol", "bug", "heart"],
  love: ["heart", "heart-handshake", "gift", "flower", "sparkles", "mail", "star", "smile", "gem", "cake", "party-popper", "flower-2", "heart-pulse", "mail-open", "candy", "music"],
  games: ["gamepad-2", "dice-5", "puzzle", "trophy", "joystick", "swords", "ghost", "crown", "target", "medal", "dice-3", "spade", "club", "diamond", "heart", "shield", "castle", "sword"],
  sport: ["trophy", "medal", "dumbbell", "bike", "volleyball", "goal", "timer", "footprints", "flag", "award", "mountain", "tent-tree", "waves", "zap", "heart-pulse"],
  school: ["book-open", "pencil", "ruler", "graduation-cap", "calculator", "palette", "microscope", "atom", "lightbulb", "notebook-pen", "globe", "backpack", "flask-conical", "brain", "pen-tool", "paperclip", "library", "school"],
  tech: ["laptop", "smartphone", "cpu", "wifi", "gamepad", "headphones", "camera", "battery-charging", "bot", "code", "keyboard", "mouse", "monitor", "plug", "satellite-dish", "watch", "printer", "hard-drive"],
  weather: ["sun", "cloud", "cloud-rain", "cloud-snow", "cloud-lightning", "rainbow", "umbrella", "wind", "snowflake", "thermometer", "moon-star", "sunrise", "cloud-sun", "droplets", "tornado", "cloud-drizzle"],
  party: ["party-popper", "cake", "gift", "music", "sparkles", "wine", "candy", "lollipop", "popcorn", "ticket", "drama", "cherry", "star", "beer", "martini", "mic-vocal"],
  sea: ["fish", "shell", "anchor", "sailboat", "ship", "waves", "umbrella", "sun", "tree-palm", "turtle", "droplets", "life-buoy", "fish-symbol", "ship-wheel", "shrimp", "snail"],
  cosy: ["coffee", "book", "lamp", "armchair", "sofa", "cookie", "flame", "moon", "cat", "headphones", "leaf", "cup-soda", "bed", "heater", "book-heart"],
  city: ["building-2", "building", "landmark", "bus", "car", "train-front", "tram-front", "store", "hotel", "church", "factory", "traffic-cone", "bike", "map-pin", "warehouse", "castle"],
};
const n = (v) => +v;
function toPath([tag, a]) {
  switch (tag) {
    // Each part of an icon starts from its own origin, so a part that opens with a small "m" means a place on the grid. Joined to
    // the parts before it, that "m" would count from where they ended, and the palm tree flew apart: it is made a big one, with
    // what follows its first point kept as lines from there.
    case "path": return a.d.replace(/^\s*m\s*(-?\d*\.?\d+)[\s,]*(-?\d*\.?\d+)(\s*[-\d.])?/, (_, x, y, more) => `M${x} ${y}${more ? `l${more.trim()}` : ""}`);
    case "circle": { const cx = n(a.cx), cy = n(a.cy), r = n(a.r); return `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`; }
    case "ellipse": { const cx = n(a.cx), cy = n(a.cy), rx = n(a.rx), ry = n(a.ry); return `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0`; }
    case "line": return `M${a.x1} ${a.y1}L${a.x2} ${a.y2}`;
    case "polyline": return "M" + a.points.trim().split(/\s+/).join("L");
    case "polygon": return "M" + a.points.trim().split(/\s+/).join("L") + "z";
    case "rect": {
      const x = n(a.x ?? 0), y = n(a.y ?? 0), w = n(a.width), h = n(a.height), r = Math.min(n(a.rx ?? a.ry ?? 0), w / 2, h / 2);
      if (!r) return `M${x} ${y}h${w}v${h}h${-w}z`;
      return `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`;
    }
  }
  throw new Error(`unknown tag ${tag}`);
}
async function shapesOf(name) {
  const f = path.join(ICONS, `${name}.mjs`);
  const mod = await import(path.resolve(f));
  let data = mod.__iconData;
  if (!data) {
    const to = /from '\.\/([a-z0-9-]+)\.mjs'/.exec(fs.readFileSync(f, "utf8"))?.[1];
    data = to ? (await import(path.resolve(ICONS, `${to}.mjs`))).__iconData : null;
  }
  if (!data) throw new Error(`no icon ${name}`);
  return data.node.map(toPath).join(" ");
}
const circle = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
const SPARKS = ["M12 8.5v7 M8.5 12h7", circle(12, 12, 1.6), "M12 7.5l1.2 3.3 3.3 1.2-3.3 1.2L12 16.5l-1.2-3.3L7.5 12l3.3-1.2z"];
const TILE = 384;
const GRID = 9;
const SIZE = 29;
function tile(shapes, seed0, shown) {
  let seed = seed0;
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const cell = TILE / GRID;
  const marks = [];
  const place = (shape, x, y, size, turn) => {
    const reach = size * 0.8;
    for (const dx of [-TILE, 0, TILE]) for (const dy of [-TILE, 0, TILE]) {
      const px = x + dx, py = y + dy;
      if (px + reach < 0 || px - reach > TILE || py + reach < 0 || py - reach > TILE) continue;
      marks.push(`<use href="#d${shape}" transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${turn.toFixed(0)}) scale(${(size / 24).toFixed(3)})"/>`);
    }
  };
  const order = shapes.map((_, i) => i);
  for (let row = 0; row < GRID; row++) {
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    for (let col = 0; col < GRID; col++) {
      const x = (col + 0.5 + (row % 2 ? 0.5 : 0)) * cell + (random() - 0.5) * cell * 0.22;
      const y = (row + 0.5) * cell + (random() - 0.5) * cell * 0.22;
      place(order[col % order.length], x, y, SIZE * (0.9 + random() * 0.2), (random() - 0.5) * 50);
      const sx = x + cell * 0.5 + (random() - 0.5) * 6, sy = y + cell * 0.5 + (random() - 0.5) * 6;
      if (random() < 0.8) place(shapes.length + Math.floor(random() * SPARKS.length), sx, sy, 10 + random() * 3, random() * 90);
    }
  }
  const defs = [...shapes, ...SPARKS].map((d, i) => `<path id="d${i}" transform="translate(-12 -12)" d="${d}"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${TILE}" height="${TILE}" viewBox="0 0 ${TILE} ${TILE}"><g fill="none" stroke="rgb(74,66,54)" stroke-opacity="0.2" stroke-width="${(((shown < TILE ? 1 : 1.65) * TILE) / shown).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"><defs>${defs}</defs>${marks.join("")}</g></svg>`;
}
// The night tile: black with the doodles cut out of it, so whatever colours lie under it show only through the lines.
const night = (svg) =>
  svg
    .replace(/stroke="rgb\(74,66,54\)" stroke-opacity="0\.2"/, 'stroke="#000" stroke-opacity="0.72"')
    .replace(/(viewBox="[^"]+">)(<g[\s\S]*<\/g>)<\/svg>$/, `$1<mask id="cut" maskUnits="userSpaceOnUse" x="0" y="0" width="${TILE}" height="${TILE}"><rect width="${TILE}" height="${TILE}" fill="#fff"/>$2</mask><rect width="${TILE}" height="${TILE}" fill="#000" mask="url(#cut)"/></svg>`);
fs.mkdirSync(OUT, { recursive: true });
let i = 0;
for (const [set, names] of Object.entries(SETS)) {
  const shapes = [];
  for (const name of names) shapes.push(await shapesOf(name));
  const seed = 11 + i++ * 977;
  fs.writeFileSync(path.join(OUT, `${set}.svg`), tile(shapes, seed, TILE));
  fs.writeFileSync(path.join(OUT, `${set}-small.svg`), tile(shapes, seed, 176));
  fs.writeFileSync(path.join(OUT, `${set}-night.svg`), night(tile(shapes, seed, TILE)));
  fs.writeFileSync(path.join(OUT, `${set}-small-night.svg`), night(tile(shapes, seed, 176)));
}
console.log(`doodles: ${i} sets in ${OUT}`);
