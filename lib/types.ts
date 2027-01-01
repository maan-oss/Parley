import type { MessageStyle } from "./message-style";
import type { EffectName } from "./effects";
import type { Lang } from "./i18n/languages";
import type { MeetProfile } from "./meet";
import type { BusinessCard, ChatLabel, ProductCard, QuickReply } from "./business";

export type Id = string;

export type MessageKind =
  | "text"
  | "image"
  | "document"
  | "voice"
  | "contact"
  | "poll"
  | "location"
  | "sticker"
  | "album"
  | "video"
  | "event"
  // A pin or unpin of another message in the chat (lib/pins.ts). Sealed like any message, so the server never learns which
  // message is pinned. Shown as "Ada pinned a message", or not at all for an unpin.
  | "pin"
  // A catalogue item a business sent into the chat, as a card (meta.product, lib/business.ts). Sealed like any message.
  | "product"
  | "system";

export type Ticks = "sending" | "sent" | "delivered" | "read";
type ChatKind = "direct" | "group" | "announcement";
export type CallMedia = "voice" | "video";
export type CallResult = "answered" | "missed" | "declined";
// Light, Dark, or Automatic, which follows the phone's own setting (lib/theme.ts). Light is the default.
// A schedule is dark between two times of day (Settings.darkHours).
export type ThemeMode = "light" | "dark" | "auto" | "schedule";
export type Disappearing = "off" | "24h" | "7d" | "90d";
export const QUICK_SWIPES = ["forward", "react", "star", "copy", "off"] as const;
export type QuickSwipe = (typeof QUICK_SWIPES)[number];
// The short sounds an incoming message can play. Each is made with the Web Audio API (components/parley/tones.ts).
export type ToneName = "glass" | "pop" | "chime" | "drop" | "silent";
// When media from other people loads by itself, kind by kind: on mobile data and on Wi-Fi ("cellular", the name it had
// before the two lists), on Wi-Fi only, on mobile data only, or only when tapped (lib/auto-download.ts reads them).
export type AutoDownload = "cellular" | "wifi" | "mobileOnly" | "never";
// The kinds of media with their own choice, as in WhatsApp's Storage and data. A document that loads by itself is kept on
// this device ahead of time (lib/media-cache.ts), so it opens at once and without a network.
export type AutoMediaKind = "photos" | "videos" | "audio" | "documents";
// The size photos and videos are sent at: standard (smaller, for mobile data) or HD. The photo editor, the photo tray and
// the video send screen start from it, and each send can change it.
export type MediaQuality = "standard" | "hd";
export type MediaAutoDownload = Record<AutoMediaKind, AutoDownload>;
// A chat's own choice for its media (Chat info → Media auto-download): as Settings says, everything by itself on any
// network, or everything only when tapped.
export type ChatMediaDownload = "default" | "always" | "never";
// Settings → Your data → Remove old media from this device: never, or once it has been kept here this long.
export type MediaCleanup = "off" | "30d" | "90d" | "1y";
// A change to the settings. It may name one kind of media alone; the rest of the choices stay as they are.
export type SettingsPatch = Omit<Partial<Settings>, "mediaAutoDownload"> & { mediaAutoDownload?: Partial<MediaAutoDownload> };
// Who may see a part of someone's profile. "contacts" is defined once, in lib/server/contacts.ts.
export type Visibility = "everyone" | "contacts" | "nobody";
// Who sees your status updates: all your contacts, your contacts except some, or only some of them.
export type StatusAudience = "contacts" | "except" | "only";

// Focus: only favourites and mentions by name alert, and calls still ring. Do Not Disturb: nothing alerts and nothing rings.
export type PresenceMode = "focus" | "dnd";

export interface User {
  id: Id;
  name: string;
  // Their own name on their profile, where the person gave them one of their own (lib/contact-cards.ts): `name` is then that one.
  // Only ever set on this device, never kept or sent.
  profileName?: string;
  // Their own photo, where the person chose one of their own for them.
  profilePhoto?: string;
  handle: string;
  phone: string;
  hue: number;
  // The about line, or "" when there is none or its owner hides it from this viewer.
  about: string;
  // The profile photo (a /media/ path), or "" when there is none or its owner hides it from this viewer.
  photo: string;
  // The profile banner (a /media/ path), shown behind the photo. Same rule as the photo: "" when there is none or its owner hides it.
  banner: string;
  online: boolean;
  lastSeen: number | null;
  // Focus or Do Not Disturb, when they have one on and this viewer may see their presence (Settings.mode).
  mode?: PresenceMode;
  isMe: boolean;
  // Someone without an account who joined a call through a call link (lib/server/guests.ts). Shown as "Name (Guest)".
  guest?: boolean;
  // A business account's public profile (lib/business.ts): category, hours, greeting and away notes, and how many catalogue
  // items it has. Missing for everyone else, and when the business has blocked this viewer.
  business?: BusinessCard;
  // A sealed profile (lib/e2e/profile.ts): the server sends "" for about, photo and banner, and these instead, which the
  // browser opens with the person's profile key. Missing for a profile from before sealing, which is plain.
  sealed?: SealedProfile;
}

// What the server gives one viewer of a sealed profile. Each field is there only when the owner's privacy choice lets this
// viewer see it.
export interface SealedProfile {
  // Which of the owner's profile keys these are sealed under. A new one is made when someone has to lose the old one.
  epoch: number;
  about?: string;
  // The photo's and banner's references, each with its file's key.
  photo?: string;
  banner?: string;
  // This viewer's copy of the key, sealed to their devices by one of the owner's. Missing until the owner's browser has sent it.
  key?: string;
  // The owner's own copy: the key sealed under the account's vault key, for their own devices.
  vault?: string;
}

// One photo inside an album message. Every src is an uploaded file on the server.
export interface AlbumItem {
  src: string;
  w: number;
  h: number;
}

export interface AlbumClip {
  i: number;
  src: string;
  duration?: number;
  size?: number;
}

// A group event's answer: going, maybe, or not going.
export type RsvpChoice = "yes" | "maybe" | "no";

interface PollOption {
  text: string;
  votes: Id[];
}

// A message a reply quotes when that message is in another chat ("Message privately", lib/private-reply.ts): the copy the
// reply carries, since the original lives in the other chat.
export interface Quote {
  id: Id;
  senderId: Id;
  kind: MessageKind;
  body: string;
}

