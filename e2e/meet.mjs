// Meet people, across four people. Ada and Ben set a language, an interest and an area (typed, then found through
// the place lookup). Ben's People lists Ada with the reasons she matched. Cy hasn't set anything up, so People points
// Cy to setup. Ben asks to talk to Ada with a note; Ada accepts and the chat opens. Once Cy sets up, Ben hides Cy with
// Not now. Cy and Ben chat, so Cy and Ada have a friend in common, and Dev has none with Ada. Ada's visibility choice
// then decides who finds her: Friends in common, Everyone, or Nobody.
// The place lookup is stood in by e2e/mock-services.mjs (PARLEY_GEOCODER_URL), so this needs no internet.
// Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "meet");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: `Ada ${R}`, handle: `adam${R}`, pw: "meet-pass-1" };
const BEN = { name: `Ben ${R}`, handle: `benm${R}`, pw: "meet-pass-2" };
const CY = { name: `Cy ${R}`, handle: `cym${R}`, pw: "meet-pass-3" };
const DEV = { name: `Dev ${R}`, handle: `devm${R}`, pw: "meet-pass-4" };
const NOTE = "Hi from Bengaluru";
const PLACE = "Koramangala, Bengaluru";
const T = 20000;

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, e.message.split("\n")[0]));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) });
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const isAction = (r) => r.request().method() === "POST" && Boolean(r.request().headers()["next-action"]);

const pages = [];
async function newPage() {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 820 } });
  const page = await ctx.newPage();
  pages.push(page);
  return page;
}

// Waits until React has taken a control over. The server draws the page first, so a control can be on screen before
// its handler is attached; a press or a keystroke before then does nothing, or is lost.
async function ready(loc) {
  await loc.waitFor({ timeout: T });
  await loc.evaluate(
    (el) =>
      new Promise((resolve, reject) => {
        const started = Date.now();
        const look = () => {
          if (Object.keys(el).some((k) => k.startsWith("__reactProps$"))) resolve();
          else if (Date.now() - started > 15000) reject(new Error("a control never got its handler"));
          else setTimeout(look, 50);
        };
        look();
      }),
  );
}

const tap = async (loc) => {
  await ready(loc);
  await loc.click();
};

const typeText = async (loc, text) => {
  await ready(loc);
  await loc.fill(text);
};

async function waitAttr(loc, name, value) {
  const until = Date.now() + 5000;
  while (Date.now() < until) {
    if ((await loc.getAttribute(name)) === value) return;
    await sleep(100);
  }
  throw new Error(`${name} did not become ${value}`);
}

// Presses a control until `done` shows, repeating a press that didn't take (up to four tries). When the press starts a
// save, the save is waited for as well, so the page isn't left before it lands.
async function press(page, loc, done, { saves = false } = {}) {
  for (let attempt = 1; ; attempt += 1) {
    await ready(loc);
    const answered = saves ? page.waitForResponse(isAction, { timeout: 10000 }) : null;
    answered?.catch(() => {});
    await loc.click({ timeout: 5000 }).catch(() => {});
    try {
      await done();
    } catch (err) {
      if (attempt >= 4) throw err;
      continue;
    }
    if (answered) await answered.catch(() => {});
    return;
  }
}

// A chip or tab that saves when pressed. Pressed again, a chip would undo itself, so it is pressed only while it isn't
// chosen yet.
async function choose(page, loc, attrName) {
  if ((await loc.getAttribute(attrName)) === "true") return;
  await press(page, loc, () => waitAttr(loc, attrName, "true"), { saves: true });
}

// The interests show one theme at a time; a search shows its matches from every theme together.
async function pickInterest(page, name) {
  // The theme's interests show as bubbles; one picked swells into its colour and the rest make room.
  const bubbles = page.locator("[data-interest-bubbles]");
  await bubbles.first().waitFor({ timeout: T });
  const first = bubbles.first().locator("[data-interest]").first();
  await first.click();
  await page.waitForTimeout(700);
  await shot(page, `0-interests-${name}.png`);
  await first.click();
  await page.waitForTimeout(300);
  await typeText(page.getByPlaceholder("Search interests"), name);
  await choose(page, page.locator("[data-interest]").filter({ has: page.getByText(name, { exact: true }) }).first(), "aria-pressed");
}

