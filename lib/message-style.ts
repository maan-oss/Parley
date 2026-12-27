// Message styles were taken away (27 December 2026): every chat has Parley's own bubble. An app not updated yet may still save
// one, so the server goes on taking the names it knew; nothing draws them.
export const MESSAGE_STYLES = ["bubbles", "tail", "gradient", "glass", "outline", "plain", "compact", "edge"] as const;
export type MessageStyle = (typeof MESSAGE_STYLES)[number];
export const messageStyleOk = (v: unknown): v is MessageStyle => (MESSAGE_STYLES as readonly unknown[]).includes(v);
