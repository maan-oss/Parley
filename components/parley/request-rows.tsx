"use client";

import Link from "next/link";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Flag, ShieldAlert, Trash2, UserX } from "lucide-react";
import { cn } from "@/lib/cn";
import type { copiedName } from "@/lib/identity-guard";
import { lastShown } from "@/lib/pins";
import type { strangerWarning } from "@/lib/scam";
import type { Chat, Id, User } from "@/lib/types";
import { noteUnreadAtOpen } from "@/lib/unread-at-open";
import { useAppRouter } from "./app-nav";
import { previewOf, withPlaceName } from "./chat-list";
import { useI18n } from "./i18n";
import { locationPin, usePlaceName } from "./place-name";
import { usePlanWords } from "./plan-name";
import { useApp } from "./provider";
import { useRequestActions } from "./requests";
import { ActionMenu, Avatar, ClosingRow, FlipList, spring, stagger, useFirstShow, useHoverGlide, type MenuItem } from "./ui";

// Message requests, newest first. Each opens its chat, where Accept, Block, Report and Delete sit over the message box; the
// same four are in each row's menu (right-click, a long press, or the chevron on a computer). A request whose words look
// like a scam (lib/scam.ts, run here on what this browser has read) says so in its row.
export function RequestRows({ chats, selectedId, desktop, now }: { chats: Chat[]; selectedId?: string; desktop: boolean; now: number | null }) {
  const router = useAppRouter();
  const { t } = useI18n();
  const [menu, setMenu] = useState<{ chat: Chat; x: number; y: number } | null>(null);
  const actions = useRequestActions((chat) => {
    if (selectedId === chat.id) router.replace("/chats");
  });
  const firstShow = useFirstShow("request-rows");
  const list = useHoverGlide<HTMLUListElement>(12, 3);
  const items = (chat: Chat): MenuItem[] => [
    { key: "accept", label: t("chats.requests.accept"), icon: Check, onSelect: () => void actions.accept(chat) },
    { key: "delete", label: t("chats.requests.delete"), icon: Trash2, onSelect: () => actions.remove(chat) },
    { key: "block", label: t("chats.requests.block"), icon: UserX, danger: true, divider: true, onSelect: () => actions.block(chat) },
    { key: "report", label: t("chats.requests.report"), icon: Flag, danger: true, onSelect: () => actions.report(chat) },
  ];
  return (
    <>
      <ul ref={list} data-hover-glide="card" role="list" aria-label={t("chats.requests.title")} className="relative flex flex-col">
        <FlipList box={list} order={chats.map((c) => c.id).join(",")}>
          <AnimatePresence initial={firstShow}>
            {chats.map((chat, i) => (
              <ClosingRow
                key={chat.id}
                data-flip={chat.id}
                initial={{ opacity: 0, transform: "translateY(8px) scale(1)" }}
                animate={{ opacity: 1, transform: "translateY(0px) scale(1)", transition: { ...spring, delay: stagger(i, 0.022, 12) } }}
                transition={spring}
              >
                <RequestRow chat={chat} selected={selectedId === chat.id} desktop={desktop} now={now} onMenu={(x, y) => setMenu({ chat, x, y })} />
              </ClosingRow>
            ))}
          </AnimatePresence>
        </FlipList>
      </ul>
      <ActionMenu open={!!menu} onClose={() => setMenu(null)} items={menu ? items(menu.chat) : []} anchor={menu ? { x: menu.x, y: menu.y } : null} title={menu?.chat.name} />
      {actions.sheets}
    </>
  );
}

// The checks on a stranger's words and name (lib/scam.ts, lib/identity-guard.ts) load after the rows: a row shows its tag a
// moment after it first draws.
type StrangerChecks = { strangerWarning: typeof strangerWarning; copiedName: typeof copiedName };
let strangerChecks: StrangerChecks | null = null;
let strangerChecksLoad: Promise<StrangerChecks> | null = null;
function loadStrangerChecks(): Promise<StrangerChecks> {
  strangerChecksLoad ??= Promise.all([import("@/lib/scam"), import("@/lib/identity-guard")]).then(([scam, guard]) => {
    strangerChecks = { strangerWarning: scam.strangerWarning, copiedName: guard.copiedName };
    return strangerChecks;
  });
  return strangerChecksLoad;
}
function useStrangerChecks(): StrangerChecks | null {
  const [checks, setChecks] = useState(strangerChecks);
  useEffect(() => {
    if (checks) return;
    let live = true;
    loadStrangerChecks().then(
      (c) => live && setChecks(c),
      () => {
        // Not loaded (offline on a build whose file isn't kept): the next row to draw tries again.
        strangerChecksLoad = null;
      },
    );
    return () => {
      live = false;
    };
  }, [checks]);
  return checks;
}

