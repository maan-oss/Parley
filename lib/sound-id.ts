// Where a sound of the person's own (a ringtone made from a video or song, lib/custom-sounds.ts) is kept in the account's vault:
// a vault document of its own, named from the sound's id, so every device of the account names the same one. All of them begin
// the same way, which is how the imported-chats sync (lib/import/vault.ts) knows to leave them alone, as with the status
// archive's (lib/status-archive-id.ts).

const SOUND_PREFIX = "50dd5e7d";

export function isSoundDoc(id: string): boolean {
  return id.startsWith(`${SOUND_PREFIX}-`);
}

export async function soundDocId(soundId: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`parley.sound:${soundId}`));
  const h = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
  return `${SOUND_PREFIX}-${h.slice(0, 4)}-4${h.slice(4, 7)}-8${h.slice(7, 10)}-${h.slice(10, 22)}`;
}
