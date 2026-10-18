import { isKey, languageInfo, t, type KeyIn, type Lang, type Vars } from "./i18n";
import type { Message, Notice } from "./types";

// System lines in a chat ("Ada added Ben", "You changed the group name to …"). The server saves each one as
// a key in the "notices" namespace and its values (meta.notice), with the English in the message's body.
// Every screen draws the line from the key, in the reader's language. Lines saved before notices existed,
// which have only a body, keep showing that body.

// A key in the notices namespace, without the namespace: "renamed".
export type NoticeKey = KeyIn<"notices">;
export type NoticeVars = NonNullable<Notice["vars"]>;

// What the server saves for a line.
export function notice(key: NoticeKey, vars?: NoticeVars): Notice {
  return vars ? { key: `notices.${key}`, vars } : { key: `notices.${key}` };
}

// Keeps a name in its own direction inside a right-to-left sentence.
const isolated = (text: string) => `\u2068${text}\u2069`;

// The values as t() takes them: a list of names joined the language's way, a missing name as "Someone".
function prepare(lang: Lang, vars: NoticeVars | undefined, isolate: boolean): Vars | undefined {
  if (!vars || typeof vars !== "object") return undefined;
  const { locale } = languageInfo(lang);
  const name = (text: string) => {
    const shown = text || t(lang, "thread.someone");
    return isolate ? isolated(shown) : shown;
  };
  const out: Vars = {};
  for (const [key, value] of Object.entries(vars)) {
    if (typeof value === "number") out[key] = value;
    else if (typeof value === "string") out[key] = name(value);
    else if (Array.isArray(value)) out[key] = new Intl.ListFormat(locale, { type: "conjunction" }).format(value.filter((v): v is string => typeof v === "string").map(name));
  }
  return out;
}

// A line in this language. One with no notice, or with a key this version of Parley doesn't know, shows the
// words it was saved with. Names are isolated in right-to-left languages unless `isolate` is false (exports).
export function noticeText(lang: Lang, n: Notice | null | undefined, fallback: string, isolate = languageInfo(lang).dir === "rtl"): string {
  if (!n || typeof n.key !== "string" || !n.key.startsWith("notices.") || !isKey(n.key)) return fallback;
  return t(lang, n.key, prepare(lang, n.vars, isolate));
}

// The words of a system message, as the chat, the chat list and alerts show them.
export function systemText(m: Pick<Message, "body" | "meta">, lang: Lang): string {
  return noticeText(lang, m.meta?.notice, m.body);
}
