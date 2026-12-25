// What a phone's alert says once the phone has opened the message itself (lib/alert-view.ts, app/alert-view). Ben's app is
// closed; Ada writes to him. The page the Android app opens out of sight is opened here in Ben's own browser storage with a
// stand-in for the app's bridge (window.ParleyAlert), as AlertReader.java gives it. It must hand back Ada's full name, her
// picture and the words of her messages, oldest first; then Ben opens Parley and reads the same messages (a message key
// opens once: what the page opened must still be there for the app). With Show previews off the name and picture still
// come and the words don't. An alert that isn't a chat's, a chat the device doesn't have, a browser without the bridge and
// someone signed out get nothing.
// Needs PARLEY_URL only.
import { chromium } from "playwright-core";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Alertson", handle: `adaal${R}`, pw: "alert-Pass-1" };
const BEN = { name: "Ben Alertson", handle: `benal${R}`, pw: "alert-Pass-2" };
const T = 30_000;
const FIRST = `Lunch at one? ${R}`;
const SECOND = `I booked the corner table ${R}`;
const THIRD = `Bring the tickets ${R}`;
let failed = 0;
const check = (label, ok, detail = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${ok || !detail ? "" : ` — ${detail}`}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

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
  return page.url().match(/\/chats\/([^/?]+)/)[1];
}

async function send(page, text) {
  await page.getByLabel("Message", { exact: true }).fill(text);
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await page.getByText(text, { exact: false }).first().waitFor({ timeout: T });
}

// Opens the page the app opens, in this browser context, with the app's bridge stood in for. Returns what it handed back.
async function readAlert(ctx, tag, bridge = true) {
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  if (bridge) {
    await page.addInitScript((tag) => {
      window.__alert = { shown: null, done: null };
      window.ParleyAlert = {
        tag: () => tag,
        show: (view) => (window.__alert.shown = view),
        done: (why) => (window.__alert.done = why),
      };
    }, tag);
  }
  const started = Date.now();
  await page.goto(`${BASE}/alert-view`);
  if (!bridge) {
    await sleep(2500);
    const text = (await page.locator("body").innerText()).trim();
    await page.close();
    return { text, errors };
  }
  await page.waitForFunction(() => window.__alert?.done !== null, null, { timeout: T }).catch(() => {});
  const out = await page.evaluate(() => window.__alert);
  await page.close();
  return { done: out?.done ?? null, view: out?.shown ? JSON.parse(out.shown) : null, ms: Date.now() - started, errors };
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
try {
  const ctxAda = await browser.newContext();
  const ctxBen = await browser.newContext();
  const ada = await ctxAda.newPage();
  let ben = await ctxBen.newPage();
  await Promise.all([signUp(ada, ADA), signUp(ben, BEN)]);
  // Ben opens the chat first, so Ada's messages reach him as an ordinary chat and not a request, and says something, so
  // his device keeps a copy that has the chat in it.
  const chatId = await openChatWith(ben, ADA);
  await send(ben, `Hello Ada ${R}`);
  await openChatWith(ada, BEN);
  await ada.getByText(`Hello Ada ${R}`).first().waitFor({ timeout: T });
  await sleep(2500); // Ben's device saves its copy a moment after a change.
  await ben.close(); // Ben's app is closed.
  await sleep(500);

  await send(ada, FIRST);
  await send(ada, SECOND);
  await sleep(1200);

  let a = await readAlert(ctxBen, `chat-${chatId}`);
  check("the page finishes and says it has the alert's words", a.done === "shown" && !!a.view, `done: ${a.done}; errors: ${a.errors.join(" | ")}`);
  check("it names Ada in full, as a one-to-one chat", a.view?.title === ADA.name && a.view?.group === false && a.view?.tag === `chat-${chatId}`, JSON.stringify({ title: a.view?.title, group: a.view?.group }));
  check("it has the words of both messages, oldest first, each from Ada", a.view?.lines?.length === 2 && a.view.lines[0].text === FIRST && a.view.lines[1].text === SECOND && a.view.lines.every((l) => l.name === ADA.name) && a.view.lines[0].at <= a.view.lines[1].at, JSON.stringify(a.view?.lines));
  check("it has a picture for the chat", /^data:image\/(png|jpeg);base64,/.test(a.view?.icon ?? "") && a.view.icon.length > 400, String(a.view?.icon).slice(0, 40));
  console.log(`     (read in ${a.ms} ms)`);

  // Read a second time (a second alert for the same chat arrives before the app is opened): the same words, from what was
  // kept of the first reading, since the messages can't be opened twice.
  await send(ada, THIRD);
  await sleep(1200);
  a = await readAlert(ctxBen, `chat-${chatId}`);
  check("a later alert for the chat has all three, the earlier ones still readable", a.done === "shown" && a.view?.lines?.map((l) => l.text).join("|") === [FIRST, SECOND, THIRD].join("|"), JSON.stringify(a.view?.lines?.map((l) => l.text)));

  // Ben opens Parley: the messages the page opened are there to read.
  ben = await ctxBen.newPage();
  await ben.goto(`${BASE}/chats/${chatId}`);
  await ben.getByText(THIRD, { exact: false }).first().waitFor({ timeout: T }).catch(() => {});
  const read = await Promise.all([FIRST, SECOND, THIRD].map((text) => ben.getByText(text, { exact: false }).first().isVisible().catch(() => false)));
  check("Ben then opens Parley and reads all three messages", read.every(Boolean), JSON.stringify(read));

  // Show previews off: who and the picture, not the words.
  await ben.goto(`${BASE}/settings/notifications`);
  const previews = ben.getByRole("switch", { name: "Show previews", exact: true });
  await previews.waitFor({ timeout: T });
  check("Show previews is on to begin with", (await previews.getAttribute("aria-checked")) === "true");
  await previews.click();
  await sleep(2500);
  await ben.close();
  await sleep(500);
  const QUIET = `Kept to ourselves ${R}`;
  await send(ada, QUIET);
  await sleep(1200);
  a = await readAlert(ctxBen, `chat-${chatId}`);
  check("with Show previews off it names Ada and says New message, never the words", a.done === "shown" && a.view?.title === ADA.name && a.view.lines.at(-1)?.text === "New message" && !JSON.stringify(a.view).includes(QUIET), JSON.stringify(a.view?.lines));

  // Alerts that aren't a chat's, and a chat this device doesn't have.
  a = await readAlert(ctxBen, "locked-chats");
  check("an alert that isn't a chat's gets nothing", a.view === null && a.done === "not a chat's alert", String(a.done));
  a = await readAlert(ctxBen, "chat-nosuchchat");
  check("a chat this device doesn't have gets nothing", a.view === null && a.done === "no such chat here", String(a.done));

  // Anyone else who opens the page: blank, and nothing runs.
  const plain = await readAlert(ctxAda, `chat-${chatId}`, false);
  check("opened in a browser, without the app's bridge, the page is blank and does nothing", plain.text === "" && plain.errors.length === 0, JSON.stringify(plain));
  const out = await browser.newContext();
  const stranger = await readAlert(out, `chat-${chatId}`);
  check("signed out, with the bridge, it hands back nothing", stranger.view === null, JSON.stringify(stranger));
  await out.close();
} catch (err) {
  check("the alert-view run", false, String(err?.message ?? err).split("\n")[0]);
} finally {
  await browser.close();
}
console.log(failed === 0 ? "All alert-view checks passed." : `${failed} check(s) failed.`);
process.exitCode = failed ? 1 : 0;
