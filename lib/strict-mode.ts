// Strict mode (Settings → Privacy): one switch for the tightest settings, as WhatsApp's strict account settings. Turning it on
// keeps what each setting was (strictBefore) and moves each to its strict value, never loosening one that is already tighter;
// turning it off puts them back. While it is on, those settings can't be changed one by one. The server applies each setting
// as it always has, so strict mode is enforced wherever the setting is.
//
// WhatsApp's list (January 2026) and where each is here: media from strangers blocked (mediaStrangersTap: it waits for a tap),
// unknown callers silenced (callScreening, silenceUnknownCalls), no link previews (linkPreviews), two-step verification (it
// needs an authenticator app, so it can't be switched on for the person: the sheet says whether it is on and opens its setup),
// security code change alerts (securityAlerts), profile and last seen for contacts only, group adds from contacts only. Beyond
// it: messages from contacts only (messagesFrom), calls through the relay (protectCallIp), and messages to a verified contact
// held when their safety number changes, until it is checked again (verifiedHold, lib/e2e/key-notices.ts).
import type { Settings, SettingsPatch, Visibility } from "./types";

export const STRICT_KEYS = ["lastSeen", "photoVisibility", "aboutVisibility", "groupsAdd", "messagesFrom", "callScreening", "silenceUnknownCalls", "protectCallIp", "linkPreviews", "securityAlerts", "mediaStrangersTap", "verifiedHold"] as const;
export type StrictKey = (typeof STRICT_KEYS)[number];
export type StrictBefore = Partial<Pick<Settings, StrictKey>>;

const ORDER: Visibility[] = ["everyone", "contacts", "nobody"];
// The tighter of a setting as it is and "My contacts".
function tight(v: Visibility): Visibility {
  return ORDER.indexOf(v) >= 1 ? v : "contacts";
}

// The change that turns strict mode on, from the settings as they are.
export function strictOn(s: Settings, relay: boolean): SettingsPatch {
  const before: StrictBefore = {};
  for (const k of STRICT_KEYS) (before as Record<string, unknown>)[k] = s[k];
  // Off unless it was turned on, so turning strict mode off puts it back off.
  before.verifiedHold = s.verifiedHold === true;
  return {
    strictMode: true,
    strictBefore: before,
    lastSeen: tight(s.lastSeen),
    photoVisibility: tight(s.photoVisibility),
    aboutVisibility: tight(s.aboutVisibility),
    groupsAdd: tight(s.groupsAdd),
    messagesFrom: tight(s.messagesFrom),
    callScreening: "silence",
    silenceUnknownCalls: true,
    ...(relay ? { protectCallIp: true } : {}),
    linkPreviews: false,
    securityAlerts: true,
    // Media from people who aren't your contacts waits for a tap (lib/auto-download.ts).
    mediaStrangersTap: true,
    // Messages to a verified contact wait when their safety number changes (lib/e2e/key-notices.ts).
    verifiedHold: true,
  };
}

// The change that turns it off: each setting back to what it was before.
export function strictOff(s: Settings): SettingsPatch {
  const before = s.strictBefore ?? {};
  const back: SettingsPatch = {};
  for (const k of STRICT_KEYS) if (before[k] !== undefined) (back as Record<string, unknown>)[k] = before[k];
  return { ...back, strictMode: false, strictBefore: {} };
}

// Whether a patch could be a strictBefore the server should keep: only the strict keys, each of its own type.
export function strictBeforeOk(value: unknown): boolean {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  for (const [k, v] of Object.entries(value)) {
    if (!(STRICT_KEYS as readonly string[]).includes(k)) return false;
    if (["lastSeen", "photoVisibility", "aboutVisibility", "groupsAdd", "messagesFrom"].includes(k) && !ORDER.includes(v as Visibility)) return false;
    if (k === "callScreening" && v !== undefined && !["never", "ask", "silence"].includes(v as string)) return false;
    if (["silenceUnknownCalls", "protectCallIp", "linkPreviews", "securityAlerts", "mediaStrangersTap", "verifiedHold"].includes(k) && v !== undefined && typeof v !== "boolean") return false;
  }
  return true;
}
