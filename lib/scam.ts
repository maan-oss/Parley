// What a stranger's messages actually did that scams do. These are plain rules, not a model, and a warning comes only from
// something the person really wrote: asking for a code, a PIN or card details, money or a fee; an app to install or a screen
// to share; a link that hides where it goes; easy money for online tasks; guaranteed returns; a prize along with an ask; a
// bank or government office with a threat; "this is my new number". Each of those is a reason, said in the warning in those
// words (ScamReason). A word on its own (a link, "urgent", "bank", "prize") is never a reason: friends say them too. Not being
// in someone's contacts isn't a reason either; it only decides whose messages are read (thread.tsx).
//
// They run in the browser, on text the browser has already read, so nothing is sent anywhere. A message can be a scam
// without matching any rule.
//
// No imports: this file is also run on its own by the tests (e2e/scam-signals.mjs).

export type ScamSignal =
  | "link"
  | "shortLink"
  | "app"
  | "screen"
  | "urgency"
  | "threat"
  | "money"
  | "pay"
  | "codes"
  | "prize"
  | "official"
  | "secrecy"
  | "moneyRequest"
  | "newNumber"
  | "job"
  | "investment";

// What a signal is: a pattern in the words. The weights are for scamScore, which the safe view of a website uses to judge
// its wording (lib/server/link-view.ts); a chat's warning comes from scamReasons below, not from adding them up. Each signal
// counts once however many messages show it.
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
  // An app to install from a message is one of the most common ways a stranger gets onto a phone. A remote-control app
  // (AnyDesk, TeamViewer and the like) hands over the whole phone or computer.
  {
    signal: "app",
    weight: 3,
    patterns: [
      /\.apk\b/i,
      /\b(?:install|download) (?:this|our) app\b/i,
      /\b(?:anydesk|teamviewer|quicksupport|rustdesk|airdroid|ultraviewer)\b/i,
    ],
  },
  // Asking to see your screen: whoever watches it reads every code that arrives. Colleagues ask it too, so it is a reason only
  // beside a bank, money or a code (scamReasons).
  {
    signal: "screen",
    weight: 2,
    patterns: [/\b(?:share|show me) (?:your|the) (?:phone )?screen\b/i, /\bscreen[- ]?shar(?:e|ing)\b/i],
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
    patterns: [/\b(?:urgent(?:ly)?|immediately|right now)\b/i, /\bwithin \d+ hours?\b/i, /\blast (?:warning|chance)\b/i],
  },
  // A threat: the account shut, a deadline, the police.
  {
    signal: "threat",
    weight: 2,
    patterns: [
      /\b(?:will be|has been|being|is) (?:blocked|suspended|closed|deactivated|disconnected|frozen|cancell?ed)\b/i,
      /\bwithin \d+ hours?\b/i,
      /\blast (?:warning|chance)\b/i,
      /\b(?:arrest(?:ed)?|legal action|warrant|fir against)\b/i,
    ],
  },
  // Money talked about: a payment app, rupees.
  {
    signal: "money",
    weight: 2,
    patterns: [/\b(?:upi|gpay|google pay|phonepe|paytm|bitcoin|crypto)\b/i, /₹\s?\d/],
  },
  // Money asked for: send it, pay a fee to get something, or pay in gift cards, crypto or by Western Union.
  {
    signal: "pay",
    weight: 3,
    patterns: [
      /\b(?:send (?:me )?(?:the )?money|pay (?:now|the (?:fee|amount|charges?))|(?:processing|advance|registration|release|clearance|customs|delivery|activation) (?:fee|charges?)|advance payment|western union)\b/i,
      /\b(?:in|with|buy(?: me)?|send(?: me)?) (?:\w+ ){0,2}gift cards?\b/i,
      /\bpay (?:in|with|by) (?:bitcoin|crypto|usdt)\b/i,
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
  // Being told you won: "the prize list for the quiz" is not this.
  {
    signal: "prize",
    weight: 2,
    patterns: [
      /\byou(?:'ve| have)? (?:won|been selected)\b/i,
      /\b(?:lottery|lucky draw|cashback reward|prize money|winner)\b/i,
      /\bclaim (?:your|the) (?:prize|reward|gift)\b/i,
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
  // your earnings. Offered, not talked about: "my part-time job" is not this.
  {
    signal: "job",
    weight: 4,
    patterns: [
      /\b(?:offering|offer you|hiring for|we have|i have|got) (?:a |an )?(?:part[- ]time|work[- ]from[- ]home|home[- ]based|online) (?:job|work|opportunity)\b/i,
      /\b(?:part[- ]time|work[- ]from[- ]home|home[- ]based|online) (?:job|work) (?:opportunity|available|offer)\b/i,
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
      /\b\d{1,3}\s?% (?:daily|weekly|monthly|per day|per week|per month) (?:returns?|profits?|income|interest)\b/i,
      /\b(?:returns?|profits?) of \d{1,3}\s?% (?:daily|weekly|monthly|a day|a week|a month|per day|per week|per month)\b/i,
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

// What a website's wording scores at most before it counts against it (lib/server/link-view.ts).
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

// What the person did, as the warning says it (thread.scam.reason.*), most serious first:
// - secret: asked for a one-time code, a PIN or password, or card or bank details;
// - app: asked to install an app or a remote-control app, or to see your screen alongside a bank, money or a code;
// - pay: asked for money, a fee, or payment in gift cards or crypto;
// - newNumber: "Hi Mum, this is my new number" (the warning has words of its own for it);
// - hiddenLink: sent a link that hides where it goes (a shortener, a bare number, a look-alike or "kyc-update" address);
// - official: said they were a bank, the police or an office, with a threat (blocked, arrested, within hours);
// - prize: said you'd won, alongside a link, money, a secret or a hurry;
// - job: offered easy money for online tasks;
// - investment: promised guaranteed or fixed returns.
export type ScamReason = "secret" | "app" | "pay" | "newNumber" | "hiddenLink" | "official" | "prize" | "job" | "investment";

export function scamReasons(texts: readonly string[]): ScamReason[] {
  const s = new Set(scamSignals(texts));
  const has = (...xs: ScamSignal[]) => xs.some((x) => s.has(x));
  const out: ScamReason[] = [];
  if (has("codes", "moneyRequest")) out.push("secret");
  if (has("app") || (has("screen") && has("official", "money", "pay", "codes", "moneyRequest"))) out.push("app");
  if (has("pay")) out.push("pay");
  if (has("newNumber")) out.push("newNumber");
  if (has("shortLink")) out.push("hiddenLink");
  if (has("official") && has("threat")) out.push("official");
  if (has("prize") && has("link", "shortLink", "money", "pay", "secrecy", "urgency", "codes", "moneyRequest")) out.push("prize");
  if (has("job")) out.push("job");
  if (has("investment")) out.push("investment");
  return out;
}

// Whether a stranger's warning is the "new number" kind (someone claiming to be family or a friend on a new number).
export function claimsNewNumber(texts: readonly string[]): boolean {
  return scamSignals(texts).includes("newNumber");
}

// Whether these texts from one person did something worth a warning.
export function looksLikeScam(texts: readonly string[]): boolean {
  return scamReasons(texts).length > 0;
}

// The reasons that count even after you've answered: a scam often opens with "Hi" or "Is this Priya?", waits for a reply,
// and only then asks for the code, the app or the money. A link, a fee or a job talked about in a conversation you're
// having is left to you.
const AFTER_REPLY: readonly ScamReason[] = ["secret", "app", "newNumber"];

// Why a chat with someone outside your contacts should show the warning, or nothing. The chat has to be one that they
// started, with none of the signs of someone you know (a shared group is checked by the caller). Before you've written back
// any reason counts; after, only those in AFTER_REPLY. Deleted messages don't count, and only text is read.
export function strangerReasons(input: {
  myId: string;
  senderId: string;
  messages: readonly { senderId: string; kind: string; body: string; deleted: boolean }[];
}): ScamReason[] {
  const live = input.messages.filter((m) => !m.deleted);
  const replied = live.some((m) => m.senderId === input.myId);
  const theirs = live.filter((m) => m.senderId === input.senderId && m.kind === "text");
  const reasons = scamReasons(theirs.map((m) => m.body));
  return replied ? reasons.filter((r) => AFTER_REPLY.includes(r)) : reasons;
}

export function strangerWarning(input: Parameters<typeof strangerReasons>[0]): boolean {
  return strangerReasons(input).length > 0;
}
