"use client";

import { startRing } from "./tones";
import { ringtoneFor } from "@/lib/chat-sound";
import { DEFAULT_RINGTONE, isSoundRingtone, type RingtoneId } from "@/lib/ringtones";

import { useRouter } from "next/navigation";
import { vibrate as vibrateNow } from "@/lib/haptics";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { MessageSquare, Pencil } from "lucide-react";
import { cn } from "@/lib/cn";
import { openDirect } from "@/app/actions";
import type { Key } from "@/lib/i18n";
import { answered } from "@/lib/i18n/errors";
import type { Id } from "@/lib/types";
import { answerFlight } from "./call-answer";
import { AnswerButtons, answerWhenShown, CallHalo, CallHeader, CallSheet, SheetAction, useRingBeats, VideoOffPill } from "./call-screen";
import { callGlow } from "./call-light";
import { ScreenedWords } from "./call-screening";
import { useI18n, useT } from "./i18n";
import { useApp, useCallView, useGroupView, useToastList } from "./provider";
import { fade, Avatar, spring, useIsDesktop } from "./ui";

// A two-tone ring made in the browser, so there is no audio file to ship. On a phone that can, it vibrates
// in time with the ring.
function useRingtone(active: boolean, notice?: { title: string; body: string }, ringtone: RingtoneId = DEFAULT_RINGTONE) {
  // (Read when it starts ringing, not a reason to start again.)
  const told = useEffectEvent(() => notice);
  const tune = useEffectEvent(() => ringtone);
  useEffect(() => {
    if (!active || typeof window === "undefined") return;
    const vibrate = (pattern: number | number[]) => {
      try {
        vibrateNow(pattern);
      } catch {
        // Not allowed before the first tap; the ring still plays.
      }
    };
    // The ring itself, on the page's own (already woken) audio, so it sounds; a new context made here would be held
    // silent by the browser until a tap.
    const stop = startRing("incoming", told(), tune());
    vibrate([380, 180, 380]);
    const buzz = setInterval(() => vibrate([380, 180, 380]), 2600);
    return () => {
      stop();
      clearInterval(buzz);
      vibrate(0);
    };
  }, [active]);
}

interface Ring {
  label: string;
  kind: string;
  name: string;
  hue: number;
  photo?: string;
  from?: string;
  video: boolean;
  onAccept: (options: { camera: boolean }) => void;
  onDecline: () => void;
  // Turning the call down with a message instead, as WhatsApp offers: one of the quick replies, or the person's own words
  // in the chat. One-to-one calls only.
  onReply?: (text: string) => void;
  onWriteOwn?: () => void;
  // A group call: who is in it already, shown on the ring, and its keys read Ignore and Join.
  group?: { inCall: { id: Id; name: string; hue: number; photo?: string }[] };
  // A screened call: what the caller said about who they are and why they're calling.
  reason?: string | null;
}

// The quick replies offered when turning a call down with a message.
const QUICK_REPLIES: Key[] = ["calls.reply.q1", "calls.reply.q2", "calls.reply.q3", "calls.reply.q4"];

// The quick replies, and writing one's own, as rows. `close` runs before the chosen one.
function ReplyRows({ close, onReply, onWriteOwn, Row }: { close: () => void; onReply: (text: string) => void; onWriteOwn: () => void; Row: typeof SheetAction }) {
  const t = useT();
  return (
    <>
      {QUICK_REPLIES.map((key) => (
        <Row
          key={key}
          icon={MessageSquare}
          label={t(key)}
          onClick={() => {
            close();
            onReply(t(key));
          }}
        />
      ))}
      <Row
        icon={Pencil}
        label={t("calls.reply.custom")}
        onClick={() => {
          close();
          onWriteOwn();
        }}
      />
    </>
  );
}

