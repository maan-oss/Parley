"use client";

import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AudioLines, Hand, Maximize2, Mic, MicOff, PhoneOff } from "lucide-react";
import { CALL_REACTIONS } from "@/lib/protocol";
import type { CallReaction } from "./call-controller";
import { cn } from "@/lib/cn";
import type { Translate } from "@/lib/i18n";
import type { Chat, Id } from "@/lib/types";
import { useI18n } from "./i18n";
import { useApp, useGroupView } from "./provider";
import { Avatar, spring } from "./ui";

// A group's voice chat, as WhatsApp's: someone starts it from the group's call button, and it rings nobody. The group sees
// it docked at the foot of the chat, over the composer, with who's in it and Join. Joining doesn't leave the chat: the
// dock grows to show everyone in it (a ring lights up round whoever is speaking), with Mute and Leave, and the messages
// go on above it. It ends once everyone has left (lib/server/calls.ts), and the chat keeps a line saying how long it
// went on and how many joined.

// One AudioContext for every level meter on the page.
let sharedContext: AudioContext | null = null;
function audioContext(): AudioContext | null {
  if (typeof window === "undefined" || !window.AudioContext) return null;
  sharedContext ??= new AudioContext();
  if (sharedContext.state === "suspended") void sharedContext.resume().catch(() => {});
  return sharedContext;
}

// Whether there's speech on a stream now: its loudness, read a few times a second, over a threshold, held briefly so the
// ring doesn't flicker between words.
function useSpeaking(stream: MediaStream | null | undefined, off: boolean): boolean {
  const [speaking, setSpeaking] = useState(false);
  const track = stream?.getAudioTracks()[0];
  const listening = !!track && !off;
  useEffect(() => {
    const ctx = track && !off ? audioContext() : null;
    if (!track || !ctx) return;
    let source: MediaStreamAudioSourceNode;
    try {
      source = ctx.createMediaStreamSource(new MediaStream([track]));
    } catch {
      return;
    }
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    source.connect(analyser);
    const data = new Uint8Array(analyser.fftSize);
    let heldUntil = 0;
    const id = window.setInterval(() => {
      analyser.getByteTimeDomainData(data);
      let sum = 0;
      for (const v of data) sum += ((v - 128) / 128) ** 2;
      const now = performance.now();
      if (Math.sqrt(sum / data.length) > 0.035) heldUntil = now + 450;
      setSpeaking(now < heldUntil);
    }, 140);
    return () => {
      window.clearInterval(id);
      source.disconnect();
      analyser.disconnect();
      setSpeaking(false);
    };
  }, [track, off]);
  return listening && speaking;
}

const firstName = (name: string) => name.split(" ")[0];

// "Ada is in it", "Ada and Ben", "Ada, Ben and 2 others".
function whoIsIn(t: Translate, names: string[]): string {
  if (names.length === 0) return "";
  if (names.length === 1) return t("group-call.voiceChat.one", { name: names[0] });
  if (names.length === 2) return t("group-call.voiceChat.two", { first: names[0], second: names[1] });
  return t("group-call.voiceChat.more", { first: names[0], second: names[1], count: names.length - 2 });
}

// The live voice chat in this group, if there is one: what the dock above the composer shows.
export function useVoiceChat(chatId: Id) {
  const group = useGroupView();
  const live = group.live[chatId];
  const here = group.phase === "live" && group.voiceChat && group.chatId === chatId;
  return { live: live?.voiceChat ? live : here ? { callId: group.callId ?? "", count: group.peers.length + 1, media: "voice" as const, voiceChat: true } : undefined, here };
}

