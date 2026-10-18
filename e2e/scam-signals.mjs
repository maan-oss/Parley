// Unit checks for the scam rules in lib/scam.ts. No server needed:
//   node --experimental-strip-types e2e/scam-signals.mjs
import { looksLikeScam, scamScore, scamSignals, strangerWarning, WARNING_SCORE } from "../lib/scam.ts";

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
];

// Messages that should not warn: friends, ordinary links and everyday words.
const ordinary = [
  ["friendly greeting", ["Hey, are we still on for lunch on Saturday?"]],
  ["ordinary link", ["Check this recipe I found https://example.com/pasta"]],
  ["'pin' as an everyday word", ["Can you pin the address in the group?"]],
  ["urgent in a friend's message, no other signs", ["Urgent: can you call me when you get a minute?"]],
  ["bank as a noun in conversation", ["I was at the bank and the queue was huge"]],
  ["a link plus an everyday prize mention", ["Did you see the prize list for the school quiz? https://example.com/quiz"]],
];

for (const [label, texts] of scams) {
  check(looksLikeScam(texts), `warns: ${label}`, `score ${scamScore(scamSignals(texts))}`);
}
for (const [label, texts] of ordinary) {
  check(!looksLikeScam(texts), `does not warn: ${label}`, `score ${scamScore(scamSignals(texts))}`);
}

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
check(
  !strangerWarning({ ...base, messages: [{ senderId: "them", kind: "image", body: scamText, deleted: false }] }),
  "only text is read",
);

if (failed) {
  console.log(`\n${failed} check(s) failed`);
  process.exit(1);
}
console.log("\nall scam-rule checks passed");
