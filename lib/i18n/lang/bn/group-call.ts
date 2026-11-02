import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const bn: Translation<typeof en> = {
  "gone": "এই গ্রুপটি আর আপনার চ্যাটে নেই।",
  "nothingHere": "এই গ্রুপে এখন কোনো কল চলছে না",
  "end.timeout": "কেউ উত্তর দেননি",
  "end.permission": "যোগ দিতে মাইক্রোফোন ও ক্যামেরার অনুমতি দিন",
  "end.revoked": "কল লিংকটি বাতিল করা হয়েছে",
  "end.expired": "কল লিংকের মেয়াদ শেষ হয়ে গেছে",
  "end.lobbyClosed": "আপনাকে ভেতরে আসতে দেওয়ার আগেই কলটি শেষ হয়ে গেছে",
  "end.removed": "{name} আপনাকে কল থেকে সরিয়ে দিয়েছেন",
  "end.transferred": "আপনি অন্য একটি ডিভাইসে এই কলে যোগ দিয়েছেন",
  "banner.label": "গ্রুপ কলে যোগ দিন",
  "banner.title": "গ্রুপ কল চলছে",
  "banner.count_one": "কলে {count} জন আছেন",
  "banner.count_other": "কলে {count} জন আছেন",
  "banner.join": "যোগ দিন",
  "mini.label": "চলমান গ্রুপ কল",
  "mini.return": "{name}-এর গ্রুপ কলে ফিরে যান",
  "incoming.label": "আসন্ন গ্রুপ কল",
  "incoming.voice": "আসন্ন গ্রুপ ভয়েস কল",
  "incoming.video": "আসন্ন গ্রুপ ভিডিও কল",
  "incoming.from": "{name} কলটি শুরু করেছেন",
  "voiceChat.start": "ভয়েস চ্যাট",
  "voiceChat.title": "ভয়েস চ্যাট",
  "voiceChat.label": "এই গ্রুপের ভয়েস চ্যাট",
  "voiceChat.join": "যোগ দিন",
  "voiceChat.joining": "যোগ দেওয়া হচ্ছে…",
  "voiceChat.joinLabel": "ভয়েস চ্যাটে যোগ দিন",
  "voiceChat.busy": "আপনি অন্য একটি কলে আছেন",
  "voiceChat.leave": "ছেড়ে যান",
  "voiceChat.mute": "মিউট করুন",
  "voiceChat.unmute": "আনমিউট করুন",
  "voiceChat.expand": "ভয়েস চ্যাট পূর্ণ স্ক্রিনে খুলুন",
  "voiceChat.people": "ভয়েস চ্যাটে থাকা মানুষ",
  "voiceChat.you": "আপনি",
  "voiceChat.alone": "অন্যদের যোগ দেওয়ার অপেক্ষা",
  "voiceChat.one": "{name} এতে আছেন",
  "voiceChat.two": "{first} ও {second} এতে আছেন",
  "voiceChat.more_one": "{first}, {second} ও আরও {count} জন এতে আছেন",
  "voiceChat.more_other": "{first}, {second} ও আরও {count} জন এতে আছেন",
  "voiceChat.count_one": "এতে {count} জন আছেন",
  "voiceChat.count_other": "এতে {count} জন আছেন",
  "voiceChat.push": "{name} একটি ভয়েস চ্যাট শুরু করেছেন",
  "voiceChat.ended": "ভয়েস চ্যাট শেষ হয়েছে",
  "voiceChat.joined_one": "{count} জন যোগ দিয়েছেন",
  "voiceChat.joined_other": "{count} জন যোগ দিয়েছেন",
  "voiceChat.raiseHand": "হাত তুলুন",
  "voiceChat.lowerHand": "হাত নামান",
  "voiceChat.handUp": "হাত তোলা আছে",
  "voiceChat.react": "প্রতিক্রিয়া দিন",
  "voiceChat.reactWith": "{emoji} দিয়ে প্রতিক্রিয়া দিন",
  "voiceChat.noMic": "ভয়েস চ্যাটে যোগ দিতে Parley-এর আপনার মাইক্রোফোন প্রয়োজন।",
  "voiceChat.noMicListen": "Parley couldn’t open your microphone. You’re still listening.", // en
  "voiceChat.listen": "Listen", // en
  "voiceChat.listenLabel": "Listen to the voice chat, with your microphone off", // en
  "voiceChat.listening": "Listening · your microphone is off", // en
  "voiceChat.admin": "Admin", // en
  "voiceChat.personLabel": "{name}: what you can do", // en
  "voiceChat.handPlace": "Hand raised, number {count} in line", // en
  "voiceChat.handFirst": "Hand raised · next to speak", // en
  "voiceChat.handLater_one": "Hand raised · {count} person before them", // en
  "voiceChat.handLater_other": "Hand raised · {count} people before them", // en
  "voiceChat.canSpeak": "Microphone on", // en
  "voiceChat.next": "Next to speak", // en
  "voiceChat.justNow": "Just now", // en
  "voiceChat.handsUp_one": "{count} hand up", // en
  "voiceChat.handsUp_other": "{count} hands up", // en
  "voiceChat.invite": "Invite to speak", // en
  "voiceChat.inviteName": "Invite {name} to speak", // en
  "voiceChat.inviteSub": "They’re asked. Their microphone stays off until they choose.", // en
  "voiceChat.invited": "Asked {name} to speak", // en
  "voiceChat.lower": "Lower hand", // en
  "voiceChat.lowerName": "Lower {name}’s hand", // en
  "voiceChat.askTitle": "{name} invites you to speak", // en
  "voiceChat.askNotNow": "Not now", // en
  "voiceChat.askUnmute": "Unmute", // en
  "voiceChat.captions": "Live captions", // en
  "voiceChat.captionsOn": "Turn on live captions", // en
  "voiceChat.captionsOff": "Turn off live captions", // en
  "voiceChat.captionsPreparing": "Getting captions ready on this device…", // en
  "voiceChat.captionsWaiting": "What people say will show here.", // en
  "voiceChat.captionsNote": "Written on this device. The call’s audio isn’t sent anywhere.", // en
  "voiceChat.captionsUnavailable": "Live captions aren’t available in your language on this device.", // en
};
