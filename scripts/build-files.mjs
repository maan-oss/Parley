// Runs after next build (npm run build): writes the list of the build's own scripts and stylesheets to
// <distDir>/PARLEY_FILES.json, as the browser asks for them (/_next/static/...). The service worker keeps exactly these
// (lib/server/build-id.ts). A deploy then adds the earlier builds' files to the same folder, for tabs still open on them
// (deploy/vm/deploy.sh); the list keeps those out of what every device downloads.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, process.env.PARLEY_DIST_DIR || ".next");
const staticDir = path.join(dist, "static");

const out = [];
function walk(dir, prefix) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const e of entries) {
    if (e.isDirectory()) walk(path.join(dir, e.name), `${prefix}${e.name}/`);
    else if (/\.(js|css)$/.test(e.name)) out.push(`/_next/static/${prefix}${e.name}`);
  }
}
walk(path.join(staticDir, "chunks"), "chunks/");
walk(path.join(staticDir, "css"), "css/");

fs.writeFileSync(path.join(dist, "PARLEY_FILES.json"), JSON.stringify(out));
console.log(`build files: ${out.length} scripts and stylesheets listed`);
