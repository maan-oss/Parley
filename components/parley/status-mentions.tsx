"use client";

import { AnimatePresence, motion } from "motion/react";
import { createContext, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode, type RefObject } from "react";
import { AtSign } from "lucide-react";
import { cn } from "@/lib/cn";
import { answered, type Failure } from "@/lib/i18n/errors";
import { findMentions } from "@/lib/message-meta";
import { STATUS_MENTIONS_MAX } from "@/lib/status";
import type { Id, Settings, Status, StatusMention, StatusQuote, User } from "@/lib/types";
import { openDirect, statusContacts } from "@/app/actions";
import type { useApp } from "./provider";
import { Avatar, spring, useLayer } from "./ui";
import { useShareChoice } from "./status-share";
import { useI18n } from "./i18n";

// @mentions in status updates. Typing "@" in an update's words or caption offers the people the update will be shared with
// (the poster's contacts, as their status privacy choice allows). Each person still named when it is shared is sent a note in
// their one-to-one chat with the poster ("Ada mentioned you in their status"), sealed like any message, with View and Reshare.
// The server sees only that a message went from one person to another, as for any message: never who was mentioned or in what.

type App = ReturnType<typeof useApp>;

// Whether the poster's status privacy choice shares their updates with this person.
function audienceAllows(s: Settings, id: Id): boolean {
  if (s.statusAudience === "except") return !s.statusExcept.includes(id);
  if (s.statusAudience === "only") return s.statusOnly.includes(id);
  return true;
}

