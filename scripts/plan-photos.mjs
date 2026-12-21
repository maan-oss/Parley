// The plans' photographic backgrounds (lib/plan-rules.ts PLAN_PHOTOS), shelved after the illustrated and the colour ones.
// Takes a folder of pictures (taken in name order), and writes each as WebP for the website (public/plan-covers) and the
// Android app (assets/plan-covers), with a small copy (t<n>.webp) for the shelves in Add background. Prints the colour each
// page takes from its picture (plan-parts.tsx COVER_TINTS, the same sum as tintOf there) and the colour shown while it loads.
// Run: node scripts/plan-photos.mjs /path/to/pictures
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const FIRST = 16;
const from = process.argv[2];
if (!from) throw new Error("the folder of pictures?");
const files = fs.readdirSync(from).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort();
const web = new URL("../public/plan-covers/", import.meta.url).pathname;
const app = new URL("../native/android/app/src/main/assets/plan-covers/", import.meta.url).pathname;

const hex = (r, g, b) => "#" + [r, g, b].map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, "0")).join("");
// plan-parts.tsx tintOf, to a hex colour.
function tint(r, g, b) {
  const mx = Math.max(r, g, b) / 255, mn = Math.min(r, g, b) / 255, d = mx - mn;
  let h = 0;
  if (d) {
    if (mx === r / 255) h = (((g - b) / 255 / d) % 6) * 60;
    else if (mx === g / 255) h = ((b - r) / 255 / d + 2) * 60;
    else h = ((r - g) / 255 / d + 4) * 60;
    if (h < 0) h += 360;
  }
  let s = mx ? d / mx : 0;
  if (s > 0.07) s = Math.min(0.82, s * 1.2 + 0.1);
  const v = Math.min(0.5, Math.max(0.3, mx));
  const c = v * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = v - c;
  const [R, G, B] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return hex((R + m) * 255, (G + m) * 255, (B + m) * 255);
}

const tints = [], grounds = [];
for (const [k, f] of files.entries()) {
  const n = FIRST + k;
  // 3:4, as the illustrated ones are, cut from the middle.
  const src = sharp(path.join(from, f)).rotate().resize(1200, 1600, { fit: "cover", withoutEnlargement: false });
  const full = await src.toBuffer();
  await sharp(full).webp({ quality: 80 }).toFile(path.join(web, `${n}.webp`));
  await sharp(full).resize(900).webp({ quality: 78 }).toFile(path.join(app, `${n}.webp`));
  const small = await sharp(full).resize(264).webp({ quality: 72 }).toBuffer();
  fs.writeFileSync(path.join(web, `t${n}.webp`), small);
  fs.writeFileSync(path.join(app, `t${n}.webp`), small);
  // The lower five eighths, averaged (tintFromImage reads an 8 by 8 copy from its fourth row down).
  const { data } = await sharp(full).resize(8, 8, { fit: "fill" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  let r = 0, g = 0, b = 0, c = 0;
  for (let i = 3 * 8 * 3; i < data.length; i += 3) { r += data[i]; g += data[i + 1]; b += data[i + 2]; c++; }
  tints.push(tint(r / c, g / c, b / c));
  const all = await sharp(full).resize(1, 1, { fit: "fill" }).removeAlpha().raw().toBuffer();
  grounds.push(hex(all[0] * 0.6, all[1] * 0.6, all[2] * 0.6));
  console.log(n, f);
}
console.log("tints", JSON.stringify(tints));
console.log("grounds", JSON.stringify(grounds));
