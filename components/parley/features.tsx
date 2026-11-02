"use client";

import { createContext, useContext, type ReactNode } from "react";

// What this server can do that depends on how it was set up, told to the app once with the page (app/(app)/layout.tsx),
// so a screen leaves out what can't work here instead of explaining it. giphy: GIF search through GIPHY, which needs
// PARLEY_GIPHY_KEY (lib/server/giphy.ts). Without it the GIF tab still has the person's own GIFs and Make a GIF.
export interface Features {
  giphy: boolean;
}

const FeaturesCtx = createContext<Features>({ giphy: false });

export function FeaturesProvider({ value, children }: { value: Features; children: ReactNode }) {
  return <FeaturesCtx.Provider value={value}>{children}</FeaturesCtx.Provider>;
}

export function useFeatures(): Features {
  return useContext(FeaturesCtx);
}