export interface Meta {
  // Set on this browser when an encrypted message can't be read here (lib/e2e/flow.ts). Never sent.
  undecryptable?: boolean;
  // A call shown among a chat's messages (components/parley/call-bubble.tsx). Made in the browser from the call log; never sent.
  callLog?: CallLog;
  // A motion photo's clip (lib/media/motion-photo.ts): the few seconds the camera kept with the photo, as its own sealed file.
  motionClip?: string;
  // Which moment of that clip the photo is, in seconds: the one picked in the send preview (motion-strip.tsx), or the camera's
  // own. Sealed with the rest of the message.
  motionCover?: number;
  // A line saying the other person's safety number changed (lib/e2e/key-notices.ts). Made in the browser; never sent.
  keyNotice?: boolean;
  // A reply to a message from another chat: the copy the reply quotes (see Quote).
  quote?: Quote;
  // A reply to one photo of an album (the photo viewer's Reply): which of the album's photos, from 0. The quote shows that one.
  replyItem?: number;
  // A voice message's words, written down by the sender's browser (components/parley/transcript.ts).
  transcript?: string;
  // images, stickers, videos
  src?: string;
  w?: number;
  h?: number;
  caption?: string;
  // albums: two to one hundred photos sent together
  items?: AlbumItem[];
  // The videos of an album: each stands in `items` as its still frame, at place `i`, and its clip is named here, sealed with the
  // rest, so the server sees only photos and an app from before albums held videos shows the still.
  clips?: AlbumClip[];
  // A tiny picture of a photo or a video's still frame (a data: URL of a few hundred bytes, lib/media/image.ts), and of an
  // album's first four photos. Sealed in the message like the caption, so media that waits for a tap shows blurred, with
  // nothing downloaded. Not in AlbumItem: an album's items travel in the clear for the server.
  thumb?: string;
  thumbs?: string[];
  // videos: a still frame shown before playback
  poster?: string;
  // A video message ("video note"): a short square clip from the camera, recorded in the chat and shown round
  // (components/parley/video-note.tsx). Its length is in `duration`.
  videoNote?: boolean;
  // documents
  name?: string;
  size?: number;
  pages?: number;
  // A song sent as a file: its name, whose it is and its small cover as a data: URL (components/parley/message-cards.tsx).
  song?: { title: string; artist?: string; art?: string };
  // A photo sent for the other person's home screen: the widget on their phone shows it, if they have let this person's photos
  // there. Sealed with the message, which is a photo like any other in the chat.
  home?: boolean;
  // voice notes
  duration?: number;
  wave?: number[];
  // location
  place?: string;
  lat?: number;
  lng?: number;
  // contact cards
  contactId?: Id;
  // events: a name, when it starts (ms), and who said what (the place is `place` above)
  title?: string;
  startsAt?: number;
  rsvps?: Record<Id, RsvpChoice>;
  // An encrypted event's answers: each person's answer sealed with the event's key (lib/e2e/event.ts). The server keeps these in
  // each copy and never reads them, as it does a poll's votes. A plain event keeps its answers in rsvps instead.
  answers?: Record<Id, string>;
  // The reminder an event's maker suggests (minutes before it starts; 0 is at the time). Sealed in the event's payload. Someone
  // who answers Going is reminded then, unless they have set a reminder of their own on it.
  remind?: number;
  // More of an event, all sealed in its payload (lib/events.ts): when it ends, what it's about, whether it repeats every week or
  // month, the time zone of the person who made it (so people elsewhere also see the time where they are), whether people
  // may bring guests, and a Parley call link to join it by.
  eventEnds?: number;
  details?: string;
  repeat?: "daily" | "weekly" | "monthly" | "yearly";
  // An event that lasts the whole day (or days, to eventEnds): startsAt is midnight where its maker is (tz), and it falls on the
  // same date everywhere (lib/events.ts).
  allDay?: boolean;
  tz?: string;
  guests?: boolean;
  callUrl?: string;
  // polls. An encrypted poll's question, options and multi are sealed in its message, so the server's copy has none of them.
  question?: string;
  options?: PollOption[];
  multi?: boolean;
  // An encrypted poll's votes: each voter's whole selection, sealed with the poll's key (lib/e2e/poll.ts). The server keeps these
  // in each copy and never reads them; a plain poll keeps its votes in options instead.
  votes?: Record<Id, string>;
  // When the server took each voter's latest selection (it stamps the vote as it passes it on). A poll that closes (endsAt,
  // sealed in the poll) counts only selections taken by then.
  voteAt?: Record<Id, number>;
  // When voting on a poll closes, set by its maker. Sealed inside the poll like its question.
  endsAt?: number;
  // A quiz: the poll's one right answer (an option's index) and, if its maker wrote one, why. Each person sees it once they
  // have answered, and can't change their answer. Sealed inside the poll.
  quiz?: { answer: number; explain?: string };
  // Nobody is shown who voted for what, only how many, the maker included. Set when the poll is made and sealed in it.
  hideVoters?: boolean;
  // People in the chat can add options of their own (lib/e2e/poll.ts). Sealed in the poll.
  addable?: boolean;
  // An encrypted message's reaction key: made by the sender's browser and sealed inside the message, so only the people in the
  // chat have it. Each reaction is sealed with it (lib/e2e/reactions.ts).
  rk?: string;
  // Each person's reaction to an encrypted message, sealed with its reaction key. The server keeps these in each copy and never
  // reads them; the browser opens them into the message's `reactions`.
  reacts?: Record<Id, string>;
  // A built-in sticker's id (lib/stickers.ts). A sticker of the sender's own is a picture instead (src, w and h).
  sticker?: string;
  // A sticker of the sender's own that moves: an animated WebP (`anim`), or, where the browser can't write one, a short
  // muted clip that loops (`clip`, src is a video). Both sealed in the payload.
  anim?: boolean;
  clip?: boolean;
  // A pack of stickers sent together (lib/gifs.ts, isStickerPack): its name, sealed. Its stickers are the files in `items`.
  stickerPack?: { name: string; anim?: number[]; clips?: number[] };
  // A GIF: a muted clip that loops (kind video) or an animated picture (kind image). Sealed in the payload, so the
  // server sees a video or a photo (lib/gifs.ts).
  gif?: boolean;
  // Stickers from before the animated packs: an emoji drawn on a colour, some of them moving in a loop (`motion`, one
  // of eight names). They now show as the built-in sticker of the same emoji (lib/stickers.ts, stickerLook). Also
  // text backgrounds.
  glyph?: string;
  hue?: number;
  motion?: string;
  // A reply to a status update (or an answer to its question sticker): what the update looked like. Built by the browser and
  // sealed in the reply (lib/e2e/flow.ts).
  status?: StatusQuote;
  // A note that someone mentioned this person in their status update, sent to their one-to-one chat by the poster's browser
  // when the update is shared, sealed like any message. It shows the update, with View and Reshare while it lasts.
  statusMention?: StatusQuote;
  // A message effect (lib/effects.ts): confetti, hearts and the like, played once over the chat as it lands. Sealed in the
  // payload with the rest of the meta, so the server never has it.
  effect?: EffectName;
  // View once: a photo or video each recipient can open one time. The server refuses the file after that.
  viewOnce?: boolean;
  // Sent without sound: its alert comes quietly, with no tone or buzz.
  silent?: boolean;
  // The second of the voice or video message this answers: the quote shows it, and pressed, plays from there. Sealed.
  replyAt?: number;
  // Who has opened a view once photo or video. A recipient's copy holds their own open; the sender's holds everyone's.
  openedBy?: Id[];
  // Who has asked to see it again: their own copy holds their ask, the sender's everyone's. Sent again (as a new message, once),
  // it can't be asked for from this one any more.
  askedBy?: Id[];
  resent?: boolean;
  // Mentions in a group: the people named with @, checked against the group by the server. Admins can mention everyone.
  mentions?: Id[];
  mentionAll?: boolean;
  // Set when a mention reaches its people only through a member tag (a role, such as @Treasurer): their alert says so.
  mentionRole?: boolean;
  // A card for the first web link in a text message. Built by the server, never taken from the browser.
  preview?: LinkPreview;
  // Live location: where the sender is now, until the share runs out or they stop it.
  live?: LiveShare;
  // The share's latest position, sealed with the share's key (lib/e2e/secret.ts). The server keeps this in each copy instead of
  // lat and lng, and the browser opens it with `key`.
  liveCipher?: string;
  // "Until I arrive": where a live share is going. Sealed in the share's payload like its first position, so the server never
  // has it; the sharing device stops the share once it is within ARRIVE_WITHIN_M of it (lib/message-meta.ts).
  dest?: LiveDest;
  // The note a share posts when the sharer arrives (a location message at the destination). Sealed in its payload.
  arrived?: Arrival;
  // A text that asks the people in the chat where they are (location-ask.tsx): drawn as a card with a way to answer.
  locAsk?: 1;
  // A bill split in the chat, and a share of one that has been paid (bill-card.tsx). Inside the sealed payload only.
  bill?: Bill;
  billPaid?: BillPaid;
  // Money given back, in part or in full, and an entry taken back by whoever made it (lib/ledger.ts).
  paid?: Paid;
  moneyOff?: Id;
  // One of those: kept past the chat's disappearing timer, as a debt is no use gone before it is paid. In the clear, so the server
  // keeps it too; it says nothing of what the message is.
  keep?: true;
  // The content key of a message's sealed parts, as its payload carries it (base64). Set in the browser only: the server
  // never keeps it.
  key?: string;
  // A message in a broadcast list's own thread: the one-to-one copy each recipient got. Built by the server.
  copies?: BroadcastCopy[];
  // A system line ("Ada added Ben"), as a key and its values, so each person reads it in their own language
  // (lib/notices.ts). Written by the server only. The message's body keeps the English, for older copies.
  notice?: Notice;
  // How many times this message has been forwarded on its way here, counted by each browser that forwards it
  // (lib/forwarding.ts). It travels inside the sealed payload, so the server never has it. Missing on messages that
  // were never forwarded, and on forwards from before the count existed (which then count as one).
  forwards?: number;
  // A pin message (kind "pin"): the message it pins or unpins, and for how long (lib/pins.ts). Inside the sealed payload only.
  pin?: PinChange;
  // A line the thread makes in the browser for a pin message, pointing at the pinned message. Never sent.
  pinNotice?: Id;
  // A catalogue item (lib/business.ts): the card of a "product" message a business sent, or, on a text message, the item a
  // customer asked about, shown above their words as a reply's quote is. Inside the sealed payload only.
  product?: ProductCard;
}

