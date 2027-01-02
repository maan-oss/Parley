"use client";

import * as motion from "motion/react-m";
import { PICK_ROOM, PickSlot, pickSlide, SelectFoot, SelectTop } from "./select-foot";
import { changeBars } from "./select-bars";
import { useEffect, useId, useMemo, useState, type ReactNode, type Ref } from "react";
import { AnimatePresence, useIsPresent } from "motion/react";
import { AlarmClock, ArrowDownLeft, ArrowUpRight, CalendarClock, Copy, Ellipsis, Info, Link2, ListChecks, SquareCheck, Link2Off, MessageSquareText, PhoneIncoming, PhoneMissed, Star, StarOff, Trash2, Plus, X, type LucideIcon } from "lucide-react";
// The camera of a video call, drawn to match the chat header's call keys (call-glyphs.tsx).
import { PhoneGlyph as Phone, VideoGlyph as Video } from "./call-glyphs";
import { cn } from "@/lib/cn";
import type { CallLog, CallMedia, ScheduledCall, User } from "@/lib/types";
import { callableUser, openDirect, revokeCallLink } from "@/app/actions";
import { lengthOf } from "./call-bubble";
import { useI18n } from "./i18n";
import { SwipeAway } from "./swipe-away";
import { useApp, useGroupView } from "./provider";
import { Unfold, ActionMenu, Avatar, ConfirmSheet, Empty, IconButton, PageTitle, RowCard, Segmented, Sheet, spring, useNow, type MenuItem, stagger, useFirstShow, useIsSplit, useHoverGlide, PickMark } from "./ui";
import type { EmptyArtVariant } from "./empty-art";
import { Column, ScrollPage } from "./shell";
import { KeptPresence } from "./kept-presence";
import { ContactSheet, SearchField, useDirectory } from "./pickers";
import { ScheduleForm, ScheduleSheet, UpcomingCalls } from "./schedule";
import { useRouter } from "next/navigation";
import { groupCallHref } from "./call-href";
import { CallLinkEntry, CallLinkPane, CallLinkSheet, linkStatus } from "./call-link";
import { copyText, readKnownLink } from "./call-link-store";
import { RemindSheet, reminderWhen } from "./call-reminders";
import { FoldTitle, SearchBar, useSearchFold } from "./search-fold";
import { matchesQuery } from "@/lib/search-fold";


