import type { Chat, Settings, ToneName, VibrateChoice } from "./types";

// A chat's own sound and vibration (Chat info → Notifications), and what they come to: the tone a message plays while
// Parley is open, and what an alert sent while it is closed carries. The browser and the server both read them here.

// The vibrations a chat can have, as patterns of milliseconds (buzz, pause, buzz…). "default" leaves it to the device and
// "off" is none.
export const VIBRATION_PATTERNS: Record<"short" | "long", number[]> = {
  short: [70, 60, 70],
  long: [380, 140, 380],
};

export const VIBRATE_CHOICES: VibrateChoice[] = ["default", "off", "short", "long"];

// The tone a new message in this chat plays while Parley is open: the chat's own, the app's (Settings → Notifications), or
// none for a chat set to Silent.
export function toneFor(chat: Pick<Chat, "tone">, settings: Pick<Settings, "tone">): ToneName | null {
  if (chat.tone === "silent") return null;
  return chat.tone && chat.tone !== "default" ? chat.tone : settings.tone;
}

// The chat's own tone choice: one of the tones, Silent, or the app's default.
export function chatTone(chat: Pick<Chat, "tone">): ToneName | "silent" | "default" {
  return chat.tone ?? "default";
}

// The vibration a new message in this chat makes while Parley is open: only a chat's own short or long one.
export function vibrationFor(chat: Pick<Chat, "tone" | "vibrate">): number[] | null {
  if (chat.tone === "silent") return null;
  return chat.vibrate === "short" || chat.vibrate === "long" ? VIBRATION_PATTERNS[chat.vibrate] : null;
}

// What an alert sent while Parley is closed carries for this chat: quiet for a chat set to Silent, and the chat's own
// vibration where the browser vibrates for alerts. A chat without its own leaves both to the device.
export function alertFeel(chat: Pick<Chat, "tone" | "vibrate">): { silent?: boolean; vibrate?: number[] } {
  if (chat.tone === "silent") return { silent: true };
  if (chat.vibrate === "off") return { vibrate: [] };
  if (chat.vibrate === "short" || chat.vibrate === "long") return { vibrate: VIBRATION_PATTERNS[chat.vibrate] };
  return {};
}
