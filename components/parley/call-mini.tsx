"use client";

import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, usePresence } from "motion/react";
import * as motion from "motion/react-m";
import { Link2, Maximize2, Mic, MicOff } from "lucide-react";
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
      moving.current = [el, ...after(el)].map((n) => n.animate([{ transform: `translateY(${-roomFor(n, el, h)}px)` }, { transform: "translateY(0px)" }], { duration, easing }));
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
          <motion.div
            initial={landed ? false : { opacity: 0, transform: "translateY(-14px) scale(0.97)" }}
            animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
            exit={{ opacity: 0, transform: "translateY(-10px) scale(0.97)" }}
            transition={spring}
            role="region"
            aria-label={t("calls.mini.label")}
            data-call-mini
            className={cn(
              // On a phone it sits in the page above the content, so nothing is covered. On desktop it floats over the chat list.
              "glass-strong relative z-[45] mx-3 mt-[calc(env(safe-area-inset-top)+6px)] mb-1 flex shrink-0 items-center gap-3 rounded-[22px] p-2 shadow-[0_18px_44px_-18px_rgb(0_0_0/0.5)]",
              "md:fixed md:top-auto md:start-[88px] md:m-0 md:w-[336px]",
              listHidden ? "md:bottom-[92px]" : "md:bottom-5",
            )}
          >
            {call.remoteStream && (
              <StreamView
                stream={call.remoteStream}
                className={pictured ? "pointer-events-none absolute inset-0 size-full opacity-0" : "pointer-events-none absolute size-px opacity-0"}
              />
            )}
            <button
              type="button"
              onClick={returnToCall}
              aria-label={t("calls.mini.return", { name: person.name })}
              data-call-tile
              className="group relative grid h-12 w-14 shrink-0 place-items-center overflow-hidden rounded-[15px] text-white"
              style={{ background: callBackdrop(person.hue) }}
            >
              {/* Their picture comes up over their photo once it has a frame to show, not as a black square first. */}
              {/* data-call-tile-face: where the call screen's own picture of them lands as it folds into this bar (call-motion.ts). */}
              {!thumbDrawn && (
                <span data-call-tile-face className="grid place-items-center">
                  <Avatar name={person.name} hue={person.hue} photo={state.users[person.id]?.photo ?? person.photo} size={34} />
                </span>
              )}
              {pictured && <StreamView stream={call.remoteStream} muted elementRef={(el) => (thumb.current = el)} className={cn("absolute inset-0 size-full transition-opacity duration-300", !thumbDrawn && "opacity-0")} />}
              <span className="absolute inset-0 grid place-items-center bg-black/0 transition-colors group-hover:bg-black/30">
                <Maximize2 size={16} className="opacity-0 transition-opacity group-hover:opacity-100" />
              </span>
            </button>
            <button type="button" onClick={returnToCall} className="min-w-0 flex-1 text-start">
              <span className="block truncate text-[14px] font-semibold">{person.name}</span>
              <span className="block truncate text-[12.5px] tabular-nums text-muted-foreground">
                {call.phase === "active" ? (call.held ? t("calls.status.onHold") : format.callDuration(elapsed)) : call.phase === "outgoing" ? (call.callId ? t("calls.status.ringing") : t("calls.status.placing")) : t("calls.status.connecting")}
              </span>
            </button>
            <button
              type="button"
              onClick={() => controller.toggleMute()}
              aria-label={call.muted ? t("calls.control.unmute") : t("calls.control.mute")}
              aria-pressed={call.muted}
              className={cn("hit-area relative grid size-10 shrink-0 place-items-center rounded-full transition-colors", call.muted ? "bg-foreground text-background" : "bg-foreground/[0.08] hover:bg-foreground/[0.14]")}
            >
              {call.muted ? <MicOff size={18} /> : <Mic size={18} />}
            </button>
            <button
              type="button"
              onClick={() => void controller.hangUp()}
              aria-label={t("calls.control.end")}
              className="hit-area relative grid size-10 shrink-0 place-items-center rounded-full bg-(--call-end) text-white transition-transform active:scale-[0.92]"
            >
              <HangUp size={19} />
            </button>
          </motion.div>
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
  const listHidden = useListHidden();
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
            <motion.div
              initial={landed ? false : { opacity: 0, transform: "translateY(-14px) scale(0.97)" }}
              animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
              exit={{ opacity: 0, transform: "translateY(-10px) scale(0.97)" }}
              transition={spring}
              role="region"
              aria-label={linkRoom ? t("calls.mini.linkLabel") : t("group-call.mini.label")}
              data-call-mini
              className={cn(
                "glass-strong relative z-[45] mx-3 mt-[calc(env(safe-area-inset-top)+6px)] mb-1 flex shrink-0 items-center gap-3 rounded-[22px] p-2 shadow-[0_18px_44px_-18px_rgb(0_0_0/0.5)]",
                "md:fixed md:top-auto md:start-[88px] md:m-0 md:w-[336px]",
                listHidden ? "md:bottom-[92px]" : "md:bottom-5",
              )}
            >
              <button
                type="button"
                onClick={back}
                aria-label={linkRoom ? t("calls.mini.linkReturn", { name: chat.name }) : t("group-call.mini.return", { name: chat.name })}
                data-call-tile
                className="group relative grid h-12 w-14 shrink-0 place-items-center overflow-hidden rounded-[15px] text-white"
                style={{ background: callBackdrop(chat.hue) }}
              >
                {linkRoom ? <Link2 size={22} strokeWidth={1.9} /> : <Avatar name={chat.name} hue={chat.hue} photo={chat.photo} size={34} />}
                <span className="absolute inset-0 grid place-items-center bg-black/0 transition-colors group-hover:bg-black/30">
                  <Maximize2 size={16} className="opacity-0 transition-opacity group-hover:opacity-100" />
                </span>
              </button>
              <button type="button" onClick={back} className="min-w-0 flex-1 text-start">
                <span className="block truncate text-[14px] font-semibold">{chat.name}</span>
                <span className="block truncate text-[12.5px] tabular-nums text-muted-foreground">
                  {group.held ? t("calls.status.onHold") : group.voiceChat ? t("group-call.voiceChat.title") : group.peers.length ? format.callDuration(elapsed) : linkRoom ? t("calls.mini.waiting") : t("calls.status.ringing")}
                </span>
              </button>
              <button
                type="button"
                onClick={() => controller.toggleMute()}
                aria-label={group.muted ? t("calls.control.unmute") : t("calls.control.mute")}
                aria-pressed={group.muted}
                className={cn("hit-area relative grid size-10 shrink-0 place-items-center rounded-full transition-colors", group.muted ? "bg-foreground text-background" : "bg-foreground/[0.08] hover:bg-foreground/[0.14]")}
              >
                {group.muted ? <MicOff size={18} /> : <Mic size={18} />}
              </button>
              <button
                type="button"
                onClick={() => void controller.leave()}
                aria-label={t("calls.control.leave")}
                className="hit-area relative grid size-10 shrink-0 place-items-center rounded-full bg-(--call-end) text-white transition-transform active:scale-[0.92]"
              >
                <HangUp size={19} />
              </button>
            </motion.div>
          </BarIn>
        )}
      </AnimatePresence>
    </>
  );
}