export interface PinChange {
  target: Id;
  value: boolean;
  // How long the pin lasts, counted from the pin message's time: a day, a week, a month, or until someone unpins it.
  span?: "day" | "week" | "month" | "always";
}

export interface Notice {
  // A key in the "notices" namespace: "notices.renamed".
  key: string;
  // Its {placeholders}. A list of names is joined the reader's way ("Ben and Cy", "Ben y Cy").
  vars?: Record<string, string | number | string[]>;
}

export interface BroadcastCopy {
  userId: Id;
  chatId: Id;
  messageId: Id;
}

export interface LinkPreview {
  // The link as the sender wrote it. The card opens it.
  url: string;
  title: string;
  description?: string;
  site?: string;
  // The page's picture, copied onto Parley's own storage (a /media/ path), and its size.
  image?: string;
  w?: number;
  h?: number;
}

interface LiveShare {
  // When the share ends by itself (ms).
  until: number;
  // When the position was last updated.
  at: number;
  // Set when the sender stopped sharing early.
  ended?: number;
}

// What it was, how much in the currency's smallest unit, and who it is split between (whoever sent it is one of them).
export interface Bill {
  what: string;
  cents: number;
  cur: string;
  // Whoever paid first; `shares` is each one's part in the same order (absent: even).
  ids: Id[];
  shares?: number[];
  // How to pay them back: a payment link, a UPI ID or a PayID.
  pay?: string;
  // The names of people who aren't on Parley, in the notes a person keeps for themselves (their ids start "x:").
  names?: Record<Id, string>;
}
// Money one person gave another, by either of them.
export interface Paid {
  from: Id;
  to: Id;
  cents: number;
  cur: string;
  names?: Record<Id, string>;
}
// The bill, and whose share: the sender's own, or, from whoever paid or sent the bill, somebody else's.
export interface BillPaid {
  bill: Id;
  who: Id;
}

export interface LiveDest {
  lat: number;
  lng: number;
  // The place's name, when it was found by search or the map had one for the pin.
  name?: string;
}

export interface Arrival {
  // The live share that arrived.
  share: Id;
  // When the sharer came within reach of the destination, and when the share began, for "Took 23 min".
  at: number;
  from: number;
}

// The small picture of a status update that a reply to it carries into the chat.
export interface StatusQuote {
  id: Id;
  ownerId: Id;
  kind: Status["kind"];
  // The words of a text update, or a photo's or video's caption.
  text: string;
  bg: string;
  // A tiny JPEG (a data: URL) of a photo or a video's still frame. Kept with the message, so the
  // quote still shows after the update itself has gone.
  thumb?: string;
  // An answer to the update's question sticker: the question it answers.
  question?: string;
  // A text update's face (lib/look.ts), so the quote's little picture of it is set the same way.
  font?: string;
}

export interface Message {
  id: Id;
  chatId: Id;
  senderId: Id;
  kind: MessageKind;
  body: string;
  meta: Meta;
  replyToId: Id | null;
  forwarded: boolean;
  createdAt: number;
  ticks: Ticks;
  starred: boolean;
  deleted: boolean;
  edited: boolean;
  reactions: Record<string, Id[]>;
  // When the message reached the other side, and when they read it. Shown in Message info.
  ticksAt?: { delivered?: number; read?: number };
  // Set while the message is pinned at the top of its chat. Everyone in the chat sees the same pins.
  pinnedAt?: number;
  // When a timed pin ends (ms). Missing on pins made before timed pins, which stay until unpinned.
  pinnedUntil?: number;
  // The encrypted text and details (lib/e2e/envelope.ts). Stored by the server, and only in the browser after it
  // is opened, when the text and meta are filled in and this is removed.
  cipher?: string;
}

