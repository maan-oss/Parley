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
  "voiceChat.noMic": "Parley патрэбны доступ да мікрафона, каб далучыцца да галасавога чата.",
  "voiceChat.raiseHand": "Raise hand", // en
  "voiceChat.lowerHand": "Lower hand", // en
  "voiceChat.handUp": "Hand raised", // en
  "voiceChat.react": "React", // en
  "voiceChat.reactWith": "React with {emoji}", // en
};
