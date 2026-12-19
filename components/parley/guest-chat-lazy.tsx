"use client";

import { lazyPart } from "./lazy";

// A guest's chat (guest-chat.tsx) loads only for a guest. Named by the app's layout directly, its code (the whole chat screen
// and what that brings) rode in every page's first load, for everyone.
export const GuestChatLazy = lazyPart(() => import("./guest-chat").then((m) => m.GuestChat));