export interface Chat {
  id: Id;
  kind: ChatKind;
  name: string;
  hue: number;
  // A group's photo, or for a one-to-one chat the other person's photo as this viewer may see it. "" for none.
  photo: string;
  description: string;
  // Everyone in it. In a community's announcements, someone who isn't one of its admins has only the admins and themselves
  // here, as WhatsApp keeps the members of an announcement group from each other, and `memberCount` says how many are in it.
  memberIds: Id[];
  memberCount?: number;
  // Who can post in an announcement channel, and who manages a group. Set when the chat is created.
  admins: Id[];
  // Who made a group, while they are still in it: other admins can't remove them or dismiss them as admin. Absent otherwise.
  createdBy?: Id;
  communityId: Id | null;
  pinned: boolean;
  archived: boolean;
  // Alerts and sounds for this chat are off until this time (ms), for good ("always"), or on (0).
  // Copies saved before timed mute had a `muted` flag instead; lib/defaults.ts turns it into this.
  mutedUntil: number | "always";
  // Hidden from the chat list and search until the person opens Locked chats with their PIN.
  // Changed only through the PIN actions in app/actions.ts, never by a plain "chat" op.
  locked: boolean;
  unread: number;
  // The unsent words in this chat. Only the browser that typed them has them: the server keeps the envelope in
  // `draftCipher`, sealed to this person's devices (lib/e2e/client.ts), and the browser opens it into `draft`.
  draft: string;
  draftCipher?: string;
  // Older messages of this chat are still on the server, to be loaded a page at a time (lib/message-pages.ts).
  historyMore?: boolean;
  lastAt: number;
  wallpaper: string;
  // The bubble style this chat wears (lib/bubbles.ts). Missing or "default" means the one in Settings.
  bubble?: string;
  disappearing: Disappearing;
  // Translate incoming messages into this person's reading language, as they arrive. Their choice, for this chat only.
  autoTranslate?: boolean;
  // Whether this person lets Parley's server translate this chat's messages when their device can't: their answer to the
  // question asked the first time (components/parley/translation.tsx). Missing until they have answered.
  serverTranslate?: boolean;
  // The order this person put the chat's pinned messages in (All pinned messages, dragged). Pins not in it come first, newest
  // first; ids no longer pinned are ignored.
  pinOrder?: Id[];
  // Advanced chat privacy: export, forwarding and saving media are off in this chat, for everyone in it.
  advancedPrivacy?: boolean;
  // A group that approves new members: people who join with the invite link wait for an admin.
  joinApproval?: boolean;
  // Moderators: they delete anyone's messages, remove members, let people in and don't wait in slow mode. Missing: none.
  mods?: Id[];
  // Slow mode: seconds between one member's messages in a group. Missing or 0 is off (lib/slow-mode.ts).
  slowSeconds?: number;
  exited: boolean;
  // A group's rules, set by its admins. Missing on one-to-one chats and on copies saved before they existed
  // (see groupPermissions in lib/groups.ts for the defaults).
  permissions?: GroupPermissions;
  // An encrypted group (lib/e2e/group.ts): its name and description are sealed under the group's key. The server keeps
  // "" for `name` and `description`; the browser fills them in from these. A legacy group has none of the fields below.
  nameCipher?: string;
  // "" when the group has no description.
  descriptionCipher?: string;
  // An encrypted group's photo: its reference and its file's key, sealed under the group's key (lib/e2e/group.ts). The server
  // sends "" for `photo`; the browser fills it in from this. "" when the group has no photo; missing for a plain photo.
  photoCipher?: string;
  // A group's banner picture: a /media/ path, "" for none. An encrypted group's banner goes sealed (bannerCipher), as its photo
  // does: the server sends "" for `banner` and the browser fills it in from this (lib/e2e/group.ts).
  banner?: string;
  bannerCipher?: string;
  // A group's banner colour, as a hue (0-359). Missing for the automatic colour, which is the group's own hue.
  bannerHue?: number;
  // This person's envelope for the group's key, and who sealed it. "" when this person has no key yet.
  keyEnvelope?: string;
  keyFrom?: Id;
  // The members who still have no key, listed to the members only, so one of them can send it (lib/e2e/group.ts).
  keyless?: Id[];
  // Waiting for this person to decide about it: a one-to-one chat someone outside their contacts started (a message
  // request), or a group someone outside their contacts added them to (the group safety card). Set and cleared by the
  // server only, from the person's own membership (chat_members.screen); missing once they accept, reply or stay.
  screen?: ChatScreen;
  // A one-to-one chat that began as a message request this person said yes to (Accept, replying, answering their call):
  // the other person wasn't their contact when they wrote first. Set by the server when the request ends (engine.ts
  // endScreen). The scam checks read messages only in chats like this or still a request (thread.tsx); someone who was
  // already a contact when they wrote is never treated as a stranger.
  met?: "request";
  // An encrypted group's member tags ("Treasurer", "Bride's side"): each member's short label, sealed under the group's key
  // (components/parley/member-tags.tsx). The server keeps the sealed text only. Missing when nobody has a tag.
  tagCiphers?: Record<Id, string>;
  // This person's own sound and vibration for the chat's messages (Chat info → Notifications). Missing means the app's
  // default tone (Settings → Notifications) and no vibration of its own, as "default" does. "silent" plays nothing and makes
  // alerts quiet.
  tone?: ToneName | "silent" | "default";
  vibrate?: VibrateChoice;
  // This person's own ring for calls from this chat (Chat info → Notifications, Parley Plus; lib/ringtones.ts). Missing or
  // "default": the chat's list's, then the app's (Settings → Notifications).
  ringtone?: string;
  // This person's own choice for what loads by itself in this chat (Chat info → Media auto-download). Missing means
  // "default": the lists in Settings.
  mediaDownload?: ChatMediaDownload;
}

// A chat's own vibration for its messages: the device's default, none, or a short or long buzz.
export type VibrateChoice = "default" | "off" | "short" | "long";

export interface ChatScreen {
  kind: "request" | "group";
  // Who started the chat, or who added this person to the group.
  by: Id;
  // When.
  at: number;
  // Groups only: when the group was made, the people in it who are this person's contacts (not counting whoever added
  // them), worked out when they were added, and the name of the community the group is in.
  made?: number;
  contacts?: Id[];
  community?: string;
  // Requests only: what Parley has seen the person who started it do, when it is worth saying (lib/server/outreach.ts).
  sender?: SenderFlags;
}

// Facts about how someone has been starting chats with people who don't have them as a contact. Each is there only past its
// mark, so most requests carry neither.
export interface SenderFlags {
  // How many of the people they started a chat with in the last 30 days blocked or reported them (3 or more).
  flagged?: number;
  // How many people they wrote to in the last 7 days (counting those written to over a day ago), when it is 20 or more and at
  // most one in five of them wrote back.
  reached?: number;
}

