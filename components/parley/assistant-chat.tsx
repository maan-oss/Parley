"use client";

// The Parley AI chat (/chats/parley-ai): ask the on-device model anything, as Meta AI sits in WhatsApp's chat list, except
// that it runs on this device (lib/assistant/engine.ts), so what you ask never leaves it and it answers with no connection.
// The conversation is kept on this device only (lib/assistant/conversation.ts). Each question goes to the model with the
// expert packs the router picks for it (lib/assistant/packs.ts), and the answer streams into its bubble.

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { ArrowLeft, Copy, EllipsisVertical, RotateCw, Send, Settings2, Square, Trash2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { copyToClipboard } from "@/lib/clipboard";
import { AUTO_BUBBLE, bubbleColourStyle, bubbleShape, chatBubble } from "@/lib/bubbles";
import { chatPrompt, cleanAnswer, routeLines, type Turn } from "@/lib/assistant/ask";
import { conversation } from "@/lib/assistant/conversation";
import { MODELS, generate, installedPacks, packsUsed } from "@/lib/assistant/engine";
import { packLabel, route, type Pack } from "@/lib/assistant/packs";
import { languageInfo } from "@/lib/i18n";
import { inPhoneApp } from "@/lib/native/plugin";
import { ActionMenu, ConfirmSheet, IconButton, Spinner, spring, useIsDesktop, type MenuItem } from "./ui";
import { useApp, uid } from "./provider";
import { useI18n } from "./i18n";
import { useAppRouter } from "./app-nav";
import { DOWNLOADED, EngineCard, useEngine } from "./catch-up";
import { Tail } from "./bubble-tail";
import { AssistantAvatar } from "./assistant-avatar";

// The answer being written, if any. One Parley AI chat shows at a time, so it lives here rather than in the component.
const writing: { now: AbortController | null } = { now: null };
const stopWriting = () => writing.now?.abort();
const startWriting = () => (writing.now = new AbortController());
const doneWriting = (ctrl: AbortController) => {
  if (writing.now === ctrl) writing.now = null;
};

function newTurn(role: Turn["role"], text: string): Turn {
  return { id: uid(), role, text, at: Date.now() };
}

export function useConversation(): Turn[] {
  return useSyncExternalStore(conversation.subscribe, conversation.snapshot, conversation.server);
}

export function AssistantThread({ className }: { className?: string }) {
  const { state, toast } = useApp();
  const { t, lang, locale, format, dir } = useI18n();
  const router = useAppRouter();
  const desktop = useIsDesktop();
  const phone = inPhoneApp() || !desktop;
  const engine = useEngine();
  const turns = useConversation();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [focus, setFocus] = useState<{ turn: Turn; x: number; y: number } | null>(null);
  const [confirm, setConfirm] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const downloaded = DOWNLOADED.has(engine.phase);
  const info = MODELS[engine.choice];
  const size = format.bytes(engine.size || info.bytes);
  const bubbleChoice = chatBubble(undefined, state.settings.bubbleDefault);
  const last = turns.at(-1);

  // Stays at the newest message as answers stream in.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "auto" });
  }, [turns.length, last?.text]);

  // Leaving the chat stops an answer partway, and keeps what was written.
  useEffect(() => stopWriting, []);

  const answer = async (history: Turn[]) => {
    const reply = newTurn("assistant", "");
    conversation.add(reply);
    setBusy(reply.id);
    const ctrl = startWriting();
    const packs = route(routeLines(history), installedPacks(), history.filter((t) => t.role === "user").at(-1)?.text ?? "");
    const prompt = chatPrompt(history, {
      me: state.me.name.split(" ")[0] || state.me.name,
      language: languageInfo(lang).name,
      today: new Intl.DateTimeFormat("en", { dateStyle: "full" }).format(new Date()),
    });
    let raw = "";
    let shown = 0;
    try {
      for await (const piece of generate(prompt, ctrl.signal, packs, { maxTokens: 512, temperature: 0.6 })) {
        raw += piece;
        // A few dozen updates a second at most: every new word, not every token.
        if (raw.length - shown > 6 || /\s$/.test(piece)) {
          shown = raw.length;
          conversation.update(reply.id, { text: cleanAnswer(raw) });
        }
      }
      const used = packsUsed(packs).map((p) => p.id);
      const final = cleanAnswer(raw);
      if (!final && !ctrl.signal.aborted) conversation.remove(reply.id);
      else conversation.update(reply.id, { text: final, stopped: ctrl.signal.aborted || undefined, packs: used.length ? used : undefined });
      if (!final && !ctrl.signal.aborted) toast(t("assistant.chatFailed"));
    } catch {
      const final = cleanAnswer(raw);
      if (final) conversation.update(reply.id, { text: final, stopped: true });
      else conversation.remove(reply.id);
      if (!ctrl.signal.aborted) toast(t("assistant.chatFailed"));
    } finally {
      doneWriting(ctrl);
      setBusy(null);
    }
  };

  const ask = (words: string) => {
    const q = words.trim();
    if (!q || busy || !downloaded) return;
    const turn = newTurn("user", q);
    conversation.add(turn);
    setText("");
    void answer([...conversation.snapshot()]);
  };

  // Asks the question before an answer again, in place of that answer.
  const retry = (answerId: string) => {
    if (busy) return;
    const all = conversation.snapshot();
    const at = all.findIndex((x) => x.id === answerId);
    if (at < 0) return;
    conversation.remove(answerId);
    void answer(all.slice(0, at));
  };

  const headerItems: MenuItem[] = [
    { key: "settings", label: t("assistant.chatSettings"), icon: Settings2, onSelect: () => router.push("/settings/chats") },
    ...(turns.length ? [{ key: "clear", label: t("assistant.chatClear"), icon: Trash2, danger: true, divider: true, onSelect: () => setConfirm(true) } satisfies MenuItem] : []),
  ];
  const turnItems = (turn: Turn): MenuItem[] => [
    { key: "copy", label: t("assistant.chatCopy"), icon: Copy, onSelect: () => void copyToClipboard(turn.text).then((ok) => toast(t(ok ? "assistant.chatCopied" : "common.copyFailed"))) },
    ...(turn.role === "assistant" && !busy && turn.id === last?.id ? [{ key: "retry", label: t("assistant.chatRetry"), icon: RotateCw, onSelect: () => retry(turn.id) } satisfies MenuItem] : []),
  ];
  const suggestions = [t("assistant.chatSuggest1"), t("assistant.chatSuggest2"), t("assistant.chatSuggest3"), t("assistant.chatSuggest4")];
  const byId = new Map(installedPacks().map((p) => [p.id, p]));
  const hasWords = !!text.trim();

  return (
    <section className={cn("flex min-h-0 min-w-0 flex-1 flex-col", className)} aria-label={t("assistant.chatLabel")}>
      <div
        data-chat-bubble={bubbleShape(bubbleChoice)}
        className="relative flex min-h-0 flex-1 flex-col"
        style={bubbleChoice === AUTO_BUBBLE ? undefined : bubbleColourStyle(bubbleChoice)}
      >
        <header className="glass-strong relative z-20 flex items-center gap-2 border-b border-foreground/[0.06] px-2 pt-[calc(env(safe-area-inset-top)+8px)] pb-2 md:gap-3 md:px-4 md:py-2.5 md:pt-2.5">
          <IconButton label={t("chats.backToChats")} icon={ArrowLeft} mirror tone="ghost" className="split:hidden" onClick={() => router.push("/chats")} />
          <div className="flex min-w-0 flex-1 items-center gap-3 px-1.5 py-1">
            <AssistantAvatar size={desktop ? 40 : 38} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[15.5px] font-semibold tracking-[-0.01em]">{t("assistant.name")}</span>
              <span className="block truncate text-[12.5px] text-muted-foreground">{phone ? t("assistant.chatSubtitle") : t("assistant.chatSubtitleDevice")}</span>
            </span>
          </div>
          <IconButton
            label={t("thread.moreOptions")}
            icon={EllipsisVertical}
            tone="ghost"
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setMenu({ x: dir === "rtl" ? r.left : Math.min(r.right - 264, window.innerWidth - 280), y: r.bottom + 6 });
            }}
          />
        </header>

        <div ref={scrollRef} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4 md:px-[6%]" aria-live="polite" aria-busy={!!busy}>
          <div className="mx-auto flex max-w-[760px] flex-col gap-1.5">
            {turns.length === 0 && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={spring} className="mx-auto mt-[6vh] flex w-full max-w-[420px] flex-col items-center text-center">
                <AssistantAvatar size={68} />
                <p className="mt-4 text-[19px] font-semibold tracking-[-0.015em]">{t("assistant.chatEmptyTitle")}</p>
                <p className="mt-1.5 max-w-[36ch] text-[14px] leading-relaxed text-muted-foreground">{phone ? t("assistant.chatEmptyBody") : t("assistant.chatEmptyBodyDevice")}</p>
                {downloaded && (
                  <div className="mt-6 flex w-full flex-col gap-2">
                    {suggestions.map((s, i) => (
                      <motion.button
                        key={s}
                        type="button"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ ...spring, delay: 0.06 + i * 0.05 }}
                        onClick={() => ask(s)}
                        className="glass w-full rounded-2xl px-4 py-3 text-start text-[14.5px] leading-snug transition-[background-color,transform] duration-150 hover:bg-foreground/[0.04] active:scale-[0.98]"
                      >
                        {s}
                      </motion.button>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {turns.map((turn, i) => {
              const mine = turn.role === "user";
              const tail = turns[i - 1]?.role !== turn.role;
              const writing = busy === turn.id;
              const used = (turn.packs ?? []).map((id) => byId.get(id)).filter((p): p is Pack => !!p);
              return (
                <motion.div
                  key={turn.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={spring}
                  className={cn("flex flex-col", mine ? "items-end" : "items-start", tail && i > 0 && "mt-2")}
                >
                  <button
                    type="button"
                    onClick={(e) => !writing && turn.text && setFocus({ turn, x: e.clientX, y: e.clientY })}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      if (!writing && turn.text) setFocus({ turn, x: e.clientX, y: e.clientY });
                    }}
                    className={cn("max-w-[86%] text-start md:max-w-[72%]", writing && "cursor-default")}
                  >
                    <Bubble mine={mine} tail={tail}>
                      {writing && !turn.text ? (
                        <span className="flex items-center gap-2 px-3 py-2.5 text-[14.5px] text-muted-foreground">
                          <Spinner size={14} />
                          {engine.phase === "loading" ? t("assistant.loading") : t("assistant.chatThinking")}
                        </span>
                      ) : (
                        <div className="px-3 py-2 text-[0.96875rem] leading-[1.42] [overflow-wrap:anywhere]" dir="auto">
                          <Rich text={turn.text} />
                          {writing && <span aria-hidden className="ms-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] animate-pulse rounded-full bg-current opacity-60" />}
                        </div>
                      )}
                    </Bubble>
                  </button>
                  {!mine && !writing && (turn.stopped || used.length > 0) && (
                    <span className="mt-1 px-2 text-[12px] text-muted-foreground">
                      {[turn.stopped ? t("assistant.chatStopped") : null, used.length ? t("assistant.chatWithPacks", { packs: new Intl.ListFormat(locale, { type: "conjunction" }).format(used.map((p) => packLabel(p, locale))) }) : null]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  )}
                </motion.div>
              );
            })}

            {!downloaded && (
              <div className={cn("mx-auto w-full max-w-[420px]", turns.length === 0 ? "mt-6" : "mt-4")}>
                <EngineCard engine={engine} phone={phone} size={size} body={phone ? t("assistant.chatGetBody") : t("assistant.chatGetBodyDevice")} />
              </div>
            )}
          </div>
        </div>

        <div className="pointer-events-none relative px-3 pt-2 pb-[calc(env(safe-area-inset-bottom)+10px)] *:pointer-events-auto md:px-6 md:pb-5">
          <form
            className="mx-auto flex max-w-[760px] items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              ask(text);
            }}
          >
            <div className="relative flex min-h-12 min-w-0 flex-1 items-end rounded-[24px] bg-surface p-1 ps-3 shadow-[0_8px_22px_-14px_rgb(0_0_0/0.35)]">
              <textarea
                ref={inputRef}
                value={text}
                rows={1}
                disabled={!downloaded}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  const send = e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && ((desktop && state.settings.enterToSend) || e.ctrlKey || e.metaKey);
                  if (send) {
                    e.preventDefault();
                    ask(text);
                  }
                }}
                placeholder={t("assistant.chatPlaceholder")}
                aria-label={t("assistant.chatPlaceholder")}
                dir="auto"
                className="max-h-[168px] min-h-10 min-w-0 flex-1 resize-none [field-sizing:content] bg-transparent px-1 py-[9px] text-start text-[0.96875rem] leading-[22px] outline-none placeholder:text-muted-foreground disabled:opacity-60"
              />
              <AnimatePresence initial={false} mode="popLayout">
                {busy ? (
                  <motion.button
                    key="stop"
                    type="button"
                    aria-label={t("assistant.chatStop")}
                    onClick={stopWriting}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    transition={spring}
                    className="hit-area relative grid size-10 shrink-0 place-items-center rounded-full bg-foreground/[0.08] text-foreground active:scale-90"
                  >
                    <Square size={14} strokeWidth={0} fill="currentColor" />
                  </motion.button>
                ) : hasWords ? (
                  <motion.button
                    key="send"
                    type="submit"
                    aria-label={t("assistant.chatSend")}
                    onMouseDown={(e) => desktop && e.preventDefault()}
                    initial={{ scale: 0.5, opacity: 0, rotate: -45 }}
                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                    exit={{ scale: 0.5, opacity: 0, rotate: 30 }}
                    transition={spring}
                    className="metal hit-area relative grid size-10 shrink-0 place-items-center rounded-full active:scale-90"
                  >
                    <Send size={17} strokeWidth={2} className="rtl:-scale-x-100" />
                  </motion.button>
                ) : null}
              </AnimatePresence>
            </div>
          </form>
        </div>
      </div>

      <ActionMenu open={!!menu} onClose={() => setMenu(null)} items={headerItems} anchor={menu} />
      <ActionMenu open={!!focus} onClose={() => setFocus(null)} items={focus ? turnItems(focus.turn) : []} anchor={focus ? { x: focus.x, y: focus.y } : null} />
      <ConfirmSheet
        state={
          confirm
            ? {
                title: t("assistant.chatClearTitle"),
                body: t("assistant.chatClearBody"),
                label: t("assistant.chatClear"),
                danger: true,
                run: () => {
                  stopWriting();
                  conversation.clear();
                  toast(t("assistant.chatCleared"));
                },
              }
            : null
        }
        onClose={() => setConfirm(false)}
      />
    </section>
  );
}

