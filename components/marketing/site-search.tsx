"use client";

import { useCallback, useEffect, useMemo } from "react";
import { Command } from "cmdk";
import * as Dialog from "@radix-ui/react-dialog";
import { CornerDownLeft, Search } from "lucide-react";
import { at, searchEntries, type SearchEntry } from "./content";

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

// Moves to a section on this page, or to another page. The dialog closes first, so the focus goes back to the
// page before it scrolls.
function goTo(href: string, close: () => void) {
  close();
  requestAnimationFrame(() => {
    if (href.startsWith("#")) {
      const target = document.getElementById(href.slice(1));
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      history.replaceState(null, "", href);
    } else {
      window.location.assign(href);
    }
  });
}

export function SiteSearch({ open, onOpenChange, base = "" }: { open: boolean; onOpenChange: (open: boolean) => void; base?: string }) {
  const entries = useMemo(() => searchEntries().map((entry) => ({ ...entry, href: at(base, entry.href) })), [base]);
  const groups = useMemo(() => {
    const map = new Map<string, SearchEntry[]>();
    for (const entry of entries) {
      const list = map.get(entry.group) ?? [];
      list.push(entry);
      map.set(entry.group, list);
    }
    return [...map.entries()];
  }, [entries]);
  const close = useCallback(() => onOpenChange(false), [onOpenChange]);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-[rgb(255_255_255/0.6)] backdrop-blur-[3px] data-[state=closed]:animate-[fade-out_160ms_ease-in] data-[state=open]:animate-[fade-in_200ms_ease-out]" />
        <Dialog.Content className="glass-strong fixed top-[10vh] left-1/2 z-[61] flex max-h-[76vh] w-[min(640px,calc(100vw-24px))] -translate-x-1/2 flex-col overflow-hidden rounded-3xl focus:outline-none">
          <Dialog.Title className="sr-only">Search this page</Dialog.Title>
          <Dialog.Description className="sr-only">
            Type a feature or a question. Use the arrow keys to move and Enter to open it.
          </Dialog.Description>
          <Command label="Search this page" loop className="flex min-h-0 flex-1 flex-col">
            <div className="flex items-center gap-3 border-b border-[var(--glass-line)] px-5">
              <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden />
              <Command.Input
                autoFocus
                placeholder="Search features and questions"
                className="h-14 w-full bg-transparent text-[16px] outline-none placeholder:text-muted-foreground"
              />
              <kbd className="hidden rounded-md border border-[var(--glass-line)] px-1.5 py-0.5 text-[12px] text-muted-foreground sm:inline">Esc</kbd>
            </div>
            <Command.List className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
              <Command.Empty className="px-3 py-8 text-center text-[15px] text-muted-foreground">
                Nothing matches. Try “calls”, “privacy” or “ZIP”.
              </Command.Empty>
              {groups.map(([name, items]) => (
                <Command.Group
                  key={name}
                  heading={name}
                  className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:text-[13px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground"
                >
                  {items.map((entry) => (
                    <Command.Item
                      key={`${entry.group}-${entry.label}`}
                      value={`${entry.label} ${entry.keywords ?? ""}`}
                      onSelect={() => goTo(entry.href, close)}
                      className="group flex cursor-pointer items-center justify-between gap-4 rounded-2xl px-3 py-2.5 text-[15px] data-[selected=true]:bg-[var(--muted)]"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{entry.label}</span>
                        {entry.keywords ? <span className="mt-0.5 block truncate text-[13px] text-muted-foreground">{entry.keywords}</span> : null}
                      </span>
                      <CornerDownLeft className="size-4 shrink-0 text-muted-foreground opacity-0 group-data-[selected=true]:opacity-100" aria-hidden />
                    </Command.Item>
                  ))}
                </Command.Group>
              ))}
            </Command.List>
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