export function CallsScreen() {
  // The rows rise in the first time Calls opens in a visit; after that it shows at once, as WhatsApp does.
  const firstShow = useFirstShow("calls");
  const { state, act, toast } = useApp();
  const group = useGroupView();
  const { t, format, dir, errorText } = useI18n();
  const router = useRouter();
  const [tab, setTab] = useState<"all" | "missed">("all");
  // Searching the log by who was called, and the people to call by name, as WhatsApp's Calls search does.
  const [needle, setNeedle] = useState("");
  const fold = useSearchFold();
  const looking = needle.trim().length > 0;
  const [favPick, setFavPick] = useState(false);
  const [menu, setMenu] = useState<{ call: CallLog; x: number; y: number } | null>(null);
  const [headerMenu, setHeaderMenu] = useState<{ x: number; y: number } | null>(null);
  const [favMenu, setFavMenu] = useState<{ id: string; x: number; y: number } | null>(null);
  const [newCall, setNewCall] = useState(false);
  const [scheduling, setScheduling] = useState<{ open: boolean; call: ScheduledCall | null }>({ open: false, call: null });
  // The call link sheet: making a new link (null id), or one from the log.
  const [linkSheet, setLinkSheet] = useState<{ open: boolean; id: string | null }>({ open: false, id: null });
  const now = useNow(30_000);
  const [confirm, setConfirm] = useState<null | { title: string; body: string; label: string; danger?: boolean; run: () => void }>(null);
  // Call info: the calls an entry stands for, as WhatsApp's info page for a call lists them.
  const [info, setInfo] = useState<string[] | null>(null);
  // Choosing calls, as chats and messages are chosen (select-foot.tsx).
  const [picked, setPicked] = useState<ReadonlySet<string> | null>(null);
  const choosing = !!picked;
  const [pickMenu, setPickMenu] = useState<{ x: number; y: number } | null>(null);
  useEffect(() => {
    if (!choosing) return;
    changeBars(1);
    const key = (e: KeyboardEvent) => e.key === "Escape" && !document.querySelector("[role=menu]") && setPicked(null);
    window.addEventListener("keydown", key);
    return () => {
      changeBars(-1);
      window.removeEventListener("keydown", key);
    };
  }, [choosing]);
  const [pickTab, setPickTab] = useState(tab);
  if (pickTab !== tab) {
    setPickTab(tab);
    setPicked(null);
  }
  const togglePick = (id: string) =>
    setPicked((p) => {
      const next = new Set(p ?? []);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  const [reminding, setReminding] = useState<CallLog | null>(null);
  // On a computer Calls is two panes: the log, and beside it the call picked in the log (its info), who to call, or the rest.
  const split = useIsSplit();
  const recentList = useHoverGlide<HTMLUListElement>(0, 3);
  // On a computer the space beside the log is where calls are made: who to call (CallPad) unless a new call link, a booked
  // call or a call's info is open there in its place. Nothing opens in a window over it; on a phone each is a sheet.
  const [pane, setPane] = useState<{ kind: "link"; id: string | null; n: number } | { kind: "schedule"; call: ScheduledCall | null; n: number } | null>(null);
  const startCall = () => {
    if (!split) return setNewCall(true);
    setInfo(null);
    setPane(null);
  };
  const openLink = (id: string | null) => {
    if (!split) return setLinkSheet({ open: true, id });
    setInfo(null);
    setPane((p) => ({ kind: "link", id, n: (p?.n ?? 0) + 1 }));
  };
  const openSchedule = (call: ScheduledCall | null) => {
    if (!split) return setScheduling({ open: true, call });
    setInfo(null);
    setPane((p) => ({ kind: "schedule", call, n: (p?.n ?? 0) + 1 }));
  };

  // Missed means calls that came in and weren't answered, as in WhatsApp: not my own calls that went unanswered.
  // A voice chat shows in Calls only for the people who joined it, and is never a missed call: it rang no one.
  const calls = useMemo(() => state.calls.filter((c) => (c.voiceChat ? tab === "all" && c.result === "answered" : tab === "all" ? true : !c.link && c.direction === "in" && c.result === "missed")), [state.calls, tab]);
  // Calls in a row with the same person (or group), the same way and with the same outcome, on the same day, show as one
  // entry with a count, as WhatsApp's log does ("Ben (3)").
  const rows = useMemo(() => {
    const out: { call: CallLog; ids: string[] }[] = [];
    const key = (c: CallLog) => `${c.link ? `link:${c.link.id}` : (c.chatId ?? c.userId)}|${c.direction}|${c.result === "answered" ? "a" : "m"}|${c.media}`;
    const day = (at: number) => new Date(at).toDateString();
    for (const c of calls) {
      const last = out.at(-1);
      if (last && !c.link && key(last.call) === key(c) && day(last.call.at) === day(c.at)) last.ids.push(c.id);
      else out.push({ call: c, ids: [c.id] });
    }
    return out;
  }, [calls]);
  const nameOf = (c: CallLog) => (c.link ? t("calls.link.title") : c.chatId ? (state.chats.find((x) => x.id === c.chatId)?.name ?? "") : (state.users[c.userId]?.name ?? ""));
  const shownRows = looking ? rows.filter(({ call: c }) => matchesQuery(needle, nameOf(c), c.chatId || c.link ? undefined : state.users[c.userId]?.handle)) : rows;
  // People to call who match, beyond the ones already in the log's results.
  const inLog = new Set(shownRows.map((r) => (r.call.chatId || r.call.link ? "" : r.call.userId)));
  const callable = looking ? Object.values(state.users).filter((u) => !u.isMe && !inLog.has(u.id) && !state.blocked.includes(u.id) && matchesQuery(needle, u.name, u.handle)).sort((a, b) => a.name.localeCompare(b.name)).slice(0, 12) : [];
  // Group calls going on now in this person's groups, that they aren't in: WhatsApp's "Ongoing" card, with Join.
  const ongoing = Object.entries(group.live).flatMap(([chatId, live]) => {
    const chat = state.chats.find((c) => c.id === chatId && c.kind === "group");
    if (!chat || !live.callId || (group.chatId === chatId && group.phase === "live")) return [];
    return [{ chat, live }];
  });

  // Dialling checks the person can be called; the call screen takes it from there, and starting the call makes them a contact.
  const dial = async (id: string, media: CallMedia) => {
    const res = await callableUser(id);
    if (!res.ok) return toast(errorText(res));
    router.push(`/call/${id}?media=${media}&dir=out`);
  };
  const favorites = state.favorites.map((id) => state.users[id]).filter(Boolean);

  const callItems = (c: CallLog): MenuItem[] => {
    if (c.link) {
      const link = c.link;
      const open = linkStatus(link, now ?? 0) === "open";
      const url = readKnownLink(link.id);
      const items: MenuItem[] = [];
      if (open) items.push({ key: "join", label: t("calls.menu.join"), icon: c.media === "video" ? Video : Phone, onSelect: () => router.push(`/call-room/${link.id}`) });
      if (open && url) items.push({ key: "copy", label: t("calls.link.copy"), icon: Copy, onSelect: () => void copyText(url).then((ok) => toast(ok ? t("calls.link.copied") : t("calls.link.copyFailed"))) });
      items.push({ key: "details", label: t("calls.menu.linkDetails"), icon: Link2, onSelect: () => openLink(link.id) });
      if (open && link.creatorId === state.me.id) {
        items.push({
          key: "revoke",
          label: t("calls.link.revoke"),
          icon: Link2Off,
          danger: true,
          divider: true,
          onSelect: () =>
            setConfirm({
              title: t("calls.link.revokeTitle"),
              body: t("calls.link.revokeBody"),
              label: t("calls.link.revoke"),
              danger: true,
              run: () => void revokeCallLink(link.id).then((r) => toast(r.ok ? t("calls.link.revoked") : errorText(r))),
            }),
        });
      }
      items.push({ key: "del", label: t("calls.menu.deleteFromLog"), icon: Trash2, danger: true, divider: !(open && link.creatorId === state.me.id), onSelect: () => act({ type: "removeCall", id: c.id }) });
      return items;
    }
    const grp = c.chatId ? state.chats.find((x) => x.id === c.chatId) : undefined;
    const infoItem: MenuItem = { key: "info", label: t("calls.info.title"), icon: Info, onSelect: () => setInfo(rows.find((r) => r.call.id === c.id)?.ids ?? [c.id]) };
    if (grp) {
      return [
        infoItem,
        { key: "voice", label: t("calls.voiceCall"), icon: Phone, onSelect: () => router.push(groupCallHref(grp.id, "voice", group.live[grp.id])) },
        { key: "video", label: t("calls.videoCall"), icon: Video, onSelect: () => router.push(groupCallHref(grp.id, "video", group.live[grp.id])) },
        { key: "del", label: t("calls.menu.deleteFromLog"), icon: Trash2, danger: true, divider: true, onSelect: () => removeRow(c.id) },
      ];
    }
    const u = state.users[c.userId];
    const missed = c.direction === "in" && c.result !== "answered";
    return [
      infoItem,
      { key: "back", label: t("calls.callName", { name: u?.name.split(" ")[0] ?? t("common.unknown") }), icon: Phone, onSelect: () => void dial(c.userId, "voice") },
      { key: "video", label: t("calls.videoCall"), icon: Video, onSelect: () => void dial(c.userId, "video") },
      ...(missed ? [{ key: "remind", label: t("calls.callback.remindLong"), icon: AlarmClock, onSelect: () => setReminding(c) }] : []),
      { key: "fav", label: state.favorites.includes(c.userId) ? t("calls.menu.removeFavorite") : t("calls.menu.addFavorite"), icon: Star, onSelect: () => act({ type: "favorite", userId: c.userId, value: !state.favorites.includes(c.userId) }), divider: true },
      { key: "del", label: t("calls.menu.deleteFromLog"), icon: Trash2, danger: true, onSelect: () => removeRow(c.id) },
    ];
  };
  const pickItem = (c: CallLog): MenuItem => ({ key: "select", label: t("thread.msg.select"), icon: ListChecks, divider: true, onSelect: () => setPicked(new Set([c.id])) });
  const everyRow = () => new Set(shownRows.map((r) => r.call.id));
  const pickItems: MenuItem[] = [
    ...(picked && shownRows.some((r) => !picked.has(r.call.id)) ? [{ key: "all", label: t("settings.manage.selectAll"), icon: ListChecks, onSelect: () => setPicked(everyRow()) }] : []),
    ...(picked?.size ? [{ key: "none", label: t("settings.manage.selectNone"), icon: X, onSelect: () => setPicked(new Set()) }] : []),
  ];
  // Deleting an entry that stands for several calls deletes them all.
  const removeRow = (id: string) => {
    for (const x of rows.find((r) => r.call.id === id)?.ids ?? [id]) act({ type: "removeCall", id: x });
  };

  const headerItems: MenuItem[] = [
    { key: "call", label: t("calls.shortcuts.call"), icon: Phone, onSelect: startCall },
    { key: "link", label: t("calls.link.new"), icon: Link2, onSelect: () => openLink(null) },
    { key: "schedule", label: t("calls.header.schedule"), icon: CalendarClock, onSelect: () => openSchedule(null) },
    { key: "fav", label: t("calls.menu.manageFavorites"), icon: Star, onSelect: () => setFavPick(true), divider: true },
    ...(shownRows.length
      ? [
          { key: "select", label: t("thread.msg.select"), icon: SquareCheck, divider: true, onSelect: () => setPicked(new Set()) },
          { key: "all", label: t("settings.manage.selectAll"), icon: ListChecks, onSelect: () => setPicked(everyRow()) },
        ]
      : []),
    ...(state.calls.length
      ? [
          {
            key: "clear",
            label: t("calls.menu.clearLog"),
            icon: Trash2,
            danger: true,
            divider: true,
            onSelect: () =>
              setConfirm({
                title: t("calls.clear.title"),
                body: t("calls.clear.body"),
                label: t("calls.menu.clearLog"),
                danger: true,
                run: () => {
                  act({ type: "clearCalls" });
                  toast(t("calls.logCleared"));
                },
              }),
          },
        ]
      : []),
  ];
  const menuTitle = (c: CallLog) => (c.link ? t("calls.link.title") : (c.chatId ? state.chats.find((x) => x.id === c.chatId)?.name : state.users[c.userId]?.name) ?? undefined);

  const log = (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <AnimatePresence initial={false}>
        {picked && (
          <SelectTop
            key="select"
            count={t("chats.selected", { count: picked.size })}
            closeLabel={t("chats.select.cancel")}
            onClose={() => setPicked(null)}
            more={<IconButton label={t("common.more")} icon={Ellipsis} tone="bar" aria-haspopup="menu" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setPickMenu({ x: dir === "rtl" ? r.left : r.right - 264, y: r.bottom + 6 }); }} />}
          />
        )}
        {picked && (
          <SelectFoot
            key="foot"
            label={t("chats.select.bar")}
            keys={[{ key: "delete", label: t("common.delete"), icon: Trash2, danger: true, disabled: !picked.size, run: () => { for (const id of picked) removeRow(id); setPicked(null); } }]}
          />
        )}
      </AnimatePresence>
      <div inert={choosing || undefined} className={cn("transition-opacity duration-200", choosing && "opacity-0")}>
      <FoldTitle fold={fold}>
        <PageTitle
          title={t("calls.title")}
          trailing={
            <>
              <IconButton label={t("calls.header.options")} icon={Ellipsis} tone="bar" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setHeaderMenu({ x: dir === "rtl" ? r.left : r.right - 264, y: r.bottom + 6 }); }} />
              <IconButton label={t("calls.header.newCall")} icon={Plus} tone="bar" onClick={startCall} />
            </>
          }
        />
      </FoldTitle>
      </div>
      <SearchBar fold={fold} className="px-4 pb-3 md:px-6" value={needle} onValue={setNeedle} placeholder={t("common.search")} />
      <div data-search-moves className="flex min-h-0 flex-1 flex-col">
      <ScrollPage drop="calls">
        <div data-search-aside="" data-aside-away={fold.on ? "" : undefined} className="px-4 md:px-6">
          <Segmented id="calls-seg" label={t("calls.filter.label")} options={[{ value: "all", label: t("calls.filter.all") }, { value: "missed", label: t("calls.filter.missed") }]} value={tab} onChange={setTab} />
        </div>

        {/* While searching, only what is found: the shortcuts, links and booked calls step aside. On a phone they go as the
            search lifts, in the lift's own move (search-fold.tsx, data-search-aside); typing on a computer folds them away. */}
        <AnimatePresence initial={false}>
          {(fold.on || !looking) && (
            <Unfold
              key="extras"
              data-search-aside=""
              data-aside-away={fold.on ? "" : undefined}
            >
        {/* Your favourites, a tap from a call, when there are some. Calling someone, scheduling and picking favourites are in the
            … and the + at the top, on a computer as on a phone. */}
        {/* The row has room above and below its circles, so a hover ring or shadow is never cut off by the scroll box. */}
        <div role="group" aria-label={t("calls.shortcuts.label")} className={cn("no-scrollbar mt-2 -mb-3 gap-2 overflow-x-auto px-4 pt-3 pb-4 md:gap-4 md:px-6", favorites.length > 0 ? "flex" : "hidden")}>
          {/* A favourite added or taken off grows in or shrinks away where it is, and the ones after it slide along. A right-click
              (or a long press) on one offers calling them by video, or taking them off. */}
          <AnimatePresence initial={false} mode="popLayout">
            {favorites.map((u, i) => (
              <motion.button
                key={u.id}
                layout="position"
                initial={firstShow ? { opacity: 0 } : { opacity: 0, transform: "scale(0.6)" }}
                animate={{ opacity: 1, transform: "translateY(0px) scale(1)", transitionEnd: { transform: "none" } }}
                exit={{ opacity: 0, transform: "scale(0.6)", transition: { type: "spring", visualDuration: 0.22, bounce: 0 } }}
                transition={{ ...FAV_MOVE, delay: firstShow ? stagger(i, 0.04) : 0 }}
                onClick={() => void dial(u.id, "voice")}
                onContextMenu={(e) => {
                  e.preventDefault();
                  setFavMenu({ id: u.id, x: e.clientX, y: e.clientY });
                }}
                className="group flex w-[76px] shrink-0 flex-col items-center gap-1.5 select-none [-webkit-touch-callout:none]"
              >
                <span className="relative rounded-full transition-[scale] duration-150 group-active:scale-[0.96]">
                  <Avatar name={u.name} hue={u.hue} photo={u.photo} size={60} online={u.online} mode={u.mode} />
                </span>
                <span className="w-full truncate text-center text-[12.5px] font-medium">{u.name.split(" ")[0]}</span>
              </motion.button>
            ))}
          </AnimatePresence>
        </div>

        {ongoing.length > 0 && (
          <>
            <h3 className="px-4 pt-6 pb-2 text-[13px] font-semibold text-muted-foreground md:px-6">{t("calls.ongoing.title")}</h3>
            <ul role="list" aria-label={t("calls.ongoing.title")} className="mx-0 md:mx-2">
              {ongoing.map(({ chat, live }) => (
                <li key={chat.id} className="flex items-center gap-3.5 px-4 py-2.5 md:rounded-2xl md:px-3">
                  <Avatar name={chat.name} hue={chat.hue} photo={chat.photo} size={48} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15.5px] font-semibold">{chat.name}</span>
                    <span className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
                      {live.media === "video" ? <Video size={14} aria-hidden /> : <Phone size={14} aria-hidden />}
                      <span className="truncate">{t(live.media === "video" ? "calls.ongoing.video" : "calls.ongoing.voice")} · {t("calls.participants.title", { count: live.count })}</span>
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => router.push(groupCallHref(chat.id, live.media, live))}
                    aria-label={live.members?.includes(state.me.id) ? t("calls.start.joinHereLabel") : t("calls.ongoing.joinName", { name: chat.name })}
                    className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-(--call-accept) px-4 text-[14px] font-semibold text-white transition-[transform,background-color] hover:bg-(--call-accept-hover) active:scale-[0.96]"
                  >
                    {live.media === "video" ? <Video size={15} aria-hidden /> : <Phone size={15} fill="currentColor" strokeWidth={1.4} aria-hidden />}
                    {live.members?.includes(state.me.id) ? t("calls.start.joinHere") : t("calls.ongoing.join")}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}

        <UpcomingCalls onEdit={openSchedule} />
            </Unfold>
          )}
        </AnimatePresence>

        {/* No heading over nothing: with no calls the empty picture says it. */}
        {shownRows.length > 0 && <h3 className="px-4 pt-6 pb-2 text-[13px] font-semibold text-muted-foreground md:px-6">{t("calls.recent")}</h3>}
        <ul ref={recentList} data-hover-glide="card" role="list" aria-label={t("calls.recent")} className="relative mx-0 md:mx-2">
          {/* Switching between All and Missed, the calls that stay glide to their new places and the others fade out, rather
              than the list jumping. */}
          <KeptPresence initial={false} mode="popLayout">
          {shownRows.map(({ call: c, ids }, i) => {
            const link = c.link;
            if (link) {
              return (
                <motion.li key={c.id} layout="position" layoutDependency={tab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.14 } }} transition={{ ...spring, delay: firstShow ? stagger(i) : 0 }}>
                  <div className="relative" data-call-row={c.id} style={pickPad(choosing, 0)}>
                  <PickSlot on={choosing} picked={!!picked?.has(c.id)} className="start-4" />
                  {choosing && <button type="button" role="checkbox" aria-checked={!!picked?.has(c.id)} aria-label={t("calls.link.title")} onClick={() => togglePick(c.id)} className="absolute inset-0 z-[2] rounded-2xl" />}
                  <CallLinkEntry call={{ ...c, link }} onOpen={() => openLink(link.id)} onMenu={(x, y) => setMenu({ call: c, x, y })} />
                  </div>
                </motion.li>
              );
            }
            const grp = c.chatId ? state.chats.find((x) => x.id === c.chatId) : undefined;
            const who = grp ?? state.users[c.userId];
            if (!who) return null;
            // The arrow is green for a call that was answered, either way, and red for one that wasn't. Only a missed call's name is red.
            const missedIn = c.direction === "in" && c.result !== "answered";
            const Arrow = c.direction === "in" ? (missedIn ? PhoneMissed : ArrowDownLeft) : ArrowUpRight;
            const outcome = c.result === "declined" ? t("calls.log.declined") : c.result === "missed" ? (c.direction === "in" ? t("calls.log.missed") : t("calls.log.noAnswer")) : null;
            const reminder = !grp && now ? state.callbacks.find((r) => r.callId === c.id && r.at > now) : undefined;
            const facts = [
              // A group's picture and name already say it was the group's call; a voice chat is named, as it rang no one.
              ...(c.voiceChat ? [t("group-call.voiceChat.title")] : []),
              c.direction === "in" ? t("calls.log.incoming") : t("calls.log.outgoing"),
              ...(outcome ? [outcome] : []),
              ...(c.duration ? [format.callDuration(c.duration)] : []),
            ];
            const callBack = () => (grp ? router.push(groupCallHref(grp.id, c.media, group.live[grp.id])) : void dial(c.userId, c.media));
            return (
              <motion.li key={c.id} layout="position" layoutDependency={tab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.14 } }} transition={{ ...spring, delay: firstShow ? stagger(i) : 0 }}>
                <SwipeAway enabled={!choosing} onGone={() => removeRow(c.id)}>
                <div
                  data-call-row={c.id}
                  style={pickPad(choosing)}
                  className="group relative flex items-center gap-1 px-3 select-none active:bg-foreground/[0.1] [-webkit-touch-callout:none] md:rounded-2xl md:px-1 md:active:bg-transparent"
                  // Under the pointer: the list's one card, which glides from row to row (useHoverGlide).
                  data-glide-row={split && info?.[0] === c.id ? "off" : ""}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    if (choosing) return;
                    setMenu({ call: c, x: e.clientX, y: e.clientY });
                  }}
                >
                  {/* On a computer the open call sits on a raised card, as the open chat does. */}
                  <RowCard on={split && info?.[0] === c.id} />
                  <PickSlot on={choosing} picked={!!picked?.has(c.id)} className="start-4" />
                  {choosing && <button type="button" role="checkbox" aria-checked={!!picked?.has(c.id)} aria-label={who.name} onClick={() => togglePick(c.id)} className="absolute inset-0 z-[2] rounded-2xl" />}
                  {/* The row opens the call's menu (call back, video, favourite, delete); the button at the end calls back at once. On a
                      computer it opens the call's info beside the log, and the menu is a right-click. */}
                  <button
                    type="button"
                    aria-current={split && info?.[0] === c.id ? "true" : undefined}
                    onClick={(e) => (split ? setInfo(ids) : setMenu({ call: c, x: e.clientX || e.currentTarget.getBoundingClientRect().left + 24, y: e.clientY || e.currentTarget.getBoundingClientRect().bottom }))}
                    className="relative flex min-w-0 flex-1 items-center gap-3.5 rounded-2xl px-2 py-2.5 text-start outline-none"
                  >
                    <Avatar name={who.name} hue={who.hue} photo={who.photo} size={48} />
                    <span className="min-w-0 flex-1">
                      <span className={cn("block truncate text-[15.5px] font-semibold", missedIn && "text-(--danger)")}>
                        {who.name}
                        {ids.length > 1 && <span className="font-normal"> {t("calls.log.repeat", { count: format.number(ids.length) })}</span>}
                      </span>
                      {/* One line, so every row is the same height: the facts give way first, the time always shows. */}
                      <span className="mt-0.5 flex items-center gap-1.5 text-[13px] leading-[18px] text-muted-foreground">
                        <Arrow size={15} strokeWidth={2.3} className={cn("shrink-0", !missedIn && "rtl:-scale-x-100", c.result === "answered" ? "text-(--fresh-ink)" : "text-(--danger)")} aria-hidden />
                        <span className="min-w-0 truncate">{facts.join(" · ")}</span>
                        <span suppressHydrationWarning className="shrink-0">
                          · {format.listTime(c.at)}
                        </span>
                      </span>
                      {/* A reminder to call back, set on this call. */}
                      {reminder && now && (
                        <span className="mt-0.5 flex items-center gap-1.5 text-[12.5px] font-medium text-(--fresh-ink)" suppressHydrationWarning>
                          <AlarmClock size={13} strokeWidth={2.3} className="shrink-0" aria-hidden />
                          {t("calls.callback.bubble", { when: reminderWhen(reminder.at, now, t, format) })}
                        </span>
                      )}
                    </span>
                  </button>
                  <IconButton
                    label={c.media === "video" ? t("calls.log.callVideo", { name: who.name }) : t("calls.log.callVoice", { name: who.name })}
                    icon={c.media === "video" ? Video : Phone}
                    tone="ghost"
                    size="md"
                    onClick={callBack}
                  />
                </div>
                </SwipeAway>
              </motion.li>
            );
          })}
          </KeptPresence>
        </ul>
        {callable.length > 0 && (
          <section aria-labelledby="calls-search-people">
            <h3 id="calls-search-people" className="px-4 pt-6 pb-2 text-[13px] font-semibold text-muted-foreground md:px-6">{t("thread.contactSheet.contacts")}</h3>
            <ul role="list" className="mx-0 md:mx-2">
              {callable.map((u) => (
                <motion.li key={u.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={spring} className="flex items-center gap-1 px-3 md:px-1">
                  <span className="flex min-w-0 flex-1 items-center gap-3.5 px-2 py-2.5">
                    <Avatar name={u.name} hue={u.hue} photo={u.photo} size={48} online={u.online} mode={u.mode} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15.5px] font-semibold">{u.name}</span>
                      <span className="block truncate text-[13px] text-muted-foreground"><bdi dir="ltr">@{u.handle}</bdi></span>
                    </span>
                  </span>
                  <IconButton label={t("calls.log.callVoice", { name: u.name })} icon={Phone} tone="ghost" size="md" onClick={() => void dial(u.id, "voice")} />
                  <IconButton label={t("calls.log.callVideo", { name: u.name })} icon={Video} tone="ghost" size="md" onClick={() => void dial(u.id, "video")} />
                </motion.li>
              ))}
            </ul>
          </section>
        )}
        {looking && shownRows.length === 0 && callable.length === 0 && <p className="px-8 pt-10 text-center text-[14px] text-muted-foreground">{t("calls.pick.noMatch")}</p>}
        {!looking && calls.length === 0 && <QuietEmpty icon={tab === "missed" ? PhoneMissed : PhoneIncoming} art="calls" title={tab === "missed" ? t("calls.empty.missed") : t("calls.empty.all")} text={tab === "missed" ? undefined : t("calls.empty.text")} />}
      </ScrollPage>
      </div>
    </div>
  );
  const onInfoCall = (c: CallLog, media: CallMedia) => (c.chatId ? router.push(groupCallHref(c.chatId, media, group.live[c.chatId])) : void dial(c.userId, media));

  return (
    <>
      {split ? (
        <div data-screen="calls" className="flex min-h-0 min-w-0 flex-1">
          <div className="flex min-h-0 w-(--pane-w,360px) shrink-0 flex-col border-e border-foreground/[0.07] bg-surface">{log}</div>
          <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
            <AnimatePresence mode="popLayout" initial={false}>
              <PaneSwap key={info ? `info-${info[0]}` : pane ? `${pane.kind}-${pane.n}` : "call"}>
                {info ? (
                  <>
                    <PageTitle title={t("calls.info.title")} trailing={<IconButton label={t("common.close")} icon={X} tone="ghost" onClick={() => setInfo(null)} />} />
                    <div className="scroll-edge min-h-0 flex-1 overflow-y-auto">
                      <div className="mx-auto w-full max-w-[460px] pt-4">
                        <CallInfoBody ids={info} onClose={() => setInfo(null)} onCall={onInfoCall} />
                      </div>
                    </div>
                  </>
                ) : pane?.kind === "link" ? (
                  <CallLinkPane linkId={pane.id} onClose={() => setPane(null)} frame={(title, body) => <PaneForm title={title} onClose={() => setPane(null)}>{body}</PaneForm>} />
                ) : pane?.kind === "schedule" ? (
                  <PaneForm title={pane.call ? t("calls.schedule.editTitle") : t("calls.schedule.title")} onClose={() => setPane(null)}>
                    <ScheduleForm initial={pane.call} onDone={() => setPane(null)} pane />
                  </PaneForm>
                ) : (
                  <CallPad onDial={(id, media) => void dial(id, media)} />
                )}
              </PaneSwap>
            </AnimatePresence>
          </div>
        </div>
      ) : (
        <Column screen="calls">{log}</Column>
      )}

      <ContactSheet
        open={newCall}
        onClose={() => setNewCall(false)}
        title={t("calls.pick.title")}
        emptyText={t("calls.pick.noMatch")}
        onPick={(id) => {
          setNewCall(false);
          void dial(id, "voice");
        }}
      />
      <FavoritesPicker open={favPick} onClose={() => setFavPick(false)} />
      <ScheduleSheet open={scheduling.open} onClose={() => setScheduling((s) => ({ ...s, open: false }))} initial={scheduling.call} />
      <CallLinkSheet open={linkSheet.open} onClose={() => setLinkSheet((s) => ({ ...s, open: false }))} linkId={linkSheet.id} />
      <ConfirmSheet state={confirm} onClose={() => setConfirm(null)} />
      <RemindSheet call={reminding} open={!!reminding} onClose={() => setReminding(null)} />
      <CallInfoSheet ids={split ? null : info} onClose={() => setInfo(null)} onCall={onInfoCall} />
      <ActionMenu open={!!menu} onClose={() => setMenu(null)} items={menu ? [...callItems(menu.call).slice(0, -1), pickItem(menu.call), ...callItems(menu.call).slice(-1)] : []} title={menu ? menuTitle(menu.call) : undefined} anchor={menu ? { x: menu.x, y: menu.y } : null} />
      <ActionMenu open={!!pickMenu} onClose={() => setPickMenu(null)} items={pickItems} anchor={pickMenu} />
      <ActionMenu open={!!headerMenu} onClose={() => setHeaderMenu(null)} items={headerItems} anchor={headerMenu} />
      <ActionMenu
        open={!!favMenu}
        onClose={() => setFavMenu(null)}
        title={favMenu ? state.users[favMenu.id]?.name : undefined}
        anchor={favMenu ? { x: favMenu.x, y: favMenu.y } : null}
        items={
          favMenu
            ? [
                { key: "voice", label: t("calls.voiceCall"), icon: Phone, onSelect: () => void dial(favMenu.id, "voice") },
                { key: "video", label: t("calls.videoCall"), icon: Video, onSelect: () => void dial(favMenu.id, "video") },
                { key: "unfav", label: t("calls.menu.removeFavorite"), icon: StarOff, danger: true, divider: true, onSelect: () => act({ type: "favorite", userId: favMenu.id, value: false }) },
              ]
            : []
        }
      />
    </>
  );
}

