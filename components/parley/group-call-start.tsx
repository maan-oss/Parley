"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { AudioLines, CalendarClock, Check, CircleCheck, Ellipsis, Link2, Phone, X } from "lucide-react";
// The camera of a video call, drawn to match the chat header's call keys (call-glyphs.tsx).
import { VideoGlyph as Video } from "./call-glyphs";
import { cn } from "@/lib/cn";
import type { CallMedia, Chat, Id } from "@/lib/types";
import { groupCallHref } from "./call-href";
import { CallLinkSheet } from "./call-link";
import { ScheduleSheet } from "./schedule";
import { useI18n } from "./i18n";
import { useApp, useGroupView } from "./provider";
import { ActionMenu, Avatar, Sheet, useLayer, useReduceMotion, type MenuItem } from "./ui";
import { popSpring } from "./motion";

// A group chat's call button, as WhatsApp has it since 2025: one camera key with a small arrow, which opens Voice call,
// Video call, Select people, Send call link and Schedule call. While a call is going on in the group, it joins that call.
export function GroupCallMenu({ chat }: { chat: Chat }) {
  const { groupController, state } = useApp();
  const group = useGroupView();
  const { t, dir } = useI18n();
  const router = useRouter();
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [selecting, setSelecting] = useState(false);
  const [linking, setLinking] = useState(false);
  const [scheduling, setScheduling] = useState(false);
  const live = group.live[chat.id];
  // In this group's call on another device (or tab): Join here moves the call to this one, as WhatsApp's call transfer.
  const here = group.chatId === chat.id && group.phase === "live";
  const elsewhere = !!live?.members?.includes(state.me.id) && !here;
  const items: MenuItem[] = [
    { key: "voice", label: t("thread.call.voice"), icon: Phone, onSelect: () => router.push(groupCallHref(chat.id, "voice", live)) },
    { key: "video", label: t("thread.call.video"), icon: Video, onSelect: () => router.push(groupCallHref(chat.id, "video", live)) },
    // A voice chat, as WhatsApp's: it rings no one, and shows docked in the chat for the group to join.
    ...(live ? [] : [{ key: "voiceChat", label: t("group-call.voiceChat.start"), icon: AudioLines, onSelect: () => void groupController.start(chat.id, chat.name, chat.hue, "voice", { voiceChat: true }) }]),
    ...(live ? [] : [{ key: "select", label: t("calls.start.select"), icon: CircleCheck, onSelect: () => setSelecting(true), divider: true }]),
    { key: "link", label: t("calls.start.sendLink"), icon: Link2, onSelect: () => setLinking(true), divider: !!live },
    { key: "schedule", label: t("calls.header.schedule"), icon: CalendarClock, onSelect: () => setScheduling(true) },
  ];
  if (elsewhere && live) {
    return (
      <button
        type="button"
        aria-label={t("calls.start.joinHereLabel")}
        onClick={() => router.push(groupCallHref(chat.id, live.media, live))}
        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-(--call-accept) px-3.5 text-[14px] font-semibold text-white transition-[transform,background-color] hover:bg-(--call-accept-hover) active:scale-[0.96]"
      >
        <Video size={16} strokeWidth={2} aria-hidden />
        {t("calls.start.joinHere")}
      </button>
    );
  }
  return (
    <>
      {live ? (
        <button
          type="button"
          aria-label={live.voiceChat ? t("group-call.voiceChat.joinLabel") : t("calls.start.join")}
          title={live.voiceChat ? t("group-call.voiceChat.joinLabel") : t("calls.start.join")}
          onClick={() => {
            // The group's voice chat is joined where it docks, in the chat.
            if (live.voiceChat) return here ? undefined : void groupController.join(chat.id, chat.name, chat.hue);
            router.push(groupCallHref(chat.id, live.media, live));
          }}
          className="hit-area relative inline-flex h-10 shrink-0 items-center gap-0.5 rounded-full px-2 text-foreground transition-[transform,background-color] duration-base hover:bg-foreground/[0.07] active:scale-[0.92]"
        >
          {live.voiceChat ? <AudioLines size={23} strokeWidth={1.8} aria-hidden /> : <Video size={26} />}
        </button>
      ) : (
        <CallMorph
          onVoice={() => router.push(groupCallHref(chat.id, "voice"))}
          onVideo={() => router.push(groupCallHref(chat.id, "video"))}
          onMore={(r) => setMenu({ x: dir === "rtl" ? r.left : Math.min(r.right - 264, window.innerWidth - 280), y: r.bottom + 6 })}
        />
      )}
      <ActionMenu open={!!menu} onClose={() => setMenu(null)} items={items} anchor={menu} />
      <SelectPeopleSheet open={selecting} onClose={() => setSelecting(false)} chat={chat} onCall={(media, ids) => router.push(`${groupCallHref(chat.id, media)}&ring=${ids.join(",")}`)} />
      <CallLinkSheet open={linking} onClose={() => setLinking(false)} linkId={null} />
      <ScheduleSheet open={scheduling} onClose={() => setScheduling(false)} initial={null} />
    </>
  );
}

