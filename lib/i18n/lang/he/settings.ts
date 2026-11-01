import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const he: Translation<typeof en> = {
  "import.contacts.title": "אנשי קשר מקובץ",
  "import.contacts.text": "השתמשו בקובץ אנשי קשר (.vcf) מהטלפון, מ-iCloud או מ-Google Contacts.",
  "import.contacts.choose": "בחרו קובץ אנשי קשר",
  "import.contacts.count_one": "{count} איש קשר עם מספר",
  "import.contacts.count_other": "{count} אנשי קשר עם מספר",
  "import.contacts.find": "חפשו ב-Parley",
  "import.contacts.error": "אין בקובץ הזה אנשי קשר עם מספר.",
  "import.row.title": "ייבוא צ'אטים",
  "import.row.sub": "ייבוא צ'אטים מ-WhatsApp או Telegram",
  "import.title": "צ'אטים שיובאו",
  "import.empty.title": "אין צ'אטים שיובאו",
  "import.empty.text": "צ'אטים שאתה מייבא מוצפנים מקצה לקצה. הם מופיעים בכל המכשירים שלך, ו-Parley לא יכול לקרוא אותם.",
  "import.count_one": "{count} הודעה",
  "import.count_other": "{count} הודעות",
  "import.files_one": "{count} קובץ",
  "import.files_other": "{count} קבצים",
  "import.choose": "בחר קובץ",
  "import.another": "בחר קובץ אחר",
  "import.reading": "הקובץ נקרא…",
  "import.review.title": "בחר מה לייבא",
  "import.review.text": "סמן את הצ'אטים שברצונך לייבא. לאחר מכן בחר את השם שלך בכל אחד מהם.",
  "import.review.me": "איזה שם הוא שלך?",
  "import.review.notSure": "לא בטוח",
  "import.review.import_one": "ייבוא {count} צ'אט",
  "import.review.import_other": "ייבוא {count} צ'אטים",
  "import.review.none": "בחר צ'אט",
  "import.saving": "מייבא… {done} מתוך {total}",
  "import.done.title": "הצ'אטים יובאו",
  "import.done.text": "הם כאן עכשיו, ומגיעים למכשירים האחרים שלך כשהם מסתנכרנים.",
  "import.missing_one": "{count} קובץ לא היה בייצוא, לכן אי אפשר להציג אותו.",
  "import.missing_other": "{count} קבצים לא היו בייצוא, לכן אי אפשר להציג אותם.",
  "import.error.notExport": "זה לא ייצוא מ-WhatsApp או מ-Telegram.",
  "import.error.read": "Parley לא הצליח לקרוא את הקובץ הזה.",
  "import.viewer.note": "מוצפן מקצה לקצה. Parley לא יכול לקרוא את הצ'אטים האלה, והם מופיעים בכל המכשירים שלך.",
  "import.syncing": "שולח למכשירים האחרים שלך…",
  "import.media.missing": "לא בייצוא",
  "import.media.open": "פתח",
  "import.remove": "הסר צ'אט",
  "import.remove.title": "להסיר את הצ'אט הזה?",
  "import.remove.text": "הוא יוסר מהמכשיר הזה ומהמכשירים האחרים שלך. קובץ הייצוא שלך לא משתנה.",
  "import.remove.confirm": "הסר",
  "import.how.title": "איך מייצאים",
  "import.how.whatsapp": "ב-WhatsApp, פתח את הצ'אט ובחר ייצוא צ'אט. בחר כלול מדיה כדי לייבא תמונות והודעות קוליות, ואז שמור את הקובץ.",
  "import.how.telegram": "ב-Telegram Desktop, בחר ייצוא היסטוריית צ'אט ובחר JSON. לאחר מכן בחר כאן את הקובץ הזה.",
  "privacy.messagesQuestion": "מי יכול לשלוח לך הודעות",
  "privacy.messagesNote": "מי שלא יכול לשלוח לך הודעות יקבל הודעה על כך כשינסה להתחיל צ'אט.",
  "privacy.noMessagesSub": "אף אחד לא יכול להתחיל צ'אט איתך",
  "backup.sub": "שמור את ההודעות שלך בקובץ שרק המשפט הסודי שלך פותח",
  "backup.saveTitle": "שמור גיבוי",
  "backup.saveBody": "Parley כותב את ההודעות שהדפדפן הזה קרא לקובץ אחד, ומצפין אותו במשפט הסודי שלך. Parley לא שומר את הקובץ. אם תאבד את המשפט הסודי, אי אפשר יהיה לפתוח את הגיבוי.",
  "backup.passphrase": "משפט סודי",
  "backup.again": "הקלד שוב",
  "backup.save": "שמור גיבוי",
  "backup.saving": "יוצר גיבוי…",
  "backup.saved_one": "נשמר גיבוי של {count} הודעה.",
  "backup.saved_other": "נשמר גיבוי של {count} הודעות.",
  "backup.restoreTitle": "שחזר גיבוי",
  "backup.restoreBody": "בחר קובץ גיבוי והזן את המשפט הסודי שלו. ההודעות יחזרו לדפדפן הזה, והעמוד ייטען מחדש.",
  "backup.file": "קובץ גיבוי",
  "backup.restore": "שחזר",
  "backup.restoring": "משחזר…",
  "backup.restored_one": "שוחזרה {count} הודעה. טוען מחדש…",
  "backup.restored_other": "שוחזרו {count} הודעות. טוען מחדש…",
  "section.chatBackup": "גיבוי צ'אטים",
  "chatBackup.row": "גיבוי צ'אטים",
  "chatBackup.rowOff": "כבוי",
  "chatBackup.rowLast": "גיבוי אחרון: {when}",
  "chatBackup.rowNone": "פועל, הגיבוי הראשון עדיין לא הושלם",
  "chatBackup.offTitle": "גבה את הצ'אטים שלך",
  "chatBackup.offBody": "קבל בחזרה את ההודעות שלך אם איבדת או החלפת טלפון, בלי צורך במכשיר אחר. רק מפתח השחזור או מפתח הגישה שלך יכולים לפתוח את הגיבוי. Parley לא יכול.",
  "chatBackup.turnOn": "הפעל גיבוי",
  "chatBackup.onTitle": "הצ'אטים שלך מגובים",
  "chatBackup.noneYetTitle": "הגיבוי פועל",
  "chatBackup.noneYet": "הגיבוי הראשון עדיין לא הושלם.",
  "chatBackup.lastBackup": "גיבוי אחרון",
  "chatBackup.size": "גודל",
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "נוצר במכשיר הזה",
  "chatBackup.madeOn": "נוצר ב-{device}",
  "chatBackup.otherDevice": "{device} יוצר את הגיבויים שלך. גבה עכשיו כדי ליצור אותם במכשיר הזה במקום.",
  "chatBackup.deviceGone": "המכשיר שיצר את הגיבויים שלך התנתק. גבה עכשיו כדי להמשיך מהמכשיר הזה.",
  "chatBackup.olderOnServer": "השרת של Parley מציג גיבוי ישן יותר מהאחרון שהמכשיר הזה יצר, ולכן הגיע הזמן לגיבוי חדש.",
  "chatBackup.backUpNow": "גבה עכשיו",
  "chatBackup.preparing": "מצפין את ההודעות שלך…",
  "chatBackup.backingUp": "מגבה… {percent}",
  "chatBackup.sent": "נשלחו {size}, מוצפן מקצה לקצה",
  "chatBackup.finishing": "מסיים…",
  "chatBackup.doneToast": "הצ'אטים שלך גובו.",
  "chatBackup.settings": "גיבוי",
  "chatBackup.frequency": "גיבוי אוטומטי",
  "chatBackup.daily": "יומי",
  "chatBackup.dailySub": "פעם ביום, כש-Parley פתוח",
  "chatBackup.weekly": "שבועי",
  "chatBackup.weeklySub": "פעם בשבוע, כש-Parley פתוח",
  "chatBackup.monthly": "חודשי",
  "chatBackup.monthlySub": "פעם בחודש, כש-Parley פתוח",
  "chatBackup.off": "כבוי",
  "chatBackup.offSub": "רק כשאתה מקיש על ״גבה עכשיו״",
  "chatBackup.videos": "כלול סרטונים",
  "chatBackup.videosOn": "סרטונים מתנגנים בטלפון חדש",
  "chatBackup.videosOff": "סרטונים נשארים נעולים בטלפון חדש",
  "chatBackup.wifi": "גיבוי ב-Wi-Fi בלבד",
  "chatBackup.wifiOn": "גיבויים אוטומטיים ממתינים ל-Wi-Fi",
  "chatBackup.wifiOff": "גיבויים אוטומטיים משתמשים גם בנתונים ניידים",
  "chatBackup.settingsNote": "גיבוי כולל את הטקסט של ההודעות שלך ואת המפתחות לתמונות, לסרטונים ולמסמכים שלך. הקבצים עצמם נשארים בשרת של Parley, מוצפנים, כך שהגיבוי נשאר קטן.",
  "chatBackup.protection": "הצפנה מקצה לקצה",
  "chatBackup.byKey": "מוגן במפתח שחזור",
  "chatBackup.byKeySub": "המפתח בן 64 הספרות שלך פותח אותו",
  "chatBackup.byPasskey": "מוגן במפתח גישה",
  "chatBackup.byPasskeySub": "טביעת האצבע, הפנים או נעילת המסך שלך פותחות אותו",
  "chatBackup.protectionNote": "Parley לא יכול לפתוח את הגיבוי שלך או לאפס את המפתח שלו. בלי המפתח או מפתח הגישה שלך, אי אפשר לשחזר את הגיבוי.",
  "chatBackup.changeTitle": "שינוי ההגנה",
  "chatBackup.changeKey": "החלף מפתח שחזור",
  "chatBackup.changeKeySub": "קבל מפתח חדש. הישן יפסיק לעבוד.",
  "chatBackup.usePasskey": "השתמש במפתח גישה במקום",
  "chatBackup.usePasskeySub": "פתח אותו עם טביעת אצבע, פנים או נעילת מסך",
  "chatBackup.useKey": "השתמש במפתח שחזור במקום",
  "chatBackup.useKeySub": "מפתח בן 64 ספרות שעובד בכל טלפון",
  "chatBackup.changeNote": "הגיבוי שלך מוצפן מחדש מיד. ההגנה הישנה מפסיקה לעבוד ברגע שזה מסתיים.",
  "chatBackup.restoreRow": "שחזור מגיבוי",
  "chatBackup.restoreRowSub": "החזר הודעות מהגיבוי שלך במכשיר הזה",
  "chatBackup.fileGroup": "קובץ גיבוי",
  "chatBackup.fileRow": "קובץ גיבוי",
  "chatBackup.turnOff": "כבה גיבוי",
  "chatBackup.turnOffSub": "מוחק את הגיבוי שלך מהשרת של Parley",
  "chatBackup.turnOffTitle": "לכבות את גיבוי הצ'אטים?",
  "chatBackup.turnOffBody": "הגיבוי שלך נמחק עכשיו מהשרת של Parley. ההודעות במכשירים שלך נשארות.",
  "chatBackup.turnOffAction": "כבה",
  "chatBackup.turnedOff": "גיבוי הצ'אטים כבוי. הגיבוי שלך נמחק.",
  "chatBackup.protectTitle": "הגן על הגיבוי שלך",
  "chatBackup.protectBody": "בחר מה פותח את הגיבוי שלך. Parley לא יכול לפתוח אותו ולא יכול לאפס אותו בשבילך.",
  "chatBackup.passkeyOption": "מפתח גישה",
  "chatBackup.passkeyOptionSub": "טביעת האצבע, הפנים או נעילת המסך שלך. הכי טוב כשמפתחות הגישה שלך עוברים איתך לטלפון חדש.",
  "chatBackup.passkeyNo": "הדפדפן הזה לא יכול לנעול גיבוי באמצעות מפתח גישה.",
  "chatBackup.keyOption": "מפתח שחזור בן 64 ספרות",
  "chatBackup.keyOptionSub": "רשום אותו או שמור אותו במנהל סיסמאות. עובד בכל טלפון.",
  "chatBackup.recommended": "מומלץ",
  "chatBackup.continue": "המשך",
  "chatBackup.keyTitle": "מפתח השחזור שלך",
  "chatBackup.keyBody": "רשום אותו או שמור אותו במקום בטוח, הרחק מהטלפון הזה. תצטרך אותו כדי לשחזר את הצ'אטים שלך, ו-Parley לא יכול להציג אותו שוב.",
  "chatBackup.keyAria": "מפתח שחזור, 16 קבוצות של 4 ספרות",
  "chatBackup.copy": "העתק",
  "chatBackup.copied": "המפתח הועתק. הדבק אותו במקום בטוח.",
  "chatBackup.download": "שמור כקובץ",
  "chatBackup.saved": "שמרתי אותו",
  "chatBackup.group": "קבוצה {n}",
  "chatBackup.groupDigits": "קבוצה {n}: {digits}",
  "chatBackup.confirmTitle": "אשר את המפתח שלך",
  "chatBackup.confirmBody": "הקלד את קבוצות {a} ו-{b} של מפתח השחזור שלך, כדי שנדע שיש לך אותו.",
  "chatBackup.confirmWrong": "זה לא תואם את המפתח שלך. בדוק את שתי הקבוצות האלה ונסה שוב.",
  "chatBackup.showAgain": "הצג מפתח",
  "chatBackup.confirm": "הפעל גיבוי",
  "chatBackup.confirmChange": "השתמש במפתח החדש",
  "chatBackup.passkeyWaiting": "השתמש במפתח הגישה שלך כדי לנעול את הגיבוי…",
  "chatBackup.passkeyName": "גיבוי צ'אטים",
  "chatBackup.keyFileTitle": "גיבוי צ'אטים של Parley: מפתח שחזור עבור @{handle}",
  "chatBackup.keyFileNote": "שמור את זה במקום בטוח, הרחק מהטלפון שלך. זה פותח את גיבוי הצ'אטים שלך, ו-Parley לא יכול לאפס אותו.",
  "chatBackup.restoreTitle": "שחזור הצ'אטים שלך",
  "chatBackup.restoreFrom": "גיבוי מ-{when}",
  "chatBackup.restoreSize": "{size}, נוצר ב-{device}",
  "chatBackup.restoreBody": "הזן את מפתח השחזור ששמרת כשהפעלת את הגיבוי.",
  "chatBackup.restorePasskeyBody": "הגיבוי הזה נעול במפתח גישה. השתמש בו כדי לשחזר את הצ'אטים שלך.",
  "chatBackup.keyLabel": "מפתח שחזור",
  "chatBackup.keyPlaceholder": "64 ספרות",
  "chatBackup.keyCount": "{count} מתוך 64 ספרות",
  "chatBackup.restore": "שחזר",
  "chatBackup.restorePasskey": "שחזר עם מפתח גישה",
  "chatBackup.notNow": "לא עכשיו",
  "chatBackup.checking": "בודק את המפתח שלך…",
  "chatBackup.downloading": "{got} מתוך {total}",
  "chatBackup.restoring": "משחזר… {percent}",
  "chatBackup.restoredTitle": "הצ'אטים שוחזרו",
  "chatBackup.restored_one": "{count} הודעה חזרה מהגיבוי שלך.",
  "chatBackup.restored_other": "{count} הודעות חזרו מהגיבוי שלך.",
  "chatBackup.restored_two": "{count} הודעות חזרו מהגיבוי שלך.",
  "chatBackup.restoredNone": "כל מה שבגיבוי שלך כבר היה במכשיר הזה.",
  "chatBackup.restoredNote": "הודעה שהגיעה אחרי {when} מוצגת כ״ממתין להודעה הזו״ עד שתקיש על ״בקש שוב״, כדי שהטלפון של השולח ישלח אותה מחדש.",
  "chatBackup.close": "סיום",
  "chatBackup.unlockTitle": "גבה מהמכשיר הזה",
  "chatBackup.unlockBody": "הזן את מפתח השחזור שלך פעם אחת, כדי שהמכשיר הזה יוכל ליצור את הגיבויים שלך.",
  "chatBackup.unlockPasskeyBody": "השתמש במפתח הגישה שלך פעם אחת, כדי שהמכשיר הזה יוכל ליצור את הגיבויים שלך.",
  "chatBackup.unlock": "המשך",
  "chatBackup.unlockPasskey": "השתמש במפתח גישה",
  "chatBackup.offerOther": "אפשר גם לאשר את המכשיר הזה בטלפון או במחשב שמחוברים לחשבון.",
  "back": "חזרה להגדרות",
  "title": "הגדרות",
  "section.account": "חשבון",
  "section.privacy": "פרטיות",
  "section.devices": "מכשירים מקושרים",
  "section.chats": "צ'אטים",
  "section.notifications": "התראות",
  "section.appearance": "Appearance preferences",
  "section.accessibility": "נגישות",
  "section.storage": "הנתונים שלך",
  "section.help": "עזרה ואודות",
  "section.notFound": "לא נמצא",
  "section.missing": "דף ההגדרות הזה אינו קיים.",
  "appearance.theme": "ערכת נושא",
  "appearance.themeLight": "בהיר",
  "appearance.themeDark": "כהה",
  "appearance.languageHint": "התפריטים והתוויות משתנים מיד. הודעות נשארות בשפה שבה נכתבו.",
  "home.aboutEmpty": "הוסף שורת אודות",
  "home.accountSub": "תמונה, שם, שם משתמש, טלפון, סיסמה, הנתונים שלך",
  "home.privacySub": "נראה לאחרונה, תמונה, אודות, קבוצות, סטטוס, אישורי קריאה, אנשים חסומים",
  "home.devicesSub": "היכן אתה מחובר, קשר מכשיר חדש",
  "home.chatsSub": "צ'אטים חדשים, ארכיון, מדיה, צ'אטים נעולים",
  "home.notificationsSub": "הודעות, קבוצות, שיחות, צליל הודעה",
  "home.accessibilitySub": "תנועה, גודל טקסט, ניגודיות",
  "home.helpSub": "שאלות, קיצורי מקלדת, מה Parley עדיין לא עושה",
  "home.signOut": "התנתק",
  "home.signingOut": "מתנתק…",
  "home.signOutTitle": "להתנתק מ-Parley?",
  "home.signOutBody": "הדפדפן הזה ישכח את הצ'אטים והמפתחות שלך. אפשר להתחבר שוב בכל עת.",
  "home.signOutAction": "התנתק",
  "home.signedInAs": "מחובר בתור {handle}",
  "account.photoUpdated": "תמונת הפרופיל עודכנה",
  "account.photoRemoved": "תמונת הפרופיל הוסרה",
  "account.name": "שם",
  "account.about": "אודות",
  "account.saveProfile": "שמור פרופיל",
  "account.profileSaved": "הפרופיל נשמר",
  "account.saving": "שומר…",
  "profile.editName": "ערוך שם",
  "profile.editAbout": "ערוך אודות",
  "profile.addAbout": "הוסף שורה על עצמך",
  "profile.hint": "הקש על השם, על השורה או על הבאנר שלך כדי לשנות אותם.",
  "profile.bannerUpdated": "הבאנר עודכן",
  "profile.bannerRemoved": "הבאנר הוסר",
  "qr.open": "קוד QR",
  "qr.title": "קוד QR",
  "qr.mine": "הקוד שלי",
  "qr.scan": "סרוק קוד",
  "qr.contact": "איש קשר ב-Parley",
  "qr.codeLabel": "קוד QR לשליחת הודעה ל-{name} ב-Parley",
  "qr.private": "קוד ה-QR שלך פרטי. כל מי שתשתף איתו את הקוד יוכל לסרוק אותו ולשלוח לך הודעה, גם אם רק אנשי הקשר שלך יכולים לשלוח לך הודעות.",
  "qr.copyLink": "העתק קישור",
  "qr.copied": "הקישור הועתק",
  "qr.shareText": "שלח הודעה ל-{name} ב-Parley",
  "qr.reset": "אפס את קוד ה-QR",
  "qr.resetTitle": "לאפס את קוד ה-QR שלך?",
  "qr.resetBody": "קוד ה-QR והקישור הנוכחיים שלך יפסיקו לעבוד. כל מי שיש לו אותם יצטרך את הקוד החדש שלך.",
  "qr.resetAction": "אפס",
  "qr.resetDone": "קוד ה-QR אופס",
  "qr.pointCamera": "כוון את המצלמה אל קוד QR של Parley",
  "qr.scanHint": "סרוק קוד QR של Parley של מישהו כדי לראות מי זה ולשלוח לו הודעה.",
  "qr.fromPhoto": "סרוק מתמונה",
  "qr.scanAgain": "סרוק שוב",
  "qr.reading": "קורא את התמונה…",
  "bump.open": "הצמד כדי לשתף",
  "bump.title": "הצמד כדי לשתף",
  "bump.listenTitle": "גע בטלפונים זה בזה",
  "bump.timeout": "לא הגיע טלפון קרוב מספיק",
  "bump.again": "נסה שוב",
  "bump.noSound": "הדפדפן הזה לא יכול לשתף באמצעות צליל",
  "bump.micOff": "אשר גישה למיקרופון כדי ש-Parley יוכל להצמיד",
  "bump.save": "שמור איש קשר",
  "bump.notNow": "לא עכשיו",
  "bump.saved": "נשמר לאנשי הקשר שלך",
  "username.title": "שם משתמש",
  "username.changed": "שם המשתמש שלך הוא עכשיו {handle}",
  "username.wait": "שינית לאחרונה את שם המשתמש שלך. אפשר לשנות אותו שוב ב-{date}.",
  "username.invalid": "השתמש ב-3 עד 24 אותיות לטיניות קטנות, ספרות, נקודות או קווים תחתונים.",
  "username.rules": "3 עד 24 אותיות לטיניות קטנות, ספרות, נקודות או קווים תחתונים. אפשר לשנות פעם בכל 14 ימים.",
  "username.change": "שנה שם משתמש",
  "phone.title": "מספר טלפון",
  "phone.placeholder": "לא חובה, למשל +61 400 000 000",
  "phone.hint": "אנשים יכולים למצוא אותך לפי המספר כשהם מחפשים ב-Parley. המספר שלך לעולם לא מוצג לאף אחד בתוצאות החיפוש.",
  "phone.save": "שמור מספר",
  "phone.saved": "מספר הטלפון נשמר",
  "phone.removed": "מספר הטלפון הוסר",
  "password.title": "סיסמה",
  "password.mismatch": "הסיסמאות החדשות אינן תואמות.",
  "password.changed": "הסיסמה שונתה. מכשירים אחרים נותקו.",
  "password.current": "הסיסמה הנוכחית",
  "password.newPlaceholder": "סיסמה חדשה ({min} תווים או יותר)",
  "password.new": "סיסמה חדשה",
  "password.againPlaceholder": "הקלד שוב את הסיסמה החדשה",
  "password.confirm": "אשר סיסמה חדשה",
  "password.changing": "משנה…",
  "password.change": "שנה סיסמה",
  "twoStep.title": "אימות דו-שלבי",
  "passkeys.title": "מפתחות גישה",
  "passkeys.intro": "היכנס עם טביעת אצבע, זיהוי פנים או נעילת המסך, במקום עם הסיסמה שלך.",
  "passkeys.none": "אין עדיין מפתחות גישה.",
  "passkeys.addedOn": "נוסף ב-{date}",
  "passkeys.lastUsed": "נעשה בו שימוש לאחרונה ב-{date}",
  "passkeys.neverUsed": "עוד לא נעשה בו שימוש",
  "passkeys.namePlaceholder": "תן למפתח הגישה הזה שם",
  "passkeys.add": "הוסף מפתח גישה",
  "passkeys.remove": "הסר",
  "passkeys.removeTitle": "להסיר את מפתח הגישה הזה?",
  "passkeys.removeText": "לא תוכל יותר להיכנס באמצעותו.",
  "passkeys.removed": "מפתח הגישה הוסר",
  "passkeys.added": "מפתח הגישה נוסף",
  "passkeys.unsupported": "הדפדפן הזה לא יכול להשתמש במפתחות גישה.",
  "passkeys.defaultName": "מפתח גישה",
  "twoStep.turnedOn": "אימות דו-שלבי פועל",
  "twoStep.turnedOff": "אימות דו-שלבי כבוי",
  "twoStep.checking": "בודק…",
  "twoStep.onText": "פועל. כניסה דורשת קוד מאפליקציית האימות שלך.",
  "twoStep.yourPassword": "הסיסמה שלך",
  "twoStep.passwordLabel": "סיסמה לכיבוי אימות דו-שלבי",
  "twoStep.turnOff": "כבה",
  "twoStep.turnOffButton": "כבה אימות דו-שלבי",
  "twoStep.setupText": "הוסף את המפתח הזה לאפליקציית אימות, ואז הזן את הקוד בן ששת הספרות שהיא מציגה.",
  "twoStep.copyKey": "העתק מפתח הגדרה",
  "twoStep.keyCopied": "מפתח ההגדרה הועתק",
  "twoStep.codePlaceholder": "קוד בן 6 ספרות",
  "twoStep.codeLabel": "קוד מהאפליקציה שלך",
  "twoStep.turnOn": "הפעל",
  "twoStep.offText": "כבוי. הוסף שלב שני כדי להיכנס ממכשיר חדש.",
  "twoStep.setUp": "הגדר",
  "recovery.title": "קוד שחזור",
  "recovery.created": "נוצר קוד שחזור חדש. הקוד הישן כבר לא עובד.",
  "recovery.text": "השתמש בקוד הזה עם שם המשתמש שלך כדי לאפס סיסמה ששכחת. יצירת קוד חדש גורמת לקוד הישן להפסיק לעבוד.",
  "recovery.passwordLabel": "סיסמה ליצירת קוד שחזור חדש",
  "recovery.createCode": "צור קוד חדש",
  "recovery.createNew": "צור קוד שחזור חדש",
  "recovery.sheetTitle": "קוד השחזור החדש שלך",
  "recovery.sheetText": "כתוב את הקוד הזה ושמור אותו במקום בטוח. הוא לא יוצג שוב.",
  "recovery.saved": "שמרתי אותו",
  "data.download": "הורד את הנתונים שלי",
  "data.downloadSub": "קובץ ZIP עם הצ'אטים, השיחות, הסטטוסים, ההגדרות והמדיה שלך",
  "deleteAccount.row": "מחק חשבון",
  "deleteAccount.rowSub": "מוחק את הפרופיל שלך, צ'אטים שפתחת והנתונים שלך",
  "deleteAccount.title": "למחוק את החשבון שלך?",
  "deleteAccount.body": "אי אפשר לבטל את זה. אתה עוזב כל קבוצה, ההודעות שלך יוסרו מהצ'אטים, ואנשי הקשר שלך יראו “חשבון שנמחק” במקומך.",
  "deleteAccount.name": "חשבון שנמחק",
  "deleteAccount.passwordLabel": "סיסמה למחיקת החשבון",
  "deleteAccount.keep": "שמור חשבון",
  "deleteAccount.deleting": "מוחק…",
  "visibility.everyone": "כולם",
  "visibility.contacts": "אנשי הקשר שלי",
  "visibility.nobody": "אף אחד",
  "privacy.lastSeen": "נראה לאחרונה באונליין",
  "privacy.lastSeenQuestion": "מי יכול לראות מתי היית מחובר לאחרונה",
  "privacy.lastSeenNote": "אם תבחר ״אף אחד״, גם זמני הנראה לאחרונה של אחרים יוסתרו ממך.",
  "privacy.photo": "תמונת פרופיל",
  "privacy.photoQuestion": "מי יכול לראות את תמונת הפרופיל שלך",
  "privacy.about": "אודות",
  "privacy.aboutQuestion": "מי יכול לראות את שורת האודות שלך",
  "privacy.groups": "קבוצות",
  "privacy.groupsQuestion": "מי יכול להוסיף אותך לקבוצות",
  "privacy.groupsNote": "מי שלא יכול להוסיף אותך יכול לשלוח לך קישור להצטרפות במקום.",
  "privacy.calls": "שיחות",
  "privacy.callFiltering": "שיחות מאנשים לא מוכרים",
  "privacy.callFilteringNote": "שיחות מאנשי הקשר שלך תמיד מצלצלות.",
  "privacy.filterNever": "צלצול כרגיל",
  "privacy.filterNeverSub": "שיחות מכל מי שיכול להתקשר אליך מצלצלות.",
  "privacy.filterAsk": "שאל למה הם מתקשרים",
  "privacy.filterAskSub": "הם אומרים מי הם ולמה הם מתקשרים לפני שהשיחה מצלצלת.",
  "privacy.silenceCalls": "השתק שיחות ממתקשרים לא מוכרים",
  "privacy.silenceCallsSub": "הן לא מצלצלות ומופיעות כשיחות שלא נענו.",
  "privacy.protectIp": "הגנה על כתובת ה-IP בשיחות",
  "privacy.protectIpSub": "השיחות עוברות דרך הממסר של Parley, כך שכתובת ה-IP שלך נשארת מוסתרת.",
  "privacy.cameraEffects": "אפשר אפקטים למצלמה",
  "privacy.cameraEffectsSub": "פילטרים ורקעים בשיחות וידאו.",
  "privacy.messages": "הודעות",
  "privacy.readReceipts": "אישורי קריאה",
  "privacy.readReceiptsSub": "וי כחול כשקראת הודעה",
  "privacy.typing": "מחוון הקלדה",
  "privacy.typingSub": "אפשר לאנשים לראות מתי אתה מקליד",
  "privacy.blocked": "חסומים ({count})",
  "privacy.noneBlocked": "אף אחד לא חסום",
  "privacy.unknownPerson": "אדם לא מוכר",
  "privacy.unblocked": "החסימה בוטלה",
  "devices.title": "השתמש ב-Parley בדפדפן אחר",
  "devices.text": "הצג כאן קוד, ואז סרוק או הקלד אותו שם, ואז אשר. בדפדפן החדש לא צריך סיסמה.",
  "devices.signedIn": "מחובר",
  "devices.thisDevice": "{device} · המכשיר הזה",
  "devices.activeNow": "פעיל עכשיו · מאז {since}",
  "devices.lastActive": "פעיל לאחרונה {when} · מאז {since}",
  "devices.signOut": "התנתק מ-{device}",
  "devices.signedOut": "התנתקת מאותו מכשיר",
  "devices.othersTitle": "להתנתק ממכשירים אחרים?",
  "devices.othersBody": "בכל מקום חוץ מהמכשיר הזה תצטרך להתחבר שוב.",
  "devices.othersAction": "התנתק ממכשירים אחרים",
  "devices.othersDone": "מכשירים אחרים נותקו",
  "devices.signOutAll": "התנתק מכל שאר המכשירים",
  "devices.label": "{browser} ב-{os}",
  "devices.browser": "דפדפן",
  "devices.unknownOs": "מכשיר לא מזוהה",
  "timer.off": "כבוי",
  "timer.offSub": "ההודעות נשארות עד שמישהו מוחק אותן",
  "timer.24h": "24 שעות",
  "timer.24hSub": "ההודעות נעלמות אחרי יום",
  "timer.7d": "7 ימים",
  "timer.7dSub": "ההודעות נעלמות אחרי שבוע",
  "timer.90d": "90 ימים",
  "timer.90dSub": "ההודעות נעלמות אחרי שלושה חודשים",
  "chats.display": "תצוגה",
  "chats.enterSends": "Enter שולח",
  "chats.enterSendsSub": "במחשב: Enter שולח, ו-Shift+Enter מוסיף שורה",
  "chats.listOpensOn": "רשימת הצ'אטים נפתחת על",
  "chats.newChats": "צ'אטים חדשים",
  "chats.timer": "הודעות נעלמות כברירת מחדל",
  "chats.timerOffSub": "כבוי. צ'אטים חדשים שומרים את ההודעות שלהם",
  "chats.timerOn": "צ'אטים חדשים מתחילים עם {length}",
  "chats.timerOff": "צ'אטים חדשים שומרים את ההודעות שלהם",
  "chats.timerNote": "כל צ'אט יכול לשנות את הטיימר שלו ממסך המידע שלו.",
  "chats.archive": "ארכיון",
  "chats.keepArchived": "השאר צ'אטים בארכיון",
  "chats.keepArchivedOn": "הודעות חדשות לא מוציאות אותם מהארכיון",
  "chats.keepArchivedOff": "הודעות חדשות מחזירות אותם",
  "chats.showUpdates": "הצג עדכונים",
  "chats.showUpdatesOn": "עדכונים מופיעים ברשימת הצ'אטים שלך",
  "chats.showUpdatesOff": "עדכונים מוסתרים מרשימת הצ'אטים שלך",
  "chats.links": "קישורים",
  "chats.linkPreviews": "תצוגה מקדימה של קישורים",
  "chats.linkPreviewsOn": "כרטיסים לקישורי אינטרנט בצ'אטים",
  "chats.linkPreviewsOff": "בלי כרטיסים, ובלי לטעון שום דבר עבור קישורים שאתה שולח",
  "chats.voiceTranscripts": "תמלול הודעות קוליות",
  "chats.voiceTranscriptsOn": "להודעות קוליות מצורפת גרסה כתובה.",
  "chats.voiceTranscriptsOff": "הודעות קוליות נשלחות בלי גרסה כתובה.",
  "chats.voiceTranscriptsNote": "Chrome ו-Edge שולחים את האודיו לשירות הדיבור שלהם. דפדפנים אחרים לא שולחים טקסט.",
  "chats.linkPreviewsNote": "השרת של Parley מביא כל קישור פעם אחת כדי ליצור את הכרטיס שלו.",
  "chats.history": "היסטוריה",
  "chats.clearAll": "נקה את כל הצ'אטים",
  "chats.clearAllSub": "מרוקן כל צ'אט. הצ'אטים נשארים ברשימה שלך.",
  "chats.clearAllTitle": "לנקות את כל הצ'אטים?",
  "chats.clearAllBody": "כל ההודעות יוסרו מהצ'אטים שלך. קבוצות ואנשי קשר נשארים.",
  "chats.clearAllAction": "נקה הכול",
  "chats.cleared": "כל הצ'אטים נוקו",
  "locked.count_one": "{count} צ'אט, נפתח עם ה-PIN שלך",
  "locked.count_other": "{count} צ'אטים, נפתחים עם ה-PIN שלך",
  "locked.none": "אין כרגע צ'אטים נעולים",
  "locked.start": "נעל צ'אט ממסך המידע שלו כדי להתחיל",
  "locked.show": "הצג ברשימת הצ'אטים",
  "locked.showOn": "שורה בראש הצ'אטים",
  "locked.showOff": "פתח אותם מכאן בלבד",
  "locked.showLabel": "הצג צ'אטים נעולים ברשימת הצ'אטים",
  "locked.changePin": "שנה PIN",
  "locked.changePinSub": "ה-PIN שפותח כל צ'אט נעול",
  "locked.turnOff": "כבה נעילת צ'אטים",
  "locked.turnOffSub": "מבטל את הנעילה של כל צ'אט ושוכח את ה-PIN",
  "locked.note": "נעילת צ'אט מסתירה צ'אטים מהמסכים שלך, וההתראות שלהם לא מציגות שמות או טקסט. צ'אטים נעולים מוצפנים מקצה לקצה כמו כל צ'אט אחר; ה-PIN רק מסתיר אותם במכשיר הזה.",
  "locked.currentPin": "הזן את ה-PIN הנוכחי שלך",
  "locked.currentPinHint": "זה שאתה משתמש בו כדי לפתוח צ'אטים נעולים.",
  "locked.newPin": "בחר PIN חדש",
  "locked.newPinHint": "4 עד 6 ספרות.",
  "locked.newPinAgain": "הקלד שוב את ה-PIN החדש",
  "locked.pinChanged": "ה-PIN שונה",
  "locked.turnOffHint": "כל צ'אט נעול יחזור לצ'אטים, וה-PIN ישכח.",
  "locked.turnedOff": "נעילת הצ'אטים כבויה. הצ'אטים הנעולים חזרו לרשימה.",
  "notify.desktopOn": "התראות שולחן עבודה פועלות",
  "notify.stayOff": "ההתראות נשארות כבויות",
  "notify.pushOn": "ההתראות פועלות בדפדפן הזה",
  "notify.pushOff": "ההתראות כבויות בדפדפן הזה",
  "notify.closedOn": "פועל בדפדפן הזה, גם כש-Parley סגור",
  "notify.closedOff": "קבל הודעות ושיחות בדפדפן הזה כש-Parley סגור",
  "notify.testAlert": "שלח התראת בדיקה",
  "notify.testAlertSub": "נשלחת התראה לכל אחד מהמכשירים שלך",
  "notify.testAlertOff": "הפעל קודם את ההתראות שלמעלה",
  "notify.testAlertSend": "שלח",
  "notify.testSent": "התראת הבדיקה נשלחה. היא אמורה להגיע תוך כמה שניות.",
  "notify.testNone": "אין עדיין מכשיר שמוגדר לקבלת התראות.",
  "notify.testBody": "ההתראות פועלות במכשיר הזה.",
  "notify.blocked": "חסום בהגדרות האתר של הדפדפן שלך",
  "notify.closedUnsupported": "הדפדפן הזה לא יכול להציג התראות כש-Parley סגור",
  "notify.messages": "הודעות",
  "notify.messagesSub": "הודעות חדשות בצ'אטים אחד על אחד",
  "notify.groups": "קבוצות",
  "notify.groupsSub": "הודעות חדשות בקבוצות ובהכרזות",
  "notify.calls": "שיחות",
  "notify.callsSub": "שיחות קוליות ווידאו נכנסות",
  "clockOff": "השעון של המכשיר שלך שונה ב-{minutes} דקות, ולכן השעות בהודעות שאתה שולח עשויות להיות שגויות. הפעל תאריך ושעה אוטומטיים בהגדרות המכשיר.",
  "appLock.title": "נעילת האפליקציה",
  "appLock.note": "מבקש PIN כדי לפתוח את Parley במכשיר הזה. זו לא נעילת הטלפון שלך. הוא נשמר רק במכשיר הזה ונועל את המסך; הצ'אטים נשארים כמו שהם.",
  "appLock.onSub": "פועל. Parley מבקש את ה-PIN שלו אחרי שהייה מחוץ לאפליקציה",
  "appLock.offSub": "כבוי. Parley נפתח בלי PIN",
  "appLock.setTitle": "הפעלת נעילת האפליקציה",
  "appLock.turnOn": "הפעל",
  "appLock.on": "נעילת האפליקציה פועלת",
  "appLock.off": "נעילת האפליקציה כבויה",
  "appLock.change": "שנה PIN",
  "appLock.changeSub": "בחר PIN חדש לנעילת האפליקציה",
  "appLock.changed": "ה-PIN של נעילת האפליקציה שונה",
  "appLock.turnOff": "כבה את נעילת האפליקציה",
  "appLock.offHint": "הזן את ה-PIN של נעילת האפליקציה כדי לכבות אותה",
  "appLock.after": "נעל אחרי",
  "appLock.now": "מיד",
  "appLock.oneMinute": "דקה אחת מחוץ לאפליקציה",
  "appLock.fiveMinutes": "5 דקות מחוץ לאפליקציה",
  "appLock.newPin": "PIN חדש",
  "appLock.newPinHint": "4 עד 6 ספרות",
  "appLock.again": "הזן שוב",
  "appLock.currentPin": "PIN נוכחי",
  "appLock.currentPinHint": "ה-PIN שבו אתה משתמש עכשיו",
  "appLock.enter": "הזן את ה-PIN שלך",
  "appLock.lockedHint": "4 עד 6 ספרות",
  "appLock.lockedTitle": "Parley נעול",
  "appLock.lockedSub": "הזן את ה-PIN של נעילת האפליקציה כדי לפתוח אותה",
  "appLock.unlock": "ביטול נעילה",
  "appLock.biometric": "ביטול נעילה באמצעות טביעת אצבע או זיהוי פנים",
  "appLock.useBiometric": "שימוש בטביעת אצבע או בזיהוי פנים",
  "appLock.biometricReason": "ביטול הנעילה של Parley",
  "import.media.clear": "ניקוי מדיה",
  "import.media.clearTitle": "למחוק מדיה מכל המכשירים שלך?",
  "import.media.clearText": "התמונות, הסרטונים והקבצים בשיחה הזו יוסרו מכל המכשירים שלך. ההודעות יישארו.",
  "import.media.clearConfirm": "ניקוי מדיה",
  "import.media.cleared": "המדיה נמחקה",
  "chats.callLog": "היסטוריית שיחות",
  "chats.fullQuality": "שליחת תמונות באיכות מלאה",
  "chats.fullQualitySub": "התמונות שומרות על הגודל והפרטים שלהן",
  "chats.callLogOff": "היסטוריית השיחות נשמרת עד שתימחק",
  "chats.callLogOn": "יומני השיחות נמחקים אחרי {length}",
  "chats.callLogNote": "שיחות ישנות נמחקות אוטומטית.",
  "notify.reactions": "תגובות",
  "notify.reactionsSub": "כשמישהו מגיב להודעה שלך",
  "notify.previews": "הצג תצוגה מקדימה",
  "notify.previewsSub": "הצג את הטקסט של הודעות חדשות בהתראה",
  "notify.sounds": "צלילים",
  "notify.soundsSub": "צליל עם כל התראה",
  "notify.permGranted": "פועל כש-Parley פתוח בכרטיסייה אחרת",
  "notify.permUnsupported": "לא נתמך בדפדפן הזה",
  "notify.permDefault": "אשר התראות כדי שיוצגו כשאתה במקום אחר",
  "notify.desktop": "התראות שולחן עבודה",
  "notify.allow": "אשר",
  "notify.on": "פועל",
  "notify.off": "כבוי",
  "notify.closed": "התראות כש-Parley סגור",
  "notify.sendFor": "שלח לי התראות על",
  "notify.tone": "צליל הודעה",
  "notify.play": "נגן את {tone}",
  "notify.toneOn": "מתנגן כשהודעה מגיעה כש-Parley פתוח, אלא אם הצ'אט הזה על המסך או מושתק.",
  "notify.toneOff": "הצלילים כבויים, ולכן הודעות מגיעות בשקט. הפעל צלילים למעלה כדי לשמוע את הצליל הזה.",
  "notify.footer": "התראות שולחן עבודה מוצגות כש-Parley פתוח בכרטיסייה ברקע. התראות כש-Parley סגור נקבעות לכל דפדפן בנפרד. ב-iPhone וב-iPad, הוסף קודם את Parley למסך הבית, ואז הפעל אותן שם.",
  "tone.glass": "זכוכית",
  "tone.glassHint": "שתי הקשות בהירות",
  "tone.pop": "פופ",
  "tone.popHint": "צליל קצר שעולה",
  "tone.chime": "פעמון",
  "tone.chimeHint": "שלושה צלילים עולים",
  "tone.drop": "טיפה",
  "tone.dropHint": "טיפת מים שנופלת",
  "tone.silent": "שקט",
  "tone.silentHint": "בלי צליל",
  "storage.saved": "שמור לחשבון שלך",
  "storage.chats": "צ'אטים",
  "storage.texts": "הודעות טקסט",
  "storage.media": "תמונות, הודעות קוליות וסטיקרים",
  "storage.documents": "מסמכים",
  "storage.none": "אין",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "סטטוסים",
  "storage.statusesValue": "{mine} שלך · {others} מאחרים",
  "storage.calls": "רשומות ביומן השיחות",
  "storage.note": "הצ'אטים נשמרים בשרת של Parley, ולכן כל מכשיר שאתה מתחבר אליו מציג אותם.",
  "storage.sent": "נשלח",
  "storage.received": "התקבל",
  "storage.mediaSent": "תמונות, סרטונים, הודעות קוליות וקבצים שנשלחו",
  "storage.mediaReceived": "תמונות, סרטונים, הודעות קוליות וקבצים שהתקבלו",
  "storage.lessData": "שימוש בפחות נתונים לשיחות",
  "storage.lessDataOn": "איכות נמוכה יותר, פחות נתונים",
  "storage.lessDataOff": "איכות מלאה",
  "storage.lessDataNote": "מוריד את איכות השיחות כדי שישתמשו בפחות נתונים ניידים.",
  "storage.usage": "שימוש ברשת",
  "storage.usageNote": "נספר מאז {date}. שיחות לא נכללות.",
  "storage.resetUsage": "אפס סטטיסטיקות",
  "storage.power": "חיסכון באנרגיה",
  "storage.powerOff": "כבוי",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "אוטומטי",
  "storage.powerNote": "עוצר את רוב התנועה והתמונות כדי ש-Parley ישתמש בפחות סוללה.",
  "storage.powerAutoNote": "נדלק מעצמו כשהסוללה מתחת ל-{percent} והמכשיר לא נטען.",
  "storage.powerAutoNow": "פועל עכשיו: הסוללה ב-{percent}.",
  "storage.powerAutoUnknown": "הדפדפן הזה לא מדווח על רמת הטעינה של הסוללה, ולכן המצב האוטומטי נשאר כבוי כאן.",
  "a11y.motion": "תנועה וניגודיות",
  "a11y.reduceMotion": "הפחת תנועה",
  "a11y.reduceMotionSub": "כבה את רוב האנימציות",
  "a11y.highContrast": "ניגודיות גבוהה",
  "a11y.highContrastSub": "מסגרות וטקסט חזקים יותר",
  "a11y.textSize": "גודל טקסט",
  "a11y.sizeDefault": "ברירת מחדל",
  "a11y.sizeLarger": "גדול יותר",
  "a11y.sizeLargest": "הגדול ביותר",
  "a11y.textNote": "הטקסט גדל בכל האפליקציה.",
  "help.setupSub": "השם והתמונה שלך, צ'אטים לייבוא והתראות",
  "help.shortcutsSub": "חיפוש, צ'אט חדש, ארכיון, שליחה",
  "help.questions": "שאלות נפוצות",
  "help.q1": "איך מוצאים מישהו?",
  "help.a1": "הקש על כפתור הכתיבה בצ'אטים וחפש לפי שם, שם משתמש או מספר טלפון. מישהו מופיע רק אם יש לו חשבון ב-Parley.",
  "help.q2": "איך פותחים קבוצה?",
  "help.a2": "הקש על כפתור הכתיבה, בחר קבוצה חדשה, בחר אנשים, ואז תן לה שם.",
  "help.q3": "מה הן קהילות?",
  "help.a3": "קהילה כוללת ערוץ הכרזות שרק המנהלים שלה מפרסמים בו, וכל קבוצה שחברי הקהילה פותחים. הצטרף לקהילה מתוך 'קהילות'.",
  "help.q4": "איך עובדות שיחות מתוזמנות?",
  "help.a4": "פתח את 'שיחות' והקש על 'תזמן', או הקש על 'תזמן' בפרטים של מישהו. בחר עם מי, יום ושעה. Parley מזכיר לך חמש דקות לפני, והשיחה מתחילה מהכרטיס שלה תחת 'עתידיות'.",
  "help.q5": "איך עובדות שיחות קבוצתיות?",
  "help.a5": "הקש על לחצן השיחה בקבוצה. שיחה קולית או שיחת וידאו מצלצלת לכל מי שפנוי בקבוצה; צ'אט קולי לא מצלצל לאף אחד, והאחרים מצטרפים מתי שהם רוצים. כל אחד בקבוצה יכול להצטרף לשיחה פעילה מהבאנר שבראש הצ'אט. עד 64 משתתפים.",
  "help.q6": "איך מסתירים צ'אט?",
  "help.a6": "פתח את מסך המידע שלו והפעל נעילת צ'אט. הוא עובר לצ'אטים הנעולים שבראש הצ'אטים, שנפתחים עם ה-PIN שלך.",
  "help.version": "Parley {version}", // en
  "home.pick": "בחר מקטע כדי לראות ולשנות את ההגדרות שלו.",
  "chats.theme": "ערכת נושא לצ'אט",
  "wallpaper.plain": "חלק",
  "wallpaper.photo": "התמונה שלך",
  "wallpaper.upload": "העלה תמונה",
  "wallpaper.change": "החלף תמונה",
  "wallpaper.uploading": "מעלה תמונה…",
  "wallpaper.photoSet": "התמונה הוגדרה כערכת נושא לצ'אט",
  "wallpaper.photoRemoved": "התמונה הוסרה",
  "wallpaper.remove": "הסר תמונה",
  "privacy.seen": "מה אחרים רואים",
  "privacy.seenNote": "אנשי הקשר שלי הם אנשים שניהלת איתם צ'אט או שיחה.",
  "privacy.everyoneSub": "כל מי שב-Parley",
  "privacy.contactsSub": "אנשים שצ'טת איתם או התקשרת אליהם",
  "privacy.hiddenSub": "מוסתר מכולם",
  "privacy.noAddSub": "אף אחד לא יכול להוסיף אותך",
  "privacy.photoNote": "מי שלא יכול לראות את התמונה שלך רואה את ראשי התיבות שלך.",
  "privacy.blockedTitle": "חסומים",
  "privacy.blockedNote": "אנשים חסומים לא יכולים לשלוח לך הודעות, להתקשר או לראות את הפרופיל שלך.",
  "privacy.howToBlock": "כדי לחסום מישהו, פתח את מסך המידע של הצ'אט שלו.",
  "privacy.unblock": "בטל חסימה",
  "privacy.unblockName": "בטל חסימה של {name}",
  "notify.style": "סגנון התראה",
  "home.invite": "הזמן חבר",
  "home.inviteSub": "שלח למישהו את הקישור ל-Parley",
  "home.inviteText": "הצטרף אליי ב-Parley",
  "help.feedbackSub": "ספר לצוות מה עובד ומה לא",
  "help.privacy": "מדיניות פרטיות",
  "help.privacySub": "איך Parley מטפל בנתונים שלך",
  "section.manageStorage": "ניהול אחסון",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "כשזה כבוי, התמונות מוקטנות לפני שהן נשלחות.",
  "storage.device": "במכשיר הזה",
  "storage.manage": "ניהול אחסון",
  "storage.manageSub": "{size} של מדיה במכשיר הזה",
  "storage.manageSubNone": "עדיין אין מדיה שמורה במכשיר הזה",
  "storage.network": "רשת",
  "autoDownload.title": "הורדת מדיה אוטומטית",
  "autoDownload.mobile": "בעת שימוש בנתונים ניידים",
  "autoDownload.wifi": "בעת חיבור ל-Wi-Fi",
  "autoDownload.none": "בלי מדיה",
  "autoDownload.all": "כל המדיה",
  "autoDownload.photos": "תמונות",
  "autoDownload.audio": "אודיו",
  "autoDownload.videos": "סרטונים",
  "autoDownload.documents": "מסמכים",
  "autoDownload.audioSub": "הודעות קוליות וקובצי אודיו",
  "autoDownload.documentsSub": "נשמרים במכשיר הזה, ולכן נפתחים מיד",
  "autoDownload.note": "המדיה שלך תמיד מוצגת. מחשבים תמיד נחשבים כ-Wi-Fi.",
  "autoDownload.sheetNote": "מה שמסומן יורד מעצמו ברשת הזו. כל השאר ממתין להקשה.",
  "quality.title": "איכות העלאת מדיה",
  "quality.row": "תמונות וסרטונים",
  "quality.standard": "איכות רגילה",
  "quality.standardSub": "קטן יותר ומהיר יותר לשליחה, הכי טוב בנתונים ניידים",
  "quality.hd": "איכות HD",
  "quality.hdSub": "חד יותר, וגדול בערך פי ארבעה",
  "quality.note": "אפשר עדיין לשלוח כל תמונה וכל סרטון בצורה ההפוכה: הקש על HD לפני השליחה.",
  "manage.onDevice": "מדיה במכשיר הזה",
  "manage.legendMedia": "מדיה",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "האחסון שהדפדפן הזה נותן ל-Parley: {media} של מדיה, {other} של נתונים אחרים, {free} פנויים",
  "manage.honest": "מחיקה כאן מפנה מקום במכשיר הזה בלבד. הקבצים יורדים שוב כשאתה פותח אותם.",
  "manage.review": "סקור ומחק פריטים",
  "manage.large": "גדולים מ-5 MB",
  "manage.chats": "צ'אטים",
  "manage.statuses": "עדכוני סטטוס",
  "manage.other": "Other media",
  "manage.otherSub": "מצ'אטים שהדפדפן הזה לא פתח לאחרונה",
  "manage.count_one": "{count} קובץ · {size}",
  "manage.count_other": "{count} קבצים · {size}",
  "manage.count_two": "{count} קבצים · {size}",
  "manage.files_one": "{count} קובץ",
  "manage.files_other": "{count} קבצים",
  "manage.files_two": "{count} קבצים",
  "manage.emptyTitle": "עדיין אין כאן כלום",
  "manage.emptyText": "מדיה שאתה פותח נשמרת במכשיר הזה, כך שהיא לעולם לא יורדת פעמיים.",
  "manage.sort": "מיון",
  "manage.largest": "הגדולים ביותר",
  "manage.newest": "החדשים ביותר",
  "manage.selectAll": "בחר הכול",
  "manage.selectNone": "בטל בחירה",
  "manage.selected_one": "{count} נבחר · {size}",
  "manage.selected_other": "{count} נבחרו · {size}",
  "manage.selected_two": "{count} נבחרו · {size}",
  "manage.delete": "מחק מהמכשיר הזה",
  "manage.deleteTitle_one": "למחוק {count} קובץ מהמכשיר הזה?",
  "manage.deleteTitle_other": "למחוק {count} קבצים מהמכשיר הזה?",
  "manage.deleteTitle_two": "למחוק {count} קבצים מהמכשיר הזה?",
  "manage.deleteBody": "הם נשארים בצ'אט. הם יורדים שוב מהשרת של Parley כשאתה פותח אותם.",
  "manage.freeUp": "פנה מקום",
  "manage.freeUpTitle": "לפנות {size}?",
  "manage.freeUpBody": "ההודעות נשארות. התמונות, הסרטונים, ההודעות הקוליות והמסמכים של הצ'אט הזה יוסרו מהמכשיר הזה, ויורדו שוב כשתפתח אותם.",
  "manage.freed": "פונו {size}",
  "manage.pick": "בחר את {name}",
  "manage.chatEmpty": "אין במכשיר הזה שום דבר מהצ'אט הזה",
  "manage.back": "חזרה לניהול אחסון",
  "manage.file": "קובץ",
  "section.payments": "תשלומים",
  "home.paymentsSub": "מזהה ה-UPI שלך לבקשות תשלום",
  "payments.yourId": "מזהה ה-UPI שלך",
  "payments.idLabel": "מזהה UPI",
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "הזן מזהה UPI כמו name@bank.",
  "payments.nameLabel": "השם שמוצג למשלמים",
  "payments.sealedNote": "מוצפן עבור המכשירים שלך בלבד. אחרים רואים אותו רק בכרטיסי תשלום ששלחת להם.",
  "payments.saved": "מזהה ה-UPI נשמר",
  "payments.cantSave": "המכשיר הזה עדיין לא יכול לשמור אותו. פתח את Parley באחד מהמכשירים האחרים שלך ונסה שוב.",
  "payments.emptyTitle": "הוסף את מזהה ה-UPI שלך",
  "payments.emptyBody": "כדי שאנשים יוכלו לשלם לך מבקשת תשלום, באפליקציית ה-UPI שלהם. הוא מוצפן עבור המכשירים שלך; אחרים רואים אותו רק בכרטיסים ששלחת להם.",
  "payments.add": "הוסף מזהה UPI",
  "payments.change": "שנה מזהה UPI",
  "payments.shownAs": "מוצג כ-{name}",
  "payments.idNote": "בקשות תשלום ששלחת נושאות את מזהה ה-UPI הזה, מוצפן בתוך הכרטיס.",
  "payments.showQr": "הצג את קוד ה-QR של UPI שלי",
  "payments.showQrSub": "קוד שכל אחד יכול לסרוק כדי לשלם לך",
  "payments.qrLabel": "קוד QR של UPI לתשלום ל-{name}",
  "payments.qrScan": "סרוק עם כל אפליקציית UPI כדי לשלם",
  "payments.remove": "הסר מזהה UPI",
  "payments.removeTitle": "להסיר את מזהה ה-UPI שלך?",
  "payments.removeBody": "הוא יוסר מכל המכשירים שלך. כרטיסים ששלחת כבר ממשיכים לשאת את מזהה ה-UPI שלהם.",
  "payments.lockedTitle": "נשמר במכשירים האחרים שלך",
  "payments.lockedSub": "מוצפן כך שרק המכשירים שלך יכולים לקרוא אותו",
  "payments.lockedNote": "הוא יופיע כאן ברגע שאחד מהמכשירים האחרים שלך שבהם Parley פתוח ישלח למכשיר הזה את המפתח.",
  "payments.lockedForm": "מזהה ה-UPI ששמרת מוצפן עבור המכשירים האחרים שלך ועדיין אי אפשר לקרוא אותו כאן. פתח את Parley באחד מהם, או הקלד אותו כאן.",
  "payments.howTitle": "איך תשלומים עובדים",
  "payments.how1": "״צרף ← תשלום״ בצ'אט מבקש מאדם לשלם לך, מחלק חשבון בקבוצה או משלם למישהו. ״שלם עם UPI״ פותח את אפליקציית ה-UPI של המשלם עם הסכום כבר מולא; במחשב הוא מציג קוד QR של UPI לסריקה.",
  "payments.how2": "Parley לא מעביר כסף ולא רואה תשלומים. ״שילמתי״ ו״התקבל״ הם מה שאנשים מקישים על הכרטיס, אז בדוק באפליקציית UPI או בבנק כדי להיות בטוח.",
  "payments.how3": "הכרטיסים מוצפנים מקצה לקצה: השרת אף פעם לא רואה את הסכום, את ההערה או את מזהה ה-UPI של מישהו.",
  "import.auto": "כל צ'אט בקובץ נכנס בבת אחת. Parley מוצא את השם שלך בכל אחד מהם.",
  "import.source.whatsapp": "בחר את קובץ ה-.zip או ה-.txt שייצאת",
  "import.source.telegram": "בחר את קובץ result.json שייצאת",
  "chatBackup.downloaded": "הורד",
  "chats.callLogKeep": "שמור עד שתמחק",
  "chats.callLogKeepSub": "שיחות נשארות עד שתמחק אותן.",
  "chats.callLogDay": "יום אחד",
  "chats.callLogDaySub": "שיחות נמחקות אחרי יום.",
  "chats.callLogWeek": "שבוע אחד",
  "chats.callLogWeekSub": "שיחות נמחקות אחרי שבוע.",
  "chats.callLogQuarter": "3 חודשים",
  "chats.callLogQuarterSub": "שיחות נמחקות אחרי שלושה חודשים.",
  "data.downloadAction": "הורד",
  "data.started": "ההורדה התחילה",
  "data.preparing": "מכין את ההורדה שלך",
  "notify.status": "סטטוס",
  "notify.statusSub": "התראות כשמישהו מזכיר אותך בעדכון סטטוס",
  "notify.outgoingSound": "צליל להודעות יוצאות",
  "notify.outgoingSoundSub": "מנגן את הצליל של הצ'אט כשאתה שולח הודעה",
  "security.title": "אבטחה",
  "security.notify": "התראות אבטחה",
  "appearance.themeAuto": "אוטומטי",
  "appearance.themeNote": "במצב אוטומטי ערכת הנושא עוקבת אחרי ההגדרה הבהירה או הכהה של הטלפון שלך.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "קבל התראה במכשירים האחרים שלך כשהחשבון שלך מתחבר ממקום חדש.",
  "security.alertTitle": "התחברות חדשה לחשבון שלך",
  "security.alertBody": "{device}. אם זה לא היית אתה, נתק אותו בהגדרות ← מכשירים מקושרים.",
  "strict.group": "מצב קפדני",
  "strict.title": "מצב קפדני",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "למי שעלול להיות מטרה: עיתונאים, פעילים, אנשי ציבור או מי שמוטרד.",
  "strict.onNote": "ההגדרות ששינה נשמרות כל עוד הוא פועל. כיבוי שלו מחזיר אותן כפי שהיו.",
  "strict.held": "מצב קפדני קובע את זה. כבה אותו כדי לשנות.",
  "strict.heldShort": "כבוי כשהמצב הקפדני פועל",
  "strict.askTitle": "להפעיל מצב קפדני?",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "התראות האבטחה נשארות פועלות",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "הפעל",
  "strict.turnedOn": "המצב הקפדני פועל",
  "strict.turnedOff": "המצב הקפדני כבוי. ההגדרות שלך חזרו כפי שהיו.",
  "security.directoryTitle": "A key you don’t know is listed for your account", // en
  "security.directoryBody": "Parley’s key directory lists a key for your account that isn’t one of your devices. Check Settings → Linked devices and sign out any you don’t recognise.", // en
  "security.directoryCheckTitle": "Your account’s keys couldn’t be confirmed", // en
  "security.directoryCheckBody": "Parley’s key directory showed this device something that doesn’t add up. Compare safety numbers in person before you share anything private.", // en
  "section.family": "Family", // en
  "home.familySub": "Supervise a teen’s account, or join a family", // en
  "home.familySupervising": "Supervising {name}", // en
  "home.familySupervisingMany_one": "Supervising {count} account", // en
  "home.familySupervisingMany_other": "Supervising {count} accounts", // en
  "home.familySupervisedBy": "Supervised by {name}", // en
  "home.familyWaiting": "Waiting for {name} to confirm", // en
  "family.alertTitle": "Family", // en
  "family.intro.title": "Family supervision", // en
  "family.intro.text": "A parent or carer can choose who reaches a teen on Parley. Messages stay end-to-end encrypted: nobody in the family can read them, and neither can Parley.", // en
  "family.start.group": "Get started", // en
  "family.start.supervise": "Supervise a teen’s account", // en
  "family.start.superviseSub": "Show a code for your teen to enter on their phone", // en
  "family.start.join": "Join a family", // en
  "family.start.joinSub": "Enter the code from your parent or carer", // en
  "family.sees.title": "What a parent sees", // en
  "family.sees.groups": "When the teen joins or leaves a group, and how many people are in it", // en
  "family.sees.size": "When a group the teen is in reaches 30, 100 or 250 people", // en
  "family.sees.requests": "When the teen gets a message request, but not who it’s from", // en
  "family.sees.approve": "Who wants to message the teen or add them to a group, if the parent chose to say yes or no to those", // en
  "family.never.title": "What a parent never sees", // en
  "family.never.messages": "Messages, photos, voice notes, calls or status updates", // en
  "family.never.who": "Who the teen talks to", // en
  "family.never.groups": "Group names, or who is in them", // en
  "family.never.note": "Parley can’t read messages either: they’re end-to-end encrypted. Every alert the parent gets also shows to the teen, in their chat with each other.", // en
  "family.code.title": "Supervise a teen’s account", // en
  "family.code.making": "Making a code…", // en
  "family.code.label": "Family code {digits}", // en
  "family.code.qr": "QR code for joining {name}’s family", // en
  "family.code.orType": "Or type this code on their phone", // en
  "family.code.until": "Works until {time}", // en
  "family.code.step1": "On your teen’s phone, open Parley and go to Settings → Family.", // en
  "family.code.step2": "Tap Join a family, then scan this code or type the six digits.", // en
  "family.code.step3": "They see your name and exactly what you can see, and say yes. Then you confirm here.", // en
  "family.code.expiredTitle": "This code has run out", // en
  "family.code.expiredText": "Codes work for 15 minutes. Make a new one when your teen is ready.", // en
  "family.code.new": "New code", // en
  "family.code.failed": "Couldn’t make a code", // en
  "family.confirm.title": "{name} entered your code", // en
  "family.confirm.text": "Confirm only if this is your teen’s account. Next you choose who can reach them.", // en
  "family.confirm.yes": "Confirm", // en
  "family.confirm.no": "Not my teen", // en
  "family.confirm.done": "You now supervise {name}’s account", // en
  "family.confirm.declined": "Done. {name} isn’t linked to you.", // en
  "family.join.title": "Join a family", // en
  "family.join.enter": "Enter the six-digit code from your parent or carer.", // en
  "family.join.codeLabel": "Family code", // en
  "family.join.continue": "Continue", // en
  "family.join.scan": "Scan their code", // en
  "family.join.type": "Type the code instead", // en
  "family.join.pointCamera": "Point your camera at the code on their phone", // en
  "family.join.who": "{name} will supervise your account", // en
  "family.join.can": "{name} will be able to", // en
  "family.join.canRules": "Choose who can message you and who can add you to groups", // en
  "family.join.canApps": "Turn channels and Meet people on or off, and set quiet hours", // en
  "family.join.canAlerts": "Get the alerts below. You’ll see each one too.", // en
  "family.join.cant": "{name} won’t be able to read your messages or see who you talk to.", // en
  "family.join.leave": "You can ask to end it at any time. It ends 7 days later, or sooner if {name} agrees.", // en
  "family.join.yes": "Join", // en
  "family.join.joining": "Joining…", // en
  "family.join.sent": "Now {name} confirms on their phone", // en
  "family.join.back": "Use another code", // en
  "family.pending.title": "Waiting for {name}", // en
  "family.pending.text": "{name} confirms on their phone. Nothing changes until they do.", // en
  "family.pending.cancel": "Cancel", // en
  "family.pending.cancelled": "Cancelled. You’re not in a family.", // en
  "family.teen.title": "Your account is supervised by {name}", // en
  "family.teen.since": "Since {date}", // en
  "family.teen.setTitle": "What {name} has set", // en
  "family.teen.messages": "Who can message you", // en
  "family.teen.groups": "Who can add you to groups", // en
  "family.teen.channels": "Channels", // en
  "family.teen.meet": "Meet people", // en
  "family.teen.profile": "Who sees your status, photo, about and last seen", // en
  "family.teen.quiet": "Quiet hours", // en
  "family.teen.media": "Media from people who aren’t your contacts", // en
  "family.teen.mediaValue": "Waits for you to tap it", // en
  "family.teen.lockedNote": "These stay as {name} set them while you’re supervised. Ask them if you’d like one changed.", // en
  "family.teen.messagesContacts": "Your contacts", // en
  "family.teen.messagesApprove": "Your contacts, and people {name} says yes to", // en
  "family.teen.groupsContacts": "Your contacts", // en
  "family.teen.groupsApprove": "Only with {name}’s yes", // en
  "family.teen.groupsNobody": "Nobody. Invite links still work.", // en
  "family.teen.profileContacts": "Your contacts", // en
  "family.teen.profileNobody": "Nobody", // en
  "family.teen.sees.title": "What {name} sees", // en
  "family.teen.sees.groups": "When you join or leave a group, and how many people are in it", // en
  "family.teen.sees.size": "When a group you’re in reaches 30, 100 or 250 people", // en
  "family.teen.sees.requests": "When you get a message request, but not who it’s from", // en
  "family.teen.sees.approve": "Who wants to message you or add you to a group, so they can say yes or no", // en
  "family.teen.never.title": "What {name} never sees", // en
  "family.teen.never.messages": "Your messages, photos, voice notes, calls or status updates", // en
  "family.teen.never.who": "Who you talk to", // en
  "family.teen.never.groups": "Group names, or who is in them", // en
  "family.teen.never.note": "Parley can’t read your messages either. Every alert {name} gets also shows to you, in your chat with them.", // en
  "family.teen.askEnd": "Ask to end supervision", // en
  "family.teen.askEndSub": "{name} is told. It ends after 7 days, or sooner if they agree.", // en
  "family.teen.askEndTitle": "Ask to end supervision?", // en
  "family.teen.askEndBody": "{name} will be told. Supervision ends on {date}, or sooner if they agree. You can change your mind until then.", // en
  "family.teen.askEndAction": "Ask to end", // en
  "family.teen.asked": "{name} was told", // en
  "family.teen.ending": "Supervision ends on {date}", // en
  "family.teen.endingSub": "Or sooner, if {name} agrees.", // en
  "family.teen.keep": "Keep supervision", // en
  "family.teen.kept": "Supervision stays on. {name} was told.", // en
  "family.on": "On", // en
  "family.off": "Off", // en
  "family.quiet.span": "{from} to {to}", // en
  "family.setBy": "Set by {name}", // en
  "family.held": "{name} set this in Family. Ask them if you’d like it changed.", // en
  "family.quietRow": "Quiet hours", // en
  "family.quietRowSub": "{span}, set by {name}. Only {name}’s calls ring then.", // en
  "family.parent.pick": "Whose account", // en
  "family.parent.since": "Supervised since {date}", // en
  "family.parent.reach": "Who can reach {name}", // en
  "family.parent.messages": "Who can message {name}", // en
  "family.parent.groups": "Who can add {name} to groups", // en
  "family.parent.messagesContacts": "Contacts only", // en
  "family.parent.messagesContactsSub": "People {name} doesn’t know can’t start a chat", // en
  "family.parent.messagesApprove": "Contacts, and people you say yes to", // en
  "family.parent.messagesApproveSub": "Someone new waits for your yes before {name} sees anything from them", // en
  "family.parent.groupsContacts": "Contacts only", // en
  "family.parent.groupsContactsSub": "Only people {name} knows can add them", // en
  "family.parent.groupsApprove": "Ask me first", // en
  "family.parent.groupsApproveSub": "Each time someone adds {name} to a group, you say yes or no", // en
  "family.parent.groupsNobody": "Nobody", // en
  "family.parent.groupsNobodySub": "{name} can still join with an invite link someone sends them", // en
  "family.parent.use": "What {name} can use", // en
  "family.parent.channels": "Channels", // en
  "family.parent.channelsSub": "Following public channels", // en
  "family.parent.meet": "Meet people", // en
  "family.parent.meetSub": "Finding, and being found by, people they don’t know", // en
  "family.parent.profile": "Who sees their status, photo, about and last seen", // en
  "family.parent.profileContacts": "Contacts only", // en
  "family.parent.profileContactsSub": "Anyone else sees only their name", // en
  "family.parent.profileNobody": "Nobody", // en
  "family.parent.profileNobodySub": "No one sees their status, photo, about or last seen", // en
  "family.parent.profileGroup": "Profile", // en
  "family.parent.quiet": "Quiet hours", // en
  "family.parent.quietSub": "No alerts on {name}’s phone between these times. Your calls still ring.", // en
  "family.parent.quietFrom": "From", // en
  "family.parent.quietTo": "To", // en
  "family.parent.quietNote": "On {name}’s own clock, wherever they are.", // en
  "family.parent.media": "Media from people they don’t know", // en
  "family.parent.mediaSub": "Photos, videos and files from people who aren’t {name}’s contacts wait for a tap. Always on.", // en
  "family.parent.waiting": "Waiting for you", // en
  "family.parent.askMessage": "Wants to message {name}", // en
  "family.parent.askGroup_one": "Wants to add {name} to a group of {count} person", // en
  "family.parent.askGroup_other": "Wants to add {name} to a group of {count} people", // en
  "family.parent.askNote": "You see who is asking, so you can decide. You never see what they wrote.", // en
  "family.parent.allow": "Say yes", // en
  "family.parent.decline": "Say no", // en
  "family.parent.allowLabel": "Say yes to {name}", // en
  "family.parent.declineLabel": "Say no to {name}", // en
  "family.parent.allowedMessage": "Done. {name} sees it in their message requests.", // en
  "family.parent.allowedGroup": "Done. {name} is in the group now.", // en
  "family.parent.declined": "Done. {name} won’t see it.", // en
  "family.parent.endAsked": "{name} asked to end supervision", // en
  "family.parent.endAskedSub": "It ends on {date}. You can agree and end it now.", // en
  "family.parent.agree": "End it now", // en
  "family.parent.end": "Stop supervising", // en
  "family.parent.endTitle": "Stop supervising {name}?", // en
  "family.parent.endBody": "Their settings stay as they are now, and become theirs to change. You’ll both be told.", // en
  "family.parent.endAction": "Stop supervising", // en
  "family.parent.ended": "You no longer supervise {name}’s account", // en
  "family.parent.another": "Supervise another account", // en
  "family.parent.anotherSub": "Each teen has their own settings", // en
  "family.channelsOff.title": "Channels are off", // en
  "family.channelsOff.text": "{name} turned off channels for your account in Family. You can ask them about it.", // en
  "family.meetOff.title": "Meet people is off", // en
  "family.meetOff.text": "{name} turned off Meet people for your account, so people you don’t know can’t find you here.", // en
  "chats.voiceTranscriptsNoteLocal": "Your voice messages are written down on this device. The recording doesn’t leave it.", // en
  "chats.voiceTranscriptsNoteSoon": "This browser can write {language} down on this device once it has downloaded it, which starts with your next voice message. Until then, its speech service hears each recording: Chrome sends it to Google, and Edge to Microsoft.", // en
  "chats.voiceTranscriptsNoteService": "To write a voice message down, this browser’s speech service hears the recording: Chrome sends it to Google, and Edge to Microsoft.", // en
  "chats.voiceTranscriptsNoteNone": "This browser can’t write voice messages down, so they’re sent without words.", // en
  "section.business": "Business tools", // en
  "home.businessSub": "Profile, hours, catalogue, labels", // en
  "home.businessOn": "On · {category}", // en
  "business.introTitle": "Parley for business", // en
  "business.introBody": "Everything a small shop needs, free: a business profile, opening hours, greeting and away notes, quick replies, labels and a catalogue. No fees per message, no ads, and your chats stay end-to-end encrypted.", // en
  "business.account": "Business account", // en
  "business.accountOn": "Customers see your business profile and the Business mark", // en
  "business.accountOff": "Turn on to use the tools below", // en
  "business.turnedOn": "Business tools are on", // en
  "business.turnedOff": "Business tools are off. Your profile is kept for when you turn them back on.", // en
  "business.cantLoad": "Business tools didn’t load. Check your connection and try again.", // en
  "business.profileTitle": "Business profile", // en
  "business.profileNote": "Your business profile is public: anyone on Parley who can see you can read it, as they can your name and photo.", // en
  "business.category": "Category", // en
  "business.description": "Description", // en
  "business.descriptionHint": "What you sell or do, in a line or two", // en
  "business.address": "Address", // en
  "business.addressHint": "Where customers can find you", // en
  "business.website": "Website", // en
  "business.websiteHint": "shop.example.com", // en
  "business.email": "Email", // en
  "business.emailHint": "orders@example.com", // en
  "business.notSet": "Not set", // en
  "business.saved": "Saved", // en
  "business.hoursTitle": "Opening hours", // en
  "business.hoursRow": "Hours", // en
  "business.hoursNone": "Not set, so customers never see you as closed", // en
  "business.hoursSummary": "{state} · {when}", // en
  "business.hoursSetHint": "While you’re closed, your away note shows by itself.", // en
  "business.hoursZone": "Time zone", // en
  "business.hoursZoneHint": "Your hours are kept in this time zone, so customers anywhere see when you’re open.", // en
  "business.hoursOpen": "Opens", // en
  "business.hoursClose": "Closes", // en
  "business.hoursOpenOn": "Opens on {day}", // en
  "business.hoursCloseOn": "Closes on {day}", // en
  "business.hoursAllDay": "Open 24 hours", // en
  "business.hoursClosed": "Closed", // en
  "business.hoursDay": "Open on {day}", // en
  "business.hoursPastMidnight": "Closes after midnight", // en
  "business.hoursSaved": "Opening hours saved", // en
  "business.hoursCleared": "Opening hours removed", // en
  "business.hoursRemove": "Remove opening hours", // en
  "business.hoursNoneOpen": "Open at least one day, or remove your opening hours.", // en
  "business.notesTitle": "Messages to customers", // en
  "business.notesNote": "These show in your customers’ own app. Nothing is sent as a message, so your chats stay end-to-end encrypted.", // en
  "business.greeting": "Greeting", // en
  "business.greetingSub": "Shows at the top of a new chat with you", // en
  "business.greetingPlaceholder": "Hi! Thanks for getting in touch. How can we help?", // en
  "business.away": "Away note", // en
  "business.awaySub": "Shows above the message box while you’re closed", // en
  "business.awayPlaceholder": "We’re closed right now. We’ll reply as soon as we open.", // en
  "business.awayNow": "Away now", // en
  "business.awayNowSub": "Show your away note now, whatever your hours say", // en
  "business.awayNowNeedsNote": "Write an away note first, then turn on Away now.", // en
  "business.toolsTitle": "Tools", // en
  "business.quickReplies": "Quick replies", // en
  "business.quickRepliesSub": "Type / in a chat to use one", // en
  "business.labels": "Labels", // en
  "business.labelsSub": "Sort your chats: New customer, Paid…", // en
  "business.catalogue": "Catalogue", // en
  "business.catalogueSub": "Show what you sell, and send it into any chat", // en
  "business.preview": "See your profile as customers do", // en
  "business.previewTitle": "Your business profile", // en
  "business.free": "Free for every business. No fees per message, no paid badges, no ads.", // en
  "business.category.shop": "Shop", // en
  "business.category.food": "Food and drink", // en
  "business.category.grocery": "Grocery", // en
  "business.category.clothing": "Clothing and shoes", // en
  "business.category.beauty": "Beauty, salon and spa", // en
  "business.category.health": "Health and medical", // en
  "business.category.education": "Education and tuition", // en
  "business.category.professional": "Professional services", // en
  "business.category.home": "Home services and repairs", // en
  "business.category.auto": "Cars and bikes", // en
  "business.category.travel": "Travel and hotels", // en
  "business.category.events": "Events and photography", // en
  "business.category.tech": "Phones, computers and electronics", // en
  "business.category.other": "Other business", // en
  "business.quick.title": "Quick replies", // en
  "business.quick.empty": "No quick replies yet. Save the answers you give most, then type / in any chat to send one.", // en
  "business.quick.add": "New quick reply", // en
  "business.quick.edit": "Edit quick reply", // en
  "business.quick.shortcut": "Shortcut", // en
  "business.quick.shortcutHint": "Letters and numbers, no spaces", // en
  "business.quick.text": "Reply", // en
  "business.quick.delete": "Delete quick reply", // en
  "business.quick.taken": "Another quick reply already has this shortcut.", // en
  "business.quick.limit": "You can save up to {max} quick replies.", // en
  "business.quick.defaultThanks": "Thank you for your order! We’ll let you know as soon as it’s ready.", // en
  "business.quick.defaultShortcut": "thanks", // en
  "business.quick.saved": "Quick reply saved", // en
  "business.quick.deleted": "Quick reply deleted", // en
  "business.labels.title": "Labels", // en
  "business.labels.hint": "Put labels on chats from a chat’s menu or its info, then filter by them in Chats.", // en
  "business.labels.add": "New label", // en
  "business.labels.edit": "Edit label", // en
  "business.labels.name": "Label name", // en
  "business.labels.color": "Colour", // en
  "business.labels.colorName": "Colour {n}", // en
  "business.labels.delete": "Delete label", // en
  "business.labels.deleteTitle": "Delete this label?", // en
  "business.labels.deleteBody": "It comes off every chat it’s on. The chats stay as they are.", // en
  "business.labels.chats_one": "{count} chat", // en
  "business.labels.chats_other": "{count} chats", // en
  "business.labels.limit": "You can have up to {max} labels.", // en
  "business.labels.empty": "No labels yet.", // en
  "business.labels.default.newCustomer": "New customer", // en
  "business.labels.default.newOrder": "New order", // en
  "business.labels.default.pendingPayment": "Pending payment", // en
  "business.labels.default.paid": "Paid", // en
  "business.labels.default.orderComplete": "Order complete", // en
  "business.items.title": "Catalogue", // en
  "business.items.empty": "Add what you sell: a photo, a name and a price. Customers see it on your profile, and you can send any item into a chat.", // en
  "business.items.add": "Add item", // en
  "business.items.edit": "Edit item", // en
  "business.items.count": "{count} of {max}", // en
  "business.items.photos": "Photos", // en
  "business.items.addPhoto": "Add photo", // en
  "business.items.removePhoto": "Remove photo", // en
  "business.items.photosHint": "Up to {max} photos. The first one shows in your catalogue.", // en
  "business.items.name": "Name", // en
  "business.items.price": "Price", // en
  "business.items.priceHint": "Leave empty to show no price", // en
  "business.items.currency": "Currency", // en
  "business.items.description": "Description", // en
  "business.items.link": "Link", // en
  "business.items.linkHint": "A web page for this item, if it has one", // en
  "business.items.delete": "Remove from catalogue", // en
  "business.items.deleteTitle": "Remove this item?", // en
  "business.items.deleteBody": "It goes from your catalogue. Cards you’ve already sent stay in their chats.", // en
  "business.items.saved": "Item saved", // en
  "business.items.removed": "Item removed", // en
  "business.items.uploading": "Adding photo…", // en
  "business.items.full": "Your catalogue is full ({max} items). Remove one to add another.", // en
  "business.items.photoFailed": "That photo couldn’t be added. Try another one.", // en
  "autoDownload.roaming": "When roaming", // en
  "autoDownload.roamingNote": "What’s ticked downloads by itself while your phone is roaming. Anything else waits for a tap.", // en
  "autoDownload.roamingUnknown": "What’s ticked downloads by itself while your phone is roaming. This device can’t tell when it’s roaming, so on mobile data it follows the mobile data list. The Android app can tell.", // en
  "autoDownload.strangers": "From people who aren’t your contacts", // en
  "autoDownload.strangersOn": "Only when you tap", // en
  "autoDownload.strangersOff": "As the lists above say", // en
  "autoDownload.strangersSwitch": "Only when you tap, from people who aren’t your contacts", // en
  "cleanup.title": "Remove old media from this device", // en
  "cleanup.off": "Off", // en
  "cleanup.30d": "After 30 days", // en
  "cleanup.90d": "After 90 days", // en
  "cleanup.1y": "After 1 year", // en
  "cleanup.offSub": "Media stays on this device until you delete it", // en
  "cleanup.30dSub": "For a phone that’s short on space", // en
  "cleanup.90dSub": "Keeps about the last three months", // en
  "cleanup.1ySub": "Keeps about the last year", // en
  "cleanup.note": "Media this device has kept for longer goes, when Parley opens and once a day. Starred messages, your saved files and chat theme photos keep theirs. Only the copy on this device goes: the message stays, and its media downloads again when you open it.", // en
  "cleanup.pending": "Runs when Parley opens, and once a day after that.", // en
  "cleanup.last_one": "Last run {when}: removed {count} file, freeing {size}.", // en
  "cleanup.last_other": "Last run {when}: removed {count} files, freeing {size}.", // en
  "cleanup.lastNone": "Last run {when}: nothing was old enough to remove.", // en
  "cleanup.done_one": "Removed {count} old file from this device, freeing {size}", // en
  "cleanup.done_other": "Removed {count} old files from this device, freeing {size}", // en
  "cleanup.doneNone": "Nothing on this device is old enough to remove yet", // en
  "manage.legendPhotos": "Photos", // en
  "manage.legendVideos": "Videos", // en
  "manage.legendAudio": "Audio", // en
  "manage.legendDocuments": "Documents", // en
  "manage.legendOtherMedia": "Other media", // en
  "manage.kindValue": "{kind} {size}", // en
  "manage.barKinds": "Storage this browser gives Parley. Media: {kinds}. Other data: {other}. Free: {free}.", // en
  "manage.biggest": "Biggest files", // en
  "manage.biggestSub": "Everything on this device, largest first, with its chat and date", // en
  "manage.rowLabel": "{name}, {place}, {date}, {size}", // en
  "manage.showMore_one": "Show {count} more", // en
  "manage.showMore_other": "Show {count} more", // en
  "manage.dupes": "Duplicates", // en
  "manage.dupesChecking": "Looking for copies…", // en
  "manage.dupesCheckingCount_one": "Comparing {count} file…", // en
  "manage.dupesCheckingCount_other": "Comparing {count} files…", // en
  "manage.dupesNone": "None found", // en
  "manage.dupesFound_one": "{count} extra copy · {size} to free", // en
  "manage.dupesFound_other": "{count} extra copies · {size} to free", // en
  "manage.dupesFree": "{size} to free", // en
  "manage.dupesSub_one": "{count} extra copy of a file kept here", // en
  "manage.dupesSub_other": "{count} extra copies of files kept here", // en
  "manage.dupesAll": "Keep one of each", // en
  "manage.dupesAllBody": "One copy of each file stays on this device. The others leave it: their messages stay, and download again when you open them.", // en
  "manage.copies_one": "{count} copy · {size}", // en
  "manage.copies_other": "{count} copies · {size} each", // en
  "manage.frees": "Frees {size}", // en
  "manage.keep": "Keep", // en
  "manage.keepWhich": "Which copy to keep", // en
  "manage.keepThis": "Keep this copy: {name}, {place}, {date}", // en
  "manage.keepOne": "Keep one, delete the rest", // en
  "manage.dupesEmptyTitle": "No duplicates on this device", // en
  "manage.dupesEmptyText": "When the same file is kept here twice, sent in two chats or sent again, it shows here.", // en
  "manage.dupesNote": "Copies are found by what’s in them, not their names, and only among files that are wholly on this device. The copies you delete stay in their chats and download again when you open them.", // en
  "strict.lineMedia": "Media from strangers waits until you tap it", // en
};
