// The lines Parley writes into chats, and the server's refusals, in each reader's own language. Ada uses
// Parley in Hindi and Ben in French. Ada makes a group with Cy, renames it and adds Ben; each line reads in
// Hindi for her ("You…" lines for what she did) and in French for Ben. Ada lets everyone edit the group's
// info, Ben opens the rename sheet, Ada takes it back, and Ben's save is refused: the refusal shows in
// French. Ben leaves; both see that in their own language, in the chat and in the chat list. A line saved
// before notices existed (words only) and one with a key this version doesn't know still show their words.
// Switching Ada to French turns the saved lines into French, in the chat and in Download my data (whose field
// names stay English: they're data). Last, Ben links a new browser (in Hindi): the device's name reads
// "Chrome sur Linux" for him and "Linux पर Chrome" there. Editing old lines needs the test server's database:
// set DATABASE_URL. Screenshots go to OUT.
import { chromium } from "playwright-core";
import { DB_URL, withDb } from "./support/db.mjs";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "i18n-notices");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Notice", handle: `adan${R}`, pw: "notices-hindi-1" };
const BEN = { name: "Ben Aviso", handle: `bena${R}`, pw: "notices-spanish-2" };
const CY = { name: "Cy Third", handle: `cyt${R}`, pw: "notices-third-3" };
const GROUP = `Kitab Club ${R}`;
const RENAMED = `Pathak ${R}`;
const T = 20000;

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
let failed = 0;
let passed = 0;
const log = (ok, label, extra = "") => {
  if (ok) passed += 1;
  else failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, e.message.split("\n")[0]));
