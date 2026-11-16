// Writes each language's words as one JSON file in public/i18n, named by its contents (<code>.<hash>.json), and
// lib/i18n/files.ts, the map from language to file. The app reads these instead of compiling every language into its code:
// 68 languages are some 23 MB of source, too much for the bundler to hold. lib/i18n/lang stays the source of truth (tsc checks
// every language against English there); this runs before each build (npm run build) and whenever a language changes.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const langDir = path.join(root, "lib/i18n/lang");
const outDir = path.join(root, "public/i18n");

function load(file) {
  const src = fs.readFileSync(file, "utf8");
  const body = src.slice(src.indexOf("= {") + 2, src.lastIndexOf("}") + 1);
  return Function(`return (${body})`)();
}

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
const files = {};
for (const code of fs.readdirSync(langDir).sort()) {
  const dir = path.join(langDir, code);
  if (!fs.statSync(dir).isDirectory()) continue;
  const dict = {};
  for (const f of fs.readdirSync(dir).sort()) {
    if (!f.endsWith(".ts") || f === "index.ts") continue;
    dict[f.replace(/\.ts$/, "")] = load(path.join(dir, f));
  }
  const json = JSON.stringify(dict);
  const hash = crypto.createHash("sha256").update(json).digest("hex").slice(0, 12);
  const name = `${code}.${hash}.json`;
  fs.writeFileSync(path.join(outDir, name), json);
  files[code] = name;
}
// English, from lib/i18n/ns: the same shape, one file like the others.
{
  const dict = {};
  const nsDir = path.join(root, "lib/i18n/ns");
  for (const f of fs.readdirSync(nsDir).sort()) if (f.endsWith(".ts")) dict[f.replace(/\.ts$/, "")] = load(path.join(nsDir, f));
  const json = JSON.stringify(dict);
  const hash = crypto.createHash("sha256").update(json).digest("hex").slice(0, 12);
  fs.writeFileSync(path.join(outDir, `en.${hash}.json`), json);
  files.en = `en.${hash}.json`;
}
const lines = Object.entries(files).map(([code, name]) => `  ${JSON.stringify(code)}: ${JSON.stringify(name)},`);
fs.writeFileSync(
  path.join(root, "lib/i18n/files.ts"),
  `// Written by scripts/i18n-json.mjs: each language's words as a file in public/i18n, named by its contents. Don't edit.\nexport const LANGUAGE_FILES: Record<string, string> = {\n${lines.join("\n")}\n};\n`,
);
console.log(`i18n: ${Object.keys(files).length} languages written to public/i18n`);
