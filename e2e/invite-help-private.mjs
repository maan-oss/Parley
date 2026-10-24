// Three small settings and message features, on a computer-sized window. Settings → Invite a friend copies the Parley address
// when the device has no share sheet, and says so. Settings → Help has Report a bug (the same sheet as the chat list's menu) and a
// Privacy policy link. In a group, a message from someone else can be taken to a private chat with its sender (Message
// privately), and an own message doesn't offer it. Needs PARLEY_URL and DATABASE_URL.
import { chromium } from "playwright-core";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "invite-help-private");
fs.mkdirSync(OUT, { recursive: true });
if (!DB_URL) throw new Error("DATABASE_URL must be set, to find the people in the group");
const R = Date.now().toString(36).slice(-5);
const ANA = { name: "Ana Invite", handle: `anainv${R}`, pw: "invite-pass-1" };
const BEN = { name: "Ben Invite", handle: `beninv${R}`, pw: "invite-pass-2" };
const T = 30000;

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0]));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) }).catch(() => {});

async function signUp(page, who) {
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("tab", { name: "Create account", exact: true }).click();
  await page.getByLabel("Your name", { exact: true }).fill(who.name);
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

// The app's own server actions, called the way the page calls them (the same helper the other suites use).
const CHUNKS = path.join(process.env.PARLEY_DIR ?? process.cwd(), ".next/static/chunks");
function actionId(name) {
  for (const f of fs.readdirSync(CHUNKS).filter((n) => fs.statSync(path.join(CHUNKS, n)).isFile())) {
    const m = new RegExp(`"([0-9a-f]{40,42})",[\\w.]+,void 0,[\\w.]+,"${name}"\\)`).exec(fs.readFileSync(path.join(CHUNKS, f), "utf8"));
    if (m) return m[1];
  }
  throw new Error(`no server action ${name} in ${CHUNKS}`);
}
const callAction = (page, name, args) =>
  page.evaluate(
    async ({ id, args }) => {
      const res = await fetch(location.pathname, { method: "POST", headers: { "Next-Action": id, "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(args) });
      return res.text();
    },
    { id: actionId(name), args },
  );
const userIdOf = (handle) => withDb(async (db) => (await db.one("SELECT id FROM users WHERE handle = ?", handle)).id);

const ctxA = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const ctxB = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

try {
  await signUp(A, ANA);
  await signUp(B, BEN);

  // Settings home: the invite row copies the address where there is no share sheet, and the toast says so.
  await A.goto(`${BASE}/settings`);
  const invite = A.getByRole("button", { name: /Invite a friend/ }).first();
  await check("the settings list has Invite a friend", invite.waitFor({ timeout: T }));
  await invite.click();
  await check("inviting copies the link and says so", A.getByText("Link copied", { exact: true }).first().waitFor({ timeout: T }));

  // Help: Report a bug opens the feedback sheet, and the privacy policy is a link to /privacy.
  await A.goto(`${BASE}/settings/help`);
  const bug = A.getByRole("button", { name: /Report a bug/ }).first();
  await check("Help has Report a bug", bug.waitFor({ timeout: T }));
  await bug.click();
  await check("Report a bug opens its sheet", A.getByRole("dialog").getByText("Report a bug", { exact: true }).first().waitFor({ timeout: T }));
  await A.keyboard.press("Escape");
  const privacy = A.locator('a[href="/privacy"]').filter({ hasText: "Privacy policy" }).first();
  await check("Help links to the privacy policy", privacy.waitFor({ timeout: T }));
  await shot(A, "help.png");

  // A group with Ben in it: Ben writes, and Ann can message Ben privately from his message, but not from her own.
  const benId = await userIdOf(BEN.handle);
  const made = await callAction(A, "newGroup", [{ name: "Private replies", description: "", memberIds: [benId], communityId: null, hue: 200 }]);
  const gid = /"chatId":"([^"]+)"/.exec(made)?.[1];
  await check("Ann makes a group with Ben in it", Promise.resolve().then(() => { if (!gid) throw new Error(made.slice(0, 200)); }));

  await B.goto(`${BASE}/chats/${gid}`);
  await B.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  await B.getByLabel("Message", { exact: true }).fill("Hello from Ben");
  await B.getByLabel("Message", { exact: true }).press("Control+Enter");
  await B.locator("[data-bubble]").filter({ hasText: "Hello from Ben" }).last().waitFor({ timeout: T });

  await A.goto(`${BASE}/chats/${gid}`);
  await A.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  await A.getByLabel("Message", { exact: true }).fill("Hello from Ann");
  await A.getByLabel("Message", { exact: true }).press("Control+Enter");
  const benBubble = A.locator("[data-bubble]").filter({ hasText: "Hello from Ben" }).last();
  const annBubble = A.locator("[data-bubble]").filter({ hasText: "Hello from Ann" }).last();
  await benBubble.waitFor({ timeout: T });
  await annBubble.waitFor({ timeout: T });

  await benBubble.click({ button: "right" });
  await check("a group message from someone else offers Message privately", A.getByRole("menuitem", { name: "Message privately", exact: true }).waitFor({ timeout: T }));
  await shot(A, "message-menu.png");
  await A.getByRole("menuitem", { name: "Message privately", exact: true }).click();
  await check("Message privately opens a private chat, not the group", A.waitForURL((u) => /\/chats\/[^/?]+/.test(u.pathname) && !u.pathname.endsWith(`/${gid}`), { timeout: T }));
  await check("the private chat has a composer", A.getByLabel("Message", { exact: true }).first().waitFor({ timeout: T }));
  // The message it came from is quoted in the reply box, so Ann can answer it there.
  await check("the private chat quotes the group message it came from", A.getByText("Hello from Ben", { exact: true }).first().waitFor({ timeout: T }));

  await A.goto(`${BASE}/chats/${gid}`);
  await annBubble.waitFor({ timeout: T });
  await A.locator("[data-bubble]").filter({ hasText: "Hello from Ann" }).last().click({ button: "right" });
  await check("own messages show Delete", A.getByRole("menuitem", { name: "Delete", exact: true }).waitFor({ timeout: T }));
  log((await A.getByRole("menuitem", { name: "Message privately", exact: true }).count()) === 0, "an own message doesn't offer Message privately");
} catch (err) {
  log(false, "the run completed", String(err?.message ?? err).split("\n")[0]);
  await shot(A, "failure-a.png");
  await shot(B, "failure-b.png");
} finally {
  await browser.close();
}

log(errors.length === 0, "no page errors", errors.slice(0, 3).join(" | "));
if (failed > 0) {
  console.log(`${failed} failed`);
  process.exitCode = 1;
} else console.log("all passed");
