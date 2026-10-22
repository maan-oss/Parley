import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const he: Translation<typeof en> = {
  gone: "הקבוצה הזו כבר לא נמצאת בצ'אטים שלך.",
  nothingHere: "אין שיחה פעילה בקבוצה הזו",
  "end.timeout": "אין מענה",
  "end.permission": "אשר גישה למיקרופון ולמצלמה כדי להצטרף",
  "end.revoked": "קישור השיחה בוטל",
  "end.expired": "תוקף קישור השיחה פג",
  "banner.label": "הצטרפות לשיחה קבוצתית",
  "banner.title": "שיחה קבוצתית מתקיימת",
  "banner.count_one": "{count} משתתף בשיחה",
  "banner.count_other": "{count} משתתפים בשיחה",
  "banner.join": "הצטרף",
  "mini.label": "שיחה קבוצתית פעילה",
  "mini.return": "חזרה לשיחה הקבוצתית ב-{name}",
  "incoming.label": "שיחה קבוצתית נכנסת",
  "incoming.voice": "שיחה קולית קבוצתית נכנסת",
  "incoming.video": "שיחת וידאו קבוצתית נכנסת",
  "incoming.from": "השיחה התחילה על ידי {name}",
  "end.lobbyClosed": "השיחה הסתיימה לפני שהוכנסת",
  "end.removed": "{name} הסיר/ה אותך מהשיחה",
  "end.transferred": "הצטרפת לשיחה הזו במכשיר אחר",
};
