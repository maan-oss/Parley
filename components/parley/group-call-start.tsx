"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { AudioLines, CalendarClock, Check, CircleCheck, Link2, X } from "lucide-react";
// The camera of a video call, drawn to match the chat header's call keys (call-glyphs.tsx).
import { PhoneGlyph as Phone, VideoGlyph as Video } from "./call-glyphs";
import { cn } from "@/lib/cn";
import type { CallMedia, Chat, Id } from "@/lib/types";
import { groupCallHref } from "./call-href";
import { CallUnfold } from "./portrait-head";
import { CallLinkSheet } from "./call-link";
import { ScheduleSheet } from "./schedule";
import { useI18n } from "./i18n";
import { useApp, useGroupView } from "./provider";
import { Avatar, Sheet, useLayer, useReduceMotion, type MenuItem } from "./ui";

// A group chat's call key: a phone that grows into Voice and Video (CallMorph). While a call is going on in the group, it
// joins that call. The rest of a group's call choices (a voice chat, picking who to ring, a call link, a call for later)
// are in the chat's own … menu (useGroupCallExtras), so the header has one … and not two.
// `portrait`: in the Plus portrait header, where the call key is the same glass key as a person's chat has, growing down into
// voice and video (portrait-head.tsx, CallUnfold), and a call to join sits on its own glass beside the other keys.
export function GroupCallMenu({ chat, portrait = false }: { chat: Chat; portrait?: boolean }) {
  const { groupController, state } = useApp();
  const group = useGroupView();
  const { t } = useI18n();
  const router = useRouter();
  const live = group.live[chat.id];
  // In this group's call on another device (or tab): Join here moves the call to this one, as WhatsApp's call transfer.
  const here = group.chatId === chat.id && group.phase === "live";
  const elsewhere = !!live?.members?.includes(state.me.id) && !here;
  const onGlass = (key: ReactNode) =>
    portrait ? <div className="glass solid-face pointer-events-auto flex h-11 min-w-11 shrink-0 items-center justify-center rounded-full px-0.5 shadow-[0_8px_22px_-14px_rgb(0_0_0/0.5)]">{key}</div> : key;
  if (elsewhere && live) {
    return onGlass(
      <button
        type="button"
        aria-label={t("calls.start.joinHereLabel")}
        onClick={() => router.push(groupCallHref(chat.id, live.media, live))}
        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-(--call-accept) px-3.5 text-[14px] font-semibold text-white transition-[transform,background-color] hover:bg-(--call-accept-hover) active:scale-[0.96]"
      >
        <Video size={16} strokeWidth={2} aria-hidden />
        {t("calls.start.joinHere")}
      </button>,
    );
  }
  if (live) {
    return onGlass(
      <button
        type="button"
        aria-label={live.voiceChat ? t("group-call.voiceChat.joinLabel") : t("calls.start.join")}
        title={live.voiceChat ? t("group-call.voiceChat.joinLabel") : t("calls.start.join")}
        onClick={() => {
          // The group's voice chat is joined where it docks, in the chat.
          if (live.voiceChat) return here ? undefined : void groupController.join(chat.id, chat.name, chat.hue);
          router.push(groupCallHref(chat.id, live.media, live));
        }}
        className="bar-button hit-area relative inline-flex size-10 shrink-0 items-center justify-center rounded-full transition-[transform,background-color] duration-base active:scale-[0.92]"
      >
        {live.voiceChat ? <AudioLines size={20} strokeWidth={1.8} aria-hidden /> : <Video size={22} />}
      </button>,
    );
  }
  if (portrait) return <CallUnfold voice={() => router.push(groupCallHref(chat.id, "voice"))} video={() => router.push(groupCallHref(chat.id, "video"))} />;
  return <CallMorph onVoice={() => router.push(groupCallHref(chat.id, "voice"))} onVideo={() => router.push(groupCallHref(chat.id, "video"))} />;
}

