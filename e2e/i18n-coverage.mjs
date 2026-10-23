// Checks every language's strings against English, without the type checker (fast enough to run for each language):
// the same keys in every area, each plural pair complete, and every {placeholder} the English uses present in the translation.
//   node e2e/i18n-coverage.mjs            every language
//   node e2e/i18n-coverage.mjs zu ta      only these codes
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const langs = [...fs.readFileSync(path.join(root, "lib/i18n/languages.ts"), "utf8").matchAll(/\{ code: "([^"]+)"/g)].map((m) => m[1]).filter((c) => c !== "en");
const only = process.argv.slice(2);
const areas = fs.readdirSync(path.join(root, "lib/i18n/ns")).filter((f) => f.endsWith(".ts")).map((f) => f.replace(/\.ts$/, ""));
const ident = (code) => code.replace(/-([a-zA-Z])/g, (_, x) => x.toUpperCase());

// Each `key: "text",` line of an object. Returns Map(key → text) for the object that starts with `export const <name>`.
function entries(file, name) {
  const src = fs.readFileSync(file, "utf8");
  const start = src.indexOf(`export const ${name}`);
  if (start < 0) return null;
  const body = src.slice(src.indexOf("{", start) + 1, src.indexOf("\n};", start));
  const out = new Map();
  for (const line of body.split("\n")) {
    const m = line.match(/^\s*(?:"([^"]+)"|([A-Za-z_][\w]*)):\s*("(?:[^"\\]|\\.)*"),?\s*(?:\/\/.*)?$/);
    if (m) out.set(m[1] ?? m[2], JSON.parse(m[3]));
    else if (/^\s*"?[\w.\-]+"?:/.test(line)) out.set(`!bad:${line.trim().slice(0, 60)}`, "");
  }
  return out;
}
const placeholders = (text) => new Set([...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]));
let problems = 0;
const report = (msg) => {
  problems += 1;
  console.log(`  ${msg}`);
};

for (const code of langs.filter((c) => only.length === 0 || only.includes(c))) {
  const dir = path.join(root, "lib/i18n/lang", code);
  if (!fs.existsSync(dir)) {
    report(`${code}: no folder lib/i18n/lang/${code}`);
    continue;
  }
  const before = problems;
  for (const area of areas) {
    const file = path.join(dir, `${area}.ts`);
    const enFile = path.join(root, "lib/i18n/ns", `${area}.ts`);
    const en = entries(enFile, "en");
    if (!en) {
      report(`${area}: English file has no export en`);
      continue;
    }
    if (!fs.existsSync(file)) {
      report(`${code}/${area}.ts is missing`);
      continue;
    }
    const tr = entries(file, ident(code));
    if (!tr) {
      report(`${code}/${area}.ts does not export ${ident(code)}`);
      continue;
    }
    for (const bad of [...tr.keys()].filter((k) => k.startsWith("!bad:"))) report(`${code}/${area}.ts unreadable line: ${bad.slice(5)}`);
    for (const key of en.keys()) {
      if (!tr.has(key)) report(`${code}/${area}.ts missing "${key}"`);
      else {
        const want = placeholders(en.get(key));
        const got = placeholders(tr.get(key));
        // A plural form may say its number another way (Arabic's one-result line has no {count}), so {count} is only required of a single form.
        const plural = /_(one|other|zero|two|few|many)$/.test(key);
        for (const p of want) if (!got.has(p) && !(plural && p === "count")) report(`${code}/${area}.ts "${key}" lost {${p}}`);
        for (const p of got) if (!want.has(p)) report(`${code}/${area}.ts "${key}" has unknown {${p}}`);
      }
    }
    for (const key of tr.keys()) if (!en.has(key) && !key.startsWith("!bad:") && !/_(zero|two|few|many)$/.test(key)) report(`${code}/${area}.ts extra "${key}"`);
    for (const key of tr.keys()) {
      const m = key.match(/^(.*)_(zero|two|few|many)$/);
      if (m && !en.has(`${m[1]}_one`) && !en.has(`${m[1]}_other`)) report(`${code}/${area}.ts "${key}" has no plural pair`);
    }
    for (const key of en.keys()) {
      const m = key.match(/^(.*)_one$/);
      if (m && !tr.has(`${m[1]}_other`)) report(`${code}/${area}.ts "${m[1]}_other" missing`);
    }
  }
  console.log(`${problems === before ? "PASS" : "FAIL"} ${code}`);
}
console.log(problems === 0 ? "ALL PASS" : `${problems} problem(s)`);
process.exit(problems === 0 ? 0 : 1);
