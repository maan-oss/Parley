// Two browsers of one account share imported chats through the vault (lib/import/vault.ts). Ana imports a WhatsApp export on
// her first browser; her second browser signs in and has the chat, with its picture, without anything being done on it. Then,
// with the second browser open on the list, a chat removed on the first leaves it, and a chat imported again on the first
// arrives on it, live. Clearing the media on the first clears the pictures on the second, live. The server holds only sealed
// data: a marker from the chat is in no stored file. Prints how long each live step took. Needs PARLEY_URL, and BLOB_DIR when
// the server's blob folder isn't data/blobs under the working directory.
import { chromium } from "playwright-core";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "vault-sync");
const BLOB_DIR = process.env.BLOB_DIR ?? path.join(process.cwd(), "data", "blobs");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANA = { name: "Ana Vault", handle: `anavault${R}`, pw: "vault-pass-1" };
const MARK = `vaultmark${R}`;
const T = 30000;
let failed = 0;
const timings = {};
const log = (ok, label, extra = "") => {
  if (!ok) {
    failed += 1;
    process.exitCode = 1;
  }
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) =>
  promise.then(
    () => log(true, label),
    (err) => log(false, label, err.message.split("\n")[0]),
  );
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// Polls fn until it returns true; throws when it doesn't within the time.
async function until(fn, ms = T) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (await fn()) return;
    await sleep(200);
  }
  throw new Error("timed out");
}
// The first browser is asked to share earlier messages with each new browser of the account. Ana declines.
async function declineShare(page) {
  const notNow = page.getByRole("button", { name: "Not now", exact: true });
  if (await notNow.isVisible({ timeout: 3000 }).catch(() => false)) await notNow.click().catch(() => {});
}
// Declines every such question that comes up within `ms`: a browser that loads again asks once more.
async function declineShares(page, ms) {
  const notNow = page.getByRole("button", { name: "Not now", exact: true });
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (await notNow.isVisible({ timeout: 500 }).catch(() => false)) await notNow.click().catch(() => {});
    else await sleep(500);
  }
}
// Runs `act`, then waits until `seen` holds on the other device, and records how long that took.
async function live(label, act, seen) {
  const t0 = Date.now();
  await act();
  await check(label, seen().then(() => {
    timings[label] = Date.now() - t0;
  }));
}

// The export as WhatsApp writes it: a marker in one message, a picture, and a video the export leaves out.
const CHAT = [
  "12/03/2024, 14:00 - Messages and calls are end-to-end encrypted. No one outside of this chat can read them.",
  `12/03/2024, 14:05 - Ana Vault: Hello there ${MARK}`,
  "12/03/2024, 14:06 - Ben Test: Hi! Look at this",
  "12/03/2024, 14:06 - Ben Test: IMG-20240312-WA0001.jpg (file attached)",
  "12/03/2024, 14:07 - Ana Vault: Lovely",
  "that is a second line",
  "12/03/2024, 14:08 - Ben Test: VID-20240312-WA0002.mp4 (file attached)",
  "",
].join("\n");
const chatFile = path.join(OUT, "_chat.txt");
fs.writeFileSync(chatFile, CHAT, "utf-8");
const PY = `
import sys, zipfile, base64
png = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=")
with open(sys.argv[2], encoding="utf-8") as f:
    chat = f.read()
with zipfile.ZipFile(sys.argv[1], "w", zipfile.ZIP_DEFLATED) as z:
    z.writestr("_chat.txt", chat.encode("utf-8"))
    z.writestr("IMG-20240312-WA0001.jpg", png)
print("ok")
`;
const fixture = path.join(OUT, "WhatsApp Chat - Ben Test.zip");
execFileSync("python3", ["-c", PY, fixture, chatFile], { stdio: "pipe" });

const picker = (page) => page.locator('input[type=file][accept*=".zip"]');

// The chats in this browser's import store: id, revision and whether the vault has them yet.
const storedChats = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve) => {
        const req = indexedDB.open("parley-imports");
        req.onsuccess = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains("chats")) {
            db.close();
            return resolve([]);
          }
          const all = db.transaction("chats").objectStore("chats").getAll();
          all.onsuccess = () => {
            db.close();
            resolve(all.result.map((c) => ({ id: c.id, rev: c.rev ?? null, pending: !!c.pending })));
          };
        };
        req.onerror = () => resolve([]);
      }),
  );

