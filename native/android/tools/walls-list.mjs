// Every chat theme as the website draws it (lib/look.ts), for the native app's tiles and drawn pictures.
import * as L from "/home/claude/parley/lib/look.ts";
const src = await import("node:fs").then((fs) => fs.readFileSync("/home/claude/parley/lib/look.ts", "utf8"));
const leg = src.slice(src.indexOf("const LEGACY_WALLPAPERS"), src.indexOf("const PHOTO_WALLPAPER"));
const legacyIds = [...leg.matchAll(/id: "([a-z-]+)"/g)].map((m) => m[1]);
const all = [...L.WALLPAPERS, ...L.PLUS_WALLPAPERS, ...legacyIds.map((id) => L.findWallpaper(id))].filter(Boolean);
const out = all.map((w) => ({ id: w.id, css: w.css, tile: L.wallpaperTile(w), accent: w.accent ?? null, label: w.label, file: (/\/wallpapers\/([a-z0-9-]+)\.webp/.exec(w.css) ?? [])[1] ?? null }));
console.log(JSON.stringify({ walls: out, artwork: L.ARTWORK_WALLPAPERS.map((w) => w.id), plus: L.PLUS_WALLPAPERS.map((w) => w.id), legacy: legacyIds }));
