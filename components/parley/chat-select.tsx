"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Archive, Ban, Bell, BellOff, EllipsisVertical, Eye, EyeOff, FolderPlus, Heart, HeartOff, ListChecks, Lock, Pin, PinOff, SquarePlus, Trash2, UserRound, type LucideIcon } from "lucide-react";
import { chatLockStatus, lockChat } from "@/app/actions";
import { MAX_FAVORITES, canFavorite, isFavorite, withFavorite } from "@/lib/favorites";
import { isMuted } from "@/lib/mute";
import type { Chat } from "@/lib/types";
import { useI18n } from "./i18n";
import { useApp } from "./provider";
import { PinSheet } from "./chat-controls";
import { ActionMenu, IconButton, type MenuItem } from "./ui";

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

// The actions in the list's header, beside the count, on a phone as on a computer, as WhatsApp's selection does: Pin, Delete,
// Mute and Archive as icons, the rest in the More menu. Nothing is at the foot, so the tab bar stays where it is.
export interface SelectExtras {
  // Pins the picked chats (or unpins them when every one is pinned), through the list's pin limit (pin-limit.tsx).
  onPin: (chats: Chat[]) => void;
  onSelectAll: () => void;
  // One chat picked: the list's own sheets and actions for it.
  onFolder: (chat: Chat) => void;
  onShortcut: (chat: Chat) => void;
  onConfirm: (ask: { title: string; body: string; label: string; danger?: boolean; run: () => void }) => void;
  allPicked: boolean;
}

export function SelectHeaderActions(props: SelectProps & SelectExtras) {
  const { chats, onExit, onPin, onSelectAll, onFolder, onShortcut, onConfirm, allPicked } = props;
  const { t, dir, errorText } = useI18n();
  const { state, act, toast, sync } = useApp();
  const router = useRouter();
  const items = useSelectActions(props);
  const [more, setMore] = useState<{ x: number; y: number } | null>(null);
  const [pinFor, setPinFor] = useState<Chat[] | null>(null);
  const find = (key: string) => items.find((item) => item.key === key)!;
  const none = chats.length === 0;
  const pinnable = chats.filter((c) => !c.locked && !c.exited);
  const allPinned = pinnable.length > 0 && pinnable.every((c) => c.pinned);
  const one = chats.length === 1 ? chats[0] : null;
  const partner = one && one.kind === "direct" ? state.users[one.memberIds.find((id) => id !== state.me.id) ?? ""] : undefined;
  const blocked = !!partner && state.blocked.includes(partner.id);
  const toLock = chats.filter((c) => !c.locked && !c.exited);
  const unread = chats.filter((c) => c.unread > 0);

  // Locking needs the PIN set once; after that the picked chats lock straight away and go behind Locked chats.
  const lockAll = async (list: Chat[], pin?: string) => {
    let done = 0;
    for (const c of list) {
      const res = await lockChat(c.id, done === 0 ? pin : undefined);
      if (!res.ok) {
        toast(errorText(res));
        break;
      }
      done += 1;
    }
    if (done) {
      await sync();
      toast(t("info.lock.done"));
      onExit();
    }
    return done;
  };
  const lock = async () => {
    const list = toLock;
    if (!list.length) return;
    const status = await chatLockStatus();
    if (!status.hasPin) return setPinFor(list);
    await lockAll(list);
  };

  const shown: SelectAction[] = [
    { key: "pin", label: allPinned ? t("chats.swipe.unpin") : t("chats.swipe.pin"), icon: allPinned ? PinOff : Pin, run: () => onPin(pinnable), disabled: none || !pinnable.length },
    find("delete"),
    find("mute"),
    find("archive"),
  ];
  const favourite = find("favourite");
  const menu: MenuItem[] = [
    ...(one ? [{ key: "shortcut", label: state.shortcuts.includes(one.id) ? t("chats.shortcut.remove") : t("chats.shortcut.add"), icon: SquarePlus, onSelect: () => onShortcut(one) }] : []),
    ...(one && partner ? [{ key: "contact", label: t("info.contactInfo"), icon: UserRound, onSelect: () => router.push(`/chats/${one.id}/info`) }] : []),
    unread.length
      ? { key: "read", label: t("chats.row.markRead"), icon: Eye, onSelect: () => { unread.forEach((c) => act({ type: "read", chatId: c.id })); onExit(); } }
      : { key: "unread", label: t("chats.row.markUnread"), icon: EyeOff, onSelect: () => { chats.forEach((c) => act({ type: "chat", chatId: c.id, patch: { unread: 1 } })); onExit(); } },
    ...(allPicked ? [] : [{ key: "all", label: t("settings.manage.selectAll"), icon: ListChecks, onSelect: onSelectAll }]),
    ...(toLock.length ? [{ key: "lock", label: t("info.lock.lockAction"), icon: Lock, onSelect: () => void lock() }] : []),
    ...(favourite.disabled ? [] : [{ key: "favourite", label: favourite.icon === HeartOff ? t("chats.favorites.remove") : t("chats.favorites.add"), icon: favourite.icon, onSelect: favourite.run }]),
    ...(one && !one.locked && !one.exited ? [{ key: "folder", label: t("chats.folders.addTo"), icon: FolderPlus, onSelect: () => onFolder(one) }] : []),
    ...(partner && !blocked
      ? [{
          key: "block",
          label: t("info.block.action"),
          icon: Ban,
          danger: true,
          divider: true,
          onSelect: () =>
            onConfirm({ title: t("info.block.title", { name: partner.name }), body: t("info.block.body"), label: t("info.block.action"), danger: true, run: () => { act({ type: "block", userId: partner.id, value: true }); onExit(); } }),
        }]
      : []),
  ];
  return (
    <div role="toolbar" aria-label={t("chats.select.bar")} className="flex shrink-0 items-center gap-0.5">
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
        />
      ))}
      <IconButton
        label={t("common.more")}
        icon={EllipsisVertical}
        size="sm"
        tone="ghost"
        tip="bottom"
        disabled={none}
        aria-haspopup="menu"
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          // The menu opens under the button, towards the middle of the screen.
          setMore({ x: dir === "rtl" ? r.left : r.right - 264, y: r.bottom + 6 });
        }}
      />
      <ActionMenu open={!!more} onClose={() => setMore(null)} items={menu} anchor={more} />
      <PinSheet
        open={!!pinFor}
        onClose={() => setPinFor(null)}
        title={t("info.lock.createTitle")}
        steps={[
          { key: "pin", title: t("info.lock.choose") },
          { key: "again", title: t("info.lock.again"), confirms: "pin" },
        ]}
        submitLabel={t("info.lock.lockAction")}
        onSubmit={async ({ pin }) => {
          const list = pinFor ?? [];
          const res = await lockChat(list[0].id, pin);
          if (!res.ok) return res;
          if (list.length > 1) await lockAll(list.slice(1));
          else {
            await sync();
            toast(t("info.lock.done"));
            onExit();
          }
          return res;
        }}
      />
    </div>
  );
}
