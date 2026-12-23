// The website's chat themes drawn by the website's own CSS (localhost:3100): every tile, and the drawn (not pictured) themes
// full size, each in the light theme and the dark, as PNGs for the native app.
import { createRequire } from "node:module";
import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const [, , listPath, out] = process.argv;
const { walls } = JSON.parse(fs.readFileSync(listPath, "utf8"));
fs.mkdirSync(`${out}/tiles`, { recursive: true });
fs.mkdirSync(`${out}/full`, { recursive: true });
const b = await chromium.launch();
const page = await b.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2 });
await page.goto("http://localhost:3100/welcome", { waitUntil: "networkidle" });
await page.evaluate(() => { document.body.innerHTML = '<div id="t" style="position:fixed;left:0;top:0;width:108px;height:144px"></div><div id="f" style="position:fixed;left:0;top:0;width:393px;height:852px;display:none"></div>'; document.body.style.background = "transparent"; document.documentElement.style.background = "transparent"; });
const drawn = new Set(["doodles", "paper", "dusk", "ocean", "ember", "moss"]);
for (const dark of [false, true]) {
  await page.evaluate((d) => document.documentElement.classList.toggle("dark", d), dark);
  const k = dark ? "d" : "l";
  for (const w of walls) {
    const tile = w.css === "none" ? "var(--background)" : `${w.tile}, var(--background)`;
    await page.evaluate((bg) => { const t = document.getElementById("t"); t.style.display = "block"; t.style.background = bg; document.getElementById("f").style.display = "none"; }, tile);
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(60);
    await page.locator("#t").screenshot({ path: `${out}/tiles/${w.id}-${k}.png` });
    if (w.id.startsWith("plus-") || w.id.startsWith("doodle-") || drawn.has(w.id)) {
      await page.evaluate((bg) => { document.getElementById("t").style.display = "none"; const f = document.getElementById("f"); f.style.display = "block"; f.style.background = bg; }, `${w.css}, transparent`);
      await page.waitForTimeout(120);
      await page.locator("#f").screenshot({ path: `${out}/full/${w.id}-${k}.png`, omitBackground: true });
    }
  }
}
await b.close();
console.log("done");
