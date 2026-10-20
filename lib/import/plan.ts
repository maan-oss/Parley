// From a file the person picked to chats on this device. The file is read in two steps: first the chats and their names,
// which the person looks at and chooses from; then, when they confirm, the messages and each file they refer to, one file
// at a time, so a large export never has to sit in memory whole.

import { parseWhatsAppText, senderList, titleFromFileName, type ImportedMessage, type ParsedChat } from "./whatsapp";
import { parseTelegram } from "./telegram";
import { findEntry, mimeOf, readZipEntry, readZipIndex, type ZipEntry } from "./zip";
import { putChat, putMedia, type ChatDetails, type ImportSource, type StoredMessage } from "./store";

export type PlanChat = {
  key: number;
  source: ImportSource;
  title: string;
  me: string;
  senders: string[];
  messages: ImportedMessage[];
  include: boolean;
};

export type ImportPlan = {
  fileName: string;
  chats: PlanChat[];
  archive: { file: Blob; entries: ZipEntry[] } | null; // the export's .zip, where the files are; null for a bare .txt or .json
};

const isTelegramJson = (name: string) => /(^|\/)result\.json$/i.test(name);

// The text of one entry of the archive.
async function textOf(archive: { file: Blob; entries: ZipEntry[] }, entry: ZipEntry): Promise<string> {
  return (await readZipEntry(archive.file, entry, "text/plain")).text();
}

// Reads the file's chats. Throws when the file is not a WhatsApp or Telegram export.
export async function planFile(file: Blob & { name: string }, profileName: string): Promise<ImportPlan> {
  const name = file.name;
  const lower = name.toLowerCase();
  let chats: ParsedChat[];
  let source: ImportSource;
  let archive: ImportPlan["archive"] = null;

  if (lower.endsWith(".zip") || file.type === "application/zip" || file.type === "application/x-zip-compressed") {
    const entries = await readZipIndex(file);
    archive = { file, entries };
    const telegram = entries.find((e) => isTelegramJson(e.name));
    if (telegram) {
      source = "telegram";
      chats = parseTelegram(JSON.parse(await textOf(archive, telegram)), titleFromFileName(name));
    } else {
      const txt = entries.find((e) => /_chat\.txt$/i.test(e.name)) ?? entries.find((e) => /\.txt$/i.test(e.name));
      if (!txt) throw new Error("not an export");
      source = "whatsapp";
      chats = [parseWhatsAppText(await textOf(archive, txt), titleFromFileName(name))];
    }
  } else if (lower.endsWith(".json")) {
    source = "telegram";
    chats = parseTelegram(JSON.parse(await file.text()), titleFromFileName(name));
  } else if (lower.endsWith(".txt")) {
    source = "whatsapp";
    chats = [parseWhatsAppText(await file.text(), titleFromFileName(name))];
  } else {
    throw new Error("not an export");
  }

  const profile = profileName.trim().toLowerCase();
  const plan: PlanChat[] = chats.map((c, key) => {
    const senders = c.senders.length > 0 ? c.senders : senderList(c.messages);
    // The person's own name, if it is one of the senders, is picked for them; the review screen lets them change it.
    const me = senders.find((s) => s.trim().toLowerCase() === profile) ?? "";
    return { key, source, title: c.title, me, senders, messages: c.messages, include: c.messages.length > 0 };
  });
  return { fileName: name, chats: plan.filter((c) => c.messages.length > 0), archive };
}

export type SaveResult = { chats: number; messages: number; media: number; missing: number };

// Stores each included chat on this device. Every file a chat refers to is copied out of the archive, and a file the
// export doesn't contain is marked missing so the chat can say so.
// `onChatSaved` runs after each chat is stored, so a retry after a failure doesn't store that chat twice.
export async function saveImport(
  plan: ImportPlan,
  onProgress?: (done: number, total: number) => void,
  onChatSaved?: (key: number) => void,
): Promise<SaveResult> {
  const chosen = plan.chats.filter((c) => c.include);
  const total = chosen.reduce((n, c) => n + 1 + new Set(c.messages.flatMap((m) => (m.media ? [m.media] : []))).size, 0);
  let progress = 0;
  const result: SaveResult = { chats: 0, messages: 0, media: 0, missing: 0 };

  for (const chat of chosen) {
    const id = crypto.randomUUID();
    const files = new Map<string, { key: string; mime: string; size: number } | null>();
    for (const name of new Set(chat.messages.flatMap((m) => (m.media ? [m.media] : [])))) {
      const entry = plan.archive ? findEntry(plan.archive.entries, name) : undefined;
      if (plan.archive && entry) {
        const mime = mimeOf(name);
        const blob = await readZipEntry(plan.archive.file, entry, mime);
        const key = `${id}/${name}`;
        await putMedia(key, blob);
        files.set(name, { key, mime, size: blob.size });
        result.media += 1;
      } else {
        files.set(name, null);
        result.missing += 1;
      }
      progress += 1;
      onProgress?.(progress, total);
    }

    const stored: StoredMessage[] = chat.messages.map((m) => {
      if (!m.media) return { ...m };
      const file = files.get(m.media);
      return file ? { ...m, mediaKey: file.key, mime: file.mime, size: file.size } : { ...m, missing: true };
    });
    // A loop, not Math.min(...list): a very long chat would overflow the call stack.
    let firstAt = Infinity;
    let lastAt = -Infinity;
    for (const m of stored) {
      if (m.at < firstAt) firstAt = m.at;
      if (m.at > lastAt) lastAt = m.at;
    }
    const details: ChatDetails = {
      id,
      source: chat.source,
      title: chat.title,
      me: chat.me,
      senders: chat.senders,
      messageCount: stored.length,
      mediaCount: stored.filter((m) => m.kind === "media").length,
      firstAt: Number.isFinite(firstAt) ? firstAt : 0,
      lastAt: Number.isFinite(lastAt) ? lastAt : 0,
      importedAt: Date.now(),
      // Not in the account's vault yet: the vault sync sends it (lib/import/vault.ts).
      pending: true,
    };
    await putChat(details, stored);
    result.chats += 1;
    result.messages += stored.length;
    progress += 1;
    onProgress?.(progress, total);
    onChatSaved?.(chat.key);
  }
  return result;
}
