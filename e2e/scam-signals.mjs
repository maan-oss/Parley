// Unit checks for the scam rules in lib/scam.ts. No server needed:
//   node --experimental-strip-types e2e/scam-signals.mjs
import { looksLikeScam, scamReasons, scamScore, scamSignals, strangerReasons, strangerWarning, WARNING_SCORE } from "../lib/scam.ts";

let failed = 0;
const check = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

// Messages that should warn: the kind of thing a stranger sends.
const scams = [
  ["prize with a shortened link", ["Congratulations! You have won a prize of 50,000. Claim it at bit.ly/claim-now"]],
  ["asks for a one-time code", ["Hi, this is your bank. Please share the OTP to avoid your account being blocked"]],
  ["bank claim with urgency and a request for PIN", ["Dear customer, your KYC is pending. Share your PIN immediately or the account will be suspended"]],
  ["parcel fee with a payment link", ["Your parcel is held at customs. Pay the processing fee of ₹49 at https://parcel-pay.example/fee"]],
  ["asks to send money now", ["Hey it's urgent, send me money on GPay right now, I'll explain later"]],
  ["fake lottery with secrecy", ["Lucky draw winner! Don't tell anyone, reply with your details to claim"]],
  ["asks to install an app", ["Download this app to get your reward: https://example.test/reward.apk"]],
  ["Hindi: lottery reward and money request", ["आपने लॉटरी जीती है, इनाम पाने के लिए पैसे भेजो"]],
  ["Gujarati: lottery and money request", ["તમે લોટરી જીતી છે, પૈસા મોકલો"]],
  ["task job paying daily", ["Hi! Part time job available, earn ₹3000 daily by liking YouTube videos. Contact on telegram"]],
  ["'earn 5000 a day from home'", ["Earn 5000 a day from home, reply YES"]],
  ["a part-time job offer on its own", ["Hello, we have a part-time job for you, flexible hours"]],
  ["investment with guaranteed returns", ["Invest in crypto with guaranteed returns, double your money in 7 days"]],
  ["a code spelled out", ["Sir please tell the O T P you received"]],
  ["a code with a zero", ["Kindly forward the 0TP for verification of your account"]],
  ["screen sharing for a 'bank'", ["This is from the bank, share your screen on AnyDesk so we can fix your account"]],
  ["'enter your PIN to receive'", ["You have received ₹2,000. Enter your UPI PIN to receive the amount"]],
  ["asks for card details", ["Send me your card number and I will process the refund"]],
  ["a look-alike address", ["Your account is on hold, verify at https://sbi-kyc-update.xyz/login"]],
  ["a link that's only a number", ["Your parcel is waiting, confirm delivery at http://185.22.14.9/track urgently"]],
  ["a bank with a threat", ["This is your bank. Your account will be blocked within 24 hours"]],
  ["'digital arrest'", ["This is the cyber cell. There is an FIR against you and you will be arrested"]],
  ["gift cards", ["I'm stuck in a meeting, can you buy me Google Play gift cards and send the codes"]],
];

// Messages that should not warn: friends, ordinary links and everyday words.
const ordinary = [
  ["friendly greeting", ["Hey, are we still on for lunch on Saturday?"]],
  ["ordinary link", ["Check this recipe I found https://example.com/pasta"]],
  ["'pin' as an everyday word", ["Can you pin the address in the group?"]],
  ["urgent in a friend's message, no other signs", ["Urgent: can you call me when you get a minute?"]],
  ["bank as a noun in conversation", ["I was at the bank and the queue was huge"]],
  ["a link plus an everyday prize mention", ["Did you see the prize list for the school quiz? https://example.com/quiz"]],
  ["someone talking about their new job", ["I start my new job at the cafe on Monday, come say hi"]],
  ["sharing a screen in a meeting, no other signs", ["Can you share your screen when we start?"]],
  ["'top' and 'stop' aren't codes", ["Stop by the top floor, we're at the end of the hall"]],
  ["sales talk with a percentage", ["Our sales grew 10% weekly over the summer"]],
  // Ones the old adding-up rules warned about, from a word or two that friends use too.
  ["at the bank right now", ["Sorry, I'm at the bank right now, call you after"]],
  ["urgent money talk", ["Urgent: did you get the GPay I sent for the tickets?"]],
  ["their own part-time job", ["Can't talk, I'm at my part-time job till 6"]],
  ["winning a bet", ["You won the bet, I owe you a coffee"]],
  ["recommending an app", ["Install the app Strava and join our running club"]],
  ["a parcel on its way", ["Your parcel from the courier is at my place, come get it"]],
];

