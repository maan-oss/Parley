import type { Messages } from "../types";

// Group calls: the call screen, the join banner in a group, the minimised bar and group call rings
// (group-call-screen.tsx, call-mini.tsx, incoming-call.tsx), and how a group call or a call link's room ended
// (group-call-controller.ts). The controls and words a group call shares with a one-to-one call (mute, camera,
// screen, leave, Ringing…) are in the calls namespace.

export const en = {
  gone: "This group isn’t in your chats any more.",
  nothingHere: "No call going on in this group",
  "end.timeout": "No answer",
  "end.permission": "Allow the microphone and camera to join",
  "end.revoked": "The call link was revoked",
  "end.expired": "The call link has expired",
  "end.lobbyClosed": "The call ended before you were let in",
  "end.removed": "You have been removed from the call by {name}",
  "end.transferred": "You joined this call on another device",
  "banner.label": "Join the group call",
  "banner.title": "Group call in progress",
  "banner.count_one": "{count} person in the call",
  "banner.count_other": "{count} people in the call",
  "banner.join": "Join",
  "mini.label": "Ongoing group call",
  "mini.return": "Return to group call in {name}",
  "incoming.label": "Incoming group call",
  "incoming.voice": "Incoming group voice call",
  "incoming.video": "Incoming group video call",
  "incoming.from": "{name} started the call",
} satisfies Messages;
