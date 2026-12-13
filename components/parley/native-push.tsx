"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { registerNativePush } from "@/app/actions";
import { hasNativePlugin, nativePlugin } from "@/lib/native/plugin";
import { useApp } from "./provider";

// Alerts for the Capacitor apps while they are closed. In a browser it only keeps the browser's own alerts saved.
// Signed in with alerts on: ask the platform for permission, register this install with its push service, and send
// the token to the server (lib/server/native-push.ts). A tap on an alert opens the page it names, through the app router.

type NativeGlobal = { isNativePlatform?: () => boolean; getPlatform?: () => string };

function nativeGlobal(): NativeGlobal | undefined {
  return (window as unknown as { Capacitor?: NativeGlobal }).Capacitor;
}

// The words of this install's alerts are sealed for it on their way through Google or Apple (lib/server/native-push.ts), with
// a key it makes once and keeps: here, and on Android where the app opens its alerts (ParleyPush, PushSeal.java). One key for
// the install, whichever accounts are signed in on it.
type PushPlugin = {
  setSealKey(options: { key: string }): Promise<void>;
  // What this build of the app does with a push (ParleyPushPlugin.level); a build from before has no such call.
  level(): Promise<{ level?: number }>;
  addListener(event: "open", listener: (data: { url?: string }) => void): Promise<{ remove: () => Promise<void> }>;
};
const pushPlugin = nativePlugin<PushPlugin>("ParleyPush");
const SEAL_KEY = "parley.pushSealKey";

function installSealKey(): string | null {
  try {
    const kept = localStorage.getItem(SEAL_KEY);
    if (kept && kept.length === 44) return kept;
    const bytes = crypto.getRandomValues(new Uint8Array(32));
    const key = btoa(String.fromCharCode(...bytes));
    localStorage.setItem(SEAL_KEY, key);
    return key;
  } catch {
    // No storage: alerts come as they did before sealing.
    return null;
  }
}

// Opening Parley takes its message alerts out of the system's list, as a phone's own messengers do: they are on screen now,
// and an alert for a chat already read no longer waited there afterwards. Only the chats' alerts (tags "chat-<id>",
// "react-<id>" and "locked-chats", from lib/server/engine.ts); a call's, a reminder's and the rest stay. (The Android app
// clears its own, MainActivity.onResume.)
async function clearChatAlerts(): Promise<void> {
  if (!("serviceWorker" in navigator)) return;
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    if (!reg || typeof reg.getNotifications !== "function") return;
    for (const n of await reg.getNotifications()) if (/^(chat-|react-|locked-chats$)/.test(n.tag)) n.close();
  } catch {
    // Not to be had here: the alerts stay until they are dismissed.
  }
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

  // In a browser: its message alerts go as Parley is opened or comes back into view.
  useEffect(() => {
    if (nativeGlobal()?.isNativePlatform?.()) return;
    const seen = () => {
      if (!document.hidden) void clearChatAlerts();
    };
    seen();
    document.addEventListener("visibilitychange", seen);
    return () => document.removeEventListener("visibilitychange", seen);
  }, []);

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
      // The install's key goes to the app's native side before the server has it, so no sealed alert arrives that the app
      // can't open. An Android app from before ParleyPush, and the iPhone (whose notification extension isn't built yet),
      // keep the key only here: the server still seals for it, and the iPhone shows "New message" in place of the words.
      let sealKey = installSealKey();
      if (sealKey && platform === "android") {
        if (hasNativePlugin("ParleyPush", "android")) {
          sealKey = await (await pushPlugin()).plugin.setSealKey({ key: sealKey }).then(
            () => sealKey,
            () => null,
          );
        } else {
          sealKey = null;
        }
      }
      // What this build of the app does with a push, for the server (a ring it can stop from afar, native-push.ts stopRing).
      const level =
        platform === "android" && hasNativePlugin("ParleyPush", "android")
          ? await (await pushPlugin()).plugin.level().then(
              (r) => (typeof r?.level === "number" ? r.level : 0),
              () => 0,
            )
          : 0;
      // Listeners go first, so the token of a fresh registration can't be missed.
      const handles = await Promise.all([
        PushNotifications.addListener("registration", (token) => {
          void registerNativePush(platform, token.value, sealKey ?? undefined, level).catch(() => {});
        }),
        PushNotifications.addListener("pushNotificationActionPerformed", (action) => {
          const path = appPath((action.notification.data as Record<string, unknown> | undefined)?.url);
          if (path) routerRef.current.push(path);
        }),
        // A tap on an alert the Android app drew itself from a sealed push (MessageNotice.java).
        ...(platform === "android" && hasNativePlugin("ParleyPush", "android")
          ? [
              (await pushPlugin()).plugin.addListener("open", (data) => {
                const path = appPath(data.url);
                if (path) routerRef.current.push(path);
              }),
            ]
          : []),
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
