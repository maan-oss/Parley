import { readdirSync, readFileSync, type Dirent } from "node:fs";
import path from "node:path";

// The comment stops the bundler from tracing the whole project because of a path it can't see statically.
const dist = () => path.join(/*turbopackIgnore: true*/ process.cwd(), process.env.PARLEY_DIST_DIR || ".next");

// The id of the build this server runs (Next writes it to <distDir>/BUILD_ID). The service worker keeps each build's files
// under it (app/sw.js/route.ts), and each page says which build drew it ((app)/layout.tsx). Null in development, where
// nothing is kept for the app itself.
let base: string | null | undefined;
function baseId(): string | null {
  if (base !== undefined) return base;
  base = null;
  if (process.env.NODE_ENV !== "production") return base;
  try {
    base = readFileSync(path.join(dist(), "BUILD_ID"), "utf8").trim() || null;
  } catch {
    base = null;
  }
  return base;
}

// For tests only (e2e/offline.mjs): a file PARLEY_SW_TAG beside BUILD_ID makes this server pass for a newer build, so a
// suite can watch an update arrive and take over without building twice. Read on every call, so writing it is enough.
function testTag(): string {
  try {
    return readFileSync(path.join(dist(), "PARLEY_SW_TAG"), "utf8").trim().replace(/[^A-Za-z0-9_-]/g, "").slice(0, 32);
  } catch {
    return "";
  }
}

export function buildId(): string | null {
  const id = baseId();
  if (!id) return null;
  const tag = testTag();
  return tag ? `${id}-${tag}` : id;
}

// Every script and stylesheet of the build, as the browser asks for them (/_next/static/...): what the service worker keeps
// so every screen of this build opens without a network. The list written after the build (scripts/build-files.mjs) when
// there is one: a deploy adds the earlier builds' files to the same folder for tabs still open on them, and those aren't this
// build's. Without the list, the folder itself.
let files: string[] | undefined;
export function buildFiles(): string[] {
  if (files) return files;
  const out: string[] = [];
  if (baseId()) {
    try {
      const listed: unknown = JSON.parse(readFileSync(path.join(dist(), "PARLEY_FILES.json"), "utf8"));
      if (Array.isArray(listed) && listed.every((f) => typeof f === "string")) {
        files = listed as string[];
        return files;
      }
    } catch {
      // No list: walk the folder below.
    }
    const root = path.join(dist(), "static");
    const walk = (dir: string, prefix: string) => {
      let entries: Dirent[];
      try {
        entries = readdirSync(dir, { withFileTypes: true });
      } catch {
        return;
      }
      for (const e of entries) {
        if (e.isDirectory()) walk(path.join(dir, e.name), `${prefix}${e.name}/`);
        else if (/\.(js|css)$/.test(e.name)) out.push(`/_next/static/${prefix}${e.name}`);
      }
    };
    walk(path.join(root, "chunks"), "chunks/");
    walk(path.join(root, "css"), "css/");
  }
  files = out;
  return files;
}
