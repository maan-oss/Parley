// Sends 99 photos at once, the most an album takes. Checks the progress pill, the album grid with its
// "+95" tile, the viewer stepping through and closing, and that Ben sees the same album.
import { chromium } from "playwright-core";
import os from "node:os";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "album");
const N = Number(process.env.N ?? 99);
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Lovelace", handle: `ada${R}`, pw: "album-Pass-1" };
const BEN = { name: "Ben Okafor", handle: `ben${R}`, pw: "album-Pass-2" };
const T = 240000;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const log = (ok, label, extra = "") => {
  if (!ok) process.exitCode = 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

async function signUp(page, who) {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await page.locator("#auth-birthDate").fill("2000-01-01");
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("First name", { exact: true }).fill(who.name);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  // A new account opens on the first-run setup. These tests skip it.
  await page.waitForURL("**/setup", { timeout: 30000 });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: 30000 });
}

// Small coloured frames, written to disk so the file input gets real files.
async function makeImages(page, count) {
  const urls = await page.evaluate((n) => {
    const out = [];
    for (let i = 0; i < n; i++) {
      const c = document.createElement("canvas");
      const w = [1600, 1200, 900, 1000][i % 4];
      const h = [1000, 900, 1200, 1000][i % 4];
      c.width = w;
      c.height = h;
      const g = c.getContext("2d");
      const hue = (i * 37) % 360;
      const grad = g.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, `hsl(${hue} 70% 60%)`);
      grad.addColorStop(1, `hsl(${(hue + 60) % 360} 75% 35%)`);
      g.fillStyle = grad;
      g.fillRect(0, 0, w, h);
      g.fillStyle = "rgba(255,255,255,0.85)";
      g.font = "bold 160px sans-serif";
      g.fillText(String(i + 1), 60, h - 80);
      out.push(c.toDataURL("image/jpeg", 0.85));
    }
    return out;
  }, count);
  const dir = path.join(OUT, "files");
  fs.mkdirSync(dir, { recursive: true });
  return urls.map((d, i) => {
    const file = path.join(dir, `photo-${String(i + 1).padStart(3, "0")}.jpg`);
    fs.writeFileSync(file, Buffer.from(d.split(",")[1], "base64"));
    return file;
  });
}

const ctxA = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const ctxB = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

