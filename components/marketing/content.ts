// Everything the marketing page says, in one place. Each claim here is something the app does today; the
// README is the reference. Where a feature has a limit, the limit is written next to it.

export const SIGN_IN_HREF = "/welcome";

// Section links work on the landing page as "#features". On the other pages they go back to it as "/#features".
export function at(base: string, href: string) {
  return href.startsWith("#") ? `${base}${href}` : href;
}

// Numbers the app really has, each one from the feature text below.
export const STATS = [
  { value: "16", label: "people in one group call, by default" },
  { value: "100", label: "photos in one album" },
  { value: "100 MB", label: "for a video, sent in parts" },
  { value: "60 h", label: "to delete a message for everyone" },
  { value: "5", label: "languages, one of them written right to left" },
];

// The topic of each question in FAQ, in the same order.
export const FAQ_TOPICS = ["Privacy", "Privacy", "Account", "Account", "Privacy", "People", "Language"] as const;

interface MenuLink {
  href: string;
  label: string;
  note: string;
}

export interface MenuGroup {
  title: string;
  links: MenuLink[];
}

// The Features menu. Each group is one part of the app.
export const FEATURE_MENU: MenuGroup[] = [
  {
    title: "Talk",
    links: [
      { href: "/features#talk", label: "Chats and groups", note: "Direct chats, groups with admins, communities and broadcast lists." },
      { href: "/features#talk", label: "Folders and pins", note: "Chat folders, up to three pinned messages per chat, and starred messages." },
      { href: "/features#talk", label: "Message tools", note: "Edits, reactions, mentions, scheduled messages and text marks." },
    ],
  },
  {
    title: "Call",
    links: [
      { href: "/features#call", label: "Voice and video", note: "End-to-end encrypted calls with screen sharing, background blur and a filter for unknown callers." },
      { href: "/features#call", label: "Group calls", note: "Up to 16 people by default, voice chats that don't ring anyone, and call links guests can join." },
      { href: "/features#call", label: "Scheduled calls", note: "Book a time now and get a reminder five minutes before it starts." },
    ],
  },
  {
    title: "Share",
    links: [
      { href: "/features#share", label: "Photos and albums", note: "A photo editor, albums of up to 100 photos, and view-once media." },
      { href: "/features#share", label: "Video messages and voice notes", note: "Round video messages, voice notes, and videos up to 100 MB sent in parts." },
      { href: "/features#share", label: "Statuses", note: "24-hour updates in text, photo or video, with a list of who viewed them." },
    ],
  },
  {
    title: "Control",
    links: [
      { href: "/features#control", label: "Privacy controls", note: "Choose who sees your last seen, photo, about line and status updates." },
      { href: "/features#control", label: "Chat lock", note: "A PIN that opens your locked chats, and disappearing messages." },
      { href: "/features#control", label: "Your data", note: "Download your chats, media and settings as a ZIP at any time." },
    ],
  },
];

