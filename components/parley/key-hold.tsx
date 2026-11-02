"use client";

import { useEffect, useRef, useState } from "react";
import * as motion from "motion/react-m";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { KEYS_EVENT, heldSince, releaseHold } from "@/lib/e2e/key-notices";
import type { Chat, Id } from "@/lib/types";
import { useI18n } from "./i18n";
import { useApp, useOutbox } from "./provider";
import { Button, spring } from "./ui";

// Hold messages on a new safety number (Settings → Account → Security; strict mode turns it on). When a contact this device
// verified has a new safety number, messages to them wait in the chat (lib/e2e/client.ts stops them before they are sealed,
// and they stay on screen as not sent). This card sits over the message box until the person checks the number again (the
// safety number sheet; a match or Mark as verified ends the hold) or chooses Send anyway. Either way, what waited goes then.

// When the hold on this person started, or null. Follows changes from the safety number sheet and from new device lists.
export function useKeyHold(userId: Id | undefined): number | null {
  const [value, setValue] = useState<{ id: Id; at: number | null } | null>(null);
  useEffect(() => {
    if (!userId) return;
    let alive = true;
    const read = () => void heldSince(userId).then((at) => alive && setValue({ id: userId, at }));
    read();
    const on = (e: Event) => {
      if ((e as CustomEvent<string>).detail === userId) read();
    };
    window.addEventListener(KEYS_EVENT, on);
    return () => {
      alive = false;
      window.removeEventListener(KEYS_EVENT, on);
    };
  }, [userId]);
  return value && value.id === userId ? value.at : null;
}

// The messages this chat holds back for the new safety number, sent once the hold ends. Mounted with the chat, so a hold that
// ends while the chat is open (verified on the sheet, or Send anyway) lets them go at once.
export function useReleaseHeld(chatId: Id, held: number | null): void {
  const { retrySend } = useApp();
  const outbox = useOutbox();
  const was = useRef(held);
  useEffect(() => {
    const before = was.current;
    was.current = held;
    if (before === null || held !== null) return;
    for (const o of Object.values(outbox)) if (o.message.chatId === chatId && o.error?.code === "e2e.keyHeld") retrySend(o.message.id);
  }, [held, chatId, outbox, retrySend]);
}

export function KeyHoldPanel({ chat, name, partner, onCheck }: { chat: Chat; name: string; partner: Id; onCheck: () => void }) {
  const { t } = useI18n();
  const outbox = useOutbox();
  const waiting = Object.values(outbox).filter((o) => o.message.chatId === chat.id && o.error?.code === "e2e.keyHeld").length;
  return (
    <motion.section
      key="key-hold"
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={spring}
      role="region"
      aria-label={t("thread.keyHold.panel")}
      data-key-hold
      className="glass-strong pointer-events-auto mx-auto mb-2 w-[calc(100%-24px)] max-w-[720px] overflow-hidden rounded-[24px] shadow-[0_18px_44px_-24px_rgb(0_0_0/0.45)]"
    >
      <div className="flex items-start gap-3 px-4 pt-3.5 pb-3">
        <span className="metal grid size-9 shrink-0 place-items-center rounded-full" aria-hidden>
          <ShieldAlert size={17} strokeWidth={2} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[14.5px] leading-snug font-semibold">{t("thread.keyHold.title", { name })}</h2>
          <p className="mt-0.5 text-[13px] leading-snug text-muted-foreground">
            {waiting > 0 ? t("thread.keyHold.waiting", { count: waiting }) : t("thread.keyHold.explain", { name })}
          </p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-1.5 px-3 pb-3 md:flex md:flex-row-reverse md:items-center md:gap-2">
        <Button className="md:min-w-[148px]" onClick={onCheck}>
          <ShieldCheck size={16} strokeWidth={2.1} aria-hidden /> {t("thread.keyHold.check")}
        </Button>
        <Button variant="glass" className="md:min-w-[132px]" onClick={() => void releaseHold(partner)}>
          {t("thread.keyHold.sendAnyway")}
        </Button>
      </div>
    </motion.section>
  );
}
