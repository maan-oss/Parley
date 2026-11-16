"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

// Parley's own links opened in the Parley app (an invite to a group, a contact's code, a call link, a channel, a community)
// rather than in a browser: Android's App Links and the iPhone's Universal Links hand the app the address
// (android/app/src/main/AndroidManifest.xml, ios/App/App/App.entitlements, app/.well-known), and the app goes to it here,
// whether it was already open or the link started it. Only addresses of this server are followed. In a browser this does
// nothing.

type NativeGlobal = { isNativePlatform?: () => boolean };

// The page an address names, when it is one of Parley's own; null for anything else (another site, a file shared to the app).
function ownPath(url: string): string | null {
  try {
    const u = new URL(url);
    if ((u.protocol !== "https:" && u.protocol !== "http:") || u.host !== window.location.host) return null;
    return `${u.pathname}${u.search}${u.hash}`;
  } catch {
    return null;
  }
}

export function AppLinks() {
  const router = useRouter();
  const routerRef = useRef(router);
  useEffect(() => {
    routerRef.current = router;
  }, [router]);

  useEffect(() => {
    if (!(window as unknown as { Capacitor?: NativeGlobal }).Capacitor?.isNativePlatform?.()) return;
    let cancelled = false;
    let remove: (() => void) | null = null;
    const go = (url: string | undefined) => {
      const path = url ? ownPath(url) : null;
      if (path && path !== window.location.pathname + window.location.search) routerRef.current.push(path);
    };
    void (async () => {
      // Loaded only in the app, so the browser's bundle doesn't change.
      const { App } = await import("@capacitor/app");
      const handle = await App.addListener("appUrlOpen", ({ url }) => go(url));
      if (cancelled) return void handle.remove();
      remove = () => void handle.remove();
      // The link that started the app.
      go((await App.getLaunchUrl().catch(() => undefined))?.url);
    })().catch(() => {});
    return () => {
      cancelled = true;
      remove?.();
    };
  }, []);

  return null;
}
