"use client";

import type { MouseEvent } from "react";
import { isMapLink } from "@/lib/map-link";
import { openPage } from "./page-pane";

// Every web link that leads out of Parley opens in the Parley browser first (link-browser.tsx): Parley's safe view of the page,
// with the link checked, and "Open in browser" behind the ⋯ menu, checked again before it goes. One click handler on the page
// catches such a link wherever it is drawn (a message's words, a link preview, a channel post, a business's website). A map keeps
// its app, a calendar link goes straight to the calendar, and a press with a modifier key (a new tab, on purpose) is left alone.

// Whether a link leads out of Parley: a web address that isn't one of Parley's own pages, and isn't a map.
export function leavesParley(href: string): boolean {
  try {
    const url = new URL(href, window.location.href);
    return (url.protocol === "https:" || url.protocol === "http:") && url.origin !== window.location.origin && !isMapLink(url);
  } catch {
    return false;
  }
}

// Opens a link in the Parley browser. False when no screen is up to hold it (the caller follows it itself).
export function openLink(href: string): boolean {
  if (!leavesParley(href)) return false;
  return openPage(new URL(href, window.location.href).href);
}

// For a link's own onClick, where one is drawn by hand. A link something else already took (defaultPrevented) is left alone.
export function guardLink(e: MouseEvent<HTMLAnchorElement>, href: string): void {
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (!openLink(href)) return;
  e.preventDefault();
  e.stopPropagation();
}

function linkOf(target: EventTarget | null): string | null {
  const a = target instanceof Element ? target.closest<HTMLAnchorElement>("a[href]") : null;
  if (!a || a.hasAttribute("download") || a.closest("[data-calendar-google], [data-direct-link], [data-link-browser]")) return null;
  return leavesParley(a.href) ? a.href : null;
}

let installed = false;

// Called once by the app.
export function installLinkCatcher(): void {
  if (installed || typeof document === "undefined") return;
  installed = true;
  document.addEventListener(
    "click",
    (e) => {
      // Only a person's own click: a link Parley follows itself (followLink, after "Open in browser") goes where it says.
      if (!e.isTrusted || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const href = linkOf(e.target);
      if (!href || !openLink(href)) return;
      e.preventDefault();
    },
    true,
  );
}
