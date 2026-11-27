"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Languages } from "lucide-react";
import { serverTranslationOn, translateMessage } from "@/app/actions";
import { failure, type ErrorCode, type Failure } from "@/lib/i18n/errors";
import { nativeName } from "@/lib/meet";
import { inPhoneApp } from "@/lib/native/plugin";
import type { Chat, Message, State } from "@/lib/types";
import { useApp, usePrefs } from "./provider";
import { Button, Sheet, Spinner } from "./ui";
import { useI18n } from "./i18n";
import { deviceEngine, deviceTranslates, translateOnDevice } from "./translate-device";

// Translating messages for one reader, in this order:
// 1. On this device (translate-device.ts): ML Kit in the Android app, the browser's own translator on a computer. The
//    words never leave the device; a language's model is downloaded the first time, with its progress shown here.
// 2. Only when the device can't: Parley's server, which needs the words sent to it. That is a hole in end-to-end
//    encryption, so the reader is asked once per chat first, and their answer is kept with the chat (Chat.serverTranslate).
// Translating a whole chat as messages arrive (Chat.autoTranslate) goes the same way. A translation is kept here for the
// visit only; nothing is written to the browser's storage.
//
// The target is the reader's first language in Meet people, or the app's own language when they have none.

// Where the words were translated: in the Android app, in this browser, or on Parley's server.
type TranslatedWhere = "phone" | "device" | "server";

export interface TranslationAsk {
  chatId: string;
  messageId: string;
  target: string;
  // The reader asked for it (from the menu, or with a tap under the message), so a failure is shown under the message;
  // automatic ones fail quietly.
  manual: boolean;
  // The message's words as this browser has them. The server needs them for an encrypted message: it holds no text for one.
  text: string;
  // The reader's answer for this chat about Parley's server, as the chat has it: yes, no, or not asked yet.
  server: boolean | undefined;
}

type Base = { messageId: string; target: string; manual: boolean };
type Entry =
  // `progress` is set while a language is downloading: how far, 0 to 1, or null when the device doesn't say.
  | (Base & { phase: "loading"; progress?: number | null })
  // The browser needs a tap before it gets this language ready.
  | (Base & { phase: "tap"; ask: TranslationAsk })
  // Waiting for the reader's answer about Parley's server.
  | (Base & { phase: "asking"; ask: TranslationAsk })
  // The reader said not now: nothing is shown.
  | (Base & { phase: "declined" })
  | (Base & { phase: "done"; text: string; same: boolean; open: boolean; where: TranslatedWhere })
  | (Base & { phase: "failed"; error: Failure });

const entries = new Map<string, Entry>();
const listeners = new Set<() => void>();
// Answers given in this visit, for the moment before the chat's own setting has caught up, and for a question closed
// without an answer (which counts as not now until the next visit, so new messages don't ask again and again).
const answers = new Map<string, boolean>();
// Translations held for the question about Parley's server, by chat. The chat's thread shows the question while any wait.
const waiting = new Map<string, TranslationAsk[]>();

