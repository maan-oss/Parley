// Call filtering (Settings → Privacy → Calls), for calls from people who aren't contacts: "never" rings them as anyone;
// "ask" has them say who they are and why they're calling before anything rings; "silence" rings nothing for them, as
// WhatsApp's Silence unknown callers. Accounts from before the choice existed keep their Silence unknown callers switch.
export type CallScreening = "never" | "ask" | "silence";
export function screeningMode(settings: { callScreening?: CallScreening; silenceUnknownCalls?: boolean } | undefined): CallScreening {
  const mode = settings?.callScreening;
  if (mode === "never" || mode === "ask" || mode === "silence") return mode;
  return settings?.silenceUnknownCalls === true ? "silence" : "never";
}
