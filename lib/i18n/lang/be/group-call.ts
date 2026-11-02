import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

// Group calls: the call screen, the join banner in a group, the minimised bar and group call rings
// (group-call-screen.tsx, call-mini.tsx, incoming-call.tsx), and how a group call or a call link's room ended
// (group-call-controller.ts). The controls and words a group call shares with a one-to-one call (mute, camera,
// screen, leave, Ringing…) are in the calls namespace.

export const be: Translation<typeof en> = {
  "gone": "Гэтай групы больш няма ў вашых чатах.",
  "nothingHere": "У гэтай групе зараз няма званка",
  "end.timeout": "Няма адказу",
  "end.permission": "Дазвольце доступ да мікрафона і камеры, каб далучыцца",
  "end.revoked": "Спасылка на званок адменена",
  "end.expired": "Тэрмін дзеяння спасылкі на званок скончыўся",
  "end.lobbyClosed": "Званок скончыўся, перш чым вас пусцілі",
  "end.removed": "{name} выдаліў(-ла) вас са званка",
  "end.transferred": "Вы ў гэтым званку на іншай прыладзе",
  "banner.label": "Далучыцца да групавога званка",
  "banner.title": "Ідзе групавы званок",
  "banner.count_one": "{count} чалавек у званку",
  "banner.count_other": "{count} чалавек у званку",
  "banner.count_few": "{count} чалавекі ў званку",
  "banner.count_many": "{count} чалавек у званку",
  "banner.join": "Далучыцца",
  "mini.label": "Ідзе групавы званок",
  "mini.return": "Вярнуцца да групавога званка ў «{name}»",
  "incoming.label": "Уваходны групавы званок",
  "incoming.voice": "Уваходны групавы галасавы званок",
  "incoming.video": "Уваходны групавы відэазванок",
  "incoming.from": "{name} пачаў(-ла) званок",
  "voiceChat.start": "Галасавы чат",
  "voiceChat.title": "Галасавы чат",
  "voiceChat.label": "Галасавы чат у гэтай групе",
  "voiceChat.join": "Далучыцца",
  "voiceChat.joining": "Далучэнне…",
  "voiceChat.joinLabel": "Далучыцца да галасавога чата",
  "voiceChat.busy": "Вы ў іншым званку",
  "voiceChat.leave": "Выйсці",
  "voiceChat.mute": "Адключыць мікрафон",
  "voiceChat.unmute": "Уключыць мікрафон",
  "voiceChat.expand": "Адкрыць галасавы чат на ўвесь экран",
  "voiceChat.people": "Удзельнікі галасавога чата",
  "voiceChat.you": "Вы",
  "voiceChat.alone": "Чакаем, пакуль іншыя далучацца",
  "voiceChat.one": "{name} у чаце",
  "voiceChat.two": "{first} і {second} у чаце",
  "voiceChat.more_one": "{first}, {second} і яшчэ {count} у чаце",
  "voiceChat.more_other": "{first}, {second} і яшчэ {count} у чаце",
  "voiceChat.more_few": "{first}, {second} і яшчэ {count} у чаце",
  "voiceChat.more_many": "{first}, {second} і яшчэ {count} у чаце",
  "voiceChat.count_one": "{count} чалавек у чаце",
  "voiceChat.count_other": "{count} чалавек у чаце",
  "voiceChat.count_few": "{count} чалавекі ў чаце",
  "voiceChat.count_many": "{count} чалавек у чаце",
  "voiceChat.push": "{name} пачаў(-ла) галасавы чат",
  "voiceChat.ended": "Галасавы чат скончыўся",
  "voiceChat.joined_one": "Далучыўся {count} чалавек",
  "voiceChat.joined_other": "Далучыліся {count} чалавек",
  "voiceChat.joined_few": "Далучыліся {count} чалавекі",
  "voiceChat.joined_many": "Далучыліся {count} чалавек",
  "voiceChat.raiseHand": "Падняць руку",
  "voiceChat.lowerHand": "Апусціць руку",
  "voiceChat.handUp": "Рука паднята",
  "voiceChat.react": "Рэакцыя",
  "voiceChat.reactWith": "Адрэагаваць: {emoji}",
  "voiceChat.noMic": "Parley патрэбны доступ да мікрафона, каб далучыцца да галасавога чата.",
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