export function VoiceChatDock({ chat }: { chat: Chat }) {
  const { state, groupController: controller, toast } = useApp();
  const group = useGroupView();
  const { t } = useI18n();
  const router = useRouter();
  const { live, here } = useVoiceChat(chat.id);
  const [joining, setJoining] = useState(false);
  // Someone in another call can't join; the dock says what's in the way.
  const busyElsewhere = group.phase === "live" && !here;

  // A voice chat this person was in that ended (it timed out, say) goes straight back to idle: there's no end screen.
  useEffect(() => {
    if (group.phase === "ended" && group.voiceChat && group.chatId === chat.id) {
      if (group.endReason === "permission") toast(t("group-call.voiceChat.noMic"));
      controller.reset();
    }
  }, [group.phase, group.voiceChat, group.chatId, group.endReason, chat.id, controller, toast, t]);

  if (!live) return null;
  const members = (live.members ?? []).filter((id) => id !== state.me.id);
  // The latest reaction from each person, while it floats.
  const reactionOf = (from: string) => [...group.reactions].reverse().find((r) => r.from === from);
  const names = members.map((id) => firstName(state.users[id]?.name ?? t("common.unknown")));

  const join = async () => {
    if (joining) return;
    setJoining(true);
    await controller.join(chat.id, chat.name, chat.hue);
    setJoining(false);
  };
  const leave = async () => {
    await controller.leave();
    controller.reset();
  };

  return (
    <motion.section
      key="voice-chat"
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={spring}
      aria-label={t("group-call.voiceChat.label")}
      data-voice-chat
      className="glass-strong pointer-events-auto mx-auto mb-2 w-[calc(100%-24px)] max-w-[720px] overflow-hidden rounded-[24px] shadow-[0_18px_44px_-24px_rgb(0_0_0/0.45)]"
    >
      <div className="flex items-center gap-3 px-3 py-2.5">
        <span className={cn("grid size-10 shrink-0 place-items-center rounded-full", here ? "bg-(--call-accept) text-white" : "metal")} aria-hidden>
          <AudioLines size={19} strokeWidth={2.1} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="flex items-center gap-1.5 text-[14.5px] font-semibold">
            {t("group-call.voiceChat.title")}
            <span className="relative grid size-2 place-items-center" aria-hidden>
              <span className="absolute size-2 animate-ping rounded-full bg-(--fresh) opacity-60 motion-reduce:hidden" />
              <span className="size-1.5 rounded-full bg-(--fresh)" />
            </span>
          </h2>
          <p className="truncate text-[13px] text-muted-foreground" aria-live="polite">
            {here
              ? group.peers.length === 0
                ? t("group-call.voiceChat.alone")
                : t("group-call.voiceChat.count", { count: group.peers.length + 1 })
              : whoIsIn(t, names) || t("group-call.voiceChat.count", { count: live.count })}
          </p>
        </div>
        {!here && (
          <>
            {members.length > 0 && (
              <span className="hidden shrink-0 -space-x-2 sm:flex rtl:space-x-reverse" aria-hidden>
                {members.slice(0, 3).map((id) => (
                  <span key={id} className="rounded-full ring-2 ring-(--glass-strong)">
                    <Avatar name={state.users[id]?.name ?? "?"} hue={state.users[id]?.hue ?? 200} photo={state.users[id]?.photo} size={26} />
                  </span>
                ))}
              </span>
            )}
            <button
              type="button"
              onClick={() => void join()}
              disabled={joining || busyElsewhere}
              aria-label={t("group-call.voiceChat.joinLabel")}
              title={busyElsewhere ? t("group-call.voiceChat.busy") : undefined}
              className="h-9 shrink-0 rounded-full bg-(--call-accept) px-4 text-[14px] font-semibold text-white transition-[transform,background-color,opacity] hover:bg-(--call-accept-hover) active:scale-[0.96] disabled:opacity-50"
            >
              {joining ? t("group-call.voiceChat.joining") : t("group-call.voiceChat.join")}
            </button>
          </>
        )}
        {here && (
          <button
            type="button"
            onClick={() => router.push(`/group-call/${chat.id}?media=voice&dir=in`)}
            aria-label={t("group-call.voiceChat.expand")}
            title={t("group-call.voiceChat.expand")}
            className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.07]"
          >
            <Maximize2 size={16} aria-hidden />
          </button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {here && (
          <motion.div key="in" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22, ease: [0.2, 0.7, 0.3, 1] }} className="overflow-hidden">
            {/* Raised hands come first, so whoever is waiting to speak is seen at once; each person's latest reaction floats
                up from their picture. */}
            <ul className="flex gap-3 overflow-x-auto px-3.5 pt-1 pb-3 [scrollbar-width:none]" aria-label={t("group-call.voiceChat.people")}>
              <Speaker id={state.me.id} name={t("group-call.voiceChat.you")} fullName={state.me.name} hue={state.me.hue} photo={state.me.photo} stream={group.localStream} muted={group.muted} hand={group.hand} reaction={reactionOf("me")} />
              {[...group.peers].sort((a, b) => Number(b.hand) - Number(a.hand)).map((p) => {
                const u = state.users[p.id];
                const name = u?.name ?? t("common.unknown");
                return <Speaker key={p.id} id={p.id} name={firstName(name)} fullName={name} hue={u?.hue ?? 200} photo={u?.photo} stream={p.stream} muted={p.muted} hand={p.hand} reaction={reactionOf(p.id)} connecting={!p.connected && !p.failed} />;
              })}
            </ul>
            <div className="flex items-center justify-center gap-1 px-3 pb-1.5" role="group" aria-label={t("group-call.voiceChat.react")}>
              {CALL_REACTIONS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => controller.react(emoji)}
                  aria-label={t("group-call.voiceChat.reactWith", { emoji })}
                  className="emoji-text grid size-9 place-items-center rounded-full text-[19px] transition-transform hover:bg-foreground/[0.06] active:scale-90"
                >
                  {emoji}
                </button>
              ))}
            </div>
            <div className="flex gap-2.5 border-t border-foreground/[0.07] px-3 py-2.5">
              <button
                type="button"
                onClick={() => controller.toggleMute()}
                aria-pressed={group.muted}
                className={cn(
                  "inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full text-[14.5px] font-semibold transition-[transform,background-color] active:scale-[0.97]",
                  group.muted ? "bg-foreground text-background" : "bg-foreground/[0.08] hover:bg-foreground/[0.12]",
                )}
              >
                {group.muted ? <MicOff size={17} aria-hidden /> : <Mic size={17} aria-hidden />}
                {group.muted ? t("group-call.voiceChat.unmute") : t("group-call.voiceChat.mute")}
              </button>
              <button
                type="button"
                onClick={() => controller.toggleHand()}
                aria-pressed={group.hand}
                aria-label={group.hand ? t("group-call.voiceChat.lowerHand") : t("group-call.voiceChat.raiseHand")}
                title={group.hand ? t("group-call.voiceChat.lowerHand") : t("group-call.voiceChat.raiseHand")}
                className={cn(
                  "grid size-10 shrink-0 place-items-center rounded-full transition-[transform,background-color] active:scale-[0.94]",
                  group.hand ? "bg-[#f5b400] text-[#1f1d1a]" : "bg-foreground/[0.08] hover:bg-foreground/[0.12]",
                )}
              >
                <Hand size={18} aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => void leave()}
                className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-(--call-end) text-[14.5px] font-semibold text-white transition-[transform,background-color] hover:bg-(--call-end-hover) active:scale-[0.97]"
              >
                <PhoneOff size={17} aria-hidden />
                {t("group-call.voiceChat.leave")}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}

