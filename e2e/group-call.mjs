// Group calls across three people. Ada rings a group with a video call, Ben answers from the ring, Cy joins
// from the banner in the chat. Everyone sees everyone's picture, Ben reloads mid-call and gets back in,
// Ben and then Cy leave, and the call ends for Ada. Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "group-call");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Call", handle: `ada${R}`, pw: "group-Pass-1" };
const BEN = { name: "Ben Call", handle: `ben${R}`, pw: "group-Pass-2" };
const CY = { name: "Cy Call", handle: `cy${R}`, pw: "group-Pass-3" };
const GROUP = `Crew ${R}`;
const T = 30000;
const ARGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"];
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ARGS });
const log = (ok, label, extra = "") => {
  if (!ok) process.exitCode = 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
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
  // A new account opens on the first-run setup. These tests skip it.
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

// Resolves once this person's picture for the named tile is really playing (a frame has arrived).
const picture = (page, name) =>
  page.waitForFunction(
    (n) => {
      const v = document.querySelector(`[data-peer="${n}"] video`);
      return !!v && v.videoWidth > 0 && !!v.srcObject;
    },
    name,
    { timeout: T },
  );

const ctxs = await Promise.all([1, 2, 3].map(() => browser.newContext({ viewport: { width: 1280, height: 820 } })));
const [A, B, C] = await Promise.all(ctxs.map((c) => c.newPage()));
const errors = [];
for (const [n, p] of [["A", A], ["B", B], ["C", C]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

try {
  await signUp(A, ADA);
  await signUp(B, BEN);
  await signUp(C, CY);

  // Ada makes a group with Ben and Cy.
  await A.goto(`${BASE}/new/group`);
  for (const who of [BEN, CY]) {
    await A.getByPlaceholder("Search people").fill(who.handle);
    await A.getByText(who.name, { exact: false }).first().click();
  }
  await A.getByRole("button", { name: "Next", exact: true }).click();
  await A.getByPlaceholder("Group name").fill(GROUP);
  await A.getByRole("button", { name: "Create group" }).click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatId = new URL(A.url()).pathname.split("/").pop();
  log(true, "Ada makes a group with Ben and Cy");

  // Ada isn't Ben's or Cy's contact, so the group opens on its safety card for each and stays quiet until they choose Stay.
  // Ben chooses Stay; Cy hasn't yet.
  await B.goto(`${BASE}/chats/${chatId}`);
  await B.locator("[data-safety-card]").getByRole("button", { name: "Stay", exact: true }).click();
  await B.locator("[data-safety-card]").waitFor({ state: "detached", timeout: T });

  // Ada starts a video call from the group. It rings.
  await A.goto(`${BASE}/chats/${chatId}`);
  await A.getByRole("button", { name: "Call", exact: true }).click();
  await A.getByRole("menuitem", { name: "Video call", exact: true }).click();
  await A.waitForURL(/\/group-call\//, { timeout: T });
  await A.getByText("Ringing…", { exact: true }).waitFor({ timeout: T });
  log(true, "Ada starts a group video call, and it rings");

  // Ben's ring names the group and who started it. He accepts.
  const ring = B.getByRole("dialog", { name: "Incoming group call" });
  await ring.waitFor({ timeout: T });
  const ringText = await ring.innerText();
  log(ringText.includes(GROUP) && ringText.includes(ADA.name), "Ben's ring names the group and who started the call");
  await ring.getByRole("button", { name: "Join", exact: true }).click();
  await B.waitForURL(/\/group-call\//, { timeout: T });
  await B.locator('[data-peer="Ada"]').waitFor({ timeout: T });
  await A.locator('[data-peer="Ben"]').waitFor({ timeout: T });
  await picture(A, "Ben");
  await picture(B, "Ada");
  log(true, "Ben joins from the ring, and each of them gets the other's picture");
  log((await C.getByRole("dialog", { name: "Incoming group call" }).count()) === 0, "it doesn't ring for Cy, whose group is still on its safety card");

  // Cy opens the group and joins from the banner. Ada isn't his contact, so the group first opens on its safety card for
  // him, and he chooses Stay.
  await C.goto(`${BASE}/chats/${chatId}`);
  await C.locator("[data-safety-card]").getByRole("button", { name: "Stay", exact: true }).click();
  const banner = C.locator("button").filter({ hasText: "Group call in progress" });
  await banner.waitFor({ timeout: T });
  log(true, "a call going on shows as a banner in the group");
  await banner.click();
  await C.waitForURL(/\/group-call\//, { timeout: T });
  await C.locator('[data-peer="Ben"]').waitFor({ timeout: T });
  await picture(A, "Cy");
  await picture(B, "Cy");
  await picture(C, "Ada");
  await picture(C, "Ben");
  const tiles = await A.locator("[data-peer]").count();
  log(tiles === 3, "three people in the call see and hear each other", `${tiles} tiles on Ada's screen`);
  await A.waitForTimeout(800);
  await A.screenshot({ path: path.join(OUT, "1-three-in-call.png") });
  await C.screenshot({ path: path.join(OUT, "2-cy-joined.png") });

  // Cy minimises the call and goes to the chat. The call carries on in the bar, and tapping the bar returns.
  await C.getByRole("button", { name: "Minimise call", exact: true }).click();
  const mini = C.getByRole("region", { name: "Ongoing group call" });
  await mini.waitFor({ timeout: T });
  await C.waitForTimeout(700);
  await C.screenshot({ path: path.join(OUT, "2b-cy-minimised.png") });
  await mini.getByRole("button", { name: /Return to group call/ }).click();
  await C.locator('[data-peer="Ben"]:not([inert] *)').waitFor({ timeout: T });
  await picture(C, "Ada");
  log(true, "a minimised group call stays in a bar, and tapping it returns to the call");

  // Ben reloads mid-call. He gets back in, and the others link to him again.
  await B.reload();
  await B.locator('[data-peer="Ada"]').waitFor({ timeout: T });
  await picture(A, "Ben");
  await picture(C, "Ben");
  await picture(B, "Ada");
  log(true, "Ben reloads mid-call and gets back in, with both pictures again");

  // Ben leaves. Ada and Cy carry on.
  await B.getByRole("button", { name: "Leave call", exact: true }).click();
  await A.locator('[data-peer="Ben"]').waitFor({ state: "detached", timeout: T });
  await C.locator('[data-peer="Ben"]').waitFor({ state: "detached", timeout: T });
  log(true, "when Ben leaves, his tile goes for the others and the call goes on");

  // Cy leaves. Ada is alone, so the call ends for her.
  await C.getByRole("button", { name: "Leave call", exact: true }).click();
  await A.getByRole("button", { name: "Done", exact: true }).waitFor({ timeout: T });
  log(true, "the call ends for Ada once she's the only one left");

  // The banner clears for Ben, and the call shows in Ada's call log under the group's name.
  await B.goto(`${BASE}/chats/${chatId}`);
  await B.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  await B.waitForTimeout(600);
  const leftover = await B.locator("button").filter({ hasText: "Group call in progress" }).count();
  log(leftover === 0, "the banner is gone once the call has ended", `${leftover} banners`);

  await A.goto(`${BASE}/calls`);
  await A.getByText(GROUP, { exact: false }).first().waitFor({ timeout: T });
  log(true, "the call shows in Ada's call log under the group's name");
  await A.waitForTimeout(600);
  await A.screenshot({ path: path.join(OUT, "3-calls-log.png") });
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
  for (const [n, p] of [["a", A], ["b", B], ["c", C]]) await p.screenshot({ path: path.join(OUT, `fail-${n}.png`) }).catch(() => {});
  process.exitCode = 1;
} finally {
  if (errors.length) console.log("page errors:", errors.slice(0, 6).join(" | "));
  await browser.close();
}
