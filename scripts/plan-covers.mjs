// The plans' covers (lib/plan-rules.ts PLAN_COVERS): eight illustrated scenes drawn as SVG, photographed by Chromium and kept as
// WebP for the website (public/plan-covers) and the Android app (assets/plan-covers). Each is darker at its foot, where a plan's
// title sits in white. Run: CHROME_PATH=/path/to/chromium node scripts/plan-covers.mjs
import { chromium } from "playwright-core";
import fs from "node:fs";
import sharp from "sharp";
const W = 1200, H = 750;
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const grain = (op = 0.09) => `<filter id="g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="table" tableValues="0 ${op}"/></feComponentTransfer></filter><rect width="${W}" height="${H}" filter="url(#g)" style="mix-blend-mode:overlay"/>`;
const shade = `<linearGradient id="sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0.45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.42"/></linearGradient><rect width="${W}" height="${H}" fill="url(#sh)"/>`;
// A ridge line across the width: a smooth random walk.
function ridge(y, amp, wl, s, close = H) {
  seed = s; let d = `M0 ${close} L0 ${y}`;
  const n = 14; let prev = y;
  for (let i = 1; i <= n; i++) {
    const x = (i / n) * W; const ny = y + (rnd() - 0.5) * amp * 2 + Math.sin(i / wl) * amp * 0.6;
    const cx = x - W / n / 2; d += ` Q${cx.toFixed(1)} ${prev.toFixed(1)} ${x.toFixed(1)} ${((prev + ny) / 2).toFixed(1)}`; prev = ny;
  }
  return d + ` L${W} ${close} Z`;
}
const covers = [];
// 0 Dusk: plum sky warming to coral, a low sun, hills going back in haze.
covers.push(`<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1338"/><stop offset="0.45" stop-color="#7a2d62"/><stop offset="0.78" stop-color="#e2667a"/><stop offset="1" stop-color="#ffb38a"/></linearGradient><radialGradient id="sun" cx="0.72" cy="0.6" r="0.5"><stop offset="0" stop-color="#ffe3b3" stop-opacity="1"/><stop offset="0.12" stop-color="#ffc58f" stop-opacity="0.9"/><stop offset="0.5" stop-color="#ff8a7a" stop-opacity="0"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#sky)"/><rect width="${W}" height="${H}" fill="url(#sun)"/><circle cx="864" cy="440" r="58" fill="#fff1d6"/>
<path d="${ridge(470, 26, 2.2, 11)}" fill="#c4507a" opacity="0.85"/><path d="${ridge(520, 34, 1.7, 23)}" fill="#8e3566"/><path d="${ridge(585, 30, 2.6, 37)}" fill="#5c2350"/><path d="${ridge(650, 24, 1.3, 51)}" fill="#33163a"/>`);
// 1 Lagoon: calm water to the horizon under a pale moon, light laid on the water in streaks.
{ let streaks = ""; seed = 5; for (let i = 0; i < 26; i++) { const y = 430 + i * 12 + rnd() * 6; const w = 30 + (i * 9) * rnd() + 20; streaks += `<rect x="${(760 - w / 2 + (rnd() - 0.5) * 30).toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="${2 + i * 0.12}" rx="2" fill="#d8fff6" opacity="${(0.55 - i * 0.018).toFixed(2)}"/>`; }
covers.push(`<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#062b36"/><stop offset="0.55" stop-color="#14707c"/><stop offset="0.565" stop-color="#7fd8cc"/><stop offset="0.6" stop-color="#1b6f78"/><stop offset="1" stop-color="#05222b"/></linearGradient><radialGradient id="m" cx="0.63" cy="0.3" r="0.4"><stop offset="0" stop-color="#c9fff3" stop-opacity="0.55"/><stop offset="1" stop-color="#c9fff3" stop-opacity="0"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#sky)"/><rect width="${W}" height="${H}" fill="url(#m)"/><circle cx="760" cy="230" r="46" fill="#e9fffa"/>${streaks}`); }
// 2 Dunes: desert at golden hour, each dune lit on one side and in shade on the other.
{ let d = ""; const cols = [["#ffcf7a", "#d9822f"], ["#f2a44f", "#b85a1f"], ["#d9772f", "#8f3a13"], ["#a9461b", "#5e1e0b"]];
  cols.forEach(([lit, dark], i) => { const y = 330 + i * 95; d += `<path d="${ridge(y, 40, 1.6 + i * 0.4, 61 + i * 7)}" fill="${dark}"/><path d="${ridge(y + 10, 40, 1.6 + i * 0.4, 61 + i * 7)}" fill="${lit}" opacity="0.5"/>`; });
  covers.push(`<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a1f0e"/><stop offset="0.5" stop-color="#e3743a"/><stop offset="1" stop-color="#ffd59a"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#sky)"/><circle cx="320" cy="260" r="70" fill="#fff0c4" opacity="0.95"/><circle cx="320" cy="260" r="150" fill="#ffe2a0" opacity="0.18"/>${d}`); }