// One reply in the ring card on a computer: smaller than a sheet's row, to fit the card.
function CardRow({ icon: Icon, label, onClick }: { icon: typeof MessageSquare; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex w-full items-center gap-3 rounded-[12px] px-3 py-2.5 text-start text-[14px] text-(--call-ink) transition-colors hover:bg-white/[0.06] focus-visible:bg-white/[0.08] focus-visible:outline-none">
      <Icon size={17} className="shrink-0 text-(--call-dim)" aria-hidden />
      <span className="min-w-0 truncate">{label}</span>
    </button>
  );
}

// Who is in a group call already, on its ring: their pictures overlapping, and how many.
function InCallFaces({ people, size }: { people: { id: Id; name: string; hue: number; photo?: string }[]; size: number }) {
  const t = useT();
  if (people.length === 0) return null;
  const shown = people.slice(0, 4);
  return (
    <div className="flex items-center justify-center gap-2.5">
      <span className="flex -space-x-2 rtl:space-x-reverse">
        {shown.map((p) => (
          <span key={p.id} className="rounded-full ring-2 ring-(--call-stage)">
            <Avatar name={p.name} hue={p.hue} photo={p.photo} size={size} />
          </span>
        ))}
      </span>
      <span className="text-[13.5px] text-(--call-dim)">{t("calls.participants.title", { count: people.length })}</span>
    </div>
  );
}

