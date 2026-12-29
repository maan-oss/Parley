// The encrypted backup file, end to end. Ann reads a message from Cat, then saves a backup file from Settings → Chats → Chat
// backup → Backup file. The file doesn't show the message's words. On a new browser (a new profile, with no messages in it) the message
// can't be read, since the server seals it for Ann's first browser only. A wrong passphrase is refused. The right one brings
// the words back, after the page reloads. Needs PARLEY_URL and DATABASE_URL (the same as the other suites).
import { chromium } from "playwright-core";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "backup-restore");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Backup", handle: `ann${R}`, pw: "backup-Pass-1" };
const CAT = { name: "Cat Sender", handle: `cat${R}`, pw: "backup-Pass-2" };
const PASS = "a long passphrase 42";
const WORDS = `Keep this message safe ${R}`;
const T = 30000;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) }).catch(() => {});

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

async function signIn(page, who) {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("button", { name: "Sign in", exact: true }).waitFor(); // sign in is the first screen
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.waitForURL("**/chats", { timeout: T });
}

// The backup file's sheet, from the Chat backup page. Its two forms are told apart by their order inside the sheet.
// A click that lands before the page has loaded its scripts does nothing, so the row is clicked again until the sheet opens.
async function openBackup(page) {
  // A new browser is offered the messages from before it first; not this time, as the backup brings them.
  const later = page.getByRole("button", { name: "Not now", exact: true });
  await later.waitFor({ timeout: 9000 }).then(() => later.click(), () => undefined);
  await page.goto(`${BASE}/settings/chat-backup`);
  await later.waitFor({ timeout: 4000 }).then(() => later.click(), () => undefined);
  const row = page.getByRole("button", { name: /Backup file/ });
  const heading = page.getByRole("heading", { name: "Save a backup", exact: true });
  await row.waitFor({ timeout: T });
  for (let i = 0; i < 6; i++) {
    await row.click();
    if (await heading.waitFor({ timeout: 3000 }).then(() => true, () => false)) return;
  }
  throw new Error("the backup file sheet didn't open");
}
const sheet = (page) => page.getByRole("dialog", { name: "Backup file", exact: true });
const saveForm = (page) => sheet(page).locator("form").nth(0);
const restoreForm = (page) => sheet(page).locator("form").nth(1);

const annCtx = await browser.newContext({ acceptDownloads: true });
const catCtx = await browser.newContext();
const A = await annCtx.newPage();
const C = await catCtx.newPage();
let freshCtx = null;

try {
  await signUp(A, ANN);
  await signUp(C, CAT);

  // Ann opens a chat with Cat first, so Cat's message lands in her Chats: a first message from someone who isn't your
  // contact would wait under Message requests (message-requests.mjs).
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(CAT.handle);
  await A.locator("button", { hasText: CAT.name }).first().click({ timeout: T });
  await A.getByLabel("Message", { exact: true }).waitFor({ timeout: T });

  // Cat writes to Ann, and Ann reads it on her first browser.
  await C.goto(`${BASE}/new/chat`);
  await C.getByPlaceholder("Name or username").fill(ANN.handle);
  await C.locator("button", { hasText: ANN.name }).first().click({ timeout: T });
  await C.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  await C.getByLabel("Message", { exact: true }).fill(WORDS);
  await C.getByRole("button", { name: "Send", exact: true }).click();
  await A.goto(`${BASE}/chats`);
  await A.getByText(WORDS).first().waitFor({ timeout: T });
  log(true, "Ann reads Cat's message on her first browser");

  // The save button stays off until the passphrase is typed twice. Then the file is made and downloaded.
  await openBackup(A);
  await saveForm(A).getByLabel("Passphrase", { exact: true }).fill(PASS);
  log(await saveForm(A).getByRole("button", { name: "Save backup", exact: true }).isDisabled(), "the save button waits for the passphrase to be typed again");
  await saveForm(A).getByLabel("Type it again", { exact: true }).fill(PASS);
  log(!(await saveForm(A).getByRole("button", { name: "Save backup", exact: true }).isDisabled()), "the save button is ready once both match");

  const [download] = await Promise.all([
    A.waitForEvent("download", { timeout: T }),
    saveForm(A).getByRole("button", { name: "Save backup", exact: true }).click(),
  ]);
  const file = path.join(OUT, "ann-backup.json");
  await download.saveAs(file);
  const text = fs.readFileSync(file, "utf8");
  log(text.includes('"parley-backup"') && !text.includes(WORDS), "the backup file is Parley's format and holds none of the words");
  log(await A.getByText("Saved a backup of 1 message.").first().waitFor({ timeout: T }).then(() => true, () => false), "Ann is told one message was saved");
  await shot(A, "1-ann-saved.png");

  // Ann's first browser goes away, so no other browser of hers can pass the message on.
  await annCtx.close();

  // A new browser, signed in as Ann. The message can't be read here.
  freshCtx = await browser.newContext({ acceptDownloads: true });
  const N = await freshCtx.newPage();
  await signIn(N, ANN);
  await N.goto(`${BASE}/chats`);
  await N.locator("a[href^='/chats/']", { hasText: CAT.name }).first().click({ timeout: T });
  await N.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await N.waitForTimeout(1500);
  log((await N.getByText(WORDS).count()) === 0, "on a new browser the message doesn't show before a restore");
  await shot(N, "2-new-browser.png");

  // The wrong passphrase is refused on the sheet.
  await openBackup(N);
  // A new device offers to bring the earlier chats from the phone: this one restores them from its file instead.
  await N.addLocatorHandler(N.locator("[data-earlier-offer]"), async () => {
    await N.getByRole("button", { name: "Not now", exact: true }).click();
  });
  await restoreForm(N).locator('input[type="file"]').setInputFiles(file);
  await restoreForm(N).getByLabel("Passphrase", { exact: true }).fill("not the passphrase at all");
  await restoreForm(N).getByRole("button", { name: "Restore", exact: true }).click();
  await N.getByText(/passphrase doesn.t open this backup/).first().waitFor({ timeout: T });
  log(true, "a wrong passphrase is refused");

  // The right one brings the words back, and the page reloads to show them.
  await restoreForm(N).getByLabel("Passphrase", { exact: true }).fill(PASS);
  await restoreForm(N).getByRole("button", { name: "Restore", exact: true }).click();
  await N.getByText("Restored 1 message. Reloading…").first().waitFor({ timeout: T });
  await N.waitForTimeout(2500); // the page reloads about a second after the message
  await N.goto(`${BASE}/chats`);
  await N.locator("a[href^='/chats/']", { hasText: CAT.name }).first().click({ timeout: T });
  await N.getByText(WORDS).first().waitFor({ timeout: T });
  log(true, "after the restore the message shows on the new browser");
  await shot(N, "3-restored.png");
} catch (e) {
  failed += 1;
  console.log(`FAIL run — ${e.message}`);
  await Promise.all([A, C].map((p, i) => shot(p, `fail-${i}.png`).catch(() => {})));
} finally {
  await browser.close();
}
console.log(failed === 0 ? "ALL PASS" : `${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);