// Who may do something in a group: everyone in it, or only its admins.
export type GroupWho = "all" | "admins";

export interface GroupPermissions {
  // Change the name, description and photo.
  editInfo: GroupWho;
  // Send messages.
  send: GroupWho;
  // Add people and share the invite link.
  addMembers: GroupWho;
  // Set member tags: everyone their own (admins anyone's), or only admins. Copies saved before tags read as everyone.
  tags: GroupWho;
  // Share messages that have been forwarded many times (lib/forwarding.ts): everyone, or only admins, so a family or
  // community group can keep chain messages out. Kept by the browser, which alone can read a message's forward count.
  // Copies saved before this rule read as everyone.
  viral: GroupWho;
}

// A broadcast list: one message from you goes to each recipient's own one-to-one chat with you.
// Only its owner has it; recipients never see the list or each other.
export interface BroadcastList {
  id: Id;
  // The list's name as this device shows it. The server keeps "" here and the sealed name in nameCipher (lib/e2e/own.ts).
  name: string;
  nameCipher?: string;
  recipients: Id[];
  createdAt: number;
  lastAt: number;
}

export interface Status {
  id: Id;
  userId: Id;
  // A voice update is up to 30 seconds of sound, shown as its waveform on a colour (bg).
  kind: "text" | "photo" | "video" | "voice";
  // The words of a text update, or the /media/ path of the photo or the video clip. Empty for an encrypted update until the browser
  // has opened it (lib/e2e/flow.ts).
  body: string;
  // The background. Empty for an encrypted update until it is opened, as body is.
  bg: string;
  createdAt: number;
  viewed: boolean;
  // "close": shared with the owner's close friends only (Settings.statusClose), picked as it was shared. Missing: it goes to
  // whoever the owner's status privacy lets see their updates. The server keeps it in the clear, since it decides who gets it.
  // "group": shared with the members of the group `scope` (a chat id); "channel": with the followers of the channel `scope`.
  audience?: "close" | "group" | "channel";
  scope?: Id;
  // A channel's update: the channel's name and colour (a group's name is sealed, so the screen takes it from the group's chat).
  scopeName?: string;
  scopeHue?: number;
  // Photos and videos: the size, a caption, a tiny preview for replies, and for a video its still frame and length.
  meta?: StatusMeta;
  // Who has looked at your update, and when. Only filled in on your own copy.
  viewers?: { id: Id; at: number }[];
  // Reactions to your update, one per person (their latest). Only filled in on your own copy.
  reactions?: { id: Id; emoji: string; at: number }[];
  // The emoji you reacted with, on someone else's update.
  myReaction?: string;
  // An encrypted update's content, sealed under the update's own key (lib/e2e/secret.ts). Opened into body, bg and meta.
  cipher?: string;
  // An encrypted update's key, for the person whose copy this is: an envelope (lib/e2e/envelope.ts) trimmed to their devices.
  envelope?: string;
  // On the owner's copy only, when someone was added (or let back in) after this update was posted and has no copy of its key yet.
  // The browser sends them one (lib/e2e/status-grant.ts); the server clears the list once it has.
  keyless?: Id[];
  // A poll sticker's votes, on the owner's copy only: each voter's choice sealed to the poll's own key (lib/e2e/status-poll.ts),
  // which only the owner's devices hold. The server keeps them and never reads them.
  votes?: { id: Id; cipher: string; at: number }[];
  // The same votes once this browser has opened them: the option each voter picked. Never sent.
  tally?: { id: Id; choice: number; at: number }[];
  // On someone else's update: their own vote, sealed under the update's key (so their other devices show it), and once
  // opened here, the option they picked.
  myVote?: string;
  myChoice?: number;
}

// Someone named with @ in an update's words or caption, as the poster wrote them.
export interface StatusMention {
  id: Id;
  name: string;
}

// Where the poster put something on an update. `x` is its middle across the card, as a fraction of the card's width; `dy` is
// how far its middle sits below the card's middle (above it when negative), in card widths. Up and down are measured from
// the middle in widths, as the words are centred and sized by the width: a phone's tall screen and a computer's 9:16 card
// are different shapes, and this keeps everything in the same place beside the words on both. `s` is how much bigger or
// smaller it was made than its own size (1 when missing; sizes are drawn for a card 360 wide and grow with the card), and
// `r` how far it was turned, in degrees (0 when missing). `y`, from before: the middle as a fraction of the card's height.
export interface StatusPlace {
  x: number;
  dy?: number;
  y?: number;
  s?: number;
  r?: number;
  // The words' box, when its sides were pulled: its width and height as shares of the card's text area (textBox).
  bw?: number;
  bh?: number;
}

// A sticker on an update that people can answer, placed by the poster.
// A question's answers come to the poster as private replies in their chats; a poll's votes are sealed to the poster alone.
export type StatusSticker =
  | ({ kind: "question"; prompt: string } & StatusPlace)
  // `pub` is the poll's own public key (P-256, base64url): votes are sealed to it, and only the poster's devices have its pair.
  | ({ kind: "poll"; question: string; options: string[]; pub: string } & StatusPlace);

// What else the poster put on a text update, each where they put it: an emoji, or a person's name tag (a mention, which sends
// them a note as a mention in the words does).
// Put on an update where the poster put it: an emoji, a name tag, or (on a video) words of their own, written as on a photo
// (components/parley/text-look.tsx): their colour, look (plain, on a box, outlined) and face, their letters' size on a card
// 360 wide, and the widest a line gets, in letters' sizes.
export type StatusDecor =
  | ({ kind: "emoji"; e: string } & StatusPlace)
  | ({ kind: "mention"; id: Id; name: string } & StatusPlace)
  // A sticker from the packs (or Plus's sets), by its id: drawn from /stickers/still/<id>.webp.
  | ({ kind: "sticker"; id: string } & StatusPlace)
  | ({ kind: "text"; text: string; color: string; look?: "plain" | "box" | "outline"; font?: string; size: number; wrap: number } & StatusPlace);

