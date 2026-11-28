"use client";

import { createContext, useContext } from "react";
import type { ChannelInfo } from "@/lib/channel";

// The Channels screens share one way to open the Create channel sheet. The frame (channel-frame.tsx) owns the sheet, and the
// list and the empty state, which sit in different places on the page, both call it from here. Anywhere else (the Channels
// part of Updates, and its … menu) the app's own sheet opens instead (CreateChannelHost, shell.tsx).
export const CREATE_CHANNEL_EVENT = "parley:create-channel";
// `setBare` is how the list says it has nothing in it (nothing followed, nothing to find), so the space beside it shows the
// empty screen on a computer (ChannelIndex, channel-frame.tsx).
export const ChannelsContext = createContext<{ openCreate: () => void; bare: boolean; setBare: (bare: boolean) => void }>({ openCreate: () => window.dispatchEvent(new Event(CREATE_CHANNEL_EVENT)), bare: false, setBare: () => {} });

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
