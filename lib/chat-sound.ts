import type { Chat, ChatFolder, Settings, ToneName, VibrateChoice } from "./types";
import { listSetting } from "./folders";
import { DEFAULT_RINGTONE, isRingtoneChoice, type RingtoneId } from "./ringtones";

// A chat's own sound and vibration (Chat info → Notifications), and what they come to: the tone a message plays while
// Parley is open, and what an alert sent while it is closed carries. The browser and the server both read them here.

// The vibrations a chat can have, as patterns of milliseconds (buzz, pause, buzz…). "default" leaves it to the device and
// "off" is none.
export const VIBRATION_PATTERNS: Record<"short" | "long", number[]> = {
  short: [70, 60, 70],
  long: [380, 140, 380],
};

export const VIBRATE_CHOICES: VibrateChoice[] = ["default", "off", "short", "long"];

type Listed = Pick<Chat, "id" | "kind" | "unread" | "mutedUntil" | "tone">;

// The tone a chat's list gives it (Parley Plus), where the chat has none of its own.
function listTone(chat: Pick<Chat, "tone"> & Partial<Listed>, folders?: readonly ChatFolder[]): ToneName | "silent" | undefined {
  if ((chat.tone && chat.tone !== "default") || !folders?.length || !chat.id || !chat.kind) return undefined;
  return listSetting(chat as Listed, folders, "tone");
}

// Whether a chat is quiet: set to Silent itself, or following a list set to Silent.
export function silentChat(chat: Pick<Chat, "tone"> & Partial<Listed>, folders?: readonly ChatFolder[]): boolean {
  return chat.tone === "silent" || listTone(chat, folders) === "silent";
}

// The tone a new message in this chat plays while Parley is open: the chat's own, its list's, the app's (Settings →
// Notifications), or none for a chat set to Silent.
export function toneFor(chat: Pick<Chat, "tone"> & Partial<Listed>, settings: Pick<Settings, "tone">, folders?: readonly ChatFolder[]): ToneName | null {
  if (chat.tone === "silent") return null;
  if (chat.tone && chat.tone !== "default") return chat.tone;
  const listed = listTone(chat, folders);
  if (listed === "silent") return null;
  return listed ?? settings.tone;
}

// The ring a call from this chat plays while Parley is open: the chat's own, its list's, the app's. No chat (a call from
// someone with no chat yet) takes the app's.
export function ringtoneFor(chat: (Partial<Listed> & Pick<Chat, "ringtone">) | undefined, settings: Pick<Settings, "ringtone">, folders?: readonly ChatFolder[]): RingtoneId {
  if (chat?.ringtone && chat.ringtone !== "default" && isRingtoneChoice(chat.ringtone)) return chat.ringtone;
  const listed = chat?.id && chat.kind ? listSetting(chat as Listed, folders, "ringtone") : undefined;
  if (isRingtoneChoice(listed)) return listed;
  return isRingtoneChoice(settings.ringtone) ? settings.ringtone : DEFAULT_RINGTONE;
}

// The chat's own tone choice: one of the tones, Silent, or the app's default.
export function chatTone(chat: Pick<Chat, "tone">): ToneName | "silent" | "default" {
  return chat.tone ?? "default";
}

// The vibration a new message in this chat makes while Parley is open: only a chat's own short or long one.
export function vibrationFor(chat: Pick<Chat, "tone" | "vibrate"> & Partial<Listed>, folders?: readonly ChatFolder[]): number[] | null {
  if (silentChat(chat, folders)) return null;
  return chat.vibrate === "short" || chat.vibrate === "long" ? VIBRATION_PATTERNS[chat.vibrate] : null;
}

// What an alert sent while Parley is closed carries for this chat: quiet for a chat set to Silent, and the chat's own
// vibration where the browser vibrates for alerts. A chat without its own leaves both to the device.
export function alertFeel(chat: Pick<Chat, "tone" | "vibrate"> & Partial<Listed>, folders?: readonly ChatFolder[]): { silent?: boolean; vibrate?: number[] } {
  if (silentChat(chat, folders)) return { silent: true };
  if (chat.vibrate === "off") return { vibrate: [] };
  if (chat.vibrate === "short" || chat.vibrate === "long") return { vibrate: VIBRATION_PATTERNS[chat.vibrate] };
  return {};
}
