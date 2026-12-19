// A guest chat kept through making an account (guest-chat.tsx, Make an account). The guest's messages were sealed for the guest's
// own device, which the new account isn't, so the chat is carried here in the browser: as the guest leaves for the welcome
// page, the chat as this tab shows it is set aside in the tab's storage; once the new account opens the chat with the same
// person (the contact link the guest came from, contact-link.tsx), it is saved as that chat's history from before, as a chat
// brought in from another app is (lib/import/store.ts), and shows at the top of the chat with them on every device of the
// account (lib/import/vault.ts). Nothing of it goes to the server unsealed.

import type { State } from "@/lib/types";
import type { ImportedMessage } from "@/lib/import/whatsapp";

const KEPT = "parley.guestChat";
// The contact link the guest came in by, set as the chat starts (contact-link.tsx).
export const GUEST_LINK = "parley.guestLink";
// The contact link card's own key: the chat with them opens by itself when the new account comes back to it.
const OPEN_AFTER = "parley.openAfterSignIn";

type Kept = { chatId: string; ownerId: string; title: string; me: string; senders: string[]; messages: ImportedMessage[] };

export async function keepGuestChat(chatId: string, ownerId: string, state: State): Promise<string | null> {
  const me = state.me.name;
  const owner = state.users[ownerId]?.name ?? "";
  const messages: ImportedMessage[] = (state.messages[chatId] ?? [])
    .filter((m) => !m.deleted && m.kind === "text" && !m.meta.undecryptable && m.body)
    .map((m) => ({ at: m.createdAt, from: m.senderId === state.me.id ? me : owner, kind: "text", text: m.body }));
  let token: string | null = null;
  try {
    token = sessionStorage.getItem(GUEST_LINK);
    if (messages.length) sessionStorage.setItem(KEPT, JSON.stringify({ chatId, ownerId, title: owner, me, senders: [...new Set([owner, me])], messages } satisfies Kept));
    if (token) sessionStorage.setItem(OPEN_AFTER, token);
  } catch {
    // Storage blocked: the account is still made; the chat from before isn't carried over.
  }
  return token;
}

// Run once the new account has opened its chat with the person: the guest chat becomes that chat's history from before.
export async function adoptGuestChat(ownerId: string): Promise<void> {
  let kept: Kept | null = null;
  try {
    const raw = sessionStorage.getItem(KEPT);
    kept = raw ? (JSON.parse(raw) as Kept) : null;
  } catch {
    return;
  }
  if (!kept || kept.ownerId !== ownerId || !kept.messages.length) return;
  const { putChat } = await import("@/lib/import/store");
  const { vaultIdFor } = await import("@/lib/import/vault");
  const ats = kept.messages.map((m) => m.at);
  await putChat(
    {
      // A UUID, as the vault keeps chats by (lib/server/vault.ts), and the same one each time: adopting again writes the same chat.
      id: await vaultIdFor(`guest-${kept.chatId}`),
      source: "parley",
      title: kept.title,
      me: kept.me,
      senders: kept.senders,
      messageCount: kept.messages.length,
      mediaCount: 0,
      firstAt: Math.min(...ats),
      lastAt: Math.max(...ats),
      importedAt: Date.now(),
      pending: true,
      peer: ownerId,
    },
    kept.messages,
  );
  try {
    sessionStorage.removeItem(KEPT);
    sessionStorage.removeItem(GUEST_LINK);
  } catch {
    // Kept a little longer: adopting it again writes the same chat.
  }
}
