"use client";

import { useEffect } from "react";

// The page the Android app opens out of sight when an alert comes while Parley is closed (AlertReader.java): it works out
// what the alert should say (lib/alert-view.ts) and hands it to the app, which gave the page this bridge. Opened anywhere
// else there is no bridge and it does nothing: a blank page.
type Bridge = {
  // The alert being read: "chat-<id>".
  tag(): string;
  // The alert's words (an AlertView as JSON).
  show(view: string): void;
  // The page has finished, with why, so the app can let it go.
  done(why: string): void;
};

export function AlertViewRunner() {
  useEffect(() => {
    const bridge = (window as unknown as { ParleyAlert?: Bridge }).ParleyAlert;
    if (!bridge) return;
    let over = false;
    const done = (why: string) => {
      if (over) return;
      over = true;
      try {
        bridge.done(why);
      } catch {
        // The app has let the page go already.
      }
    };
    void (async () => {
      try {
        const { alertViewFor } = await import("@/lib/alert-view");
        const view = await alertViewFor(bridge.tag());
        if (typeof view === "string") return done(view);
        bridge.show(JSON.stringify(view));
        done("shown");
      } catch (err) {
        done(`failed: ${String((err as Error)?.message ?? err).slice(0, 160)}`);
      }
    })();
  }, []);
  return null;
}
