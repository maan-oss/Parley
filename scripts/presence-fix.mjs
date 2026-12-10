// Rows that left a list while its screen was hidden are taken away, not left behind as empty space.
//
// Parley keeps every tab's screen built and hides the ones not showing (React's <Activity>, scripts/keep-screens.mjs). A hidden
// screen still draws what changes in it (a new call in Calls while Settings is open), but its effects are put away until it
// shows again. motion's AnimatePresence notes which rows are leaving in an effect, and takes a row away only when that row's
// exit says it is done AND the note is there. A row that left while the screen was hidden finished its exit with no note, so
// its "done" was ignored, and nothing ever asked again: it stayed in the list for good, invisible, holding its height. On the
// owner's phone Calls showed a call, a long empty stretch, then another call.
//
// Here a leaving row's "done" also counts when that row isn't among the list's rows now (AnimatePresence keeps the keys it was
// last given on its map of exits, presentNow). A row that came back before its exit finished is still among them, so its late
// "done" is ignored as before. The change is made in motion's own files at install and before each build (package.json), as
// keep-screens.mjs does for Next. If motion's code changes so this finds nothing to change, it says so and the build goes on.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const files = ["dist/es/components/AnimatePresence/index.mjs", "dist/cjs/index.js"];
const keep = /(const exitComplete = (?:[\w$]+\.)?useConstant\(\(\) => new Map\(\)\);)/;
const done = /if \(exitComplete\.has\(key\)\) \{/;
for (const file of files) {
  const at = path.join(process.cwd(), "node_modules", "framer-motion", file);
  let text;
  try {
    text = readFileSync(at, "utf8");
  } catch {
    console.warn(`presence-fix: ${file} is not there; motion's AnimatePresence is left as it is`);
    continue;
  }
  if (text.includes("exitComplete.presentNow")) continue;
  if (!keep.test(text) || !done.test(text)) {
    console.warn(`presence-fix: ${file} has changed; motion's AnimatePresence is left as it is`);
    continue;
  }
  writeFileSync(
    at,
    text
      .replace(keep, "$1\n    exitComplete.presentNow = presentKeys;")
      .replace(done, "if (exitComplete.has(key) || !(exitComplete.presentNow || []).includes(key)) {"),
  );
  console.log(`presence-fix: ${file} takes away rows that left while hidden`);
}
