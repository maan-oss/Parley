"use client";

import { motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, CalendarClock, Copy, Delete, EllipsisVertical, Grid3x3, Link2, Link2Off, Phone, PhoneIncoming, PhoneMissed, Star, Trash2, Video, Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import type { CallLog, CallMedia, ScheduledCall, User } from "@/lib/types";
import { callableUser, revokeCallLink } from "@/app/actions";
import { useI18n } from "./i18n";
import { useApp } from "./provider";
import { ActionMenu, Avatar, Empty, IconButton, PageTitle, Segmented, Sheet, spring, useNow, type MenuItem, stagger, useFirstShow, Tick } from "./ui";
import { ScrollPage } from "./shell";
import { ContactSheet, useDirectory } from "./pickers";
import { ScheduleSheet, UpcomingCalls } from "./schedule";
import { useRouter } from "next/navigation";
import { groupCallHref } from "./group-call-screen";
import { CallLinkEntry, CallLinkSheet, NewCallLinkRow, linkStatus } from "./call-link";
import { ConfirmSheet } from "./thread";
import { copyText, readKnownLink } from "./call-link-store";

const KEYS = [
  ["1", ""], ["2", "ABC"], ["3", "DEF"],
  ["4", "GHI"], ["5", "JKL"], ["6", "MNO"],
  ["7", "PQRS"], ["8", "TUV"], ["9", "WXYZ"],
  ["*", ""], ["0", "+"], ["#", ""],
];

export function CallsScreen() {
  // The rows rise in the first time Calls opens in a visit; after that it shows at once, as WhatsApp does.
  const firstShow = useFirstShow("calls");
  const { state, act, toast, group } = useApp();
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

  // Missed means calls that came in and weren't answered, as in WhatsApp: not my own calls that went unanswered.
  const calls = useMemo(() => state.calls.filter((c) => (tab === "all" ? true : !c.link && c.direction === "in" && c.result === "missed")), [state.calls, tab]);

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
    if (grp) {
      return [
        { key: "voice", label: t("calls.voiceCall"), icon: Phone, onSelect: () => router.push(groupCallHref(grp.id, "voice", group.live[grp.id])) },
        { key: "video", label: t("calls.videoCall"), icon: Video, onSelect: () => router.push(groupCallHref(grp.id, "video", group.live[grp.id])) },
        { key: "del", label: t("calls.menu.deleteFromLog"), icon: Trash2, danger: true, divider: true, onSelect: () => act({ type: "removeCall", id: c.id }) },
      ];
    }
    const u = state.users[c.userId];
    return [
      { key: "back", label: t("calls.callName", { name: u?.name.split(" ")[0] ?? t("common.unknown") }), icon: Phone, onSelect: () => void dial(c.userId, "voice") },
      { key: "video", label: t("calls.videoCall"), icon: Video, onSelect: () => void dial(c.userId, "video") },
      { key: "fav", label: state.favorites.includes(c.userId) ? t("calls.menu.removeFavorite") : t("calls.menu.addFavorite"), icon: Star, onSelect: () => act({ type: "favorite", userId: c.userId, value: !state.favorites.includes(c.userId) }), divider: true },
      { key: "del", label: t("calls.menu.deleteFromLog"), icon: Trash2, danger: true, onSelect: () => act({ type: "removeCall", id: c.id }) },
    ];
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

  return (
    <>
      <PageTitle
        title={t("calls.title")}
        trailing={
          <>
            <IconButton label={t("calls.header.options")} icon={EllipsisVertical} tone="ghost" size="sm" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setHeaderMenu({ x: dir === "rtl" ? r.left : r.right - 264, y: r.bottom + 6 }); }} />
            <IconButton label={t("calls.header.newCall")} icon={Plus} tone="glass" onClick={() => setNewCall(true)} />
          </>
        }
      />
      <ScrollPage>
        <div className="px-5 md:px-6">
          <Segmented id="calls-seg" label={t("calls.filter.label")} options={[{ value: "all", label: t("calls.filter.all") }, { value: "missed", label: t("calls.filter.missed") }]} value={tab} onChange={setTab} />
        </div>

        <NewCallLinkRow onClick={() => setLinkSheet({ open: true, id: null })} />

        {favorites.length > 0 && (
          <div className="no-scrollbar mt-5 flex gap-4 overflow-x-auto px-5 pb-1 md:px-6">
            {favorites.map((u, i) => (
              <motion.button
                key={u.id}
                initial={firstShow ? { opacity: 0, y: 8 } : false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...spring, delay: stagger(i, 0.04) }}
                onClick={() => void dial(u.id, "voice")}
                className="group flex w-[68px] shrink-0 flex-col items-center gap-1.5"
              >
                <span className="relative rounded-full transition-transform duration-200 group-hover:-translate-y-0.5 group-active:scale-95">
                  <Avatar name={u.name} hue={u.hue} photo={u.photo} size={60} online={u.online} />
                </span>
                <span className="w-full truncate text-center text-[12.5px] font-medium">{u.name.split(" ")[0]}</span>
              </motion.button>
            ))}
          </div>
        )}

        <UpcomingCalls onEdit={(call) => setScheduling({ open: true, call })} />

        <h3 className="px-5 pt-6 pb-2 text-[13px] font-semibold text-muted-foreground md:px-6">{t("calls.recent")}</h3>
        <ul role="list" aria-label={t("calls.recent")} className="mx-0 md:mx-2">
          {calls.map((c, i) => {
            const link = c.link;
            if (link) {
              return (
                <motion.li key={c.id} initial={firstShow ? { opacity: 0, x: dir === "rtl" ? 6 : -6 } : false} animate={{ opacity: 1, x: 0 }} transition={{ ...spring, delay: stagger(i) }}>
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
            const facts = [
              ...(grp ? [t("calls.log.groupCall")] : []),
              c.direction === "in" ? t("calls.log.incoming") : t("calls.log.outgoing"),
              ...(outcome ? [outcome] : []),
              ...(c.duration ? [format.callDuration(c.duration)] : []),
            ];
            const callBack = () => (grp ? router.push(groupCallHref(grp.id, c.media, group.live[grp.id])) : void dial(c.userId, c.media));
            return (
              <motion.li key={c.id} initial={firstShow ? { opacity: 0, x: dir === "rtl" ? 6 : -6 } : false} animate={{ opacity: 1, x: 0 }} transition={{ ...spring, delay: stagger(i) }}>
                <div
                  className="group flex items-center gap-1 px-3 transition-colors select-none hover:bg-foreground/[0.04] [-webkit-touch-callout:none] md:rounded-2xl md:px-1"
                  onContextMenu={(e) => {
                    e.preventDefault();
                    setMenu({ call: c, x: e.clientX, y: e.clientY });
                  }}
                >
                  {/* The row opens the call's menu (call back, video, favourite, delete); the button at the end calls back at once. */}
                  <button
                    type="button"
                    onClick={(e) => setMenu({ call: c, x: e.clientX || e.currentTarget.getBoundingClientRect().left + 24, y: e.clientY || e.currentTarget.getBoundingClientRect().bottom })}
                    className="flex min-w-0 flex-1 items-center gap-3.5 rounded-2xl px-2 py-2.5 text-start outline-none"
                  >
                    <Avatar name={who.name} hue={who.hue} photo={who.photo} size={48} />
                    <span className="min-w-0 flex-1">
                      <span className={cn("block truncate text-[15.5px] font-semibold", missedIn && "text-(--danger)")}>{who.name}</span>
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
        </ul>
        {calls.length === 0 && <Empty icon={tab === "missed" ? PhoneMissed : PhoneIncoming} title={tab === "missed" ? t("calls.empty.missed") : t("calls.empty.all")} />}
      </ScrollPage>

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
      <ScheduleSheet open={scheduling.open} onClose={() => setScheduling((s) => ({ ...s, open: false }))} initial={scheduling.call} />
      <CallLinkSheet open={linkSheet.open} onClose={() => setLinkSheet((s) => ({ ...s, open: false }))} linkId={linkSheet.id} />
      <ConfirmSheet state={confirm} onClose={() => setConfirm(null)} />
      <ActionMenu open={!!menu} onClose={() => setMenu(null)} items={menu ? callItems(menu.call) : []} title={menu ? menuTitle(menu.call) : undefined} anchor={menu ? { x: menu.x, y: menu.y } : null} />
      <ActionMenu open={!!headerMenu} onClose={() => setHeaderMenu(null)} items={headerItems} anchor={headerMenu} />
    </>
  );
}

function Keypad({ open, onClose, onDial }: { open: boolean; onClose: () => void; onDial: (id: string) => void }) {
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
    onClose();
    setNumber("");
    onDial(id);
  };
  const call = () => {
    if (matches.length === 1) return dial(matches[0].id);
    if (matches.length > 1) return toast(t("calls.keypad.pickBelow"));
    if (digits.length >= 4 && searching) return toast(t("calls.keypad.stillSearching"));
    toast(digits ? t("calls.keypad.noMatch") : t("calls.keypad.typeOrPick"));
  };

  // On a computer the number can be typed: digits, * and #, Backspace to take one back, Enter to call.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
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
    <Sheet open={open} onClose={onClose} title={t("calls.keypad.title")} bodyClassName="flex flex-col">
      <div className="flex flex-col items-center gap-4 px-5 pb-8">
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
          <p className="text-center text-[11.5px] font-semibold tracking-wide text-muted-foreground uppercase">{digits ? t("calls.keypad.onParley") : t("calls.keypad.favorites")}</p>
          <div className="no-scrollbar -mx-5 flex justify-center gap-4 overflow-x-auto px-5 pb-1">
            {shown.map((u, i) => (
              <motion.button
                key={u.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...spring, delay: i * 0.03 }}
                onClick={() => dial(u.id)}
                className="group flex w-[64px] shrink-0 flex-col items-center gap-1.5"
                aria-label={t("calls.callName", { name: u.name })}
              >
                <span className="rounded-full transition-transform duration-200 group-hover:-translate-y-0.5 group-active:scale-95">
                  <Avatar name={u.name} hue={u.hue} photo={u.photo} size={50} online={u.online} />
                </span>
                <span className="w-full truncate text-center text-[12px] font-medium">{u.name.split(" ")[0]}</span>
              </motion.button>
            ))}
            {digits.length >= 4 && matches.length === 0 && <p className="max-w-[30ch] self-center text-center text-[13.5px] text-muted-foreground">{searching ? t("common.searching") : t("calls.keypad.noMatchText")}</p>}
            {digits.length > 0 && digits.length < 4 && <p className="max-w-[30ch] self-center text-center text-[13.5px] text-muted-foreground">{t("calls.keypad.keepTyping")}</p>}
            {!digits && favoriteUsers.length === 0 && <p className="max-w-[30ch] self-center text-center text-[13.5px] leading-relaxed text-muted-foreground">{t("calls.keypad.favoritesHint")}</p>}
          </div>
        </div>

        {/* A phone keypad, and the number typed on it, read from the left in every language. */}
        <div className="grid grid-cols-3 gap-3" dir="ltr">
          {KEYS.map(([k, letters]) => (
            <button key={k} onClick={() => press(k)} className="glass grid size-[78px] place-items-center rounded-full transition-transform duration-100 active:scale-90 hover:bg-foreground/[0.05]" aria-label={t("calls.keypad.digit", { digit: k })}>
              <span className="flex flex-col items-center leading-none">
                <span className={cn("font-light", k === "*" ? "h-[36px] text-[38px] leading-[48px]" : "text-[30px]")}>{k}</span>
                <span className="mt-1 h-2.5 text-[9.5px] tracking-[0.2em] text-muted-foreground">{letters}</span>
              </span>
            </button>
          ))}
        </div>
        <div className="flex w-full items-center justify-center gap-6" dir="ltr">
          <button onClick={() => setNumber("")} disabled={!number} aria-label={t("calls.keypad.clearNumber")} className="glass grid h-12 min-w-12 place-items-center rounded-full px-2 text-[13px] font-medium disabled:opacity-35">{t("calls.keypad.clear")}</button>
          <button onClick={call} aria-label={t("calls.keypad.call")} className="metal grid size-[72px] place-items-center rounded-full shadow-[0_18px_36px_-14px_rgb(0_0_0/0.6)] active:scale-95">
            <Phone size={28} fill="currentColor" />
          </button>
          <IconButton label={t("calls.keypad.deleteDigit")} icon={Delete} tone="ghost" size="lg" onClick={() => setNumber((n) => n.slice(0, -1))} />
        </div>
      </div>
    </Sheet>
  );
}

function FavoritesPicker({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, act } = useApp();
  const t = useI18n().t;
  const people = Object.values(state.users).filter((u) => !u.isMe);
  return (
    <Sheet open={open} onClose={onClose} title={t("calls.favorites.title")}>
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
    </Sheet>
  );
}

