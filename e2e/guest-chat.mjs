// Guest chats from a contact link: someone without an account opens Olu's link, writes as a guest, and Olu gets it as a
// message request that says where it came from. Olu accepts and answers, the guest sees the answer live, and the guest can't
// do anything past the one chat. Then the guest makes an account and the chat comes with them, as the history at the top of
// their chat with Olu. Needs PARLEY_URL, DATABASE_URL and CHROME_PATH.
import { chromium } from "playwright-core";
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "guest-chat");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const OLU = { name: "Olu Host", handle: `oluh${R}`, pw: "guest-pass-1" };
const GITA = { name: "Gita Guest", handle: `gitag${R}`, pw: "guest-pass-2" };
const T = 30_000;
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const errors = [];
const page = async (viewport = { width: 1280, height: 820 }) => {
  const p = await (await browser.newContext({ viewport })).newPage();
  p.on("pageerror", (e) => errors.push(e.message));
  return p;
};

async function signUpFrom(p, who) {
  await p.getByLabel("First name", { exact: true }).fill(who.name);
  await p.locator("form button[type=submit]").click();
  await p.getByLabel("Username", { exact: true }).fill(who.handle);
  await p.locator("form button[type=submit]").click();
  await p.getByLabel("Password", { exact: true }).fill(who.pw);
  await p.locator("form button[type=submit]").click();
  await p.locator("#auth-birthDate").fill("2000-01-01");
  await p.locator("form button[type=submit]").click();
  await p.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await p.waitForURL("**/setup*", { timeout: T });
  await p.getByRole("button", { name: "Skip setup", exact: true }).click();
}
async function signUp(p, who) {
  await p.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await p.goto(`${BASE}/welcome`);
  await p.getByRole("button", { name: "Create account", exact: true }).click();
  await signUpFrom(p, who);
  await p.waitForURL("**/chats", { timeout: T });
}
const composer = (p) => p.getByLabel("Message", { exact: true });
const seen = (p, text) => p.locator("[data-bubble]", { hasText: text }).first().waitFor({ timeout: T });

try {
  const O = await page();
  const G = await page({ width: 390, height: 844 });
  await signUp(O, OLU);
  const oluId = await withDb(async (db) => (await db.one("SELECT id FROM users WHERE handle = ?", OLU.handle))?.id);
  const token = randomBytes(18).toString("base64url");
  await withDb((db) => db.run("INSERT INTO contact_links (user_id, token, created_at) VALUES (?, ?, ?) ON CONFLICT (user_id) DO UPDATE SET token = excluded.token", oluId, token, Date.now()));
  log(!!oluId, "Olu has an account and a contact link");

  // The guest: no account, straight from the link.
  await G.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await G.goto(`${BASE}/add/${token}`);
  await G.locator("[data-guest-chat]").click();
  await G.getByLabel("Your name", { exact: true }).fill("Gita");
  await G.getByRole("button", { name: "Start chatting", exact: true }).click();
  await G.waitForURL(/\/chats\/[^/?]+/, { timeout: T }).catch(async (e) => {
    await G.screenshot({ path: path.join(OUT, "start-failed.png") });
    throw e;
  });
  await G.locator("[data-guest-bar]").waitFor({ timeout: T });
  log(await G.locator("[data-guest-bar]").isVisible(), "the guest lands in the chat, with the guest bar over it");
  log((await G.locator("[data-attach-button]").count()) === 0, "a guest's box has no + (words only)");
  log((await G.getByRole("button", { name: "Video call" }).count()) === 0, "no call keys for a guest");
  await composer(G).fill(`hello from a guest ${R}`);
  await G.getByRole("button", { name: "Send", exact: true }).click();
  await G.locator("[data-bubble]", { hasText: `hello from a guest ${R}` }).locator("[data-outgoing]").waitFor({ state: "detached", timeout: T }).catch(() => undefined);
  await G.screenshot({ path: path.join(OUT, "guest-chat.png") });

  // Something past the one chat is refused by the server, whatever the page sends.
  const refused = await G.evaluate(async () => {
    const res = await fetch("/api/commit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ op: { type: "settings", patch: { theme: "dark" } }, clientId: "t" }) });
    return (await res.json()).code;
  });
  log(refused === "chats.guestLimited", "the server refuses a guest anything past their chat", String(refused));

  // Olu: a message request, which says it came from the link without an account.
  await O.goto(`${BASE}/chats`);
  await O.getByText("Message requests").first().click();
  await O.getByText("Gita").first().click();
  await O.locator("[data-request-panel]").waitFor({ timeout: T });
  const note = await O.locator("[data-request-panel]").innerText();
  log(note.includes("Wrote from your link, without a Parley account"), "Olu's request says Gita wrote from the link without an account", note.replace(/\s+/g, " ").slice(0, 120));
  await seen(O, `hello from a guest ${R}`);
  log(true, "Olu reads the guest's message");
  await O.getByRole("button", { name: "Accept", exact: true }).click();
  await composer(O).fill(`hi Gita ${R}`);
  await composer(O).press("Enter");
  await seen(G, `hi Gita ${R}`);
  log(true, "the guest sees Olu's answer live");
  await O.screenshot({ path: path.join(OUT, "olu-request.png") });

  // Making an account keeps the chat: it comes along as the history at the top of the chat with Olu.
  await G.locator("[data-guest-join]").click();
  await G.waitForURL(/\/welcome/, { timeout: T });
  await G.getByLabel("First name", { exact: true }).waitFor({ timeout: T }).catch(async () => {
    await G.getByRole("button", { name: "Create account", exact: true }).click();
  });
  G.on("console", (m) => m.type() === "error" && errors.push(`console: ${m.text().slice(0, 300)}`));
  await signUpFrom(G, GITA);
  await G.waitForURL(/\/chats\/[^/?]+/, { timeout: T }).catch(() => undefined);
  console.log("  after sign-up at", G.url());
  const earlier = G.getByText("Earlier messages from Parley");
  await earlier.waitFor({ timeout: T }).catch(() => undefined);
  log((await earlier.count()) > 0, "after making an account, the guest chat is at the top of the chat with Olu");
  await G.screenshot({ path: path.join(OUT, "after-sign-up.png") });
} catch (e) {
  log(false, "guest chat run", String(e.message).split("\n")[0]);
} finally {
  if (errors.length) console.log("page errors:", errors.slice(0, 3));
  await browser.close();
}
process.exit(failed ? 1 : 0);
