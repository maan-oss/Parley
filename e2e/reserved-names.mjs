// Names kept for Parley (lib/reserved-names.ts), so nobody can pass for Parley or Parley AI: the cases in reserved-names.json,
// then a real sign-up as "Parley AI" turned away, and Parley AI's row carrying the mark only the app draws. Needs PARLEY_URL
// and CHROME_PATH for the browser part; the cases run on their own with no server.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
// The two lib files, copied with their import made explicit, so plain Node can run them.
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "reserved-"));
const lib = path.resolve(import.meta.dirname, "../lib");
fs.copyFileSync(path.join(lib, "identity-guard.ts"), path.join(tmp, "identity-guard.ts"));
fs.writeFileSync(path.join(tmp, "reserved-names.ts"), fs.readFileSync(path.join(lib, "reserved-names.ts"), "utf8").replace('"./identity-guard"', '"./identity-guard.ts"'));
const { reservedName } = await import(pathToFileURL(path.join(tmp, "reserved-names.ts")).href);
const cases = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "reserved-names.json"), "utf8"));
for (const n of cases.reserved) log(reservedName(n), `kept: ${n}`);
for (const n of cases.allowed) log(!reservedName(n), `allowed: ${n}`);

if (process.env.PARLEY_URL) {
  const { chromium } = await import("playwright-core");
  const BASE = process.env.PARLEY_URL;
  const T = 30_000;
  const R = Date.now().toString(36).slice(-5);
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
  const p = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
  async function signUp(name, handle) {
    await p.context().clearCookies();
    await p.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
    await p.goto(`${BASE}/welcome`);
    await p.getByRole("button", { name: "Create account", exact: true }).click();
    await p.locator("#auth-birthDate").fill("2000-01-01");
    await p.locator("form button[type=submit]").click();
    await p.getByLabel("First name", { exact: true }).fill(name);
    await p.locator("form button[type=submit]").click();
    await p.getByLabel("Username", { exact: true }).fill(handle);
    await p.locator("form button[type=submit]").click();
    await p.getByLabel("Password", { exact: true }).fill("reserved-Pass-1");
    await p.locator("form button[type=submit]").click();
  }
  try {
    await signUp("Parley AI", `fake${R}`);
    const refused = await p.getByText("kept for Parley").first().waitFor({ timeout: T }).then(() => true, () => false);
    log(refused, "signing up as Parley AI is turned away");
    await signUp("Ben Okafor", `benk${R}`);
    await p.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
    await p.waitForURL("**/setup", { timeout: T });
    await p.getByRole("button", { name: "Skip setup", exact: true }).click();
    await p.waitForURL("**/chats", { timeout: T });
    // The Parley AI chat is held back from this release (lib/release.ts): while it is, there is no row, and nothing to mark.
    const aiOn = /aiChat:\s*true/.test(fs.readFileSync(new URL("../lib/release.ts", import.meta.url), "utf8"));
    if (aiOn) {
      const mark = p.locator(`a[href="/chats/parley-ai"] [data-official]`);
      await mark.waitFor({ timeout: T });
      log((await mark.getAttribute("aria-label")) === "Made by Parley", "Parley AI's row has the mark only the app draws");
    } else {
      await p.waitForTimeout(1500);
      log((await p.locator(`a[href="/chats/parley-ai"]`).count()) === 0, "with the AI chat held back, its row isn't in the list");
    }
    await p.screenshot({ path: path.join(process.env.OUT ?? tmp, "ai-row.png") });
  } catch (e) {
    failed += 1;
    console.log("FAIL", e.message.split("\n")[0]);
  } finally {
    await browser.close();
  }
}
process.exit(failed ? 1 : 0);
