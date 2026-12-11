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
    // Where the time went and how it ended, to the server's log (app/api/alert-report): a reading happens on the phone,
    // out of sight, so this is the only way to know why an alert stayed "New message".
    const steps: string[] = [`page ${Math.round(performance.now())}`];
    const mark = (step: string) => steps.push(`${step} ${Math.round(performance.now())}`);
    const report = (why: string) => {
      try {
        const line = `${why} | ${steps.join(", ")} | sw=${navigator.serviceWorker?.controller ? "on" : "off"} vis=${document.visibilityState} online=${navigator.onLine}`;
        const body = new Blob([line.slice(0, 600)], { type: "text/plain" });
        if (!navigator.sendBeacon?.("/api/alert-report", body)) void fetch("/api/alert-report", { method: "POST", body, keepalive: true, credentials: "same-origin" }).catch(() => {});
      } catch {
        // Nothing to say it with.
      }
    };
    void (async () => {
      try {
        const { alertViewFor } = await import("@/lib/alert-view");
        mark("code");
        const view = await alertViewFor(bridge.tag(), mark);
        if (typeof view === "string") {
          report(view);
          return done(view);
        }
        bridge.show(JSON.stringify(view));
        report("shown");
        done("shown");
      } catch (err) {
        const why = `failed: ${String((err as Error)?.message ?? err).slice(0, 160)}`;
        report(why);
        done(why);
      }
    })();
  }, []);
  return null;
}
