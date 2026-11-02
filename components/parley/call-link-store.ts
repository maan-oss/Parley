"use client";

import { useSyncExternalStore } from "react";
import { t, type Lang } from "@/lib/i18n";
import { spaced } from "@/lib/account-space";

// This browser's own copies of call links, by link id. The server keeps only a hash of each link, so it
// can't show one again: the browser that made a link, or opened it, is the one that can share it later.
// Browser storage can be blocked or cleared, so every read and write is guarded and nothing depends on it.

const STORE = "parley:call-links";
const CHANGED = "parley:call-links-changed";
const KEEP = 60;

function read(): Record<string, string> {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(spaced(STORE)) ?? "{}");
    return value && typeof value === "object" ? (value as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function linkUrl(token: string) {
  return `${window.location.origin}/call-link/${token}`;
}

export function rememberLink(linkId: string, url: string) {
  try {
    const all = read();
    delete all[linkId];
    all[linkId] = url;
    const keys = Object.keys(all);
    for (const k of keys.slice(0, Math.max(0, keys.length - KEEP))) delete all[k];
    window.localStorage.setItem(spaced(STORE), JSON.stringify(all));
  } catch {
    // Storage is off in this browser. The link can still be copied while it's on screen.
  }
  window.dispatchEvent(new Event(CHANGED));
}

function subscribe(cb: () => void) {
  window.addEventListener(CHANGED, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(CHANGED, cb);
    window.removeEventListener("storage", cb);
  };
}

// The link for this id, if this browser has it. Only links to this Parley count.
export function readKnownLink(linkId: string | null): string | null {
  if (!linkId || typeof window === "undefined") return null;
  const url = read()[linkId];
  return typeof url === "string" && url.startsWith(`${window.location.origin}/call-link/`) ? url : null;
}

export function useKnownLink(linkId: string | null): string | null {
  return useSyncExternalStore(subscribe, () => readKnownLink(linkId), () => null);
}

export function useCanShare() {
  return useSyncExternalStore(
    () => () => {},
    () => typeof navigator !== "undefined" && typeof navigator.share === "function",
    () => false,
  );
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Clipboard access needs HTTPS and focus. Fall back to a selected field.
  }
  try {
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    const ok = document.execCommand("copy");
    field.remove();
    return ok;
  } catch {
    return false;
  }
}

// Opens the system share sheet, with its words in the person's language. Resolves false when the person
// closes it or sharing isn't there.
export async function shareLink(url: string, media: "voice" | "video", lang: Lang): Promise<boolean> {
  try {
    await navigator.share({ title: t(lang, "calls.link.shareTitle"), text: t(lang, media === "video" ? "calls.link.shareVideo" : "calls.link.shareVoice"), url });
    return true;
  } catch {
    return false;
  }
}
