// Unit checks for reading chats and contacts that people bring from other apps (lib/import): WhatsApp's two export
// formats and their dates, Telegram's export, vCard contacts, and reading a .zip in pieces. No server needed:
//   node --experimental-strip-types e2e/import-parsers.mjs
import zlib from "node:zlib";
import { parseWhatsAppText, titleFromFileName, senderList } from "../lib/import/whatsapp.ts";
import { parseTelegram } from "../lib/import/telegram.ts";
import { parseVCard } from "../lib/import/vcard.ts";
import { readZipIndex, readZipEntry, findEntry, mimeOf } from "../lib/import/zip.ts";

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
process.exitCode = failed ? 1 : 0;
