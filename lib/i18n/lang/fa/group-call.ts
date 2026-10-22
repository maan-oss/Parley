import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const fa: Translation<typeof en> = {
  gone: "این گروه دیگر در گفتگوهای شما نیست.",
  nothingHere: "در این گروه تماسی در جریان نیست",
  "end.timeout": "پاسخ داده نشد",
  "end.permission": "برای پیوستن، میکروفون و دوربین را مجاز کنید",
  "end.revoked": "پیوند تماس لغو شد",
  "end.expired": "پیوند تماس منقضی شده است",
  "banner.label": "پیوستن به تماس گروهی",
  "banner.title": "تماس گروهی در جریان است",
  "banner.count_one": "{count} نفر در تماس",
  "banner.count_other": "{count} نفر در تماس",
  "banner.join": "پیوستن",
  "mini.label": "تماس گروهی در جریان",
  "mini.return": "بازگشت به تماس گروهی در {name}",
  "incoming.label": "تماس گروهی ورودی",
  "incoming.voice": "تماس صوتی گروهی ورودی",
  "incoming.video": "تماس تصویری گروهی ورودی",
  "incoming.from": "{name} تماس را شروع کرد",
  "end.lobbyClosed": "تماس پیش از آنکه راه داده شوید پایان یافت",
  "end.removed": "{name} شما را از تماس حذف کرد",
  "end.transferred": "در دستگاه دیگری به این تماس پیوستید",
};
