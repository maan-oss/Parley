import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const ru: Translation<typeof en> = {
  gone: "Этой группы больше нет в ваших чатах.",
  nothingHere: "В этой группе сейчас нет звонка",
  "end.timeout": "Нет ответа",
  "end.permission": "Разрешите доступ к микрофону и камере, чтобы присоединиться",
  "end.revoked": "Ссылка на звонок отозвана",
  "end.expired": "Срок действия ссылки на звонок истёк",
  "banner.label": "Присоединиться к групповому звонку",
  "banner.title": "Идёт групповой звонок",
  "banner.count_one": "{count} участник в звонке",
  "banner.count_few": "{count} участника в звонке",
  "banner.count_many": "{count} участников в звонке",
  "banner.count_other": "{count} участника в звонке",
  "banner.join": "Присоединиться",
  "mini.label": "Групповой звонок идёт",
  "mini.return": "Вернуться к групповому звонку в «{name}»",
  "incoming.label": "Входящий групповой звонок",
  "incoming.voice": "Входящий групповой голосовой звонок",
  "incoming.video": "Входящий групповой видеозвонок",
  "incoming.from": "Звонок начат: {name}",
  "end.lobbyClosed": "Звонок завершился до того, как вас впустили",
  "end.removed": "{name} удаляет вас из звонка",
  "end.transferred": "Вы присоединились к этому звонку с другого устройства",
};
