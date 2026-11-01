import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const id: Translation<typeof en> = {
  "import.contacts.title": "Kontak dari file",
  "import.contacts.text": "Gunakan file kontak (.vcf) dari ponsel, iCloud, atau Google Contacts Anda.",
  "import.contacts.choose": "Pilih file kontak",
  "import.contacts.count_one": "{count} kontak dengan nomor",
  "import.contacts.count_other": "{count} kontak dengan nomor",
  "import.contacts.find": "Cari di Parley",
  "import.contacts.error": "File ini tidak memiliki kontak dengan nomor.",
  "import.row.title": "Impor chat",
  "import.row.sub": "Impor chat dari WhatsApp atau Telegram",
  "import.title": "Chat yang diimpor",
  "import.empty.title": "Belum ada chat yang diimpor",
  "import.empty.text": "Chat yang Anda impor dienkripsi secara end-to-end. Chat tampil di semua perangkat Anda, dan Parley tidak dapat membacanya.",
  "import.count_one": "{count} pesan",
  "import.count_other": "{count} pesan",
  "import.files_one": "{count} file",
  "import.files_other": "{count} file",
  "import.choose": "Pilih file",
  "import.another": "Pilih file lain",
  "import.reading": "Membaca file…",
  "import.review.title": "Pilih chat yang akan diimpor",
  "import.review.text": "Centang chat yang mau diimpor. Lalu pilih namamu di setiap chat.",
  "import.review.me": "Yang mana namamu?",
  "import.review.notSure": "Tidak yakin",
  "import.review.import_one": "Impor {count} chat",
  "import.review.import_other": "Impor {count} chat",
  "import.review.none": "Pilih chat",
  "import.saving": "Mengimpor… {done} dari {total}",
  "import.done.title": "Chat berhasil diimpor",
  "import.done.text": "Chat sudah ada di sini, dan akan sampai ke perangkat Anda yang lain saat disinkronkan.",
  "import.missing_one": "{count} file tidak ada dalam ekspor, jadi tidak bisa ditampilkan.",
  "import.missing_other": "{count} file tidak ada dalam ekspor, jadi tidak bisa ditampilkan.",
  "import.error.notExport": "Ini bukan ekspor dari WhatsApp atau Telegram.",
  "import.error.read": "Parley tidak bisa membaca file itu.",
  "import.viewer.note": "Dienkripsi secara end-to-end. Parley tidak dapat membaca chat ini, dan chat tampil di semua perangkat Anda.",
  "import.syncing": "Mengirim ke perangkat Anda yang lain…",
  "import.media.missing": "Tidak ada dalam ekspor",
  "import.media.open": "Buka",
  "import.remove": "Hapus chat",
  "import.remove.title": "Hapus chat ini?",
  "import.remove.text": "Chat dihapus dari perangkat ini dan perangkat Anda yang lain. File ekspor Anda tidak berubah.",
  "import.remove.confirm": "Hapus",
  "import.how.title": "Cara mengekspor",
  "import.how.whatsapp": "Di WhatsApp, buka chat lalu pilih Ekspor chat. Pilih Sertakan media untuk membawa foto dan pesan suara, lalu simpan file.",
  "import.how.telegram": "Di Telegram Desktop, pilih Ekspor riwayat chat lalu pilih JSON. Setelah itu, pilih file tersebut di sini.",
  "privacy.messagesQuestion": "Siapa yang bisa mengirimi Anda pesan",
  "privacy.messagesNote": "Orang yang tidak bisa mengirim pesan kepada Anda akan diberi tahu saat mencoba memulai chat.",
  "privacy.noMessagesSub": "Tidak ada yang bisa memulai chat dengan Anda",
  "backup.sub": "Simpan pesan Anda dalam file yang hanya bisa dibuka dengan frasa sandi Anda",
  "backup.saveTitle": "Simpan cadangan",
  "backup.saveBody": "Parley menulis pesan yang sudah dibaca browser ini ke dalam satu file, lalu mengenkripsinya dengan frasa sandi Anda. Parley tidak menyimpan file ini. Jika frasa sandi hilang, cadangan tidak dapat dibuka.",
  "backup.passphrase": "Frasa sandi",
  "backup.again": "Ketik ulang",
  "backup.save": "Simpan cadangan",
  "backup.saving": "Membuat cadangan…",
  "backup.saved_one": "Cadangan {count} pesan tersimpan.",
  "backup.saved_other": "Cadangan {count} pesan tersimpan.",
  "backup.restoreTitle": "Pulihkan cadangan",
  "backup.restoreBody": "Pilih file cadangan dan masukkan frasa sandinya. Pesan akan kembali ke browser ini, dan halaman dimuat ulang.",
  "backup.file": "File cadangan",
  "backup.restore": "Pulihkan",
  "backup.restoring": "Memulihkan…",
  "backup.restored_one": "{count} pesan dipulihkan. Memuat ulang…",
  "backup.restored_other": "{count} pesan dipulihkan. Memuat ulang…",
  "section.chatBackup": "Cadangan chat",
  "chatBackup.row": "Cadangan chat",
  "chatBackup.rowOff": "Mati",
  "chatBackup.rowLast": "Cadangan terakhir: {when}",
  "chatBackup.rowNone": "Aktif, cadangan pertama belum selesai",
  "chatBackup.offTitle": "Cadangkan chat Anda",
  "chatBackup.offBody": "Dapatkan kembali pesan Anda jika ponsel hilang atau diganti, tanpa perlu perangkat lain. Hanya kunci pemulihan atau passkey Anda yang bisa membuka cadangan. Parley tidak bisa.",
  "chatBackup.turnOn": "Aktifkan pencadangan",
  "chatBackup.onTitle": "Chat Anda sudah dicadangkan",
  "chatBackup.noneYetTitle": "Pencadangan aktif",
  "chatBackup.noneYet": "Cadangan pertama belum selesai.",
  "chatBackup.lastBackup": "Cadangan terakhir",
  "chatBackup.size": "Ukuran",
  "chatBackup.when": "{day}, {time}",
  "chatBackup.madeHere": "Dibuat di perangkat ini",
  "chatBackup.madeOn": "Dibuat di {device}",
  "chatBackup.otherDevice": "{device} yang membuat cadangan Anda. Cadangkan sekarang agar cadangan dibuat di perangkat ini.",
  "chatBackup.deviceGone": "Perangkat yang membuat cadangan Anda sudah keluar. Cadangkan sekarang untuk melanjutkan dari perangkat ini.",
  "chatBackup.olderOnServer": "Server Parley mencatat cadangan yang lebih lama daripada cadangan terakhir yang dibuat perangkat ini, jadi cadangan baru perlu dibuat sekarang.",
  "chatBackup.backUpNow": "Cadangkan sekarang",
  "chatBackup.preparing": "Menyegel pesan Anda…",
  "chatBackup.backingUp": "Mencadangkan… {percent}",
  "chatBackup.sent": "{size} terkirim, dienkripsi secara end-to-end",
  "chatBackup.finishing": "Menyelesaikan…",
  "chatBackup.doneToast": "Chat Anda sudah dicadangkan.",
  "chatBackup.settings": "Pencadangan",
  "chatBackup.frequency": "Cadangkan otomatis",
  "chatBackup.daily": "Harian",
  "chatBackup.dailySub": "Sekali sehari, saat Parley terbuka",
  "chatBackup.weekly": "Mingguan",
  "chatBackup.weeklySub": "Sekali seminggu, saat Parley terbuka",
  "chatBackup.monthly": "Bulanan",
  "chatBackup.monthlySub": "Sekali sebulan, saat Parley terbuka",
  "chatBackup.off": "Mati",
  "chatBackup.offSub": "Hanya saat Anda mengetuk Cadangkan sekarang",
  "chatBackup.videos": "Sertakan video",
  "chatBackup.videosOn": "Video bisa diputar di ponsel baru",
  "chatBackup.videosOff": "Video tetap terkunci di ponsel baru",
  "chatBackup.wifi": "Cadangkan hanya lewat Wi-Fi",
  "chatBackup.wifiOn": "Pencadangan otomatis menunggu Wi-Fi",
  "chatBackup.wifiOff": "Pencadangan otomatis juga memakai data seluler",
  "chatBackup.settingsNote": "Cadangan berisi teks pesan Anda dan kunci untuk foto, video, dan dokumen Anda. File-nya sendiri tetap tersegel di server Parley, jadi ukuran cadangan tetap kecil.",
  "chatBackup.protection": "Enkripsi end-to-end",
  "chatBackup.byKey": "Dilindungi dengan kunci pemulihan",
  "chatBackup.byKeySub": "Dibuka dengan kunci 64 angka Anda",
  "chatBackup.byPasskey": "Dilindungi dengan passkey",
  "chatBackup.byPasskeySub": "Dibuka dengan sidik jari, wajah, atau kunci layar Anda",
  "chatBackup.protectionNote": "Parley tidak bisa membuka cadangan Anda atau mereset kuncinya. Tanpa kunci pemulihan atau passkey Anda, cadangan tidak bisa dipulihkan.",
  "chatBackup.changeTitle": "Ubah perlindungan",
  "chatBackup.changeKey": "Ganti kunci pemulihan",
  "chatBackup.changeKeySub": "Dapatkan kunci baru. Kunci lama tidak berlaku lagi.",
  "chatBackup.usePasskey": "Gunakan passkey saja",
  "chatBackup.usePasskeySub": "Buka dengan sidik jari, wajah, atau kunci layar Anda",
  "chatBackup.useKey": "Gunakan kunci pemulihan saja",
  "chatBackup.useKeySub": "Kunci 64 angka yang berfungsi di ponsel mana pun",
  "chatBackup.changeNote": "Cadangan Anda langsung disegel ulang. Perlindungan lama tidak berlaku lagi setelah itu selesai.",
  "chatBackup.restoreRow": "Pulihkan dari cadangan",
  "chatBackup.restoreRowSub": "Kembalikan pesan dari cadangan Anda ke perangkat ini",
  "chatBackup.fileGroup": "File cadangan",
  "chatBackup.fileRow": "File cadangan",
  "chatBackup.turnOff": "Matikan pencadangan",
  "chatBackup.turnOffSub": "Menghapus cadangan Anda dari server Parley",
  "chatBackup.turnOffTitle": "Matikan cadangan chat?",
  "chatBackup.turnOffBody": "Cadangan Anda akan langsung dihapus dari server Parley. Pesan di perangkat Anda tetap ada.",
  "chatBackup.turnOffAction": "Matikan",
  "chatBackup.turnedOff": "Cadangan chat dimatikan. Cadangan Anda sudah dihapus.",
  "chatBackup.protectTitle": "Lindungi cadangan Anda",
  "chatBackup.protectBody": "Pilih apa yang bisa membuka cadangan Anda. Parley tidak bisa membukanya, dan tidak bisa meresetnya untuk Anda.",
  "chatBackup.passkeyOption": "Passkey",
  "chatBackup.passkeyOptionSub": "Sidik jari, wajah, atau kunci layar Anda. Paling cocok jika passkey Anda ikut pindah ke ponsel baru.",
  "chatBackup.passkeyNo": "Browser ini tidak bisa mengunci cadangan dengan passkey.",
  "chatBackup.keyOption": "Kunci pemulihan 64 angka",
  "chatBackup.keyOptionSub": "Catat atau simpan di pengelola kata sandi. Berfungsi di ponsel mana pun.",
  "chatBackup.recommended": "Disarankan",
  "chatBackup.continue": "Lanjutkan",
  "chatBackup.keyTitle": "Kunci pemulihan Anda",
  "chatBackup.keyBody": "Catat atau simpan di tempat yang aman, jauh dari ponsel ini. Anda memerlukannya untuk memulihkan chat, dan Parley tidak bisa menampilkannya lagi.",
  "chatBackup.keyAria": "Kunci pemulihan, 16 kelompok berisi 4 angka",
  "chatBackup.copy": "Salin",
  "chatBackup.copied": "Kunci disalin. Tempelkan di tempat yang aman.",
  "chatBackup.download": "Simpan sebagai file",
  "chatBackup.saved": "Sudah saya simpan",
  "chatBackup.group": "Kelompok {n}",
  "chatBackup.groupDigits": "Kelompok {n}: {digits}",
  "chatBackup.confirmTitle": "Konfirmasi kunci Anda",
  "chatBackup.confirmBody": "Ketik kelompok {a} dan {b} dari kunci pemulihan Anda, untuk memastikan Anda menyimpannya.",
  "chatBackup.confirmWrong": "Itu tidak cocok dengan kunci Anda. Periksa kedua kelompok itu dan coba lagi.",
  "chatBackup.showAgain": "Tampilkan kunci",
  "chatBackup.confirm": "Aktifkan pencadangan",
  "chatBackup.confirmChange": "Gunakan kunci baru",
  "chatBackup.passkeyWaiting": "Gunakan passkey Anda untuk mengunci cadangan…",
  "chatBackup.passkeyName": "Cadangan chat",
  "chatBackup.keyFileTitle": "Cadangan chat Parley: kunci pemulihan untuk @{handle}",
  "chatBackup.keyFileNote": "Simpan ini di tempat yang aman, jauh dari ponsel Anda. Kunci ini membuka cadangan chat Anda, dan Parley tidak bisa meresetnya.",
  "chatBackup.restoreTitle": "Pulihkan chat Anda",
  "chatBackup.restoreFrom": "Cadangan dari {when}",
  "chatBackup.restoreSize": "{size}, dibuat di {device}",
  "chatBackup.restoreBody": "Masukkan kunci pemulihan yang Anda simpan saat mengaktifkan pencadangan.",
  "chatBackup.restorePasskeyBody": "Cadangan ini dikunci dengan passkey. Gunakan passkey itu untuk memulihkan chat Anda.",
  "chatBackup.keyLabel": "Kunci pemulihan",
  "chatBackup.keyPlaceholder": "64 angka",
  "chatBackup.keyCount": "{count} dari 64 angka",
  "chatBackup.restore": "Pulihkan",
  "chatBackup.restorePasskey": "Pulihkan dengan passkey",
  "chatBackup.notNow": "Nanti saja",
  "chatBackup.checking": "Memeriksa kunci Anda…",
  "chatBackup.downloading": "{got} dari {total}",
  "chatBackup.restoring": "Memulihkan… {percent}",
  "chatBackup.restoredTitle": "Chat dipulihkan",
  "chatBackup.restored_one": "{count} pesan kembali dari cadangan Anda.",
  "chatBackup.restored_other": "{count} pesan kembali dari cadangan Anda.",
  "chatBackup.restoredNone": "Semua isi cadangan Anda sudah ada di perangkat ini.",
  "chatBackup.restoredNote": "Pesan yang masuk setelah {when} tampil sebagai “Menunggu pesan ini” sampai Anda mengetuk Minta lagi, agar ponsel pengirim mengirimkannya lagi.",
  "chatBackup.close": "Selesai",
  "chatBackup.unlockTitle": "Cadangkan dari perangkat ini",
  "chatBackup.unlockBody": "Masukkan kunci pemulihan Anda sekali, agar perangkat ini bisa membuat cadangan Anda.",
  "chatBackup.unlockPasskeyBody": "Gunakan passkey Anda sekali, agar perangkat ini bisa membuat cadangan Anda.",
  "chatBackup.unlock": "Lanjutkan",
  "chatBackup.unlockPasskey": "Gunakan passkey",
  "chatBackup.offerOther": "Anda juga bisa menyetujui perangkat ini dari ponsel atau komputer yang sudah masuk.",
  "back": "Kembali ke pengaturan",
  "title": "Pengaturan",
  "section.account": "Akun",
  "section.privacy": "Privasi",
  "section.devices": "Perangkat tertaut",
  "section.chats": "Chat",
  "section.notifications": "Notifikasi",
  "section.appearance": "Tampilan",
  "section.accessibility": "Aksesibilitas",
  "section.storage": "Data Anda",
  "section.help": "Bantuan dan tentang",
  "section.notFound": "Tidak ditemukan",
  "section.missing": "Halaman pengaturan itu tidak ada.",
  "appearance.theme": "Tema",
  "appearance.themeLight": "Terang",
  "appearance.themeDark": "Gelap",
  "appearance.languageHint": "Menu dan label langsung berubah. Pesan tetap dalam bahasa saat ditulis.",
  "home.aboutEmpty": "Tambahkan keterangan tentang Anda",
  "home.accountSub": "Profil, nama pengguna, kata sandi",
  "home.privacySub": "Terakhir dilihat, tanda baca",
  "home.devicesSub": "Tempat Anda masuk",
  "home.chatsSub": "Cadangan, riwayat, kualitas foto",
  "home.notificationsSub": "Pesan, grup, dan panggilan",
  "home.accessibilitySub": "Tema, ukuran teks, bahasa",
  "home.helpSub": "Pertanyaan, laporan bug, privasi",
  "home.signOut": "Keluar",
  "home.signingOut": "Sedang keluar…",
  "home.signOutTitle": "Keluar dari Parley?",
  "home.signOutBody": "Browser ini akan melupakan chat dan kunci Anda. Anda bisa masuk lagi kapan saja.",
  "home.signOutAction": "Keluar",
  "home.signedInAs": "Masuk sebagai {handle}",
  "account.photoUpdated": "Foto profil diperbarui",
  "account.photoRemoved": "Foto profil dihapus",
  "account.name": "Nama",
  "account.about": "Tentang",
  "account.saveProfile": "Simpan profil",
  "account.profileSaved": "Profil disimpan",
  "account.saving": "Menyimpan…",
  "profile.editName": "Ubah nama",
  "profile.editAbout": "Ubah tentang",
  "profile.addAbout": "Tulis sesuatu tentang Anda",
  "profile.hint": "Ketuk nama, keterangan, atau spanduk Anda untuk mengubahnya.",
  "profile.bannerUpdated": "Spanduk diperbarui",
  "profile.bannerRemoved": "Spanduk dihapus",
  "qr.open": "Kode QR",
  "qr.title": "Kode QR",
  "qr.mine": "Kode saya",
  "qr.scan": "Pindai kode",
  "qr.contact": "Kontak Parley",
  "qr.codeLabel": "Kode QR untuk mengirim pesan ke {name} di Parley",
  "qr.private": "Kode QR Anda bersifat pribadi. Siapa pun yang Anda beri kode ini bisa memindainya untuk mengirim pesan kepada Anda, meskipun hanya kontak Anda yang bisa mengirim pesan.",
  "qr.copyLink": "Salin tautan",
  "qr.copied": "Tautan disalin",
  "qr.shareText": "Kirim pesan ke {name} di Parley",
  "qr.reset": "Atur ulang kode QR",
  "qr.resetTitle": "Atur ulang kode QR Anda?",
  "qr.resetBody": "Kode QR dan tautan Anda saat ini tidak akan berfungsi lagi. Siapa pun yang memilikinya akan memerlukan kode baru Anda.",
  "qr.resetAction": "Atur ulang",
  "qr.resetDone": "Kode QR diatur ulang",
  "qr.pointCamera": "Arahkan kamera ke kode QR Parley",
  "qr.scanHint": "Pindai kode QR Parley seseorang untuk melihat siapa dia dan mengirim pesan kepadanya.",
  "qr.fromPhoto": "Pindai dari foto",
  "qr.scanAgain": "Pindai lagi",
  "qr.reading": "Membaca foto…",
  "bump.open": "Bump untuk berbagi",
  "bump.title": "Bump untuk berbagi",
  "bump.listenTitle": "Dekatkan ponsel satu sama lain",
  "bump.timeout": "Tidak ada ponsel yang cukup dekat",
  "bump.again": "Coba lagi",
  "bump.noSound": "Browser ini tidak bisa berbagi lewat suara",
  "bump.micOff": "Izinkan mikrofon untuk Parley agar bisa bump",
  "bump.save": "Simpan kontak",
  "bump.notNow": "Nanti saja",
  "bump.saved": "Disimpan ke kontak Anda",
  "username.title": "Nama pengguna",
  "username.changed": "Nama pengguna Anda sekarang {handle}",
  "username.wait": "Anda baru saja mengubah nama pengguna. Anda bisa mengubahnya lagi pada {date}.",
  "username.invalid": "Gunakan 3 sampai 24 huruf kecil, angka, titik, atau garis bawah.",
  "username.rules": "3 sampai 24 huruf kecil, angka, titik, atau garis bawah. Anda bisa mengubahnya sekali setiap 14 hari.",
  "username.change": "Ubah nama pengguna",
  "phone.title": "Nomor telepon",
  "phone.placeholder": "Opsional, misalnya +61 400 000 000",
  "phone.hint": "Orang bisa menemukan Anda dengan nomor saat mencari di Parley. Nomor Anda tidak pernah ditampilkan di hasil pencarian.",
  "phone.save": "Simpan nomor",
  "phone.saved": "Nomor telepon disimpan",
  "phone.removed": "Nomor telepon dihapus",
  "password.title": "Kata sandi",
  "password.mismatch": "Kata sandi baru tidak sama.",
  "password.changed": "Kata sandi diubah. Perangkat lain sudah dikeluarkan.",
  "password.current": "Kata sandi saat ini",
  "password.newPlaceholder": "Kata sandi baru ({min} karakter atau lebih)",
  "password.new": "Kata sandi baru",
  "password.againPlaceholder": "Ketik kata sandi baru sekali lagi",
  "password.confirm": "Konfirmasi kata sandi baru",
  "password.changing": "Mengubah…",
  "password.change": "Ubah kata sandi",
  "twoStep.title": "Verifikasi dua langkah",
  "passkeys.title": "Passkey",
  "passkeys.intro": "Masuk dengan sidik jari, wajah, atau kunci layar Anda, bukan dengan kata sandi.",
  "passkeys.none": "Belum ada passkey.",
  "passkeys.addedOn": "Ditambahkan {date}",
  "passkeys.lastUsed": "Terakhir dipakai {date}",
  "passkeys.neverUsed": "Belum pernah dipakai",
  "passkeys.namePlaceholder": "Beri nama passkey ini",
  "passkeys.add": "Tambahkan passkey",
  "passkeys.remove": "Hapus",
  "passkeys.removeTitle": "Hapus passkey ini?",
  "passkeys.removeText": "Anda tidak akan bisa masuk dengannya lagi.",
  "passkeys.removed": "Passkey dihapus",
  "passkeys.added": "Passkey ditambahkan",
  "passkeys.unsupported": "Browser ini tidak bisa memakai passkey.",
  "passkeys.defaultName": "Passkey",
  "twoStep.turnedOn": "Verifikasi dua langkah aktif",
  "twoStep.turnedOff": "Verifikasi dua langkah mati",
  "twoStep.checking": "Memeriksa…",
  "twoStep.onText": "Aktif. Untuk masuk diperlukan kode dari aplikasi autentikator Anda.",
  "twoStep.yourPassword": "Kata sandi Anda",
  "twoStep.passwordLabel": "Kata sandi untuk mematikan verifikasi dua langkah",
  "twoStep.turnOff": "Matikan",
  "twoStep.turnOffButton": "Matikan verifikasi dua langkah",
  "twoStep.setupText": "Tambahkan kunci ini ke aplikasi autentikator, lalu masukkan kode enam angka yang ditampilkannya.",
  "twoStep.copyKey": "Salin kunci pengaturan",
  "twoStep.keyCopied": "Kunci pengaturan disalin",
  "twoStep.codePlaceholder": "Kode 6 digit",
  "twoStep.codeLabel": "Kode dari aplikasi Anda",
  "twoStep.turnOn": "Aktifkan",
  "twoStep.offText": "Mati. Tambahkan langkah kedua untuk masuk dari perangkat baru.",
  "twoStep.setUp": "Atur",
  "recovery.title": "Kode pemulihan",
  "recovery.created": "Kode pemulihan baru dibuat. Kode lama tidak berfungsi lagi.",
  "recovery.text": "Gunakan kode ini bersama nama pengguna Anda untuk mengatur ulang kata sandi yang terlupa. Membuat kode baru membuat kode lama tidak berfungsi.",
  "recovery.passwordLabel": "Kata sandi untuk membuat kode pemulihan baru",
  "recovery.createCode": "Buat kode baru",
  "recovery.createNew": "Buat kode pemulihan baru",
  "recovery.sheetTitle": "Kode pemulihan baru Anda",
  "recovery.sheetText": "Tulis ini dan simpan di tempat yang aman. Kode ini tidak akan ditampilkan lagi.",
  "recovery.saved": "Saya sudah menyimpannya",
  "data.download": "Unduh data saya",
  "data.downloadSub": "File ZIP berisi chat, panggilan, status, pengaturan, dan media Anda",
  "deleteAccount.row": "Hapus akun",
  "deleteAccount.rowSub": "Menghapus profil, chat yang Anda mulai, dan data Anda",
  "deleteAccount.title": "Hapus akun Anda?",
  "deleteAccount.body": "Tindakan ini tidak dapat dibatalkan. Anda keluar dari setiap grup, pesan Anda dihapus dari chat, dan kontak Anda akan melihat “Akun dihapus” di tempat Anda sebelumnya.",
  "deleteAccount.name": "Akun dihapus",
  "deleteAccount.passwordLabel": "Kata sandi untuk menghapus akun",
  "deleteAccount.keep": "Simpan akun",
  "deleteAccount.deleting": "Menghapus…",
  "visibility.everyone": "Semua orang",
  "visibility.contacts": "Kontak saya",
  "visibility.nobody": "Tidak ada",
  "privacy.lastSeen": "Terakhir online",
  "privacy.lastSeenQuestion": "Siapa yang bisa melihat kapan Anda terakhir online",
  "privacy.lastSeenNote": "Jika memilih Tidak ada, Anda juga tidak bisa melihat waktu terakhir dilihat orang lain.",
  "privacy.photo": "Foto profil",
  "privacy.photoQuestion": "Siapa yang bisa melihat foto profil Anda",
  "privacy.about": "Tentang",
  "privacy.aboutQuestion": "Siapa yang bisa melihat keterangan Anda",
  "privacy.groups": "Grup",
  "privacy.groupsQuestion": "Siapa yang bisa menambahkan Anda ke grup",
  "privacy.groupsNote": "Orang yang tidak bisa menambahkan Anda bisa mengirimkan tautan untuk bergabung.",
  "privacy.calls": "Panggilan",
  "privacy.callFiltering": "Panggilan dari orang tak dikenal",
  "privacy.callFilteringNote": "Panggilan dari kontak Anda selalu berdering.",
  "privacy.filterNever": "Berdering seperti biasa",
  "privacy.filterNeverSub": "Panggilan dari siapa pun yang bisa menelepon Anda akan berdering.",
  "privacy.filterAsk": "Tanyakan alasan mereka menelepon",
  "privacy.filterAskSub": "Mereka menyebutkan siapa mereka dan alasan menelepon sebelum berdering.",
  "privacy.silenceCalls": "Senyapkan penelepon tak dikenal",
  "privacy.silenceCallsSub": "Panggilan tidak berdering dan tampil sebagai panggilan tak terjawab.",
  "privacy.protectIp": "Lindungi alamat IP dalam panggilan",
  "privacy.protectIpSub": "Panggilan melewati relay Parley, jadi alamat IP Anda tetap tersembunyi.",
  "privacy.cameraEffects": "Izinkan efek kamera",
  "privacy.cameraEffectsSub": "Filter dan latar belakang dalam panggilan video.",
  "privacy.messages": "Pesan",
  "privacy.readReceipts": "Tanda baca",
  "privacy.readReceiptsSub": "Centang biru saat Anda sudah membaca pesan",
  "privacy.typing": "Indikator mengetik",
  "privacy.typingSub": "Biarkan orang melihat saat Anda sedang mengetik",
  "privacy.blocked": "Diblokir ({count})",
  "privacy.noneBlocked": "Tidak ada yang diblokir",
  "privacy.unknownPerson": "Orang tidak dikenal",
  "privacy.unblocked": "Blokir dibuka",
  "devices.title": "Gunakan Parley di browser lain",
  "devices.text": "Tampilkan kode di sini, pindai atau ketik di sana, lalu izinkan. Tidak perlu kata sandi di browser baru.",
  "devices.signedIn": "Sudah masuk",
  "devices.thisDevice": "{device} · perangkat ini",
  "devices.activeNow": "Aktif sekarang · sejak {since}",
  "devices.lastActive": "Terakhir aktif {when} · sejak {since}",
  "devices.signOut": "Keluarkan {device}",
  "devices.signedOut": "Perangkat itu sudah dikeluarkan",
  "devices.othersTitle": "Keluarkan perangkat lain?",
  "devices.othersBody": "Di semua perangkat selain perangkat ini, Anda perlu masuk lagi.",
  "devices.othersAction": "Keluarkan yang lain",
  "devices.othersDone": "Perangkat lain sudah dikeluarkan",
  "devices.signOutAll": "Keluarkan semua perangkat lain",
  "devices.label": "{browser} di {os}",
  "devices.browser": "Browser",
  "devices.unknownOs": "Perangkat tidak dikenal",
  "timer.off": "Mati",
  "timer.offSub": "Pesan tetap ada sampai seseorang menghapusnya",
  "timer.24h": "24 jam",
  "timer.24hSub": "Pesan hilang setelah sehari",
  "timer.7d": "7 hari",
  "timer.7dSub": "Pesan hilang setelah seminggu",
  "timer.90d": "90 hari",
  "timer.90dSub": "Pesan hilang setelah tiga bulan",
  "chats.display": "Tampilan",
  "chats.enterSends": "Enter untuk kirim",
  "chats.enterSendsSub": "Di desktop: Enter mengirim, Shift+Enter menambah baris",
  "chats.listOpensOn": "Daftar chat dibuka di",
  "chats.newChats": "Chat baru",
  "chats.timer": "Pesan yang hilang bawaan",
  "chats.timerOffSub": "Mati. Chat baru menyimpan pesannya",
  "chats.timerOn": "Chat baru dimulai dengan {length}",
  "chats.timerOff": "Chat baru menyimpan pesannya",
  "chats.timerNote": "Setiap chat bisa mengubah timernya sendiri dari layar info-nya.",
  "chats.archive": "Arsip",
  "chats.keepArchived": "Biarkan chat tetap diarsipkan",
  "chats.keepArchivedOn": "Pesan baru tidak mengeluarkannya dari arsip",
  "chats.keepArchivedOff": "Pesan baru membawanya kembali",
  "chats.showUpdates": "Tampilkan Pembaruan",
  "chats.showUpdatesOn": "Pembaruan muncul di daftar obrolan Anda",
  "chats.showUpdatesOff": "Pembaruan disembunyikan dari daftar obrolan Anda",
  "chats.links": "Tautan",
  "chats.linkPreviews": "Pratinjau tautan",
  "chats.linkPreviewsOn": "Kartu untuk tautan web di chat",
  "chats.linkPreviewsOff": "Tanpa kartu, dan tidak ada yang diambil untuk tautan yang Anda kirim",
  "chats.voiceTranscripts": "Transkrip pesan suara",
  "chats.voiceTranscriptsOn": "Pesan suara mendapat versi tertulis, yang dikirim bersamanya.",
  "chats.voiceTranscriptsOff": "Pesan suara dikirim tanpa versi tertulis.",
  "chats.voiceTranscriptsNote": "Chrome dan Edge mengirim audio ke layanan ucapan mereka. Browser lain tidak menghasilkan teks.",
  "chats.linkPreviewsNote": "Server Parley mengambil setiap tautan sekali untuk membuat kartunya.",
  "chats.history": "Riwayat",
  "chats.clearAll": "Kosongkan semua chat",
  "chats.clearAllSub": "Mengosongkan setiap chat. Chat tetap ada di daftar Anda.",
  "chats.clearAllTitle": "Kosongkan semua chat?",
  "chats.clearAllBody": "Setiap pesan dihapus dari chat Anda. Grup dan kontak tetap ada.",
  "chats.clearAllAction": "Kosongkan semua",
  "chats.cleared": "Semua chat dikosongkan",
  "locked.count_one": "{count} chat, dibuka dengan PIN Anda",
  "locked.count_other": "{count} chat, dibuka dengan PIN Anda",
  "locked.none": "Tidak ada yang terkunci saat ini",
  "locked.start": "Kunci chat dari layar info untuk memulai",
  "locked.show": "Tampilkan di daftar chat",
  "locked.showOn": "Baris di bagian atas Chat",
  "locked.showOff": "Buka hanya dari sini",
  "locked.showLabel": "Tampilkan chat terkunci di daftar chat",
  "locked.changePin": "Ubah PIN",
  "locked.changePinSub": "PIN yang membuka setiap chat terkunci",
  "locked.turnOff": "Matikan kunci chat",
  "locked.turnOffSub": "Membuka semua chat dan melupakan PIN",
  "locked.note": "Kunci chat menyembunyikan chat dari layar Anda, dan notifikasinya tidak menampilkan nama atau teks. Chat terkunci dienkripsi secara end-to-end seperti chat lainnya; PIN hanya menyembunyikannya di perangkat ini.",
  "locked.currentPin": "Masukkan PIN Anda saat ini",
  "locked.currentPinHint": "PIN yang Anda pakai untuk membuka chat terkunci.",
  "locked.newPin": "Pilih PIN baru",
  "locked.newPinHint": "4 sampai 6 angka.",
  "locked.newPinAgain": "Ketik PIN baru sekali lagi",
  "locked.pinChanged": "PIN diubah",
  "locked.turnOffHint": "Setiap chat terkunci kembali ke Chat, dan PIN dilupakan.",
  "locked.turnedOff": "Kunci chat mati. Chat terkunci sudah kembali ke Chat.",
  "notify.desktopOn": "Notifikasi desktop aktif",
  "notify.stayOff": "Notifikasi tetap mati",
  "notify.pushOn": "Notifikasi aktif untuk browser ini",
  "notify.pushOff": "Notifikasi mati untuk browser ini",
  "notify.closedOn": "Aktif untuk browser ini, bahkan saat Parley ditutup",
  "notify.closedOff": "Dapatkan pesan dan panggilan di browser ini saat Parley ditutup",
  "notify.testAlert": "Kirim peringatan uji coba",
  "notify.testAlertSub": "Mengirim satu ke setiap perangkat Anda",
  "notify.testAlertOff": "Aktifkan peringatan di atas terlebih dahulu",
  "notify.testAlertSend": "Kirim",
  "notify.testSent": "Peringatan uji coba terkirim. Seharusnya sampai dalam beberapa detik.",
  "notify.testNone": "Belum ada perangkat yang diatur untuk peringatan.",
  "notify.testBody": "Peringatan berfungsi di perangkat ini.",
  "notify.blocked": "Diblokir di pengaturan situs browser Anda",
  "notify.closedUnsupported": "Browser ini tidak bisa menampilkan notifikasi saat Parley ditutup",
  "notify.messages": "Pesan",
  "notify.messagesSub": "Pesan baru di chat satu-satu",
  "notify.groups": "Grup",
  "notify.groupsSub": "Pesan baru di grup dan pengumuman",
  "notify.calls": "Panggilan",
  "notify.callsSub": "Panggilan suara dan video masuk",
  "clockOff": "Jam perangkat Anda meleset {minutes} menit, jadi waktu pada pesan yang Anda kirim mungkin salah. Aktifkan tanggal dan waktu otomatis di pengaturan perangkat Anda.",
  "appLock.title": "Kunci aplikasi",
  "appLock.note": "Meminta PIN untuk membuka Parley di perangkat ini. Ini bukan kunci ponsel Anda. PIN hanya disimpan di perangkat ini dan mengunci layar; chat tetap seperti biasa.",
  "appLock.onSub": "Hidup. Parley meminta PIN-nya setelah Anda tidak aktif",
  "appLock.offSub": "Mati. Parley terbuka tanpa PIN",
  "appLock.setTitle": "Aktifkan kunci aplikasi",
  "appLock.turnOn": "Aktifkan",
  "appLock.on": "Kunci aplikasi aktif",
  "appLock.off": "Kunci aplikasi nonaktif",
  "appLock.change": "Ubah PIN",
  "appLock.changeSub": "Pilih PIN kunci aplikasi yang baru",
  "appLock.changed": "PIN kunci aplikasi diubah",
  "appLock.turnOff": "Nonaktifkan kunci aplikasi",
  "appLock.offHint": "Masukkan PIN kunci aplikasi untuk menonaktifkannya",
  "appLock.after": "Kunci setelah",
  "appLock.now": "Segera",
  "appLock.oneMinute": "1 menit tidak aktif",
  "appLock.fiveMinutes": "5 menit tidak aktif",
  "appLock.newPin": "PIN baru",
  "appLock.newPinHint": "4 sampai 6 digit",
  "appLock.again": "Masukkan lagi",
  "appLock.currentPin": "PIN saat ini",
  "appLock.currentPinHint": "PIN yang Anda gunakan sekarang",
  "appLock.enter": "Masukkan PIN Anda",
  "appLock.lockedHint": "4 sampai 6 digit",
  "appLock.lockedTitle": "Parley terkunci",
  "appLock.lockedSub": "Masukkan PIN kunci aplikasi untuk membukanya",
  "appLock.unlock": "Buka kunci",
  "appLock.biometric": "Buka kunci dengan sidik jari atau wajah",
  "appLock.useBiometric": "Gunakan sidik jari atau wajah",
  "appLock.biometricReason": "Buka kunci Parley",
  "import.media.clear": "Kosongkan media",
  "import.media.clearTitle": "Hapus media dari semua perangkat Anda?",
  "import.media.clearText": "Foto, video, dan file di chat ini akan dihapus dari semua perangkat Anda. Pesannya tetap ada.",
  "import.media.clearConfirm": "Kosongkan media",
  "import.media.cleared": "Media dihapus",
  "chats.callLog": "Riwayat panggilan",
  "chats.fullQuality": "Kirim foto dalam kualitas penuh",
  "chats.fullQualitySub": "Foto mempertahankan ukuran dan detailnya",
  "chats.callLogOff": "Riwayat panggilan disimpan sampai dihapus",
  "chats.callLogOn": "Log panggilan dihapus setelah {length}",
  "chats.callLogNote": "Panggilan yang lebih lama dihapus otomatis.",
  "notify.reactions": "Reaksi",
  "notify.reactionsSub": "Saat seseorang bereaksi terhadap pesan Anda",
  "notify.previews": "Tampilkan pratinjau",
  "notify.previewsSub": "Tampilkan teks pesan baru di notifikasi",
  "notify.sounds": "Suara",
  "notify.soundsSub": "Bunyi di setiap notifikasi",
  "notify.permGranted": "Aktif saat Parley terbuka di tab lain",
  "notify.permUnsupported": "Tidak didukung di browser ini",
  "notify.permDefault": "Izinkan notifikasi tampil saat Anda sedang di tempat lain",
  "notify.desktop": "Notifikasi desktop",
  "notify.allow": "Izinkan",
  "notify.on": "Aktif",
  "notify.off": "Mati",
  "notify.closed": "Notifikasi saat Parley ditutup",
  "notify.sendFor": "Kirim notifikasi untuk",
  "notify.tone": "Nada pesan",
  "notify.play": "Putar {tone}",
  "notify.toneOn": "Berbunyi saat pesan masuk selagi Parley terbuka, kecuali chat itu sedang ditampilkan atau dibisukan.",
  "notify.toneOff": "Suara mati, jadi pesan masuk tanpa bunyi. Aktifkan Suara di atas untuk mendengar nada ini.",
  "notify.footer": "Notifikasi desktop tampil saat Parley terbuka di tab latar belakang. Notifikasi saat Parley ditutup diatur per browser. Di iPhone dan iPad, tambahkan Parley ke Layar Utama dulu, lalu aktifkan di sana.",
  "tone.glass": "Kaca",
  "tone.glassHint": "Dua ketukan terang",
  "tone.pop": "Pop",
  "tone.popHint": "Bunyi naik yang cepat",
  "tone.chime": "Dentang",
  "tone.chimeHint": "Tiga nada naik",
  "tone.drop": "Tetes",
  "tone.dropHint": "Bunyi tetesan air yang turun",
  "tone.silent": "Senyap",
  "tone.silentHint": "Tanpa suara",
  "storage.saved": "Tersimpan untuk akun Anda",
  "storage.chats": "Chat",
  "storage.texts": "Pesan teks",
  "storage.media": "Foto, pesan suara, dan stiker",
  "storage.documents": "Dokumen",
  "storage.none": "Tidak ada",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Status",
  "storage.statusesValue": "{mine} milik Anda · {others} dari orang lain",
  "storage.calls": "Entri riwayat panggilan",
  "storage.note": "Chat disimpan di server Parley, jadi setiap perangkat tempat Anda masuk akan menampilkannya.",
  "storage.sent": "Terkirim",
  "storage.received": "Diterima",
  "storage.mediaSent": "Foto, video, pesan suara, dan file yang terkirim",
  "storage.mediaReceived": "Foto, video, pesan suara, dan file yang diterima",
  "storage.lessData": "Gunakan lebih sedikit data untuk panggilan",
  "storage.lessDataOn": "Kualitas lebih rendah, data lebih sedikit",
  "storage.lessDataOff": "Kualitas penuh",
  "storage.lessDataNote": "Menurunkan kualitas panggilan agar panggilan memakai lebih sedikit data seluler.",
  "storage.usage": "Penggunaan jaringan",
  "storage.usageNote": "Dihitung sejak {date}. Panggilan tidak termasuk.",
  "storage.resetUsage": "Reset statistik",
  "storage.power": "Hemat daya",
  "storage.powerOff": "Mati",
  "storage.powerOn": "On",
  "storage.powerAuto": "Otomatis",
  "storage.powerNote": "Menghentikan sebagian besar animasi dan gambar agar Parley lebih hemat baterai.",
  "storage.powerAutoNote": "Aktif sendiri saat baterai di bawah {percent} dan tidak sedang diisi daya.",
  "storage.powerAutoNow": "Aktif sekarang: baterai di {percent}.",
  "storage.powerAutoUnknown": "Browser ini tidak memberi tahu level baterai, jadi Otomatis tetap mati di sini.",
  "a11y.motion": "Gerakan dan kontras",
  "a11y.reduceMotion": "Kurangi gerakan",
  "a11y.reduceMotionSub": "Matikan sebagian besar animasi",
  "a11y.highContrast": "Kontras tinggi",
  "a11y.highContrastSub": "Batas dan teks lebih tegas",
  "a11y.textSize": "Ukuran teks",
  "a11y.sizeDefault": "Standar",
  "a11y.sizeLarger": "Lebih besar",
  "a11y.sizeLargest": "Paling besar",
  "a11y.textNote": "Teks membesar di seluruh aplikasi.",
  "help.setupSub": "Nama dan foto Anda, chat yang akan diimpor, dan notifikasi",
  "help.shortcutsSub": "Cari, chat baru, arsip, pengiriman",
  "help.questions": "Pertanyaan umum",
  "help.q1": "Bagaimana cara menemukan seseorang?",
  "help.a1": "Ketuk tombol tulis di Chat lalu cari berdasarkan nama, nama pengguna, atau nomor telepon. Seseorang hanya muncul jika punya akun Parley.",
  "help.q2": "Bagaimana cara membuat grup?",
  "help.a2": "Ketuk tombol tulis, pilih Grup baru, pilih orang-orangnya, lalu beri nama.",
  "help.q3": "Apa itu komunitas?",
  "help.a3": "Komunitas berisi saluran pengumuman yang hanya bisa diposting oleh adminnya, serta grup apa pun yang dimulai anggotanya. Gabung dari Komunitas.",
  "help.q4": "Bagaimana cara kerja panggilan terjadwal?",
  "help.a4": "Buka Panggilan lalu ketuk Jadwalkan, atau ketuk Jadwalkan di info seseorang. Pilih siapa, hari, dan jamnya. Parley mengingatkan Anda lima menit sebelumnya, dan panggilan dimulai dari kartunya di bagian Mendatang.",
  "help.q5": "Bagaimana cara kerja panggilan grup?",
  "help.a5": "Ketuk tombol panggilan di grup. Panggilan suara atau video akan berdering untuk semua anggota yang sedang senggang; obrolan suara tidak berdering untuk siapa pun dan anggota lain bisa bergabung kapan saja. Siapa pun di grup bisa bergabung ke panggilan yang sedang berlangsung dari banner di bagian atas chat. Maksimal 64 orang.",
  "help.q6": "Bagaimana cara menyembunyikan chat?",
  "help.a6": "Buka layar info-nya dan aktifkan Kunci chat. Chat itu pindah ke Chat terkunci di bagian atas Chat, yang dibuka dengan PIN Anda.",
  "help.version": "Parley {version}",
  "home.pick": "Pilih bagian untuk melihat dan mengubah pengaturannya.",
  "chats.theme": "Tema chat",
  "wallpaper.plain": "Polos",
  "wallpaper.photo": "Foto Anda",
  "wallpaper.upload": "Unggah foto",
  "wallpaper.change": "Ganti foto",
  "wallpaper.uploading": "Mengunggah foto…",
  "wallpaper.photoSet": "Foto dipasang sebagai tema chat",
  "wallpaper.photoRemoved": "Foto dihapus",
  "wallpaper.remove": "Hapus foto",
  "privacy.seen": "Yang dilihat orang lain",
  "privacy.seenNote": "Kontak saya adalah orang yang pernah Anda ajak chat atau telepon.",
  "privacy.everyoneSub": "Siapa pun di Parley",
  "privacy.contactsSub": "Orang yang pernah Anda chat atau telepon",
  "privacy.hiddenSub": "Disembunyikan dari semua orang",
  "privacy.noAddSub": "Tidak ada yang bisa menambahkan Anda",
  "privacy.photoNote": "Orang yang tidak bisa melihat foto Anda akan melihat inisial Anda.",
  "privacy.blockedTitle": "Diblokir",
  "privacy.blockedNote": "Orang yang diblokir tidak bisa mengirim pesan, menelepon, atau melihat profil Anda.",
  "privacy.howToBlock": "Untuk memblokir seseorang, buka info chat mereka.",
  "privacy.unblock": "Buka blokir",
  "privacy.unblockName": "Buka blokir {name}",
  "notify.style": "Gaya notifikasi",
  "home.invite": "Undang teman",
  "home.inviteSub": "Kirim tautan Parley ke seseorang",
  "home.inviteText": "Gabung di Parley bersamaku",
  "help.feedbackSub": "Beri tahu tim apa yang berjalan baik dan apa yang belum",
  "help.privacy": "Kebijakan privasi",
  "help.privacySub": "Cara Parley menangani data Anda",
  "section.manageStorage": "Kelola penyimpanan",
  "home.storageMediaSub": "Penyimpanan, unduhan",
  "chats.fullQualityHdNote": "Jika mati, foto diperkecil sebelum dikirim.",
  "storage.device": "Di perangkat ini",
  "storage.manage": "Kelola penyimpanan",
  "storage.manageSub": "{size} media di perangkat ini",
  "storage.manageSubNone": "Belum ada media yang disimpan di perangkat ini",
  "storage.network": "Jaringan",
  "autoDownload.title": "Unduh media otomatis",
  "autoDownload.mobile": "Saat memakai data seluler",
  "autoDownload.wifi": "Saat terhubung ke Wi-Fi",
  "autoDownload.none": "Tidak ada media",
  "autoDownload.all": "Semua media",
  "autoDownload.photos": "Foto",
  "autoDownload.audio": "Audio",
  "autoDownload.videos": "Video",
  "autoDownload.documents": "Dokumen",
  "autoDownload.audioSub": "Pesan suara dan file audio",
  "autoDownload.documentsSub": "Disimpan di perangkat ini, jadi langsung terbuka",
  "autoDownload.note": "Media Anda sendiri selalu tampil. Komputer selalu dianggap memakai Wi-Fi.",
  "autoDownload.sheetNote": "Yang dicentang akan terunduh sendiri di jaringan ini. Yang lain menunggu diketuk.",
  "quality.title": "Kualitas unggahan media",
  "quality.row": "Foto dan video",
  "quality.standard": "Kualitas standar",
  "quality.standardSub": "Lebih kecil dan lebih cepat dikirim, paling cocok untuk data seluler",
  "quality.hd": "Kualitas HD",
  "quality.hdSub": "Lebih tajam, dan sekitar empat kali lebih besar",
  "quality.note": "Setiap foto dan video tetap bisa dikirim dengan pilihan lainnya: ketuk HD sebelum mengirim.",
  "manage.onDevice": "Media di perangkat ini",
  "manage.legendMedia": "Media",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Penyimpanan yang diberikan browser ini untuk Parley: {media} media, {other} data lain, {free} kosong",
  "manage.honest": "Menghapus di sini hanya mengosongkan ruang di perangkat ini. File akan diunduh lagi saat Anda membukanya.",
  "manage.review": "Tinjau dan hapus item",
  "manage.large": "Lebih dari 5 MB",
  "manage.chats": "Chat",
  "manage.statuses": "Pembaruan status",
  "manage.other": "Other media",
  "manage.otherSub": "Dari chat yang belakangan tidak dibuka di browser ini",
  "manage.count_one": "{count} file · {size}",
  "manage.count_other": "{count} file · {size}",
  "manage.files_one": "{count} file",
  "manage.files_other": "{count} file",
  "manage.emptyTitle": "Belum ada yang disimpan di sini",
  "manage.emptyText": "Media yang Anda buka disimpan di perangkat ini, jadi tidak perlu diunduh dua kali.",
  "manage.sort": "Urutkan",
  "manage.largest": "Terbesar",
  "manage.newest": "Terbaru",
  "manage.selectAll": "Pilih semua",
  "manage.selectNone": "Batalkan semua pilihan",
  "manage.selected_one": "{count} dipilih · {size}",
  "manage.selected_other": "{count} dipilih · {size}",
  "manage.delete": "Hapus dari perangkat ini",
  "manage.deleteTitle_one": "Hapus {count} file dari perangkat ini?",
  "manage.deleteTitle_other": "Hapus {count} file dari perangkat ini?",
  "manage.deleteBody": "File tetap ada di chat. File akan diunduh lagi dari server Parley saat Anda membukanya.",
  "manage.freeUp": "Kosongkan ruang",
  "manage.freeUpTitle": "Kosongkan {size}?",
  "manage.freeUpBody": "Pesannya tetap ada. Foto, video, pesan suara, dan dokumen chat ini dihapus dari perangkat ini, dan diunduh lagi saat Anda membukanya.",
  "manage.freed": "{size} dikosongkan",
  "manage.pick": "Pilih {name}",
  "manage.chatEmpty": "Tidak ada apa pun dari chat ini di perangkat ini",
  "manage.back": "Kembali ke Kelola penyimpanan",
  "manage.file": "File",
  "section.payments": "Pembayaran",
  "home.paymentsSub": "ID UPI Anda untuk permintaan pembayaran",
  "payments.yourId": "ID UPI Anda",
  "payments.idLabel": "ID UPI",
  "payments.idPlaceholder": "namaanda@bank",
  "payments.idInvalid": "Masukkan ID UPI seperti nama@bank.",
  "payments.nameLabel": "Nama yang dilihat pembayar",
  "payments.sealedNote": "Disegel untuk perangkat Anda sendiri. Orang lain hanya melihatnya di kartu pembayaran yang Anda kirim kepada mereka.",
  "payments.saved": "ID UPI disimpan",
  "payments.cantSave": "Perangkat ini belum bisa menyimpannya. Buka Parley di salah satu perangkat Anda yang lain, lalu coba lagi.",
  "payments.emptyTitle": "Tambahkan ID UPI Anda",
  "payments.emptyBody": "Agar orang bisa membayar Anda dari permintaan pembayaran, lewat aplikasi UPI mereka sendiri. ID ini disegel untuk perangkat Anda; orang lain hanya melihatnya di kartu yang Anda kirim kepada mereka.",
  "payments.add": "Tambahkan ID UPI",
  "payments.change": "Ubah ID UPI",
  "payments.shownAs": "Ditampilkan sebagai {name}",
  "payments.idNote": "Permintaan pembayaran yang Anda kirim membawa ID UPI ini, tersegel di dalam kartu.",
  "payments.showQr": "Tampilkan QR UPI saya",
  "payments.showQrSub": "Kode yang bisa dipindai siapa saja untuk membayar Anda",
  "payments.qrLabel": "Kode QR UPI untuk membayar {name}",
  "payments.qrScan": "Pindai dengan aplikasi UPI apa pun untuk membayar",
  "payments.remove": "Hapus ID UPI",
  "payments.removeTitle": "Hapus ID UPI Anda?",
  "payments.removeBody": "ID ini dihapus dari semua perangkat Anda. Kartu yang sudah Anda kirim tetap membawa ID UPI yang tercantum.",
  "payments.lockedTitle": "Tersimpan di perangkat Anda yang lain",
  "payments.lockedSub": "Disegel agar hanya perangkat Anda yang bisa membacanya",
  "payments.lockedNote": "ID akan tampil di sini setelah salah satu perangkat Anda yang lain dengan Parley terbuka mengirimkan kuncinya ke perangkat ini.",
  "payments.lockedForm": "ID UPI yang Anda simpan disegel untuk perangkat Anda yang lain dan belum bisa dibaca di sini. Buka Parley di salah satunya, atau ketik ID di sini.",
  "payments.howTitle": "Cara kerja pembayaran",
  "payments.how1": "Lampirkan → Pembayaran di chat bisa dipakai untuk meminta seseorang membayar Anda, membagi tagihan di grup, atau membayar seseorang. Bayar dengan UPI membuka aplikasi UPI milik pembayar dengan jumlah yang sudah terisi; di komputer, akan tampil kode QR UPI untuk dipindai.",
  "payments.how2": "Parley tidak memindahkan uang dan tidak bisa melihat pembayaran. “Sudah saya bayar” dan “Diterima” hanyalah yang diketuk orang di kartu, jadi periksa aplikasi UPI atau bank Anda untuk memastikan.",
  "payments.how3": "Kartu dienkripsi secara end-to-end: server tidak pernah melihat jumlah, catatan, atau ID UPI siapa pun.",
  "import.auto": "Setiap chat di file langsung masuk sekaligus. Parley menemukan nama Anda di masing-masing chat.",
  "import.source.whatsapp": "Pilih file .zip atau .txt yang Anda ekspor",
  "import.source.telegram": "Pilih file result.json yang Anda ekspor",
  "chatBackup.downloaded": "Diunduh",
  "chats.callLogKeep": "Simpan sampai dihapus",
  "chats.callLogKeepSub": "Panggilan tetap ada sampai Anda menghapusnya.",
  "chats.callLogDay": "1 hari",
  "chats.callLogDaySub": "Panggilan dihapus setelah satu hari.",
  "chats.callLogWeek": "1 minggu",
  "chats.callLogWeekSub": "Panggilan dihapus setelah satu minggu.",
  "chats.callLogQuarter": "3 bulan",
  "chats.callLogQuarterSub": "Panggilan dihapus setelah tiga bulan.",
  "data.downloadAction": "Unduh",
  "data.started": "Unduhan dimulai",
  "data.preparing": "Menyiapkan unduhan Anda",
  "notify.status": "Status",
  "notify.statusSub": "Notifikasi saat seseorang menyebut Anda di status",
  "notify.outgoingSound": "Suara pesan keluar",
  "notify.outgoingSoundSub": "Memutar nada chat saat Anda mengirim pesan",
  "security.title": "Keamanan",
  "security.notify": "Notifikasi keamanan",
  "appearance.themeAuto": "Otomatis",
  "appearance.themeNote": "Otomatis mengikuti pengaturan terang atau gelap ponsel Anda.",
  "security.notifyOn": "Dapatkan peringatan di perangkat Anda yang lain saat akun Anda masuk di tempat baru.",
  "security.alertTitle": "Login baru ke akun Anda",
  "security.alertBody": "{device}. Jika ini bukan Anda, keluarkan perangkat itu di Pengaturan → Perangkat tertaut.",
  "strict.group": "Mode ketat",
  "strict.title": "Mode ketat",
  "strict.sub": "Privasi dan keamanan paling ketat",
  "strict.onSub": "Hanya kontak yang bisa menghubungi Anda",
  "strict.offNote": "Untuk siapa pun yang mungkin menjadi sasaran: jurnalis, aktivis, tokoh publik, atau orang yang sedang mengalami pelecehan.",
  "strict.onNote": "Pengaturan yang diubahnya dikunci selama mode ini aktif. Jika dimatikan, semuanya kembali seperti semula.",
  "strict.held": "Diatur oleh mode ketat. Matikan mode ketat untuk mengubahnya.",
  "strict.heldShort": "Mati selama mode ketat aktif",
  "strict.askTitle": "Aktifkan mode ketat?",
  "strict.askBody": "Menutup jalan yang dipakai orang asing untuk penipuan dan spyware.",
  "strict.lineMessages": "Hanya kontak yang bisa mengirim pesan",
  "strict.lineProfile": "Hanya kontak yang melihat terakhir dilihat, foto, dan info Anda",
  "strict.lineGroups": "Hanya kontak yang bisa menambahkan Anda ke grup",
  "strict.lineCalls": "Panggilan dari orang asing tidak berdering",
  "strict.lineIp": "Panggilan lewat relay Parley, menyembunyikan IP Anda",
  "strict.lineLinks": "Tanpa pratinjau tautan",
  "strict.lineAlerts": "Notifikasi keamanan tetap aktif",
  "strict.askNote": "Matikan kapan saja untuk mengembalikan semuanya.",
  "strict.turnOn": "Aktifkan",
  "strict.turnedOn": "Mode ketat aktif",
  "strict.turnedOff": "Mode ketat dimatikan. Pengaturan Anda kembali seperti semula.",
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
