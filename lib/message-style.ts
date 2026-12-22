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
  if (style === "plain") return mine ? solid : { background: "transparent", color: c.inText, paddingInline: "2px" };
  if (style === "outline")
    return { background: `color-mix(in oklab, ${mine ? c.out : c.in} ${mine ? 14 : 60}%, ${c.bg})`, color: c.inText, boxShadow: `inset 0 0 0 1.5px ${mine ? c.out : `color-mix(in oklab, ${c.inText} 26%, transparent)`}` };
  if (style === "compact") return { ...solid, borderRadius: "10px", paddingBlock: "3px" };
  if (style === "edge")
    return { background: `color-mix(in oklab, ${mine ? c.out : c.in} ${mine ? 16 : 78}%, ${c.bg})`, color: c.inText, borderRadius: "7px", boxShadow: `inset ${mine ? "-3px" : "3px"} 0 0 ${mine ? c.out : `color-mix(in oklab, ${c.inText} 45%, transparent)`}` };
  return solid;
}
