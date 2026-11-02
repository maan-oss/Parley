import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const ru: Translation<typeof en> = {
  "gone": "Этой группы больше нет в ваших чатах.",
  "nothingHere": "В этой группе сейчас нет звонка",
  "end.timeout": "Нет ответа",
  "end.permission": "Разрешите доступ к микрофону и камере, чтобы присоединиться",
  "end.revoked": "Ссылка на звонок отозвана",
  "end.expired": "Срок действия ссылки на звонок истёк",
  "end.lobbyClosed": "Звонок завершился до того, как вас впустили",
  "end.removed": "{name} удаляет вас из звонка",
  "end.transferred": "Вы присоединились к этому звонку с другого устройства",
  "banner.label": "Присоединиться к групповому звонку",
  "banner.title": "Идёт групповой звонок",
  "banner.count_one": "{count} участник в звонке",
  "banner.count_other": "{count} участника в звонке",
  "banner.count_few": "{count} участника в звонке",
  "banner.count_many": "{count} участников в звонке",
  "banner.join": "Присоединиться",
  "mini.label": "Групповой звонок идёт",
  "mini.return": "Вернуться к групповому звонку в «{name}»",
  "incoming.label": "Входящий групповой звонок",
  "incoming.voice": "Входящий групповой голосовой звонок",
  "incoming.video": "Входящий групповой видеозвонок",
  "incoming.from": "Звонок начат: {name}",
  "voiceChat.start": "Голосовой чат",
  "voiceChat.title": "Голосовой чат",
  "voiceChat.label": "Голосовой чат в этой группе",
  "voiceChat.join": "Присоединиться",
  "voiceChat.joining": "Присоединяемся…",
  "voiceChat.joinLabel": "Присоединиться к голосовому чату",
  "voiceChat.busy": "Вы уже в другом звонке",
  "voiceChat.leave": "Выйти",
  "voiceChat.mute": "Выключить микрофон",
  "voiceChat.unmute": "Включить микрофон",
  "voiceChat.expand": "Открыть голосовой чат на весь экран",
  "voiceChat.people": "Участники голосового чата",
  "voiceChat.you": "Вы",
  "voiceChat.alone": "Ждём, пока присоединятся остальные",
  "voiceChat.one": "{name} в чате",
  "voiceChat.two": "{first} и {second} в чате",
  "voiceChat.more_one": "{first}, {second} и ещё {count} участник в чате",
  "voiceChat.more_other": "{first}, {second} и ещё {count} участника в чате",
  "voiceChat.more_few": "{first}, {second} и ещё {count} участника в чате",
  "voiceChat.more_many": "{first}, {second} и ещё {count} участников в чате",
  "voiceChat.count_one": "{count} участник в чате",
  "voiceChat.count_other": "{count} участника в чате",
  "voiceChat.count_few": "{count} участника в чате",
  "voiceChat.count_many": "{count} участников в чате",
  "voiceChat.push": "{name}: начат голосовой чат",
  "voiceChat.ended": "Голосовой чат завершён",
  "voiceChat.joined_one": "Присоединились: {count}",
  "voiceChat.joined_other": "Присоединились: {count}",
  "voiceChat.joined_few": "Присоединились: {count}",
  "voiceChat.joined_many": "Присоединились: {count}",
  "voiceChat.raiseHand": "Поднять руку",
  "voiceChat.lowerHand": "Опустить руку",
  "voiceChat.handUp": "Рука поднята",
  "voiceChat.react": "Реакция",
  "voiceChat.reactWith": "Отреагировать: {emoji}",
  "voiceChat.noMic": "Parley нужен доступ к микрофону, чтобы присоединиться к голосовому чату.",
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
