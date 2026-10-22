import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const uk: Translation<typeof en> = {
  gone: "Цієї групи більше немає у ваших чатах.",
  nothingHere: "У цій групі немає жодного дзвінка",
  "end.timeout": "Немає відповіді",
  "end.permission": "Дозвольте доступ до мікрофона та камери, щоб приєднатися",
  "end.revoked": "Посилання на дзвінок скасовано",
  "end.expired": "Термін дії посилання на дзвінок минув",
  "banner.label": "Приєднатися до групового дзвінка",
  "banner.title": "Триває груповий дзвінок",
  "banner.count_one": "{count} учасник у дзвінку",
  "banner.count_few": "{count} учасники у дзвінку",
  "banner.count_many": "{count} учасників у дзвінку",
  "banner.count_other": "{count} учасника у дзвінку",
  "banner.join": "Приєднатися",
  "mini.label": "Триваючий груповий дзвінок",
  "mini.return": "Повернутися до групового дзвінка в {name}",
  "incoming.label": "Вхідний груповий дзвінок",
  "incoming.voice": "Вхідний груповий голосовий дзвінок",
  "incoming.video": "Вхідний груповий відеодзвінок",
  "incoming.from": "{name} почав дзвінок",
  "end.lobbyClosed": "Дзвінок завершився, перш ніж вас впустили",
  "end.removed": "{name} видаляє вас із дзвінка",
  "end.transferred": "Ви приєдналися до цього дзвінка на іншому пристрої",
};
