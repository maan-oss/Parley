// Every tab's screen stays built once it has been opened.
//
// Next keeps the screens last visited alive, hidden (React's Activity), so going back to one shows it as it was instead of
// building it again. It keeps three: the open one and the two before it. Parley has five tabs, so moving round them kept
// landing on a screen that had just been dropped and had to be built from nothing, a few hundred milliseconds on a phone
// each time, and felt slow however fast the phone. The number isn't a setting, so it is changed here, in Next's own file,
// before each build (package.json: build and postinstall). Eight covers the five tabs and Channels, Communities and one more.
// If Next changes that line, this finds nothing to change, says so, and the build goes on with Next's own three.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const KEEP = 8;
const files = ["dist/client/components/bfcache-state-manager.js", "dist/esm/client/components/bfcache-state-manager.js"];
const was = /(const MAX_BF_CACHE_ENTRIES = process\.env\.__NEXT_CACHE_COMPONENTS \? )(\d+)( : 1;)/;
for (const file of files) {
  const at = path.join(process.cwd(), "node_modules", "next", file);
  let text;
  try {
    text = readFileSync(at, "utf8");
  } catch {
    console.warn(`keep-screens: ${file} is not there; Next keeps its own number of screens`);
    continue;
  }
  const found = was.exec(text);
  if (!found) {
    console.warn(`keep-screens: ${file} has changed; Next keeps its own number of screens`);
    continue;
  }
  if (Number(found[2]) === KEEP) continue;
  writeFileSync(at, text.replace(was, `$1${KEEP}$3`));
  console.log(`keep-screens: ${file} keeps ${KEEP} screens (was ${found[2]})`);
}
