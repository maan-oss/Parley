import type { Chat, ChatFolder, FolderRules } from "./types";

// Chat folders (WhatsApp's custom lists): named lists of chats that the Chats filter shows on their own. Kept with the
// person's saved copy, like shortcuts. The limits are checked on the server (engine.ts, "folders").
export const MAX_FOLDERS = 20;
export const MAX_FOLDER_CHATS = 200;
export const FOLDER_NAME_MAX = 25;
export const FOLDER_ID = /^[A-Za-z0-9-]{1,64}$/;

const PREFIX = "folder:";
// The chat list's filter value for a folder. The built-in filters ("all", "unread", ...) never start with this.
export const folderFilter = (id: string) => `${PREFIX}${id}`;

// The folder a filter value names, if it still exists. A folder that was deleted is no longer a filter.
export function folderOf(filter: string, folders: ChatFolder[]): ChatFolder | undefined {
  return filter.startsWith(PREFIX) ? folders.find((f) => f.id === filter.slice(PREFIX.length)) : undefined;
}

// What a folder can take in by itself, and leave out: Telegram-style folders, which WhatsApp's lists (picked by hand) don't have.
export const FOLDER_RULES: readonly (keyof FolderRules)[] = ["groups", "direct", "unread", "excludeMuted", "excludeRead"];

// A folder's rules as they arrive from a browser: the known ones that are on, or none.
export function cleanRules(raw: unknown): FolderRules | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const out: FolderRules = {};
  for (const k of FOLDER_RULES) if ((raw as Record<string, unknown>)[k] === true) out[k] = true;
  return Object.keys(out).length ? out : undefined;
}

// Whether a chat is in a folder: picked for it, or taken in by its rules, and not left out by them.
export function inFolder(folder: ChatFolder, chat: Pick<Chat, "id" | "kind" | "unread" | "mutedUntil">, now: number): boolean {
  const r = folder.rules ?? {};
  const taken = folder.chatIds.includes(chat.id) || (r.groups === true && chat.kind !== "direct") || (r.direct === true && chat.kind === "direct") || (r.unread === true && chat.unread > 0);
  if (!taken) return false;
  if (r.excludeRead && chat.unread === 0) return false;
  if (r.excludeMuted && (chat.mutedUntil === "always" || chat.mutedUntil > now)) return false;
  return true;
}
