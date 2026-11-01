import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const az: Translation<typeof en> = {
  "appLock.biometric": "Barmaq izi və ya üzlə kilidi aç",
  "appLock.useBiometric": "Barmaq izi və ya üzdən istifadə et",
  "appLock.biometricReason": "Parley-i aç",
  "import.media.clear": "Medianı təmizlə",
  "import.media.clearTitle": "Mediani bütün cihazlarınızdan silmək istəyirsiniz?",
  "import.media.clearText": "Bu söhbətdəki şəkillər, videolar və fayllar bütün cihazlarınızdan silinəcək. Mesajlar qalacaq.",
  "import.media.clearConfirm": "Medianı təmizlə",
  "import.media.cleared": "Media silindi",
  "import.contacts.title": "Fayldan kontaktlar",
  "import.contacts.text": "Telefonunuzdan, iCloud və ya Google Contacts-dan kontakt faylı (.vcf) istifadə edin.",
  "import.contacts.choose": "Kontakt faylını seçin",
  "import.contacts.count_one": "{count} nömrəsi olan kontakt",
  "import.contacts.count_other": "{count} nömrəsi olan kontakt",
  "import.contacts.find": "Parley-də tap",
  "import.contacts.error": "Bu faylda nömrəsi olan kontakt yoxdur.",
  "import.row.title": "Söhbətləri idxal et",
  "import.row.sub": "WhatsApp və ya Telegram-dan söhbətləri gətirin",
  "import.title": "İdxal edilmiş söhbətlər",
  "import.empty.title": "İdxal edilmiş söhbət yoxdur",
  "import.empty.text": "İdxal etdiyiniz söhbətlər başdan-sona şifrələnir. Bütün cihazlarınızda görünür və Parley onları oxuya bilmir.",
  "import.count_one": "{count} mesaj",
  "import.count_other": "{count} mesaj",
  "import.files_one": "{count} fayl",
  "import.files_other": "{count} fayl",
  "import.choose": "Fayl seçin",
  "import.another": "Başqa fayl seçin",
  "import.reading": "Fayl oxunur…",
  "import.review.title": "Nəyi gətirmək istədiyinizi seçin",
  "import.review.text": "Gətirmək istədiyiniz söhbətləri işarələyin. Sonra hər birində öz adınızı seçin.",
  "import.review.me": "Hansı ad sizsiniz?",
  "import.review.notSure": "Əmin deyiləm",
  "import.review.import_one": "{count} söhbəti idxal et",
  "import.review.import_other": "{count} söhbəti idxal et",
  "import.review.none": "Söhbət seçin",
  "import.saving": "İdxal edilir… {done} / {total}",
  "import.done.title": "Söhbətlər idxal edildi",
  "import.done.text": "Onlar indi buradadır və sinxronlaşdıqca digər cihazlarınıza çatır.",
  "import.missing_one": "{count} fayl ixracda yox idi, ona görə göstərilə bilməz.",
  "import.missing_other": "{count} fayl ixracda yox idi, ona görə göstərilə bilməz.",
  "import.error.notExport": "Bu, WhatsApp və ya Telegram ixracı deyil.",
  "import.error.read": "Parley bu faylı oxuya bilmədi.",
  "import.viewer.note": "Başdan-sona şifrələnib. Parley bu söhbətləri oxuya bilmir və onlar bütün cihazlarınızda görünür.",
  "import.syncing": "Digər cihazlarınıza göndərilir…",
  "import.media.missing": "İxracda yoxdur",
  "import.media.open": "Aç",
  "import.remove": "Söhbəti sil",
  "import.remove.title": "Bu söhbət silinsin?",
  "import.remove.text": "Bu cihazdan və digər cihazlarınızdan silinir. İxrac faylınız dəyişdirilmir.",
  "import.remove.confirm": "Sil",
  "import.how.title": "Necə ixrac etmək olar",
  "import.how.whatsapp": "WhatsApp-da söhbəti açın və Söhbəti ixrac et seçin. Foto və səsli mesajları gətirmək üçün Medianı daxil et seçin, sonra faylı saxlayın.",
  "import.how.telegram": "Telegram Desktop-da Söhbət tarixçəsini ixrac et seçin və JSON-u seçin. Sonra həmin faylı burada seçin.",
  "chats.showUpdates": "Yeniliklər göstər",
  "chats.showUpdatesOn": "Yeniliklər söhbət siyahınızda görünür",
  "chats.showUpdatesOff": "Yeniliklər söhbət siyahınızda gizlidir",
  "notify.testAlert": "Test bildirişi göndərin",
  "notify.testAlertSub": "Hər cihazınıza biri göndərilir",
  "notify.testAlertOff": "Əvvəlcə yuxarıda bildirişləri aktiv edin",
  "notify.testAlertSend": "Göndər",
  "notify.testSent": "Test bildirişi göndərildi. Bir neçə saniyə ərzində çatmalıdır.",
  "notify.testNone": "Hələ heç bir cihaz bildirişlər üçün quraşdırılmayıb.",
  "notify.testBody": "Bu cihazda bildirişlər işləyir.",
  "privacy.messagesQuestion": "Sizə kim mesaj yaza bilər",
  "privacy.messagesNote": "Someone who can’t message you is told when they try to start a chat.", // en
  "privacy.noMessagesSub": "Heç kim sizinlə söhbət başlada bilməz",
  "backup.sub": "Mesajlarınızı yalnız şifrə ifadəniz açılan faylda saxlayın",
  "backup.saveTitle": "Ehtiyat nüsxə yadda saxlansın",
  "backup.saveBody": "Parley bu brauzerin oxuduğu mesajları bir fayla yazır və onu şifrə ifadəniz ilə şifrələyir. Parley faylı saxlamır. Şifrə ifadənizi itirsəniz, ehtiyat nüsxə açıla bilməz.",
  "backup.passphrase": "Şifrə ifadəsi",
  "backup.again": "Yenidən yazın",
  "backup.save": "Ehtiyat nüsxəni yadda saxla",
  "backup.saving": "Ehtiyat nüsxə hazırlanır…",
  "backup.saved_one": "{count} mesajın ehtiyat nüsxəsi yadda saxlandı.",
  "backup.saved_other": "{count} mesajın ehtiyat nüsxəsi yadda saxlandı.",
  "backup.restoreTitle": "Ehtiyat nüsxəni bərpa et",
  "backup.restoreBody": "Ehtiyat nüsxə faylını seçin və şifrə ifadəsini daxil edin. Mesajlar bu brauzerə qayıdır və səhifə yenidən yüklənir.",
  "backup.file": "Ehtiyat nüsxə faylı",
  "backup.restore": "Bərpa et",
  "backup.restoring": "Bərpa edilir…",
  "backup.restored_one": "{count} mesaj bərpa edildi. Yenidən yüklənir…",
  "backup.restored_other": "{count} mesaj bərpa edildi. Yenidən yüklənir…",
  back: "Parametrlərə qayıt",
  title: "Parametrlər",
  "section.account": "Hesab",
  "section.privacy": "Məxfilik",
  "section.devices": "Bağlı cihazlar",
  "section.chats": "Söhbətlər",
  "section.notifications": "Bildirişlər",
  "section.appearance": "Appearance preferences", // en
  "section.accessibility": "Əlçatanlıq",
  "section.storage": "Məlumatlarınız",
  "section.help": "Kömək və haqqında",
  "section.notFound": "Tapılmadı",
  "section.missing": "Bu parametrlər səhifəsi mövcud deyil.",
  "appearance.theme": "Mövzu",
  "appearance.themeLight": "Açıq",
  "appearance.themeDark": "Tünd",
  "appearance.languageHint": "Menyular və yazılar dərhal dəyişir. Mesajlar yazıldığı dildə qalır.",
  "home.aboutEmpty": "Haqqında məlumat əlavə edin",
  "home.accountSub": "Foto, ad, istifadəçi adı, telefon, parol, məlumatlarınız",
  "home.privacySub": "Son görünmə, foto, haqqında, qruplar, status, oxunma bildirişləri, bloklanmış şəxslər",
  "home.devicesSub": "Harada daxil olmusunuz, yeni cihaz bağlayın",
  "home.chatsSub": "Yeni söhbətlər, arxiv, media, kilidli söhbətlər",
  "home.notificationsSub": "Mesajlar, qruplar, zənglər, mesaj səsi",
  "home.accessibilitySub": "Hərəkət, mətn ölçüsü, kontrast",
  "home.helpSub": "Suallar, klaviatura qısayolları, Parley hələ nə etmir",
  "home.signOut": "Hesabdan çıx",
  "home.signingOut": "Çıxış edilir…",
  "home.signOutTitle": "Parley-dən çıxılsın?",
  "home.signOutBody": "Bu brauzer söhbətlərinizi və açarlarınızı unudacaq. İstənilən vaxt yenidən daxil ola bilərsiniz.",
  "home.signOutAction": "Çıxış et",
  "home.signedInAs": "{handle} kimi daxil olmusunuz",
  "account.photoUpdated": "Profil fotoşəkili yeniləndi",
  "account.photoRemoved": "Profil fotoşəkili silindi",
  "account.name": "Ad",
  "account.about": "Haqqında",
  "account.saveProfile": "Profili yadda saxla",
  "account.profileSaved": "Profil yadda saxlandı",
  "account.saving": "Yadda saxlanılır…",
  "profile.editName": "Adı redaktə et",
  "profile.editAbout": "Haqqında məlumatı redaktə et",
  "profile.addAbout": "Özünüz haqqında bir sətir yazın",
  "profile.hint": "Dəyişmək üçün adınıza, sətirinizə və ya bannerinizə toxunun.",
  "profile.bannerUpdated": "Banner yeniləndi",
  "profile.bannerRemoved": "Banner silindi",
  "bump.open": "Paylaşmaq üçün toqquşdur",
  "bump.title": "Paylaşmaq üçün toqquşdur",
  "bump.listenTitle": "Telefonları bir-birinə toxundurun",
  "bump.timeout": "Heç bir telefon kifayət qədər yaxın gəlmədi",
  "bump.again": "Yenidən cəhd et",
  "bump.noSound": "Bu brauzer səs ilə paylaşa bilmir",
  "bump.micOff": "Parley-nin toqquşdurması üçün mikrofona icazə verin",
  "bump.save": "Kontaktı yadda saxla",
  "bump.notNow": "Hal-hazırda yox",
  "bump.saved": "Kontaktlarınıza yadda saxlandı",
  "username.title": "İstifadəçi adı",
  "username.changed": "İstifadəçi adınız indi {handle}",
  "username.wait": "İstifadəçi adınızı bu yaxınlarda dəyişmisiniz. {date} tarixində yenidən dəyişə bilərsiniz.",
  "username.invalid": "3-dən 24-ə qədər kiçik hərf, rəqəm, nöqtə və ya alt xətt istifadə edin.",
  "username.rules": "3-dən 24-ə qədər kiçik hərf, rəqəm, nöqtə və ya alt xətt. Hər 14 gündə bir dəfə dəyişə bilərsiniz.",
  "username.change": "İstifadəçi adını dəyiş",
  "phone.title": "Telefon nömrəsi",
  "phone.placeholder": "İstəyə bağlı, məsələn +61 400 000 000",
  "phone.hint": "Parley-də axtarış edərkən insanlar sizi nömrə ilə tapa bilər. Nömrəniz axtarış nəticələrində heç kimə göstərilmir.",
  "phone.save": "Nömrəni yadda saxla",
  "phone.saved": "Telefon nömrəsi yadda saxlandı",
  "phone.removed": "Telefon nömrəsi silindi",
  "password.title": "Parol",
  "password.mismatch": "Yeni parollar uyğun gəlmir.",
  "password.changed": "Parol dəyişdirildi. Digər cihazlardan çıxış edildi.",
  "password.current": "Hazırkı parol",
  "password.newPlaceholder": "Yeni parol ({min} və ya daha çox simvol)",
  "password.new": "Yeni parol",
  "password.againPlaceholder": "Yeni parolu yenidən yazın",
  "password.confirm": "Yeni parolu təsdiqləyin",
  "password.changing": "Dəyişdirilir…",
  "password.change": "Parolu dəyiş",
  "twoStep.title": "İki addımlı doğrulama",
  "passkeys.title": "Passkey-lər",
  "passkeys.intro": "Parolunuz əvəzinə barmaq izi, üz və ya ekran kilidi ilə daxil olun.",
  "passkeys.none": "Hələ passkey yoxdur.",
  "passkeys.addedOn": "Əlavə edildi: {date}",
  "passkeys.lastUsed": "Son istifadə: {date}",
  "passkeys.neverUsed": "Hələ istifadə edilməyib",
  "passkeys.namePlaceholder": "Bu passkey-ə ad verin",
  "passkeys.add": "Passkey əlavə et",
  "passkeys.remove": "Sil",
  "passkeys.removeTitle": "Bu passkey silinsin?",
  "passkeys.removeText": "Bununla bir daha daxil ola bilməyəcəksiniz.",
  "passkeys.removed": "Passkey silindi",
  "passkeys.added": "Passkey əlavə edildi",
  "passkeys.unsupported": "Bu brauzer passkey istifadə edə bilmir.",
  "passkeys.defaultName": "Passkey",
  "twoStep.turnedOn": "İki addımlı doğrulama aktivdir",
  "twoStep.turnedOff": "İki addımlı doğrulama söndürülüb",
  "twoStep.checking": "Yoxlanılır…",
  "twoStep.onText": "Aktivdir. Daxil olmaq üçün autentifikator tətbiqinizdən kod lazımdır.",
  "twoStep.yourPassword": "Parolunuz",
  "twoStep.passwordLabel": "İki addımı söndürmək üçün parol",
  "twoStep.turnOff": "Söndür",
  "twoStep.turnOffButton": "İki addımlı doğrulamanı söndür",
  "twoStep.setupText": "Add this key to an authenticator app, then enter the six-digit code it shows.", // en
  "twoStep.copyKey": "Quraşdırma açarını kopyala",
  "twoStep.keyCopied": "Quraşdırma açarı kopyalandı",
  "twoStep.codePlaceholder": "6 rəqəmli kod",
  "twoStep.codeLabel": "Tətbiqinizdən kod",
  "twoStep.turnOn": "Aktivləşdir",
  "twoStep.offText": "Söndürülüb. Yeni cihazdan daxil olmaq üçün ikinci addım əlavə edin.",
  "twoStep.setUp": "Quraşdır",
  "recovery.title": "Bərpa kodu",
  "recovery.created": "Yeni bərpa kodu yaradıldı. Köhnəsi artıq işləmir.",
  "recovery.text": "Unudulmuş parolu sıfırlamaq üçün bu kodu istifadəçi adınızla birlikdə istifadə edin. Yeni kod yaratmaq köhnə kodu işləməz edir.",
  "recovery.passwordLabel": "Yeni bərpa kodu yaratmaq üçün parol",
  "recovery.createCode": "Yeni kod yarat",
  "recovery.createNew": "Yeni bərpa kodu yarat",
  "recovery.sheetTitle": "Yeni bərpa kodunuz",
  "recovery.sheetText": "Bunu yazın və təhlükəsiz yerdə saxlayın. Bir daha göstərilməyəcək.",
  "recovery.saved": "Yadda saxladım",
  "data.download": "Məlumatlarımı yüklə",
  "data.downloadSub": "Söhbətləriniz, zənglər, statuslar, parametrlər və media ZIP faylı",
  "deleteAccount.row": "Hesabı sil",
  "deleteAccount.rowSub": "Profilinizi, başladığınız söhbətləri və məlumatlarınızı silir",
  "deleteAccount.title": "Hesabınız silinsin?",
  "deleteAccount.body": "Bunu geri qaytarmaq olmaz. Hər qrupdan çıxırsınız, mesajlarınız söhbətlərdən silinir və kontaktlarınız sizin yerinizdə “Silinmiş hesab” görür.",
  "deleteAccount.name": "Silinmiş hesab",
  "deleteAccount.passwordLabel": "Hesabı silmək üçün parol",
  "deleteAccount.keep": "Hesabı saxla",
  "deleteAccount.deleting": "Silinir…",
  "visibility.everyone": "Hamı",
  "visibility.contacts": "Kontaktlarım",
  "visibility.nobody": "Heç kim",
  "privacy.lastSeen": "Son onlayn görünmə",
  "privacy.lastSeenQuestion": "Sonuncu dəfə onlayn olduğunuzu kim görə bilər",
  "privacy.lastSeenNote": "Choosing Nobody also hides other people’s last-seen times from you.", // en
  "privacy.photo": "Profil fotoşəkili",
  "privacy.photoQuestion": "Profil fotoşəkilinizi kim görə bilər",
  "privacy.about": "Haqqında",
  "privacy.aboutQuestion": "Haqqında sətrinizi kim görə bilər",
  "privacy.groups": "Qruplar",
  "privacy.groupsQuestion": "Sizi qruplara kim əlavə edə bilər",
  "privacy.groupsNote": "Anyone who can’t add you can send you a link to join instead.", // en
  "privacy.calls": "Zənglər",
  "privacy.silenceCalls": "Naməlum zəng edənləri səssiz et",
  "privacy.silenceCallsSub": "They don’t ring and show as missed calls.", // en
  "privacy.messages": "Mesajlar",
  "privacy.readReceipts": "Oxunma bildirişləri",
  "privacy.readReceiptsSub": "Mesajı oxuduğunuzda mavi işarələr",
  "privacy.typing": "Yazma göstəricisi",
  "privacy.typingSub": "İnsanların yazdığınızı görməsinə icazə verin",
  "privacy.blocked": "Bloklanmış ({count})",
  "privacy.noneBlocked": "Heç kim bloklanmayıb",
  "privacy.unknownPerson": "Naməlum şəxs",
  "privacy.unblocked": "Blok götürüldü",
  "devices.title": "Parley-i başqa brauzerdə işlədin",
  "devices.text": "Burada kod göstərin, orada skan edin və ya yazın, sonra icazə verin. Yeni brauzerdə parol lazım deyil.",
  "devices.signedIn": "Daxil olunub",
  "devices.thisDevice": "{device} · bu cihaz",
  "devices.activeNow": "İndi aktivdir · {since} tarixindən",
  "devices.lastActive": "Son aktivlik: {when} · {since} tarixindən",
  "devices.signOut": "{device} cihazından çıx",
  "devices.signedOut": "Həmin cihazdan çıxış edildi",
  "devices.othersTitle": "Digər cihazlardan çıxılsın?",
  "devices.othersBody": "Bu cihazdan başqa hər yerdə yenidən daxil olmalı olacaqsınız.",
  "devices.othersAction": "Digərlərindən çıx",
  "devices.othersDone": "Digər cihazlardan çıxış edildi",
  "devices.signOutAll": "Bütün digər cihazlardan çıx",
  "devices.label": "{os} üzərində {browser}",
  "devices.browser": "Brauzer",
  "devices.unknownOs": "Naməlum cihaz",
  "timer.off": "Söndürülüb",
  "timer.offSub": "Mesajlar kimsə silənə qədər qalır",
  "timer.24h": "24 saat",
  "timer.24hSub": "Mesajlar bir gündən sonra yox olur",
  "timer.7d": "7 gün",
  "timer.7dSub": "Mesajlar bir həftədən sonra yox olur",
  "timer.90d": "90 gün",
  "timer.90dSub": "Mesajlar üç aydan sonra yox olur",
  "chats.display": "Göstərmə",
  "chats.enterSends": "Enter göndərir",
  "chats.enterSendsSub": "Kompüterdə: Enter göndərir, Shift+Enter yeni sətir əlavə edir",
  "chats.listOpensOn": "Söhbətlər siyahısı açılır",
  "chats.newChats": "Yeni söhbətlər",
  "chats.timer": "Standart yox olan mesajlar",
  "chats.timerOffSub": "Söndürülüb. Yeni söhbətlər mesajlarını saxlayır",
  "chats.timerOn": "Yeni söhbətlər {length} rejimi ilə başlayır",
  "chats.timerOff": "Yeni söhbətlər mesajlarını saxlayır",
  "chats.timerNote": "Each chat can change its own timer from its info screen.", // en
  "chats.archive": "Arxiv",
  "chats.keepArchived": "Söhbətləri arxivdə saxla",
  "chats.keepArchivedOn": "Yeni mesajlar onları arxivdən çıxarmır",
  "chats.keepArchivedOff": "Yeni mesajlar onları geri qaytarır",
  "chats.links": "Keçidlər",
  "chats.linkPreviews": "Keçid önizləmələri",
  "chats.linkPreviewsOn": "Söhbətlərdə veb keçidləri üçün kartlar",
  "chats.linkPreviewsOff": "Kartlar yoxdur, göndərdiyiniz keçidlər üçün heç nə yüklənmir",
  "chats.voiceTranscripts": "Səsli mesajların transkriptləri",
  "chats.voiceTranscriptsOn": "Səsli mesajlar onlarla birlikdə göndərilən yazılı versiya alır.",
  "chats.voiceTranscriptsOff": "Səsli mesajlar yazılı versiya olmadan göndərilir.",
  "chats.voiceTranscriptsNote": "Chrome and Edge send the audio to their speech service. Other browsers send no text.", // en
  "chats.linkPreviewsNote": "Parley’s server fetches each link once to make its card.", // en
  "chats.history": "Tarixçə",
  "chats.clearAll": "Bütün söhbətləri təmizlə",
  "chats.clearAllSub": "Hər söhbəti boşaldır. Söhbətlər siyahınızda qalır.",
  "chats.clearAllTitle": "Bütün söhbətlər təmizlənsin?",
  "chats.clearAllBody": "Bütün mesajlar söhbətlərinizdən silinir. Qruplar və kontaktlar qalır.",
  "chats.clearAllAction": "Hamısını təmizlə",
  "chats.cleared": "Bütün söhbətlər təmizləndi",
  "locked.count_one": "{count} söhbət, PIN-inizlə açılır",
  "locked.count_other": "{count} söhbət, PIN-inizlə açılır",
  "locked.none": "Hal-hazırda heç biri kilidli deyil",
  "locked.start": "Başlamaq üçün söhbəti məlumat ekranından kilidləyin",
  "locked.show": "Söhbətlər siyahısında göstər",
  "locked.showOn": "Söhbətlərin yuxarısında bir sətir",
  "locked.showOff": "Yalnız buradan açın",
  "locked.showLabel": "Kilidli söhbətləri söhbətlər siyahısında göstər",
  "locked.changePin": "PIN-i dəyiş",
  "locked.changePinSub": "Bütün kilidli söhbətləri açan PIN",
  "locked.turnOff": "Söhbət kilidini söndür",
  "locked.turnOffSub": "Hər söhbətin kilidini açır və PIN-i unudur",
  "locked.currentPin": "Hazırkı PIN-inizi daxil edin",
  "locked.currentPinHint": "Kilidli söhbətləri açmaq üçün istifadə etdiyiniz PIN.",
  "locked.newPin": "Yeni PIN seçin",
  "locked.newPinHint": "4-dən 6-ya qədər rəqəm.",
  "locked.newPinAgain": "Yeni PIN-i yenidən yazın",
  "locked.pinChanged": "PIN dəyişdirildi",
  "locked.turnOffHint": "Hər kilidli söhbət Söhbətlərə qayıdır və PIN unudulur.",
  "locked.turnedOff": "Söhbət kilidi söndürüldü. Kilidli söhbətlər Söhbətlərə qayıtdı.",
  "notify.desktopOn": "Masaüstü bildirişləri aktivdir",
  "notify.stayOff": "Xəbərdarlıqlar söndürülü qalır",
  "notify.pushOn": "Bu brauzer üçün xəbərdarlıqlar aktivdir",
  "notify.pushOff": "Bu brauzer üçün xəbərdarlıqlar söndürülüb",
  "notify.closedOn": "Bu brauzer üçün aktivdir, hətta Parley bağlı olanda da",
  "notify.closedOff": "Parley bağlı olanda bu brauzerdə mesaj və zəngləri alın",
  "notify.blocked": "Brauzerinizin sayt parametrlərində bloklanıb",
  "notify.closedUnsupported": "Bu brauzer Parley bağlı olanda xəbərdarlıq göstərə bilmir",
  "notify.messages": "Mesajlar",
  "notify.messagesSub": "Birbaşa söhbətlərdə yeni mesajlar",
  "notify.groups": "Qruplar",
  "notify.groupsSub": "Qruplarda və elanlarda yeni mesajlar",
  "notify.calls": "Zənglər",
  "notify.callsSub": "Gələn səsli və video zənglər",
  "notify.previews": "Önizləmələri göstər",
  "notify.previewsSub": "Show the text of new messages in the alert", // en
  "notify.sounds": "Səslər",
  "notify.soundsSub": "Hər xəbərdarlıqla səs",
  "notify.permGranted": "Parley başqa sekmədə açıq olanda aktivdir",
  "notify.permUnsupported": "Bu brauzerdə dəstəklənmir",
  "notify.permDefault": "Başqa yerdə olanda xəbərdarlıqların göstərilməsinə icazə verin",
  "notify.desktop": "Masaüstü bildirişləri",
  "notify.allow": "İcazə ver",
  "notify.on": "Aktiv",
  "notify.off": "Söndürülüb",
  "notify.closed": "Parley bağlı olanda xəbərdarlıqlar",
  "notify.sendFor": "Bunlar üçün xəbərdarlıq göndər",
  "notify.tone": "Mesaj səsi",
  "notify.play": "{tone} səsini çal",
  "notify.toneOn": "Parley açıq olanda mesaj gələndə çalır, o söhbət ekranda deyilsə və ya səssiz edilməyibsə.",
  "notify.toneOff": "Səslər söndürülüb, ona görə mesajlar səssiz gəlir. Bu səsi eşitmək üçün yuxarıda Səslər seçimini aktivləşdirin.",
  "notify.footer": "Masaüstü bildirişləri Parley başqa sekmədə açıq olanda görünür. Parley bağlı olanda bildirişlər hər brauzer üçün ayrıca təyin olunur. iPhone və iPad-də əvvəlcə Parley-i Ana ekrana əlavə edin, sonra orada aktivləşdirin.",
  "tone.glass": "Şüşə",
  "tone.glassHint": "İki parlaq toxunuş",
  "tone.pop": "Pop",
  "tone.popHint": "Qısa yüksələn səs",
  "tone.chime": "Zəng səsi",
  "tone.chimeHint": "Üç yüksələn not",
  "tone.drop": "Damla",
  "tone.dropHint": "Düşən su damlası",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Hesabınız üçün saxlanılır",
  "storage.chats": "Söhbətlər",
  "storage.texts": "Mətn mesajları",
  "storage.media": "Fotoşəkillər, səsli qeydlər və stikerlər",
  "storage.documents": "Sənədlər",
  "storage.none": "Heç nə",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Statuslar",
  "storage.statusesValue": "{mine} sizin · {others} digərlərindən",
  "storage.calls": "Zəng jurnalı qeydləri",
  "storage.note": "Chats live on Parley’s server, so every device you sign in to shows them.", // en
  "a11y.motion": "Hərəkət və kontrast",
  "a11y.reduceMotion": "Hərəkəti azalt",
  "a11y.reduceMotionSub": "Animasiyaların çoxunu söndür",
  "a11y.highContrast": "Yüksək kontrast",
  "a11y.highContrastSub": "Daha qalın sərhədlər və mətn",
  "a11y.textSize": "Mətn ölçüsü",
  "a11y.sizeDefault": "Standart",
  "a11y.sizeLarger": "Böyük",
  "a11y.sizeLargest": "Ən böyük",
  "a11y.textNote": "Mətn bütün tətbiqdə böyüyür.",
  "help.shortcutsSub": "Axtarış, yeni söhbət, arxiv, göndərmə",
  "help.questions": "Tez-tez verilən suallar",
  "help.q1": "Kimisə necə tapım?",
  "help.a1": "Söhbətlərdə yazı düyməsinə toxunun və ada, istifadəçi adına və ya telefon nömrəsinə görə axtarın. Biri yalnız Parley hesabı olduqda görünür.",
  "help.q2": "Qrupu necə başlatım?",
  "help.a2": "Yazı düyməsinə toxunun, Yeni qrup seçin, adamları seçin, sonra ad verin.",
  "help.q3": "Cəmiyyətlər nədir?",
  "help.a3": "Cəmiyyət yalnız adminlərinin yazdığı elanlar kanalı və üzvlərinin başladığı qrupları birləşdirir. Cəmiyyətlər bölməsindən birinə qoşulun.",
  "help.q4": "Planlaşdırılmış zənglər necə işləyir?",
  "help.q5": "Qrup zəngləri necə işləyir?",
  "help.q6": "Söhbəti necə gizlədim?",
  "help.a6": "Məlumat ekranını açın və Söhbət kilidini aktivləşdirin. O, Söhbətlərin yuxarısındakı Kilidli söhbətlərə keçir və PIN-inizlə açılır.",
  "help.version": "Parley {version}",
  "home.pick": "Parametrlərini görmək və dəyişmək üçün bölmə seçin.",
  "chats.theme": "Söhbət mövzusu",
  "wallpaper.plain": "Sadə",
  "wallpaper.photo": "Sizin fotoşəkiliniz",
  "wallpaper.upload": "Fotoşəkil yüklə",
  "wallpaper.change": "Fotoşəkili dəyiş",
  "wallpaper.uploading": "Fotoşəkil yüklənir…",
  "wallpaper.photoSet": "Fotoşəkil söhbət mövzusu kimi təyin edildi",
  "wallpaper.photoRemoved": "Fotoşəkil silindi",
  "wallpaper.remove": "Fotoşəkili sil",
  "privacy.seen": "Başqaları nəyi görür",
  "privacy.seenNote": "My contacts are people you’ve chatted or called with.", // en
  "privacy.everyoneSub": "Parley-dəki hər kəs",
  "privacy.contactsSub": "Sizinlə söhbət etmiş və ya zəng etmiş şəxslər",
  "privacy.hiddenSub": "Hamıdan gizlidir",
  "privacy.noAddSub": "Heç kim sizi əlavə edə bilməz",
  "privacy.photoNote": "Fotoşəkilinizi görə bilməyənlər əvəzinə baş hərflərinizi görür.",
  "privacy.blockedTitle": "Bloklanmış",
  "privacy.blockedNote": "Blocked people can’t message, call or see your profile.", // en
  "privacy.howToBlock": "Kimisə bloklamaq üçün onun söhbət məlumatını açın.",
  "privacy.unblock": "Blokdan çıxar",
  "privacy.unblockName": "{name} blokdan çıxarılsın",
  "notify.style": "Xəbərdarlıq üslubu",
  "notify.reactions": "Reaksiyalar",
  "notify.reactionsSub": "Kimsə mesajınıza reaksiya verdikdə",
  "chats.callLog": "Zəng tarixçəsi",
  "chats.callLogNote": "Older calls are deleted automatically.", // en
  "chats.callLogOff": "Zəng tarixçəsi silinənə qədər saxlanılır",
  "chats.callLogOn": "Zəng qeydləri {length} sonra silinir",
  "chats.fullQuality": "Şəkilləri tam keyfiyyətdə göndər",
  "chats.fullQualitySub": "Şəkillər ölçüsünü və detalını saxlayır",
  "appLock.title": "Tətbiq kilidi",
  "appLock.note": "Bu cihazda Parley-i açmaq üçün PIN tələb edir. Bu, telefonunuzun kilidi deyil. Yalnız bu cihazda saxlanılır və ekranı kilidləyir; söhbətlər olduğu kimi qalır.",
  "appLock.onSub": "Açıq. Parley uzaqlaşdıqdan sonra PIN-i soruşur",
  "appLock.offSub": "Söndürülüb. Parley PIN olmadan açılır",
  "appLock.setTitle": "Tətbiq kilidini aç",
  "appLock.turnOn": "Aç",
  "appLock.on": "Tətbiq kilidi açıqdır",
  "appLock.off": "Tətbiq kilidi söndürülüb",
  "appLock.change": "PIN-i dəyiş",
  "appLock.changeSub": "Yeni tətbiq kilidi PIN-i seçin",
  "appLock.changed": "Tətbiq kilidi PIN-i dəyişdirildi",
  "appLock.turnOff": "Tətbiq kilidini söndür",
  "appLock.offHint": "Söndürmək üçün tətbiq kilidi PIN-ini daxil edin",
  "appLock.after": "Bundan sonra kilidlə",
  "appLock.now": "Dərhal",
  "appLock.oneMinute": "1 dəqiqə uzaqda",
  "appLock.fiveMinutes": "5 dəqiqə uzaqda",
  "appLock.newPin": "Yeni PIN",
  "appLock.newPinHint": "4-6 rəqəm",
  "appLock.again": "Yenidən daxil edin",
  "appLock.currentPin": "Hazırkı PIN",
  "appLock.currentPinHint": "Hazırda istifadə etdiyiniz PIN",
  "appLock.enter": "PIN-inizi daxil edin",
  "appLock.lockedHint": "4-6 rəqəm",
  "appLock.lockedTitle": "Parley kilidlənib",
  "appLock.lockedSub": "Açmaq üçün tətbiq kilidi PIN-ini daxil edin",
  "appLock.unlock": "Kilidi aç",
  "clockOff": "Cihazınızın saatı {minutes} dəqiqə səhvdir, buna görə göndərdiyiniz mesajların vaxtı yanlış ola bilər. Cihaz parametrlərində tarix və vaxtı avtomatik aktivləşdirin.",
  "home.invite": "Dostunu dəvət et",
  "home.inviteSub": "Kiməsə Parley linkini göndər",
  "home.inviteText": "Parley-də mənimlə qoşul",
  "help.feedbackSub": "Komandaya nəyin işlədiyini və nəyin işləmədiyini de",
  "help.privacy": "Məxfilik siyasəti",
  "help.privacySub": "Parley məlumatlarınızla necə davranır",
  "storage.sent": "Göndərilib",
  "storage.received": "Alınıb",
  "storage.mediaSent": "Göndərilən foto, video, səsli mesaj və fayllar",
  "storage.mediaReceived": "Alınan foto, video, səsli mesaj və fayllar",
  "storage.lessData": "Zənglərdə az data istifadə et",
  "storage.lessDataOn": "Aşağı keyfiyyət, az data",
  "storage.lessDataOff": "Tam keyfiyyət",
  "storage.lessDataNote": "Lowers call quality so calls use less mobile data.", // en
  "storage.usage": "Şəbəkə istifadəsi",
  "storage.usageNote": "Counted since {date}. Calls aren’t included.", // en
  "storage.resetUsage": "Reset statistics", // en
  "privacy.protectIp": "Zənglərdə IP ünvanını qoru",
  "privacy.protectIpSub": "Calls go through Parley’s relay, so your IP address stays hidden.", // en
  "privacy.cameraEffects": "Kamera effektlərinə icazə ver",
  "privacy.cameraEffectsSub": "Filters and backgrounds in video calls.", // en
  "privacy.callFiltering": "Naməlum şəxslərdən gələn zənglər",
  "privacy.callFilteringNote": "Calls from your contacts always ring.", // en
  "privacy.filterNever": "Həmişəki kimi çalsın",
  "privacy.filterNeverSub": "Sizə zəng edə bilən hər kəsin zəngi çalır.",
  "privacy.filterAsk": "Niyə zəng etdiklərini soruş",
  "privacy.filterAskSub": "They say who they are and why they’re calling before it rings.", // en
  "help.setupSub": "Adınız və şəkliniz, idxal ediləcək söhbətlər və bildirişlər",
  "help.a4": "Zənglər bölməsini açıb Planla düyməsinə toxunun və ya kiminsə məlumatında Planla düyməsinə toxunun. Kimi, günü və vaxtı seçin. Parley beş dəqiqə əvvəl sizə xatırladır və zəng Yaxınlaşan bölməsindəki kartından başlayır.",
  "help.a5": "Qrupda zəng düyməsinə toxunun. Səsli və ya video zəng qrupda boş olan hər kəsə zəng çalır; səsli söhbət heç kimə zəng çalmır və digərləri istədikləri vaxt qoşulur. Qrupdakı hər kəs davam edən zəngə söhbətin yuxarısındakı bannerdən qoşula bilər. 16 nəfərə qədər.",
  "locked.note": "Söhbət kilidi söhbətləri ekranlarınızda gözdən uzaq saxlayır və onların bildirişlərində ad və ya mətn görünmür. Kilidli söhbətlər digər bütün söhbətlər kimi başdan-sona şifrələnir; PIN onları yalnız bu cihazda gizlədir.",
  "qr.open": "QR kod",
  "qr.title": "QR kod",
  "qr.mine": "Mənim kodum",
  "qr.scan": "Kodu skan et",
  "qr.contact": "Parley kontaktı",
  "qr.codeLabel": "Parley-də {name} ilə yazışmaq üçün QR kod",
  "qr.private": "QR kodunuz şəxsidir. Onu paylaşdığınız hər kəs sizə mesaj yazmaq üçün onu skan edə bilər, hətta sizə yalnız kontaktlarınız yaza bilsə belə.",
  "qr.copyLink": "Keçidi kopyala",
  "qr.copied": "Keçid kopyalandı",
  "qr.shareText": "Parley-də {name} ilə yazışın",
  "qr.reset": "QR kodu sıfırla",
  "qr.resetTitle": "QR kodunuz sıfırlansın?",
  "qr.resetBody": "Cari QR kodunuz və keçidiniz işləməyi dayandıracaq. Onlar kimdə varsa, yeni kodunuza ehtiyac duyacaq.",
  "qr.resetAction": "Sıfırla",
  "qr.resetDone": "QR kod sıfırlandı",
  "qr.pointCamera": "Kameranı Parley QR koduna tutun",
  "qr.scanHint": "Kim olduğunu görmək və ona mesaj yazmaq üçün kiminsə Parley QR kodunu skan edin.",
  "qr.fromPhoto": "Fotoşəkildən skan et",
  "qr.scanAgain": "Yenidən skan et",
  "qr.reading": "Fotoşəkil oxunur…",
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
  "data.preparing": "Yükləmə hazırlanır",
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
