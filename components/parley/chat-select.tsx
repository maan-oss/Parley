"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Archive, ArchiveRestore, Ban, Bell, BellOff, Ellipsis, Eye, EyeOff, FolderPlus, Heart, HeartOff, ListChecks, Lock, Pin, PinOff, SquarePlus, Tags, Trash2, UserRound, X } from "lucide-react";
import { chatLockStatus, lockChat } from "@/app/actions";
import { MAX_FAVORITES, canFavorite, isFavorite, withFavorite } from "@/lib/favorites";
import { isMuted } from "@/lib/mute";
import type { Chat } from "@/lib/types";
import { useI18n } from "./i18n";
import { useApp } from "./provider";
import { PinSheet } from "./chat-controls";
import { SelectFoot, type SelectKey } from "./select-foot";
import { ActionMenu, IconButton, type MenuItem } from "./ui";

interface SelectProps {
  chats: Chat[];
  onExit: () => void;
  onDelete: () => void;
  // Pins the picked chats (or unpins them when every one is pinned), through the list's pin limit (pin-limit.tsx).
  onPin: (chats: Chat[]) => void;
  // One chat's mute asks for how long (the list's own sheet).
  onMute: (chat: Chat) => void;
}

// The bar at the foot, in the tab bar's place: Pin, Mute, Read, Archive and Delete, each for every chat picked. Delete is asked
// for by the list (it owns the confirmation sheet), and goes through the same removal a chat's own menu uses.
export function ChatSelectFoot({ chats, onExit, onDelete, onPin, onMute }: SelectProps) {
  const { act, toast } = useApp();
  const { t } = useI18n();
  const none = chats.length === 0;
  const unread = chats.filter((c) => c.unread > 0);
  const pinnable = chats.filter((c) => !c.locked && !c.exited);
  const unpin = pinnable.length > 0 && pinnable.every((c) => c.pinned);
  const archivable = chats.filter((c) => !c.locked);
  // Every one is archived already: the key puts them back.
  const restore = archivable.length > 0 && archivable.every((c) => c.archived);
  const allMuted = chats.length > 0 && chats.every((c) => isMuted(c));
  const read = () => {
    if (unread.length) unread.forEach((c) => act({ type: "read", chatId: c.id }));
    else chats.forEach((c) => act({ type: "chat", chatId: c.id, patch: { unread: 1 } }));
    onExit();
  };
  const archive = () => {
    const change = archivable.filter((c) => c.archived === restore);
    change.forEach((c) => act({ type: "chat", chatId: c.id, patch: { archived: !restore } }));
    if (change.length && !restore) toast(t("chats.select.archived", { count: change.length }));
    onExit();
  };
  const mute = () => {
    if (chats.length === 1) return onMute(chats[0]);
    const change = allMuted ? chats : chats.filter((c) => !isMuted(c));
    change.forEach((c) => act({ type: "chat", chatId: c.id, patch: { mutedUntil: allMuted ? 0 : "always" } }));
    toast(t(allMuted ? "chats.select.unmuted" : "chats.select.muted", { count: change.length }));
    onExit();
  };
  const toRead = none || unread.length > 0;
  const keys: SelectKey[] = [
    { key: "pin", label: unpin ? t("chats.swipe.unpin") : t("chats.swipe.pin"), icon: unpin ? PinOff : Pin, run: () => onPin(pinnable), disabled: !pinnable.length },
    { key: "mute", label: allMuted ? t("chats.swipe.unmute") : t("chats.swipe.mute"), icon: allMuted ? Bell : BellOff, run: mute, disabled: none },
    { key: "read", label: toRead ? t("chats.swipe.read") : t("chats.swipe.unread"), icon: toRead ? Eye : EyeOff, run: read, disabled: none },
    { key: "archive", label: restore ? t("chats.swipe.restore") : t("chats.swipe.archive"), icon: restore ? ArchiveRestore : Archive, run: archive, disabled: !archivable.length },
    { key: "delete", label: t("common.delete"), icon: Trash2, run: onDelete, disabled: none, danger: true },
  ];
  return <SelectFoot keys={keys} label={t("chats.select.bar")} />;
}

// Everything else, behind ⋯ at the top.
interface MoreProps {
  chats: Chat[];
  onExit: () => void;
  onSelectAll: () => void;
  onSelectNone: () => void;
  // One chat picked: the list's own sheets and actions for it.
  onFolder: (chat: Chat) => void;
  onShortcut: (chat: Chat) => void;
  onLabels?: (chat: Chat) => void;
  onConfirm: (ask: { title: string; body: string; label: string; danger?: boolean; run: () => void }) => void;
  allPicked: boolean;
}

export function ChatSelectMore({ chats, onExit, onSelectAll, onSelectNone, onFolder, onShortcut, onLabels, onConfirm, allPicked }: MoreProps) {
  const { t, dir, errorText } = useI18n();
  const { state, act, toast, sync } = useApp();
  const router = useRouter();
  const [more, setMore] = useState<{ x: number; y: number } | null>(null);
  const [pinFor, setPinFor] = useState<Chat[] | null>(null);
  const one = chats.length === 1 ? chats[0] : null;
  const partner = one && one.kind === "direct" ? state.users[one.memberIds.find((id) => id !== state.me.id) ?? ""] : undefined;
  const blocked = !!partner && state.blocked.includes(partner.id);
  const toLock = chats.filter((c) => !c.locked && !c.exited);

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

  const favouritable = chats.filter((c) => canFavorite(state, c));
  const allFavourite = favouritable.length > 0 && favouritable.every((c) => isFavorite(state, c));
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
  const menu: MenuItem[] = [
    ...(one ? [{ key: "shortcut", label: state.shortcuts.includes(one.id) ? t("chats.shortcut.remove") : t("chats.shortcut.add"), icon: SquarePlus, onSelect: () => onShortcut(one) }] : []),
    ...(one && partner ? [{ key: "contact", label: t("info.contactInfo"), icon: UserRound, onSelect: () => router.push(`/chats/${one.id}/info`) }] : []),
    ...(allPicked ? [] : [{ key: "all", label: t("settings.manage.selectAll"), icon: ListChecks, onSelect: onSelectAll }]),
    ...(chats.length ? [{ key: "none", label: t("settings.manage.selectNone"), icon: X, onSelect: onSelectNone }] : []),
    ...(toLock.length ? [{ key: "lock", label: t("info.lock.lockAction"), icon: Lock, onSelect: () => void lock() }] : []),
    ...(favouritable.length ? [{ key: "favourite", label: allFavourite ? t("chats.favorites.remove") : t("chats.favorites.add"), icon: allFavourite ? HeartOff : Heart, onSelect: () => (favourite(), onExit()) }] : []),
    ...(one && !one.locked && !one.exited ? [{ key: "folder", label: t("chats.folders.addTo"), icon: FolderPlus, onSelect: () => onFolder(one) }] : []),
    ...(one && onLabels && !one.locked && !one.exited ? [{ key: "labels", label: t("chats.labels.menu"), icon: Tags, onSelect: () => onLabels(one) }] : []),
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
    <>
      <IconButton
        label={t("common.more")}
        icon={Ellipsis}
        tone="bar"
        tip="bottom"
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
          { key: "pin", title: t("info.lock.choose"), digits: 6 },
          { key: "again", title: t("info.lock.again"), confirms: "pin", digits: 6 },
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
    </>
  );
}