export interface StatusMeta {
  w?: number;
  h?: number;
  caption?: string;
  // A tiny JPEG as a data: URL, made when the update is shared. Replies quote it.
  thumb?: string;
  // Videos: the still frame (a /media/ path) and the length in seconds.
  poster?: string;
  duration?: number;
  // Text updates: the face the words are set in (STATUS_FONTS in lib/look.ts). Missing means the default.
  font?: string;
  // Voice updates: the loudness along the clip, as bars from 0 to 1 (its length is `duration`).
  wave?: number[];
  // A photo made of several photos laid out together in the browser (lib/collage.ts): how many, and the layout.
  collage?: { n: number; layout: string };
  // People named with @ in the words or caption. Each is sent a note in their chat with the poster when it is shared.
  mentions?: StatusMention[];
  // Shared again from someone else's update that mentioned this person: whose it was.
  reshare?: { id: Id; name: string };
  // A question or a poll that people can answer.
  sticker?: StatusSticker;
  // The card for the first link in a text update, made when it is shared and sealed with it.
  preview?: LinkPreview;
  // Music from the poster's own files (components/parley/status-music.tsx): the /media/ path of the stretch that plays, where it
  // starts in that file, how long it plays, and the song's name. Sealed with the update.
  // On a text update, `at` is where its record sits on the card (StatusPlace); without one only the top bar names the song.
  // A voice note put on a text update as a sticker goes the same way, with `voice` set and its waveform in `wave`.
  music?: { src: string; title: string; start: number; dur: number; at?: StatusPlace; voice?: boolean; wave?: number[]; art?: string };
  // On the wire only, for a sealed update: the /media/ path of its music's file (the rest of the music is sealed), so the
  // server keeps the file with the update and lets it go when the update goes (lib/server/statuses.ts).
  musicSrc?: string;
  // Emoji and name tags placed on a text update.
  decor?: StatusDecor[];
  // Where a text update's words were put, when they were moved, resized or turned from the middle of the card.
  words?: StatusPlace;
  // The colour the poster gave a text update's words (lib/look.ts, isStatusInk). Without it they're white, or dark on a light
  // background.
  ink?: string;
  // A poll sticker's private key, while the poster's browser shares the update. It goes only to the poster's own devices (in
  // their envelope of the update's key, lib/e2e/flow.ts), never in the update's content.
  pollKey?: string;
  // Photos and videos: the /media/ path of the file. Sent with an encrypted update so the server can keep and check it; the copies
  // people see carry it inside the sealed content instead.
  src?: string;
  // Set on an encrypted update this browser can't open yet (it has no key for it).
  undecryptable?: boolean;
}

export interface CallLog {
  id: Id;
  // The other person. For a group call this is the group's chat id, and chatId is set.
  // For a call link it is the person who made the link, and link is set.
  userId: Id;
  chatId?: Id;
  media: CallMedia;
  direction: "in" | "out";
  result: CallResult;
  at: number;
  duration: number;
  link?: CallLinkInfo;
  // A group's voice chat (no one was rung): how many people joined it. `duration` is how long it went on.
  voiceChat?: { joined: number };
}

// A call link as it shows in the call log, for the person who made it and for everyone who opened it.
// One entry per link per person; it is updated after each call through the link. The link itself
// (its token) is never in here: the server keeps only a hash of it.
export interface CallLinkInfo {
  // The link's own room id. Not secret: the room still refuses anyone who hasn't opened the link.
  id: Id;
  creatorId: Id;
  expiresAt: number;
  // When the person who made it revoked it.
  endedAt?: number;
  // "Require approval to join" is on: people who open it wait until its maker lets them in.
  approval?: boolean;
  // A link made for a call at a set time: when it starts.
  startsAt?: number;
}

export interface ScheduledCall {
  id: Id;
  userId: Id;
  media: CallMedia;
  at: number;
  // When it ends, if it was given an end (after `at`, within a day of it).
  until?: number;
  // The note, as this browser shows it. A sealed note (noteCipher) has "" here on the server, and the browser opens it.
  note: string;
  // The note sealed to the two people's devices, as a message is (lib/e2e/flow.ts), and who sealed it. Missing for no note,
  // and for a note from before notes were sealed, which stays plain.
  noteCipher?: string;
  noteFrom?: Id;
}

// A reminder to call someone back, set on a call they missed (its bubble in the chat, or the Calls tab): at `at` Parley
// says "Call Ben back", in the app or as an alert.
export interface CallReminder {
  id: Id;
  // The call it was set on (CallLog.id).
  callId: Id;
  userId: Id;
  media: CallMedia;
  at: number;
}

// A reminder of the person's own: a message to come back to, or an event about to start. The server keeps when it is due and
// an opaque id; what it is about (the chat, the message, the alert's words) is sealed under the account's vault key, which only
// the person's own devices hold (components/parley/reminders.tsx). At its time the scheduler sends the sealed alert, and the
// service worker opens it on the device.
export interface Reminder {
  id: Id;
  at: number;
  cipher: string;
}

export interface Community {
  id: Id;
  name: string;
  description: string;
  hue: number;
  announcementChatId: Id;
  joined: boolean;
  // A sealed community: its name and description under the community's key, which is its announcement channel's group key
  // (lib/e2e/group.ts). The server keeps "" for the plain ones, and the browser fills them in. Missing for a community listed in
  // Discover, whose name is plain so that anyone can find it.
  nameCipher?: string;
  descriptionCipher?: string;
  // This person is one of its admins (an admin of its announcements): they edit it and add or remove its groups.
  admin?: boolean;
}

// One focus time (lib/focus.ts): a folder, the days it begins on (0 is Sunday), and from when to when in minutes after midnight.
export interface FocusTime {
  id: Id;
  folderId: Id;
  days: number[];
  from: number;
  to: number;
  off?: boolean;
}

