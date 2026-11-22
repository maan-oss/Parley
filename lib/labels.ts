import type { Id } from "./types";

// A business's labels on its chats (New customer, Paid…). Apart from the rest of lib/business.ts, which re-exports them, so
// the chat list can show a label's dot and filter by it without loading the catalogue, prices and opening hours.

// A label on chats: a name, one of LABEL_COLORS, and the chats it is on.
export interface ChatLabel {
  id: Id;
  // The label's name as this device shows it. The server keeps "" here and the sealed name in nameCipher (lib/e2e/own.ts).
  name: string;
  nameCipher?: string;
  color: number;
  chatIds: Id[];
}

// The label colours: strong enough to read as a dot on white and on the dark theme's grey.
export const LABEL_COLORS = ["#1f9d63", "#2f6feb", "#d18f00", "#e0434a", "#7c5ce0", "#0f8577", "#d6457f", "#e5602a", "#64748b", "#0a8fc2"] as const;
export const labelColor = (index: number) => LABEL_COLORS[Math.abs(Math.trunc(index)) % LABEL_COLORS.length];

const LABEL_FILTER = "label:";
// The chat list's filter value for a label, like a folder's (lib/folders.ts).
export const labelFilter = (id: string) => `${LABEL_FILTER}${id}`;
export function labelOfFilter(filter: string, labels: ChatLabel[]): ChatLabel | undefined {
  return filter.startsWith(LABEL_FILTER) ? labels.find((l) => l.id === filter.slice(LABEL_FILTER.length)) : undefined;
}
