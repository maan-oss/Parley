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
  // On the new device, while it waits for the earlier messages (history-share.tsx, EarlierNotice). {device} is the other
  // device's name ("Chrome on Windows"); "Share" is the button the other device shows (share, above).
  waitFrom: "Open Parley on {device} and tap Share to bring your earlier messages here.",
  waitAny: "Open Parley on your other device and tap Share to bring your earlier messages here.",
  arriving: "Bringing over your earlier messages…",
  arrived: "Your earlier messages are here",
  missed: "Your other device didn’t answer.",
  // On a device that has just signed in: the offer to bring the messages from before it here (history-share.tsx,
  // EarlierOffer). {device} is the other device's name ("Parley on Android"). Nothing is asked until the person says so.
  offerTitle: "Bring your earlier chats here?",
  offerFrom: "Ask {device} to send your earlier messages. Nothing moves until you approve it there.",
  offerAny: "Ask your other device to send your earlier messages. Nothing moves until you approve it there.",
  offerYes: "Bring them here",
  "native.onOther_one": "{count} earlier message is on your other devices. Open Parley on one of them and tap Share to read it here.",
  "native.onOther_other": "{count} earlier messages are on your other devices. Open Parley on one of them and tap Share to read them here.",
  "range.title": "How far back?",
  "range.month": "The last month",
  "range.half": "The last 6 months",
  "range.year": "The last year",
  "range.all": "Everything",
  "range.background": "Keep chatting while they come over. It all happens in the background.",
} satisfies Messages;
