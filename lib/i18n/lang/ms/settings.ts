import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const ms: Translation<typeof en> = {
  "import.contacts.title": "Kenalan daripada fail",
  "import.contacts.text": "Gunakan fail kenalan (.vcf) daripada telefon, iCloud atau Google Contacts anda.",
  "import.contacts.choose": "Pilih fail kenalan",
  "import.contacts.count_one": "{count} kenalan dengan nombor",
  "import.contacts.count_other": "{count} kenalan dengan nombor",
  "import.contacts.find": "Cari di Parley",
  "import.contacts.error": "Fail ini tiada kenalan dengan nombor.",
  "import.row.title": "Import sembang",
  "import.row.sub": "Import sembang daripada WhatsApp atau Telegram",
  "import.title": "Sembang yang diimport",
  "import.empty.title": "Tiada sembang yang diimport",
  "import.empty.text": "Sembang yang anda import disulitkan hujung ke hujung. Ia dipaparkan pada semua peranti anda, dan Parley tidak dapat membacanya.",
  "import.count_one": "{count} mesej",
  "import.count_other": "{count} mesej",
  "import.files_one": "{count} fail",
  "import.files_other": "{count} fail",
  "import.choose": "Pilih fail",
  "import.another": "Pilih fail lain",
  "import.reading": "Membaca fail…",
  "import.review.title": "Pilih apa yang hendak diimport",
  "import.review.text": "Tanda sembang yang mahu diimport. Kemudian pilih nama anda dalam setiap sembang.",
  "import.review.me": "Yang mana nama anda?",
  "import.review.notSure": "Tidak pasti",
  "import.review.import_one": "Import {count} sembang",
  "import.review.import_other": "Import {count} sembang",
  "import.review.none": "Pilih sembang",
  "import.saving": "Mengimport… {done} / {total}",
  "import.done.title": "Sembang berjaya diimport",
  "import.done.text": "Ia sudah ada di sini dan akan sampai ke peranti anda yang lain semasa penyegerakan.",
  "import.missing_one": "{count} fail tidak ada dalam eksport, jadi ia tidak dapat dipaparkan.",
  "import.missing_other": "{count} fail tidak ada dalam eksport, jadi ia tidak dapat dipaparkan.",
  "import.error.notExport": "Ini bukan eksport WhatsApp atau Telegram.",
  "import.error.read": "Parley tidak dapat membaca fail itu.",
  "import.viewer.note": "Disulitkan hujung ke hujung. Parley tidak dapat membaca sembang ini, dan ia dipaparkan pada semua peranti anda.",
  "import.syncing": "Menghantar ke peranti anda yang lain…",
  "import.media.missing": "Tiada dalam eksport",
  "import.media.open": "Buka",
  "import.remove": "Alih keluar sembang",
  "import.remove.title": "Alih keluar sembang ini?",
  "import.remove.text": "Ia dialih keluar daripada peranti ini dan peranti anda yang lain. Fail eksport anda tidak berubah.",
  "import.remove.confirm": "Alih keluar",
  "import.how.title": "Cara eksport",
  "import.how.whatsapp": "Dalam WhatsApp, buka sembang dan pilih Eksport sembang. Pilih Sertakan media untuk import foto dan nota suara, kemudian simpan fail.",
  "import.how.telegram": "Dalam Telegram Desktop, pilih Eksport sejarah sembang dan pilih JSON. Kemudian pilih fail itu di sini.",
  "privacy.messagesQuestion": "Siapa boleh menghantar mesej kepada anda",
  "privacy.messagesNote": "Seseorang yang tidak boleh menghantar mesej kepada anda akan diberitahu apabila mereka cuba memulakan sembang.",
  "privacy.noMessagesSub": "Tiada sesiapa boleh memulakan sembang dengan anda",
  "backup.sub": "Simpan mesej anda dalam fail yang hanya boleh dibuka dengan frasa laluan anda",
  "backup.saveTitle": "Simpan sandaran",
  "backup.saveBody": "Parley menulis mesej yang telah dibaca oleh pelayar ini ke dalam satu fail, dan menyulitkannya dengan frasa laluan anda. Parley tidak menyimpan fail itu. Jika anda kehilangan frasa laluan, sandaran tidak boleh dibuka.",
  "backup.passphrase": "Frasa laluan",
  "backup.again": "Taip semula",
  "backup.save": "Simpan sandaran",
  "backup.saving": "Sedang membuat sandaran…",
  "backup.saved_one": "Sandaran {count} mesej telah disimpan.",
  "backup.saved_other": "Sandaran {count} mesej telah disimpan.",
  "backup.restoreTitle": "Pulihkan sandaran",
  "backup.restoreBody": "Pilih fail sandaran dan masukkan frasa laluannya. Mesej akan kembali ke pelayar ini, dan halaman dimuat semula.",
  "backup.file": "Fail sandaran",
  "backup.restore": "Pulihkan",
  "backup.restoring": "Sedang memulihkan…",
  "backup.restored_one": "{count} mesej dipulihkan. Sedang memuat semula…",
  "backup.restored_other": "{count} mesej dipulihkan. Sedang memuat semula…",
  "section.chatBackup": "Sandaran sembang",
  "chatBackup.row": "Sandaran sembang",
  "chatBackup.rowOff": "Mati",
  "chatBackup.rowLast": "Sandaran terakhir: {when}",
  "chatBackup.rowNone": "Hidup, sandaran pertama belum selesai",
  "chatBackup.offTitle": "Sandarkan sembang anda",
  "chatBackup.offBody": "Dapatkan semula mesej anda jika anda kehilangan atau menukar telefon, tanpa perlu peranti lain. Hanya kunci pemulihan atau kunci laluan anda boleh membuka sandaran. Parley tidak boleh.",
  "chatBackup.turnOn": "Hidupkan sandaran",
  "chatBackup.onTitle": "Sembang anda telah disandarkan",
  "chatBackup.noneYetTitle": "Sandaran dihidupkan",
  "chatBackup.noneYet": "Sandaran pertama belum selesai.",
  "chatBackup.lastBackup": "Sandaran terakhir",
  "chatBackup.size": "Saiz",
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Dibuat pada peranti ini",
  "chatBackup.madeOn": "Dibuat pada {device}",
  "chatBackup.otherDevice": "{device} membuat sandaran anda. Buat sandaran sekarang untuk membuatnya pada peranti ini sebaliknya.",
  "chatBackup.deviceGone": "Peranti yang membuat sandaran anda telah log keluar. Buat sandaran sekarang untuk meneruskan dari peranti ini.",
  "chatBackup.olderOnServer": "Pelayan Parley menyenaraikan sandaran yang lebih lama daripada yang terakhir dibuat oleh peranti ini, jadi sandaran baharu perlu dibuat sekarang.",
  "chatBackup.backUpNow": "Sandarkan sekarang",
  "chatBackup.preparing": "Menyulitkan mesej anda…",
  "chatBackup.backingUp": "Membuat sandaran… {percent}",
  "chatBackup.sent": "{size} dihantar, disulitkan hujung ke hujung",
  "chatBackup.finishing": "Menyiapkan…",
  "chatBackup.doneToast": "Sembang anda telah disandarkan.",
  "chatBackup.settings": "Sandaran",
  "chatBackup.frequency": "Sandarkan secara automatik",
  "chatBackup.daily": "Harian",
  "chatBackup.dailySub": "Sekali sehari, semasa Parley dibuka",
  "chatBackup.weekly": "Mingguan",
  "chatBackup.weeklySub": "Sekali seminggu, semasa Parley dibuka",
  "chatBackup.monthly": "Bulanan",
  "chatBackup.monthlySub": "Sekali sebulan, semasa Parley dibuka",
  "chatBackup.off": "Mati",
  "chatBackup.offSub": "Hanya apabila anda mengetik Sandarkan sekarang",
  "chatBackup.videos": "Sertakan video",
  "chatBackup.videosOn": "Video dimainkan pada telefon baharu",
  "chatBackup.videosOff": "Video kekal terkunci pada telefon baharu",
  "chatBackup.wifi": "Sandarkan melalui Wi-Fi sahaja",
  "chatBackup.wifiOn": "Sandaran automatik menunggu Wi-Fi",
  "chatBackup.wifiOff": "Sandaran automatik turut menggunakan data mudah alih",
  "chatBackup.settingsNote": "Sandaran mengandungi teks mesej anda dan kunci kepada foto, video dan dokumen anda. Fail itu sendiri kekal pada pelayan Parley, disulitkan, jadi sandaran kekal kecil.",
  "chatBackup.protection": "Penyulitan hujung ke hujung",
  "chatBackup.byKey": "Dilindungi dengan kunci pemulihan",
  "chatBackup.byKeySub": "Kunci 64 digit anda membukanya",
  "chatBackup.byPasskey": "Dilindungi dengan kunci laluan",
  "chatBackup.byPasskeySub": "Cap jari, wajah atau kunci skrin anda membukanya",
  "chatBackup.protectionNote": "Parley tidak boleh membuka sandaran anda atau menetapkan semula kuncinya. Tanpa kunci atau kunci laluan anda, sandaran tidak boleh dipulihkan.",
  "chatBackup.changeTitle": "Tukar perlindungan",
  "chatBackup.changeKey": "Tukar kunci pemulihan",
  "chatBackup.changeKeySub": "Dapatkan kunci baharu. Yang lama berhenti berfungsi.",
  "chatBackup.usePasskey": "Gunakan kunci laluan sebaliknya",
  "chatBackup.usePasskeySub": "Buka kuncinya dengan cap jari, wajah atau kunci skrin anda",
  "chatBackup.useKey": "Gunakan kunci pemulihan sebaliknya",
  "chatBackup.useKeySub": "Kunci 64 digit yang berfungsi pada mana-mana telefon",
  "chatBackup.changeNote": "Sandaran anda disulitkan semula serta-merta. Perlindungan lama berhenti berfungsi sebaik sahaja ia selesai.",
  "chatBackup.restoreRow": "Pulihkan daripada sandaran",
  "chatBackup.restoreRowSub": "Dapatkan semula mesej daripada sandaran anda pada peranti ini",
  "chatBackup.fileGroup": "Fail sandaran",
  "chatBackup.fileRow": "Fail sandaran",
  "chatBackup.turnOff": "Matikan sandaran",
  "chatBackup.turnOffSub": "Memadam sandaran anda daripada pelayan Parley",
  "chatBackup.turnOffTitle": "Matikan sandaran sembang?",
  "chatBackup.turnOffBody": "Sandaran anda dipadam daripada pelayan Parley sekarang. Mesej pada peranti anda kekal.",
  "chatBackup.turnOffAction": "Matikan",
  "chatBackup.turnedOff": "Sandaran sembang dimatikan. Sandaran anda telah dipadam.",
  "chatBackup.protectTitle": "Lindungi sandaran anda",
  "chatBackup.protectBody": "Pilih apa yang membuka sandaran anda. Parley tidak boleh membukanya, dan tidak boleh menetapkannya semula untuk anda.",
  "chatBackup.passkeyOption": "Kunci laluan",
  "chatBackup.passkeyOptionSub": "Cap jari, wajah atau kunci skrin anda. Terbaik apabila kunci laluan anda berpindah bersama anda ke telefon baharu.",
  "chatBackup.passkeyNo": "Pelayar ini tidak boleh mengunci sandaran dengan kunci laluan.",
  "chatBackup.keyOption": "Kunci pemulihan 64 digit",
  "chatBackup.keyOptionSub": "Tulis atau simpan dalam pengurus kata laluan. Berfungsi pada mana-mana telefon.",
  "chatBackup.recommended": "Disyorkan",
  "chatBackup.continue": "Teruskan",
  "chatBackup.keyTitle": "Kunci pemulihan anda",
  "chatBackup.keyBody": "Tulis atau simpan di tempat selamat, jauh daripada telefon ini. Anda memerlukannya untuk memulihkan sembang anda, dan Parley tidak boleh menunjukkannya lagi.",
  "chatBackup.keyAria": "Kunci pemulihan, 16 kumpulan 4 digit",
  "chatBackup.copy": "Salin",
  "chatBackup.copied": "Kunci disalin. Tampal di tempat yang selamat.",
  "chatBackup.download": "Simpan sebagai fail",
  "chatBackup.saved": "Saya telah menyimpannya",
  "chatBackup.group": "Kumpulan {n}",
  "chatBackup.groupDigits": "Kumpulan {n}: {digits}",
  "chatBackup.confirmTitle": "Sahkan kunci anda",
  "chatBackup.confirmBody": "Taip kumpulan {a} dan {b} kunci pemulihan anda, supaya anda tahu anda memilikinya.",
  "chatBackup.confirmWrong": "Itu tidak sepadan dengan kunci anda. Semak dua kumpulan itu dan cuba lagi.",
  "chatBackup.showAgain": "Tunjukkan kunci",
  "chatBackup.confirm": "Hidupkan sandaran",
  "chatBackup.confirmChange": "Gunakan kunci baharu",
  "chatBackup.passkeyWaiting": "Gunakan kunci laluan anda untuk mengunci sandaran…",
  "chatBackup.passkeyName": "Sandaran sembang",
  "chatBackup.keyFileTitle": "Sandaran sembang Parley: kunci pemulihan untuk @{handle}",
  "chatBackup.keyFileNote": "Simpan ini di tempat selamat, jauh daripada telefon anda. Ia membuka sandaran sembang anda, dan Parley tidak boleh menetapkannya semula.",
  "chatBackup.restoreTitle": "Pulihkan sembang anda",
  "chatBackup.restoreFrom": "Sandaran dari {when}",
  "chatBackup.restoreSize": "{size}, dibuat pada {device}",
  "chatBackup.restoreBody": "Masukkan kunci pemulihan yang anda simpan semasa anda menghidupkan sandaran.",
  "chatBackup.restorePasskeyBody": "Sandaran ini dikunci dengan kunci laluan. Gunakannya untuk memulihkan sembang anda.",
  "chatBackup.keyLabel": "Kunci pemulihan",
  "chatBackup.keyPlaceholder": "64 digit",
  "chatBackup.keyCount": "{count} daripada 64 digit",
  "chatBackup.restore": "Pulihkan",
  "chatBackup.restorePasskey": "Pulihkan dengan kunci laluan",
  "chatBackup.notNow": "Bukan sekarang",
  "chatBackup.checking": "Menyemak kunci anda…",
  "chatBackup.downloading": "{got} daripada {total}",
  "chatBackup.restoring": "Memulihkan… {percent}",
  "chatBackup.restoredTitle": "Sembang dipulihkan",
  "chatBackup.restored_one": "{count} mesej dipulihkan daripada sandaran anda.",
  "chatBackup.restored_other": "{count} mesej dipulihkan daripada sandaran anda.",
  "chatBackup.restoredNone": "Semua dalam sandaran anda sudah ada pada peranti ini.",
  "chatBackup.restoredNote": "Mesej yang tiba selepas {when} menunjukkan “Menunggu mesej ini” sehingga anda mengetik Minta lagi, supaya telefon penghantar menghantarnya semula.",
  "chatBackup.close": "Selesai",
  "chatBackup.unlockTitle": "Buat sandaran daripada peranti ini",
  "chatBackup.unlockBody": "Masukkan kunci pemulihan anda sekali, supaya peranti ini dapat membuat sandaran anda.",
  "chatBackup.unlockPasskeyBody": "Gunakan kunci laluan anda sekali, supaya peranti ini dapat membuat sandaran anda.",
  "chatBackup.unlock": "Teruskan",
  "chatBackup.unlockPasskey": "Gunakan kunci laluan",
  "chatBackup.offerOther": "Anda juga boleh meluluskan peranti ini pada telefon atau komputer yang telah log masuk.",
  "back": "Kembali ke tetapan",
  "title": "Tetapan",
  "section.account": "Akaun",
  "section.privacy": "Privasi",
  "section.devices": "Peranti dipautkan",
  "section.chats": "Sembang",
  "section.notifications": "Pemberitahuan",
  "section.appearance": "Appearance preferences",
  "section.accessibility": "Kebolehcapaian",
  "section.storage": "Data anda",
  "section.help": "Bantuan dan perihal",
  "section.notFound": "Tidak dijumpai",
  "section.missing": "Halaman tetapan itu tidak wujud.",
  "appearance.theme": "Tema",
  "appearance.themeLight": "Cerah",
  "appearance.themeDark": "Gelap",
  "appearance.languageHint": "Menu dan label berubah serta-merta. Mesej kekal dalam bahasa ia ditulis.",
  "home.aboutEmpty": "Tambah baris perihal",
  "home.accountSub": "Foto, nama, nama pengguna, telefon, kata laluan, data anda",
  "home.privacySub": "Kali terakhir dilihat, foto, perihal, kumpulan, status, resit baca, orang yang disekat",
  "home.devicesSub": "Tempat anda log masuk, pautkan peranti baharu",
  "home.chatsSub": "Sembang baharu, arkib, media, sembang berkunci",
  "home.notificationsSub": "Mesej, kumpulan, panggilan, nada mesej",
  "home.accessibilitySub": "Pergerakan, saiz teks, kontras",
  "home.helpSub": "Soalan, pintasan papan kekunci, perkara yang Parley belum boleh lakukan",
  "home.signOut": "Log keluar",
  "home.signingOut": "Sedang log keluar…",
  "home.signOutTitle": "Log keluar daripada Parley?",
  "home.signOutBody": "Pelayar ini akan melupakan sembang dan kunci anda. Anda boleh log masuk semula bila-bila masa.",
  "home.signOutAction": "Log keluar",
  "home.signedInAs": "Log masuk sebagai {handle}",
  "account.photoUpdated": "Foto profil dikemas kini",
  "account.photoRemoved": "Foto profil dialih keluar",
  "account.name": "Nama",
  "account.about": "Perihal",
  "account.saveProfile": "Simpan profil",
  "account.profileSaved": "Profil disimpan",
  "account.saving": "Sedang menyimpan…",
  "profile.editName": "Edit nama",
  "profile.editAbout": "Edit perihal",
  "profile.addAbout": "Tambah baris tentang diri anda",
  "profile.hint": "Ketik nama, baris atau sepanduk anda untuk menukarnya.",
  "profile.bannerUpdated": "Sepanduk dikemas kini",
  "profile.bannerRemoved": "Sepanduk dialih keluar",
  "qr.open": "Kod QR",
  "qr.title": "Kod QR",
  "qr.mine": "Kod saya",
  "qr.scan": "Imbas kod",
  "qr.contact": "Kenalan Parley",
  "qr.codeLabel": "Kod QR untuk menghantar mesej kepada {name} di Parley",
  "qr.private": "Kod QR anda adalah peribadi. Sesiapa yang anda kongsikan dengannya boleh mengimbasnya untuk menghantar mesej kepada anda, walaupun hanya kenalan anda yang boleh berbuat demikian.",
  "qr.copyLink": "Salin pautan",
  "qr.copied": "Pautan disalin",
  "qr.shareText": "Hantar mesej kepada {name} di Parley",
  "qr.reset": "Tetapkan semula kod QR",
  "qr.resetTitle": "Tetapkan semula kod QR anda?",
  "qr.resetBody": "Kod QR dan pautan semasa anda akan berhenti berfungsi. Sesiapa yang memilikinya akan memerlukan kod baharu anda.",
  "qr.resetAction": "Tetapkan semula",
  "qr.resetDone": "Kod QR ditetapkan semula",
  "qr.pointCamera": "Halakan kamera pada kod QR Parley",
  "qr.scanHint": "Imbas kod QR Parley seseorang untuk melihat siapa dia dan menghantar mesej kepadanya.",
  "qr.fromPhoto": "Imbas daripada foto",
  "qr.scanAgain": "Imbas lagi",
  "qr.reading": "Sedang membaca foto…",
  "bump.open": "Hentak untuk berkongsi",
  "bump.title": "Hentak untuk berkongsi",
  "bump.listenTitle": "Sentuhkan telefon bersama-sama",
  "bump.timeout": "Tiada telefon yang cukup dekat",
  "bump.again": "Cuba lagi",
  "bump.noSound": "Pelayar ini tidak boleh berkongsi melalui bunyi",
  "bump.micOff": "Benarkan mikrofon untuk Parley bagi membolehkan hentakan",
  "bump.save": "Simpan kenalan",
  "bump.notNow": "Bukan sekarang",
  "bump.saved": "Disimpan ke kenalan anda",
  "username.title": "Nama pengguna",
  "username.changed": "Nama pengguna anda kini ialah {handle}",
  "username.wait": "Anda baru sahaja menukar nama pengguna anda. Anda boleh menukarnya lagi pada {date}.",
  "username.invalid": "Gunakan 3 hingga 24 huruf kecil, nombor, titik atau garis bawah.",
  "username.rules": "3 hingga 24 huruf kecil, nombor, titik atau garis bawah. Anda boleh menukarnya sekali setiap 14 hari.",
  "username.change": "Tukar nama pengguna",
  "phone.title": "Nombor telefon",
  "phone.placeholder": "Pilihan, cth. +61 400 000 000",
  "phone.hint": "Orang boleh mencari anda mengikut nombor apabila mereka mencari di Parley. Nombor anda tidak sekali-kali dipaparkan kepada sesiapa dalam hasil carian.",
  "phone.save": "Simpan nombor",
  "phone.saved": "Nombor telefon disimpan",
  "phone.removed": "Nombor telefon dialih keluar",
  "password.title": "Kata laluan",
  "password.mismatch": "Kata laluan baharu tidak sepadan.",
  "password.changed": "Kata laluan ditukar. Peranti lain telah dilog keluar.",
  "password.current": "Kata laluan semasa",
  "password.newPlaceholder": "Kata laluan baharu ({min} aksara atau lebih)",
  "password.new": "Kata laluan baharu",
  "password.againPlaceholder": "Taip kata laluan baharu sekali lagi",
  "password.confirm": "Sahkan kata laluan baharu",
  "password.changing": "Sedang menukar…",
  "password.change": "Tukar kata laluan",
  "twoStep.title": "Pengesahan dua langkah",
  "passkeys.title": "Kunci laluan",
  "passkeys.intro": "Log masuk dengan cap jari, wajah atau kunci skrin anda dan bukannya kata laluan.",
  "passkeys.none": "Belum ada kunci laluan.",
  "passkeys.addedOn": "Ditambah pada {date}",
  "passkeys.lastUsed": "Kali terakhir digunakan {date}",
  "passkeys.neverUsed": "Belum digunakan",
  "passkeys.namePlaceholder": "Namakan kunci laluan ini",
  "passkeys.add": "Tambah kunci laluan",
  "passkeys.remove": "Alih keluar",
  "passkeys.removeTitle": "Alih keluar kunci laluan ini?",
  "passkeys.removeText": "Anda tidak lagi boleh log masuk dengannya.",
  "passkeys.removed": "Kunci laluan dialih keluar",
  "passkeys.added": "Kunci laluan ditambah",
  "passkeys.unsupported": "Pelayar ini tidak boleh menggunakan kunci laluan.",
  "passkeys.defaultName": "Kunci laluan",
  "twoStep.turnedOn": "Pengesahan dua langkah dihidupkan",
  "twoStep.turnedOff": "Pengesahan dua langkah dimatikan",
  "twoStep.checking": "Sedang menyemak…",
  "twoStep.onText": "Dihidupkan. Log masuk memerlukan kod daripada aplikasi pengesahan anda.",
  "twoStep.yourPassword": "Kata laluan anda",
  "twoStep.passwordLabel": "Kata laluan untuk mematikan pengesahan dua langkah",
  "twoStep.turnOff": "Matikan",
  "twoStep.turnOffButton": "Matikan pengesahan dua langkah",
  "twoStep.setupText": "Tambah kunci ini ke aplikasi pengesah, kemudian masukkan kod enam digit yang dipaparkannya.",
  "twoStep.copyKey": "Salin kunci persediaan",
  "twoStep.keyCopied": "Kunci persediaan disalin",
  "twoStep.codePlaceholder": "Kod 6 digit",
  "twoStep.codeLabel": "Kod daripada aplikasi anda",
  "twoStep.turnOn": "Hidupkan",
  "twoStep.offText": "Dimatikan. Tambah langkah kedua untuk log masuk daripada peranti baharu.",
  "twoStep.setUp": "Sediakan",
  "recovery.title": "Kod pemulihan",
  "recovery.created": "Kod pemulihan baharu dicipta. Kod lama tidak lagi berfungsi.",
  "recovery.text": "Gunakan kod ini bersama nama pengguna anda untuk menetapkan semula kata laluan yang terlupa. Mencipta kod baharu menyebabkan kod lama berhenti berfungsi.",
  "recovery.passwordLabel": "Kata laluan untuk mencipta kod pemulihan baharu",
  "recovery.createCode": "Cipta kod baharu",
  "recovery.createNew": "Cipta kod pemulihan baharu",
  "recovery.sheetTitle": "Kod pemulihan baharu anda",
  "recovery.sheetText": "Tulis ini dan simpan di tempat yang selamat. Ia tidak akan dipaparkan lagi.",
  "recovery.saved": "Saya telah menyimpannya",
  "data.download": "Muat turun data saya",
  "data.downloadSub": "Fail ZIP sembang, panggilan, status, tetapan dan media anda",
  "deleteAccount.row": "Padam akaun",
  "deleteAccount.rowSub": "Mengalih keluar profil anda, sembang yang anda mulakan dan data anda",
  "deleteAccount.title": "Padam akaun anda?",
  "deleteAccount.body": "Ini tidak boleh dibatalkan. Anda keluar daripada setiap kumpulan, mesej anda dialih keluar daripada sembang, dan kenalan anda akan melihat “Akaun dipadamkan” di tempat anda berada.",
  "deleteAccount.name": "Akaun dipadamkan",
  "deleteAccount.passwordLabel": "Kata laluan untuk memadamkan akaun",
  "deleteAccount.keep": "Kekalkan akaun",
  "deleteAccount.deleting": "Sedang memadamkan…",
  "visibility.everyone": "Semua orang",
  "visibility.contacts": "Kenalan saya",
  "visibility.nobody": "Tiada sesiapa",
  "privacy.lastSeen": "Kali terakhir dalam talian",
  "privacy.lastSeenQuestion": "Siapa boleh melihat bila anda kali terakhir dalam talian",
  "privacy.lastSeenNote": "Memilih Tiada sesiapa juga menyembunyikan masa kali terakhir dalam talian orang lain daripada anda.",
  "privacy.photo": "Foto profil",
  "privacy.photoQuestion": "Siapa boleh melihat foto profil anda",
  "privacy.about": "Perihal",
  "privacy.aboutQuestion": "Siapa boleh melihat baris perihal anda",
  "privacy.groups": "Kumpulan",
  "privacy.groupsQuestion": "Siapa boleh menambah anda ke dalam kumpulan",
  "privacy.groupsNote": "Sesiapa yang tidak boleh menambah anda boleh menghantar pautan kepada anda untuk menyertai sebaliknya.",
  "privacy.calls": "Panggilan",
  "privacy.callFiltering": "Panggilan daripada orang tidak dikenali",
  "privacy.callFilteringNote": "Panggilan daripada kenalan anda sentiasa berdering.",
  "privacy.filterNever": "Berdering seperti biasa",
  "privacy.filterNeverSub": "Panggilan daripada sesiapa yang boleh memanggil anda akan berdering.",
  "privacy.filterAsk": "Tanya sebab mereka memanggil",
  "privacy.filterAskSub": "Mereka menyatakan siapa mereka dan sebab memanggil sebelum ia berdering.",
  "privacy.silenceCalls": "Senyapkan pemanggil tidak dikenali",
  "privacy.silenceCallsSub": "Ia tidak berdering dan dipaparkan sebagai panggilan tidak dijawab.",
  "privacy.protectIp": "Lindungi alamat IP dalam panggilan",
  "privacy.protectIpSub": "Panggilan melalui geganti Parley, jadi alamat IP anda kekal tersembunyi.",
  "privacy.cameraEffects": "Benarkan kesan kamera",
  "privacy.cameraEffectsSub": "Penapis dan latar belakang dalam panggilan video.",
  "privacy.messages": "Mesej",
  "privacy.readReceipts": "Resit baca",
  "privacy.readReceiptsSub": "Tanda biru apabila anda telah membaca mesej",
  "privacy.typing": "Penunjuk menaip",
  "privacy.typingSub": "Benarkan orang melihat apabila anda sedang menaip",
  "privacy.blocked": "Disekat ({count})",
  "privacy.noneBlocked": "Tiada sesiapa disekat",
  "privacy.unknownPerson": "Orang tidak dikenali",
  "privacy.unblocked": "Dinyahsekat",
  "devices.title": "Gunakan Parley pada pelayar lain",
  "devices.text": "Tunjukkan kod di sini, imbas atau taip di sana, kemudian benarkan. Tiada kata laluan diperlukan pada pelayar baharu.",
  "devices.signedIn": "Log masuk",
  "devices.thisDevice": "{device} · peranti ini",
  "devices.activeNow": "Aktif sekarang · sejak {since}",
  "devices.lastActive": "Aktif kali terakhir {when} · sejak {since}",
  "devices.signOut": "Log keluar {device}",
  "devices.signedOut": "Telah log keluar daripada peranti itu",
  "devices.othersTitle": "Log keluar peranti lain?",
  "devices.othersBody": "Di mana-mana kecuali peranti ini, anda perlu log masuk semula.",
  "devices.othersAction": "Log keluar peranti lain",
  "devices.othersDone": "Peranti lain telah dilog keluar",
  "devices.signOutAll": "Log keluar daripada semua peranti lain",
  "devices.label": "{browser} pada {os}",
  "devices.browser": "Pelayar",
  "devices.unknownOs": "Peranti tidak diketahui",
  "timer.off": "Mati",
  "timer.offSub": "Mesej kekal sehingga seseorang memadamkannya",
  "timer.24h": "24 jam",
  "timer.24hSub": "Mesej hilang selepas sehari",
  "timer.7d": "7 hari",
  "timer.7dSub": "Mesej hilang selepas seminggu",
  "timer.90d": "90 hari",
  "timer.90dSub": "Mesej hilang selepas tiga bulan",
  "chats.display": "Paparan",
  "chats.enterSends": "Enter untuk menghantar",
  "chats.enterSendsSub": "Pada desktop: Enter menghantar, Shift+Enter menambah baris",
  "chats.listOpensOn": "Senarai sembang dibuka pada",
  "chats.newChats": "Sembang baharu",
  "chats.timer": "Mesej yang hilang sendiri secara lalai",
  "chats.timerOffSub": "Mati. Sembang baharu mengekalkan mesejnya",
  "chats.timerOn": "Sembang baharu bermula dengan {length}",
  "chats.timerOff": "Sembang baharu mengekalkan mesej mereka",
  "chats.timerNote": "Setiap sembang boleh menukar pemasanya sendiri daripada skrin maklumatnya.",
  "chats.archive": "Arkib",
  "chats.keepArchived": "Kekalkan sembang diarkibkan",
  "chats.keepArchivedOn": "Mesej baharu tidak menyahkan arkibnya",
  "chats.keepArchivedOff": "Mesej baharu membawanya kembali",
  "chats.showUpdates": "Tunjukkan Kemas Kini",
  "chats.showUpdatesOn": "Kemas kini muncul dalam senarai sembang anda",
  "chats.showUpdatesOff": "Kemas kini disembunyikan daripada senarai sembang anda",
  "chats.links": "Pautan",
  "chats.linkPreviews": "Pratonton pautan",
  "chats.linkPreviewsOn": "Kad untuk pautan web dalam sembang",
  "chats.linkPreviewsOff": "Tiada kad, dan tiada apa-apa diambil untuk pautan yang anda hantar",
  "chats.voiceTranscripts": "Transkrip mesej suara",
  "chats.voiceTranscriptsOn": "Mesej suara mendapat versi bertulis, dihantar bersamanya.",
  "chats.voiceTranscriptsOff": "Mesej suara dihantar tanpa versi bertulis.",
  "chats.voiceTranscriptsNote": "Chrome dan Edge menghantar audio ke perkhidmatan pertuturan mereka. Pelayar lain tidak menghantar sebarang teks.",
  "chats.linkPreviewsNote": "Pelayan Parley mengambil setiap pautan sekali untuk membuat kadnya.",
  "chats.history": "Sejarah",
  "chats.clearAll": "Kosongkan semua sembang",
  "chats.clearAllSub": "Mengosongkan setiap sembang. Sembang kekal dalam senarai anda.",
  "chats.clearAllTitle": "Kosongkan semua sembang?",
  "chats.clearAllBody": "Setiap mesej dialih keluar daripada sembang anda. Kumpulan dan kenalan kekal.",
  "chats.clearAllAction": "Kosongkan semua",
  "chats.cleared": "Semua sembang dikosongkan",
  "locked.count_one": "{count} sembang, dibuka dengan PIN anda",
  "locked.count_other": "{count} sembang, dibuka dengan PIN anda",
  "locked.none": "Tiada yang dikunci buat masa ini",
  "locked.start": "Kunci sembang daripada skrin maklumatnya untuk bermula",
  "locked.show": "Tunjukkan dalam senarai sembang",
  "locked.showOn": "Satu baris di bahagian atas Sembang",
  "locked.showOff": "Buka hanya dari sini",
  "locked.showLabel": "Tunjukkan sembang berkunci dalam senarai sembang",
  "locked.changePin": "Tukar PIN",
  "locked.changePinSub": "PIN yang membuka setiap sembang berkunci",
  "locked.turnOff": "Matikan kunci sembang",
  "locked.turnOffSub": "Membuka kunci setiap sembang dan melupakan PIN",
  "locked.note": "Kunci sembang menyembunyikan sembang daripada skrin anda, dan pemberitahuannya tidak menunjukkan nama atau teks. Sembang berkunci disulitkan dari hujung ke hujung seperti setiap sembang lain; PIN hanya menyembunyikannya pada peranti ini.",
  "locked.currentPin": "Masukkan PIN semasa anda",
  "locked.currentPinHint": "PIN yang anda gunakan untuk membuka sembang berkunci.",
  "locked.newPin": "Pilih PIN baharu",
  "locked.newPinHint": "4 hingga 6 digit.",
  "locked.newPinAgain": "Taip PIN baharu sekali lagi",
  "locked.pinChanged": "PIN ditukar",
  "locked.turnOffHint": "Setiap sembang berkunci kembali ke Sembang, dan PIN dilupakan.",
  "locked.turnedOff": "Kunci sembang dimatikan. Sembang berkunci kembali ke Sembang.",
  "notify.desktopOn": "Makluman desktop dihidupkan",
  "notify.stayOff": "Makluman kekal dimatikan",
  "notify.pushOn": "Makluman dihidupkan untuk pelayar ini",
  "notify.pushOff": "Makluman dimatikan untuk pelayar ini",
  "notify.closedOn": "Dihidupkan untuk pelayar ini, walaupun apabila Parley ditutup",
  "notify.closedOff": "Dapatkan mesej dan panggilan pada pelayar ini apabila Parley ditutup",
  "notify.testAlert": "Hantar amaran ujian",
  "notify.testAlertSub": "Menghantar satu kepada setiap peranti anda",
  "notify.testAlertOff": "Hidupkan amaran di atas dahulu",
  "notify.testAlertSend": "Hantar",
  "notify.testSent": "Amaran ujian telah dihantar. Ia sepatutnya tiba dalam beberapa saat.",
  "notify.testNone": "Belum ada peranti yang disediakan untuk amaran.",
  "notify.testBody": "Amaran berfungsi pada peranti ini.",
  "notify.blocked": "Disekat dalam tetapan laman pelayar anda",
  "notify.closedUnsupported": "Pelayar ini tidak boleh memaparkan makluman semasa Parley ditutup",
  "notify.messages": "Mesej",
  "notify.messagesSub": "Mesej baharu dalam sembang peribadi",
  "notify.groups": "Kumpulan",
  "notify.groupsSub": "Mesej baharu dalam kumpulan dan pengumuman",
  "notify.calls": "Panggilan",
  "notify.callsSub": "Panggilan suara dan video masuk",
  "clockOff": "Jam peranti anda tersasar {minutes} minit, jadi masa pada mesej yang anda hantar mungkin salah. Hidupkan tarikh dan masa automatik dalam tetapan peranti anda.",
  "appLock.title": "Kunci apl",
  "appLock.note": "Meminta PIN untuk membuka Parley pada peranti ini. Ini bukan kunci telefon anda. Ia disimpan hanya pada peranti ini dan mengunci skrin; sembang kekal seperti biasa.",
  "appLock.onSub": "Hidup. Parley meminta PIN-nya selepas anda tidak aktif untuk seketika",
  "appLock.offSub": "Mati. Parley dibuka tanpa PIN",
  "appLock.setTitle": "Hidupkan kunci apl",
  "appLock.turnOn": "Hidupkan",
  "appLock.on": "Kunci apl dihidupkan",
  "appLock.off": "Kunci apl dimatikan",
  "appLock.change": "Tukar PIN",
  "appLock.changeSub": "Pilih PIN kunci apl yang baharu",
  "appLock.changed": "PIN kunci apl ditukar",
  "appLock.turnOff": "Matikan kunci apl",
  "appLock.offHint": "Masukkan PIN kunci apl untuk mematikannya",
  "appLock.after": "Kunci selepas",
  "appLock.now": "Serta-merta",
  "appLock.oneMinute": "1 minit tidak aktif",
  "appLock.fiveMinutes": "5 minit tidak aktif",
  "appLock.newPin": "PIN baharu",
  "appLock.newPinHint": "4 hingga 6 digit",
  "appLock.again": "Masukkan semula",
  "appLock.currentPin": "PIN semasa",
  "appLock.currentPinHint": "PIN yang anda gunakan sekarang",
  "appLock.enter": "Masukkan PIN anda",
  "appLock.lockedHint": "4 hingga 6 digit",
  "appLock.lockedTitle": "Parley dikunci",
  "appLock.lockedSub": "Masukkan PIN kunci apl untuk membukanya",
  "appLock.unlock": "Buka kunci",
  "appLock.biometric": "Buka kunci dengan cap jari atau wajah",
  "appLock.useBiometric": "Guna cap jari atau wajah",
  "appLock.biometricReason": "Buka kunci Parley",
  "import.media.clear": "Kosongkan media",
  "import.media.clearTitle": "Padam media dari semua peranti anda?",
  "import.media.clearText": "Foto, video dan fail dalam sembang ini akan dialih keluar daripada semua peranti anda. Mesej akan kekal.",
  "import.media.clearConfirm": "Kosongkan media",
  "import.media.cleared": "Media dipadam",
  "chats.callLog": "Sejarah panggilan",
  "chats.fullQuality": "Hantar foto dalam kualiti penuh",
  "chats.fullQualitySub": "Foto mengekalkan saiz dan perincian asalnya",
  "chats.callLogOff": "Sejarah panggilan disimpan sehingga dipadamkan",
  "chats.callLogOn": "Log panggilan dipadam selepas {length}",
  "chats.callLogNote": "Panggilan lama dipadam secara automatik.",
  "notify.reactions": "Reaksi",
  "notify.reactionsSub": "Apabila seseorang bertindak balas kepada mesej anda",
  "notify.previews": "Tunjukkan pratonton",
  "notify.previewsSub": "Tunjukkan teks mesej baharu dalam makluman",
  "notify.sounds": "Bunyi",
  "notify.soundsSub": "Bunyi bersama setiap makluman",
  "notify.permGranted": "Dihidupkan semasa Parley dibuka dalam tab lain",
  "notify.permUnsupported": "Tidak disokong dalam pelayar ini",
  "notify.permDefault": "Benarkan makluman dipaparkan apabila anda berada di tempat lain",
  "notify.desktop": "Makluman desktop",
  "notify.allow": "Benarkan",
  "notify.on": "Hidup",
  "notify.off": "Mati",
  "notify.closed": "Makluman apabila Parley ditutup",
  "notify.sendFor": "Hantar makluman kepada saya untuk",
  "notify.tone": "Nada mesej",
  "notify.play": "Main {tone}",
  "notify.toneOn": "Dimainkan apabila mesej tiba semasa Parley dibuka, melainkan sembang itu sedang dipaparkan atau disenyapkan.",
  "notify.toneOff": "Bunyi dimatikan, jadi mesej tiba secara senyap. Hidupkan Bunyi di atas untuk mendengar nada ini.",
  "notify.footer": "Makluman desktop dipaparkan semasa Parley dibuka dalam tab latar belakang. Makluman apabila Parley ditutup ditetapkan bagi setiap pelayar. Pada iPhone dan iPad, tambahkan Parley ke Skrin Utama dahulu, kemudian hidupkannya di sana.",
  "tone.glass": "Kaca",
  "tone.glassHint": "Dua ketukan terang",
  "tone.pop": "Pop", // en
  "tone.popHint": "Bunyi naik yang pantas",
  "tone.chime": "Loceng",
  "tone.chimeHint": "Tiga nota naik",
  "tone.drop": "Titisan",
  "tone.dropHint": "Titisan air jatuh",
  "tone.silent": "Senyap",
  "tone.silentHint": "Tiada bunyi",
  "storage.saved": "Disimpan untuk akaun anda",
  "storage.chats": "Sembang",
  "storage.texts": "Mesej teks",
  "storage.media": "Foto, nota suara dan pelekat",
  "storage.documents": "Dokumen",
  "storage.none": "Tiada",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "Status",
  "storage.statusesValue": "{mine} milik anda · {others} daripada orang lain",
  "storage.calls": "Entri log panggilan",
  "storage.note": "Sembang disimpan pada pelayan Parley, jadi setiap peranti yang anda log masuk memaparkannya.",
  "storage.sent": "Dihantar",
  "storage.received": "Diterima",
  "storage.mediaSent": "Foto, video, nota suara dan fail yang dihantar",
  "storage.mediaReceived": "Foto, video, nota suara dan fail yang diterima",
  "storage.lessData": "Gunakan data kurang untuk panggilan",
  "storage.lessDataOn": "Kualiti lebih rendah, data kurang",
  "storage.lessDataOff": "Kualiti penuh",
  "storage.lessDataNote": "Merendahkan kualiti panggilan supaya panggilan menggunakan kurang data mudah alih.",
  "storage.usage": "Penggunaan rangkaian",
  "storage.usageNote": "Dikira sejak {date}. Panggilan tidak termasuk.",
  "storage.resetUsage": "Tetapkan semula statistik",
  "storage.power": "Penjimatan kuasa",
  "storage.powerOff": "Mati",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Automatik",
  "storage.powerNote": "Menghentikan kebanyakan gerakan dan imej supaya Parley menggunakan kurang bateri.",
  "storage.powerAutoNote": "Hidup sendiri apabila bateri di bawah {percent} dan tidak sedang dicas.",
  "storage.powerAutoNow": "Hidup sekarang: bateri berada pada {percent}.",
  "storage.powerAutoUnknown": "Pelayar ini tidak memberitahu tahap cas bateri, jadi Automatik kekal mati di sini.",
  "a11y.motion": "Pergerakan dan kontras",
  "a11y.reduceMotion": "Kurangkan pergerakan",
  "a11y.reduceMotionSub": "Matikan kebanyakan animasi",
  "a11y.highContrast": "Kontras tinggi",
  "a11y.highContrastSub": "Sempadan dan teks yang lebih tegas",
  "a11y.textSize": "Saiz teks",
  "a11y.sizeDefault": "Lalai",
  "a11y.sizeLarger": "Lebih besar",
  "a11y.sizeLargest": "Paling besar",
  "a11y.textNote": "Teks membesar di seluruh aplikasi.",
  "help.setupSub": "Nama dan foto anda, sembang untuk dibawa masuk dan pemberitahuan",
  "help.shortcutsSub": "Cari, sembang baharu, diarkibkan, menghantar",
  "help.questions": "Soalan lazim",
  "help.q1": "Bagaimana saya mencari seseorang?",
  "help.a1": "Ketik butang tulis dalam Sembang dan cari mengikut nama, nama pengguna atau nombor telefon. Seseorang hanya muncul jika mereka mempunyai akaun Parley.",
  "help.q2": "Bagaimana saya memulakan kumpulan?",
  "help.a2": "Ketik butang tulis, pilih Kumpulan baharu, pilih orang, kemudian namakannya.",
  "help.q3": "Apakah komuniti?",
  "help.a3": "Komuniti mempunyai saluran pengumuman yang hanya admin menghantar mesej di dalamnya, dan sebarang kumpulan yang dimulakan oleh ahlinya. Sertai salah satu daripada Komuniti.",
  "help.q4": "Bagaimana panggilan yang dijadualkan berfungsi?",
  "help.a4": "Buka Panggilan dan ketik Jadualkan, atau ketik Jadualkan dalam maklumat seseorang. Pilih siapa, hari dan masa. Parley mengingatkan anda lima minit sebelumnya, dan panggilan bermula daripada kadnya di bawah Akan datang.",
  "help.q5": "Bagaimana panggilan kumpulan berfungsi?",
  "help.a5": "Ketik butang panggilan dalam kumpulan. Panggilan suara atau video berdering kepada semua orang di dalamnya yang lapang; sembang suara tidak berdering kepada sesiapa dan orang lain menyertai bila-bila masa mereka mahu. Sesiapa dalam kumpulan boleh menyertai panggilan yang sedang berlangsung daripada sepanduk di bahagian atas sembang. Sehingga 64 orang.",
  "help.q6": "Bagaimana saya menyembunyikan sembang?",
  "help.a6": "Buka skrin maklumatnya dan hidupkan Kunci sembang. Ia berpindah ke Sembang berkunci di bahagian atas Sembang, yang dibuka dengan PIN anda.",
  "help.version": "Parley {version}", // en
  "home.pick": "Pilih satu bahagian untuk melihat dan menukar tetapannya.",
  "chats.theme": "Tema sembang",
  "wallpaper.plain": "Biasa",
  "wallpaper.photo": "Foto anda",
  "wallpaper.upload": "Muat naik foto",
  "wallpaper.change": "Tukar foto",
  "wallpaper.uploading": "Sedang memuat naik foto…",
  "wallpaper.photoSet": "Foto ditetapkan sebagai tema sembang",
  "wallpaper.photoRemoved": "Foto dialih keluar",
  "wallpaper.remove": "Alih keluar foto",
  "privacy.seen": "Apa yang dilihat orang lain",
  "privacy.seenNote": "Kenalan saya ialah orang yang pernah anda bersembang atau panggil.",
  "privacy.everyoneSub": "Sesiapa sahaja di Parley",
  "privacy.contactsSub": "Orang yang anda pernah bersembang atau memanggil",
  "privacy.hiddenSub": "Disembunyikan daripada semua orang",
  "privacy.noAddSub": "Tiada sesiapa boleh menambah anda",
  "privacy.photoNote": "Orang yang tidak dapat melihat foto anda akan melihat inisial anda.",
  "privacy.blockedTitle": "Disekat",
  "privacy.blockedNote": "Orang yang disekat tidak boleh menghantar mesej, memanggil atau melihat profil anda.",
  "privacy.howToBlock": "Untuk menyekat seseorang, buka maklumat sembang mereka.",
  "privacy.unblock": "Nyahsekat",
  "privacy.unblockName": "Nyahsekat {name}",
  "notify.style": "Gaya makluman",
  "home.invite": "Jemput rakan",
  "home.inviteSub": "Hantar pautan Parley kepada seseorang",
  "home.inviteText": "Sertai saya di Parley",
  "help.feedbackSub": "Beritahu pasukan apa yang berfungsi dan apa yang tidak",
  "help.privacy": "Dasar privasi",
  "help.privacySub": "Cara Parley mengendalikan data anda",
  "section.manageStorage": "Urus storan",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "Apabila dimatikan, foto dikecilkan sebelum dihantar.",
  "storage.device": "Pada peranti ini",
  "storage.manage": "Urus storan",
  "storage.manageSub": "{size} media pada peranti ini",
  "storage.manageSubNone": "Belum ada media disimpan pada peranti ini",
  "storage.network": "Rangkaian",
  "autoDownload.title": "Muat turun automatik media",
  "autoDownload.mobile": "Apabila menggunakan data mudah alih",
  "autoDownload.wifi": "Apabila disambungkan pada Wi-Fi",
  "autoDownload.none": "Tiada media",
  "autoDownload.all": "Semua media",
  "autoDownload.photos": "Foto",
  "autoDownload.audio": "Audio", // en
  "autoDownload.videos": "Video",
  "autoDownload.documents": "Dokumen",
  "autoDownload.audioSub": "Mesej suara dan fail audio",
  "autoDownload.documentsSub": "Disimpan pada peranti ini, jadi ia dibuka serta-merta",
  "autoDownload.note": "Media anda sendiri sentiasa dipaparkan. Komputer sentiasa dikira sebagai Wi-Fi.",
  "autoDownload.sheetNote": "Apa yang ditandakan dimuat turun sendiri pada rangkaian ini. Yang lain menunggu ketikan.",
  "quality.title": "Kualiti muat naik media",
  "quality.row": "Foto dan video",
  "quality.standard": "Kualiti standard",
  "quality.standardSub": "Lebih kecil dan lebih cepat dihantar, terbaik untuk data mudah alih",
  "quality.hd": "Kualiti HD",
  "quality.hdSub": "Lebih tajam, dan kira-kira empat kali ganda lebih besar",
  "quality.note": "Setiap foto dan video masih boleh dihantar dengan cara lain: ketik HD sebelum anda menghantarnya.",
  "manage.onDevice": "Media pada peranti ini",
  "manage.legendMedia": "Media", // en
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Storan yang diberikan pelayar ini kepada Parley: {media} media, {other} data lain, {free} kosong",
  "manage.honest": "Memadam di sini hanya mengosongkan ruang pada peranti ini. Fail dimuat turun semula apabila anda membukanya.",
  "manage.review": "Semak dan padam item",
  "manage.large": "Lebih besar daripada 5 MB",
  "manage.chats": "Sembang",
  "manage.statuses": "Kemas kini status",
  "manage.other": "Other media",
  "manage.otherSub": "Daripada sembang yang tidak dibuka pelayar ini kebelakangan ini",
  "manage.count_one": "{count} fail · {size}",
  "manage.count_other": "{count} fail · {size}",
  "manage.files_one": "{count} fail",
  "manage.files_other": "{count} fail",
  "manage.emptyTitle": "Belum ada apa-apa disimpan di sini",
  "manage.emptyText": "Media yang anda buka disimpan pada peranti ini, jadi ia tidak dimuat turun dua kali.",
  "manage.sort": "Isih",
  "manage.largest": "Terbesar",
  "manage.newest": "Terbaharu",
  "manage.selectAll": "Pilih semua",
  "manage.selectNone": "Nyahpilih semua",
  "manage.selected_one": "{count} dipilih · {size}",
  "manage.selected_other": "{count} dipilih · {size}",
  "manage.delete": "Padam daripada peranti ini",
  "manage.deleteTitle_one": "Padam {count} fail daripada peranti ini?",
  "manage.deleteTitle_other": "Padam {count} fail daripada peranti ini?",
  "manage.deleteBody": "Ia kekal dalam sembang. Ia dimuat turun semula daripada pelayan Parley apabila anda membukanya.",
  "manage.freeUp": "Kosongkan ruang",
  "manage.freeUpTitle": "Kosongkan {size}?",
  "manage.freeUpBody": "Mesej kekal. Foto, video, mesej suara dan dokumen sembang ini keluar daripada peranti ini, dan dimuat turun semula apabila anda membukanya.",
  "manage.freed": "{size} dikosongkan",
  "manage.pick": "Pilih {name}",
  "manage.chatEmpty": "Tiada apa-apa daripada sembang ini pada peranti ini",
  "manage.back": "Kembali ke Urus storan",
  "manage.file": "Fail",
  "section.payments": "Pembayaran",
  "home.paymentsSub": "ID UPI anda untuk permintaan pembayaran",
  "payments.yourId": "ID UPI anda",
  "payments.idLabel": "ID UPI",
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "Masukkan ID UPI seperti name@bank.",
  "payments.nameLabel": "Nama yang ditunjukkan kepada pembayar",
  "payments.sealedNote": "Disulitkan untuk peranti anda sendiri. Orang lain hanya melihatnya pada kad pembayaran yang anda hantar kepada mereka.",
  "payments.saved": "ID UPI disimpan",
  "payments.cantSave": "Peranti ini belum dapat menyimpannya. Buka Parley pada salah satu peranti anda yang lain, kemudian cuba lagi.",
  "payments.emptyTitle": "Tambah ID UPI anda",
  "payments.emptyBody": "Supaya orang boleh membayar anda daripada permintaan pembayaran, dalam aplikasi UPI mereka sendiri. Ia disulitkan untuk peranti anda; orang lain hanya melihatnya pada kad yang anda hantar kepada mereka.",
  "payments.add": "Tambah ID UPI",
  "payments.change": "Tukar ID UPI",
  "payments.shownAs": "Dipaparkan sebagai {name}",
  "payments.idNote": "Permintaan pembayaran yang anda hantar membawa ID UPI ini, disulitkan dalam kad.",
  "payments.showQr": "Tunjukkan QR UPI saya",
  "payments.showQrSub": "Kod yang boleh diimbas sesiapa untuk membayar anda",
  "payments.qrLabel": "Kod QR UPI untuk membayar {name}",
  "payments.qrScan": "Imbas dengan mana-mana aplikasi UPI untuk membayar",
  "payments.remove": "Alih keluar ID UPI",
  "payments.removeTitle": "Alih keluar ID UPI anda?",
  "payments.removeBody": "Ia dialih keluar daripada semua peranti anda. Kad yang telah anda hantar mengekalkan ID UPI yang dibawanya.",
  "payments.lockedTitle": "Disimpan pada peranti anda yang lain",
  "payments.lockedSub": "Disulitkan supaya hanya peranti anda yang boleh membacanya",
  "payments.lockedNote": "Ia dipaparkan di sini sebaik sahaja salah satu peranti anda yang lain dengan Parley dibuka menghantar kuncinya kepada peranti ini.",
  "payments.lockedForm": "ID UPI anda yang disimpan disulitkan untuk peranti anda yang lain dan belum dapat dibaca di sini. Buka Parley pada salah satu daripadanya, atau taip di sini.",
  "payments.howTitle": "Cara pembayaran berfungsi",
  "payments.how1": "Lampir → Pembayaran dalam sembang meminta seseorang membayar anda, membahagi bil dalam kumpulan, atau membayar seseorang. Bayar dengan UPI membuka aplikasi UPI pembayar sendiri dengan jumlah yang telah diisi; pada komputer ia menunjukkan kod QR UPI untuk diimbas.",
  "payments.how2": "Parley tidak memindahkan wang dan tidak dapat melihat pembayaran. “Saya telah membayar” dan “Diterima” ialah apa yang diketik orang pada kad, jadi semak aplikasi UPI atau bank anda untuk memastikan.",
  "payments.how3": "Kad disulitkan hujung ke hujung: pelayan tidak pernah melihat jumlah, nota atau ID UPI sesiapa.",
  "import.auto": "Setiap sembang dalam fail dibawa masuk serentak. Parley mencari nama anda dalam setiap satu.",
  "import.source.whatsapp": "Pilih .zip atau .txt yang anda eksport",
  "import.source.telegram": "Pilih result.json yang anda eksport",
  "chatBackup.downloaded": "Dimuat turun",
  "chats.callLogKeep": "Simpan sehingga dipadam",
  "chats.callLogKeepSub": "Panggilan kekal sehingga anda memadamnya.",
  "chats.callLogDay": "1 hari",
  "chats.callLogDaySub": "Panggilan dipadam selepas sehari.",
  "chats.callLogWeek": "1 minggu",
  "chats.callLogWeekSub": "Panggilan dipadam selepas seminggu.",
  "chats.callLogQuarter": "3 bulan",
  "chats.callLogQuarterSub": "Panggilan dipadam selepas tiga bulan.",
  "data.downloadAction": "Muat turun",
  "data.started": "Muat turun dimulakan",
  "data.preparing": "Menyediakan muat turun anda",
  "notify.status": "Status", // en
  "notify.statusSub": "Makluman apabila seseorang menyebut anda dalam kemas kini status",
  "notify.outgoingSound": "Bunyi untuk mesej keluar",
  "notify.outgoingSoundSub": "Memainkan nada sembang apabila anda menghantar mesej",
  "security.title": "Keselamatan",
  "security.notify": "Pemberitahuan keselamatan",
  "appearance.themeAuto": "Automatik",
  "appearance.themeNote": "Automatik mengikut tetapan terang atau gelap telefon anda.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "Dapatkan makluman pada peranti anda yang lain apabila akaun anda log masuk di tempat baharu.",
  "security.alertTitle": "Log masuk baharu ke akaun anda",
  "security.alertBody": "{device}. Jika ini bukan anda, log keluarkannya dalam Tetapan → Peranti dipautkan.",
  "strict.group": "Mod ketat",
  "strict.title": "Mod ketat",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "Untuk sesiapa yang mungkin disasarkan: wartawan, aktivis, tokoh awam, atau seseorang yang diganggu.",
  "strict.onNote": "Tetapan yang diubahnya ditahan semasa ia hidup. Mematikannya mengembalikannya seperti asal.",
  "strict.held": "Mod ketat menetapkan ini. Matikannya untuk mengubahnya.",
  "strict.heldShort": "Mati semasa mod ketat dihidupkan",
  "strict.askTitle": "Hidupkan mod ketat?",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "Pemberitahuan keselamatan kekal hidup",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "Hidupkan",
  "strict.turnedOn": "Mod ketat dihidupkan",
  "strict.turnedOff": "Mod ketat dimatikan. Tetapan anda dikembalikan seperti asal.",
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
