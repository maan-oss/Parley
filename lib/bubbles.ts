// The bubble styles a chat can wear. Each is a set of colours and a shape that app/globals.css draws through the
// --bubble-* variables on a chat's stage (`data-chat-bubble`), which messages.tsx reads. The styles are shown in the Theme
// sheet's Chat tab (components/parley/theme-bubbles.tsx).
export const BUBBLE_STYLES = ["classic", "soft", "outline", "glass", "sharp", "pill", "candy", "forest"] as const;
export type BubbleStyle = (typeof BUBBLE_STYLES)[number];
export const DEFAULT_BUBBLE: BubbleStyle = "classic";

export function isBubbleStyle(id: unknown): id is BubbleStyle {
  return typeof id === "string" && (BUBBLE_STYLES as readonly string[]).includes(id);
}

// The style a chat draws: its own when it picked one, otherwise the one in Settings ("default" on the chat, or nothing
// saved yet, from before bubble styles existed).
export function chatBubble(own: string | undefined, fallback: string | undefined): BubbleStyle {
  if (isBubbleStyle(own)) return own;
  return isBubbleStyle(fallback) ? fallback : DEFAULT_BUBBLE;
}
