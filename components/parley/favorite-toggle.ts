"use client";

import { MAX_FAVORITES, isFavorite, withFavorite } from "@/lib/favorites";
import type { Chat } from "@/lib/types";
import { useApp } from "./provider";
import { useI18n } from "./i18n";

// Favourites: adding a chat from its menu or its info screen. Edit favourites is favorites.tsx; the rules are in lib/favorites.ts.

// Adds a chat to the favourites or takes it out, and says so.
export function useToggleFavorite() {
  const { state, act, toast } = useApp();
  const { t } = useI18n();
  return (chat: Chat) => {
    const on = !isFavorite(state, chat);
    if (on && state.favorites.length >= MAX_FAVORITES) return toast(t("chats.favorites.full", { max: MAX_FAVORITES }));
    act({ type: "favorites", ids: withFavorite(state, chat, on) });
    toast(on ? t("chats.favorites.added", { name: chat.name }) : t("chats.favorites.removed", { name: chat.name }));
  };
}
