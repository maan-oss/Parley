// The group-move kit (imports.tsx): a WhatsApp group brought in becomes a Parley group with one press, with an invite worded to
// paste back into the WhatsApp group; whoever opens the link joins, the bar counts who is here, and the group opens with the
// chat from before at its top. Needs PARLEY_URL and CHROME_PATH.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "group-move");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Mia Move", handle: `miam${R}`, pw: "chips-Pass-1" };
const BEN = { name: "Ben Test", handle: `benm${R}`, pw: "chips-Pass-2" };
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
const PY = `
import sys, zipfile
chat = "\\n".join([
  "12/03/2024, 14:05 - Ana Import: Who's in for Sunday?",
  "12/03/2024, 14:06 - Ben Test: Me!",
  "12/03/2024, 14:07 - Cy Third: Count me in",
  "12/03/2024, 14:08 - Mia Move: Booking the court",
  "",
])
with zipfile.ZipFile(sys.argv[1], "w", zipfile.ZIP_DEFLATED) as z:
    z.writestr("_chat.txt", chat.encode("utf-8"))
print("ok")
`;
const fixture = path.join(OUT, "WhatsApp Chat - Sunday Cricket.zip");
execFileSync("python3", ["-c", PY, fixture], { stdio: "pipe" });
try {
  const A = await page();
  const B = await page();
  await signUp(A, ANN);
  await signUp(B, BEN);
  await A.goto(`${BASE}/imports`);
  await A.locator('input[type=file][accept*=".zip"]').first().setInputFiles(fixture);
  const row = A.getByRole("link", { name: /Sunday Cricket/ });
  await row.waitFor({ timeout: T });
  await A.getByRole("dialog", { name: "Chats imported" }).getByRole("button", { name: "Done", exact: true }).click();
  await row.click();
  await A.waitForURL(/\/imports\/[^/]+$/, { timeout: T });
  const importUrl = A.url();
  const move = A.getByRole("button", { name: "Move this group to Parley", exact: true });
  await move.waitFor({ timeout: T });
  log(true, "an imported group offers to move it to Parley");
  await move.click();
  const linkEl = A.locator("[data-share-url]").first();
  await linkEl.waitFor({ timeout: T }).catch(async (e) => {
    await A.screenshot({ path: path.join(OUT, "move-failed.png") });
    throw e;
  });
  const url = await linkEl.getAttribute("data-share-url");
  log(!!url && url.includes("/join/"), "Move makes the group and shows its invite link", String(url));
  await A.screenshot({ path: path.join(OUT, "invite.png") });
  await B.goto(url);
  await B.getByRole("button", { name: "Join group", exact: true }).click();
  await B.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  log(true, "someone from the group opens the link and joins");
  await A.goto(importUrl);
  const count = A.locator("[data-group-move-count]");
  await count.waitFor({ timeout: T });
  await A.waitForFunction(() => (document.querySelector("[data-group-move-count]")?.textContent ?? "").includes("1 of"), null, { timeout: T }).catch(() => undefined);
  const said = (await count.innerText()).trim();
  log(said.startsWith("1 of 3"), "the bar counts who is here", said);
  await A.screenshot({ path: path.join(OUT, "count.png") });
  await A.getByRole("button", { name: "Open the group", exact: true }).click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const earlier = A.getByText("Earlier messages from WhatsApp");
  await earlier.waitFor({ timeout: T }).catch(() => undefined);
  log((await earlier.count()) > 0, "the group opens with the chat from before at its top");
  await A.screenshot({ path: path.join(OUT, "group.png") });
} catch (e) {
  log(false, "group move run", String(e.message).split("\n").slice(0, 4).join(" | "));
} finally {
  await browser.close();
}
process.exit(failed ? 1 : 0);
