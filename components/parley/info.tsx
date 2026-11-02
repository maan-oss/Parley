"use client";

import Link from "next/link";
import { answered } from "@/lib/i18n/errors";
import { useAppRouter } from "./app-nav";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import {
  X, ArrowLeft, AtSign, FolderInput, CalendarClock, Zap, EllipsisVertical, Bell, BellOff, Copy, Download, Eraser, Eye, Flag, Globe, Hand, Image as ImageIcon, ImageDown, Images, Link2, Mic, Lock, LockOpen, LogOut, Phone, Server, Plus, QrCode, RotateCw, Search, Share2, Star, Timer, Trash2, UserCheck, UserX, Wallpaper, Users, FileText, Pencil, SlidersHorizontal, MessageCircle, ShieldCheck, ShieldOff, UserMinus, Languages, UserPlus, Heart, Tag, Tags, BellRing, ChevronDown, Radio, type LucideIcon,
} from "lucide-react";
import { LiveNowSheet, liveNowLine, useLiveSharesIn } from "./live-now";
import { Send } from "./glyphs";
import { ChatMediaSheet, chatMediaSummary } from "./chat-media";
import { MediaFrom, mediaSourceOf } from "./media-gate";
// The camera of a video call, drawn to match the chat header's call keys (call-glyphs.tsx).
import { VideoGlyph as Video } from "./call-glyphs";
import { AddPersonSheet } from "./add-person";
import { shareRecent, type ShareSpan } from "@/lib/e2e/member-share";
import { ChatNotificationsSheet, notifySummary } from "./chat-notify";
import { cleanTag, sealTag, useMemberTags } from "./member-tags";
import { MEMBER_TAG_MAX, groupsInCommon, mayTag } from "@/lib/groups";
import { canFavorite, isFavorite } from "@/lib/favorites";
import { useToggleFavorite } from "./favorite-toggle";
import { nativeName } from "@/lib/meet";
import { cn } from "@/lib/cn";
import { copyToClipboard } from "@/lib/clipboard";
import { isMuted, muteSummary } from "@/lib/mute";
import { addGroupMembers, chatLockStatus, communityDetails, lockChat, openDirect, unlockChat } from "@/app/actions";
import { inviteLinkOf, inviteText, isEncryptedGroup, keyEnvelopeForPeople } from "@/lib/e2e/group";
import { GROUP_DESCRIPTION_MAX, GROUP_NAME_MAX, mayInGroup } from "@/lib/groups";
import type { Chat, Id, Message, State, User } from "@/lib/types";
import { useApp } from "./provider";
import { Avatar, ActionMenu, Button, Empty, Group, IconButton, Row, Segmented, SectionLabel, Sheet, Switch, spring, useNow, type MenuItem, Tick, ConfirmSheet } from "./ui";
import { SafetyNumberSheet } from "./safety-number";
import { ContactSheet, ForwardSheet, PickerSheet, SearchField, WallpaperSheet, disappearingLength, wallpaperName } from "./pickers";
import { bubbleName } from "./theme-bubbles";
import { retrySealedImage } from "./sealed-retry";
import { chatBubble } from "@/lib/bubbles";
import { PhotoViewer, type ViewerItem } from "./viewer";
import { JoinRequestsSheet } from "./join-requests";
import { VoiceNote, mediaItems } from "./messages";
import { rememberServerAnswer, translationTarget } from "./translation";
import { partnerOf } from "./thread";
import { ScheduleSheet } from "./schedule";
import { EditablePhoto, bannerTone } from "./profile-photo";
import { PinSheet, useChatDecisions, useMuteToggle } from "./chat-controls";
import { AddToFolderSheet } from "./folders";
import { LabelChatSheet, LabelDot } from "./labels";
import { BusinessDetails, BusinessPill } from "./business-view";
import { LockGate } from "./chat-sheets";
import { GroupPermissionsSheet, GroupTextSheet, RefusedSheet, permissionsSummary, type RefusedResult } from "./group-admin";
import { useI18n } from "./i18n";
import { QrPlate } from "./qr-plate";
import { requestChatSearch } from "./chat-search";

const SHORTCUT_LIMIT = 6;

type MediaTab = "media" | "docs" | "links" | "audio";

// One line of explanation under a row's name: the rows of a group read alike, a name, a switch and one line.
// A row's line under its title: one line when it fits, wrapping rather than cut off when it doesn't (a long language).
function OneLine({ children }: { children: ReactNode }) {
  return <span className="block">{children}</span>;
}

