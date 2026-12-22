// Passkeys. Ann adds a passkey in Settings (a virtual authenticator stands in for her device and checks her with a fake
// fingerprint), signs out, and signs back in with it. Then she removes it, and the same passkey no longer signs her in.
// Needs PARLEY_URL only.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "passkeys");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Key", handle: `annk${R}`, pw: "passkey-pass-1" };
const KEY_NAME = `Test laptop ${R}`;
const T = 30_000;
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ["--no-sandbox"],
});
const errors = [];
const context = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const A = await context.newPage();
A.on("pageerror", (e) => errors.push(e.message));

// A platform authenticator that always passes the person's check, so no real fingerprint is needed.
const cdp = await context.newCDPSession(A);
await cdp.send("WebAuthn.enable", { enableUI: false });
const { authenticatorId } = await cdp.send("WebAuthn.addVirtualAuthenticator", {
  options: { protocol: "ctap2", transport: "internal", hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true },
});
const storedKeys = async () => (await cdp.send("WebAuthn.getCredentials", { authenticatorId })).credentials.length;

async function signUp(p, who) {
  await p.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await p.goto(`${BASE}/welcome`);
  await p.getByRole("button", { name: "Create account", exact: true }).click();
  await p.getByLabel("First name", { exact: true }).fill(who.name);
  await p.locator("form button[type=submit]").click();
  await p.getByLabel("Username", { exact: true }).fill(who.handle);
  await p.locator("form button[type=submit]").click();
  await p.getByLabel("Password", { exact: true }).fill(who.pw);
  await p.locator("form button[type=submit]").click();
  await p.locator("#auth-birthDate").fill("2000-01-01");
  await p.locator("form button[type=submit]").click();
  await p.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await p.waitForURL("**/setup", { timeout: T });
  await p.getByRole("button", { name: "Skip setup", exact: true }).click();
  await p.waitForURL("**/chats", { timeout: T });
}
const passkeyButton = () => A.getByRole("button", { name: "Sign in with a passkey", exact: true });

try {
  await signUp(A, ANN);

  // Add a passkey in Settings.
  await A.goto(`${BASE}/settings/account`);
  // The Passkeys row opens its sheet, where the new one is named and added.
  await A.getByRole("button", { name: /^Passkeys/ }).first().click();
  await A.getByPlaceholder("Name this passkey").fill(KEY_NAME);
  await A.getByRole("button", { name: "Add a passkey", exact: true }).click();
  await A.getByText(KEY_NAME, { exact: true }).waitFor({ timeout: T }).then(
    () => log(true, "the new passkey is listed in Settings"),
    () => log(false, "the new passkey is listed in Settings", "not listed"),
  );
  log((await storedKeys()) === 1, "the authenticator holds the passkey", `${await storedKeys()} stored`);

  // Sign out (the session ends; the browser keeps the passkey), then sign in with it.
  await context.clearCookies();
  await A.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await A.goto(`${BASE}/welcome`);
  await passkeyButton().waitFor({ timeout: T });
  await passkeyButton().click();
  await A.waitForURL("**/chats", { timeout: T }).then(
    () => log(true, "signing in with the passkey opens the chats"),
    () => log(false, "signing in with the passkey opens the chats", `still at ${A.url()}`),
  );

  // Remove it. The same passkey then no longer signs in.
  await A.goto(`${BASE}/settings/account`);
  // The list is in the Passkeys row's sheet.
  await A.getByRole("button", { name: /^Passkeys/ }).first().click();
  await A.getByText(KEY_NAME, { exact: true }).waitFor({ timeout: T });
  await A.getByRole("button", { name: "Remove", exact: true }).first().click();
  // The confirmation opens over the Passkeys sheet, which has its own Remove: the one asked is in the dialog on top.
  await A.getByRole("dialog").nth(1).getByRole("button", { name: "Remove", exact: true }).click();
  await A.getByText(KEY_NAME, { exact: true }).waitFor({ state: "detached", timeout: T }).then(
    () => log(true, "removing the passkey takes it off the list"),
    () => log(false, "removing the passkey takes it off the list"),
  );
  await context.clearCookies();
  await A.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await A.goto(`${BASE}/welcome`);
  await passkeyButton().waitFor({ timeout: T });
  await passkeyButton().click();
  await A.getByText(/That passkey didn.t work/).waitFor({ timeout: T }).then(
    () => log(true, "a removed passkey no longer signs anyone in"),
    () => log(false, "a removed passkey no longer signs anyone in", "no refusal shown"),
  );
  log(A.url().includes("/welcome"), "the removed passkey leaves the account signed out");
  log(errors.length === 0, "no page errors", errors.slice(0, 2).join(" | ").slice(0, 300));
} catch (err) {
  log(false, "stopped", String(err.message).split("\n")[0].slice(0, 300));
  await A.screenshot({ path: path.join(OUT, "fail-a.png") }).catch(() => {});
} finally {
  await browser.close();
}
console.log(failed ? `${failed} FAILED` : "ALL PASS");
process.exitCode = failed ? 1 : 0;
