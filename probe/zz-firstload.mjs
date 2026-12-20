import { chromium } from "playwright-core";
import zlib from "node:zlib";
const BASE = "http://localhost:3100"; const T = 30000; const R = Date.now().toString(36).slice(-5);
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
const p = await ctx.newPage();
await ctx.addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
await p.goto(`${BASE}/welcome`);
await p.getByRole("button", { name: "Create account", exact: true }).click();
await p.getByLabel("Your name", { exact: true }).fill("Perf Pia"); await p.locator("form button[type=submit]").click();
await p.getByLabel("Username", { exact: true }).fill("perfp" + R); await p.locator("form button[type=submit]").click();
await p.getByLabel("Password", { exact: true }).fill("perf-pass-1"); await p.locator("form button[type=submit]").click();
await p.locator("#auth-birthDate").fill("2000-01-01"); await p.locator("form button[type=submit]").click();
await p.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
await p.waitForURL("**/setup", { timeout: T }); await p.getByRole("button", { name: "Skip setup", exact: true }).click();
await p.waitForURL("**/chats", { timeout: T });
const html = await (await ctx.request.get(`${BASE}/chats`)).text();
const files = new Set();
for (const m of html.matchAll(/<(script|link)\b[^>]*?\b(?:src|href)="([^"]+\.js(?:\?[^"]*)?)"[^>]*>/g)) {
  if (m[1] === "script" && /\bnomodule\b/i.test(m[0])) continue;
  files.add(new URL(m[2].replace(/&amp;/g, "&"), BASE).href);
}
const rows = [];
for (const f of files) { const body = await (await ctx.request.get(f)).body(); rows.push([zlib.gzipSync(body, { level: 9 }).length, f.replace(BASE, ""), body.toString("utf8", 0, 0)]); }
rows.sort((a, b) => b[0] - a[0]);
for (const [g, f] of rows.slice(0, 15)) console.log(Math.round(g / 1024), f);
console.log("total", Math.round(rows.reduce((s, r) => s + r[0], 0) / 1024));
await b.close();
