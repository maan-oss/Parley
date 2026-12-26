// How messages are drawn (Appearance, Message style). The rules are in app/globals.css (data-message-style); a preview draws a
// style that isn't the page's own with these faces.
export const MESSAGE_STYLES = ["bubbles", "tail", "gradient", "glass", "outline", "plain"] as const;
export type MessageStyle = (typeof MESSAGE_STYLES)[number];
// Two that are no longer offered: an app not updated yet may still set them, and they are drawn as the plain bubble.
const RETIRED = ["compact", "edge"];
export const messageStyleOk = (v: unknown) => isMessageStyle(v) || RETIRED.includes(v as string);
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
  if (style === "plain") return { background: mine ? `color-mix(in oklab, ${c.out} 13%, ${c.bg})` : `color-mix(in oklab, ${c.bg} 80%, transparent)`, color: c.inText };
  // Paper, and a clean line in each side's colour.
  if (style === "outline")
    return { background: mine ? `color-mix(in oklab, ${c.out} 6%, ${c.bg})` : c.bg, color: c.inText, boxShadow: `inset 0 0 0 1.25px ${mine ? c.out : `color-mix(in oklab, ${c.inText} 22%, transparent)`}` };
  if (style === "glass")
    return { ...solid, background: mine ? `linear-gradient(rgb(255 255 255 / 0.12), transparent 34px), color-mix(in srgb, ${c.out} 74%, transparent)` : `linear-gradient(rgb(255 255 255 / 0.2), transparent 34px), color-mix(in srgb, ${c.in} 58%, transparent)`, boxShadow: `inset 0 0 0 1px rgb(255 255 255 / ${mine ? 0.34 : 0.7})` };
  if (style === "gradient")
    return { ...solid, background: mine ? `linear-gradient(160deg, ${c.out}, oklch(from ${c.out} calc(l + 0.16 * clamp(0, (0.4 - l) * 8, 1)) c calc(h + 34 * clamp(0, (c - 0.03) * 40, 1))))` : `linear-gradient(160deg, ${c.in}, color-mix(in oklab, ${c.in} 25%, ${c.bg}))` };
  if (style === "tail") return { ...solid, [mine ? "borderStartEndRadius" : "borderStartStartRadius"]: "1.5px" };
  return solid;
}
