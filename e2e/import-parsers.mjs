// Unit checks for reading chats and contacts that people bring from other apps (lib/import): WhatsApp's two export
// formats and their dates, Telegram's export, vCard contacts, and reading a .zip in pieces. No server needed:
//   node --experimental-strip-types e2e/import-parsers.mjs
import zlib from "node:zlib";
import { parseWhatsAppText, titleFromFileName, senderList } from "../lib/import/whatsapp.ts";
import { parseTelegram } from "../lib/import/telegram.ts";
import { parseVCard } from "../lib/import/vcard.ts";
import { readZipIndex, readZipEntry, findEntry, mimeOf } from "../lib/import/zip.ts";
import { metaText, parseMetaMessages, parseMetaThread, metaOwner, metaSourceOf, isMetaThreadFile, isMetaPage } from "../lib/import/meta.ts";
import { appleTime, attributedText, readMessagesDb } from "../lib/import/imessage.ts";
import { ageGate, MINIMUM_AGE } from "../lib/age.ts";
import initSqlJs from "sql.js";
import { fileURLToPath } from "node:url";

let failed = 0;
const check = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const at = (y, mo, d, h, mi, s = 0) => new Date(y, mo - 1, d, h, mi, s).getTime();

// ----- WhatsApp, Android (24-hour) -----
const android = [
  "12/03/2024, 14:05 - Messages and calls are end-to-end encrypted. No one outside of this chat can read them.",
  "12/03/2024, 14:06 - Ana: Hello there",
  "13/03/2024, 09:10 - Ben: Hi Ana",
  "how are you",
  "13/03/2024, 09:11 - Ana: IMG-20240313-WA0001.jpg (file attached)",
  "Look at this",
  "13/03/2024, 09:12 - ~ Cy Unsaved: <Media omitted>",
].join("\n");
const a = parseWhatsAppText(android, "Ana & Ben");
check(a.messages.length === 5, "Android: five messages, with a multi-line message kept whole", String(a.messages.length));
check(a.messages[0].kind === "system" && a.messages[0].from === "", "Android: WhatsApp's own note is a system line with no sender");
check(a.messages[1].from === "Ana" && a.messages[1].text === "Hello there" && a.messages[1].at === at(2024, 3, 12, 14, 6), "Android: sender, text and time of a plain message");
check(a.messages[2].text === "Hi Ana\nhow are you", "Android: a line with no date belongs to the message before it");
check(a.messages[3].kind === "media" && a.messages[3].media === "IMG-20240313-WA0001.jpg" && a.messages[3].text === "Look at this", "Android: an attached file, with its caption on the next line");
check(a.messages[4].from === "Cy Unsaved" && a.messages[4].kind === "media" && a.messages[4].media === undefined, "Android: a number not saved in contacts loses its ~, and an omitted file has no file name");
check(eq(a.senders, ["Ana", "Ben", "Cy Unsaved"]), "Android: senders, most frequent first", JSON.stringify(a.senders));
check(a.title === "Ana & Ben", "Android: the title is the one given");

// ----- WhatsApp, iPhone (brackets, seconds, narrow no-break space before AM/PM, hidden direction marks) -----
const ios = [
  "‎[12/03/2024, 2:05:33 PM] ‎Ana: Hi",
  "[12/03/2024, 2:06:01 PM] ‪Ben‬: <attached: 00000012-PHOTO-2024-03-12-14-06-01.jpg>",
  "[12/03/2024, 12:00:00 AM] Ana: midnight",
].join("\n");
const i = parseWhatsAppText(ios);
check(i.messages.length === 3, "iPhone: three messages", String(i.messages.length));
check(i.messages[0].at === at(2024, 3, 12, 14, 5, 33), "iPhone: 2:05:33 PM is 14:05:33");
check(i.messages[0].from === "Ana" && i.messages[0].text === "Hi", "iPhone: hidden direction marks are dropped from the name and the text");
check(i.messages[1].from === "Ben" && i.messages[1].kind === "media" && i.messages[1].media === "00000012-PHOTO-2024-03-12-14-06-01.jpg", "iPhone: <attached: …> names the file");
check(i.messages[2].at === at(2024, 3, 12, 0, 0, 0), "iPhone: 12:00:00 AM is midnight");

