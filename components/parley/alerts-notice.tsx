"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { useI18n } from "./i18n";
import { Button, IconButton, useIsComputer } from "./ui";

// A thin line under the Chats header while browser alerts are off: a way to turn them on, and a way to hide the line.
// Hiding it is remembered on this browser. Settings → Notifications has the same permission in full.
const KEY = "parley.alertsNotice.hidden";
// The browser's alerts permission, read once and kept: reading it asks the browser each time (a few milliseconds), and the
// line is drawn with the chat list, which draws again with every message. Read again when it can have changed: the browser
// says so (the permission's change event), the page comes back into view, or the line's own Allow was answered.
type Permission = NotificationPermission | "unsupported";
let known: Permission | null = null;
const readFresh = (): Permission => ("Notification" in window ? Notification.permission : "unsupported");
const readPermission = (): Permission => (known ??= readFresh());
const serverPermission = () => "unsupported" as const;
function watchPermission(changed: () => void) {
  const check = () => {
    const now = readFresh();
    if (now === known) return;
    known = now;
    changed();
  };
  let status: PermissionStatus | null = null;
  void navigator.permissions
    ?.query({ name: "notifications" })
    .then((s) => {
      status = s;
      s.addEventListener("change", check);
    })
    .catch(() => undefined);
  window.addEventListener("focus", check);
  document.addEventListener("visibilitychange", check);
  return () => {
    status?.removeEventListener("change", check);
    window.removeEventListener("focus", check);
    document.removeEventListener("visibilitychange", check);
  };
}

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
  // A phone's or a tablet's browser has no desktop: there the line speaks of message alerts.
  const desktop = useIsComputer();
  const perm = useSyncExternalStore(watchPermission, readPermission, serverPermission);
  const [hidden, setHidden] = useState(wasHidden);
  const [, bump] = useState(0);
  // The line waits for the first touch, key or scroll. Drawn at load it would push the chat list down as the page settles.
  // It comes once that first gesture has finished, and a moment later: drawn on the press itself it could land under the
  // finger or pointer and take the click meant for the button there.
  const [engaged, setEngaged] = useState(false);
  useEffect(() => {
    if (engaged) return;
    let timer = 0;
    const on = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setEngaged(true), 400);
    };
    const events = ["pointerup", "keyup", "touchend", "wheel"] as const;
    const options = { passive: true, capture: true };
    events.forEach((e) => window.addEventListener(e, on, options));
    return () => {
      window.clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, on, options));
    };
  }, [engaged]);
  const shown = engaged && perm !== "granted" && perm !== "unsupported" && !hidden;
  // For a moment after it comes, a press goes through the line to whatever is under it: a tap or click already on its way
  // when the line came in was meant for that, not for the line.
  const [live, setLive] = useState(false);
  useEffect(() => {
    if (!shown) return;
    const id = window.setTimeout(() => setLive(true), 600);
    return () => window.clearTimeout(id);
  }, [shown]);
  if (!shown) return null;

  const allow = async () => {
    await Notification.requestPermission();
    known = readFresh();
    bump((n) => n + 1);
  };

  const line = (
    // Solid white, as every notice is: nothing behind it shows through.
    <div role="status" className={cn(live ? "pointer-events-auto" : "pointer-events-none", "menu-surface flex w-max max-w-[min(420px,100%)] items-center gap-2 rounded-[20px] ps-4 pe-1.5 py-1.5 text-[13.5px] font-medium [animation:enter-rise_320ms_var(--ease-out)_both]")}>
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
  // At the foot of the chat list on every size, as a desktop app keeps it in its list, clear of the conversation and of the
  // notices in the corner.
  return line;
}
