"use client";

import { createContext, useContext } from "react";

// The Channels screens share one way to open the Create channel sheet. The frame (channel-frame.tsx) owns the sheet, and the
// list and the empty state, which sit in different places on the page, both call it from here.
export const ChannelsContext = createContext<{ openCreate: () => void }>({ openCreate: () => {} });

export function useOpenCreate(): () => void {
  return useContext(ChannelsContext).openCreate;
}
