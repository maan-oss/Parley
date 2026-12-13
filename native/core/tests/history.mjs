// A native device signs in to an account that already has messages; the website shares the earlier ones with it.
import { chromium } from "/home/claude/parley/node_modules/playwright-core/index.mjs";
import { spawn, execFileSync } from "node:child_process";
import readline from "node:readline";
import { signUp, BASE, DB, phone } from "../../../e2e/native-setup.mjs";
const agentBin = "/home/claude/parley/native/core/target/debug/examples/agent";
function agent() {
  const p = spawn(agentBin, [], { env: { ...process.env, PARLEY_SERVER: BASE }, stdio: ["pipe", "pipe", "inherit"] });
  const rl = readline.createInterface({ input: p.stdout });
  const waiting = [];
  rl.on("line", (l) => waiting.shift()?.(JSON.parse(l)));
  return { ask: (cmd) => new Promise((res) => { waiting.push(res); p.stdin.write(JSON.stringify(cmd) + "\n"); }), stop: () => p.kill() };
}
const tag = Math.random().toString(36).slice(2, 8);
const W = { name: `Hist ${tag}`, handle: `hist${tag}`, pw: "correct horse battery" };
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
const ctx = await browser.newContext(phone);
const page = await ctx.newPage();
await signUp(page, W);
const wid = execFileSync("psql", [DB, "-tAc", `select id from users where handle='${W.handle}'`]).toString().trim();
// A friend (native) writes three lines before W's phone exists.
const f = agent();
await f.ask({ cmd: "signup", name: `Friend ${tag}`, handle: `fr${tag}`, password: "correct horse battery" });
await f.ask({ cmd: "start" });
const d = await f.ask({ cmd: "direct", user: wid });
for (const t of ["before native one", "before native two", "before native three"]) await f.ask({ cmd: "send", chat: d.chat, text: t });
await page.goto(`${BASE}/chats/${d.chat}`);
await page.locator("text=before native three >> visible=true").first().waitFor({ timeout: 20000 });
console.log("web has the three lines");
// W's new native device signs in.
const n = agent();
console.log("signin", JSON.stringify(await n.ask({ cmd: "signin", handle: W.handle, password: W.pw })));
console.log("start", JSON.stringify(await n.ask({ cmd: "start" })));
const before = await n.ask({ cmd: "messages", chat: d.chat });
console.log("native before sharing:", JSON.stringify(before.map((m) => [m.body, m.waiting])));
// The website offers to share; tap Share.
const share = page.getByRole("button", { name: "Share", exact: true });
await share.waitFor({ timeout: 20000 });
await share.click();
console.log("native after sharing:", JSON.stringify(await n.ask({ cmd: "wait", chat: d.chat, text: "before native one", timeout: 20000 })));
console.log(JSON.stringify((await n.ask({ cmd: "messages", chat: d.chat })).map((m) => [m.body, m.waiting])));
// And messages from then on reach both W devices.
await f.ask({ cmd: "send", chat: d.chat, text: "after native" });
console.log("new message on native:", JSON.stringify(await n.ask({ cmd: "wait", chat: d.chat, text: "after native" })));
await page.locator("text=after native >> visible=true").first().waitFor({ timeout: 20000 });
console.log("and on the web");
f.stop(); n.stop();
await browser.close();
