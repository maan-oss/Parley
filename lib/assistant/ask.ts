// The Parley AI chat (components/parley/assistant-chat.tsx): a conversation with the on-device model, like Meta AI in
// WhatsApp, except that it runs on the phone, so what you ask never leaves it and it works with no connection. This file is
// what the model is told and how much of the conversation it reads; it has no imports at run time, so the gym tests it in Node.

import type { PdfHit } from "../pdf-ask";
import type { ChatLine } from "./recap";

// The chat's address in the chat list (/chats/parley-ai). Nobody's chat id has this shape (they're generated ids).
export const ASSISTANT_ID = "parley-ai";
export const isAssistantId = (id: string) => id === ASSISTANT_ID;

// A turn of the Parley AI chat. What was asked: words, or a chat or person picked to be caught up on (subject). An answer:
// words, points (a recap, or the lines an answer comes from, each naming its messages as "<chat id>/<message id>"), or both.
export type TurnSubject = { id: string; kind: "chat" | "person"; name: string; hue: number; photo?: string };
export type TurnPoint = { text: string; refs: string[]; where?: string };
export type Turn = {
  id: string;
  role: "user" | "assistant";
  text: string;
  at: number;
  packs?: string[];
  stopped?: boolean;
  subject?: TurnSubject | null;
  points?: TurnPoint[];
  asks?: TurnPoint[];
  // The places in one's PDFs that answer (lib/pdf-ask.ts), and how many PDFs were left out for not being on this device.
  pdfs?: PdfHit[];
  more?: number;
};

// A 4096-token window: the instructions, the conversation's newest turns up to this many characters, and room for the answer.
// Indic scripts take more tokens per character, so their turns count for more.
export const CHAT_BUDGET = 6000;
const INDIC = /[\u0900-\u0d7f]/g;
export const cost = (text: string) => text.length + (text.match(INDIC)?.length ?? 0) * 1.5;

// The newest turns that fit, oldest first, always ending on the question being asked. A single long question is cut to fit.
export function recentTurns(turns: Turn[], budget = CHAT_BUDGET): Turn[] {
  const out: Turn[] = [];
  let used = 0;
  for (let i = turns.length - 1; i >= 0; i--) {
    const t = turns[i];
    if (!t.text.trim()) continue;
    const c = cost(t.text);
    if (used + c > budget) {
      if (!out.length) out.unshift({ ...t, text: t.text.slice(-Math.floor(budget / 2.5)) });
      break;
    }
    used += c;
    out.unshift(t);
  }
  // The window starts on a question, so the model never sees an answer to nothing.
  while (out.length && out[0].role !== "user") out.shift();
  return out;
}

export type ChatPrompt = { messages: { role: "system" | "user" | "assistant"; content: string }[] };

export function chatPrompt(turns: Turn[], opts: { me: string; language: string; today: string }): ChatPrompt {
  const system = [
    `You are Parley AI, a helpful assistant inside the Parley messenger. You run entirely on ${opts.me}'s phone: you have no internet, and you can't see their chats, contacts or files unless they paste them here.`,
    `Today is ${opts.today}.`,
    `Answer in the language ${opts.me} writes in. If unsure, use ${opts.language}. Hinglish gets Hinglish back.`,
    "Keep answers short and plain, like a text from a friend who knows the subject: a few sentences, or a short list when steps or options help.",
    "If you don't know or aren't sure, say so in a sentence. Never make up facts, numbers, links, prices or news. For anything that changes, like news, prices, scores or opening hours, say you can't check it offline.",
    "For medical, legal or money questions give general information and suggest a professional for their situation.",
    "When asked to write a message, write it ready to send, in their voice.",
  ].join("\n");
  return {
    messages: [{ role: "system", content: system }, ...recentTurns(turns).map((t) => ({ role: t.role, content: t.text }))],
  };
}

// The model's answer, tidied for a bubble: no thinking block, no "Parley AI:" in front, no trailing spaces.
export function cleanAnswer(text: string): string {
  return text
    .replace(/<think>[\s\S]*?(<\/think>|$)/g, "")
    .replace(/^\s*(parley ai|assistant)\s*:\s*/i, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// What the router reads: the user's own turns, newest last.
export const routeLines = (turns: Turn[]): Pick<ChatLine, "text">[] => turns.filter((t) => t.role === "user").slice(-6).map((t) => ({ text: t.text }));