// "Select people", as WhatsApp's: the group at the top with how many are in it, its members each with a check, and Voice
// and Video at the foot. In a group that fits in one call everyone starts picked; in a bigger one nobody does, and at most
// one fewer than a call holds can be picked.
function SelectPeopleSheet({ open, onClose, chat, onCall }: { open: boolean; onClose: () => void; chat: Chat; onCall: (media: CallMedia, ids: Id[]) => void }) {
  const { state } = useApp();
  const { t } = useI18n();
  const max = (state.callMax ?? 16) - 1;
  const members = chat.memberIds.filter((id) => id !== state.me.id);
  const everyone = members.length <= max;
  const [picked, setPicked] = useState<Id[]>([]);
  // The picks start afresh each time the sheet opens.
  const [wasOpen, setWasOpen] = useState(open);
  if (wasOpen !== open) {
    setWasOpen(open);
    if (open) setPicked(everyone ? members : []);
  }
  const toggle = (id: Id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= max ? p : [...p, id]));
  const call = (media: CallMedia) => {
    onClose();
    onCall(media, picked);
  };
  return (
    <Sheet open={open} onClose={onClose} title={t("calls.start.select")}>
      <div className="px-5 pb-6 md:px-6">
        <div className="flex items-center gap-3 px-1 pb-3">
          <Avatar name={chat.name} hue={chat.hue} photo={chat.photo} size={44} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[16px] font-semibold">{chat.name}</p>
            <p className="text-[13px] text-muted-foreground">{t("calls.start.picked", { count: picked.length, max: Math.min(max, members.length) })}</p>
          </div>
        </div>
        <ul className="-mx-1 max-h-[46dvh] overflow-y-auto">
          {members.map((id) => {
            const u = state.users[id];
            const on = picked.includes(id);
            return (
              <li key={id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={on}
                  onClick={() => toggle(id)}
                  className="flex w-full items-center gap-3 rounded-2xl px-2 py-2 text-start transition-colors hover:bg-foreground/[0.04]"
                >
                  <Avatar name={u?.name ?? t("common.someone")} hue={u?.hue ?? 200} photo={u?.photo} size={40} />
                  <span className="min-w-0 flex-1 truncate text-[15.5px]">{u?.name ?? t("common.someone")}</span>
                  <span aria-hidden className={cn("grid size-6 shrink-0 place-items-center rounded-full transition-colors", on ? "bg-(--call-accept) text-white" : "ring-2 ring-foreground/25 ring-inset")}>
                    {on && <Check size={15} strokeWidth={3} />}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="mt-4 flex gap-2.5">
          <button
            type="button"
            disabled={picked.length === 0}
            onClick={() => call("voice")}
            className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-foreground/[0.08] text-[15.5px] font-semibold transition-[transform,opacity] active:scale-[0.98] disabled:opacity-40"
          >
            <Phone size={18} strokeWidth={2} aria-hidden />
            {t("calls.voice")}
          </button>
          <button
            type="button"
            disabled={picked.length === 0}
            onClick={() => call("video")}
            className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-(--call-accept) text-[15.5px] font-semibold text-white transition-[transform,opacity,background-color] hover:bg-(--call-accept-hover) active:scale-[0.98] disabled:opacity-40"
          >
            <Video size={18} strokeWidth={2} aria-hidden />
            {t("calls.video")}
          </button>
        </div>
      </div>
    </Sheet>
  );
}

// The idle call key of a group: a phone. A tap grows it into a selector, with Voice call, Video call, More (the rest of the
// call choices) and a close key. It grows from the key itself, so it reads as one control; a tap outside folds it back.
function CallMorph({ onVoice, onVideo, onMore }: { onVoice: () => void; onVideo: () => void; onMore: (anchor: DOMRect) => void }) {
  const { t } = useI18n();
  const reduce = useReduceMotion();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useLayer(open, () => setOpen(false), ref);
  const key = "hit-area relative grid size-10 shrink-0 place-items-center rounded-full text-foreground transition-[transform,background-color] duration-base hover:bg-foreground/[0.07] active:scale-[0.92]";
  return (
    // Closed it is a plain call key, as a one-to-one chat's are; it takes its pill of glass only as it opens into voice and video.
    <motion.div ref={ref} layout transition={reduce ? { duration: 0 } : popSpring} className={cn("relative flex h-10 shrink-0 items-center overflow-hidden rounded-full border border-transparent transition-[background-color,border-color,box-shadow] duration-base", open && "glass")}>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            key="open"
            className="flex items-center gap-0.5 px-1"
            initial={reduce ? false : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
            transition={reduce ? { duration: 0 } : popSpring}
          >
            <button type="button" data-opens-call aria-label={t("thread.call.voice")} title={t("thread.call.voice")} onClick={() => { setOpen(false); onVoice(); }} className={key}>
              <Phone size={22} strokeWidth={1.8} aria-hidden />
            </button>
            <button type="button" data-opens-call aria-label={t("thread.call.video")} title={t("thread.call.video")} onClick={() => { setOpen(false); onVideo(); }} className={key}>
              <Video size={26} />
            </button>
            <button
              type="button"
              aria-label={t("calls.start.more")}
              title={t("calls.start.more")}
              onClick={() => {
                const r = ref.current?.getBoundingClientRect();
                setOpen(false);
                if (r) onMore(r);
              }}
              className={key}
            >
              <Ellipsis size={20} strokeWidth={1.9} aria-hidden />
            </button>
            <button type="button" aria-label={t("common.close")} title={t("common.close")} onClick={() => setOpen(false)} className={cn(key, "text-muted-foreground")}>
              <X size={18} strokeWidth={2} aria-hidden />
            </button>
          </motion.div>
        ) : (
          <motion.button
            key="idle"
            type="button"
            aria-label={t("calls.start.call")}
            aria-expanded={false}
            title={t("calls.start.call")}
            onClick={() => setOpen(true)}
            className={key}
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.14 }}
          >
            <Phone size={22} strokeWidth={1.8} aria-hidden />
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
