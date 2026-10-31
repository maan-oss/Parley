"use client";

import { createContext, useContext } from "react";
import type { ChannelInfo } from "@/lib/channel";

// The Channels screens share one way to open the Create channel sheet. The frame (channel-frame.tsx) owns the sheet, and the
// list and the empty state, which sit in different places on the page, both call it from here.
export const ChannelsContext = createContext<{ openCreate: () => void }>({ openCreate: () => {} });

export function useOpenCreate(): () => void {
  return useContext(ChannelsContext).openCreate;
}

// What the list last knew of each channel (its name, colour and followers), so a channel being opened can draw its header
// at once, while its feed loads.
const peeks = new Map<string, ChannelInfo>();

export function rememberChannels(list: ChannelInfo[]) {
  for (const c of list) peeks.set(c.id, c);
}

export function peekChannel(id: string): ChannelInfo | undefined {
  return peeks.get(id);
}
