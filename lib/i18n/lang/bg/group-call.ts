import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const bg: Translation<typeof en> = {
  "gone": "Тази група вече не е във вашите чатове.",
  "nothingHere": "В тази група няма текущо обаждане",
  "end.timeout": "Няма отговор",
  "end.permission": "Разрешете достъп до микрофона и камерата, за да се присъедините",
  "end.revoked": "Линкът за обаждане е анулиран",
  "end.expired": "Линкът за обаждане е изтекъл",
  "end.lobbyClosed": "Обаждането приключи, преди да ви пуснат",
  "end.removed": "{name} ви премахна от обаждането",
  "end.transferred": "Включихте се в това обаждане от друго устройство",
  "banner.label": "Присъединяване към груповото обаждане",
  "banner.title": "Групово обаждане в ход",
  "banner.count_one": "{count} човек в обаждането",
  "banner.count_other": "{count} души в обаждането",
  "banner.join": "Присъединяване",
  "mini.label": "Текущо групово обаждане",
  "mini.return": "Върнете се към груповото обаждане в {name}",
  "incoming.label": "Входящо групово обаждане",
  "incoming.voice": "Входящо групово гласово обаждане",
  "incoming.video": "Входящо групово видеообаждане",
  "incoming.from": "{name} започна обаждането",
  "voiceChat.start": "Гласов чат",
  "voiceChat.title": "Гласов чат",
  "voiceChat.label": "Гласов чат в тази група",
  "voiceChat.join": "Включи се",
  "voiceChat.joining": "Присъединяване…",
  "voiceChat.joinLabel": "Включи се в гласовия чат",
  "voiceChat.busy": "Вече сте в друго обаждане",
  "voiceChat.leave": "Напусни",
  "voiceChat.mute": "Изключи микрофона",
  "voiceChat.unmute": "Включи микрофона",
  "voiceChat.expand": "Отвори гласовия чат на цял екран",
  "voiceChat.people": "Хора в гласовия чат",
  "voiceChat.you": "Вие",
  "voiceChat.alone": "Изчакване другите да се включат",
  "voiceChat.one": "{name} е в чата",
  "voiceChat.two": "{first} и {second} са в чата",
  "voiceChat.more_one": "{first}, {second} и още {count} са в чата",
  "voiceChat.more_other": "{first}, {second} и още {count} са в чата",
  "voiceChat.count_one": "{count} човек в чата",
  "voiceChat.count_other": "{count} души в чата",
  "voiceChat.push": "{name} започна гласов чат",
  "voiceChat.ended": "Гласовият чат приключи",
  "voiceChat.joined_one": "{count} човек се включи",
  "voiceChat.joined_other": "{count} души се включиха",
  "voiceChat.raiseHand": "Вдигни ръка",
  "voiceChat.lowerHand": "Свали ръка",
  "voiceChat.handUp": "Ръката е вдигната",
  "voiceChat.react": "Реакция",
  "voiceChat.reactWith": "Реакция с {emoji}",
  "voiceChat.noMic": "Parley се нуждае от микрофона ви, за да се включите в гласовия чат.",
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
