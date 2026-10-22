import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const mk: Translation<typeof en> = {
  gone: "Оваа група повеќе не е во вашите разговори.",
  nothingHere: "Во оваа група нема повик во тек",
  "end.timeout": "Нема одговор",
  "end.permission": "Дозволете микрофон и камера за да се придружите",
  "end.revoked": "Врската за повик е повлечена",
  "end.expired": "Врската за повик е истечена",
  "banner.label": "Придружи се на групниот повик",
  "banner.title": "Групен повик во тек",
  "banner.count_one": "{count} лице во повикот",
  "banner.count_other": "{count} лица во повикот",
  "banner.join": "Придружи се",
  "mini.label": "Групен повик во тек",
  "mini.return": "Врати се на групниот повик во {name}",
  "incoming.label": "Дојден групен повик",
  "incoming.voice": "Дојден групен гласовен повик",
  "incoming.video": "Дојден групен видео повик",
  "incoming.from": "{name} го започна повикот",
  "end.lobbyClosed": "Повикот заврши пред да ве пуштат внатре",
  "end.removed": "{name} ве отстрани од повикот",
  "end.transferred": "Се придруживте на овој повик на друг уред",
};
