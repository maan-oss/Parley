"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import * as motion from "motion/react-m";
import { Archive, Bell, BellOff, Eye, EllipsisVertical, Heart, HeartOff, Trash2, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { MAX_FAVORITES, canFavorite, isFavorite, withFavorite } from "@/lib/favorites";
import { isMuted } from "@/lib/mute";
import type { Chat } from "@/lib/types";
import { useI18n } from "./i18n";
import { useApp } from "./provider";
import { ActionMenu, IconButton, spring, type MenuItem } from "./ui";

// How many select bars are up on a phone. The tab bar steps aside while one is (shell.tsx).
let barsUp = 0;
const barListeners = new Set<() => void>();
function changeBars(by: number) {
  barsUp += by;
  barListeners.forEach((l) => l());
}
function subscribeBars(listener: () => void) {
  barListeners.add(listener);
  return () => {
    barListeners.delete(listener);
  };
}
export function useSelectBarUp(): boolean {
  return useSyncExternalStore(subscribeBars, () => barsUp > 0, () => false);
}

interface SelectProps {
  chats: Chat[];
  onExit: () => void;
  onDelete: () => void;
}

interface SelectAction {
  key: string;
  label: string;
  icon: LucideIcon;
  run: () => void;
  disabled: boolean;
  danger?: boolean;
}

// The actions on the picked chats. Each applies to every chat picked; Delete is asked for by the list (it owns the
// confirmation sheet), and goes through the same removal a chat's own menu uses.
function useSelectActions({ chats, onExit, onDelete }: SelectProps): SelectAction[] {
  const { state, act, toast } = useApp();
  const { t } = useI18n();
  const none = chats.length === 0;
  const unread = chats.filter((c) => c.unread > 0);
  const toArchive = chats.filter((c) => !c.locked && !c.archived);
  const favouritable = chats.filter((c) => canFavorite(state, c));
  const allFavourite = favouritable.length > 0 && favouritable.every((c) => isFavorite(state, c));
  const toMute = chats.filter((c) => !isMuted(c));
  const muteNow = toMute.length > 0;
  // Every selected chat is already muted, so the bar offers to unmute them; with nothing selected it offers mute (disabled).
  const allMuted = chats.length > 0 && toMute.length === 0;

  const read = () => {
    if (!unread.length) return;
    unread.forEach((c) => act({ type: "read", chatId: c.id }));
    toast(t("chats.select.marked", { count: unread.length }));
  };
  const archive = () => {
    toArchive.forEach((c) => act({ type: "chat", chatId: c.id, patch: { archived: true } }));
    if (toArchive.length) toast(t("chats.select.archived", { count: toArchive.length }));
    onExit();
  };
  // Favourites add to the end of the person's list, or come out of it, as a single chat's menu does. Full, it stops and says so.
  const favourite = () => {
    const on = !allFavourite;
    let ids = state.favorites;
    let changed = 0;
    for (const c of favouritable) {
      if (isFavorite({ me: state.me, favorites: ids }, c) === on) continue;
      if (on && ids.length >= MAX_FAVORITES) {
        toast(t("chats.favorites.full", { max: MAX_FAVORITES }));
        break;
      }
      ids = withFavorite({ me: state.me, favorites: ids }, c, on);
      changed += 1;
    }
    if (changed) {
      act({ type: "favorites", ids });
      toast(t(on ? "chats.select.favourited" : "chats.select.unfavourited", { count: changed }));
    }
  };
  // Muting from the bar is for good (until unmuted); a timed mute is set on one chat from its own menu.
  const mute = () => {
    if (muteNow) {
      toMute.forEach((c) => act({ type: "chat", chatId: c.id, patch: { mutedUntil: "always" } }));
      toast(t("chats.select.muted", { count: toMute.length }));
    } else {
      chats.forEach((c) => act({ type: "chat", chatId: c.id, patch: { mutedUntil: 0 } }));
      toast(t("chats.select.unmuted", { count: chats.length }));
    }
  };

  return [
    { key: "read", label: t("chats.select.read"), icon: Eye, run: read, disabled: none || !unread.length },
    { key: "archive", label: t("chats.select.archive"), icon: Archive, run: archive, disabled: none || !toArchive.length },
    {
      key: "favourite",
      label: allFavourite ? t("chats.select.unfavourite") : t("chats.select.favourite"),
      icon: allFavourite ? HeartOff : Heart,
      run: favourite,
      disabled: none || !favouritable.length,
    },
    { key: "mute", label: allMuted ? t("chats.select.unmute") : t("chats.select.mute"), icon: allMuted ? Bell : BellOff, run: mute, disabled: none },
    { key: "delete", label: t("chats.select.delete"), icon: Trash2, run: onDelete, disabled: none, danger: true },
  ];
}

// Phone: the bar takes the foot of the screen, where the tab bar sits. The tab bar drops out as this one rises (shell.tsx).
export function SelectBar(props: SelectProps) {
  const { t } = useI18n();
  const items = useSelectActions(props);

  useEffect(() => {
    document.body.setAttribute("data-select-bar", "");
    changeBars(1);
    return () => {
      document.body.removeAttribute("data-select-bar");
      changeBars(-1);
    };
  }, []);

  return (
    <motion.div
      role="toolbar"
      aria-label={t("chats.select.bar")}
      initial={{ opacity: 0, y: 96 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 96 }}
      transition={spring}
      className="glass-strong absolute inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+10px)] z-30 mx-auto grid max-w-[400px] grid-cols-5 gap-0.5 rounded-[28px] p-1.5 shadow-[0_18px_44px_-18px_rgb(0_0_0/0.5)]"
    >
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          disabled={item.disabled}
          onClick={item.run}
          className={cn(
            "hit-area relative flex min-w-0 flex-col items-center justify-center gap-1 rounded-[20px] px-1 py-2 text-[11px] leading-tight font-medium transition-colors duration-150 hover:bg-foreground/[0.06] disabled:pointer-events-none disabled:opacity-40",
            item.danger ? "text-(--danger)" : "text-foreground",
          )}
        >
          <item.icon size={19} strokeWidth={1.8} aria-hidden />
          <span className="line-clamp-2 max-w-full text-center [overflow-wrap:anywhere]">{item.label}</span>
        </button>
      ))}
    </motion.div>
  );
}

