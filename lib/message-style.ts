// How messages are drawn (Appearance, Message style). The rules are in app/globals.css (data-message-style); a preview draws a
// style that isn't the page's own with these faces.
export const MESSAGE_STYLES = ["bubbles", "plain", "outline", "compact", "edge"] as const;
export type MessageStyle = (typeof MESSAGE_STYLES)[number];
export const isMessageStyle = (v: unknown): v is MessageStyle => (MESSAGE_STYLES as readonly unknown[]).includes(v);

export interface FaceColours {
  bg: string;
  in: string;
  inText: string;
  out: string;
  outText: string;
}
export function messageFace(style: MessageStyle, mine: boolean, c: FaceColours): Record<string, string> {
  const solid: Record<string, string> = mine ? { background: c.out, color: c.outText } : { background: c.in, color: c.inText, boxShadow: "0 1px 1px rgb(0 0 0 / 0.06)" };
  // No bubble for what comes in, only a veil of the page, so it reads over a picture and is unseen on a plain page.
  if (style === "plain") return mine ? solid : { background: `color-mix(in oklab, ${c.bg} 80%, transparent)`, color: c.inText };
  // Paper, and a clean line in each side's colour.
  if (style === "outline")
    return { background: mine ? `color-mix(in oklab, ${c.out} 5%, ${c.bg})` : c.bg, color: c.inText, boxShadow: `inset 0 0 0 1.5px ${mine ? c.out : `color-mix(in oklab, ${c.inText} 24%, transparent)`}` };
  if (style === "compact") return { ...solid, borderRadius: "min(var(--corners, 22px), 14px)", paddingBlock: "3px" };
  // A light wash of each side's colour, and a bar of it standing clear of the edge with ends of its own.
  if (style === "edge") {
    const bar = mine ? c.out : `color-mix(in oklab, ${c.inText} 42%, transparent)`;
    return {
      background: `linear-gradient(${bar}, ${bar}) ${mine ? "right" : "left"} 4px center / 3px calc(100% - 14px) no-repeat, color-mix(in oklab, ${mine ? c.out : c.inText} ${mine ? 15 : 5}%, ${c.bg})`,
      color: c.inText,
      borderRadius: "min(var(--corners, 22px), 14px)",
    };
  }
  return solid;
}