// The header's links. Features opens its menu and also goes to the features page; the rest are pages.
export const NAV_LINKS = [
  { href: "/features", label: "Features" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/privacy", label: "Privacy" },
  { href: "/faq", label: "Help" },
] as const;

// The smaller links in the menu on a phone, after the main ones.
export const NAV_MORE = [
  { href: "/get", label: "Get the app" },
  { href: "/languages", label: "Languages" },
  { href: "/contact", label: "Contact" },
] as const;

// The rotating end of the headline. The first is the one shown without motion. Each one fits on a single line on a
// wide screen, so the headline does not reserve a second line for the longest word.
export const HERO_ROTATE = ["your friends.", "your family.", "your crew.", "your team."] as const;

export const PROOF = [
  "Messages, files and calls end-to-end encrypted",
  "Passkeys and two-step sign-in",
  "Any modern browser, on a phone or a computer",
  "Installs to your home screen",
  "21 languages, Arabic and Urdu written right to left",
] as const;

export interface FeatureCard {
  id: string;
  title: string;
  body: string;
}

// The stacking cards. Each one has its own small picture in visuals.tsx, keyed by id.
export const FEATURE_CARDS: FeatureCard[] = [
  {
    id: "chats",
    title: "Chats that stay in order",
    body: "Direct chats, groups and communities, with folders, pins and starred messages. Edit a text for 15 minutes after it's sent, and delete it for everyone for 60 hours.",
  },
  {
    id: "groups",
    title: "Groups with real admins",
    body: "Admins decide who can edit the group, send and add people. Mention anyone with @, plan with events that take Going or Can't go, and approve people before they join.",
  },
  {
    id: "calls",
    title: "Calls that ring the right people",
    body: "Voice and video, end-to-end encrypted, with screen sharing and background blur. Group calls hold 16 people by default, a call link lets a guest join without an account, and callers who aren't in your contacts can be silenced or asked why they're calling.",
  },
  {
    id: "media",
    title: "Photos, video and video messages",
    body: "A photo editor with crop, rotate and a caption. Albums of up to 100 photos, videos up to 100 MB, and round video messages recorded in the chat. A view-once photo or video opens once, then reads Opened.",
  },
  {
    id: "status",
    title: "Updates that last a day",
    body: "Statuses in text, photo or video that stay up for 24 hours. Choose who sees each one, and see who viewed it and what they reacted with.",
  },
  {
    id: "privacy",
    title: "Privacy you set in one place",
    body: "Last seen, your photo, your about line, who can add you to groups and who sees your statuses. Lock the chats you want behind a PIN.",
  },
];

export interface DetailTile {
  title: string;
  body: string;
}

export const DETAIL_TILES: DetailTile[] = [
  { title: "Schedule a message", body: "Pick a day and a time up to a year ahead. It's sealed on your device before it leaves." },
  { title: "Share where you are", body: "Send your location once, or share it live for 15 minutes, an hour or eight hours." },
  { title: "Translate on request", body: "Translate one message, or turn translation on for a chat. Translations are machine-assisted." },
  { title: "Keep unsent text", body: "A text that hasn't reached the server waits on your device, even across a reload, and sends when you're back online." },
  { title: "Keep your own copy", body: "Download your chats, media and settings as one ZIP. Encrypted text comes without its words, since the server can't read it." },
  { title: "Use the keyboard", body: "Ctrl+K searches chats and messages, Ctrl+Alt+N starts a new chat, and Ctrl+B, Ctrl+I, Ctrl+Shift+X and Ctrl+Shift+M mark up the words you select." },
];

export const PRIVACY_ENCRYPTED = [
  "The words of every text and caption, sealed separately for every device in the chat, your own included",
  "The bytes of photos, videos, voice notes and documents, and the key that opens them",
  "Calls: a one-to-one call goes straight between the two devices, and each frame of a group call is encrypted before it leaves",
  "Group names, descriptions, photos and member tags, community names, polls, events, reactions, live location and status updates",
  "Your about line and profile photos, drafts, reminders, notes on scheduled calls, quick replies, and the names of your folders, labels and broadcast lists",
];

// What the server keeps readable, each for a reason it needs.
export const PRIVACY_NOT_YET = [
  "Your name and username, so people can find you by them",
  "Who is in each chat, which messages are pinned or starred, and your call history, so they can be delivered and kept in step across your devices",
  "Channels and business profiles, which are public",
];

export const PRIVACY_SERVER_KNOWS = "The server delivers your messages, so it knows who is in each chat, when messages are sent and how large each file is. It never receives the words of a text, or a photo’s bytes. Your phone number, your two-step verification secret and the addresses your devices sign in from are kept sealed under the server’s own key, so a copy of its database doesn’t show them.";

export const PRIVACY_CONTROLS = [
  { label: "Last seen and online", detail: "Everyone, My contacts or Nobody." },
  { label: "Profile photo and about", detail: "Each one follows the same three choices, and the server enforces them." },
  { label: "Who can add you to groups", detail: "Everyone, My contacts or Nobody. Anyone the server refuses is named, and everyone else is added." },
  { label: "Who sees your statuses", detail: "My contacts, My contacts except people you pick, or only the people you pick." },
  { label: "Calls from unknown people", detail: "Let them ring, ask them to say who they are and why they're calling first, or silence them." },
  { label: "App lock", detail: "Your face or a PIN opens Parley. Face unlock checks your face on your device; no picture of it is kept, and nothing of it is sent." },
  { label: "Advanced chat privacy", detail: "Turns off forwarding, export and saving media in one chat. It's a guard for people who use Parley as it ships." },
];

export interface PlatformCard {
  title: string;
  body: string;
}

export const PLATFORMS: PlatformCard[] = [
  {
    title: "In any browser",
    body: "Chrome, Edge, Firefox, Safari and Android browsers all work. Nothing to install to start.",
  },
  {
    title: "On your home screen",
    body: "Add it from the browser menu. On iPhone, use Safari's Share menu and Add to Home Screen. iPhone alerts need iOS 16.4 or later.",
  },
  {
    title: "Android app",
    body: "The same app in its own window, built from this code. It isn't in a store yet.",
  },
];

export const ALERTS_NOTE = "Alerts when Parley is closed work in Chrome, Edge, Firefox and Android browsers, and on iPhone once it's added to the Home Screen.";

export interface Faq {
  q: string;
  a: string;
}

export const FAQ: Faq[] = [
  {
    q: "Are calls end-to-end encrypted?",
    a: "Yes. A one-to-one call goes straight between the two devices, encrypted by WebRTC, with its setup sealed end to end. In a group call each audio and video frame is encrypted in the browser before it leaves, so the media server passes on what it can't read.",
  },
  {
    q: "What can the server see?",
    a: "It delivers your messages, so it knows who is in each chat, when messages are sent and how large each file is. It can't read the words of a text or caption, or a photo's bytes.",
  },
  {
    q: "What if I forget my password?",
    a: "Use the recovery code shown when you made the account. Using it sets a new password and signs out every other device. Without the password and the code, the account can't be recovered.",
  },
  {
    q: "Can I take my data with me?",
    a: "Yes. Settings, then Account, then Download my data gives you a ZIP of your profile, chats, media and settings.",
  },
  {
    q: "Can people see that I'm online?",
    a: "You decide. Settings, then Privacy, sets last seen and online to Everyone, My contacts or Nobody. If you hide yours, you can't see anyone else's.",
  },
  {
    q: "How do people find me?",
    a: "By name or username. A phone number finds only the account with that exact number, and search never lists phone numbers. Meet people, if you turn it on, suggests people by language, interest and area.",
  },
  {
    q: "Which languages are there?",
    a: "Five: English, Hindi, Gujarati, French and Arabic. Arabic runs right to left, with the layout mirrored. The translations are machine-assisted, so check anything important.",
  },
];

export const FOOTER_COLUMNS = [
  {
    title: "Product",
    links: [
      { href: "/features", label: "Features" },
      { href: "/how-it-works", label: "How it works" },
      { href: "/languages", label: "Languages" },
      { href: "/get", label: "Get the app" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/faq", label: "Questions" },
      { href: "/privacy", label: "Privacy details" },
      { href: "/terms", label: "Terms" },
      { href: "/grievance", label: "Grievances" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: SIGN_IN_HREF, label: "Sign in" },
      { href: SIGN_IN_HREF, label: "Create an account" },
    ],
  },
] as const;

// What the site search can find: the sections, every feature link and every question.
export interface SearchEntry {
  href: string;
  label: string;
  group: string;
  keywords?: string;
}

export function searchEntries(): SearchEntry[] {
  const entries: SearchEntry[] = [
    { href: "#features", label: "Features", group: "Page" },
    { href: "#details", label: "Details people use every day", group: "Page" },
    { href: "#privacy", label: "Privacy and encryption", group: "Page" },
    { href: "#platforms", label: "Platforms and home screen", group: "Page" },
    { href: "#help", label: "Questions and answers", group: "Page" },
    { href: "#gallery", label: "Photos of groups and families", group: "Page" },
    { href: "/features", label: "Every part of Parley", group: "Page", keywords: "features chats calls photos privacy controls" },
    { href: "/how-it-works", label: "How a message travels", group: "Page", keywords: "encryption sealed server devices" },
    { href: "/get", label: "Get Parley on your devices", group: "Page", keywords: "iphone android computer home screen install" },
    { href: "/languages", label: "21 languages", group: "Page", keywords: "english hindi gujarati french arabic bengali marathi telugu tamil urdu spanish portuguese german italian indonesian russian turkish vietnamese chinese japanese korean translation" },
    { href: "/faq", label: "All questions, by topic", group: "Page" },
    { href: "/privacy", label: "Privacy details and cookies", group: "Page" },
    { href: "/contact", label: "Contact and help", group: "Page", keywords: "support report a bug feedback" },
  ];
  for (const menu of FEATURE_MENU) {
    for (const link of menu.links) entries.push({ href: link.href, label: link.label, group: menu.title, keywords: link.note });
  }
  for (const card of FEATURE_CARDS) entries.push({ href: "#features", label: card.title, group: "Features", keywords: card.body });
  for (const item of FAQ) entries.push({ href: "#help", label: item.q, group: "Questions", keywords: item.a });
  return entries;
}