// A form beside the log on a computer (a new call link, a booked call): its title over the same column as the form, with a
// close that goes back to who to call. The form's own button stays at the foot of the pane as it does at a sheet's.
// What the space beside the log shows, changing over: the new one rises in as the old one fades. The one going can't be
// reached while it fades (a press, a key or a screen reader finds only the one coming), so two of the same are never there
// at once.
// The ref is passed on to the moving element: AnimatePresence's popLayout lifts the one going out of the layout through it, so
// the one coming in takes the whole space from its first frame (without it both shared the space, the new one starting in
// the lower half and jumping to the top as the old one went). A plain crossfade: neither moves.
// The row moves over for the circle, on the one curve all of choosing has.
const pickPad = (on: boolean, base = 12): React.CSSProperties => ({ paddingInlineStart: on ? base + PICK_ROOM + 4 : undefined, transition: pickSlide(on).transition });

function PaneSwap({ children, ref }: { children: ReactNode; ref?: Ref<HTMLDivElement> }) {
  const present = useIsPresent();
  return (
    <motion.div
      ref={ref}
      inert={!present}
      aria-hidden={!present || undefined}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.14, ease: [0.4, 0, 1, 1] } }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="flex min-h-0 flex-1 flex-col"
    >
      {children}
    </motion.div>
  );
}

