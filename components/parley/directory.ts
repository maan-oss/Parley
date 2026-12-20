"use client";

// Kept on its own so the chat list's search can use it without bringing the pickers along.
import { useEffect, useState } from "react";
import { findPeople } from "@/app/actions";
import type { User } from "@/lib/types";
import { useApp } from "./provider";

// Search the whole directory by name, username or phone. Results come from the server and are shown only for the current query.
export function useDirectory(query: string) {
  const { state } = useApp();
  const me = state.me.id;
  const trimmed = query.trim();
  const active = trimmed.length >= 2 || trimmed.replace(/\D/g, "").length >= 4;
  const [found, setFound] = useState<{ key: string; results: User[] }>({ key: "", results: [] });
  useEffect(() => {
    if (!active) return;
    let alive = true;
    const timer = window.setTimeout(() => {
      // A search that can't reach the server finds nobody, rather than leaving the list waiting. A sealed profile shows as this
      // browser can open it (lib/e2e/profile.ts): people who sent it their key show their photo, anyone else their initials.
      void findPeople(trimmed)
        .then((list) => (list.some((u) => u.sealed) ? import("@/lib/e2e/profile").then((m) => m.openUsers(list, me)) : list))
        .then(
          (list) => {
            if (alive) setFound({ key: trimmed, results: list });
          },
          () => {
            if (alive) setFound({ key: trimmed, results: [] });
          },
        );
    }, 220);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [active, trimmed, me]);
  const current = active && found.key === trimmed;
  return { results: current ? found.results : [], searching: active && !current };
}