// The ring, as WhatsApp shows it. On a phone it fills the screen: "End-to-end encrypted" at the top, who is calling and
// how under it, their picture large in the middle (with who's in a group call under it, and "Turn off your video" for a
// video call), and decline, accept and message at the foot where a thumb rests. On a computer it is a card in the corner,
// so the window behind stays in view, with decline and accept as two pills and the quick replies opening inside it.
function RingScreen({ label, kind, name, hue, photo, from, video, onAccept, onDecline, onReply, onWriteOwn, group, reason }: Ring) {
  const desktop = useIsDesktop();
  const t = useT();
  const [replying, setReplying] = useState(false);
  const [videoOff, setVideoOff] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const cardRings = useRef<HTMLSpanElement>(null);
  const cardFace = useRef<HTMLSpanElement>(null);
  const canReply = !!onReply && !!onWriteOwn;
  // Answered: the ring says so at once (its keys go, and the line under the name reads as the call's will), while the call
  // screen opens under it. A second tap does nothing.
  const [answered, setAnswered] = useState(false);
  const accept = () => {
    if (answered) return;
    // The key itself becomes the call's End key (call-answer.ts).
    answerFlight(document.querySelector<HTMLElement>('[data-call-key="answer"]'));
    setAnswered(true);
    onAccept({ camera: !videoOff });
  };
  const declineLabel = group ? t("calls.incoming.ignore") : undefined;
  const acceptLabel = group ? t("calls.incoming.join") : undefined;
  // A ring takes the whole screen on a phone: notices from before it (a missed call, a message sent) are done with, and
  // would only sit over its keys and its replies.
  const { dismissToast } = useApp();
  const toasts = useToastList();
  const [stale] = useState(() => toasts.map((x) => x.id));
  useEffect(() => {
    if (!desktop) stale.forEach(dismissToast);
  }, [desktop, stale, dismissToast]);
  useRingBeats(desktop ? "incoming" : null, { box: cardRings, face: cardFace, color: "rgb(255 255 255 / 0.32)" });
  if (desktop) {
    return (
      <motion.div
        role="dialog"
        aria-label={label}
        initial={{ opacity: 0, transform: "translateY(-16px) scale(0.97)" }}
        animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
        exit={{ opacity: 0, transform: "translateY(-10px) scale(0.98)", transition: fade }}
        transition={spring}
        className="fixed end-6 top-6 z-[70] w-[344px] rounded-[22px] bg-(--call-card) p-4 text-(--call-ink) shadow-[0_30px_70px_-24px_rgb(0_0_0/0.75)] ring-1 ring-white/[0.08]"
      >
        <div className="flex items-center gap-3.5">
          {/* A ring goes out from the picture on each figure of the ring, as it is heard (useRingBeats). */}
          <span ref={cardRings} className="relative grid shrink-0 place-items-center">
            <span ref={cardFace} className="grid place-items-center">
              <Avatar name={name} hue={hue} photo={photo} size={56} />
            </span>
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-[17px] font-semibold text-white">{name}</h2>
            <p className="truncate text-[13.5px] text-(--call-dim)">{kind}</p>
            {from && <p className="truncate text-[13px] text-(--call-dim)">{from}</p>}
          </div>
        </div>
        {reason && <ScreenedWords text={reason} className="mt-3" />}
        {group && group.inCall.length > 0 && (
          <div className="mt-3 flex justify-start">
            <InCallFaces people={group.inCall} size={24} />
          </div>
        )}
        {video && (
          <div className="mt-3">
            <VideoOffPill off={videoOff} onToggle={() => setVideoOff((v) => !v)} className="h-9 w-full justify-center" />
          </div>
        )}
        <div className={cn("mt-3 transition-opacity duration-200", answered && "pointer-events-none opacity-50")}>
          <AnswerButtons video={video && !videoOff} onDecline={onDecline} onAccept={accept} declineLabel={declineLabel} acceptLabel={acceptLabel} compact />
        </div>
        {canReply && !replying && (
          <button type="button" onClick={() => setReplying(true)} className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-full py-1.5 text-[13.5px] text-(--call-dim) transition-colors hover:text-white focus-light">
            <MessageSquare size={14} aria-hidden />
            {t("calls.reply.open")}
          </button>
        )}
        <AnimatePresence initial={false}>
          {canReply && replying && (
            <motion.div
              key="replies"
              role="group"
              aria-label={t("calls.reply.open")}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.2, 0.7, 0.3, 1] }}
              onAnimationStart={() => list.current?.querySelector<HTMLElement>("button")?.focus({ preventScroll: true })}
              onKeyDown={(e) => {
                if (e.key === "Escape") setReplying(false);
              }}
              className="-mx-1.5 overflow-hidden"
            >
              <div ref={list} className="mt-3 border-t border-white/[0.08] pt-2">
                <ReplyRows close={() => setReplying(false)} onReply={onReply!} onWriteOwn={onWriteOwn!} Row={CardRow} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  }
  // Laid out as the call screen is (call-screen.tsx): the name and how they're calling where the call's title will be, their
  // picture where it will stay, and the keys where the call's keys will be after it, so answering doesn't move a thing: the
  // ring fades off the call screen that has opened under it.
  const choices = (
    <>
      {group && <InCallFaces people={group.inCall} size={30} />}
      {video && <VideoOffPill off={videoOff} onToggle={() => setVideoOff((v) => !v)} />}
    </>
  );
  return (
    <motion.div
      role="dialog"
      aria-label={label}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      // Answered, it fades off the call screen that has opened under it; turned down or given up, off the screen it rang over.
      exit={{ opacity: 0 }}
      transition={fade}
      // The caller's colour lights the stage behind their picture, as it will once the call is on.
      style={{ backgroundImage: callGlow(hue) }}
      className="focus-light fixed inset-0 z-[70] flex flex-col bg-(--call-stage) text-white"
    >
      <CallHeader
        large
        start={null}
        title={name}
        status={
          answered ? (
            <span className="truncate">{t("calls.status.connecting")}</span>
          ) : (
            <span className="flex min-w-0 flex-col items-center gap-1.5">
              <span className="max-w-full truncate">{kind}</span>
              {from && <span className="max-w-full truncate text-[14px]">{from}</span>}
            </span>
          )
        }
      />
      <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center px-6 pt-[calc(max(8px,env(safe-area-inset-top))+96px)] text-center">
        <div className="flex min-h-0 w-full flex-1 flex-col items-center justify-center gap-5 py-6">
          <CallHalo name={name} hue={hue} photo={photo} size={reason ? 120 : 156} ringing={!answered}>
            {!reason && (group || video) && !answered ? choices : null}
          </CallHalo>
          {reason && <ScreenedWords text={reason} className="w-full max-w-[360px]" />}
          {reason && choices}
        </div>
      </div>
      <div data-call-keys className={cn("relative z-20 flex min-h-[calc(max(16px,env(safe-area-inset-bottom))+162px)] items-end justify-center px-6 pt-2 pb-[max(32px,env(safe-area-inset-bottom))] transition-opacity duration-200", answered && "pointer-events-none opacity-0")}>
        <AnswerButtons video={video && !videoOff} onDecline={onDecline} onAccept={accept} onMessage={canReply ? () => setReplying(true) : undefined} declineLabel={declineLabel} acceptLabel={acceptLabel} />
      </div>
      {canReply && (
        <CallSheet open={replying} onClose={() => setReplying(false)} label={t("calls.reply.open")}>
          <h2 className="px-5 pt-1 pb-2 text-[16px] font-semibold">{t("calls.reply.open")}</h2>
          <ReplyRows close={() => setReplying(false)} onReply={onReply!} onWriteOwn={onWriteOwn!} Row={SheetAction} />
        </CallSheet>
      )}
    </motion.div>
  );
}