// A group's other call choices, for the chat's … menu, with the sheets they open: start a voice chat, select people to
// ring, send a call link, schedule a call. Nothing while the chat can't call.
export function useGroupCallExtras(chat: Chat | undefined, enabled: boolean): { items: MenuItem[]; sheets: ReactNode } {
  const { groupController } = useApp();
  const group = useGroupView();
  const { t } = useI18n();
  const router = useRouter();
  const [selecting, setSelecting] = useState(false);
  const [linking, setLinking] = useState(false);
  const [scheduling, setScheduling] = useState(false);
  const live = chat ? group.live[chat.id] : undefined;
  const items: MenuItem[] = !enabled || !chat
    ? []
    : [
        // A voice chat, as WhatsApp's: it rings no one, and shows docked in the chat for the group to join.
        ...(live ? [] : [{ key: "voiceChat", label: t("group-call.voiceChat.start"), icon: AudioLines, onSelect: () => void groupController.start(chat.id, chat.name, chat.hue, "voice", { voiceChat: true }), divider: true }]),
        ...(live ? [] : [{ key: "select", label: t("calls.start.select"), icon: CircleCheck, onSelect: () => setSelecting(true) }]),
        { key: "link", label: t("calls.start.sendLink"), icon: Link2, onSelect: () => setLinking(true), divider: !!live },
        { key: "schedule", label: t("calls.header.schedule"), icon: CalendarClock, onSelect: () => setScheduling(true) },
      ];
  const sheets = enabled && chat ? (
    <>
      <SelectPeopleSheet open={selecting} onClose={() => setSelecting(false)} chat={chat} onCall={(media, ids) => router.push(`${groupCallHref(chat.id, media)}&ring=${ids.join(",")}`)} />
      <CallLinkSheet open={linking} onClose={() => setLinking(false)} linkId={null} />
      <ScheduleSheet open={scheduling} onClose={() => setScheduling(false)} initial={null} />
    </>
  ) : null;
  return { items, sheets };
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
        <ul className="no-scrollbar -mx-1 max-h-[46dvh] overflow-y-auto">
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
                  className="flex w-full items-center gap-3 rounded-2xl px-2 py-2 text-start transition-colors hover:bg-foreground/[0.065]"
                >
                  <Avatar name={u?.name ?? t("common.someone")} hue={u?.hue ?? 200} photo={u?.photo} size={40} />
                  <span className="min-w-0 flex-1 truncate text-[15.5px]">{u?.name ?? t("common.someone")}</span>
                  <span aria-hidden className={cn("grid size-6 shrink-0 place-items-center rounded-full transition-[background-color]", on ? "metal" : "ring-2 ring-foreground/25 ring-inset")}>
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

// The idle call key of a group: a phone in its round button. A tap grows the button sideways into a pill of Voice, Video
// and a close key, the keys popping in one after another; the pill's ends are the keys' own circles, so each key's press
// fills its end exactly. A tap outside, or the close key, folds it back into the phone.
// The pill's grow and fold: a smooth spring with only a breath of overshoot, so it glides open rather than bouncing.
const GROW = { type: "spring", visualDuration: 0.32, bounce: 0.08 } as const;

function CallMorph({ onVoice, onVideo }: { onVoice: () => void; onVideo: () => void }) {
  const { t } = useI18n();
  const reduce = useReduceMotion();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useLayer(open, () => setOpen(false), ref);
  // The same keys as a one-to-one chat's pill: a press fills the key's own circle, at the pill's ends exactly.
  const key = "hit-area relative grid size-10 shrink-0 place-items-center rounded-full text-foreground transition-[transform,background-color] duration-base hover:bg-foreground/[0.07] active:scale-[0.92]";
  const pop = (i: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, transform: "scale(0.82)" },
          animate: { opacity: 1, transform: "scale(1)" },
          transition: { ...GROW, delay: 0.03 + i * 0.025 },
        };
  return (
    <motion.div
      ref={ref}
      layout
      transition={reduce ? { duration: 0 } : GROW}
      // The radius is given to motion so the corners stay round while the pill stretches.
      style={{ borderRadius: 20 }}
      className="relative flex h-10 shrink-0 items-center overflow-hidden bg-foreground/[0.065]"
    >
      <AnimatePresence initial={false} mode="popLayout">
        {open ? (
          <motion.div key="open" layout="position" className="flex items-center" exit={{ opacity: 0, transition: { duration: 0.1 } }}>
            <motion.button {...pop(0)} type="button" data-opens-call aria-label={t("thread.call.voice")} title={t("thread.call.voice")} onClick={() => { setOpen(false); onVoice(); }} className={key}>
              <Phone size={19} strokeWidth={1.8} aria-hidden />
            </motion.button>
            <motion.button {...pop(1)} type="button" data-opens-call aria-label={t("thread.call.video")} title={t("thread.call.video")} onClick={() => { setOpen(false); onVideo(); }} className={key}>
              <Video size={23} />
            </motion.button>
            <motion.button {...pop(2)} type="button" aria-label={t("common.close")} title={t("common.close")} onClick={() => setOpen(false)} className={cn(key, "text-muted-foreground")}>
              <X size={18} strokeWidth={2} aria-hidden />
            </motion.button>
          </motion.div>
        ) : (
          <motion.button
            key="idle"
            layout="position"
            type="button"
            aria-label={t("calls.start.call")}
            aria-expanded={false}
            title={t("calls.start.call")}
            onClick={() => setOpen(true)}
            className={key}
            initial={reduce ? false : { opacity: 0, transform: "scale(0.82)" }}
            animate={{ opacity: 1, transform: "scale(1)" }}
            exit={{ opacity: 0, transition: { duration: 0.08 } }}
            transition={reduce ? { duration: 0 } : GROW}
          >
            <Phone size={19} strokeWidth={1.8} aria-hidden />
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
