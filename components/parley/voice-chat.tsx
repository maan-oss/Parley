"use client";

import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { AudioLines, Captions, CaptionsOff, Hand, Headphones, Maximize2, MessageSquareText, Mic, MicOff, PhoneOff } from "lucide-react";
import { CALL_REACTIONS } from "@/lib/protocol";
import { openDirect } from "@/app/actions";
import type { CallReaction } from "./call-controller";
import { canMuteNow, handQueue, MUTE_LIMIT, type GroupPeer } from "./group-call-controller";
import { cn } from "@/lib/cn";
import type { Translate } from "@/lib/i18n";
import type { Chat, Id } from "@/lib/types";
import { useI18n } from "./i18n";
import { useApp, useGroupView } from "./provider";
import { Avatar, Group, Row, Sheet, spring, usePrefersReducedMotion, useNow } from "./ui";
import { canHearHere, getOnDeviceSpeech, onDeviceSpeech, SPEECH_LANG } from "./transcript";
import type { CaptionLine, LiveCaptions } from "./voice-captions";

// A group's voice chat, as WhatsApp's: someone starts it from the group's call button, and it rings nobody. The group sees
// it docked at the foot of the chat, over the composer, with who's in it and Join. Joining doesn't leave the chat: the
// dock grows to show everyone in it (a ring lights up round whoever is speaking), with Mute and Leave, and the messages
// go on above it. It ends once everyone has left (lib/server/calls.ts), and the chat keeps a line saying how long it
// went on and how many joined.
//
// Beyond WhatsApp's: Listen joins with the microphone closed (it isn't even opened until the person unmutes); raised hands
// line up in the order they went up, and the group's admins see who is next to speak, invite someone to speak (they're
// asked, never unmuted for them) and put a hand down; tapping anyone opens what can be done with them; and where the browser
// can recognize speech on the device, live captions write down what the others say without the audio leaving this device
// (voice-captions.ts).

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

const NO_PEERS: GroupPeer[] = [];

// Live captions while they're on: the lines to show, and a way to turn them on (inside a tap, so the browser lets the audio run)
// and off. `preparing` while the device downloads the language.
function useCaptions(peers: GroupPeer[], here: boolean) {
  const { toast } = useApp();
  const { t, lang } = useI18n();
  // The captions running now.
  const liveRef = useRef<LiveCaptions | null>(null);
  const [on, setOn] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [lines, setLines] = useState<CaptionLine[]>([]);
  const speech = SPEECH_LANG[lang];
  const stop = () => {
    liveRef.current?.stop();
    liveRef.current = null;
    setOn(false);
    setLines([]);
  };
  const start = async () => {
    if (liveRef.current || preparing) return;
    // The mix's audio context starts in this tap; the recognizer waits for the language if it has to be fetched.
    const { LiveCaptions } = await import("./voice-captions");
    let state = await onDeviceSpeech(speech);
    if (state === "download") {
      setPreparing(true);
      state = (await getOnDeviceSpeech(speech)) ? "ready" : "no";
      setPreparing(false);
    }
    if (state !== "ready") return toast(t("group-call.voiceChat.captionsUnavailable"));
    const made = new LiveCaptions(speech, setLines, () => {
      toast(t("group-call.voiceChat.captionsUnavailable"));
      stop();
    });
    liveRef.current = made;
    made.setStreams(new Map(peers.map((p) => [p.id, p.stream])));
    setOn(true);
  };
  // The others' sound as it comes and goes.
  useEffect(() => {
    liveRef.current?.setStreams(new Map(peers.map((p) => [p.id, p.stream])));
  }, [peers]);
  // Leaving the voice chat, or the dock going, stops them. The ref holds no element, so reading it as the effect ends is what's
  // wanted: whatever captions run then.
  useEffect(() => {
    if (!here) return;
    const held = liveRef;
    return () => {
      held.current?.stop();
      held.current = null;
      setOn(false);
      setLines([]);
    };
  }, [here]);
  return { on, preparing, lines, toggle: () => (on ? stop() : void start()), offered: canHearHere() };
}

