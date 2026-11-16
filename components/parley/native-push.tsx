"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { registerNativePush } from "@/app/actions";
import { useApp } from "./provider";

// Alerts for the Capacitor apps while they are closed. In a browser it only keeps the browser's own alerts saved.
// Signed in with alerts on: ask the platform for permission, register this install with its push service, and send
// the token to the server (lib/server/native-push.ts). A tap on an alert opens the page it names, through the app router.

type NativeGlobal = { isNativePlatform?: () => boolean; getPlatform?: () => string };

function nativeGlobal(): NativeGlobal | undefined {
  return (window as unknown as { Capacitor?: NativeGlobal }).Capacitor;
}

// The server sends app paths only ("/chats/…", "/calls"). Anything else is ignored, so an alert can't open another site.
function appPath(url: unknown): string | null {
  return typeof url === "string" && url.startsWith("/") && !url.startsWith("//") ? url : null;
}

export function NativePush() {
  const { state } = useApp();
  const router = useRouter();
  const routerRef = useRef(router);
  useEffect(() => {
    routerRef.current = router;
  }, [router]);
  const { messages, groups, calls } = state.settings.notifications;
  const alertsOn = messages || groups || calls;

  // In a browser: the browser's own alerts are saved again now and then, so they keep coming (push.ts, renewBrowserAlerts).
  useEffect(() => {
    if (!alertsOn || nativeGlobal()?.isNativePlatform?.()) return;
    // Loaded then, so the chat list's first download doesn't carry it.
    const timer = window.setTimeout(() => void import("./push").then((m) => m.renewBrowserAlerts()).catch(() => {}), 6000);
    return () => window.clearTimeout(timer);
  }, [alertsOn]);

  useEffect(() => {
    const cap = nativeGlobal();
    if (!alertsOn || !cap?.isNativePlatform?.()) return;
    const platform = cap.getPlatform?.();
    if (platform !== "android" && platform !== "ios") return;

    let cancelled = false;
    let removers: (() => void)[] = [];
    void (async () => {
      // Loaded only in the native shell, so the browser bundle doesn't change.
      const { PushNotifications } = await import("@capacitor/push-notifications");
      // Listeners go first, so the token of a fresh registration can't be missed.
      const handles = await Promise.all([
        PushNotifications.addListener("registration", (token) => {
          void registerNativePush(platform, token.value).catch(() => {});
        }),
        PushNotifications.addListener("pushNotificationActionPerformed", (action) => {
          const path = appPath((action.notification.data as Record<string, unknown> | undefined)?.url);
          if (path) routerRef.current.push(path);
        }),
      ]);
      if (cancelled) {
        for (const handle of handles) void handle.remove();
        return;
      }
      removers = handles.map((handle) => () => void handle.remove());
      const permission = await PushNotifications.requestPermissions();
      if (!cancelled && permission.receive === "granted") await PushNotifications.register();
    })().catch(() => {});

    return () => {
      cancelled = true;
      for (const remove of removers) remove();
    };
  }, [alertsOn]);

  return null;
}
