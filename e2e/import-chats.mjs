// Importing chats from a WhatsApp export. A zip with _chat.txt and one picture is made here, then picked on the setup's
// chats screen: the file is read and all of its chats are imported at once (there is no review step, so the sender that
// matches the person's name is picked for them). The chat reads as it was (its picture loads, a file missing from the export
// says so). It survives a reload, can be removed, can be imported again from the Imported chats page, and is cleared when
// the person signs out. Needs PARLEY_URL only.
import { chromium } from "playwright-core";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "import-chats");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANA = { name: "Ana Import", handle: `anaimp${R}`, pw: "import-Pass-1" };
const T = 20000;
let failed = 0;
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

// The export as WhatsApp writes it on Android: one line per message, a file named where it was attached, and a
// file the export leaves out (the video) so the chat has to say it's missing.
const PY = `
import sys, zipfile, base64
png = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=")
chat = "\\n".join([
  "12/03/2024, 14:00 - Messages and calls are end-to-end encrypted. No one outside of this chat can read them.",
  "12/03/2024, 14:05 - Ana Import: Hello there",
  "12/03/2024, 14:06 - Ben Test: Hi! Look at this",
  "12/03/2024, 14:06 - Ben Test: IMG-20240312-WA0001.jpg (file attached)",
  "12/03/2024, 14:07 - Ana Import: Lovely",
  "that is a second line",
  "12/03/2024, 14:08 - Ben Test: VID-20240312-WA0002.mp4 (file attached)",
  "",
])
with zipfile.ZipFile(sys.argv[1], "w", zipfile.ZIP_DEFLATED) as z:
    z.writestr("_chat.txt", chat.encode("utf-8"))
    z.writestr("IMG-20240312-WA0001.jpg", png)
print("ok")
`;
const fixture = path.join(OUT, "WhatsApp Chat - Ben Test.zip");
execFileSync("python3", ["-c", PY, fixture], { stdio: "pipe" });

// The Imported chats page has a picker for each app and one for any file; the first that takes a .zip will do.
const picker = (page) => page.locator('input[type=file][accept*=".zip"]').first();

// The number of chats in this browser's import store, read straight from IndexedDB.
const storedChats = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve) => {
        const req = indexedDB.open("parley-imports");
        req.onsuccess = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains("chats")) {
            db.close();
            return resolve(0);
          }
          const count = db.transaction("chats").objectStore("chats").count();
          count.onsuccess = () => {
            db.close();
            resolve(count.result);
          };
        };
        req.onerror = () => resolve(-1);
      }),
  );

// The number of files in this browser's import store (its media), read straight from IndexedDB.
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

// Passes when the store holds exactly n chats.
const expectStored = (page, n) =>
  storedChats(page).then((got) => {
    if (got !== n) throw new Error(`${got} chats stored, expected ${n}`);
  });

