import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const uz: Translation<typeof en> = {
  "appLock.biometric": "Barmoq izi yoki yuz bilan qulfni ochish",
  "appLock.useBiometric": "Barmoq izi yoki yuzdan foydalanish",
  "appLock.biometricReason": "Parley qulfini ochish",
  "import.media.clear": "Mediani tozalash",
  "import.media.clearTitle": "Barcha qurilmalaringizdan media oʻchirilsinmi?",
  "import.media.clearText": "Ushbu suhbatdagi rasmlar, videolar va fayllar barcha qurilmalaringizdan olib tashlanadi. Xabarlar qoladi.",
  "import.media.clearConfirm": "Mediani tozalash",
  "import.media.cleared": "Media oʻchirildi",
  "import.contacts.title": "Fayldan kontaktlar",
  "import.contacts.text": "Telefoningiz, iCloud yoki Google Contacts'dan olingan kontaktlar faylidan (.vcf) foydalaning.",
  "import.contacts.choose": "Kontaktlar faylini tanlang",
  "import.contacts.count_one": "Raqami bor {count} ta kontakt",
  "import.contacts.count_other": "Raqami bor {count} ta kontakt",
  "import.contacts.find": "Parley'da toping",
  "import.contacts.error": "Bu faylda raqami bor kontaktlar yo'q.",
  "import.row.title": "Suhbatlarni import qilish",
  "import.row.sub": "WhatsApp yoki Telegramdan suhbatlarni olib keling",
  "import.title": "Import qilingan suhbatlar",
  "import.empty.title": "Import qilingan suhbatlar yo'q",
  "import.empty.text": "Siz import qilgan suhbatlar uchidan uchigacha shifrlangan. Ular barcha qurilmalaringizda koʻrinadi va Parley ularni oʻqiy olmaydi.",
  "import.count_one": "{count} ta xabar",
  "import.count_other": "{count} ta xabar",
  "import.files_one": "{count} ta fayl",
  "import.files_other": "{count} ta fayl",
  "import.choose": "Fayl tanlang",
  "import.another": "Boshqa fayl tanlang",
  "import.reading": "Fayl o'qilmoqda…",
  "import.review.title": "Nimani import qilishni tanlang",
  "import.review.text": "Import qilinadigan suhbatlarni belgilang. So'ng har birida o'z ismingizni tanlang.",
  "import.review.me": "Qaysi ism sizniki?",
  "import.review.notSure": "Bilmayman",
  "import.review.import_one": "{count} ta suhbatni import qilish",
  "import.review.import_other": "{count} ta suhbatni import qilish",
  "import.review.none": "Suhbat tanlang",
  "import.saving": "Import qilinmoqda… {done} / {total}",
  "import.done.title": "Suhbatlar import qilindi",
  "import.done.text": "Ular endi shu yerda va sinxronlanganda boshqa qurilmalaringizga yetib boradi.",
  "import.missing_one": "{count} ta fayl eksportda yo'q, shu sababli uni ko'rsatib bo'lmaydi.",
  "import.missing_other": "{count} ta fayl eksportda yo'q, shu sababli ularni ko'rsatib bo'lmaydi.",
  "import.error.notExport": "Bu WhatsApp yoki Telegram eksporti emas.",
  "import.error.read": "Parley bu faylni o'qiy olmadi.",
  "import.viewer.note": "Uchidan uchigacha shifrlangan. Parley bu suhbatlarni oʻqiy olmaydi va ular barcha qurilmalaringizda koʻrinadi.",
  "import.syncing": "Boshqa qurilmalaringizga yuborilmoqda…",
  "import.media.missing": "Eksportda yo'q",
  "import.media.open": "Ochish",
  "import.remove": "Suhbatni olib tashlash",
  "import.remove.title": "Bu suhbat olib tashlansinmi?",
  "import.remove.text": "U ushbu qurilmadan va boshqa qurilmalaringizdan olib tashlanadi. Eksport faylingiz oʻzgarmaydi.",
  "import.remove.confirm": "Olib tashlash",
  "import.how.title": "Qanday eksport qilish",
  "import.how.whatsapp": "WhatsAppda suhbatni oching va «Suhbatni eksport qilish» ni tanlang. Rasm va ovozli xabarlarni olish uchun «Media qo'shish» ni tanlang, so'ng faylni saqlang.",
  "import.how.telegram": "Telegram Desktopda «Suhbat tarixini eksport qilish» ni tanlang va JSON ni tanlang. So'ng bu faylni shu yerda tanlang.",
  "chats.showUpdates": "Yangilanishlarni ko'rsatish",
  "chats.showUpdatesOn": "Yangilanishlar suhbatlar ro'yxatida ko'rinadi",
  "chats.showUpdatesOff": "Yangilanishlar suhbatlar ro'yxatida yashirilgan",
  "notify.testAlert": "Sinov ogohlantirishini yuborish",
  "notify.testAlertSub": "Har bir qurilmangizga bittadan yuboriladi",
  "notify.testAlertOff": "Avval yuqoridagi ogohlantirishlarni yoqing",
  "notify.testAlertSend": "Yuborish",
  "notify.testSent": "Sinov ogohlantirishi yuborildi. U bir necha soniya ichida yetib borishi kerak.",
  "notify.testNone": "Hali ogohlantirish uchun birorta qurilma sozlanmagan.",
  "notify.testBody": "Bu qurilmada ogohlantirishlar ishlamoqda.",
  "privacy.messagesQuestion": "Sizga kim xabar yozishi mumkin",
  "privacy.messagesNote": "Someone who can’t message you is told when they try to start a chat.", // en
  "privacy.noMessagesSub": "Hech kim siz bilan suhbat boshlay olmaydi",
  "backup.sub": "Xabarlaringizni faqat parolingiz ochadigan faylda saqlang",
  "backup.saveTitle": "Zaxira nusxasini saqlash",
  "backup.saveBody": "Parley bu brauzer o‘qigan xabarlarni bitta faylga yozadi va uni parolingiz bilan shifrlaydi. Parley faylni saqlamaydi. Parolni yo‘qotsangiz, zaxira nusxasini ochib bo‘lmaydi.",
  "backup.passphrase": "Parol",
  "backup.again": "Uni qayta kiriting",
  "backup.save": "Zaxira nusxasini saqlash",
  "backup.saving": "Zaxira nusxasi tayyorlanmoqda…",
  "backup.saved_one": "{count} ta xabarning zaxira nusxasi saqlandi.",
  "backup.saved_other": "{count} ta xabarning zaxira nusxasi saqlandi.",
  "backup.restoreTitle": "Zaxira nusxasini tiklash",
  "backup.restoreBody": "Zaxira fayli va uning parolini tanlang. Xabarlar shu brauzerga qaytadi va sahifa qayta yuklanadi.",
  "backup.file": "Zaxira fayli",
  "backup.restore": "Tiklash",
  "backup.restoring": "Tiklanmoqda…",
  "backup.restored_one": "{count} ta xabar tiklandi. Qayta yuklanmoqda…",
  "backup.restored_other": "{count} ta xabar tiklandi. Qayta yuklanmoqda…",
  back: "Sozlamalarga qaytish",
  title: "Sozlamalar",
  "section.account": "Hisob",
  "section.privacy": "Maxfiylik",
  "section.devices": "Ulangan qurilmalar",
  "section.chats": "Suhbatlar",
  "section.notifications": "Bildirishnomalar",
  "section.appearance": "Appearance preferences", // en
  "section.accessibility": "Qulayliklar",
  "section.storage": "Ma’lumotlaringiz",
  "section.help": "Yordam va ma’lumot",
  "section.notFound": "Topilmadi",
  "section.missing": "Bunday sozlamalar sahifasi yo‘q.",
  "appearance.theme": "Mavzu",
  "appearance.themeLight": "Yorug‘",
  "appearance.themeDark": "Qorong‘i",
  "appearance.languageHint": "Menyular va yozuvlar darhol o‘zgaradi. Xabarlar yozilgan tilida qoladi.",
  "home.aboutEmpty": "“Haqida” qatorini qo‘shing",
  "home.accountSub": "Rasm, ism, foydalanuvchi nomi, telefon, parol, ma’lumotlaringiz",
  "home.privacySub": "Oxirgi faollik, rasm, haqida, guruhlar, holat, o‘qilganlik belgilari, bloklangan odamlar",
  "home.devicesSub": "Qayerda kirganingiz, yangi qurilma ulash",
  "home.chatsSub": "Yangi suhbatlar, arxiv, media, qulflangan suhbatlar",
  "home.notificationsSub": "Xabarlar, guruhlar, qo‘ng‘iroqlar, xabar ohangi",
  "home.accessibilitySub": "Harakat, matn hajmi, kontrast",
  "home.helpSub": "Savollar, klaviatura yorliqlari, Parley hali nima qila olmasligi",
  "home.signOut": "Chiqish",
  "home.signingOut": "Chiqilmoqda…",
  "home.signOutTitle": "Parley’dan chiqilsinmi?",
  "home.signOutBody": "Bu brauzer suhbatlaringiz va kalitlaringizni unutadi. Istalgan vaqtda yana kirishingiz mumkin.",
  "home.signOutAction": "Chiqish",
  "home.signedInAs": "{handle} sifatida kirilgan",
  "account.photoUpdated": "Profil rasmi yangilandi",
  "account.photoRemoved": "Profil rasmi o‘chirildi",
  "account.name": "Ism",
  "account.about": "Haqida",
  "account.saveProfile": "Profilni saqlash",
  "account.profileSaved": "Profil saqlandi",
  "account.saving": "Saqlanmoqda…",
  "profile.editName": "Ismni tahrirlash",
  "profile.editAbout": "“Haqida” ni tahrirlash",
  "profile.addAbout": "O‘zingiz haqingizda bir qator yozing",
  "profile.hint": "O‘zgartirish uchun ismingiz, qatoringiz yoki banneringizni bosing.",
  "profile.bannerUpdated": "Banner yangilandi",
  "profile.bannerRemoved": "Banner o‘chirildi",
  "bump.open": "Ulashish uchun urish",
  "bump.title": "Ulashish uchun urish",
  "bump.listenTitle": "Telefonlarni bir-biriga tekkizing",
  "bump.timeout": "Hech qanday telefon yetarlicha yaqin kelmadi",
  "bump.again": "Qayta urinib ko‘ring",
  "bump.noSound": "Bu brauzer ovoz orqali ulasha olmaydi",
  "bump.micOff": "Parley urishi uchun mikrofonga ruxsat bering",
  "bump.save": "Kontaktni saqlash",
  "bump.notNow": "Hozir emas",
  "bump.saved": "Kontaktlaringizga saqlandi",
  "username.title": "Foydalanuvchi nomi",
  "username.changed": "Foydalanuvchi nomingiz endi {handle}",
  "username.wait": "Foydalanuvchi nomingizni yaqinda o‘zgartirgansiz. Uni {date} dan keyin yana o‘zgartirishingiz mumkin.",
  "username.invalid": "3 dan 24 gacha kichik harf, raqam, nuqta yoki pastki chiziq ishlating.",
  "username.rules": "3 dan 24 gacha kichik harf, raqam, nuqta yoki pastki chiziq. Uni har 14 kunda bir marta o‘zgartirish mumkin.",
  "username.change": "Foydalanuvchi nomini o‘zgartirish",
  "phone.title": "Telefon raqami",
  "phone.placeholder": "Ixtiyoriy, masalan +61 400 000 000",
  "phone.hint": "Odamlar Parley’da qidirganda sizni raqam orqali topishi mumkin. Raqamingiz qidiruv natijalarida hech kimga ko‘rsatilmaydi.",
  "phone.save": "Raqamni saqlash",
  "phone.saved": "Telefon raqami saqlandi",
  "phone.removed": "Telefon raqami o‘chirildi",
  "password.title": "Parol",
  "password.mismatch": "Yangi parollar mos kelmadi.",
  "password.changed": "Parol o‘zgartirildi. Boshqa qurilmalardan chiqildi.",
  "password.current": "Joriy parol",
  "password.newPlaceholder": "Yangi parol ({min} yoki undan ko‘p belgi)",
  "password.new": "Yangi parol",
  "password.againPlaceholder": "Yangi parolni qayta kiriting",
  "password.confirm": "Yangi parolni tasdiqlash",
  "password.changing": "O‘zgartirilmoqda…",
  "password.change": "Parolni o‘zgartirish",
  "twoStep.title": "Ikki bosqichli tasdiqlash",
  "passkeys.title": "Passkey lar",
  "passkeys.intro": "Parol o‘rniga barmoq izi, yuz yoki ekran qulfi bilan kiring.",
  "passkeys.none": "Hali passkey yo‘q.",
  "passkeys.addedOn": "{date} da qo‘shilgan",
  "passkeys.lastUsed": "Oxirgi marta {date} da ishlatilgan",
  "passkeys.neverUsed": "Hali ishlatilmagan",
  "passkeys.namePlaceholder": "Bu passkey ga nom bering",
  "passkeys.add": "Passkey qo‘shish",
  "passkeys.remove": "Olib tashlash",
  "passkeys.removeTitle": "Bu passkey olib tashlansinmi?",
  "passkeys.removeText": "Endi uning yordamida kira olmaysiz.",
  "passkeys.removed": "Passkey olib tashlandi",
  "passkeys.added": "Passkey qo‘shildi",
  "passkeys.unsupported": "Bu brauzer passkey lardan foydalana olmaydi.",
  "passkeys.defaultName": "Passkey",
  "twoStep.turnedOn": "Ikki bosqichli tasdiqlash yoqilgan",
  "twoStep.turnedOff": "Ikki bosqichli tasdiqlash o‘chiq",
  "twoStep.checking": "Tekshirilmoqda…",
  "twoStep.onText": "Yoqilgan. Kirish uchun autentifikator ilovangizdagi kod kerak.",
  "twoStep.yourPassword": "Parolingiz",
  "twoStep.passwordLabel": "Ikki bosqichlini o‘chirish uchun parol",
  "twoStep.turnOff": "O‘chirish",
  "twoStep.turnOffButton": "Ikki bosqichlini o‘chirish",
  "twoStep.setupText": "Add this key to an authenticator app, then enter the six-digit code it shows.", // en
  "twoStep.copyKey": "Sozlash kalitini nusxalash",
  "twoStep.keyCopied": "Sozlash kaliti nusxalandi",
  "twoStep.codePlaceholder": "6 xonali kod",
  "twoStep.codeLabel": "Ilovangizdagi kod",
  "twoStep.turnOn": "Yoqish",
  "twoStep.offText": "O‘chiq. Yangi qurilmadan kirish uchun ikkinchi bosqich qo‘shing.",
  "twoStep.setUp": "Sozlash",
  "recovery.title": "Tiklash kodi",
  "recovery.created": "Yangi tiklash kodi yaratildi. Eski kod endi ishlamaydi.",
  "recovery.text": "Unutilgan parolni tiklash uchun bu kodni foydalanuvchi nomingiz bilan ishlating. Yangi kod yaratsangiz, eski kod ishlamay qoladi.",
  "recovery.passwordLabel": "Yangi tiklash kodi yaratish uchun parol",
  "recovery.createCode": "Yangi kod yaratish",
  "recovery.createNew": "Yangi tiklash kodi yaratish",
  "recovery.sheetTitle": "Yangi tiklash kodingiz",
  "recovery.sheetText": "Buni yozib, xavfsiz joyda saqlang. U qayta ko‘rsatilmaydi.",
  "recovery.saved": "Saqladim",
  "data.download": "Ma’lumotlarimni yuklab olish",
  "data.downloadSub": "Suhbatlaringiz, qo‘ng‘iroqlaringiz, holatlaringiz, sozlamalaringiz va media fayllaringiz ZIP arxivi",
  "deleteAccount.row": "Hisobni o‘chirish",
  "deleteAccount.rowSub": "Profilingiz, boshlagan suhbatlaringiz va ma’lumotlaringiz o‘chiriladi",
  "deleteAccount.title": "Hisobingiz o‘chirilsinmi?",
  "deleteAccount.body": "Buni qaytarib bo‘lmaydi. Siz har bir guruhdan chiqasiz, xabarlaringiz suhbatlardan o‘chiriladi va kontaktlaringiz sizning o‘rningizda “O‘chirilgan hisob” ni ko‘radi.",
  "deleteAccount.name": "O‘chirilgan hisob",
  "deleteAccount.passwordLabel": "Hisobni o‘chirish uchun parol",
  "deleteAccount.keep": "Hisobni saqlab qolish",
  "deleteAccount.deleting": "O‘chirilmoqda…",
  "visibility.everyone": "Hamma",
  "visibility.contacts": "Kontaktlarim",
  "visibility.nobody": "Hech kim",
  "privacy.lastSeen": "Oxirgi marta onlayn bo‘lgan vaqt",
  "privacy.lastSeenQuestion": "Oxirgi marta qachon onlayn bo‘lganingizni kim ko‘ra oladi",
  "privacy.lastSeenNote": "Choosing Nobody also hides other people’s last-seen times from you.", // en
  "privacy.photo": "Profil rasmi",
  "privacy.photoQuestion": "Profil rasmingizni kim ko‘ra oladi",
  "privacy.about": "Haqida",
  "privacy.aboutQuestion": "“Haqida” qatoringizni kim ko‘ra oladi",
  "privacy.groups": "Guruhlar",
  "privacy.groupsQuestion": "Sizni guruhlarga kim qo‘sha oladi",
  "privacy.groupsNote": "Anyone who can’t add you can send you a link to join instead.", // en
  "privacy.calls": "Qo‘ng‘iroqlar",
  "privacy.silenceCalls": "Noma’lum qo‘ng‘iroqlarni jim qilish",
  "privacy.silenceCallsSub": "They don’t ring and show as missed calls.", // en
  "privacy.messages": "Xabarlar",
  "privacy.readReceipts": "O‘qilganlik belgilari",
  "privacy.readReceiptsSub": "Xabarni o‘qiganingizda ko‘k belgilar",
  "privacy.typing": "Yozish ko‘rsatkichi",
  "privacy.typingSub": "Odamlar yozayotganingizni ko‘rishiga ruxsat bering",
  "privacy.blocked": "Bloklangan ({count})",
  "privacy.noneBlocked": "Hech kim bloklanmagan",
  "privacy.unknownPerson": "Noma’lum odam",
  "privacy.unblocked": "Blokdan chiqarildi",
  "devices.title": "Parley’dan boshqa brauzerda foydalaning",
  "devices.text": "Bu yerda kod ko‘rsating, u yerda uni skanerlang yoki kiriting, so‘ng ruxsat bering. Yangi brauzerda parol kerak emas.",
  "devices.signedIn": "Kirilgan",
  "devices.thisDevice": "{device} · shu qurilma",
  "devices.activeNow": "Hozir faol · {since} dan beri",
  "devices.lastActive": "Oxirgi faollik {when} · {since} dan beri",
  "devices.signOut": "{device} dan chiqish",
  "devices.signedOut": "Bu qurilmadan chiqildi",
  "devices.othersTitle": "Boshqa qurilmalardan chiqilsinmi?",
  "devices.othersBody": "Bu qurilmadan tashqari hamma joyda qayta kirishingiz kerak bo‘ladi.",
  "devices.othersAction": "Boshqalardan chiqish",
  "devices.othersDone": "Boshqa qurilmalardan chiqildi",
  "devices.signOutAll": "Barcha boshqa qurilmalardan chiqish",
  "devices.label": "{os} da {browser}",
  "devices.browser": "Brauzer",
  "devices.unknownOs": "Noma’lum qurilma",
  "timer.off": "O‘chiq",
  "timer.offSub": "Kimdir o‘chirmaguncha xabarlar saqlanadi",
  "timer.24h": "24 soat",
  "timer.24hSub": "Xabarlar bir kundan keyin yo‘qoladi",
  "timer.7d": "7 kun",
  "timer.7dSub": "Xabarlar bir haftadan keyin yo‘qoladi",
  "timer.90d": "90 kun",
  "timer.90dSub": "Xabarlar uch oydan keyin yo‘qoladi",
  "chats.display": "Ko‘rinish",
  "chats.enterSends": "Enter yuboradi",
  "chats.enterSendsSub": "Kompyuterda: Enter yuboradi, Shift+Enter yangi qator qo‘shadi",
  "chats.listOpensOn": "Suhbatlar ro‘yxati ochiladi",
  "chats.newChats": "Yangi suhbatlar",
  "chats.timer": "Standart yo‘qoladigan xabarlar",
  "chats.timerOffSub": "O‘chiq. Yangi suhbatlar xabarlarini saqlaydi",
  "chats.timerOn": "Yangi suhbatlar {length} bilan boshlanadi",
  "chats.timerOff": "Yangi suhbatlar xabarlarini saqlaydi",
  "chats.timerNote": "Each chat can change its own timer from its info screen.", // en
  "chats.archive": "Arxiv",
  "chats.keepArchived": "Suhbatlarni arxivda saqlash",
  "chats.keepArchivedOn": "Yangi xabarlar ularni arxivdan chiqarmaydi",
  "chats.keepArchivedOff": "Yangi xabarlar ularni qaytaradi",
  "chats.links": "Havolalar",
  "chats.linkPreviews": "Havola oldindan ko‘rinishi",
  "chats.linkPreviewsOn": "Suhbatlardagi veb-havolalar uchun kartochkalar",
  "chats.linkPreviewsOff": "Kartochkalar yo‘q, siz yuborgan havolalar uchun hech narsa yuklanmaydi",
  "chats.voiceTranscripts": "Ovozli xabar matnlari",
  "chats.voiceTranscriptsOn": "Ovozli xabarlarga yozma nusxa qo‘shilib yuboriladi.",
  "chats.voiceTranscriptsOff": "Ovozli xabarlar yozma nusxasiz yuboriladi.",
  "chats.voiceTranscriptsNote": "Chrome and Edge send the audio to their speech service. Other browsers send no text.", // en
  "chats.linkPreviewsNote": "Parley’s server fetches each link once to make its card.", // en
  "chats.history": "Tarix",
  "chats.clearAll": "Barcha suhbatlarni tozalash",
  "chats.clearAllSub": "Har bir suhbatni bo‘shatadi. Suhbatlar ro‘yxatingizda qoladi.",
  "chats.clearAllTitle": "Barcha suhbatlar tozalansinmi?",
  "chats.clearAllBody": "Har bir xabar suhbatlaringizdan o‘chiriladi. Guruhlar va kontaktlar qoladi.",
  "chats.clearAllAction": "Hammasini tozalash",
  "chats.cleared": "Barcha suhbatlar tozalandi",
  "locked.count_one": "{count} ta suhbat, PIN bilan ochiladi",
  "locked.count_other": "{count} ta suhbat, PIN bilan ochiladi",
  "locked.none": "Hozir hech narsa qulflanmagan",
  "locked.start": "Boshlash uchun suhbatni uning ma’lumot ekranidan qulflang",
  "locked.show": "Suhbatlar ro‘yxatida ko‘rsatish",
  "locked.showOn": "Suhbatlarning yuqori qismida bitta qator",
  "locked.showOff": "Faqat shu yerdan oching",
  "locked.showLabel": "Qulflangan suhbatlarni suhbatlar ro‘yxatida ko‘rsatish",
  "locked.changePin": "PIN ni o‘zgartirish",
  "locked.changePinSub": "Barcha qulflangan suhbatlarni ochadigan PIN",
  "locked.turnOff": "Suhbat qulfini o‘chirish",
  "locked.turnOffSub": "Barcha suhbatlarni qulfdan chiqaradi va PIN ni unutadi",
  "locked.currentPin": "Joriy PIN ni kiriting",
  "locked.currentPinHint": "Qulflangan suhbatlarni ochish uchun ishlatadigan PIN.",
  "locked.newPin": "Yangi PIN tanlang",
  "locked.newPinHint": "4 dan 6 gacha raqam.",
  "locked.newPinAgain": "Yangi PIN ni qayta kiriting",
  "locked.pinChanged": "PIN o‘zgartirildi",
  "locked.turnOffHint": "Har bir qulflangan suhbat Suhbatlarga qaytadi va PIN unutiladi.",
  "locked.turnedOff": "Suhbat qulfi o‘chirildi. Qulflangan suhbatlar Suhbatlarga qaytdi.",
  "notify.desktopOn": "Kompyuter bildirishnomalari yoqilgan",
  "notify.stayOff": "Bildirishnomalar o‘chiq turadi",
  "notify.pushOn": "Bu brauzer uchun bildirishnomalar yoqilgan",
  "notify.pushOff": "Bu brauzer uchun bildirishnomalar o‘chiq",
  "notify.closedOn": "Bu brauzer uchun yoqilgan, Parley yopiq bo‘lganda ham",
  "notify.closedOff": "Parley yopiq bo‘lganda bu brauzerda xabar va qo‘ng‘iroqlarni oling",
  "notify.blocked": "Brauzeringizning sayt sozlamalarida bloklangan",
  "notify.closedUnsupported": "Bu brauzer Parley yopiq bo‘lganda bildirishnomalarni ko‘rsata olmaydi",
  "notify.messages": "Xabarlar",
  "notify.messagesSub": "Shaxsiy suhbatlardagi yangi xabarlar",
  "notify.groups": "Guruhlar",
  "notify.groupsSub": "Guruhlar va e’lonlardagi yangi xabarlar",
  "notify.calls": "Qo‘ng‘iroqlar",
  "notify.callsSub": "Kiruvchi ovozli va video qo‘ng‘iroqlar",
  "notify.previews": "Oldindan ko‘rinishni ko‘rsatish",
  "notify.previewsSub": "Show the text of new messages in the alert", // en
  "notify.sounds": "Ovozlar",
  "notify.soundsSub": "Har bir bildirishnoma bilan ovoz",
  "notify.permGranted": "Parley boshqa oynada ochiq bo‘lganda yoqilgan",
  "notify.permUnsupported": "Bu brauzerda qo‘llab-quvvatlanmaydi",
  "notify.permDefault": "Boshqa joyda bo‘lganingizda bildirishnomalar ko‘rinishiga ruxsat bering",
  "notify.desktop": "Kompyuter bildirishnomalari",
  "notify.allow": "Ruxsat berish",
  "notify.on": "Yoqilgan",
  "notify.off": "O‘chiq",
  "notify.closed": "Parley yopiq bo‘lganda bildirishnomalar",
  "notify.sendFor": "Quyidagilar haqida menga bildirishnoma yuborilsin",
  "notify.tone": "Xabar ohangi",
  "notify.play": "{tone} ni ijro etish",
  "notify.toneOn": "Parley ochiq bo‘lganda xabar kelsa ijro etiladi, agar o‘sha suhbat ekranda yoki ovozsiz bo‘lmasa.",
  "notify.toneOff": "Ovozlar o‘chiq, shuning uchun xabarlar jim keladi. Bu ohangni eshitish uchun yuqorida Ovozlarni yoqing.",
  "notify.footer": "Kompyuter bildirishnomalari Parley boshqa fon oynasida ochiq bo‘lganda ko‘rinadi. Parley yopiq bo‘lganda bildirishnomalar har bir brauzerda alohida sozlanadi. iPhone va iPad’da avval Parley’ni Bosh ekranga qo‘shing, so‘ng u yerda yoqing.",
  "tone.glass": "Shisha",
  "tone.glassHint": "Ikki yorqin tovush",
  "tone.pop": "Pop",
  "tone.popHint": "Tez ko‘tarilgan tovush",
  "tone.chime": "Qo‘ng‘iroqcha",
  "tone.chimeHint": "Uchta ko‘tariluvchi nota",
  "tone.drop": "Tomchi",
  "tone.dropHint": "Pastga tushayotgan suv tomchisi",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Hisobingiz uchun saqlangan",
  "storage.chats": "Suhbatlar",
  "storage.texts": "Matnli xabarlar",
  "storage.media": "Rasmlar, ovozli xabarlar va stikerlar",
  "storage.documents": "Hujjatlar",
  "storage.none": "Yo‘q",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Holatlar",
  "storage.statusesValue": "{mine} ta sizniki · {others} ta boshqalardan",
  "storage.calls": "Qo‘ng‘iroqlar jurnali yozuvlari",
  "storage.note": "Chats live on Parley’s server, so every device you sign in to shows them.", // en
  "a11y.motion": "Harakat va kontrast",
  "a11y.reduceMotion": "Harakatni kamaytirish",
  "a11y.reduceMotionSub": "Ko‘pchilik animatsiyalarni o‘chirish",
  "a11y.highContrast": "Yuqori kontrast",
  "a11y.highContrastSub": "Kuchliroq chegaralar va matn",
  "a11y.textSize": "Matn hajmi",
  "a11y.sizeDefault": "Standart",
  "a11y.sizeLarger": "Kattaroq",
  "a11y.sizeLargest": "Eng katta",
  "a11y.textNote": "Matn ilova bo‘ylab kattalashadi.",
  "help.shortcutsSub": "Qidiruv, yangi suhbat, arxiv, yuborish",
  "help.questions": "Ko‘p beriladigan savollar",
  "help.q1": "Kimnidir qanday topaman?",
  "help.a1": "Suhbatlar bo‘limidagi yozish tugmasini bosing va ism, foydalanuvchi nomi yoki telefon raqami bo‘yicha qidiring. Odam faqat Parley hisobi bo‘lsa ko‘rinadi.",
  "help.q2": "Guruhni qanday boshlayman?",
  "help.a2": "Yozish tugmasini bosing, Yangi guruh ni tanlang, odamlarni tanlang, so‘ng unga nom bering.",
  "help.q3": "Hamjamiyatlar nima?",
  "help.a3": "Hamjamiyatda faqat uning administratorlari yoza oladigan e’lonlar kanali va a’zolari boshlagan istalgan guruhlar bo‘ladi. Hamjamiyatlarga Hamjamiyatlar bo‘limidan qo‘shiling.",
  "help.q4": "Rejalashtirilgan qo‘ng‘iroqlar qanday ishlaydi?",
  "help.q5": "Guruh qo‘ng‘iroqlari qanday ishlaydi?",
  "help.q6": "Suhbatni qanday yashiraman?",
  "help.a6": "Uning ma’lumot ekranini oching va Suhbat qulfi ni yoqing. U Suhbatlarning yuqorisidagi Qulflangan suhbatlarga o‘tadi, u esa PIN bilan ochiladi.",
  "help.version": "Parley {version}",
  "home.pick": "Sozlamalarini ko‘rish va o‘zgartirish uchun bo‘limni tanlang.",
  "chats.theme": "Suhbat mavzusi",
  "wallpaper.plain": "Oddiy",
  "wallpaper.photo": "Sizning rasmingiz",
  "wallpaper.upload": "Rasm yuklash",
  "wallpaper.change": "Rasmni o‘zgartirish",
  "wallpaper.uploading": "Rasm yuklanmoqda…",
  "wallpaper.photoSet": "Rasm suhbat mavzusi qilib qo‘yildi",
  "wallpaper.photoRemoved": "Rasm o‘chirildi",
  "wallpaper.remove": "Rasmni o‘chirish",
  "privacy.seen": "Boshqalar nimani ko‘radi",
  "privacy.seenNote": "My contacts are people you’ve chatted or called with.", // en
  "privacy.everyoneSub": "Parley’dagi istalgan kishi",
  "privacy.contactsSub": "Siz bilan yozishgan yoki qo‘ng‘iroq qilgan odamlar",
  "privacy.hiddenSub": "Hamma uchun yashirin",
  "privacy.noAddSub": "Sizni hech kim qo‘sha olmaydi",
  "privacy.photoNote": "Rasmingizni ko‘ra olmaydigan odamlar o‘rniga bosh harflaringizni ko‘radi.",
  "privacy.blockedTitle": "Bloklangan",
  "privacy.blockedNote": "Blocked people can’t message, call or see your profile.", // en
  "privacy.howToBlock": "Odamni bloklash uchun uning suhbat ma’lumotini oching.",
  "privacy.unblock": "Blokdan chiqarish",
  "privacy.unblockName": "{name} ni blokdan chiqarish",
  "notify.style": "Bildirishnoma uslubi",
  "notify.reactions": "Reaksiyalar",
  "notify.reactionsSub": "Kimdir xabaringizga reaksiya bildirganda",
  "chats.callLog": "Qo‘ng‘iroqlar tarixi",
  "chats.callLogNote": "Older calls are deleted automatically.", // en
  "chats.callLogOff": "Qo‘ng‘iroqlar tarixi o‘chirilguncha saqlanadi",
  "chats.callLogOn": "Qo‘ng‘iroq jurnallari {length} dan keyin o‘chiriladi",
  "chats.fullQuality": "Rasmlarni to‘liq sifatda yuborish",
  "chats.fullQualitySub": "Rasmlar hajmi va tafsilotlarini saqlaydi",
  "appLock.title": "Ilova qulfi",
  "appLock.note": "Ushbu qurilmada Parley’ni ochish uchun PIN so‘raydi. Bu telefoningiz qulfi emas. U faqat shu qurilmada saqlanadi va ekranni qulflaydi; suhbatlar o‘z holicha qoladi.",
  "appLock.onSub": "Yoqilgan. Parley bir muddat uzoqda bo‘lganingizdan keyin o‘z PIN’ini so‘raydi",
  "appLock.offSub": "O‘chirilgan. Parley PIN’siz ochiladi",
  "appLock.setTitle": "Ilova qulfini yoqish",
  "appLock.turnOn": "Yoqish",
  "appLock.on": "Ilova qulfi yoqilgan",
  "appLock.off": "Ilova qulfi o‘chirilgan",
  "appLock.change": "PIN ni o‘zgartirish",
  "appLock.changeSub": "Ilova qulfi uchun yangi PIN tanlang",
  "appLock.changed": "Ilova qulfi PIN’i o‘zgartirildi",
  "appLock.turnOff": "Ilova qulfini o‘chirish",
  "appLock.offHint": "O‘chirish uchun ilova qulfi PIN’ini kiriting",
  "appLock.after": "Quyidagidan keyin qulflash",
  "appLock.now": "Darhol",
  "appLock.oneMinute": "1 daqiqa uzoqda",
  "appLock.fiveMinutes": "5 daqiqa uzoqda",
  "appLock.newPin": "Yangi PIN",
  "appLock.newPinHint": "4 dan 6 gacha raqam",
  "appLock.again": "Qayta kiriting",
  "appLock.currentPin": "Joriy PIN",
  "appLock.currentPinHint": "Hozir ishlatayotgan PIN",
  "appLock.enter": "PIN’ingizni kiriting",
  "appLock.lockedHint": "4 dan 6 gacha raqam",
  "appLock.lockedTitle": "Parley qulflangan",
  "appLock.lockedSub": "Ochish uchun ilova qulfi PIN’ini kiriting",
  "appLock.unlock": "Qulfni ochish",
  "clockOff": "Qurilmangizdagi soat {minutes} daqiqaga noto‘g‘ri, shuning uchun yuborgan xabarlaringizdagi vaqt noto‘g‘ri bo‘lishi mumkin. Qurilma sozlamalarida sana va vaqtni avtomatik rejimga o‘tkazing.",
  "home.invite": "Do‘stni taklif qilish",
  "home.inviteSub": "Kimgadir Parley havolasini yuborish",
  "home.inviteText": "Parley’da menga qo‘shiling",
  "help.feedbackSub": "Jamoaga nima ishlayotgani va nima ishlamayotganini ayting",
  "help.privacy": "Maxfiylik siyosati",
  "help.privacySub": "Parley ma’lumotlaringizni qanday boshqaradi",
  "storage.sent": "Yuborildi",
  "storage.received": "Qabul qilindi",
  "storage.mediaSent": "Yuborilgan foto, video, ovozli xabar va fayllar",
  "storage.mediaReceived": "Qabul qilingan foto, video, ovozli xabar va fayllar",
  "storage.lessData": "Qo‘ng‘iroqlarda kamroq trafik ishlating",
  "storage.lessDataOn": "Past sifat, kam trafik",
  "storage.lessDataOff": "To‘liq sifat",
  "storage.lessDataNote": "Lowers call quality so calls use less mobile data.", // en
  "storage.usage": "Tarmoq sarfi",
  "storage.usageNote": "Counted since {date}. Calls aren’t included.", // en
  "storage.resetUsage": "Reset statistics", // en
  "privacy.protectIp": "Qo‘ng‘iroqlarda IP manzilni himoyalash",
  "privacy.protectIpSub": "Calls go through Parley’s relay, so your IP address stays hidden.", // en
  "privacy.cameraEffects": "Kamera effektlariga ruxsat berish",
  "privacy.cameraEffectsSub": "Filters and backgrounds in video calls.", // en
  "privacy.callFiltering": "Notanish odamlardan qo‘ng‘iroqlar",
  "privacy.callFilteringNote": "Calls from your contacts always ring.", // en
  "privacy.filterNever": "Odatdagidek jiringlasin",
  "privacy.filterNeverSub": "Sizga qo‘ng‘iroq qila oladigan har kimning qo‘ng‘irog‘i jiringlaydi.",
  "privacy.filterAsk": "Nega qo‘ng‘iroq qilayotganini so‘rash",
  "privacy.filterAskSub": "They say who they are and why they’re calling before it rings.", // en
  "help.setupSub": "Ismingiz va rasmingiz, olib o‘tiladigan suhbatlar va bildirishnomalar",
  "help.a4": "Qo‘ng‘iroqlarni oching va Rejalashtirish tugmasini bosing yoki kimningdir ma’lumotlarida Rejalashtirish tugmasini bosing. Kimni, kun va vaqtni tanlang. Parley sizga besh daqiqa oldin eslatadi, qo‘ng‘iroq esa Kelgusi bo‘limidagi kartasidan boshlanadi.",
  "help.a5": "Guruhdagi qo‘ng‘iroq tugmasini bosing. Ovozli yoki video qo‘ng‘iroq guruhdagi bo‘sh bo‘lgan har bir kishiga jiringlaydi; ovozli chat hech kimga jiringlamaydi, boshqalar xohlagan paytda qo‘shiladi. Guruhdagi istalgan kishi davom etayotgan qo‘ng‘iroqqa suhbat yuqorisidagi bannerdan qo‘shilishi mumkin. 16 kishigacha.",
  "locked.note": "Suhbat qulfi suhbatlarni ekranlaringizda ko‘zdan yashiradi, ularning bildirishnomalarida ism yoki matn ko‘rinmaydi. Qulflangan suhbatlar ham boshqa barcha suhbatlar kabi uchdan uchgacha shifrlangan; PIN ularni faqat shu qurilmada yashiradi.",
  "qr.open": "QR kod",
  "qr.title": "QR kod",
  "qr.mine": "Mening kodim",
  "qr.scan": "Kodni skanerlash",
  "qr.contact": "Parley kontakti",
  "qr.codeLabel": "Parley’da {name} ga xabar yozish uchun QR kod",
  "qr.private": "QR kodingiz shaxsiy. Uni kim bilan ulashsangiz, o‘sha odam uni skanerlab sizga xabar yoza oladi, hatto sizga faqat kontaktlaringiz yoza olsa ham.",
  "qr.copyLink": "Havolani nusxalash",
  "qr.copied": "Havola nusxalandi",
  "qr.shareText": "Parley’da {name} ga xabar yozing",
  "qr.reset": "QR kodni yangilash",
  "qr.resetTitle": "QR kodingiz yangilansinmi?",
  "qr.resetBody": "Joriy QR kodingiz va havolangiz ishlamay qoladi. Ular kimda bo‘lsa, unga yangi kodingiz kerak bo‘ladi.",
  "qr.resetAction": "Yangilash",
  "qr.resetDone": "QR kod yangilandi",
  "qr.pointCamera": "Kamerani Parley QR kodiga qarating",
  "qr.scanHint": "Kimligini bilish va xabar yozish uchun birovning Parley QR kodini skanerlang.",
  "qr.fromPhoto": "Rasmdan skanerlash",
  "qr.scanAgain": "Qayta skanerlash",
  "qr.reading": "Rasm o‘qilmoqda…",
  "section.manageStorage": "Manage storage", // en
  "home.storageMediaSub": "Storage on this device, network usage, auto-download", // en
  "chats.fullQualityHdNote": "Off, photos are made smaller before they’re sent.", // en
  "storage.device": "On this device", // en
  "storage.manage": "Manage storage", // en
  "storage.manageSub": "{size} of media on this device", // en
  "storage.manageSubNone": "No media kept on this device yet", // en
  "storage.network": "Network", // en
  "autoDownload.title": "Media auto-download", // en
  "autoDownload.mobile": "When using mobile data", // en
  "autoDownload.wifi": "When connected on Wi-Fi", // en
  "autoDownload.none": "No media", // en
  "autoDownload.all": "All media", // en
  "autoDownload.photos": "Photos", // en
  "autoDownload.audio": "Audio", // en
  "autoDownload.videos": "Videos", // en
  "autoDownload.documents": "Documents", // en
  "autoDownload.audioSub": "Voice messages and audio files", // en
  "autoDownload.documentsSub": "Kept on this device, so they open at once", // en
  "autoDownload.note": "Your own media always shows. Computers always count as Wi-Fi.", // en
  "autoDownload.sheetNote": "What’s ticked downloads by itself on this network. Anything else waits for a tap.", // en
  "quality.title": "Media upload quality", // en
  "quality.row": "Photos and videos", // en
  "quality.standard": "Standard quality", // en
  "quality.standardSub": "Smaller and quicker to send, best on mobile data", // en
  "quality.hd": "HD quality", // en
  "quality.hdSub": "Sharper, and about four times larger", // en
  "quality.note": "Each photo and video can still go the other way: tap HD before you send it.", // en
  "manage.onDevice": "Media on this device", // en
  "manage.legendMedia": "Media", // en
  "manage.legendOther": "Other Parley data", // en
  "manage.legendFree": "Free for Parley", // en
  "manage.barLabel": "Storage this browser gives Parley: {media} of media, {other} of other data, {free} free", // en
  "manage.honest": "Deleting here frees space on this device only. Files download again when you open them.", // en
  "manage.review": "Review and delete items", // en
  "manage.large": "Larger than 5 MB", // en
  "manage.chats": "Chats", // en
  "manage.statuses": "Status updates", // en
  "manage.other": "Other media", // en
  "manage.otherSub": "From chats this browser hasn’t opened lately", // en
  "manage.count_one": "{count} file · {size}", // en
  "manage.count_other": "{count} files · {size}", // en
  "manage.emptyTitle": "Nothing kept here yet", // en
  "manage.emptyText": "Media you open is kept on this device, so it never downloads twice.", // en
  "manage.sort": "Sort", // en
  "manage.largest": "Largest", // en
  "manage.newest": "Newest", // en
  "manage.selectAll": "Select all", // en
  "manage.selectNone": "Select none", // en
  "manage.selected_one": "{count} selected · {size}", // en
  "manage.selected_other": "{count} selected · {size}", // en
  "manage.delete": "Delete from this device", // en
  "manage.deleteTitle_one": "Delete {count} file from this device?", // en
  "manage.deleteTitle_other": "Delete {count} files from this device?", // en
  "manage.deleteBody": "They stay in the chat. They download again from Parley’s server when you open them.", // en
  "manage.freeUp": "Free up space", // en
  "manage.freeUpTitle": "Free up {size}?", // en
  "manage.freeUpBody": "The messages stay. This chat’s photos, videos, voice messages and documents leave this device, and download again when you open them.", // en
  "manage.freed": "Freed {size}", // en
  "manage.pick": "Select {name}", // en
  "manage.chatEmpty": "Nothing from this chat is on this device", // en
  "manage.back": "Back to Manage storage", // en
  "manage.file": "File", // en
  "manage.files_one": "{count} file", // en
  "manage.files_other": "{count} files", // en
  "section.payments": "Payments", // en
  "home.paymentsSub": "Your UPI ID for payment requests", // en
  "payments.yourId": "Your UPI ID", // en
  "payments.idLabel": "UPI ID", // en
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "Enter a UPI ID like name@bank.", // en
  "payments.nameLabel": "Name shown to payers", // en
  "payments.sealedNote": "Sealed for your own devices. Others see it only on payment cards you send them.", // en
  "payments.saved": "UPI ID saved", // en
  "payments.cantSave": "This device can’t save it yet. Open Parley on one of your other devices, then try again.", // en
  "payments.emptyTitle": "Add your UPI ID", // en
  "payments.emptyBody": "So people can pay you from a payment request, in their own UPI app. It’s sealed for your devices; others see it only on the cards you send them.", // en
  "payments.add": "Add UPI ID", // en
  "payments.change": "Change UPI ID", // en
  "payments.shownAs": "Shown as {name}", // en
  "payments.idNote": "Payment requests you send carry this UPI ID, sealed in the card.", // en
  "payments.showQr": "Show my UPI QR", // en
  "payments.showQrSub": "A code anyone can scan to pay you", // en
  "payments.qrLabel": "UPI QR code to pay {name}", // en
  "payments.qrScan": "Scan with any UPI app to pay", // en
  "payments.remove": "Remove UPI ID", // en
  "payments.removeTitle": "Remove your UPI ID?", // en
  "payments.removeBody": "It’s removed from all your devices. Cards you’ve already sent keep the UPI ID they carry.", // en
  "payments.lockedTitle": "Saved on your other devices", // en
  "payments.lockedSub": "Sealed so only your devices can read it", // en
  "payments.lockedNote": "It shows here once one of your other devices with Parley open has sent this one the key.", // en
  "payments.lockedForm": "Your saved UPI ID is sealed for your other devices and can’t be read here yet. Open Parley on one of them, or type it here.", // en
  "payments.howTitle": "How payments work", // en
  "payments.how1": "Attach → Payment in a chat asks someone to pay you, splits a bill in a group, or pays someone. Pay with UPI opens the payer’s own UPI app with the amount filled in; on a computer it shows a UPI QR code to scan.", // en
  "payments.how2": "Parley doesn’t move money and can’t see payments. “I’ve paid” and “Received” are what people tap on the card, so check your UPI app or bank to be sure.", // en
  "payments.how3": "Cards are end-to-end encrypted: the server never sees the amount, the note or anyone’s UPI ID.", // en
  "storage.power": "Power saving", // en
  "storage.powerOff": "Off", // en
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Automatic", // en
  "storage.powerNote": "Stops most motion and images so Parley uses less battery.", // en
  "storage.powerAutoNote": "Turns on by itself while the battery is below {percent} and not charging.", // en
  "storage.powerAutoNow": "On now: the battery is at {percent}.", // en
  "storage.powerAutoUnknown": "This browser doesn’t say how charged the battery is, so Automatic stays off here.", // en
  "section.chatBackup": "Chat backup", // en
  "chatBackup.row": "Chat backup", // en
  "chatBackup.rowOff": "Off", // en
  "chatBackup.rowLast": "Last backup: {when}", // en
  "chatBackup.rowNone": "On, the first backup hasn’t finished", // en
  "chatBackup.offTitle": "Back up your chats", // en
  "chatBackup.offBody": "Get your messages back if you lose or change your phone, with no other device needed. Only your recovery key or passkey can open the backup. Parley can’t.", // en
  "chatBackup.turnOn": "Turn on backup", // en
  "chatBackup.onTitle": "Your chats are backed up", // en
  "chatBackup.noneYetTitle": "Backup is on", // en
  "chatBackup.noneYet": "The first backup hasn’t finished yet.", // en
  "chatBackup.lastBackup": "Last backup", // en
  "chatBackup.size": "Size", // en
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Made on this device", // en
  "chatBackup.madeOn": "Made on {device}", // en
  "chatBackup.otherDevice": "{device} makes your backups. Back up now to make them on this device instead.", // en
  "chatBackup.deviceGone": "The device that made your backups has signed out. Back up now to carry on from this device.", // en
  "chatBackup.olderOnServer": "Parley’s server lists an older backup than the last one this device made, so a new one is due now.", // en
  "chatBackup.backUpNow": "Back up now", // en
  "chatBackup.preparing": "Sealing your messages…", // en
  "chatBackup.backingUp": "Backing up… {percent}", // en
  "chatBackup.sent": "{size} sent, end-to-end encrypted", // en
  "chatBackup.finishing": "Finishing…", // en
  "chatBackup.doneToast": "Your chats are backed up.", // en
  "chatBackup.settings": "Back up", // en
  "chatBackup.frequency": "Back up automatically", // en
  "chatBackup.daily": "Daily", // en
  "chatBackup.dailySub": "Once a day, while Parley is open", // en
  "chatBackup.weekly": "Weekly", // en
  "chatBackup.weeklySub": "Once a week, while Parley is open", // en
  "chatBackup.monthly": "Monthly", // en
  "chatBackup.monthlySub": "Once a month, while Parley is open", // en
  "chatBackup.off": "Off", // en
  "chatBackup.offSub": "Only when you tap Back up now", // en
  "chatBackup.videos": "Include videos", // en
  "chatBackup.videosOn": "Videos play on a new phone", // en
  "chatBackup.videosOff": "Videos stay locked on a new phone", // en
  "chatBackup.wifi": "Back up on Wi-Fi only", // en
  "chatBackup.wifiOn": "Automatic backups wait for Wi-Fi", // en
  "chatBackup.wifiOff": "Automatic backups use mobile data too", // en
  "chatBackup.settingsNote": "A backup holds your messages’ text and the keys to your photos, videos and documents. The files themselves stay on Parley’s server, sealed, so a backup stays small.", // en
  "chatBackup.protection": "End-to-end encryption", // en
  "chatBackup.byKey": "Protected with a recovery key", // en
  "chatBackup.byKeySub": "Your 64-digit key opens it", // en
  "chatBackup.byPasskey": "Protected with a passkey", // en
  "chatBackup.byPasskeySub": "Your fingerprint, face or screen lock opens it", // en
  "chatBackup.protectionNote": "Parley can’t open your backup or reset its key. Without your key or passkey, the backup can’t be restored.", // en
  "chatBackup.changeTitle": "Change protection", // en
  "chatBackup.changeKey": "Change recovery key", // en
  "chatBackup.changeKeySub": "Get a new key. The old one stops working.", // en
  "chatBackup.usePasskey": "Use a passkey instead", // en
  "chatBackup.usePasskeySub": "Unlock it with your fingerprint, face or screen lock", // en
  "chatBackup.useKey": "Use a recovery key instead", // en
  "chatBackup.useKeySub": "A 64-digit key that works on any phone", // en
  "chatBackup.changeNote": "Your backup is sealed again right away. The old protection stops working once that’s done.", // en
  "chatBackup.restoreRow": "Restore from backup", // en
  "chatBackup.restoreRowSub": "Bring back messages from your backup on this device", // en
  "chatBackup.fileGroup": "Backup file", // en
  "chatBackup.fileRow": "Backup file", // en
  "chatBackup.turnOff": "Turn off backup", // en
  "chatBackup.turnOffSub": "Deletes your backup from Parley’s server", // en
  "chatBackup.turnOffTitle": "Turn off chat backup?", // en
  "chatBackup.turnOffBody": "Your backup is deleted from Parley’s server now. The messages on your devices stay.", // en
  "chatBackup.turnOffAction": "Turn off", // en
  "chatBackup.turnedOff": "Chat backup is off. Your backup was deleted.", // en
  "chatBackup.protectTitle": "Protect your backup", // en
  "chatBackup.protectBody": "Choose what opens your backup. Parley can’t open it, and can’t reset it for you.", // en
  "chatBackup.passkeyOption": "Passkey", // en
  "chatBackup.passkeyOptionSub": "Your fingerprint, face or screen lock. Best when your passkeys move with you to a new phone.", // en
  "chatBackup.passkeyNo": "This browser can’t lock a backup with a passkey.", // en
  "chatBackup.keyOption": "64-digit recovery key", // en
  "chatBackup.keyOptionSub": "Write it down or keep it in a password manager. Works on any phone.", // en
  "chatBackup.recommended": "Recommended", // en
  "chatBackup.continue": "Continue", // en
  "chatBackup.keyTitle": "Your recovery key", // en
  "chatBackup.keyBody": "Write it down or save it somewhere safe, away from this phone. You’ll need it to restore your chats, and Parley can’t show it again.", // en
  "chatBackup.keyAria": "Recovery key, 16 groups of 4 digits", // en
  "chatBackup.copy": "Copy", // en
  "chatBackup.copied": "Key copied. Paste it somewhere safe.", // en
  "chatBackup.download": "Save as file", // en
  "chatBackup.saved": "I’ve saved it", // en
  "chatBackup.group": "Group {n}", // en
  "chatBackup.groupDigits": "Group {n}: {digits}", // en
  "chatBackup.confirmTitle": "Confirm your key", // en
  "chatBackup.confirmBody": "Type groups {a} and {b} of your recovery key, so you know you have it.", // en
  "chatBackup.confirmWrong": "That doesn’t match your key. Check those two groups and try again.", // en
  "chatBackup.showAgain": "Show key", // en
  "chatBackup.confirm": "Turn on backup", // en
  "chatBackup.confirmChange": "Use the new key", // en
  "chatBackup.passkeyWaiting": "Use your passkey to lock the backup…", // en
  "chatBackup.passkeyName": "Chat backup", // en
  "chatBackup.keyFileTitle": "Parley chat backup: recovery key for @{handle}", // en
  "chatBackup.keyFileNote": "Keep this somewhere safe, away from your phone. It opens your chat backup, and Parley can’t reset it.", // en
  "chatBackup.restoreTitle": "Restore your chats", // en
  "chatBackup.restoreFrom": "Backup from {when}", // en
  "chatBackup.restoreSize": "{size}, made on {device}", // en
  "chatBackup.restoreBody": "Enter the recovery key you saved when you turned on backup.", // en
  "chatBackup.restorePasskeyBody": "This backup is locked with a passkey. Use it to restore your chats.", // en
  "chatBackup.keyLabel": "Recovery key", // en
  "chatBackup.keyPlaceholder": "64 digits", // en
  "chatBackup.keyCount": "{count} of 64 digits", // en
  "chatBackup.restore": "Restore", // en
  "chatBackup.restorePasskey": "Restore with passkey", // en
  "chatBackup.notNow": "Not now", // en
  "chatBackup.checking": "Checking your key…", // en
  "chatBackup.downloading": "{got} of {total}", // en
  "chatBackup.restoring": "Restoring… {percent}", // en
  "chatBackup.restoredTitle": "Chats restored", // en
  "chatBackup.restored_one": "{count} message came back from your backup.", // en
  "chatBackup.restored_other": "{count} messages came back from your backup.", // en
  "chatBackup.restoredNone": "Everything in your backup was already on this device.", // en
  "chatBackup.restoredNote": "A message that arrived after {when} shows “Waiting for this message” until you tap Ask again, so the sender’s phone sends it again.", // en
  "chatBackup.close": "Done", // en
  "chatBackup.unlockTitle": "Back up from this device", // en
  "chatBackup.unlockBody": "Enter your recovery key once, so this device can make your backups.", // en
  "chatBackup.unlockPasskeyBody": "Use your passkey once, so this device can make your backups.", // en
  "chatBackup.unlock": "Continue", // en
  "chatBackup.unlockPasskey": "Use passkey", // en
  "chatBackup.offerOther": "You can also approve this device on a phone or computer that’s signed in.", // en
  "import.auto": "Each chat in the file comes in at once. Parley finds your name in each one.", // en
  "import.source.whatsapp": "Pick the .zip or .txt you exported", // en
  "import.source.telegram": "Pick the result.json you exported", // en
  "chatBackup.downloaded": "Downloaded", // en
  "chats.callLogKeep": "Keep until deleted", // en
  "chats.callLogKeepSub": "Calls stay until you delete them.", // en
  "chats.callLogDay": "1 day", // en
  "chats.callLogDaySub": "Calls are deleted after a day.", // en
  "chats.callLogWeek": "1 week", // en
  "chats.callLogWeekSub": "Calls are deleted after a week.", // en
  "chats.callLogQuarter": "3 months", // en
  "chats.callLogQuarterSub": "Calls are deleted after three months.", // en
  "data.downloadAction": "Download", // en
  "data.started": "Download started", // en
  "data.preparing": "Yuklab olish tayyorlanmoqda",
  "notify.status": "Status", // en
  "notify.statusSub": "Alerts when someone mentions you in a status update", // en
  "notify.outgoingSound": "Sound for outgoing messages", // en
  "notify.outgoingSoundSub": "Plays the chat’s tone when you send a message", // en
  "security.title": "Security", // en
  "security.notify": "Security notifications", // en
  "appearance.themeAuto": "Automatic", // en
  "appearance.themeNote": "Automatic follows your phone’s light or dark setting.", // en
  "security.notifyOn": "Get an alert on your other devices when your account signs in somewhere new.", // en
  "security.alertTitle": "New sign-in to your account", // en
  "security.alertBody": "{device}. If this wasn’t you, sign it out in Settings → Linked devices.", // en
  "strict.group": "Strict mode", // en
  "strict.title": "Strict mode", // en
  "strict.sub": "The tightest privacy and security, in one switch", // en
  "strict.onSub": "On. Only your contacts can reach you.", // en
  "strict.offNote": "For anyone who may be targeted: journalists, activists, public figures, or someone being harassed.", // en
  "strict.onNote": "The settings it changed are held while it’s on. Turning it off puts them back as they were.", // en
  "strict.held": "Strict mode sets this. Turn it off to change it.", // en
  "strict.heldShort": "Off while strict mode is on", // en
  "strict.askTitle": "Turn on strict mode?", // en
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:", // en
  "strict.lineMessages": "Only your contacts can start a chat with you", // en
  "strict.lineProfile": "Only your contacts see your last seen, photo and about", // en
  "strict.lineGroups": "Only your contacts can add you to groups", // en
  "strict.lineCalls": "Calls from people not in your contacts don’t ring", // en
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address", // en
  "strict.lineLinks": "No link previews, so no page is opened for a link", // en
  "strict.lineAlerts": "Security notifications stay on", // en
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.", // en
  "strict.turnOn": "Turn on", // en
  "strict.turnedOn": "Strict mode is on", // en
  "strict.turnedOff": "Strict mode is off. Your settings are back as they were.", // en
};
