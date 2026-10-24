import { flushSync } from "react-dom";

// A chat's look changing (its wallpaper or its bubble style). `reveal`: the new look comes down from the top over the old.
// `clear`: the photo it replaces is drawn away downward, and the plainer look shows underneath. The browser's view
// transition takes the two pictures and app/globals.css animates them (350 ms). Where there is no view transition, or the
// person asked for less motion, the change is made at once.
type ViewTransitionDocument = Document & { startViewTransition?: (update: () => void) => { finished: Promise<unknown> } };

export function changeLook(change: () => void, kind: "reveal" | "clear" = "reveal", reduceMotion = false) {
  const doc = document as ViewTransitionDocument;
  if (reduceMotion || typeof doc.startViewTransition !== "function") {
    change();
    return;
  }
  const root = document.documentElement;
  root.dataset.lookChange = kind;
  const done = () => delete root.dataset.lookChange;
  // flushSync: the change is in the page before the browser takes the "new" picture.
  doc.startViewTransition(() => flushSync(change)).finished.then(done, done);
}
