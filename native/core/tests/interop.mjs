// The native engine (agent) and the website talk: one-to-one, both ways, sealed end to end.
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
const W = { name: `Web ${tag}`, handle: `web${tag}`, pw: "correct horse battery" };
const N = { name: `Native ${tag}`, handle: `nat${tag}`, password: "correct horse battery" };
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
const ctx = await browser.newContext(phone);
const page = await ctx.newPage();
await signUp(page, W);
const wid = execFileSync("psql", [DB, "-tAc", `select id from users where handle='${W.handle}'`]).toString().trim();
const a = agent();
console.log("signup", JSON.stringify(await a.ask({ cmd: "signup", name: N.name, handle: N.handle, password: N.password })));
console.log("start", JSON.stringify(await a.ask({ cmd: "start" })));
const d = await a.ask({ cmd: "direct", user: wid });
console.log("direct", JSON.stringify(d));
const t0 = Date.now();
console.log("send", JSON.stringify(await a.ask({ cmd: "send", chat: d.chat, text: "Native says hello" })));
await page.goto(`${BASE}/chats/${d.chat}`);
await page.locator("text=Native says hello >> visible=true").first().waitFor({ timeout: 20000 });
console.log("web shows native's message after", Date.now() - t0, "ms");
await page.getByLabel("Message", { exact: true }).fill("Web says hello back");
const t1 = Date.now();
await page.getByRole("button", { name: "Send", exact: true }).click();
console.log("native gets web's reply", JSON.stringify(await a.ask({ cmd: "wait", chat: d.chat, text: "Web says hello back" })), "total", Date.now() - t1, "ms");
// A second round each way, on the sessions now set up.
await a.ask({ cmd: "send", chat: d.chat, text: "Native again" });
await page.locator("text=Native again >> visible=true").first().waitFor({ timeout: 20000 });
await page.getByLabel("Message", { exact: true }).fill("Web again");
await page.getByRole("button", { name: "Send", exact: true }).click();
console.log("second reply", JSON.stringify(await a.ask({ cmd: "wait", chat: d.chat, text: "Web again" })));
const undec = await page.getByText(/can.t be opened|Waiting for this message/i).count();
console.log("web undecryptable count", undec);
await page.screenshot({ path: process.env.SHOT ?? "/tmp/interop.png" });
a.stop();
await browser.close();