export function VoiceChatDock({ chat }: { chat: Chat }) {
  const { state, groupController: controller, toast } = useApp();
  const group = useGroupView();
  const { t } = useI18n();
  const router = useRouter();
  const { live, here } = useVoiceChat(chat.id);
  const [joining, setJoining] = useState<"join" | "listen" | null>(null);
  const [person, setPerson] = useState<Id | null>(null);
  const captions = useCaptions(here ? group.peers : NO_PEERS, here);
  // Someone in another call can't join; the dock says what's in the way.
  const busyElsewhere = group.phase === "live" && !here;
  const amAdmin = chat.admins.includes(state.me.id);

  // The group's admins, for the asks to speak and the lowered hands that only they may send.
  const admins = chat.admins.join(",");
  useEffect(() => {
    controller.setAdmins(admins ? admins.split(",") : []);
  }, [controller, admins]);

  // A voice chat this person was in that ended (it timed out, say) goes straight back to idle: there's no end screen.
  useEffect(() => {
    if (group.phase === "ended" && group.voiceChat && group.chatId === chat.id) {
      if (group.endReason === "permission") toast(t("group-call.voiceChat.noMic"));
      controller.reset();
    }
  }, [group.phase, group.voiceChat, group.chatId, group.endReason, chat.id, controller, toast, t]);

  // Muted by someone, or a hand put down by an admin: said once, as the full call screen's notice would.
  const notice = here ? group.notices.find((n) => n.kind === "mutedYou" || n.kind === "loweredYou") : undefined;
  const noticeId = notice?.id;
  const noticeText = notice
    ? t(notice.kind === "mutedYou" ? "calls.notice.mutedYou" : "calls.notice.loweredYou", { name: firstName(state.users[notice.userId]?.name ?? t("common.someone")) })
    : "";
  const sayNotice = useEffectEvent(() => toast(noticeText));
  useEffect(() => {
    if (noticeId !== undefined) sayNotice();
  }, [noticeId]);

  // A microphone that couldn't be opened from listening.
  const micError = here && group.listening && group.error ? group.error : null;
  const sayMicError = useEffectEvent(() => toast(t("group-call.voiceChat.noMicListen")));
  useEffect(() => {
    if (micError) sayMicError();
  }, [micError]);

  if (!live) return null;
  const members = (live.members ?? []).filter((id) => id !== state.me.id);
  // The latest reaction from each person, while it floats.
  const reactionOf = (from: string) => [...group.reactions].reverse().find((r) => r.from === from);
  const names = members.map((id) => firstName(state.users[id]?.name ?? t("common.unknown")));
  const queue = handQueue(group.peers);
  // Places in line count this person's own hand too, so everyone sees the same numbers: someone whose hand went up after
  // yours is second on your screen as on theirs.
  const line = [...queue.map((p) => ({ id: p.id, at: p.handAt ?? 0 })), ...(group.hand ? [{ id: state.me.id, at: group.handAt ?? 0 }] : [])].sort((a, b) => a.at - b.at);
  const place = (id: Id) => line.findIndex((p) => p.id === id) + 1;
  // Raised hands first, in the order they went up, then everyone else in the order they came.
  const ordered = [...queue, ...group.peers.filter((p) => !p.hand)];
  const next = amAdmin ? queue[0] : undefined;
  const asker = group.speakAsk ? state.users[group.speakAsk] : undefined;

  const join = async (listen: boolean) => {
    if (joining) return;
    setJoining(listen ? "listen" : "join");
    controller.setAdmins(chat.admins);
    await controller.join(chat.id, chat.name, chat.hue, { listen });
    setJoining(null);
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
          {here && group.listening ? <Headphones size={18} strokeWidth={2.1} /> : <AudioLines size={19} strokeWidth={2.1} />}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="flex items-center gap-1.5 text-[14.5px] font-semibold">
            {t("group-call.voiceChat.title")}
            <span className="relative grid size-2 place-items-center" aria-hidden>
              <span className="absolute size-2 animate-ping rounded-full bg-(--fresh) opacity-60 motion-reduce:hidden" />
              <span className="size-1.5 rounded-full bg-(--fresh)" />
            </span>
          </h2>
          <p className="truncate text-[13px] text-muted-foreground" aria-live="polite" data-voice-status>
            {here
              ? group.listening
                ? t("group-call.voiceChat.listening")
                : group.peers.length === 0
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
            {/* Listen joins with the microphone closed; Join opens it. */}
            <button
              type="button"
              onClick={() => void join(true)}
              disabled={!!joining || busyElsewhere}
              aria-label={t("group-call.voiceChat.listenLabel")}
              title={busyElsewhere ? t("group-call.voiceChat.busy") : t("group-call.voiceChat.listenLabel")}
              className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-foreground/[0.08] px-3.5 text-[14px] font-semibold transition-[transform,background-color,opacity] hover:bg-foreground/[0.12] active:scale-[0.96] disabled:opacity-50 sm:h-9"
            >
              <Headphones size={16} aria-hidden />
              {joining === "listen" ? t("group-call.voiceChat.joining") : t("group-call.voiceChat.listen")}
            </button>
            <button
              type="button"
              onClick={() => void join(false)}
              disabled={!!joining || busyElsewhere}
              aria-label={t("group-call.voiceChat.joinLabel")}
              title={busyElsewhere ? t("group-call.voiceChat.busy") : undefined}
              className="h-11 shrink-0 rounded-full bg-(--call-accept) px-4 text-[14px] font-semibold text-white transition-[transform,background-color,opacity] hover:bg-(--call-accept-hover) active:scale-[0.96] disabled:opacity-50 sm:h-9"
            >
              {joining === "join" ? t("group-call.voiceChat.joining") : t("group-call.voiceChat.join")}
            </button>
          </>
        )}
        {here && captions.offered && (
          <button
            type="button"
            onClick={captions.toggle}
            aria-pressed={captions.on}
            aria-label={captions.on ? t("group-call.voiceChat.captionsOff") : t("group-call.voiceChat.captionsOn")}
            title={captions.on ? t("group-call.voiceChat.captionsOff") : t("group-call.voiceChat.captionsOn")}
            className={cn(
              "grid size-11 shrink-0 place-items-center rounded-full transition-colors sm:size-9",
              captions.on ? "bg-foreground text-background" : "text-muted-foreground hover:bg-foreground/[0.07]",
            )}
          >
            {captions.on ? <CaptionsOff size={17} aria-hidden /> : <Captions size={17} aria-hidden />}
          </button>
        )}
        {here && (
          <button
            type="button"
            onClick={() => router.push(`/group-call/${chat.id}?media=voice&dir=in`)}
            aria-label={t("group-call.voiceChat.expand")}
            title={t("group-call.voiceChat.expand")}
            className="grid size-11 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.07] sm:size-9"
          >
            <Maximize2 size={16} aria-hidden />
          </button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {here && (
          <motion.div key="in" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22, ease: [0.2, 0.7, 0.3, 1] }} className="overflow-hidden">
            <AnimatePresence initial={false}>
              {asker && (
                <SpeakAsk key="ask" name={firstName(asker.name)} onAnswer={(yes) => controller.answerSpeak(yes)} />
              )}
              {next && next.id && (
                <NextToSpeak
                  key="next"
                  peer={next}
                  waiting={queue.length}
                  onInvite={() => {
                    controller.inviteToSpeak(next.id);
                    toast(t("group-call.voiceChat.invited", { name: firstName(state.users[next.id]?.name ?? t("common.someone")) }));
                  }}
                  onLower={() => controller.lowerHandOf(next.id)}
                />
              )}
              {(captions.on || captions.preparing) && <CaptionsPanel key="captions" lines={captions.lines} preparing={captions.preparing} />}
            </AnimatePresence>
            {/* Raised hands come first, in the order they went up, so whoever is waiting to speak is seen at once; each
                person's latest reaction floats up from their picture. Tapping someone opens what can be done with them. */}
            <ul className="flex gap-3 overflow-x-auto px-3.5 pt-1 pb-3 [scrollbar-width:none]" aria-label={t("group-call.voiceChat.people")}>
              <Speaker
                id={state.me.id}
                name={t("group-call.voiceChat.you")}
                fullName={state.me.name}
                hue={state.me.hue}
                photo={state.me.photo}
                stream={group.localStream}
                muted={group.muted}
                hand={group.hand}
                reaction={reactionOf("me")}
              />
              {ordered.map((p) => {
                const u = state.users[p.id];
                const name = u?.name ?? t("common.unknown");
                return (
                  <Speaker
                    key={p.id}
                    id={p.id}
                    name={firstName(name)}
                    fullName={name}
                    hue={u?.hue ?? 200}
                    photo={u?.photo}
                    stream={p.stream}
                    muted={p.muted}
                    hand={p.hand}
                    place={p.hand ? place(p.id) : undefined}
                    admin={chat.admins.includes(p.id)}
                    reaction={reactionOf(p.id)}
                    connecting={!p.connected && !p.failed}
                    onPress={() => setPerson(p.id)}
                  />
                );
              })}
            </ul>
            <div className="flex items-center justify-center gap-1 px-3 pb-1.5" role="group" aria-label={t("group-call.voiceChat.react")}>
              {CALL_REACTIONS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => controller.react(emoji)}
                  aria-label={t("group-call.voiceChat.reactWith", { emoji })}
                  className="emoji-text grid size-11 place-items-center rounded-full text-[19px] transition-transform hover:bg-foreground/[0.06] active:scale-90 sm:size-9"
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
                  "inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full text-[14.5px] font-semibold transition-[transform,background-color] active:scale-[0.97] sm:h-10",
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
                  "grid size-11 shrink-0 place-items-center rounded-full transition-[transform,background-color] active:scale-[0.94] sm:size-10",
                  group.hand ? "bg-[#f5b400] text-[#1f1d1a]" : "bg-foreground/[0.08] hover:bg-foreground/[0.12]",
                )}
              >
                <Hand size={18} aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => void leave()}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-(--call-end) text-[14.5px] font-semibold text-white transition-[transform,background-color] hover:bg-(--call-end-hover) active:scale-[0.97] sm:h-10"
              >
                <PhoneOff size={17} aria-hidden />
                {t("group-call.voiceChat.leave")}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <PersonSheet chat={chat} peerId={here ? person : null} place={person ? place(person) : 0} onClose={() => setPerson(null)} />
    </motion.section>
  );
}