// ----- Dates: the export's own order -----
const monthFirst = "03/12/2024, 14:05 - Ana: first\n03/25/2024, 09:00 - Ben: second";
const mf = parseWhatsAppText(monthFirst);
check(mf.messages[0].at === at(2024, 3, 12, 14, 5), "a month-first chat reads 03/12 as March 12, since 25 in the second place shows the order");
check(mf.messages[1].at === at(2024, 3, 25, 9, 0), "a month-first chat reads 25 as the day, because it can't be a month");
const dayFirstChat = "05/03/2024, 10:00 - Ana: a\n06/03/2024, 10:00 - Ben: b";
check(parseWhatsAppText(dayFirstChat).messages[0].at === at(2024, 3, 5, 10, 0), "a chat that doesn't settle the order reads day first");

// ----- 12-hour Android and a two-digit year -----
const twelve = "1/2/24, 2:30 pm - Ana: afternoon\n1/2/24, 12:15 am - Ana: early";
const tw = parseWhatsAppText(twelve);
check(tw.messages[0].at === at(2024, 2, 1, 14, 30), "a 12-hour time with pm adds twelve hours, and the two-digit year is 2024");
check(tw.messages[1].at === at(2024, 2, 1, 0, 15), "12:15 am is 00:15");

// ----- Titles and senders -----
check(titleFromFileName("WhatsApp Chat - Ana Smith.zip") === "Ana Smith", "the title is the name in the export's file name (dash form)");
check(titleFromFileName("WhatsApp Chat with Ben.txt") === "Ben", "the title is the name in the export's file name (with form)");
check(titleFromFileName("Old notes.zip") === "Old notes", "a file with any other name keeps its name");
check(eq(senderList([{ at: 1, from: "", kind: "system", text: "x" }, { at: 2, from: "Ben", kind: "text", text: "y" }]), ["Ben"]), "system notes are not counted as senders");

// ----- Telegram -----
const tg = parseTelegram({
  name: "Ben",
  type: "personal_chat",
  messages: [
    { type: "message", date: "2024-03-12T14:05:00", from: "Ana", text: "Hello" },
    { type: "message", date: "2024-03-12T14:06:00", from: "Ben", text: ["Look ", { type: "link", text: "here" }], photo: "photos/photo_1.jpg" },
    { type: "service", date: "2024-03-12T14:07:00", actor: "Ana", action: "joined the group" },
    { type: "message", date: "2024-03-12T14:08:00", from: "Ana", photo: "(File not included. Change data exporting settings to download.)" },
    { type: "message", date: "not a date", from: "Ana", text: "dropped" },
  ],
});
check(tg.length === 1 && tg[0].title === "Ben" && tg[0].messages.length === 4, "Telegram: one chat, the message with an unreadable date is dropped", String(tg[0]?.messages.length));
check(tg[0].messages[0].text === "Hello" && tg[0].messages[0].at === at(2024, 3, 12, 14, 5), "Telegram: a text message and its time");
check(tg[0].messages[1].kind === "media" && tg[0].messages[1].media === "photos/photo_1.jpg" && tg[0].messages[1].text === "Look here", "Telegram: a photo keeps its path, and a text made of pieces is joined");
check(tg[0].messages[2].kind === "system" && tg[0].messages[2].text === "Ana joined the group", "Telegram: a service message is a system line");
check(tg[0].messages[3].kind === "text" && tg[0].messages[3].text === "(media not included in the export)", "Telegram: a photo the export left out says so");
const full = parseTelegram({ chats: { list: [{ name: "A", messages: [{ type: "message", date: "2024-01-01T10:00:00", from: "X", text: "hi" }] }, { name: "Empty", messages: [] }] } });
check(full.length === 1 && full[0].title === "A", "Telegram: a full export gives its chats, and empty ones are left out");
let threw = false;
try {
  parseTelegram({ hello: 1 });
} catch {
  threw = true;
}
check(threw, "Telegram: a file that isn't an export is refused");

