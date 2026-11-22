"use client";

import * as motion from "motion/react-m";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { AnimatePresence } from "motion/react";
import { AlarmClock, ArrowDownLeft, ArrowUpRight, CalendarClock, ChevronLeft, ChevronRight, Copy, Delete, Ellipsis, Grid3x3, Info, Link2, Link2Off, MessageSquareText, Phone, PhoneIncoming, PhoneMissed, Star, Trash2, Plus, X, type LucideIcon } from "lucide-react";
// The camera of a video call, drawn to match the chat header's call keys (call-glyphs.tsx).
import { VideoGlyph as Video } from "./call-glyphs";
import { cn } from "@/lib/cn";
import type { CallLog, CallMedia, Id, ScheduledCall, State, User } from "@/lib/types";
import { callableUser, openDirect, revokeCallLink } from "@/app/actions";
import { lengthOf } from "./call-bubble";
import { useI18n } from "./i18n";
import { useApp, useGroupView } from "./provider";
import { ActionMenu, Avatar, Button, ConfirmSheet, Empty, IconButton, PageTitle, Segmented, Sheet, spring, useNow, type MenuItem, stagger, useFirstShow, Tick, useIsSplit, FitText } from "./ui";
import type { EmptyArtVariant } from "./empty-art";
import { Column, ScrollPage } from "./shell";
import { ContactSheet, useDirectory } from "./pickers";
import { UpcomingCalls } from "./schedule";
import { useRouter } from "next/navigation";
import { groupCallHref } from "./call-href";
import { CallLinkEntry, CallLinkSheet, NewCallLinkRow, linkStatus } from "./call-link";
import { copyText, readKnownLink } from "./call-link-store";
import { RemindSheet, reminderWhen } from "./call-reminders";

const KEYS = [
  ["1", ""], ["2", "ABC"], ["3", "DEF"],
  ["4", "GHI"], ["5", "JKL"], ["6", "MNO"],
  ["7", "PQRS"], ["8", "TUV"], ["9", "WXYZ"],
  ["*", ""], ["0", "+"], ["#", ""],
];

