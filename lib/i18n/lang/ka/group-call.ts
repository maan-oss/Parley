import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const ka: Translation<typeof en> = {
  "gone": "ეს ჯგუფი აღარ არის თქვენს ჩატებში.",
  "nothingHere": "ამ ჯგუფში ზარი მიმდინარე არ არის",
  "end.timeout": "პასუხი არ მოსულა",
  "end.permission": "დაუშვით მიკროფონი და კამერა, რომ შეუერთდეთ",
  "end.revoked": "ზარის ბმული გაუქმდა",
  "end.expired": "ზარის ბმულს ვადა გაუვიდა",
  "end.lobbyClosed": "ზარი დასრულდა, სანამ შემოგიშვებდნენ",
  "end.removed": "{name}-მა ზარიდან წაგშალათ",
  "end.transferred": "ამ ზარს სხვა მოწყობილობიდან შემოუერთდით",
  "banner.label": "ჯგუფურ ზარში შეერთება",
  "banner.title": "მიმდინარეობს ჯგუფური ზარი",
  "banner.count_one": "{count} ადამიანი ზარშია",
  "banner.count_other": "{count} ადამიანი ზარშია",
  "banner.join": "შეერთება",
  "mini.label": "მიმდინარე ჯგუფური ზარი",
  "mini.return": "დაბრუნება ჯგუფურ ზარში: {name}",
  "incoming.label": "შემომავალი ჯგუფური ზარი",
  "incoming.voice": "შემომავალი ჯგუფური ხმოვანი ზარი",
  "incoming.video": "შემომავალი ჯგუფური ვიდეოზარი",
  "incoming.from": "{name} დაიწყო ზარი",
  "voiceChat.start": "ხმოვანი ჩატი",
  "voiceChat.title": "ხმოვანი ჩატი",
  "voiceChat.label": "ხმოვანი ჩატი ამ ჯგუფში",
  "voiceChat.join": "შემოერთება",
  "voiceChat.joining": "უერთდება…",
  "voiceChat.joinLabel": "ხმოვან ჩატში შემოერთება",
  "voiceChat.busy": "თქვენ სხვა ზარში ხართ",
  "voiceChat.leave": "გასვლა",
  "voiceChat.mute": "გაჩუმება",
  "voiceChat.unmute": "ხმის ჩართვა",
  "voiceChat.expand": "ხმოვანი ჩატის სრულ ეკრანზე გახსნა",
  "voiceChat.people": "ხმოვანი ჩატის მონაწილეები",
  "voiceChat.you": "თქვენ",
  "voiceChat.alone": "სხვების შემოერთების მოლოდინში",
  "voiceChat.one": "{name} ჩატშია",
  "voiceChat.two": "{first} და {second} ჩატშია",
  "voiceChat.more_one": "{first}, {second} და კიდევ {count} ჩატშია",
  "voiceChat.more_other": "{first}, {second} და კიდევ {count} ჩატშია",
  "voiceChat.count_one": "ჩატში {count} ადამიანია",
  "voiceChat.count_other": "ჩატში {count} ადამიანია",
  "voiceChat.push": "{name}-მა ხმოვანი ჩატი დაიწყო",
  "voiceChat.ended": "ხმოვანი ჩატი დასრულდა",
  "voiceChat.joined_one": "შემოუერთდა: {count}",
  "voiceChat.joined_other": "შემოუერთდა: {count}",
  "voiceChat.raiseHand": "ხელის აწევა",
  "voiceChat.lowerHand": "ხელის დაწევა",
  "voiceChat.handUp": "ხელი აწეულია",
  "voiceChat.react": "რეაქცია",
  "voiceChat.reactWith": "რეაქცია: {emoji}",
  "voiceChat.noMic": "ხმოვან ჩატში შემოსაერთებლად Parley-ს თქვენი მიკროფონი სჭირდება.",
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