// ----- vCard -----
const cards = [
  "BEGIN:VCARD",
  "VERSION:3.0",
  "FN:Ana Smith",
  "TEL;TYPE=CELL:+61 412 345 678",
  "TEL;TYPE=WORK:0212 345 678",
  "TEL;TYPE=CELL:+61 412 345 678",
  "END:VCARD",
  "BEGIN:VCARD",
  "VERSION:3.0",
  "N:Ben;;;;",
  "FN:Ben Long",
  "  Name",
  "TEL;VALUE=uri:tel:+91 98450 12345",
  "END:VCARD",
  "BEGIN:VCARD",
  "N:Cy;;;;",
  "END:VCARD",
  "BEGIN:VCARD",
  "END:VCARD",
].join("\r\n");
const vc = parseVCard(cards);
check(vc.length === 3, "vCard: three cards, the one with no name and no number is left out", String(vc.length));
check(eq(vc[0], { name: "Ana Smith", phones: ["+61 412 345 678", "0212 345 678"] }), "vCard: the name, and each number once, with its type parameter removed");
check(vc[1].name === "Ben Long Name" && eq(vc[1].phones, ["+91 98450 12345"]), "vCard: a folded name is joined, and tel: is removed from the number", JSON.stringify(vc[1]));
check(vc[2].name === "Cy" && vc[2].phones.length === 0, "vCard: a card with only an N field is named from it", JSON.stringify(vc[2]));

// ----- ZIP: build a small archive with a deflated and a stored entry, then read it in pieces -----
function buildZip(files) {
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const f of files) {
    const name = Buffer.from(f.name, "utf8");
    const raw = Buffer.from(f.data, "utf8");
    const method = f.deflate ? 8 : 0;
    const comp = f.deflate ? zlib.deflateRawSync(raw) : raw;
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(method, 8);
    local.writeUInt32LE(comp.length, 18);
    local.writeUInt32LE(raw.length, 22);
    local.writeUInt16LE(name.length, 26);
    locals.push(local, name, comp);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(method, 10);
    central.writeUInt32LE(comp.length, 20);
    central.writeUInt32LE(raw.length, 24);
    central.writeUInt16LE(name.length, 28);
    central.writeUInt32LE(offset, 42);
    centrals.push(central, name);
    offset += 30 + name.length + comp.length;
  }
  const cd = Buffer.concat(centrals);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(cd.length, 12);
  eocd.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, cd, eocd]);
}
const chatText = android;
const zipBytes = buildZip([
  { name: "_chat.txt", data: chatText, deflate: true },
  { name: "IMG-20240313-WA0001.jpg", data: "not really a picture", deflate: false },
  { name: "Chat folder/photos/photo_1.jpg", data: "another", deflate: true },
]);
const zipFile = new Blob([zipBytes]);
const entries = await readZipIndex(zipFile);
check(entries.length === 3 && entries[0].name === "_chat.txt", "zip: the file list is read from the end of the archive", entries.map((e) => e.name).join(", "));
const text = await (await readZipEntry(zipFile, entries[0])).text();
check(text === chatText, "zip: a deflated entry inflates to its text");
const pic = await (await readZipEntry(zipFile, entries[1], "image/jpeg")).text();
check(pic === "not really a picture", "zip: a stored entry is read as it is");
check(findEntry(entries, "IMG-20240313-WA0001.jpg")?.name === "IMG-20240313-WA0001.jpg", "zip: a media name finds its file at the top");
check(findEntry(entries, "photos/photo_1.jpg")?.name === "Chat folder/photos/photo_1.jpg", "zip: a Telegram path finds its file in a folder");
check(findEntry(entries, "missing.jpg") === undefined, "zip: a name that isn't there finds nothing");
check(mimeOf("IMG-1.JPG") === "image/jpeg" && mimeOf("voice.opus") === "audio/ogg" && mimeOf("x.bin") === "application/octet-stream", "zip: file types are read from the name");

let threwZip = false;
try {
  await readZipIndex(new Blob([Buffer.from("hello, not a zip at all, just text")]));
} catch {
  threwZip = true;
}
check(threwZip, "zip: a file that isn't a zip is refused");

