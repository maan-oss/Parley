"use client";

import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { Link2, Maximize2, Mic, MicOff } from "lucide-react";
import { cn } from "@/lib/cn";
import { useI18n } from "./i18n";
import { useApp, useCallView, useGroupView } from "./provider";
import { callBackdrop, HangUp, StreamView } from "./call-screen";
import { useListHidden } from "./list-layout";
import { Avatar, spring, useNow } from "./ui";

// A call that is running while the person is somewhere else in Parley. Tap it to go back to the call screen.
// It also keeps the other person's voice playing, so a call never goes silent when the screen is left.
export function CallMini() {
  const { controller, state } = useApp();
  const call = useCallView();
  const { t, format } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const now = useNow(1000);
  const listHidden = useListHidden();
  const person = call.other;
  const onCallScreen = pathname.startsWith("/call/");
  const show = !!person && !onCallScreen && (call.phase === "outgoing" || call.phase === "connecting" || call.phase === "active");
  const elapsed = call.startedAt && now ? Math.max(0, Math.floor((now - call.startedAt) / 1000)) : 0;
  const pictured = call.phase === "active" && call.remoteVideo && !!call.remoteStream;
  // In a call on another tab or device, with none here: Join here moves it to this one (call transfer).
  const away = call.elsewhere;
  const awayShown = !!away && !show && !onCallScreen && (call.phase === "idle" || call.phase === "ended");
  const joinHere = () => {
    if (!away) return;
    void controller.moveHere();
    router.push(`/call/${away.other.id}?media=${away.media}&dir=in`);
  };

  return (
    <AnimatePresence>
      {awayShown && away && (
        <motion.div
          key="call-elsewhere"
          initial={{ opacity: 0, y: -14, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.97 }}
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
          <span className="grid h-12 w-14 shrink-0 place-items-center overflow-hidden rounded-[15px] text-white" style={{ background: callBackdrop(away.other.hue) }}>
            <Avatar name={away.other.name} hue={away.other.hue} photo={state.users[away.other.id]?.photo ?? away.other.photo} size={34} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[14px] font-semibold">{away.other.name}</span>
            <span className="block truncate text-[12.5px] text-muted-foreground">{t("calls.mini.elsewhere")}</span>
          </span>
          <button
            type="button"
            onClick={joinHere}
            aria-label={t("calls.start.joinHereLabel")}
            className="hit-area relative me-1 h-10 shrink-0 rounded-full bg-(--call-accept) px-4 text-[14px] font-semibold text-white transition-transform active:scale-95"
          >
            {t("calls.start.joinHere")}
          </button>
        </motion.div>
      )}
      {show && person && (
        <motion.div
          key="call-mini"
          initial={{ opacity: 0, y: -14, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.97 }}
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
            onClick={() => router.push(`/call/${person.id}?media=${call.media}&dir=in`)}
            aria-label={t("calls.mini.return", { name: person.name })}
            className="group relative grid h-12 w-14 shrink-0 place-items-center overflow-hidden rounded-[15px] text-white"
            style={{ background: callBackdrop(person.hue) }}
          >
            {pictured ? <StreamView stream={call.remoteStream} muted className="absolute inset-0 size-full" /> : <Avatar name={person.name} hue={person.hue} photo={state.users[person.id]?.photo ?? person.photo} size={34} />}
            <span className="absolute inset-0 grid place-items-center bg-black/0 transition-colors group-hover:bg-black/30">
              <Maximize2 size={16} className="opacity-0 transition-opacity group-hover:opacity-100" />
            </span>
          </button>
          <button type="button" onClick={() => router.push(`/call/${person.id}?media=${call.media}&dir=in`)} className="min-w-0 flex-1 text-start">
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
            className="hit-area relative grid size-10 shrink-0 place-items-center rounded-full bg-(--call-end) text-white transition-transform active:scale-90"
          >
            <HangUp size={19} />
          </button>
        </motion.div>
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
  const now = useNow(1000);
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
  const elapsed = group.startedAt && now ? Math.max(0, Math.floor((now - group.startedAt) / 1000)) : 0;
  const back = () => {
    if (!chat) return;
    router.push(linkRoom ? `/call-room/${chat.id}` : group.voiceChat ? `/chats/${chat.id}` : `/group-call/${chat.id}?media=${group.media}&dir=in`);
  };

  return (
    <>
      {inCall &&
        !onGroupScreen &&
        group.peers.map((p) => <StreamView key={p.id} stream={p.stream} className="pointer-events-none absolute size-px opacity-0" />)}
      <AnimatePresence>
        {show && chat && (
          <motion.div
            key="group-call-mini"
            initial={{ opacity: 0, y: -14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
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
              className="hit-area relative grid size-10 shrink-0 place-items-center rounded-full bg-(--call-end) text-white transition-transform active:scale-90"
            >
              <HangUp size={19} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
