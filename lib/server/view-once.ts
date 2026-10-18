import { one, run, tx } from "./pg";

// View once photos and videos. The file is stored like any other upload, and this file decides who may
// fetch it: the sender always, and each other person in the chat exactly once, in the minute after they
// open it (lib/server/engine.ts, openViewOnce). The media route asks viewOnceAccess before serving.

// How long after opening the one fetch may happen.
const OPEN_WINDOW_MS = 60_000;

interface ViewOnceRow {
  media_id: string;
  message_id: string;
  chat_id: string;
  sender_id: string;
}

function viewOnceByMedia(mediaId: string): Promise<ViewOnceRow | undefined> {
  return one<ViewOnceRow>("SELECT media_id, message_id, chat_id, sender_id FROM view_once WHERE media_id = ?", [mediaId]);
}

export function viewOnceByMessage(messageId: string): Promise<ViewOnceRow | undefined> {
  return one<ViewOnceRow>("SELECT media_id, message_id, chat_id, sender_id FROM view_once WHERE message_id = ?", [messageId]);
}

// Marks a file as view once for one message. A file can only ever belong to one view once message.
export function registerViewOnce(mediaId: string, messageId: string, chatId: string, senderId: string): Promise<boolean> {
  // The check and the insert run as one write, so two sends can't both claim the file.
  return tx(async () => {
    if ((await viewOnceByMedia(mediaId)) || (await viewOnceByMessage(messageId))) return false;
    await run("INSERT INTO view_once (media_id, message_id, chat_id, sender_id, created_at) VALUES (?, ?, ?, ?, ?)", [mediaId, messageId, chatId, senderId, Date.now()]);
    return true;
  });
}

export async function hasOpened(messageId: string, userId: string): Promise<boolean> {
  return (await one("SELECT 1 FROM view_once_opens WHERE message_id = ? AND user_id = ?", [messageId, userId])) !== undefined;
}

export async function recordOpen(messageId: string, userId: string, at: number) {
  await run("INSERT INTO view_once_opens (message_id, user_id, opened_at, served_at) VALUES (?, ?, ?, NULL)", [messageId, userId, at]);
}

// What the media route may do with this file for this viewer:
// null: it isn't view once; "owner": the sender, served as usual; "once": serve it this one time; "refused".
export async function viewOnceAccess(
  viewer: string,
  mediaId: string,
  isMember: (chatId: string, userId: string) => boolean | Promise<boolean>,
  now = Date.now(),
): Promise<null | "owner" | "once" | "refused"> {
  const row = await viewOnceByMedia(mediaId);
  if (!row) return null;
  if (row.sender_id === viewer) return "owner";
  if (!(await isMember(row.chat_id, viewer))) return "refused";
  const open = await one<{ opened_at: number; served_at: number | null }>(
    "SELECT opened_at, served_at FROM view_once_opens WHERE message_id = ? AND user_id = ?",
    [row.message_id, viewer],
  );
  if (!open || open.served_at !== null || now - open.opened_at > OPEN_WINDOW_MS) return "refused";
  return "once";
}

// Claims the single fetch. Two requests at once can't both win: only the one that changes the row serves.
export async function claimServe(mediaId: string, viewer: string, now = Date.now()): Promise<boolean> {
  const row = await viewOnceByMedia(mediaId);
  if (!row) return false;
  const res = await run(
    "UPDATE view_once_opens SET served_at = ? WHERE message_id = ? AND user_id = ? AND served_at IS NULL AND opened_at >= ?",
    [now, row.message_id, viewer, now - OPEN_WINDOW_MS],
  );
  return Number(res.changes) === 1;
}

// Every view once file, so Download my data leaves other people's out.
export async function isViewOnceMedia(mediaId: string): Promise<boolean> {
  return (await viewOnceByMedia(mediaId)) !== undefined;
}
