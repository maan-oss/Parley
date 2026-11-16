// Translating a message for one reader, when their device can't do it itself. Browsers and the Android app translate on
// the device first (components/parley/translate-device.ts); this is only used after the reader has said yes for the chat,
// since an encrypted message's words have to leave their device to get here. The text comes from the reader's own copy
// of the chat, so only people in the chat can ask for it. Results for messages the server already holds in the clear are
// cached per message and language, so the second person to ask pays nothing.
//
// The service is any LibreTranslate-compatible API set by PARLEY_TRANSLATE_URL (and PARLEY_TRANSLATE_KEY if it
// needs one). Without it, server translation is off and the screens say so.
import { one, run } from "./pg";
import { readDoc } from "./docs";
import { archivedMessage } from "./archive";
import { isMember } from "./engine";
import { failure, type Failure } from "../i18n/errors";
import { isLanguageCode } from "../meet";
import { takeTurn } from "./security";

const TIMEOUT_MS = 8000;
const MAX_CHARS = 2000;
const PER_MINUTE = 60;

export interface Translated {
  text: string;
  // The language the message was written in, as the service detected it.
  source: string;
  // True when the message is already in the reader's language, so there is nothing to translate.
  same: boolean;
}

export function translationOffered(): boolean {
  return !!process.env.PARLEY_TRANSLATE_URL;
}

async function cached(messageId: string, target: string): Promise<{ text: string; source: string } | undefined> {
  return one<{ text: string; source: string }>("SELECT text, source FROM translations WHERE message_id = ? AND target = ?", [messageId, target]);
}

// An encrypted message's text isn't on the server. When the reader asks for it to be translated, their browser sends
// the words along, and only then does the translation service see them. Nothing of an encrypted message is kept.
export async function translateFor(viewer: string, chatId: string, messageId: string, target: string, sentText?: string): Promise<{ ok: true; translated: Translated } | Failure> {
  if (!isLanguageCode(target)) return failure("meet.translateFailed");
  if (!(await isMember(chatId, viewer))) return failure("chats.notMember");
  const doc = await readDoc(viewer);
  const message = doc?.messages[chatId]?.find((m) => m.id === messageId) ?? (doc ? await archivedMessage(viewer, messageId, chatId) : null);
  if (!message || message.deleted) return failure("message.gone");
  const words = message.cipher !== undefined ? (sentText ?? "") : message.body;
  if (message.kind !== "text" || !words) return failure("meet.translateKind");
  if (words.length > MAX_CHARS) return failure("meet.translateTooLong");

  const hit = await cached(messageId, target);
  if (hit) return { ok: true, translated: { text: hit.text, source: hit.source, same: hit.source === target } };

  const base = process.env.PARLEY_TRANSLATE_URL;
  if (!base) return failure("meet.translateOff");
  if (!takeTurn(`translate:${viewer}`, PER_MINUTE, 60_000)) return failure("meet.translateLimit");

  let body: { translatedText?: unknown; detectedLanguage?: { language?: unknown } };
  try {
    const res = await fetch(`${base.replace(/\/$/, "")}/translate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        q: words,
        source: "auto",
        target,
        format: "text",
        ...(process.env.PARLEY_TRANSLATE_KEY ? { api_key: process.env.PARLEY_TRANSLATE_KEY } : {}),
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    if (!res.ok) return failure("meet.translateFailed");
    body = (await res.json()) as typeof body;
  } catch {
    return failure("meet.translateFailed");
  }
  if (typeof body.translatedText !== "string") return failure("meet.translateFailed");
  const detected = body.detectedLanguage?.language;
  const source = typeof detected === "string" && isLanguageCode(detected) ? detected : "und";
  const text = body.translatedText.slice(0, MAX_CHARS);
  // An encrypted message's words are only ever on the reader's side, so their translation is not kept here either.
  if (message.cipher === undefined) {
    await run(
      "INSERT INTO translations (message_id, target, text, source, created_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT (message_id, target) DO UPDATE SET text = EXCLUDED.text, source = EXCLUDED.source, created_at = EXCLUDED.created_at",
      [messageId, target, text, source, Date.now()],
    );
  }
  return { ok: true, translated: { text, source, same: source === target } };
}