function changed() {
  for (const fn of listeners) fn();
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

function put(entry: Entry) {
  entries.set(entry.messageId, entry);
  changed();
}

export function translationTarget(state: Pick<State, "settings" | "meet">): string {
  return state.meet.languages[0] ?? state.settings.language;
}

// Asks for a translation unless one is already on its way or known for this target. A failed, declined or waiting-for-a-tap
// one is tried again only when the reader asks.
export function requestTranslation(ask: TranslationAsk): Promise<void> {
  const current = entries.get(ask.messageId);
  if (current && current.target === ask.target) {
    if (current.phase === "loading" || current.phase === "done" || current.phase === "asking") {
      // Asked for by hand now: it stays on even if automatic translation is switched off later, and opens if it was closed.
      const reopen = current.phase === "done" && !current.open;
      if (ask.manual && (!current.manual || reopen)) put({ ...current, manual: true, ...(current.phase === "done" ? { open: true } : {}) } as Entry);
      return Promise.resolve();
    }
    // A message left untranslated after "Not now" goes ahead once the chat's answer has become yes.
    const nowAllowed = current.phase === "declined" && ask.server === true;
    if (!ask.manual && !nowAllowed) return Promise.resolve();
  }
  return run(ask);
}

// Whether the entry is still the one this ask made: the reader may have asked for another language meanwhile.
function current(ask: TranslationAsk): Entry | undefined {
  const e = entries.get(ask.messageId);
  return e && e.target === ask.target ? e : undefined;
}

function fail(ask: TranslationAsk, code: ErrorCode | Failure) {
  const manual = current(ask)?.manual ?? ask.manual;
  put({ messageId: ask.messageId, target: ask.target, phase: "failed", error: typeof code === "string" ? failure(code) : code, manual });
}

async function run(ask: TranslationAsk): Promise<void> {
  put({ messageId: ask.messageId, target: ask.target, phase: "loading", manual: ask.manual });
  const engine = deviceEngine();
  if (engine) {
    const out = await translateOnDevice(ask.text, ask.target, (progress) => {
      const e = current(ask);
      if (e?.phase === "loading") put({ ...e, progress });
    });
    const e = current(ask);
    if (!e) return;
    const manual = e.manual;
    switch (out.kind) {
      case "done":
        put({ messageId: ask.messageId, target: ask.target, phase: "done", text: out.text, same: out.same, manual, open: true, where: engine === "phone" ? "phone" : "device" });
        // One tap gets a language ready for every message that was waiting on it.
        retryTaps();
        return;
      case "tap":
        put({ messageId: ask.messageId, target: ask.target, phase: "tap", manual, ask });
        return;
      case "unknown":
        fail(ask, "meet.translateUnknown");
        return;
      case "failed":
        fail(ask, "meet.translateFailed");
        return;
      case "none":
        break;
    }
  }
  await viaServer(ask, engine !== null);
}

function retryTaps() {
  for (const e of entries.values()) if (e.phase === "tap") void run({ ...e.ask, manual: e.manual });
}

let offered: Promise<boolean> | null = null;
function serverOffers(): Promise<boolean> {
  offered ??= serverTranslationOn().catch(() => {
    // Not known (no network): asked anyway, and the translation itself then says what went wrong.
    offered = null;
    return true;
  });
  return offered;
}

// Whether anything can translate here: this device (ML Kit in the Android app, the browser's own translator on a computer)
// or Parley's server. Where neither can (a phone's browser, with the server's translation off), nothing offers to
// translate, rather than offering and then saying it can't. `device`: only this device counts (a draft is translated
// before it is sent, so it never goes to the server).
let serverCan: boolean | null = null;
let deviceCan: boolean | null = null;
let asked = false;
const canListeners = new Set<() => void>();
function watchCan(listener: () => void) {
  canListeners.add(listener);
  if (!asked) {
    asked = true;
    const told = () => {
      for (const l of canListeners) l();
    };
    void deviceTranslates()
      .catch(() => false)
      .then((yes) => {
        deviceCan = yes;
        told();
      });
    void serverOffers().then((yes) => {
      serverCan = yes;
      told();
    });
  }
  return () => canListeners.delete(listener);
}
export function useTranslates(device = false): boolean {
  return useSyncExternalStore(
    watchCan,
    // Until the device has answered, an engine it has counts.
    () => (deviceCan ?? !!deviceEngine()) || (!device && serverCan === true),
    () => false,
  );
}

async function viaServer(ask: TranslationAsk, deviceTried: boolean): Promise<void> {
  const choice = ask.server ?? answers.get(ask.chatId);
  if (choice === true) return fromServer(ask);
  // "Not now" stands for messages that arrive; a reader asking for one by hand is asked again.
  if (choice === false && !ask.manual) {
    put({ messageId: ask.messageId, target: ask.target, phase: "declined", manual: false });
    return;
  }
  if (!(await serverOffers())) {
    if (current(ask)) fail(ask, deviceTried ? "meet.translateNotHere" : "meet.translateOff");
    return;
  }
  const e = current(ask);
  if (!e) return;
  waiting.set(ask.chatId, [...(waiting.get(ask.chatId) ?? []).filter((w) => w.messageId !== ask.messageId), ask]);
  put({ messageId: ask.messageId, target: ask.target, phase: "asking", manual: e.manual, ask });
}

async function fromServer(ask: TranslationAsk): Promise<void> {
  const before = current(ask);
  put({ messageId: ask.messageId, target: ask.target, phase: "loading", manual: before?.manual ?? ask.manual });
  try {
    const res = await translateMessage(ask.chatId, ask.messageId, ask.target, ask.text);
    const e = current(ask);
    if (!e) return;
    if (res.ok) put({ messageId: ask.messageId, target: ask.target, phase: "done", text: res.translated.text, same: res.translated.same, manual: e.manual, open: true, where: "server" });
    else fail(ask, res);
  } catch {
    if (current(ask)) fail(ask, "network");
  }
}

// The reader's answer to the question about Parley's server: the translations that waited for it go ahead or stay as
// they are. The question component saves a real answer with the chat; closing the sheet without one saves nothing.
function answer(chatId: string, yes: boolean) {
  const list = waiting.get(chatId) ?? [];
  waiting.delete(chatId);
  answers.set(chatId, yes);
  for (const ask of list) {
    const e = current(ask);
    if (e?.phase !== "asking") continue;
    if (yes) void fromServer({ ...ask, manual: e.manual });
    else put({ messageId: ask.messageId, target: ask.target, phase: "declined", manual: e.manual });
  }
  changed();
}

// A change to the chat's answer made elsewhere (the chat's Translation sheet), so this visit follows it at once.
export function rememberServerAnswer(chatId: string, yes: boolean) {
  answers.set(chatId, yes);
}

// The message's translation as it stands, read without subscribing (for the thread's menu, which is built on render).
export function translationEntry(messageId: string): Entry | undefined {
  return entries.get(messageId);
}

export function setTranslationOpen(messageId: string, open: boolean) {
  const current = entries.get(messageId);
  if (!current || current.phase !== "done") return;
  put({ ...current, open });
}

function useTranslationEntry(messageId: string): Entry | undefined {
  return useSyncExternalStore(
    subscribe,
    () => entries.get(messageId),
    () => undefined,
  );
}

// The question, once per chat, before a message's words go to Parley's server. Shown by the chat's thread while a
// translation waits for it.
export function ServerTranslateQuestion({ chatId }: { chatId: string }) {
  const { act } = useApp();
  const { t } = useI18n();
  const open = useSyncExternalStore(
    subscribe,
    () => waiting.has(chatId),
    () => false,
  );
  const decide = (yes: boolean) => {
    answer(chatId, yes);
    act({ type: "chat", chatId, patch: { serverTranslate: yes } });
  };
  return (
    <Sheet open={open} onClose={() => answer(chatId, false)} title={t("meet.translate.serverTitle")}>
      <div className="flex flex-col gap-4 px-5 pt-0.5 pb-6">
        <p className="text-[14.5px] leading-relaxed text-muted-foreground">{t(inPhoneApp() ? "meet.translate.serverBodyPhone" : "meet.translate.serverBody")}</p>
        <div className="grid grid-cols-2 gap-2.5">
          <Button variant="glass" onClick={() => decide(false)}>
            {t("meet.translate.notNow")}
          </Button>
          <Button variant="metal" onClick={() => decide(true)}>
            {t("meet.translate.action")}
          </Button>
        </div>
      </div>
    </Sheet>
  );
}

const LINE = "mt-1.5 border-t border-foreground/[0.08] pt-1.5 text-[12.5px]";

// Under a text message: the translation, or a line saying it's on its way or couldn't be done. Automatic
// translation shows nothing unless it finishes with something to say.
export function TranslatedText({ chat, message, mine }: { chat: Chat; message: Message; mine: boolean }) {
  const prefs = usePrefs();
  const { t, errorText, locale } = useI18n();
  const entry = useTranslationEntry(message.id);
  const target = translationTarget(prefs);
  const auto = !!chat.autoTranslate && !mine && !message.deleted && message.kind === "text" && !!message.body;

  useEffect(() => {
    if (!auto) return;
    if (entry && entry.target === target && !(entry.phase === "declined" && chat.serverTranslate === true)) return;
    void requestTranslation({ chatId: chat.id, messageId: message.id, target, manual: false, text: message.body, server: chat.serverTranslate });
  }, [auto, chat.id, chat.serverTranslate, entry, message.body, message.id, target]);

  if (!entry || entry.target !== target) return null;
  // Automatic translations show only while the chat has them on; one the reader asked for stays.
  if (!entry.manual && !auto) return null;
  const language = nativeName(target);
  // In the Android app the words say "phone". Its downloads (ML Kit's) don't say how far they have got; a browser's do.
  const phone = inPhoneApp();

  if (entry.phase === "loading") {
    const downloading = entry.progress !== undefined;
    const percent = typeof entry.progress === "number" ? new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(entry.progress) : null;
    return (
      <span role="status" className={`${LINE} flex items-center gap-2 text-muted-foreground`}>
        <Spinner size={12} />
        {!downloading
          ? t("meet.translate.loading")
          : phone
            ? t("meet.translate.downloadingPhone", { language })
            : percent
              ? t("meet.translate.downloadingPercent", { language, percent })
              : t("meet.translate.downloading", { language })}
      </span>
    );
  }

  if (entry.phase === "asking" || entry.phase === "declined") return null;

  // The browser gets a language ready only inside a tap: one tap here does it for every message waiting on it.
  if (entry.phase === "tap") {
    return (
      <button
        type="button"
        onClick={() => void requestTranslation({ ...entry.ask, manual: true })}
        className={`${LINE} flex items-center gap-1.5 font-medium text-(--metal-text) outline-none focus-visible:underline`}
      >
        <Languages size={13} strokeWidth={1.9} aria-hidden />
        {t("meet.translate.tapToStart", { language })}
      </button>
    );
  }

  if (entry.phase === "failed") {
    if (!entry.manual) return null;
    return <span className={`${LINE} block text-muted-foreground`}>{errorText(entry.error)}</span>;
  }

  if (entry.same) {
    if (!entry.manual) return null;
    return <span className={`${LINE} block text-muted-foreground`}>{t("meet.translate.same", { language })}</span>;
  }

  if (!entry.open) {
    return (
      <button
        type="button"
        onClick={() => setTranslationOpen(message.id, true)}
        className={`${LINE} flex items-center gap-1.5 font-medium text-(--metal-text) outline-none focus-visible:underline`}
      >
        <Languages size={13} strokeWidth={1.9} aria-hidden />
        {t("meet.translate.showTranslation")}
      </button>
    );
  }

  const where = entry.where === "server" ? "meet.translate.labelServer" : entry.where === "phone" ? "meet.translate.labelPhone" : "meet.translate.labelDevice";
  return (
    <span className="mt-1.5 block border-t border-foreground/[0.08] pt-1.5">
      <span className="flex items-center justify-between gap-3 text-[12px] font-medium text-muted-foreground">
        <span className="flex min-w-0 items-center gap-1.5">
          <Languages size={13} strokeWidth={1.9} className="shrink-0" aria-hidden />
          {t(where, { language })}
        </span>
        <button type="button" onClick={() => setTranslationOpen(message.id, false)} className="shrink-0 font-medium text-(--metal-text) outline-none focus-visible:underline">
          {t("meet.translate.showOriginal")}
        </button>
      </span>
      <span dir="auto" className="mt-0.5 block text-start text-[0.9375rem] leading-[1.42] [overflow-wrap:anywhere] whitespace-pre-wrap">
        {entry.text}
      </span>
    </span>
  );
}
