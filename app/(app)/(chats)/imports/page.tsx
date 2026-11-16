import { ImportsScreen } from "@/components/parley/imports";
import { Column } from "@/components/parley/shell";

export const instant = false;

// Chats brought in from WhatsApp or Telegram, kept on this device, and the picker for more.
export default function ImportsPage() {
  return (
    <Column>
      <ImportsScreen />
    </Column>
  );
}