// A language leaves the quick picks for the Languages card once it's picked, so the card's "Remove" button is what
// shows it was saved. A language already in the card is left alone.
async function pickLanguage(page, name) {
  const remove = page.getByRole("button", { name: `Remove ${name}`, exact: true });
  if (await remove.count()) return;
  await press(page, page.getByRole("button", { name, exact: true }), () => remove.waitFor({ timeout: 8000 }), { saves: true });
}

async function signUp(page, who) {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await tap(page.getByRole("button", { name: "Create account", exact: true }));
  // One question a screen; each screen's button goes on to the next, and the last (the optional phone number) makes the account.
  const next = () => page.locator("form button[type=submit]").click();
  await typeText(page.getByLabel("First name", { exact: true }), who.name);
  await next();
  await typeText(page.getByLabel("Username", { exact: true }), who.handle);
  await next();
  await typeText(page.getByLabel("Password", { exact: true }), who.pw);
  await next();
  await page.locator("#auth-birthDate").fill("2000-01-01");
  // The date of birth is the last screen outside India (the phone number is asked for only there).
  await next();
  // Going on from the recovery code is a hold for a mouse; the keyboard confirms it at once.
  await ready(page.getByRole("button", { name: "I’ve saved it", exact: true }));
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await page.waitForURL("**/setup", { timeout: T });
  await tap(page.getByRole("button", { name: "Skip setup", exact: true }));
  await page.waitForURL("**/chats", { timeout: T });
}

// Settings → Meet people. Each part is a row that opens its own sheet; each pick in a sheet is saved as it's made.
async function meetSettings(page) {
  await page.goto(`${BASE}/settings/meet`);
  await page.getByRole("button", { name: /^Languages/ }).first().waitFor({ timeout: T });
}

// Opens one row's sheet (the row's title starts with `row`), runs `fn` inside it, then closes it with Done.
async function inSheet(page, row, fn) {
  await meetSettings(page);
  await tap(page.getByRole("button", { name: new RegExp(`^${row}`) }).first());
  const sheet = page.getByRole("dialog").filter({ hasText: row }).first();
  await sheet.waitFor({ timeout: T });
  await fn();
  await sheet.getByRole("button", { name: "Done", exact: true }).click();
}

// Picks an area by typing it and choosing the first place found. The area is saved when the place is picked.
async function setArea(page, query, label) {
  // Anywhere needs no place, so the place finder opens once a distance is picked (10 km here).
  const field = page.getByPlaceholder("Town, area or city");
  if (!(await field.isVisible().catch(() => false))) await page.getByRole("radio", { name: /^10 km/ }).click();
  // The places come as the text is typed (there is no Search button to press).
  await typeText(field, query);
  await page.getByRole("button", { name: label }).waitFor({ timeout: 8000 });
  await press(
    page,
    page.getByRole("button", { name: label }),
    () => page.getByRole("button", { name: "Change", exact: true }).waitFor({ timeout: 8000 }),
    { saves: true },
  );
}

async function openChatWith(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await typeText(page.getByPlaceholder("Name or username"), who.handle);
  await press(page, page.locator(`button:has-text("${who.name}")`).first(), () =>
    page.waitForURL(/\/chats\/[^/?]+$/, { timeout: 8000 }),
  );
  await page.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
}

async function send(page, text) {
  await typeText(page.getByLabel("Message", { exact: true }), text);
  await press(
    page,
    page.getByRole("button", { name: "Send", exact: true }),
    () => page.getByText(text, { exact: true }).first().waitFor({ timeout: 8000 }),
    { saves: true },
  );
}

// People cards are found by name. Names carry the run's suffix, so they are unique across runs.
const personCard = (page, name) => page.getByText(name, { exact: true }).first();
const cardOf = (page, name) => page.locator("li").filter({ hasText: name }).first();

// Reloads and navigation don't wait for the page's live stream to go quiet, so a "who is missing" check waits for the
// load and for the For you tab, and not for network idle.
async function peopleReady(page) {
  await page.waitForLoadState("load");
  await page.getByRole("tab", { name: /^For you/ }).waitFor({ timeout: T });
}

