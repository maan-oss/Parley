import type { CallMedia, Id, User } from "./types";
import type { Op } from "./ops";

// Events the server pushes to a person's open browser tabs.
export type CallEvent =
  // `reason`: a screened call (call filtering), with why the caller says they're calling, sealed to this person's devices.
  | { kind: "ring"; callId: Id; from: User; media: CallMedia; reason?: string }
  // `early`: the person called answered the offer the caller sent while it rang; that answer follows as a signal, so the
  // caller doesn't send its offer again.
  | { kind: "accepted"; callId: Id; early?: true }
  | { kind: "declined"; callId: Id }
  | { kind: "ended"; callId: Id; reason: "hangup" | "missed" | "unavailable" | "busy" | "timeout" }
  | { kind: "signal"; callId: Id; payload: SealedSignal }
  // The call moved to a room of its own, because someone in it added people (see addToCall in lib/server/calls.ts).
  | { kind: "upgrade"; callId: Id; linkId: Id }
  // This person is in this answered call, on the tab named (null: a tab that didn't say). Their other tabs and devices offer
  // Join here, and one ringing for it stops (call transfer, moveCall in lib/server/calls.ts).
  | { kind: "live"; callId: Id; with: User; media: CallMedia; since: number; tab: string | null }
  // The other person moved the call to another of their devices: a new connection comes from there.
  | { kind: "handoff"; callId: Id };

// What two people in a one-to-one call tell each other to set up the connection. "video" tells the other side whether
// this person is sending video now, and whether it is a screen share. These are only ever read on the two devices: they
// travel sealed (SealedSignal), so the server carries them without reading the SDP or the candidates.
export type SignalPayload =
  | { kind: "offer"; sdp: string }
  // `of`: the offer it answers (its o= line), so an answer that comes late, after a newer offer, isn't taken for that one.
  | { kind: "answer"; sdp: string; of?: string }
  | { kind: "ice"; candidate: RTCIceCandidateInit }
  | { kind: "video"; on: boolean; screen: boolean }
  // Whether this person's microphone is muted, and a reaction they sent (one of CALL_REACTIONS).
  | { kind: "mic"; muted: boolean }
  | { kind: "react"; emoji: string }
  | { kind: "hand"; up: boolean }
  // This side's network changed or its route dropped: the side that made the call is asked for a fresh route (an ICE restart).
  | { kind: "restart" }
  // A screened call (call filtering): why the caller says they're calling, before it rings.
  | { kind: "reason"; text: string };

// The reactions a call offers, as WhatsApp's do. Anything else that arrives as a reaction is dropped.
export const CALL_REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "🙏"] as const;
export function isCallReaction(value: unknown): value is (typeof CALL_REACTIONS)[number] {
  return typeof value === "string" && (CALL_REACTIONS as readonly string[]).includes(value);
}

// A SignalPayload sealed to the other person's devices (lib/call-signal.ts, sealCallSignal). The server relays it as it is.
export type SealedSignal = { kind: "sealed"; cipher: string };
// The longest sealed signal the server passes on. An SDP is a few kilobytes; a candidate is a few hundred bytes. A group call's
// key goes to every device in the call in one envelope, and an entry that starts a post-quantum epoch with its device
// (lib/e2e/pq.ts) is about 3,500 characters, so the first key in a full call is the largest signal there is.
export const MAX_SIGNAL_CHARS = 1_000_000;

// Group calls and call-link rooms. Media goes through the media server (lib/server/sfu.ts), and these events say who
// is in the call and which of their tracks are going up: "producer" when someone starts sending one, and
// "producerClosed" when it stops. "live" goes to everyone in the group; the others go to the people in the call.
export type GroupEvent =
  // `inCall`: who is in the call already, so the ring can show them (as WhatsApp's does).
  // `room: "link"` for a call that has a room of its own (a one-to-one call people were added to), not a group's.
  | { kind: "invite"; callId: Id; chatId: Id; chatName: string; chatHue: number; from: User; media: CallMedia; inCall: Id[]; room?: "link" }
  // `members`: who is in the call, so a person in it on another device can be offered "Join here" (call transfer).
  // `voiceChat`: the group's voice chat (it rings no one; the group joins from the chat).
  | { kind: "live"; chatId: Id; callId: Id | null; media: CallMedia; count: number; members?: Id[]; voiceChat?: boolean }
  | { kind: "joined"; callId: Id; userId: Id; video: boolean; screen: boolean; muted: boolean }
  | { kind: "left"; callId: Id; userId: Id }
  | { kind: "state"; callId: Id; userId: Id; video: boolean; screen: boolean; muted: boolean }
  | { kind: "producer"; callId: Id; userId: Id; producerId: Id; track: "audio" | "video" }
  | { kind: "producerClosed"; callId: Id; userId: Id; producerId: Id }
  // For the sender of a video: the largest simulcast layer of it anyone in the call receives (0 smallest, 2 largest). The
  // sender stops encoding the larger ones until someone wants them.
  | { kind: "layers"; callId: Id; producerId: Id; top: number }
  // A media key from someone in the call, sealed to this person's devices (lib/call-keys.ts). The server carries it as it is.
  | { kind: "keys"; callId: Id; from: Id; cipher: string }
  // "revoked" and "expired" end a call link's room: its maker turned the link off, or its 24 hours ran out.
  | { kind: "ended"; callId: Id; reason: "hangup" | "timeout" | "revoked" | "expired" }
  // The call's media moved from the media server to direct connections (mesh): someone joined from a browser that can't
  // encrypt media through the server. `offerTo` are the people this person connects to, each by sending the offer.
  | { kind: "mode"; callId: Id; mode: "mesh"; offerTo: Id[] }
  // A sealed WebRTC offer or answer from someone in a mesh call (lib/call-signal.ts), for this person.
  | { kind: "signal"; callId: Id; from: Id; payload: SealedSignal }
  // For whoever made a call link that needs approval: the people waiting to be let in, oldest first.
  | { kind: "lobby"; linkId: Id; waiting: Id[] }
  // A call link's room was locked or unlocked by its maker: while locked, nobody new can join it or ask to.
  | { kind: "lock"; linkId: Id; locked: boolean }
  // For someone waiting to be let into a call link's room: let in (they join now), turned away, or the call ended.
  | { kind: "admission"; linkId: Id; state: "admitted" | "denied" | "closed" }
  // The person who made the call link took this person out of its call.
  | { kind: "removed"; callId: Id; by: Id }
  // This person joined the call again from another tab or device (`tab`): the call moved there, and any other tab leaves it.
  | { kind: "moved"; callId: Id; tab: string };

