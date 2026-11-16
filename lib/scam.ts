// Warning signs in messages from someone who isn't in your contacts. These are plain rules, not a model: they look for
// the patterns scams usually use (a link, a prize, a deadline, a request for a code or money, a claim to be a bank or the
// government). They run in the browser, on text the browser has already read, so nothing is sent anywhere. A warning is
// a prompt to be careful. It is not a verdict, and a message can be a scam without matching any rule.
//
// No imports: this file is also run on its own by the tests (e2e/scam-signals.mjs).

export type ScamSignal = "link" | "shortLink" | "app" | "urgency" | "money" | "codes" | "prize" | "official" | "secrecy" | "moneyRequest" | "newNumber";

// Each signal counts once however many messages show it, so one repeated word can't warn on its own. Codes weigh more
// than anything else: no bank, company or government office asks for a one-time code in a chat.
const RULES: ReadonlyArray<{ signal: ScamSignal; weight: number; patterns: readonly RegExp[] }> = [
  { signal: "link", weight: 1, patterns: [/\bhttps?:\/\/\S+/i, /\bwww\.\S+/i] },
  { signal: "shortLink", weight: 2, patterns: [/\b(?:bit\.ly|tinyurl\.com|t\.co|goo\.gl|rb\.gy|cutt\.ly|is\.gd|shorturl\.at|ow\.ly|tiny\.cc)\//i] },
  // An app to install from a message is one of the most common ways a stranger gets onto a phone, so it weighs more.
  // A remote-control app (AnyDesk, TeamViewer and the like) hands over the whole phone or computer.
  { signal: "app", weight: 3, patterns: [/\.apk\b/i, /\b(?:install|download) (?:this|the|our) app\b/i, /\b(?:anydesk|teamviewer|quicksupport|rustdesk|airdroid|ultraviewer)\b/i] },
  // "Hi Mum, this is my new number": someone you know, on a number you don't, about to need money. It warns by itself.
  {
    signal: "newNumber",
    weight: 4,
    patterns: [
      /\b(?:this is|it'?s) my new (?:number|phone|mobile)\b/i,
      /\b(?:my )?new (?:number|phone number|mobile number)\b/i,
      /\b(?:lost|broke|dropped|smashed|damaged) my (?:phone|mobile)\b/i,
      /\bmy (?:phone|mobile) (?:is |got )?(?:broken|smashed|stolen|dead)\b/i,
      /^\s*hi+ (?:mum|mom|mam|mummy|mommy|dad|daddy|papa|mama|maa|amma)\b/i,
      /नया नंबर|मेरा नया नंबर/,
    ],
  },
  {
    signal: "urgency",
    weight: 2,
    patterns: [
      /\b(?:urgent(?:ly)?|immediately|right now)\b/i,
      /\bwithin \d+ hours?\b/i,
      /\blast (?:warning|chance)\b/i,
      /\b(?:will be|has been|being) (?:blocked|suspended|closed|deactivated|disconnected)\b/i,
    ],
  },
  {
    signal: "money",
    weight: 2,
    patterns: [
      /\b(?:send (?:me )?money|pay (?:now|the (?:fee|amount))|processing fee|advance (?:fee|payment)|upi|gpay|google pay|phonepe|paytm|bitcoin|crypto|gift cards?|western union)\b/i,
      /₹\s?\d/,
      /पैसे (?:भेजो|भेजें)/,
    ],
  },
  {
    signal: "codes",
    weight: 4,
    patterns: [
      /\botp\b/i,
      /one[- ]time (?:password|code|pin)/i,
      /verification code/i,
      /\b(?:your|share|send|tell me your) (?:pin|password|cvv|mpin)\b/i,
      /ओटीपी/,
    ],
  },
  {
    signal: "prize",
    weight: 2,
    patterns: [
      /\byou(?:'ve| have)? (?:won|been selected)\b/i,
      /\b(?:lottery|lucky draw|prize|cashback reward)\b/i,
      /इनाम|लॉटरी/,
    ],
  },
  {
    signal: "official",
    weight: 2,
    patterns: [/\b(?:bank|kyc|income tax|customs|courier|parcel|rbi|sebi|police|cyber cell|electricity board|aadhaar|pan card)\b/i],
  },
  {
    signal: "secrecy",
    weight: 2,
    patterns: [/\b(?:don'?t|do not) tell (?:anyone|anybody)\b/i, /\bkeep (?:this|it) (?:a )?secret\b/i],
  },
  // A UPI payment card from a stranger (Attach → Payment): asking to be paid, or offering to pay and asking for your UPI ID,
  // which is how "refund" and "you've received money, enter your PIN" scams start. It warns by itself. It is read from the
  // message's kind, not its words (strangerWarning), so it has no patterns.
  { signal: "moneyRequest", weight: 4, patterns: [] },
];

// The score at which a chat gets a warning. One code request (weight 4) warns by itself; a link with a prize and a
// shortened address does too; a link alone never does.
export const WARNING_SCORE = 4;

// How many of the other person's messages are read. The first few are where the approach happens.
const MESSAGES_READ = 20;

// The signals found in these texts (each at most once).
export function scamSignals(texts: readonly string[]): ScamSignal[] {
  const found = new Set<ScamSignal>();
  for (const text of texts.slice(0, MESSAGES_READ)) {
    for (const rule of RULES) {
      if (!found.has(rule.signal) && rule.patterns.some((p) => p.test(text))) found.add(rule.signal);
    }
  }
  return [...found];
}

export function scamScore(signals: readonly ScamSignal[]): number {
  return RULES.reduce((sum, rule) => (signals.includes(rule.signal) ? sum + rule.weight : sum), 0);
}

// Whether a stranger's warning is the "new number" kind (someone claiming to be family or a friend on a new number).
export function claimsNewNumber(texts: readonly string[]): boolean {
  return scamSignals(texts).includes("newNumber");
}

// Whether these texts from one person are worth a warning.
export function looksLikeScam(texts: readonly string[]): boolean {
  return scamScore(scamSignals(texts)) >= WARNING_SCORE;
}

// Whether a chat with someone outside your contacts should show the warning. The chat has to be one that they started:
// you haven't sent anything in it, and it has none of the signs of someone you know (a shared group is checked by the
// caller). Deleted messages don't count. Text is read for the signs above, and a payment card from them is a sign by itself.
export function strangerWarning(input: {
  myId: string;
  senderId: string;
  messages: readonly { senderId: string; kind: string; body: string; deleted: boolean }[];
}): boolean {
  const live = input.messages.filter((m) => !m.deleted);
  if (live.some((m) => m.senderId === input.myId)) return false;
  const theirs = live.filter((m) => m.senderId === input.senderId);
  const signals = scamSignals(theirs.filter((m) => m.kind === "text").map((m) => m.body));
  return scamScore(signals) >= WARNING_SCORE;
}