// The number of files kept in this browser's import store (its pictures and videos).
const storedMedia = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve) => {
        const req = indexedDB.open("parley-imports");
        req.onsuccess = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains("media")) {
            db.close();
            return resolve(0);
          }
          const count = db.transaction("media").objectStore("media").count();
          count.onsuccess = () => {
            db.close();
            resolve(count.result);
          };
        };
        req.onerror = () => resolve(-1);
      }),
  );

// Every file under the server's blob folder: how many belong to the vault, and how many contain the marker in plain text.
function scanBlobs() {
  const files = [];
  const walk = (dir) => {
    if (!fs.existsSync(dir)) return;
    for (const name of fs.readdirSync(dir)) {
      const full = path.join(dir, name);
      if (fs.statSync(full).isDirectory()) walk(full);
      else files.push(full);
    }
  };
  walk(BLOB_DIR);
  const marker = Buffer.from(MARK);
  let vault = 0;
  const leaks = [];
  for (const file of files) {
    if (path.basename(file).startsWith("vault-")) vault += 1;
    if (fs.readFileSync(file).includes(marker)) leaks.push(file);
  }
  return { total: files.length, vault, leaks };
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
const errors = [];
const pages = [];
try {
  const ctxA = await browser.newContext({ viewport: { width: 1280, height: 820 } });
  const ctxB = await browser.newContext({ viewport: { width: 1280, height: 820 } });
  const A = await ctxA.newPage();
  const B = await ctxB.newPage();
  pages.push(["A", A], ["B", B]);
  A.on("pageerror", (e) => errors.push(`A: ${e.message}`));
  B.on("pageerror", (e) => errors.push(`B: ${e.message}`));
  if (process.env.DEBUG) {
    for (const [name, page] of [["A", A], ["B", B]]) {
      page.on("console", (m) => { if (/vault|import/i.test(m.text()) || m.type() === "error") console.log(`${name} console ${m.type()}: ${m.text().slice(0, 300)}`); });
      page.on("response", (r) => { if (r.url().includes("/api/vault")) console.log(`${name} ${r.request().method()} ${r.url().replace(BASE, "")} -> ${r.status()}`); });
    }
  }

  // 1. Ana signs up on the first browser and imports the export.
  await A.goto(`${BASE}/welcome`);
  await A.getByRole("tab", { name: "Create account", exact: true }).click();
  await A.getByLabel("Your name", { exact: true }).fill(ANA.name);
  await A.getByLabel("Username", { exact: true }).fill(ANA.handle);
  await A.getByLabel("Password", { exact: true }).fill(ANA.pw);
  await A.locator("form button[type=submit]").click();
  await A.locator("button", { hasText: /^I’ve saved it$/ }).focus({ timeout: T });
  await A.keyboard.press("Enter");
  await A.waitForURL("**/setup", { timeout: T });
  await A.getByRole("button", { name: "Next", exact: true }).click();
  await A.getByRole("button", { name: "Next", exact: true }).click();
  await picker(A).setInputFiles(fixture);
  await A.getByRole("checkbox", { name: "Ben Test", exact: true }).waitFor({ timeout: T });
  await A.getByRole("button", { name: "Import 1 chat", exact: true }).click();
  await check("the first browser imports the chat", A.getByRole("heading", { name: "Chats imported", exact: true }).waitFor({ timeout: T }));
  const notNow = A.getByRole("button", { name: "Not now", exact: true });
  for (let i = 0; i < 8 && !(await notNow.isVisible()); i += 1) {
    await A.getByRole("button", { name: "Skip", exact: true }).click();
    await A.waitForTimeout(400);
  }
  await notNow.click();
  await A.getByRole("button", { name: "Open chats", exact: true }).click();
  await A.waitForURL("**/chats", { timeout: T });
  await check("the chat reaches the vault", until(async () => {
    const chats = await storedChats(A);
    return chats.length === 1 && chats[0].rev !== null && !chats[0].pending;
  }));
  const chatId = (await storedChats(A))[0]?.id;

  // 2. Ana's second browser signs in. It has the chat with its picture, from the vault.
  await B.goto(`${BASE}/welcome`);
  await B.getByLabel("Username", { exact: true }).fill(ANA.handle);
  await B.getByLabel("Password", { exact: true }).fill(ANA.pw);
  const t0 = Date.now();
  await B.locator("form button[type=submit]").click();
  await B.waitForURL("**/chats", { timeout: T });
  timings["second browser signs in"] = Date.now() - t0;
  // The first browser is asked to share earlier messages with the new one. Ana declines: there are none yet.
  const t1 = Date.now();
  await B.goto(`${BASE}/imports`);
  await check("the second browser gets the chat from the vault", Promise.all([
    declineShares(A, 20000),
    B.getByRole("link", { name: /Ben Test/ }).waitFor({ timeout: T }).then(() => {
      timings["first sync on a new browser, after its page loads"] = Date.now() - t1;
    }),
  ]));
  await check("the second browser's copy holds the chat's files", until(async () => (await storedMedia(B)) >= 1));

  // 3. The chat is open on the second browser: its message and its picture are there.
  await B.getByRole("link", { name: /Ben Test/ }).click();
  await B.waitForURL(/\/imports\/[^/]+$/, { timeout: T });
  await check("the second browser shows the message", B.getByText(`Hello there ${MARK}`, { exact: false }).waitFor({ timeout: T }));
  await check("the picture loads on the second browser", B.waitForFunction((name) => {
    const img = [...document.querySelectorAll("img")].find((i) => i.alt === name);
    return !!img && img.complete && img.naturalWidth > 0;
  }, "IMG-20240312-WA0001.jpg", { timeout: T }));
  const before = scanBlobs();
  await check("the server stores the chat as vault files", Promise.resolve().then(() => {
    if (before.vault < 1) throw new Error(`${before.vault} vault files found in ${BLOB_DIR}`);
  }));
  await check("no stored file holds the chat's text in plain form", Promise.resolve().then(() => {
    if (before.leaks.length) throw new Error(`plain text found in ${before.leaks.length} file(s)`);
  }));

  // 4. Live: a chat removed on the first browser leaves the second, which is still open on the list.
  // The second browser goes back to the list inside the app: a reload would sign the browser in again, and ask the first again.
  await B.goBack();
  await B.waitForURL("**/imports", { timeout: T });
  await A.goto(`${BASE}/imports/${encodeURIComponent(chatId)}`);
  await declineShare(A);
  await A.getByRole("button", { name: "Remove chat", exact: true }).waitFor({ timeout: T });
  await live("removing on one browser empties the other's list, live", async () => {
    await A.getByRole("button", { name: "Remove chat", exact: true }).click();
    await A.getByRole("button", { name: "Remove", exact: true }).click();
  }, () => B.getByText("No imported chats", { exact: true }).waitFor({ timeout: T }));
  await check("the removed chat's copy is gone from the second browser", until(async () => (await storedChats(B)).length === 0));

  // 5. Live: a chat imported again on the first browser arrives on the second.
  await A.goto(`${BASE}/imports`);
  await declineShare(A);
  await picker(A).setInputFiles(fixture);
  await A.getByRole("checkbox", { name: "Ben Test", exact: true }).waitFor({ timeout: T });
  await live("importing on one browser reaches the other, live", async () => {
    await A.getByRole("button", { name: "Import 1 chat", exact: true }).click();
  }, () => B.getByRole("link", { name: /Ben Test/ }).waitFor({ timeout: T }));
  await B.getByRole("link", { name: /Ben Test/ }).click();
  await B.waitForURL(/\/imports\/[^/]+$/, { timeout: T });
  await check("the picture loads again on the second browser", B.waitForFunction((name) => {
    const img = [...document.querySelectorAll("img")].find((i) => i.alt === name);
    return !!img && img.complete && img.naturalWidth > 0;
  }, "IMG-20240312-WA0001.jpg", { timeout: T }));

  // 6. Live: clearing the media on the first browser clears it on the second.
  const newId = (await storedChats(A))[0]?.id;
  await A.goto(`${BASE}/imports/${encodeURIComponent(newId)}`);
  await declineShare(A);
  await A.getByRole("button", { name: "Clear media", exact: true }).waitFor({ timeout: T });
  await live("clearing media on one browser clears it on the other, live", async () => {
    await A.getByRole("button", { name: "Clear media", exact: true }).click();
    await A.getByRole("dialog").getByRole("button", { name: "Clear media", exact: true }).click();
  }, () => B.getByText("Media cleared", { exact: true }).first().waitFor({ timeout: T }));
  await check("the messages stay after clearing media", B.getByText(`Hello there ${MARK}`, { exact: false }).first().waitFor({ timeout: T }));

  // 7. Nothing was left out of the timings, and no page errored.
  for (const [label, ms] of Object.entries(timings)) console.log(`time ${label}: ${ms} ms`);
  log(errors.length === 0, "no page errors", errors.slice(0, 3).join(" | "));
} catch (err) {
  log(false, "the vault sync run", err.message.split("\n")[0]);
  for (const [name, page] of pages) await page.screenshot({ path: path.join(OUT, `fail-${name}.png`), fullPage: true }).catch(() => {});
} finally {
  await browser.close();
}
if (failed) console.log(`${failed} check(s) failed`);
