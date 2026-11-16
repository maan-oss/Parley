// Makes the built-in stickers in public/stickers/ from Google's Noto Animated Emoji (CC BY 4.0). Run it once after
// changing the list in lib/stickers.ts; the app never fetches anything from Google itself.
//
//   node scripts/stickers.mjs [cache dir]
//
// For each sticker in lib/stickers.ts it downloads the 512 px animated WebP (kept in the cache dir, so a second run
// downloads nothing), then writes:
//   public/stickers/<id>.webp        256 px, looping, every second frame of the original (about 16 a second); a long
//                                    animation that would come out over BUDGET keeps every third (about 11 a second).
//                                    The loop starts from the frame that shows the sticker best (POSTER, posterFrame).
//   public/stickers/still/<id>.webp  that first frame
// That keeps the whole set near 12 MB. Ids already made are skipped; delete a file to make it again.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CACHE = path.resolve(process.argv[2] ?? path.join(os.tmpdir(), "noto-animated-emoji"));
const OUT = path.join(ROOT, "public/stickers");
const SIZE = 256;
const BUDGET = 130 * 1024;

const catalogue = fs.readFileSync(path.join(ROOT, "lib/stickers.ts"), "utf8");
const ids = [...catalogue.matchAll(/\bs\("([0-9a-f_]+)"/g)].map((m) => m[1]);
fs.mkdirSync(CACHE, { recursive: true });
fs.mkdirSync(path.join(OUT, "still"), { recursive: true });
sharp.concurrency(1);

async function source(id) {
  const file = path.join(CACHE, `${id}.webp`);
  if (!fs.existsSync(file)) {
    const res = await fetch(`https://fonts.gstatic.com/s/e/notoemoji/latest/${id}/512.webp`);
    if (!res.ok) throw new Error(`${id}: ${res.status}`);
    fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  }
  return file;
}

// Faces whose animation starts plain and shows its feeling part way through: the frame (of the original) where it
// does, picked by eye. The plane's own first frame is better than the one the score below would pick.
const POSTER = {
  "1f92f": 22,
  "1f631": 21,
  "1f644": 29,
  "1fae3": 62,
  "1f618": 33,
  "1f60a": 33,
  "1f607": 44,
  "1f609": 25,
  "1f92a": 25,
  "1f622": 29,
  "1f62d": 32,
  "1f979": 31,
  "1f621": 46,
  "1f92c": 25,
  "1f624": 21,
  "1f971": 25,
  "1f630": 67,
  "1f605": 27,
  "1f633": 21,
  "1fae0": 69,
  "2708_fe0f": 0,
};

// The frame that shows the sticker best, for its still: some animations start from nothing (a cake that grows, hands
// that rise into view). Each frame is scored by how much coloured picture it has; the first frame stays unless another
// has clearly more.
function posterFrame(data, frames, bytes) {
  const score = (f) => {
    let s = 0;
    for (let p = f * bytes; p < (f + 1) * bytes; p += 16) {
      const a = data[p + 3] / 255;
      const hi = Math.max(data[p], data[p + 1], data[p + 2]);
      const lo = Math.min(data[p], data[p + 1], data[p + 2]);
      s += a * (0.35 + (hi - lo) / 255 + (0.4 * hi) / 255);
    }
    return s;
  };
  const scores = Array.from({ length: frames }, (_, f) => score(f));
  let best = 0;
  for (let f = 1; f < frames; f++) if (scores[f] > scores[best]) best = f;
  return scores[best] > scores[0] * 1.2 ? best : 0;
}

async function make(id) {
  const animated = path.join(OUT, `${id}.webp`);
  const still = path.join(OUT, "still", `${id}.webp`);
  if (fs.existsSync(animated) && fs.existsSync(still)) return;
  const input = await source(id);
  const meta = await sharp(input, { animated: true }).metadata();
  const frames = meta.pages ?? 1;
  const delays = meta.delay ?? Array(frames).fill(40);
  const { data } = await sharp(input, { animated: true }).resize(SIZE, SIZE, { kernel: "lanczos3" }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const bytes = SIZE * SIZE * 4;
  const start = Math.min(frames - 1, POSTER[id] ?? posterFrame(data, frames, bytes));
  // The loop starts at its poster frame, so the still and the animation's first frame are the same picture.
  const frame = (i) => data.subarray(((start + i) % frames) * bytes, ((start + i) % frames + 1) * bytes);
  const delayAt = (i) => delays[(start + i) % frames];
  const encode = (step) => {
    const kept = [];
    const delay = [];
    for (let i = 0; i < frames; i += step) {
      kept.push(frame(i));
      let d = 0;
      for (let j = i; j < Math.min(frames, i + step); j++) d += delayAt(j);
      delay.push(d);
    }
    return sharp(Buffer.concat(kept), { raw: { width: SIZE, height: SIZE * kept.length, channels: 4, pageHeight: SIZE } })
      .webp({ quality: 38, alphaQuality: 50, effort: 6, minSize: true, smartSubsample: true, loop: 0, delay })
      .toBuffer();
  };
  let out = await encode(2);
  if (out.length > BUDGET) out = await encode(3);
  fs.writeFileSync(animated, out);
  await sharp(frame(0), { raw: { width: SIZE, height: SIZE, channels: 4 } })
    .webp({ quality: 82, alphaQuality: 90, effort: 6, smartSubsample: true })
    .toFile(still);
}

let total = 0;
for (const id of ids) {
  await make(id);
  const size = fs.statSync(path.join(OUT, `${id}.webp`)).size + fs.statSync(path.join(OUT, "still", `${id}.webp`)).size;
  total += size;
  console.log(id, `${Math.round(size / 1024)} KB`);
}
console.log(`${ids.length} stickers, ${(total / 1024 / 1024).toFixed(1)} MB`);
