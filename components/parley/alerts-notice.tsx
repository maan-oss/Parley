"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { X } from "lucide-react";
import { useI18n } from "./i18n";
import { Button, IconButton, useIsDesktop } from "./ui";

// A thin line under the Chats header while browser alerts are off: a way to turn them on, and a way to hide the line.
// Hiding it is remembered on this browser. Settings → Notifications has the same permission in full.
const KEY = "parley.alertsNotice.hidden";
const noopStore = () => () => {};
const readPermission = (): NotificationPermission | "unsupported" => ("Notification" in window ? Notification.permission : "unsupported");
const serverPermission = () => "unsupported" as const;

function wasHidden(): boolean {
  try {
    return window.localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

function rememberHidden() {
  try {
    window.localStorage.setItem(KEY, "1");
  } catch {
    // Storage is blocked (a private window): the line simply shows again next time.
  }
}

export function AlertsNotice() {
  const { t } = useI18n();
  // A phone's browser has no desktop: there the line speaks of this browser.
  const desktop = useIsDesktop();
  const perm = useSyncExternalStore(noopStore, readPermission, serverPermission);
  const [hidden, setHidden] = useState(wasHidden);
  const [, bump] = useState(0);
  // The line waits for the first touch, key or scroll. Drawn at load it would push the chat list down as the page settles.
  const [engaged, setEngaged] = useState(false);
  useEffect(() => {
    if (engaged) return;
    const on = () => setEngaged(true);
    const events = ["pointerdown", "keydown", "touchstart", "wheel"] as const;
    const options = { once: true, passive: true, capture: true };
    events.forEach((e) => window.addEventListener(e, on, options));
    return () => events.forEach((e) => window.removeEventListener(e, on, options));
  }, [engaged]);
  if (!engaged || perm === "granted" || perm === "unsupported" || hidden) return null;

  const allow = async () => {
    await Notification.requestPermission();
    bump((n) => n + 1);
  };

  return (
    // Solid white, as every notice is: nothing behind it shows through.
    <div role="status" className="menu-surface pointer-events-auto flex w-full max-w-[420px] items-center gap-2 rounded-[20px] ps-4 pe-1.5 py-1.5 text-[13.5px] font-medium">
      <span className="min-w-0 flex-1 truncate">{desktop ? t("chats.alerts.off") : t("settings.notify.pushOff")}</span>
      {perm === "default" && (
        <Button size="sm" variant="glass" onClick={() => void allow()}>
          {t("settings.notify.allow")}
        </Button>
      )}
      <IconButton
        label={t("chats.alerts.dismiss")}
        icon={X}
        size="sm"
        tone="ghost"
        iconSize={15}
        onClick={() => {
          rememberHidden();
          setHidden(true);
        }}
      />
    </div>
  );
}
