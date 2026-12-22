// Unit checks for the shared looks (lib/look.ts): the status colours (twelve bold ones that carry white words at 4.5:1 or
// better, and one light one for dark words), the backgrounds updates were shared on before (still drawn), and the chat
// themes (the background grid, the shapes and solid colours still drawn, a photo, and the old washes still drawn). No
// server needed:
//   node --experimental-strip-types e2e/looks.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ARTWORK_WALLPAPERS, GLASS_WALLPAPERS, PHOTO_WALLPAPERS, DEFAULT_STATUS_BACKGROUND, STATUS_BACKGROUNDS, STATUS_BACKGROUND_IDS, WALLPAPERS, findWallpaper, isLightStatus, photoWallpaperId, statusBackground } from "../lib/look.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

let failed = 0;
const check = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

// WCAG contrast of white on an sRGB colour.
const channel = (v) => {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const luminance = ([r, g, b]) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
const contrast = (a, b) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const rgb = (hex) => [0, 2, 4].map((i) => parseInt(hex.slice(1 + i, 3 + i), 16));

// ----- Status colours -----
const want = ["teal", "green", "blue", "indigo", "violet", "magenta", "rose", "coral", "orange", "amber", "slate", "midnight", "cream"];
check(STATUS_BACKGROUND_IDS.join() === want.join(), "thirteen status colours, in the composer's order", STATUS_BACKGROUND_IDS.join());
check(DEFAULT_STATUS_BACKGROUND === "teal", "a new text update starts on Teal");
const weak = [];
for (const id of STATUS_BACKGROUND_IDS) {
  const css = STATUS_BACKGROUNDS[id];
  const base = /#[0-9a-f]{6}/i.exec(css)?.[0];
  if (!base) {
    weak.push(`${id}: no colour`);
    continue;
  }
  // The wash's lightest point is the colour mixed with 4% white.
  const top = rgb(base).map((v) => v * 0.96 + 255 * 0.04);
  if (id === "cream") {
    if (contrast(rgb(base), [29, 27, 24]) < 7) weak.push(`${id} with dark words`);
  } else if (contrast(top, [255, 255, 255]) < 4.5) weak.push(`${id} ${contrast(top, [255, 255, 255]).toFixed(2)}`);
}
check(weak.length === 0, "every bold colour carries white words at 4.5:1 or better, and Cream carries dark ones", weak.join(", "));
check(STATUS_BACKGROUND_IDS.every((id) => STATUS_BACKGROUNDS[id].startsWith("linear-gradient(165deg")), "each is one flat colour with a gentle wash, not a radial glow");
check(isLightStatus("cream") && !isLightStatus("teal") && !isLightStatus("midnight"), "only Cream (of the new colours) takes dark words");

// Updates shared on the old backgrounds keep them.
check(statusBackground("plum").includes("#6b3f7a") && statusBackground("dusk").includes("#1f1d1a"), "an update on an old background (Plum, Dusk) is still drawn on it");
check(isLightStatus("paper") && isLightStatus("sand"), "the old light backgrounds (Paper, Sand) still take dark words");
check(statusBackground("nonsense") === STATUS_BACKGROUNDS.teal && statusBackground(undefined) === STATUS_BACKGROUNDS.teal, "an unknown background draws as the default");

// ----- Chat themes -----
const ids = WALLPAPERS.map((w) => w.id);
// The background grid: Default, then the pictures in the order they are shown.
const grid = ARTWORK_WALLPAPERS.map((w) => w.id);
check(grid.join() === "default,misty-pines,open-ocean,cream-marble,linen-paper,rainy-night,desert-dunes,ink-mountains,plum-silk,watercolour-wash,milky-way-lake,northern-lights,autumn-birches,pastel-terrazzo,monstera-shadow,sleepy-otter,paper-boats,moss-hillside,tangerine-dunes,blue-tiles,cherry-blossom,night-harbour,lavender-clouds", "the background grid: Default, then the pictures", grid.join());
check(new Set(ids).size === ids.length && grid.every((id) => ids.includes(id)), "every picture in the grid is a theme, and no theme is listed twice");
const night = GLASS_WALLPAPERS.flatMap((w) => (w.css.includes("var(--wp-glass") ? [`${w.id}.webp`, `${w.id}-night.webp`, `thumbs/${w.id}-night.webp`] : []));
const missing = [...PHOTO_WALLPAPERS, ...GLASS_WALLPAPERS, ...ARTWORK_WALLPAPERS].flatMap((w) => [...w.css.matchAll(/\/wallpapers\/([\w-]+)\.webp/g)].map((m) => m[1])).flatMap((f) => [`${f}.webp`, `thumbs/${f}.webp`]).concat(night).filter((f) => !fs.existsSync(path.join(root, "public/wallpapers", f)));
check(missing.length === 0, "every picture in the grid has its file in public/wallpapers", missing.join());
const doodles = findWallpaper("doodles");
check(!!doodles && doodles.css.startsWith('url("data:image/svg+xml,') && doodles.css.includes("384px 384px"), "Doodles is a repeating line-art tile");
const svg = decodeURIComponent((doodles?.css ?? "").slice('url("data:image/svg+xml,'.length).split('")')[0]);
check(/<svg [^>]*width='384' height='384'/.test(svg) && (svg.match(/<use /g) ?? []).length > 60 && !/fill='(?!none)/.test(svg), "the tile is drawn in thin lines, many shapes placed by reference, nothing filled", `${(svg.match(/<use /g) ?? []).length} shapes`);
check(/stroke-opacity='0\.[0-3]\d*'/.test(svg), "its lines are faint, so messages stay easy to read");
check(["sage", "mint", "sky", "iris", "lavender", "blush", "peach", "butter"].every((id) => findWallpaper(id)?.css === `linear-gradient(var(--wp-${id}), var(--wp-${id}))`), "each solid colour is a theme token, with its light and dark shades in app/globals.css");
for (const old of ["paper", "dusk", "ocean", "ember", "moss"]) {
  if (!findWallpaper(old)?.css.includes("radial-gradient")) check(false, `the old theme ${old} still draws`);
}
check(["paper", "dusk", "ocean", "ember", "moss"].every((id) => !ids.includes(id) && findWallpaper(id)), "the old washes are no longer offered, but a chat set to one still draws it");
const patterns = ["dots", "grid", "waves", "rings", "bands", "arches", "blocks", "circles", "triangles", "diamonds"];
check(patterns.every((id) => !ids.includes(id) && findWallpaper(id)?.css.includes(`/wallpapers/${id}.webp`)), "the plain patterns and shapes are no longer offered, but a chat set to one still draws it");
const photo = findWallpaper(photoWallpaperId("abcdefgh1234"));
check(!!photo && photo.css.includes('url("/media/abcdefgh1234")') && photo.css.includes("var(--wp-photo-dim)"), "a photo theme draws the photo, dimmed in the dark theme");

if (failed) {
  console.log(`${failed} failed`);
  process.exitCode = 1;
}
