"use client";

// The Parley AI chat (/chats/parley-ai), as Meta AI sits in WhatsApp's chat list, but kept to your chats (lib/assistant/scope.ts):
// it catches you up on a chat, a person or everything unread, and finds what was said. Anything else gets a short, friendly no,
// decided before any model runs. It works on this device only, from messages it has already opened: with the on-device model
// (lib/assistant/engine.ts) it writes in its own words, and without it it gives the quick recap and the lines that answer.
// The conversation is kept on this device only (lib/assistant/conversation.ts). The screen itself is ai-chat.tsx.

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Settings2, Trash2 } from "lucide-react";
import type { Turn, TurnPoint, TurnSubject } from "@/lib/assistant/ask";
import { conversation } from "@/lib/assistant/conversation";
import { chatLines, scopeLines } from "@/lib/assistant/from-chat";
import { MODELS, generate, installedPacks, packsUsed } from "@/lib/assistant/engine";
import { route } from "@/lib/assistant/packs";
import { buildPrompt, groundRecap, parseAnswer, quickRecap, type ChatLine, type Point } from "@/lib/assistant/recap";
import { askPrompt, findLines, intent, type Subject } from "@/lib/assistant/scope";
import { tidyPoints, withChanges } from "@/lib/assistant/tidy";
import { languageInfo } from "@/lib/i18n";
import { inPhoneApp } from "@/lib/native/plugin";
import type { Chat, Id, State } from "@/lib/types";
import { ConfirmSheet, useIsDesktop, type MenuItem } from "./ui";
import { useApp, uid } from "./provider";
import { useI18n } from "./i18n";
import { useAppRouter } from "./app-nav";
import { DOWNLOADED, EngineCard, useEngine } from "./catch-up";
import { openAt } from "./reminder-cards";
import { AiChatView, type AiSubject, type AiTurn } from "./ai-chat";

// The answer being written, if any. One Parley AI chat shows at a time, so it lives here rather than in the component.
const writing: { now: AbortController | null } = { now: null };
const stopWriting = () => writing.now?.abort();

// How much a person's recap reads, and how much of each chat a question searches.
const PERSON_LINES = 120;
const SEARCH_PER_CHAT = 150;
// Catching up on everything unread: this many chats, this many points each.
const ALL_CHATS = 5;
const ALL_POINTS = 2;

export function useConversation(): Turn[] {
  return useSyncExternalStore(conversation.subscribe, conversation.snapshot, conversation.server);
}

// A message's address in a point: its chat and its id, so a tap opens the right chat at it.
const ref = (chatId: Id, id: Id) => `${chatId}/${id}`;

// A chat's messages as the recap reads them, each named by its chat and id; and the first unread one.
function linesOf(state: State, chat: Chat, lang: Parameters<typeof chatLines>[2]): { lines: ChatLine[]; unreadFrom: string | null } {
  const messages = state.messages[chat.id] ?? [];
  const lines = chatLines(messages, state, lang).map((l) => ({ ...l, id: ref(chat.id, l.id) }));
  const theirs = messages.filter((m) => m.senderId !== state.me.id && m.kind !== "system" && m.kind !== "pin");
  const first = chat.unread > 0 ? theirs[Math.max(0, theirs.length - chat.unread)] : undefined;
  return { lines, unreadFrom: first ? ref(chat.id, first.id) : null };
}

