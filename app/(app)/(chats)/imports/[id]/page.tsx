import { ImportedChatFromAddress } from "@/components/parley/imports";
import { Column } from "@/components/parley/shell";

// One imported chat, read as it was in its export. It is drawn from the address on this device (the chat is kept here, not on
// the server), so it opens in place without waiting on a page from the server; on a computer the chats layout draws it beside
// the list (ChatsFrame).
export default function ImportedChatPage() {
  return (
    <Column>
      <ImportedChatFromAddress />
    </Column>
  );
}
