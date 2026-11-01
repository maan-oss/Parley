import type { Translation } from "../../types";
import type { en } from "../../ns/chats";

export const he: Translation<typeof en> = {
  "new.chooseContacts": "בחר אנשי קשר",
  "new.checkContacts_one": "בדוק {count} איש קשר",
  "new.checkContacts_other": "בדוק {count} אנשי קשר",
  "new.noNumbers": "לאף אחד מאנשי הקשר שלך אין מספר.",
  "new.contactsDenied": "Parley צריך גישה לאנשי הקשר שלך. אשר את הגישה בהגדרות הטלפון שלך.",
  "imported": "צ'אטים שיובאו",
  "new.fromContacts": "מאנשי הקשר בטלפון שלך",
  "new.fromContactsHint": "בדוק מספרים מאנשי הקשר שלך",
  "new.importing": "בודק…",
  "new.importNote": "Parley בודק את המספרים האלה פעם אחת, ולא שומר אף אחד מהם.",
  "new.importNone": "אף אחד מהמספרים האלה לא נמצא ב-Parley.",
  title: "צ'אטים",
  backToChats: "חזרה לצ'אטים",
  archived: "בארכיון",
  locked: "צ'אטים נעולים",
  starred: "הודעות עם כוכב",
  newChat: "צ'אט חדש",
  messageYourself: "שלח הודעה לעצמך",
  messageYourselfHint: "הערות ותזכורות לעצמך",
  hideList: "הסתר צ'אטים",
  showList: "הצג צ'אטים",
  lockAgain: "נעל צ'אטים שוב",
  lockedHidden: "הצ'אטים הנעולים מוסתרים שוב",
  lockedNote: "מוסתרים מהצ'אטים ומהחיפוש עד שתפתח אותם עם ה-PIN שלך. התראות מהם לא מציגות שמות או טקסט.",
  lockedNew: "צ'אטים נעולים, הודעות חדשות",
  typing: "מקליד/ה",
  typingNames_one: "{names} מקליד/ה",
  typingNames_other: "{names} מקלידים",
  recording: "מקליט/ה הקלטה",
  recordingNames_one: "{names} מקליט/ה הקלטה",
  recordingNames_other: "{names} מקליטים הקלטה",
  mentionYou: "@אותך",
  mentioned: "הזכירו אותך",
  unread_one: "{count} הודעה שלא נקראה",
  unread_other: "{count} הודעות שלא נקראו",
  unreadMuted_one: "{count} הודעה שלא נקראה, בהשתקה",
  unreadMuted_other: "{count} הודעות שלא נקראו, בהשתקה",
  selected_one: "{count} נבחר",
  selected_other: "{count} נבחרו",
  "filter.label": "סנן צ'אטים",
  "filter.all": "הכול",
  "filter.unread": "לא נקראו",
  "filter.groups": "קבוצות",
  "filter.personal": "אישיים",
  "folders.new": "תיקייה חדשה",
  "folders.edit": "ערוך תיקייה",
  "folders.name": "שם התיקייה",
  "folders.chats": "צ'אטים בתיקייה הזו",
  "folders.hint": "בחר אילו צ'אטים יופיעו בתיקייה הזו ברשימת הצ'אטים שלך.",
  "folders.delete": "מחק תיקייה",
  "folders.deleteTitle": "למחוק את התיקייה הזו?",
  "folders.deleteBody": "הצ'אטים שבה יישארו ברשימת הצ'אטים שלך. רק התיקייה תימחק.",
  "folders.deleteAction": "מחק",
  "folders.noChats": "התחל צ'אט קודם, ואז הוסף אותו לתיקייה.",
  "folders.limit": "הגעת למגבלת התיקיות. מחק אחת כדי ליצור חדשה.",
  "search.placeholder": "חפש או התחל צ'אט חדש",
  "search.locked": "חפש בצ'אטים נעולים",
  "search.label": "חפש צ'אטים",
  "search.clear": "נקה חיפוש",
  "menu.newGroup": "קבוצה חדשה",
  "menu.newBroadcast": "רשימת תפוצה חדשה",
  "menu.refresh": "רענן",
  "menu.markAllRead": "סמן הכול כנקרא",
  "menu.settings": "הגדרות צ'אט",
  "menu.keyboard": "קיצורי מקלדת",
  "shortcut.add": "הוסף קיצור דרך",
  "shortcut.remove": "הסר קיצור דרך",
  "shortcut.added": "קיצור הדרך נוסף",
  "shortcut.removed": "קיצור הדרך הוסר",
  "shortcut.list": "קיצורי דרך",
  "shortcut.open": "פתח את {name}",
  "row.pin": "נעץ צ'אט",
  "row.unpin": "בטל נעיצה",
  "row.markRead": "סמן כנקרא",
  "row.markUnread": "סמן כלא נקרא",
  "row.archive": "העבר לארכיון",
  "row.unarchive": "הוצא מהארכיון",
  "row.delete": "מחק צ'אט",
  "row.options": "אפשרויות עבור {name}",
  "swipe.pin": "נעץ",
  "swipe.unpin": "בטל נעיצה",
  "swipe.archive": "ארכיון",
  "swipe.restore": "שחזר",
  "empty.title": "עדיין אין צ'אטים",
  "empty.text": "מצא מישהו ב-Parley לפי שם, שם משתמש או מספר טלפון כדי להתחיל צ'אט.",
  "empty.action": "מצא מישהו",
  "empty.noMatch": "אין צ'אטים שתואמים ל-“{query}”.",
  "empty.archived": "אין צ'אטים בארכיון.",
  "empty.locked": "אין צ'אטים נעולים.",
  "empty.filter": "אין צ'אטים בסינון הזה.",
  "desktop.title": "Parley למחשב",
  "desktop.hint": "בחר צ'אט כדי להתחיל. השתמש ב-{keys} כדי לחפש בכל הצ'אטים וההודעות.",
  "desktop.signedIn": "מחובר בתור {name}",
  "keys.ctrl": "Ctrl",
  "keys.alt": "Alt",
  "keys.shift": "Shift",
  "keys.enter": "Enter",
  "keys.esc": "Esc",
  "keys.space": "רווח",
  "new.search": "שם, שם משתמש או טלפון",
  "new.broadcastHint": "הודעה אחת, נשלחת לכל אחד בצ'אט נפרד",
  "new.contacts": "אנשי הקשר שלך",
  "new.opening": "פותח…",
  "new.onParley": "ב-Parley",
  "new.noMatch": "אף אחד ב-Parley לא תואם לזה. בדוק את האיות, או בקש ממנו את שם המשתמש שלו.",
  "new.emptyText": "חפש לפי שם, שם משתמש או מספר טלפון. הם צריכים חשבון ב-Parley כדי לשוחח.",
  "group.search": "חפש אנשים",
  "group.selected": "נבחרו",
  "group.hint": "חפש אנשים ב-Parley כדי להוסיף אותם. אפשר להוסיף רק אנשים שיש להם חשבון.",
  "group.choose": "בחר לפחות אדם אחד",
  "group.name": "שם הקבוצה",
  "group.description": "תיאור (לא חובה)",
  "group.inCommunity": "הקבוצה הזו תהיה בתוך {name}.",
  "group.members_one": "חברים · {count}",
  "group.members_other": "חברים · {count}",
  "group.creating": "יוצר…",
  "group.create": "צור קבוצה",
  "group.created": "הקבוצה “{name}” נוצרה",
  "starredEmpty.title": "אין הודעות עם כוכב",
  "starredEmpty.text": "לחץ והחזק על הודעה, ואז בחר ב'סמן בכוכב'. היא תופיע כאן.",
  starredUnstar: "הסר כוכב מההודעה",
  "nav.label": "ראשי",
  "nav.chats": "צ'אטים",
  "nav.people": "אנשים",
  "nav.updates": "עדכונים",
  "nav.groups": "קבוצות",
  "nav.calls": "שיחות",
  "nav.settings": "הגדרות",
  "nav.updatesNew": "{label}, עדכונים חדשים",
  "nav.badgeMax": "{count}+",
  "nav.profile": "הפרופיל שלך",
  "nav.search": "חיפוש (Ctrl K)",
  "nav.themeLight": "ערכת נושא: בהירה",
  "nav.themeDark": "ערכת נושא: כהה",
  "nav.newChat": "התחל צ'אט חדש",
  "connection.connecting": "מתחבר…",
  "connection.waiting": "ממתין לרשת",
  "connection.back": "מחובר",
  "nav.unread_one": "{label}, הודעה {count} שלא נקראה",
  "nav.unread_other": "{label}, {count} הודעות שלא נקראו",
  "palette.placeholder": "חפש צ'אטים והודעות",
  "palette.noMessages": "עדיין אין הודעות",
  "palette.fromYou": "את/ה: {text}",
  "palette.contact": "איש קשר",
  "palette.group": "קבוצה",
  "palette.messageIn": "{chat} · {sender}",
  "palette.noMatch": "שום דבר לא תואם ל-“{query}”.",
  "palette.move": "ניווט",
  "palette.open": "פתח",
  "palette.toggle": "החלפה",
  "alert.locked": "הודעה חדשה בצ'אט נעול",
  "alert.newMessage": "הודעה חדשה",
  "alert.mentioned": "{name} הזכיר/ה אותך ב-{chat}",
  "alert.fromSender": "{name}: {text}",
  refreshed: "מעודכן",
  "search.archived": "חפש בצ'אטים בארכיון",
  "search.messages": "הודעות",
  "swipe.mute": "השתק",
  "swipe.unmute": "בטל השתקה",
  "swipe.read": "קרא",
  "swipe.unread": "לא נקרא",
  archivedKeep: "הצ'אטים האלה נשארים בארכיון כשמגיעות אליהם הודעות חדשות.",
  archivedReturn: "צ'אט חוזר לצ'אטים כשמגיעה אליו הודעה חדשה.",
  "palette.recent": "צ'אטים אחרונים",
  resizeList: "שנה גודל רשימת הצ'אטים",
  "empty.showAll": "הצג את כל הצ'אטים",
  "feedback.title": "דווח על תקלה",
  "feedback.intro": "ספר לנו מה השתבש",
  "feedback.category": "על מה מדובר?",
  "feedback.optional": "אופציונלי",
  "feedback.label": "מה קרה?",
  "feedback.placeholder": "למשל: אחרי שהעברתי צ'אט לארכיון, הרשימה הפסיקה להיגלל.",
  "feedback.tooShort": "הוסף כמה מילים על מה שקרה.",
  "feedback.limit": "שלחת כמה דיווחים בשעה האחרונה. נסה שוב מאוחר יותר.",
  "feedback.note": "נשלח יחד עם המסך שבו היית והדפדפן שלך, אבל לעולם לא עם ההודעות שלך.",
  "feedback.send": "שלח דיווח",
  "feedback.sending": "שולח…",
  "feedback.thanksTitle": "תודה שסיפרת לנו",
  "feedback.thanksText": "הדיווח שלך הגיע לצוות של Parley. אנחנו קוראים כל דיווח.",
  "feedback.cat.messages": "הודעות",
  "feedback.cat.chats": "רשימת צ'אטים",
  "feedback.cat.calls": "שיחות",
  "feedback.cat.groups": "קבוצות",
  "feedback.cat.looks": "נראה לא נכון",
  "feedback.cat.slow": "איטי או תקוע",
  "feedback.cat.other": "משהו אחר",
  "nav.feedback": "משוב",
  "nav.themeCurrent": "נוכחית",
  "menu.archive": "צ'אטים בארכיון",
  "menu.allReadDone": "כל הצ'אטים סומנו כנקראו",
  "menu.allReadAlready": "אין הודעות שלא נקראו",
  "nav.theme": "ערכת נושא",
  "nav.themeLightShort": "בהירה",
  "nav.themeDarkShort": "כהה",
  "recordingVideo": "מקליט/ה וידאו",
  "recordingVideoNames_one": "{names} מקליט/ה וידאו",
  "recordingVideoNames_other": "{names} מקליטים וידאו",
  "new.scanQr": "סרוק קוד QR",
  "new.scanQrHint": "שלח הודעה למישהו על ידי סריקת הקוד שלו",
  "contactLink.message": "הודעה",
  "contactLink.opening": "פותח…",
  "contactLink.notNow": "לא עכשיו",
  "contactLink.self": "זה קוד ה-QR שלך. אנשים סורקים אותו כדי לשלוח לך הודעה.",
  "contactLink.signedOut": "היכנס ל-Parley כדי לשלוח הודעה ל-{name}.",
  "contactLink.invalidTitle": "קוד ה-QR הזה כבר לא תקף",
  "contactLink.invalidText": "ייתכן שהוא אופס. בקש מהאדם את הקוד או הקישור הנוכחיים שלו.",
  "contactLink.openParley": "פתח את Parley",
  "requests.title": "Message requests", // en
  "requests.row_one": "Message requests, {count} waiting", // en
  "requests.row_other": "Message requests, {count} waiting", // en
  "requests.note": "Messages from people who aren’t in your contacts. They make no sound, and the sender won’t know you’ve read them until you accept.", // en
  "requests.search": "Search requests", // en
  "requests.empty": "No message requests", // en
  "requests.accept": "Accept", // en
  "requests.delete": "Delete", // en
  "requests.block": "Block", // en
  "requests.report": "Report", // en
  "requests.accepted": "{name} moved to Chats", // en
  "requests.deleted": "Request deleted", // en
  "requests.blocked": "{name} blocked", // en
  "requests.blockTitle": "Block {name}?", // en
  "requests.blockBody": "They won’t be able to message or call you, and this request is deleted.", // en
  "requests.panel": "Message request", // en
  "requests.notContact": "{name} isn’t in your contacts", // en
  "requests.noGroups": "No groups in common", // en
  "requests.oneGroup": "You’re both in {name}", // en
  "requests.groups_one": "{count} group in common", // en
  "requests.groups_other": "{count} groups in common", // en
  "requests.explain": "They won’t know you’ve read their messages until you accept. Replying accepts too.", // en
  "requests.scam": "Possible scam", // en
  "requests.addedBy": "Added by {name} · Tap to review", // en
  "requests.reviewGroup": "Waiting for you to review", // en
  "filter.favorites": "Favourites", // en
  "favorites.title": "Favourites", // en
  "favorites.add": "Add to Favourites", // en
  "favorites.remove": "Remove from Favourites", // en
  "favorites.added": "{name} added to Favourites", // en
  "favorites.removed": "{name} removed from Favourites", // en
  "favorites.full": "Favourites are full ({max}). Remove one first.", // en
  "favorites.edit": "Edit Favourites", // en
  "favorites.editNote": "The people and groups you pick, in your order. They show under Favourites in Chats, and the people at the top of Calls. Drag one by its handle to move it.", // en
  "favorites.none": "No favourites yet", // en
  "favorites.noneHint": "Add the people and groups you talk to most, to reach them in one tap.", // en
  "favorites.emptyText": "Add the chats you open most, and they wait here in your order.", // en
  "favorites.emptyAction": "Add favourites", // en
  "favorites.addTitle": "Add to Favourites", // en
  "favorites.addMore": "Add people or groups", // en
  "favorites.addOne": "Add {name}", // en
  "favorites.search": "Search chats", // en
  "favorites.noMatch": "No more chats to add", // en
  "favorites.count": "{shown} of {max}", // en
  "favorites.move": "Move {name}", // en
  "favorites.removeOne": "Remove {name} from Favourites", // en
  "favorites.group": "Group", // en
  "favorites.person": "Contact", // en
  "favorites.rowTitle": "Favourite", // en
  "favorites.rowHint": "Shown in Favourites", // en
  "search.groupsInCommon": "Groups in common", // en
  "search.withNames": "With {names}", // en
  "reminder.alertTitle": "Reminder", // en
  "reminder.alertBody": "You asked to be reminded about a message", // en
  "reminder.menu": "Remind me", // en
  "reminder.menuSet": "Reminder · {when}", // en
  "reminder.title": "Remind me about this message", // en
  "reminder.inHour": "In 1 hour", // en
  "reminder.tonight": "Tonight", // en
  "reminder.tomorrow": "Tomorrow morning", // en
  "reminder.custom": "Pick a day and time", // en
  "reminder.setAt": "Remind me {when}", // en
  "reminder.setFor": "Reminder set for {when}", // en
  "reminder.tomorrowAt": "Tomorrow, {time}", // en
  "reminder.dayAt": "{day}, {time}", // en
  "reminder.remove": "Remove reminder", // en
  "reminder.removed": "Reminder removed", // en
  "reminder.badTime": "Pick a time from a minute from now to a year ahead.", // en
  "reminder.note": "Only you see this reminder. What it’s about is sealed on your devices: Parley’s server keeps only when to remind you.", // en
  "reminder.body": "{name}: {text}", // en
  "reminder.bodyIn": "{name} in {chat}: {text}", // en
  "reminder.from": "A message from {name}", // en
  "reminder.fromIn": "A message from {name} in {chat}", // en
  "reminder.open": "Go to message", // en
  "reminder.dismiss": "Dismiss reminder", // en
  "reminder.gone": "This message is no longer in the chat", // en
  "reminder.set": "Reminder set", // en
  "reminder.yours": "Your message", // en
  "reminder.yoursIn": "Your message in {chat}", // en
  "update.ready": "Update ready", // en
  "update.restart": "Restart", // en
  "update.later": "Not now", // en
  "alerts.off": "Desktop alerts are off", // en
  "alerts.dismiss": "Dismiss", // en
  "select.start": "Select chats", // en
  "select.count": "{count} selected", // en
  "select.cancel": "Cancel selection", // en
  "select.bar": "Actions for the selected chats", // en
  "select.read": "Mark as read", // en
  "select.archive": "Archive", // en
  "select.favourite": "Favourite", // en
  "select.unfavourite": "Unfavourite", // en
  "select.mute": "Mute", // en
  "select.unmute": "Unmute", // en
  "select.delete": "Delete", // en
  "select.deleteTitle": "Delete the selected chats?", // en
  "select.deleteBody": "They leave your Chats list along with their messages. A group among them is left first.", // en
  "select.deleteAction": "Delete chats", // en
  "folders.addTo": "Add to folder", // en
  "folders.addToRow": "Pick a folder for this chat", // en
  "folders.addToHint": "Tick the folders this chat should show under.", // en
  "folders.addToNone": "You don’t have any folders yet. Make one, then add this chat to it.", // en
  "folders.saved": "Folders saved", // en
  "select.marked_one": "{count} chat marked as read", // en
  "select.marked_other": "{count} chats marked as read", // en
  "select.archived_one": "{count} chat archived", // en
  "select.archived_other": "{count} chats archived", // en
  "select.deleted_one": "{count} chat deleted", // en
  "select.deleted_other": "{count} chats deleted", // en
  "select.muted_one": "{count} chat muted", // en
  "select.muted_other": "{count} chats muted", // en
  "select.unmuted_one": "{count} chat unmuted", // en
  "select.unmuted_other": "{count} chats unmuted", // en
  "select.favourited_one": "{count} chat added to favourites", // en
  "select.favourited_other": "{count} chats added to favourites", // en
  "select.unfavourited_one": "{count} chat taken out of favourites", // en
  "select.unfavourited_other": "{count} chats taken out of favourites", // en
  "alert.reacted": "Reacted to your message", // en
};
