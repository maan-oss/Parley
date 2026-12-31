"use client";

// A chat's unread messages, summed up: WhatsApp's Message Summaries, in Parley's way. Many unread messages put "Summarize" on
// the unread line (thread.tsx); a tap opens this sheet with the bird's bubble, the points dropping in, and what people asked
// you under "Waiting on you". A tap on a point opens the chat at that message. Written on this device from messages it has
// already decrypted (lib/assistant/recap.ts); nothing leaves it, and no one in the chat sees that you looked.
//
// With the on-device model (lib/assistant/engine.ts) the points are written in its own words; without it, the quick recap
// (the lines that say the most, tidied) shows at once.

import { useEffect, useMemo, useState } from "react";
import { chatLines, scopeLines } from "@/lib/assistant/from-chat";
import { quickRecap, type ChatLine, type Point } from "@/lib/assistant/recap";
import { catchUp as catchUpPrompt, forModel, lines as answerLines, system as brainSystem, worthReading } from "@/lib/assistant/brain";
import { generate, installedPacks } from "@/lib/assistant/engine";
import { route } from "@/lib/assistant/packs";
import { languageInfo } from "@/lib/i18n";
import { tidyPoints } from "@/lib/assistant/tidy";
import type { Id, Message } from "@/lib/types";
import { Sheet } from "./ui";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { RecapBubble, type AiPoint } from "./ai-parts";
import { AssistantFace } from "./assistant-face";
import { DOWNLOADED, useEngine } from "./catch-up";

export { SUMMARY_FROM } from "./summary-from";

export function SummarySheet({ open, onClose, count, messages, unreadFrom, group, onJump }: { open: boolean; onClose: () => void; count: number; messages: Message[]; unreadFrom: Id | null; group: boolean; onJump: (id: Id) => void }) {
  const { t } = useI18n();
  return (
    <Sheet open={open} onClose={onClose} bare>
      {open && (
        <div className="flex flex-col gap-4 px-3 pt-2 pb-5">
          {/* The bird says it: its face beside what this is, its words in the bubble under it. */}
          <div className="flex items-center gap-3">
            <AssistantFace size={46} mood="happy" />
            <h2 className="text-[19px] font-semibold tracking-[-0.015em]">{t("thread.unreadDivider", { count })}</h2>
          </div>
          <SummaryBody
            messages={messages}
            group={group}
            unreadFrom={unreadFrom}
            onJump={(id) => {
              onClose();
              // After the sheet has gone, so the jump scrolls the chat and not the sheet.
              window.setTimeout(() => onJump(id), 180);
            }}
          />
        </div>
      )}
    </Sheet>
  );
}

function SummaryBody({ messages, unreadFrom, group, onJump }: { messages: Message[]; unreadFrom: Id | null; group: boolean; onJump: (id: Id) => void }) {
  const { state } = useApp();
  const { lang } = useI18n();
  const engine = useEngine();
  const downloaded = DOWNLOADED.has(engine.phase);
  // Read once as the sheet opens: a message arriving meanwhile doesn't change the summary under the reader's eyes.
  const [lines] = useState(() => scopeLines(chatLines(messages, state, lang), unreadFrom).lines);
  const recap = useMemo(() => {
    const quick = quickRecap(lines, state.me.name);
    return { points: tidyPoints(quick.points, lines, state.me.name), asks: tidyPoints(quick.asks, lines, state.me.name) };
  }, [lines, state.me.name]);
  const byId = useMemo(() => new Map(lines.map((l) => [l.id, l])), [lines]);
  // Names lead the points only when more than one person wrote them: in a chat with one person, theirs goes without saying.
  const many = new Set([...recap.points, ...recap.asks].map((p) => byId.get(p.refs.at(-1) ?? "")?.who)).size > 1;

  // With the model on this device, it writes the summary in its own words: typing dots, then each point as its line is
  // finished and checked against the messages (groundRecap). The quick recap stays if the model can't.
  const [written, setWritten] = useState<{ points: Point[]; done: boolean } | null>(null);
  useEffect(() => {
    if (!downloaded || lines.length < 3) return;
    const stop = new AbortController();
    const me = state.me.name;
    const first = me.split(" ")[0] || me;
    // The same instructions and reading as Parley AI's own chat (lib/assistant/brain.ts), so a summary here is as good as one
    // there; what's waiting on the person shows under its own heading, so the model leaves it out.
    const given = worthReading(lines);
    const asked = new Set(recap.asks.flatMap((a) => a.refs));
    const read = (text: string) => answerLines(text, given, me).filter((p) => !p.refs.length || !p.refs.every((r) => asked.has(r)));
    const prompt = {
      messages: [
        { role: "system" as const, content: brainSystem(first, languageInfo(lang).name) },
        { role: "user" as const, content: catchUpPrompt("this chat", forModel(given, first, !group), true, recap.asks.length > 0, first) },
      ],
    };
    const packs = route(lines, installedPacks());
    void (async () => {
      let answer = "";
      let count = 0;
      setWritten({ points: [], done: false });
      try {
        for await (const piece of generate(prompt, stop.signal, packs, { maxTokens: 170, temperature: 0.15 })) {
          answer += piece;
          const points = read(answer.slice(0, answer.lastIndexOf("\n") + 1));
          if (points.length !== count) {
            count = points.length;
            setWritten({ points, done: false });
          }
        }
        if (stop.signal.aborted) return;
        const points = read(answer);
        setWritten(points.length ? { points, done: true } : null);
      } catch {
        if (!stop.signal.aborted) setWritten(null);
      }
    })();
    return () => stop.abort();
    // Once, as the sheet opens: the lines don't change after.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [downloaded]);

  if (written) {
    return <RecapBubble points={named(written.points, byId, false)} asks={named(recap.asks, byId, many)} live={!written.done} face={null} still onJump={onJump} />;
  }
  return (
    <RecapBubble points={named(recap.points, byId, many)} asks={named(recap.asks, byId, many)} live={false} enter face={null} still onJump={onJump} />
  );
}

// A point as the bubble shows it: the first name in bold when it is needed, then the words.
function named(points: Point[], byId: Map<string, ChatLine>, withNames: boolean): AiPoint[] {
  return points.map((p) => {
    const who = byId.get(p.refs.at(-1) ?? "")?.who;
    return withNames && who ? { text: p.text, refs: p.refs, where: who.split(/\s+/)[0] } : { text: p.text, refs: p.refs };
  });
}