export interface Settings {
  theme: ThemeMode;
  // At night, true black instead of the warm dark grey (for OLED screens, which then light fewer pixels).
  darkBlack?: boolean;
  // When a scheduled theme is dark: from and to, in minutes after midnight on the device's clock.
  darkHours?: { from: number; to: number };
  // The language of menus and labels (lib/i18n/languages.ts). Messages are never translated.
  language: Lang;
  wallpaperDefault: string;
  // The bubble style for chats without their own (lib/bubbles.ts).
  bubbleDefault: string;
  // Parley Plus's app colours (lib/billing-rules.ts): "ink" is the default. Anything else needs Plus to choose.
  plusTheme: string;
  // Parley's icon (lib/billing-rules.ts): on the browser tab, alerts and the home screen. "default" is the Parley mark.
  // Anything else needs Plus to choose.
  appIcon: string;
  // How a chat's header looks (lib/billing-rules.ts, ChatStyle): "classic", or "portrait", which needs Plus to choose.
  chatStyle: string;
  // The photos the person uploaded as chat themes, as wallpaper ids (photo:<media id>), in the order added.
  wallpaperPhotos: string[];
  lastSeen: Visibility;
  photoVisibility: Visibility;
  aboutVisibility: Visibility;
  readReceipts: boolean;
  typingIndicator: boolean;
  enterToSend: boolean;
  // Undo for a few seconds after sending (lib/message-policy.ts UNDO_SHOWN_MS). Off when false; missing means on.
  undoSend?: boolean;
  // Someone who has this account's phone number can find it by that number (contacts, search). Off unless turned on: the
  // number is proved at sign-up and otherwise kept hidden (lib/server/phone-proof.ts).
  findByNumber?: boolean;
  // One of TEXT_STEPS (lib/text-scale.ts).
  textScale: number;
  // How round message bubbles are (Appearance, Message corners), in points: BUBBLE_CORNERS_MIN to _MAX. Missing is the
  // bubble's own (22).
  bubbleCorners?: number;
  // Telegram's message styles (Appearance): "bubbles", or "plain", messages in drawn without a bubble. Missing is bubbles.
  messageStyle?: MessageStyle;
  // The size of the words in messages, in pixels (Appearance, Message text size); unset is the app's own 15.
  messageSize?: number;
  // The status picked on the person's own photo: "" (or missing) is available.
  mode?: PresenceMode | "";
  // People whose messages make no sound and no alert for this account (muted from their profile), a mention by name aside.
  quietPeople?: Id[];
  // In groups, alert only for a mention of this person or a reply to one of their messages (Settings → Notifications).
  groupsMentionsOnly?: boolean;
  // Focus times (lib/focus.ts, Parley Plus): the hours when one folder is the only one that can alert, the time zone they are in,
  // and until when the running ones were ended by hand.
  focusTimes?: FocusTime[];
  focusZone?: string;
  focusPaused?: number;
  // The six reactions over a held message (Parley Plus). Missing: the app's own.
  reactionPicks?: string[];
  // Each chat's folders named on its row in the list (Parley Plus). Missing: off.
  folderTags?: boolean;
  reduceMotion: boolean;
  highContrast: boolean;
  notifications: {
    messages: boolean;
    groups: boolean;
    calls: boolean;
    previews: boolean;
    // The person has set "Show previews" themselves. Until then it follows the default (lib/defaults.ts), which went from
    // off to on: an "off" saved before that was the old default, not anyone's choice.
    previewsChosen?: boolean;
    sounds: boolean;
    // Short sounds for the app's own moments (taps, sheets, sending, recording, errors). Needs `sounds` on too.
    appSounds: boolean;
    // An alert when someone reacts to a message of mine. Separate from messages, so reactions can stay quiet.
    reactions: boolean;
    // Reminders the person set on a message or a call (and the alert for a scheduled call). Off, none of them alert.
    reminders: boolean;
    // Alerts when someone mentions you in their status update. Off, those mentions still show in the chat, but stay quiet.
    status: boolean;
    // A sound when you send a message, with the chat's own tone (Settings → Notifications). Off: sending is silent.
    outgoingSound: boolean;
  };
  listFilter: "all" | "unread" | "unanswered" | "favorites" | "groups" | "personal";
  // The sound an incoming message plays while Parley is open, when Sounds is on.
  tone: ToneName;
  // The ring of an incoming call while Parley is open (lib/ringtones.ts): "classic", or one of Plus's.
  ringtone: string;
  // New chats start with this disappearing-messages timer. Each chat can still change its own.
  defaultDisappearing: Disappearing;
  // How long call logs are kept, on the timers that messages use. Off keeps them until they're deleted.
  callLogKeep: Disappearing;
  // Photos go up as they were taken, not reduced to 1280 pixels (2560 in HD). Documents always go up as they are.
  fullQualityPhotos: boolean;
  // On: an archived chat stays archived when a message arrives. Off: it comes back to Chats.
  keepArchived: boolean;
  // On: the Updates row shows in the chat list. Off: it is hidden, and the Updates screen goes back to Chats.
  showUpdates: boolean;
  // On (or not set): your own updates are kept in the status archive, sealed for your devices (lib/status-archive.ts). Off:
  // nothing new is kept; what is kept stays until it is deleted.
  statusArchive?: boolean;
  // When photos, voice messages, videos and documents from other people load by themselves, per kind and network.
  mediaAutoDownload: MediaAutoDownload;
  // The kinds that load by themselves while the phone is roaming (a third list, beside mobile data and Wi-Fi). None by
  // default: roaming data is the dearest there is. Only the Android app can tell roaming apart (lib/native/network.ts).
  mediaRoaming: AutoMediaKind[];
  // On: media from people who aren't your contacts (a message request, someone you only share this group with) waits for a
  // tap whatever the lists say (lib/auto-download.ts, loadsByItself). Strict mode keeps it on.
  mediaStrangersTap: boolean;
  // Settings → Your data → Remove old media from this device. Each device applies it to its own copies (lib/media-cleanup.ts).
  mediaCleanup: MediaCleanup;
  // The quality photos and videos start at when they are sent (Settings → Your data → Media upload quality).
  mediaQuality: MediaQuality;
  // On: calls send a smaller picture and sound, so they use less data. Off: the browser picks the rate, as usual.
  lessDataCalls: boolean;
  // On: links you send get a preview card (the server fetches the page), and cards show in your chats.
  // Off: nothing is fetched for links you send, and no cards show.
  linkPreviews: boolean;
  // On: a voice message made in Chrome or Edge gets a written version, made by the browser's speech service (which gets the
  // audio). Off: voice messages go without one.
  voiceTranscripts: boolean;
  // Show the Locked chats row at the top of Chats. Off: open them from Settings → Chats.
  lockedChatsInList: boolean;
  // Who sees your status updates, and the people picked for "except" and "only". Both lists are kept,
  // so switching between the choices doesn't lose either. Applied by the server (lib/server/statuses.ts).
  statusAudience: StatusAudience;
  // People who never see this person online, their last seen, or that they are typing (Settings → Privacy). Missing: no one.
  hiddenFrom?: Id[];
  // Counts how many people opened the profile photo, never who (lib/server/photo-views.ts). Off unless turned on.
  photoViews?: boolean;
  // Automatic power saving turns on below this charge, in percent (20 unless changed), and what stays on while it saves.
  powerSavingAt?: number;
  powerKeep?: PowerPart[];
  // What pulling a message the other way from a reply does (Settings → Chats). Missing: forward.
  quickSwipe?: QuickSwipe;
  statusExcept: Id[];
  statusOnly: Id[];
  // Close friends: the people a close friends update goes to, whatever statusAudience says. Each update is shared either
  // with the choice above or with these people, picked in the composer as it is shared (Status.audience).
  statusClose: Id[];
  // Who can add you to a group. Anyone else is refused by the server, by name, when they try.
  groupsAdd: Visibility;
  // Who can open a new one-to-one chat with you. Someone who may not is refused when they try, by name. A chat you
  // already share with them stays open.
  messagesFrom: Visibility;
  // On: calls from people who aren't your contacts don't ring, and show in Calls as missed.
  silenceUnknownCalls: boolean;
  // On: this person's one-to-one calls (and mesh group calls) go through the server's relay (TURN), so the other person
  // never learns their IP address, as WhatsApp's "Protect IP address in calls". Calls through the media server always do.
  protectCallIp?: boolean;
  // Settings → Privacy → Calls → Call filtering: "never", "ask" (unknown callers say why first) or "silence". Unset
  // follows silenceUnknownCalls, as accounts from before the choice had it.
  callScreening?: "never" | "ask" | "silence";
  // Settings → Privacy → Allow camera effects: filters and backgrounds in video calls. On unless turned off.
  allowCameraEffects?: boolean;
  // Settings → Appearance → Haptics: taps you can feel (lib/haptics.ts). On unless turned off. Reduce motion leaves it as it is.
  haptics?: boolean;
  // Settings → Appearance → Picture mode: the chat list as big faces, three across, with first names under them, for anyone
  // who finds rows of names and lines hard to read. Off unless turned on.
  pictureList?: boolean;
  // Settings → Storage and data → Power saving: stickers show their still, video messages don't loop, motion is turned
  // down and surfaces are solid instead of blurred glass. "auto" turns it on while the battery is below 20% and not
  // charging, where the browser says (components/parley/power.tsx).
  powerSaving: PowerSaving;
  // Settings → Account → Security notifications: an alert on the person's other devices when the account signs in on a new one
  // (lib/server/sign-in-alert.ts), and a line in a chat when the other person's safety number changes.
  securityAlerts: boolean;
  // Settings → Account → Security → Hold messages on a new safety number: when a contact you verified has a new safety number,
  // messages to them wait in that chat until you check it again or choose Send anyway (lib/e2e/key-notices.ts). Strict mode
  // turns it on.
  verifiedHold?: boolean;
  // Settings → Safety → Warn me about scam chats: the band over a chat that looks like a scam, copies a contact's name, or comes
  // from a contact whose safety number just changed and asks for money (scam-warning.tsx). Missing means on.
  scamShield?: boolean;
  // Settings → Safety → Ask before sending card numbers, codes and passwords (send-guard.tsx). Missing means on.
  sendGuard?: boolean;
  // Settings → Privacy → Strict mode (lib/strict-mode.ts), and what the settings it changes were before it was turned on.
  strictMode?: boolean;
  strictBefore?: import("./strict-mode").StrictBefore;
  // Settings → Business tools → Quick replies: the business's saved replies, picked by typing "/" in the message box
  // (lib/business.ts, quickMatches). Missing or empty for anyone without any.
  quickReplies?: QuickReply[];
  // The quick replies sealed for the person's own devices (lib/e2e/own.ts): the server keeps this and no quickReplies.
  quickRepliesCipher?: string;
  // What the person keeps about the people they know (lib/contact-cards.ts): a name of their own for them, a number, an email,
  // an address, a note. Opened on their own devices from contactsCipher; the server keeps the sealed copy only.
  contactCards?: import("./contact-cards").ContactCards;
  contactsCipher?: string;
}