function PaneForm({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const { t } = useI18n();
  const heading = useId();
  return (
    // A region named by its title, so it can be found as the sheet it stands in for on a phone; Escape closes it, as it
    // closes the sheet (a menu or picker open inside it takes its own Escape first).
    <div
      data-calls-pane
      role="region"
      aria-labelledby={heading}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || e.defaultPrevented) return;
        e.preventDefault();
        onClose();
      }}
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="scroll-edge min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex min-h-full w-full max-w-[560px] flex-col px-4">
          <div className="flex items-center gap-3 px-5 pt-6 pb-4 md:px-6">
            <h1 id={heading} className="min-w-0 flex-1 text-[26px] leading-[1.2] font-bold tracking-[-0.02em]">{title}</h1>
            <IconButton label={t("common.close")} icon={X} tone="ghost" onClick={onClose} />
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

// A favourite coming, going or moving along the row: a smooth spring, no bounce.
const FAV_MOVE = { type: "spring", visualDuration: 0.3, bounce: 0 } as const;

// Beside the log on a computer: who to call. A search by name or username, then your favourites and the people you know,
// each with a voice and a video key, so a call is one press from here.
function CallPad({ onDial, onClose }: { onDial: (id: string, media: CallMedia) => void; onClose?: () => void }) {
  const { state } = useApp();
  const t = useI18n().t;
  const [q, setQ] = useState("");
  const { results, searching } = useDirectory(q);
  const needle = q.trim().toLowerCase();
  const fits = (u: User) => !u.isMe && (!needle || u.name.toLowerCase().includes(needle) || u.handle.includes(needle));
  const favs = state.favorites.map((id) => state.users[id]).filter((u): u is User => !!u && fits(u));
  const favIds = new Set(favs.map((u) => u.id));
  const known = Object.values(state.users)
    .filter((u) => fits(u) && !favIds.has(u.id))
    .sort((a, b) => a.name.localeCompare(b.name));
  const knownIds = new Set(Object.keys(state.users));
  const others = needle ? results.filter((u) => !u.isMe && !knownIds.has(u.id)) : [];
  const nothing = !favs.length && !known.length && !others.length;
  const group = (title: string, people: User[]) =>
    people.length > 0 && (
      <section className="mt-5 first:mt-3">
        <h4 className="mb-1 px-2 text-[12.5px] font-semibold text-muted-foreground">{title}</h4>
        <ul role="list" className="flex flex-col">
          {people.map((u) => (
            <li key={u.id} className="group flex items-center gap-3.5 rounded-2xl px-2 py-2 transition-colors hover:bg-foreground/[0.065]">
              <Avatar name={u.name} hue={u.hue} photo={u.photo} size={44} online={u.online} mode={u.mode} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15.5px] font-medium">{u.name}</span>
                <span className="block truncate text-[13px] text-muted-foreground"><bdi dir="ltr">@{u.handle}</bdi></span>
              </span>
              <IconButton label={t("calls.log.callVoice", { name: u.name })} icon={Phone} tone="ghost" size="md" onClick={() => onDial(u.id, "voice")} />
              <IconButton label={t("calls.log.callVideo", { name: u.name })} icon={Video} tone="ghost" size="md" onClick={() => onDial(u.id, "video")} />
            </li>
          ))}
        </ul>
      </section>
    );
  return (
    <div className="scroll-edge min-h-0 flex-1 overflow-y-auto">
      {/* The title over the same column as the search and the people, not at the pane's edge. */}
      <div className="mx-auto w-full max-w-[520px] px-4 pt-3 pb-10">
        <div className="flex items-center gap-3 pt-3 pb-4">
          <h1 className="min-w-0 flex-1 text-[26px] leading-[1.2] font-bold tracking-[-0.02em]">{t("calls.pick.title")}</h1>
          {onClose && <IconButton label={t("common.close")} icon={X} tone="ghost" onClick={onClose} />}
        </div>
        <SearchField value={q} onChange={setQ} placeholder={t("chats.group.search")} />
        {group(t("calls.shortcuts.favorites"), favs)}
        {group(t("thread.contactSheet.contacts"), known)}
        {group(t("chats.new.onParley"), others)}
        {searching && <p className="px-2 pt-4 text-[13px] text-muted-foreground">{t("common.searching")}</p>}
        {!searching && nothing && <p className="px-2 pt-8 text-center text-[14px] text-muted-foreground">{needle ? t("calls.pick.noMatch") : t("thread.contactSheet.empty")}</p>}
      </div>
    </div>
  );
}