export function AssistantThread({ className }: { className?: string }) {
  const { state, toast } = useApp();
  const { t, lang, format } = useI18n();
  const router = useAppRouter();
  const desktop = useIsDesktop();
  const phone = inPhoneApp() || !desktop;
  const engine = useEngine();
  const turns = useConversation();
  const [busy, setBusy] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const downloaded = DOWNLOADED.has(engine.phase);
  const me = state.me.name;
  const meFirst = me.split(" ")[0] || me;
  const language = languageInfo(lang).name;

  // Leaving the chat stops an answer partway, and keeps what was written.
  useEffect(() => stopWriting, []);

  const shown = useMemo(() => state.chats.filter((c) => !c.locked), [state.chats]);
  const chats: AiSubject[] = useMemo(
    () =>
      [...shown]
        .sort((a, b) => Number(b.unread > 0) - Number(a.unread > 0) || b.lastAt - a.lastAt)
        .map((c) => ({ id: c.id, kind: "chat", name: c.name, hue: c.hue, photo: c.photo || undefined, unread: c.unread })),
    [shown],
  );
  const people: AiSubject[] = useMemo(
    () =>
      Object.values(state.users)
        .filter((u) => u.id !== state.me.id && u.name)
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((u) => ({ id: u.id, kind: "person", name: u.name, hue: u.hue, photo: u.photo || undefined })),
    [state.users, state.me.id],
  );

  // The lines a recap or a question reads for a chat, a person, or (no subject) everything.
  const linesFor = (subject: TurnSubject | null): { lines: ChatLine[]; many: boolean } => {
    if (subject?.kind === "chat") {
      const chat = shown.find((c) => c.id === subject.id);
      if (!chat) return { lines: [], many: false };
      const { lines, unreadFrom } = linesOf(state, chat, lang);
      const scoped = scopeLines(lines, unreadFrom).lines;
      return { lines: scoped, many: chat.kind !== "direct" };
    }
    if (subject?.kind === "person") {
      // Their messages in every chat, and the whole one-to-one chat with them, newest last.
      const all: (ChatLine & { where: string })[] = [];
      for (const chat of shown) {
        const direct = chat.kind === "direct" && chat.memberIds.includes(subject.id);
        if (!direct && !chat.memberIds.includes(subject.id)) continue;
        for (const l of linesOf(state, chat, lang).lines) {
          const sender = (state.messages[chat.id] ?? []).find((m) => ref(chat.id, m.id) === l.id)?.senderId;
          if (direct || sender === subject.id) all.push({ ...l, where: direct ? "" : chat.name });
        }
      }
      all.sort((a, b) => a.at - b.at);
      return { lines: all.slice(-PERSON_LINES), many: false };
    }
    const all: ChatLine[] = [];
    for (const chat of shown) all.push(...linesOf(state, chat, lang).lines.slice(-SEARCH_PER_CHAT));
    return { lines: all, many: true };
  };

  // "Ravi: dinner moved" as a point: the first name in bold where more than one person wrote, and the chat it is from where a
  // point could come from any chat.
  const dressed = (points: Point[], lines: ChatLine[], opts: { names: boolean; chats: boolean }): TurnPoint[] => {
    const byId = new Map(lines.map((l) => [l.id, l]));
    return points.map((p) => {
      const line = byId.get(p.refs.at(-1) ?? "");
      const inChat = line ? shown.find((c) => c.id === line.id.split("/")[0]) : undefined;
      const chat = opts.chats && inChat ? inChat.name : "";
      // A one-to-one chat's name is the person: their name once, not twice.
      const who = opts.names && line && !line.mine && inChat?.kind !== "direct" ? line.who.split(/\s+/)[0] : "";
      return { text: p.text, refs: p.refs, where: [chat, who].filter(Boolean).join(" · ") || undefined };
    });
  };

  const reply = (subject: TurnSubject | null = null): Turn => {
    const turn: Turn = { id: uid(), role: "assistant", text: "", at: Date.now(), subject, points: [], asks: [] };
    conversation.add(turn);
    return turn;
  };

  const run = async (turn: Turn, work: (signal: AbortSignal) => Promise<void>) => {
    const ctrl = new AbortController();
    writing.now = ctrl;
    setBusy(turn.id);
    try {
      await work(ctrl.signal);
    } catch {
      if (!ctrl.signal.aborted) toast(t("assistant.chatFailed"));
    } finally {
      if (ctrl.signal.aborted) conversation.update(turn.id, { stopped: true });
      if (writing.now === ctrl) writing.now = null;
      setBusy(null);
    }
  };

  // ---- Catching up ----
  const catchUp = (subject: TurnSubject | null) => {
    const turn = reply(subject);
    void run(turn, async (signal) => {
      if (!subject) return catchUpAll(turn, signal);
      const { lines, many } = linesFor(subject);
      const quick = quickRecap(lines, me);
      const asks = dressed(tidyPoints(quick.asks, lines, me), lines, { names: many, chats: false });
      const quickPoints = dressed(tidyPoints(quick.points, lines, me), lines, { names: many, chats: false });
      if (!downloaded || lines.length < 3) {
        conversation.update(turn.id, { points: quickPoints, asks });
        return;
      }
      const prompt = buildPrompt(lines, { me: meFirst, language, group: many || subject.kind === "person" });
      const packs = route(lines, installedPacks());
      let answer = "";
      let count = 0;
      for await (const piece of generate(prompt, signal, packs)) {
        answer += piece;
        const done = answer.slice(0, answer.lastIndexOf("\n") + 1);
        const points = groundRecap(parseAnswer(done, lines), lines, me);
        if (points.length !== count) {
          count = points.length;
          conversation.update(turn.id, { points: dressed(points, lines, { names: false, chats: false }) });
        }
      }
      if (signal.aborted) return;
      const points = groundRecap(parseAnswer(answer, lines), lines, me);
      const used = packsUsed(packs).map((p) => p.id);
      conversation.update(turn.id, { points: points.length ? dressed(points, lines, { names: false, chats: false }) : quickPoints, asks, packs: used.length ? used : undefined });
    });
  };

  // Everything unread: the chats with the most unread first, a point or two each, named by chat.
  const catchUpAll = async (turn: Turn, signal: AbortSignal) => {
    const unread = shown.filter((c) => c.unread > 0).sort((a, b) => b.unread - a.unread).slice(0, ALL_CHATS);
    const points: TurnPoint[] = [];
    const asks: TurnPoint[] = [];
    for (const chat of unread) {
      if (signal.aborted) return;
      const { lines, unreadFrom } = linesOf(state, chat, lang);
      const scoped = scopeLines(lines, unreadFrom).lines;
      const quick = quickRecap(scoped, me, ALL_POINTS);
      for (const p of tidyPoints(quick.points, scoped, me)) points.push({ ...p, where: chat.name });
      for (const p of tidyPoints(quick.asks, scoped, me)) asks.push({ ...p, where: chat.name });
      conversation.update(turn.id, { points: [...points], asks: [...asks] });
    }
  };

  // ---- Finding what was said ----
  const answer = (question: string, subject: TurnSubject | null) => {
    const turn = reply(subject);
    void run(turn, async (signal) => {
      const { lines } = linesFor(subject);
      const found = findLines(question, lines, 4, subject ? [subject.name] : []);
      // As the plan stands: a line found with the change to it after, as one point (lib/assistant/tidy.ts).
      const asked = withChanges(found, lines);
      const sources = dressed(
        tidyPoints(asked.map((l) => ({ text: l.text, refs: [l.id] })), lines, me),
        lines,
        { names: true, chats: !subject || subject.kind === "person" },
      );
      if (!found.length) {
        conversation.update(turn.id, { text: t("thread.ai.notFound") });
        return;
      }
      if (!downloaded) {
        conversation.update(turn.id, { points: sources.slice(0, 3) });
        return;
      }
      // The lines that answer it with a little of what was said round each, in the order they were sent.
      const order = new Map(lines.map((l, i) => [l.id, i]));
      const near = new Set<number>();
      for (const l of asked) {
        const i = order.get(l.id) ?? 0;
        for (let j = Math.max(0, i - 2); j <= Math.min(lines.length - 1, i + 2); j++) near.add(j);
      }
      const context = [...near].sort((a, b) => a - b).map((i) => lines[i]);
      const prompt = askPrompt(question, context, { me: meFirst, language });
      let text = "";
      for await (const piece of generate(prompt, signal, route(context, installedPacks(), question), { maxTokens: 160 })) {
        text += piece;
        const shownText = text.replace(/\s*\[\d+(?:\]\[\d+)*\]/g, "").trim();
        if (!/^NOT/.test(shownText)) conversation.update(turn.id, { text: shownText });
      }
      if (signal.aborted) return;
      const clean = text.replace(/<think>[\s\S]*?<\/think>/g, "").replace(/\s*\[\d+(?:\]\[\d+)*\]/g, "").trim();
      if (!clean || /NOT FOUND/i.test(clean)) conversation.update(turn.id, { text: "", points: sources.slice(0, 3) });
      else conversation.update(turn.id, { text: clean, points: sources.slice(0, 2) });
    });
  };

  const say = (text: string) => conversation.add({ id: uid(), role: "assistant", text, at: Date.now() });

  const ask = (words: string) => {
    if (busy) return;
    conversation.add({ id: uid(), role: "user", text: words, at: Date.now() });
    const subjects = (list: AiSubject[]): Subject[] => list.map(({ id, kind, name }) => ({ id, kind, name }));
    const asked = intent(words, subjects(chats), subjects(people));
    const subjectOf = (s: Subject | null): TurnSubject | null => (s ? ([...chats, ...people].find((x) => x.id === s.id && x.kind === s.kind) ?? null) : null);
    if (asked.kind === "hello") return say(t("thread.ai.hi"));
    if (asked.kind === "outside") return say(t("thread.ai.tooMuch"));
    if (asked.kind === "catchup") return catchUp(subjectOf(asked.subject));
    answer(asked.question, subjectOf(asked.subject));
  };

  const pick = (subject: AiSubject) => {
    if (busy) return;
    const { unread: _unread, ...s } = subject;
    void _unread;
    conversation.add({ id: uid(), role: "user", text: "", at: Date.now(), subject: s });
    catchUp(s);
  };

  const view: AiTurn[] = turns.map((turn) =>
    turn.role === "user"
      ? { id: turn.id, role: "user", subject: turn.subject ?? undefined, text: turn.text || undefined }
      : { id: turn.id, role: "assistant", subject: turn.subject, text: turn.text || undefined, points: turn.points ?? [], asks: turn.asks ?? [], stopped: turn.stopped },
  );

  const menu: MenuItem[] = [
    { key: "settings", label: t("assistant.chatSettings"), icon: Settings2, onSelect: () => router.push("/settings/chats") },
    ...(turns.length ? [{ key: "clear", label: t("assistant.chatClear"), icon: Trash2, danger: true, divider: true, onSelect: () => setConfirm(true) } satisfies MenuItem] : []),
  ];

  const size = format.bytes(engine.size || MODELS[engine.choice].bytes);
  return (
    <>
      <AiChatView
        className={className}
        turns={view}
        busyId={busy}
        ready
        name={meFirst}
        chats={chats}
        people={people}
        menu={menu}
        engineCard={downloaded ? undefined : <EngineCard engine={engine} phone={phone} size={size} />}
        onCatchUp={pick}
        onAsk={ask}
        onStop={stopWriting}
        onJump={(r) => {
          const [chatId, messageId] = r.split("/");
          if (chatId && messageId) openAt(router as unknown as Parameters<typeof openAt>[0], chatId, messageId);
        }}
        onBack={() => router.push("/chats")}
      />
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
    </>
  );
}
