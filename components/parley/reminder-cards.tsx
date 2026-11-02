"use client";

// The cards for reminders whose time has come (reminders.tsx sets them), and what opens the person's reminders on this device.
// On every signed-in screen, so kept apart from the sheets that set a reminder, which need the date and time pickers.
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { AlarmClock, CalendarDays, Link2, Phone, X } from "lucide-react";
import { messagePreview } from "@/lib/preview";
import { openWith } from "@/lib/e2e/secret";
import type { Id, Reminder } from "@/lib/types";
import { useI18n } from "./i18n";
import { useApp } from "./provider";
import { Avatar, Button, spring, useNow } from "./ui";
import { openedContent, openedReminders, publishReminders, readContent, subscribeReminders, type OpenedReminder } from "./reminder-store";

const DAY = 86_400_000;

// The account's vault (lib/import/vault.ts) holds the key reminders are sealed with. It loads only once there is a reminder
// to open, so the first screen doesn't carry it.
const vault = () => import("@/lib/import/vault");

// Opens the reminders the person's copy holds, as they change. Rendered once, in the app's layout (DueReminders).
function useReminderSync(reminders: Reminder[]) {
  const [keyed, setKeyed] = useState(0);
  const any = reminders.length > 0;
  // A device that gets the vault key later opens what it couldn't before.
  useEffect(() => {
    if (!any) return;
    let off: (() => void) | undefined;
    let alive = true;
    void vault().then((m) => {
      if (alive) off = m.onVaultKey(() => setKeyed((n) => n + 1));
    });
    return () => {
      alive = false;
      off?.();
    };
  }, [any]);
  useEffect(() => {
    let alive = true;
    const run = async () => {
      const waiting = reminders.filter((r) => !openedContent.get(r.cipher));
      if (waiting.length) {
        const key = await vault()
          .then((m) => m.accountKey(false))
          .catch(() => null);
        for (const r of waiting) openedContent.set(r.cipher, key ? readContent(await openWith(key, r.cipher)) : null);
      }
      if (alive) publishReminders(reminders);
    };
    void run();
    return () => {
      alive = false;
    };
  }, [reminders, keyed]);
}

const EMPTY_OPENED: OpenedReminder[] = [];
export function useOpenedReminders(): OpenedReminder[] {
  return useSyncExternalStore(subscribeReminders, openedReminders, () => EMPTY_OPENED);
}

// Opens a chat at one message. On the chat already, the chat jumps to it (thread.tsx listens for JUMP_EVENT).
export { JUMP_EVENT } from "./app-nav";
import { JUMP_EVENT } from "./app-nav";
export function openAt(router: ReturnType<typeof useRouter>, chatId: Id, messageId: Id) {
  if (window.location.pathname === `/chats/${chatId}`) {
    window.dispatchEvent(new CustomEvent(JUMP_EVENT, { detail: { chatId, messageId } }));
    return;
  }
  router.push(`/chats/${chatId}#m-${messageId}`);
}