// 3 Grove: pines in morning mist, rows fading back.
{ let rows = ""; const tones = ["#cfe9b9", "#8cbf84", "#4f8a58", "#1f4a30"];
  tones.forEach((col, r) => { seed = 90 + r * 13; const base = 330 + r * 110; let p = ""; for (let x = -40; x < W + 60; x += 70 + rnd() * 90) { const h = 120 + rnd() * 110 + r * 20; const w = h * 0.34; p += `M${x.toFixed(0)} ${base + 60} L${(x + w / 2).toFixed(0)} ${(base + 60 - h).toFixed(0)} L${(x + w).toFixed(0)} ${base + 60} Z `; } rows += `<path d="${p}" fill="${col}"/><rect x="0" y="${base + 58}" width="${W}" height="${H}" fill="${col}"/><rect width="${W}" height="${H}" fill="#e6f5dc" opacity="${r < 3 ? 0.1 : 0}"/>`; });
  covers.push(`<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9f6d9"/><stop offset="1" stop-color="#a7cf95"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#sky)"/><circle cx="930" cy="170" r="60" fill="#fffbe6" opacity="0.9"/>${rows}`); }
// 4 City night: a skyline with lit windows under stars.
{ let s = "", b = ""; seed = 3; for (let i = 0; i < 120; i++) s += `<circle cx="${(rnd() * W).toFixed(0)}" cy="${(rnd() * 380).toFixed(0)}" r="${(0.6 + rnd() * 1.6).toFixed(1)}" fill="#fff" opacity="${(0.3 + rnd() * 0.7).toFixed(2)}"/>`;
  seed = 17; for (const layer of [{ y: 360, col: "#1f2a44", win: 0.18 }, { y: 430, col: "#141b2e", win: 0.45 }]) { for (let x = -20; x < W; ) { const w = 50 + rnd() * 90; const h = 120 + rnd() * 260; const top = H - (H - layer.y) - h * 0.6; b += `<rect x="${x.toFixed(0)}" y="${top.toFixed(0)}" width="${w.toFixed(0)}" height="${(H - top).toFixed(0)}" fill="${layer.col}"/>`; for (let wy = top + 14; wy < H - 10; wy += 22) for (let wx = x + 10; wx < x + w - 12; wx += 16) if (rnd() < layer.win) b += `<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="7" height="10" rx="1" fill="#ffd98a" opacity="${(0.55 + rnd() * 0.45).toFixed(2)}"/>`; x += w + 4; } }
  covers.push(`<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070a18"/><stop offset="0.7" stop-color="#26335c"/><stop offset="1" stop-color="#4a4a7a"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#sky)"/>${s}<circle cx="980" cy="120" r="36" fill="#f4f1ff"/><circle cx="994" cy="112" r="34" fill="#0d1226"/>${b}`); }
