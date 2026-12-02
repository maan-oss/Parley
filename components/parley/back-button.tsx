"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { anyLayerOpen, closeTopLayer } from "./ui";
import { hasNativePlugin, inPhoneApp } from "@/lib/native/plugin";

// The tabs a phone's tab bar holds: back on one of them leaves Parley (from Chats) or goes to Chats (from the others), as
// WhatsApp's back does, rather than walking back through every tab that was opened.
const ROOTS = new Set(["/chats", "/updates", "/people", "/calls", "/settings"]);

type NavigateEventLike = Event & { navigationType?: string; cancelable: boolean; userInitiated?: boolean; destination?: { index?: number } };
type NavigationLike = EventTarget & { currentEntry?: { index?: number } | null };

// Back on a phone, as a phone's own apps take it: first it closes what is on top (a sheet, a menu, a card, the emoji panel or
// the + menu, a held message), one at a time, the way the back button puts the keys away before it leaves a screen; only
// then does it go back a screen.
// - The app on Android: its back button (the arrow at the foot of the screen, or the swipe in from an edge) is Parley's to
//   take. With nothing on top it goes back a screen; on a tab it goes to Chats, and on Chats it puts Parley away, as
//   WhatsApp does, rather than closing it.
// - A browser on a phone (Chrome on Android): where the browser lets a page hold a back (the navigation API's cancelable
//   traversal), the back closes what is on top instead of leaving the screen. Where it doesn't, the screen goes back and
//   what was over it goes with it at once (composer.tsx, for the emoji panel and the + menu).
export function BackButton() {
  const router = useRouter();
  const routerRef = useRef(router);
  useEffect(() => {
    routerRef.current = router;
  }, [router]);

  useEffect(() => {
    const nav = (window as unknown as { navigation?: NavigationLike }).navigation;
    if (!nav?.addEventListener || inPhoneApp()) return;
    const onNavigate = (event: Event) => {
      const e = event as NavigateEventLike;
      // Only the browser's own back (its button or gesture): Parley's back arrows and a sheet closing step back from script.
      if (e.navigationType !== "traverse" || !e.userInitiated || !e.cancelable || !anyLayerOpen()) return;
      // A computer's back button goes back, as a browser's does; and forward is never held.
      if (!matchMedia("(pointer: coarse)").matches) return;
      const from = nav.currentEntry?.index;
      const to = e.destination?.index;
      if (typeof from === "number" && typeof to === "number" && to > from) return;
      e.preventDefault();
      closeTopLayer();
    };
    nav.addEventListener("navigate", onNavigate);
    return () => nav.removeEventListener("navigate", onNavigate);
  }, []);

  useEffect(() => {
    if (!hasNativePlugin("App", "android")) return;
    let cancelled = false;
    let remove: (() => void) | null = null;
    void (async () => {
      // Loaded only in the app, so the browser's bundle doesn't change.
      const { App } = await import("@capacitor/app");
      const handle = await App.addListener("backButton", ({ canGoBack }) => {
        if (closeTopLayer()) return;
        const path = window.location.pathname;
        if (ROOTS.has(path)) {
          if (path === "/chats") void App.minimizeApp();
          else routerRef.current.replace("/chats");
          return;
        }
        if (canGoBack) window.history.back();
        else routerRef.current.replace("/chats");
      });
      if (cancelled) return void handle.remove();
      remove = () => void handle.remove();
    })().catch(() => {});
    return () => {
      cancelled = true;
      remove?.();
    };
  }, []);

  return null;
}