function FavoritesPicker({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, act } = useApp();
  const t = useI18n().t;
  const people = Object.values(state.users).filter((u) => !u.isMe);
  return (
    <Sheet open={open} onClose={onClose} title={t("calls.favorites.title")}>
      {people.length === 0 ? (
        <Empty compact icon={Star} art="favourites" title={t("chats.favorites.none")} text={t("chats.favorites.noneText")} />
      ) : (
        <ul role="list" className="px-3 pb-6">
          {people.map((u) => {
            const on = state.favorites.includes(u.id);
            return (
              <li key={u.id}>
                <button onClick={() => act({ type: "favorite", userId: u.id, value: !on })} className="flex w-full items-center gap-3.5 rounded-2xl px-2 py-2.5 text-start hover:bg-foreground/[0.065]">
                  <Avatar name={u.name} hue={u.hue} photo={u.photo} size={42} />
                  <span className="flex-1 truncate text-[15.5px] font-medium">{u.name}</span>
                  <PickMark on={on} size={24} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Sheet>
  );
}

// An empty list here is the app's one empty design (Empty, ui.tsx).
function QuietEmpty({ icon, title, text, art }: { icon: LucideIcon; title: string; text?: string; art?: EmptyArtVariant }) {
  return <Empty icon={icon} title={title} text={text} art={art} />;
}



// Call info, as WhatsApp's: who (or which group), Message, Voice and Video, and each call the entry stands for with its day,
// time, which way it went and how long it lasted (or that it was missed, declined or not answered).
function CallInfoSheet({ ids, onClose, onCall }: { ids: string[] | null; onClose: () => void; onCall: (c: CallLog, media: CallMedia) => void }) {
  const { state } = useApp();
  const t = useI18n().t;
  const first = (ids ?? []).map((id) => state.calls.find((c) => c.id === id)).find((c): c is CallLog => !!c);
  return (
    <Sheet open={!!ids && !!first} onClose={onClose} title={t("calls.info.title")}>
      {ids && <CallInfoBody ids={ids} onClose={onClose} onCall={onCall} />}
    </Sheet>
  );
}

// What call info shows, in its sheet on a phone or beside the log on a computer.
function CallInfoBody({ ids, onClose, onCall }: { ids: string[]; onClose: () => void; onCall: (c: CallLog, media: CallMedia) => void }) {
  const { state, toast } = useApp();
  const { t, format, errorText } = useI18n();
  const router = useRouter();
  const calls = ids.map((id) => state.calls.find((c) => c.id === id)).filter((c): c is CallLog => !!c);
  const first = calls[0];
  const grp = first?.chatId ? state.chats.find((x) => x.id === first.chatId) : undefined;
  const user = first && !grp ? state.users[first.userId] : undefined;
  const name = grp?.name ?? user?.name ?? t("common.unknown");
  const message = async () => {
    if (!first) return;
    onClose();
    if (grp) return router.push(`/chats/${grp.id}`);
    const r = await openDirect(first.userId);
    if (!r.ok) return toast(errorText(r));
    router.push(`/chats/${r.chatId}`);
  };
  const outcome = (c: CallLog) => {
    if (c.result === "answered") return lengthOf(c.duration, t);
    if (c.direction === "in") return t("calls.filter.missed");
    return c.result === "declined" ? t("calls.log.declined") : t("calls.end.noAnswer");
  };
  if (!first) return null;
  return (
        <div className="px-5 pb-6 md:px-6">
          <div className="flex flex-col items-center gap-2 pt-1 text-center">
            <Avatar name={name} hue={grp?.hue ?? user?.hue ?? 200} photo={grp?.photo ?? user?.photo} size={72} />
            <p className="max-w-full truncate text-[18px] font-semibold">{name}</p>
          </div>
          <div className="mt-4 flex justify-center gap-3">
            {[
              { key: "msg", label: t("calls.incoming.message"), icon: MessageSquareText, run: () => void message() },
              { key: "voice", label: t("calls.voice"), icon: Phone, run: () => { onClose(); onCall(first, "voice"); } },
              { key: "video", label: t("calls.video"), icon: Video, run: () => { onClose(); onCall(first, "video"); } },
            ].map((b) => (
              <button key={b.key} type="button" onClick={b.run} className="glass flex w-[92px] flex-col items-center gap-1.5 rounded-[18px] py-3 text-[13px] font-medium transition-transform active:scale-[0.96]">
                <b.icon size={20} strokeWidth={1.9} className="text-(--fresh-ink)" aria-hidden />
                {b.label}
              </button>
            ))}
          </div>
          <p className="mt-5 px-1 text-[13px] font-semibold text-muted-foreground" suppressHydrationWarning>
            {format.dayLabel(first.at)}
          </p>
          <ul className="mt-1.5">
            {calls.map((c) => {
              const missed = c.result !== "answered";
              const Arrow = c.direction === "out" ? ArrowUpRight : ArrowDownLeft;
              return (
                <li key={c.id} className="flex items-center gap-3 px-1 py-2.5">
                  <Arrow size={18} strokeWidth={2.2} className={cn("shrink-0", missed ? "text-(--danger)" : "text-(--fresh-ink)")} aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px]">{c.direction === "out" ? t("calls.log.outgoing") : t("calls.log.incoming")}</span>
                    <span className="block text-[13px] text-muted-foreground" suppressHydrationWarning>
                      {format.clock(c.at)}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1.5 text-[13.5px] text-muted-foreground">
                    {c.media === "video" ? <Video size={15} aria-hidden /> : <Phone size={15} aria-hidden />}
                    {outcome(c)}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
  );
}
