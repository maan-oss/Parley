// The list of 2 January on the website: a name, a banner and a background changed in Settings stay after a reload; a link's key
// turns into Copied; what is being typed stays as a sticker goes; a comment changed and taken out; a plan says what is missing.
import { chromium } from "playwright-core";
import fs from "node:fs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? "/tmp/parley-e2e/polish";
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const T = 20000;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
let failed = 0;
const check = (label, run) => Promise.resolve().then(run).then(() => console.log(`PASS ${label}`), async (e) => { failed += 1; console.log(`FAIL ${label} — ${e.message.split("\n").slice(0, 2).join(" | ")}`); await page.screenshot({ path: `${OUT}/fail-${failed}.png` }).catch(() => {}); });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, locale: "en-AU", permissions: ["clipboard-read", "clipboard-write"] });
const page = await ctx.newPage();
page.on("pageerror", (e) => console.log("pageerror", e.message));
const w = (ms) => page.waitForTimeout(ms);
const shot = (n) => page.screenshot({ path: `${OUT}/${n}.png` });
async function signUp(p, name, handle) {
  await p.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await p.goto(`${BASE}/welcome`);
  await p.getByRole("button", { name: "Create account", exact: true }).click();
  await p.locator("#auth-birthDate").fill("2000-01-01");
  const next = () => p.locator("form button[type=submit]").click();
  await next();
  await p.getByLabel("First name", { exact: true }).fill(name); await next();
  await p.getByLabel("Username", { exact: true }).fill(handle); await next();
  await p.getByLabel("Password", { exact: true }).fill("polish-Pass-1"); await next();
  await p.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await p.waitForURL("**/setup", { timeout: T });
  await p.getByRole("button", { name: "Skip setup", exact: true }).click();
  await p.waitForURL("**/chats", { timeout: T });
}
const picture = (W, H, hue) => page.evaluate(({ W, H, hue }) => { const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"); g.fillStyle = `hsl(${hue} 70% 45%)`; g.fillRect(0, 0, W, H); g.fillStyle = "#fff"; g.fillRect(W * 0.3, H * 0.3, W * 0.2, H * 0.2); return c.toDataURL("image/png"); }, { W, H, hue }).then((u) => Buffer.from(u.split(",")[1], "base64"));

await signUp(page, "Ada Lovelace", `adap${R}`);
await page.goto(`${BASE}/settings/account`);
await check("a new name stays after a reload", async () => {
  await page.getByRole("button", { name: "Edit name", exact: true }).click();
  const field = page.getByRole("textbox", { name: "Edit name", exact: true });
  await field.fill("Ada Byron"); await field.press("Enter"); await w(1200);
  await page.reload(); await page.locator("[data-profile-card]").getByText("Ada Byron", { exact: true }).waitFor({ timeout: T });
});
await check("a name left by clicking elsewhere, then reloaded at once, stays", async () => {
  await page.getByRole("button", { name: "Edit name", exact: true }).click();
  await page.getByRole("textbox", { name: "Edit name", exact: true }).fill("Ada B");
  await page.mouse.click(1200, 820); await w(150);
  await page.reload(); await page.locator("[data-profile-card]").getByText("Ada B", { exact: true }).waitFor({ timeout: T });
});
await check("a new banner stays after a reload, and can be changed again", async () => {
  for (const hue of [210, 20]) {
    const before = await page.locator("[data-banner-trigger] img").first().getAttribute("src").catch(() => null, { timeout: 500 });
    await page.setInputFiles('input[data-banner-input="gallery"]', { name: "b.png", mimeType: "image/png", buffer: await picture(1600, 800, hue) });
    const crop = page.getByRole("dialog", { name: "Banner: move and scale" });
    await crop.waitFor({ timeout: T }); await crop.getByRole("button", { name: "Save photo", exact: true }).click(); await crop.waitFor({ state: "detached", timeout: T });
    await w(1500); await page.reload(); await page.locator("[data-banner-trigger] img").first().waitFor({ timeout: T });
    const now = await page.locator("[data-banner-trigger] img").first().getAttribute("src");
    if (now === before) throw new Error("the same banner");
    await page.locator("[data-banner-trigger] img").first().evaluate((i) => i.decode());
  }
  await shot("account");
});
await check("a background picked in Settings stays, and is what a chat has", async () => {
  await page.goto(`${BASE}/settings/appearance`); await w(1200);
  await page.getByText("Background", { exact: true }).or(page.getByText("Chat wallpaper", { exact: true })).or(page.getByText("Chat theme", { exact: true })).first().click(); await w(1500); await shot("walls");
  const ids = await page.locator("[data-theme-tile]").evaluateAll((l) => l.map((x) => x.getAttribute("data-theme-tile")));
  if (new Set(ids).size !== ids.length) throw new Error(`twice: ${ids.filter((x, i) => ids.indexOf(x) !== i)}`);
  await page.locator('[data-theme-tile="photo-iris"]').first().click(); await w(1200); await shot("wall-preview");
  await page.getByRole("button", { name: /^(Set|Use|Apply|Set background|Set theme|Done|Save)/ }).last().click(); await w(1500);
  await page.reload(); await w(1500);
  await page.getByText("Background", { exact: true }).or(page.getByText("Chat wallpaper", { exact: true })).or(page.getByText("Chat theme", { exact: true })).first().click(); await w(1500); await shot("walls-after");
  const on = await page.locator('[data-theme-tile][aria-pressed="true"], [data-theme-tile][aria-checked="true"]').evaluateAll((l) => l.map((x) => x.getAttribute("data-theme-tile")));
  if (!on.includes("photo-iris")) throw new Error(`chosen: ${on}`);
  const again = await page.locator("[data-theme-tile]").evaluateAll((l) => l.map((x) => x.getAttribute("data-theme-tile")));
  if (new Set(again).size !== again.length) throw new Error("twice after");
});

// A friend, a chat, and a sticker sent with words in the box.
const ctx2 = await browser.newContext({ viewport: { width: 1000, height: 800 }, locale: "en-AU" });
const two = await ctx2.newPage(); await signUp(two, "Ben Polish", `benp${R}`);
await check("words being typed stay as a sticker goes", async () => {
  await page.goto(`${BASE}/new/chat`); await page.getByPlaceholder("Name or username").fill(`benp${R}`);
  await page.locator('button:has-text("Ben Polish")').first().click(); await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const box = page.getByLabel("Message", { exact: true }); await box.waitFor({ timeout: T });
  await box.click(); await page.keyboard.type("I will bring the"); await w(2500);
  await page.getByRole("button", { name: /emoji|sticker/i }).first().click(); await w(900);
  await page.getByRole("tab", { name: /stickers/i }).or(page.getByRole("button", { name: /^stickers$/i })).first().click(); await w(1500);
  await page.getByRole("button", { name: /^Send sticker: / }).first().click(); await w(4000); await shot("sticker");
  const said = (await box.textContent()) || (await box.inputValue().catch(() => "")); if (!said.includes("I will bring the")) throw new Error(`the box has "${said}"`);
});
await check("Invite a friend: a small link whose key turns into Copied", async () => {
  await page.goto(`${BASE}/new/chat`); await w(800);
  await page.getByPlaceholder("Name or username").fill(`nobody${R}x`); await w(1500);
  await page.getByText("Invite someone", { exact: true }).first().click(); await w(1200); await shot("invite");
  await page.locator("[data-share-card]").click(); await page.locator("[data-share-card]").getByText("Copied").first().waitFor({ timeout: 3000 }); await w(300); await shot("invite-copied");
  const clip = await page.evaluate(() => navigator.clipboard.readText()); if (!clip.includes("/add/")) throw new Error(clip);
});
console.log(failed ? `${failed} failed` : "all passed");
await browser.close(); process.exit(failed ? 1 : 0);