// Call waiting: a call (or a group's call) coming in while this person is on another, as WhatsApp shows it: a card at the
// top with who it is, a line saying that answering ends the call they're on, and Decline and Answer (Ignore and Join for a
// group). The call they're on goes on underneath.
function WaitingCard({ label, name, hue, photo, kind, note, video, group, onDecline, onAccept }: { label: string; name: string; hue: number; photo?: string; kind: string; note: string; video: boolean; group: boolean; onDecline: () => void; onAccept: () => void }) {
  const t = useT();
  return (
    <motion.div
      role="dialog"
      aria-label={label}
      initial={{ opacity: 0, transform: "translateY(-16px) scale(0.97)" }}
      animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
      exit={{ opacity: 0, transform: "translateY(-12px) scale(0.98)" }}
      transition={spring}
      className="fixed inset-x-3 top-[calc(env(safe-area-inset-top)+10px)] z-[75] mx-auto max-w-[400px] rounded-[22px] bg-(--call-card) p-3.5 text-(--call-ink) shadow-[0_30px_70px_-24px_rgb(0_0_0/0.85)] ring-1 ring-white/[0.08] md:inset-x-auto md:end-6 md:top-6 md:w-[360px]"
    >
      <div className="flex items-center gap-3">
        <Avatar name={name} hue={hue} photo={photo} size={44} />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[16px] font-semibold text-white">{name}</h2>
          <p className="truncate text-[13px] text-(--call-dim)">{kind}</p>
        </div>
      </div>
      <p className="mt-2.5 text-[13px] text-(--call-dim)">{note}</p>
      <div className="mt-3">
        <AnswerButtons video={video} onDecline={onDecline} onAccept={onAccept} declineLabel={group ? t("calls.incoming.ignore") : undefined} acceptLabel={group ? t("calls.incoming.join") : t("calls.waiting.answer")} compact />
      </div>
    </motion.div>
  );
}

// Call waiting's sound: two soft, short beeps every few seconds, quiet enough not to drown the call that's on.
function useWaitingTone(active: boolean) {
  useEffect(() => {
    if (!active || typeof window === "undefined" || !window.AudioContext) return;
    const ctx = new AudioContext();
    const beep = () => {
      const t = ctx.currentTime;
      for (const offset of [0, 0.35]) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = 440;
        gain.gain.setValueAtTime(0, t + offset);
        gain.gain.linearRampToValueAtTime(0.06, t + offset + 0.02);
        gain.gain.linearRampToValueAtTime(0, t + offset + 0.16);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t + offset);
        osc.stop(t + offset + 0.18);
      }
    };
    beep();
    const timer = setInterval(beep, 3500);
    return () => {
      clearInterval(timer);
      void ctx.close();
    };
  }, [active]);
}