// The motion every card inside the dock comes and goes with: in from just above, out the same way, the dock's height following.
const cardMotion = {
  initial: { height: 0, opacity: 0 },
  animate: { height: "auto", opacity: 1 },
  exit: { height: 0, opacity: 0 },
  transition: { duration: 0.22, ease: [0.2, 0.7, 0.3, 1] as const },
};

// An admin asked this person to speak. They choose: their microphone is never opened for them.
function SpeakAsk({ name, onAnswer }: { name: string; onAnswer: (yes: boolean) => void }) {
  const { t } = useI18n();
  return (
    <motion.div {...cardMotion} className="overflow-hidden">
      <div role="alertdialog" aria-label={t("group-call.voiceChat.askTitle", { name })} data-speak-ask className="mx-3 mt-0.5 mb-2.5 flex items-center gap-3 rounded-[18px] bg-[#f5b400]/[0.14] p-2.5 ps-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#f5b400] text-[#1f1d1a]" aria-hidden>
          <Mic size={17} strokeWidth={2.2} />
        </span>
        <p className="min-w-0 flex-1 text-[14px] leading-snug font-medium">{t("group-call.voiceChat.askTitle", { name })}</p>
        <button type="button" onClick={() => onAnswer(false)} className="h-11 shrink-0 rounded-full px-3 text-[14px] font-semibold text-muted-foreground transition-colors hover:bg-foreground/[0.07] sm:h-9">
          {t("group-call.voiceChat.askNotNow")}
        </button>
        <button type="button" onClick={() => onAnswer(true)} className="h-11 shrink-0 rounded-full bg-foreground px-4 text-[14px] font-semibold text-background transition-transform active:scale-[0.96] sm:h-9">
          {t("group-call.voiceChat.askUnmute")}
        </button>
      </div>
    </motion.div>
  );
}

