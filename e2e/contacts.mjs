// New contact and Edit contact (components/parley/contact-form.tsx), on a phone in both looks and on a computer: a name alone can't be
// kept; someone who isn't on Parley is kept by name and number, listed in New chat with an Invite, changed and deleted; someone who
// is is found by their username and kept by the name given. Both are there after a reload. Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "contacts");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const T = 20000;

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"] });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, e.message.split("\n")[0]));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) });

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
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}




for (const [n, vp, scheme, touch] of [["p", { width: 393, height: 852 }, "light", true], ["pn", { width: 393, height: 852 }, "dark", true], ["d", { width: 1280, height: 820 }, "light", false]]) {
  const mk = async () => { const ctx = await browser.newContext({ viewport: vp, colorScheme: scheme, hasTouch: touch, isMobile: touch, deviceScaleFactor: touch ? 2 : 1, locale: "en-AU" }); if (scheme === "dark") await ctx.addCookies([{ name: "parley-theme", value: "dark", url: BASE }]); return ctx.newPage(); };
  const page = await mk(), other = await mk();
  page.on("pageerror", (e) => console.log("ERR", e.message));
  const A = { name: "Ada Field", handle: `ac${n}${R}`, pw: "fields-Pass-1" }, B = { name: "Sam Okafor", handle: `sc${n}${R}`, pw: "fields-Pass-2" };
  await signUp(page, A); await signUp(other, B); await other.context().close();
  const s = (x) => page.waitForTimeout(900).then(() => shot(page, `c-${n}-${x}.png`));
  const save = page.getByRole("button", { name: "Save", exact: true }).last();
  await page.goto(`${BASE}/new/contact`); await s("0empty");
  await page.locator("#contact-first").fill("Aunt"); await page.locator("#contact-last").fill("Rose");
  log(await save.isDisabled(), n + " a name alone can't be kept");
  await page.locator("#contact-phone").fill("+61 412 345 678"); await s("1outside");
  await save.click(); await page.waitForURL("**/new/chat", { timeout: T }); await page.locator("[data-outside]").getByText("Aunt Rose").waitFor({ timeout: T }); await s("2listed");
  await page.goto(`${BASE}/new/contact`); await page.locator("#contact-first").fill("Sam"); await page.locator("#contact-last").fill("from climbing"); await page.locator("#contact-username").fill(B.handle);
  await page.locator("[data-contact-found]").waitFor({ timeout: T }); await s("3found"); await save.click(); await page.waitForURL("**/new/chat", { timeout: T });
  await check(n + " Sam is a contact by the name given", page.getByText("Sam from climbing").first().waitFor({ timeout: T }));
  await page.reload(); await check(n + " both still there after a reload", Promise.all([page.getByText("Sam from climbing").first().waitFor({ timeout: T }), page.locator("[data-outside]").getByText("Aunt Rose").waitFor({ timeout: T })]));
  await page.locator("[data-outside]").getByText("Aunt Rose").click(); await page.locator("[data-contact-edit]").waitFor({ timeout: T }); await s("4edit");
  log((await page.locator("#contact-phone").inputValue()).replace(/\D/g, "") === "412345678", n + " her number is there", await page.locator("#contact-phone").inputValue());
  // A photo of the person's own for her: only they see it, sealed before it leaves.
  const ups = []; page.on("request", (r) => { const b = r.postDataBuffer(); if (b && b.length > 500) ups.push(b); });
  const png = Buffer.from((await page.evaluate(() => { const c = document.createElement("canvas"); c.width = c.height = 640; const x = c.getContext("2d"); x.fillStyle = "#e8964a"; x.fillRect(0, 0, 640, 640); x.fillStyle = "#3468be"; x.beginPath(); x.arc(320, 280, 150, 0, 7); x.fill(); return c.toDataURL("image/png").split(",")[1]; })), "base64");
  await page.locator('[data-contact-photo="gallery"]').setInputFiles({ name: "rose.png", mimeType: "image/png", buffer: png });
  await page.getByRole("button", { name: "Save photo", exact: true }).click({ timeout: T }); await s("5photo");
  await page.locator("#contact-last").fill("Hill"); await save.click(); await check(n + " a new last name", page.locator("[data-outside]").getByText("Aunt Hill").waitFor({ timeout: T })); await page.waitForTimeout(700);
  await check(n + " her photo shows in the list", page.locator("[data-outside] img").first().waitFor({ timeout: T }));
  log(ups.length > 0 && !ups.some((b) => b.includes(Buffer.from([0xff, 0xd8, 0xff])) || b.includes("JFIF") || b.includes("WEBP")), n + " and it left this device sealed");
  await page.reload(); await check(n + " and after a reload", page.locator("[data-outside] img").first().waitFor({ timeout: T })); await s("6photolist");
  await page.locator("[data-outside]").getByText("Aunt Hill").click(); await page.locator("[data-contact-edit]").waitFor({ timeout: T }); await s("7photoedit");
  await page.getByText("Delete contact", { exact: true }).click(); await page.waitForTimeout(600); await page.getByRole("button", { name: "Delete", exact: true }).last().click();
  await check(n + " deleted", page.locator("[data-outside]").waitFor({ state: "detached", timeout: T }));
  await page.context().close();
}
await browser.close();
process.exit(failed ? 1 : 0);
