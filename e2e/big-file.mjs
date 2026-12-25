// A large file end to end: Ada sends a 40 MB random document, which goes up in encrypted parts. Ben's page reads it through
// the app's own media path (the service worker decrypts it): the SHA-256 of what it reads matches Ada's file, and a byte
// range from the middle matches the original. A file over 4 GB is refused by the composer before anything goes up.
// The files are made in OUT (the scratchpad folder). Screenshots go there too.
import { chromium } from "playwright-core";
import { createHash, randomBytes } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "big-file");
fs.mkdirSync(OUT, { recursive: true });
const MB = 1024 * 1024;
const SIZE = 40 * MB;
const RANGE_FROM = 10 * MB;
const RANGE_LEN = 32;
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Big", handle: `adab${R}`, pw: "big-Pass-1" };
const BEN = { name: "Ben Big", handle: `benb${R}`, pw: "big-Pass-2" };
const T = 30_000;
const UPLOAD_T = 120_000;

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

// Ada's file, random, and what it should read back as.
const FILE = path.join(OUT, "random-40mb.bin");
const data = randomBytes(SIZE);
fs.writeFileSync(FILE, data);
const digest = createHash("sha256").update(data).digest("hex");
const rangeBase64 = data.subarray(RANGE_FROM, RANGE_FROM + RANGE_LEN).toString("base64");

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const desk = { viewport: { width: 1280, height: 820 } };
const ctxA = await browser.newContext(desk);
const ctxB = await browser.newContext(desk);
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const pageErrors = [];
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => pageErrors.push(`${n}: ${e.message}`));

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

async function openChatWith(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
  await page.locator(`button:has-text("${who.name}")`).first().click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  return page.url();
}

// The document input the attach menu uses (composer.tsx), which takes any file to send as a document.
const docInput = (page) => page.locator('input[type=file][accept=".pdf,.doc,.docx,.txt,.xlsx,.pptx,.zip"]').first();

try {
  await signUp(A, ADA);
  await signUp(B, BEN);
  const chatA = await openChatWith(A, BEN);
  const chatB = await openChatWith(B, ADA);
  // Ben's page is controlled by the service worker: that is what decrypts the file for the page.
  await B.goto(chatB);
  await B.evaluate(() => navigator.serviceWorker.ready);
  if (!(await B.evaluate(() => !!navigator.serviceWorker.controller))) await B.reload();
  await B.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: T });

  await A.goto(chatA);
  await A.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  await docInput(A).setInputFiles(FILE);
  const sending = await A.locator("[data-outgoing]").first().waitFor({ state: "attached", timeout: 10_000 }).then(() => true, () => false);
  log(sending, "Ada's 40 MB file shows at once, with its upload on the bubble");
  const sent = await A.locator("[data-outgoing]").first().waitFor({ state: "detached", timeout: UPLOAD_T }).then(() => true, () => false);
  const failed = await A.locator("[data-failed]").count();
  log(sent && failed === 0, "Ada's 40 MB file goes up in parts with no error", `${failed} failed`);

  const link = B.locator('a[download][href^="/media/"]').last();
  await link.waitFor({ state: "attached", timeout: UPLOAD_T });
  const href = await link.getAttribute("href");
  // Through the app's own media path: a whole read, then a byte range, both as the page asks for them.
  const got = await B.evaluate(async (href) => {
    const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
    const full = await fetch(href, { cache: "no-store", credentials: "same-origin" });
    const bytes = await full.arrayBuffer();
    const sha = hex(await crypto.subtle.digest("SHA-256", bytes));
    const part = await fetch(href, { headers: { Range: "bytes=10485760-10485791" }, cache: "no-store", credentials: "same-origin" });
    const slice = new Uint8Array(await part.arrayBuffer());
    let binary = "";
    for (const b of slice) binary += String.fromCharCode(b);
    return { status: full.status, length: bytes.byteLength, sha, rangeStatus: part.status, contentRange: part.headers.get("content-range"), rangeBase64: btoa(binary) };
  }, href);
  log(got.status === 200 && got.length === SIZE, "Ben's page reads the whole file through the media path", `status ${got.status}, ${got.length} bytes`);
  log(got.sha === digest, "what Ben's page reads is Ada's file (SHA-256 matches)");
  const range = `bytes ${RANGE_FROM}-${RANGE_FROM + RANGE_LEN - 1}/${SIZE}`;
  log(got.rangeStatus === 206 && got.contentRange === range && got.rangeBase64 === rangeBase64, "a byte range from the middle matches the original", `${got.rangeStatus}, ${got.contentRange}`);
  await B.screenshot({ path: path.join(OUT, "b-received.png") }).catch(() => {});

  // Over the limit: refused by its size, before anything is read or sent. No request to /media may go out for it.
  const TOO_BIG = path.join(OUT, "too-big-4gb.bin");
  fs.writeFileSync(TOO_BIG, Buffer.alloc(0));
  // Sparse: it takes no room on disk.
  fs.truncateSync(TOO_BIG, 4096 * MB + MB);
  let uploads = 0;
  const countUploads = (r) => {
    if (r.method() !== "GET" && r.url().includes("/media/")) uploads += 1;
  };
  A.on("request", countUploads);
  await docInput(A).setInputFiles(TOO_BIG);
  const refused = await A.getByText(/Files up to 4 GB/).first().waitFor({ timeout: 30000 }).then(() => true, () => false);
  A.off("request", countUploads);
  log(refused && uploads === 0, "a file over 4 GB is refused by the composer before anything uploads", `${uploads} upload requests`);

  log(pageErrors.length === 0, "no uncaught errors on either page", pageErrors.slice(0, 3).join(" | "));
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
  await A.screenshot({ path: path.join(OUT, "fail-a.png") }).catch(() => {});
  await B.screenshot({ path: path.join(OUT, "fail-b.png") }).catch(() => {});
} finally {
  await browser.close();
}
console.log(failures === 0 ? "BIG FILE PASS" : `BIG FILE ${failures} FAILED`);
process.exitCode = failures === 0 ? 0 : 1;
