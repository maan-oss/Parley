"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Clock3, Repeat2 } from "lucide-react";
import { cancelScheduledMessage, listScheduled, sendScheduledMessageNow, stopRepeating } from "@/app/actions";
import { plainFor } from "@/lib/e2e/client";
import { failure } from "@/lib/i18n/errors";
import type { Scheduled } from "@/lib/server/scheduled";
import type { Id } from "@/lib/types";
import { isWhenOnline } from "@/lib/when-online";
import { uid, useApp } from "./provider";
import { useI18n } from "./i18n";
import { REPEAT_KEY } from "./schedule";

// The messages booked to go later in this chat, above the box. Each shows its words (read from this device, where they
// were typed; another device shows a plain label), when it goes or why it couldn't, and Send now or Cancel. A repeating
// message shows once, with its rule and next time, and Skip (that time) or Stop (all of it). While something is booked it
// reloads when the chat's messages change, since a booked message going out shows up as one.
export function ScheduledBar({ chatId, refreshKey }: { chatId: Id; refreshKey: number }) {
  const { state, toast } = useApp();
  const { t, format, errorText } = useI18n();
  const [rows, setRows] = useState<Scheduled[]>([]);
  const [words, setWords] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const messages = state.messages[chatId];
  // A repeating message's next time stands for it: the rest of its times wait behind it.
  const mine = useMemo(() => {
    const seen = new Set<string>();
    return rows.filter((r) => {
      if (r.chatId !== chatId) return false;
      if (!r.series || r.failed) return true;
      if (seen.has(r.series)) return false;
      seen.add(r.series);
      return true;
    });
  }, [rows, chatId]);
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);
  // A repeating message here is sealed ahead again by this device, if it has the words (repeat-send.ts).
  const repeating = mine.some((r) => r.series && !r.failed);
  useEffect(() => {
    if (!repeating) return;
    void import("./repeat-send").then((m) => m.keepSeries(() => stateRef.current, uid)).catch(() => {});
  }, [repeating]);

  // Loads when the chat opens and when the bar's own list changes. While something is booked it loads again when the
  // chat's messages change, since a booked message going out shows up as one. With nothing booked there is nothing to
  // go, so a message sent or received doesn't ask the server (an ask would also hold up the send behind it).
  const watched = mine.length > 0 ? messages : null;
  useEffect(() => {
    let live = true;
    listScheduled(chatId)
      .then((res) => {
        if (live && res.ok) setRows(res.scheduled);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [chatId, refreshKey, watched]);

  const load = () =>
    listScheduled(chatId)
      .then((res) => {
        if (res.ok) setRows(res.scheduled);
      })
      .catch(() => {});

  // The words, from this device's sealed copy, read again whenever the list changes. A note about a status update booked for
  // later (it goes just after the update, status-schedule.tsx) has no words of its own, so it says what it is.
  useEffect(() => {
    let live = true;
    void (async () => {
      const next: Record<string, string> = {};
      for (const r of mine) {
        const payload = await plainFor(r.messageId).catch(() => undefined);
        if (payload?.body) next[r.messageId] = payload.body;
        else if (payload?.meta?.statusMention) next[r.messageId] = t("status.scheduled.mentionNote");
      }
      if (live) setWords(next);
    })();
    return () => {
      live = false;
    };
  }, [mine, t]);

  const sendNow = async (id: string) => {
    setBusy(id);
    const res = await sendScheduledMessageNow(id).catch(() => null);
    setBusy(null);
    if (!res) toast(t("errors.sync.offline"));
    else if (!res.ok) toast(errorText(res));
    await load();
  };

  const cancel = async (id: string) => {
    setBusy(id);
    const res = await cancelScheduledMessage(id).catch(() => null);
    setBusy(null);
    if (!res) toast(t("errors.sync.offline"));
    else if (!res.ok) toast(errorText(res));
    await load();
  };

  const stop = async (series: string, id: string) => {
    setBusy(id);
    const res = await stopRepeating(series).catch(() => null);
    setBusy(null);
    if (!res) toast(t("errors.sync.offline"));
    else if (!res.ok) toast(errorText(res));
    await load();
  };

  if (mine.length === 0) return null;

  return (
    // It floats over the chat with the composer, under the composer's own layer: a menu opened from the composer covers it.
    // It starts where the message box starts (past the + button and its gap: 48px and 8px) and ends where the box ends.
    <section aria-label={t("thread.schedule.barTitle")} className="glass-strong relative z-0 mb-2 ms-14 flex flex-col gap-2 rounded-[20px] px-3.5 py-2.5 shadow-[0_18px_44px_-24px_rgb(0_0_0/0.45)]" data-scheduled-bar>
      <h3 className="flex items-center gap-2 text-[12.5px] font-medium text-muted-foreground">
        <Clock3 size={14} strokeWidth={2} aria-hidden /> {t("thread.schedule.barTitle")}
      </h3>
      <ul className="flex flex-col gap-2">
        {mine.map((r) => (
          <li key={r.id} className="flex items-center gap-3" data-scheduled-row>
            <div className="min-w-0 flex-1">
              <p dir="auto" className="truncate text-start text-[14px]">{words[r.messageId] ?? t("thread.schedule.hidden")}</p>
              {r.failed ? (
                <p className="text-[12.5px] leading-snug text-destructive">{errorText(failure(r.failed))}</p>
              ) : r.repeat ? (
                <p suppressHydrationWarning className="flex min-w-0 items-center gap-1 text-[12.5px] text-muted-foreground" data-repeat-line>
                  <Repeat2 size={13} strokeWidth={2} aria-hidden className="shrink-0" />
                  <span className="truncate">{t("thread.schedule.repeatNext", { rule: t(REPEAT_KEY[r.repeat]), when: `${format.date(r.sendAt)}, ${format.clock(r.sendAt)}` })}</span>
                </p>
              ) : (
                <p suppressHydrationWarning className="text-[12.5px] text-muted-foreground">{isWhenOnline(r.sendAt) ? t("thread.schedule.actionOnline") : t("thread.schedule.sendsAt", { when: `${format.date(r.sendAt)}, ${format.clock(r.sendAt)}` })}</p>
              )}
            </div>
            {r.series && r.repeat && !r.failed ? (
              <>
                <button disabled={busy === r.id} onClick={() => cancel(r.id)} className="hit-area relative h-8 shrink-0 rounded-full px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-foreground/[0.07] disabled:opacity-50">
                  {t("thread.schedule.skip")}
                </button>
                <button disabled={busy === r.id} onClick={() => r.series && void stop(r.series, r.id)} className="hit-area relative h-8 shrink-0 rounded-full px-3 text-[13px] text-muted-foreground transition-colors hover:bg-foreground/[0.07] disabled:opacity-50">
                  {t("thread.schedule.stop")}
                </button>
              </>
            ) : (
              <>
                <button disabled={busy === r.id} onClick={() => sendNow(r.id)} className="hit-area relative h-8 shrink-0 rounded-full px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-foreground/[0.07] disabled:opacity-50">
                  {t("thread.schedule.sendNow")}
                </button>
                <button disabled={busy === r.id} onClick={() => cancel(r.id)} className="hit-area relative h-8 shrink-0 rounded-full px-3 text-[13px] text-muted-foreground transition-colors hover:bg-foreground/[0.07] disabled:opacity-50">
                  {t("thread.schedule.cancel")}
                </button>
              </>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