const shot = (page, name) => page.waitForTimeout(300).then(() => page.screenshot({ path: path.join(OUT, name) }));
const errors = [];
const track = (page, who) => {
  page.on("pageerror", (e) => errors.push(`${who}: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error" && /hydrat|did not match|Minified React error #4(18|23|25)/i.test(m.text())) errors.push(`${who} console: ${m.text().slice(0, 160)}`);
  });
  return page;
};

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

// Settings → Appearance → Language opens the list in a sheet (language-picker.tsx, LanguageSetting). Its row is found by
// its globe, since its name is in whatever language the page is in.
async function openLanguages(page, native) {
  const radio = page.getByRole("radio", { name: new RegExp(native) }).first();
  if (await radio.isVisible().catch(() => false)) return;
  await page.locator("button:has(svg.lucide-globe)").first().click();
  await radio.waitFor({ timeout: 30_000 });
}

// Settings → Appearance → Language. A click that lands before the page has hydrated does nothing, so it tries again.
async function chooseLanguage(page, native, lang) {
  await page.goto(`${BASE}/settings/appearance`);
  for (let i = 0; ; i++) {
    await openLanguages(page, native);
    await page.getByRole("radio", { name: new RegExp(native) }).click();
    const done = await page.waitForFunction((l) => document.documentElement.lang === l, lang, { timeout: i < 3 ? 4000 : T }).then(() => true, () => false);
    if (done) return;
    if (i >= 3) throw new Error(`the language didn't change to ${lang}`);
  }
}

// The system lines in the open chat (thread.tsx marks them).
const lines = (page) => page.locator("[data-system-line]");
const line = (page, text) => lines(page).filter({ hasText: text }).first();
const lineTexts = async (page) => (await lines(page).allInnerTexts()).map((s) => s.trim());
// English left behind. In Hindi any Latin word that isn't a name is; French shares the alphabet, so there
// it's the English words of the lines themselves.
const NAMES = new Set(["ada", "ben", "kitab", "club", "pathak"]);
const latinIn = (texts) => [...new Set(texts.flatMap((s) => s.replaceAll(R, "").match(/[A-Za-z]{3,}/g) ?? []).filter((w) => !NAMES.has(w.toLowerCase())))];
const englishWordsIn = (texts) => [...new Set(texts.flatMap((s) => s.match(/\b(You|changed|added|left|removed|created|joined|settings|allow|only|this|group|the)\b/g) ?? []))];

// Saved copies are JSON in the docs table. The test edits one the way an older version of Parley wrote it. The database
// helper has no transaction (the old BEGIN IMMEDIATE), so the write lands only if the saved copy is still the one it read.
// Waits until the server has saved the account's language (its settings in the saved copy).
async function waitForLanguageStored(handle, lang) {
  if (!DB_URL) return;
  for (let i = 0; i < 40; i++) {
    const row = await withDb((db) => db.one("SELECT d.json FROM docs d JOIN users u ON u.id = d.user_id WHERE u.handle = ?", handle));
    if (row && JSON.parse(row.json).settings?.language === lang) return;
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`the server never stored the language ${lang}`);
}

async function addSavedLine(handle, chatId, message) {
  await withDb(async (db) => {
    const user = await db.one("SELECT id FROM users WHERE handle = ?", handle);
    for (let attempt = 0; attempt < 20; attempt++) {
      const row = await db.one("SELECT json FROM docs WHERE user_id = ?", user.id);
      const doc = JSON.parse(row.json);
      const full = { id: randomUUID(), chatId, senderId: user.id, kind: "system", replyToId: null, forwarded: false, createdAt: Date.now(), ticks: "read", starred: false, deleted: false, edited: false, reactions: {}, ...message };
      doc.messages ??= {};
      doc.messages[chatId] = [...(doc.messages[chatId] ?? []), full];
      const { changes } = await db.run("UPDATE docs SET json = ? WHERE user_id = ? AND json = ?", JSON.stringify(doc), user.id, row.json);
      if (changes === 1) return;
    }
    throw new Error("the saved copy kept changing, so the line wasn't added");
  });
}

const desk = { viewport: { width: 1280, height: 820 } };
const ctxA = await browser.newContext(desk);
const ctxB = await browser.newContext(desk);
const ctxC = await browser.newContext(desk);
const A = track(await ctxA.newPage(), "ada");
const B = track(await ctxB.newPage(), "ben");
const C = track(await ctxC.newPage(), "cy");
const adaFirst = ADA.name.split(" ")[0];
const benFirst = BEN.name.split(" ")[0];

try {
  await signUp(A, ADA);
  await signUp(B, BEN);
  await signUp(C, CY);
  await C.close();
  await chooseLanguage(A, "हिन्दी", "hi");
  await chooseLanguage(B, "Français", "fr");
  log(true, "Ada uses Parley in Hindi, Ben in French");

  // ----- 1. Ada makes a group with Cy, in Hindi -----
  await A.goto(`${BASE}/new/group`);
  await A.getByPlaceholder("लोगों को खोजें").fill(CY.handle);
  await A.getByText(CY.name, { exact: false }).first().click();
  await A.getByRole("button", { name: "आगे", exact: true }).click();
  await A.getByPlaceholder("ग्रुप का नाम").fill(GROUP);
  await A.getByRole("button", { name: "ग्रुप बनाएँ", exact: true }).click();
  await A.waitForURL(/\/chats\/g_[^/?]+$/, { timeout: T });
  const groupId = new URL(A.url()).pathname.split("/")[2];
  const groupUrl = `${BASE}/chats/${groupId}`;
  // A group made now has a sealed name, so its notice names no group: the secret form (notices.createdSecretYou).
  await check("Ada's line: आपने ग्रुप बनाया (you created)", line(A, "आपने ग्रुप बनाया").waitFor({ timeout: T }));

  // ----- 2. She renames it -----
  await A.goto(`${groupUrl}/info`);
  await A.getByRole("button", { name: "ग्रुप का नाम बदलें", exact: true }).click();
  const nameSheet = A.getByRole("dialog", { name: "ग्रुप का नाम" });
  await nameSheet.getByLabel("ग्रुप का नाम").fill(RENAMED);
  await nameSheet.getByRole("button", { name: "सेव करें", exact: true }).click();
  await nameSheet.waitFor({ state: "detached", timeout: T });

  // ----- 3. She adds Ben -----
  await A.getByRole("button", { name: "लोग जोड़ें", exact: true }).click();
  const addSheet = A.getByRole("dialog", { name: "लोग जोड़ें" });
  await addSheet.getByRole("textbox").fill(BEN.handle);
  // The sheet closes once the person is added. Leaving the page before that would lose the add.
  await addSheet.getByRole("button", { name: new RegExp(BEN.name) }).first().click();
  // A group asks first, with Share recent messages (left at None here).
  await A.getByRole("dialog", { name: `${benFirst} को जोड़ें?` }).getByRole("button", { name: "जोड़ें", exact: true }).click();
  await addSheet.waitFor({ state: "detached", timeout: T });
  // The sheet closes before the add reaches the server, and leaving the page then loses it: wait for the toast that says it went.
  await A.getByText(new RegExp(`आपने ${benFirst} को .+ में जोड़ा`)).first().waitFor({ timeout: T });
  await A.goto(groupUrl);
  await check("Ada's line: आपने ग्रुप का नाम बदला (you renamed)", line(A, "आपने ग्रुप का नाम बदला").waitFor({ timeout: T }));
  await check("Ada's line: आपने Ben को जोड़ा (you added Ben)", line(A, `आपने ${benFirst} को जोड़ा`).waitFor({ timeout: T }));
  await B.goto(groupUrl);
  // Ada isn't Ben's contact, so the group opens on its safety card for him until he chooses Stay (its last button, after
  // Exit group).
  await B.locator("[data-safety-card]").getByRole("button").last().click();
  await check("Ben's line: Ada vous a ajouté(e) (Ada added you)", line(B, `${adaFirst} vous a ajouté(e)`).waitFor({ timeout: T }));

  // ----- 4. A refusal, in Ben's language -----
  // Ada lets everyone edit the group's info; Ben opens the rename sheet; Ada takes it back; Ben saves.
  const rulesFor = async (choice) => {
    await A.goto(`${groupUrl}/info`);
    await A.getByText("ग्रुप की अनुमतियाँ", { exact: true }).click();
    const rules = A.getByRole("dialog", { name: "ग्रुप की अनुमतियाँ" });
    const editInfo = rules.getByRole("radiogroup", { name: "ग्रुप की जानकारी बदलना" });
    await editInfo.getByRole("radio", { name: choice, exact: true }).click();
    await editInfo.getByRole("radio", { name: choice, exact: true, checked: true }).waitFor({ timeout: T });
    await A.keyboard.press("Escape");
  };
  await rulesFor("सभी");
  await check(
    "Ben's line: Ada a modifié les paramètres du groupe\u00a0: tous les membres peuvent désormais modifier les infos du groupe",
    line(B, `${adaFirst} a modifié les paramètres du groupe\u00a0: tous les membres peuvent désormais modifier les infos du groupe`).waitFor({ timeout: T }),
  );
  await B.goto(`${groupUrl}/info`);
  await B.getByRole("button", { name: "Modifier le nom du groupe", exact: true }).click();
  const benSheet = B.getByRole("dialog", { name: "Nom du groupe" });
  await benSheet.waitFor({ timeout: T });
  await rulesFor("सिर्फ़ एडमिन");
  // Ben's screen hears of the change (the rename control behind the sheet goes) before he saves.
  await B.locator('button[aria-label="Modifier le nom du groupe"]').waitFor({ state: "detached", timeout: T });
  await benSheet.getByLabel("Nom du groupe").fill(`Hijack ${R}`);
  await benSheet.getByRole("button", { name: "Enregistrer", exact: true }).click();
  await check("the server refuses Ben's rename, and he reads why in French", B.getByText("Seuls les admins peuvent modifier les infos de ce groupe.", { exact: true }).waitFor({ timeout: T }));
  await shot(B, "1-ben-refusal-fr.png");
  log((await B.getByText("Only admins can edit this group's info.", { exact: false }).count()) === 0, "no English in Ben's refusal");
  await B.goto(groupUrl);
  await check(
    "Ben's line: … seuls les admins peuvent désormais modifier les infos du groupe",
    line(B, `${adaFirst} a modifié les paramètres du groupe\u00a0: seuls les admins peuvent désormais modifier les infos du groupe`).waitFor({ timeout: T }),
  );
  log((await lines(B).filter({ hasText: `Hijack ${R}` }).count()) === 0, "the refused name never reaches the group");

  // ----- 5. Ben leaves -----
  await B.goto(`${groupUrl}/info`);
  await B.getByText("Quitter le groupe", { exact: true }).click();
  const exitSheet = B.getByRole("dialog", { name: "Quitter ce groupe\u00a0?" }).or(B.getByRole("alertdialog", { name: "Quitter ce groupe\u00a0?" }));
  // The leave is a server action on the info page. Wait for its answer before the page moves on: a navigation would cancel
  // the request, and Ben would never leave.
  const left = B.waitForResponse((r) => r.request().method() === "POST" && r.url().startsWith(`${groupUrl}/info`), { timeout: T });
  await exitSheet.getByRole("button", { name: "Quitter le groupe", exact: true }).click();
  await left;
  await B.goto(groupUrl);
  await check("Ben's line: Vous avez quitté le groupe (you left)", line(B, "Vous avez quitté le groupe").waitFor({ timeout: T }));
  log((await lines(B).filter({ hasText: "Vous avez quitté le groupe" }).count()) === 1, "Ben's copy has one line for his leaving, not two");
  await A.goto(groupUrl);
  await check("Ada's line: Ben ने ग्रुप छोड़ दिया (Ben left)", line(A, `${benFirst} ने ग्रुप छोड़ दिया`).waitFor({ timeout: T }));
  await check(
    "Ada's chat list shows the last line in Hindi",
    A.locator(`aside a[href="/chats/${groupId}"]`).getByText(`${benFirst} ने ग्रुप छोड़ दिया`).waitFor({ timeout: T }),
  );
  await check("Ada's own rule changes read “आपने ग्रुप की सेटिंग बदली…”", line(A, "आपने ग्रुप की सेटिंग बदली: अब सभी सदस्य इस ग्रुप की जानकारी बदल सकते हैं").waitFor({ timeout: T }));
  await shot(A, "2-ada-lines-hi.png");
  await shot(B, "3-ben-lines-fr.png");

  const adaLines = await lineTexts(A);
  const benLines = await lineTexts(B);
  log(adaLines.length >= 6, "Ada's chat has its six lines", `${adaLines.length}`);
  log(latinIn(adaLines).length === 0, "no English in Ada's lines", latinIn(adaLines).join(", "));
  log(englishWordsIn(benLines).length === 0, "no English in Ben's lines", englishWordsIn(benLines).join(", "));
  await A.reload();
  await check("after a reload Ada's lines are still Hindi", line(A, `आपने ${benFirst} को जोड़ा`).waitFor({ timeout: T }));

  // ----- 6. Lines saved before notices existed -----
  if (DB_URL) {
    await A.goto(`${BASE}/settings`);
    const legacy = `${benFirst} changed the group description (old line ${R})`;
    const future = `A line from a newer Parley ${R}`;
    await addSavedLine(ADA.handle, groupId, { body: legacy, meta: {} });
    await addSavedLine(ADA.handle, groupId, { body: future, meta: { notice: { key: "notices.notInThisVersion", vars: { who: "Ben" } } } });
    await A.goto(groupUrl);
    await check("an old line saved with words only still shows them", line(A, legacy).waitFor({ timeout: T }));
    await check("a line whose key this version doesn't know shows its saved words", line(A, future).waitFor({ timeout: T }));
    await check("and the chat list shows the newest one's words", A.locator(`aside a[href="/chats/${groupId}"]`).getByText(future).waitFor({ timeout: T }));
    log((await line(A, `आपने ${benFirst} को जोड़ा`).count()) === 1, "the lines with notices around them still read in Hindi");
    await shot(A, "4-ada-old-lines.png");
  } else {
    console.log("SKIP old lines: set DATABASE_URL to the test server's database");
  }

  // ----- 7. The same saved lines follow a change of language -----
  await chooseLanguage(A, "Français", "fr");
  // The choice is saved in the background, and a full page load cancels a save still on its way. Wait for the server to
  // keep it before the page reloads, so the reload reads what was chosen.
  await waitForLanguageStored(ADA.handle, "fr");
  await A.goto(groupUrl);
  await check("switched to French, Ada's rename line reads “Vous avez renommé le groupe”", line(A, "Vous avez renommé le groupe").waitFor({ timeout: T }));
  await check("and Ben's leaving reads “Ben a quitté le groupe”", line(A, `${benFirst} a quitté le groupe`).waitFor({ timeout: T }));

  // ----- 8. Download my data: field names stay English (they're data), the lines are in Ada's language -----
  const zip = Buffer.from(await (await A.request.get(`${BASE}/api/export`)).body());
  // The first entry is parley-data.json, stored without compression (lib/server/zip.ts).
  const nameLength = zip.readUInt16LE(26);
  const start = 30 + nameLength + zip.readUInt16LE(28);
  const data = JSON.parse(zip.subarray(start, start + zip.readUInt32LE(18)).toString("utf8"));
  const exported = (data.chats ?? []).find((c) => c.id === groupId)?.messages ?? [];
  const renamedLine = exported.find((m) => m.kind === "system" && m.notice?.key === "notices.renamedSecretYou");
  log(renamedLine?.text === "Vous avez renommé le groupe", "the export writes the rename line in Ada's language (French now)", renamedLine?.text ?? "missing");
  // The new name is sealed, so the export carries the notice without the name in the clear.
  log(renamedLine !== undefined && !JSON.stringify(renamedLine.notice ?? {}).includes(RENAMED), "the export keeps the rename notice's key, and the sealed name stays out of it");
  if (DB_URL) log(exported.some((m) => m.text === `${benFirst} changed the group description (old line ${R})`), "an old line keeps its saved words in the export");
  const signedOut = await fetch(`${BASE}/api/export`, { headers: { cookie: "parley_lang=hi" } });
  const refusal = await signedOut.text();
  log(signedOut.status === 401 && refusal === "फिर से साइन इन करें।", "signed out, the download's refusal is in the visitor's language", `${signedOut.status} ${refusal}`);

  // ----- 9. Linking a new browser: the device's name in each language -----
  await B.goto(`${BASE}/settings/devices`);
  await B.getByRole("button", { name: "Associer un nouvel appareil", exact: true }).click();
  const linkSheet = B.getByRole("dialog", { name: "Associer un nouvel appareil" });
  const holder = linkSheet.locator("[data-link-code]");
  await holder.waitFor({ timeout: T });
  const code = await holder.getAttribute("data-link-code");
  const ctxD = await browser.newContext(desk);
  await ctxD.addCookies([{ name: "parley_lang", value: "hi", url: BASE }]);
  const D = track(await ctxD.newPage(), "new browser");
  await D.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await D.goto(`${BASE}/welcome`);
  await D.getByRole("button", { name: "कोड से लिंक करें", exact: true }).click();
  await D.getByLabel("छह अंकों का कोड", { exact: true }).fill(code);
  await D.getByRole("heading", { name: "अनुमति का इंतज़ार" }).waitFor({ timeout: T });
  const waitingText = await D.getByRole("status").filter({ hasText: "अनुमति दें" }).first().innerText();
  log(waitingText.includes("Linux पर Chrome") && !/ on /.test(waitingText), "the new browser (Hindi) names itself “Linux पर Chrome”", waitingText.replace(/\s+/g, " "));
  const ask = B.getByRole("alertdialog");
  await ask.waitFor({ timeout: T });
  const askText = await ask.innerText();
  log(askText.includes("Chrome sur Linux") && !askText.includes("Chrome on Linux"), "Ben is asked about “Chrome sur Linux”", askText.replace(/\s+/g, " ").slice(0, 140));
  await ask.getByRole("button", { name: "Ne pas autoriser", exact: true }).click();
  await check("Ben's sheet says “Chrome sur Linux n’est pas connecté.”", linkSheet.getByText("Chrome sur Linux n’est pas connecté.", { exact: true }).waitFor({ timeout: T }));
  await shot(B, "5-ben-device-fr.png");
  await ctxD.close();
} catch (e) {
  log(false, "the run stopped early", e.message.split("\n")[0]);
  await A.screenshot({ path: path.join(OUT, "fail-a.png") }).catch(() => {});
  await B.screenshot({ path: path.join(OUT, "fail-b.png") }).catch(() => {});
} finally {
  log(errors.length === 0, "no page errors or hydration mismatches", errors.slice(0, 4).join(" | "));
  console.log(`${passed} passed, ${failed} failed`);
  if (failed) process.exitCode = 1;
  await browser.close();
}