export function InfoScreen({ chatId, className }: { chatId: Id; className?: string }) {
  "use memo";
  const { state, act, toast, sync, lockedOpen, setListView } = useApp();
  const { t, lang, locale, dir, format, errorText } = useI18n();
  const router = useAppRouter();
  const chat = state.chats.find((c) => c.id === chatId);
  const now = useNow(30_000);
  const mute = useMuteToggle();
  const decisions = useChatDecisions({ onGone: () => router.push("/chats") });
  const [pinAsk, setPinAsk] = useState<null | "create" | "unlock">(null);
  const [dis, setDis] = useState(false);
  const [scheduling, setScheduling] = useState(false);
  const [wall, setWall] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [viewer, setViewer] = useState<{ items: ViewerItem[]; start: number } | null>(null);
  const [more, setMore] = useState<{ x: number; y: number } | null>(null);
  const [confirm, setConfirm] = useState<null | { title: string; body: string; label: string; danger?: boolean; run: () => void }>(null);
  const [editText, setEditText] = useState<null | "name" | "description">(null);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [requestsOpen, setRequestsOpen] = useState(false);
  const [memberMenu, setMemberMenu] = useState<{ id: Id; x: number; y: number } | null>(null);
  const [allMembers, setAllMembers] = useState(false);
  const [refused, setRefused] = useState<RefusedResult | null>(null);
  const [gallery, setGallery] = useState<MediaTab | null>(null);
  // Everyone sharing their live location in this chat now, and the sheet with their map (live-now.tsx).
  const liveShares = useLiveSharesIn(chatId);
  const [liveOpen, setLiveOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [safety, setSafety] = useState(false);
  const [sharing, setSharing] = useState(false);
  // The group's invite link while its sheet is open.
  // The invite link's address, as shown and copied (with its key after #, for an encrypted group).
  const [invite, setInvite] = useState<string | null>(null);
  const [translating, setTranslating] = useState(false);
  const [bannerOpen, setBannerOpen] = useState(false);
  // The person picked to add, while "Add Ben?" (with Share recent messages) asks.
  const [addTarget, setAddTarget] = useState<User | null>(null);
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [folderOpen, setFolderOpen] = useState(false);
  const [labelOpen, setLabelOpen] = useState(false);
  // The member whose tag is being set.
  const [tagFor, setTagFor] = useState<Id | null>(null);
  const [allCommon, setAllCommon] = useState(false);
  const tags = useMemberTags(chat);
  const toggleFavorite = useToggleFavorite();
  // A community's announcements: how many are in them, as the server counts them now. A member's copy keeps only the admins
  // and themselves (chatOps in lib/server/engine.ts), and a join or leave doesn't rewrite every member's copy, so the count
  // is asked for as this opens.
  const annCommunityId = chat?.kind === "announcement" ? state.communities.find((c) => c.announcementChatId === chat.id)?.id : undefined;
  const [liveCount, setLiveCount] = useState<{ id: string; n: number } | null>(null);
  useEffect(() => {
    if (!annCommunityId) return;
    let alive = true;
    void communityDetails(annCommunityId)
      .then((r) => {
        if (alive && r.ok) setLiveCount({ id: annCommunityId, n: r.members });
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [annCommunityId]);

  if (!chat) return <div className="p-8 text-muted-foreground">{t("info.gone")}</div>;
  // On a computer the chat beside this panel asks for the PIN, so the panel stays empty.
  if (chat.locked && !lockedOpen) {
    return (
      <section className={cn("flex min-h-0 flex-col", className)} aria-label={t("info.lockedChat")}>
        <LockGate className="trio:hidden" />
      </section>
    );
  }

  const muted = now !== null && isMuted(chat, now);
  const afterLock = () => {
    toast(t("info.lock.done"));
    setListView("chats");
    router.push("/chats");
  };
  // The first lock sets the PIN. After that, locking needs no PIN; unlocking always does.
  const toggleLock = async () => {
    if (chat.locked) return setPinAsk("unlock");
    const status = await chatLockStatus();
    if (!status.hasPin) return setPinAsk("create");
    const res = await lockChat(chat.id);
    if (!res.ok) return toast(errorText(res));
    await sync();
    afterLock();
  };

  const isGroup = chat.kind !== "direct";
  const selfChat = chat.kind === "direct" && chat.memberIds.every((id) => id === state.me.id);
  const partner = !isGroup ? state.users[partnerOf(chat, state.me.id)] : undefined;
  // Message yourself shares your own card.
  const shareUser: User | undefined = partner ?? (selfChat ? state.me : undefined);
  const blocked = !!partner && state.blocked.includes(partner.id);
  const messages: Message[] = state.messages[chat.id] ?? [];
  const photoMessages = messages.filter((m) => (m.kind === "image" || m.kind === "album") && !m.deleted);
  const photos = photoMessages.flatMap((m) => mediaItems(m, state.users[m.senderId]?.name ?? t("common.unknown"), lang));
  const photoDates = photoMessages.flatMap((m) => mediaItems(m, "", lang).map(() => m.createdAt));
  const links = linksIn(messages);
  const docs = messages.filter((m) => m.kind === "document" && m.meta.src && !m.deleted);
  const voices = messages.filter((m) => m.kind === "voice" && m.meta.src && !m.deleted);
  const starred = messages.filter((m) => m.starred && !m.deleted);
  // You first, then the admins, then everyone else by name, as WhatsApp lists them.
  const rank = (id: Id) => (id === state.me.id ? 0 : chat.admins.includes(id) ? 1 : 2);
  const members = chat.memberIds
    .map((id) => state.users[id])
    .filter(Boolean)
    .sort((a, b) => rank(a.id) - rank(b.id) || a.name.localeCompare(b.name));
  const channelCount = liveCount && liveCount.id === annCommunityId ? liveCount.n : (chat.memberCount ?? members.length);
  // A big group lists its first few here (you, then the admins) and the rest in a sheet that searches them and draws them as
  // they scroll into view, so a group of thousands opens as quickly as a small one.
  const manyMembers = members.length > MEMBERS_SHOWN + 2;
  const memberRow = (u: User) => {
    const admin = chat.admins.includes(u.id);
    const tag = tags[u.id];
    const body = (
      <>
        <Avatar name={u.name} hue={u.hue} photo={u.photo} size={42} online={u.online} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15.5px] font-medium"><bdi>{u.isMe ? t("common.you") : u.name}</bdi></span>
          <span className="flex min-w-0 items-center gap-1.5 text-[13px] text-muted-foreground">
            {tag && (
              <span data-member-tag className="min-w-0 max-w-[70%] shrink truncate rounded-full bg-foreground/[0.06] px-2 py-px text-[12.5px] font-medium text-foreground/80" dir="auto">
                {tag}
              </span>
            )}
            <bdi dir="ltr" className="min-w-0 truncate">@{u.handle}</bdi>
          </span>
        </span>
        {admin && <span className="shrink-0 rounded-full bg-foreground/[0.07] px-2.5 py-1 text-[11.5px] font-semibold text-foreground/75">{t("info.admin")}</span>}
      </>
    );
    return u.isMe || chat.exited ? (
      <div key={u.id} className="flex min-h-[60px] items-center gap-3.5 px-4 py-2.5">{body}</div>
    ) : (
      <button
        key={u.id}
        type="button"
        aria-label={[admin ? t("info.memberAdmin", { name: u.name }) : u.name, tag].filter(Boolean).join(", ")}
        aria-haspopup="menu"
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setMemberMenu({ id: u.id, x: Math.min(e.clientX || r.left + 60, r.right - 264), y: (e.clientY || r.top + r.height / 2) + 6 });
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          setMemberMenu({ id: u.id, x: e.clientX, y: e.clientY });
        }}
        className="focus-inset flex min-h-[60px] w-full items-center gap-3.5 px-4 py-2.5 text-start transition-colors hover:bg-foreground/[0.04] focus-visible:bg-foreground/[0.05] active:bg-foreground/[0.07]"
      >
        {body}
      </button>
    );
  };
  const wallId = chat.wallpaper === "default" ? state.settings.wallpaperDefault : chat.wallpaper;
  const wallLabel = wallpaperName(wallId, t);
  const bubbleLabel = bubbleName(chatBubble(chat.bubble, state.settings.bubbleDefault), t);
  const community = chat.communityId ? state.communities.find((c) => c.id === chat.communityId) : undefined;
  const isShortcut = state.shortcuts.includes(chat.id);
  // What this person may do here, by the group's rules. The server checks the same rules.
  const amAdmin = isGroup && !chat.exited && chat.admins.includes(state.me.id);
  // Chat privacy (export, forwarding and saving media off): admins in a group, either person in a one-to-one chat.
  const canSetPrivacy = !chat.exited && (chat.kind === "direct" || amAdmin);
  const canAddPeople = mayInGroup(chat, state.me.id, "addMembers");
  const canEditInfo = mayInGroup(chat, state.me.id, "editInfo");
  const canEditPhoto = canEditInfo;
  const canEditText = canEditInfo && chat.kind === "group";
  const canInvite = chat.kind === "group" && !chat.exited && canAddPeople;
  const canExport = !chat.advancedPrivacy;
  const first = partner?.name.split(" ")[0] ?? chat.name;
  const language = nativeName(translationTarget(state));
  // A person's banner, as their privacy lets this viewer see it. A group has none: its band takes the group's colour.
  const banner = partner?.banner || (selfChat ? state.me.banner : "") || "";
  // This chat's labels, when this person runs a business (labels.tsx).
  const chatLabels = (state.labels ?? []).filter((l) => l.chatIds.includes(chat.id));

  // Groups in common with the person, newest first. Locked groups stay out until Locked chats are open.
  const commonGroups = partner ? groupsInCommon(state, partner.id, lockedOpen) : [];
  // Under each group in common: who is in it, them first ("Ben, Ana, Cy +4"), or just the two of you.
  const commonLine = (g: Chat) => {
    const others = g.memberIds.filter((id) => id !== state.me.id && id !== partner?.id).map((id) => state.users[id]?.name.split(" ")[0]).filter(Boolean) as string[];
    if (others.length === 0) return t("info.common.justYou", { name: first });
    const list = new Intl.ListFormat(locale, { type: "unit", style: "short" }).format([first, ...others.slice(0, 2)]);
    return others.length > 2 ? t("info.common.withMore", { names: list, count: others.length - 2 }) : list;
  };

  const toggleShortcut = () => {
    if (!isShortcut && state.shortcuts.length >= SHORTCUT_LIMIT) return toast(t("errors.chats.shortcutsFull", { max: SHORTCUT_LIMIT }));
    act({ type: "shortcut", chatId: chat.id, value: !isShortcut });
    toast(isShortcut ? t("chats.shortcut.removed") : t("info.shortcutAdded"));
  };

  const menu: MenuItem[] = [
    { key: "shortcut", label: isShortcut ? t("chats.shortcut.remove") : t("chats.shortcut.add"), icon: Zap, onSelect: toggleShortcut },
    ...(shareUser ? [{ key: "share", label: t("info.share.contact"), icon: QrCode, onSelect: () => setSharing(true) }] : []),
    ...(canInvite ? [{ key: "invite", label: t("groups.invite.title"), icon: Link2, onSelect: () => void openInvite() }] : []),
    ...(canExport ? [{ key: "export", label: t("info.export"), icon: Download, onSelect: () => decisions.exportChat(chat) }] : []),
    ...(chat.locked || chat.exited ? [] : [{ key: "folder", label: t("chats.folders.addTo"), icon: FolderInput, onSelect: () => setFolderOpen(true) }]),
    ...(state.me.business && !chat.locked && !chat.exited ? [{ key: "labels", label: t("chats.labels.menu"), icon: Tags, onSelect: () => setLabelOpen(true) }] : []),
    { key: "clear", label: t("info.clear.action"), icon: Eraser, danger: true, divider: true, onSelect: () => decisions.clear(chat) },
  ];

  // Anyone whose "Groups" privacy refuses the add is named in a sheet, with a link to send instead. With Share recent messages,
  // the span picked goes to the people added, sealed for their devices (lib/e2e/member-share.ts).
  const addPeople = async (id: Id, span: ShareSpan, given?: string) => {
    const name = given ?? state.users[id]?.name;
    // An encrypted group's key goes to the people added, sealed to their devices (lib/e2e/group.ts).
    const res = await addGroupMembers(chat.id, [id], await keyEnvelopeForPeople(chat, [id]));
    if (!res.ok) return toast(errorText(res));
    if (res.refused.length) {
      setRefused({ chatId: chat.id, chatName: chat.name, refused: res.refused, canInvite: chat.kind === "group" && canAddPeople });
      return;
    }
    if (!res.added.length) return;
    const added = name?.split(" ")[0];
    if (span === "none" || chat.kind !== "group") {
      toast(added ? t("info.addedTo", { name: added, group: chat.name }) : t("info.addedSomeone"));
      return;
    }
    const shared = await shareRecent(state, chat.id, res.added, span);
    if (!shared.ok || shared.shared === 0) toast(t("groups.share.failed", { name: added ?? "" }));
    else toast(t("groups.share.done", { count: shared.count, name: added ?? "" }));
  };

  // A member tag, sealed under the group's key before it goes (member-tags.tsx). "" clears it.
  const saveTag = async (userId: Id | null, text: string) => {
    if (!userId) return;
    const cipher = await sealTag(chat, text);
    if (cipher === null) return toast(t("groups.tags.noKey"));
    act({ type: "memberTag", chatId: chat.id, userId, cipher });
    toast(cleanTag(text) ? t("groups.tags.saved") : t("groups.tags.cleared"));
  };
  const canTagSelf = mayTag(chat, state.me.id, state.me.id);

  // The group's invite link is loaded first, so its sheet opens with the QR code already drawn. An encrypted group's link carries its key
  // after # (lib/e2e/group.ts).
  const openInvite = async () => {
    const res = await answered(() => inviteLinkOf(chat, false));
    if (!res.ok) return toast(errorText(res));
    setInvite(res.url);
  };

  const messagePerson = async (id: Id) => {
    const direct = state.chats.find((c) => c.kind === "direct" && c.memberIds.includes(id) && c.memberIds.length === 2);
    if (direct) return router.push(`/chats/${direct.id}`);
    const res = await answered(() => openDirect(id));
    if (!res.ok) return toast(errorText(res));
    await sync();
    router.push(`/chats/${res.chatId}`);
  };

  // The menu on someone in the member list: message them, and for admins, make or dismiss an admin and remove.
  const memberItems = (id: Id): MenuItem[] => {
    const u = state.users[id];
    const firstName = u?.name.split(" ")[0] ?? t("info.them");
    const isAdmin = chat.admins.includes(id);
    const items: MenuItem[] = [{ key: "message", label: t("info.member.message", { name: firstName }), icon: MessageCircle, onSelect: () => void messagePerson(id) }];
    // An admin sets or clears anyone's member tag.
    if (mayTag(chat, state.me.id, id)) {
      items.push({ key: "tag", label: tags[id] ? t("groups.tags.edit") : t("groups.tags.set"), icon: Tag, onSelect: () => setTagFor(id) });
      if (tags[id]) items.push({ key: "untag", label: t("groups.tags.clear"), icon: Eraser, onSelect: () => void saveTag(id, "") });
    }
    if (amAdmin && chat.kind === "group") {
      items.push(
        isAdmin
          ? {
              key: "dismiss",
              label: t("info.member.dismiss"),
              icon: ShieldOff,
              onSelect: () =>
                setConfirm({
                  title: t("info.member.dismissTitle", { name: firstName }),
                  body: t("info.member.dismissBody", { name: firstName }),
                  label: t("info.member.dismiss"),
                  run: () => act({ type: "admin", chatId: chat.id, userId: id, value: false, message: null }),
                }),
            }
          : {
              key: "promote",
              label: t("info.member.promote"),
              icon: ShieldCheck,
              onSelect: () =>
                setConfirm({
                  title: t("info.member.promoteTitle", { name: firstName }),
                  body: t("info.member.promoteBody"),
                  label: t("info.member.promoteAction"),
                  run: () => act({ type: "admin", chatId: chat.id, userId: id, value: true, message: null }),
                }),
            },
        {
          key: "remove",
          label: t("info.member.remove", { name: firstName }),
          icon: UserMinus,
          danger: true,
          divider: true,
          onSelect: () =>
            setConfirm({
              title: t("info.member.removeTitle", { name: firstName, group: chat.name }),
              body: t("info.member.removeBody", { name: firstName }),
              label: t("info.member.removeAction"),
              danger: true,
              run: () => act({ type: "removeMember", chatId: chat.id, userId: id, message: null }),
            }),
        },
      );
    }
    return items;
  };

  // Calls and scheduling need one other person, so they only appear in one-to-one chats.
  const actions = [
    ...(partner && !blocked && !chat.exited
      ? [
          { key: "audio", label: t("info.action.audio"), icon: Phone, run: () => router.push(`/call/${partner.id}?media=voice&dir=out`) },
          { key: "video", label: t("info.action.video"), icon: Video, run: () => router.push(`/call/${partner.id}?media=video&dir=out`) },
          { key: "schedule", label: t("info.action.schedule"), icon: CalendarClock, run: () => setScheduling(true) },
        ]
      : []),
    ...(canAddPeople ? [{ key: "add", label: t("info.action.addPeople"), icon: Plus, run: () => setAddOpen(true) }] : []),
    {
      key: "search",
      label: t("common.search"),
      icon: Search,
      run: () => {
        requestChatSearch(chat.id);
        router.push(`/chats/${chat.id}`);
      },
    },
  ];
  const title = isGroup ? (chat.kind === "announcement" ? t("info.channelInfo") : t("info.groupInfo")) : t("info.contactInfo");

  const mediaCount = photos.length + docs.length + links.length + voices.length;
  const strip = photos.slice(-10).reverse();
  const disappearingOn = chat.disappearing !== "off";

  return (
    <section
      onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 6)}
      className={cn("flex min-h-0 flex-col overflow-y-auto overscroll-contain bg-background pb-[calc(env(safe-area-inset-bottom)+40px)] md:bg-transparent md:pb-10 [&_.group:active]:scale-100", className)}
      aria-label={isGroup ? t("info.groupInfo") : t("info.contactInfo")}
    >
      {/* Stays at the top while the page scrolls under it: clear over the top of the page, solid white with a hairline once
          something is beneath it (no frosted glass: nothing shows through it, and nothing is blurred on every frame). */}
      <header
        className={cn(
          "sticky top-0 z-20 flex items-center gap-1 ps-1.5 pe-3 pt-[calc(env(safe-area-inset-top)+10px)] pb-2 transition-[background-color,box-shadow] duration-200 md:gap-2 md:px-5 md:pt-4",
          scrolled ? "bg-(--surface) shadow-[0_1px_0_var(--glass-line)]" : "bg-transparent",
        )}
      >
        {/* Back to the chat: an arrow where the info stands in for the chat, a close where it sits beside it. */}
        <IconButton label={t("info.backToChat")} icon={ArrowLeft} mirror tone="ghost" className="trio:hidden" onClick={() => router.push(`/chats/${chat.id}`)} />
        <IconButton label={t("info.backToChat")} icon={X} tone="ghost" className="hidden trio:inline-flex" onClick={() => router.push(`/chats/${chat.id}`)} />
        <h1 className="min-w-0 flex-1 truncate text-[17px] font-semibold tracking-tight">{title}</h1>
        <IconButton label={t("common.more")} icon={EllipsisVertical} tone="ghost" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setMore({ x: dir === "rtl" ? r.left : r.right - 264, y: r.bottom + 6 }); }} />
      </header>

      {/* The banner band across the top, with the photo over its lower edge: the person's banner when they have one
          (tap to see it whole), the chat's own colour otherwise. */}
      <div className="px-4 pt-1 md:px-5">
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={spring}
          className="relative aspect-[3/1] w-full overflow-hidden rounded-[24px] shadow-[inset_0_0_0_1px_var(--glass-line)]"
          style={banner ? undefined : { background: bannerTone(chat.hue) }}
          data-info-banner={banner ? "photo" : "tone"}
        >
          {banner && (
            <button type="button" onClick={() => setBannerOpen(true)} aria-label={t("info.bannerView", { name: shareUser?.name ?? chat.name })} className="focus-inset block size-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={banner} alt="" className="size-full object-cover" draggable={false} />
            </button>
          )}
          <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/[0.12] to-transparent" />
        </motion.div>
      </div>

      <div className="-mt-[52px] flex flex-col items-center gap-1.5 px-6 pb-6 text-center md:-mt-[56px]">
        <div className="relative rounded-full ring-[5px] ring-background">
          <EditablePhoto
            still
            name={chat.name}
            hue={chat.hue}
            photo={chat.photo}
            size={104}
            online={!!partner?.online}
            canEdit={canEditPhoto}
            subject={chat.kind === "announcement" ? "channel" : isGroup ? "group" : "profile"}
            // An encrypted group's photo goes up encrypted, its reference sealed under the group's key (lib/e2e/group.ts).
            seal={isEncryptedGroup(chat)}
            onSave={(src) => {
              act({ type: "chatPhoto", chatId: chat.id, src, message: null });
              toast(src ? t("info.photo.updated") : t("info.photo.removed"));
            }}
          />
        </div>
        <div className="mt-2.5 flex max-w-full items-center justify-center gap-1.5">
          {/* A spacer as wide as the edit button keeps the name in the middle. */}
          {canEditText && <span aria-hidden className="size-8 shrink-0" />}
          <h2 className="min-w-0 truncate text-[24px] leading-tight font-bold tracking-[-0.02em]" dir="auto">{chat.name}</h2>
          {canEditText && <IconButton label={t("info.editName")} icon={Pencil} tone="glass" size="sm" iconSize={14} className="text-muted-foreground" onClick={() => setEditText("name")} />}
        </div>
        <p className="text-[14.5px] text-muted-foreground">
          {isGroup
            ? chat.kind === "announcement"
              ? t("info.subtitle.channel", { count: channelCount })
              : t("info.subtitle.group", { count: members.length })
            : shareUser
              ? <bdi dir="ltr">@{shareUser.handle}</bdi>
              : ""}
        </p>
        {partner && <p suppressHydrationWarning className="-mt-0.5 text-[12.5px] text-muted-foreground">{format.lastSeenText(partner.online, partner.lastSeen)}</p>}
        {partner?.business && <BusinessPill card={partner.business} />}
        {community && (
          <Link href={`/communities/${community.id}`} className="glass mt-1.5 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors hover:bg-foreground/[0.04]">
            <Users size={14} /> {t("info.partOf", { name: community.name })}
          </Link>
        )}
      </div>

      <div className={cn("grid gap-2.5 px-4 pb-5 md:px-5", actions.length === 4 ? "grid-cols-4" : actions.length === 3 ? "grid-cols-3" : actions.length === 2 ? "grid-cols-2" : "grid-cols-1")}>
        {actions.map((b) => (
          <button key={b.key} onClick={b.run} className="glass flex min-w-0 flex-col items-center gap-1.5 rounded-[20px] px-1 py-3 text-[13px] font-medium transition-colors duration-150 hover:bg-foreground/[0.04] active:bg-foreground/[0.08]">
            <b.icon size={20} strokeWidth={1.8} />
            <span className="max-w-full truncate">{b.label}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-5 px-4 md:px-5">
        {/* About (a person) or the description (a group), as WhatsApp shows it under the buttons. */}
        {partner && partner.about && (
          <Group className="mb-0">
            <div className="px-4 py-3.5">
              <p className="text-[12.5px] font-medium text-muted-foreground">{t("settings.account.about")}</p>
              <p className="mt-0.5 text-[15px] leading-relaxed break-words" dir="auto">{partner.about}</p>
            </div>
          </Group>
        )}
        {/* A business's public profile: its category and description, hours, address, website and email, and its catalogue. */}
        {partner?.business && <BusinessDetails user={partner} />}
        {isGroup && (chat.description || (canEditText && !chat.descriptionCipher)) && (
          <Group className="mb-0">
            {chat.description ? (
              <div className="px-4 pt-3 pb-3.5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[12.5px] font-medium text-muted-foreground">{t("info.descriptionLabel")}</p>
                  {canEditText && <IconButton label={t("info.editDescription")} icon={Pencil} tone="ghost" size="sm" iconSize={14} className="-my-1 -me-1.5 text-muted-foreground" onClick={() => setEditText("description")} />}
                </div>
                <p className="mt-0.5 text-[14.5px] leading-relaxed whitespace-pre-wrap break-words" dir="auto">{chat.description}</p>
              </div>
            ) : chat.descriptionCipher ? null : (
              // A description sealed to the group that this device hasn't opened yet is not "none": offering to add one
              // here would write over it. Nothing is offered until it opens.
              <Row icon={Plus} title={t("info.description.add")} subtitle={t("info.description.addHint")} chevron={false} onClick={() => setEditText("description")} />
            )}
          </Group>
        )}

        {/* While anyone shares their live location here: who, and the map of them all. */}
        <AnimatePresence initial={false}>
          {liveShares.length > 0 && (
            <motion.div key="live-now" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={spring}>
              <Group className="mb-0">
                <Row icon={Radio} title={t("thread.liveNow.title")} subtitle={<OneLine>{liveNowLine(liveShares, state, t, locale)}</OneLine>} onClick={() => setLiveOpen(true)} />
              </Group>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Media, links and documents: a row that opens the gallery, a tab for each kind, and the latest photos. */}
        <Group className="mb-0">
          <div>
            {/* The row opens the gallery, whose tabs split media, links, documents and audio; under it, the latest photos.
                With nothing shared yet, the row says so, as Starred messages does. */}
            <Row icon={Images} title={t("info.media.title")} value={mediaCount > 0 ? format.number(mediaCount) : t("info.starredNone")} onClick={() => setGallery("media")} />
            {strip.length > 0 && (
              <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pt-0.5 pb-3.5" role="list" aria-label={t("info.media.tabMedia")}>
                {strip.map((p) => (
                  <button
                    key={p.key}
                    role="listitem"
                    onClick={() => setViewer({ items: photos, start: photos.findIndex((x) => x.key === p.key) })}
                    data-photo={gallery ? undefined : p.key}
                    className="size-[76px] shrink-0 overflow-hidden rounded-[14px] bg-foreground/[0.06] transition-[filter] duration-150 active:brightness-90 md:size-[72px]"
                    aria-label={t("media.openPhoto")}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.src} alt="" className="size-full object-cover" loading="lazy" decoding="async" draggable={false} onError={retrySealedImage} />
                  </button>
                ))}
              </div>
            )}
          </div>
          <Row icon={Star} title={t("chats.starred")} value={starred.length ? format.number(starred.length) : t("info.starredNone")} href={`/starred?chat=${chat.id}`} />
        </Group>

        {/* How this chat behaves for you: each row a name, a switch and one line saying what it does. */}
        <Group title={t("info.section.chat")} className="mb-0">
          {canFavorite(state, chat) && (
            <Row
              icon={Heart}
              title={t("chats.favorites.rowTitle")}
              subtitle={<OneLine>{t("chats.favorites.rowHint")}</OneLine>}
              trailing={<Switch checked={isFavorite(state, chat)} onChange={() => toggleFavorite(chat)} label={t("chats.favorites.rowTitle")} />}
              chevron={false}
              onClick={() => toggleFavorite(chat)}
            />
          )}
          <Row
            icon={muted ? BellOff : Bell}
            title={t("info.mute.title")}
            subtitle={<OneLine>{now !== null && muted ? muteSummary(chat, now, lang) : t("info.mute.offHint")}</OneLine>}
            trailing={<Switch checked={muted} onChange={() => mute.toggle(chat)} label={t("info.mute.title")} />}
            chevron={false}
            onClick={() => mute.toggle(chat)}
          />
          {!chat.locked && !chat.exited && (
            <Row icon={FolderInput} title={t("chats.folders.addTo")} subtitle={<OneLine>{t("chats.folders.addToRow")}</OneLine>} onClick={() => setFolderOpen(true)} />
          )}
          {/* A business's own labels on this chat (labels.tsx). Only the business sees them. */}
          {state.me.business && !chat.locked && !chat.exited && (
            <Row
              icon={Tags}
              title={t("info.business.labels")}
              subtitle={
                <OneLine>
                  {chatLabels.length ? (
                    <span className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      {chatLabels.map((l) => (
                        <span key={l.id} className="inline-flex items-center gap-1.5">
                          <LabelDot color={l.color} />
                          <span dir="auto">{l.name}</span>
                        </span>
                      ))}
                    </span>
                  ) : (
                    t("info.business.labelsNone")
                  )}
                </OneLine>
              }
              onClick={() => setLabelOpen(true)}
            />
          )}
          <Row icon={BellRing} title={t("info.notify.title")} subtitle={<OneLine>{notifySummary(chat, state.settings, t)}</OneLine>} onClick={() => setNotifyOpen(true)} />
          {!selfChat && <Row icon={ImageDown} title={t("info.mediaDownload.title")} subtitle={<OneLine>{chatMediaSummary(chat, t)}</OneLine>} onClick={() => setMediaOpen(true)} />}
          <Row
            icon={Timer}
            title={t("thread.disappearing.title")}
            subtitle={<OneLine>{disappearingOn ? t("info.disappearing.rowOn", { length: disappearingLength(chat.disappearing as Exclude<Chat["disappearing"], "off">, locale) }) : t("thread.disappearing.offHint")}</OneLine>}
            trailing={
              <Switch
                checked={disappearingOn}
                label={t("thread.disappearing.title")}
                onChange={(on) => {
                  if (on) return setDis(true);
                  act({ type: "chat", chatId: chat.id, patch: { disappearing: "off" } });
                  toast(t("thread.disappearing.offToast"));
                }}
              />
            }
            chevron={false}
            onClick={() => setDis(true)}
          />
          {!selfChat && (
            <Row
              icon={Languages}
              title={t("meet.translate.autoTitle")}
              subtitle={<OneLine>{t("info.translate.rowHint", { language })}</OneLine>}
              trailing={<Switch checked={!!chat.autoTranslate} onChange={(v) => act({ type: "chat", chatId: chat.id, patch: { autoTranslate: v } })} label={t("meet.translate.autoTitle")} />}
              chevron={false}
              onClick={() => setTranslating(true)}
            />
          )}
          <Row icon={Wallpaper} title={t("thread.wallpaper.title")} subtitle={<OneLine>{wallLabel === bubbleLabel ? wallLabel : t("thread.wallpaper.summary", { wall: wallLabel, bubble: bubbleLabel })}</OneLine>} onClick={() => setWall(true)} />
        </Group>

        <Group title={t("info.section.privacy")} className="mb-0">
          {chat.kind === "direct" && partner && <Row icon={ShieldCheck} title={t("info.encryption.title")} subtitle={<OneLine>{t("info.encryption.subtitle")}</OneLine>} onClick={() => setSafety(true)} />}
          <Row
            icon={chat.locked ? Lock : LockOpen}
            title={t("info.lock.title")}
            subtitle={<OneLine>{chat.locked ? t("info.lock.onHint") : t("info.lock.offHint")}</OneLine>}
            trailing={<Switch checked={chat.locked} onChange={() => void toggleLock()} label={t("info.lock.title")} />}
            chevron={false}
            onClick={() => void toggleLock()}
          />
          <Row
            icon={ShieldOff}
            title={t("info.privacy.name")}
            subtitle={<OneLine>{!canSetPrivacy && chat.kind !== "direct" ? t("info.privacy.adminsOnly") : chat.advancedPrivacy ? t("info.privacy.onShort") : t("info.privacy.offShort")}</OneLine>}
            trailing={<Switch checked={!!chat.advancedPrivacy} disabled={!canSetPrivacy} onChange={(v) => act({ type: "chatPrivacy", chatId: chat.id, value: v })} label={t("info.privacy.name")} />}
            chevron={false}
            onClick={canSetPrivacy ? () => act({ type: "chatPrivacy", chatId: chat.id, value: !chat.advancedPrivacy }) : undefined}
          />
          {amAdmin && chat.kind === "group" && (
            <Row
              icon={UserCheck}
              title={t("info.joinApproval.title")}
              subtitle={<OneLine>{chat.joinApproval ? t("info.joinApproval.onHint") : t("info.joinApproval.offHint")}</OneLine>}
              trailing={<Switch checked={!!chat.joinApproval} onChange={(v) => act({ type: "joinApproval", chatId: chat.id, value: v })} label={t("info.joinApproval.title")} />}
              chevron={false}
              onClick={() => act({ type: "joinApproval", chatId: chat.id, value: !chat.joinApproval })}
            />
          )}
          {amAdmin && chat.kind === "group" && chat.joinApproval && <Row icon={UserPlus} title={t("info.requests.title")} subtitle={<OneLine>{t("info.requests.hint")}</OneLine>} onClick={() => setRequestsOpen(true)} />}
          {amAdmin && chat.kind === "group" && <Row icon={SlidersHorizontal} title={t("info.permissions")} subtitle={<OneLine>{permissionsSummary(chat, t)}</OneLine>} onClick={() => setRulesOpen(true)} />}
        </Group>

        {/* Sharing: a person's card with its QR code, or a group's invite link; and the chat as a text file. */}
        {(shareUser || canInvite || canExport) && (
          <Group title={t("info.share.section")} className="mb-0">
            {shareUser && <Row icon={QrCode} title={t("info.share.contact")} subtitle={<OneLine>{selfChat ? t("info.share.selfHint") : t("info.share.contactHint", { name: first })}</OneLine>} onClick={() => setSharing(true)} />}
            {canInvite && <Row icon={Link2} title={t("groups.invite.title")} subtitle={<OneLine>{t("groups.invite.subtitle")}</OneLine>} onClick={() => void openInvite()} />}
            {/* Eases in and out, so the rows below move smoothly when it appears or goes. */}
            <AnimatePresence initial={false}>
              {canExport && (
                <motion.div key="export" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={spring} className="overflow-hidden">
                  <Row icon={Download} title={t("info.export")} subtitle={<OneLine>{t("info.export.hint")}</OneLine>} onClick={() => decisions.exportChat(chat)} />
                </motion.div>
              )}
            </AnimatePresence>
          </Group>
        )}

        {isGroup && (
          <Group
            title={t("info.members", { count: chat.kind === "announcement" ? channelCount : members.length })}
            // A member of a community's announcements sees its admins only, as in WhatsApp (chatOps in lib/server/engine.ts).
            note={chat.kind === "announcement" && channelCount > members.length ? t("info.channelMembersHidden") : undefined}
            className="mb-0"
          >
            {/* Your own member tag: a short label beside your name in this group, sealed with the group's key. */}
            {canTagSelf && (
              <Row
                icon={Tag}
                title={t("groups.tags.yours")}
                subtitle={<OneLine>{tags[state.me.id] ? <bdi>{tags[state.me.id]}</bdi> : t("groups.tags.addHint")}</OneLine>}
                onClick={() => setTagFor(state.me.id)}
              />
            )}
            {(manyMembers ? members.slice(0, MEMBERS_SHOWN) : members).map(memberRow)}
            {manyMembers && (
              <Row
                icon={Users}
                title={t("info.membersSeeAll", { count: members.length })}
                subtitle={<OneLine>{t("info.membersSeeAllHint")}</OneLine>}
                onClick={() => setAllMembers(true)}
              />
            )}
          </Group>
        )}

        {/* The groups you're both in, newest first, as WhatsApp lists them on a contact; and a new group with them. */}
        {partner && !selfChat && (
          <Group title={commonGroups.length ? t("info.common.title", { count: commonGroups.length }) : t("info.common.none")} className="mb-0">
            {!blocked && <Row icon={Users} title={t("info.common.create", { name: first })} onClick={() => router.push(`/new/group?with=${encodeURIComponent(partner.id)}`)} />}
            {(allCommon ? commonGroups : commonGroups.slice(0, 4)).map((g) => (
              <Link
                key={g.id}
                href={`/chats/${g.id}`}
                data-common-group={g.id}
                className="focus-inset flex min-h-[60px] items-center gap-3.5 px-4 py-2.5 transition-colors hover:bg-foreground/[0.04] active:bg-foreground/[0.07]"
              >
                <Avatar name={g.name} hue={g.hue} photo={g.photo} size={42} />
                <span className="min-w-0 flex-1">
                  <span dir="auto" className="block truncate text-start text-[15.5px] font-medium">{g.name}</span>
                  <span className="block truncate text-[13px] text-muted-foreground">{commonLine(g)}</span>
                </span>
              </Link>
            ))}
            {commonGroups.length > 4 && (
              <button type="button" onClick={() => setAllCommon((v) => !v)} className="focus-inset flex min-h-[52px] w-full items-center justify-center gap-1.5 px-4 text-[14.5px] font-medium text-muted-foreground transition-colors hover:bg-foreground/[0.04]">
                {allCommon ? t("info.common.less") : t("info.common.all", { count: commonGroups.length })}
                <ChevronDown size={16} aria-hidden className={cn("transition-transform duration-200", allCommon && "rotate-180")} />
              </button>
            )}
          </Group>
        )}

        {/* What can't be undone comes last, in red. Each one asks first what the person wants, with what each choice does. */}
        <Group className="mb-0">
          {isGroup && !chat.exited && <Row icon={LogOut} title={t("info.exit.action")} danger chevron={false} onClick={() => decisions.exit(chat)} />}
          {chat.kind === "direct" && partner && (
            <Row
              icon={blocked ? UserCheck : UserX}
              title={blocked ? t("info.block.unblockName", { name: first }) : t("info.block.blockName", { name: first })}
              danger={!blocked}
              chevron={false}
              onClick={() =>
                blocked
                  ? act({ type: "block", userId: partner.id, value: false })
                  : setConfirm({ title: t("info.block.title", { name: partner.name }), body: t("info.block.body"), label: t("info.block.action"), danger: true, run: () => act({ type: "block", userId: partner.id, value: true }) })
              }
            />
          )}
          {!selfChat && <Row icon={Flag} title={isGroup ? t("info.report.group") : t("info.report.contact")} danger chevron={false} onClick={() => decisions.report(chat)} />}
          <Row icon={Eraser} title={t("info.clear.action")} danger chevron={false} onClick={() => decisions.clear(chat)} />
          <Row icon={Trash2} title={isGroup && !chat.exited ? t("info.delete.groupAction") : t("chats.row.delete")} danger chevron={false} onClick={() => decisions.remove(chat)} />
        </Group>
      </div>

      <MediaSheet tab={gallery} onClose={() => setGallery(null)} photos={photos} photoDates={photoDates} docs={docs} voices={voices} state={state} links={links} onOpenPhoto={(start) => setViewer({ items: photos, start })} />
      <ScheduleSheet open={scheduling} onClose={() => setScheduling(false)} presetUserId={partner?.id} />
      <DisappearingSheet open={dis} onClose={() => setDis(false)} chat={chat} />
      <TranslateSheet open={translating} onClose={() => setTranslating(false)} chat={chat} language={language} />
      <WallpaperSheet open={wall} onClose={() => setWall(false)} chat={chat} />
      <LiveNowSheet open={liveOpen} onClose={() => setLiveOpen(false)} chatId={chat.id} />
      {chat.kind === "direct" && partner && <SafetyNumberSheet open={safety} onClose={() => setSafety(false)} name={first} userIds={[state.me.id, partner.id]} />}
      {shareUser && <ShareContactSheet open={sharing} onClose={() => setSharing(false)} user={shareUser} />}
      {canInvite && <InviteSheet url={invite} onUrl={setInvite} onClose={() => setInvite(null)} chat={chat} />}
      <ContactSheet
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title={t("info.action.addPeople")}
        exclude={chat.memberIds}
        emptyText={t("info.addNoMatch")}
        onPick={(id, person) => {
          setAddOpen(false);
          // A group asks first, with Share recent messages; a channel adds at once.
          if (chat.kind === "group") setAddTarget(person);
          else void addPeople(id, "none");
        }}
      />
      {chat.kind === "group" && <AddPersonSheet chat={chat} person={addTarget} onClose={() => setAddTarget(null)} onAdd={(id, span) => addPeople(id, span, addTarget?.name)} />}
      <ChatNotificationsSheet open={notifyOpen} onClose={() => setNotifyOpen(false)} chat={chat} />
      <ChatMediaSheet open={mediaOpen} onClose={() => setMediaOpen(false)} chat={chat} />
      <GroupTextSheet
        open={!!tagFor}
        onClose={() => setTagFor(null)}
        title={tagFor === state.me.id ? t("groups.tags.yours") : t("groups.tags.forName", { name: state.users[tagFor ?? ""]?.name.split(" ")[0] ?? "" })}
        label={t("groups.tags.label")}
        initial={tags[tagFor ?? ""] ?? ""}
        max={MEMBER_TAG_MAX}
        hint={t("groups.tags.hint")}
        preview={tagFor ? { name: state.users[tagFor]?.name ?? "", hue: state.users[tagFor]?.hue ?? 0, photo: state.users[tagFor]?.photo ?? "" } : undefined}
        onSave={(text) => void saveTag(tagFor, text)}
      />
      {isGroup && <MembersSheet open={allMembers} onClose={() => setAllMembers(false)} members={members} row={memberRow} />}
      <ActionMenu
        open={!!memberMenu}
        onClose={() => setMemberMenu(null)}
        items={memberMenu ? memberItems(memberMenu.id) : []}
        anchor={memberMenu}
        title={memberMenu ? state.users[memberMenu.id]?.name : undefined}
      />
      <GroupTextSheet
        open={editText === "name"}
        onClose={() => setEditText(null)}
        title={t("info.groupName")}
        label={t("info.groupName")}
        initial={chat.name}
        max={GROUP_NAME_MAX}
        required
        hint={t("info.nameHint")}
        preview={{ name: chat.name, hue: chat.hue, photo: chat.photo }}
        onSave={(name) => {
          act({ type: "groupInfo", chatId: chat.id, patch: { name }, message: null });
          toast(t("info.nameSaved"));
        }}
      />
      <GroupTextSheet
        open={editText === "description"}
        onClose={() => setEditText(null)}
        title={t("info.groupDescription")}
        label={t("info.descriptionLabel")}
        initial={chat.description}
        max={GROUP_DESCRIPTION_MAX}
        multiline
        hint={t("info.descriptionHint")}
        preview={{ name: chat.name, hue: chat.hue, photo: chat.photo }}
        onSave={(description) => {
          act({ type: "groupInfo", chatId: chat.id, patch: { description }, message: null });
          toast(description ? t("info.descriptionSaved") : t("info.descriptionRemoved"));
        }}
      />
      {amAdmin && <GroupPermissionsSheet open={rulesOpen} onClose={() => setRulesOpen(false)} chat={chat} />}
      <RefusedSheet result={refused} onClose={() => setRefused(null)} />
      <AnimatePresence>
        <JoinRequestsSheet open={requestsOpen} onClose={() => setRequestsOpen(false)} chat={chat} />
        {viewer && <PhotoViewer key={viewer.items[viewer.start]?.key} items={viewer.items} start={viewer.start} onClose={() => setViewer(null)} canSave={!chat.advancedPrivacy} />}
        {bannerOpen && banner && (
          <PhotoViewer key={`banner-${banner}`} items={[{ key: `banner-${banner}`, src: banner, w: 1500, h: 500, caption: shareUser?.name ?? chat.name }]} onClose={() => setBannerOpen(false)} canSave={false} />
        )}
      </AnimatePresence>
      <ActionMenu open={!!more} onClose={() => setMore(null)} items={menu} anchor={more} />
      <ConfirmSheet state={confirm} onClose={() => setConfirm(null)} />
      {mute.sheet}
      {decisions.sheets}
      <AddToFolderSheet chatId={folderOpen && !chat.locked && !chat.exited ? chat.id : null} onClose={() => setFolderOpen(false)} />
      <LabelChatSheet chatId={labelOpen && !chat.locked && !chat.exited ? chat.id : null} onClose={() => setLabelOpen(false)} />
      <PinSheet
        open={pinAsk === "create"}
        onClose={() => setPinAsk(null)}
        title={t("info.lock.createTitle")}
        steps={[
          { key: "pin", title: t("info.lock.choose"), hint: t("info.lock.chooseHint") },
          { key: "again", title: t("info.lock.again"), hint: t("info.lock.againHint"), confirms: "pin" },
        ]}
        submitLabel={t("info.lock.lockAction")}
        onSubmit={async ({ pin }) => {
          const res = await lockChat(chat.id, pin);
          if (res.ok) await sync();
          return res;
        }}
        onDone={afterLock}
      />
      <PinSheet
        open={pinAsk === "unlock"}
        onClose={() => setPinAsk(null)}
        title={t("info.lock.unlockTitle")}
        steps={[{ key: "pin", title: t("info.pin.enter"), hint: t("info.lock.unlockHint") }]}
        submitLabel={t("info.lock.unlockAction")}
        onSubmit={async ({ pin }) => {
          const res = await unlockChat(chat.id, pin);
          if (res.ok) await sync();
          return res;
        }}
        onDone={() => toast(t("info.lock.unlocked"))}
      />
    </section>
  );
}

// ----- Disappearing messages -----

// How long new messages stay: off, a day, a week or three months. The current one is ticked; a tap sets it.
function DisappearingSheet({ open, onClose, chat }: { open: boolean; onClose: () => void; chat: Chat }) {
  const { act, toast } = useApp();
  const { t, locale } = useI18n();
  const options: { value: Chat["disappearing"]; label: string; hint: string }[] = [
    { value: "24h", label: disappearingLength("24h", locale), hint: t("thread.disappearing.dayHint") },
    { value: "7d", label: disappearingLength("7d", locale), hint: t("thread.disappearing.weekHint") },
    { value: "90d", label: disappearingLength("90d", locale), hint: t("thread.disappearing.monthsHint") },
    { value: "off", label: t("thread.disappearing.off"), hint: t("thread.disappearing.offHint") },
  ];
  const pick = (value: Chat["disappearing"], label: string) => {
    if (value !== chat.disappearing) {
      act({ type: "chat", chatId: chat.id, patch: { disappearing: value } });
      toast(value === "off" ? t("thread.disappearing.offToast") : t("thread.disappearing.onToast", { length: label }));
    }
    onClose();
  };
  return (
    <Sheet open={open} onClose={onClose} title={t("thread.disappearing.title")}>
      <div className="flex flex-col gap-4 px-5 pt-0.5 pb-6">
        <div className="flex items-center gap-3.5">
          <span className="metal grid size-12 shrink-0 place-items-center rounded-full shadow-[0_14px_28px_-16px_rgb(0_0_0/0.6)]">
            <Timer size={21} strokeWidth={1.8} />
          </span>
          <p className="text-[14px] leading-relaxed text-muted-foreground">{t("info.disappearing.lead")}</p>
        </div>
        <div role="radiogroup" aria-label={t("thread.disappearing.title")} className="glass divide-y divide-foreground/[0.07] overflow-hidden rounded-[22px]">
          {options.map((o) => {
            const on = chat.disappearing === o.value;
            return (
              <button
                key={o.value}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => pick(o.value, o.label)}
                className={cn("focus-inset flex w-full items-center gap-3.5 px-4 py-3.5 text-start transition-colors duration-fast hover:bg-foreground/[0.04]", on && "bg-foreground/[0.05]")}
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] leading-snug font-medium">{o.label}</span>
                  <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">{o.hint}</span>
                </span>
                <span aria-hidden className={cn("grid size-[22px] shrink-0 place-items-center rounded-full border-[1.5px] transition-[background-color,border-color] duration-fast", on ? "metal border-transparent" : "border-foreground/25")}>
                  <Tick on={on} size={12} strokeWidth={3} />
                </span>
              </button>
            );
          })}
        </div>
        <p className="flex items-start gap-2 px-1 text-[12.5px] leading-relaxed text-muted-foreground">
          <Timer size={14} className="mt-[3px] shrink-0" aria-hidden />
          {t("thread.disappearing.note")}
        </p>
      </div>
    </Sheet>
  );
}