export function CallsScreen() {
  // The rows rise in the first time Calls opens in a visit; after that it shows at once, as WhatsApp does.
  const firstShow = useFirstShow("calls");
  const { state, act, toast } = useApp();
  const group = useGroupView();
  const { t, format, dir, errorText } = useI18n();
  const router = useRouter();
  const [tab, setTab] = useState<"all" | "missed">("all");
  const [keypad, setKeypad] = useState(false);
  const [favPick, setFavPick] = useState(false);
  const [menu, setMenu] = useState<{ call: CallLog; x: number; y: number } | null>(null);
  const [headerMenu, setHeaderMenu] = useState<{ x: number; y: number } | null>(null);
  const [newCall, setNewCall] = useState(false);
  const [scheduling, setScheduling] = useState<{ open: boolean; call: ScheduledCall | null }>({ open: false, call: null });
  // The call link sheet: making a new link (null id), or one from the log.
  const [linkSheet, setLinkSheet] = useState<{ open: boolean; id: string | null }>({ open: false, id: null });
  const now = useNow(30_000);
  const [confirm, setConfirm] = useState<null | { title: string; body: string; label: string; danger?: boolean; run: () => void }>(null);
  // Call info: the calls an entry stands for, as WhatsApp's info page for a call lists them.
  const [info, setInfo] = useState<string[] | null>(null);
  const [reminding, setReminding] = useState<CallLog | null>(null);
  // On a computer Calls is two panes: the log, and beside it the keypad, or the call picked in the log (its info).
  const split = useIsSplit();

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
      items.push({ key: "details", label: t("calls.menu.linkDetails"), icon: Link2, onSelect: () => setLinkSheet({ open: true, id: link.id }) });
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
  // Deleting an entry that stands for several calls deletes them all.
  const removeRow = (id: string) => {
    for (const x of rows.find((r) => r.call.id === id)?.ids ?? [id]) act({ type: "removeCall", id: x });
  };

  const headerItems: MenuItem[] = [
    { key: "schedule", label: t("calls.header.schedule"), icon: CalendarClock, onSelect: () => setScheduling({ open: true, call: null }) },
    { key: "keypad", label: t("calls.header.keypad"), icon: Grid3x3, onSelect: () => setKeypad(true), divider: true },
    { key: "fav", label: t("calls.menu.manageFavorites"), icon: Star, onSelect: () => setFavPick(true) },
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
    <>
      <PageTitle
        title={t("calls.title")}
        trailing={
          <>
            <IconButton label={t("calls.header.options")} icon={Ellipsis} tone="ghost" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setHeaderMenu({ x: dir === "rtl" ? r.left : r.right - 264, y: r.bottom + 6 }); }} />
            <IconButton label={t("calls.header.newCall")} icon={Plus} tone="glass" onClick={() => setNewCall(true)} />
          </>
        }
      />
      <ScrollPage>
        <div className="px-4 md:px-6">
          <Segmented id="calls-seg" label={t("calls.filter.label")} options={[{ value: "all", label: t("calls.filter.all") }, { value: "missed", label: t("calls.filter.missed") }]} value={tab} onChange={setTab} />
        </div>

        {/* WhatsApp's row of shortcuts: call someone, schedule a call, the keypad, then the favourites, then a way to pick them. */}
        {/* The row has room above and below its circles, so a hover ring or shadow is never cut off by the scroll box. */}
        <div role="group" aria-label={t("calls.shortcuts.label")} className="no-scrollbar mt-2 -mb-3 flex justify-between gap-2 overflow-x-auto px-4 pt-3 pb-4 md:justify-start md:gap-4 md:px-6">
          <Shortcut icon={Phone} label={t("calls.shortcuts.call")} onClick={() => setNewCall(true)} />
          <Shortcut icon={CalendarClock} label={t("calls.shortcuts.schedule")} onClick={() => setScheduling({ open: true, call: null })} />
          {/* On a computer the keypad is always beside the log. */}
          {!split && <Shortcut icon={Grid3x3} label={t("calls.keypad.title")} onClick={() => setKeypad(true)} />}
          {favorites.map((u, i) => (
              <motion.button
                key={u.id}
                initial={firstShow ? { opacity: 0, transform: "translateY(8px)" } : false}
                animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
                transition={{ ...spring, delay: stagger(i, 0.04) }}
                onClick={() => void dial(u.id, "voice")}
                className="group flex w-[76px] shrink-0 flex-col items-center gap-1.5"
              >
                <span className="relative rounded-full transition-[box-shadow] duration-200 group-hover:ring-4 group-hover:ring-foreground/10 group-active:scale-[0.96]">
                  <Avatar name={u.name} hue={u.hue} photo={u.photo} size={60} online={u.online} />
                </span>
                <span className="w-full truncate text-center text-[12.5px] font-medium">{u.name.split(" ")[0]}</span>
              </motion.button>
            ))}
          <Shortcut icon={Star} label={t("calls.shortcuts.favorites")} onClick={() => setFavPick(true)} />
        </div>

        <NewCallLinkRow onClick={() => setLinkSheet({ open: true, id: null })} />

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

        <UpcomingCalls onEdit={(call) => setScheduling({ open: true, call })} />

        {/* No heading over nothing: with no calls the empty picture says it. */}
        {rows.length > 0 && <h3 className="px-4 pt-6 pb-2 text-[13px] font-semibold text-muted-foreground md:px-6">{t("calls.recent")}</h3>}
        <ul role="list" aria-label={t("calls.recent")} className="mx-0 md:mx-2">
          {/* Switching between All and Missed, the calls that stay glide to their new places and the others fade out, rather
              than the list jumping. */}
          <AnimatePresence initial={false} mode="popLayout">
          {rows.map(({ call: c, ids }, i) => {
            const link = c.link;
            if (link) {
              return (
                <motion.li key={c.id} layout="position" initial={firstShow ? { opacity: 0, transform: `translateX(${dir === "rtl" ? 6 : -6}px)` } : { opacity: 0 }} animate={{ opacity: 1, transform: "translateX(0px)", transitionEnd: { transform: "none" } }} exit={{ opacity: 0, transition: { duration: 0.14 } }} transition={{ ...spring, delay: firstShow ? stagger(i) : 0 }}>
                  <CallLinkEntry call={{ ...c, link }} onOpen={() => setLinkSheet({ open: true, id: link.id })} onMenu={(x, y) => setMenu({ call: c, x, y })} />
                </motion.li>
              );
            }
            const grp = c.chatId ? state.chats.find((x) => x.id === c.chatId) : undefined;
            const who = grp ?? state.users[c.userId];
            if (!who) return null;
            // Red is for calls that came in and weren't answered. My own unanswered calls stay in ink.
            const missedIn = c.direction === "in" && c.result !== "answered";
            const Arrow = c.direction === "in" ? (missedIn ? PhoneMissed : ArrowDownLeft) : ArrowUpRight;
            const outcome = c.result === "declined" ? t("calls.log.declined") : c.result === "missed" ? (c.direction === "in" ? t("calls.log.missed") : t("calls.log.noAnswer")) : null;
            const reminder = !grp && now ? state.callbacks.find((r) => r.callId === c.id && r.at > now) : undefined;
            const facts = [
              ...(c.voiceChat ? [t("group-call.voiceChat.title")] : grp ? [t("calls.log.groupCall")] : []),
              c.direction === "in" ? t("calls.log.incoming") : t("calls.log.outgoing"),
              ...(outcome ? [outcome] : []),
              ...(c.duration ? [format.callDuration(c.duration)] : []),
            ];
            const callBack = () => (grp ? router.push(groupCallHref(grp.id, c.media, group.live[grp.id])) : void dial(c.userId, c.media));
            return (
              <motion.li key={c.id} layout="position" initial={firstShow ? { opacity: 0, transform: `translateX(${dir === "rtl" ? 6 : -6}px)` } : { opacity: 0 }} animate={{ opacity: 1, transform: "translateX(0px)", transitionEnd: { transform: "none" } }} exit={{ opacity: 0, transition: { duration: 0.14 } }} transition={{ ...spring, delay: firstShow ? stagger(i) : 0 }}>
                <div
                  className={cn("group flex items-center gap-1 px-3 transition-colors select-none hover:bg-foreground/[0.04] [-webkit-touch-callout:none] md:rounded-2xl md:px-1", split && info?.[0] === c.id && "bg-foreground/[0.06] hover:bg-foreground/[0.06]")}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    setMenu({ call: c, x: e.clientX, y: e.clientY });
                  }}
                >
                  {/* The row opens the call's menu (call back, video, favourite, delete); the button at the end calls back at once. On a
                      computer it opens the call's info beside the log, and the menu is a right-click. */}
                  <button
                    type="button"
                    aria-current={split && info?.[0] === c.id ? "true" : undefined}
                    onClick={(e) => (split ? setInfo(ids) : setMenu({ call: c, x: e.clientX || e.currentTarget.getBoundingClientRect().left + 24, y: e.clientY || e.currentTarget.getBoundingClientRect().bottom }))}
                    className="flex min-w-0 flex-1 items-center gap-3.5 rounded-2xl px-2 py-2.5 text-start outline-none"
                  >
                    <Avatar name={who.name} hue={who.hue} photo={who.photo} size={48} />
                    <span className="min-w-0 flex-1">
                      <span className={cn("block truncate text-[15.5px] font-semibold", missedIn && "text-(--danger)")}>
                        {who.name}
                        {ids.length > 1 && <span className="font-normal"> {t("calls.log.repeat", { count: format.number(ids.length) })}</span>}
                      </span>
                      <span className="mt-0.5 flex items-center gap-1.5 text-[13px] text-muted-foreground">
                        <Arrow size={14} strokeWidth={2} className={cn("shrink-0", !missedIn && "rtl:-scale-x-100", missedIn && "text-(--danger)")} aria-hidden />
                        <span className="flex min-w-0">
                          <span className="truncate">{facts.join(" · ")}</span>
                          <span suppressHydrationWarning className="shrink-0 whitespace-pre">
                            {" · "}
                            {format.listTime(c.at)}
                          </span>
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
              </motion.li>
            );
          })}
          </AnimatePresence>
        </ul>
        {calls.length === 0 && <QuietEmpty icon={tab === "missed" ? PhoneMissed : PhoneIncoming} art="calls" title={tab === "missed" ? t("calls.empty.missed") : t("calls.empty.all")} text={tab === "missed" ? undefined : t("calls.empty.text")} />}
      </ScrollPage>
    </>
  );
  const onInfoCall = (c: CallLog, media: CallMedia) => (c.chatId ? router.push(groupCallHref(c.chatId, media, group.live[c.chatId])) : void dial(c.userId, media));
  // Any sheet or menu over the screen takes the keys from the keypad beside the log.
  const covered = !!(menu || headerMenu || newCall || favPick || scheduling.open || linkSheet.open || confirm || reminding);

  return (
    <>
      {split ? (
        <div className="flex min-h-0 min-w-0 flex-1">
          <div className="flex min-h-0 w-(--pane-w,360px) shrink-0 flex-col border-e border-foreground/[0.07] bg-surface">{log}</div>
          <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={info ? `info-${info[0]}` : "keypad"}
                initial={{ opacity: 0, transform: "translateY(8px)" }}
                animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
                exit={{ opacity: 0, transform: "translateY(-6px)" }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="flex min-h-0 flex-1 flex-col"
              >
                {info ? (
                  <>
                    <PageTitle title={t("calls.info.title")} trailing={<IconButton label={t("common.close")} icon={X} tone="ghost" onClick={() => setInfo(null)} />} />
                    <div className="min-h-0 flex-1 overflow-y-auto">
                      <div className="mx-auto w-full max-w-[460px] pt-4">
                        <CallInfoBody ids={info} onClose={() => setInfo(null)} onCall={onInfoCall} />
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <PageTitle title={t("calls.keypad.title")} />
                    <div className="grid min-h-0 flex-1 place-items-center overflow-y-auto pb-10">
                      <KeypadPad listen={!covered} onDial={(id) => void dial(id, "voice")} />
                    </div>
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      ) : (
        <Column>{log}</Column>
      )}

      <Keypad open={keypad} onClose={() => setKeypad(false)} onDial={(id) => void dial(id, "voice")} />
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
      <CallScheduleSheet open={scheduling.open} onClose={() => setScheduling((s) => ({ ...s, open: false }))} initial={scheduling.call} />
      <CallLinkSheet open={linkSheet.open} onClose={() => setLinkSheet((s) => ({ ...s, open: false }))} linkId={linkSheet.id} />
      <ConfirmSheet state={confirm} onClose={() => setConfirm(null)} />
      <RemindSheet call={reminding} open={!!reminding} onClose={() => setReminding(null)} />
      <CallInfoSheet ids={split ? null : info} onClose={() => setInfo(null)} onCall={onInfoCall} />
      <ActionMenu open={!!menu} onClose={() => setMenu(null)} items={menu ? callItems(menu.call) : []} title={menu ? menuTitle(menu.call) : undefined} anchor={menu ? { x: menu.x, y: menu.y } : null} />
      <ActionMenu open={!!headerMenu} onClose={() => setHeaderMenu(null)} items={headerItems} anchor={headerMenu} />
    </>
  );
}

// One of the round shortcuts at the top of Calls, with its name under it, the size of a favourite's picture.
function Shortcut({ icon: Icon, label, onClick }: { icon: typeof Phone; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="group flex w-[76px] shrink-0 flex-col items-center gap-1.5">
      <span className="glass-strong grid size-[60px] place-items-center rounded-full text-foreground transition-[box-shadow,background-color] duration-200 group-hover:bg-foreground/[0.05] group-hover:ring-4 group-hover:ring-foreground/10 group-active:scale-[0.96]">
        <Icon size={23} strokeWidth={1.9} aria-hidden />
      </span>
      <FitText min={0.72} className="w-full text-center text-[12.5px] font-medium">{label}</FitText>
    </button>
  );
}

function Keypad({ open, onClose, onDial }: { open: boolean; onClose: () => void; onDial: (id: string) => void }) {
  const t = useI18n().t;
  return (
    <Sheet open={open} onClose={onClose} title={t("calls.keypad.title")} bodyClassName="flex flex-col">
      <KeypadPad
        listen={open}
        onDial={(id) => {
          onClose();
          onDial(id);
        }}
      />
    </Sheet>
  );
}

// The keypad itself: the number, who it finds on Parley (or your favourites before a number is typed), the keys and Call. On a
// computer the number can be typed while it `listen`s: digits, * and #, Backspace to take one back, Enter to call. Keys typed into
// a field elsewhere on the page stay there.
function KeypadPad({ listen, onDial }: { listen: boolean; onDial: (id: string) => void }) {
  const { state, toast } = useApp();
  const t = useI18n().t;
  const [number, setNumber] = useState("");
  const digits = number.replace(/\D/g, "");
  const { results, searching } = useDirectory(digits.length >= 4 ? digits : "");
  const press = (k: string) => setNumber((n) => (n + k).slice(0, 18));
  const matches: User[] = digits.length >= 4 ? results.filter((u) => !u.isMe) : [];
  const favoriteUsers = state.favorites.map((id) => state.users[id]).filter((u): u is User => !!u && !u.isMe);
  const shown = digits ? matches : favoriteUsers;

  const dial = (id: string) => {
    setNumber("");
    onDial(id);
  };
  const call = () => {
    if (matches.length === 1) return dial(matches[0].id);
    if (matches.length > 1) return toast(t("calls.keypad.pickBelow"));
    if (digits.length >= 4 && searching) return toast(t("calls.keypad.stillSearching"));
    toast(digits ? t("calls.keypad.noMatch") : t("calls.keypad.typeOrPick"));
  };

  useEffect(() => {
    if (!listen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      if (/^[0-9*#+]$/.test(e.key)) {
        e.preventDefault();
        setNumber((n) => (n + e.key).slice(0, 18));
      } else if (e.key === "Backspace") {
        e.preventDefault();
        setNumber((n) => n.slice(0, -1));
      } else if (e.key === "Enter") {
        e.preventDefault();
        call();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
      <div className="mx-auto flex w-full max-w-[400px] flex-col items-center gap-4 px-5 pb-8">
        <div className="flex h-12 w-full items-center justify-center text-[30px] font-light tracking-[0.02em] tabular-nums">
          {number ? (
            <span className="min-w-0 truncate" dir="ltr">
              {number}
            </span>
          ) : (
            <span className="min-w-0 truncate text-[16px] text-muted-foreground">{t("calls.keypad.enter")}</span>
          )}
        </div>

        <div className="flex min-h-[92px] w-full flex-col gap-2">
          {/* Named only when there's someone under it: an empty "Favourites" over nothing reads as something missing. The room
              stays, so the keys don't move as people turn up. */}
          <p className={cn("text-center text-[11.5px] font-semibold text-muted-foreground transition-opacity", !shown.length && "opacity-0")} aria-hidden={!shown.length || undefined}>{digits ? t("calls.keypad.onParley") : t("calls.keypad.favorites")}</p>
          <div className="no-scrollbar -mx-5 flex justify-center gap-4 overflow-x-auto px-5 pb-1">
            {shown.map((u, i) => (
              <motion.button
                key={u.id}
                initial={{ opacity: 0, transform: "translateY(6px)" }}
                animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
                transition={{ ...spring, delay: i * 0.03 }}
                onClick={() => dial(u.id)}
                className="group flex w-[64px] shrink-0 flex-col items-center gap-1.5"
                aria-label={t("calls.callName", { name: u.name })}
              >
                <span className="rounded-full transition-[box-shadow] duration-200 group-hover:ring-4 group-hover:ring-foreground/10 group-active:scale-[0.96]">
                  <Avatar name={u.name} hue={u.hue} photo={u.photo} size={50} online={u.online} />
                </span>
                <span className="w-full truncate text-center text-[12px] font-medium">{u.name.split(" ")[0]}</span>
              </motion.button>
            ))}
            {digits.length >= 4 && matches.length === 0 && <p className="max-w-[30ch] self-center text-center text-[13.5px] text-muted-foreground">{searching ? t("common.searching") : t("calls.keypad.noMatchText")}</p>}
          </div>
        </div>

        {/* A phone keypad, and the number typed on it, read from the left in every language. */}
        <div className="grid grid-cols-3 gap-3" dir="ltr">
          {KEYS.map(([k, letters]) => (
            <button key={k} onClick={() => press(k)} className="glass grid size-[78px] place-items-center rounded-full transition-transform duration-100 active:scale-[0.92] hover:bg-foreground/[0.05]" aria-label={t("calls.keypad.digit", { digit: k })}>
              <span className="flex flex-col items-center leading-none">
                <span className={cn("font-light", k === "*" ? "h-[36px] text-[38px] leading-[48px]" : "text-[30px]")}>{k}</span>
                <span className="mt-1 h-2.5 text-[9.5px] tracking-[0.2em] text-muted-foreground">{letters}</span>
              </span>
            </button>
          ))}
        </div>
        <div className="flex w-full items-center justify-center gap-6" dir="ltr">
          <button onClick={() => setNumber("")} disabled={!number} aria-label={t("calls.keypad.clearNumber")} className="glass grid h-12 min-w-12 place-items-center rounded-full px-2 text-[13px] font-medium disabled:opacity-35">{t("calls.keypad.clear")}</button>
          <button onClick={call} aria-label={t("calls.keypad.call")} className="metal grid size-[72px] place-items-center rounded-full shadow-[0_18px_36px_-14px_rgb(0_0_0/0.6)] active:scale-[0.96]">
            <Phone size={28} fill="currentColor" />
          </button>
          <IconButton label={t("calls.keypad.deleteDigit")} icon={Delete} tone="ghost" size="lg" onClick={() => setNumber((n) => n.slice(0, -1))} />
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
                <button onClick={() => act({ type: "favorite", userId: u.id, value: !on })} className="flex w-full items-center gap-3.5 rounded-2xl px-2 py-2.5 text-start hover:bg-foreground/[0.05]">
                  <Avatar name={u.name} hue={u.hue} photo={u.photo} size={42} />
                  <span className="flex-1 truncate text-[15.5px] font-medium">{u.name}</span>
                  <span className={cn("grid size-6 place-items-center rounded-full border", on ? "metal border-transparent" : "border-foreground/25")}>
                    <Tick on={on} size={12} strokeWidth={3} />
                  </span>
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

// ----- Schedule a call -----

// A month calendar: a day with calls booked shows the people in them, the calls on the day picked are listed under it, and the
// times follow (a time another call sits within half an hour of is struck through). It books the calls ScheduleSheet does.
const MIN = 60_000;
const DAY = 86_400_000;
const SLOT = 30 * MIN;
// Seven in the morning to half past eleven at night, every half hour.
const SLOTS = Array.from({ length: 34 }, (_, i) => 7 * 60 + i * 30);

// The midnight that starts a day, and the first day of a month.
const dayOf = (ts: number) => {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};
const monthOf = (ts: number) => {
  const d = new Date(ts);
  return new Date(d.getFullYear(), d.getMonth(), 1).getTime();
};
const addMonth = (month: number, n: number) => {
  const d = new Date(month);
  return new Date(d.getFullYear(), d.getMonth() + n, 1).getTime();
};
// A time of day (minutes after midnight) on a day, as a timestamp; and the minutes of a timestamp.
const slotAt = (day: number, mins: number) => {
  const d = new Date(day);
  d.setHours(Math.floor(mins / 60), mins % 60, 0, 0);
  return d.getTime();
};
const minutesOf = (ts: number) => {
  const d = new Date(ts);
  return d.getHours() * 60 + d.getMinutes();
};

// The day a week starts on in the person's locale, counted as Date.getDay counts it (0 is Sunday).
function weekStart(locale: string): number {
  try {
    const loc = new Intl.Locale(locale) as Intl.Locale & { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } };
    const info = loc.getWeekInfo?.() ?? loc.weekInfo;
    if (info?.firstDay) return info.firstDay % 7;
  } catch {
    // An older browser: the usual answer below.
  }
  return /^en(-US)?$/i.test(locale) || /-(US|CA|BR|IN|JP)$/i.test(locale) || locale === "pt" ? 0 : 1;
}

// The people you can book with: favourites first, then by name, not yourself or anyone blocked.
function schedulePeople(state: State): User[] {
  const rank = (id: Id) => {
    const i = state.favorites.indexOf(id);
    return i === -1 ? Number.MAX_SAFE_INTEGER : i;
  };
  return Object.values(state.users)
    .filter((u) => !u.isMe && !state.blocked.includes(u.id))
    .sort((a, b) => rank(a.id) - rank(b.id) || a.name.localeCompare(b.name));
}

function CallScheduleSheet({ open, onClose, initial }: { open: boolean; onClose: () => void; initial: ScheduledCall | null }) {
  const t = useI18n().t;
  return (
    <Sheet open={open} onClose={onClose} title={initial ? t("calls.schedule.editTitle") : t("calls.schedule.title")}>
      <CallScheduleForm initial={initial} onDone={onClose} />
    </Sheet>
  );
}

function CallScheduleForm({ initial, onDone }: { initial: ScheduledCall | null; onDone: () => void }) {
  const { state, act, toast, uid } = useApp();
  const { t, locale, format } = useI18n();
  const [opened] = useState(() => Date.now());
  const liveNow = useNow(30_000);
  const now = liveNow ?? opened;

  const people = useMemo(() => schedulePeople(state), [state]);
  const [userId, setUserId] = useState<Id>(initial?.userId ?? people[0]?.id ?? "");
  const [media, setMedia] = useState<CallMedia>(initial?.media ?? "voice");
  const [confirm, setConfirm] = useState<null | { title: string; body: string; label: string; danger?: boolean; run: () => void }>(null);

  // Another call (other than the one being edited) within half an hour of a time takes it.
  const busy = (stamp: number) => state.scheduled.some((s) => s.id !== initial?.id && Math.abs(s.at - stamp) < SLOT);
  const isPast = (stamp: number) => stamp < now - 5 * MIN;

  // A new call opens on the first free time an hour or more away; an edited call opens on its own time.
  const [picked, setPicked] = useState<{ day: number; mins: number }>(() => {
    if (initial) return { day: dayOf(initial.at), mins: minutesOf(initial.at) };
    const from = opened + 60 * MIN;
    for (let i = 0; i < 60; i++) {
      const d = new Date(dayOf(opened));
      d.setDate(d.getDate() + i);
      for (const mins of SLOTS) {
        const stamp = slotAt(d.getTime(), mins);
        if (stamp > from && !busy(stamp)) return { day: d.getTime(), mins };
      }
    }
    return { day: dayOf(opened + DAY), mins: 9 * 60 };
  });
  const [month, setMonth] = useState(() => monthOf(picked.day));

  const at = slotAt(picked.day, picked.mins);
  const person = state.users[userId];
  const first = person?.name.split(" ")[0] ?? "";
  const valid = !!userId && !!person && at > now - 5 * MIN && !busy(at);

  // The calls booked, by the day they fall on (not counting the one being edited).
  const booked = useMemo(() => {
    const byDay = new Map<number, ScheduledCall[]>();
    for (const s of state.scheduled) {
      if (s.id === initial?.id || !state.users[s.userId]) continue;
      const day = dayOf(s.at);
      byDay.set(day, [...(byDay.get(day) ?? []), s]);
    }
    for (const list of byDay.values()) list.sort((a, b) => a.at - b.at);
    return byDay;
  }, [state.scheduled, state.users, initial?.id]);
  const dayCalls = booked.get(picked.day) ?? [];
  const daySlots = SLOTS.filter((m) => !isPast(slotAt(picked.day, m)));

  const today = dayOf(now);
  const last = dayOf(now + 366 * DAY);
  const start = new Date(month);
  const lead = (start.getDay() - weekStart(locale) + 7) % 7;
  const daysIn = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: daysIn }, (_, i) => new Date(start.getFullYear(), start.getMonth(), i + 1).getTime()),
  ];
  const narrow = new Intl.DateTimeFormat(locale, { weekday: "narrow" });
  const longDay = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long" });
  const monthTitle = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(month);
  // Jan 4 2026 is a Sunday, so Jan 4 plus n is the weekday n (0 Sunday).
  const heads = Array.from({ length: 7 }, (_, i) => narrow.format(new Date(2026, 0, 4 + ((weekStart(locale) + i) % 7))));
  const canBack = month > monthOf(now);
  const canOn = addMonth(month, 1) <= monthOf(last);

  // Today, tomorrow, or the day and month, as the sheet names a day.
  const dayWord = (ts: number) => {
    const days = Math.round((dayOf(ts) - today) / DAY);
    if (days === 0) return t("calls.schedule.today");
    if (days === 1) return t("calls.schedule.tomorrow");
    return new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short" }).format(ts);
  };
  const summary = t("calls.schedule.when", { day: dayWord(at), time: format.clock(at) });

  // Picking a day keeps the time if it still works there; otherwise it moves to the first free time that day.
  const choose = (day: number) =>
    setPicked((p) => {
      const keep = slotAt(day, p.mins);
      if (!isPast(keep) && !busy(keep)) return { day, mins: p.mins };
      const free = SLOTS.find((m) => {
        const s = slotAt(day, m);
        return !isPast(s) && !busy(s);
      });
      return { day, mins: free ?? p.mins };
    });

  const submit = () => {
    if (!valid || !person) return;
    if (initial) {
      act({ type: "reschedule", call: { ...initial, userId, media, at } });
      toast(t("calls.schedule.updated", { when: summary, name: first }));
    } else {
      act({ type: "schedule", call: { id: uid(), userId, media, at, note: "" } });
      toast(t("calls.schedule.scheduled", { when: summary, name: first }));
    }
    onDone();
  };

  const cancel = () => {
    if (!initial) return;
    setConfirm({
      title: t("calls.schedule.deleteTitle"),
      body: t("calls.schedule.deleteBody", { name: state.users[initial.userId]?.name.split(" ")[0] ?? t("common.someone") }),
      label: t("calls.schedule.delete"),
      danger: true,
      run: () => {
        act({ type: "unschedule", id: initial.id });
        toast(t("calls.schedule.cancelled"));
        onDone();
      },
    });
  };

  return (
    <div className="flex flex-col gap-6 px-5 pb-6 md:px-6">
      <section>
        <Label>{t("calls.schedule.with")}</Label>
        {people.length === 0 && <p className="mt-2 text-[14px] text-muted-foreground">{t("calls.schedule.noContacts")}</p>}
        <div className="no-scrollbar -mx-5 flex gap-4 overflow-x-auto px-5 pt-2 pb-1 md:-mx-6 md:px-6">
          {people.map((p) => {
            const on = p.id === userId;
            return (
              <button key={p.id} type="button" onClick={() => setUserId(p.id)} aria-pressed={on} className="flex w-[60px] shrink-0 flex-col items-center gap-1.5">
                <span className={cn("rounded-full p-[3px] transition-shadow duration-200", on && "ring-2 ring-foreground/80")}>
                  <Avatar name={p.name} hue={p.hue} photo={p.photo} size={48} />
                </span>
                <span className={cn("w-full truncate text-center text-[12px]", on ? "font-semibold" : "text-muted-foreground")}>{p.name.split(" ")[0]}</span>
              </button>
            );
          })}
        </div>
      </section>

      <Segmented
        id="call-sched-media"
        label={t("calls.callType")}
        options={[
          { value: "voice", label: t("calls.voice") },
          { value: "video", label: t("calls.video") },
        ]}
        value={media}
        onChange={setMedia}
      />

      <section>
        <Label>{t("calls.schedule.day")}</Label>
        <div className="glass mt-2 rounded-[22px] px-3 pt-1 pb-3">
          <div className="flex items-center gap-1 px-1 pb-1">
            <p className="min-w-0 flex-1 truncate ps-1 text-[14.5px] font-semibold" aria-live="polite">
              {monthTitle}
            </p>
            <IconButton label={t("thread.schedule.prevMonth")} icon={ChevronLeft} mirror tone="ghost" size="sm" disabled={!canBack} onClick={() => setMonth((m) => addMonth(m, -1))} />
            <IconButton label={t("thread.schedule.nextMonth")} icon={ChevronRight} mirror tone="ghost" size="sm" disabled={!canOn} onClick={() => setMonth((m) => addMonth(m, 1))} />
          </div>
          <div className="grid grid-cols-7 text-center" aria-hidden>
            {heads.map((h, i) => (
              <span key={i} className="py-1 text-[11.5px] font-semibold text-muted-foreground">
                {h}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-y-1" role="group" aria-label={monthTitle}>
            {cells.map((d, i) => {
              if (d === null) return <span key={`b-${i}`} />;
              const off = d < today || d > last;
              const on = d === picked.day;
              const calls = booked.get(d) ?? [];
              const label = calls.length ? `${longDay.format(d)}, ${t("calls.schedule.count", { count: calls.length })}` : longDay.format(d);
              return (
                <button
                  key={d}
                  type="button"
                  disabled={off}
                  aria-pressed={on}
                  aria-label={label}
                  onClick={() => choose(d)}
                  className={cn(
                    "flex h-[52px] w-full flex-col items-center justify-center gap-0.5 rounded-[16px] text-[14.5px] tabular-nums transition-[background-color,color,transform] duration-150 active:scale-[0.96] disabled:pointer-events-none",
                    on ? "metal font-semibold" : off ? "text-muted-foreground/40" : "hover:bg-foreground/[0.06]",
                    d === today && !on && "font-semibold ring-1 ring-foreground/25 ring-inset",
                  )}
                >
                  <span>{format.number(new Date(d).getDate())}</span>
                  {calls.length > 0 && (
                    <span className="flex h-[18px] items-center -space-x-1.5" aria-hidden>
                      {calls.slice(0, 2).map((s) => {
                        const u = state.users[s.userId];
                        return <Avatar key={s.id} name={u.name} hue={u.hue} photo={u.photo} size={18} className="ring-[1.5px] ring-background" />;
                      })}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {dayCalls.length > 0 && (
        <section>
          <Label>{dayWord(picked.day)}</Label>
          <ul className="mt-2 flex flex-col gap-1.5">
            {dayCalls.map((s) => {
              const u = state.users[s.userId];
              return (
                <li key={s.id} className="glass flex items-center gap-3 rounded-[18px] px-3.5 py-2.5">
                  <Avatar name={u.name} hue={u.hue} photo={u.photo} size={36} />
                  <span className="min-w-0 flex-1 truncate text-[14.5px] font-semibold">{u.name}</span>
                  <span className="flex shrink-0 items-center gap-1.5 text-[13.5px] text-muted-foreground tabular-nums" suppressHydrationWarning>
                    {s.media === "video" ? <Video size={15} aria-hidden /> : <Phone size={15} aria-hidden />}
                    {format.clock(s.at)}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section>
        <Label>{t("calls.schedule.time")}</Label>
        <div className="mt-2 grid grid-cols-4 gap-2">
          {daySlots.map((m) => {
            const candidate = slotAt(picked.day, m);
            const on = m === picked.mins;
            const taken = busy(candidate);
            const label = format.clock(candidate);
            return (
              <button
                key={m}
                type="button"
                onClick={() => setPicked((p) => ({ ...p, mins: m }))}
                disabled={taken}
                aria-pressed={on}
                aria-label={taken ? t("calls.schedule.slotTaken", { time: label }) : label}
                className={cn(
                  "h-11 rounded-2xl text-[13.5px] font-medium tabular-nums transition-colors duration-200",
                  on ? "metal" : taken ? "border border-dashed border-foreground/20 text-muted-foreground/60 line-through decoration-muted-foreground/40" : "glass hover:bg-foreground/[0.05]",
                )}
              >
                {label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Pinned to the bottom of the sheet so the action stays in view however long the day list gets. */}
      <div className="sticky bottom-0 -mx-5 -mb-6 mt-auto flex flex-col gap-2 border-t border-foreground/[0.06] bg-background/85 px-5 pt-3 pb-4 backdrop-blur-xl md:-mx-6 md:px-6">
        <p className="text-center text-[13.5px] text-muted-foreground" suppressHydrationWarning>
          <span className="font-semibold text-foreground">{summary}</span>
        </p>
        <Button className="w-full" onClick={submit} disabled={!valid}>
          {initial ? t("calls.schedule.save") : t("calls.schedule.submit")}
        </Button>
        {initial && (
          <Button variant="danger" className="w-full" onClick={cancel}>
            <Trash2 size={16} /> {t("calls.schedule.delete")}
          </Button>
        )}
        {!valid && at <= now - 5 * MIN && <p className="text-center text-[12.5px] text-(--danger)">{t("calls.schedule.past")}</p>}
        {!valid && busy(at) && <p className="text-center text-[12.5px] text-(--danger)">{t("calls.schedule.overlap")}</p>}
      </div>
      <ConfirmSheet state={confirm} onClose={() => setConfirm(null)} />
    </div>
  );
}

function Label({ children }: { children: ReactNode }) {
  return <h4 className="text-[12px] font-semibold text-muted-foreground">{children}</h4>;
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