// Shown wherever the person is in the app.
// The ringing screen of a one-to-one call, and call waiting. It loads when a call first rings (call-gates.tsx), which also
// keeps what has to run while nothing rings: following a call that moved to a room, and the note for a missed call.
export function IncomingCall() {
  const call = useCallView();
  const group = useGroupView();
  const router = useRouter();
  const ringing = call.phase === "incoming";
  // A one-to-one call ringing while this person is in a group call is call waiting too.
  const duringGroup = ringing && group.phase === "live";
  const waiting = call.waiting;
  const tr = useT();
  const { state } = useApp();
  // The ring this caller's chat has (its own, its list's, or the app's: lib/chat-sound.ts).
  const otherId = call.other?.id;
  const callerChat = otherId ? state.chats.find((c) => c.kind === "direct" && !c.exited && c.memberIds.includes(otherId)) : undefined;
  useRingtone(ringing && !duringGroup, call.other ? { title: call.other.name, body: tr(call.media === "video" ? "calls.incoming.video" : "calls.incoming.voice") } : undefined, ringtoneFor(callerChat, state.settings, state.folders));
  useWaitingTone(!!waiting || duringGroup);
  // A ring set to a sound of the person's own plays it only once it is loaded here: it is loaded, and fetched from the vault,
  // as soon as any of the rings points at one, well before a call comes.
  const meId = state.me.id;
  const wantsSound = [state.settings, ...state.chats, ...state.folders].some((x) => isSoundRingtone(x.ringtone));
  useEffect(() => {
    if (wantsSound && meId) void import("@/lib/custom-sounds").then((m) => m.loadSounds(meId)).catch(() => undefined);
  }, [wantsSound, meId]);
  // The call screen is fetched while it rings, so answering opens it at once.
  const callerId = ringing ? call.other?.id : undefined;
  const ringMedia = call.media;
  useEffect(() => {
    if (callerId) router.prefetch(`/call/${callerId}?media=${ringMedia}&dir=in`);
  }, [callerId, ringMedia, router]);

  // Whatever shows comes and goes through AnimatePresence, so a ring or a waiting card fades away rather than vanishing.
  return <AnimatePresence>{waiting ? <Waiting key={waiting.callId} /> : ringing && call.other ? <Ring key={call.callId ?? "ring"} /> : null}</AnimatePresence>;
}

// Call waiting for a one-to-one call: someone calls while this person is on another call.
function Waiting() {
  const { controller, state } = useApp();
  const call = useCallView();
  const t = useT();
  const router = useRouter();
  // As it fades away the card keeps what it showed: the waiting call is already gone from the view by then.
  const [first] = useState(call.waiting);
  const waiting = call.waiting ?? first;
  if (!waiting) return null;
  const from = waiting.from.photo ? waiting.from : { ...waiting.from, photo: state.users[waiting.from.id]?.photo ?? "" };
  return (
    <WaitingCard
      label={t("calls.incoming.label")}
      name={from.name}
      hue={from.hue}
      photo={from.photo}
      kind={waiting.media === "video" ? t("calls.incoming.video") : t("calls.incoming.voice")}
      note={t("calls.waiting.note")}
      video={waiting.media === "video"}
      group={false}
      onDecline={() => void controller.declineWaiting()}
      onAccept={() =>
        void controller.acceptWaiting().then((who) => {
          if (who) router.push(`/call/${who.id}?media=${waiting.media}&dir=in`);
        })
      }
    />
  );
}

