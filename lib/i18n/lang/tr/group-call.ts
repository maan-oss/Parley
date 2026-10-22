import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const tr: Translation<typeof en> = {
  gone: "Bu grup artık sohbetlerinizde değil.",
  nothingHere: "Bu grupta devam eden bir arama yok",
  "end.timeout": "Yanıt yok",
  "end.permission": "Katılmak için mikrofon ve kameraya izin verin",
  "end.revoked": "Arama bağlantısı iptal edildi",
  "end.expired": "Arama bağlantısının süresi doldu",
  "banner.label": "Grup aramasına katıl",
  "banner.title": "Grup araması sürüyor",
  "banner.count_one": "Aramada {count} kişi var",
  "banner.count_other": "Aramada {count} kişi var",
  "banner.join": "Katıl",
  "mini.label": "Devam eden grup araması",
  "mini.return": "{name} grubundaki aramaya dön",
  "incoming.label": "Gelen grup araması",
  "incoming.voice": "Gelen grup sesli araması",
  "incoming.video": "Gelen grup görüntülü araması",
  "incoming.from": "{name} aramayı başlattı",
  "end.lobbyClosed": "Siz içeri alınmadan arama sona erdi",
  "end.removed": "{name} sizi aramadan çıkardı",
  "end.transferred": "Bu aramaya başka bir cihazdan katıldınız",
};
