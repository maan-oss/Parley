import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const uk: Translation<typeof en> = {
  "gone": "Цієї групи більше немає у ваших чатах.",
  "nothingHere": "У цій групі немає жодного дзвінка",
  "end.timeout": "Немає відповіді",
  "end.permission": "Дозвольте доступ до мікрофона та камери, щоб приєднатися",
  "end.revoked": "Посилання на дзвінок скасовано",
  "end.expired": "Термін дії посилання на дзвінок минув",
  "end.lobbyClosed": "Дзвінок завершився, перш ніж вас впустили",
  "end.removed": "{name} видаляє вас із дзвінка",
  "end.transferred": "Ви приєдналися до цього дзвінка на іншому пристрої",
  "banner.label": "Приєднатися до групового дзвінка",
  "banner.title": "Триває груповий дзвінок",
  "banner.count_one": "{count} учасник у дзвінку",
  "banner.count_other": "{count} учасника у дзвінку",
  "banner.count_few": "{count} учасники у дзвінку",
  "banner.count_many": "{count} учасників у дзвінку",
  "banner.join": "Приєднатися",
  "mini.label": "Триваючий груповий дзвінок",
  "mini.return": "Повернутися до групового дзвінка в {name}",
  "incoming.label": "Вхідний груповий дзвінок",
  "incoming.voice": "Вхідний груповий голосовий дзвінок",
  "incoming.video": "Вхідний груповий відеодзвінок",
  "incoming.from": "{name} почав дзвінок",
  "voiceChat.start": "Голосовий чат",
  "voiceChat.title": "Голосовий чат",
  "voiceChat.label": "Голосовий чат у цій групі",
  "voiceChat.join": "Приєднатися",
  "voiceChat.joining": "Приєднуємося…",
  "voiceChat.joinLabel": "Приєднатися до голосового чату",
  "voiceChat.busy": "Ви в іншому дзвінку",
  "voiceChat.leave": "Вийти",
  "voiceChat.mute": "Вимкнути мікрофон",
  "voiceChat.unmute": "Увімкнути мікрофон",
  "voiceChat.expand": "Відкрити голосовий чат на весь екран",
  "voiceChat.people": "Учасники голосового чату",
  "voiceChat.you": "Ви",
  "voiceChat.alone": "Очікуємо, поки приєднаються інші",
  "voiceChat.one": "{name} у чаті",
  "voiceChat.two": "{first} і {second} у чаті",
  "voiceChat.more_one": "{first}, {second} та ще {count} людина в чаті",
  "voiceChat.more_other": "{first}, {second} та ще {count} людини в чаті",
  "voiceChat.more_few": "{first}, {second} та ще {count} людини в чаті",
  "voiceChat.more_many": "{first}, {second} та ще {count} людей в чаті",
  "voiceChat.count_one": "{count} людина в чаті",
  "voiceChat.count_other": "{count} людини в чаті",
  "voiceChat.count_few": "{count} людини в чаті",
  "voiceChat.count_many": "{count} людей в чаті",
  "voiceChat.push": "{name} починає голосовий чат",
  "voiceChat.ended": "Голосовий чат завершено",
  "voiceChat.joined_one": "Приєдналася {count} людина",
  "voiceChat.joined_other": "Приєдналося {count} людини",
  "voiceChat.joined_few": "Приєдналися {count} людини",
  "voiceChat.joined_many": "Приєдналося {count} людей",
  "voiceChat.raiseHand": "Підняти руку",
  "voiceChat.lowerHand": "Опустити руку",
  "voiceChat.handUp": "Руку піднято",
  "voiceChat.react": "Реакція",
  "voiceChat.reactWith": "Відреагувати: {emoji}",
  "voiceChat.noMic": "Parley потрібен доступ до мікрофона, щоб приєднатися до голосового чату.",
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
