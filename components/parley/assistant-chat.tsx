"use client";

// The Parley AI chat (/chats/parley-ai), as Meta AI sits in WhatsApp's chat list, but kept to your chats (lib/assistant/scope.ts):
// it catches you up on a chat, a person or everything unread, and finds what was said. Anything else gets a short, friendly no,
// decided before any model runs. It works on this device only, from messages it has already opened: with the on-device model
// (lib/assistant/engine.ts) it writes in its own words, and without it it gives the quick recap and the lines that answer.
// The conversation is kept on this device only (lib/assistant/conversation.ts). The screen itself is ai-chat.tsx.

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { Turn, TurnPoint, TurnSubject } from "@/lib/assistant/ask";
import { conversation } from "@/lib/assistant/conversation";
import { chatLines, scopeLines } from "@/lib/assistant/from-chat";
import { RECENT_LINES, catchUp as catchUpPrompt, forModel, history as brainHistory, lines as answerLines, question as questionPrompt, shown as shownText, system as brainSystem, worthReading } from "@/lib/assistant/brain";
import { MODELS, cancelDownload, download, generate } from "@/lib/assistant/engine";
import { quickRecap, type ChatLine, type Point } from "@/lib/assistant/recap";
import { findLines, intent, saysAll, type Intent, type Subject } from "@/lib/assistant/scope";
import { tidyPoints, withChanges } from "@/lib/assistant/tidy";
import { languageInfo } from "@/lib/i18n";
import { askPdfs, keptPdf, pdfsIn, sortPdfs, sweepPdfs, type PdfHit } from "@/lib/pdf-ask";
import type { Chat, Id, State } from "@/lib/types";
import { useApp, uid } from "./provider";
import { useI18n } from "./i18n";
import { useAppRouter } from "./app-nav";
import { DOWNLOADED, useEngine } from "./catch-up";
import { openAt } from "./reminder-cards";
import { networkNow } from "./media-gate";
import { drawFace } from "./pdfjs";
import "./pdf-answer";
import { AiChatView, DownloadBar, type AiSubject, type AiTurn } from "./ai-chat";

// The answer being written, if any. One Parley AI chat shows at a time, so it lives here rather than in the component.
const writing: { now: AbortController | null } = { now: null };
const stopWriting = () => writing.now?.abort();