export type PowerSaving = "off" | "on" | "auto";
// What power saving turns down: movement in the app, see-through glass, and stickers and clips that play by themselves.
export type PowerPart = "motion" | "glass" | "loops";

// A chat folder: a name and the chats in it. Only the person who made it sees it.
export interface ChatFolder {
  id: Id;
  // The folder's name as this device shows it. The server keeps "" here and the sealed name in nameCipher (lib/e2e/own.ts).
  name: string;
  nameCipher?: string;
  chatIds: Id[];
  // Chats a folder takes in by itself, and leaves out, besides the ones picked for it (lib/folders.ts, inFolder).
  rules?: FolderRules;
  // Parley Plus ("Upgrade your lists", as WhatsApp Plus has): a theme, an alert tone and a ringtone for every chat in the list,
  // chats added later too. A chat's own choice still wins (lib/folders.ts, listSetting). Missing: the app's.
  wallpaper?: string;
  tone?: ToneName | "silent";
  ringtone?: string;
}

export interface FolderRules {
  groups?: boolean;
  direct?: boolean;
  unread?: boolean;
  excludeMuted?: boolean;
  excludeRead?: boolean;
}

export interface State {
  version: 1;
  me: User;
  users: Record<Id, User>;
  chats: Chat[];
  // Messages by chat id. A broadcast list's own thread is kept here too, under the list's id.
  messages: Record<Id, Message[]>;
  broadcasts: BroadcastList[];
  statuses: Status[];
  // People whose status updates you've muted. They move to Muted updates at the bottom of Updates.
  mutedUpdates: Id[];
  calls: CallLog[];
  // The most people in one group call or call-link room (PARLEY_CALL_MAX). Set when the state is sent to a browser.
  callMax?: number;
  // Whether the server has a relay (TURN) for calls, which "Protect IP address in calls" needs.
  callRelay?: boolean;
  // Whether Parley Plus is set up on this server (lib/server/billing.ts). Set when the state is sent to a browser.
  plusOn?: boolean;
  // This account's Plus as the server last said: whether it has it, monthly or for good, and until when. Set when the state
  // is sent to a browser, so Settings and the Plus page show it at once (plus.tsx asks again when the page opens).
  plus?: { plus: boolean; interval?: "monthly" | "once"; status?: string; endsAt?: number; cancelAtEnd?: boolean };
  // Whether group messages are sealed once with the sender's group session (lib/e2e/sender-keys.ts) rather than per device.
  // Set when the state is sent to a browser (PARLEY_SENDER_KEYS).
  senderKeys?: boolean;
  // Whether the Android app puts calls in the phone's own call system (ParleyTelecom.java). On unless the server sets
  // PARLEY_ANDROID_TELECOM=0. Set when the state is sent to a browser.
  androidTelecom?: boolean;
  // Where this copy's messages stand for delta sync ("<epoch>.<rev>", lib/sync.ts). Set when a full state is sent to a
  // browser; the browser keeps it with its copy on the device and moves it on as changes arrive.
  cursor?: string;
  scheduled: ScheduledCall[];
  callbacks: CallReminder[];
  // Reminders about messages and events (Reminder). Missing on copies saved before them.
  reminders?: Reminder[];
  shortcuts: Id[];
  folders: ChatFolder[];
  // A business's labels on its chats (New customer, Paid…), kept and checked as folders are. Missing on copies saved before them.
  labels?: ChatLabel[];
  communities: Community[];
  // Favourites, in the person's own order: people (their user id, which also stands for your one-to-one chat with them) and
  // groups (the chat's id). The Calls tab shows the people; the Favourites filter in Chats shows the chats.
  favorites: Id[];
  blocked: Id[];
  // People taken off this person's contacts (Chat info → Delete contact): a chat you share no longer makes them a contact,
  // so they see only what you show everyone, and they leave New chat's list. Missing on copies saved before it.
  removedContacts?: Id[];
  reports: { chatId: Id; at: number }[];
  settings: Settings;
  // First-run setup. A new account starts "pending" and turns "done" once the setup is finished or skipped.
  // Accounts made before the setup existed have no value, and never see it.
  onboarding?: "pending" | "done";
  // Meet people: languages, interests, area and visibility. Kept in the database and copied in on every load.
  meet: MeetProfile;
  // Family supervision (lib/family.ts): this account's link as a parent or a teen, or null for none. Kept in the database
  // and copied in on every load, and sent again whenever it changes.
  family?: import("./family").FamilyView | null;
}
