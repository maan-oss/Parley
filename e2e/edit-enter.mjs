// Editing a message on a phone: Enter in the middle of the text starts a new line where the caret is, and the caret stays there.
// Before this fix, the caret jumped to the end of the text after Enter. Ann writes three lines to herself, edits the message,
// puts the caret after the first word, and presses Enter. Needs PARLEY_URL only.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "edit-enter");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Edit", handle: `anne${R}`, pw: "edit-Pass-1" };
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
// A phone width: Enter starts a new line, as it does on Android.
const A = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: false })).newPage();
A.on("pageerror", (e) => errors.push(e.message));

const composer = () => A.getByLabel("Message", { exact: true });
const thread = () => A.locator("section[aria-label^='Chat with']").first();

try {
  await A.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await A.goto(`${BASE}/welcome`);
  await A.getByRole("button", { name: "Create account", exact: true }).click();
  await A.locator("#auth-birthDate").fill("2000-01-01");
  await A.locator("form button[type=submit]").click();
  await A.getByLabel("First name", { exact: true }).fill(ANN.name);
  await A.locator("form button[type=submit]").click();
  await A.getByLabel("Username", { exact: true }).fill(ANN.handle);
  await A.locator("form button[type=submit]").click();
  await A.getByLabel("Password", { exact: true }).fill(ANN.pw);
  await A.locator("form button[type=submit]").click();
  await A.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await A.waitForURL("**/setup", { timeout: T });
  await A.getByRole("button", { name: "Skip setup", exact: true }).click();
  await A.waitForURL("**/chats", { timeout: T });

  await A.goto(`${BASE}/new/chat`);
  await A.getByText("Notes and reminders for yourself", { exact: true }).click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await composer().waitFor({ timeout: T });

  // Three lines, with Shift+Enter for each new line.
  await composer().fill("alpha line");
  await A.keyboard.press("Shift+Enter");
  await A.keyboard.type("bravo line");
  await A.keyboard.press("Shift+Enter");
  await A.keyboard.type("charlie line");
  await A.getByRole("button", { name: "Send", exact: true }).click();
  await thread().getByText("charlie line", { exact: false }).first().waitFor({ timeout: T });
  log(true, "a three-line message is sent");

  // Edit it from its menu: on a phone two taps on the bubble open the menu (a hold picks it), and Edit is in it.
  const bubble = thread().getByText("charlie line", { exact: false }).last();
  const box = await bubble.boundingBox();
  const at = { pointerType: "touch", isPrimary: true, clientX: box.x + box.width / 2, clientY: box.y + box.height / 2 };
  for (const wait of [80, 0]) {
    await bubble.dispatchEvent("pointerdown", at);
    await A.waitForTimeout(40);
    await bubble.dispatchEvent("pointerup", at);
    await A.waitForTimeout(wait);
  }
  // The click a lifting finger can cause is dropped for a moment after a long press (lib/swallow-click.ts); a real tap
  // on the menu comes later than that.
  await A.waitForTimeout(400);
  await A.getByText("Edit", { exact: true }).last().click({ timeout: T });
  await composer().waitFor({ timeout: T });
  const original = "alpha line\nbravo line\ncharlie line";
  await A.waitForFunction((want) => {
    const el = document.querySelector('textarea[aria-label="Message"]');
    return !!el && el.value === want;
  }, original, { timeout: T });
  log(true, "the edit box holds the three lines");

  // The caret goes after "alpha", then Enter.
  await composer().evaluate((el) => {
    el.focus();
    el.setSelectionRange(5, 5);
  });
  await A.keyboard.press("Enter");
  // Give any late re-render time to move the caret.
  await A.waitForTimeout(400);
  const after = await composer().evaluate((el) => ({ value: el.value, start: el.selectionStart, end: el.selectionEnd, length: el.value.length }));
  const expected = "alpha\n line\nbravo line\ncharlie line";
  log(after.value === expected, "Enter inserts one line break where the caret was", JSON.stringify(after.value));
  log(after.start === 6, "the caret stays right after the new line, not at the end", `caret ${after.start} of ${after.length}`);

  // Typing continues at the caret.
  await A.keyboard.type("X");
  const typed = await composer().inputValue();
  log(typed === "alpha\nX line\nbravo line\ncharlie line", "typing goes where the caret is", JSON.stringify(typed));

  // A long message: the edit box reaches its maximum height and scrolls, which is where a caret can jump.
  const lines = Array.from({ length: 14 }, (_, i) => `line ${String(i + 1).padStart(2, "0")}`);
  // Let go of the first edit (Escape), so the box is empty for the new message.
  await A.keyboard.press("Escape");
  await A.waitForTimeout(300);
  await composer().fill("");
  await A.keyboard.type(lines[0]);
  for (const line of lines.slice(1)) {
    await A.keyboard.press("Shift+Enter");
    await A.keyboard.type(line);
  }
  await A.getByRole("button", { name: "Send", exact: true }).click();
  await thread().getByText("line 14", { exact: false }).last().waitFor({ timeout: T });
  const longBubble = thread().getByText("line 14", { exact: false }).last();
  const lbox = await longBubble.boundingBox();
  const lat = { pointerType: "touch", isPrimary: true, clientX: lbox.x + lbox.width / 2, clientY: lbox.y + lbox.height / 2 };
  for (const wait of [80, 0]) {
    await longBubble.dispatchEvent("pointerdown", lat);
    await A.waitForTimeout(40);
    await longBubble.dispatchEvent("pointerup", lat);
    await A.waitForTimeout(wait);
  }
  await A.waitForTimeout(400);
  await A.getByText("Edit", { exact: true }).last().click({ timeout: T });
  const longText = lines.join("\n");
  await A.waitForFunction((want) => document.querySelector('textarea[aria-label="Message"]')?.value === want, longText, { timeout: T });
  const caretAt = longText.indexOf("line 02") + "line 02".length;
  await composer().evaluate((el, at) => {
    el.focus();
    el.setSelectionRange(at, at);
  }, caretAt);
  await A.keyboard.press("Enter");
  await A.waitForTimeout(400);
  const long = await composer().evaluate((el) => ({ value: el.value, start: el.selectionStart, scrollTop: el.scrollTop, height: el.clientHeight, scrollHeight: el.scrollHeight }));
  log(long.value === longText.slice(0, caretAt) + "\n" + longText.slice(caretAt), "a long edit: Enter inserts one line break in the middle", `caret ${long.start}, want ${caretAt + 1}`);
  log(long.start === caretAt + 1, "a long edit: the caret stays after the new line", `caret ${long.start} of ${long.value.length}`);
  log(long.scrollTop < long.scrollHeight - long.height, "a long edit: the box does not jump to its bottom", `scrollTop ${long.scrollTop}, scrollHeight ${long.scrollHeight}, height ${long.height}`);
  await A.keyboard.type("Z");
  const typedLong = await composer().inputValue();
  log(typedLong.includes("line 02\nZ\nline 03") || typedLong.includes("line 02\nZ\n\nline 03") || typedLong.indexOf("Z") === caretAt + 1, "a long edit: typing goes where the caret is", JSON.stringify(typedLong.slice(caretAt - 4, caretAt + 12)));

  await A.screenshot({ path: path.join(OUT, "edit-enter.png") });
  log(errors.length === 0, "no uncaught page errors", errors.join(" | "));
} catch (err) {
  failed += 1;
  console.log(`FAIL unexpected — ${err.message.split("\n")[0]}`);
  await A.screenshot({ path: path.join(OUT, "failure.png") }).catch(() => {});
} finally {
  await browser.close();
}
console.log(failed === 0 ? "EDIT ENTER PASSED" : `EDIT ENTER FAILED: ${failed}`);
process.exit(failed === 0 ? 0 : 1);