// Desktop: the actions sit in the list's header beside the count, as WhatsApp's selection does. Archive, Mute and Delete show;
// Mark as read and Favourite sit in the More menu, so the count keeps its room. Nothing is at the foot.
export function SelectHeaderActions(props: SelectProps) {
  const { t, dir } = useI18n();
  const items = useSelectActions(props);
  const [more, setMore] = useState<{ x: number; y: number } | null>(null);
  const find = (key: string) => items.find((item) => item.key === key)!;
  const shown = ["archive", "mute", "delete"].map(find);
  const menu: MenuItem[] = ["read", "favourite"].map((key) => {
    const item = find(key);
    return { key, label: item.label, icon: item.icon, onSelect: item.run };
  });
  return (
    <div className="flex shrink-0 items-center gap-0.5">
      {shown.map((item) => (
        <IconButton
          key={item.key}
          label={item.label}
          icon={item.icon}
          size="sm"
          tone="ghost"
          tip="bottom"
          disabled={item.disabled}
          onClick={item.run}
          className={item.danger ? "!text-(--danger)" : undefined}
        />
      ))}
      <IconButton
        label={t("common.more")}
        icon={EllipsisVertical}
        size="sm"
        tone="ghost"
        tip="bottom"
        aria-haspopup="menu"
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          // The menu opens under the button, towards the middle of the screen.
          setMore({ x: dir === "rtl" ? r.left : r.right - 264, y: r.bottom + 6 });
        }}
      />
      <ActionMenu open={!!more} onClose={() => setMore(null)} items={menu} anchor={more} />
    </div>
  );
}
