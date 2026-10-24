import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const tr: Translation<typeof en> = {
  "appLock.biometric": "Parmak izi veya yüzle kilidi aç",
  "appLock.useBiometric": "Parmak izi veya yüz kullan",
  "appLock.biometricReason": "Parley’in kilidini aç",
  "import.media.clear": "Medyayı temizle",
  "import.media.clearTitle": "Medya tüm cihazlarınızdan silinsin mi?",
  "import.media.clearText": "Bu sohbetteki fotoğraflar, videolar ve dosyalar tüm cihazlarınızdan kaldırılır. Mesajlar kalır.",
  "import.media.clearConfirm": "Medyayı temizle",
  "import.media.cleared": "Medya silindi",
  "import.contacts.title": "Dosyadan kişiler",
  "import.contacts.text": "Telefonundan, iCloud'dan veya Google Contacts'tan bir kişi dosyası (.vcf) kullanın.",
  "import.contacts.choose": "Bir kişi dosyası seçin",
  "import.contacts.count_one": "{count} numarası olan kişi",
  "import.contacts.count_other": "{count} numarası olan kişi",
  "import.contacts.find": "Parley'de bul",
  "import.contacts.error": "Bu dosyada numarası olan kişi yok.",
  "import.row.title": "Sohbetleri içe aktar",
  "import.row.sub": "WhatsApp veya Telegram'dan sohbetleri getir",
  "import.title": "İçe aktarılan sohbetler",
  "import.empty.title": "İçe aktarılmış sohbet yok",
  "import.empty.text": "İçe aktardığınız sohbetler uçtan uca şifrelenir. Tüm cihazlarınızda görünür ve Parley bunları okuyamaz.",
  "import.count_one": "{count} mesaj",
  "import.count_other": "{count} mesaj",
  "import.files_one": "{count} dosya",
  "import.files_other": "{count} dosya",
  "import.choose": "Bir dosya seç",
  "import.another": "Başka bir dosya seç",
  "import.reading": "Dosya okunuyor…",
  "import.review.title": "İçe aktarılacakları seç",
  "import.review.text": "İçe aktarmak istediğin sohbetleri işaretle. Ardından her birinde kendi adını seç.",
  "import.review.me": "Hangi isim sensin?",
  "import.review.notSure": "Emin değilim",
  "import.review.import_one": "{count} sohbeti içe aktar",
  "import.review.import_other": "{count} sohbeti içe aktar",
  "import.review.none": "Bir sohbet seç",
  "import.saving": "İçe aktarılıyor… {done} / {total}",
  "import.done.title": "Sohbetler içe aktarıldı",
  "import.done.text": "Şimdi burada ve senkronize edildikçe diğer cihazlarınıza ulaşır.",
  "import.missing_one": "{count} dosya dışa aktarımda yoktu, bu yüzden gösterilemiyor.",
  "import.missing_other": "{count} dosya dışa aktarımda yoktu, bu yüzden gösterilemiyor.",
  "import.error.notExport": "Bu bir WhatsApp veya Telegram dışa aktarımı değil.",
  "import.error.read": "Parley bu dosyayı okuyamadı.",
  "import.viewer.note": "Uçtan uca şifreli. Parley bu sohbetleri okuyamaz ve sohbetler tüm cihazlarınızda görünür.",
  "import.syncing": "Diğer cihazlarınıza gönderiliyor…",
  "import.media.missing": "Dışa aktarımda yok",
  "import.media.open": "Aç",
  "import.remove": "Sohbeti kaldır",
  "import.remove.title": "Bu sohbet kaldırılsın mı?",
  "import.remove.text": "Bu cihazdan ve diğer cihazlarınızdan kaldırılır. Dışa aktarma dosyanız değişmez.",
  "import.remove.confirm": "Kaldır",
  "import.how.title": "Nasıl dışa aktarılır",
  "import.how.whatsapp": "WhatsApp'ta sohbeti aç ve Sohbeti dışa aktar seçeneğini seç. Fotoğraf ve sesli notları getirmek için Medyayı dahil et seçeneğini seç, sonra dosyayı kaydet.",
  "import.how.telegram": "Telegram Desktop'ta Sohbet geçmişini dışa aktar seçeneğini seç ve JSON'u seç. Sonra bu dosyayı burada seç.",
  "chats.showUpdates": "Güncellemeleri göster",
  "chats.showUpdatesOn": "Güncellemeler sohbet listenizde görünür",
  "chats.showUpdatesOff": "Güncellemeler sohbet listenizde gizli",
  "notify.testAlert": "Test bildirimi gönder",
  "notify.testAlertSub": "Cihazlarınızın her birine bir tane gönderilir",
  "notify.testAlertOff": "Önce yukarıdaki bildirimleri açın",
  "notify.testAlertSend": "Gönder",
  "notify.testSent": "Test bildirimi gönderildi. Birkaç saniye içinde ulaşması gerekir.",
  "notify.testNone": "Henüz bildirim için ayarlanmış bir cihaz yok.",
  "notify.testBody": "Bildirimler bu cihazda çalışıyor.",
  "privacy.messagesQuestion": "Size kimler mesaj gönderebilir",
  "privacy.messagesNote": "Size mesaj gönderemeyen biri sohbet başlatmaya çalıştığında bundan haberdar edilir. Zaten paylaştığınız bir sohbet açık kalır.",
  "privacy.noMessagesSub": "Kimse sizinle sohbet başlatamaz",
  "backup.sub": "Mesajlarınızı yalnızca parolanızla açılan bir dosyada saklayın",
  "backup.saveTitle": "Yedek kaydet",
  "backup.saveBody": "Parley, bu tarayıcının okuduğu mesajları tek bir dosyaya yazar ve parolanızla şifreler. Parley dosyayı saklamaz. Parolanızı kaybederseniz yedek açılamaz.",
  "backup.passphrase": "Parola",
  "backup.again": "Parolayı yeniden yazın",
  "backup.save": "Yedeği kaydet",
  "backup.saving": "Yedek oluşturuluyor…",
  "backup.saved_one": "{count} mesajın yedeği kaydedildi.",
  "backup.saved_other": "{count} mesajın yedeği kaydedildi.",
  "backup.restoreTitle": "Yedeği geri yükle",
  "backup.restoreBody": "Bir yedek dosyası seçin ve parolasını girin. Mesajlar bu tarayıcıya geri döner ve sayfa yeniden yüklenir.",
  "backup.file": "Yedek dosyası",
  "backup.restore": "Geri yükle",
  "backup.restoring": "Geri yükleniyor…",
  "backup.restored_one": "{count} mesaj geri yüklendi. Yeniden yükleniyor…",
  "backup.restored_other": "{count} mesaj geri yüklendi. Yeniden yükleniyor…",
  back: "Ayarlara dön",
  title: "Ayarlar",
  "section.account": "Hesap",
  "section.privacy": "Gizlilik",
  "section.devices": "Bağlı cihazlar",
  "section.chats": "Sohbetler",
  "section.notifications": "Bildirimler",
  "section.appearance": "Görünüm",
  "section.accessibility": "Erişilebilirlik",
  "section.storage": "Verileriniz",
  "section.help": "Yardım ve hakkında",
  "section.notFound": "Bulunamadı",
  "section.missing": "Bu ayar sayfası yok.",
  "appearance.theme": "Tema",
  "appearance.themeLight": "Açık",
  "appearance.themeDark": "Koyu",
  "appearance.languageHint": "Menüler ve etiketler hemen değişir. Mesajlar yazıldıkları dilde kalır.",
  "home.aboutEmpty": "Hakkında satırı ekleyin",
  "home.accountSub": "Fotoğraf, ad, kullanıcı adı, telefon, parola, verileriniz",
  "home.privacySub": "Son görülme, fotoğraf, hakkında, gruplar, durum, okundu bilgisi, engellenen kişiler",
  "home.devicesSub": "Oturumunuzun açık olduğu yerler, yeni cihaz bağlama",
  "home.chatsSub": "Yeni sohbetler, arşiv, medya, kilitli sohbetler",
  "home.notificationsSub": "Mesajlar, gruplar, aramalar, mesaj sesi",
  "home.accessibilitySub": "Hareket, yazı boyutu, kontrast",
  "home.helpSub": "Sorular, klavye kısayolları, Parley’in henüz yapamadıkları",
  "home.signOut": "Oturumu kapat",
  "home.signingOut": "Oturum kapatılıyor…",
  "home.signOutTitle": "Parley’den çıkış yapılsın mı?",
  "home.signOutBody": "Bu tarayıcı sohbetlerinizi ve anahtarlarınızı unutur. İstediğiniz zaman yeniden oturum açabilirsiniz.",
  "home.signOutAction": "Oturumu kapat",
  "home.signedInAs": "{handle} olarak oturum açıldı",
  "account.photoUpdated": "Profil fotoğrafı güncellendi",
  "account.photoRemoved": "Profil fotoğrafı kaldırıldı",
  "account.name": "Ad",
  "account.about": "Hakkında",
  "account.saveProfile": "Profili kaydet",
  "account.profileSaved": "Profil kaydedildi",
  "account.saving": "Kaydediliyor…",
  "profile.editName": "Adı düzenle",
  "profile.editAbout": "Hakkındayı düzenle",
  "profile.addAbout": "Kendiniz hakkında bir satır ekleyin",
  "profile.hint": "Değiştirmek için adınıza, satırınıza ya da afişinize dokunun.",
  "profile.bannerUpdated": "Afiş güncellendi",
  "profile.bannerRemoved": "Afiş kaldırıldı",
  "bump.open": "Çarpıştırarak paylaş",
  "bump.title": "Çarpıştırarak paylaş",
  "bump.listenTitle": "Telefonları birbirine dokundurun",
  "bump.timeout": "Yeterince yakına gelen telefon olmadı",
  "bump.again": "Yeniden dene",
  "bump.desktop": "Çarpıştırma, her birinde Parley açık iki telefon arasında çalışır",
  "bump.noSound": "Bu tarayıcı ses yoluyla paylaşamıyor",
  "bump.micOff": "Parley’in çarpıştırabilmesi için mikrofona izin verin",
  "bump.save": "Kişiyi kaydet",
  "bump.notNow": "Şimdi değil",
  "bump.saved": "Kişilerinize kaydedildi",
  "username.title": "Kullanıcı adı",
  "username.changed": "Kullanıcı adınız artık {handle}",
  "username.wait": "Kullanıcı adınızı yakın zamanda değiştirdiniz. {date} tarihinde yeniden değiştirebilirsiniz.",
  "username.invalid": "3 ila 24 küçük harf, rakam, nokta ya da alt çizgi kullanın.",
  "username.rules": "3 ila 24 küçük harf, rakam, nokta ya da alt çizgi. Kullanıcı adınızı 14 günde bir değiştirebilirsiniz. Eski kullanıcı adınız herkesin alabileceği şekilde serbest kalır ve sizi tanıyanlar yenisini görür.",
  "username.change": "Kullanıcı adını değiştir",
  "phone.title": "Telefon numarası",
  "phone.placeholder": "İsteğe bağlı, örn. +90 500 000 00 00",
  "phone.hint": "Kişiler Parley’de arama yaptığında sizi numaranızla bulabilir. Numaranız arama sonuçlarında hiçbir zaman kimseye gösterilmez.",
  "phone.save": "Numarayı kaydet",
  "phone.saved": "Telefon numarası kaydedildi",
  "phone.removed": "Telefon numarası kaldırıldı",
  "password.title": "Parola",
  "password.mismatch": "Yeni parolalar eşleşmiyor.",
  "password.changed": "Parola değiştirildi. Diğer cihazların oturumu kapatıldı.",
  "password.current": "Mevcut parola",
  "password.newPlaceholder": "Yeni parola ({min} veya daha fazla karakter)",
  "password.new": "Yeni parola",
  "password.againPlaceholder": "Yeni parolayı yeniden yazın",
  "password.confirm": "Yeni parolayı onayla",
  "password.changing": "Değiştiriliyor…",
  "password.change": "Parolayı değiştir",
  "twoStep.title": "İki adımlı doğrulama",
  "passkeys.title": "Geçiş anahtarları",
  "passkeys.intro": "Parolanız yerine parmak izinizle, yüzünüzle ya da ekran kilidinizle oturum açın.",
  "passkeys.none": "Henüz geçiş anahtarı yok.",
  "passkeys.addedOn": "{date} tarihinde eklendi",
  "passkeys.lastUsed": "Son kullanım: {date}",
  "passkeys.neverUsed": "Henüz kullanılmadı",
  "passkeys.namePlaceholder": "Bu geçiş anahtarına bir ad verin",
  "passkeys.add": "Geçiş anahtarı ekle",
  "passkeys.remove": "Kaldır",
  "passkeys.removeTitle": "Bu geçiş anahtarı kaldırılsın mı?",
  "passkeys.removeText": "Artık bununla oturum açamayacaksınız.",
  "passkeys.removed": "Geçiş anahtarı kaldırıldı",
  "passkeys.added": "Geçiş anahtarı eklendi",
  "passkeys.unsupported": "Bu tarayıcı geçiş anahtarlarını kullanamıyor.",
  "passkeys.defaultName": "Geçiş anahtarı",
  "twoStep.turnedOn": "İki adımlı doğrulama açık",
  "twoStep.turnedOff": "İki adımlı doğrulama kapalı",
  "twoStep.checking": "Kontrol ediliyor…",
  "twoStep.onText": "Açık. Oturum açmak için kimlik doğrulayıcı uygulamanızdan bir kod gerekir.",
  "twoStep.yourPassword": "Parolanız",
  "twoStep.passwordLabel": "İki adımlı doğrulamayı kapatmak için parola",
  "twoStep.turnOff": "Kapat",
  "twoStep.turnOffButton": "İki adımlı doğrulamayı kapat",
  "twoStep.setupText": "Bu anahtarı bir kimlik doğrulayıcı uygulamasına ekleyin (Google Authenticator, 1Password, Authy), sonra uygulamanın gösterdiği altı haneli kodu yazın.",
  "twoStep.copyKey": "Kurulum anahtarını kopyala",
  "twoStep.keyCopied": "Kurulum anahtarı kopyalandı",
  "twoStep.codePlaceholder": "6 haneli kod",
  "twoStep.codeLabel": "Uygulamanızdaki kod",
  "twoStep.turnOn": "Aç",
  "twoStep.offText": "Kapalı. Yeni bir cihazdan oturum açarken ikinci bir adım ekleyin.",
  "twoStep.setUp": "Kur",
  "recovery.title": "Kurtarma kodu",
  "recovery.created": "Yeni kurtarma kodu oluşturuldu. Eski kod artık çalışmıyor.",
  "recovery.text": "Unutulmuş bir parolayı sıfırlamak için bu kodu kullanıcı adınızla birlikte kullanın. Yeni bir kod oluşturmak eskisinin çalışmasını durdurur.",
  "recovery.passwordLabel": "Yeni bir kurtarma kodu oluşturmak için parola",
  "recovery.createCode": "Yeni kod oluştur",
  "recovery.createNew": "Yeni bir kurtarma kodu oluştur",
  "recovery.sheetTitle": "Yeni kurtarma kodunuz",
  "recovery.sheetText": "Bunu yazıp güvenli bir yerde saklayın. Bir daha gösterilmeyecek.",
  "recovery.saved": "Kaydettim",
  "data.download": "Verilerimi indir",
  "data.downloadSub": "Sohbetlerinizin, aramalarınızın, durumlarınızın, ayarlarınızın ve medyanızın ZIP dosyası",
  "data.preparing": "İndirmeniz hazırlanıyor",
  "deleteAccount.row": "Hesabı sil",
  "deleteAccount.rowSub": "Profilinizi, başlattığınız sohbetleri ve verilerinizi kaldırır",
  "deleteAccount.title": "Hesabınız silinsin mi?",
  "deleteAccount.body": "Bu işlem geri alınamaz. Her gruptan ayrılırsınız, mesajlarınız sohbetlerden kaldırılır ve kişileriniz sizin yerinizde “Silinmiş hesap” görür.",
  "deleteAccount.name": "Silinmiş hesap",
  "deleteAccount.passwordLabel": "Hesabı silmek için parola",
  "deleteAccount.keep": "Hesabı tut",
  "deleteAccount.deleting": "Siliniyor…",
  "visibility.everyone": "Herkes",
  "visibility.contacts": "Kişilerim",
  "visibility.nobody": "Hiç kimse",
  "privacy.lastSeen": "Son çevrimiçi görülme",
  "privacy.lastSeenQuestion": "Son çevrimiçi olduğunuz zamanı kimler görebilir",
  "privacy.lastSeenNote": "Hiç kimseyi seçerseniz, başkalarının son görülme zamanlarını da göremezsiniz.",
  "privacy.photo": "Profil fotoğrafı",
  "privacy.photoQuestion": "Profil fotoğrafınızı kimler görebilir",
  "privacy.about": "Hakkında",
  "privacy.aboutQuestion": "Hakkında satırınızı kimler görebilir",
  "privacy.groups": "Gruplar",
  "privacy.groupsQuestion": "Sizi gruplara kimler ekleyebilir",
  "privacy.groupsNote": "Sizi ekleyemeyen kişiye bu bildirilir ve bunun yerine size katılmanız için bir bağlantı gönderebilir.",
  "privacy.calls": "Aramalar",
  "privacy.silenceCalls": "Bilinmeyen arayanları sessize al",
  "privacy.silenceCallsSub": "Kişileriniz olmayanların aramaları çalmaz. Aramalarda cevapsız olarak görünür.",
  "privacy.messages": "Mesajlar",
  "privacy.readReceipts": "Okundu bilgisi",
  "privacy.readReceiptsSub": "Bir mesajı okuduğunuzda mavi onay işaretleri",
  "privacy.typing": "Yazıyor göstergesi",
  "privacy.typingSub": "İnsanların ne zaman yazdığınızı görmesine izin verin",
  "privacy.blocked": "Engellenenler ({count})",
  "privacy.noneBlocked": "Engellenen kimse yok",
  "privacy.unknownPerson": "Bilinmeyen kişi",
  "privacy.unblocked": "Engel kaldırıldı",
  "devices.title": "Parley’i başka bir tarayıcıda kullanın",
  "devices.text": "Burada bir kod gösterin, diğer tarayıcıda tarayın ya da yazın, sonra izin verin. Yeni tarayıcıda parola gerekmez.",
  "devices.signedIn": "Oturum açık",
  "devices.thisDevice": "{device} · bu cihaz",
  "devices.activeNow": "Şu an etkin · {since} tarihinden beri",
  "devices.lastActive": "Son etkinlik {when} · {since} tarihinden beri",
  "devices.signOut": "{device} cihazının oturumunu kapat",
  "devices.signedOut": "Bu cihazın oturumu kapatıldı",
  "devices.othersTitle": "Diğer cihazların oturumu kapatılsın mı?",
  "devices.othersBody": "Bu cihaz dışında her yerde yeniden oturum açmanız gerekir.",
  "devices.othersAction": "Diğerlerinin oturumunu kapat",
  "devices.othersDone": "Diğer cihazların oturumu kapatıldı",
  "devices.signOutAll": "Diğer tüm cihazların oturumunu kapat",
  "devices.label": "{os} üzerinde {browser}",
  "devices.browser": "Tarayıcı",
  "devices.unknownOs": "Bilinmeyen cihaz",
  "timer.off": "Kapalı",
  "timer.offSub": "Mesajlar biri silene kadar kalır",
  "timer.24h": "24 saat",
  "timer.24hSub": "Mesajlar bir gün sonra kaybolur",
  "timer.7d": "7 gün",
  "timer.7dSub": "Mesajlar bir hafta sonra kaybolur",
  "timer.90d": "90 gün",
  "timer.90dSub": "Mesajlar üç ay sonra kaybolur",
  "chats.display": "Görünüm",
  "chats.enterSends": "Enter ile gönder",
  "chats.enterSendsSub": "Bilgisayarda: Enter gönderir, Shift+Enter yeni satır ekler",
  "chats.listOpensOn": "Sohbet listesi şurada açılır",
  "chats.newChats": "Yeni sohbetler",
  "chats.timer": "Varsayılan kaybolan mesajlar",
  "chats.timerOffSub": "Kapalı. Yeni sohbetler mesajlarını saklar",
  "chats.timerOn": "Yeni sohbetler {length} ile başlar",
  "chats.timerOff": "Yeni sohbetler mesajlarını saklar",
  "chats.timerNote": "Listenize yeni eklenen sohbetlerde geçerlidir. Her sohbet, kendi bilgi ekranından kendi zamanlayıcısını yine değiştirebilir.",
  "chats.archive": "Arşiv",
  "chats.keepArchived": "Sohbetleri arşivli tut",
  "chats.keepArchivedOn": "Yeni mesajlar onları arşivden çıkarmaz",
  "chats.keepArchivedOff": "Yeni mesajlar onları geri getirir",
  "chats.links": "Bağlantılar",
  "chats.linkPreviews": "Bağlantı önizlemeleri",
  "chats.linkPreviewsOn": "Sohbetlerdeki web bağlantıları için kartlar",
  "chats.linkPreviewsOff": "Kart yok, gönderdiğiniz bağlantılar için hiçbir şey alınmaz",
  "chats.voiceTranscripts": "Sesli mesaj metinleri",
  "chats.voiceTranscriptsOn": "Sesli mesajlar, onlarla birlikte gönderilen yazılı bir sürüme sahip olur.",
  "chats.voiceTranscriptsOff": "Sesli mesajlar yazılı bir sürüm olmadan gönderilir.",
  "chats.voiceTranscriptsNote": "Chrome ve Edge, yazıya dökmek için sesi kendi konuşma hizmetine gönderir; metin bu hizmetten gelir. Diğer tarayıcılar metin göndermez.",
  "chats.linkPreviewsNote": "Bir bağlantı gönderdiğinizde, Parley sunucusu kartını oluşturmak için sayfayı bir kez alır; site sizi değil sunucuyu görür. Bunu kapatırsanız, gönderdiğiniz bağlantılar için hiçbir şey alınmaz.",
  "chats.history": "Geçmiş",
  "chats.clearAll": "Tüm sohbetleri temizle",
  "chats.clearAllSub": "Her sohbeti boşaltır. Sohbetler listenizde kalır.",
  "chats.clearAllTitle": "Tüm sohbetler temizlensin mi?",
  "chats.clearAllBody": "Her mesaj sohbetlerinizden kaldırılır. Gruplar ve kişiler kalır.",
  "chats.clearAllAction": "Tümünü temizle",
  "chats.cleared": "Tüm sohbetler temizlendi",
  "locked.count_one": "{count} sohbet, PIN’inizle açılır",
  "locked.count_other": "{count} sohbet, PIN’inizle açılır",
  "locked.none": "Şu anda hiçbiri kilitli değil",
  "locked.start": "Başlamak için bir sohbeti bilgi ekranından kilitleyin",
  "locked.show": "Sohbet listesinde göster",
  "locked.showOn": "Sohbetler’in en üstünde bir satır",
  "locked.showOff": "Yalnızca buradan açın",
  "locked.showLabel": "Kilitli sohbetleri sohbet listesinde göster",
  "locked.changePin": "PIN’i değiştir",
  "locked.changePinSub": "Kilitli tüm sohbetleri açan PIN",
  "locked.turnOff": "Sohbet kilidini kapat",
  "locked.turnOffSub": "Her sohbetin kilidini açar ve PIN’i unutur",
  "locked.currentPin": "Mevcut PIN’inizi girin",
  "locked.currentPinHint": "Kilitli sohbetleri açmak için kullandığınız PIN.",
  "locked.newPin": "Yeni bir PIN seçin",
  "locked.newPinHint": "4 ila 6 rakam.",
  "locked.newPinAgain": "Yeni PIN’i yeniden yazın",
  "locked.pinChanged": "PIN değiştirildi",
  "locked.turnOffHint": "Kilitli her sohbet Sohbetler’e geri döner ve PIN unutulur.",
  "locked.turnedOff": "Sohbet kilidi kapalı. Kilitli sohbetler Sohbetler’e geri döndü.",
  "notify.desktopOn": "Masaüstü uyarıları açık",
  "notify.stayOff": "Uyarılar kapalı kalır",
  "notify.pushOn": "Bu tarayıcı için uyarılar açık",
  "notify.pushOff": "Bu tarayıcı için uyarılar kapalı",
  "notify.closedOn": "Bu tarayıcıda, Parley kapalıyken bile açık",
  "notify.closedOff": "Parley kapalıyken bu tarayıcıda mesajları ve aramaları alın",
  "notify.blocked": "Tarayıcınızın site ayarlarında engellenmiş",
  "notify.closedUnsupported": "Bu tarayıcı, Parley kapalıyken uyarı gösteremez",
  "notify.messages": "Mesajlar",
  "notify.messagesSub": "Birebir sohbetlerdeki yeni mesajlar",
  "notify.groups": "Gruplar",
  "notify.groupsSub": "Gruplardaki ve duyurulardaki yeni mesajlar",
  "notify.calls": "Aramalar",
  "notify.callsSub": "Gelen sesli ve görüntülü aramalar",
  "notify.previews": "Önizlemeleri göster",
  "notify.previewsSub": "Uyarıdaki mesaj metni",
  "notify.sounds": "Sesler",
  "notify.soundsSub": "Her uyarıyla bir ses",
  "notify.permGranted": "Parley başka bir sekmede açıkken açık",
  "notify.permUnsupported": "Bu tarayıcıda desteklenmiyor",
  "notify.permDefault": "Başka yerdeyken uyarıların görünmesine izin verin",
  "notify.desktop": "Masaüstü uyarıları",
  "notify.allow": "İzin ver",
  "notify.on": "Açık",
  "notify.off": "Kapalı",
  "notify.closed": "Parley kapalıyken uyarılar",
  "notify.sendFor": "Şunlar için uyarı gönder",
  "notify.tone": "Mesaj sesi",
  "notify.play": "{tone} sesini çal",
  "notify.toneOn": "Parley açıkken bir mesaj geldiğinde çalar; sohbet ekranda değilse ya da sessize alınmamışsa.",
  "notify.toneOff": "Sesler kapalı, bu yüzden mesajlar sessizce gelir. Bu sesi duymak için yukarıdan Sesler’i açın.",
  "notify.footer": "Masaüstü uyarıları, Parley açıkken arka plandaki bir sekmede görünür. Parley kapalıyken uyarılar tarayıcı bazında ayarlanır. iPhone ve iPad’de önce Parley’i Ana Ekran’a ekleyin, sonra oradan açın.",
  "tone.glass": "Cam",
  "tone.glassHint": "İki parlak vuruş",
  "tone.pop": "Pop",
  "tone.popHint": "Hızlı yükselen bir ses",
  "tone.chime": "Zil",
  "tone.chimeHint": "Üç yükselen nota",
  "tone.drop": "Damla",
  "tone.dropHint": "Düşen bir su damlası",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Hesabınız için saklanıyor",
  "storage.chats": "Sohbetler",
  "storage.texts": "Metin mesajları",
  "storage.media": "Fotoğraflar, sesli notlar ve çıkartmalar",
  "storage.documents": "Belgeler",
  "storage.none": "Yok",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Durumlar",
  "storage.statusesValue": "{mine} sizin · {others} başkalarından",
  "storage.calls": "Arama günlüğü kayıtları",
  "storage.note": "Sohbetleriniz Parley sunucusunda durur, bu yüzden oturum açtığınız her cihazda görünür. Durumlar 24 saat sonra kaybolur. Kaybolan mesajlar her sohbetin ayarını izler.",
  "storage.zipNote": "ZIP, hesabınızdaki her şeyi içeren bir JSON dosyasını ve görebildiğiniz fotoğrafları, videoları, sesli notları ve belgeleri içerir. Her şeyi kaldırmak için Hesap bölümünden hesabınızı silin.",
  "a11y.motion": "Hareket ve kontrast",
  "a11y.reduceMotion": "Hareketi azalt",
  "a11y.reduceMotionSub": "Animasyonların çoğunu kapatır",
  "a11y.highContrast": "Yüksek kontrast",
  "a11y.highContrastSub": "Daha belirgin kenarlıklar ve metin",
  "a11y.textSize": "Yazı boyutu",
  "a11y.sizeDefault": "Varsayılan",
  "a11y.sizeLarger": "Büyük",
  "a11y.sizeLargest": "En büyük",
  "a11y.textNote": "Yazı, uygulama genelinde büyür.",
  "help.shortcutsSub": "Arama, yeni sohbet, arşiv, gönderme",
  "help.questions": "Sık sorulan sorular",
  "help.q1": "Birini nasıl bulurum?",
  "help.a1": "Sohbetler’deki yazma düğmesine dokunun, ardından adla, kullanıcı adıyla ya da telefon numarasıyla arama yapın. Yalnızca Parley hesabı olan kişiler görünür.",
  "help.q2": "Nasıl grup başlatırım?",
  "help.a2": "Yazma düğmesine dokunun, Yeni grup’u seçin, kişileri seçin, sonra gruba bir ad verin.",
  "help.q3": "Topluluklar nedir?",
  "help.a3": "Bir topluluk, yalnızca yöneticilerinin paylaşım yaptığı bir duyuru kanalı ve üyelerinin başlattığı grupları barındırır. Topluluklar bölümünden katılın.",
  "help.q4": "Planlanmış aramalar nasıl çalışır?",
  "help.q5": "Grup aramaları nasıl çalışır?",
  "help.q6": "Bir sohbeti nasıl gizlerim?",
  "help.a6": "Bilgi ekranını açın ve Sohbet kilidi’ni açın. Sohbet, Sohbetler’in üstündeki Kilitli sohbetler’e taşınır ve PIN’inizle açılır.",
  "help.version": "Parley {version}",
  "home.pick": "Ayarlarını görmek ve değiştirmek için bir bölüm seçin.",
  "chats.theme": "Sohbet teması",
  "wallpaper.plain": "Düz",
  "wallpaper.photo": "Sizin fotoğrafınız",
  "wallpaper.upload": "Fotoğraf yükle",
  "wallpaper.change": "Fotoğrafı değiştir",
  "wallpaper.uploading": "Fotoğraf yükleniyor…",
  "wallpaper.photoSet": "Fotoğraf sohbet teması olarak ayarlandı",
  "wallpaper.photoRemoved": "Fotoğraf kaldırıldı",
  "wallpaper.remove": "Fotoğrafı kaldır",
  "privacy.seen": "Başkaları neyi görür",
  "privacy.seenNote": "Kişilerim, sohbet ettiğiniz ya da aradığınız kişilerdir. Sizi engelleyen kişiler bunların hiçbirini görmez.",
  "privacy.everyoneSub": "Parley’deki herkes",
  "privacy.contactsSub": "Sohbet ettiğiniz ya da aradığınız kişiler",
  "privacy.hiddenSub": "Herkesten gizli",
  "privacy.noAddSub": "Sizi kimse ekleyemez",
  "privacy.photoNote": "Fotoğrafınızı göremeyen kişiler baş harflerinizi görür.",
  "privacy.blockedTitle": "Engellenenler",
  "privacy.blockedNote": "Engellenen kişiler sizi mesajlayamaz ya da arayamaz; son görülmenizi, fotoğrafınızı ya da hakkında bilginizi göremez.",
  "privacy.howToBlock": "Birini engellemek için bilgi ekranını açın.",
  "privacy.unblock": "Engeli kaldır",
  "privacy.unblockName": "{name} kişisinin engelini kaldır",
  "notify.style": "Uyarı stili",
  "notify.reactions": "Tepkiler",
  "notify.reactionsSub": "Biri mesajınıza tepki verdiğinde",
  "chats.callLog": "Arama geçmişi",
  "chats.callLogNote": "Bundan eski arama kayıtları, kaybolan mesajlar gibi silinir. Cevapsız bir arama, mesajları kaybolana kadar sohbette görünmeye devam eder.",
  "chats.callLogOff": "Arama geçmişi silinene kadar saklanır",
  "chats.callLogOn": "Arama kayıtları {length} sonra silinir",
  "chats.fullQuality": "Fotoğrafları tam kalitede gönder",
  "chats.fullQualitySub": "Fotoğraflar boyutunu ve ayrıntısını korur",
  "appLock.title": "Uygulama kilidi",
  "appLock.note": "Bu cihazda Parley’i açmak için PIN ister. Telefonunuzun kilidi değildir. Yalnızca bu cihazda saklanır ve ekranı kilitler; sohbetler olduğu gibi kalır.",
  "appLock.onSub": "Açık. Parley, bir süre uzakta kaldıktan sonra PIN’ini sorar",
  "appLock.offSub": "Kapalı. Parley PIN olmadan açılır",
  "appLock.setTitle": "Uygulama kilidini aç",
  "appLock.turnOn": "Aç",
  "appLock.on": "Uygulama kilidi açık",
  "appLock.off": "Uygulama kilidi kapalı",
  "appLock.change": "PIN’i değiştir",
  "appLock.changeSub": "Yeni bir uygulama kilidi PIN’i seçin",
  "appLock.changed": "Uygulama kilidi PIN’i değiştirildi",
  "appLock.turnOff": "Uygulama kilidini kapat",
  "appLock.offHint": "Kapatmak için uygulama kilidi PIN’ini girin",
  "appLock.after": "Şu süre sonra kilitle",
  "appLock.now": "Hemen",
  "appLock.oneMinute": "1 dakika uzakta",
  "appLock.fiveMinutes": "5 dakika uzakta",
  "appLock.newPin": "Yeni PIN",
  "appLock.newPinHint": "4 ila 6 rakam",
  "appLock.again": "Yeniden girin",
  "appLock.currentPin": "Mevcut PIN",
  "appLock.currentPinHint": "Şu an kullandığınız PIN",
  "appLock.enter": "PIN’inizi girin",
  "appLock.lockedHint": "4 ila 6 rakam",
  "appLock.lockedTitle": "Parley kilitli",
  "appLock.lockedSub": "Açmak için uygulama kilidi PIN’ini girin",
  "appLock.unlock": "Kilidi aç",
  "clockOff": "Cihazınızın saati {minutes} dakika yanlış, bu yüzden gönderdiğiniz mesajlardaki saatler yanlış olabilir. Cihaz ayarlarından otomatik tarih ve saati açın.",
  "home.invite": "Bir arkadaşını davet et",
  "home.inviteSub": "Birine Parley bağlantısını gönder",
  "home.inviteText": "Parley’de bana katıl",
  "help.feedbackSub": "Ekibe neyin işe yarayıp neyin yaramadığını anlat",
  "help.privacy": "Gizlilik politikası",
  "help.privacySub": "Parley verilerini nasıl kullanır",
  "storage.sent": "Gönderilen",
  "storage.received": "Alınan",
  "storage.mediaSent": "Gönderilen fotoğraflar, videolar, sesli notlar ve dosyalar",
  "storage.mediaReceived": "Alınan fotoğraflar, videolar, sesli notlar ve dosyalar",
  "storage.lessData": "Aramalarda daha az veri kullan",
  "storage.lessDataOn": "Daha düşük kalite, daha az veri",
  "storage.lessDataOff": "Tam kalite",
  "storage.lessDataNote": "Aramaların görüntü ve ses kalitesini düşürerek daha az mobil veri harcamasını sağlar. Bir sonraki aramadan itibaren geçerli olur.",
  "storage.usage": "Ağ kullanımı",
  "storage.usageNote": "{date} tarihinden beri bu tarayıcının gönderdiği ve aldığı veriler. Aramalar sayılmaz: sesleri ve görüntüleri cihazlar arasında doğrudan gider.",
  "storage.resetUsage": "Sayaçları sıfırla",
  "privacy.protectIp": "Aramalarda IP adresini koru",
  "privacy.protectIpSub": "Aramalarınız Parley’nin aktarma sunucusu üzerinden geçer, böylece aradığınız kişiler IP adresinizi göremez. Arama kalitesi biraz düşebilir.",
  "privacy.cameraEffects": "Kamera efektlerine izin ver",
  "privacy.cameraEffectsSub": "Görüntülü aramalarda kameranız için filtreler ve arka planlar. Kapalıyken efekt düğmesi gizlenir.",
  "privacy.callFiltering": "Bilinmeyen kişilerden gelen aramalar",
  "privacy.callFilteringNote": "Bilinmeyen kişiler, kişilerinizde olmayan kişilerdir. Kişilerinizden gelen aramalar her zaman çalar.",
  "privacy.filterNever": "Her zamanki gibi çalsın",
  "privacy.filterNeverSub": "Sizi arayabilen herkesin araması çalar.",
  "privacy.filterAsk": "Neden aradıklarını sor",
  "privacy.filterAskSub": "Kim olduklarını ve neden aradıklarını söylemeleri istenir. Telefon çaldığında sözlerini görür ve yanıtlayıp yanıtlamayacağınıza karar verirsiniz.",
  "help.setupSub": "Adınız ve fotoğrafınız, getirilecek sohbetler ve bildirimler",
  "help.a4": "Aramalar’ı açıp Planla’ya dokunun ya da birinin bilgi ekranında Planla’ya dokunun. Kimi, hangi günü ve saati seçin. Parley size beş dakika önce hatırlatır ve arama, Yaklaşan bölümündeki kartından başlar.",
  "help.a5": "Bir grupta arama düğmesine dokunun. Sesli veya görüntülü arama gruptaki müsait herkesi çaldırır; sesli sohbet kimseyi çaldırmaz, diğerleri istediklerinde katılır. Gruptaki herkes devam eden bir aramaya sohbetin üstündeki banttan katılabilir. En fazla 16 kişi.",
  "locked.note": "Sohbet kilidi sohbetleri ekranlarınızda gözden uzak tutar ve bildirimlerinde ad ya da metin görünmez. Kilitli sohbetler de diğer tüm sohbetler gibi uçtan uca şifrelidir; PIN yalnızca onları bu cihazda gizler.",
  "qr.open": "QR kodu",
  "qr.title": "QR kodu",
  "qr.mine": "Kodum",
  "qr.scan": "Kodu tara",
  "qr.contact": "Parley kişisi",
  "qr.codeLabel": "Parley’de {name} kişisine mesaj göndermek için QR kodu",
  "qr.private": "QR kodunuz size özeldir. Paylaştığınız herkes size mesaj göndermek için onu tarayabilir; size yalnızca kişileriniz mesaj gönderebiliyor olsa bile.",
  "qr.copyLink": "Bağlantıyı kopyala",
  "qr.copied": "Bağlantı kopyalandı",
  "qr.shareText": "Parley’de {name} kişisine mesaj gönder",
  "qr.reset": "QR kodunu sıfırla",
  "qr.resetTitle": "QR kodunuz sıfırlansın mı?",
  "qr.resetBody": "Mevcut QR kodunuz ve bağlantınız çalışmayı durduracak. Bunlara sahip olan herkesin yeni kodunuza ihtiyacı olacak.",
  "qr.resetAction": "Sıfırla",
  "qr.resetDone": "QR kodu sıfırlandı",
  "qr.pointCamera": "Kamerayı bir Parley QR koduna doğrultun",
  "qr.scanHint": "Kim olduğunu görmek ve mesaj göndermek için birinin Parley QR kodunu tarayın.",
  "qr.fromPhoto": "Fotoğraftan tara",
  "qr.scanAgain": "Tekrar tara",
  "qr.reading": "Fotoğraf okunuyor…",
  "section.manageStorage": "Manage storage", // en
  "home.storageMediaSub": "Storage on this device, network usage, auto-download", // en
  "chats.fullQualityHdNote": "Off, photos are made smaller before they go: standard or HD, as Your data → Media upload quality says. On, they go up as they were taken, which takes more data. Documents always go up as they are.", // en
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
  "autoDownload.note": "Your own media always shows. Media that waits shows a small blurred picture and its size; tap it to download. Most computers don’t tell the browser which network they’re on, so Parley counts them as Wi-Fi, and no browser can tell when a phone is roaming.", // en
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
  "manage.honest": "Your chats and their files stay on Parley’s server, sealed so only the people in each chat can open them. Deleting here frees space on this device only: a file downloads again when you open it.", // en
  "manage.review": "Review and delete items", // en
  "manage.large": "Larger than 5 MB", // en
  "manage.chats": "Chats", // en
  "manage.statuses": "Status updates", // en
  "manage.other": "Other media", // en
  "manage.otherSub": "From chats this browser hasn’t opened lately", // en
  "manage.count_one": "{count} file · {size}", // en
  "manage.count_other": "{count} files · {size}", // en
  "manage.emptyTitle": "Nothing kept here yet", // en
  "manage.emptyText": "Photos, videos, voice messages and documents you open are kept on this device, so they never download twice.", // en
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
  "storage.powerNote": "Stickers and GIFs show a still picture, video messages don’t play by themselves, most motion stops and surfaces are drawn solid instead of blurred, so Parley uses less battery.", // en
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
};