// 5 Bloom: large flowers, crisp, five petals each, on deep rose; one big one off to the right.
{ let p = ""; seed = 41; const flower = (cx, cy, r, rot, col, centre, op) => { let g = `<g transform="rotate(${rot} ${cx} ${cy})" opacity="${op}">`; for (let k = 0; k < 5; k++) g += `<ellipse cx="${cx}" cy="${cy - r * 0.55}" rx="${r * 0.36}" ry="${r * 0.58}" transform="rotate(${k * 72} ${cx} ${cy})" fill="${col}"/>`; return g + `<circle cx="${cx}" cy="${cy}" r="${r * 0.16}" fill="${centre}"/></g>`; };
  const spots = [[930, 250, 260, "#ffc9d6"], [150, 120, 120, "#f28aa8"], [560, 90, 80, "#ffd9c7"], [1120, 620, 150, "#e9668e"], [700, 520, 95, "#ffb3c6"], [330, 610, 70, "#ffd1dc"], [60, 470, 90, "#ff9fb8"], [470, 330, 55, "#ffe3ea"]];
  for (const [x, y, r, col] of spots) p += `<g filter="url(#ds)">${flower(x, y, r, Math.round(rnd() * 72), col, "#ffe08a", 0.92)}</g>`;
  covers.push(`<defs><radialGradient id="bg" cx="0.7" cy="0.3" r="0.9"><stop offset="0" stop-color="#b8436c"/><stop offset="1" stop-color="#3d0f22"/></radialGradient><filter id="ds" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="10" stdDeviation="14" flood-color="#2a0614" flood-opacity="0.45"/></filter></defs><rect width="${W}" height="${H}" fill="url(#bg)"/>${p}`); }
// 6 Confetti: a party on deep indigo, ribbons and pieces falling.
{ let c = ""; seed = 77; const cols = ["#ffd166", "#ef476f", "#06d6a0", "#8ecbff", "#ffffff", "#c79bff"]; for (let i = 0; i < 140; i++) { const x = rnd() * W, y = rnd() * H, w = 8 + rnd() * 14, h = 4 + rnd() * 8, r = rnd() * 180; c += `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" rx="2" fill="${cols[i % cols.length]}" opacity="${(0.55 + rnd() * 0.45).toFixed(2)}" transform="rotate(${r.toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})"/>`; }
  for (let i = 0; i < 7; i++) { const x = rnd() * W; c += `<path d="M${x.toFixed(0)} -20 C ${(x + 60).toFixed(0)} 120, ${(x - 60).toFixed(0)} 240, ${(x + 30).toFixed(0)} 380" stroke="${cols[i % cols.length]}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.8"/>`; }
  covers.push(`<defs><radialGradient id="bg" cx="0.5" cy="0.2" r="1"><stop offset="0" stop-color="#3a2a8a"/><stop offset="1" stop-color="#0f0b2e"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#bg)"/>${c}`); }
// 7 String lights: warm bulbs on wires over a dim garden evening, soft bokeh behind.
{ let k = "", l = ""; seed = 12; for (let i = 0; i < 40; i++) k += `<circle cx="${(rnd() * W).toFixed(0)}" cy="${(250 + rnd() * 500).toFixed(0)}" r="${(20 + rnd() * 60).toFixed(0)}" fill="#ffb64d" opacity="${(0.06 + rnd() * 0.16).toFixed(2)}"/>`;
  for (const [y0, sag] of [[90, 120], [210, 150]]) { l += `<path d="M-20 ${y0} Q ${W / 2} ${y0 + sag * 2} ${W + 20} ${y0}" stroke="#2c1a10" stroke-width="3" fill="none"/>`; for (let i = 1; i < 14; i++) { const t = i / 14; const x = -20 + t * (W + 40); const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * y0; l += `<circle cx="${x.toFixed(0)}" cy="${(y + 16).toFixed(0)}" r="26" fill="#ffcf73" opacity="0.18"/><circle cx="${x.toFixed(0)}" cy="${(y + 16).toFixed(0)}" r="9" fill="#fff1c4"/>`; } }
  covers.push(`<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f140f"/><stop offset="1" stop-color="#4a2814"/></linearGradient><filter id="b"><feGaussianBlur stdDeviation="14"/></filter></defs><rect width="${W}" height="${H}" fill="url(#bg)"/><g filter="url(#b)">${k}</g>${l}`); }

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const page = await browser.newPage({ viewport: { width: W, height: H } });
const web = new URL("../public/plan-covers/", import.meta.url);
const app = new URL("../native/android/app/src/main/assets/plan-covers/", import.meta.url);
fs.mkdirSync(web, { recursive: true });
fs.mkdirSync(app, { recursive: true });
for (const [i, body] of covers.entries()) {
  await page.setContent(`<html><body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}${grain()}</svg></body></html>`);
  const png = await page.screenshot();
  await sharp(png).webp({ quality: 80 }).toFile(new URL(`${i}.webp`, web).pathname);
  await sharp(png).resize(900).webp({ quality: 78 }).toFile(new URL(`${i}.webp`, app).pathname);
}
await browser.close();
console.log("drawn", covers.length);
