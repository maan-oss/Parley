"use client";

import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useEffect, useMemo, useRef, useState } from "react";
import { MessageCircle, Search, SearchX } from "lucide-react";
import { cn } from "@/lib/cn";
import { isRequest } from "@/lib/requests";
import { isVideoNote } from "@/lib/message-meta";
import type { Chat, State } from "@/lib/types";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { useAppRouter } from "./app-nav";
import { Avatar, Button, Empty, Kbd, Ticks, fade, fadeFast, spring, useIsDesktop, useLayer, useModKey } from "./ui";
import { Highlight, ResultsHeading, messageText, searchMessages, snippet } from "./search-results";
import { useLocalTranscripts } from "./voice-words";

// The search palette (Ctrl+K or ⌘K, and Search on the rail): every chat and message in one list. Its code loads once the
// app has settled, or on first opening (AppShell), so the first load of Parley doesn't carry it.

interface PaletteHit {
  key: string;
  chat: Chat;
  message?: State["messages"][string][number];
}

export function Palette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, lockedOpen } = useApp();
  const { t, format } = useI18n();
  const router = useAppRouter();
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const desktop = useIsDesktop();
  const mod = useModKey();
  // On the stack of layers: Escape closes it (and only it), and Tab stays inside it.
  useLayer(open, onClose, panelRef);

  const [wasOpen, setWasOpen] = useState(open);
  // Open, or still fading out: the list is worked out only then.
  const [shown, setShown] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setQuery("");
      setIndex(0);
      setShown(true);
    }
  }

  useEffect(() => {
    if (open) requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);

  const q = query.trim();
  // Voice notes written down on this device are found by their words, read in once the palette opens. `heardWords`
  // changes when they arrive, so the search runs again.
  const heardWords = useLocalTranscripts(shown);
  const groups = useMemo(() => {
    // Closed, it has nothing to list (and so nothing to work out on every change in the app).
    if (!shown || heardWords < 0) return [];
    // Locked chats only turn up here once they've been opened with the PIN.
    // Message requests stay in their own list, out of search (lib/requests.ts).
    const chats = state.chats.filter((c) => (!c.locked || lockedOpen) && !isRequest(c)).sort((a, b) => b.lastAt - a.lastAt);
    if (!q) {
      // With no search, the latest chats, each with its last message.
      const recent = chats.filter((c) => !c.archived && !c.locked).slice(0, 6);
      return recent.length ? [{ id: "recent", title: t("chats.palette.recent"), hits: recent.map((c): PaletteHit => ({ key: c.id, chat: c })) }] : [];
    }
    const lower = q.toLowerCase();
    return [
      { id: "chats", title: t("chats.title"), hits: chats.filter((c) => c.name.toLowerCase().includes(lower)).map((c): PaletteHit => ({ key: `c-${c.id}`, chat: c })) },
      { id: "messages", title: t("chats.search.messages"), hits: searchMessages(state, chats, q, 20).map((h): PaletteHit => ({ key: `m-${h.message.id}`, chat: h.chat, message: h.message })) },
    ].filter((g) => g.hits.length > 0);
  }, [shown, q, state, lockedOpen, t, heardWords]);
  const hits = groups.flatMap((g) => g.hits);

  // The chosen row stays in view as the arrow keys move through a long list.
  useEffect(() => {
    if (open) listRef.current?.querySelector(`[data-index="${index}"]`)?.scrollIntoView({ block: "nearest" });
  }, [index, open]);

  // The last thing said in a chat, as one line.
  const lastLine = (chatId: string) => {
    const last = [...(state.messages[chatId] ?? [])].reverse().find((m) => !m.deleted && m.kind !== "system" && m.kind !== "pin");
    if (!last) return t("chats.palette.noMessages");
    const label: Record<string, string> = {
      text: last.body,
      image: t("thread.preview.photo"),
      album: t("thread.preview.photo"),
      video: isVideoNote(last) ? t("thread.preview.videoNote") : t("thread.preview.video"),
      document: t("thread.preview.document"),
      voice: t("thread.preview.voice"),
      contact: t("thread.preview.contact"),
      poll: t("thread.preview.poll"),
      event: t("thread.preview.event"),
      location: t("thread.preview.location"),
      sticker: t("thread.preview.sticker"),
    };
    const text = label[last.kind] ?? t("thread.preview.message");
    return last.senderId === state.me.id ? t("chats.palette.fromYou", { text }) : text;
  };

  const go = (hit: PaletteHit) => {
    onClose();
    // A message opens its chat at that message, lit up for a moment.
    router.push(hit.message ? `/chats/${hit.chat.id}#m-${hit.message.id}` : `/chats/${hit.chat.id}`);
  };

  let n = -1;
  const noChats = !q && !state.chats.some((c) => !c.locked);

  return (
    <AnimatePresence onExitComplete={() => setShown(false)}>
      {open && (
        <div className="fixed inset-0 z-[55] flex items-start justify-center px-3 pt-[max(12px,env(safe-area-inset-top))] md:pt-[12vh]">
          <motion.div className="absolute inset-0 bg-black/30 backdrop-blur-[3px] dark:bg-black/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade} onClick={onClose} />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={t("common.search")}
            tabIndex={-1}
            initial={desktop ? { opacity: 0, y: -8, scale: 0.98 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98, transition: fadeFast }}
            transition={spring}
            className="glass-strong relative flex max-h-[70dvh] w-full max-w-[560px] flex-col overflow-hidden rounded-[26px] outline-none"
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setIndex((i) => Math.min(i + 1, hits.length - 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setIndex((i) => Math.max(i - 1, 0)); }
              if (e.key === "Enter" && hits[index]) { e.preventDefault(); go(hits[index]); }
            }}
          >
            <div className="flex items-center gap-3 border-b border-foreground/[0.08] px-5 py-3.5">
              <Search size={18} className="shrink-0 text-muted-foreground" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setIndex(0);
                }}
                placeholder={t("chats.palette.placeholder")}
                className="min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted-foreground"
                aria-label={t("chats.palette.placeholder")}
                role="combobox"
                aria-expanded={hits.length > 0}
                aria-controls="palette-results"
                aria-activedescendant={hits[index] ? `palette-${index}` : undefined}
                autoComplete="off"
                spellCheck={false}
              />
              <Kbd>{t("chats.keys.esc")}</Kbd>
            </div>
            <div ref={listRef} id="palette-results" role="listbox" className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
              {noChats && (
                <Empty
                  icon={MessageCircle}
                  art="chats"
                  title={t("chats.empty.title")}
                  text={t("chats.empty.text")}
                  action={
                    <Button
                      onClick={() => {
                        onClose();
                        router.push("/new/chat");
                      }}
                    >
                      {t("chats.empty.action")}
                    </Button>
                  }
                />
              )}
              {q && hits.length === 0 && (
                <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">
                  <SearchX size={26} strokeWidth={1.6} className="text-muted-foreground/70" />
                  <p className="text-[14px] text-muted-foreground">{t("chats.palette.noMatch", { query })}</p>
                </div>
              )}
              {groups.map((g) => (
                <div key={g.id} role="group" aria-labelledby={`palette-group-${g.id}`}>
                  <ResultsHeading id={`palette-group-${g.id}`} className="px-3 pt-2 pb-1 text-[11.5px]">
                    {g.title}
                  </ResultsHeading>
                  {g.hits.map((hit) => {
                    n += 1;
                    const i = n;
                    const m = hit.message;
                    const mine = m?.senderId === state.me.id;
                    const sender = m && !mine && hit.chat.kind !== "direct" ? state.users[m.senderId]?.name.split(" ")[0] : null;
                    return (
                      <div
                        key={hit.key}
                        id={`palette-${i}`}
                        data-index={i}
                        role="option"
                        aria-selected={i === index}
                        onMouseMove={() => i !== index && setIndex(i)}
                        onClick={() => go(hit)}
                        className={cn("flex cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors duration-fast", i === index && "bg-foreground/[0.07]")}
                      >
                        <Avatar name={hit.chat.name} hue={hit.chat.hue} photo={hit.chat.photo} size={38} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[15px] font-medium">
                            <Highlight text={hit.chat.name} query={m ? "" : q} />
                          </span>
                          <span dir="auto" className="flex min-w-0 items-center gap-1 text-[12.5px] text-muted-foreground">
                            {m ? (
                              <>
                                {mine && <Ticks ticks={m.ticks} className="size-3.5 shrink-0" />}
                                <span className="truncate">
                                  {sender && <span className="text-foreground/70">{sender}: </span>}
                                  <Highlight text={snippet(messageText(m), q)} query={q} />
                                </span>
                              </>
                            ) : (
                              <span className="truncate">{lastLine(hit.chat.id)}</span>
                            )}
                          </span>
                        </span>
                        <span suppressHydrationWarning className="shrink-0 self-start pt-0.5 text-[12px] text-muted-foreground">
                          {format.listTime(m ? m.createdAt : hit.chat.lastAt)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
            <div className="hidden items-center gap-4 border-t border-foreground/[0.08] px-5 py-2.5 text-[12px] text-muted-foreground md:flex">
              <span className="flex items-center gap-1.5"><Kbd>↑</Kbd><Kbd>↓</Kbd> {t("chats.palette.move")}</span>
              <span className="flex items-center gap-1.5"><Kbd>{t("chats.keys.enter")}</Kbd> {t("chats.palette.open")}</span>
              <span className="ms-auto flex items-center gap-1.5"><bdi dir="ltr" className="flex items-center gap-1"><Kbd>{mod}</Kbd><Kbd>K</Kbd></bdi> {t("chats.palette.toggle")}</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
