"use client";

import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, usePresence } from "motion/react";
import * as motion from "motion/react-m";
import { Link2, Mic, MicOff } from "lucide-react";
import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useI18n } from "./i18n";
import { useApp, useCallView, useGroupView } from "./provider";
import { callBackdrop, HangUp, StreamView, useFirstFrame } from "./call-screen";
import { justFolded, openFromBar } from "./call-motion";
import { useListHidden } from "./list-layout";
import { Avatar, spring, useNow, useRootMark } from "./ui";
import { motionReduced, springCss } from "./spring-css";

// A call's bar arriving: on a phone it sits in the page above the screen, and the screen under it moves down to make room.
// The room is made at once and the move is played back as a slide (the bar and everything after it start where they were
// and glide down together), so the page is laid out once, not on every frame of a growing height, which on a phone made
// the whole screen judder down. Going, the same in reverse: all of it slides up, and the bar's room goes as it ends. On a
// computer it floats, so its space here is empty and nothing moves.
// A call screen that has just folded into it (call-motion.ts) lands on it where it already is: it doesn't come in again.
function after(el: HTMLElement): HTMLElement[] {
  const out: HTMLElement[] = [];
  for (let n = el.nextElementSibling; n; n = n.nextElementSibling) if (n instanceof HTMLElement) out.push(n);
  return out;
}
// How far the bar's coming moved this part of the page: the bar's own height for the bar, and for the screen under it that
// less the room it gives back (on a phone the screen is drawn up under the bar by the status bar's height: globals.css,
// data-call-bar).
function roomFor(n: HTMLElement, bar: HTMLElement, h: number): number {
  if (n === bar) return h;
  const up = parseFloat(getComputedStyle(n).marginTop);
  return Math.max(0, h + (up < 0 ? up : 0));
}
function BarIn({ children, landed }: { children: ReactNode; landed: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [present, safeToRemove] = usePresence();
  const moving = useRef<Animation[]>([]);
  const stop = () => {
    for (const a of moving.current) a.cancel();
    moving.current = [];
  };
  useLayoutEffect(() => {
    const el = ref.current;
    const h = el?.offsetHeight ?? 0;
    if (el && h && !landed && !motionReduced()) {
      const { duration, easing } = springCss(0.34, 0);
      moving.current = [el, ...after(el)].map((n) => {
        const w = n.offsetWidth;
        const wide = n !== el && w ? window.innerWidth / w : 1;
        return n.animate([{ transform: `translateY(${-roomFor(n, el, h)}px) scale(${wide})`, transformOrigin: "50% 0" }, { transform: "translateY(0px) scale(1)", transformOrigin: "50% 0" }], { duration, easing });
      });
    }
    return stop;
    // Only as it arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const removed = useEffectEvent(() => safeToRemove?.());
  useEffect(() => {
    if (present) return;
    const el = ref.current;
    const h = el?.offsetHeight ?? 0;
    stop();
    if (!el || !h || motionReduced()) return void removed();
    const timing: KeyframeAnimationOptions = { duration: 260, easing: "cubic-bezier(0.32, 0.72, 0, 1)", fill: "forwards" };
    moving.current = [el, ...after(el)].map((n) => n.animate([{ transform: "translateY(0px)" }, { transform: `translateY(${-roomFor(n, el, h)}px)` }], timing));
    // The room goes in the same frame the slide is let go (the bar's unmount cancels it), so nothing jumps.
    void Promise.all(moving.current.map((a) => a.finished))
      .catch(() => undefined)
      .then(() => removed());
  }, [present]);
  return (
    <div ref={ref} data-call-bar className="relative z-[45] flow-root shrink-0">
      {children}
    </div>
  );
}

// Whether the bar, as it appears, lands under a call screen that has just folded into it (justFolded): then it's in place
// from its first frame, and the page under it doesn't move after the fold. Judged afresh each time the bar appears.
function useLandedWhen(shown: boolean) {
  const [seen, setSeen] = useState({ shown, landed: shown && justFolded() });
  if (seen.shown !== shown) setSeen({ shown, landed: shown && justFolded() });
  return seen.landed;
}

// The bar itself, one for a call and a group's: mute, who it is over how long it has been, and the way out of it. On a phone it
// is the top of a coloured frame the whole of Parley stands in while the call is folded away (globals.css, data-has-call-mini);
// on a computer a card at the foot of the chat list, the person's picture beside their name.
function CallCard({ landed, label, tile, name, sub, returnLabel, onReturn, muted, onMute, endLabel, onEnd, children }: {
  landed: boolean;
  label: string;
  tile: ReactNode;
  name: string;
  sub: string;
  returnLabel: string;
  onReturn: (e: React.MouseEvent<HTMLElement>) => void;
  muted: boolean;
  onMute: () => void;
  endLabel: string;
  onEnd: () => void;
  children?: ReactNode;
}) {
  const { t } = useI18n();
  const listHidden = useListHidden();
  return (
    <motion.div
      initial={landed ? false : { opacity: 0, transform: "translateY(-14px) scale(0.97)" }}
      animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
      exit={{ opacity: 0, transform: "translateY(-10px) scale(0.97)" }}
      transition={spring}
      role="region"
      aria-label={label}
      data-call-mini
      className={cn(
        "call-card relative z-[45] mt-[env(safe-area-inset-top)] flex h-[60px] shrink-0 items-center gap-2.5 px-3",
        "md:fixed md:start-[88px] md:mt-0 md:h-16 md:w-[336px] md:rounded-[22px] md:px-2.5",
        listHidden ? "md:bottom-[92px]" : "md:bottom-5",
      )}
    >
      {children}
      <button
        type="button"
        onClick={onMute}
        aria-label={muted ? t("calls.control.unmute") : t("calls.control.mute")}
        aria-pressed={muted}
        className="call-card-key hit-area relative grid size-11 shrink-0 place-items-center rounded-full active:scale-[0.945]"
      >
        {muted ? <MicOff size={20} /> : <Mic size={20} />}
      </button>
      <button type="button" onClick={onReturn} aria-label={returnLabel} className="flex min-w-0 flex-1 items-center justify-center gap-2.5 active:scale-[0.945]">
        {tile}
        <span className="min-w-0 text-center md:text-start">
          <span className="block truncate text-[15.5px] leading-[19px] font-semibold" dir="auto">{name}</span>
          <span className="block truncate text-[13px] leading-[17px] tabular-nums opacity-80">{sub}</span>
        </span>
      </button>
      <button
        type="button"
        onClick={onEnd}
        aria-label={endLabel}
        className="hit-area relative grid size-11 shrink-0 place-items-center rounded-full bg-(--call-end) text-white active:scale-[0.945]"
      >
        <HangUp size={20} />
      </button>
    </motion.div>
  );
}

// A call that is running while the person is somewhere else in Parley. Tap it to go back to the call screen.
// It also keeps the other person's voice playing, so a call never goes silent when the screen is left.
export function CallMini() {
  const { controller, state } = useApp();
  const call = useCallView();
  const { t, format } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const now = useNow(1000, true);
  const listHidden = useListHidden();
  const person = call.other;
  const onCallScreen = pathname.startsWith("/call/");
  const show = !!person && !onCallScreen && (call.phase === "outgoing" || call.phase === "connecting" || call.phase === "active");
  useRootMark("data-has-call-mini", show);
  const landed = useLandedWhen(show);
  const elapsed = call.startedAt && now ? Math.max(0, Math.floor((now - call.startedAt) / 1000)) : 0;
  const pictured = call.phase === "active" && call.remoteVideo && !!call.remoteStream;
  const thumb = useRef<HTMLVideoElement | null>(null);
  const thumbEl = useCallback(() => thumb.current, []);
  const thumbDrawn = useFirstFrame(pictured, thumbEl);
  // In a call on another tab or device, with none here: Join here moves it to this one (call transfer).
  const away = call.elsewhere;
  const awayShown = !!away && !show && !onCallScreen && (call.phase === "idle" || call.phase === "ended");
  // Back to the call: the screen unfolds out of this bar (call-motion.ts).
  const returnToCall = (e: React.MouseEvent<HTMLElement>) => {
    if (!person) return;
    openFromBar(e.currentTarget.closest("[data-call-mini]"));
    router.push(`/call/${person.id}?media=${call.media}&dir=in`);
  };
  const joinHere = () => {
    if (!away) return;
    void controller.moveHere();
    router.push(`/call/${away.other.id}?media=${away.media}&dir=in`);
  };

  return (
    <AnimatePresence>
      {awayShown && away && (
        <BarIn key="call-elsewhere" landed={false}>
          <motion.div
            initial={{ opacity: 0, transform: "translateY(-14px) scale(0.97)" }}
            animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
            exit={{ opacity: 0, transform: "translateY(-10px) scale(0.97)" }}
            transition={spring}
            role="region"
            aria-label={t("calls.mini.elsewhereLabel", { name: away.other.name })}
            data-call-elsewhere
            className={cn(
              "glass-strong relative z-[45] mx-3 mt-[calc(env(safe-area-inset-top)+6px)] mb-1 flex shrink-0 items-center gap-3 rounded-[22px] p-2 shadow-[0_18px_44px_-18px_rgb(0_0_0/0.5)]",
              "md:fixed md:top-auto md:start-[88px] md:m-0 md:w-[336px]",
              listHidden ? "md:bottom-[92px]" : "md:bottom-5",
            )}
          >
            <span data-call-tile className="grid h-12 w-14 shrink-0 place-items-center overflow-hidden rounded-[15px] text-white" style={{ background: callBackdrop(away.other.hue) }}>
              <span data-call-tile-face className="grid place-items-center">
                <Avatar name={away.other.name} hue={away.other.hue} photo={state.users[away.other.id]?.photo ?? away.other.photo} size={34} />
              </span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[14px] font-semibold">{away.other.name}</span>
              <span className="block truncate text-[12.5px] text-muted-foreground">{t("calls.mini.elsewhere")}</span>
            </span>
            <button
              type="button"
              onClick={joinHere}
              aria-label={t("calls.start.joinHereLabel")}
              className="hit-area relative me-1 h-10 shrink-0 rounded-full bg-(--call-accept) px-4 text-[14px] font-semibold text-white transition-transform active:scale-[0.96]"
            >
              {t("calls.start.joinHere")}
            </button>
          </motion.div>
        </BarIn>
      )}
      {show && person && (
        <BarIn key="call-mini" landed={landed}>
          <CallCard
            landed={landed}
            label={t("calls.mini.label")}
            name={person.name}
            sub={call.phase === "active" ? (call.held ? t("calls.status.onHold") : format.callDuration(elapsed)) : call.phase === "outgoing" ? (call.callId ? t("calls.status.ringing") : t("calls.status.placing")) : t("calls.status.connecting")}
            returnLabel={t("calls.mini.return", { name: person.name })}
            onReturn={returnToCall}
            muted={call.muted}
            onMute={() => controller.toggleMute()}
            endLabel={t("calls.control.end")}
            onEnd={() => void controller.hangUp()}
            tile={
              <span data-call-tile className="relative hidden h-11 w-[52px] shrink-0 place-items-center overflow-hidden rounded-[14px] text-white md:grid" style={{ background: callBackdrop(person.hue) }}>
                {/* Their picture comes up over their photo once it has a frame to show, not as a black square first. */}
                {/* data-call-tile-face: where the call screen's own picture of them lands as it folds into this bar (call-motion.ts). */}
                {!thumbDrawn && (
                <span data-call-tile-face className="grid place-items-center">
                  <Avatar name={person.name} hue={person.hue} photo={state.users[person.id]?.photo ?? person.photo} size={34} />
                </span>
              )}
                {pictured && <StreamView stream={call.remoteStream} muted elementRef={(el) => (thumb.current = el)} className={cn("absolute inset-0 size-full transition-opacity duration-300", !thumbDrawn && "opacity-0")} />}
              </span>
            }
          >
            {call.remoteStream && (
              <StreamView
                stream={call.remoteStream}
                className={pictured ? "pointer-events-none absolute inset-0 size-full opacity-0" : "pointer-events-none absolute size-px opacity-0"}
              />
            )}
          </CallCard>
        </BarIn>
      )}
    </AnimatePresence>
  );
}

// A group call that is running while the person is somewhere else in Parley. Tap it to go back to the call.
// Everyone's voices keep playing from here, so the call never goes silent when its screen is left.
export function GroupCallMini() {
  const { groupController: controller, state } = useApp();
  const group = useGroupView();
  const { t, format } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const now = useNow(1000, true);
  const onGroupScreen = pathname.startsWith("/group-call/") || pathname.startsWith("/call-room/");
  // A call link's room belongs to no chat: it shows under its own name, with the link's mark.
  const linkRoom = group.room === "link";
  const found = !linkRoom && group.chatId ? state.chats.find((c) => c.id === group.chatId) : undefined;
  const chat = linkRoom && group.chatId ? { id: group.chatId, name: group.chatName, hue: group.chatHue, photo: "" } : found;
  const inCall = group.phase === "live";
  // A voice chat docks in its own chat (voice-chat.tsx), so there it needs no bar; elsewhere the bar leads back to the chat.
  const inVoiceChatHere = group.voiceChat && !!chat && pathname === `/chats/${chat.id}`;
  const show = inCall && !onGroupScreen && !!chat && !inVoiceChatHere;
  useRootMark("data-has-call-mini", show);
  const landed = useLandedWhen(show);
  const elapsed = group.startedAt && now ? Math.max(0, Math.floor((now - group.startedAt) / 1000)) : 0;
  const back = (e: React.MouseEvent<HTMLElement>) => {
    if (!chat) return;
    if (!group.voiceChat) openFromBar(e.currentTarget.closest("[data-call-mini]"));
    router.push(linkRoom ? `/call-room/${chat.id}` : group.voiceChat ? `/chats/${chat.id}` : `/group-call/${chat.id}?media=${group.media}&dir=in`);
  };

  return (
    <>
      {inCall &&
        !onGroupScreen &&
        group.peers.map((p) => <StreamView key={p.id} stream={p.stream} className="pointer-events-none absolute size-px opacity-0" />)}
      <AnimatePresence>
        {show && chat && (
          <BarIn key="group-call-mini" landed={landed}>
            <CallCard
              landed={landed}
              label={linkRoom ? t("calls.mini.linkLabel") : t("group-call.mini.label")}
              name={chat.name}
              sub={group.held ? t("calls.status.onHold") : group.voiceChat ? t("group-call.voiceChat.title") : group.peers.length ? format.callDuration(elapsed) : linkRoom ? t("calls.mini.waiting") : t("calls.status.ringing")}
              returnLabel={linkRoom ? t("calls.mini.linkReturn", { name: chat.name }) : t("group-call.mini.return", { name: chat.name })}
              onReturn={back}
              muted={group.muted}
              onMute={() => controller.toggleMute()}
              endLabel={t("calls.control.leave")}
              onEnd={() => void controller.leave()}
              tile={
                <span data-call-tile className="relative hidden h-11 w-[52px] shrink-0 place-items-center overflow-hidden rounded-[14px] text-white md:grid" style={{ background: callBackdrop(chat.hue) }}>
                  {linkRoom ? <Link2 size={22} strokeWidth={1.9} /> : <Avatar name={chat.name} hue={chat.hue} photo={chat.photo} size={34} />}
                </span>
              }
            />
          </BarIn>
        )}
      </AnimatePresence>
    </>
  );
}
