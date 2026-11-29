"use client";

// The cards for call-back reminders whose time has come (call-reminders.tsx sets them). On every signed-in screen, so kept
// apart from the sheet that sets a reminder, which needs the date and time pickers.
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useRouter } from "next/navigation";
import { AlarmClock, X } from "lucide-react";
// The camera of a video call, drawn to match the chat header's call keys (call-glyphs.tsx).
import { PhoneGlyph as Phone, VideoGlyph as Video } from "./call-glyphs";
import { cn } from "@/lib/cn";
import { useI18n } from "./i18n";
import { useApp } from "./provider";
import { Avatar, Button, spring, useNow } from "./ui";

// The reminders whose time has come, while Parley is open: a card for each (the newest on top), with Call and Dismiss.
// Either takes the reminder away; so does its time passing by a day.
export function CallbackReminders() {
  const { state, act } = useApp();
  const { t, format } = useI18n();
  const router = useRouter();
  const now = useNow(15_000);
  if (!now) return null;
  const due = state.callbacks.filter((r) => r.at <= now && r.at > now - 86_400_000).slice(-2);
  return (
    <div className="pointer-events-none fixed inset-x-3 top-[calc(env(safe-area-inset-top)+10px)] z-[65] mx-auto flex max-w-[400px] flex-col gap-2 md:inset-x-auto md:end-6 md:top-6 md:w-[360px]">
      <AnimatePresence initial={false}>
        {due.map((r) => {
          const person = state.users[r.userId];
          const name = person?.name ?? t("common.unknown");
          const call = state.calls.find((c) => c.id === r.callId);
          const video = r.media === "video";
          const done = () => act({ type: "unremindCall", id: r.id });
          return (
            <motion.div
              key={r.id}
              role="alertdialog"
              aria-label={t("calls.callback.dueTitle", { name })}
              layout
              initial={{ opacity: 0, y: -16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={spring}
              className="glass-strong pointer-events-auto rounded-[22px] p-3.5 shadow-[0_24px_60px_-28px_rgb(0_0_0/0.45)]"
            >
              <div className="flex items-center gap-3">
                <span className="relative shrink-0">
                  <Avatar name={name} hue={person?.hue ?? 200} photo={person?.photo} size={44} />
                  <span className="metal absolute -end-1 -bottom-1 grid size-5 place-items-center rounded-full ring-2 ring-(--glass-strong)" aria-hidden>
                    <AlarmClock size={11} strokeWidth={2.4} />
                  </span>
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-[15.5px] font-semibold">{t("calls.callback.dueTitle", { name })}</h2>
                  <p className="truncate text-[13px] text-muted-foreground" suppressHydrationWarning>
                    {call ? t(video ? "calls.callback.dueVideo" : "calls.callback.dueVoice", { time: `${format.dayLabel(call.at)}, ${format.clock(call.at)}` }) : t(video ? "calls.videoCall" : "calls.voiceCall")}
                  </p>
                </div>
                <button type="button" onClick={done} aria-label={t("calls.callback.dismiss")} className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.06]">
                  <X size={18} aria-hidden />
                </button>
              </div>
              <Button
                className={cn("mt-3 w-full")}
                onClick={() => {
                  done();
                  router.push(`/call/${r.userId}?media=${r.media}&dir=out`);
                }}
              >
                {video ? <Video size={17} /> : <Phone size={17} />} {t("calls.callback.call", { name: name.split(" ")[0] })}
              </Button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