let page = null;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
const errors = [];
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 820 } });
  const A = await ctx.newPage();
  // A contacts file is offered only where numbers are proved by a text message (components/parley/numbers.ts).
  await A.route("**/api/phone-proof", (r) => r.fulfill({ json: { required: true, web: null, providers: [] } }));
  page = A;
  A.on("pageerror", (e) => errors.push(e.message));

  // Sign up, then reach the setup's chats screen.
  await A.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await A.goto(`${BASE}/welcome`);
  await A.getByRole("button", { name: "Create account", exact: true }).click();
  await A.locator("#auth-birthDate").fill("2000-01-01");
  await A.locator("form button[type=submit]").click();
  await A.getByLabel("First name", { exact: true }).fill(ANA.name);
  await A.locator("form button[type=submit]").click();
  await A.getByLabel("Username", { exact: true }).fill(ANA.handle);
  await A.locator("form button[type=submit]").click();
  await A.getByLabel("Password", { exact: true }).fill(ANA.pw);
  await A.locator("form button[type=submit]").click();
  await A.locator("button", { hasText: /^I’ve saved it$/ }).focus({ timeout: T });
  await A.keyboard.press("Enter");
  await A.waitForURL("**/setup", { timeout: T });
  // Your people first, then the chats screen.
  await A.getByRole("heading", { name: "Bring your people over", exact: true }).waitFor({ timeout: T });
  await A.getByRole("button", { name: "Next", exact: true }).click();
  await check("the setup has a chats screen", A.getByRole("heading", { name: "Bring in your chats?", exact: true }).waitFor({ timeout: T }));

  // Pick the export. Its chats are read and imported at once, and the done screen says so.
  await picker(A).setInputFiles(fixture);
  await check("the chat is imported", A.getByRole("heading", { name: "Chats imported", exact: true }).waitFor({ timeout: T }));
  await check("a file missing from the export is said so", A.getByText(/wasn.t in the export/).waitFor({ timeout: T }));
  await A.waitForTimeout(1500);
  await A.screenshot({ path: path.join(OUT, "done.png") });
  await A.getByRole("dialog").getByRole("button", { name: "Done", exact: true }).click();
  await A.getByRole("dialog").waitFor({ state: "detached", timeout: T });

  // Finish the setup and go to the chat list: Not now on the alerts question leaves it.
  const notNow = A.getByRole("button", { name: "Not now", exact: true });
  for (let i = 0; i < 8 && !(await notNow.isVisible()); i += 1) {
    await A.getByRole("button", { name: "Skip", exact: true }).click();
    await A.waitForTimeout(400);
  }
  await notNow.click();
  await A.waitForURL("**/chats", { timeout: T });

  // The Imported chats row shows in the chat list, and opens the list.
  const chatList = A.locator('aside[aria-label="Chats"]');
  await check("the chat list has an Imported chats row", chatList.getByText("Imported chats", { exact: true }).waitFor({ timeout: T }));
  await chatList.getByText("Imported chats", { exact: true }).click();
  await A.waitForURL("**/imports", { timeout: T });
  const row = A.getByRole("link", { name: /Ben Test/ });
  // The row reads as a chat's does (its name, where it came from, its last message); the chat's own header says its size.
  await check("the list names the chat and where it came from", row.waitFor({ timeout: T }).then(() => row.getByText("WhatsApp", { exact: true }).waitFor({ timeout: T })));
  await row.click();
  await A.waitForURL(/\/imports\/[^/]+$/, { timeout: T });
  await check("the chat's header says where it came from and its size", A.getByText("WhatsApp · 6 messages", { exact: true }).waitFor({ timeout: T }));

  // The chat reads as it was.
  await check("the chat's messages are shown", A.getByText("Hello there", { exact: true }).waitFor({ timeout: T }));
  await check("a message that runs on over two lines is kept whole", A.getByText(/Lovely\s+that is a second line/).waitFor({ timeout: T }));
  await check("the export's note is shown as a note", A.getByText("Messages and calls are end-to-end encrypted. No one outside of this chat can read them.", { exact: false }).waitFor({ timeout: T }));
  await check("a file missing from the export says so", A.getByText("Not in the export", { exact: true }).waitFor({ timeout: T }));
  const picture = A.getByRole("img", { name: "IMG-20240312-WA0001.jpg", exact: true });
  await check("the picture loads from the device", picture.waitFor({ timeout: T }).then(() =>
    A.waitForFunction((name) => {
      const img = [...document.querySelectorAll("img")].find((i) => i.alt === name);
      return !!img && img.complete && img.naturalWidth > 0;
    }, "IMG-20240312-WA0001.jpg", { timeout: T }),
  ));

  // Clear the chat's media: its pictures go from every device, its messages stay, and the file message says so.
  // Clear media and Remove chat are in the chat's … menu.
  await A.getByRole("button", { name: "More", exact: true }).click();
  await A.getByRole("menuitem", { name: "Clear media", exact: true }).click();
  const sheet = A.getByRole("dialog");
  await sheet.getByRole("button", { name: "Clear media", exact: true }).click();
  await check("a cleared file says so", A.getByText("Media cleared", { exact: true }).first().waitFor({ timeout: T }));
  await check("clearing media takes its files off the device", storedMedia(A).then((n) => (n === 0 ? undefined : Promise.reject(new Error(`${n} files left`)))));
  await check("clearing media keeps the messages", A.getByText("Hello there", { exact: true }).waitFor({ timeout: T }));

  // It's still there after a reload: it's kept on this device, and its cleared file stays cleared.
  await A.reload();
  await check("the chat is still there after a reload", A.getByText("Hello there", { exact: true }).waitFor({ timeout: T }));
  await check("a cleared file is still cleared after a reload", A.getByText("Media cleared", { exact: true }).first().waitFor({ timeout: T }));

  // Remove it. Its file goes too, and the list is empty.
  await A.getByRole("button", { name: "More", exact: true }).click();
  await A.getByRole("menuitem", { name: "Remove chat", exact: true }).click();
  await A.getByRole("button", { name: "Remove", exact: true }).click();
  await A.waitForURL("**/imports", { timeout: T });
  // The chat page and the list both say so for a moment while the page changes.
  await check("removing a chat empties the list", A.locator("[data-imports-empty]").waitFor({ timeout: T }));
  await A.waitForTimeout(1500);
  await A.screenshot({ path: path.join(OUT, "empty.png") });
  await A.getByRole("button", { name: "WhatsApp", exact: true }).click();
  await check("an app opens its own drawer, with how to export and the picker", A.getByRole("dialog", { name: "WhatsApp", exact: true }).getByRole("button", { name: "Choose a file", exact: true }).waitFor({ timeout: T }));
  await A.waitForTimeout(700);
  await A.screenshot({ path: path.join(OUT, "whatsapp.png") });
  await check("removing a chat takes it off the device", expectStored(A, 0));

  // Import again, from the Imported chats page this time.
  await picker(A).setInputFiles(fixture);
  await check("the page says the chat is imported", A.getByRole("heading", { name: "Chats imported", exact: true }).waitFor({ timeout: T }));
  await A.getByRole("dialog").getByRole("button", { name: "Done", exact: true }).click();
  // (For a moment, as the page's notice gives way to the list, the row can be on the page twice.)
  await A.getByRole("dialog").waitFor({ state: "detached", timeout: T });
  // The same export once more: it is here already, and isn't put in twice.
  await picker(A).setInputFiles(fixture);
  await A.getByRole("dialog").getByRole("button", { name: "Done", exact: true }).click({ timeout: T });
  await A.waitForTimeout(800);
  await check("the same export brought in twice is there once", expectStored(A, 1));
  await check("the list shows the chat again", A.getByRole("link", { name: /Ben Test/ }).first().waitFor({ timeout: T }));

  // A contacts file: its number is checked once, and it isn't on Parley, so the page says so.
  const vcard = path.join(OUT, "contacts.vcf");
  fs.writeFileSync(vcard, "BEGIN:VCARD\r\nVERSION:3.0\r\nFN:Cy Nobody\r\nTEL;TYPE=CELL:+91 98450 00001\r\nEND:VCARD\r\n");
  await A.locator('input[type=file][accept*=".vcf"]').setInputFiles(vcard);
  await check("the contacts file says how many contacts it has", A.getByText("1 contact with a number", { exact: true }).waitFor({ timeout: T }));
  await A.getByRole("button", { name: "Find on Parley", exact: true }).click();
  await check("a number that isn't on Parley is said so", A.getByText("None of these numbers are on Parley.", { exact: true }).waitFor({ timeout: T }));

  // Signing out clears the imported chats from this browser.
  await A.goto(`${BASE}/settings`);
  await A.getByText("Sign out", { exact: true }).first().click();
  await A.getByRole("button", { name: "Sign out", exact: true }).last().click();
  await A.waitForURL("**/welcome", { timeout: T });
  await A.waitForLoadState("load", { timeout: T });
  await check("signing out clears the imported chats", (async () => {
    const end = Date.now() + T;
    while (Date.now() < end) {
      if ((await storedChats(A).catch(() => -1)) === 0) return;
      await A.waitForTimeout(300);
    }
    throw new Error(`${await storedChats(A).catch(() => -1)} chats still stored`);
  })());
} catch (err) {
  log(false, "the import flow runs to the end", err.message.split("\n")[0]);
  if (page) {
    await page.screenshot({ path: path.join(OUT, "failure.png"), fullPage: true }).catch(() => {});
    const buttons = await page.getByRole("button").allInnerTexts().catch(() => []);
    console.log(`at ${page.url()}\nbuttons: ${buttons.filter(Boolean).slice(0, 30).join(" | ")}`);
  }
} finally {
  await browser.close();
}
if (errors.length) {
  log(false, "no page errors", errors.slice(0, 3).join(" | "));
} else {
  log(true, "no page errors");
}
if (failed) console.log(`${failed} failed`);
else console.log("IMPORT CHATS PASS");
