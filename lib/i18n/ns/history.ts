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
  arriving: "Bringing over your earlier messages…",
  arrived: "Your earlier messages are here",
  missed: "Your other device didn’t answer.",
  // On a device that has just signed in: the offer to bring the messages from before it here (history-share.tsx,
  // EarlierOffer). {device} is the other device's name ("Parley on Android"). Nothing is asked until the person says so.
  offerTitle: "Bring your earlier chats here?",
  offerYes: "Bring them here",
  "range.title": "How far back?",
  "range.month": "The last month",
  "range.half": "The last 6 months",
  "range.year": "The last year",
  "range.all": "Everything",
  "range.background": "Keep chatting while they come over. It all happens in the background.",
  open: "Open Parley on your other device to bring your earlier messages here.",
  offerText: "Your other device sends them, sealed for this one only.",
} satisfies Messages;
