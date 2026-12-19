// Reads a WhatsApp chat export: the _chat.txt inside the export's .zip, or the .txt on its own. WhatsApp writes the same
// chat two ways, one line per message. Android: "12/03/2024, 14:05 - Ana: Hello". iPhone: "[12/03/2024, 14:05:33] Ana: Hello".
// Dates are day-first or month-first depending on the phone's language, so the order is read from the whole chat: a day is
// never above 12 in a month-first chat, and a first part above 12 means day-first. A message that runs on over several
// lines keeps its lines together. Media is named where the export names the file: "IMG-….jpg (file attached)" on
// Android, "<attached: …>" on iPhone. Nothing here reads the phone itself.

export type ImportedMessage = {
  at: number; // milliseconds, the phone's local time as written in the export
  from: string; // the sender's name as the export writes it; "" for a note from WhatsApp itself
  kind: "text" | "media" | "system";
  text: string;
  media?: string; // the file's name in the export, when one is attached
};

export type ParsedChat = { title: string; messages: ImportedMessage[]; senders: string[] };

// Marks that read as nothing: left-to-right and right-to-left marks, and the bidi embedding controls WhatsApp puts around names.
const INVISIBLE = /[‎‏‪-‮⁦-⁩﻿]/g;

const ANDROID = /^(\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4}),? (\d{1,2}[:.]\d{2}(?:[:.]\d{2})?)(?:\s?([AaPp])\.?[Mm]\.?)? - (.*)$/;
const IOS = /^\[(\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4}),? (\d{1,2}[:.]\d{2}(?:[:.]\d{2})?)(?:\s?([AaPp])\.?[Mm]\.?)?\] (.*)$/;

const OMITTED = /^<?(?:media|image|video|audio|voice|sticker|gif|document|contact card) omitted>?$/i;

type RawLine = { a: number; b: number; c: number; time: string; meridiem: string | undefined; rest: string };

function startOf(line: string): RawLine | null {
  const m = ANDROID.exec(line) ?? IOS.exec(line);
  if (!m) return null;
  const [, date, time, meridiem, rest] = m;
  const [a, b, c] = date.split(/[/.-]/).map(Number);
  return { a, b, c, time, meridiem: meridiem?.toLowerCase(), rest };
}

// Reads the export's own order. A first part above 12 can't be a month, so the day comes first; a second part above 12
// can't be a month, so the month comes first. With neither seen, the chat is read day first.
function dayFirst(lines: RawLine[]): boolean {
  let firstIsDay = false;
  let secondIsDay = false;
  for (const l of lines) {
    if (l.a > 12) firstIsDay = true;
    if (l.b > 12) secondIsDay = true;
  }
  return secondIsDay && !firstIsDay ? false : true;
}

function timeOf(time: string, meridiem: string | undefined): [number, number, number] {
  const parts = time.split(/[:.]/).map(Number);
  let h = parts[0];
  const min = parts[1];
  const s = parts[2] ?? 0;
  if (meridiem) {
    if (meridiem === "p" && h < 12) h += 12;
    if (meridiem === "a" && h === 12) h = 0;
  }
  return [h, min, s];
}

// The sender, when the text has one: "Name: message". WhatsApp writes a note from itself with no name before the colon.
// A sender who isn't in the phone's contacts is shown with a "~" in front, which is not part of the name.
function splitSender(rest: string): { from: string; text: string } | null {
  const i = rest.indexOf(": ");
  if (i <= 0) return null;
  const from = rest.slice(0, i).replace(/^~\s*/, "").replace(/ /g, " ").trim();
  if (!from) return null;
  return { from, text: rest.slice(i + 2) };
}

// Reads the attached file's name from a message, or null when the message has no file.
function attachedFile(text: string): string | null {
  const android = /^(.+?) \(file attached\)$/.exec(text.trim());
  if (android) return android[1].trim();
  const iphone = /^<attached: (.+)>$/.exec(text.trim());
  if (iphone) return iphone[1].trim();
  return null;
}

export function parseWhatsAppText(source: string, title = "WhatsApp chat"): ParsedChat {
  // An iPhone export marks WhatsApp's own notices (the encryption notice, "changed the group name"…) with an invisible
  // left-to-right mark straight after the name; it is kept as a sign (\u0001) while the other invisible marks go.
  const raw = source.replace(/\r\n?/g, "\n").replace(/: \u200e/g, ": \u0001").replace(INVISIBLE, "");
  const lines: { line: string; start: RawLine | null }[] = raw.split("\n").map((line) => ({ line, start: startOf(line) }));
  const starts = lines.flatMap((x) => (x.start ? [x.start] : []));
  const first = dayFirst(starts);

  const messages: ImportedMessage[] = [];
  for (const { line, start } of lines) {
    if (start) {
      const [day, month, year] = first ? [start.a, start.b, start.c] : [start.b, start.a, start.c];
      const fullYear = year < 100 ? 2000 + year : year;
      const [h, min, s] = timeOf(start.time, start.meridiem);
      const at = new Date(fullYear, month - 1, day, h, min, s).getTime();
      const sender = splitSender(start.rest);
      const notice = sender ? sender.text.startsWith("\u0001") : false;
      const body = sender ? sender.text.replace(/\u0001/g, "") : start.rest;
      const from = sender ? sender.from : "";
      if (!sender) {
        messages.push({ at, from, kind: "system", text: body });
        continue;
      }
      const media = attachedFile(body);
      if (notice && !media && !OMITTED.test(body.trim())) {
        messages.push({ at, from: "", kind: "system", text: body });
        continue;
      }
      if (media) messages.push({ at, from, kind: "media", text: "", media });
      else if (OMITTED.test(body.trim())) messages.push({ at, from, kind: "media", text: "" });
      else messages.push({ at, from, kind: "text", text: body });
    } else if (messages.length > 0 && line.length > 0) {
      // A line that starts no message belongs to the one before it.
      const last = messages[messages.length - 1];
      last.text = last.text ? `${last.text}\n${line}` : line;
      if (last.kind === "media" && last.text) last.kind = last.media ? "media" : "text";
    }
  }
  const senders = senderList(messages);
  return { title, messages, senders };
}

// The names that sent messages, most frequent first. The person picks which one is them.
export function senderList(messages: ImportedMessage[]): string[] {
  const count = new Map<string, number>();
  for (const m of messages) if (m.from && m.kind !== "system") count.set(m.from, (count.get(m.from) ?? 0) + 1);
  return [...count.entries()].sort((a, b) => b[1] - a[1]).map(([name]) => name);
}

// The file name for a chat's title, from the export's own name ("WhatsApp Chat - Ana.zip", "WhatsApp Chat with Ana.txt").
export function titleFromFileName(name: string): string {
  const base = name.replace(/\.(zip|txt)$/i, "");
  const m = /^WhatsApp Chat (?:-|with) (.+)$/i.exec(base);
  return (m ? m[1] : base).trim() || "WhatsApp chat";
}
