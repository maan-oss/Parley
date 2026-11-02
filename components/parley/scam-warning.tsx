"use client";

import { useState, useSyncExternalStore } from "react";
import * as motion from "motion/react-m";
import { ShieldAlert } from "lucide-react";
import type { Chat } from "@/lib/types";
import { useApp } from "./provider";
import { useT } from "./i18n";
import { ReportSheet } from "./chat-controls";
import { spring } from "./ui";
import { spaced } from "@/lib/account-space";

// "Trust this chat" is kept on this device only: a convenience, not part of the account. The warning comes back
// on another browser, which is the safer way round. Each account on this browser keeps its own (lib/account-space.ts).
const trustKey = (chatId: string) => spaced(`parley:trusted:${chatId}`);

function trustedHere(chatId: string): boolean {
  try {
    return localStorage.getItem(trustKey(chatId)) === "1";
  } catch {
    return false;
  }
}

// Tells the band on this page that the choice changed (storage events only reach other tabs).
const TRUST_CHANGED = "parley:trust-changed";

function subscribeTrust(onChange: () => void): () => void {
  window.addEventListener(TRUST_CHANGED, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(TRUST_CHANGED, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function rememberTrust(chatId: string): void {
  try {
    localStorage.setItem(trustKey(chatId), "1");
  } catch {
    // Storage can be blocked. The warning then stays until the chat is reloaded and trusted again.
    return;
  }
  window.dispatchEvent(new Event(TRUST_CHANGED));
}

// The band shown above the messages of a chat that someone outside your contacts started, when what they wrote looks
// like a scam (lib/scam.ts decides that). It offers Block, Report, or Trust this chat, and never sends anything itself.
export function ScamWarning({ chat, partnerId, partnerName }: { chat: Chat; partnerId: string; partnerName: string }) {
  const { act } = useApp();
  const t = useT();
  // Read from this browser's storage as the page draws. The server draws the band as not trusted.
  const trusted = useSyncExternalStore(subscribeTrust, () => trustedHere(chat.id), () => false);
  const [reporting, setReporting] = useState(false);

  if (trusted) return null;
  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={spring}
        className="banner-band w-full"
        role="note"
        aria-label={t("thread.scam.title")}
      >
        <div className="mx-auto flex w-full max-w-[860px] flex-col gap-2.5 px-4 pt-2.5 pb-3">
          <div className="flex items-start gap-3">
            <span className="metal grid size-8 shrink-0 place-items-center rounded-full">
              <ShieldAlert size={15} />
            </span>
            <span className="min-w-0 flex-1 text-[13.5px] leading-snug">
              <span className="block font-semibold">{t("thread.scam.title")}</span>
              <span className="text-muted-foreground">{t("thread.scam.body", { name: partnerName })}</span>
            </span>
          </div>
          <div className="flex flex-wrap gap-2 ps-11">
            <button
              type="button"
              onClick={() => act({ type: "block", userId: partnerId, value: true })}
              className="rounded-full border border-foreground/[0.14] px-3.5 py-1.5 text-[13px] font-medium transition-colors hover:bg-foreground/[0.04]"
            >
              {t("thread.scam.block")}
            </button>
            <button
              type="button"
              onClick={() => setReporting(true)}
              className="rounded-full border border-foreground/[0.14] px-3.5 py-1.5 text-[13px] font-medium transition-colors hover:bg-foreground/[0.04]"
            >
              {t("thread.scam.report")}
            </button>
            <button
              type="button"
              onClick={() => rememberTrust(chat.id)}
              className="rounded-full px-3.5 py-1.5 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-foreground/[0.04]"
            >
              {t("thread.scam.trust")}
            </button>
          </div>
        </div>
      </motion.div>
      {reporting && <ReportSheet chat={chat} then={null} onClose={() => setReporting(false)} onGone={() => setReporting(false)} />}
    </>
  );
}
