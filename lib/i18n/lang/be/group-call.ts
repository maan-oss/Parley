import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

// Group calls: the call screen, the join banner in a group, the minimised bar and group call rings
// (group-call-screen.tsx, call-mini.tsx, incoming-call.tsx), and how a group call or a call link's room ended
// (group-call-controller.ts). The controls and words a group call shares with a one-to-one call (mute, camera,
// screen, leave, Ringing…) are in the calls namespace.

export const be: Translation<typeof en> = {
  gone: "Гэтай групы больш няма ў вашых чатах.",
  nothingHere: "У гэтай групе зараз няма званка",
  "end.timeout": "Няма адказу",
  "end.permission": "Дазвольце доступ да мікрафона і камеры, каб далучыцца",
  "end.revoked": "Спасылка на званок адменена",
  "end.expired": "Тэрмін дзеяння спасылкі на званок скончыўся",
  "banner.label": "Далучыцца да групавога званка",
  "banner.title": "Ідзе групавы званок",
  "banner.count_one": "{count} чалавек у званку",
  "banner.count_few": "{count} чалавекі ў званку",
  "banner.count_many": "{count} чалавек у званку",
  "banner.count_other": "{count} чалавек у званку",
  "banner.join": "Далучыцца",
  "mini.label": "Ідзе групавы званок",
  "mini.return": "Вярнуцца да групавога званка ў «{name}»",
  "incoming.label": "Уваходны групавы званок",
  "incoming.voice": "Уваходны групавы галасавы званок",
  "incoming.video": "Уваходны групавы відэазванок",
  "incoming.from": "{name} пачаў(-ла) званок",
  "end.lobbyClosed": "Званок скончыўся, перш чым вас пусцілі",
  "end.removed": "{name} выдаліў(-ла) вас са званка",
  "end.transferred": "Вы ў гэтым званку на іншай прыладзе",
};