// A one-to-one call ringing: the full ring, or call waiting while this person is in a group call.
function Ring() {
  const { controller, toast, send, sync, chat, state, groupController } = useApp();
  const call = useCallView();
  const group = useGroupView();
  const { t, errorText } = useI18n();
  const router = useRouter();
  // As it fades away the ring keeps what it showed: the call it rang for may already be gone from the view.
  const [first] = useState(() => ({ caller: call.other, media: call.media, callId: call.callId, reason: call.reason }));
  const shown = call.other && call.callId === first.callId ? { caller: call.other, media: call.media, callId: call.callId, reason: call.reason } : first;
  const caller = shown.caller;
  // The call's screen, fetched while it rings, so Accept opens it at once.
  const ahead = first.caller ? `/call/${first.caller.id}?media=${first.media}&dir=in` : null;
  useEffect(() => {
    if (ahead) router.prefetch(ahead);
  }, [router, ahead]);
  if (!caller) return null;
  const duringGroup = group.phase === "live";
  // A sealed profile's photo comes with the call as "" (the server can't read it): the one this browser opened stands in.
  const other = caller.photo ? caller : { ...caller, photo: state.users[caller.id]?.photo ?? "" };
  const video = shown.media === "video";
  const callId = shown.callId;

  // Answering opens the call screen first, under the ring, and the call screen answers once it is on screen
  // (answerWhenShown in call-screen.tsx): the ring then fades off the call itself, never off the chat list behind it.
  // The microphone starts opening, and the caller's offer is read, at the tap itself (primeAnswer); accept takes them over.
  const accept = (options: { camera?: boolean } = {}) => {
    if (!callId) return;
    controller.primeAnswer(options);
    answerWhenShown(callId, () => void controller.accept(options));
    router.push(`/call/${other.id}?media=${shown.media}&dir=in`);
  };
  // The one-to-one chat with the caller, started first if there isn't one yet.
  const directChat = async (): Promise<Id | null> => {
    const known = state.chats.find((c) => c.kind === "direct" && c.memberIds.includes(other.id) && c.memberIds.includes(state.me.id) && !c.exited);
    if (known) return known.id;
    const r = await answered(() => openDirect(other.id));
    if (!r.ok) {
      toast(errorText(r));
      return null;
    }
    return r.chatId;
  };
  // Turns the call down and sends the caller a message in their chat, end-to-end encrypted like any other.
  const reply = async (text: string) => {
    await controller.decline();
    const chatId = await directChat();
    if (!chatId) return;
    if (!chat(chatId)) {
      await sync();
      // A chat just started reaches the screen a moment after it arrives.
      for (let i = 0; i < 30 && !chat(chatId); i++) await new Promise((r) => setTimeout(r, 100));
    }
    if (!send(chatId, { kind: "text", body: text })) return router.push(`/chats/${chatId}`);
    toast(t("calls.reply.sent", { name: other.name.split(" ")[0] }));
  };
  // Turns the call down and opens the chat, to write a reply there.
  const writeOwn = async () => {
    await controller.decline();
    const chatId = await directChat();
    if (chatId) router.push(`/chats/${chatId}`);
  };

  if (duringGroup) {
    return (
      <WaitingCard
        label={t("calls.incoming.label")}
        name={other.name}
        hue={other.hue}
        photo={other.photo}
        kind={video ? t("calls.incoming.video") : t("calls.incoming.voice")}
        note={t("calls.waiting.note")}
        video={video}
        group={false}
        onDecline={() => void controller.decline()}
        onAccept={() =>
          void (async () => {
            await groupController.leave();
            accept();
          })()
        }
      />
    );
  }

  return (
    <RingScreen
      label={t("calls.incoming.label")}
      kind={video ? t("calls.incoming.video") : t("calls.incoming.voice")}
      name={other.name}
      hue={other.hue}
      photo={other.photo}
      video={video}
      from={shown.reason ? t("calls.screening.ringNote") : undefined}
      reason={shown.reason}
      onAccept={(options) => accept(options)}
      onDecline={() => void controller.decline()}
      onReply={(text) => void reply(text)}
      onWriteOwn={() => void writeOwn()}
    />
  );
}