// ----- Translation -----

// Translating this chat: the switch for new messages, the language they come out in (from Meet people), whether Parley's
// server may translate what this device can't, and how translating works, so nothing about it is a surprise.
function TranslateSheet({ open, onClose, chat, language }: { open: boolean; onClose: () => void; chat: Chat; language: string }) {
  const { act } = useApp();
  const { t } = useI18n();
  const on = !!chat.autoTranslate;
  const toggle = (v: boolean) => act({ type: "chat", chatId: chat.id, patch: { autoTranslate: v } });
  // The answer to "Translate with Parley's server?", given here or when it was asked (translation.tsx).
  const server = chat.serverTranslate;
  const toggleServer = (v: boolean) => {
    rememberServerAnswer(chat.id, v);
    act({ type: "chat", chatId: chat.id, patch: { serverTranslate: v } });
  };
  const tips: { icon: LucideIcon; text: string }[] = [
    { icon: Hand, text: t("info.translate.tipOne") },
    { icon: Eye, text: t("info.translate.tipOriginal") },
    { icon: ShieldCheck, text: t("info.translate.tipDevice") },
  ];
  return (
    <Sheet open={open} onClose={onClose} title={t("info.translate.title")}>
      <div className="flex flex-col gap-4 px-5 pt-0.5 pb-6">
        <div className="flex items-center gap-3.5">
          <span className="metal grid size-12 shrink-0 place-items-center rounded-full shadow-[0_14px_28px_-16px_rgb(0_0_0/0.6)]">
            <Languages size={21} strokeWidth={1.8} />
          </span>
          <p className="text-[14px] leading-relaxed text-muted-foreground">{t("info.translate.lead", { language })}</p>
        </div>
        <Group className="mb-0">
          <Row icon={Languages} title={t("meet.translate.autoTitle")} subtitle={<OneLine>{on ? t("info.translate.onHint", { language }) : t("info.translate.offHint")}</OneLine>} trailing={<Switch checked={on} onChange={toggle} label={t("meet.translate.autoTitle")} />} chevron={false} onClick={() => toggle(!on)} />
          <Row icon={Globe} title={t("info.translate.into")} subtitle={<OneLine>{t("info.translate.intoHint")}</OneLine>} value={language} href="/settings/meet" />
          <Row
            icon={Server}
            title={t("info.translate.server")}
            subtitle={server === true ? t("info.translate.serverOn") : server === false ? t("info.translate.serverOff") : t("info.translate.serverAsk")}
            trailing={<Switch checked={server === true} onChange={toggleServer} label={t("info.translate.server")} />}
            chevron={false}
            onClick={() => toggleServer(server !== true)}
          />
        </Group>
        <section aria-labelledby="translate-tips">
          <SectionLabel id="translate-tips" className="px-1">{t("info.translate.tipsTitle")}</SectionLabel>
          <ul role="list" className="flex flex-col gap-2.5 px-1">
            {tips.map((tip) => (
              <li key={tip.text} className="flex items-start gap-3 text-[13.5px] leading-relaxed text-muted-foreground">
                <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-[9px] bg-foreground/[0.06] text-foreground/75">
                  <tip.icon size={15} strokeWidth={1.8} />
                </span>
                {tip.text}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Sheet>
  );
}

// ----- Sharing: QR codes, a person's card, a group's invite link -----

// A square button with an icon over its words, for a sheet's actions (Copy link, Send in a chat, Share).
function ShareTile({ icon: Icon, label, onClick, disabled, mirror }: { icon: LucideIcon; label: string; onClick: () => void; disabled?: boolean; mirror?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="glass flex min-w-0 flex-col items-center gap-1.5 rounded-[20px] px-1.5 py-3 text-[12.5px] font-medium transition-[transform,background-color] duration-fast hover:bg-foreground/[0.04] active:scale-95 disabled:opacity-40"
    >
      <span className="metal grid size-9 place-items-center rounded-full">
        <Icon size={16} strokeWidth={1.9} className={mirror ? "rtl:-scale-x-100" : undefined} />
      </span>
      <span className="line-clamp-2 max-w-full text-center leading-tight">{label}</span>
    </button>
  );
}

const canShareNatively = () => typeof navigator !== "undefined" && typeof navigator.share === "function";

// A person's card to share: their banner, photo, name and username, a QR code that opens a chat with them in
// Parley, and the link itself to copy, send in a chat or hand to another app. Sending in a chat sends the
// contact card, as the composer's Contact does.
function ShareContactSheet({ open, onClose, user }: { open: boolean; onClose: () => void; user: User }) {
  const { t } = useI18n();
  return (
    <Sheet open={open} onClose={onClose} title={t("info.share.contact")}>
      <ShareContactBody user={user} />
    </Sheet>
  );
}

function ShareContactBody({ user }: { user: User }) {
  const { state, send, toast } = useApp();
  const { t } = useI18n();
  const [picking, setPicking] = useState(false);
  const first = user.name.split(" ")[0];
  const url = `${window.location.origin}/new/chat?q=${encodeURIComponent(user.handle)}`;
  const native = canShareNatively();
  const copy = (text: string, done: string) => void copyToClipboard(text).then((ok) => toast(ok ? done : t("common.copyFailed")));
  // Every block is as wide as the sheet's body and no wider: nothing here is pulled past the padding, so no edge shows.
  return (
    <div className="flex min-w-0 flex-col gap-4 px-5 pt-0.5 pb-6">
      <div className="glass w-full min-w-0 overflow-hidden rounded-[26px] pb-5">
        <div className="relative h-16 w-full" style={user.banner ? undefined : { background: bannerTone(user.hue) }}>
          {user.banner && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.banner} alt="" className="size-full object-cover" draggable={false} />
          )}
        </div>
        <div className="-mt-8 flex flex-col items-center px-5 text-center">
          <span className="rounded-full ring-4 ring-(--card)">
            <Avatar name={user.name} hue={user.hue} photo={user.photo} size={60} />
          </span>
          <p className="mt-2 max-w-full truncate text-[17px] font-semibold tracking-tight" dir="auto">{user.name}</p>
          <p className="text-[13px] text-muted-foreground"><bdi dir="ltr">@{user.handle}</bdi></p>
          <div className="mt-3.5 w-[min(200px,54vw)] rounded-[22px] p-1.5 shadow-[0_18px_40px_-22px_rgb(0_0_0/0.55)] ring-1 ring-foreground/10" data-share-qr>
            <QrPlate value={url} label={t("info.share.qr", { name: user.name })} center={<Avatar name={user.name} hue={user.hue} photo={user.photo} size={40} className="!size-full" />} />
          </div>
          <p className="mt-3 max-w-[30ch] text-[12.5px] leading-relaxed text-muted-foreground">{t("info.share.scan", { name: first })}</p>
        </div>
      </div>

      <LinkField url={url} onCopy={() => copy(url, t("info.share.copied"))} />

      <div className={cn("grid gap-2.5", native ? "grid-cols-3" : "grid-cols-2")}>
        <ShareTile icon={Send} mirror label={t("info.share.send")} onClick={() => setPicking(true)} />
        <ShareTile icon={AtSign} label={t("info.share.copyUsername")} onClick={() => copy(`@${user.handle}`, t("info.share.usernameCopied"))} />
        {native && <ShareTile icon={Share2} label={t("info.share.more")} onClick={() => void navigator.share({ title: user.name, text: t("info.share.text", { name: user.name }), url }).catch(() => {})} />}
      </div>

      <ForwardSheet
        open={picking}
        onClose={() => setPicking(false)}
        chatIds={[]}
        title={t("info.share.sendTitle", { name: first })}
        onPick={(chatId) => {
          setPicking(false);
          const target = state.chats.find((c) => c.id === chatId)?.name ?? "";
          if (send(chatId, { kind: "contact", meta: { contactId: user.id } })) toast(t("info.share.sent", { chat: target }));
        }}
      />
    </div>
  );
}

// The link itself, in a pill with a Copy button. The address reads left to right in every language.
function LinkField({ url, onCopy }: { url: string; onCopy: () => void }) {
  const { t } = useI18n();
  return (
    <div className="field flex items-center gap-2.5 rounded-full py-1.5 ps-4 pe-1.5">
      <Link2 size={15} className="shrink-0 text-muted-foreground" aria-hidden />
      <span dir="ltr" className="min-w-0 flex-1 truncate text-start text-[13.5px] select-all">{url}</span>
      <Button size="sm" variant="metal" onClick={onCopy} className="shrink-0">
        <Copy size={14} aria-hidden /> {t("common.copy")}
      </Button>
    </div>
  );
}

// "Invite via link": the group's link as a QR code to scan and a link to copy, send in one of your chats or hand to
// another app, with Reset to make a new one (the old link and code stop working). It opens once the link is loaded
// (`url`), from a tap, never from an effect.
function InviteSheet({ url, onUrl, onClose, chat }: { url: string | null; onUrl: (url: string) => void; onClose: () => void; chat: Chat }) {
  const { t } = useI18n();
  return (
    <Sheet open={!!url} onClose={onClose} title={t("groups.invite.title")}>
      {url && <InviteBody chat={chat} url={url} onUrl={onUrl} />}
    </Sheet>
  );
}

function InviteBody({ chat, url, onUrl }: { chat: Chat; url: string; onUrl: (url: string) => void }) {
  const { state, send, toast } = useApp();
  const { t, lang, errorText } = useI18n();
  const [busy, setBusy] = useState(false);
  const [picking, setPicking] = useState(false);
  const native = canShareNatively();

  const reset = async () => {
    setBusy(true);
    const res = await answered(() => inviteLinkOf(chat, true));
    setBusy(false);
    if (!res.ok) return toast(errorText(res));
    onUrl(res.url);
    toast(t("groups.invite.resetDone"));
  };

  const copy = () => void copyToClipboard(url).then((ok) => toast(t(ok ? "groups.invite.copied" : "common.copyFailed")));

  return (
    <div className="flex flex-col gap-4 px-5 pt-0.5 pb-6">
      <div className="glass flex flex-col items-center rounded-[26px] px-5 pt-5 pb-5 text-center">
        <Avatar name={chat.name} hue={chat.hue} photo={chat.photo} size={52} />
        <p className="mt-2 max-w-full truncate text-[17px] font-semibold tracking-tight" dir="auto">{chat.name}</p>
        <p className="text-[13px] text-muted-foreground">{t("info.subtitle.group", { count: chat.memberIds.length })}</p>
        <div className="mt-3.5 grid w-[min(200px,54vw)] place-items-center rounded-[22px] p-1.5 shadow-[0_18px_40px_-22px_rgb(0_0_0/0.55)] ring-1 ring-foreground/10" data-invite-qr>
          <QrPlate value={url} label={t("groups.invite.qr", { name: chat.name })} center={<Avatar name={chat.name} hue={chat.hue} photo={chat.photo} size={40} className="!size-full" />} />
        </div>
        <p className="mt-3 max-w-[30ch] text-[12.5px] leading-relaxed text-muted-foreground">{t("groups.invite.scan", { name: chat.name })}</p>
      </div>

      <LinkField url={url} onCopy={copy} />

      <div className={cn("grid gap-2.5", native ? "grid-cols-3" : "grid-cols-2")}>
        <ShareTile icon={Copy} label={t("groups.invite.copy")} onClick={copy} />
        <ShareTile icon={Send} mirror label={t("info.share.send")} onClick={() => setPicking(true)} />
        {native && <ShareTile icon={Share2} label={t("info.share.more")} onClick={() => void navigator.share({ title: chat.name, text: t("groups.invite.shareText", { name: chat.name }), url }).catch(() => {})} />}
      </div>

      <div className="flex flex-col items-center gap-1 pt-1">
        <p className="max-w-[40ch] text-center text-[12.5px] leading-relaxed text-muted-foreground">{t("groups.invite.body", { name: chat.name })}</p>
        <Button variant="danger" size="sm" disabled={busy} onClick={() => void reset()}>
          <RotateCw size={14} aria-hidden /> {t("groups.invite.reset")}
        </Button>
      </div>

      <ForwardSheet
        open={picking}
        onClose={() => setPicking(false)}
        chatIds={[chat.id]}
        title={t("groups.invite.sendTitle")}
        onPick={(chatId) => {
          setPicking(false);
          const target = state.chats.find((c) => c.id === chatId)?.name ?? "";
          if (send(chatId, { kind: "text", body: inviteText(chat, url, lang) })) toast(t("groups.invite.sent", { chat: target }));
        }}
      />
    </div>
  );
}

// ----- Media, links and documents -----

// Links in a chat's messages, newest first, for the gallery's Links tab.
const LINK = /\bhttps?:\/\/[^\s<>"'”’)]+[^\s<>"'”’).,;:!?]/gi;
interface SharedLink {
  key: string;
  url: string;
  host: string;
  at: number;
}
function linksIn(messages: Message[]): SharedLink[] {
  const out: SharedLink[] = [];
  for (const m of messages) {
    if (m.deleted || (m.kind !== "text" && !m.meta.caption)) continue;
    const text = m.kind === "text" ? m.body : (m.meta.caption ?? "");
    let i = 0;
    for (const match of text.matchAll(LINK)) {
      let host = match[0];
      try {
        host = new URL(match[0]).host.replace(/^www\./, "");
      } catch {
        // Not a URL after all; show it as written.
      }
      out.push({ key: `${m.id}-${i++}`, url: match[0], host, at: m.createdAt });
    }
  }
  return out.reverse();
}

// Media, links and documents shared in a chat, as WhatsApp's gallery shows them: three tabs, photos in a grid
// under a heading for each month (newest first), documents and links as lists with their dates. It opens on the
// tab that was tapped.
function MediaSheet({
  tab,
  onClose,
  voices,
  state,
  photos,
  photoDates,
  docs,
  links,
  onOpenPhoto,
}: {
  tab: MediaTab | null;
  onClose: () => void;
  photos: ViewerItem[];
  photoDates: number[];
  docs: Message[];
  voices: Message[];
  state: State;
  links: SharedLink[];
  onOpenPhoto: (index: number) => void;
}) {
  const { t } = useI18n();
  return (
    <Sheet open={!!tab} onClose={onClose} title={t("info.media.title")} className="md:h-[min(720px,82vh)] md:max-w-[600px]" bodyClassName="flex flex-col">
      <MediaBody initial={tab ?? "media"} photos={photos} photoDates={photoDates} docs={docs} voices={voices} state={state} links={links} onOpenPhoto={onOpenPhoto} />
    </Sheet>
  );
}

function MediaBody({ initial, photos, photoDates, docs, voices, state, links, onOpenPhoto }: { initial: MediaTab; photos: ViewerItem[]; photoDates: number[]; docs: Message[]; voices: Message[]; state: State; links: SharedLink[]; onOpenPhoto: (index: number) => void }) {
  const { t, locale, format } = useI18n();
  const [tab, setTab] = useState<MediaTab>(initial);
  const month = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" });
  // Newest month first, newest photo first inside it.
  const months: { label: string; items: { item: ViewerItem; index: number }[] }[] = [];
  for (let i = photos.length - 1; i >= 0; i--) {
    const label = month.format(photoDates[i] ?? 0);
    const last = months[months.length - 1];
    if (last && last.label === label) last.items.push({ item: photos[i], index: i });
    else months.push({ label, items: [{ item: photos[i], index: i }] });
  }
  const newestDocs = [...docs].reverse();
  const newestVoices = [...voices].reverse();
  return (
    <>
      <div className="shrink-0 px-5 pb-3">
        <Segmented
          id="media-tabs"
          label={t("info.media.title")}
          value={tab}
          onChange={setTab}
          options={[
            { value: "media", label: t("info.media.tabMedia") },
            { value: "links", label: t("info.media.tabLinks") },
            { value: "docs", label: t("info.media.tabDocs") },
            { value: "audio", label: t("info.media.tabAudio") },
          ]}
        />
      </div>
      <div className="min-h-[50dvh] flex-1 overflow-y-auto overscroll-contain px-5 pb-6 md:min-h-0">
        {tab === "media" &&
          (months.length === 0 ? (
            <Empty icon={ImageIcon} art="photos" title={t("info.media.emptyMedia")} text={t("info.media.emptyMediaText")} />
          ) : (
            months.map((m) => (
              <section key={m.label} className="mb-4">
                <h3 suppressHydrationWarning className="px-1 pt-1 pb-2 text-[12.5px] font-semibold text-muted-foreground">
                  {m.label}
                </h3>
                <div className="grid grid-cols-3 gap-1 md:grid-cols-4">
                  {m.items.map(({ item, index }) => (
                    <button
                      key={item.key}
                      data-photo={item.key}
                      onClick={() => onOpenPhoto(index)}
                      className="aspect-square overflow-hidden rounded-[10px] bg-foreground/[0.06] transition-[transform,filter] duration-150 hover:brightness-95 active:scale-[0.97]"
                      aria-label={t("media.openPhoto")}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.src} alt="" className="size-full object-cover" loading="lazy" draggable={false} />
                    </button>
                  ))}
                </div>
              </section>
            ))
          ))}
        {tab === "docs" &&
          (newestDocs.length === 0 ? (
            <Empty icon={FileText} art="docs" title={t("info.media.emptyDocs")} text={t("info.media.emptyDocsText")} />
          ) : (
            <ul role="list" className="glass divide-y divide-foreground/[0.07] overflow-hidden rounded-[22px]">
              {newestDocs.map((m) => (
                <li key={m.id}>
                  <a href={m.meta.src} download={m.meta.name} className="flex min-h-[60px] items-center gap-3.5 px-4 py-2.5 transition-colors hover:bg-foreground/[0.04] active:bg-foreground/[0.07]">
                    <span className="metal grid size-9 shrink-0 place-items-center rounded-[11px]"><FileText size={17} /></span>
                    <span className="min-w-0 flex-1">
                      <span dir="auto" className="block truncate text-start text-[15px] font-medium">{m.meta.name ?? t("thread.preview.document")}</span>
                      <span suppressHydrationWarning className="block truncate text-[12.5px] text-muted-foreground">
                        {[m.meta.size ? format.bytes(m.meta.size) : null, format.date(m.createdAt)].filter(Boolean).join(" · ")}
                      </span>
                    </span>
                    <Download size={17} aria-hidden className="shrink-0 text-muted-foreground" />
                  </a>
                </li>
              ))}
            </ul>
          ))}
        {tab === "audio" &&
          (newestVoices.length === 0 ? (
            <Empty icon={Mic} art="audio" title={t("info.media.emptyAudio")} text={t("info.media.emptyAudioText")} />
          ) : (
            <ul role="list" className="flex flex-col gap-2.5">
              {newestVoices.map((m) => (
                <li key={m.id} className="glass rounded-[22px] px-3.5 py-3">
                  <div className="mb-2 flex items-baseline justify-between gap-3 px-0.5 text-[12.5px] text-muted-foreground">
                    <span dir="auto" className="min-w-0 truncate font-medium text-foreground/80">{state.users[m.senderId]?.name ?? t("common.unknown")}</span>
                    <span suppressHydrationWarning className="shrink-0 tabular-nums">{format.date(m.createdAt)}</span>
                  </div>
                  {/* The same rules as in the chat for what loads by itself (media-gate.ts). */}
                  <MediaFrom value={mediaSourceOf(state, m.chatId, m.senderId)}>
                    <VoiceNote m={m} mine={false} state={state} stamp={null} showWho={false} />
                  </MediaFrom>
                </li>
              ))}
            </ul>
          ))}
        {tab === "links" &&
          (links.length === 0 ? (
            <Empty icon={Link2} art="links" title={t("info.media.emptyLinks")} text={t("info.media.emptyLinksText")} />
          ) : (
            <ul role="list" className="glass divide-y divide-foreground/[0.07] overflow-hidden rounded-[22px]">
              {links.map((l) => (
                <li key={l.key}>
                  <a href={l.url} target="_blank" rel="noopener noreferrer" className="flex min-h-[60px] items-center gap-3.5 px-4 py-2.5 transition-colors hover:bg-foreground/[0.04] active:bg-foreground/[0.07]">
                    <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-foreground/[0.07] text-foreground/80"><Link2 size={17} /></span>
                    <span className="min-w-0 flex-1">
                      <span dir="ltr" className="block truncate text-start text-[15px] font-medium">{l.host}</span>
                      <span dir="ltr" className="block truncate text-start text-[12.5px] text-muted-foreground">{l.url}</span>
                    </span>
                    <span suppressHydrationWarning className="shrink-0 text-[12px] text-muted-foreground">{format.date(l.at)}</span>
                  </a>
                </li>
              ))}
            </ul>
          ))}
      </div>
    </>
  );
}

// How many members chat info lists before "See all": you, the admins, then the first by name.
const MEMBERS_SHOWN = 10;
// How many rows the members sheet draws at a time; more come as the end of the list scrolls into view.
const MEMBERS_PAGE = 60;

// Every member of a group, with a search over their names, usernames and member tags. Rows are drawn a page at a time, so a
// group of thousands opens at once; each row is the same one chat info shows, with the same menu.
function MembersSheet({ open, onClose, members, row }: { open: boolean; onClose: () => void; members: User[]; row: (u: User) => ReactNode }) {
  const { t } = useI18n();
  const [q, setQ] = useState("");
  const [shown, setShown] = useState(MEMBERS_PAGE);
  const end = useRef<HTMLDivElement>(null);
  const needle = q.trim().toLowerCase().replace(/^@/, "");
  const found = needle ? members.filter((u) => u.name.toLowerCase().includes(needle) || u.handle.toLowerCase().includes(needle)) : members;
  const more = found.length > shown;
  useEffect(() => {
    const el = end.current;
    if (!open || !more || !el) return;
    const seen = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) setShown((n) => n + MEMBERS_PAGE);
    }, { rootMargin: "400px 0px" });
    seen.observe(el);
    return () => seen.disconnect();
  }, [open, more, shown]);
  const close = () => {
    onClose();
    setQ("");
    setShown(MEMBERS_PAGE);
  };
  return (
    <PickerSheet open={open} onClose={close} title={t("info.members", { count: members.length })}>
      <div className="sticky top-0 z-10 -mx-5 bg-[color-mix(in_oklab,var(--card)_88%,transparent)] px-5 pb-3 backdrop-blur-xl">
        <SearchField
          value={q}
          onChange={(v) => {
            setQ(v);
            setShown(MEMBERS_PAGE);
          }}
          placeholder={t("info.membersSearch")}
        />
      </div>
      <div data-members-sheet className="-mx-5 flex flex-col">
        {found.slice(0, shown).map(row)}
        {more && <div ref={end} aria-hidden className="h-px" />}
        {needle && found.length === 0 && <p className="px-4 py-6 text-center text-[14px] text-muted-foreground">{t("info.membersNoMatch", { query: q.trim() })}</p>}
        {needle && found.length > 0 && <p className="px-4 pt-3 pb-1 text-center text-[12.5px] text-muted-foreground tabular-nums">{t("info.membersFound", { count: found.length })}</p>}
      </div>
    </PickerSheet>
  );
}