function RequestRow({ chat, selected, desktop, now, onMenu }: { chat: Chat; selected: boolean; desktop: boolean; now: number | null; onMenu: (x: number, y: number) => void }) {
  const { state, markRead } = useApp();
  const { t, lang, dir, format } = useI18n();
  const checks = useStrangerChecks();
  const other = chat.memberIds.find((id) => id !== state.me.id) ?? "";
  const messages = state.messages[chat.id];
  const last = lastShown(messages);
  const placed = withPlaceName(previewOf(last, state, now, t, lang), last, usePlaceName(locationPin(last)));
  const preview = { ...placed, text: usePlanWords(last, placed.text, t) };
  // Marked when their messages asked for something scams ask for (lib/scam.ts), or when several people they wrote to blocked
  // or reported them. Writing to many people who mostly don't answer is said in the request, but isn't a mark on its own: a
  // school or a club writes to many people who only read.
  const flagged = !!chat.screen?.sender?.flagged;
  const scam = useMemo(
    () => state.settings.scamShield !== false && (flagged || (checks?.strangerWarning({ myId: state.me.id, senderId: other, messages: messages ?? [] }) ?? false)),
    [checks, state.me.id, state.settings.scamShield, other, messages, flagged],
  );
  // A stranger with the name of someone you know (lib/identity-guard.ts) says whose name it copies, before anything else.
  const copies = useMemo(() => {
    const them = state.users[other];
    if (!checks || !them || state.settings.scamShield === false) return null;
    const known = new Map<Id, User>();
    for (const c of state.chats) {
      if (c.screen || (c.kind !== "direct" && c.kind !== "group")) continue;
      for (const id of c.memberIds) if (id !== state.me.id && id !== other && state.users[id]) known.set(id, state.users[id]);
    }
    return checks.copiedName(them, [...known.values()]);
  }, [checks, state.users, state.chats, state.me.id, state.settings.scamShield, other]);
  const press = useRef<number | null>(null);
  const held = useRef(false);
  const sign = dir === "rtl" ? -1 : 1;
  const cancel = () => {
    if (press.current !== null) window.clearTimeout(press.current);
    press.current = null;
  };
  return (
    <div className="group relative" data-glide-row={desktop ? (selected ? "off" : "") : undefined}>
      {selected && desktop && <motion.span layoutId="row-active" className="glass absolute inset-x-3 inset-y-[3px] rounded-2xl" transition={spring} />}
      <Link scroll={false}
        href={`/chats/${chat.id}`}
        prefetch={false}
        data-row=""
        data-request-row={chat.id}
        draggable={false}
        aria-current={selected ? "page" : undefined}
        onPointerDown={(e) => {
          held.current = false;
          if (e.pointerType === "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          cancel();
          press.current = window.setTimeout(() => {
            held.current = true;
            press.current = null;
            onMenu(r.left + 24, r.bottom);
          }, 460);
        }}
        onPointerUp={cancel}
        onPointerCancel={cancel}
        onPointerLeave={cancel}
        onContextMenu={(e) => {
          e.preventDefault();
          cancel();
          if (held.current) return;
          onMenu(e.clientX, e.clientY);
        }}
        onClick={(e) => {
          if (held.current) {
            e.preventDefault();
            held.current = false;
            return;
          }
          noteUnreadAtOpen(chat.id, chat.unread);
          markRead(chat.id);
        }}
        className={cn(
          "focus-inset relative flex items-center gap-3.5 px-4 py-3 outline-none select-none [-webkit-touch-callout:none] transition-colors duration-150 md:mx-3 md:rounded-2xl md:px-3 md:py-2.5",
          "focus-visible:bg-foreground/[0.06] active:bg-foreground/[0.1] md:active:bg-transparent",
        )}
      >
        <Avatar name={chat.name} hue={chat.hue} photo={chat.photo} size={desktop ? 46 : 52} />
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-2">
            <span className="truncate text-[0.96875rem] leading-snug font-semibold tracking-[-0.01em]">{chat.name}</span>
            {chat.lastAt > 0 && (
              <span suppressHydrationWarning className={cn("shrink-0 text-[12px] leading-snug whitespace-nowrap text-muted-foreground tabular-nums", desktop && "group-hover:invisible group-focus-within:invisible")}>
                {format.listTime(chat.lastAt)}
              </span>
            )}
          </span>
          {/* The room for the row's options button is always kept on desktop, so hovering moves nothing. */}
          <span className="mt-0.5 flex items-center gap-1.5 md:pe-7">
            {copies ? (
              <span data-copy-tag className="inline-flex min-w-0 shrink items-center gap-1 rounded-full bg-(--danger)/10 px-1.5 py-px text-[11px] leading-[16px] font-semibold text-(--danger)">
                <UserX size={11} strokeWidth={2.2} aria-hidden className="shrink-0" />
                <span className="truncate">{t("chats.requests.copiesName", { name: copies.name })}</span>
              </span>
            ) : scam ? (
              <span data-scam-tag className="inline-flex shrink-0 items-center gap-1 rounded-full bg-(--danger)/10 px-1.5 py-px text-[11px] leading-[16px] font-semibold text-(--danger)">
                <ShieldAlert size={11} strokeWidth={2.2} aria-hidden />
                {t("chats.requests.scam")}
              </span>
            ) : null}
            <span dir="auto" className="min-w-0 flex-1 truncate text-start text-[0.875rem] leading-snug text-muted-foreground">
              {preview.icon && <preview.icon size={14} className="me-1 -mt-0.5 inline align-middle" />}
              {preview.text}
            </span>
            {chat.unread > 0 && (
              // Quiet: grey, and never in the Chats badge.
              <span data-unread="muted" aria-label={t("chats.unreadMuted", { count: chat.unread })} className="grid h-[21px] min-w-[21px] shrink-0 place-items-center rounded-full bg-muted-foreground px-1.5 text-[11.5px] font-bold text-background tabular-nums">
                {format.number(chat.unread)}
              </span>
            )}
          </span>
        </span>
      </Link>
      {desktop && (
        <button
          type="button"
          aria-label={t("chats.row.options", { name: chat.name })}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            onMenu(sign === 1 ? r.right - 264 : r.left, r.bottom + 4);
          }}
          // Shown only under a pointer: a finger touches and holds the row instead, and an unseen button there would catch taps.
          className="touch:hidden hit-area absolute end-4 top-[7px] grid size-7 place-items-center rounded-full text-muted-foreground opacity-0 transition-[opacity,background-color,color] duration-150 group-hover:opacity-100 group-focus-within:opacity-100 hover:bg-foreground/[0.08] hover:text-foreground focus-visible:opacity-100"
        >
          <ChevronDown size={17} />
        </button>
      )}
    </div>
  );
}
