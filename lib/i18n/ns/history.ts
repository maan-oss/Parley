import type { Messages } from "../types";

// Earlier messages for a new device: the sheet a device with keys shows when another device of the account asks for
// the messages from before it (components/parley/history-share.tsx). The refusals it can show are in the errors
// namespace under "e2e.history*". See lib/i18n/CONVENTIONS.md.

export const en = {
  title: "Share earlier messages with this device?",
  newDevice: "A new device",
  asked: "Asked at {time}",
  onlyKnown: "Only share with a device you recognise. Earlier messages are sealed for that device alone, and only it can open them.",
  share: "Share",
  notNow: "Not now",
  sharing: "Sharing earlier messages…",
} satisfies Messages;
