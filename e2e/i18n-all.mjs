// Every language Parley offers, served by the running app. For each one the sign-in screen is requested with that language's
// cookie, and the page must load (no server error), declare its own <html lang> and dir, name the language on its button in
// its own script, and carry no English tagline left over. No browser needed. Needs PARLEY_URL (default http://localhost:3100).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = fs.readFileSync(path.join(root, "lib/i18n/languages.ts"), "utf8");
const LANGS = [...src.matchAll(/\{ code: "([^"]+)", name: "([^"]+)", native: "([^"]+)", dir: "(ltr|rtl)", locale: "([^"]+)" \}/g)].map(
  (m) => ({ code: m[1], name: m[2], native: m[3], dir: m[4], locale: m[5] }),
);
const ENGLISH_TAGLINE = "in one calm place";
const escapeHtml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

let failed = 0;
let passed = 0;
const fail = (code, msg) => {
  failed += 1;
  console.log(`FAIL ${code}: ${msg}`);
};

for (const lang of LANGS) {
  const problems = [];
  let res;
  try {
    res = await fetch(`${BASE}/welcome`, { headers: { cookie: `parley_lang=${lang.code}` }, redirect: "manual" });
  } catch (e) {
    fail(lang.code, `could not reach the server: ${e.message}`);
    continue;
  }
  const html = await res.text();
  if (res.status !== 200) problems.push(`status ${res.status}`);
  const htmlTag = html.match(/<html[^>]*>/)?.[0] ?? "";
  const lm = htmlTag.match(/\blang="([^"]+)"/);
  const dm = htmlTag.match(/\bdir="([^"]+)"/);
  if (!lm || lm[1] !== lang.locale) problems.push(`lang is ${lm?.[1] ?? "missing"}, expected ${lang.locale}`);
  if (!dm || dm[1] !== lang.dir) problems.push(`dir is ${dm?.[1] ?? "missing"}, expected ${lang.dir}`);
  if (!html.includes(escapeHtml(lang.native))) problems.push(`its own name "${lang.native}" is not on the page`);
  if (lang.code !== "en" && html.includes(ENGLISH_TAGLINE)) problems.push("the English tagline is on the page");

  if (problems.length) fail(lang.code, problems.join("; "));
  else {
    passed += 1;
    console.log(`PASS ${lang.code} (${lang.native}, ${lang.dir})`);
  }
}

console.log(`${passed} of ${LANGS.length} languages served correctly, ${failed} failed`);
if (failed) process.exitCode = 1;
