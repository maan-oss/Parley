"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CheckCheck, Eye, Lock, Phone, Search, Video } from "lucide-react";
import { Send } from "@/components/parley/glyphs";
import { cn } from "@/lib/cn";

// A made-up conversation. Every name, message and reply here is invented. It shows what the app does, and it is not a
// screenshot of anyone's account. Sending works: a reply comes back after a short pause, and a photo sent view-once
// opens once.

type Folder = "Friends" | "Family" | "Work";

type Message =
  | { id: string; from: "me" | "them"; kind: "text"; text: string; time: string }
  | { id: string; from: "me" | "them"; kind: "once"; time: string };

interface Chat {
  id: string;
  name: string;
  initials: string;
  folder: Folder;
  status: string;
  seed: Message[];
}

const CHATS: Chat[] = [
  {
    id: "book",
    name: "Book club",
    initials: "BC",
    folder: "Friends",
    status: "Ben, Maya, Ada and 2 more",
    seed: [
      { id: "b1", from: "them", kind: "text", text: "Still on for Saturday at five?", time: "17:02" },
      { id: "b2", from: "me", kind: "text", text: "Yes. I'll bring the lemon cake.", time: "17:03" },
      { id: "b3", from: "them", kind: "text", text: "Can we move the book to the 19th?", time: "17:04" },
      { id: "b4", from: "them", kind: "once", time: "17:05" },
    ],
  },
  {
    id: "family",
    name: "Family",
    initials: "FA",
    folder: "Family",
    status: "Mum, Dad, Sam",
    seed: [
      { id: "f1", from: "them", kind: "text", text: "Dinner at mum's on Sunday?", time: "18:04" },
      { id: "f2", from: "me", kind: "text", text: "I'm in. Shall I bring the bread?", time: "18:06" },
    ],
  },
  {
    id: "ben",
    name: "Ben",
    initials: "BE",
    folder: "Work",
    status: "Online",
    seed: [
      { id: "e1", from: "them", kind: "text", text: "Sent you the draft.", time: "17:51" },
      { id: "e2", from: "me", kind: "text", text: "Got it. Reading it now.", time: "17:53" },
    ],
  },
];

const REPLIES = ["Perfect, see you then.", "Love it. Sending the map now.", "Ha, yes. Put it on the list."];
const QUICK = ["Yes, see you there", "Can we make it six?"];

function clock() {
  return new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

// The messages in state. Sending adds one; a reply follows after a pause, with a typing line in between.
function useChats() {
  const [messages, setMessages] = useState<Record<string, Message[]>>(() => Object.fromEntries(CHATS.map((c) => [c.id, c.seed])));
  const [typing, setTyping] = useState<string | null>(null);
  const [opened, setOpened] = useState<Record<string, boolean>>({});
  const replies = useRef(0);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function send(chatId: string, text: string) {
    const clean = text.trim();
    if (!clean) return;
    const stamp = Date.now();
    setMessages((m) => ({ ...m, [chatId]: [...m[chatId], { id: `me-${stamp}`, from: "me", kind: "text", text: clean, time: clock() }] }));
    setTyping(chatId);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const reply = REPLIES[replies.current % REPLIES.length];
      replies.current += 1;
      setTyping(null);
      setMessages((m) => ({ ...m, [chatId]: [...m[chatId], { id: `them-${stamp}`, from: "them", kind: "text", text: reply, time: clock() }] }));
    }, 1300);
  }

  function openOnce(id: string) {
    setOpened((o) => ({ ...o, [id]: true }));
  }

  return { messages, typing, opened, send, openOnce };
}

function Avatar({ initials, size = "md" }: { initials: string; size?: "sm" | "md" }) {
  return (
    <span
      aria-hidden
      className={cn("grid shrink-0 place-items-center rounded-full font-semibold text-[var(--foreground)]", size === "md" ? "size-9 text-[12px]" : "size-8 text-[11.5px]")}
      style={{ background: "linear-gradient(160deg,#e4e4ea,#b9b9c3)" }}
    >
      {initials}
    </span>
  );
}

