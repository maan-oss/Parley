// Draws the doodle themes for the Android app, from the website's own CSS: a tile and a whole screen of each, by day and by night,
// into the app's assets/wallpapers. Run it with the website up, after changing a doodle or its colours:
//   PARLEY_URL=http://localhost:3100 CHROME_PATH=... node --experimental-strip-types scripts/app-doodles.mjs
// A picture that comes out all one colour is refused: once a whole set went into the app blank.
import { chromium } from "playwright-core";
import fs from "node:fs";
import { DOODLE_WALLPAPERS } from "../lib/look.ts";
const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = new URL("../native/android/app/src/main/assets/wallpapers/", import.meta.url).pathname;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2 });
await page.goto(`${BASE}/welcome`);
for (const w of DOODLE_WALLPAPERS)
  for (const [mark, dark] of [["l", false], ["d", true]])
    for (const [kind, wide, high, css] of [["tiles", 108, 144, w.preview], ["full", 393, 852, w.css]]) {
      const urls = [...css.matchAll(/url\("([^"]+)"\)/g)].map((m) => m[1]);
      await page.evaluate(async ({ css, dark, wide, high, urls }) => {
        document.documentElement.classList.toggle("dark", dark);
        document.querySelector("#doodle")?.remove();
        await Promise.all(urls.map((u) => new Promise((ok, no) => { const i = new Image(); i.onload = ok; i.onerror = () => no(new Error(`no picture ${u}`)); i.src = u; })));
        const d = document.createElement("div");
        d.id = "doodle";
        d.style.cssText = `position:fixed;left:0;top:0;width:${wide}px;height:${high}px;z-index:2147483647;`;
        d.style.background = `${css}, var(--background)`.replace(/, var\(--background\)$/, "");
        document.body.append(d);
        await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
      }, { css, dark, wide, high, urls });
      const png = (await page.screenshot({ clip: { x: 0, y: 0, width: wide, height: high } })).toString("base64");
      const { webp, spread } = await page.evaluate(async (png) => {
        const i = new Image();
        i.src = `data:image/png;base64,${png}`;
        await i.decode();
        const c = document.createElement("canvas");
        [c.width, c.height] = [i.naturalWidth, i.naturalHeight];
        const x = c.getContext("2d");
        x.drawImage(i, 0, 0);
        const px = x.getImageData(0, 0, c.width, c.height).data;
        let lo = 255, hi = 0;
        for (let k = 1; k < px.length; k += 4) { lo = Math.min(lo, px[k]); hi = Math.max(hi, px[k]); }
        return { webp: c.toDataURL("image/webp", 0.86).split(",")[1], spread: hi - lo };
      }, png);
      if (spread < 20) throw new Error(`${w.id} ${kind} ${mark} came out blank`);
      fs.writeFileSync(`${OUT}${kind}/${w.id}-${mark}.webp`, Buffer.from(webp, "base64"));
    }
await browser.close();
console.log("doodles drawn", DOODLE_WALLPAPERS.length);
