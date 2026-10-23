import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const he: Translation<typeof en> = {
  created: "הקבוצה “{name}” נוצרה על ידי {who}",
  createdYou: "יצרת את הקבוצה “{name}”",
  added: "{who} הוסיף/ה את {names}",
  addedYou: "הוספת את {names}",
  addedYouTo: "{who} הוסיף/ה אותך",
  joinedByLink: "{who} הצטרף/ה באמצעות קישור הזמנה",
  joinedByLinkYou: "הצטרפת באמצעות קישור הזמנה",
  left: "{who} עזב/ה",
  leftYou: "עזבת",
  removed: "{who} הסיר/ה את {them}",
  removedYou: "הסרת את {them}",
  removedYouBy: "{who} הסיר/ה אותך",
  madeYouAdmin: "{who} הפך/ה אותך למנהל/ת",
  dismissedYouAdmin: "{who} הסיר/ה אותך מתפקיד מנהל/ת",
  noLongerAdmin: "אינך עוד מנהל/ת",
  nowAdmin: "הפכת למנהל/ת",
  renamed: "שם הקבוצה שונה ל-“{name}” על ידי {who}",
  renamedYou: "שינית את שם הקבוצה ל-“{name}”",
  createdSecret: "הקבוצה נוצרה על ידי {who}",
  createdSecretYou: "יצרת את הקבוצה",
  renamedSecret: "שם הקבוצה שונה על ידי {who}",
  renamedSecretYou: "שינית את שם הקבוצה",
  descriptionChanged: "התיאור של הקבוצה שונה על ידי {who}",
  descriptionChangedYou: "שינית את התיאור של הקבוצה",
  descriptionDeleted: "התיאור של הקבוצה נמחק על ידי {who}",
  descriptionDeletedYou: "מחקת את התיאור של הקבוצה",
  photoChanged: "תמונת הקבוצה הוחלפה על ידי {who}",
  photoChangedYou: "החלפת את תמונת הקבוצה",
  photoRemoved: "תמונת הקבוצה הוסרה על ידי {who}",
  photoRemovedYou: "הסרת את תמונת הקבוצה",
  channelPhotoChanged: "תמונת הערוץ הוחלפה על ידי {who}",
  channelPhotoChangedYou: "החלפת את תמונת הערוץ",
  channelPhotoRemoved: "תמונת הערוץ הוסרה על ידי {who}",
  channelPhotoRemovedYou: "הסרת את תמונת הערוץ",
  "rule.sendAdmins": "הגדרות הקבוצה שונו על ידי {who} כך שרק מנהלים יוכלו לשלוח הודעות לקבוצה",
  "rule.sendAdminsYou": "שינית את הגדרות הקבוצה כך שרק מנהלים יוכלו לשלוח הודעות לקבוצה",
  "rule.sendAll": "הגדרות הקבוצה שונו על ידי {who} כך שכל החברים יוכלו לשלוח הודעות לקבוצה",
  "rule.sendAllYou": "שינית את הגדרות הקבוצה כך שכל החברים יוכלו לשלוח הודעות לקבוצה",
  "rule.editInfoAdmins": "הגדרות הקבוצה שונו על ידי {who} כך שרק מנהלים יוכלו לערוך את פרטי הקבוצה",
  "rule.editInfoAdminsYou": "שינית את הגדרות הקבוצה כך שרק מנהלים יוכלו לערוך את פרטי הקבוצה",
  "rule.editInfoAll": "הגדרות הקבוצה שונו על ידי {who} כך שכל החברים יוכלו לערוך את פרטי הקבוצה",
  "rule.editInfoAllYou": "שינית את הגדרות הקבוצה כך שכל החברים יוכלו לערוך את פרטי הקבוצה",
  "rule.addMembersAdmins": "הגדרות הקבוצה שונו על ידי {who} כך שרק מנהלים יוכלו להוסיף אחרים לקבוצה",
  "rule.addMembersAdminsYou": "שינית את הגדרות הקבוצה כך שרק מנהלים יוכלו להוסיף אחרים לקבוצה",
  "rule.addMembersAll": "הגדרות הקבוצה שונו על ידי {who} כך שכל החברים יוכלו להוסיף אחרים לקבוצה",
  "rule.addMembersAllYou": "שינית את הגדרות הקבוצה כך שכל החברים יוכלו להוסיף אחרים לקבוצה",
  "rule.tagsAdmins": "{who} changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAdminsYou": "You changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAll": "{who} changed this group's settings to allow all members to set their own member tag", // en
  "rule.tagsAllYou": "You changed this group's settings to allow all members to set their own member tag", // en
  "historyShared": "{who} shared recent messages with {names}", // en
  "historySharedYou": "You shared recent messages with {names}", // en
  "historySharedWithYou": "{who} shared recent messages with you", // en
};