// The reminders whose time has come, while Parley is open: a card for each (the newest two), with the message or the event and
// a way to it. Opening or dismissing takes the reminder away, and so does its time passing by a day. Also opens the message an
// alert pointed at when the device couldn't read the alert (/chats?reminder=<id>).
export function DueReminders() {
  const { state, act } = useApp();
  useReminderSync(state.reminders ?? EMPTY_REMINDERS);
  const { t, lang, format } = useI18n();
  const router = useRouter();
  const now = useNow(15_000);
  const all = useOpenedReminders();
  // An alert this device couldn't open points here with the reminder's id: once it opens, it goes to the message.
  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get("reminder");
    if (!asked) return;
    const r = all.find((x) => x.id === asked);
    if (!r) return;
    window.history.replaceState(window.history.state, "", window.location.pathname);
    act({ type: "unremind", id: r.id });
    if (r.content.kind === "link") router.push(r.content.url);
    else openAt(router, r.content.chatId, r.content.messageId);
  }, [all, act, router]);
  if (!now) return null;
  const due = all.filter((r) => r.at <= now && r.at > now - DAY).slice(-2);
  return (
    <div className="pointer-events-none fixed inset-x-3 top-[calc(env(safe-area-inset-top)+10px)] z-[65] mx-auto flex max-w-[400px] flex-col gap-2 md:inset-x-auto md:end-6 md:top-6 md:w-[360px]">
      <AnimatePresence initial={false}>
        {due.map((r) => {
          // A call link's call set for this time: its card leads to the call.
          const link = r.content.kind === "link";
          const chat = link ? undefined : state.chats.find((c) => c.id === r.content.chatId);
          const m = link ? undefined : (state.messages[r.content.chatId] ?? []).find((x) => x.id === r.content.messageId && !x.deleted);
          const event = r.content.kind === "event";
          const sender = m ? state.users[m.senderId] : undefined;
          const title = link ? r.content.title : event ? (m?.meta.title ?? r.content.title) : t("chats.reminder.alertTitle");
          const line = link
            ? r.content.body
            : !m
              ? r.content.body || t("chats.reminder.gone")
              : event
                ? `${format.date(m.meta.startsAt ?? 0)} · ${format.clock(m.meta.startsAt ?? 0)}`
                : `${m.senderId === state.me.id ? t("common.you") : (sender?.name.split(" ")[0] ?? t("common.unknown"))}: ${messagePreview(m, lang)}`;
          const done = () => act({ type: "unremind", id: r.id });
          return (
            <motion.div
              key={r.id}
              role="alertdialog"
              data-due-reminder={r.content.kind}
              aria-label={title}
              layout
              initial={{ opacity: 0, y: -16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={spring}
              className="glass-strong pointer-events-auto rounded-[22px] p-3.5 shadow-[0_24px_60px_-28px_rgb(0_0_0/0.45)]"
            >
              <div className="flex items-center gap-3">
                <span className="relative shrink-0">
                  {link ? (
                    <span className="metal grid size-11 place-items-center rounded-full">
                      <Link2 size={19} aria-hidden />
                    </span>
                  ) : event || !chat ? (
                    <span className="metal grid size-11 place-items-center rounded-full">
                      <CalendarDays size={19} aria-hidden />
                    </span>
                  ) : (
                    <Avatar name={chat.name} hue={chat.hue} photo={chat.photo} size={44} />
                  )}
                  <span className="metal absolute -end-1 -bottom-1 grid size-5 place-items-center rounded-full ring-2 ring-(--glass-strong)" aria-hidden>
                    <AlarmClock size={11} strokeWidth={2.4} />
                  </span>
                </span>
                <div className="min-w-0 flex-1">
                  <h2 dir="auto" className="truncate text-start text-[15.5px] font-semibold">{title}</h2>
                  <p dir="auto" suppressHydrationWarning className="line-clamp-2 text-start text-[13px] leading-snug text-muted-foreground">
                    {chat && !event && chat.kind !== "direct" ? <span className="font-medium text-foreground/70">{chat.name} · </span> : null}
                    {line}
                  </p>
                </div>
                <button type="button" onClick={done} aria-label={t("chats.reminder.dismiss")} className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.06]">
                  <X size={18} aria-hidden />
                </button>
              </div>
              {link && (
                <Button
                  className="mt-3 w-full"
                  onClick={() => {
                    done();
                    router.push(r.content.url);
                  }}
                >
                  <Phone size={17} /> {t("calls.link.joinCall")}
                </Button>
              )}
              {chat && (
                <Button
                  className="mt-3 w-full"
                  onClick={() => {
                    done();
                    openAt(router, r.content.chatId, r.content.messageId);
                  }}
                >
                  {event ? <CalendarDays size={17} /> : <AlarmClock size={17} />} {event ? t("thread.event.remind.open") : t("chats.reminder.open")}
                </Button>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

const EMPTY_REMINDERS: Reminder[] = [];
