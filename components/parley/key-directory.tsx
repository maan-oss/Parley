"use client";

import { useEffect, useRef } from "react";
import { whenDeviceReady } from "@/lib/e2e/client";
import { useI18n } from "./i18n";
import { whenIdle } from "./lazy";

// This account's own watch on Parley's key directory (lib/e2e/key-directory.ts, auditOwn). Once the app has settled after it
// opens, and every few hours while it stays open, this device reads every entry the directory holds for the account. A key
// listed there that isn't one of the account's devices is told the way a new sign-in is (Settings → Security notifications,
// lib/server/sign-in-alert.ts): a notice in the app, and an alert from the browser while Parley is in the background. The same
// finding is told once. Mounted once, by the provider; it draws nothing.
const EVERY_MS = 3 * 60 * 60_000;

export function DirectoryWatch({ userId, alerts, toast }: { userId: string; alerts: boolean; toast: (text: string) => void }) {
  const { t } = useI18n();
  // Read when a finding comes in, so a change of language or of the setting is followed without starting the watch over.
  const now = useRef({ t, alerts, toast });
  useEffect(() => {
    now.current = { t, alerts, toast };
  });

  useEffect(() => {
    let alive = true;
    let running = false;
    let lastRun = 0;
    const run = async () => {
      if (running) return;
      running = true;
      lastRun = Date.now();
      try {
        await whenDeviceReady();
        const { auditOwn } = await import("@/lib/e2e/key-directory");
        const audit = await auditOwn(userId);
        if (!alive || !audit?.fresh || !now.current.alerts) return;
        const { t, toast } = now.current;
        const unknown = audit.problem === "unknownDevice";
        const title = t(unknown ? "settings.security.directoryTitle" : "settings.security.directoryCheckTitle");
        const body = t(unknown ? "settings.security.directoryBody" : "settings.security.directoryCheckBody");
        toast(body);
        await notify(title, body);
      } finally {
        running = false;
      }
    };
    const cancel = whenIdle(run, 6000);
    const timer = window.setInterval(() => void run().catch(() => undefined), EVERY_MS);
    // A tab left in the background is often frozen past its timers. Once it is looked at again, a check that is due runs.
    const back = () => {
      if (document.visibilityState === "visible" && lastRun && Date.now() - lastRun > EVERY_MS) void run().catch(() => undefined);
    };
    document.addEventListener("visibilitychange", back);
    return () => {
      alive = false;
      cancel();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", back);
    };
  }, [userId]);

  return null;
}

// The browser's own alert, while Parley is out of sight, as a sign-in alert comes. Tapping it opens Linked devices. Through the
// service worker where there is one, since a phone's browser only shows alerts that way.
async function notify(title: string, body: string): Promise<void> {
  if (!document.hidden || !("Notification" in window) || Notification.permission !== "granted") return;
  try {
    const registration = await navigator.serviceWorker?.getRegistration();
    if (registration) {
      await registration.showNotification(title, { body, tag: "parley-key-directory", data: { url: "/settings/devices" } });
      return;
    }
    const alert = new Notification(title, { body, tag: "parley-key-directory" });
    alert.onclick = () => {
      window.focus();
      alert.close();
    };
  } catch {
    // The notice in the app has said it already.
  }
}