// For the group's admins: whose hand went up first, with how long it has been up and how many are waiting, and the one thing to
// do next. Someone muted is invited to speak; someone already speaking has their hand put down once they're done.
function NextToSpeak({ peer, waiting, onInvite, onLower }: { peer: GroupPeer; waiting: number; onInvite: () => void; onLower: () => void }) {
  const { state } = useApp();
  const { t, format } = useI18n();
  const now = useNow(15_000);
  const u = state.users[peer.id];
  const name = u?.name ?? t("common.someone");
  const minutes = now && peer.handAt ? Math.max(0, Math.floor((now - peer.handAt) / 60_000)) : 0;
  return (
    <motion.div {...cardMotion} className="overflow-hidden">
      <div data-next-to-speak className="mx-3 mt-0.5 mb-2.5 flex items-center gap-3 rounded-[18px] bg-foreground/[0.05] p-2.5 ps-3">
        <span className="relative shrink-0">
          <Avatar name={name} hue={u?.hue ?? 200} photo={u?.photo} size={36} />
          <span className="absolute -end-1 -top-1 grid size-[18px] place-items-center rounded-full bg-[#f5b400] text-[#1f1d1a] ring-2 ring-(--glass-strong)" aria-hidden>
            <Hand size={10} strokeWidth={2.6} />
          </span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[12px] font-semibold tracking-wide text-muted-foreground uppercase">{t("group-call.voiceChat.next")}</span>
          <span className="block truncate text-[14.5px] leading-tight font-semibold" dir="auto">
            {name}
          </span>
          <span className="block truncate text-[12.5px] text-muted-foreground" suppressHydrationWarning>
            {minutes > 0 ? format.relative(-minutes, "minute") : t("group-call.voiceChat.justNow")} · {t("group-call.voiceChat.handsUp", { count: waiting })}
          </span>
        </span>
        {peer.muted ? (
          <button type="button" onClick={onInvite} aria-label={t("group-call.voiceChat.inviteName", { name: firstName(name) })} className="h-11 shrink-0 rounded-full bg-(--call-accept) px-3.5 text-[14px] font-semibold text-white transition-[transform,background-color] hover:bg-(--call-accept-hover) active:scale-[0.96] sm:h-9">
            {t("group-call.voiceChat.invite")}
          </button>
        ) : (
          <button type="button" onClick={onLower} aria-label={t("group-call.voiceChat.lowerName", { name: firstName(name) })} className="h-11 shrink-0 rounded-full bg-foreground/[0.08] px-3.5 text-[14px] font-semibold transition-[transform,background-color] hover:bg-foreground/[0.12] active:scale-[0.96] sm:h-9">
            {t("group-call.voiceChat.lower")}
          </button>
        )}
      </div>
    </motion.div>
  );
}