if (failed) console.log(`${failed} check(s) failed`);
else console.log("IMPORT PARSERS PASS");
// ----- Meta exports: Messenger and Instagram -----
check(metaText("CafÃ©") === "Café", "meta: UTF-8 stored as Latin-1 characters comes back as text", metaText("CafÃ©"));
check(metaText("plain ascii") === "plain ascii" && metaText("日本") === "日本", "meta: text that is already right passes through");
const T0 = at(2024, 3, 13, 9, 0);
const metaMessages = [
  { sender_name: "Ana", timestamp_ms: T0, is_unsent: true },
  { sender_name: "Ben", timestamp_ms: T0 + 60000, content: "CafÃ©" },
  { sender_name: "Ana", timestamp_ms: T0 + 120000, type: "Call", call_duration: 185 },
  { sender_name: "Ben", timestamp_ms: T0 + 180000, type: "Call" },
  { sender_name: "Ana", timestamp_ms: T0 + 240000, photos: [{ uri: "p1.jpg" }, { uri: "p2.jpg" }], content: "Look" },
  { sender_name: "Ana", timestamp_ms: T0 + 300000, share: { link: "https://example.com/x" } },
];
const metaOut = parseMetaMessages(metaMessages);
check(eq(metaOut.map((m) => m.kind), ["system", "text", "system", "system", "media", "media", "text"]), "meta: unsent, calls, photos and links each become the right kind", metaOut.map((m) => m.kind).join(" "));
check(metaOut[0].text === "Unsent message" && metaOut[2].text === "Call · 3 min" && metaOut[3].text === "Missed call", "meta: an unsent message and calls say what happened");
check(metaOut[1].text === "Café" && metaOut[1].from === "Ben", "meta: a message's text and sender are put back as written");
check(metaOut[4].text === "Look" && metaOut[4].media === "p1.jpg" && metaOut[5].text === "" && metaOut[5].media === "p2.jpg", "meta: a photo album reads as one message, its caption on the first photo");
check(metaOut[6].text === "https://example.com/x", "meta: a shared link is kept as its text");
const pageOld = { title: "Ana", participants: [{ name: "Ana" }, { name: "Mahesh" }], messages: [{ sender_name: "Ana", timestamp_ms: T0 + 1000, content: "second" }] };
const pageNew = { messages: [{ sender_name: "Mahesh", timestamp_ms: T0, content: "first" }] };
const joined = parseMetaThread([pageOld, pageNew], "fallback");
check(joined.title === "Ana" && joined.messages.length === 2 && joined.messages[0].text === "first", "meta: pages of one thread are joined and sorted by time", joined.title);
check(parseMetaThread([{ messages: [] }], "Fallback").title === "Fallback", "meta: a thread with no title takes the folder name");
const owner = metaOwner([
  { participants: [{ name: "Mahesh" }, { name: "Ana" }] },
  { participants: [{ name: "Mahesh" }, { name: "Ben" }] },
  { participants: [{ name: "Ben" }, { name: "Mahesh" }] },
]);
check(owner === "Mahesh", "meta: the account's own name is the one in the most conversations", owner);
check(metaSourceOf(["messages/inbox/ana_1/message_1.json"]) === "messenger" && metaSourceOf(["your_instagram_activity/messages/inbox/ana_1/message_1.json"]) === "instagram", "meta: Messenger and Instagram exports are told apart by their folders");
check(isMetaThreadFile("messages/inbox/ana_1/message_1.json") && isMetaThreadFile("your_facebook_activity/messages/inbox/ana_1/message_2.json"), "meta: a conversation page is found in an export");
check(!isMetaThreadFile("messages/inbox/ana_1/photos/a.jpg") && !isMetaThreadFile("messages/inbox/ana_1/message_1.json.bak"), "meta: other files in the export are not pages");
check(isMetaPage({ messages: [{ timestamp_ms: 1 }] }) && !isMetaPage({ messages: [] }) && !isMetaPage({ foo: 1 }) && !isMetaPage(null), "meta: a single page opened on its own is recognised");

// ----- iMessage and SMS databases -----
const APPLE_EPOCH = Date.UTC(2001, 0, 1);
check(appleTime(0) === 0, "imessage: a zero date is no date");
check(appleTime(700000000) === APPLE_EPOCH + 700000000000, "imessage: a date in seconds since 2001");
check(appleTime(700000000000000000) === appleTime(700000000), "imessage: a date in nanoseconds reads the same moment");
const nsBlob = (text, form) => {
  const utf8 = new TextEncoder().encode(text);
  const len = utf8.length;
  const head = form === "short" ? [len] : [0x81, len & 0xff, len >> 8];
  return new Uint8Array([0x01, 0x0b, ...new TextEncoder().encode("NSString"), 0x01, 0x2b, ...head, ...utf8, 0x86, 0x84]);
};
check(attributedText(nsBlob("hello", "short")) === "hello", "imessage: a short text is read from attributedBody");
check(attributedText(nsBlob("x".repeat(300), "long")) === "x".repeat(300), "imessage: a long text (length in two bytes) is read whole");
check(attributedText(new Uint8Array([1, 2, 3])) === null, "imessage: a blob with no text gives nothing");