function Bubble({ message, opened, onOpen }: { message: Message; opened: boolean; onOpen: () => void }) {
  const out = message.from === "me";
  const tone = out
    ? "rounded-br-[6px] bg-[var(--bubble-out)] text-[var(--bubble-out-text)]"
    : "rounded-bl-[6px] bg-[var(--bubble-in)] text-[var(--foreground)]";

  if (message.kind === "once") {
    return (
      <div className={cn("flex", out ? "justify-end" : "justify-start")}>
        <div className={cn("flex w-[64%] max-w-[260px] flex-col gap-2 rounded-[18px] p-2.5 text-[14px]", tone)}>
          {opened ? (
            <p className="flex items-center gap-2 px-1.5 py-4 text-[13.5px]">
              <Eye className="size-4" aria-hidden />
              Opened
            </p>
          ) : (
            <button
              type="button"
              onClick={onOpen}
              className="grid h-24 place-items-center rounded-[12px] bg-[linear-gradient(160deg,#eeeef2,#c2c2cb_60%,#8e8e98)] text-[13px] font-semibold text-[var(--foreground)] transition-transform active:scale-[0.98]"
            >
              <span className="inline-flex items-center gap-1.5">
                <Lock className="size-3.5" aria-hidden />
                Photo · tap to open once
              </span>
            </button>
          )}
          <span className={cn("self-end text-[11px]", out ? "text-[var(--bubble-out-text)]/60" : "text-muted-foreground")}>{message.time}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("flex", out ? "justify-end" : "justify-start")}>
      <div className={cn("max-w-[78%] rounded-[18px] px-3.5 py-2 text-[14px] leading-snug", tone)}>
        {message.text}
        <span className={cn("ml-2 inline-flex items-center gap-1 align-bottom text-[11px]", out ? "text-[var(--bubble-out-text)]/60" : "text-muted-foreground")}>
          {message.time}
          {out ? <CheckCheck className="size-3.5" aria-hidden /> : null}
        </span>
      </div>
    </div>
  );
}

function Typing() {
  return (
    <div className="flex justify-start" aria-label="Typing">
      <div className="flex gap-1 rounded-[18px] rounded-bl-[6px] bg-[var(--bubble-in)] px-3.5 py-3">
        {[0, 1, 2].map((i) => (
          <span key={i} className="size-1.5 animate-bounce rounded-full bg-[var(--muted-foreground)] motion-reduce:animate-none" style={{ animationDelay: `${i * 140}ms` }} />
        ))}
      </div>
    </div>
  );
}

function Composer({ label, onSend }: { label: string; onSend: (text: string) => void }) {
  const [value, setValue] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!value.trim()) return;
    onSend(value);
    setValue("");
  }
  return (
    <form onSubmit={submit} className="flex items-center gap-2 rounded-full border border-[var(--glass-line)] bg-[var(--card)] py-1.5 pr-1.5 pl-4">
      <input
        aria-label={label}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Write a message"
        className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
      />
      <button
        type="submit"
        aria-label="Send"
        disabled={!value.trim()}
        className="metal grid size-9 shrink-0 place-items-center rounded-full transition-opacity disabled:opacity-35"
      >
        <Send className="size-4" aria-hidden />
      </button>
    </form>
  );
}

