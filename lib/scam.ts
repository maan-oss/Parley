// Warning signs in messages from someone who isn't in your contacts. These are plain rules, not a model: they look for
// the patterns scams usually use (a link, a prize, a deadline, a request for a code or money, a claim to be a bank or the
// government). They run in the browser, on text the browser has already read, so nothing is sent anywhere. A warning is
// a prompt to be careful. It is not a verdict, and a message can be a scam without matching any rule.
//
// No imports: this file is also run on its own by the tests (e2e/scam-signals.mjs).

export type ScamSignal =
  | "link"
  | "shortLink"
  | "app"
  | "urgency"
  | "money"
  | "codes"
  | "prize"
  | "official"
  | "secrecy"
  | "moneyRequest"
  | "newNumber"
  | "job"
  | "investment";

// Each signal counts once however many messages show it, so one repeated word can't warn on its own. Codes weigh more
// than anything else: no bank, company or government office asks for a one-time code in a chat.
const RULES: ReadonlyArray<{ signal: ScamSignal; weight: number; patterns: readonly RegExp[] }> = [
  { signal: "link", weight: 1, patterns: [/\bhttps?:\/\/\S+/i, /\bwww\.\S+/i] },
  // A link that hides where it goes: a shortener, an address that's only numbers, a look-alike address spelled in other
  // alphabets (xn--), or an address dressed up as a check ("sbi-kyc-update", "secure-login", "claim-reward").
  {
    signal: "shortLink",
    weight: 2,
    patterns: [
      /\b(?:bit\.ly|tinyurl\.com|t\.co|goo\.gl|rb\.gy|cutt\.ly|is\.gd|shorturl\.at|ow\.ly|tiny\.cc|t\.ly|s\.id|v\.gd|shorturl\.gg)\//i,
      /\bhttps?:\/\/\d{1,3}(?:\.\d{1,3}){3}\b/i,
      /\bxn--[a-z0-9-]+\./i,
      /\b(?:https?:\/\/|www\.)[^\s/]*\b(?:kyc|verify|verification|update|secure|login|signin|refund|reward|claim|bonus|unlock|reactivate)\b[^\s/]*\.[a-z]{2,}/i,
    ],
  },
  // An app to install from a message is one of the most common ways a stranger gets onto a phone, so it weighs more.
  // A remote-control app (AnyDesk, TeamViewer and the like) hands over the whole phone or computer.
  // Asking to see your screen does the same: whoever watches it reads every code that arrives.
  {
    signal: "app",
    weight: 3,
    patterns: [
      /\.apk\b/i,
      /\b(?:install|download) (?:this|the|our) app\b/i,
      /\b(?:anydesk|teamviewer|quicksupport|rustdesk|airdroid|ultraviewer)\b/i,
      /\b(?:share|show me) (?:your|the) (?:phone )?screen\b/i,
      /\bscreen[- ]?shar(?:e|ing)\b/i,
    ],
  },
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
      /નવો નંબર/,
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
      /પૈસા (?:મોકલો|મોકલજો)/,
    ],
  },
  {
    signal: "codes",
    weight: 4,
    patterns: [
      /\botp\b/i,
      // Spelled out to slip past a filter: "O T P", "O.T.P", "0TP".
      /\b[o0][\s.\-]{0,2}t[\s.\-]{0,2}p\b/i,
      /one[- ]time (?:password|code|pin)/i,
      /verification code/i,
      /\b(?:your|share|send|tell me your) (?:pin|password|cvv|mpin)\b/i,
      /\b(?:6|six|4|four)[- ]digit code\b/i,
      /ओटीपी/,
      /ઓટીપી/,
    ],
  },
  {
    signal: "prize",
    weight: 2,
    patterns: [
      /\byou(?:'ve| have)? (?:won|been selected)\b/i,
      /\b(?:lottery|lucky draw|prize|cashback reward)\b/i,
      /इनाम|लॉटरी/,
      /ઇનામ|લોટરી/,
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
  // The "task job": easy money for liking videos, rating hotels or a few minutes a day, which ends in paying to "unlock"
  // your earnings. A stranger who opens with a job offer is almost always this, so it warns by itself.
  {
    signal: "job",
    weight: 4,
    patterns: [
      /\b(?:part[- ]time|work[- ]from[- ]home|home[- ]based|online) (?:job|work|opportunity|income)\b/i,
      /\b(?:earn|make|income of|salary of)\s+(?:₹|rs\.?\s?|inr\s?|\$|usd\s?)?\d[\d,]*k?\+?\s*(?:-\s*\d[\d,]*k?\s*)?(?:daily|per day|a day|\/day|per hour|an hour|every day|per task|from home)\b/i,
      /\b(?:like|subscribe to|follow|rate|review) (?:youtube |instagram |google )?(?:videos?|channels?|posts?|hotels?|products?|restaurants?) (?:and|to) (?:earn|get paid|make money)\b/i,
      /\b(?:prepaid|merchant|daily) tasks?\b/i,
      /\btelegram (?:group|channel) (?:for|to) (?:earn|tasks?|work)\b/i,
    ],
  },
  // The investment pitch: certain profit, money doubled, a tips group to join.
  {
    signal: "investment",
    weight: 3,
    patterns: [
      /\bguaranteed (?:returns?|profits?|income|earnings)\b/i,
      /\bdouble your (?:money|investment|amount)\b/i,
      /\b\d{1,3}\s?% (?:daily|weekly|monthly|per day|per week|per month)\b/i,
      /\b(?:trading|stock|share market|crypto|forex|ipo) (?:tips|signals|group|mentor|expert)\b/i,
      /\b(?:risk[- ]free|zero[- ]risk) (?:investment|trading|returns?|profits?)\b/i,
    ],
  },
  // Asking for what moves money out of your account: "you've received money, enter your PIN to accept it", a QR code to
  // scan "to receive", your UPI ID or card details for a "refund". Receiving money never needs your PIN. It warns by itself.
  {
    signal: "moneyRequest",
    weight: 4,
    patterns: [
      /\benter (?:your |the )?(?:upi )?(?:pin|mpin) to (?:receive|accept|get|claim)\b/i,
      /\bscan (?:this|the) (?:qr(?: code)?|code) to (?:receive|get|claim|accept)\b/i,
      /\b(?:send|share|give) (?:me )?your (?:upi id|upi pin|bank details|account number|card (?:number|details)|debit card|credit card)\b/i,
    ],
  },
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

// The signs that matter even after you've answered: a scam often opens with "Hi" or "Is this Priya?", waits for a reply,
// and only then asks for the code, the money or the app.
const AFTER_REPLY: readonly ScamSignal[] = ["codes", "app", "moneyRequest", "newNumber"];

// Whether a chat with someone outside your contacts should show the warning. The chat has to be one that they started,
// with none of the signs of someone you know (a shared group is checked by the caller). Before you've written back, any
// of the signs above can add up to a warning; after, it takes one of the signs in AFTER_REPLY among them. Deleted messages
// don't count, and only text is read.
export function strangerWarning(input: {
  myId: string;
  senderId: string;
  messages: readonly { senderId: string; kind: string; body: string; deleted: boolean }[];
}): boolean {
  const live = input.messages.filter((m) => !m.deleted);
  const replied = live.some((m) => m.senderId === input.myId);
  const theirs = live.filter((m) => m.senderId === input.senderId);
  const signals = scamSignals(theirs.filter((m) => m.kind === "text").map((m) => m.body));
  if (replied && !signals.some((x) => AFTER_REPLY.includes(x))) return false;
  return scamScore(signals) >= WARNING_SCORE;
}
