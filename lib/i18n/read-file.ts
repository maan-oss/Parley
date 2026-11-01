// A language's words read from its file in public/i18n (scripts/i18n-json.mjs), on the server. Kept apart from index.ts so the
// browser's code never carries the file system (fs and path are empty modules in the browser's bundle, next.config.ts).
import fs from "fs";
import path from "path";

export function readLanguageFile(name: string): unknown {
  return JSON.parse(fs.readFileSync(path.join(process.cwd(), "public", "i18n", name), "utf8"));
}