// How a group call's media travels. "sfu": through the media server, end to end encrypted per frame (public/call-frames.mjs).
// "mesh": directly between the people in the call, encrypted by WebRTC itself, for browsers that can't frame-encrypt.
export type CallMode = "sfu" | "mesh";

// Linking a new browser (lib/server/device-link.ts). Sent to the account's open tabs, so the sheet showing
// the code can ask whether to allow the new browser, and close once it's done.
export type LinkEvent =
  | { kind: "claimed"; id: Id; device: string; at: number }
  | { kind: "linked"; id: Id; device: string }
  | { kind: "closed"; id: Id; reason: "expired" | "cancelled" | "denied" };

// Earlier messages for a new device (lib/server/history.ts). "request" asks this account's devices to share them, "batch"
// says a sealed batch is waiting for the device it is `to`, and "closed" ends a request: answered by another device, or expired.
export type HistoryEvent =
  | { kind: "request"; id: Id; device: string; at: number; requester: string }
  | { kind: "batch"; id: Id; to: string; seq: number; last: boolean; total?: number }
  | { kind: "closed"; id: Id; reason: "answered" | "expired" | "left" };

// Asking again for a message this browser can't read (lib/server/resend.ts). "request" goes to the sender's devices; "answer"
// says a sealed copy is waiting for the device that asked, which fetches it once.
export type ResendEvent =
  | { kind: "request"; id: Id; messageId: string; requester: Id; device: string; at: number }
  | { kind: "answer"; id: Id; messageId: string; sender: Id };

// A group session's key for one device (lib/server/sender-keys.ts): the sender, their device and session, the chat, and the key
// sealed with Olm from that device to `device`. Only that device can open it.
export interface GroupKeyRow {
  device: string;
  senderId: Id;
  senderDevice: string;
  chatId: Id;
  sessionId: string;
  entry: { t: 0 | 1; b: string };
}

// "recording" is a voice message, "recordingVideo" a video message; "sendingPhoto" and "sendingFile" are files on their way up.
export const TYPING_KINDS = ["typing", "recording", "recordingVideo", "sendingPhoto", "sendingFile"] as const;
export type TypingKind = (typeof TYPING_KINDS)[number];

// Bump to share (lib/server/bump.ts). "matched": the other phone was bumped against this one. Its card is the
// other person's, as their privacy allows, and `id` is what accepting the card sends back.
export type BumpEvent = { kind: "matched"; id: string; person: User; at: number };

export type ServerEvent =
  | { type: "hello"; at?: number }
  // `rev`: when the change touched the person's messages, their copy's rev before and after it (lib/sync.ts advance).
  | { type: "ops"; ops: Op[]; rev?: [number, number] }
  // The same numbers alone, for the tab that made the change (it has applied it already).
  | { type: "rev"; rev: [number, number] }
  // Someone typing, or recording a voice message, in a chat. "on" is refreshed while it lasts; the server
  // sends "off" itself when it hasn't been refreshed for a few seconds (lib/server/engine.ts, setTyping).
  | { type: "typing"; chatId: Id; userId: Id; on: boolean; kind: TypingKind }
  | { type: "call"; event: CallEvent }
  | { type: "group"; event: GroupEvent }
  | { type: "link"; event: LinkEvent }
  | { type: "history"; event: HistoryEvent }
  | { type: "resend"; event: ResendEvent }
  // A group session's keys for some of this person's devices, sent with Olm by the session's sender. Each device opens its own.
  | { type: "groupKeys"; keys: GroupKeyRow[] }
  | { type: "bump"; event: BumpEvent }
  // A "say hi" request was sent to you, answered, or taken back. The browser refreshes the Meet people badge and lists.
  | { type: "connections" }
  // Imported chats changed, or a device of yours needs the key to them (lib/e2e/vault.ts). Each device asks the server what
  // is new and fetches it; the event carries no content.
  | { type: "vault" }
  // Recent messages of a group were shared with you as you were added (lib/server/member-share.ts). Each of your devices fetches
  // the sealed share and opens it; the event carries no content.
  | { type: "groupShare" }
  // The account's chat backup changed: a new one finished, its settings changed, or it was turned off (lib/server/cloud-backup.ts).
  // Screens that show it ask the server again; the event carries nothing.
  | { type: "backup" }
  // A comment was added to or deleted from a channel post whose comments this person has open (lib/server/channel-comments.ts).
  // The sheet asks the server for the thread again; the event carries only the post's id.
  | { type: "channel"; postId: Id }
  // A message's file whose bytes have left the server (lib/server/file-supply.ts): someone in the chat wants it (back: false),
  // and a device of this person that has it sends it back; or it is whole on the server again (back: true), and pages
  // waiting for it open it.
  | { type: "file"; id: Id; chatId: Id; back: boolean };
