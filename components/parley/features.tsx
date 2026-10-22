"use client";

import { createContext, useContext, type ReactNode } from "react";

// What this server can do that depends on how it was set up, told to the app once with the page (app/(app)/layout.tsx),
// so a screen leaves out what can't work here instead of explaining it. GIFs: searching GIPHY needs GIPHY_API_KEY.
export interface Features {
  gifs: boolean;
}

const FeaturesCtx = createContext<Features>({ gifs: false });

export function FeaturesProvider({ value, children }: { value: Features; children: ReactNode }) {
  return <FeaturesCtx.Provider value={value}>{children}</FeaturesCtx.Provider>;
}

export function useFeatures(): Features {
  return useContext(FeaturesCtx);
}
