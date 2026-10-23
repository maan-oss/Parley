import type { Translation } from "../../types";
import type { en } from "../../ns/groups";

export const he: Translation<typeof en> = {
  "invite.title": "הזמנה בקישור",
  "invite.subtitle": "כל מי שיש לו את הקישור יכול להצטרף",
  "invite.body": "כל מי שיש לו את הקישור הזה יכול להצטרף ל-{name} בלי לחכות שיוסיפו אותו. אפס את הקישור כדי שהקישור הישן יפסיק לעבוד.",
  "invite.copy": "העתק קישור",
  "invite.copied": "הקישור הועתק",
  "invite.shareText": "הצטרף ל-{name} ב-Parley",
  "invite.reset": "אפס קישור",
  "invite.resetDone": "נוצר קישור חדש. הקישור הישן כבר לא עובד.",
  "invite.message": "היכנס לקישור הזה כדי להצטרף לקבוצה שלי “{name}” ב-Parley: {url}",
  "invite.linkMessage": "היכנס לקישור הזה כדי להצטרף לקבוצה שלי ב-Parley: {url}",
  "join.invalidTitle": "קישור ההזמנה הזה כבר לא תקף",
  "join.invalidText": "בקש מאחד מחברי הקבוצה קישור חדש.",
  "join.members_one": "{count} חבר",
  "join.members_other": "{count} חברים",
  "join.already": "אתה כבר בקבוצה הזו.",
  "join.note": "הצטרפות תציג את השם שלך, כדי שהקבוצה תדע שהגעת.",
  "join.open": "פתח את הקבוצה",
  "join.joining": "מצטרף…",
  "join.join": "הצטרף לקבוצה",
  "join.request": "בקש להצטרף",
  "join.requestNote": "הקבוצה הזו מאשרת חברים חדשים. מנהל יחליט אם לאשר את הכניסה שלך.",
  "join.requested": "הבקשה נשלחה. מנהל יבדוק אותה.",
  "join.requestedNote": "תתקבל ברגע שמנהל יאשר אותך. אפשר לסגור את הדף הזה.",
  "community.title": "קהילות",
  "community.new": "קהילה חדשה",
  "community.name": "שם הקהילה",
  "community.about": "על מה היא? (לא חובה)",
  "community.description": "תיאור",
  "community.note": "אתה הופך להיות מנהל שלה. רק מנהלים יכולים לפרסם בערוץ ההכרזות שלה.",
  "community.create": "צור קהילה",
  "community.ready": "{name} מוכנה",
  "community.yours": "הקהילות שלך",
  "community.noDescription": "אין תיאור",
  "community.discover": "גילוי",
  "community.members_one": "{count} חבר",
  "community.members_other": "{count} חברים",
  "community.joinButton": "הצטרף",
  "community.joined": "הצטרפת ל-{name}",
  "community.empty": "עדיין אין קהילות. התחל אחת לקבוצת קבוצות, עם ערוץ הכרזות.",
  "community.notFound": "הקהילה לא נמצאה.",
  "community.heading": "קהילה",
  "community.groups_one": "{count} קבוצה",
  "community.groups_other": "{count} קבוצות",
  "community.groupsTitle": "קבוצות",
  "community.announcements": "הכרזות · רק מנהלים מפרסמים",
  "community.tapToJoin_one": "{count} חבר · הקש כדי להצטרף",
  "community.tapToJoin_other": "{count} חברים · הקש כדי להצטרף",
  "community.noGroups": "עדיין אין קבוצות.",
  "community.newGroup": "קבוצה חדשה בקהילה הזו",
  "community.leaveConfirm": "לעזוב את {name}? תעזוב גם את הקבוצות שלה.",
  "community.keep": "השאר",
  "community.leave": "עזוב",
  "community.leaveTitle": "עזיבת קהילה",
  "community.join": "הצטרף לקהילה",
  "admin.nameRequired": "לקבוצה צריך להיות שם.",
  "admin.editInfo": "ערוך פרטי קבוצה",
  "admin.editInfoText": "שנה את שם הקבוצה, התיאור והתמונה שלה.",
  "admin.send": "שליחת הודעות",
  "admin.sendText": "כתיבה בקבוצה. כולם עדיין יכולים לקרוא.",
  "admin.addMembers": "הוספת חברים",
  "admin.addMembersText": "הוסף אנשים ושתף את קישור ההזמנה של הקבוצה.",
  "admin.everyone": "כולם",
  "admin.onlyAdmins": "רק מנהלים",
  "admin.note": "למנהלים תמיד מותר לעשות את כל אלה. השינויים מופיעים בקבוצה לכולם.",
  "summary.none": "כולם יכולים לערוך פרטים, לשלוח הודעות ולהוסיף אנשים",
  "summary.e": "רק מנהלים יכולים לערוך פרטים",
  "summary.s": "רק מנהלים יכולים לשלוח הודעות",
  "summary.a": "רק מנהלים יכולים להוסיף אנשים",
  "summary.es": "רק מנהלים יכולים לערוך פרטים ולשלוח הודעות",
  "summary.ea": "רק מנהלים יכולים לערוך פרטים ולהוסיף אנשים",
  "summary.sa": "רק מנהלים יכולים לשלוח הודעות ולהוסיף אנשים",
  "summary.esa": "רק מנהלים יכולים לערוך פרטים, לשלוח הודעות ולהוסיף אנשים",
  "refused.titleOne": "לא הצלחנו להוסיף את {name}",
  "refused.titleMany_one": "לא הצלחנו להוסיף {count} אדם",
  "refused.titleMany_other": "לא הצלחנו להוסיף {count} אנשים",
  "refused.list": "אנשים שלא ניתן היה להוסיף",
  "refused.text_one": "אי אפשר להוסיף את {names} בגלל הגדרות הפרטיות שלהם.",
  "refused.text_other": "אי אפשר להוסיף את {names} בגלל הגדרות הפרטיות שלהם.",
  "refused.invite": "אפשר לשלוח להם קישור הזמנה פרטי כדי להצטרף במקום.",
  "refused.notNow": "לא עכשיו",
  "refused.sending": "שולח…",
  "refused.send": "שלח קישור הזמנה",
  "refused.sent": "קישור ההזמנה נשלח",
  "refused.sentTo_one": "קישור הזמנה נשלח ל-{count} אדם",
  "refused.sentTo_other": "קישור הזמנה נשלח ל-{count} אנשים",
  "refused.ok": "OK",
  "broadcast.recipients_one": "{count} נמען",
  "broadcast.recipients_other": "{count} נמענים",
  "broadcast.separator": ", ",
  "broadcast.namesMore": "{names} ועוד {count}",
  "broadcast.chosen": "נבחרו",
  "broadcast.remove": "הסר את {name}",
  "broadcast.search": "חפש באנשי הקשר שלך",
  "broadcast.loading": "טוען את אנשי הקשר שלך…",
  "broadcast.noMatch": "אין אנשי קשר שתואמים ל-“{query}”.",
  "broadcast.pickedOf": "נבחרו {count} מתוך {max}",
  "broadcast.noContacts": "עדיין אין אנשי קשר",
  "broadcast.noContactsText": "אנשים שאתה מדבר איתם, חולקים איתך קבוצה או שאתה מתקשר אליהם הם אנשי הקשר שלך. כשיהיו לך כמה, אפשר לשלוח להם שידור.",
  "broadcast.intro": "כל אחד מקבל את ההודעה שלך בצ'אט שלו איתך. אף אחד לא רואה מי עוד ברשימה, והתשובות חוזרות אליך בלבד.",
  "broadcast.listName": "שם הרשימה",
  "broadcast.recipientsHeading": "נמענים · {count}",
  "broadcast.create": "צור רשימת תפוצה",
  "broadcast.editRecipients": "ערוך נמענים",
  "broadcast.countOf": "{count} מתוך {max}",
  "broadcast.updated": "הנמענים עודכנו",
  "broadcast.deleteTitle": "למחוק את “{name}”?",
  "broadcast.deleteBody": "הרשימה והשרשור שלה יימחקו. הודעות שכבר נשלחו יישארו בצ'אט של כל אחד איתך.",
  "broadcast.deleteList": "מחק רשימה",
  "broadcast.deleted": "רשימת התפוצה נמחקה",
  "broadcast.gone": "רשימת התפוצה הזו כבר לא קיימת",
  "broadcast.goneText": "רשימת התפוצה הזו כבר לא קיימת.",
  "broadcast.kinds": "רשימות תפוצה יכולות לשלוח טקסט, תמונות והודעות קוליות.",
  "broadcast.noViewOnce": "אי אפשר לשלוח תמונות לצפייה חד-פעמית לרשימת תפוצה.",
  "broadcast.info": "פרטי רשימת התפוצה",
  "broadcast.rename": "שנה שם לרשימה",
  "broadcast.delete": "מחק רשימת תפוצה",
  "broadcast.label": "רשימת התפוצה {name}",
  "broadcast.sendingTo": "ההודעה נשלחת אל {recipients}. כל אחד מקבל אותה בצ'אט שלו איתך, ואף אחד לא רואה מי עוד ברשימה.",
  "broadcast.emptyTitle": "עדיין לא נשלח כלום",
  "broadcast.emptyText": "כתוב למטה כדי לשלוח הודעה, תמונה או הודעה קולית לכולם ברשימה הזו בבת אחת.",
  "broadcast.readBy": "נקרא על ידי",
  "broadcast.deliveredTo": "נמסר ל",
  "broadcast.notDelivered": "עדיין לא נמסר",
  "broadcast.groupCount": "{title} · {count}",
  "broadcast.sendingToList": "שולח אל {recipients}…",
  "broadcast.at": "{day} · {time}",
  "broadcast.backToList": "חזרה לרשימה",
  "broadcast.subtitle": "רשימת תפוצה · {recipients}",
  "broadcast.created": "נוצרה {when}",
  "broadcast.infoNote": "הודעות לרשימה הזו נשלחות לכל אחד בצ'אט שלו איתך. אף אחד לא רואה מי עוד ברשימה, והתשובות שלהם מגיעות אליך בלבד.",
  "broadcast.lists": "רשימות תפוצה",
  "broadcast.newList": "רשימה חדשה",
  "invite.qr": "קוד QR להצטרפות ל-{name}",
  "invite.scan": "סרוק עם מצלמת הטלפון כדי להצטרף ל-{name}.",
  "invite.sendTitle": "שלח את ההזמנה אל…",
  "invite.sent": "ההזמנה נשלחה ל-{chat}",
  "safety.subtitle": "Someone outside your contacts added you to this group", // en
  "safety.about": "About this group", // en
  "safety.addedBy": "{name} added you", // en
  "safety.notContact": "Not in your contacts", // en
  "safety.members_one": "{count} member", // en
  "safety.members_other": "{count} members", // en
  "safety.contactsIn_one": "{names} from your contacts is in it", // en
  "safety.contactsIn_other": "{count} of your contacts are in it, including {names}", // en
  "safety.noContacts": "None of your contacts are in it", // en
  "safety.made": "Made {when}", // en
  "safety.madeOn": "Made on {date}", // en
  "safety.community": "Part of the {name} community", // en
  "safety.warning": "Scammers add people to groups to share fake job offers, investment tips and links. If you don’t know who added you, leave without opening it.", // en
  "safety.exit": "Exit group", // en
  "safety.stay": "Stay", // en
  "safety.quiet": "Its messages stay hidden and it makes no sound until you choose.", // en
  "safety.left": "You left the group", // en
  "admin.tags": "Set member tags", // en
  "admin.tagsText": "Everyone: each member sets their own tag, and admins can set anyone’s. Only admins: only admins set tags.", // en
  "tags.yours": "Your member tag", // en
  "tags.addHint": "A short label beside your name here, like “Treasurer”", // en
  "tags.label": "Member tag", // en
  "tags.hint": "Everyone in the group sees it beside the name, on messages and in the member list. It’s sealed with the group’s key, as the group’s name is. Leave it empty to remove it.", // en
  "tags.forName": "{name}’s member tag", // en
  "tags.set": "Set member tag", // en
  "tags.edit": "Edit member tag", // en
  "tags.clear": "Remove member tag", // en
  "tags.saved": "Member tag saved", // en
  "tags.cleared": "Member tag removed", // en
  "tags.noKey": "This device can’t read this group’s key yet, so tags can’t be set from here.", // en
  "share.title": "Add {name}?", // en
  "share.lead": "{name} will be added to {group}.", // en
  "share.history": "Share recent messages", // en
  "share.none": "Don’t share", // en
  "share.day": "Last 24 hours", // en
  "share.week": "Last 7 days", // en
  "share.hundred": "Last 100 messages", // en
  "share.messages_one": "{count} message", // en
  "share.messages_other": "{count} messages", // en
  "share.countNone": "None", // en
  "share.note": "They’re shared from this device and sealed for {name}’s devices only: Parley’s server can’t read them. The group sees that you shared recent messages.", // en
  "share.add": "Add", // en
  "share.addShare": "Add and share", // en
  "share.done_one": "Added {name} and shared {count} recent message", // en
  "share.done_other": "Added {name} and shared {count} recent messages", // en
  "share.failed": "{name} was added, but the recent messages couldn’t be shared.", // en
};
