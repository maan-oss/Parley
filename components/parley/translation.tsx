"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Languages } from "lucide-react";
import { translateMessage } from "@/app/actions";
import { failure, type Failure } from "@/lib/i18n/errors";
import { nativeName } from "@/lib/meet";
import type { Chat, Message, State } from "@/lib/types";
import { usePrefs } from "./provider";
import { Spinner } from "./ui";
import { useI18n } from "./i18n";

// Translating messages for one reader. The text is asked for from the server (which checks the reader is in the
// chat, and caches the answer), and kept here for the session only. Nothing is written to the browser's storage.
//
// The target is the reader's first language in Meet people, or the app's own language when they have none.

type Entry =
  | { messageId: string; target: string; phase: "loading"; manual: boolean }
  | { messageId: string; target: string; phase: "done"; text: string; same: boolean; manual: boolean; open: boolean }
  | { messageId: string; target: string; phase: "failed"; error: Failure; manual: boolean };

const entries = new Map<string, Entry>();
const listeners = new Set<() => void>();

function changed() {
  for (const fn of listeners) fn();
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function translationTarget(state: Pick<State, "settings" | "meet">): string {
  return state.meet.languages[0] ?? state.settings.language;
}

// Asks for a translation unless one is already on its way or known for this target. `manual` means the reader
// asked for it from the menu, so a failure is shown under the message; automatic ones fail quietly.
// `text` is the message's words as this browser has them. Only an encrypted message needs it sent: the server holds no text for one.
export function requestTranslation(chatId: string, messageId: string, target: string, manual: boolean, text?: string): Promise<void> {
  const current = entries.get(messageId);
  if (current && current.target === target && (current.phase === "loading" || current.phase === "done")) {
    // Asked for by hand now: it stays on even if automatic translation is switched off later, and opens if it was closed.
    const reopen = current.phase === "done" && !current.open;
    if (manual && (!current.manual || reopen)) {
      entries.set(messageId, { ...current, manual: true, ...(current.phase === "done" ? { open: true } : {}) } as Entry);
      changed();
    }
    return Promise.resolve();
  }
  entries.set(messageId, { messageId, target, phase: "loading", manual });
  changed();
  return translateMessage(chatId, messageId, target, text).then(
    (res) => {
      // The reader may have asked for another language, or for it by hand, while this was on its way.
      const latest = entries.get(messageId);
      if (latest && latest.target !== target) return;
      const keep = latest?.manual ?? manual;
      entries.set(
        messageId,
        res.ok
          ? { messageId, target, phase: "done", text: res.translated.text, same: res.translated.same, manual: keep, open: true }
          : { messageId, target, phase: "failed", error: res, manual: keep },
      );
      changed();
    },
    () => {
      const latest = entries.get(messageId);
      if (latest && latest.target !== target) return;
      entries.set(messageId, { messageId, target, phase: "failed", error: failure("network"), manual: latest?.manual ?? manual });
      changed();
    },
  );
}

// The message's translation as it stands, read without subscribing (for the thread's menu, which is built on render).
export function translationEntry(messageId: string): Entry | undefined {
  return entries.get(messageId);
}

export function setTranslationOpen(messageId: string, open: boolean) {
  const current = entries.get(messageId);
  if (!current || current.phase !== "done") return;
  entries.set(messageId, { ...current, open });
  changed();
}

// The message's translation as it stands, for the thread's menu (which says "Show translation" or "Show original").
function useTranslationEntry(messageId: string): Entry | undefined {
  return useSyncExternalStore(
    subscribe,
    () => entries.get(messageId),
    () => undefined,
  );
}

// Under a text message: the translation, or a line saying it's on its way or couldn't be done. Automatic
// translation shows nothing unless it finishes with something to say.
export function TranslatedText({ chat, message, mine }: { chat: Chat; message: Message; mine: boolean }) {
  const prefs = usePrefs();
  const { t, errorText } = useI18n();
  const entry = useTranslationEntry(message.id);
  const target = translationTarget(prefs);
  const auto = !!chat.autoTranslate && !mine && !message.deleted && message.kind === "text" && !!message.body;

  useEffect(() => {
    if (!auto) return;
    if (entry && entry.target === target) return;
    void requestTranslation(chat.id, message.id, target, false, message.body);
  }, [auto, chat.id, entry, message.body, message.id, target]);

  if (!entry || entry.target !== target) return null;
  // Automatic translations show only while the chat has them on; one the reader asked for stays.
  if (!entry.manual && !auto) return null;
  const language = nativeName(target);

  if (entry.phase === "loading") {
    return (
      <span role="status" className="mt-1.5 flex items-center gap-2 border-t border-foreground/[0.08] pt-1.5 text-[12.5px] text-muted-foreground">
        <Spinner size={12} />
        {t("meet.translate.loading")}
      </span>
    );
  }

  if (entry.phase === "failed") {
    if (!entry.manual) return null;
    return <span className="mt-1.5 block border-t border-foreground/[0.08] pt-1.5 text-[12.5px] text-muted-foreground">{errorText(entry.error)}</span>;
  }

  if (entry.same) {
    if (!entry.manual) return null;
    return <span className="mt-1.5 block border-t border-foreground/[0.08] pt-1.5 text-[12.5px] text-muted-foreground">{t("meet.translate.same", { language })}</span>;
  }

  if (!entry.open) {
    return (
      <button
        type="button"
        onClick={() => setTranslationOpen(message.id, true)}
        className="mt-1.5 flex items-center gap-1.5 border-t border-foreground/[0.08] pt-1.5 text-[12.5px] font-medium text-(--metal-text) outline-none focus-visible:underline"
      >
        <Languages size={13} strokeWidth={1.9} aria-hidden />
        {t("meet.translate.showTranslation")}
      </button>
    );
  }

  return (
    <span className="mt-1.5 block border-t border-foreground/[0.08] pt-1.5">
      <span className="flex items-center justify-between gap-3 text-[12px] font-medium text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <Languages size={13} strokeWidth={1.9} aria-hidden />
          {t("meet.translate.label", { language })}
        </span>
        <button type="button" onClick={() => setTranslationOpen(message.id, false)} className="font-medium text-(--metal-text) outline-none focus-visible:underline">
          {t("meet.translate.showOriginal")}
        </button>
      </span>
      <span dir="auto" className="mt-0.5 block text-start text-[0.9375rem] leading-[1.42] [overflow-wrap:anywhere] whitespace-pre-wrap">
        {entry.text}
      </span>
    </span>
  );
}
