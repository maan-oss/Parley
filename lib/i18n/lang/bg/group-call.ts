import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const bg: Translation<typeof en> = {
  gone: "Тази група вече не е във вашите чатове.",
  nothingHere: "В тази група няма текущо обаждане",
  "end.timeout": "Няма отговор",
  "end.permission": "Разрешете достъп до микрофона и камерата, за да се присъедините",
  "end.revoked": "Линкът за обаждане е анулиран",
  "end.expired": "Линкът за обаждане е изтекъл",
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
  "end.lobbyClosed": "Обаждането приключи, преди да ви пуснат",
  "end.removed": "{name} ви премахна от обаждането",
  "end.transferred": "Включихте се в това обаждане от друго устройство",
};