// The captions as they come: the last two lines, each with who said it. Words still being heard show lighter.
function CaptionsPanel({ lines, preparing }: { lines: CaptionLine[]; preparing: boolean }) {
  const { state } = useApp();
  const { t } = useI18n();
  const reduce = usePrefersReducedMotion();
  return (
    <motion.div {...cardMotion} className="overflow-hidden">
      <div data-captions className="mx-3 mt-0.5 mb-2.5 min-h-[64px] rounded-[18px] bg-black/[0.78] px-3.5 py-2.5 text-white dark:bg-black/60">
        <div role="log" aria-live="polite" aria-label={t("group-call.voiceChat.captions")} className="flex flex-col gap-1">
          {lines.length === 0 ? (
            <p className="text-[13.5px] leading-snug text-white/60">{preparing ? t("group-call.voiceChat.captionsPreparing") : t("group-call.voiceChat.captionsWaiting")}</p>
          ) : (
            <AnimatePresence initial={false}>
              {lines.map((l) => (
                <motion.p
                  key={l.id}
                  layout={!reduce}
                  initial={reduce ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  dir="auto"
                  className={cn("text-[14.5px] leading-snug", !l.final && "text-white/70")}
                >
                  {l.who && <span className="me-1.5 font-semibold text-white/75">{firstName(state.users[l.who]?.name ?? t("common.someone"))}</span>}
                  {l.text}
                </motion.p>
              ))}
            </AnimatePresence>
          )}
        </div>
        <p className="mt-1.5 text-[11.5px] text-white/50">{t("group-call.voiceChat.captionsNote")}</p>
      </div>
    </motion.div>
  );
}

// What can be done with someone in the voice chat: for the group's admins, invite them to speak, mute them (without the limits
// everyone else has) or put their hand down; for anyone, mute them (WhatsApp's limits) or message them.
function PersonSheet({ chat, peerId, place, onClose }: { chat: Chat; peerId: Id | null; place: number; onClose: () => void }) {
  const { state, groupController: controller, toast } = useApp();
  const group = useGroupView();
  const { t, errorText } = useI18n();
  const router = useRouter();
  const now = useNow(1000);
  const peer = peerId ? group.peers.find((p) => p.id === peerId) : undefined;
  const amAdmin = chat.admins.includes(state.me.id);
  const u = peer ? state.users[peer.id] : undefined;
  const name = u?.name ?? t("common.someone");
  const short = firstName(name);
  const muteBlock =
    peer && !peer.muted && now && !canMuteNow(group, peer, now, amAdmin) ? ((group.muteCounts[peer.id] ?? 0) >= MUTE_LIMIT ? t("calls.mute.limit", { name: short }) : t("calls.mute.wait", { name: short })) : null;
  const status = !peer
    ? ""
    : peer.hand
      ? place <= 1
        ? t("group-call.voiceChat.handFirst")
        : t("group-call.voiceChat.handLater", { count: place - 1 })
      : peer.muted
        ? t("calls.tile.muted")
        : t("group-call.voiceChat.canSpeak");
  const message = async () => {
    if (!peer) return;
    onClose();
    const r = await openDirect(peer.id);
    if (!r.ok) return toast(errorText(r));
    router.push(`/chats/${r.chatId}`);
  };
  return (
    <Sheet open={!!peer} onClose={onClose} title={name}>
      {peer && (
        <div className="flex flex-col gap-4 px-5 pt-1 pb-6">
          <div className="flex items-center gap-3.5">
            <Avatar name={name} hue={u?.hue ?? 200} photo={u?.photo} size={52} />
            <div className="min-w-0">
              <p className="truncate text-[16px] font-semibold" dir="auto">
                {name}
              </p>
              <p className="text-[13.5px] text-muted-foreground">
                {chat.admins.includes(peer.id) ? `${t("group-call.voiceChat.admin")} · ` : ""}
                {status}
              </p>
            </div>
          </div>
          <Group className="mb-0">
            {amAdmin && peer.muted && (
              <Row
                icon={Mic}
                title={t("group-call.voiceChat.inviteName", { name: short })}
                subtitle={t("group-call.voiceChat.inviteSub")}
                chevron={false}
                onClick={() => {
                  controller.inviteToSpeak(peer.id);
                  toast(t("group-call.voiceChat.invited", { name: short }));
                  onClose();
                }}
              />
            )}
            {!peer.muted &&
              (muteBlock ? (
                <Row icon={MicOff} title={t("calls.tile.mute", { name: short })} subtitle={muteBlock} chevron={false} />
              ) : (
                <Row
                  icon={MicOff}
                  title={t("calls.tile.mute", { name: short })}
                  chevron={false}
                  onClick={() => {
                    controller.muteOther(peer.id, amAdmin);
                    onClose();
                  }}
                />
              ))}
            {amAdmin && peer.hand && (
              <Row
                icon={Hand}
                title={t("group-call.voiceChat.lowerName", { name: short })}
                chevron={false}
                onClick={() => {
                  controller.lowerHandOf(peer.id);
                  onClose();
                }}
              />
            )}
            <Row icon={MessageSquareText} title={t("calls.tile.message", { name: short })} chevron={false} onClick={() => void message()} />
          </Group>
        </div>
      )}
    </Sheet>
  );
}

// One person in the voice chat: their picture, a ring round it while they speak, a mark when they're muted, a hand (with their
// place in line) when it's raised, and their reaction floating up for a moment. Someone else's is a button that opens what can
// be done with them.
function Speaker({
  id,
  name,
  fullName,
  hue,
  photo,
  stream,
  muted,
  hand = false,
  place,
  admin = false,
  reaction,
  connecting = false,
  onPress,
}: {
  id: Id;
  name: string;
  fullName: string;
  hue: number;
  photo?: string;
  stream: MediaStream | null | undefined;
  muted: boolean;
  hand?: boolean;
  place?: number;
  admin?: boolean;
  reaction?: CallReaction;
  connecting?: boolean;
  onPress?: () => void;
}) {
  const { t } = useI18n();
  const speaking = useSpeaking(stream, muted);
  const picture = (
    <>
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
              className="absolute -end-1.5 -top-1 flex h-5 min-w-5 items-center justify-center gap-px rounded-full bg-[#f5b400] px-1 text-[#1f1d1a] ring-2 ring-(--glass-strong)"
              role="img"
              aria-label={place ? t("group-call.voiceChat.handPlace", { count: place }) : t("group-call.voiceChat.handUp")}
              data-hand={place ?? ""}
            >
              <Hand size={10} strokeWidth={2.4} />
              {place ? <span className="text-[10.5px] leading-none font-bold tabular-nums">{place}</span> : null}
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
      {admin && <span className="-mt-1 text-[10.5px] leading-tight text-muted-foreground">{t("group-call.voiceChat.admin")}</span>}
    </>
  );
  return (
    <li data-speaker={id} data-speaking={speaking ? "" : undefined} className="w-[60px] shrink-0">
      {onPress ? (
        <button type="button" onClick={onPress} aria-label={t("group-call.voiceChat.personLabel", { name: fullName })} className="flex w-full flex-col items-center gap-1.5 rounded-[14px] pt-1 pb-0.5 transition-[transform,background-color] hover:bg-foreground/[0.04] active:scale-[0.96]">
          {picture}
        </button>
      ) : (
        <span className="flex w-full flex-col items-center gap-1.5 pt-1 pb-0.5">{picture}</span>
      )}
    </li>
  );
}