// The contacts an update can mention, asked of the server once a minute at most. A close friends update (picked in the
// composer, status-share.tsx) can mention only the people it goes to.
let known: { at: number; list: User[] } | null = null;
const NOBODY: Id[] = [];
export function useMentionable(settings: Settings): User[] {
  const close = useShareChoice().choice.circle === "close";
  const closeList = settings.statusClose ?? NOBODY;
  const [list, setList] = useState<User[]>(() => known?.list ?? []);
  useEffect(() => {
    if (known && Date.now() - known.at < 60_000) return;
    let live = true;
    statusContacts()
      .then((users) => {
        known = { at: Date.now(), list: users };
        if (live) setList(users);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  const { statusAudience, statusExcept, statusOnly } = settings;
  return useMemo(
    () => list.filter((u) => (close ? closeList.includes(u.id) : audienceAllows({ statusAudience, statusExcept, statusOnly } as Settings, u.id))),
    [list, close, closeList, statusAudience, statusExcept, statusOnly],
  );
}

// The people the words still name, as the update carries them: at most STATUS_MENTIONS_MAX.
export function mentionsIn(text: string, people: User[]): StatusMention[] {
  const ids = findMentions(text, people, false).mentions.slice(0, STATUS_MENTIONS_MAX);
  return ids.map((id) => ({ id, name: people.find((u) => u.id === id)?.name ?? "" })).filter((m) => m.name);
}

// The list of people under an "@" being typed, for an input or a textarea on the status stage. `onPicked` gets the new words
// and where the caret goes.
export function useMentionPicker({
  value,
  people,
  inputRef,
  onPicked,
}: {
  value: string;
  people: User[];
  inputRef: RefObject<HTMLInputElement | HTMLTextAreaElement | null>;
  onPicked: (next: string) => void;
}) {
  const { t } = useI18n();
  const [query, setQuery] = useState<{ start: number; text: string } | null>(null);
  const [index, setIndex] = useState(0);
  const caretAfter = useRef<number | null>(null);
  const named = useMemo(() => new Set(mentionsIn(value, people).map((m) => m.id)), [value, people]);

  const options = useMemo(() => {
    if (!query) return [];
    const q = query.text.toLowerCase();
    return people
      .filter((u) => !named.has(u.id) && (!q || u.name.toLowerCase().split(/\s+/).some((w) => w.startsWith(q)) || u.name.toLowerCase().startsWith(q) || u.handle.startsWith(q)))
      .sort((a, b) => a.name.localeCompare(b.name))
      .slice(0, 8);
  }, [query, people, named]);
  const full = named.size >= STATUS_MENTIONS_MAX;
  const open = !!query && options.length > 0 && !full;
  // Open, the list is the top layer: Escape closes it alone, not the composer under it.
  useLayer(open, () => setQuery(null));
  const active = open ? options[Math.min(index, options.length - 1)] : null;

  // An "@" at the start of a word, with the caret just after what follows it, opens the list.
  const detect = (text: string, caret: number | null) => {
    if (caret === null) return setQuery(null);
    const match = /(^|\s)@([^\s@]{0,32})$/.exec(text.slice(0, caret));
    if (!match) return setQuery(null);
    const next = { start: caret - match[2].length - 1, text: match[2] };
    setQuery((q) => (q && q.start === next.start && q.text === next.text ? q : next));
    setIndex(0);
  };

  const choose = (u: User) => {
    const el = inputRef.current;
    if (!query || !el) return;
    const caret = el.selectionStart ?? value.length;
    const insert = `@${u.name} `;
    const next = value.slice(0, query.start) + insert + value.slice(caret);
    setQuery(null);
    caretAfter.current = query.start + insert.length;
    onPicked(next);
  };

  useLayoutEffect(() => {
    const at = caretAfter.current;
    const el = inputRef.current;
    if (at === null || !el) return;
    caretAfter.current = null;
    el.focus({ preventScroll: true });
    el.setSelectionRange(at, at);
  }, [value, inputRef]);

  // Puts an "@" at the caret (the @ button), with a space before it when it would join a word.
  const startMention = () => {
    const el = inputRef.current;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    const before = value.slice(0, start);
    const insert = before && !/\s$/.test(before) ? " @" : "@";
    const next = before + insert + value.slice(end);
    caretAfter.current = start + insert.length;
    onPicked(next);
    setQuery({ start: start + insert.length - 1, text: "" });
    setIndex(0);
  };

  // Arrows move through the list, Enter or Tab picks, Escape closes it. True when the key was the list's.
  const onKeyDown = (e: ReactKeyboardEvent): boolean => {
    if (!open || !active) return false;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const n = options.length;
      setIndex((i) => (i + (e.key === "ArrowDown" ? 1 : n - 1)) % n);
      return true;
    }
    if (e.key === "Enter" || e.key === "Tab") {
      e.preventDefault();
      choose(active);
      return true;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      setQuery(null);
      return true;
    }
    return false;
  };

  const listId = `status-mentions-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const list: ReactNode = (
    <AnimatePresence>
      {open && (
        <motion.ul
          key="mentions"
          id={listId}
          role="listbox"
          aria-label={t("status.mention.list")}
          initial={{ opacity: 0, transform: "translateY(10px) scale(0.98)" }}
          animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
          exit={{ opacity: 0, transform: "translateY(6px) scale(0.98)" }}
          transition={spring}
          className="menu-glass no-scrollbar max-h-[236px] overflow-y-auto overscroll-contain rounded-[32px] p-1.5 text-white"
          data-glass-dark=""
        >
          {options.map((u, i) => (
            <li
              key={u.id}
              id={`${listId}-${u.id}`}
              role="option"
              aria-selected={active?.id === u.id}
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => setIndex(i)}
              onClick={() => choose(u)}
              className={cn("flex min-h-11 cursor-pointer items-center gap-3.5 rounded-[22px] px-3 py-[5px] transition-colors", active?.id === u.id ? "bg-white/15" : "hover:bg-white/10")}
            >
              <Avatar name={u.name} hue={u.hue} photo={u.photo} size={32} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14.5px] font-medium">{u.name}</span>
                <span className="block truncate text-[12.5px] text-white/60" dir="ltr">
                  @{u.handle}
                </span>
              </span>
            </li>
          ))}
        </motion.ul>
      )}
    </AnimatePresence>
  );

  return {
    list,
    open,
    detect,
    onKeyDown,
    startMention,
    full,
    // For the input: the list it controls, and the option the arrows are on.
    aria: { "aria-controls": open ? listId : undefined, "aria-activedescendant": active ? `${listId}-${active.id}` : undefined, "aria-autocomplete": "list" as const },
  };
}

// The @ button on the status stage, which starts a mention at the caret.
export function MentionButton({ onClick, light = false, disabled = false }: { onClick: () => void; light?: boolean; disabled?: boolean }) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      aria-label={t("status.mention.add")}
      title={t("status.mention.add")}
      disabled={disabled}
      onPointerDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-full transition-[background-color,transform,opacity] duration-150 active:scale-[0.92] disabled:opacity-40",
        light ? "bg-[#1d1b18]/[0.08] text-[#1d1b18] hover:bg-[#1d1b18]/[0.14]" : "glass-dark hover:bg-black/55 focus-light",
      )}
    >
      <AtSign size={19} strokeWidth={1.9} />
    </button>
  );
}

// Words with their @mentions picked out: each mention's name in a soft pill, the rest as written.
// Where a mention leads when it is tapped: the viewer gives this (their profile); elsewhere a mention is only words.
export const MentionOpen = createContext<((id: Id) => void) | null>(null);

export function MentionWords({ text, mentions, light = false }: { text: string; mentions?: StatusMention[]; light?: boolean }) {
  const parts = useMemo(() => splitMentions(text, mentions ?? []), [text, mentions]);
  const open = useContext(MentionOpen);
  const look = cn("rounded-[0.32em] px-[0.14em] box-decoration-clone", light ? "bg-[#1d1b18]/[0.1]" : "bg-white/[0.2]");
  return (
    <>
      {parts.map((p, i) =>
        p.mention && open ? (
          <button
            key={i}
            type="button"
            data-status-mention={p.mention}
            data-no-hold
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              open(p.mention as Id);
            }}
            className={cn(look, "pointer-events-auto inline cursor-pointer font-[inherit] leading-[inherit] transition-[background-color] duration-150", light ? "hover:bg-[#1d1b18]/[0.16]" : "hover:bg-white/[0.3]")}
          >
            {p.text}
          </button>
        ) : p.mention ? (
          <span key={i} data-status-mention={p.mention} className={look}>
            {p.text}
          </span>
        ) : (
          <span key={i}>{p.text}</span>
        ),
      )}
    </>
  );
}

function splitMentions(text: string, mentions: StatusMention[]): { text: string; mention?: Id }[] {
  if (!mentions.length) return [{ text }];
  const labels = mentions.map((m) => ({ label: `@${m.name}`, id: m.id })).sort((a, b) => b.label.length - a.label.length);
  const out: { text: string; mention?: Id }[] = [];
  const lower = text.toLowerCase();
  let at = 0;
  let plain = 0;
  while (at < text.length) {
    const hit = text[at] === "@" ? labels.find((l) => lower.startsWith(l.label.toLowerCase(), at)) : undefined;
    if (hit) {
      if (plain < at) out.push({ text: text.slice(plain, at) });
      out.push({ text: text.slice(at, at + hit.label.length), mention: hit.id });
      at += hit.label.length;
      plain = at;
    } else at += 1;
  }
  if (plain < text.length) out.push({ text: text.slice(plain) });
  return out;
}

// ----- Notes in chats -----

// The one-to-one chat with someone, started first when there isn't one. The fresh copy reaches the screen a moment after.
export async function directChatWith(app: Pick<App, "chat" | "sync">, userId: Id): Promise<{ ok: true; chatId: Id } | Failure> {
  const res = await answered(() => openDirect(userId));
  if (!res.ok) return res;
  if (!app.chat(res.chatId)) {
    await app.sync();
    for (let i = 0; i < 30 && !app.chat(res.chatId); i++) await new Promise((r) => setTimeout(r, 100));
  }
  return { ok: true, chatId: res.chatId };
}

// The small picture of an update that a reply, an answer or a mention note carries into a chat.
export function quoteOf(s: Status): StatusQuote {
  const sticker = s.meta?.sticker;
  const words = s.kind === "text" ? s.body || (sticker?.kind === "question" ? sticker.prompt : sticker?.kind === "poll" ? sticker.question : "") : (s.meta?.caption ?? "");
  const quote: StatusQuote = { id: s.id, ownerId: s.userId, kind: s.kind, text: words, bg: s.bg };
  if (s.meta?.thumb) quote.thumb = s.meta.thumb;
  if (s.kind === "text" && s.meta?.font) quote.font = s.meta.font;
  return quote;
}

// Sends each person an update mentions a note in their chat with the poster. Runs once the update is on its way (the note
// follows it in the same queue, so it reaches them after the update does).
export async function sendMentionNotes(app: Pick<App, "chat" | "sync" | "send">, status: Status) {
  for (const m of status.meta?.mentions ?? []) {
    const res = await directChatWith(app, m.id);
    if (!res.ok) continue;
    app.send(res.chatId, { kind: "text", body: "", meta: { statusMention: quoteOf(status) } });
  }
}
