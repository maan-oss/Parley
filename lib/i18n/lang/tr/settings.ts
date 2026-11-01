import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const tr: Translation<typeof en> = {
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
  "privacy.messagesQuestion": "Size kimler mesaj gönderebilir",
  "privacy.messagesNote": "Size mesaj gönderemeyen biri, sohbet başlatmaya çalıştığında bunu öğrenir.",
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
  "section.chatBackup": "Sohbet yedeği",
  "chatBackup.row": "Sohbet yedeği",
  "chatBackup.rowOff": "Kapalı",
  "chatBackup.rowLast": "Son yedekleme: {when}",
  "chatBackup.rowNone": "Açık, ilk yedekleme henüz tamamlanmadı",
  "chatBackup.offTitle": "Sohbetlerinizi yedekleyin",
  "chatBackup.offBody": "Telefonunuzu kaybeder veya değiştirirseniz başka bir cihaza gerek kalmadan mesajlarınızı geri alın. Yedeği yalnızca kurtarma anahtarınız veya geçiş anahtarınız açabilir. Parley açamaz.",
  "chatBackup.turnOn": "Yedeklemeyi aç",
  "chatBackup.onTitle": "Sohbetleriniz yedeklendi",
  "chatBackup.noneYetTitle": "Yedekleme açık",
  "chatBackup.noneYet": "İlk yedekleme henüz tamamlanmadı.",
  "chatBackup.lastBackup": "Son yedekleme",
  "chatBackup.size": "Boyut",
  "chatBackup.when": "{day}, {time}",
  "chatBackup.madeHere": "Bu cihazda oluşturuldu",
  "chatBackup.madeOn": "Oluşturulduğu cihaz: {device}",
  "chatBackup.otherDevice": "Yedeklerinizi {device} oluşturuyor. Yedekleri bundan sonra bu cihazda oluşturmak için şimdi yedekleyin.",
  "chatBackup.deviceGone": "Yedeklerinizi oluşturan cihazda oturum kapatıldı. Bu cihazdan devam etmek için şimdi yedekleyin.",
  "chatBackup.olderOnServer": "Parley’in sunucusunda, bu cihazın oluşturduğu son yedekten daha eski bir yedek görünüyor; bu yüzden şimdi yeni bir yedek gerekiyor.",
  "chatBackup.backUpNow": "Şimdi yedekle",
  "chatBackup.preparing": "Mesajlarınız şifreleniyor…",
  "chatBackup.backingUp": "Yedekleniyor… {percent}",
  "chatBackup.sent": "{size} gönderildi, uçtan uca şifreli",
  "chatBackup.finishing": "Tamamlanıyor…",
  "chatBackup.doneToast": "Sohbetleriniz yedeklendi.",
  "chatBackup.settings": "Yedekleme",
  "chatBackup.frequency": "Otomatik yedekle",
  "chatBackup.daily": "Günlük",
  "chatBackup.dailySub": "Parley açıkken günde bir kez",
  "chatBackup.weekly": "Haftalık",
  "chatBackup.weeklySub": "Parley açıkken haftada bir kez",
  "chatBackup.monthly": "Aylık",
  "chatBackup.monthlySub": "Parley açıkken ayda bir kez",
  "chatBackup.off": "Kapalı",
  "chatBackup.offSub": "Yalnızca Şimdi yedekle’ye dokunduğunuzda",
  "chatBackup.videos": "Videoları dahil et",
  "chatBackup.videosOn": "Videolar yeni telefonda oynatılabilir",
  "chatBackup.videosOff": "Videolar yeni telefonda kilitli kalır",
  "chatBackup.wifi": "Yalnızca Wi-Fi ile yedekle",
  "chatBackup.wifiOn": "Otomatik yedeklemeler Wi-Fi’yi bekler",
  "chatBackup.wifiOff": "Otomatik yedeklemeler mobil veriyi de kullanır",
  "chatBackup.settingsNote": "Yedek, mesajlarınızın metnini ve fotoğraflarınızın, videolarınızın ve belgelerinizin anahtarlarını içerir. Dosyaların kendisi şifreli olarak Parley’in sunucusunda kalır, bu yüzden yedek küçük olur.",
  "chatBackup.protection": "Uçtan uca şifreleme",
  "chatBackup.byKey": "Kurtarma anahtarıyla korunuyor",
  "chatBackup.byKeySub": "64 haneli anahtarınızla açılır",
  "chatBackup.byPasskey": "Geçiş anahtarıyla korunuyor",
  "chatBackup.byPasskeySub": "Parmak iziniz, yüzünüz veya ekran kilidinizle açılır",
  "chatBackup.protectionNote": "Parley yedeğinizi açamaz veya anahtarını sıfırlayamaz. Kurtarma anahtarınız veya geçiş anahtarınız olmadan yedek geri yüklenemez.",
  "chatBackup.changeTitle": "Korumayı değiştir",
  "chatBackup.changeKey": "Kurtarma anahtarını değiştir",
  "chatBackup.changeKeySub": "Yeni bir anahtar alın. Eskisi çalışmayı bırakır.",
  "chatBackup.usePasskey": "Bunun yerine geçiş anahtarı kullan",
  "chatBackup.usePasskeySub": "Parmak iziniz, yüzünüz veya ekran kilidinizle açın",
  "chatBackup.useKey": "Bunun yerine kurtarma anahtarı kullan",
  "chatBackup.useKeySub": "Her telefonda çalışan 64 haneli bir anahtar",
  "chatBackup.changeNote": "Yedeğiniz hemen yeniden şifrelenir. Bu tamamlandığında eski koruma çalışmayı bırakır.",
  "chatBackup.restoreRow": "Yedekten geri yükle",
  "chatBackup.restoreRowSub": "Yedeğinizdeki mesajları bu cihaza geri getirin",
  "chatBackup.fileGroup": "Yedek dosyası",
  "chatBackup.fileRow": "Yedek dosyası",
  "chatBackup.turnOff": "Yedeklemeyi kapat",
  "chatBackup.turnOffSub": "Yedeğinizi Parley’in sunucusundan siler",
  "chatBackup.turnOffTitle": "Sohbet yedeklemesi kapatılsın mı?",
  "chatBackup.turnOffBody": "Yedeğiniz şimdi Parley’in sunucusundan silinir. Cihazlarınızdaki mesajlar kalır.",
  "chatBackup.turnOffAction": "Kapat",
  "chatBackup.turnedOff": "Sohbet yedeklemesi kapatıldı. Yedeğiniz silindi.",
  "chatBackup.protectTitle": "Yedeğinizi koruyun",
  "chatBackup.protectBody": "Yedeğinizi neyin açacağını seçin. Parley onu açamaz ve sizin için sıfırlayamaz.",
  "chatBackup.passkeyOption": "Geçiş anahtarı",
  "chatBackup.passkeyOptionSub": "Parmak iziniz, yüzünüz veya ekran kilidiniz. Geçiş anahtarlarınız yeni telefona sizinle taşınıyorsa en iyisi budur.",
  "chatBackup.passkeyNo": "Bu tarayıcı yedeği geçiş anahtarıyla kilitleyemiyor.",
  "chatBackup.keyOption": "64 haneli kurtarma anahtarı",
  "chatBackup.keyOptionSub": "Bir yere yazın veya bir parola yöneticisinde saklayın. Her telefonda çalışır.",
  "chatBackup.recommended": "Önerilen",
  "chatBackup.continue": "Devam",
  "chatBackup.keyTitle": "Kurtarma anahtarınız",
  "chatBackup.keyBody": "Bir yere yazın veya bu telefondan uzakta güvenli bir yerde saklayın. Sohbetlerinizi geri yüklemek için gerekecek ve Parley onu bir daha gösteremez.",
  "chatBackup.keyAria": "Kurtarma anahtarı, 4 haneli 16 grup",
  "chatBackup.copy": "Kopyala",
  "chatBackup.copied": "Anahtar kopyalandı. Güvenli bir yere yapıştırın.",
  "chatBackup.download": "Dosya olarak kaydet",
  "chatBackup.saved": "Kaydettim",
  "chatBackup.group": "Grup {n}",
  "chatBackup.groupDigits": "Grup {n}: {digits}",
  "chatBackup.confirmTitle": "Anahtarınızı doğrulayın",
  "chatBackup.confirmBody": "Anahtarın sizde olduğundan emin olmak için kurtarma anahtarınızın {a}. ve {b}. gruplarını yazın.",
  "chatBackup.confirmWrong": "Bu, anahtarınızla eşleşmiyor. Bu iki grubu kontrol edip yeniden deneyin.",
  "chatBackup.showAgain": "Anahtarı göster",
  "chatBackup.confirm": "Yedeklemeyi aç",
  "chatBackup.confirmChange": "Yeni anahtarı kullan",
  "chatBackup.passkeyWaiting": "Yedeği kilitlemek için geçiş anahtarınızı kullanın…",
  "chatBackup.passkeyName": "Sohbet yedeği",
  "chatBackup.keyFileTitle": "Parley sohbet yedeği: @{handle} için kurtarma anahtarı",
  "chatBackup.keyFileNote": "Bunu telefonunuzdan uzakta güvenli bir yerde saklayın. Sohbet yedeğinizi açar ve Parley onu sıfırlayamaz.",
  "chatBackup.restoreTitle": "Sohbetlerinizi geri yükleyin",
  "chatBackup.restoreFrom": "Yedek tarihi: {when}",
  "chatBackup.restoreSize": "{size}, oluşturulduğu cihaz: {device}",
  "chatBackup.restoreBody": "Yedeklemeyi açarken kaydettiğiniz kurtarma anahtarını girin.",
  "chatBackup.restorePasskeyBody": "Bu yedek bir geçiş anahtarıyla kilitli. Sohbetlerinizi geri yüklemek için onu kullanın.",
  "chatBackup.keyLabel": "Kurtarma anahtarı",
  "chatBackup.keyPlaceholder": "64 hane",
  "chatBackup.keyCount": "{count}/64 hane",
  "chatBackup.restore": "Geri yükle",
  "chatBackup.restorePasskey": "Geçiş anahtarıyla geri yükle",
  "chatBackup.notNow": "Şimdi değil",
  "chatBackup.checking": "Anahtarınız kontrol ediliyor…",
  "chatBackup.downloading": "{got}/{total}",
  "chatBackup.restoring": "Geri yükleniyor… {percent}",
  "chatBackup.restoredTitle": "Sohbetler geri yüklendi",
  "chatBackup.restored_one": "Yedeğinizden {count} mesaj geri geldi.",
  "chatBackup.restored_other": "Yedeğinizden {count} mesaj geri geldi.",
  "chatBackup.restoredNone": "Yedeğinizdeki her şey zaten bu cihazdaydı.",
  "chatBackup.restoredNote": "{when} sonrasında gelen bir mesaj, siz Yeniden iste’ye dokunup gönderenin telefonu onu tekrar gönderene kadar “Bu mesaj bekleniyor” olarak görünür.",
  "chatBackup.close": "Tamam",
  "chatBackup.unlockTitle": "Bu cihazdan yedekleyin",
  "chatBackup.unlockBody": "Bu cihazın yedeklerinizi oluşturabilmesi için kurtarma anahtarınızı bir kez girin.",
  "chatBackup.unlockPasskeyBody": "Bu cihazın yedeklerinizi oluşturabilmesi için geçiş anahtarınızı bir kez kullanın.",
  "chatBackup.unlock": "Devam",
  "chatBackup.unlockPasskey": "Geçiş anahtarını kullan",
  "chatBackup.offerOther": "Bu cihazı oturum açık olan bir telefon veya bilgisayardan da onaylayabilirsiniz.",
  "back": "Ayarlara dön",
  "title": "Ayarlar",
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
  "home.accountSub": "Profil, kullanıcı adı, parola",
  "home.privacySub": "Son görülme, okundu bilgisi",
  "home.devicesSub": "Oturum açtığınız yerler",
  "home.chatsSub": "Yedekleme, geçmiş, fotoğraf kalitesi",
  "home.notificationsSub": "Mesajlar, gruplar ve aramalar",
  "home.accessibilitySub": "Tema, metin boyutu, dil",
  "home.helpSub": "Sorular, hata bildirimi, gizlilik",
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
  "bump.open": "Çarpıştırarak paylaş",
  "bump.title": "Çarpıştırarak paylaş",
  "bump.listenTitle": "Telefonları birbirine dokundurun",
  "bump.timeout": "Yeterince yakına gelen telefon olmadı",
  "bump.again": "Yeniden dene",
  "bump.noSound": "Bu tarayıcı ses yoluyla paylaşamıyor",
  "bump.micOff": "Parley’in çarpıştırabilmesi için mikrofona izin verin",
  "bump.save": "Kişiyi kaydet",
  "bump.notNow": "Şimdi değil",
  "bump.saved": "Kişilerinize kaydedildi",
  "username.title": "Kullanıcı adı",
  "username.changed": "Kullanıcı adınız artık {handle}",
  "username.wait": "Kullanıcı adınızı yakın zamanda değiştirdiniz. {date} tarihinde yeniden değiştirebilirsiniz.",
  "username.invalid": "3 ila 24 küçük harf, rakam, nokta ya da alt çizgi kullanın.",
  "username.rules": "3 ila 24 küçük harf, rakam, nokta ya da alt çizgi. Kullanıcı adınızı 14 günde bir değiştirebilirsiniz.",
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
  "twoStep.setupText": "Bu anahtarı bir kimlik doğrulama uygulamasına ekleyin, ardından uygulamanın gösterdiği altı haneli kodu girin.",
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
  "privacy.lastSeenNote": "Kimse’yi seçerseniz başkalarının son görülme zamanını da göremezsiniz.",
  "privacy.photo": "Profil fotoğrafı",
  "privacy.photoQuestion": "Profil fotoğrafınızı kimler görebilir",
  "privacy.about": "Hakkında",
  "privacy.aboutQuestion": "Hakkında satırınızı kimler görebilir",
  "privacy.groups": "Gruplar",
  "privacy.groupsQuestion": "Sizi gruplara kimler ekleyebilir",
  "privacy.groupsNote": "Sizi ekleyemeyen biri, bunun yerine size katılma bağlantısı gönderebilir.",
  "privacy.calls": "Aramalar",
  "privacy.callFiltering": "Bilinmeyen kişilerden gelen aramalar",
  "privacy.callFilteringNote": "Kişilerinizden gelen aramalar her zaman çalar.",
  "privacy.filterNever": "Her zamanki gibi çalsın",
  "privacy.filterNeverSub": "Sizi arayabilen herkesin araması çalar.",
  "privacy.filterAsk": "Neden aradıklarını sor",
  "privacy.filterAskSub": "Telefon çalmadan önce kim olduklarını ve neden aradıklarını söylerler.",
  "privacy.silenceCalls": "Bilinmeyen arayanları sessize al",
  "privacy.silenceCallsSub": "Bu aramalar çalmaz ve cevapsız arama olarak görünür.",
  "privacy.protectIp": "Aramalarda IP adresini koru",
  "privacy.protectIpSub": "Aramalar Parley’in aktarma sunucusundan geçer, böylece IP adresiniz gizli kalır.",
  "privacy.cameraEffects": "Kamera efektlerine izin ver",
  "privacy.cameraEffectsSub": "Görüntülü aramalarda filtreler ve arka planlar.",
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
  "chats.timerNote": "Her sohbet kendi zamanlayıcısını bilgi ekranından değiştirebilir.",
  "chats.archive": "Arşiv",
  "chats.keepArchived": "Sohbetleri arşivli tut",
  "chats.keepArchivedOn": "Yeni mesajlar onları arşivden çıkarmaz",
  "chats.keepArchivedOff": "Yeni mesajlar onları geri getirir",
  "chats.showUpdates": "Güncellemeleri göster",
  "chats.showUpdatesOn": "Güncellemeler sohbet listenizde görünür",
  "chats.showUpdatesOff": "Güncellemeler sohbet listenizde gizli",
  "chats.links": "Bağlantılar",
  "chats.linkPreviews": "Bağlantı önizlemeleri",
  "chats.linkPreviewsOn": "Sohbetlerdeki web bağlantıları için kartlar",
  "chats.linkPreviewsOff": "Kart yok, gönderdiğiniz bağlantılar için hiçbir şey alınmaz",
  "chats.voiceTranscripts": "Sesli mesaj metinleri",
  "chats.voiceTranscriptsOn": "Sesli mesajlar, onlarla birlikte gönderilen yazılı bir sürüme sahip olur.",
  "chats.voiceTranscriptsOff": "Sesli mesajlar yazılı bir sürüm olmadan gönderilir.",
  "chats.voiceTranscriptsNote": "Chrome ve Edge sesi kendi konuşma hizmetlerine gönderir. Diğer tarayıcılar metin oluşturmaz.",
  "chats.linkPreviewsNote": "Parley’in sunucusu, kartını oluşturmak için her bağlantıyı bir kez açar.",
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
  "locked.note": "Sohbet kilidi sohbetleri ekranlarınızda gözden uzak tutar ve bildirimlerinde ad ya da metin görünmez. Kilitli sohbetler de diğer tüm sohbetler gibi uçtan uca şifrelidir; PIN yalnızca onları bu cihazda gizler.",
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
  "notify.testAlert": "Test bildirimi gönder",
  "notify.testAlertSub": "Cihazlarınızın her birine bir tane gönderilir",
  "notify.testAlertOff": "Önce yukarıdaki bildirimleri açın",
  "notify.testAlertSend": "Gönder",
  "notify.testSent": "Test bildirimi gönderildi. Birkaç saniye içinde ulaşması gerekir.",
  "notify.testNone": "Henüz bildirim için ayarlanmış bir cihaz yok.",
  "notify.testBody": "Bildirimler bu cihazda çalışıyor.",
  "notify.blocked": "Tarayıcınızın site ayarlarında engellenmiş",
  "notify.closedUnsupported": "Bu tarayıcı, Parley kapalıyken uyarı gösteremez",
  "notify.messages": "Mesajlar",
  "notify.messagesSub": "Birebir sohbetlerdeki yeni mesajlar",
  "notify.groups": "Gruplar",
  "notify.groupsSub": "Gruplardaki ve duyurulardaki yeni mesajlar",
  "notify.calls": "Aramalar",
  "notify.callsSub": "Gelen sesli ve görüntülü aramalar",
  "clockOff": "Cihazınızın saati {minutes} dakika yanlış, bu yüzden gönderdiğiniz mesajlardaki saatler yanlış olabilir. Cihaz ayarlarından otomatik tarih ve saati açın.",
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
  "appLock.biometric": "Parmak izi veya yüzle kilidi aç",
  "appLock.useBiometric": "Parmak izi veya yüz kullan",
  "appLock.biometricReason": "Parley’in kilidini aç",
  "import.media.clear": "Medyayı temizle",
  "import.media.clearTitle": "Medya tüm cihazlarınızdan silinsin mi?",
  "import.media.clearText": "Bu sohbetteki fotoğraflar, videolar ve dosyalar tüm cihazlarınızdan kaldırılır. Mesajlar kalır.",
  "import.media.clearConfirm": "Medyayı temizle",
  "import.media.cleared": "Medya silindi",
  "chats.callLog": "Arama geçmişi",
  "chats.fullQuality": "Fotoğrafları tam kalitede gönder",
  "chats.fullQualitySub": "Fotoğraflar boyutunu ve ayrıntısını korur",
  "chats.callLogOff": "Arama geçmişi silinene kadar saklanır",
  "chats.callLogOn": "Arama kayıtları {length} sonra silinir",
  "chats.callLogNote": "Daha eski aramalar otomatik olarak silinir.",
  "notify.reactions": "Tepkiler",
  "notify.reactionsSub": "Biri mesajınıza tepki verdiğinde",
  "notify.previews": "Önizlemeleri göster",
  "notify.previewsSub": "Yeni mesajların metnini bildirimde göster",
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
  "tone.silent": "Sessiz",
  "tone.silentHint": "Ses yok",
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
  "storage.note": "Sohbetler Parley’in sunucusunda durur, bu yüzden oturum açtığınız her cihazda görünür.",
  "storage.sent": "Gönderilen",
  "storage.received": "Alınan",
  "storage.mediaSent": "Gönderilen fotoğraflar, videolar, sesli notlar ve dosyalar",
  "storage.mediaReceived": "Alınan fotoğraflar, videolar, sesli notlar ve dosyalar",
  "storage.lessData": "Aramalarda daha az veri kullan",
  "storage.lessDataOn": "Daha düşük kalite, daha az veri",
  "storage.lessDataOff": "Tam kalite",
  "storage.lessDataNote": "Aramaların daha az mobil veri kullanması için arama kalitesini düşürür.",
  "storage.usage": "Ağ kullanımı",
  "storage.usageNote": "{date} tarihinden beri sayılıyor. Aramalar dahil değildir.",
  "storage.resetUsage": "İstatistikleri sıfırla",
  "storage.power": "Güç tasarrufu",
  "storage.powerOff": "Kapalı",
  "storage.powerOn": "On",
  "storage.powerAuto": "Otomatik",
  "storage.powerNote": "Parley daha az pil kullansın diye hareketlerin ve görsellerin çoğunu durdurur.",
  "storage.powerAutoNote": "Pil seviyesi {percent} altındayken ve şarj olmuyorken kendiliğinden açılır.",
  "storage.powerAutoNow": "Şu anda açık: pil seviyesi {percent}.",
  "storage.powerAutoUnknown": "Bu tarayıcı pilin ne kadar dolu olduğunu bildirmiyor, bu yüzden Otomatik burada kapalı kalır.",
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
  "help.setupSub": "Adınız ve fotoğrafınız, getirilecek sohbetler ve bildirimler",
  "help.shortcutsSub": "Arama, yeni sohbet, arşiv, gönderme",
  "help.questions": "Sık sorulan sorular",
  "help.q1": "Birini nasıl bulurum?",
  "help.a1": "Sohbetler’deki yazma düğmesine dokunun, ardından adla, kullanıcı adıyla ya da telefon numarasıyla arama yapın. Yalnızca Parley hesabı olan kişiler görünür.",
  "help.q2": "Nasıl grup başlatırım?",
  "help.a2": "Yazma düğmesine dokunun, Yeni grup’u seçin, kişileri seçin, sonra gruba bir ad verin.",
  "help.q3": "Topluluklar nedir?",
  "help.a3": "Bir topluluk, yalnızca yöneticilerinin paylaşım yaptığı bir duyuru kanalı ve üyelerinin başlattığı grupları barındırır. Topluluklar bölümünden katılın.",
  "help.q4": "Planlanmış aramalar nasıl çalışır?",
  "help.a4": "Aramalar’ı açıp Planla’ya dokunun ya da birinin bilgi ekranında Planla’ya dokunun. Kimi, hangi günü ve saati seçin. Parley size beş dakika önce hatırlatır ve arama, Yaklaşan bölümündeki kartından başlar.",
  "help.q5": "Grup aramaları nasıl çalışır?",
  "help.a5": "Bir grupta arama düğmesine dokunun. Sesli veya görüntülü arama gruptaki müsait herkesi çaldırır; sesli sohbet kimseyi çaldırmaz, diğerleri istediklerinde katılır. Gruptaki herkes devam eden bir aramaya sohbetin üstündeki banttan katılabilir. En fazla 64 kişi.",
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
  "privacy.seenNote": "Kişilerim, sohbet ettiğiniz veya aradığınız kişilerdir.",
  "privacy.everyoneSub": "Parley’deki herkes",
  "privacy.contactsSub": "Sohbet ettiğiniz ya da aradığınız kişiler",
  "privacy.hiddenSub": "Herkesten gizli",
  "privacy.noAddSub": "Sizi kimse ekleyemez",
  "privacy.photoNote": "Fotoğrafınızı göremeyen kişiler baş harflerinizi görür.",
  "privacy.blockedTitle": "Engellenenler",
  "privacy.blockedNote": "Engellenen kişiler size mesaj gönderemez, sizi arayamaz veya profilinizi göremez.",
  "privacy.howToBlock": "Birini engellemek için bilgi ekranını açın.",
  "privacy.unblock": "Engeli kaldır",
  "privacy.unblockName": "{name} kişisinin engelini kaldır",
  "notify.style": "Uyarı stili",
  "home.invite": "Bir arkadaşını davet et",
  "home.inviteSub": "Birine Parley bağlantısını gönder",
  "home.inviteText": "Parley’de bana katıl",
  "help.feedbackSub": "Ekibe neyin işe yarayıp neyin yaramadığını anlat",
  "help.privacy": "Gizlilik politikası",
  "help.privacySub": "Parley verilerini nasıl kullanır",
  "section.manageStorage": "Depolamayı yönet",
  "home.storageMediaSub": "Depolama, indirmeler",
  "chats.fullQualityHdNote": "Kapalıyken fotoğraflar gönderilmeden önce küçültülür.",
  "storage.device": "Bu cihazda",
  "storage.manage": "Depolamayı yönet",
  "storage.manageSub": "Bu cihazda {size} medya",
  "storage.manageSubNone": "Bu cihazda henüz medya yok",
  "storage.network": "Ağ",
  "autoDownload.title": "Medya otomatik indirme",
  "autoDownload.mobile": "Mobil veri kullanırken",
  "autoDownload.wifi": "Wi-Fi’ye bağlıyken",
  "autoDownload.none": "Medya yok",
  "autoDownload.all": "Tüm medya",
  "autoDownload.photos": "Fotoğraflar",
  "autoDownload.audio": "Ses",
  "autoDownload.videos": "Videolar",
  "autoDownload.documents": "Belgeler",
  "autoDownload.audioSub": "Sesli mesajlar ve ses dosyaları",
  "autoDownload.documentsSub": "Bu cihazda saklanır, böylece hemen açılır",
  "autoDownload.note": "Kendi medyanız her zaman görünür. Bilgisayarlar her zaman Wi-Fi sayılır.",
  "autoDownload.sheetNote": "İşaretli olanlar bu ağda kendiliğinden indirilir. Diğerleri dokunmanızı bekler.",
  "quality.title": "Medya yükleme kalitesi",
  "quality.row": "Fotoğraflar ve videolar",
  "quality.standard": "Standart kalite",
  "quality.standardSub": "Daha küçük ve daha hızlı gönderilir, mobil veride en iyisi",
  "quality.hd": "HD kalite",
  "quality.hdSub": "Daha net ve yaklaşık dört kat daha büyük",
  "quality.note": "Her fotoğraf ve video için yine de diğer seçeneği kullanabilirsiniz: göndermeden önce HD’ye dokunun.",
  "manage.onDevice": "Bu cihazdaki medya",
  "manage.legendMedia": "Medya",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Bu tarayıcının Parley’e ayırdığı depolama: {media} medya, {other} diğer veri, {free} boş",
  "manage.honest": "Buradan silmek yalnızca bu cihazda yer açar. Dosyalar açtığınızda yeniden indirilir.",
  "manage.review": "Öğeleri incele ve sil",
  "manage.large": "5 MB’tan büyük",
  "manage.chats": "Sohbetler",
  "manage.statuses": "Durum güncellemeleri",
  "manage.other": "Other media",
  "manage.otherSub": "Bu tarayıcının son zamanlarda açmadığı sohbetlerden",
  "manage.count_one": "{count} dosya · {size}",
  "manage.count_other": "{count} dosya · {size}",
  "manage.files_one": "{count} dosya",
  "manage.files_other": "{count} dosya",
  "manage.emptyTitle": "Burada henüz bir şey yok",
  "manage.emptyText": "Açtığınız medya bu cihazda saklanır, böylece hiçbir zaman iki kez indirilmez.",
  "manage.sort": "Sırala",
  "manage.largest": "En büyük",
  "manage.newest": "En yeni",
  "manage.selectAll": "Tümünü seç",
  "manage.selectNone": "Hiçbirini seçme",
  "manage.selected_one": "{count} seçildi · {size}",
  "manage.selected_other": "{count} seçildi · {size}",
  "manage.delete": "Bu cihazdan sil",
  "manage.deleteTitle_one": "{count} dosya bu cihazdan silinsin mi?",
  "manage.deleteTitle_other": "{count} dosya bu cihazdan silinsin mi?",
  "manage.deleteBody": "Sohbette kalırlar. Açtığınızda Parley’in sunucusundan yeniden indirilirler.",
  "manage.freeUp": "Yer aç",
  "manage.freeUpTitle": "{size} yer açılsın mı?",
  "manage.freeUpBody": "Mesajlar kalır. Bu sohbetin fotoğrafları, videoları, sesli mesajları ve belgeleri bu cihazdan kaldırılır ve açtığınızda yeniden indirilir.",
  "manage.freed": "{size} yer açıldı",
  "manage.pick": "Seç: {name}",
  "manage.chatEmpty": "Bu sohbetten bu cihazda hiçbir şey yok",
  "manage.back": "Depolamayı yönet’e dön",
  "manage.file": "Dosya",
  "section.payments": "Ödemeler",
  "home.paymentsSub": "Ödeme istekleri için UPI ID’niz",
  "payments.yourId": "UPI ID’niz",
  "payments.idLabel": "UPI ID",
  "payments.idPlaceholder": "adiniz@banka",
  "payments.idInvalid": "ad@banka biçiminde bir UPI ID girin.",
  "payments.nameLabel": "Ödeme yapanlara gösterilen ad",
  "payments.sealedNote": "Kendi cihazlarınız için şifrelenir. Başkaları bunu yalnızca onlara gönderdiğiniz ödeme kartlarında görür.",
  "payments.saved": "UPI ID kaydedildi",
  "payments.cantSave": "Bu cihaz bunu henüz kaydedemiyor. Diğer cihazlarınızdan birinde Parley’i açın, sonra yeniden deneyin.",
  "payments.emptyTitle": "UPI ID’nizi ekleyin",
  "payments.emptyBody": "Böylece insanlar bir ödeme isteğinden, kendi UPI uygulamalarıyla size ödeme yapabilir. Cihazlarınız için şifrelenir; başkaları bunu yalnızca onlara gönderdiğiniz kartlarda görür.",
  "payments.add": "UPI ID ekle",
  "payments.change": "UPI ID’yi değiştir",
  "payments.shownAs": "Görünen ad: {name}",
  "payments.idNote": "Gönderdiğiniz ödeme istekleri bu UPI ID’yi kartın içinde şifreli olarak taşır.",
  "payments.showQr": "UPI QR kodumu göster",
  "payments.showQrSub": "Size ödeme yapmak için herkesin tarayabileceği bir kod",
  "payments.qrLabel": "{name} adlı kişiye ödeme için UPI QR kodu",
  "payments.qrScan": "Ödemek için herhangi bir UPI uygulamasıyla tarayın",
  "payments.remove": "UPI ID’yi kaldır",
  "payments.removeTitle": "UPI ID’niz kaldırılsın mı?",
  "payments.removeBody": "Tüm cihazlarınızdan kaldırılır. Daha önce gönderdiğiniz kartlar taşıdıkları UPI ID’yi korur.",
  "payments.lockedTitle": "Diğer cihazlarınızda kayıtlı",
  "payments.lockedSub": "Yalnızca cihazlarınızın okuyabileceği şekilde şifreli",
  "payments.lockedNote": "Parley’in açık olduğu diğer cihazlarınızdan biri anahtarı bu cihaza gönderdiğinde burada görünür.",
  "payments.lockedForm": "Kayıtlı UPI ID’niz diğer cihazlarınız için şifreli ve burada henüz okunamıyor. Bunlardan birinde Parley’i açın veya UPI ID’nizi buraya yazın.",
  "payments.howTitle": "Ödemeler nasıl çalışır",
  "payments.how1": "Sohbette Ekle → Ödeme ile birinden size ödeme yapmasını isteyebilir, grupta hesabı bölüşebilir veya birine ödeme yapabilirsiniz. UPI ile öde, tutar doldurulmuş olarak ödeme yapanın kendi UPI uygulamasını açar; bilgisayarda taranacak bir UPI QR kodu gösterir.",
  "payments.how2": "Parley para aktarmaz ve ödemeleri göremez. “Ödedim” ve “Alındı”, kişilerin kartta dokunduğu seçeneklerdir; emin olmak için UPI uygulamanızı veya bankanızı kontrol edin.",
  "payments.how3": "Kartlar uçtan uca şifrelidir: sunucu tutarı, notu veya kimsenin UPI ID’sini asla görmez.",
  "import.auto": "Dosyadaki her sohbet tek seferde aktarılır. Parley her birinde adınızı bulur.",
  "import.source.whatsapp": "Dışa aktardığınız .zip veya .txt dosyasını seçin",
  "import.source.telegram": "Dışa aktardığınız result.json dosyasını seçin",
  "chatBackup.downloaded": "İndirildi",
  "chats.callLogKeep": "Silinene kadar sakla",
  "chats.callLogKeepSub": "Aramalar siz silene kadar kalır.",
  "chats.callLogDay": "1 gün",
  "chats.callLogDaySub": "Aramalar bir gün sonra silinir.",
  "chats.callLogWeek": "1 hafta",
  "chats.callLogWeekSub": "Aramalar bir hafta sonra silinir.",
  "chats.callLogQuarter": "3 ay",
  "chats.callLogQuarterSub": "Aramalar üç ay sonra silinir.",
  "data.downloadAction": "İndir",
  "data.started": "İndirme başladı",
  "data.preparing": "İndirmeniz hazırlanıyor",
  "notify.status": "Durum",
  "notify.statusSub": "Biri sizden bir durum güncellemesinde bahsettiğinde bildirim",
  "notify.outgoingSound": "Giden mesaj sesi",
  "notify.outgoingSoundSub": "Mesaj gönderdiğinizde sohbetin sesini çalar",
  "security.title": "Güvenlik",
  "security.notify": "Güvenlik bildirimleri",
  "appearance.themeAuto": "Otomatik",
  "appearance.themeNote": "Otomatik, telefonunuzun açık veya koyu tema ayarını izler.",
  "security.notifyOn": "Hesabınızda yeni bir yerden oturum açıldığında diğer cihazlarınızda uyarı alın.",
  "security.alertTitle": "Hesabınızda yeni oturum açıldı",
  "security.alertBody": "{device}. Bu siz değilseniz Ayarlar → Bağlı cihazlar bölümünden oturumunu kapatın.",
  "strict.group": "Katı mod",
  "strict.title": "Katı mod",
  "strict.sub": "En sıkı gizlilik ve güvenlik",
  "strict.onSub": "Size yalnızca kişileriniz ulaşabilir",
  "strict.offNote": "Hedef alınabilecek herkes için: gazeteciler, aktivistler, tanınmış kişiler veya tacize uğrayanlar.",
  "strict.onNote": "Değiştirdiği ayarlar, katı mod açıkken sabit kalır. Kapattığınızda eski hâllerine döner.",
  "strict.held": "Bunu katı mod belirliyor. Değiştirmek için katı modu kapatın.",
  "strict.heldShort": "Katı mod açıkken kapalı",
  "strict.askTitle": "Katı mod açılsın mı?",
  "strict.askBody": "Yabancıların dolandırıcılık ve casus yazılım için kullandığı yolları kapatır.",
  "strict.lineMessages": "Size yalnızca kişileriniz mesaj atabilir",
  "strict.lineProfile": "Son görülme, fotoğraf ve hakkımda yalnızca kişilerinize görünür",
  "strict.lineGroups": "Sizi gruplara yalnızca kişileriniz ekleyebilir",
  "strict.lineCalls": "Yabancıların aramaları çalmaz",
  "strict.lineIp": "Aramalar Parley aktarıcısından geçer, IP’niz gizlenir",
  "strict.lineLinks": "Bağlantı önizlemesi yok",
  "strict.lineAlerts": "Güvenlik bildirimleri açık kalır",
  "strict.askNote": "İstediğiniz zaman kapatıp her şeyi eski haline getirin.",
  "strict.turnOn": "Aç",
  "strict.turnedOn": "Katı mod açık",
  "strict.turnedOff": "Katı mod kapalı. Ayarlarınız eski hâline döndü.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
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
