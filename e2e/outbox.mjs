// A text sent while offline is kept across a reload: after the reload it goes out by itself, once. The other person reads it,
// and it appears once in the chat after another reload. A change to Ann's own things (a message starred) whose answer from
// the server never came before a reload is sent again after it, and holds. Needs PARLEY_URL only.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "outbox");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Outbox", handle: `anno${R}`, pw: "outbox-Pass-1" };
const BEN = { name: "Ben Outbox", handle: `benox${R}`, pw: "outbox-Pass-2" };
const T = 30_000;
const WORD = `queued-${R}`;
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const errors = [];
const ctxA = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const A = await ctxA.newPage();
A.on("pageerror", (e) => errors.push(e.message));
const B = await (await browser.newContext({ viewport: { width: 1280, height: 820 } })).newPage();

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
const thread = (p) => p.locator("section[aria-label^='Chat with']").first();

try {
  await signUp(A, ANN);
  await signUp(B, BEN);
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatId = A.url().match(/\/chats\/([^/?]+)/)[1];
  await composer(A).waitFor({ timeout: T });
  await B.goto(`${BASE}/chats/${chatId}`);
  await composer(B).waitFor({ timeout: T });

  // Offline: the text waits to be sent. It is kept on this browser the moment it is queued.
  await ctxA.setOffline(true);
  await composer(A).fill(`${WORD} one`);
  await A.getByRole("button", { name: "Send", exact: true }).click();
  await thread(A).getByText(`${WORD} one`, { exact: false }).first().waitFor({ timeout: T });
  log(true, "offline: the text shows in the chat");
  await ctxA.setOffline(false);
  await A.reload();

  // After the reload, the text goes out by itself, and Ben reads it.
  await thread(A).getByText(`${WORD} one`, { exact: false }).first().waitFor({ timeout: T }).then(
    () => log(true, "after a reload the unsent text is still there"),
    () => log(false, "after a reload the unsent text is still there", "gone"),
  );
  await thread(B).getByText(`${WORD} one`, { exact: false }).first().waitFor({ timeout: T }).then(
    () => log(true, "Ben reads the text once Ann is back online"),
    () => log(false, "Ben reads the text once Ann is back online", "not received"),
  );

  // Another reload: the text is held by the server once, not twice, and nothing waits for a Retry.
  await A.reload();
  await thread(A).getByText(`${WORD} one`, { exact: false }).first().waitFor({ timeout: T });
  const count = await thread(A).getByText(`${WORD} one`, { exact: false }).count();
  log(count === 1 && (await A.getByRole("button", { name: "Retry", exact: true }).count()) === 0, "after another reload it appears once, with no Retry", `${count} copies`);
  // A message starred, its request on its way but no answer yet, then a reload: the star is sent again after the reload
  // (lib/outbox.ts, sentAgainAfterReload) and is still there after another.
  const held = [];
  const hold = (route) => {
    const r = route.request();
    // A change goes to app/api/commit (components/parley/commit-route.ts), or as the commit action on an older server.
    const change = r.headers()["next-action"] || new URL(r.url()).pathname === "/api/commit";
    if (r.method() === "POST" && change && (r.postData() ?? "").includes('"star"')) {
      held.push(route);
      return;
    }
    return route.fallback();
  };
  await A.route("**/*", hold);
  await thread(A).getByText(`${WORD} one`, { exact: false }).first().click({ button: "right" });
  await A.getByRole("menuitem", { name: "Star", exact: true }).or(A.getByRole("button", { name: "Star", exact: true })).first().click();
  for (let i = 0; i < 40 && !held.length; i++) await A.waitForTimeout(250);
  log(held.length > 0, "the star's request is on its way, with no answer yet");
  await A.unroute("**/*", hold);
  await A.reload();
  await thread(A).getByText(`${WORD} one`, { exact: false }).first().waitFor({ timeout: T });
  await A.waitForTimeout(3000);
  await A.reload();
  await A.goto(`${BASE}/chats`);
  await A.getByRole("button", { name: "More", exact: true }).first().click();
  await A.waitForTimeout(500);
  await A.getByRole("menuitem", { name: "More", exact: true }).click();
  await A.getByText("Starred messages", { exact: true }).click();
  await A.getByRole("heading", { name: "Starred messages" }).waitFor({ timeout: T });
  let starred = 0;
  for (let i = 0; i < 20 && !starred; i++) {
    starred = await A.locator("a[href*='#m-']").count();
    if (!starred) await A.waitForTimeout(250);
  }
  log(starred === 1, "the star made just before the reload is kept, and the server has it", `${starred} starred`);

  log(errors.length === 0, "no page errors", errors.slice(0, 2).join(" | ").slice(0, 300));
} catch (err) {
  log(false, "stopped", String(err.message).split("\n")[0].slice(0, 300));
  await A.screenshot({ path: path.join(OUT, "fail-a.png") }).catch(() => {});
} finally {
  await browser.close();
}
console.log(failed ? `${failed} FAILED` : "ALL PASS");
process.exitCode = failed ? 1 : 0;
