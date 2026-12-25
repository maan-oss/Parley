// The first message between two people (bug 5 in the 17 Dec test: 1.5 to 7 s late on a new device): Ben waits on his chat list
// while Ann sends him her first message; timed from Enter to the row on Ben's list, with where Ann's side spent its part
// (lib/client-timing.ts). Run a few times (RUNS, default 3). Needs PARLEY_URL and CHROME_PATH.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "first-message");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann First", handle: `annf${R}`, pw: "chips-Pass-1" };
const BEN = { name: "Ben First", handle: `benf${R}`, pw: "chips-Pass-2" };
const T = 30_000;
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const page = async () => (await browser.newContext({ viewport: { width: 1280, height: 820 } })).newPage();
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
const composer = (p) => p.getByLabel("Message", { exact: true });
const RUNS = Number(process.env.RUNS ?? 3);
const BUDGET = Number(process.env.BUDGET_MS ?? 1500);
try {
  const results = [];
  for (let run = 0; run < RUNS; run++) {
    const r = `${R}${run}`;
    const a = { ...ANN, handle: `${ANN.handle}${run}` };
    const b = { ...BEN, handle: `${BEN.handle}${run}` };
    const A = await page();
    const B = await page();
    const steps = [];
    await A.addInitScript(() => { window.__parleyTiming = true; window.__parleyWho = "ann"; });
    A.on("console", (m) => { const t = m.text(); if (t.startsWith("[client-timing]")) steps.push(t.split(" ")); });
    await signUp(A, a);
    await signUp(B, b);
    await A.goto(`${BASE}/new/chat`);
    await A.getByPlaceholder("Name or username").fill(b.handle);
    await A.locator(`button:has-text("${b.name}")`).first().click();
    await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
    await composer(A).waitFor({ timeout: T });
    await B.waitForTimeout(1000);
    await composer(A).fill(`first hello ${r}`);
    const t0 = Date.now();
    await composer(A).press("Enter");
    await B.getByText(`first hello ${r}`).first().waitFor({ timeout: T });
    const took = Date.now() - t0;
    const mine = steps.filter((s) => s[4] && Number(s[1]) >= t0);
    const at = (step) => Number(mine.find((s) => s[4] === step)?.[1] ?? NaN) - t0;
    console.log(`  run ${run + 1}: ${took} ms to Ben's list (Ann: sealed at ${at("sealed")} ms, sent at ${at("commit-sent")} ms, server had it at ${at("commit-acked")} ms)`);
    results.push(took);
    await A.context().close();
    await B.context().close();
  }
  const sorted = [...results].sort((x, y) => x - y);
  log(sorted.at(-1) <= BUDGET, `a first message shows within ${BUDGET} ms`, `worst ${sorted.at(-1)} ms, median ${sorted[Math.floor(sorted.length / 2)]} ms`);
} catch (e) {
  log(false, "first message run", String(e.message).split("\n")[0]);
} finally {
  await browser.close();
}
process.exit(failed ? 1 : 0);
