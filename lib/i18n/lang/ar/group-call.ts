import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const ar: Translation<typeof en> = {
  "gone": "لم تعد هذه المجموعة ضمن دردشاتك.",
  "nothingHere": "لا توجد مكالمة جارية في هذه المجموعة",
  "end.timeout": "لا يوجد رد",
  "end.permission": "اسمح باستخدام الميكروفون والكاميرا للانضمام",
  "end.revoked": "تم إبطال رابط المكالمة",
  "end.expired": "انتهت صلاحية رابط المكالمة",
  "end.lobbyClosed": "انتهت المكالمة قبل السماح لك بالدخول",
  "end.removed": "أزالك {name} من المكالمة",
  "end.transferred": "انضممت إلى هذه المكالمة على جهاز آخر",
  "banner.label": "الانضمام إلى المكالمة الجماعية",
  "banner.title": "مكالمة جماعية جارية",
  "banner.count_one": "شخص واحد في المكالمة",
  "banner.count_other": "{count} شخص في المكالمة",
  "banner.count_two": "شخصان في المكالمة",
  "banner.count_few": "{count} أشخاص في المكالمة",
  "banner.count_many": "{count} شخصًا في المكالمة",
  "banner.join": "انضمام",
  "mini.label": "مكالمة جماعية جارية",
  "mini.return": "العودة إلى المكالمة الجماعية في {name}",
  "incoming.label": "مكالمة جماعية واردة",
  "incoming.voice": "مكالمة صوتية جماعية واردة",
  "incoming.video": "مكالمة فيديو جماعية واردة",
  "incoming.from": "بدأ {name} المكالمة",
  "voiceChat.start": "دردشة صوتية",
  "voiceChat.title": "الدردشة الصوتية",
  "voiceChat.label": "الدردشة الصوتية في هذه المجموعة",
  "voiceChat.join": "انضمام",
  "voiceChat.joining": "جارٍ الانضمام…",
  "voiceChat.joinLabel": "الانضمام إلى الدردشة الصوتية",
  "voiceChat.busy": "أنت في مكالمة أخرى",
  "voiceChat.leave": "مغادرة",
  "voiceChat.mute": "كتم الصوت",
  "voiceChat.unmute": "إلغاء كتم الصوت",
  "voiceChat.expand": "فتح الدردشة الصوتية بملء الشاشة",
  "voiceChat.people": "الأشخاص في الدردشة الصوتية",
  "voiceChat.you": "أنت",
  "voiceChat.alone": "في انتظار انضمام الآخرين",
  "voiceChat.one": "{name} في الدردشة",
  "voiceChat.two": "{first} و{second} في الدردشة",
  "voiceChat.more_one": "{first} و{second} و{count} شخص آخر في الدردشة",
  "voiceChat.more_other": "{first} و{second} و{count} شخص آخر في الدردشة",
  "voiceChat.more_two": "{first} و{second} وشخصان آخران في الدردشة",
  "voiceChat.more_few": "{first} و{second} و{count} أشخاص آخرون في الدردشة",
  "voiceChat.more_many": "{first} و{second} و{count} شخصًا آخر في الدردشة",
  "voiceChat.count_one": "{count} شخص في الدردشة",
  "voiceChat.count_other": "{count} شخص في الدردشة",
  "voiceChat.count_two": "شخصان في الدردشة",
  "voiceChat.count_few": "{count} أشخاص في الدردشة",
  "voiceChat.count_many": "{count} شخصًا في الدردشة",
  "voiceChat.push": "بدأ {name} دردشة صوتية",
  "voiceChat.ended": "انتهت الدردشة الصوتية",
  "voiceChat.joined_one": "انضم {count} شخص",
  "voiceChat.joined_other": "انضم {count} شخص",
  "voiceChat.joined_two": "انضم شخصان",
  "voiceChat.joined_few": "انضم {count} أشخاص",
  "voiceChat.joined_many": "انضم {count} شخصًا",
  "voiceChat.raiseHand": "رفع اليد",
  "voiceChat.lowerHand": "خفض اليد",
  "voiceChat.handUp": "اليد مرفوعة",
  "voiceChat.react": "تفاعل",
  "voiceChat.reactWith": "التفاعل بـ {emoji}",
  "voiceChat.noMic": "يحتاج Parley إلى الميكروفون للانضمام إلى الدردشة الصوتية.",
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
