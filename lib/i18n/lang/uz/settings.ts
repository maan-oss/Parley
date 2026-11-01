import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const uz: Translation<typeof en> = {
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
  "privacy.messagesQuestion": "Sizga kim xabar yozishi mumkin",
  "privacy.messagesNote": "Sizga xabar yoza olmaydigan odamga suhbat boshlashga uringanda bu haqda aytiladi.",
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
  "section.chatBackup": "Suhbatlar zaxirasi",
  "chatBackup.row": "Suhbatlar zaxirasi",
  "chatBackup.rowOff": "O‘chiq",
  "chatBackup.rowLast": "So‘nggi zaxira: {when}",
  "chatBackup.rowNone": "Yoqilgan, birinchi zaxira hali tugamagan",
  "chatBackup.offTitle": "Suhbatlaringizni zaxiralang",
  "chatBackup.offBody": "Telefoningizni yo‘qotsangiz yoki almashtirsangiz, boshqa qurilma kerak bo‘lmagan holda xabarlaringizni qaytaring. Zaxirani faqat tiklash kalitingiz yoki passkey’ingiz ocha oladi. Parley ocha olmaydi.",
  "chatBackup.turnOn": "Zaxirani yoqish",
  "chatBackup.onTitle": "Suhbatlaringiz zaxiralangan",
  "chatBackup.noneYetTitle": "Zaxira yoqilgan",
  "chatBackup.noneYet": "Birinchi zaxira hali tugamagan.",
  "chatBackup.lastBackup": "So‘nggi zaxira",
  "chatBackup.size": "Hajmi",
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Shu qurilmada yaratilgan",
  "chatBackup.madeOn": "{device} da yaratilgan",
  "chatBackup.otherDevice": "Zaxiralaringizni {device} yaratadi. Buning o‘rniga ularni shu qurilmada yaratish uchun hozir zaxiralang.",
  "chatBackup.deviceGone": "Zaxiralaringizni yaratgan qurilma tizimdan chiqdi. Shu qurilmadan davom ettirish uchun hozir zaxiralang.",
  "chatBackup.olderOnServer": "Parley serveri bu qurilma yaratgan oxirgisidan eskiroq zaxirani ko‘rsatmoqda, shuning uchun hozir yangisini yaratish kerak.",
  "chatBackup.backUpNow": "Hozir zaxiralash",
  "chatBackup.preparing": "Xabarlaringiz shifrlanmoqda…",
  "chatBackup.backingUp": "Zaxiralanmoqda… {percent}",
  "chatBackup.sent": "{size} yuborildi, uchidan uchigacha shifrlangan",
  "chatBackup.finishing": "Yakunlanmoqda…",
  "chatBackup.doneToast": "Suhbatlaringiz zaxiralandi.",
  "chatBackup.settings": "Zaxiralash",
  "chatBackup.frequency": "Avtomatik zaxiralash",
  "chatBackup.daily": "Har kuni",
  "chatBackup.dailySub": "Kuniga bir marta, Parley ochiq bo‘lganda",
  "chatBackup.weekly": "Har hafta",
  "chatBackup.weeklySub": "Haftasiga bir marta, Parley ochiq bo‘lganda",
  "chatBackup.monthly": "Har oy",
  "chatBackup.monthlySub": "Oyiga bir marta, Parley ochiq bo‘lganda",
  "chatBackup.off": "O‘chiq",
  "chatBackup.offSub": "Faqat “Hozir zaxiralash” tugmasini bossangiz",
  "chatBackup.videos": "Videolarni qo‘shish",
  "chatBackup.videosOn": "Videolar yangi telefonda ijro etiladi",
  "chatBackup.videosOff": "Videolar yangi telefonda qulflangan holda qoladi",
  "chatBackup.wifi": "Faqat Wi-Fi orqali zaxiralash",
  "chatBackup.wifiOn": "Avtomatik zaxiralar Wi-Fi ni kutadi",
  "chatBackup.wifiOff": "Avtomatik zaxiralar mobil internetdan ham foydalanadi",
  "chatBackup.settingsNote": "Zaxira xabarlaringiz matnini hamda rasm, video va hujjatlaringiz kalitlarini saqlaydi. Fayllarning o‘zi Parley serverida shifrlangan holda qoladi, shuning uchun zaxira hajmi kichik bo‘ladi.",
  "chatBackup.protection": "Uchidan uchigacha shifrlash",
  "chatBackup.byKey": "Tiklash kaliti bilan himoyalangan",
  "chatBackup.byKeySub": "Uni 64 raqamli kalitingiz ochadi",
  "chatBackup.byPasskey": "Passkey bilan himoyalangan",
  "chatBackup.byPasskeySub": "Uni barmoq izi, yuz yoki ekran qulfi ochadi",
  "chatBackup.protectionNote": "Parley zaxirangizni ocha olmaydi va uning kalitini tiklay olmaydi. Kalit yoki passkey bo‘lmasa, zaxirani tiklab bo‘lmaydi.",
  "chatBackup.changeTitle": "Himoyani o‘zgartirish",
  "chatBackup.changeKey": "Tiklash kalitini o‘zgartirish",
  "chatBackup.changeKeySub": "Yangi kalit oling. Eskisi ishlamay qoladi.",
  "chatBackup.usePasskey": "Buning o‘rniga passkey ishlatish",
  "chatBackup.usePasskeySub": "Uni barmoq izi, yuz yoki ekran qulfi bilan oching",
  "chatBackup.useKey": "Buning o‘rniga tiklash kalitidan foydalanish",
  "chatBackup.useKeySub": "Istalgan telefonda ishlaydigan 64 raqamli kalit",
  "chatBackup.changeNote": "Zaxirangiz darhol qaytadan shifrlanadi. Bu tugagach, eski himoya ishlamay qoladi.",
  "chatBackup.restoreRow": "Zaxiradan tiklash",
  "chatBackup.restoreRowSub": "Zaxirangizdagi xabarlarni shu qurilmaga qaytarish",
  "chatBackup.fileGroup": "Zaxira fayli",
  "chatBackup.fileRow": "Zaxira fayli",
  "chatBackup.turnOff": "Zaxirani o‘chirish",
  "chatBackup.turnOffSub": "Zaxirangizni Parley serveridan o‘chiradi",
  "chatBackup.turnOffTitle": "Suhbatlar zaxirasi o‘chirilsinmi?",
  "chatBackup.turnOffBody": "Zaxirangiz hozir Parley serveridan o‘chiriladi. Qurilmalaringizdagi xabarlar qoladi.",
  "chatBackup.turnOffAction": "O‘chirish",
  "chatBackup.turnedOff": "Suhbatlar zaxirasi o‘chiq. Zaxirangiz o‘chirildi.",
  "chatBackup.protectTitle": "Zaxirangizni himoyalang",
  "chatBackup.protectBody": "Zaxirangizni nima ochishini tanlang. Parley uni ocha olmaydi va siz uchun tiklay olmaydi.",
  "chatBackup.passkeyOption": "Passkey", // en
  "chatBackup.passkeyOptionSub": "Barmoq izi, yuz yoki ekran qulfi. Passkey’laringiz yangi telefonga siz bilan birga o‘tganda eng yaxshisi.",
  "chatBackup.passkeyNo": "Bu brauzer zaxirani passkey bilan qulflay olmaydi.",
  "chatBackup.keyOption": "64 raqamli tiklash kaliti",
  "chatBackup.keyOptionSub": "Uni yozib qo‘ying yoki parol menejerida saqlang. Istalgan telefonda ishlaydi.",
  "chatBackup.recommended": "Tavsiya etiladi",
  "chatBackup.continue": "Davom etish",
  "chatBackup.keyTitle": "Tiklash kalitingiz",
  "chatBackup.keyBody": "Uni yozib qo‘ying yoki shu telefondan uzoqda xavfsiz joyda saqlang. Suhbatlaringizni tiklash uchun u kerak bo‘ladi va Parley uni qayta ko‘rsata olmaydi.",
  "chatBackup.keyAria": "Tiklash kaliti, 4 raqamdan iborat 16 ta guruh",
  "chatBackup.copy": "Nusxalash",
  "chatBackup.copied": "Kalit nusxalandi. Uni xavfsiz joyga joylashtiring.",
  "chatBackup.download": "Fayl sifatida saqlash",
  "chatBackup.saved": "Saqlab qo‘ydim",
  "chatBackup.group": "{n}-guruh",
  "chatBackup.groupDigits": "{n}-guruh: {digits}",
  "chatBackup.confirmTitle": "Kalitingizni tasdiqlang",
  "chatBackup.confirmBody": "Tiklash kalitingizning {a}- va {b}-guruhlarini kiriting, shunda uni saqlaganingizga ishonch hosil qilasiz.",
  "chatBackup.confirmWrong": "Bu kalitingizga mos kelmaydi. O‘sha ikki guruhni tekshirib, qayta urinib ko‘ring.",
  "chatBackup.showAgain": "Kalitni ko‘rsatish",
  "chatBackup.confirm": "Zaxirani yoqish",
  "chatBackup.confirmChange": "Yangi kalitdan foydalanish",
  "chatBackup.passkeyWaiting": "Zaxirani qulflash uchun passkey’ingizdan foydalaning…",
  "chatBackup.passkeyName": "Suhbatlar zaxirasi",
  "chatBackup.keyFileTitle": "Parley suhbatlar zaxirasi: @{handle} uchun tiklash kaliti",
  "chatBackup.keyFileNote": "Buni telefoningizdan uzoqda, xavfsiz joyda saqlang. U suhbatlar zaxirangizni ochadi va Parley uni tiklay olmaydi.",
  "chatBackup.restoreTitle": "Suhbatlaringizni tiklash",
  "chatBackup.restoreFrom": "{when} dagi zaxira",
  "chatBackup.restoreSize": "{size}, {device} da yaratilgan",
  "chatBackup.restoreBody": "Zaxirani yoqqaningizda saqlagan tiklash kalitingizni kiriting.",
  "chatBackup.restorePasskeyBody": "Bu zaxira passkey bilan qulflangan. Suhbatlaringizni tiklash uchun undan foydalaning.",
  "chatBackup.keyLabel": "Tiklash kaliti",
  "chatBackup.keyPlaceholder": "64 ta raqam",
  "chatBackup.keyCount": "64 tadan {count} tasi",
  "chatBackup.restore": "Tiklash",
  "chatBackup.restorePasskey": "Passkey bilan tiklash",
  "chatBackup.notNow": "Hozir emas",
  "chatBackup.checking": "Kalitingiz tekshirilmoqda…",
  "chatBackup.downloading": "{total} dan {got}",
  "chatBackup.restoring": "Tiklanmoqda… {percent}",
  "chatBackup.restoredTitle": "Suhbatlar tiklandi",
  "chatBackup.restored_one": "Zaxirangizdan {count} ta xabar qaytdi.",
  "chatBackup.restored_other": "Zaxirangizdan {count} ta xabar qaytdi.",
  "chatBackup.restoredNone": "Zaxirangizdagi hamma narsa allaqachon shu qurilmada edi.",
  "chatBackup.restoredNote": "{when} dan keyin kelgan xabarda siz “Qayta so‘rash” tugmasini bosmaguningizcha “Bu xabar kutilmoqda” deb ko‘rsatiladi, shunda jo‘natuvchining telefoni uni qayta yuboradi.",
  "chatBackup.close": "Tayyor",
  "chatBackup.unlockTitle": "Shu qurilmadan zaxiralash",
  "chatBackup.unlockBody": "Tiklash kalitingizni bir marta kiriting, shunda bu qurilma zaxiralaringizni yarata oladi.",
  "chatBackup.unlockPasskeyBody": "Passkey’ingizdan bir marta foydalaning, shunda bu qurilma zaxiralaringizni yarata oladi.",
  "chatBackup.unlock": "Davom etish",
  "chatBackup.unlockPasskey": "Passkey ishlatish",
  "chatBackup.offerOther": "Shuningdek, bu qurilmani tizimga kirgan telefon yoki kompyuterda tasdiqlashingiz mumkin.",
  "back": "Sozlamalarga qaytish",
  "title": "Sozlamalar",
  "section.account": "Hisob",
  "section.privacy": "Maxfiylik",
  "section.devices": "Ulangan qurilmalar",
  "section.chats": "Suhbatlar",
  "section.notifications": "Bildirishnomalar",
  "section.appearance": "Appearance preferences",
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
  "passkeys.defaultName": "Passkey", // en
  "twoStep.turnedOn": "Ikki bosqichli tasdiqlash yoqilgan",
  "twoStep.turnedOff": "Ikki bosqichli tasdiqlash o‘chiq",
  "twoStep.checking": "Tekshirilmoqda…",
  "twoStep.onText": "Yoqilgan. Kirish uchun autentifikator ilovangizdagi kod kerak.",
  "twoStep.yourPassword": "Parolingiz",
  "twoStep.passwordLabel": "Ikki bosqichlini o‘chirish uchun parol",
  "twoStep.turnOff": "O‘chirish",
  "twoStep.turnOffButton": "Ikki bosqichlini o‘chirish",
  "twoStep.setupText": "Bu kalitni autentifikator ilovasiga qo‘shing, so‘ng u ko‘rsatgan olti raqamli kodni kiriting.",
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
  "privacy.lastSeenNote": "“Hech kim” ni tanlasangiz, boshqalarning oxirgi marta onlayn bo‘lgan vaqti ham sizdan yashiriladi.",
  "privacy.photo": "Profil rasmi",
  "privacy.photoQuestion": "Profil rasmingizni kim ko‘ra oladi",
  "privacy.about": "Haqida",
  "privacy.aboutQuestion": "“Haqida” qatoringizni kim ko‘ra oladi",
  "privacy.groups": "Guruhlar",
  "privacy.groupsQuestion": "Sizni guruhlarga kim qo‘sha oladi",
  "privacy.groupsNote": "Sizni qo‘sha olmaydigan har kim buning o‘rniga sizga qo‘shilish havolasini yuborishi mumkin.",
  "privacy.calls": "Qo‘ng‘iroqlar",
  "privacy.callFiltering": "Notanish odamlardan qo‘ng‘iroqlar",
  "privacy.callFilteringNote": "Kontaktlaringizdan qo‘ng‘iroqlar doim jiringlaydi.",
  "privacy.filterNever": "Odatdagidek jiringlasin",
  "privacy.filterNeverSub": "Sizga qo‘ng‘iroq qila oladigan har kimning qo‘ng‘irog‘i jiringlaydi.",
  "privacy.filterAsk": "Nega qo‘ng‘iroq qilayotganini so‘rash",
  "privacy.filterAskSub": "Jiringlashdan oldin ular kimligini va nega qo‘ng‘iroq qilayotganini aytadi.",
  "privacy.silenceCalls": "Noma’lum qo‘ng‘iroqlarni jim qilish",
  "privacy.silenceCallsSub": "Ular jiringlamaydi va o‘tkazib yuborilgan qo‘ng‘iroq sifatida ko‘rinadi.",
  "privacy.protectIp": "Qo‘ng‘iroqlarda IP manzilni himoyalash",
  "privacy.protectIpSub": "Qo‘ng‘iroqlar Parley relay’i orqali o‘tadi, shuning uchun IP manzilingiz yashirin qoladi.",
  "privacy.cameraEffects": "Kamera effektlariga ruxsat berish",
  "privacy.cameraEffectsSub": "Video qo‘ng‘iroqlardagi filtrlar va fonlar.",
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
  "chats.timerNote": "Har bir suhbat o‘z taymerini o‘z ma’lumot ekranidan o‘zgartira oladi.",
  "chats.archive": "Arxiv",
  "chats.keepArchived": "Suhbatlarni arxivda saqlash",
  "chats.keepArchivedOn": "Yangi xabarlar ularni arxivdan chiqarmaydi",
  "chats.keepArchivedOff": "Yangi xabarlar ularni qaytaradi",
  "chats.showUpdates": "Yangilanishlarni ko'rsatish",
  "chats.showUpdatesOn": "Yangilanishlar suhbatlar ro'yxatida ko'rinadi",
  "chats.showUpdatesOff": "Yangilanishlar suhbatlar ro'yxatida yashirilgan",
  "chats.links": "Havolalar",
  "chats.linkPreviews": "Havola oldindan ko‘rinishi",
  "chats.linkPreviewsOn": "Suhbatlardagi veb-havolalar uchun kartochkalar",
  "chats.linkPreviewsOff": "Kartochkalar yo‘q, siz yuborgan havolalar uchun hech narsa yuklanmaydi",
  "chats.voiceTranscripts": "Ovozli xabar matnlari",
  "chats.voiceTranscriptsOn": "Ovozli xabarlarga yozma nusxa qo‘shilib yuboriladi.",
  "chats.voiceTranscriptsOff": "Ovozli xabarlar yozma nusxasiz yuboriladi.",
  "chats.voiceTranscriptsNote": "Chrome va Edge audioni o‘zlarining nutq xizmatiga yuboradi. Boshqa brauzerlar matn yubormaydi.",
  "chats.linkPreviewsNote": "Parley serveri kartochka yaratish uchun har bir havolani bir marta yuklaydi.",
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
  "locked.note": "Suhbat qulfi suhbatlarni ekranlaringizda ko‘zdan yashiradi, ularning bildirishnomalarida ism yoki matn ko‘rinmaydi. Qulflangan suhbatlar ham boshqa barcha suhbatlar kabi uchdan uchgacha shifrlangan; PIN ularni faqat shu qurilmada yashiradi.",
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
  "notify.testAlert": "Sinov ogohlantirishini yuborish",
  "notify.testAlertSub": "Har bir qurilmangizga bittadan yuboriladi",
  "notify.testAlertOff": "Avval yuqoridagi ogohlantirishlarni yoqing",
  "notify.testAlertSend": "Yuborish",
  "notify.testSent": "Sinov ogohlantirishi yuborildi. U bir necha soniya ichida yetib borishi kerak.",
  "notify.testNone": "Hali ogohlantirish uchun birorta qurilma sozlanmagan.",
  "notify.testBody": "Bu qurilmada ogohlantirishlar ishlamoqda.",
  "notify.blocked": "Brauzeringizning sayt sozlamalarida bloklangan",
  "notify.closedUnsupported": "Bu brauzer Parley yopiq bo‘lganda bildirishnomalarni ko‘rsata olmaydi",
  "notify.messages": "Xabarlar",
  "notify.messagesSub": "Shaxsiy suhbatlardagi yangi xabarlar",
  "notify.groups": "Guruhlar",
  "notify.groupsSub": "Guruhlar va e’lonlardagi yangi xabarlar",
  "notify.calls": "Qo‘ng‘iroqlar",
  "notify.callsSub": "Kiruvchi ovozli va video qo‘ng‘iroqlar",
  "clockOff": "Qurilmangizdagi soat {minutes} daqiqaga noto‘g‘ri, shuning uchun yuborgan xabarlaringizdagi vaqt noto‘g‘ri bo‘lishi mumkin. Qurilma sozlamalarida sana va vaqtni avtomatik rejimga o‘tkazing.",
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
  "appLock.biometric": "Barmoq izi yoki yuz bilan qulfni ochish",
  "appLock.useBiometric": "Barmoq izi yoki yuzdan foydalanish",
  "appLock.biometricReason": "Parley qulfini ochish",
  "import.media.clear": "Mediani tozalash",
  "import.media.clearTitle": "Barcha qurilmalaringizdan media oʻchirilsinmi?",
  "import.media.clearText": "Ushbu suhbatdagi rasmlar, videolar va fayllar barcha qurilmalaringizdan olib tashlanadi. Xabarlar qoladi.",
  "import.media.clearConfirm": "Mediani tozalash",
  "import.media.cleared": "Media oʻchirildi",
  "chats.callLog": "Qo‘ng‘iroqlar tarixi",
  "chats.fullQuality": "Rasmlarni to‘liq sifatda yuborish",
  "chats.fullQualitySub": "Rasmlar hajmi va tafsilotlarini saqlaydi",
  "chats.callLogOff": "Qo‘ng‘iroqlar tarixi o‘chirilguncha saqlanadi",
  "chats.callLogOn": "Qo‘ng‘iroq jurnallari {length} dan keyin o‘chiriladi",
  "chats.callLogNote": "Eski qo‘ng‘iroqlar avtomatik o‘chiriladi.",
  "notify.reactions": "Reaksiyalar",
  "notify.reactionsSub": "Kimdir xabaringizga reaksiya bildirganda",
  "notify.previews": "Oldindan ko‘rinishni ko‘rsatish",
  "notify.previewsSub": "Bildirishnomada yangi xabarlar matnini ko‘rsatish",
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
  "tone.pop": "Pop", // en
  "tone.popHint": "Tez ko‘tarilgan tovush",
  "tone.chime": "Qo‘ng‘iroqcha",
  "tone.chimeHint": "Uchta ko‘tariluvchi nota",
  "tone.drop": "Tomchi",
  "tone.dropHint": "Pastga tushayotgan suv tomchisi",
  "tone.silent": "Ovozsiz",
  "tone.silentHint": "Ovoz yo‘q",
  "storage.saved": "Hisobingiz uchun saqlangan",
  "storage.chats": "Suhbatlar",
  "storage.texts": "Matnli xabarlar",
  "storage.media": "Rasmlar, ovozli xabarlar va stikerlar",
  "storage.documents": "Hujjatlar",
  "storage.none": "Yo‘q",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "Holatlar",
  "storage.statusesValue": "{mine} ta sizniki · {others} ta boshqalardan",
  "storage.calls": "Qo‘ng‘iroqlar jurnali yozuvlari",
  "storage.note": "Suhbatlar Parley serverida saqlanadi, shuning uchun tizimga kirgan har bir qurilmada ko‘rinadi.",
  "storage.sent": "Yuborildi",
  "storage.received": "Qabul qilindi",
  "storage.mediaSent": "Yuborilgan foto, video, ovozli xabar va fayllar",
  "storage.mediaReceived": "Qabul qilingan foto, video, ovozli xabar va fayllar",
  "storage.lessData": "Qo‘ng‘iroqlarda kamroq trafik ishlating",
  "storage.lessDataOn": "Past sifat, kam trafik",
  "storage.lessDataOff": "To‘liq sifat",
  "storage.lessDataNote": "Qo‘ng‘iroqlar kamroq mobil internet sarflashi uchun sifatni pasaytiradi.",
  "storage.usage": "Tarmoq sarfi",
  "storage.usageNote": "{date} dan beri hisoblangan. Qo‘ng‘iroqlar kirmaydi.",
  "storage.resetUsage": "Statistikani nolga tushirish",
  "storage.power": "Quvvat tejash",
  "storage.powerOff": "O‘chiq",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Avtomatik",
  "storage.powerNote": "Parley batareyani kamroq sarflashi uchun ko‘pchilik harakat va rasmlarni to‘xtatadi.",
  "storage.powerAutoNote": "Batareya {percent} dan past bo‘lib, quvvatlanmayotganda o‘zi yoqiladi.",
  "storage.powerAutoNow": "Hozir yoqilgan: batareya {percent}.",
  "storage.powerAutoUnknown": "Bu brauzer batareya qanchalik zaryadlanganini bildirmaydi, shuning uchun bu yerda Avtomatik o‘chiq qoladi.",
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
  "help.setupSub": "Ismingiz va rasmingiz, olib o‘tiladigan suhbatlar va bildirishnomalar",
  "help.shortcutsSub": "Qidiruv, yangi suhbat, arxiv, yuborish",
  "help.questions": "Ko‘p beriladigan savollar",
  "help.q1": "Kimnidir qanday topaman?",
  "help.a1": "Suhbatlar bo‘limidagi yozish tugmasini bosing va ism, foydalanuvchi nomi yoki telefon raqami bo‘yicha qidiring. Odam faqat Parley hisobi bo‘lsa ko‘rinadi.",
  "help.q2": "Guruhni qanday boshlayman?",
  "help.a2": "Yozish tugmasini bosing, Yangi guruh ni tanlang, odamlarni tanlang, so‘ng unga nom bering.",
  "help.q3": "Hamjamiyatlar nima?",
  "help.a3": "Hamjamiyatda faqat uning administratorlari yoza oladigan e’lonlar kanali va a’zolari boshlagan istalgan guruhlar bo‘ladi. Hamjamiyatlarga Hamjamiyatlar bo‘limidan qo‘shiling.",
  "help.q4": "Rejalashtirilgan qo‘ng‘iroqlar qanday ishlaydi?",
  "help.a4": "Qo‘ng‘iroqlarni oching va Rejalashtirish tugmasini bosing yoki kimningdir ma’lumotlarida Rejalashtirish tugmasini bosing. Kimni, kun va vaqtni tanlang. Parley sizga besh daqiqa oldin eslatadi, qo‘ng‘iroq esa Kelgusi bo‘limidagi kartasidan boshlanadi.",
  "help.q5": "Guruh qo‘ng‘iroqlari qanday ishlaydi?",
  "help.a5": "Guruhdagi qo‘ng‘iroq tugmasini bosing. Ovozli yoki video qo‘ng‘iroq guruhdagi bo‘sh bo‘lgan har bir kishiga jiringlaydi; ovozli chat hech kimga jiringlamaydi, boshqalar xohlagan paytda qo‘shiladi. Guruhdagi istalgan kishi davom etayotgan qo‘ng‘iroqqa suhbat yuqorisidagi bannerdan qo‘shilishi mumkin. 64 kishigacha.",
  "help.q6": "Suhbatni qanday yashiraman?",
  "help.a6": "Uning ma’lumot ekranini oching va Suhbat qulfi ni yoqing. U Suhbatlarning yuqorisidagi Qulflangan suhbatlarga o‘tadi, u esa PIN bilan ochiladi.",
  "help.version": "Parley {version}", // en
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
  "privacy.seenNote": "Kontaktlarim — siz yozishgan yoki qo‘ng‘iroq qilgan odamlar.",
  "privacy.everyoneSub": "Parley’dagi istalgan kishi",
  "privacy.contactsSub": "Siz bilan yozishgan yoki qo‘ng‘iroq qilgan odamlar",
  "privacy.hiddenSub": "Hamma uchun yashirin",
  "privacy.noAddSub": "Sizni hech kim qo‘sha olmaydi",
  "privacy.photoNote": "Rasmingizni ko‘ra olmaydigan odamlar o‘rniga bosh harflaringizni ko‘radi.",
  "privacy.blockedTitle": "Bloklangan",
  "privacy.blockedNote": "Bloklangan odamlar sizga xabar yoza, qo‘ng‘iroq qila yoki profilingizni ko‘ra olmaydi.",
  "privacy.howToBlock": "Odamni bloklash uchun uning suhbat ma’lumotini oching.",
  "privacy.unblock": "Blokdan chiqarish",
  "privacy.unblockName": "{name} ni blokdan chiqarish",
  "notify.style": "Bildirishnoma uslubi",
  "home.invite": "Do‘stni taklif qilish",
  "home.inviteSub": "Kimgadir Parley havolasini yuborish",
  "home.inviteText": "Parley’da menga qo‘shiling",
  "help.feedbackSub": "Jamoaga nima ishlayotgani va nima ishlamayotganini ayting",
  "help.privacy": "Maxfiylik siyosati",
  "help.privacySub": "Parley ma’lumotlaringizni qanday boshqaradi",
  "section.manageStorage": "Xotirani boshqarish",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "O‘chiq bo‘lsa, rasmlar yuborishdan oldin kichraytiriladi.",
  "storage.device": "Shu qurilmada",
  "storage.manage": "Xotirani boshqarish",
  "storage.manageSub": "Shu qurilmada {size} media",
  "storage.manageSubNone": "Bu qurilmada hali media saqlanmagan",
  "storage.network": "Tarmoq",
  "autoDownload.title": "Mediani avtomatik yuklab olish",
  "autoDownload.mobile": "Mobil internet ishlatilganda",
  "autoDownload.wifi": "Wi-Fi ga ulanganda",
  "autoDownload.none": "Media yo‘q",
  "autoDownload.all": "Barcha media",
  "autoDownload.photos": "Rasmlar",
  "autoDownload.audio": "Audio", // en
  "autoDownload.videos": "Videolar",
  "autoDownload.documents": "Hujjatlar",
  "autoDownload.audioSub": "Ovozli xabarlar va audio fayllar",
  "autoDownload.documentsSub": "Shu qurilmada saqlanadi, shuning uchun darhol ochiladi",
  "autoDownload.note": "O‘zingizning mediangiz doim ko‘rinadi. Kompyuterlar doim Wi-Fi hisoblanadi.",
  "autoDownload.sheetNote": "Belgilanganlar bu tarmoqda o‘zi yuklab olinadi. Qolganlari bosishni kutadi.",
  "quality.title": "Media yuklash sifati",
  "quality.row": "Rasmlar va videolar",
  "quality.standard": "Standart sifat",
  "quality.standardSub": "Kichikroq va tezroq yuboriladi, mobil internet uchun eng yaxshisi",
  "quality.hd": "HD sifat",
  "quality.hdSub": "Aniqroq va taxminan to‘rt baravar katta",
  "quality.note": "Har bir rasm va video baribir boshqacha yuborilishi mumkin: yuborishdan oldin HD ni bosing.",
  "manage.onDevice": "Shu qurilmadagi media",
  "manage.legendMedia": "Media", // en
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Bu brauzer Parley uchun ajratgan xotira: {media} media, {other} boshqa ma’lumot, {free} bo‘sh",
  "manage.honest": "Bu yerda o‘chirish faqat shu qurilmada joy bo‘shatadi. Fayllar ochganingizda qayta yuklab olinadi.",
  "manage.review": "Ko‘rib chiqish va o‘chirish",
  "manage.large": "5 MB dan katta",
  "manage.chats": "Suhbatlar",
  "manage.statuses": "Holat yangilanishlari",
  "manage.other": "Other media",
  "manage.otherSub": "Bu brauzer yaqinda ochmagan suhbatlardan",
  "manage.count_one": "{count} ta fayl · {size}",
  "manage.count_other": "{count} ta fayl · {size}",
  "manage.files_one": "{count} ta fayl",
  "manage.files_other": "{count} ta fayl",
  "manage.emptyTitle": "Bu yerda hali hech narsa saqlanmagan",
  "manage.emptyText": "Siz ochgan media shu qurilmada saqlanadi, shuning uchun u ikki marta yuklab olinmaydi.",
  "manage.sort": "Saralash",
  "manage.largest": "Eng kattasi",
  "manage.newest": "Eng yangisi",
  "manage.selectAll": "Hammasini tanlash",
  "manage.selectNone": "Hech birini tanlamaslik",
  "manage.selected_one": "{count} ta tanlandi · {size}",
  "manage.selected_other": "{count} ta tanlandi · {size}",
  "manage.delete": "Shu qurilmadan o‘chirish",
  "manage.deleteTitle_one": "{count} ta fayl shu qurilmadan o‘chirilsinmi?",
  "manage.deleteTitle_other": "{count} ta fayl shu qurilmadan o‘chirilsinmi?",
  "manage.deleteBody": "Ular suhbatda qoladi. Ochganingizda Parley serveridan qayta yuklab olinadi.",
  "manage.freeUp": "Joy bo‘shatish",
  "manage.freeUpTitle": "{size} joy bo‘shatilsinmi?",
  "manage.freeUpBody": "Xabarlar qoladi. Bu suhbatning rasmlari, videolari, ovozli xabarlari va hujjatlari shu qurilmadan o‘chadi va ochganingizda qayta yuklab olinadi.",
  "manage.freed": "{size} bo‘shatildi",
  "manage.pick": "{name} ni tanlash",
  "manage.chatEmpty": "Bu suhbatdan hech narsa shu qurilmada yo‘q",
  "manage.back": "Xotirani boshqarishga qaytish",
  "manage.file": "Fayl",
  "section.payments": "To‘lovlar",
  "home.paymentsSub": "To‘lov so‘rovlari uchun UPI ID ingiz",
  "payments.yourId": "UPI ID ingiz",
  "payments.idLabel": "UPI ID", // en
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "name@bank kabi UPI ID kiriting.",
  "payments.nameLabel": "To‘lovchilarga ko‘rsatiladigan ism",
  "payments.sealedNote": "Faqat o‘z qurilmalaringiz uchun shifrlangan. Boshqalar uni faqat siz yuborgan to‘lov kartalarida ko‘radi.",
  "payments.saved": "UPI ID saqlandi",
  "payments.cantSave": "Bu qurilma uni hali saqlay olmaydi. Boshqa qurilmangizda Parley’ni ochib, qayta urinib ko‘ring.",
  "payments.emptyTitle": "UPI ID ingizni qo‘shing",
  "payments.emptyBody": "Odamlar sizga to‘lov so‘rovi orqali o‘z UPI ilovasida to‘lashi uchun. U qurilmalaringiz uchun shifrlangan; boshqalar uni faqat siz yuborgan kartalarda ko‘radi.",
  "payments.add": "UPI ID qo‘shish",
  "payments.change": "UPI ID ni o‘zgartirish",
  "payments.shownAs": "{name} sifatida ko‘rsatiladi",
  "payments.idNote": "Siz yuboradigan to‘lov so‘rovlarida shu UPI ID bo‘ladi, u kartada shifrlangan.",
  "payments.showQr": "UPI QR kodimni ko‘rsatish",
  "payments.showQrSub": "Kim xohlasa skanerlab sizga to‘lov qila oladigan kod",
  "payments.qrLabel": "{name} ga to‘lash uchun UPI QR kodi",
  "payments.qrScan": "To‘lash uchun istalgan UPI ilovasi bilan skanerlang",
  "payments.remove": "UPI ID ni olib tashlash",
  "payments.removeTitle": "UPI ID ingiz olib tashlansinmi?",
  "payments.removeBody": "U barcha qurilmalaringizdan olib tashlanadi. Yuborib bo‘lingan kartalar o‘zidagi UPI ID ni saqlab qoladi.",
  "payments.lockedTitle": "Boshqa qurilmalaringizda saqlangan",
  "payments.lockedSub": "Faqat qurilmalaringiz o‘qiy olishi uchun shifrlangan",
  "payments.lockedNote": "Parley ochiq bo‘lgan boshqa qurilmangiz bunga kalitni yuborgach, u shu yerda ko‘rinadi.",
  "payments.lockedForm": "Saqlangan UPI ID ingiz boshqa qurilmalaringiz uchun shifrlangan va bu yerda hali o‘qib bo‘lmaydi. Ulardan birida Parley’ni oching yoki uni shu yerga yozing.",
  "payments.howTitle": "To‘lovlar qanday ishlaydi",
  "payments.how1": "Suhbatda Biriktirish → To‘lov biror kishidan sizga to‘lashni so‘rash, guruhda hisobni bo‘lish yoki kimgadir to‘lash imkonini beradi. UPI bilan to‘lash to‘lovchining o‘z UPI ilovasini summa kiritilgan holda ochadi; kompyuterda skanerlash uchun UPI QR kodini ko‘rsatadi.",
  "payments.how2": "Parley pul o‘tkazmaydi va to‘lovlarni ko‘ra olmaydi. “To‘ladim” va “Qabul qilindi” — odamlar kartada bosadigan tugmalar, shuning uchun ishonch hosil qilish uchun UPI ilovangiz yoki bankingizni tekshiring.",
  "payments.how3": "Kartalar uchidan uchigacha shifrlangan: server summani, izohni yoki hech kimning UPI ID sini hech qachon ko‘rmaydi.",
  "import.auto": "Fayldagi har bir suhbat bir vaqtda import qilinadi. Parley har birida ismingizni topadi.",
  "import.source.whatsapp": "Eksport qilgan .zip yoki .txt faylni tanlang",
  "import.source.telegram": "Eksport qilgan result.json faylni tanlang",
  "chatBackup.downloaded": "Yuklab olindi",
  "chats.callLogKeep": "O‘chirilguncha saqlash",
  "chats.callLogKeepSub": "Qo‘ng‘iroqlar siz o‘chirmaguningizcha qoladi.",
  "chats.callLogDay": "1 kun",
  "chats.callLogDaySub": "Qo‘ng‘iroqlar bir kundan keyin o‘chiriladi.",
  "chats.callLogWeek": "1 hafta",
  "chats.callLogWeekSub": "Qo‘ng‘iroqlar bir haftadan keyin o‘chiriladi.",
  "chats.callLogQuarter": "3 oy",
  "chats.callLogQuarterSub": "Qo‘ng‘iroqlar uch oydan keyin o‘chiriladi.",
  "data.downloadAction": "Yuklab olish",
  "data.started": "Yuklab olish boshlandi",
  "data.preparing": "Yuklab olish tayyorlanmoqda",
  "notify.status": "Holat",
  "notify.statusSub": "Kimdir holat yangilanishida sizni eslatib o‘tganda ogohlantirish",
  "notify.outgoingSound": "Chiquvchi xabarlar ovozi",
  "notify.outgoingSoundSub": "Xabar yuborganingizda suhbat ohangini ijro etadi",
  "security.title": "Xavfsizlik",
  "security.notify": "Xavfsizlik bildirishnomalari",
  "appearance.themeAuto": "Avtomatik",
  "appearance.themeNote": "Avtomatik telefoningizning yorug‘ yoki qorong‘i rejimiga ergashadi.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "Hisobingiz yangi joydan kirganda boshqa qurilmalaringizda ogohlantirish oling.",
  "security.alertTitle": "Hisobingizga yangi kirish",
  "security.alertBody": "{device}. Agar bu siz bo‘lmasangiz, uni Sozlamalar → Ulangan qurilmalar bo‘limidan chiqarib yuboring.",
  "strict.group": "Qat’iy rejim",
  "strict.title": "Qat’iy rejim",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "Nishonga olinishi mumkin bo‘lgan har kim uchun: jurnalistlar, faollar, ommaviy shaxslar yoki ta’qib qilinayotgan odam.",
  "strict.onNote": "U o‘zgartirgan sozlamalar u yoqilgan vaqtda ushlab turiladi. O‘chirsangiz, ular avvalgi holatiga qaytadi.",
  "strict.held": "Buni qat’iy rejim belgilaydi. O‘zgartirish uchun uni o‘chiring.",
  "strict.heldShort": "Qat’iy rejim yoqilganda o‘chiq",
  "strict.askTitle": "Qat’iy rejim yoqilsinmi?",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "Xavfsizlik bildirishnomalari yoqiq qoladi",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "Yoqish",
  "strict.turnedOn": "Qat’iy rejim yoqilgan",
  "strict.turnedOff": "Qat’iy rejim o‘chirildi. Sozlamalaringiz avvalgi holatiga qaytdi.",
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