// The ring for a group call. The people in the group see it the same way; joining joins the call. Someone on a one-to-one
// call gets it as call waiting: joining ends that call.
export function IncomingGroupCall() {
  const group = useGroupView();
  const call = useCallView();
  const ringing = group.phase === "incoming";
  const duringCall = ringing && (call.phase === "active" || call.phase === "connecting" || call.phase === "outgoing");
  const tr = useT();
  const { state } = useApp();
  const groupChat = group.chatId ? state.chats.find((c) => c.id === group.chatId) : undefined;
  useRingtone(ringing && !duringCall, { title: tr("calls.incoming.label"), body: group.from?.name ?? "" }, ringtoneFor(groupChat, state.settings, state.folders));
  useWaitingTone(duringCall);
  return <AnimatePresence>{ringing && group.chatId && group.from ? <GroupRing key={group.chatId} /> : null}</AnimatePresence>;
}

function GroupRing() {
  const { groupController: controller, state, controller: oneToOne } = useApp();
  const live = useGroupView();
  const call = useCallView();
  const t = useT();
  const router = useRouter();
  // As it fades away the ring keeps what it showed: by then the call has moved on from ringing.
  const [first] = useState(live);
  const group = live.phase === "incoming" && live.chatId === first.chatId ? live : first;
  // The call's screen and its code, fetched while it rings, so Join opens it at once.
  const ahead = first.chatId ? (first.room === "link" ? `/call-room/${first.chatId}` : `/group-call/${first.chatId}?media=${first.media}&dir=in`) : null;
  useEffect(() => {
    if (!ahead) return;
    router.prefetch(ahead);
    void import("./group-call-screen").catch(() => {});
    // The media server's library, which joining loads (group-call-controller.ts, connectMedia).
    void import("mediasoup-client").catch(() => {});
  }, [router, ahead]);
  if (!group.chatId || !group.from) return null;
  const duringCall = call.phase === "active" || call.phase === "connecting" || call.phase === "outgoing";
  const chatId = group.chatId;
  const video = group.media === "video";
  // The server names an encrypted group only by its generic label. This device holds the group's key, so it shows
  // the name it has decrypted, and falls back to the server's label when the chat isn't in the list yet.
  const chat = state.chats.find((c) => c.id === chatId);
  const name = chat?.name || group.chatName;
  const inCall = group.ringIn
    .filter((id) => id !== state.me.id)
    .map((id) => {
      const u = state.users[id];
      return { id, name: u?.name ?? t("common.someone"), hue: u?.hue ?? 200, photo: u?.photo };
    });

  // The call screen opens and starts the join once it is on screen (GroupCallScreen). The join isn't started from here:
  // its requests queue ahead of the navigation, so the screen wouldn't open until every one of them had finished.
  const accept = ({ camera }: { camera: boolean }) => {
    // A call with a room of its own (people added to a one-to-one call) opens in its room; a group's, in the group's.
    if (group.room === "link") router.push(`/call-room/${chatId}${camera ? "" : "?cam=off"}`);
    else router.push(`/group-call/${chatId}?media=${group.media}&dir=in${camera ? "" : "&cam=off"}`);
  };

  if (duringCall) {
    return (
      <WaitingCard
        label={t("group-call.incoming.label")}
        name={name}
        hue={group.chatHue}
        photo={chat?.photo}
        kind={t("calls.incoming.ringingYou", { name: group.from.name })}
        note={t("calls.waiting.noteJoin")}
        video={video}
        group
        onDecline={() => void controller.decline()}
        onAccept={() =>
          void (async () => {
            await oneToOne.hangUp();
            oneToOne.reset();
            accept({ camera: true });
          })()
        }
      />
    );
  }

  return (
    <RingScreen
      label={t("group-call.incoming.label")}
      kind={video ? t("group-call.incoming.video") : t("group-call.incoming.voice")}
      name={name}
      hue={group.chatHue}
      photo={chat?.photo}
      from={t("calls.incoming.ringingYou", { name: group.from.name })}
      video={video}
      onAccept={accept}
      onDecline={() => void controller.decline()}
      group={{ inCall }}
    />
  );
}
