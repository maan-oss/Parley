// Shared set-up for probes: sign up, a Plus member (grant row), and a chat from a friend.
import { execFileSync } from "node:child_process";
export const BASE = process.env.PROBE_URL ?? "http://localhost:3100";
export const DB = "postgres://e2e:e2e-local-only@localhost:5432/parley_e2e";
const T = 30000;
export async function signUp(page, who) {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.waitForTimeout(1200);
  for (let i = 0; i < 5; i++) { if (!(await page.locator("[data-launch]").count())) break; await page.getByRole("button", { name: "Create account", exact: true }).click({ force: true }).catch(() => {}); await page.waitForTimeout(900); }
  if (!(await page.getByLabel("First name", { exact: true }).count())) await page.getByRole("button", { name: "Create account", exact: true }).click().catch(() => {});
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
export function grantPlus(handle) {
  const id = execFileSync("psql", [DB, "-tAc", `select id from users where handle='${handle}'`]).toString().trim();
  const now = Date.now();
  execFileSync("psql", [DB, "-c", `insert into subscriptions (id,user_id,customer_id,price_id,billing_interval,status,period_end,cancel_at_end,started,event_created,updated_at) values ('grant_${id}','${id}','granted','grant','once','active',253402300799000,false,${now},0,${now}) on conflict do nothing`]);
  return id;
}
export async function rawCommit(page, op) {
  return page.evaluate(async (op) => {
    let id = null;
    for (const s of document.querySelectorAll("script[src]")) {
      const text = await (await fetch(s.src)).text();
      const m = /"([0-9a-f]{40,})",\w+\.callServer,void 0,\w+\.findSourceMapURL,"commit"\)/.exec(text);
      if (m) { id = m[1]; break; }
    }
    if (!id) return "no action id found";
    const res = await fetch(location.href, { method: "POST", headers: { "Next-Action": id, Accept: "text/x-component", "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify([op, "e2e-raw"]) });
    return await res.text();
  }, op);
}
// The friend writes to `to` a few lines; returns the chat's address.
export async function chatFrom(F, to, lines) {
  await F.goto(`${BASE}/new/chat`);
  await F.getByPlaceholder("Name or username").fill(to.handle);
  await F.locator(`button:has-text("${to.name}")`).first().click();
  await F.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  for (const l of lines) {
    await F.getByLabel("Message", { exact: true }).fill(l);
    await F.getByRole("button", { name: "Send", exact: true }).click();
    await F.waitForTimeout(250);
  }
  return new URL(F.url()).pathname;
}
export const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 };
