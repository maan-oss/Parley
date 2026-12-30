// Every opening and every effect of an invite, over backgrounds of all kinds, on small phones, tablets and turned phones, with long names and
// other scripts, right to left too: each is met sealed, opened, and must have its name and its answers in sight with nothing wider than the
// screen. Pictures go to $SHOTS to be looked at. Run with --experimental-strip-types.
import { chromium } from "playwright-core";
import fs from "node:fs";
import sharp from "sharp";
import { registerHooks } from "node:module";
registerHooks({ resolve(s, c, next) { try { return next(s, c); } catch (e) { if (s.startsWith(".")) return next(`${s}.ts`, c); throw e; } } });
const { newPlanKey, planLookOf, sealBytes, sealPlan, planKeepUntil } = await import("../lib/plans.ts");
const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.SHOTS ?? "/tmp/looks-web";
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const T = 30_000;
let bad = 0;
const is = (ok, what, more = "") => { console.log(`${ok ? "ok" : "FAIL"} ${what}${more ? ` (${more})` : ""}`); if (!ok) bad++; };
const only = (process.env.ONLY ?? "").split(",").filter(Boolean);
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox", "--autoplay-policy=user-gesture-required"] });
const size = (width, height, more = {}) => ({ viewport: { width, height }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: "en-AU", ...more });
const P = await (await browser.newContext(size(390, 844))).newPage();
await P.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
await P.goto(`${BASE}/welcome`);
await P.getByRole("button", { name: "Create account", exact: true }).click();
await P.locator("#auth-birthDate").fill("2000-01-01");
for (const [label, value] of [[null, ""], ["First name", "Maheshbhai"], ["Username", `looks${R}`], ["Password", "plan-Pass-1"]]) {
  if (label) await P.getByLabel(label, { exact: true }).fill(value);
  await P.locator("form button[type=submit]").click();
}
await P.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
await P.waitForURL("**/setup", { timeout: T });
const day = 86_400_000;
const bright = await sharp({ create: { width: 1200, height: 1800, channels: 3, background: "#fdf6ea" } }).composite([{ input: Buffer.from('<svg width="1200" height="1800"><circle cx="600" cy="620" r="330" fill="#fff"/><rect y="1250" width="1200" height="550" fill="#f6dfc4"/></svg>') }]).jpeg().toBuffer();
async function make(body, own) {
  const key = newPlanKey();
  const plan = { v: 1, times: [{ start: Date.now() + 9 * day }], fixed: 0, bring: [], party: true, tz: "Asia/Kolkata", ...body };
  const post = (url, method, data) => P.evaluate(async ([url, method, data]) => (await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) })).json(), [url, method, data]);
  const wire = async () => ({ body: await sealPlan(key, plan), expiresAt: planKeepUntil(plan), look: planLookOf(plan) });
  const { id } = await post("/api/plans", "POST", await wire());
  if (own) {
    const [small, full] = [await sealBytes(key, new Uint8Array(await sharp(own).resize(360).jpeg().toBuffer())), await sealBytes(key, new Uint8Array(own))];
    const up = await P.evaluate(async ([url, b64, n]) => (await fetch(url, { method: "POST", headers: { "Content-Type": "application/octet-stream", "X-Thumb-Bytes": String(n) }, body: Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)) })).json(), [`/api/plans/${id}/photos`, Buffer.concat([small, full]).toString("base64"), small.length]);
    plan.photo = up.id;
    await post(`/api/plans/${id}`, "PUT", await wire());
  }
  return `${BASE}/plan/${id}#k=${key}`;
}
const LONG = "Annual general meeting, awards night and farewell dinner for everyone in the Brisbane office";
const CASES = [
  ["envelope-photo", { title: "Asha & Dev", cover: 8, fx: "petals", open: "envelope", font: 10, ink: 1, tune: "palace" }, size(390, 844), bright],
  ["envelope-small", { title: LONG, cover: 47, fx: "confetti", open: "envelope", shade: "#23232a", hello: "You are warmly invited to the best night of the year, really", wax: "AGMX", font: 2 }, size(320, 568)],
  ["envelope-tablet", { title: "Maya & Arjun", cover: 20, fx: "snow", open: "envelope", font: 4, ink: 2 }, size(820, 1180)],
  ["envelope-turned", { title: "Movie night", cover: 23, fx: "stars", open: "envelope" }, size(844, 390)],
  ["doors-photo", { title: "Housewarming", cover: 8, fx: "lanterns", open: "doors", font: 11, much: 2 }, size(390, 844), bright],
  ["doors-turned", { title: "Reception", cover: 52 }, size(844, 390)],
  ["curtain-colour", { title: "મહેંદી રાત", cover: 12, fx: "wedding", open: "curtain", shade: "#7a48d6", font: 9, ink: 3 }, size(360, 740)],
  ["curtain-tablet", { title: "Haldi", cover: 53 }, size(1024, 768)],
  ["lamp-photo", { title: "Diwali at ours", cover: 8, fx: "sky", open: "lamp", ink: 1, font: 8 }, size(390, 844), bright],
  ["spin-hindi", { title: "माया और अर्जुन की शादी में आपका स्वागत है", cover: 30, fx: "mandala", open: "spin", font: 7, ink: 1, hello: "आप सादर आमंत्रित हैं" }, size(390, 844, { locale: "hi-IN" })],
  ["spin-snow", { title: "Winter games", cover: 24, fx: "snow", open: "spin", much: 2 }, size(390, 844)],
  ["dusk-arabic", { title: "حفل زفاف سارة وأحمد", cover: 56, ink: 1, font: 6, place: "فندق الفيصلية" }, size(390, 844, { locale: "ar" })],
  ["dusk-fire", { title: "New Year’s Eve", cover: 57, shade: "#f3c644", much: 2, font: 5 }, size(390, 844)],
  ["balloons-photo", { title: "Zoya turns 5", cover: 8, fx: "balloons", open: "balloons", shade: "#1f9aa8", font: 9 }, size(390, 844), bright],
  ["balloons-turned", { title: "Zoya turns 5", cover: 58 }, size(844, 390)],
  ["none-hearts", { title: "Dinner for two", cover: 17, fx: "hearts", open: "none", shade: "#d81e3a", font: 6, ink: 2 }, size(390, 844)],
  ["none-garlands", { title: "Puja", cover: 44, fx: "garlands", open: "none", count: false }, size(390, 844)],
].filter(([n]) => !only.length || only.some((o) => n.startsWith(o)));
for (const [name, body, screen, own] of CASES) {
  const link = await make({ place: "Umaid Bhawan Palace, Circuit House Road, Jodhpur", ...body }, own);
  const ctx = await browser.newContext(screen);
  const G = await ctx.newPage();
  G.on("pageerror", (e) => is(false, `${name}: page error: ${e.message}`));
  await G.goto(link);
  if (body.open !== "none") {
    const seal = G.locator('[data-invite-seal="closed"]');
    await seal.waitFor({ timeout: T });
    await G.waitForTimeout(1500);
    await G.screenshot({ path: `${OUT}/${name}-1.jpg`, type: "jpeg", quality: 80 });
    const over = await seal.evaluate((el) => [...el.querySelectorAll("span:not([aria-hidden])")].filter((s) => s.innerText && !s.closest("[aria-hidden]")).some((s) => { const r = s.getBoundingClientRect(); return r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1; }));
    is(!over, `${name}: the words on it fit the screen`);
    await seal.tap();
    await G.waitForTimeout(650);
    await G.screenshot({ path: `${OUT}/${name}-2.jpg`, type: "jpeg", quality: 80 });
  }
  await G.locator("[data-plan-choice=yes]").waitFor({ timeout: T });
  await G.waitForTimeout(3600);
  await G.screenshot({ path: `${OUT}/${name}-3.jpg`, type: "jpeg", quality: 80 });
  const wide = await G.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  const h1 = await G.locator("h1").evaluate((el) => { const r = el.getBoundingClientRect(); return r.left >= -1 && r.right <= innerWidth + 1 && r.height > 20 && r.top >= 56; });
  is(wide <= 0 && h1, `${name}: open, everything within the screen, its name clear of the keys`, `${wide}`);
  await ctx.close();
}
await browser.close();
console.log(bad ? `${bad} FAILED` : "ALL PASSED");
process.exit(bad ? 1 : 0);
