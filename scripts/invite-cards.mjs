// What moves over an invite, each caught at one moment as a see-through picture the size of a link's card (assets/og/fx, laid over the
// card by lib/og-plan.tsx). Run again when lib/invite-scenes.ts changes how one looks:  node scripts/invite-cards.mjs
import { readFile, writeFile } from "node:fs/promises";
import { chromium } from "playwright-core";
import sharp from "sharp";
import ts from "typescript";
const js = async (f) =>
  ts.transpileModule(await readFile(f, "utf8"), { compilerOptions: { module: "ESNext", target: "ES2022" } }).outputText.replace(/from "\.\/([a-z-]+)"/g, 'from "http://x/lib/$1.js"');
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const page = await browser.newPage();
await page.route("http://x/**", async (r) => {
  const p = new URL(r.request().url()).pathname;
  if (p === "/") return r.fulfill({ contentType: "text/html", body: "<canvas></canvas>" });
  if (p.startsWith("/lib/")) return r.fulfill({ contentType: "text/javascript", body: await js(p.slice(1).replace(/js$/, "ts")) });
  if (!p.startsWith("/invites/")) return r.abort();
  return r.fulfill({ body: await readFile(`public${p}`) });
});
await page.goto("http://x/");
// The moment each looks its best at, how large its pieces are (a card is seen small), and how many.
const HOW = { wedding: [60, 1.45, 2], garlands: [60, 1.45, 2], fireworks: [2.5, 1.7, 1], stars: [6.2, 2, 2], confetti: [2.3, 1.9, 2], balloons: [3.1, 1.7, 1], petals: [60, 2.1, 2], hearts: [60, 2.1, 2], snow: [60, 1.9, 2], sky: [60, 1.7, 1], lamps: [60, 1.6, 1], lanterns: [60, 1.5, 1], mandala: [60, 1.35, 2] };
const list = await page.evaluate(async () => (await import("http://x/lib/invite-scenes.js")).EFFECTS);
for (const fx of list) {
  if (fx === "none") continue;
  const url = await page.evaluate(
    async ([fx, [o, large, much]]) => {
      const m = await import("http://x/lib/invite-scenes.js");
      const c = document.querySelector("canvas");
      c.width = 1200;
      c.height = 630;
      const g = c.getContext("2d");
      const s = { scene: null, fx, open: "none", much };
      const art = {};
      for (const n of m.styleArt(s)) {
        const i = new Image();
        i.src = `/invites/${n}.webp`;
        await i.decode();
        art[n] = i;
      }
      m.drawInvite(g, s, art, 1200, 630, fx === "stars" ? 92.4 : 60, o, [], [0, 0], large);
      return c.toDataURL("image/png");
    },
    [fx, HOW[fx]],
  );
  const out = await sharp(Buffer.from(url.split(",")[1], "base64")).webp({ quality: 84, alphaQuality: 90, effort: 6 }).toBuffer();
  await writeFile(`assets/og/fx/${fx}.webp`, out);
  console.log(fx, Math.round(out.length / 1024) + " KB");
}
await browser.close();