// One person in the voice chat: their picture, a ring round it while they speak, a mark when they're muted, a hand when it's
// raised, and their reaction floating up for a moment.
function Speaker({
  id,
  name,
  fullName,
  hue,
  photo,
  stream,
  muted,
  hand = false,
  reaction,
  connecting = false,
}: {
  id: Id;
  name: string;
  fullName: string;
  hue: number;
  photo?: string;
  stream: MediaStream | null | undefined;
  muted: boolean;
  hand?: boolean;
  reaction?: CallReaction;
  connecting?: boolean;
}) {
  const { t } = useI18n();
  const speaking = useSpeaking(stream, muted);
  return (
    <li data-speaker={id} data-speaking={speaking ? "" : undefined} className="flex w-[60px] shrink-0 flex-col items-center gap-1.5">
      <span className="relative">
        <span className={cn("block rounded-full ring-[2.5px] ring-offset-2 ring-offset-(--glass-strong) transition-[box-shadow,--tw-ring-color] duration-150", speaking ? "ring-(--call-accept)" : "ring-transparent", connecting && "opacity-60")}>
          <Avatar name={fullName} hue={hue} photo={photo} size={46} />
        </span>
        {muted && (
          <span className="absolute -end-1 -bottom-1 grid size-5 place-items-center rounded-full bg-foreground text-background ring-2 ring-(--glass-strong)" role="img" aria-label={t("calls.tile.muted")}>
            <MicOff size={11} strokeWidth={2.4} />
          </span>
        )}
        <AnimatePresence>
          {hand && (
            <motion.span
              key="hand"
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0 }}
              transition={spring}
              className="absolute -end-1 -top-1 grid size-5 place-items-center rounded-full bg-[#f5b400] text-[#1f1d1a] ring-2 ring-(--glass-strong)"
              role="img"
              aria-label={t("group-call.voiceChat.handUp")}
              data-hand
            >
              <Hand size={11} strokeWidth={2.4} />
            </motion.span>
          )}
          {reaction && (
            <motion.span
              key={reaction.id}
              initial={{ opacity: 0, y: 6, scale: 0.6 }}
              animate={{ opacity: 1, y: -18, scale: 1 }}
              exit={{ opacity: 0, y: -30 }}
              transition={spring}
              className="emoji-text pointer-events-none absolute start-1/2 top-0 -translate-x-1/2 text-[20px] rtl:translate-x-1/2"
              aria-hidden
            >
              {reaction.emoji}
            </motion.span>
          )}
        </AnimatePresence>
      </span>
      <span className="w-full truncate text-center text-[12px] leading-tight" dir="auto">
        {name}
      </span>
    </li>
  );
}
