// Where an update of the status archive is kept in the account's vault (lib/status-archive.ts): a vault document of its own,
// named from the update's id so that every device of the account that keeps it names the same document. All of them begin the
// same way, which is how the imported-chats sync (lib/import/vault.ts) knows to leave them alone.

const ARCHIVE_PREFIX = "5a7a2c41";

export function isArchiveDoc(id: string): boolean {
  return id.startsWith(`${ARCHIVE_PREFIX}-`);
}

export async function archiveDocId(updateId: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`parley.status-archive:${updateId}`));
  const h = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
  return `${ARCHIVE_PREFIX}-${h.slice(0, 4)}-4${h.slice(4, 7)}-8${h.slice(7, 10)}-${h.slice(10, 22)}`;
}