for (const [label, texts] of scams) {
  check(looksLikeScam(texts), `warns: ${label}`, `score ${scamScore(scamSignals(texts))}`);
}
for (const [label, texts] of ordinary) {
  check(!looksLikeScam(texts), `does not warn: ${label}`, `score ${scamScore(scamSignals(texts))}`);
}

// Each warning says what was done, in order of how serious it is.
const said = (texts) => scamReasons(texts).join(",");
check(said(["Please share the OTP you just got"]) === "secret", "a code request is 'secret'", said(["Please share the OTP you just got"]));
check(said(["Send me your card number for the refund"]) === "secret", "card details are 'secret'");
check(said(["Install AnyDesk so I can help"]) === "app", "a remote-control app is 'app'");
check(said(["Share your screen so the bank can check"]) === "app", "a screen asked for beside a bank is 'app'");
check(said(["Pay the customs fee to release your parcel"]) === "pay", "a fee is 'pay'");
check(said(["Hi Mum, it's my new number"]) === "newNumber", "'new number' is said as itself");
check(said(["Track it at bit.ly/abc"]) === "hiddenLink", "a shortened link is 'hiddenLink'");
check(said(["Electricity board: your connection will be disconnected tonight"]) === "official", "an office with a threat is 'official'");
check(said(["You have won a lucky draw! Details at https://example.com/win"]) === "prize", "a prize with a link is 'prize'");
check(said(["We have a part-time job for you"]) === "job", "a job offer is 'job'");
check(said(["Guaranteed returns on crypto"]) === "investment", "guaranteed returns is 'investment'");
const many = said(["Share the OTP now", "Pay the processing fee at bit.ly/x"]);
check(many === "secret,pay,hiddenLink", "several reasons come most serious first", many);

// One code request warns by itself, and a link alone never does.
check(looksLikeScam(["Send me the OTP you just got"]), "a code request warns on its own");
check(!looksLikeScam(["https://example.com/a", "https://example.com/b"]), "links alone never warn");

// A signal counts once however often it appears.
const once = scamScore(scamSignals(["urgent", "urgent", "urgent"]));
check(once < WARNING_SCORE, "the same word repeated doesn't add up", `score ${once}`);

// The stranger rule: warn only when they wrote first, you haven't replied, and the text looks like a scam.
const scamText = "Your parcel is held at customs. Pay the processing fee at https://parcel-pay.example/fee";
const base = { myId: "me", senderId: "them" };
check(
  strangerWarning({ ...base, messages: [{ senderId: "them", kind: "text", body: scamText, deleted: false }] }),
  "a stranger's scam message warns",
);
check(
  !strangerWarning({
    ...base,
    messages: [
      { senderId: "me", kind: "text", body: "Hi", deleted: false },
      { senderId: "them", kind: "text", body: scamText, deleted: false },
    ],
  }),
  "no warning once you have replied",
);
check(
  !strangerWarning({ ...base, messages: [{ senderId: "them", kind: "text", body: scamText, deleted: true }] }),
  "deleted messages don't count",
);
// A scam that opens with a harmless "Hi", waits for an answer, then asks for the code.
check(
  strangerWarning({
    ...base,
    messages: [
      { senderId: "them", kind: "text", body: "Hi, is this Priya?", deleted: false },
      { senderId: "me", kind: "text", body: "Yes, who's this?", deleted: false },
      { senderId: "them", kind: "text", body: "Sorry, I sent a code to your number by mistake, please send me the OTP", deleted: false },
    ],
  }),
  "after a reply, a code request still warns",
);
check(
  strangerWarning({
    ...base,
    messages: [
      { senderId: "them", kind: "text", body: "Hi mum", deleted: false },
      { senderId: "me", kind: "text", body: "Who is this?", deleted: false },
      { senderId: "them", kind: "text", body: "It's me, this is my new number, I lost my phone", deleted: false },
    ],
  }),
  "after a reply, a 'new number' claim still warns",
);
check(
  !strangerWarning({
    ...base,
    messages: [
      { senderId: "them", kind: "text", body: "Hi, we met at the conference, it's Sam", deleted: false },
      { senderId: "me", kind: "text", body: "Oh hi Sam!", deleted: false },
      { senderId: "them", kind: "text", body: "Urgent question, are you free right now? https://example.com/agenda", deleted: false },
    ],
  }),
  "after a reply, everyday urgency and a link don't warn",
);
check(
  !strangerWarning({ ...base, messages: [{ senderId: "them", kind: "image", body: scamText, deleted: false }] }),
  "only text is read",
);
check(
  strangerReasons({ ...base, messages: [{ senderId: "them", kind: "text", body: scamText, deleted: false }] }).join(",") === "pay",
  "the stranger's warning says why",
);

if (failed) {
  console.log(`\n${failed} check(s) failed`);
  process.exit(1);
}
console.log("\nall scam-rule checks passed");