try {
  const A = await newPage();
  const B = await newPage();
  const C = await newPage();
  const D = await newPage();
  await signUp(A, ADA);
  await signUp(B, BEN);
  await signUp(C, CY);
  await signUp(D, DEV);

  // ----- 1. Setting up: languages, an interest, an area -----
  await inSheet(A, "Languages", () => pickLanguage(A, "English"));
  await inSheet(A, "Interests", () => pickInterest(A, "Music"));
  await inSheet(A, "Your area", () => setArea(A, "Koramangala", PLACE));
  await check("Ada's area is saved as a neighbourhood, not an address", meetSettings(A).then(() => A.getByText(PLACE, { exact: false }).first().waitFor({ timeout: T })));

  await inSheet(B, "Languages", () => pickLanguage(B, "English"));
  await inSheet(B, "Interests", () => pickInterest(B, "Music"));
  await inSheet(B, "Your area", () => setArea(B, "Koramangala", PLACE));

  // Cy has set nothing up, so People asks for setup rather than listing anyone.
  await C.goto(`${BASE}/people`);
  await check("People asks someone with nothing set up to finish setup", C.getByText("Find people you can talk with", { exact: true }).waitFor({ timeout: T }));
  await check(
    "the setup prompt opens Meet people's setup in place",
    press(C, C.getByRole("button", { name: "Set up Connect", exact: true }), () => C.getByRole("dialog").first().waitFor({ timeout: 8000 })),
  );
  await C.keyboard.press("Escape");

  // ----- 2. Suggestions say why -----
  await B.goto(`${BASE}/people`);
  await check("Ben sees Ada in For you", personCard(B, ADA.name).waitFor({ timeout: T }));
  await check("Ada's card says she speaks English", cardOf(B, ADA.name).getByText("Speaks English", { exact: true }).waitFor({ timeout: T }));
  await check("Ada's card says she likes Music", cardOf(B, ADA.name).getByText("Likes Music", { exact: true }).waitFor({ timeout: T }));
  await check("Ada's card says how far away she is", cardOf(B, ADA.name).getByText("Under 1 km from you", { exact: true }).waitFor({ timeout: T }));
  await shot(B, "1-people-for-you.png");

  // ----- 3. Asking to talk, and accepting -----
  await press(B, cardOf(B, ADA.name).getByRole("button", { name: "Say hi", exact: true }), () =>
    B.getByPlaceholder("What would you like to talk about?").waitFor({ timeout: 8000 }),
  );
  await typeText(B.getByPlaceholder("What would you like to talk about?"), NOTE);
  await check(
    "sending confirms it with a notice",
    press(
      B,
      B.getByRole("button", { name: "Send request", exact: true }),
      () => B.locator("[data-toasts]").getByText(`Request sent to ${ADA.name}.`, { exact: true }).waitFor({ timeout: 8000 }),
      { saves: true },
    ),
  );

  await B.goto(`${BASE}/people`);
  await check(
    "Ben's Requests tab shows the request as waiting",
    press(B, B.getByRole("tab", { name: /^Requests/ }), () => B.getByText("Waiting for an answer", { exact: true }).first().waitFor({ timeout: 8000 })),
  );

  await A.goto(`${BASE}/people`);
  await check(
    "Ada sees Ben's request, with his note, on the Requests tab",
    press(A, A.getByRole("tab", { name: /^Requests/ }), () => A.getByText(NOTE, { exact: true }).waitFor({ timeout: 8000 })),
  );
  await check(
    "accepting opens the chat with Ben",
    press(A, A.getByRole("button", { name: "Accept", exact: true }), () => A.waitForURL(/\/chats\/[^/?]+$/, { timeout: 8000 }), { saves: true }),
  );
  await check("the chat has a message box", A.getByLabel("Message", { exact: true }).waitFor({ timeout: T }));
  // Accepting is Ada's own yes, so the chat is an ordinary one for her: in Chats, not under Message requests.
  const acceptedPath = new URL(A.url()).pathname;
  log((await A.locator("[data-request-panel]").count()) === 0, "the accepted chat isn't a message request");
  await A.goto(`${BASE}/chats`);
  await check("Ada's accepted chat is in her Chats", A.locator(`aside a[href="${acceptedPath}"]`).waitFor({ timeout: T }));
  log((await A.getByRole("button", { name: /^Message requests/ }).count()) === 0, "and nothing waits under Message requests");

  await B.goto(`${BASE}/chats`);
  await check("Ben's chat list has Ada after she accepts", B.getByText(ADA.name, { exact: true }).first().waitFor({ timeout: T }));
  await shot(A, "2-accepted-chat.png");

  // ----- 4. Once set up, Cy is suggested too; Ben hides Cy with Not now -----
  await inSheet(C, "Languages", () => pickLanguage(C, "English"));
  await inSheet(C, "Your area", () => setArea(C, "Koramangala", PLACE));

  await C.goto(`${BASE}/people`);
  await check("Cy, once set up, sees Ada in For you", personCard(C, ADA.name).waitFor({ timeout: T }));
  await check("Cy, once set up, sees Ben in For you", personCard(C, BEN.name).waitFor({ timeout: T }));

  await B.goto(`${BASE}/people`);
  await check("Ben sees Cy in For you", personCard(B, CY.name).waitFor({ timeout: T }));
  await check(
    "Not now takes Cy out of For you",
    press(
      B,
      cardOf(B, CY.name).getByRole("button", { name: "Not now", exact: true }),
      () => personCard(B, CY.name).waitFor({ state: "detached", timeout: 8000 }),
      { saves: true },
    ),
  );
  await B.reload();
  await peopleReady(B);
  await check("Cy stays out after a reload", B.getByText(CY.name, { exact: true }).waitFor({ state: "detached", timeout: T }));

  // ----- 5. Who can find you -----
  // Cy and Ben chat, so Cy and Ada have a friend in common. Dev knows nobody in common with Ada. Friends in common lets
  // Cy find Ada and keeps her from Dev; Everyone lets Dev find her; Nobody hides her from both.
  await openChatWith(C, BEN);
  await send(C, `Hi Ben, from ${CY.name}`);

  await inSheet(D, "Languages", () => pickLanguage(D, "English"));
  await inSheet(D, "Your area", () => setArea(D, "Koramangala", PLACE));

  await inSheet(A, "Who can find you", async () => {
    await choose(A, A.getByRole("radio", { name: /^Friends in common/ }), "aria-checked");
    await check("Friends in common says who can find you", A.getByText(/Only people who share a friend with you/).waitFor({ timeout: T }));
  });

  await C.goto(`${BASE}/people`);
  await check(
    "with Friends in common, Cy finds Ada through their friend in common",
    cardOf(C, ADA.name).getByText("1 friend in common", { exact: true }).waitFor({ timeout: T }),
  );
  await D.goto(`${BASE}/people`);
  await peopleReady(D);
  await check(
    "with Friends in common, Dev, with no friend in common, doesn't see Ada",
    personCard(D, ADA.name).waitFor({ state: "detached", timeout: T }),
  );

  await inSheet(A, "Who can find you", () => choose(A, A.getByRole("radio", { name: /^Everyone/ }), "aria-checked"));
  await D.goto(`${BASE}/people`);
  await check("with Everyone, Dev sees Ada", personCard(D, ADA.name).waitFor({ timeout: T }));

  await inSheet(A, "Who can find you", async () => {
    await choose(A, A.getByRole("radio", { name: /^Nobody/ }), "aria-checked");
    await check("Nobody explains that no one can find Ada in People", A.getByText(/No one can find you in People/).waitFor({ timeout: T }));
  });
  await C.goto(`${BASE}/people`);
  await peopleReady(C);
  await check("with Nobody, Ada drops out of Cy's For you", personCard(C, ADA.name).waitFor({ state: "detached", timeout: T }));
  await D.goto(`${BASE}/people`);
  await peopleReady(D);
  await check("with Nobody, Ada drops out of Dev's For you too", personCard(D, ADA.name).waitFor({ state: "detached", timeout: T }));

  // ----- 6. Transparency -----
  await meetSettings(A);
  await tap(A.getByRole("button", { name: /^What others see/ }).first());
  const transparency = A.getByRole("dialog").filter({ hasText: "What others see" }).first();
  await check(
    "settings say what Parley keeps, and where it stops",
    transparency.getByText("A point about 1 km wide and the neighbourhood name.", { exact: false }).waitFor({ timeout: T }),
  );
  await check("the Meet data can be downloaded from settings", transparency.getByRole("button", { name: "Download my Connect data", exact: true }).waitFor({ timeout: T }));
  await shot(A, "3-meet-settings.png");
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
  console.log(err.stack?.split("\n").filter((l) => l.includes("meet.mjs")).slice(0, 3).join(" | "));
  for (const [i, p] of pages.entries()) await p.screenshot({ path: path.join(OUT, `fail-${i}.png`) }).catch(() => {});
} finally {
  if (failed) process.exitCode = 1;
  await browser.close();
}
