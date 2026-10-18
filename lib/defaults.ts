import { isLang } from "./i18n/languages";
import type { Chat, Settings, State, User } from "./types";
import { EMPTY_MEET } from "./meet";

const MIN = 60_000;
export const DAY = 24 * 60 * MIN;

export function defaultSettings(): Settings {
  return {
    theme: "light",
    language: "en",
    wallpaperDefault: "default",
    lastSeen: "everyone",
    photoVisibility: "everyone",
    aboutVisibility: "everyone",
    readReceipts: true,
    typingIndicator: true,
    enterToSend: true,
    textScale: 1,
    reduceMotion: false,
    highContrast: false,
    notifications: { messages: true, groups: true, calls: true, previews: true, sounds: true },
    listFilter: "all",
    tone: "glass",
    defaultDisappearing: "off",
    keepArchived: true,
    mediaAutoDownload: "cellular",
    linkPreviews: true,
    voiceTranscripts: true,
    lockedChatsInList: true,
    statusAudience: "contacts",
    statusExcept: [],
    statusOnly: [],
    groupsAdd: "everyone",
    messagesFrom: "everyone",
    silenceUnknownCalls: false,
  };
}

// A saved copy brought up to date: settings added since it was saved take their defaults, and chats
// saved with the old on/off mute flag get the timed one (muted becomes muted always). Run on every
// read, so the next save writes the new shape back. Settings live inside the saved JSON, not in columns,
// so a new setting needs no table change; a language that isn't (or is no longer) supported reads as English.
export function normaliseState(s: State): State {
  const base = defaultSettings();
  const settings: Settings = { ...base, ...s.settings, notifications: { ...base.notifications, ...s.settings?.notifications } };
  if (!isLang(settings.language)) settings.language = base.language;
  const chats = s.chats.map((c) => {
    const legacy = c as Chat & { muted?: boolean };
    if (legacy.mutedUntil !== undefined && legacy.locked !== undefined && legacy.muted === undefined) return c;
    const { muted, ...rest } = legacy;
    return { ...rest, mutedUntil: rest.mutedUntil ?? (muted ? "always" : 0), locked: rest.locked ?? false } as Chat;
  });
  return { ...s, settings, chats, mutedUpdates: s.mutedUpdates ?? [], broadcasts: s.broadcasts ?? [], folders: s.folders ?? [] };
}

// A brand-new account starts with only its own profile. Everyone else is added by
// finding them in the directory, so nothing here is invented. It opens on the first-run setup.
export function emptyState(me: User, settings: Settings = defaultSettings()): State {
  const mine: User = { ...me, isMe: true, online: true, lastSeen: null };
  return {
    version: 1,
    me: mine,
    users: { [me.id]: mine },
    chats: [],
    messages: {},
    broadcasts: [],
    statuses: [],
    mutedUpdates: [],
    calls: [],
    scheduled: [],
    shortcuts: [],
    folders: [],
    communities: [],
    favorites: [],
    blocked: [],
    reports: [],
    settings,
    onboarding: "pending",
    meet: EMPTY_MEET,
  };
}