const sqlDir = (f) => fileURLToPath(new URL(`../node_modules/sql.js/dist/${f}`, import.meta.url));
const SQL = await initSqlJs({ locateFile: sqlDir });
const fixture = new SQL.Database();
fixture.exec(`
  CREATE TABLE handle (ROWID INTEGER PRIMARY KEY, id TEXT);
  CREATE TABLE chat (ROWID INTEGER PRIMARY KEY, display_name TEXT, chat_identifier TEXT);
  CREATE TABLE chat_handle_join (chat_id INTEGER, handle_id INTEGER);
  CREATE TABLE message (ROWID INTEGER PRIMARY KEY, text TEXT, attributedBody BLOB, date INTEGER, is_from_me INTEGER, handle_id INTEGER, associated_message_type INTEGER, item_type INTEGER);
  CREATE TABLE chat_message_join (chat_id INTEGER, message_id INTEGER);
  CREATE TABLE attachment (ROWID INTEGER PRIMARY KEY, filename TEXT);
  CREATE TABLE message_attachment_join (message_id INTEGER, attachment_id INTEGER);
  INSERT INTO handle VALUES (1, '+15551234567');
  INSERT INTO chat VALUES (1, '', '+15551234567');
  INSERT INTO chat VALUES (2, 'Family', 'chat999');
  INSERT INTO chat_handle_join VALUES (1, 1);
  INSERT INTO message VALUES (1, 'hi', NULL, 700000000, 0, 1, 0, 0);
  INSERT INTO message VALUES (3, 'Loved it', NULL, 700000070, 0, 1, 2000, 0);
  INSERT INTO message VALUES (4, 'Ben joined', NULL, 700000080, 0, 1, 0, 1);
  INSERT INTO message VALUES (5, '', NULL, 700000090, 0, 1, 0, 0);
  INSERT INTO chat_message_join VALUES (1, 1), (1, 3), (1, 4), (1, 5);
  INSERT INTO attachment VALUES (1, '~/Library/Messages/Attachments/ab/12/IMG_1.jpg');
  INSERT INTO message_attachment_join VALUES (5, 1);
`);
fixture.run("INSERT INTO message VALUES (2, '', ?, 700000060, 1, 0, 0, 0)", [nsBlob("hello there", "short")]);
fixture.run("INSERT INTO chat_message_join VALUES (1, 2)");
const dbBytes = fixture.export();
const chats = await readMessagesDb(dbBytes, "Me", async () => SQL);
check(chats.length === 1, "imessage: a chat with no messages is left out", `${chats.length} chats`);
const [chat] = chats;
check(chat.title === "+15551234567", "imessage: an unnamed chat takes its contact's address as its title", chat.title);
check(
  eq(chat.messages.map((m) => [m.kind, m.from, m.text]), [
    ["text", "+15551234567", "hi"],
    ["text", "Me", "hello there"],
    ["media", "+15551234567", ""],
  ]),
  "imessage: messages from them and from the owner, with reactions and group events left out",
  JSON.stringify(chat.messages.map((m) => [m.kind, m.from, m.text])),
);
check(chat.messages[2].media === "Attachments/ab/12/IMG_1.jpg", "imessage: an attachment's path starts at its Attachments folder", chat.messages[2].media);
check(chat.messages[0].at === APPLE_EPOCH + 700000000000, "imessage: each message keeps its time");

// ----- Age gate (lib/age.ts): 13 is the minimum -----
const now = new Date(Date.UTC(2026, 10, 2));
check(MINIMUM_AGE === 13, "age: the minimum is 13");
check(ageGate("2013-11-02", now) === "ok", "age: exactly 13 on the birthday counts");
check(ageGate("2013-11-03", now) === "tooYoung", "age: the day before the 13th birthday is too young");
check(ageGate("2013-11-01", now) === "ok", "age: past the birthday counts");
check(ageGate("2026-11-02", now) === "tooYoung", "age: born today is too young");
check(ageGate("2030-01-01", now) === "tooYoung", "age: a future date is too young");
check(ageGate("2001-02-31", now) === "missing", "age: a day that is not in the calendar is missing");
check(ageGate("", now) === "missing" && ageGate(undefined, now) === "missing" && ageGate("02/11/2000", now) === "missing", "age: anything but YYYY-MM-DD is missing");

process.exitCode = failed ? 1 : 0;
