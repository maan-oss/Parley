import { isLang } from "./i18n/languages";
import type { AutoDownload, AutoMediaKind, Chat, MediaAutoDownload, Settings, State, User } from "./types";
import { EMPTY_MEET } from "./meet";
import { readMediaAutoDownload } from "./settings-merge";
import { DEFAULT_BUBBLE, isBubbleChoice } from "./bubbles";
import { isPhotoWallpaper } from "./hues";
import { isThemeMode } from "./theme";
import { DEFAULT_APP_ICON, DEFAULT_APP_THEME, DEFAULT_CHAT_STYLE, NO_LOOK, isAppIcon, isAppTheme, isChatStyle, isLookChoice } from "./billing-rules";
import { DEFAULT_RINGTONE, isRingtoneChoice } from "./ringtones";

const MIN = 60_000;
const ROAMING_KINDS: unknown[] = ["photos", "videos", "audio", "documents"];
const CLEANUPS: unknown[] = ["off", "30d", "90d", "1y"];
export const DAY = 24 * 60 * MIN;

export function defaultSettings(): Settings {
  return {
    theme: "light",
    language: "en",
    wallpaperDefault: "default",
    bubbleDefault: DEFAULT_BUBBLE,
    plusTheme: DEFAULT_APP_THEME,
    appIcon: DEFAULT_APP_ICON,
    plusLook: NO_LOOK,
    chatStyle: DEFAULT_CHAT_STYLE,
    wallpaperPhotos: [],
    lastSeen: "everyone",
    photoVisibility: "everyone",
    aboutVisibility: "everyone",
    readReceipts: true,
    typingIndicator: true,
    enterToSend: true,
    textScale: 1,
    reduceMotion: false,
    highContrast: false,
    // Alerts show who wrote and what, as WhatsApp's, Signal's and Telegram's do, unless someone turns previews off. On a
    // phone the words are opened on the phone itself (lib/alert-view.ts); the server never has them. Reactions alert only
    // when asked for.
    notifications: { messages: true, groups: true, calls: true, previews: true, sounds: true, appSounds: true, reactions: false, reminders: true, status: true, outgoingSound: false },
    listFilter: "all",
    tone: "glass",
    ringtone: DEFAULT_RINGTONE,
    defaultDisappearing: "7d",
    callLogKeep: "off",
    fullQualityPhotos: false,
    keepArchived: true,
    showUpdates: true,
    mediaAutoDownload: { photos: "cellular", videos: "wifi", audio: "cellular", documents: "wifi" },
    mediaRoaming: [],
    mediaStrangersTap: true,
    mediaCleanup: "off",
    mediaQuality: "standard",
    lessDataCalls: false,
    linkPreviews: true,
    voiceTranscripts: true,
    lockedChatsInList: true,
    statusAudience: "contacts",
    statusExcept: [],
    statusOnly: [],
    statusClose: [],
    groupsAdd: "everyone",
    messagesFrom: "everyone",
    silenceUnknownCalls: false,
    protectCallIp: false,
    allowCameraEffects: true,
    haptics: true,
    powerSaving: "off",
    securityAlerts: true,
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
  if (!isThemeMode(settings.theme)) settings.theme = base.theme;
  // "Show previews" follows the default until the person sets it (Settings, Notifications): it was off for everyone to
  // begin with, so an "off" nobody chose is not kept.
  if (!settings.notifications.previewsChosen) settings.notifications.previews = base.notifications.previews;
  // Bubble styles and chat-theme photos came later: a copy without them, or with one this build does not know, takes the defaults.
  if (!isBubbleChoice(settings.bubbleDefault)) settings.bubbleDefault = base.bubbleDefault;
  // Plus's colours and browser icon: an id this build doesn't know (or none) takes the default, so nothing unknown styles the page.
  if (!isAppTheme(settings.plusTheme)) settings.plusTheme = base.plusTheme;
  if (!isAppIcon(settings.appIcon)) settings.appIcon = base.appIcon;
  if (!isLookChoice(settings.plusLook)) settings.plusLook = base.plusLook;
  if (!isChatStyle(settings.chatStyle)) settings.chatStyle = base.chatStyle;
  if (!isRingtoneChoice(settings.ringtone)) settings.ringtone = base.ringtone;
  settings.wallpaperPhotos = Array.isArray(settings.wallpaperPhotos) ? settings.wallpaperPhotos.filter((id): id is string => isPhotoWallpaper(id)) : base.wallpaperPhotos;
  const saved = s.settings?.mediaAutoDownload as AutoDownload | Partial<MediaAutoDownload> | undefined;
  settings.mediaAutoDownload = readMediaAutoDownload(saved, base.mediaAutoDownload);
  // The roaming list, the strangers' switch and the clean-up came later: anything this build doesn't know takes the default.
  const kinds = settings.mediaRoaming as unknown;
  settings.mediaRoaming = Array.isArray(kinds) ? [...new Set(kinds.filter((k): k is AutoMediaKind => ROAMING_KINDS.includes(k)))] : base.mediaRoaming;
  if (typeof settings.mediaStrangersTap !== "boolean") settings.mediaStrangersTap = base.mediaStrangersTap;
  if (!CLEANUPS.includes(settings.mediaCleanup)) settings.mediaCleanup = base.mediaCleanup;
  const chats = s.chats.map((c) => {
    const legacy = c as Chat & { muted?: boolean };
    if (legacy.mutedUntil !== undefined && legacy.locked !== undefined && legacy.muted === undefined) return c;
    const { muted, ...rest } = legacy;
    return { ...rest, mutedUntil: rest.mutedUntil ?? (muted ? "always" : 0), locked: rest.locked ?? false } as Chat;
  });
  return { ...s, settings, chats, mutedUpdates: s.mutedUpdates ?? [], broadcasts: s.broadcasts ?? [], folders: s.folders ?? [], labels: s.labels ?? [], callbacks: s.callbacks ?? [], reminders: s.reminders ?? [] };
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
    callbacks: [],
    reminders: [],
    shortcuts: [],
    folders: [],
    labels: [],
    communities: [],
    favorites: [],
    blocked: [],
    reports: [],
    settings,
    onboarding: "pending",
    meet: EMPTY_MEET,
  };
}
