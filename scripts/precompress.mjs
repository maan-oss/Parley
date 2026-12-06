// Runs after next build (npm run build): writes a brotli (.br) and a gzip (.gz) copy beside each of the build's own scripts and
// stylesheets, compressed as hard as they go once, here, rather than quickly at every request. Caddy serves /_next/static
// straight from disk and picks the copy the browser takes (deploy/vm/Caddyfile.template, `precompressed`). Brotli at its
// highest is about a sixth smaller than what was sent before, for the first visit and for every build a device fetches after a
// deploy. A file that already has its copies (an earlier build's, kept by the deploy) is left as it is.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";

const brotli = promisify(zlib.brotliCompress);
const gzip = promisify(zlib.gzip);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const staticDir = path.join(root, process.env.PARLEY_DIST_DIR || ".next", "static");
// Smaller than this, compressing gains little against the headers (Caddy still compresses it as it goes).
const MIN_BYTES = 1024;

const files = [];
function walk(dir) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full);
    else if (/\.(js|css|json|svg|txt)$/.test(e.name) && !fs.existsSync(`${full}.br`)) files.push(full);
  }
}
walk(staticDir);

let raw = 0;
let packed = 0;
let done = 0;
let next = 0;
// A few at a time: zlib's async calls run on the thread pool, so this uses the machine's cores.
async function worker() {
  while (next < files.length) {
    const file = files[next++];
    const data = fs.readFileSync(file);
    if (data.length < MIN_BYTES) continue;
    const [br, gz] = await Promise.all([
      brotli(data, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: data.length } }),
      gzip(data, { level: 9 }),
    ]);
    // Written beside the file under a temporary name and moved into place, so Caddy never serves half a copy.
    for (const [ext, out] of [
      ["br", br],
      ["gz", gz],
    ]) {
      fs.writeFileSync(`${file}.${ext}.tmp`, out);
      fs.renameSync(`${file}.${ext}.tmp`, `${file}.${ext}`);
    }
    raw += data.length;
    packed += br.length;
    done += 1;
  }
}
await Promise.all(Array.from({ length: 4 }, worker));
console.log(`precompress: ${done} files, ${(raw / 1e6).toFixed(1)} MB to ${(packed / 1e6).toFixed(1)} MB with brotli`);
