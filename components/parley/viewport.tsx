"use client";

import { createContext, useContext, type ReactNode } from "react";
import { DEFAULT_ROWS, type ServerHint } from "@/lib/viewport";

// What the server drew the page for (lib/viewport.ts). The hooks read it while the page is first drawn and while it is
// hydrated, so the first draw and the first client render agree and nothing moves at load.
const Hint = createContext<ServerHint>({ width: 1280, reduceMotion: false, apple: false, rows: DEFAULT_ROWS });

export function ViewportHint({ hint, children }: { hint: ServerHint; children: ReactNode }) {
  return <Hint.Provider value={hint}>{children}</Hint.Provider>;
}

export function useServerHint() {
  return useContext(Hint);
}