try {
  await signUp(A, ADA);
  await signUp(B, BEN);
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: 30000 });
  await B.goto(`${BASE}/new/chat`);
  await B.getByPlaceholder("Name or username").fill(ADA.handle);
  await B.locator(`button:has-text("${ADA.name}")`).first().click();
  await B.waitForURL(/\/chats\/[^/?]+/, { timeout: 30000 });
  await B.getByLabel("Message", { exact: true }).waitFor();

  const files = await makeImages(A, N);
  await A.getByLabel("Message", { exact: true }).waitFor();
  const t0 = Date.now();
  await A.locator('input[type=file][accept="image/*,video/*"]').first().setInputFiles(files);

  // Several photos open the tray first, where they can be arranged and captioned. Send goes with it, as one album.
  await A.getByPlaceholder("Add a caption").waitFor({ timeout: 30000 });
  await A.getByRole("button", { name: "Send", exact: true }).last().click();

  // The progress pill appears while the photos are converted and sent.
  const pill = A.getByText(/Sending \d+ photos|Sending photos/).first();
  const sawPill = await pill.waitFor({ timeout: 20000 }).then(() => true).catch(() => false);
  log(sawPill, "progress pill shows while the photos send");
  if (sawPill) await A.screenshot({ path: path.join(OUT, "1-a-sending.png") });

  // The album is ready when its grid has the first four tiles and the "+N" count.
  const tiles = A.locator('button[aria-label^="Open photo "]');
  await tiles.first().waitFor({ timeout: T });
  await A.getByText(`+${N - 4}`, { exact: true }).waitFor({ timeout: T });
  const secs = ((Date.now() - t0) / 1000).toFixed(1);
  log(true, `album of ${N} photos renders with a +${N - 4} tile`, `${secs}s from pick to album`);
  // The tiles sit under the sending overlay until every photo is on the server. Uploads to a remote store take longer than
  // local disk, so wait for the overlay to clear before tapping a tile.
  if (sawPill) await pill.waitFor({ state: "detached", timeout: T });
  await A.waitForTimeout(800);
  await A.screenshot({ path: path.join(OUT, "2-a-album.png") });

  // Open the viewer on the first photo, then close it with Escape while sampling the photo's
  // size each frame. The photo should fly back into its tile rather than vanish.
  await tiles.first().click();
  const viewer = A.getByRole("dialog", { name: /Photo \d+ of/ });
  await viewer.waitFor({ timeout: 10000 });
  log(true, "tapping a tile opens the viewer on that photo", await viewer.getAttribute("aria-label"));
  await A.waitForTimeout(700);
  await A.screenshot({ path: path.join(OUT, "3-a-viewer.png") });
  const src = await viewer.locator("img").first().getAttribute("src");
  const sampling = A.evaluate((photo) => new Promise((resolve) => {
    const out = [];
    const t0 = performance.now();
    const step = () => {
      const rects = [...document.querySelectorAll(`img[src="${photo}"]`)].map((img) => {
        const r = img.getBoundingClientRect();
        // The flight crops the photo to the tile's shape as it goes (a clip-path inset): the width seen is the box's
        // less the inset each side, scaled as the photo is.
        const inset = /inset\(\s*[\d.]+px\s+([\d.]+)px/.exec(getComputedStyle(img).clipPath);
        const side = inset ? parseFloat(inset[1]) * (r.width / (img.offsetWidth || r.width)) : 0;
        return { w: Math.round(r.width - 2 * side), x: Math.round(r.x + side), viewer: !!img.closest("[role=dialog]") };
      });
      out.push({ t: Math.round(performance.now() - t0), rects });
      if (performance.now() - t0 < 700) requestAnimationFrame(step);
      else resolve(out);
    };
    requestAnimationFrame(step);
  }), src);
  await A.keyboard.press("Escape");
  const frames = await sampling;
  // The viewer's photo must pass through in-between sizes and reach the tile's size before it goes.
  const sizes = frames.flatMap((f) => f.rects.filter((r) => r.viewer).map((r) => r.w));
  const flew = sizes.length > 0 && sizes.some((w) => w > 200 && w < 900) && Math.min(...sizes) <= 160;
  log(flew, "closing flies the photo back into its tile", sizes.length ? `${Math.max(...sizes)}px down to ${Math.min(...sizes)}px` : "no frames");
  await viewer.waitFor({ state: "detached", timeout: 5000 }).then(
    () => log(true, "Escape closes the viewer"),
    () => log(false, "Escape closes the viewer"),
  );

  // Reopen, step on with the arrow keys, then close.
  await tiles.first().click();
  await viewer.waitFor({ timeout: 10000 });
  await A.waitForTimeout(500);
  for (let i = 0; i < 3; i++) await A.keyboard.press("ArrowRight");
  await A.waitForTimeout(500);
  const label = await viewer.getAttribute("aria-label");
  log(label === `Photo 4 of ${N}`, "arrow keys step through the album", label);
  // Which of how many is plain words at the foot, over the strip of small pictures.
  log((await viewer.locator("[data-photo-count]").innerText()) === `4 of ${N}`, "4 of N in plain words");
  const strip = viewer.locator("[data-film-strip]");
  await strip.getByRole("button", { name: `Photo 6 of ${N}`, exact: true }).click();
  await A.waitForTimeout(600);
  log((await viewer.getAttribute("aria-label")) === `Photo 6 of ${N}`, "a small picture tapped goes to its photo");
  const sb = await strip.boundingBox();
  await A.mouse.move(sb.x + sb.width / 2 + 40, sb.y + 19); await A.mouse.down(); await A.mouse.move(sb.x + sb.width / 2 - 100, sb.y + 19, { steps: 12 }); await A.mouse.up();
  await A.waitForTimeout(600);
  const ran = await viewer.getAttribute("aria-label");
  log(/^Photo (10|11|12) of/.test(ran), "the strip drawn along runs through them", ran);
  await A.screenshot({ path: path.join(OUT, "3b-a-strip.png") });
  await viewer.getByRole("button", { name: "Star", exact: true }).click();
  await viewer.getByRole("button", { name: "Unstar", exact: true }).waitFor({ timeout: 5000 });
  log(true, "starred from the photo");
  await A.keyboard.press("Escape");
  await viewer.waitFor({ state: "detached", timeout: 5000 }).catch(() => {});

  // Ben gets the same album.
  await B.getByText(`+${N - 4}`, { exact: true }).waitFor({ timeout: T });
  log(true, "Ben receives the album with the same count");
  await B.waitForTimeout(800);
  await B.screenshot({ path: path.join(OUT, "4-b-album.png") });

  // Photos and videos picked together go as one album, the videos playing in it.
  const clip = path.join(OUT, "clip.webm");
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-f", "lavfi", "-i", "testsrc2=duration=3:size=640x480:rate=24", "-c:v", "libvpx", "-b:v", "1M", clip]);
  await A.locator('input[type=file][accept="image/*,video/*"]').first().setInputFiles([files[0], clip, files[1]]);
  await A.locator("[data-tray-clip]").waitFor({ timeout: 30000 });
  log((await A.locator("[data-tray-id]").count()) === 3 && (await A.getByRole("dialog", { name: "Send video" }).count()) === 0, "a video picked with photos waits in the box beside them");
  await A.screenshot({ path: path.join(OUT, "5-a-mixed-tray.png") });
  await A.getByRole("button", { name: "Send", exact: true }).last().click();
  await B.locator("[data-album-clip]").waitFor({ timeout: T });
  await B.waitForTimeout(1500);
  const tilesIn = await B.locator("[data-album-clip]").evaluate((e) => e.closest(".grid.w-\\[272px\\]")?.querySelectorAll("button").length);
  log(tilesIn === 3, "Ben gets one album of three, the video among them", String(tilesIn));
  log((await B.getByRole("button", { name: "Play video" }).count()) === 0, "and no video of its own");
  log((await B.locator("[data-album-clip]").evaluate((e) => [...e.closest(".grid.w-\\[272px\\]").querySelectorAll("button")].indexOf(e.closest("button")))) === 1, "the play mark is on the video, second as it was picked");
  await B.screenshot({ path: path.join(OUT, "6-b-mixed.png") });
  await B.locator("[data-album-clip]").click();
  const video = B.getByRole("dialog").locator("video");
  await video.first().waitFor({ timeout: 10000 });
  const playable = await video.first().evaluate((v) => new Promise((r) => { const t = setTimeout(() => r(0), 15000); const ok = () => { clearTimeout(t); r(v.videoWidth); }; if (v.videoWidth) ok(); else v.addEventListener("loadeddata", ok); void v.play?.().catch(() => {}); }));
  log(playable > 0 && /2 of 3/.test(await B.getByRole("dialog").innerText()), "it opens in its place and plays there", `${playable} wide`);
  await B.screenshot({ path: path.join(OUT, "7-b-playing.png") });
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
  await A.screenshot({ path: path.join(OUT, "fail-a.png") }).catch(() => {});
  await B.screenshot({ path: path.join(OUT, "fail-b.png") }).catch(() => {});
  process.exitCode = 1;
} finally {
  if (errors.length) console.log("page errors:", errors.slice(0, 4).join(" | "));
  await browser.close();
}
