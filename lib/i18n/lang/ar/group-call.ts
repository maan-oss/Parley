import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const ar: Translation<typeof en> = {
  gone: "لم تعد هذه المجموعة ضمن دردشاتك.",
  nothingHere: "لا توجد مكالمة جارية في هذه المجموعة",
  "end.timeout": "لا يوجد رد",
  "end.permission": "اسمح باستخدام الميكروفون والكاميرا للانضمام",
  "end.revoked": "تم إبطال رابط المكالمة",
  "end.expired": "انتهت صلاحية رابط المكالمة",
  "banner.label": "الانضمام إلى المكالمة الجماعية",
  "banner.title": "مكالمة جماعية جارية",
  "banner.count_one": "شخص واحد في المكالمة",
  "banner.count_two": "شخصان في المكالمة",
  "banner.count_few": "{count} أشخاص في المكالمة",
  "banner.count_many": "{count} شخصًا في المكالمة",
  "banner.count_other": "{count} شخص في المكالمة",
  "banner.join": "انضمام",
  "mini.label": "مكالمة جماعية جارية",
  "mini.return": "العودة إلى المكالمة الجماعية في {name}",
  "incoming.label": "مكالمة جماعية واردة",
  "incoming.voice": "مكالمة صوتية جماعية واردة",
  "incoming.video": "مكالمة فيديو جماعية واردة",
  "incoming.from": "بدأ {name} المكالمة",
  "end.lobbyClosed": "انتهت المكالمة قبل السماح لك بالدخول",
  "end.removed": "أزالك {name} من المكالمة",
  "end.transferred": "انضممت إلى هذه المكالمة على جهاز آخر",
};
