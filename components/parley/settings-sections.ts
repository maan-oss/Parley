import type { Key } from "@/lib/i18n";

// The settings sections and their titles: the settings list, each section's header, and the tab title.
export const SECTION_TITLES: Record<string, Key> = {
  account: "settings.section.account",
  // Parley Plus (components/parley/plus.tsx): only offered where billing is set up, and never in the phone apps.
  plus: "settings.section.plus",
  // Plus's own pages, opened from it (plus-pages.tsx).
  "plus-colour": "settings.section.plusColour",
  "plus-icon": "settings.section.plusIcon",
  privacy: "settings.section.privacy",
  // Settings → Safety: the security check-up and scam protection (settings.tsx, SafetySection).
  safety: "settings.section.safety",
  meet: "meet.section.title",
  family: "settings.section.family",
  business: "settings.section.business",
  devices: "settings.section.devices",
  chats: "settings.section.chats",
  notifications: "settings.section.notifications",
  appearance: "settings.section.appearance",
  // The old Accessibility page: it is Appearance preferences now, so it shows that title (SECTION_PARENTS lights its row).
  accessibility: "settings.section.appearance",
  storage: "settings.section.storage",
  // Opened from Your data, never from the list itself (SECTION_PARENTS).
  "manage-storage": "settings.section.manageStorage",
  // Opened from Chats (SECTION_PARENTS).
  "chat-backup": "settings.section.chatBackup",
  // Opened from Chats and from the Parley AI chat's own header (assistant-settings.tsx).
  "parley-ai": "assistant.settingsTitle",
  help: "settings.section.help",
};

// Pages opened from inside a section: on a computer the list keeps their section's row lit.
export const SECTION_PARENTS: Record<string, string> = {
  "manage-storage": "storage",
  "plus-colour": "plus",
  "plus-icon": "plus",
  "chat-backup": "chats",
  "parley-ai": "chats",
  accessibility: "appearance",
};
