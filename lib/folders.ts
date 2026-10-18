import type { ChatFolder } from "./types";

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
