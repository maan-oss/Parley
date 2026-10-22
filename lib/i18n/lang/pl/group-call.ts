import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const pl: Translation<typeof en> = {
  gone: "Tej grupy nie ma już na liście czatów.",
  nothingHere: "W tej grupie nie trwa żadne połączenie",
  "end.timeout": "Brak odpowiedzi",
  "end.permission": "Zezwól na mikrofon i kamerę, aby dołączyć",
  "end.revoked": "Link do połączenia został unieważniony",
  "end.expired": "Link do połączenia wygasł",
  "banner.label": "Dołącz do połączenia grupowego",
  "banner.title": "Trwa połączenie grupowe",
  "banner.count_one": "{count} osoba w połączeniu",
  "banner.count_few": "{count} osoby w połączeniu",
  "banner.count_many": "{count} osób w połączeniu",
  "banner.count_other": "{count} osoby w połączeniu",
  "banner.join": "Dołącz",
  "mini.label": "Trwające połączenie grupowe",
  "mini.return": "Wróć do połączenia grupowego w grupie {name}",
  "incoming.label": "Przychodzące połączenie grupowe",
  "incoming.voice": "Przychodzące grupowe połączenie głosowe",
  "incoming.video": "Przychodzące grupowe połączenie wideo",
  "incoming.from": "Połączenie rozpoczęte przez {name}",
  "end.lobbyClosed": "Rozmowa zakończyła się, zanim Cię wpuszczono",
  "end.removed": "{name} usuwa Cię z rozmowy",
  "end.transferred": "Dołączono do tej rozmowy na innym urządzeniu",
};
