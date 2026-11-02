import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const tr: Translation<typeof en> = {
  "gone": "Bu grup artık sohbetlerinizde değil.",
  "nothingHere": "Bu grupta devam eden bir arama yok",
  "end.timeout": "Yanıt yok",
  "end.permission": "Katılmak için mikrofon ve kameraya izin verin",
  "end.revoked": "Arama bağlantısı iptal edildi",
  "end.expired": "Arama bağlantısının süresi doldu",
  "end.lobbyClosed": "Siz içeri alınmadan arama sona erdi",
  "end.removed": "{name} sizi aramadan çıkardı",
  "end.transferred": "Bu aramaya başka bir cihazdan katıldınız",
  "banner.label": "Grup aramasına katıl",
  "banner.title": "Grup araması sürüyor",
  "banner.count_one": "Aramada {count} kişi var",
  "banner.count_other": "Aramada {count} kişi var",
  "banner.join": "Katıl",
  "mini.label": "Devam eden grup araması",
  "mini.return": "{name} grubundaki aramaya dön",
  "incoming.label": "Gelen grup araması",
  "incoming.voice": "Gelen grup sesli araması",
  "incoming.video": "Gelen grup görüntülü araması",
  "incoming.from": "{name} aramayı başlattı",
  "voiceChat.start": "Sesli sohbet",
  "voiceChat.title": "Sesli sohbet",
  "voiceChat.label": "Bu gruptaki sesli sohbet",
  "voiceChat.join": "Katıl",
  "voiceChat.joining": "Katılınıyor…",
  "voiceChat.joinLabel": "Sesli sohbete katıl",
  "voiceChat.busy": "Başka bir aramadasınız",
  "voiceChat.leave": "Ayrıl",
  "voiceChat.mute": "Sesi kapat",
  "voiceChat.unmute": "Sesi aç",
  "voiceChat.expand": "Sesli sohbeti tam ekran aç",
  "voiceChat.people": "Sesli sohbettekiler",
  "voiceChat.you": "Siz",
  "voiceChat.alone": "Diğerlerinin katılması bekleniyor",
  "voiceChat.one": "{name} sohbette",
  "voiceChat.two": "{first} ve {second} sohbette",
  "voiceChat.more_one": "{first}, {second} ve {count} kişi daha sohbette",
  "voiceChat.more_other": "{first}, {second} ve {count} kişi daha sohbette",
  "voiceChat.count_one": "Sohbette {count} kişi var",
  "voiceChat.count_other": "Sohbette {count} kişi var",
  "voiceChat.push": "{name} sesli sohbet başlattı",
  "voiceChat.ended": "Sesli sohbet sona erdi",
  "voiceChat.joined_one": "{count} kişi katıldı",
  "voiceChat.joined_other": "{count} kişi katıldı",
  "voiceChat.raiseHand": "El kaldır",
  "voiceChat.lowerHand": "Eli indir",
  "voiceChat.handUp": "El kalktı",
  "voiceChat.react": "Tepki ver",
  "voiceChat.reactWith": "{emoji} ile tepki ver",
  "voiceChat.noMic": "Parley’nin sesli sohbete katılmak için mikrofonunuza ihtiyacı var.",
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
