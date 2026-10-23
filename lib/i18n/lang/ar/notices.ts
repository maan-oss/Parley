import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const ar: Translation<typeof en> = {
  created: "أنشأ {who} مجموعة «{name}»",
  createdYou: "أنشأت مجموعة «{name}»",
  added: "أضاف {who} {names}",
  addedYou: "أضفت {names}",
  addedYouTo: "أضافك {who}",
  joinedByLink: "انضم {who} باستخدام رابط دعوة",
  joinedByLinkYou: "انضممت باستخدام رابط دعوة",
  left: "غادر {who} المجموعة",
  leftYou: "غادرت المجموعة",
  removed: "أزال {who} {them}",
  removedYou: "أزلت {them}",
  removedYouBy: "أزالك {who} من المجموعة",
  madeYouAdmin: "عيّنك {who} مشرفًا",
  dismissedYouAdmin: "أزالك {who} من المشرفين",
  noLongerAdmin: "لم تعد مشرفًا",
  nowAdmin: "أصبحت الآن مشرفًا",
  renamed: "غيّر {who} اسم المجموعة إلى «{name}»",
  renamedYou: "غيّرت اسم المجموعة إلى «{name}»",
  createdSecret: "أنشأ {who} المجموعة",
  createdSecretYou: "أنشأت المجموعة",
  renamedSecret: "غيّر {who} اسم المجموعة",
  renamedSecretYou: "غيّرت اسم المجموعة",
  descriptionChanged: "غيّر {who} وصف المجموعة",
  descriptionChangedYou: "غيّرت وصف المجموعة",
  descriptionDeleted: "حذف {who} وصف المجموعة",
  descriptionDeletedYou: "حذفت وصف المجموعة",
  photoChanged: "غيّر {who} صورة المجموعة",
  photoChangedYou: "غيّرت صورة المجموعة",
  photoRemoved: "أزال {who} صورة المجموعة",
  photoRemovedYou: "أزلت صورة المجموعة",
  channelPhotoChanged: "غيّر {who} صورة القناة",
  channelPhotoChangedYou: "غيّرت صورة القناة",
  channelPhotoRemoved: "أزال {who} صورة القناة",
  channelPhotoRemovedYou: "أزلت صورة القناة",
  "rule.sendAdmins": "غيّر {who} إعدادات المجموعة: أصبح إرسال الرسائل للمشرفين فقط",
  "rule.sendAdminsYou": "غيّرت إعدادات المجموعة: أصبح إرسال الرسائل للمشرفين فقط",
  "rule.sendAll": "غيّر {who} إعدادات المجموعة: أصبح بإمكان جميع الأعضاء إرسال الرسائل",
  "rule.sendAllYou": "غيّرت إعدادات المجموعة: أصبح بإمكان جميع الأعضاء إرسال الرسائل",
  "rule.editInfoAdmins": "غيّر {who} إعدادات المجموعة: أصبح تعديل معلومات المجموعة للمشرفين فقط",
  "rule.editInfoAdminsYou": "غيّرت إعدادات المجموعة: أصبح تعديل معلومات المجموعة للمشرفين فقط",
  "rule.editInfoAll": "غيّر {who} إعدادات المجموعة: أصبح بإمكان جميع الأعضاء تعديل معلومات المجموعة",
  "rule.editInfoAllYou": "غيّرت إعدادات المجموعة: أصبح بإمكان جميع الأعضاء تعديل معلومات المجموعة",
  "rule.addMembersAdmins": "غيّر {who} إعدادات المجموعة: أصبحت إضافة الأشخاص للمشرفين فقط",
  "rule.addMembersAdminsYou": "غيّرت إعدادات المجموعة: أصبحت إضافة الأشخاص للمشرفين فقط",
  "rule.addMembersAll": "غيّر {who} إعدادات المجموعة: أصبح بإمكان جميع الأعضاء إضافة أشخاص",
  "rule.addMembersAllYou": "غيّرت إعدادات المجموعة: أصبح بإمكان جميع الأعضاء إضافة أشخاص",
  "rule.tagsAdmins": "{who} changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAdminsYou": "You changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAll": "{who} changed this group's settings to allow all members to set their own member tag", // en
  "rule.tagsAllYou": "You changed this group's settings to allow all members to set their own member tag", // en
  "historyShared": "{who} shared recent messages with {names}", // en
  "historySharedYou": "You shared recent messages with {names}", // en
  "historySharedWithYou": "{who} shared recent messages with you", // en
};
