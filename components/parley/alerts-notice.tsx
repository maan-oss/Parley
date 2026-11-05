"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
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
  const shown = engaged && perm !== "granted" && perm !== "unsupported" && !hidden;
  const box = useRef<HTMLDivElement>(null);
  // On a computer the line sits at the bottom right with the other notices, and they stand clear of it: ui.tsx's Toasts reads
  // --alerts-lift, the line's height. A phone keeps the line in the list.
  useEffect(() => {
    const el = box.current;
    if (!desktop || !shown || !el) return;
    const root = document.documentElement;
    const measure = () => root.style.setProperty("--alerts-lift", `${el.offsetHeight + 8}px`);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--alerts-lift");
    };
  }, [desktop, shown]);
  if (!shown) return null;

  const allow = async () => {
    await Notification.requestPermission();
    bump((n) => n + 1);
  };

  const line = (
    // Solid white, as every notice is: nothing behind it shows through.
    <div ref={box} role="status" className="menu-surface pointer-events-auto flex w-full max-w-[420px] items-center gap-2 rounded-[20px] ps-4 pe-1.5 py-1.5 text-[13.5px] font-medium">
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
  if (!desktop) return line;
  return createPortal(
    <div className="pointer-events-none fixed end-6 z-[60] w-[420px] max-w-[calc(100vw-var(--list-reserve,24px)-24px)] bottom-[calc(var(--toast-lift,0px)+24px)]">{line}</div>,
    document.body,
  );
}