// How much a person's recap reads, and how much of each chat a question searches.
const PERSON_LINES = 120;
const SEARCH_PER_CHAT = 150;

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
  const engine = useEngine();
  const turns = useConversation();
  const [busy, setBusy] = useState<string | null>(null);
  // The PDFs being looked through for the question just asked: their first pages, as each is read.
  const [looking, setLooking] = useState<string[] | null>(null);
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

  // The PDFs in the chats shown. Words kept of ones whose message has gone are let go of.
  const pdfs = useMemo(() => pdfsIn(shown, state.messages), [shown, state.messages]);
  const [fan, setFan] = useState<string[]>([]);
  const pdfKey = pdfs.map((d) => d.messageId).join();
  useEffect(() => {
    let live = true;
    void (async () => {
      const everything = new Set(Object.values(state.messages).flatMap((l) => l.filter((m) => m.kind === "document" && !m.deleted).map((m) => m.id)));
      if (everything.size) await sweepPdfs(everything);
      // The newest are read as the chat opens, so the empty chat can show them and the first question finds them ready.
      const { now } = await sortPdfs(pdfs.slice(0, 3), networkNow() === "wifi");
      if (!now.length || !live) return;
      const quiet = new AbortController();
      await askPdfs("", now, { signal: quiet.signal, face: drawFace }).catch(() => []);
      const faces = (await Promise.all(now.map((d) => keptPdf(d.messageId)))).flatMap((k) => (k?.face ? [k.face] : []));
      if (live) setFan(faces);
    })();
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pdfKey]);

  // Looks a question up in the PDFs: those here already and, on Wi-Fi, those that aren't too big to fetch; or `all`, when asked to.
  const lookUp = async (words: string, subject: TurnSubject | null, signal: AbortSignal, all = false): Promise<{ hits: PdfHit[]; more: number }> => {
    // Named with a chat or a person, a question is about what is in that chat.
    const within = subject ? pdfs.filter((d) => (subject.kind === "chat" ? d.chatId === subject.id : shown.find((c) => c.id === d.chatId)?.memberIds.includes(subject.id))) : pdfs;
    const { now, later } = all ? { now: within, later: [] } : await sortPdfs(within, networkNow() === "wifi");
    if (!now.length) return { hits: [], more: later.length };
    const faces: string[] = [];
    const show = (face?: string) => {
      if (!face || signal.aborted || faces.length >= 12) return;
      faces.push(face);
      setLooking([...faces]);
    };
    try {
      const hits = await askPdfs(words, now, { signal, face: drawFace, onRead: (_, k) => show(k.face) });
      // The pile is on the screen before the answer is, however quickly that came.
      await new Promise((ok) => window.setTimeout(ok, 60));
      return { hits, more: later.length };
    } catch {
      return { hits: [], more: later.length };
    }
  };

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
      setLooking(null);
    }
  };

  // ---- Every reply, written by the model on this device (lib/assistant/brain.ts) ----
  const replyTo = (words: string, asked: Intent, subject: TurnSubject | null) => {
    const said = brainHistory(turns);
    const turn = reply(subject);
    void run(turn, async (signal) => {
      // A PDF that says it is the best answer there is: the page itself. Where a message says it too, only a very sure one is.
      let nearest: PdfHit[] = [];
      if (asked.kind === "ask" || asked.kind === "outside") {
        const { hits, more } = await lookUp(words, asked.kind === "ask" ? subject : null, signal);
        if (signal.aborted) return;
        const said = asked.kind === "ask" ? findLines(asked.question, linesFor(subject).lines, 4, subject ? [subject.name] : []) : [];
        if (hits[0]?.sure && (hits[0].score >= 1 || !said.some((l) => saysAll(words, l.text, subject ? [subject.name] : [])))) return conversation.update(turn.id, { pdfs: hits, text: hits[0].answer || hits[0].text, more });
        nearest = asked.kind === "ask" ? hits : [];
        if (more) conversation.update(turn.id, { more });
        setLooking(null);
        // Without the model: the messages that say it, or else the nearest page.
        if (!downloaded) {
          if (said.length) {
            const lines = linesFor(subject);
            // A plan with the change that came to it later, as one.
            const near = withChanges(said.slice(0, 3), lines.lines);
            const points = dressed(tidyPoints(near.map((l) => ({ text: l.text, refs: [l.id] })), near, me), lines.lines, { names: true, chats: !subject });
            return conversation.update(turn.id, { text: points.map((p) => p.text).join("\n"), points });
          }
          if (nearest.length) return conversation.update(turn.id, { pdfs: nearest, text: nearest[0].text });
          return conversation.update(turn.id, { text: t(asked.kind === "outside" ? "thread.ai.tooMuch" : "thread.ai.notFound") });
        }
      } else if (!downloaded) {
        if (asked.kind === "hello") return conversation.update(turn.id, { text: t("thread.ai.hi") });
        const lines = subject ? linesFor(subject).lines : shown.filter((c) => c.unread > 0).flatMap((c) => linesOf(state, c, lang).lines.slice(-c.unread));
        const recap = quickRecap(worthReading(lines), me);
        const points = dressed(tidyPoints(recap.points, lines, me), lines, { names: true, chats: !subject });
        return conversation.update(turn.id, { text: points.map((p) => p.text).join("\n"), points, asks: dressed(tidyPoints(recap.asks, lines, me), lines, { names: true, chats: !subject }) });
      }
      let given: ChatLine[] = [];
      let asks: TurnPoint[] = [];
      let maxTokens = 160;
      let prompt = "";
      if (asked.kind === "catchup") {
        maxTokens = 170;
        if (subject?.kind === "chat") {
          const chat = shown.find((c) => c.id === subject.id);
          const { lines, unreadFrom } = chat ? linesOf(state, chat, lang) : { lines: [], unreadFrom: null };
          const at = unreadFrom ? lines.findIndex((l) => l.id === unreadFrom) : -1;
          const unread = at >= 0 ? lines.slice(at) : [];
          given = worthReading(unread.length ? unread : lines.slice(-RECENT_LINES));
          if (unread.length) asks = dressed(tidyPoints(quickRecap(given, me).asks, given, me), given, { names: chat?.kind !== "direct", chats: false });
          prompt = catchUpPrompt(subject.name, forModel(given, meFirst, chat?.kind === "direct"), unread.length > 0, asks.length > 0, meFirst);
        } else if (subject?.kind === "person") {
          given = worthReading(linesFor(subject).lines);
          prompt = catchUpPrompt(subject.name, forModel(given), false, false, meFirst);
        } else {
          const all: ChatLine[] = [];
          for (const chat of shown.filter((c) => c.unread > 0).sort((a, b) => b.unread - a.unread).slice(0, 5)) {
            const { lines, unreadFrom } = linesOf(state, chat, lang);
            const at = unreadFrom ? lines.findIndex((l) => l.id === unreadFrom) : -1;
            for (const l of (at >= 0 ? lines.slice(at) : []).slice(-10)) all.push(chat.kind === "direct" ? l : { ...l, who: `${l.who} (in ${chat.name})` });
          }
          given = worthReading(all);
          prompt = catchUpPrompt("everything I haven't read", forModel(given), true, false, meFirst);
        }
      } else if (asked.kind === "ask") {
        const { lines } = linesFor(subject);
        const found = findLines(asked.question, lines, 4, subject ? [subject.name] : []);
        const near = withChanges(found, lines);
        const order = new Map(lines.map((l, i) => [l.id, i]));
        const keep = new Set<number>();
        for (const l of near) {
          const i = order.get(l.id) ?? 0;
          for (let j = Math.max(0, i - 2); j <= Math.min(lines.length - 1, i + 2); j++) keep.add(j);
        }
        given = [...keep].sort((a, b) => a - b).map((i) => lines[i]);
        prompt = questionPrompt(words, forModel(given));
      } else {
        maxTokens = asked.kind === "outside" ? 90 : 110;
        prompt = questionPrompt(words, [], asked.kind === "outside", false);
      }
      const messages = [{ role: "system" as const, content: brainSystem(meFirst, language) }, ...said, { role: "user" as const, content: prompt }];
      let raw = "";
      for await (const piece of generate({ messages }, signal, [], { maxTokens, temperature: 0.15 })) {
        raw += piece;
        conversation.update(turn.id, { text: shownText(raw) }, false);
      }
      if (signal.aborted) return;
      // What's waiting on the person shows under its own heading, so a line that only says it again goes.
      const asked2 = new Set(asks.flatMap((a) => a.refs));
      const points = answerLines(raw, given, me).filter((p) => !p.refs.length || !p.refs.every((r) => asked2.has(r)));
      const text = points.map((p) => p.text).join("\n") || shownText(raw);
      conversation.update(turn.id, { text, points, asks });
    });
  };

  const ask = (words: string) => {
    if (busy) return;
    conversation.add({ id: uid(), role: "user", text: words, at: Date.now() });
    const subjects = (list: AiSubject[]): Subject[] => list.map(({ id, kind, name }) => ({ id, kind, name }));
    const asked = intent(words, subjects(chats), subjects(people));
    const subjectOf = (s: Subject | null): TurnSubject | null => (s ? ([...chats, ...people].find((x) => x.id === s.id && x.kind === s.kind) ?? null) : null);
    replyTo(words, asked, asked.kind === "catchup" || asked.kind === "ask" ? subjectOf(asked.subject) : null);
  };

  const pick = (subject: AiSubject) => {
    if (busy || !downloaded) return;
    const { unread: _unread, ...s } = subject;
    void _unread;
    conversation.add({ id: uid(), role: "user", text: "", at: Date.now(), subject: s });
    replyTo("", { kind: "catchup", subject: { id: s.id, kind: s.kind, name: s.name } }, s);
  };

  // The PDFs left out are fetched and asked the same question, in the same answer.
  const askMore = (turnId: string) => {
    const at = turns.findIndex((x) => x.id === turnId);
    const turn = turns[at];
    const words = turns[at - 1]?.text;
    if (busy || !turn || !words) return;
    conversation.update(turn.id, { text: "", points: [], pdfs: undefined, more: 0 });
    void run(turn, async (signal) => {
      const { hits } = await lookUp(words, turn.subject ?? null, signal, true);
      if (!signal.aborted) conversation.update(turn.id, hits.length ? { pdfs: hits, text: hits[0].answer || hits[0].text } : { text: t("thread.ai.notFound") });
    });
  };

  const view: AiTurn[] = turns.map((turn) =>
    turn.role === "user"
      ? { id: turn.id, role: "user", subject: turn.subject ?? undefined, text: turn.text || undefined }
      : { id: turn.id, role: "assistant", subject: turn.subject, text: turn.text || undefined, points: turn.points ?? [], asks: turn.asks ?? [], stopped: turn.stopped, pdfs: turn.pdfs, more: turn.more },
  );

  const size = format.bytes(engine.size || MODELS[engine.choice].bytes);
  const getting = engine.phase === "downloading";
  const problem = engine.problem === "network" ? t("assistant.problemNetwork") : engine.problem === "space" ? t("assistant.problemSpace", { size }) : null;
  const bar =
    engine.phase === "absent" || engine.phase === "downloading" || engine.phase === "unsupported" || engine.phase === "unknown" ? (
      <DownloadBar
        state={engine.phase}
        progress={engine.progress}
        title={engine.phase === "unsupported" ? t("thread.ai.unsupportedPhone") : getting ? t("assistant.getTitle") : `${t("assistant.getTitle")} · ${size}`}
        line={getting ? t("assistant.downloading", { done: format.bytes(engine.progress * engine.total), size: format.bytes(engine.total) }) : engine.phase === "absent" ? problem : null}
        problem={!getting && !!problem}
        onGet={() => void download()}
        onCancel={cancelDownload}
      />
    ) : undefined;
  // The model is offered with the empty chat, while it comes in, and when an answer needed it.
  const lastTurn = turns.at(-1);
  const wanted = !turns.length || getting || (!busy && lastTurn?.role === "assistant" && !lastTurn.pdfs?.length && !lastTurn.points?.length);
  return (
    <AiChatView
      className={className}
      turns={view}
      busyId={busy}
      ready={downloaded}
      name={meFirst}
      chats={chats}
      people={people}
      download={wanted && engine.phase !== "unsupported" && engine.phase !== "unknown" ? bar : undefined}
      looking={looking}
      fan={fan}
      onMore={askMore}
      onSettings={() => router.push("/settings/parley-ai")}
      onCatchUp={pick}
      onAsk={ask}
      onStop={stopWriting}
      onJump={(r) => {
        const [chatId, messageId] = r.split("/");
        if (chatId && messageId) openAt(router as unknown as Parameters<typeof openAt>[0], chatId, messageId);
      }}
      onBack={() => router.push("/chats")}
    />
  );
}
