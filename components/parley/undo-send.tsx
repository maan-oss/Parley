"use client";

// Just sent: for a few seconds it can be taken back, from everyone, with nothing left where it was (lib/message-policy.ts). A small
// pill over the start of the message box, its ring running out. Words taken back go in the box again.

import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useEffect, useState } from "react";
import { Undo2 } from "lucide-react";
import { UNDO_SHOWN_MS } from "@/lib/message-policy";
import type { Id } from "@/lib/types";
import { useI18n } from "./i18n";
import { fadeFast } from "./ui";

export interface JustSent {
  id: Id;
  words?: string;
}

export function UndoSend({ sent, onUndo, onDone }: { sent: JustSent | null; onUndo: (s: JustSent) => void; onDone: () => void }) {
  const { t } = useI18n();
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (!sent || held) return;
    const id = window.setTimeout(onDone, UNDO_SHOWN_MS);
    return () => window.clearTimeout(id);
  }, [sent, held, onDone]);
  return (
    <AnimatePresence>
      {sent && (
        <motion.button
          key={sent.id}
          type="button"
          data-undo-send
          aria-label={t("settings.chats.undoSend")}
          onMouseDown={(e) => e.preventDefault()}
          onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
          onPointerLeave={() => setHeld(false)}
          onClick={() => {
            // Gone from under the mouse, it never hears it leave.
            setHeld(false);
            onUndo(sent);
          }}
          initial={{ opacity: 0, transform: "translateY(12px) scale(0.8)" }}
          animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
          exit={{ opacity: 0, transform: "translateY(8px) scale(0.85)", transition: fadeFast }}
          transition={{ type: "spring", visualDuration: 0.32, bounce: 0.2 }}
          className="glass-strong absolute start-0 bottom-[calc(100%+8px)] z-10 flex h-9 items-center gap-[7px] rounded-full ps-2 pe-3.5 text-[14.5px] font-semibold shadow-[0_10px_26px_-16px_rgb(0_0_0/0.5)] active:scale-[0.96]"
        >
          <span className="relative grid size-[22px] place-items-center">
            <svg viewBox="0 0 22 22" aria-hidden className="absolute inset-0 -rotate-90">
              <circle cx="11" cy="11" r="10" fill="none" stroke="currentColor" strokeOpacity="0.14" strokeWidth="2" />
              <circle cx="11" cy="11" r="10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" pathLength={100} strokeDasharray="100 100" style={{ animation: `undo-ring ${UNDO_SHOWN_MS}ms linear forwards`, animationPlayState: held ? "paused" : "running" }} />
            </svg>
            <Undo2 size={11} strokeWidth={2.6} />
          </span>
          {t("chats.plan.undo")}
        </motion.button>
      )}
    </AnimatePresence>
  );
}
