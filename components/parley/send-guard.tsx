"use client";

import { useState, type ReactNode } from "react";
import { ShieldAlert } from "lucide-react";
import type { Chat } from "@/lib/types";
import { privateIn, type PrivateKind } from "@/lib/identity-guard";
import { scamSignals } from "@/lib/scam";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { Button, Sheet } from "./ui";

// The check before a private number leaves (lib/identity-guard.ts): a card number, a one-time code, a password or an ID
// number. The words stay in the box and nothing is sent until the person picks Send anyway. On by default; Settings → Safety
// turns it off. Read on this device only.
export function useSendGuard(chat: Chat): { check: (body: string, go: () => void) => boolean; sheet: ReactNode } {
  const { state } = useApp();
  const { t } = useI18n();
  const [ask, setAsk] = useState<{ kind: PrivateKind; go: () => void } | null>(null);

  // A short number reads as a one-time code only where a code is at risk: a chat someone outside your contacts started, or one
  // where someone else asked for a code.
  const codeRisk = () => {
    if (chat.screen) return true;
    const theirs = (state.messages[chat.id] ?? []).filter((m) => m.senderId !== state.me.id && m.kind === "text" && !m.deleted).slice(-20);
    return scamSignals(theirs.map((m) => m.body)).includes("codes");
  };

  const check = (body: string, go: () => void) => {
    if (state.settings.sendGuard === false) return false;
    const kind = privateIn(body, codeRisk());
    if (!kind) return false;
    setAsk({ kind, go });
    return true;
  };

  const line = !ask
    ? ""
    : ask.kind === "card"
      ? t("thread.guard.card")
      : ask.kind === "code"
        ? t("thread.guard.code")
        : ask.kind === "password"
          ? t("thread.guard.password")
          : t("thread.guard.id");

  const sheet = (
    <Sheet open={!!ask} onClose={() => setAsk(null)} title={line} layer="z-[80]">
      <div data-send-guard={ask?.kind} className="flex flex-col gap-4 px-5 pt-0.5 pb-6">
        <p className="flex items-start gap-2.5 rounded-2xl bg-(--danger)/[0.07] px-3.5 py-3 text-[14px] leading-relaxed text-foreground/85">
          <ShieldAlert size={17} className="mt-0.5 shrink-0 text-(--danger)" aria-hidden />
          {t("thread.guard.body")}
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          <Button
            variant="glass"
            onClick={() => {
              const go = ask?.go;
              setAsk(null);
              go?.();
            }}
          >
            {t("thread.guard.send")}
          </Button>
          <Button variant="metal" autoFocus onClick={() => setAsk(null)}>
            {t("thread.guard.keep")}
          </Button>
        </div>
      </div>
    </Sheet>
  );
  return { check, sheet };
}