// Wide screens: the web app. Folders filter the chats, a chat opens in the pane beside them, and the composer sends.
export function ChatWindow() {
  const chat = useChats();
  const [folder, setFolder] = useState<"All" | Folder>("All");
  const [activeId, setActiveId] = useState(CHATS[0].id);
  const feed = useRef<HTMLDivElement>(null);
  const shown = CHATS.filter((c) => folder === "All" || c.folder === folder);
  const current = CHATS.find((c) => c.id === activeId) ?? CHATS[0];
  const list = chat.messages[current.id];

  useEffect(() => {
    const el = feed.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [list.length, chat.typing, current.id]);

  function pick(next: "All" | Folder) {
    setFolder(next);
    const first = CHATS.find((c) => next === "All" || c.folder === next);
    if (first) setActiveId(first.id);
  }

  return (
    <div
      role="group"
      aria-label="Parley on a computer, with made-up chats. Try sending a message."
      className="overflow-hidden rounded-[28px] border border-[var(--glass-line)] bg-[var(--background)] shadow-[0_50px_100px_-45px_rgb(15_15_20/0.4)]"
    >
      <div className="flex h-11 items-center gap-2 border-b border-[var(--glass-line)] bg-[var(--muted)] px-4">
        <span className="size-2.5 rounded-full bg-[#cfcfd6]" aria-hidden />
        <span className="size-2.5 rounded-full bg-[#cfcfd6]" aria-hidden />
        <span className="size-2.5 rounded-full bg-[#cfcfd6]" aria-hidden />
        <span className="mx-auto rounded-full bg-[var(--card)] px-4 py-1 text-[12.5px] font-medium text-muted-foreground">Parley · Chats</span>
      </div>

      <div className="grid h-[520px] grid-cols-[248px_minmax(0,1fr)]">
        <aside className="flex min-h-0 flex-col border-r border-[var(--glass-line)]">
          <div className="p-3 pb-2">
            <div className="flex h-9 items-center gap-2 rounded-full bg-[var(--muted)] px-3 text-[13px] text-muted-foreground">
              <Search className="size-3.5" aria-hidden />
              Search
            </div>
          </div>
          <div role="tablist" aria-label="Folders" className="flex gap-1 px-3 pb-3">
            {(["All", "Friends", "Family", "Work"] as const).map((name) => (
              <button
                key={name}
                type="button"
                role="tab"
                aria-selected={folder === name}
                onClick={() => pick(name)}
                className={cn(
                  "h-7 rounded-full px-2.5 text-[12.5px] font-medium whitespace-nowrap transition-colors",
                  folder === name ? "metal text-[var(--metal-text)]" : "text-muted-foreground hover:text-[var(--foreground)]",
                )}
              >
                {name}
              </button>
            ))}
          </div>
          <ul className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto px-2 pb-2">
            {shown.map((c) => {
              const last = chat.messages[c.id].at(-1);
              const preview = !last ? "" : last.kind === "once" ? "Photo" : last.text;
              const isActive = c.id === current.id;
              return (
                <li key={c.id}>
                  <button
                    type="button"
                    aria-current={isActive ? "true" : undefined}
                    onClick={() => setActiveId(c.id)}
                    className={cn("flex w-full items-center gap-3 rounded-2xl px-2.5 py-2.5 text-left transition-colors", isActive ? "bg-[var(--muted)]" : "hover:bg-[var(--muted)]")}
                  >
                    <Avatar initials={c.initials} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13.5px] font-semibold">{c.name}</span>
                      <span className="block truncate text-[12.5px] text-muted-foreground">{preview}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        <section className="flex min-w-0 flex-col">
          <header className="flex items-center gap-3 border-b border-[var(--glass-line)] px-5 py-3">
            <Avatar initials={current.initials} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-semibold">{current.name}</p>
              <p className="truncate text-[12.5px] text-muted-foreground">{current.status}</p>
            </div>
            <Phone className="size-[18px] text-muted-foreground" aria-hidden />
            <Video className="size-[18px] text-muted-foreground" aria-hidden />
          </header>
          <div ref={feed} className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto px-5 py-5" aria-live="polite">
            {list.map((m) => (
              <Bubble key={m.id} message={m} opened={!!chat.opened[m.id]} onOpen={() => chat.openOnce(m.id)} />
            ))}
            {chat.typing === current.id ? <Typing /> : null}
          </div>
          <div className="border-t border-[var(--glass-line)] p-3">
            <Composer label={`Message ${current.name}`} onSend={(text) => chat.send(current.id, text)} />
          </div>
        </section>
      </div>
    </div>
  );
}

// Phones and tablets: one chat, with quick replies you can tap as well as the composer.
export function ChatCard() {
  const chat = useChats();
  const current = CHATS[0];
  const feed = useRef<HTMLDivElement>(null);
  const list = chat.messages[current.id];

  useEffect(() => {
    const el = feed.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [list.length, chat.typing]);

  return (
    <div className="overflow-hidden rounded-[30px] border border-[var(--glass-line)] bg-[var(--background)] shadow-[0_30px_70px_-40px_rgb(15_15_20/0.35)]">
      <header className="flex items-center gap-3 border-b border-[var(--glass-line)] px-4 py-3.5">
        <Avatar initials={current.initials} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-semibold">{current.name}</p>
          <p className="truncate text-[12px] text-muted-foreground">{current.status}</p>
        </div>
        <Video className="size-[18px] text-muted-foreground" aria-hidden />
      </header>
      <div ref={feed} className="flex h-[300px] flex-col gap-2.5 overflow-y-auto px-4 py-4" aria-live="polite">
        {list.map((m) => (
          <Bubble key={m.id} message={m} opened={!!chat.opened[m.id]} onOpen={() => chat.openOnce(m.id)} />
        ))}
        {chat.typing === current.id ? <Typing /> : null}
      </div>
      <div className="flex gap-2 overflow-x-auto px-4 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {QUICK.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => chat.send(current.id, q)}
            className="glass shrink-0 rounded-full px-3.5 py-2 text-[13px] font-medium whitespace-nowrap transition-transform active:scale-[0.97]"
          >
            {q}
          </button>
        ))}
      </div>
      <div className="border-t border-[var(--glass-line)] p-3">
        <Composer label={`Message ${current.name}`} onSend={(text) => chat.send(current.id, text)} />
      </div>
    </div>
  );
}
