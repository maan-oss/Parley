// Every slider with stops, under a real finger (settings: Storage limit, Power saving, Appearance). Held, the knob is with the finger
// between stops as well as on them; let go, it glides to the nearest and never goes back on the way; touched away from the knob,
// it glides there and doesn't jump; the filled part always ends under the knob; and the stops are evenly spaced, in even steps.
// Needs PARLEY_URL.
import { chromium } from "playwright-core";
import fs from "node:fs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? "/tmp/parley-e2e/sliders";
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const T = 20_000;
let bad = 0;
const is = (ok, label, extra = "") => { if (!ok) bad++; console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` (${extra})` : ""}`); };
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const p = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
const errors = []; p.on("pageerror", (e) => errors.push(e.message));
await p.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
await p.goto(`${BASE}/welcome`);
await p.getByRole("button", { name: "Create account", exact: true }).click();
await p.locator("#auth-birthDate").fill("2000-01-01"); await p.locator("form button[type=submit]").click();
await p.getByLabel("First name", { exact: true }).fill("Sol Slider"); await p.locator("form button[type=submit]").click();
await p.getByLabel("Username", { exact: true }).fill(`solsl${R}`); await p.locator("form button[type=submit]").click();
await p.getByLabel("Password", { exact: true }).fill("slider-Pass-1"); await p.locator("form button[type=submit]").click();
await p.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
await p.waitForURL("**/setup", { timeout: T }); await p.getByRole("button", { name: "Skip setup", exact: true }).click(); await p.waitForURL("**/chats", { timeout: T });

async function tryOut(name, slider) {
  await slider.scrollIntoViewIfNeeded(); await p.waitForTimeout(700);
  const b = await slider.boundingBox();
  const n = Number(await slider.getAttribute("aria-valuemax"));
  // Where the knob's middle and the end of the filled part are, from 0 to 1, now or at each frame until told to stop.
  await slider.evaluate((el) => { el.__at = () => { const r = el.getBoundingClientRect(); const k = el.querySelector(".glass-lens").getBoundingClientRect(); const f = el.querySelector("[data-under-lens] .bg-foreground").getBoundingClientRect(); return [(k.left + k.width / 2 - r.left) / r.width, f.width / r.width]; }; });
  const at = async () => (await slider.evaluate((el) => el.__at()));
  const film = () => slider.evaluate((el) => { el.__f = []; el.__on = true; const go = () => { el.__f.push(el.__at()); if (el.__on) requestAnimationFrame(go); }; go(); });
  const cut = () => slider.evaluate((el) => { el.__on = false; return el.__f; });
  const y = b.y + b.height / 2;
  const [k0] = await at();
  // Taken by the knob and drawn slowly to the middle between two stops.
  const mid = (Math.floor(n / 2) + 0.42) / n;
  await p.mouse.move(b.x + k0 * b.width, y); await p.mouse.down();
  for (let i = 1; i <= 12; i++) { await p.mouse.move(b.x + (k0 + ((mid - k0) * i) / 12) * b.width, y); await p.waitForTimeout(16); }
  await p.waitForTimeout(500);
  const [held] = await at();
  is(Math.abs(held - mid) * b.width < 2.5, `${name}: held between two stops, the knob is under the finger`, `${(held * n).toFixed(2)} of ${n}`);
  await film(); await p.mouse.up(); await p.waitForTimeout(1100);
  const let_ = await cut();
  const rest = Math.floor(n / 2) / n; const [end] = await at();
  is(Math.abs(end - rest) * b.width < 1.5 && Number(await slider.getAttribute("aria-valuenow")) === Math.floor(n / 2), `${name}: let go, it rests on the nearest stop`, `${(end * n).toFixed(2)}`);
  is(let_.every(([k]) => k >= rest - 3 / b.width && k <= mid + 3 / b.width), `${name}: and never goes back to where it was on the way`, `${Math.min(...let_.map((x) => x[0])).toFixed(3)} to ${Math.max(...let_.map((x) => x[0])).toFixed(3)}`);
  // Touched at the far end.
  await film(); await p.mouse.move(b.x + b.width - 2, y); await p.mouse.down(); await p.waitForTimeout(700); await p.mouse.up(); await p.waitForTimeout(500);
  const go = await cut();
  const between = go.filter(([k]) => k > rest + 0.05 && k < 0.95).length;
  is(between >= 2 && (await at())[0] > 0.99, `${name}: touched far from the knob, it glides there`, `${between} pictures on the way`);
  is([...let_, ...go].every(([k, f]) => Math.abs(k - f) * b.width < 3), `${name}: the filled part ends under the knob all the way`, `${Math.max(...[...let_, ...go].map(([k, f]) => Math.abs(k - f) * b.width)).toFixed(1)} px at most`);
  await p.screenshot({ path: `${OUT}/${name.replace(/\W+/g, "-")}.png` });
  // Every stop, by its words.
  const says = [];
  await slider.focus(); await p.keyboard.press("Home"); await p.waitForTimeout(120);
  for (let i = 0; i <= n; i++) { says.push(await slider.getAttribute("aria-valuetext")); await p.keyboard.press("ArrowRight"); await p.waitForTimeout(90); }
  const nums = says.map((s) => Number(s.replace(/[^\d.]/g, ""))).filter((x) => x);
  const steps = new Set(nums.slice(1).map((x, i) => +(x - nums[i]).toFixed(3)));
  is(steps.size === 1, `${name}: even steps`, says.join(", "));
}
await p.goto(`${BASE}/settings/manage-storage`);
await tryOut("Storage limit", p.getByRole("slider", { name: "Storage limit" }));
await p.goto(`${BASE}/settings/storage`);
await p.getByText("Automatic", { exact: true }).first().click(); await p.waitForTimeout(600);
await tryOut("Power saving", p.getByRole("slider", { name: "Turn on below" }));
await p.goto(`${BASE}/settings/appearance`); await p.getByRole("slider").first().waitFor({ timeout: T });
const all = await p.getByRole("slider").evaluateAll((els) => els.map((e) => e.getAttribute("aria-label")));
for (const label of all) await tryOut(label, p.getByRole("slider", { name: label, exact: true }));
is(errors.length === 0, "no page errors", errors.slice(0, 2).join(" | "));
await browser.close();
console.log(bad ? `${bad} FAILED` : "ALL PASS"); process.exit(bad ? 1 : 0);
