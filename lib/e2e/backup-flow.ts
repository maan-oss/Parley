// The browser's side of the encrypted backup (lib/e2e/backup.ts holds the file format). Making a backup reads the text
// this browser has already read for the account signed in here. Restoring puts that text back into this browser's store,
// so the messages the server still holds show their text after a reload.
import { rememberPlain } from "./client";
import { BACKUP_VERSION, openBackup, sealBackup, type BackupContents, type BackupEntry } from "./backup";
import { entriesOf } from "./store";
import type { Payload } from "./envelope";

// The backup file's text, and how many messages it holds.
export async function makeBackup(userId: string, passphrase: string): Promise<{ file: string; count: number }> {
  const entries: BackupEntry[] = [];
  for (const [id, value] of await entriesOf("plain")) {
    if (value && typeof value === "object") entries.push({ id, p: value as Payload });
  }
  const contents: BackupContents = { v: BACKUP_VERSION, userId, createdAt: Date.now(), entries };
  return { file: await sealBackup(contents, passphrase), count: entries.length };
}

// Opens a backup made for this account and keeps its text in this browser. Returns how many messages came back.
export async function restoreBackup(text: string, passphrase: string, userId: string): Promise<number> {
  const contents = await openBackup(text, passphrase, userId);
  for (const { id, p } of contents.entries) await rememberPlain(id, p);
  return contents.entries.length;
}
