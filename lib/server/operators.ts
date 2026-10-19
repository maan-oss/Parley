import { all, one, run } from "./pg";

// Operators review the reports people make about chats. Their usernames are listed in PARLEY_OPERATORS (comma-separated,
// with or without the @). Nobody else can open the review screen (app/admin/reports). A report holds who made it, which
// chat it is about and when. The server can't read messages, so an operator sees a chat's name and members, not its text.

export function isOperator(handle: string | undefined): boolean {
  if (!handle) return false;
  const listed = (process.env.PARLEY_OPERATORS ?? "")
    .split(",")
    .map((h) => h.trim().replace(/^@/, "").toLowerCase())
    .filter(Boolean);
  return listed.includes(handle.toLowerCase());
}

interface ReportedChat {
  id: string;
  // "direct", "group" or "announcement"; null when the chat itself has been removed.
  kind: string | null;
  name: string;
  members: { name: string; handle: string }[];
  count: number;
  reporters: string[];
  last: number;
}

// The chats with reports waiting, the most recently reported first.
export async function reportedChats(): Promise<ReportedChat[]> {
  const rows = await all<{ id: string; count: number; last: number; reporters: string }>(
    "SELECT chat_id AS id, COUNT(*) AS count, MAX(at) AS last, string_agg(DISTINCT reporter_id, ',') AS reporters FROM reports GROUP BY chat_id ORDER BY last DESC",
  );
  const out: ReportedChat[] = [];
  for (const row of rows) {
    const found = await one<{ kind: string; name: string; name_cipher: string | null }>("SELECT kind, name, name_cipher FROM chats WHERE id = ?", [row.id]);
    const reporters: string[] = [];
    for (const id of row.reporters.split(",").filter(Boolean)) {
      reporters.push((await one<{ handle: string }>("SELECT handle FROM users WHERE id = ?", [id]))?.handle ?? "deleted account");
    }
    // COLLATE "C" keeps SQLite's byte order for names (SQLite sorts text in binary order by default).
    const members = await all<{ name: string; handle: string }>(
      'SELECT u.name AS name, u.handle AS handle FROM chat_members m JOIN users u ON u.id = m.user_id WHERE m.chat_id = ? ORDER BY u.name COLLATE "C"',
      [row.id],
    );
    out.push({
      id: row.id,
      kind: found?.kind ?? null,
      // An encrypted group's name is sealed, so its report shows the chat's id instead.
      name: typeof found?.name_cipher === "string" ? row.id : (found?.name ?? ""),
      members,
      count: Number(row.count),
      reporters,
      last: Number(row.last),
    });
  }
  return out;
}

// Clears the reports on one chat once an operator has looked at them. Returns how many were cleared.
export async function dismissReports(chatId: string): Promise<number> {
  return Number((await run("DELETE FROM reports WHERE chat_id = ?", [chatId])).changes);
}
