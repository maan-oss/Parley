import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const az: Translation<typeof en> = {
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
  "privacy.messagesQuestion": "Sizə kim mesaj yaza bilər",
  "privacy.messagesNote": "Sizə mesaj yaza bilməyən şəxsə söhbət başlatmağa çalışdıqda bu barədə məlumat verilir.",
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
  "section.chatBackup": "Söhbət ehtiyat nüsxəsi",
  "chatBackup.row": "Söhbət ehtiyat nüsxəsi",
  "chatBackup.rowOff": "Söndürülüb",
  "chatBackup.rowLast": "Son ehtiyat nüsxə: {when}",
  "chatBackup.rowNone": "Aktivdir, ilk ehtiyat nüsxə hələ bitməyib",
  "chatBackup.offTitle": "Söhbətlərinizin ehtiyat nüsxəsini yaradın",
  "chatBackup.offBody": "Telefonunuzu itirsəniz və ya dəyişsəniz, başqa cihaza ehtiyac olmadan mesajlarınızı geri alın. Ehtiyat nüsxəni yalnız bərpa açarınız və ya passkey-iniz aça bilər. Parley aça bilməz.",
  "chatBackup.turnOn": "Ehtiyat nüsxəni aktiv et",
  "chatBackup.onTitle": "Söhbətlərinizin ehtiyat nüsxəsi yaradılıb",
  "chatBackup.noneYetTitle": "Ehtiyat nüsxə aktivdir",
  "chatBackup.noneYet": "İlk ehtiyat nüsxə hələ bitməyib.",
  "chatBackup.lastBackup": "Son ehtiyat nüsxə",
  "chatBackup.size": "Ölçü",
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Bu cihazda yaradılıb",
  "chatBackup.madeOn": "{device} cihazında yaradılıb",
  "chatBackup.otherDevice": "Ehtiyat nüsxələrinizi {device} yaradır. Əvəzində onları bu cihazda yaratmaq üçün indi ehtiyat nüsxə yaradın.",
  "chatBackup.deviceGone": "Ehtiyat nüsxələrinizi yaradan cihaz hesabdan çıxıb. Bu cihazdan davam etmək üçün indi ehtiyat nüsxə yaradın.",
  "chatBackup.olderOnServer": "Parley-nin serveri bu cihazın yaratdığı sonuncudan daha köhnə ehtiyat nüsxə göstərir, ona görə indi yenisi yaradılmalıdır.",
  "chatBackup.backUpNow": "İndi ehtiyat nüsxə yarat",
  "chatBackup.preparing": "Mesajlarınız şifrələnir…",
  "chatBackup.backingUp": "Ehtiyat nüsxə yaradılır… {percent}",
  "chatBackup.sent": "{size} göndərildi, başdan-sona şifrələnib",
  "chatBackup.finishing": "Tamamlanır…",
  "chatBackup.doneToast": "Söhbətlərinizin ehtiyat nüsxəsi yaradıldı.",
  "chatBackup.settings": "Ehtiyat nüsxə",
  "chatBackup.frequency": "Avtomatik ehtiyat nüsxə yarat",
  "chatBackup.daily": "Gündəlik",
  "chatBackup.dailySub": "Gündə bir dəfə, Parley açıq olduqda",
  "chatBackup.weekly": "Həftəlik",
  "chatBackup.weeklySub": "Həftədə bir dəfə, Parley açıq olduqda",
  "chatBackup.monthly": "Aylıq",
  "chatBackup.monthlySub": "Ayda bir dəfə, Parley açıq olduqda",
  "chatBackup.off": "Söndürülüb",
  "chatBackup.offSub": "Yalnız “İndi ehtiyat nüsxə yarat” düyməsinə toxunduqda",
  "chatBackup.videos": "Videoları daxil et",
  "chatBackup.videosOn": "Videolar yeni telefonda oynadılır",
  "chatBackup.videosOff": "Videolar yeni telefonda kilidli qalır",
  "chatBackup.wifi": "Yalnız Wi-Fi ilə ehtiyat nüsxə yarat",
  "chatBackup.wifiOn": "Avtomatik ehtiyat nüsxələr Wi-Fi-ı gözləyir",
  "chatBackup.wifiOff": "Avtomatik ehtiyat nüsxələr mobil datadan da istifadə edir",
  "chatBackup.settingsNote": "Ehtiyat nüsxədə mesajlarınızın mətni, şəkillərinizin, videolarınızın və sənədlərinizin açarları saxlanılır. Faylların özü Parley-nin serverində şifrələnmiş şəkildə qalır, ona görə ehtiyat nüsxə kiçik olur.",
  "chatBackup.protection": "Başdan-sona şifrələmə",
  "chatBackup.byKey": "Bərpa açarı ilə qorunur",
  "chatBackup.byKeySub": "Onu 64 rəqəmli açarınız açır",
  "chatBackup.byPasskey": "Passkey ilə qorunur",
  "chatBackup.byPasskeySub": "Onu barmaq izi, üz və ya ekran kilidi açır",
  "chatBackup.protectionNote": "Parley ehtiyat nüsxənizi aça və ya açarını sıfırlaya bilməz. Açarınız və ya passkey-iniz olmadan ehtiyat nüsxə bərpa edilə bilməz.",
  "chatBackup.changeTitle": "Qoruma üsulunu dəyiş",
  "chatBackup.changeKey": "Bərpa açarını dəyiş",
  "chatBackup.changeKeySub": "Yeni açar əldə et. Köhnəsi işləməyəcək.",
  "chatBackup.usePasskey": "Əvəzində passkey istifadə et",
  "chatBackup.usePasskeySub": "Onu barmaq izi, üz və ya ekran kilidi ilə aç",
  "chatBackup.useKey": "Əvəzində bərpa açarı istifadə et",
  "chatBackup.useKeySub": "İstənilən telefonda işləyən 64 rəqəmli açar",
  "chatBackup.changeNote": "Ehtiyat nüsxəniz dərhal yenidən şifrələnir. Bu tamamlandıqda köhnə qoruma işləməyəcək.",
  "chatBackup.restoreRow": "Ehtiyat nüsxədən bərpa et",
  "chatBackup.restoreRowSub": "Ehtiyat nüsxənizdəki mesajları bu cihaza qaytar",
  "chatBackup.fileGroup": "Ehtiyat nüsxə faylı",
  "chatBackup.fileRow": "Ehtiyat nüsxə faylı",
  "chatBackup.turnOff": "Ehtiyat nüsxəni söndür",
  "chatBackup.turnOffSub": "Ehtiyat nüsxənizi Parley-nin serverindən silir",
  "chatBackup.turnOffTitle": "Söhbət ehtiyat nüsxəsi söndürülsün?",
  "chatBackup.turnOffBody": "Ehtiyat nüsxəniz indi Parley-nin serverindən silinir. Cihazlarınızdakı mesajlar qalır.",
  "chatBackup.turnOffAction": "Söndür",
  "chatBackup.turnedOff": "Söhbət ehtiyat nüsxəsi söndürülüb. Ehtiyat nüsxəniz silindi.",
  "chatBackup.protectTitle": "Ehtiyat nüsxənizi qoruyun",
  "chatBackup.protectBody": "Ehtiyat nüsxənizi nəyin açacağını seçin. Parley onu aça bilməz və sizin üçün sıfırlaya bilməz.",
  "chatBackup.passkeyOption": "Passkey", // en
  "chatBackup.passkeyOptionSub": "Barmaq izi, üz və ya ekran kilidi. Passkey-ləriniz yeni telefona sizinlə birlikdə köçdükdə ən yaxşısıdır.",
  "chatBackup.passkeyNo": "Bu brauzer ehtiyat nüsxəni passkey ilə kilidləyə bilmir.",
  "chatBackup.keyOption": "64 rəqəmli bərpa açarı",
  "chatBackup.keyOptionSub": "Onu yazın və ya parol menecerində saxlayın. İstənilən telefonda işləyir.",
  "chatBackup.recommended": "Tövsiyə olunur",
  "chatBackup.continue": "Davam et",
  "chatBackup.keyTitle": "Bərpa açarınız",
  "chatBackup.keyBody": "Onu yazın və ya bu telefondan uzaqda təhlükəsiz yerdə saxlayın. Söhbətlərinizi bərpa etmək üçün lazım olacaq və Parley onu yenidən göstərə bilməz.",
  "chatBackup.keyAria": "Bərpa açarı, 4 rəqəmlik 16 qrup",
  "chatBackup.copy": "Kopyala",
  "chatBackup.copied": "Açar kopyalandı. Onu təhlükəsiz yerə yapışdırın.",
  "chatBackup.download": "Fayl kimi yadda saxla",
  "chatBackup.saved": "Yadda saxladım",
  "chatBackup.group": "Qrup {n}",
  "chatBackup.groupDigits": "Qrup {n}: {digits}",
  "chatBackup.confirmTitle": "Açarınızı təsdiq edin",
  "chatBackup.confirmBody": "Bərpa açarınızın {a} və {b} qruplarını yazın ki, onun sizdə olduğuna əmin olasınız.",
  "chatBackup.confirmWrong": "Bu açarınıza uyğun gəlmir. Həmin iki qrupu yoxlayın və yenidən cəhd edin.",
  "chatBackup.showAgain": "Açarı göstər",
  "chatBackup.confirm": "Ehtiyat nüsxəni aktiv et",
  "chatBackup.confirmChange": "Yeni açardan istifadə et",
  "chatBackup.passkeyWaiting": "Ehtiyat nüsxəni kilidləmək üçün passkey-inizdən istifadə edin…",
  "chatBackup.passkeyName": "Söhbət ehtiyat nüsxəsi",
  "chatBackup.keyFileTitle": "Parley söhbət ehtiyat nüsxəsi: @{handle} üçün bərpa açarı",
  "chatBackup.keyFileNote": "Bunu telefonunuzdan uzaqda təhlükəsiz yerdə saxlayın. O, söhbət ehtiyat nüsxənizi açır və Parley onu sıfırlaya bilməz.",
  "chatBackup.restoreTitle": "Söhbətlərinizi bərpa edin",
  "chatBackup.restoreFrom": "{when} tarixli ehtiyat nüsxə",
  "chatBackup.restoreSize": "{size}, {device} cihazında yaradılıb",
  "chatBackup.restoreBody": "Ehtiyat nüsxəni aktiv edərkən saxladığınız bərpa açarını daxil edin.",
  "chatBackup.restorePasskeyBody": "Bu ehtiyat nüsxə passkey ilə kilidlənib. Söhbətlərinizi bərpa etmək üçün ondan istifadə edin.",
  "chatBackup.keyLabel": "Bərpa açarı",
  "chatBackup.keyPlaceholder": "64 rəqəm",
  "chatBackup.keyCount": "64 rəqəmdən {count}-i",
  "chatBackup.restore": "Bərpa et",
  "chatBackup.restorePasskey": "Passkey ilə bərpa et",
  "chatBackup.notNow": "İndi yox",
  "chatBackup.checking": "Açarınız yoxlanılır…",
  "chatBackup.downloading": "{got} / {total}",
  "chatBackup.restoring": "Bərpa edilir… {percent}",
  "chatBackup.restoredTitle": "Söhbətlər bərpa edildi",
  "chatBackup.restored_one": "Ehtiyat nüsxənizdən {count} mesaj qayıtdı.",
  "chatBackup.restored_other": "Ehtiyat nüsxənizdən {count} mesaj qayıtdı.",
  "chatBackup.restoredNone": "Ehtiyat nüsxənizdəki hər şey artıq bu cihazda idi.",
  "chatBackup.restoredNote": "{when} tarixindən sonra gələn mesaj, siz “Yenidən soruş” düyməsinə toxunana qədər “Bu mesaj gözlənilir” göstərir ki, göndərənin telefonu onu yenidən göndərsin.",
  "chatBackup.close": "Hazırdır",
  "chatBackup.unlockTitle": "Bu cihazdan ehtiyat nüsxə yaradın",
  "chatBackup.unlockBody": "Bərpa açarınızı bir dəfə daxil edin ki, bu cihaz ehtiyat nüsxələrinizi yarada bilsin.",
  "chatBackup.unlockPasskeyBody": "Passkey-inizdən bir dəfə istifadə edin ki, bu cihaz ehtiyat nüsxələrinizi yarada bilsin.",
  "chatBackup.unlock": "Davam et",
  "chatBackup.unlockPasskey": "Passkey istifadə et",
  "chatBackup.offerOther": "Bu cihazı həmçinin daxil olmuş telefonda və ya kompüterdə təsdiq edə bilərsiniz.",
  "back": "Parametrlərə qayıt",
  "title": "Parametrlər",
  "section.account": "Hesab",
  "section.privacy": "Məxfilik",
  "section.devices": "Bağlı cihazlar",
  "section.chats": "Söhbətlər",
  "section.notifications": "Bildirişlər",
  "section.appearance": "Appearance preferences",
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
  "passkeys.defaultName": "Passkey", // en
  "twoStep.turnedOn": "İki addımlı doğrulama aktivdir",
  "twoStep.turnedOff": "İki addımlı doğrulama söndürülüb",
  "twoStep.checking": "Yoxlanılır…",
  "twoStep.onText": "Aktivdir. Daxil olmaq üçün autentifikator tətbiqinizdən kod lazımdır.",
  "twoStep.yourPassword": "Parolunuz",
  "twoStep.passwordLabel": "İki addımı söndürmək üçün parol",
  "twoStep.turnOff": "Söndür",
  "twoStep.turnOffButton": "İki addımlı doğrulamanı söndür",
  "twoStep.setupText": "Bu açarı autentifikator tətbiqinə əlavə edin, sonra onun göstərdiyi altı rəqəmli kodu daxil edin.",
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
  "privacy.lastSeenNote": "“Heç kim” seçsəniz, başqalarının son onlayn olma vaxtı da sizdən gizlənir.",
  "privacy.photo": "Profil fotoşəkili",
  "privacy.photoQuestion": "Profil fotoşəkilinizi kim görə bilər",
  "privacy.about": "Haqqında",
  "privacy.aboutQuestion": "Haqqında sətrinizi kim görə bilər",
  "privacy.groups": "Qruplar",
  "privacy.groupsQuestion": "Sizi qruplara kim əlavə edə bilər",
  "privacy.groupsNote": "Sizi əlavə edə bilməyən hər kəs əvəzində sizə qoşulmaq üçün link göndərə bilər.",
  "privacy.calls": "Zənglər",
  "privacy.callFiltering": "Naməlum şəxslərdən gələn zənglər",
  "privacy.callFilteringNote": "Kontaktlarınızdan gələn zənglər həmişə çalır.",
  "privacy.filterNever": "Həmişəki kimi çalsın",
  "privacy.filterNeverSub": "Sizə zəng edə bilən hər kəsin zəngi çalır.",
  "privacy.filterAsk": "Niyə zəng etdiklərini soruş",
  "privacy.filterAskSub": "Çalmazdan əvvəl onlar kim olduqlarını və niyə zəng etdiklərini deyirlər.",
  "privacy.silenceCalls": "Naməlum zəng edənləri səssiz et",
  "privacy.silenceCallsSub": "Çalmır və buraxılmış zəng kimi görünür.",
  "privacy.protectIp": "Zənglərdə IP ünvanını qoru",
  "privacy.protectIpSub": "Zənglər Parley-nin relay-i vasitəsilə keçir, ona görə IP ünvanınız gizli qalır.",
  "privacy.cameraEffects": "Kamera effektlərinə icazə ver",
  "privacy.cameraEffectsSub": "Video zənglərdə filtrlər və fonlar.",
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
  "chats.timerNote": "Hər söhbət öz taymerini məlumat ekranından dəyişə bilər.",
  "chats.archive": "Arxiv",
  "chats.keepArchived": "Söhbətləri arxivdə saxla",
  "chats.keepArchivedOn": "Yeni mesajlar onları arxivdən çıxarmır",
  "chats.keepArchivedOff": "Yeni mesajlar onları geri qaytarır",
  "chats.showUpdates": "Yeniliklər göstər",
  "chats.showUpdatesOn": "Yeniliklər söhbət siyahınızda görünür",
  "chats.showUpdatesOff": "Yeniliklər söhbət siyahınızda gizlidir",
  "chats.links": "Keçidlər",
  "chats.linkPreviews": "Keçid önizləmələri",
  "chats.linkPreviewsOn": "Söhbətlərdə veb keçidləri üçün kartlar",
  "chats.linkPreviewsOff": "Kartlar yoxdur, göndərdiyiniz keçidlər üçün heç nə yüklənmir",
  "chats.voiceTranscripts": "Səsli mesajların transkriptləri",
  "chats.voiceTranscriptsOn": "Səsli mesajlar onlarla birlikdə göndərilən yazılı versiya alır.",
  "chats.voiceTranscriptsOff": "Səsli mesajlar yazılı versiya olmadan göndərilir.",
  "chats.voiceTranscriptsNote": "Chrome və Edge audionu öz nitq xidmətinə göndərir. Digər brauzerlər mətn göndərmir.",
  "chats.linkPreviewsNote": "Parley-nin serveri kart yaratmaq üçün hər linki bir dəfə yükləyir.",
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
  "locked.note": "Söhbət kilidi söhbətləri ekranlarınızda gözdən uzaq saxlayır və onların bildirişlərində ad və ya mətn görünmür. Kilidli söhbətlər digər bütün söhbətlər kimi başdan-sona şifrələnir; PIN onları yalnız bu cihazda gizlədir.",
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
  "notify.testAlert": "Test bildirişi göndərin",
  "notify.testAlertSub": "Hər cihazınıza biri göndərilir",
  "notify.testAlertOff": "Əvvəlcə yuxarıda bildirişləri aktiv edin",
  "notify.testAlertSend": "Göndər",
  "notify.testSent": "Test bildirişi göndərildi. Bir neçə saniyə ərzində çatmalıdır.",
  "notify.testNone": "Hələ heç bir cihaz bildirişlər üçün quraşdırılmayıb.",
  "notify.testBody": "Bu cihazda bildirişlər işləyir.",
  "notify.blocked": "Brauzerinizin sayt parametrlərində bloklanıb",
  "notify.closedUnsupported": "Bu brauzer Parley bağlı olanda xəbərdarlıq göstərə bilmir",
  "notify.messages": "Mesajlar",
  "notify.messagesSub": "Birbaşa söhbətlərdə yeni mesajlar",
  "notify.groups": "Qruplar",
  "notify.groupsSub": "Qruplarda və elanlarda yeni mesajlar",
  "notify.calls": "Zənglər",
  "notify.callsSub": "Gələn səsli və video zənglər",
  "clockOff": "Cihazınızın saatı {minutes} dəqiqə səhvdir, buna görə göndərdiyiniz mesajların vaxtı yanlış ola bilər. Cihaz parametrlərində tarix və vaxtı avtomatik aktivləşdirin.",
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
  "appLock.biometric": "Barmaq izi və ya üzlə kilidi aç",
  "appLock.useBiometric": "Barmaq izi və ya üzdən istifadə et",
  "appLock.biometricReason": "Parley-i aç",
  "import.media.clear": "Medianı təmizlə",
  "import.media.clearTitle": "Mediani bütün cihazlarınızdan silmək istəyirsiniz?",
  "import.media.clearText": "Bu söhbətdəki şəkillər, videolar və fayllar bütün cihazlarınızdan silinəcək. Mesajlar qalacaq.",
  "import.media.clearConfirm": "Medianı təmizlə",
  "import.media.cleared": "Media silindi",
  "chats.callLog": "Zəng tarixçəsi",
  "chats.fullQuality": "Şəkilləri tam keyfiyyətdə göndər",
  "chats.fullQualitySub": "Şəkillər ölçüsünü və detalını saxlayır",
  "chats.callLogOff": "Zəng tarixçəsi silinənə qədər saxlanılır",
  "chats.callLogOn": "Zəng qeydləri {length} sonra silinir",
  "chats.callLogNote": "Köhnə zənglər avtomatik silinir.",
  "notify.reactions": "Reaksiyalar",
  "notify.reactionsSub": "Kimsə mesajınıza reaksiya verdikdə",
  "notify.previews": "Önizləmələri göstər",
  "notify.previewsSub": "Bildirişdə yeni mesajların mətnini göstər",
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
  "tone.pop": "Pop", // en
  "tone.popHint": "Qısa yüksələn səs",
  "tone.chime": "Zəng səsi",
  "tone.chimeHint": "Üç yüksələn not",
  "tone.drop": "Damla",
  "tone.dropHint": "Düşən su damlası",
  "tone.silent": "Səssiz",
  "tone.silentHint": "Səs yoxdur",
  "storage.saved": "Hesabınız üçün saxlanılır",
  "storage.chats": "Söhbətlər",
  "storage.texts": "Mətn mesajları",
  "storage.media": "Fotoşəkillər, səsli qeydlər və stikerlər",
  "storage.documents": "Sənədlər",
  "storage.none": "Heç nə",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "Statuslar",
  "storage.statusesValue": "{mine} sizin · {others} digərlərindən",
  "storage.calls": "Zəng jurnalı qeydləri",
  "storage.note": "Söhbətlər Parley-nin serverində saxlanılır, ona görə daxil olduğunuz hər cihazda görünür.",
  "storage.sent": "Göndərilib",
  "storage.received": "Alınıb",
  "storage.mediaSent": "Göndərilən foto, video, səsli mesaj və fayllar",
  "storage.mediaReceived": "Alınan foto, video, səsli mesaj və fayllar",
  "storage.lessData": "Zənglərdə az data istifadə et",
  "storage.lessDataOn": "Aşağı keyfiyyət, az data",
  "storage.lessDataOff": "Tam keyfiyyət",
  "storage.lessDataNote": "Zənglərin daha az mobil data işlətməsi üçün keyfiyyəti aşağı salır.",
  "storage.usage": "Şəbəkə istifadəsi",
  "storage.usageNote": "{date} tarixindən bəri hesablanır. Zənglər daxil deyil.",
  "storage.resetUsage": "Statistikanı sıfırla",
  "storage.power": "Enerjiyə qənaət",
  "storage.powerOff": "Söndürülüb",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Avtomatik",
  "storage.powerNote": "Parley-nin daha az batareya işlətməsi üçün hərəkətlərin və şəkillərin çoxunu dayandırır.",
  "storage.powerAutoNote": "Batareya {percent}-dən aşağı olduqda və şarj olunmadıqda özü aktiv olur.",
  "storage.powerAutoNow": "İndi aktivdir: batareya {percent}.",
  "storage.powerAutoUnknown": "Bu brauzer batareyanın nə qədər dolu olduğunu bildirmir, ona görə burada Avtomatik söndürülü qalır.",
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
  "help.setupSub": "Adınız və şəkliniz, idxal ediləcək söhbətlər və bildirişlər",
  "help.shortcutsSub": "Axtarış, yeni söhbət, arxiv, göndərmə",
  "help.questions": "Tez-tez verilən suallar",
  "help.q1": "Kimisə necə tapım?",
  "help.a1": "Söhbətlərdə yazı düyməsinə toxunun və ada, istifadəçi adına və ya telefon nömrəsinə görə axtarın. Biri yalnız Parley hesabı olduqda görünür.",
  "help.q2": "Qrupu necə başlatım?",
  "help.a2": "Yazı düyməsinə toxunun, Yeni qrup seçin, adamları seçin, sonra ad verin.",
  "help.q3": "Cəmiyyətlər nədir?",
  "help.a3": "Cəmiyyət yalnız adminlərinin yazdığı elanlar kanalı və üzvlərinin başladığı qrupları birləşdirir. Cəmiyyətlər bölməsindən birinə qoşulun.",
  "help.q4": "Planlaşdırılmış zənglər necə işləyir?",
  "help.a4": "Zənglər bölməsini açıb Planla düyməsinə toxunun və ya kiminsə məlumatında Planla düyməsinə toxunun. Kimi, günü və vaxtı seçin. Parley beş dəqiqə əvvəl sizə xatırladır və zəng Yaxınlaşan bölməsindəki kartından başlayır.",
  "help.q5": "Qrup zəngləri necə işləyir?",
  "help.a5": "Qrupda zəng düyməsinə toxunun. Səsli və ya video zəng qrupda boş olan hər kəsə zəng çalır; səsli söhbət heç kimə zəng çalmır və digərləri istədikləri vaxt qoşulur. Qrupdakı hər kəs davam edən zəngə söhbətin yuxarısındakı bannerdən qoşula bilər. 64 nəfərə qədər.",
  "help.q6": "Söhbəti necə gizlədim?",
  "help.a6": "Məlumat ekranını açın və Söhbət kilidini aktivləşdirin. O, Söhbətlərin yuxarısındakı Kilidli söhbətlərə keçir və PIN-inizlə açılır.",
  "help.version": "Parley {version}", // en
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
  "privacy.seenNote": "Kontaktlarım — söhbət etdiyiniz və ya zəng etdiyiniz şəxslərdir.",
  "privacy.everyoneSub": "Parley-dəki hər kəs",
  "privacy.contactsSub": "Sizinlə söhbət etmiş və ya zəng etmiş şəxslər",
  "privacy.hiddenSub": "Hamıdan gizlidir",
  "privacy.noAddSub": "Heç kim sizi əlavə edə bilməz",
  "privacy.photoNote": "Fotoşəkilinizi görə bilməyənlər əvəzinə baş hərflərinizi görür.",
  "privacy.blockedTitle": "Bloklanmış",
  "privacy.blockedNote": "Bloklanmış şəxslər sizə mesaj yaza, zəng edə və ya profilinizi görə bilməz.",
  "privacy.howToBlock": "Kimisə bloklamaq üçün onun söhbət məlumatını açın.",
  "privacy.unblock": "Blokdan çıxar",
  "privacy.unblockName": "{name} blokdan çıxarılsın",
  "notify.style": "Xəbərdarlıq üslubu",
  "home.invite": "Dostunu dəvət et",
  "home.inviteSub": "Kiməsə Parley linkini göndər",
  "home.inviteText": "Parley-də mənimlə qoşul",
  "help.feedbackSub": "Komandaya nəyin işlədiyini və nəyin işləmədiyini de",
  "help.privacy": "Məxfilik siyasəti",
  "help.privacySub": "Parley məlumatlarınızla necə davranır",
  "section.manageStorage": "Yaddaşı idarə et",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "Söndürülü olduqda şəkillər göndərilməzdən əvvəl kiçildilir.",
  "storage.device": "Bu cihazda",
  "storage.manage": "Yaddaşı idarə et",
  "storage.manageSub": "Bu cihazda {size} media",
  "storage.manageSubNone": "Bu cihazda hələ media saxlanılmayıb",
  "storage.network": "Şəbəkə",
  "autoDownload.title": "Mediayı avtomatik endir",
  "autoDownload.mobile": "Mobil data istifadə edərkən",
  "autoDownload.wifi": "Wi-Fi-a qoşulduqda",
  "autoDownload.none": "Media yoxdur",
  "autoDownload.all": "Bütün media",
  "autoDownload.photos": "Şəkillər",
  "autoDownload.audio": "Audio", // en
  "autoDownload.videos": "Videolar",
  "autoDownload.documents": "Sənədlər",
  "autoDownload.audioSub": "Səsli mesajlar və audio fayllar",
  "autoDownload.documentsSub": "Bu cihazda saxlanılır, ona görə dərhal açılır",
  "autoDownload.note": "Öz mediyanız həmişə göstərilir. Kompüterlər həmişə Wi-Fi sayılır.",
  "autoDownload.sheetNote": "İşarələnənlər bu şəbəkədə özü endirilir. Qalanları toxunuşu gözləyir.",
  "quality.title": "Media yükləmə keyfiyyəti",
  "quality.row": "Şəkillər və videolar",
  "quality.standard": "Standart keyfiyyət",
  "quality.standardSub": "Daha kiçik və daha tez göndərilir, mobil data üçün ən yaxşısı",
  "quality.hd": "HD keyfiyyət",
  "quality.hdSub": "Daha aydın və təxminən dörd dəfə böyükdür",
  "quality.note": "Hər şəkil və video yenə də digər cür göndərilə bilər: göndərməzdən əvvəl HD-yə toxunun.",
  "manage.onDevice": "Bu cihazdakı media",
  "manage.legendMedia": "Media", // en
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Bu brauzerin Parley üçün ayırdığı yaddaş: {media} media, {other} digər məlumat, {free} boş",
  "manage.honest": "Burada silmək yalnız bu cihazda yer boşaldır. Fayllar açdıqda yenidən endirilir.",
  "manage.review": "Nəzərdən keçir və sil",
  "manage.large": "5 MB-dan böyük",
  "manage.chats": "Söhbətlər",
  "manage.statuses": "Status yenilikləri",
  "manage.other": "Other media",
  "manage.otherSub": "Bu brauzerin yaxınlarda açmadığı söhbətlərdən",
  "manage.count_one": "{count} fayl · {size}",
  "manage.count_other": "{count} fayl · {size}",
  "manage.files_one": "{count} fayl",
  "manage.files_other": "{count} fayl",
  "manage.emptyTitle": "Burada hələ heç nə saxlanılmayıb",
  "manage.emptyText": "Açdığınız media bu cihazda saxlanılır, ona görə iki dəfə endirilmir.",
  "manage.sort": "Sırala",
  "manage.largest": "Ən böyük",
  "manage.newest": "Ən yeni",
  "manage.selectAll": "Hamısını seç",
  "manage.selectNone": "Heç birini seçmə",
  "manage.selected_one": "{count} seçildi · {size}",
  "manage.selected_other": "{count} seçildi · {size}",
  "manage.delete": "Bu cihazdan sil",
  "manage.deleteTitle_one": "{count} fayl bu cihazdan silinsin?",
  "manage.deleteTitle_other": "{count} fayl bu cihazdan silinsin?",
  "manage.deleteBody": "Onlar söhbətdə qalır. Açdıqda Parley-nin serverindən yenidən endirilir.",
  "manage.freeUp": "Yer boşalt",
  "manage.freeUpTitle": "{size} yer boşaldılsın?",
  "manage.freeUpBody": "Mesajlar qalır. Bu söhbətin şəkilləri, videoları, səsli mesajları və sənədləri bu cihazdan silinir və açdıqda yenidən endirilir.",
  "manage.freed": "{size} boşaldıldı",
  "manage.pick": "Seç: {name}",
  "manage.chatEmpty": "Bu söhbətdən heç nə bu cihazda yoxdur",
  "manage.back": "Yaddaşı idarə etməyə qayıt",
  "manage.file": "Fayl",
  "section.payments": "Ödənişlər",
  "home.paymentsSub": "Ödəniş sorğuları üçün UPI ID-niz",
  "payments.yourId": "UPI ID-niz",
  "payments.idLabel": "UPI ID", // en
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "name@bank kimi UPI ID daxil edin.",
  "payments.nameLabel": "Ödəyənlərə göstərilən ad",
  "payments.sealedNote": "Yalnız öz cihazlarınız üçün şifrələnib. Başqaları onu yalnız göndərdiyiniz ödəniş kartlarında görür.",
  "payments.saved": "UPI ID yadda saxlanıldı",
  "payments.cantSave": "Bu cihaz onu hələ yadda saxlaya bilmir. Digər cihazlarınızdan birində Parley-i açın, sonra yenidən cəhd edin.",
  "payments.emptyTitle": "UPI ID-nizi əlavə edin",
  "payments.emptyBody": "İnsanlar sizə ödəniş sorğusu vasitəsilə öz UPI tətbiqində ödəniş edə bilsin deyə. Cihazlarınız üçün şifrələnib; başqaları onu yalnız göndərdiyiniz kartlarda görür.",
  "payments.add": "UPI ID əlavə et",
  "payments.change": "UPI ID-ni dəyiş",
  "payments.shownAs": "{name} kimi göstərilir",
  "payments.idNote": "Göndərdiyiniz ödəniş sorğularında bu UPI ID olur, kartda şifrələnmiş şəkildə.",
  "payments.showQr": "UPI QR-imi göstər",
  "payments.showQrSub": "İstənilən şəxsin skan edib sizə ödəniş edə biləcəyi kod",
  "payments.qrLabel": "{name} adlı şəxsə ödəniş üçün UPI QR kodu",
  "payments.qrScan": "Ödəniş üçün istənilən UPI tətbiqi ilə skan edin",
  "payments.remove": "UPI ID-ni sil",
  "payments.removeTitle": "UPI ID-niz silinsin?",
  "payments.removeBody": "Bütün cihazlarınızdan silinir. Artıq göndərdiyiniz kartlar daşıdıqları UPI ID-ni saxlayır.",
  "payments.lockedTitle": "Digər cihazlarınızda saxlanılıb",
  "payments.lockedSub": "Yalnız cihazlarınızın oxuya bilməsi üçün şifrələnib",
  "payments.lockedNote": "Parley açıq olan digər cihazlarınızdan biri buna açarı göndərdikdən sonra burada görünür.",
  "payments.lockedForm": "Yadda saxladığınız UPI ID digər cihazlarınız üçün şifrələnib və burada hələ oxuna bilmir. Onlardan birində Parley-i açın və ya onu burada yazın.",
  "payments.howTitle": "Ödənişlər necə işləyir",
  "payments.how1": "Söhbətdə Əlavə et → Ödəniş kiminsə sizə ödəniş etməsini xahiş etməyə, qrupda hesabı bölməyə və ya kiməsə ödəniş etməyə imkan verir. UPI ilə ödə, ödəyənin öz UPI tətbiqini məbləğ doldurulmuş şəkildə açır; kompüterdə skan etmək üçün UPI QR kodu göstərir.",
  "payments.how2": "Parley pul köçürmür və ödənişləri görə bilməz. “Ödədim” və “Alındı” insanların kartda toxunduğu düymələrdir, ona görə əmin olmaq üçün UPI tətbiqinizi və ya bankınızı yoxlayın.",
  "payments.how3": "Kartlar başdan-sona şifrələnib: server məbləği, qeydi və ya heç kimin UPI ID-sini heç vaxt görmür.",
  "import.auto": "Fayldakı hər söhbət birdən idxal edilir. Parley hər birində adınızı tapır.",
  "import.source.whatsapp": "İxrac etdiyiniz .zip və ya .txt faylını seçin",
  "import.source.telegram": "İxrac etdiyiniz result.json faylını seçin",
  "chatBackup.downloaded": "Endirildi",
  "chats.callLogKeep": "Silinənə qədər saxla",
  "chats.callLogKeepSub": "Zənglər siz silənə qədər qalır.",
  "chats.callLogDay": "1 gün",
  "chats.callLogDaySub": "Zənglər bir gündən sonra silinir.",
  "chats.callLogWeek": "1 həftə",
  "chats.callLogWeekSub": "Zənglər bir həftədən sonra silinir.",
  "chats.callLogQuarter": "3 ay",
  "chats.callLogQuarterSub": "Zənglər üç aydan sonra silinir.",
  "data.downloadAction": "Endir",
  "data.started": "Endirmə başladı",
  "data.preparing": "Yükləmə hazırlanır",
  "notify.status": "Status", // en
  "notify.statusSub": "Kimsə status yeniliyində sizi qeyd etdikdə xəbərdarlıq",
  "notify.outgoingSound": "Gedən mesajlar üçün səs",
  "notify.outgoingSoundSub": "Mesaj göndərdikdə söhbətin səsini oxudur",
  "security.title": "Təhlükəsizlik",
  "security.notify": "Təhlükəsizlik bildirişləri",
  "appearance.themeAuto": "Avtomatik",
  "appearance.themeNote": "Avtomatik telefonunuzun açıq və ya tünd rejimini izləyir.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "Hesabınız yeni yerdən daxil olduqda digər cihazlarınızda xəbərdarlıq alın.",
  "security.alertTitle": "Hesabınıza yeni giriş",
  "security.alertBody": "{device}. Bu siz deyilsinizsə, Parametrlər → Bağlı cihazlar bölməsindən onu çıxarın.",
  "strict.group": "Sərt rejim",
  "strict.title": "Sərt rejim",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "Hədəfə alına biləcək hər kəs üçün: jurnalistlər, fəallar, ictimai xadimlər və ya təqib olunan şəxs.",
  "strict.onNote": "Dəyişdirdiyi parametrlər aktiv olduğu müddətdə saxlanılır. Söndürdükdə onlar əvvəlki vəziyyətinə qayıdır.",
  "strict.held": "Bunu sərt rejim təyin edir. Dəyişmək üçün onu söndürün.",
  "strict.heldShort": "Sərt rejim aktiv olduqda söndürülüb",
  "strict.askTitle": "Sərt rejim aktiv edilsin?",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "Təhlükəsizlik bildirişləri aktiv qalır",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "Aktiv et",
  "strict.turnedOn": "Sərt rejim aktivdir",
  "strict.turnedOff": "Sərt rejim söndürüldü. Parametrləriniz əvvəlki vəziyyətinə qayıtdı.",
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
