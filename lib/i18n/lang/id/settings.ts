import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const id: Translation<typeof en> = {
  "appLock.biometric": "Buka kunci dengan sidik jari atau wajah",
  "appLock.useBiometric": "Gunakan sidik jari atau wajah",
  "appLock.biometricReason": "Buka kunci Parley",
  "import.media.clear": "Kosongkan media",
  "import.media.clearTitle": "Hapus media dari semua perangkat Anda?",
  "import.media.clearText": "Foto, video, dan file di chat ini akan dihapus dari semua perangkat Anda. Pesannya tetap ada.",
  "import.media.clearConfirm": "Kosongkan media",
  "import.media.cleared": "Media dihapus",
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
  "chats.showUpdates": "Tampilkan Pembaruan",
  "chats.showUpdatesOn": "Pembaruan muncul di daftar obrolan Anda",
  "chats.showUpdatesOff": "Pembaruan disembunyikan dari daftar obrolan Anda",
  "notify.testAlert": "Kirim peringatan uji coba",
  "notify.testAlertSub": "Mengirim satu ke setiap perangkat Anda",
  "notify.testAlertOff": "Aktifkan peringatan di atas terlebih dahulu",
  "notify.testAlertSend": "Kirim",
  "notify.testSent": "Peringatan uji coba terkirim. Seharusnya sampai dalam beberapa detik.",
  "notify.testNone": "Belum ada perangkat yang diatur untuk peringatan.",
  "notify.testBody": "Peringatan berfungsi di perangkat ini.",
  "privacy.messagesQuestion": "Siapa yang bisa mengirimi Anda pesan",
  "privacy.messagesNote": "Orang yang tidak bisa mengirimi Anda pesan akan diberi tahu saat mencoba memulai chat. Chat yang sudah Anda bagikan tetap terbuka.",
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
  back: "Kembali ke pengaturan",
  title: "Pengaturan",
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
  "home.accountSub": "Foto, nama, nama pengguna, telepon, kata sandi, data Anda",
  "home.privacySub": "Terakhir dilihat, foto, tentang, grup, status, tanda baca, orang yang diblokir",
  "home.devicesSub": "Tempat Anda masuk, tautkan perangkat baru",
  "home.chatsSub": "Chat baru, arsip, media, chat terkunci",
  "home.notificationsSub": "Pesan, grup, panggilan, nada pesan",
  "home.accessibilitySub": "Gerakan, ukuran teks, kontras",
  "home.helpSub": "Pertanyaan, pintasan keyboard, yang belum dilakukan Parley",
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
  "bump.open": "Bump untuk berbagi",
  "bump.title": "Bump untuk berbagi",
  "bump.listenTitle": "Dekatkan ponsel satu sama lain",
  "bump.timeout": "Tidak ada ponsel yang cukup dekat",
  "bump.again": "Coba lagi",
  "bump.desktop": "Bump hanya bisa dilakukan antara dua ponsel, dengan Parley terbuka di masing-masing",
  "bump.noSound": "Browser ini tidak bisa berbagi lewat suara",
  "bump.micOff": "Izinkan mikrofon untuk Parley agar bisa bump",
  "bump.save": "Simpan kontak",
  "bump.notNow": "Nanti saja",
  "bump.saved": "Disimpan ke kontak Anda",
  "username.title": "Nama pengguna",
  "username.changed": "Nama pengguna Anda sekarang {handle}",
  "username.wait": "Anda baru saja mengubah nama pengguna. Anda bisa mengubahnya lagi pada {date}.",
  "username.invalid": "Gunakan 3 sampai 24 huruf kecil, angka, titik, atau garis bawah.",
  "username.rules": "3 sampai 24 huruf kecil, angka, titik, atau garis bawah. Anda bisa mengubahnya sekali setiap 14 hari. Nama pengguna lama Anda bebas diambil siapa saja, dan orang yang mengenal Anda akan melihat yang baru.",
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
  "twoStep.setupText": "Tambahkan kunci ini ke aplikasi autentikator (Google Authenticator, 1Password, Authy), lalu ketik kode enam digit yang ditampilkannya.",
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
  "data.preparing": "Menyiapkan unduhan Anda",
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
  "privacy.lastSeenNote": "Jika Anda memilih Tidak ada, Anda juga tidak bisa melihat waktu terakhir online orang lain.",
  "privacy.photo": "Foto profil",
  "privacy.photoQuestion": "Siapa yang bisa melihat foto profil Anda",
  "privacy.about": "Tentang",
  "privacy.aboutQuestion": "Siapa yang bisa melihat keterangan Anda",
  "privacy.groups": "Grup",
  "privacy.groupsQuestion": "Siapa yang bisa menambahkan Anda ke grup",
  "privacy.groupsNote": "Orang yang tidak bisa menambahkan Anda akan diberi tahu, dan bisa mengirimi Anda tautan untuk bergabung sebagai gantinya.",
  "privacy.calls": "Panggilan",
  "privacy.silenceCalls": "Senyapkan penelepon tak dikenal",
  "privacy.silenceCallsSub": "Panggilan dari orang yang bukan kontak Anda tidak berdering. Panggilan itu muncul di Panggilan sebagai tak terjawab.",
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
  "chats.timerNote": "Berlaku untuk chat yang baru di daftar Anda. Setiap chat tetap bisa mengubah timer-nya sendiri dari layar info.",
  "chats.archive": "Arsip",
  "chats.keepArchived": "Biarkan chat tetap diarsipkan",
  "chats.keepArchivedOn": "Pesan baru tidak mengeluarkannya dari arsip",
  "chats.keepArchivedOff": "Pesan baru membawanya kembali",
  "chats.links": "Tautan",
  "chats.linkPreviews": "Pratinjau tautan",
  "chats.linkPreviewsOn": "Kartu untuk tautan web di chat",
  "chats.linkPreviewsOff": "Tanpa kartu, dan tidak ada yang diambil untuk tautan yang Anda kirim",
  "chats.voiceTranscripts": "Transkrip pesan suara",
  "chats.voiceTranscriptsOn": "Pesan suara mendapat versi tertulis, yang dikirim bersamanya.",
  "chats.voiceTranscriptsOff": "Pesan suara dikirim tanpa versi tertulis.",
  "chats.voiceTranscriptsNote": "Chrome dan Edge mengirim audio ke layanan ucapan mereka untuk menuliskannya, jadi teksnya berasal dari layanan itu. Browser lain tidak mengirim teks.",
  "chats.linkPreviewsNote": "Saat Anda mengirim tautan, server Parley mengambil halaman itu sekali untuk membuat kartunya, jadi situs melihat server, bukan Anda. Matikan ini dan tidak ada yang diambil untuk tautan yang Anda kirim.",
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
  "notify.blocked": "Diblokir di pengaturan situs browser Anda",
  "notify.closedUnsupported": "Browser ini tidak bisa menampilkan notifikasi saat Parley ditutup",
  "notify.messages": "Pesan",
  "notify.messagesSub": "Pesan baru di chat satu-satu",
  "notify.groups": "Grup",
  "notify.groupsSub": "Pesan baru di grup dan pengumuman",
  "notify.calls": "Panggilan",
  "notify.callsSub": "Panggilan suara dan video masuk",
  "notify.previews": "Tampilkan pratinjau",
  "notify.previewsSub": "Teks pesan di notifikasi",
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
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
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
  "storage.note": "Chat Anda tersimpan di server Parley, jadi tampil di setiap perangkat tempat Anda masuk. Status hilang setelah 24 jam. Pesan yang hilang mengikuti pengaturan setiap chat.",
  "storage.zipNote": "File ZIP berisi file JSON dari semua yang ada di akun Anda, serta foto, video, pesan suara, dan dokumen yang bisa Anda lihat. Hapus akun Anda dari Akun untuk menghapus semuanya.",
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
  "help.shortcutsSub": "Cari, chat baru, arsip, pengiriman",
  "help.questions": "Pertanyaan umum",
  "help.q1": "Bagaimana cara menemukan seseorang?",
  "help.a1": "Ketuk tombol tulis di Chat lalu cari berdasarkan nama, nama pengguna, atau nomor telepon. Seseorang hanya muncul jika punya akun Parley.",
  "help.q2": "Bagaimana cara membuat grup?",
  "help.a2": "Ketuk tombol tulis, pilih Grup baru, pilih orang-orangnya, lalu beri nama.",
  "help.q3": "Apa itu komunitas?",
  "help.a3": "Komunitas berisi saluran pengumuman yang hanya bisa diposting oleh adminnya, serta grup apa pun yang dimulai anggotanya. Gabung dari Komunitas.",
  "help.q4": "Bagaimana cara kerja panggilan terjadwal?",
  "help.q5": "Bagaimana cara kerja panggilan grup?",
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
  "privacy.seenNote": "Kontak saya adalah orang yang pernah Anda chat atau telepon. Orang yang Anda blokir tidak melihat apa pun dari ini.",
  "privacy.everyoneSub": "Siapa pun di Parley",
  "privacy.contactsSub": "Orang yang pernah Anda chat atau telepon",
  "privacy.hiddenSub": "Disembunyikan dari semua orang",
  "privacy.noAddSub": "Tidak ada yang bisa menambahkan Anda",
  "privacy.photoNote": "Orang yang tidak bisa melihat foto Anda akan melihat inisial Anda.",
  "privacy.blockedTitle": "Diblokir",
  "privacy.blockedNote": "Orang yang diblokir tidak bisa mengirim pesan atau menelepon Anda, dan tidak bisa melihat terakhir online, foto, atau tentang Anda.",
  "privacy.howToBlock": "Untuk memblokir seseorang, buka info chat mereka.",
  "privacy.unblock": "Buka blokir",
  "privacy.unblockName": "Buka blokir {name}",
  "notify.style": "Gaya notifikasi",
  "notify.reactions": "Reaksi",
  "notify.reactionsSub": "Saat seseorang bereaksi terhadap pesan Anda",
  "chats.callLog": "Riwayat panggilan",
  "chats.callLogNote": "Log panggilan yang lebih lama dari ini dihapus, sama seperti pesan yang menghilang. Panggilan tak terjawab tetap tampil di chat-nya sampai pesannya hilang.",
  "chats.callLogOff": "Riwayat panggilan disimpan sampai dihapus",
  "chats.callLogOn": "Log panggilan dihapus setelah {length}",
  "chats.fullQuality": "Kirim foto dalam kualitas penuh",
  "chats.fullQualitySub": "Foto mempertahankan ukuran dan detailnya",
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
  "clockOff": "Jam perangkat Anda meleset {minutes} menit, jadi waktu pada pesan yang Anda kirim mungkin salah. Aktifkan tanggal dan waktu otomatis di pengaturan perangkat Anda.",
  "home.invite": "Undang teman",
  "home.inviteSub": "Kirim tautan Parley ke seseorang",
  "home.inviteText": "Gabung di Parley bersamaku",
  "help.feedbackSub": "Beri tahu tim apa yang berjalan baik dan apa yang belum",
  "help.privacy": "Kebijakan privasi",
  "help.privacySub": "Cara Parley menangani data Anda",
  "storage.sent": "Terkirim",
  "storage.received": "Diterima",
  "storage.mediaSent": "Foto, video, pesan suara, dan file yang terkirim",
  "storage.mediaReceived": "Foto, video, pesan suara, dan file yang diterima",
  "storage.lessData": "Gunakan lebih sedikit data untuk panggilan",
  "storage.lessDataOn": "Kualitas lebih rendah, data lebih sedikit",
  "storage.lessDataOff": "Kualitas penuh",
  "storage.lessDataNote": "Menurunkan kualitas gambar dan suara panggilan agar memakai lebih sedikit data seluler. Berlaku mulai panggilan berikutnya.",
  "storage.usage": "Penggunaan jaringan",
  "storage.usageNote": "Yang dikirim dan diterima browser ini sejak {date}. Panggilan tidak dihitung: suara dan gambarnya langsung berpindah antar perangkat.",
  "storage.resetUsage": "Setel ulang hitungan",
  "privacy.protectIp": "Lindungi alamat IP dalam panggilan",
  "privacy.protectIpSub": "Panggilan Anda melewati relay Parley, jadi orang yang Anda panggil tidak bisa melihat alamat IP Anda. Kualitas panggilan mungkin sedikit lebih rendah.",
  "privacy.cameraEffects": "Izinkan efek kamera",
  "privacy.cameraEffectsSub": "Filter dan latar belakang untuk kamera Anda dalam panggilan video. Jika dimatikan, tombol efek disembunyikan.",
  "privacy.callFiltering": "Panggilan dari orang tak dikenal",
  "privacy.callFilteringNote": "Orang tak dikenal adalah orang yang tidak ada di kontak Anda. Panggilan dari kontak Anda selalu berdering.",
  "privacy.filterNever": "Berdering seperti biasa",
  "privacy.filterNeverSub": "Panggilan dari siapa pun yang bisa menelepon Anda akan berdering.",
  "privacy.filterAsk": "Tanyakan alasan mereka menelepon",
  "privacy.filterAskSub": "Mereka diminta menyebutkan siapa mereka dan alasan mereka menelepon. Anda melihat kata-kata mereka saat berdering, lalu memutuskan apakah akan menjawab.",
  "help.setupSub": "Nama dan foto Anda, chat yang akan diimpor, dan notifikasi",
  "help.a4": "Buka Panggilan lalu ketuk Jadwalkan, atau ketuk Jadwalkan di info seseorang. Pilih siapa, hari, dan jamnya. Parley mengingatkan Anda lima menit sebelumnya, dan panggilan dimulai dari kartunya di bagian Mendatang.",
  "help.a5": "Ketuk tombol panggilan di grup. Panggilan suara atau video akan berdering untuk semua anggota yang sedang senggang; obrolan suara tidak berdering untuk siapa pun dan anggota lain bisa bergabung kapan saja. Siapa pun di grup bisa bergabung ke panggilan yang sedang berlangsung dari banner di bagian atas chat. Maksimal 16 orang.",
  "locked.note": "Kunci chat menyembunyikan chat dari layar Anda, dan notifikasinya tidak menampilkan nama atau teks. Chat terkunci dienkripsi secara end-to-end seperti chat lainnya; PIN hanya menyembunyikannya di perangkat ini.",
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
