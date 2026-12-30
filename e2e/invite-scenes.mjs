// Animated invites (lib/invite-scenes.ts): an event described in a line becomes a plan with its scene; a guest with no account finds it
// sealed, opens it with a tap, hears its music, and answers; it isn't sealed twice; and with less motion asked for it is simply there.
// Pictures go to $SHOTS; ONLY=palace,eid runs some of the scenes.
import { chromium } from "playwright-core";
import fs from "node:fs";
const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.SHOTS ?? "/tmp/invites-web";
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const T = 30_000;
let bad = 0;
const links = {};
const is = (ok, what, more = "") => { console.log(`${ok ? "ok" : "FAIL"} ${what}${more ? ` (${more})` : ""}`); if (!ok) bad++; };
const only = (process.env.ONLY ?? "").split(",").filter(Boolean);
const SAY = [
  ["palace", "Maya and Arjun's wedding, 14 February 6pm, at Umaid Bhawan Palace, Jodhpur"],
  ["haldi", "Riya's haldi on Saturday at 11am at Green Park"],
  ["diwali", "Diwali dinner tomorrow at 7pm at home"],
  ["garba", "Garba night Friday 8:30pm in GMDC Ground, Ahmedabad"],
  ["eid", "Iftar with the family tomorrow at 6:30pm"],
  ["party", "New Year's Eve on the rooftop tomorrow at 9pm"],
  ["birthday", "Zoya turns 5, Sunday at 4pm at Riverside Park"],
].filter(([n]) => !only.length || only.includes(n));
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox", "--autoplay-policy=user-gesture-required"] });
const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: "en-AU" };
const A = await (await browser.newContext(phone)).newPage();
A.on("pageerror", (e) => is(false, `page error: ${e.message}`));
async function signUp(p, who) {
  await p.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await p.goto(`${BASE}/welcome`);
  await p.getByRole("button", { name: "Create account", exact: true }).click();
  await p.locator("#auth-birthDate").fill("2000-01-01");
  await p.locator("form button[type=submit]").click();
  await p.getByLabel("First name", { exact: true }).fill(who.name);
  await p.locator("form button[type=submit]").click();
  await p.getByLabel("Username", { exact: true }).fill(who.handle);
  await p.locator("form button[type=submit]").click();
  await p.getByLabel("Password", { exact: true }).fill(who.pw);
  await p.locator("form button[type=submit]").click();
  await p.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await p.waitForURL("**/setup", { timeout: T });
  await p.getByRole("button", { name: "Skip setup", exact: true }).click();
  await p.waitForURL("**/chats", { timeout: T });
}

await signUp(A, { name: "Maan", handle: `maan${R}`, pw: "plan-Pass-1" });
for (const [n, say] of SAY) {
  await A.goto(`${BASE}/new/chat`);
  await A.getByRole("button", { name: /^New plan/ }).click();
  const box = A.locator("[data-plan-say] textarea");
  await box.waitFor({ timeout: T });
  await A.waitForTimeout(600);
  if (n === SAY[0][0]) await A.screenshot({ path: `${OUT}/${n}-0-form.png` });
  await box.fill(say);
  await A.locator("[data-plan-say-go]").click();
  await A.waitForTimeout(2600);
  await A.screenshot({ path: `${OUT}/${n}-1-said.png` });
  is(await A.locator(`[data-invite-scene="${n}"]`).count() > 0, `${n}: the line picks its scene`);
  await A.locator("[data-plan-submit]").click();
  await A.locator("[data-plan-made]").waitFor({ timeout: T });
  await A.waitForTimeout(1500);
  await A.screenshot({ path: `${OUT}/${n}-2-made.png` });
  const link = (await A.locator("[data-plan-link]").textContent()) ?? "";
  if (!/\/plan\/.*#k=/.test(link)) { is(false, `${n}: no link`, link); continue; }
  links[n] = link;
  const ctx = await browser.newContext(phone);
  const G = await ctx.newPage();
  G.on("pageerror", (e) => is(false, `${n}: page error: ${e.message}`));
  await G.goto(link);
  const seal = G.locator('[data-invite-seal="closed"]');
  await seal.waitFor({ timeout: T });
  await G.waitForTimeout(1500);
  await G.screenshot({ path: `${OUT}/${n}-3-sealed.png` });
  is(await G.locator("[data-plan-choice]").count() === 0, `${n}: nothing of it before it is opened`);
  const tune = G.waitForResponse((r) => r.url().includes(`/invites/${n}.m4a`), { timeout: 9000 }).then((r) => r.status(), () => 0);
  await seal.tap();
  for (const [i, ms] of [350, 350, 500, 900].entries()) { await G.waitForTimeout(ms); await G.screenshot({ path: `${OUT}/${n}-4-open-${i}.png` }); }
  is([200, 206].includes(await tune), `${n}: its music is fetched`);
  await G.waitForTimeout(3000);
  await G.screenshot({ path: `${OUT}/${n}-5-open.png` });
  is(await G.locator("[data-invite-seal]").count() === 0 && await G.locator("[data-plan-choice=yes]").isVisible(), `${n}: open, with its answers`);
  is(await G.locator("[data-plan-music]").getAttribute("aria-pressed") === "true", `${n}: its music plays`);
  is(!/\S{16}/.test(await G.locator("h1").innerText()) , `${n}: its name reads as written`, await G.locator("h1").innerText());
  await G.reload();
  await G.locator("[data-plan-choice=yes]").waitFor({ timeout: T });
  is(await G.locator("[data-invite-seal]").count() === 0, `${n}: not sealed a second time`);
  await ctx.close();
}
// On a computer, and with less motion asked for.
for (const [n, link] of Object.entries(links)) {
  const D = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await D.goto(link);
  await D.locator('[data-invite-seal="closed"]').waitFor({ timeout: T });
  await D.waitForTimeout(1200);
  await D.screenshot({ path: `${OUT}/${n}-6-computer-sealed.png` });
  await D.keyboard.press("Enter");
  await D.waitForTimeout(4200);
  await D.screenshot({ path: `${OUT}/${n}-7-computer.png` });
  is(await D.locator("[data-plan-choice=yes]").isVisible(), `${n}: opened with the keyboard on a computer`);
  await D.context().close();
  const L = await (await browser.newContext({ ...phone, reducedMotion: "reduce" })).newPage();
  await L.goto(link);
  await L.locator("[data-plan-choice=yes]").waitFor({ timeout: T });
  is(await L.locator("[data-invite-seal]").count() === 0, `${n}: with less motion it is simply there`);
  await L.waitForTimeout(900);
  await L.screenshot({ path: `${OUT}/${n}-8-still.png` });
  await L.context().close();
}
await browser.close();
console.log(bad ? `${bad} FAILED` : "ALL PASSED");
process.exit(bad ? 1 : 0);