function Bubble({ mine, tail, children }: { mine: boolean; tail: boolean; children: ReactNode }) {
  return (
    <div
      className={cn(
        "relative flow-root min-w-0 rounded-(--bubble-radius) [backdrop-filter:var(--bubble-backdrop)]",
        mine ? "bg-(--bubble-out) text-(--bubble-out-text) [box-shadow:var(--bubble-out-shadow)]" : "bg-(--bubble-in) text-foreground [box-shadow:var(--bubble-in-shadow)]",
        mine ? "rounded-se-(--tail-corner)" : "rounded-ss-(--tail-corner)",
      )}
      style={{ "--tail-corner": tail ? "var(--bubble-corner)" : "var(--bubble-radius)" } as CSSProperties}
    >
      {tail && <Tail mine={mine} />}
      {children}
    </div>
  );
}

// The model writes a little Markdown: paragraphs, "- " and "1." lists, **bold**. Drawn as such, with nothing else read as markup.
function Rich({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/);
  return (
    <>
      {blocks.map((block, i) => {
        const lines = block.split("\n").filter((l) => l.trim());
        const listed = lines.length > 0 && lines.every((l) => /^\s*([-*•]|\d+[.)])\s+/.test(l));
        if (listed) {
          const ordered = /^\s*\d/.test(lines[0]);
          const Tag = ordered ? "ol" : "ul";
          return (
            <Tag key={i} className={cn("my-1 flex flex-col gap-0.5 ps-5 first:mt-0 last:mb-0", ordered ? "list-decimal" : "list-disc")}>
              {lines.map((l, j) => (
                <li key={j}>
                  <Inline text={l.replace(/^\s*([-*•]|\d+[.)])\s+/, "")} />
                </li>
              ))}
            </Tag>
          );
        }
        return (
          <p key={i} className="my-1 whitespace-pre-wrap first:mt-0 last:mb-0">
            <Inline text={block.replace(/^#+\s+/gm, "")} />
          </p>
        );
      })}
    </>
  );
}

function Inline({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((p, i) => (p.startsWith("**") && p.endsWith("**") && p.length > 4 ? <strong key={i} className="font-semibold">{p.slice(2, -2)}</strong> : p))}
    </>
  );
}
