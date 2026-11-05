"use client";

import { useEffect } from "react";

// Kept apart from the search dialog (site-search.tsx), so the header can listen for the shortcut without loading the
// dialog's code, which only arrives when search is first opened.
function isTyping(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

// Ctrl K (⌘K on a Mac) opens and closes the search from anywhere. A slash opens it when nothing is being typed into.
export function useSearchShortcut(toggle: () => void, open: () => void) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === "k") {
        event.preventDefault();
        toggle();
        return;
      }
      if (event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey && !isTyping(event.target)) {
        event.preventDefault();
        open();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle, open]);
}
