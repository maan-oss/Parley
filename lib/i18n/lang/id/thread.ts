import type { Translation } from "../../types";
import type { en } from "../../ns/thread";

export const id: Translation<typeof en> = {
  "scam.title": "Berhati-hatilah dengan chat ini",
  "scam.body": "{name} tidak ada di kontak Anda, dan beberapa pesannya terlihat seperti penipuan. Jangan bagikan kode atau PIN, dan jangan kirim uang.",
  "scam.block": "Blokir",
  "scam.report": "Laporkan",
  "scam.trust": "Percayai chat ini",
  gone: "Chat ini sudah tidak ada",
  "goneText": "Mungkin sudah dihapus, atau tautannya salah. Chat Anda yang lain ada di daftar.",
  label: "Chat dengan {name}",
  blocked: "Diblokir",
  tapForInfo: "Ketuk untuk info",
  channelSubtitle_one: "{count} anggota · Pengumuman",
  channelSubtitle_other: "{count} anggota · Pengumuman",
  noLongerIn: "Anda tidak lagi ada di grup ini",
  justYou: "Hanya Anda",
  typingNames_one: "{names} sedang mengetik",
  typingNames_other: "{names} sedang mengetik",
  typingNamed: "{name} sedang mengetik",
  typingSomeone: "Seseorang sedang mengetik",
  recordingNames_one: "{names} sedang merekam audio",
  recordingNames_other: "{names} sedang merekam audio",
  moreOptions: "Opsi lainnya",
  youBlocked: "Anda memblokir {name}.",
  unblock: "Buka blokir",
  adminsOnlyChannel: "Hanya admin yang bisa memposting di saluran ini.",
  adminsOnlySend: "Hanya admin yang bisa mengirim pesan",
  clearBody: "Pesan dihapus dari salinan chat Anda. Chat tetap ada di daftar Anda.",
  edited: "Diedit",
  forwarded: "Diteruskan",
  someone: "Seseorang",
  statusQuote: "{name} · Status",
  unreadDivider_one: "{count} pesan belum dibaca",
  unreadDivider_other: "{count} pesan belum dibaca",
  deleteMany_one: "Hapus {count} pesan?",
  deleteMany_other: "Hapus {count} pesan?",
  "call.video": "Panggilan video",
  "call.voice": "Panggilan suara",
  "search.inChat": "Cari di chat",
  "search.placeholder": "Cari di chat ini",
  "search.found_one": "{count} ditemukan",
  "search.found_other": "{count} ditemukan",
  "search.close": "Tutup pencarian",
  "search.none": "Tidak ada pesan yang cocok.",
  "select.cancel": "Batalkan pilihan",
  "pinned.go": "Buka pesan yang disematkan",
  "pinned.one": "Pesan yang disematkan",
  "pinned.many_one": "Disematkan · {count} pesan",
  "pinned.many_other": "Disematkan · {count} pesan",
  "pinSheet.title": "Sematkan pesan",
  "pinSheet.day": "Selama 24 jam",
  "pinSheet.week": "Selama 7 hari",
  "pinSheet.month": "Selama 30 hari",
  "pinSheet.note": "Pesan tetap di bagian atas chat selama waktu yang Anda pilih.",
  "pinSheet.full": "Chat ini sudah punya {count} pesan yang disematkan. Lepas sematan salah satu dulu.",
  "scheduled.edit": "Ubah panggilan terjadwal",
  "scheduled.today": "Panggilan hari ini pukul {time}",
  "scheduled.tomorrow": "Panggilan besok pukul {time}",
  "scheduled.on": "Panggilan pada {day} pukul {time}",
  "scheduled.video": "video",
  "scheduled.voice": "suara",
  "intro.channel": "Hanya admin yang memposting di saluran ini.",
  "intro.self": "Hanya Anda yang bisa membaca yang Anda tulis di sini.",
  "intro.disappearing": "Hilang setelah {length}",
  "export.deleted": "(dihapus)",
  "forward.title": "Teruskan ke",
  "text.more": "Show more", // en
  "text.less": "Show less", // en
  "forward.done_one": "Diteruskan",
  "forward.done_other": "{count} pesan diteruskan",
  "forward.partial_one": "{count} diteruskan. Pesan sekali lihat dan lokasi langsung tidak dapat diteruskan.",
  "forward.partial_other": "{count} diteruskan. Pesan sekali lihat dan lokasi langsung tidak dapat diteruskan.",
  "forward.none": "Pesan sekali lihat dan lokasi langsung tidak dapat diteruskan.",
  "react.bar": "Beri reaksi pada pesan",
  "react.with": "Beri reaksi {emoji}",
  "react.open": "Reaksi",
  "msg.reply": "Balas",
  "msg.forward": "Teruskan",
  "msg.saveToFiles": "Simpan ke file saya",
  "msg.star": "Beri bintang",
  "msg.unstar": "Hapus bintang",
  "msg.pin": "Sematkan",
  "msg.unpin": "Lepas sematan",
  "msg.select": "Pilih",
  "msg.edit": "Edit",
  "msg.info": "Info pesan",
  "msg.deleteForMe": "Hapus untuk saya",
  "msg.deleteForEveryone": "Hapus untuk semua orang",
  "msg.options": "Opsi pesan",
  "preview.deleted": "Pesan ini dihapus",
  "preview.photo": "Foto",
  "preview.photos_one": "{count} foto",
  "preview.photos_other": "{count} foto",
  "preview.video": "Video",
  "preview.document": "Dokumen",
  "preview.voice": "Pesan suara",
  "preview.voiceLength": "Pesan suara · {seconds} dtk",
  "preview.contact": "Kontak",
  "preview.contactNamed": "Kontak · {name}",
  "preview.poll": "Jajak pendapat",
  "preview.event": "Acara",
  "preview.eventNamed": "Acara · {title}",
  "preview.pollNamed": "Jajak pendapat · {question}",
  "preview.location": "Lokasi",
  "preview.live": "Lokasi langsung",
  "preview.liveEnded": "Lokasi langsung berakhir",
  "preview.sticker": "Stiker",
  "preview.message": "Pesan",
  "waiting": "Menunggu pesan ini. Mungkin butuh waktu.",
  "askAgain": "Minta lagi",
  "askedAgain": "Diminta lagi. Pesan akan tiba setelah perangkat mereka online.",
  "askAgainFailed": "Pesan ini tidak dapat diminta lagi dari sini.",
  "event.new": "Acara baru",
  "event.send": "Kirim acara",
  "event.title": "Nama acara",
  "event.place": "Tempat (opsional)",
  "event.going": "Hadir",
  "event.maybe": "Mungkin",
  "event.cantGo": "Tidak bisa hadir",
  "event.goingNames": "Hadir: {names}",
  "doc.pages_one": "{count} halaman",
  "doc.pages_other": "{count} halaman",
  "doc.download": "Unduh",
  "contact.unavailable": "Kontak tidak tersedia",
  "contact.message": "Pesan",
  "poll.single": "Pilih satu",
  "poll.multi": "Pilih satu atau lebih",
  "poll.votes_one": "{count} suara",
  "poll.votes_other": "{count} suara",
  "poll.new": "Jajak pendapat baru",
  "poll.send": "Kirim jajak pendapat",
  "schedule.menu": "Jadwalkan pesan",
  "schedule.title": "Jadwalkan pesan",
  "schedule.quickHour": "Satu jam lagi",
  "schedule.quickEvening": "Malam ini",
  "schedule.quickMorning": "Besok pagi",
  "schedule.date": "Tanggal",
  "schedule.time": "Waktu",
  "schedule.note": "Parley mengirimkannya pada waktu yang Anda pilih, meskipun Anda sudah menutup aplikasi.",
  "schedule.typeFirst": "Tulis pesan Anda dulu, lalu jadwalkan.",
  "schedule.booked": "Akan terkirim {when}.",
  "schedule.barTitle": "Terjadwal",
  "schedule.sendsAt": "Dikirim {when}",
  "schedule.hidden": "Pesan terjadwal",
  "schedule.sendNow": "Kirim sekarang",
  "schedule.cancel": "Batalkan",
  "poll.question": "Ajukan pertanyaan",
  "poll.option": "Pilihan {n}",
  "poll.removeOption": "Hapus pilihan",
  "poll.addOption": "Tambah pilihan",
  "poll.multiple": "Izinkan jawaban lebih dari satu",
  "voice.play": "Putar pesan suara",
  "voice.pause": "Jeda pesan suara",
  "voice.yours": "Pesan suara Anda",
  "voice.transcript": "Transkrip",
  "voice.theirs": "Pesan suara",
  "voice.record": "Rekam pesan suara",
  "voice.recording": "Merekam…",
  "voice.cancel": "Batalkan rekaman",
  "voice.send": "Kirim pesan suara",
  "send.notSent": "Belum terkirim",
  "send.retry": "Coba lagi",
  "send.cancel": "Batalkan unggahan",
  "send.progress": "Mengirim, {percent}",
  "voice.holdHint": "Tahan untuk merekam, lepas untuk mengirim",
  "voice.slideCancel": "Geser untuk membatalkan",
  "voice.lockHint": "Geser ke atas untuk mengunci",
  "voice.stop": "Berhenti dan dengarkan",
  "voice.delete": "Hapus rekaman",
  "voice.playRecording": "Putar rekaman",
  "voice.pauseRecording": "Jeda rekaman",
  "voice.locked": "Merekam. Kirim saat Anda selesai.",
  "voice.cancelled": "Rekaman dihapus",
  "voice.level": "Tingkat suara",
  "mention.message": "Pesan {name}",
  "mention.everyone": "Semua orang di grup ini",
  "mention.list": "Sebut seseorang",
  "composer.placeholder": "Pesan",
  "composer.editPlaceholder": "Edit pesan",
  "composer.editing": "Mengedit pesan",
  "composer.emoji": "Emoji dan stiker",
  "composer.attach": "Lampirkan",
  "composer.closeAttach": "Tutup lampiran",
  "composer.send": "Kirim",
  "composer.saveEdit": "Simpan edit",
  "composer.exited": "Anda tidak bisa lagi mengirim pesan ke grup ini.",
  "location.current": "Lokasi saya saat ini",
  "location.openMaps": "Buka di Peta",
  "location.liveUntil": "Langsung sampai {time}",
  "location.updated": "Diperbarui {time}",
  "location.lastUpdated": "Terakhir diperbarui {time}",
  "location.stop": "Berhenti berbagi",
  "location.share": "Bagikan lokasi",
  "location.blockedTitle": "Akses lokasi diblokir",
  "location.unavailableTitle": "Lokasi Anda tidak tersedia",
  "location.blockedBody": "Browser ini tidak mengizinkan Parley melihat keberadaan Anda. Izinkan lokasi untuk situs ini di pengaturan browser, lalu coba lagi.",
  "location.unavailableBody": "Perangkat ini tidak dapat menentukan keberadaan Anda. Pastikan lokasi aktif, lalu coba lagi.",
  "location.finding": "Mencari lokasi Anda…",
  "location.sendCurrent": "Kirim lokasi Anda saat ini",
  "location.accuracy": "Akurat hingga {distance}",
  "location.waiting": "Menunggu posisi Anda",
  "location.shareLive": "Bagikan lokasi langsung",
  "location.liveHint": "Diperbarui di sini sekitar setiap 15 detik selama Parley terbuka di perangkat ini.",
  "location.liveFor": "Bagikan lokasi langsung selama",
  "emoji.smileys": "Wajah",
  "emoji.gestures": "Gestur",
  "emoji.hearts": "Hati",
  "emoji.food": "Makanan",
  "emoji.nature": "Alam",
  "emoji.travel": "Perjalanan",
  "emoji.gifs": "GIF",
  "emoji.stickers": "Stiker",
  "emoji.insert": "Sisipkan {emoji}",
  "emoji.tab": "Emoji",
  "emoji.search": "Cari emoji",
  "emoji.recent": "Baru digunakan",
  "emoji.activities": "Aktivitas",
  "emoji.objects": "Benda",
  "emoji.noResults": "Tidak ada emoji yang cocok dengan “{query}”",
  "emoji.searchNote": "Mencari berdasarkan nama dalam bahasa Inggris",
  "emoji.skinTone": "Warna kulit",
  "emoji.tone0": "Standar",
  "emoji.tone1": "Terang",
  "emoji.tone2": "Agak terang",
  "emoji.tone3": "Sedang",
  "emoji.tone4": "Agak gelap",
  "emoji.tone5": "Gelap",
  "composer.keyboard": "Tampilkan keyboard",
  "gif.search": "Cari GIF",
  "gif.none": "GIF tidak ditemukan.",
  "gif.send": "Kirim GIF ini",
  "gif.powered": "Didukung oleh GIPHY",
  "contactSheet.title": "Bagikan kontak",
  "contactSheet.search": "Cari berdasarkan nama, nama pengguna, atau nomor",
  "contactSheet.contacts": "Kontak",
  "contactSheet.noMatch": "Belum ada yang cocok.",
  "contactSheet.empty": "Kontak Anda muncul di sini setelah Anda chat atau menelepon seseorang.",
  "wallpaper.title": "Tema chat",
  "wallpaper.applied": "{name} diterapkan",
  "wallpaper.chatOnly": "Tema chat hanya berlaku untuk chat ini.",
  "wallpaper.defaultHint": "Dipakai untuk chat yang tidak punya tema sendiri.",
  "wallpaper.default": "Bawaan",
  "wallpaper.paper": "Kertas",
  "wallpaper.dusk": "Senja",
  "wallpaper.ocean": "Laut",
  "wallpaper.ember": "Bara",
  "wallpaper.moss": "Lumut",
  "background.label": "Latar {name}",
  "disappearing.title": "Pesan yang hilang",
  "disappearing.off": "Mati",
  "disappearing.offHint": "Pesan tetap ada sampai Anda menghapusnya",
  "disappearing.dayHint": "Pesan hilang setelah sehari",
  "disappearing.weekHint": "Pesan hilang setelah seminggu",
  "disappearing.monthsHint": "Pesan hilang setelah tiga bulan",
  "disappearing.note": "Pesan baru mengikuti pengaturan ini. Pesan yang sudah ada tidak terpengaruh.",
  "disappearing.offToast": "Pesan yang hilang dimatikan",
  "disappearing.onToast": "Pesan hilang setelah {length}",
  "info.sent": "Terkirim",
  "info.sending": "Mengirim",
  "info.delivered": "Diterima",
  "info.notDelivered": "Belum diterima",
  "info.read": "Dibaca",
  "info.notRead": "Belum dibaca",
  "info.sentToGroup_one": "Terkirim ke {count} orang lain di grup ini.",
  "info.sentToGroup_other": "Terkirim ke {count} orang lain di grup ini.",
  "info.sentToChannel_one": "Terkirim ke {count} orang lain di saluran ini.",
  "info.sentToChannel_other": "Terkirim ke {count} orang lain di saluran ini.",
  "preview.deletedYou": "Anda menghapus pesan ini",
  deleteOne: "Hapus pesan?",
  scrollDown: "Ke pesan terbaru",
  "messages": "Pesan",
  newBelow_one: "{count} pesan baru",
  newBelow_other: "{count} pesan baru",
  "react.more": "Reaksi lainnya",
  "react.title": "Reaksi",
  "react.all": "Semua {count}",
  "react.tapToRemove": "Ketuk untuk menghapus",
  "react.summary_one": "{count} reaksi. Tampilkan siapa yang bereaksi",
  "react.summary_other": "{count} reaksi. Tampilkan siapa yang bereaksi",
  "voice.speed": "Kecepatan putar {speed}",
  "voice.position": "Posisi pesan suara",
  "doc.open": "Buka {name}",
  "poll.viewVotes": "Lihat suara",
  "poll.noVotes": "Belum ada suara",
  "reply.label": "Membalas {name}: {text}",
  "reply.labelYou": "Membalas pesan Anda: {text}",
  "contact.saveName": "Simpan {name} ke kontak Anda",
  "pinned.of": "Pesan yang disematkan {index} dari {total}",
  "pinned.all": "Pesan yang disematkan",
  "pinned.until": "Disematkan sampai {when}",
  "tray.remove": "Hapus foto ini",
  "tray.photo": "Foto {index} dari {total}",
  "tray.previous": "Foto sebelumnya",
  "tray.next": "Foto berikutnya",
  "tray.show": "Tampilkan foto {index} dari {total}",
  "tray.add": "Tambah foto",
  "tray.caption": "Tambahkan keterangan",
  "contactSheet.unpick": "Hapus {name}",
  "contactSheet.send_one": "Kirim kontak",
  "contactSheet.send_other": "Kirim {count} kontak",
  "contactSheet.pick": "Pilih siapa yang dibagikan",
  "schedule.actionAt": "Jadwalkan untuk {when}",
  "schedule.prevMonth": "Bulan sebelumnya",
  "schedule.nextMonth": "Bulan berikutnya",
  "schedule.hour": "Jam",
  "schedule.minute": "Menit",
  "schedule.period": "AM atau PM",
  "info.noTime": "Waktu tidak tercatat",
  "msg.privately": "Kirim pesan secara pribadi",
  "recordingVideoNames_one": "{names} sedang merekam video",
  "recordingVideoNames_other": "{names} sedang merekam video",
  "preview.videoNote": "Pesan video",
  "videoNote.record": "Rekam pesan video",
  "videoNote.holdHint": "Tahan untuk merekam video, lepas untuk mengirim",
  "videoNote.switchToVideo": "Beralih ke pesan video",
  "videoNote.switchToVoice": "Beralih ke pesan suara",
  "videoNote.send": "Kirim pesan video",
  "videoNote.flip": "Ganti kamera",
  "videoNote.camera": "Pratinjau kamera",
  "videoNote.time": "Durasi rekaman",
  "videoNote.locked": "Merekam pesan video. Kirim saat Anda selesai.",
  "videoNote.hold": "Merekam pesan video. Lepas untuk mengirim.",
  "videoNote.limitSent": "Pesan video maksimal berdurasi 1 menit, jadi pesan Anda sudah dikirim.",
  "videoNote.play": "Putar pesan video",
  "videoNote.pause": "Jeda pesan video",
  "videoNote.length": "Pesan video · {length}",
  "videoNote.load": "Muat pesan video",
  "videoNote.muted": "Diputar tanpa suara",
  "videoNote.yours": "Pesan video Anda",
  "videoNote.theirs": "Pesan video",
  "intro.encrypted": "Pesan dan panggilan dienkripsi secara end-to-end. Hanya orang di chat ini yang bisa membaca, mendengarkan, atau membagikannya.",
  "intro.learnMore": "Pelajari selengkapnya",
  "intro.encryptedGroup": "Pesan dan panggilan dienkripsi secara end-to-end. Hanya orang di grup ini yang bisa membaca, mendengarkan, atau membagikannya.",
  "intro.sealed": "Messages and calls are end-to-end encrypted.", // en
  "intro.sealedGroup": "Messages and calls in this group are end-to-end encrypted.", // en
  "event.past": "Pilih waktu yang belum lewat.",
  "wallpaper.doodles": "Coretan",
  "wallpaper.sage": "Hijau sage",
  "wallpaper.mint": "Mint",
  "wallpaper.sky": "Langit",
  "wallpaper.iris": "Iris",
  "wallpaper.lavender": "Lavender",
  "wallpaper.blush": "Merah pipi",
  "wallpaper.peach": "Persik",
  "wallpaper.butter": "Mentega",
  "sticker.search": "Cari stiker",
  "sticker.searchNote": "Mencari berdasarkan nama stiker",
  "sticker.noResults": "Tidak ada stiker yang cocok dengan “{query}”",
  "sticker.sections": "Paket stiker",
  "sticker.recent": "Terbaru",
  "sticker.favourites": "Favorit",
  "sticker.yours": "Stiker Anda",
  "sticker.create": "Buat",
  "sticker.createLabel": "Buat stiker dari foto",
  "sticker.sendNamed": "Kirim stiker: {name}",
  "sticker.addFavourite": "Tambahkan ke favorit",
  "sticker.removeFavourite": "Hapus dari favorit",
  "sticker.favourited": "Ditambahkan ke stiker favorit",
  "sticker.unfavourited": "Dihapus dari stiker favorit",
  "sticker.favouriteFailed": "Stiker itu tidak dapat disimpan di perangkat ini.",
  "sticker.delete": "Hapus stiker",
  "sticker.deleted": "Stiker dihapus",
  "sticker.credit": "Stiker animasi dari Noto Emoji milik Google, berlisensi CC BY 4.0",
  "stickerMaker.title": "Stiker baru",
  "stickerMaker.preview": "Tampilan stiker Anda nanti",
  "stickerMaker.hint": "Seret foto untuk menempatkannya. Cubit atau gunakan penggeser untuk memperbesar.",
  "stickerMaker.zoom": "Perbesaran",
  "stickerMaker.zoomIn": "Perbesar",
  "stickerMaker.zoomOut": "Perkecil",
  "stickerMaker.shape": "Bentuk stiker",
  "stickerMaker.rounded": "Sudut bulat",
  "stickerMaker.cutOut": "Pisahkan orang",
  "stickerMaker.cutting": "Mencari orangnya…",
  "stickerMaker.noPerson": "Tidak ada orang yang bisa dipisahkan di foto ini, jadi stiker tetap bulat.",
  "stickerMaker.cutFailed": "Pemisahan orang tidak tersedia di perangkat ini, jadi stiker tetap bulat.",
  "stickerMaker.outline": "Garis tepi putih",
  "stickerMaker.send": "Kirim stiker",
  "sticker.sendPicture": "Kirim stiker ini",
  "forwardedMany": "Forwarded many times", // en
  "forward.search": "Search chats", // en
  "forward.picked": "Chosen chats", // en
  "forward.chats": "Chats", // en
  "forward.unpick": "Remove {name}", // en
  "forward.send": "Send", // en
  "forward.count": "{n} of {max}", // en
  "forward.pickOne": "Pick one chat", // en
  "forward.pickUpTo": "Pick up to {count} chats", // en
  "forward.forwardedNote": "This was forwarded before, so it can go to one group at a time.", // en
  "forward.manyNote": "Forwarded many times. To slow down rumours, it can go to one chat at a time.", // en
  "forward.limitChats": "You can forward to up to {count} chats at a time", // en
  "forward.limitGroups": "A forwarded message can go to one group at a time", // en
  "forward.noMatch": "No chats match “{query}”", // en
  "forward.noChats": "No chats to forward to yet", // en
  "forward.doneChats_one": "Forwarded to {count} chat", // en
  "forward.doneChats_other": "Forwarded to {count} chats", // en
  "searchWeb.action": "Search the web", // en
  "searchWeb.title": "Search the web?", // en
  "searchWeb.body": "The words of this message go to Google in a new tab, outside Parley, so you can check whether they’re true. Nothing else from the chat goes with them.", // en
  "searchWeb.go": "Search", // en
  "preview.payment": "Payment", // en
  "preview.paymentRequest": "Payment request", // en
  "pay.preview.request": "{amount} request", // en
  "pay.preview.send": "{amount} payment", // en
  "pay.preview.withNote": "{line} · {note}", // en
  "pay.attach": "Payment", // en
  "pay.copyId": "Copy UPI ID", // en
  "pay.note.unverified": "Parley doesn’t move money and can’t see payments. “Paid” and “Received” are what people tap here, so check your UPI app or bank before you count on them.", // en
  "pay.note.appRefuses": "If your UPI app won’t open this payment, pay {id} from the app yourself, or scan the QR code.", // en
  "pay.chooser": "Pay with", // en
  "pay.payShare": "Pay {amount}", // en
  "pay.payWithUpi": "Pay with UPI", // en
  "pay.iPaid": "I’ve paid", // en
  "pay.shareId": "Share my UPI ID", // en
  "pay.shared": "Your UPI ID is on the card", // en
  "pay.received": "Received", // en
  "pay.notReceived": "Not received", // en
  "pay.label.send": "Payment", // en
  "pay.label.split_one": "Split bill · {count} person", // en
  "pay.label.split_other": "Split bill · {count} people", // en
  "pay.label.request": "Payment request", // en
  "pay.stranger.title": "{name} isn’t in your contacts.", // en
  "pay.stranger.body": "Only pay people you know.", // en
  "pay.stranger.bodySend": "You never need a PIN or a code to receive money.", // en
  "pay.details": "Details", // en
  "pay.detailsTitle": "Payment details", // en
  "pay.qr.title": "Pay with UPI", // en
  "pay.qr.noApp": "No UPI app opened on this phone. Scan this code from a phone that has one.", // en
  "pay.qr.to": "to {name}", // en
  "pay.qr.toFor": "to {name} · {note}", // en
  "pay.qr.label": "UPI QR code to pay {amount} to {name}", // en
  "pay.qr.scan": "Scan with any UPI app", // en
  "pay.qr.scanShare": "Scan to pay {amount} from another phone", // en
  "pay.upiId": "UPI ID", // en
  "pay.strangerSheet.title": "Pay someone you don’t know?", // en
  "pay.strangerSheet.body": "{name} isn’t in your contacts. Scammers send payment requests that look real: only pay if you know who this is and what it’s for.", // en
  "pay.strangerSheet.tip1": "Your UPI app shows whose account you’re paying. Check the name before you enter your PIN.", // en
  "pay.strangerSheet.tip2": "You never enter your UPI PIN to receive money.", // en
  "pay.strangerSheet.payAnyway": "Pay anyway", // en
  "pay.cancel.title": "Cancel this request?", // en
  "pay.cancel.body": "The card will say it was cancelled, and nobody can pay it from Parley any more.", // en
  "pay.cancel.action": "Cancel request", // en
  "pay.cancel.sendTitle": "Cancel this payment?", // en
  "pay.cancel.sendBody": "The card will say it was cancelled. If you’ve already paid in your UPI app, this doesn’t undo it.", // en
  "pay.cancel.sendAction": "Cancel payment", // en
  "pay.status.due": "Not paid yet", // en
  "pay.status.dueYou": "Not paid yet", // en
  "pay.status.waiting": "Waiting for {name} to pay", // en
  "pay.status.paid": "Paid · waiting for {name} to confirm", // en
  "pay.status.paidYou": "Paid · waiting for you to confirm", // en
  "pay.status.received": "Received · confirmed by {name}", // en
  "pay.status.receivedYou": "Received · you confirmed it", // en
  "pay.status.missing": "{name} says it hasn’t arrived", // en
  "pay.status.missingYou": "You said it hasn’t arrived", // en
  "pay.status.declined": "{name} declined", // en
  "pay.status.declinedYou": "You declined", // en
  "pay.status.askedId": "{name} wants to pay you. Share your UPI ID to get it.", // en
  "pay.status.waitingId": "Waiting for {name}’s UPI ID", // en
  "pay.status.cancelled": "{name} cancelled this request", // en
  "pay.status.cancelledYou": "You cancelled this request", // en
  "pay.status.cancelledSend": "{name} cancelled this payment", // en
  "pay.status.cancelledSendYou": "You cancelled this payment", // en
  "pay.status.cancelledSplit": "Cancelled", // en
  "pay.tally": "{received} of {total} received", // en
  "pay.confirmShort": "Confirm", // en
  "pay.chip.due": "Not paid", // en
  "pay.chip.paid": "Paid", // en
  "pay.chip.received": "Received", // en
  "pay.chip.missing": "Not received", // en
  "pay.chip.declined": "Declined", // en
  "pay.paid.title": "Mark as paid", // en
  "pay.paid.body": "Let {name} know you’ve paid {amount}. They’ll be asked to confirm it arrived.", // en
  "pay.paid.utr": "UPI transaction ID (optional)", // en
  "pay.paid.utrHint": "The 12-digit UTR or transaction ID your UPI app shows after paying.", // en
  "pay.paid.notYet": "Not yet", // en
  "pay.confirm.title": "Payment from {name}", // en
  "pay.confirm.said": "{name} says they’ve paid you {amount}. Did it reach your account?", // en
  "pay.confirm.notSaid": "{name} hasn’t said they’ve paid {amount} yet. Mark it received if it reached you another way.", // en
  "pay.confirm.check": "Check your UPI app or bank first: Parley can’t see payments.", // en
  "pay.utr": "Transaction ID", // en
  "pay.utrShort": "UTR {utr}", // en
  "pay.detail.paid": "Paid · {time}", // en
  "pay.detail.received": "Received · {time}", // en
  "pay.detail.missing": "Not received · {time}", // en
  "pay.payTo": "Pay to", // en
  "pay.noIdYet": "No UPI ID shared yet", // en
  "pay.from": "From", // en
  "pay.who": "Who pays", // en
  "pay.markReceived": "Mark received", // en
  "pay.unpaid": "I haven’t paid yet", // en
  "pay.decline": "Decline request", // en
  "pay.declineSend": "Decline payment", // en
  "pay.sheetTitle": "Payment", // en
  "pay.form.request": "Request money", // en
  "pay.form.send": "Send money", // en
  "pay.form.payWho": "Pay who?", // en
  "pay.form.total": "Total", // en
  "pay.form.amount": "Amount", // en
  "pay.form.limit": "Up to {max} per payment", // en
  "pay.form.each_one": "{each} from 1 person", // en
  "pay.form.each_other": "{each} each from {count} people", // en
  "pay.form.eachWithYou_one": "{each} each, split {count} way with you", // en
  "pay.form.eachWithYou_other": "{each} each, split {count} ways with you", // en
  "pay.form.notePlaceholder": "What’s it for? (optional)", // en
  "pay.form.note": "Note", // en
  "pay.form.splitWith": "Split with", // en
  "pay.form.all": "All", // en
  "pay.form.none": "None", // en
  "pay.form.equally": "Equally", // en
  "pay.form.custom": "Custom amounts", // en
  "pay.form.withMe": "Count my share", // en
  "pay.form.withMeSub": "You paid the bill and keep your own part", // en
  "pay.form.shareOf": "{name}’s share", // en
  "pay.form.paidTo": "Paid to your UPI ID", // en
  "pay.form.change": "Change", // en
  "pay.form.savedForNext": "Saved in Settings → Payments for next time. People see it only on cards you send them.", // en
  "pay.form.idFromCard": "From a payment card {name} sent", // en
  "pay.form.noIdKnown": "{name} hasn’t shared a UPI ID with you yet. Parley will ask for it on the card, and you can pay once they share it.", // en
  "pay.form.footnote": "You pay and get paid in your own UPI app. Parley never sees your bank details or your PIN.", // en
  "pay.form.pickSomeone": "Pick at least one person.", // en
  "pay.form.pickPayee": "Pick who you’re paying.", // en
  "pay.form.enterAmount": "Enter an amount.", // en
  "pay.form.range": "Enter an amount between {min} and {max}.", // en
  "pay.form.shareRange": "Each person’s share must be between {min} and {max}.", // en
  "pay.form.requestAmount": "Request {amount}", // en
  "pay.form.requestAction": "Request money", // en
  "pay.form.payAmount": "Pay {amount}", // en
  "pay.form.payAction": "Pay", // en
  "pay.form.askId": "Ask {name} for their UPI ID", // en
  "pay.noAppToast": "No UPI app on this phone. The card’s Details has its QR code, to scan from another phone.", // en
  "statusAnswer": "{name} · Question", // en
  "statusMention.label": "Status mention", // en
  "statusMention.theirs": "{name} mentioned you in their status", // en
  "statusMention.mine": "You mentioned them in your status", // en
  "statusMention.view": "View", // en
  "statusMention.gone": "This status update has ended.", // en
  "preview.statusMention": "Status mention", // en
  "search.byDate": "Search by date", // en
  "search.byDateTitle": "Go to date", // en
  "search.byDateEmpty": "No messages here yet.", // en
  "search.byDateNote": "Pick a day with messages, back to {from}, to go to its first message.", // en
  "search.filters": "Search filters", // en
  "event.remind.title": "Remind me", // en
  "event.remind.atTime": "At the time", // en
  "event.remind.min15": "15 minutes before", // en
  "event.remind.hour1": "1 hour before", // en
  "event.remind.day1": "1 day before", // en
  "event.remind.none": "Don’t remind me", // en
  "event.remind.on": "Reminder · {when}", // en
  "event.remind.off": "Remind me", // en
  "event.remind.done": "You’ll be reminded {when}", // en
  "event.remind.alertTitle": "Event reminder", // en
  "event.remind.startsNow": "Starting now · {time}", // en
  "event.remind.startsAt": "Starts at {time}", // en
  "event.remind.startsTomorrow": "Starts tomorrow at {time}", // en
  "event.remind.open": "Open event", // en
  "event.remind.form": "Remind people who are going", // en
  "event.remind.formHint": "Everyone who answers Going is reminded then. Each person can change their own.", // en
  "event.calendar.action": "Add to calendar", // en
  "event.calendar.title": "Add to calendar", // en
  "event.calendar.google": "Google Calendar", // en
  "event.calendar.googleHint": "Opens Google Calendar with the event filled in", // en
  "event.calendar.file": "Calendar file (.ics)", // en
  "event.calendar.fileHint": "For Apple Calendar, Outlook and most calendar apps", // en
  "event.calendar.note": "The event’s name, time and place leave Parley for the calendar you pick.", // en
  "event.calendar.saved": "Calendar file saved", // en
  "event.calendar.from": "From a Parley chat", // en
  "event.past.card": "This event has passed", // en
  "location.openGoogle": "Open in Google Maps", // en
  "location.modes": "What to share", // en
  "location.mode.current": "Current", // en
  "location.mode.live": "Live", // en
  "location.mode.search": "Search", // en
  "location.mode.pin": "Pin a spot", // en
  "location.searchPlaceholder": "Search for a place", // en
  "location.searchTitle": "Search for a place", // en
  "location.searchHint": "Type a place or an address. Results appear as you type.", // en
  "location.searchEmpty": "Nothing matches “{query}”.", // en
  "location.searchFailed": "Place search isn’t available right now. Try again in a moment.", // en
  "location.sendPlace": "Send this place", // en
  "location.pinHint": "Drag the map until the pin is on the spot you want to send.", // en
  "location.sendSpot": "Send this spot", // en
  "location.pinned": "Pinned spot", // en
  "wallpaper.tabs": "Theme sections", // en
  "wallpaper.tabBackground": "Background", // en
  "wallpaper.tabChat": "Chat", // en
  "wallpaper.bubble.classic": "Classic", // en
  "wallpaper.bubble.soft": "Soft", // en
  "wallpaper.bubble.outline": "Outline", // en
  "wallpaper.bubble.glass": "Glass", // en
  "wallpaper.bubble.sharp": "Sharp", // en
  "wallpaper.bubble.pill": "Pill", // en
  "wallpaper.bubble.plain": "Plain", // en
  "wallpaper.bubble.original": "Original", // en
  "wallpaper.bubble.candy": "Candy", // en
  "wallpaper.bubble.forest": "Forest", // en
  "wallpaper.bubbleApplied": "{name} bubbles applied", // en
  "wallpaper.bubbleGroup": "Bubble styles", // en
  "wallpaper.bubbleColours": "Colours", // en
  "wallpaper.customColour": "Custom colour", // en
  "wallpaper.hue": "Hue", // en
  "wallpaper.shade": "Saturation and brightness", // en
  "wallpaper.bubbleHint": "Your messages and the ones you receive take this style.", // en
  "wallpaper.bubbleDefault": "Default ({name})", // en
  "wallpaper.uploadTile": "Upload", // en
  "wallpaper.cat.basic": "Basic", // en
  "wallpaper.poppy": "Poppy", // en
  "wallpaper.reeds": "Reeds", // en
  "wallpaper.wheat": "Wheat", // en
  "wallpaper.dots": "Dots", // en
  "wallpaper.grid": "Grid", // en
  "wallpaper.waves": "Waves", // en
  "wallpaper.rings": "Rings", // en
  "wallpaper.circles": "Circles", // en
  "wallpaper.triangles": "Triangles", // en
  "wallpaper.diamonds": "Diamonds", // en
  "wallpaper.cream": "Cream", // en
  "wallpaper.stone": "Stone", // en
  "wallpaper.coral": "Coral", // en
  "wallpaper.teal": "Teal", // en
  "wallpaper.rose": "Rose", // en
  "wallpaper.fog": "Fog", // en
  "wallpaper.sand": "Sand", // en
  "wallpaper.pearl": "Pearl", // en
  "wallpaper.cat.shapes": "Shapes", // en
  "wallpaper.fern": "Fern", // en
  "wallpaper.olive": "Olive", // en
  "wallpaper.arches": "Arches", // en
  "wallpaper.bands": "Bands", // en
  "wallpaper.blocks": "Blocks", // en
  "wallpaper.orbit": "Orbit", // en
  "wallpaper.cat.art": "Artwork", // en
  "wallpaper.leaves": "Leaves", // en
  "wallpaper.sleepyOtter": "Sleepy otter", // en
  "wallpaper.paperBoats": "Paper boats", // en
  "wallpaper.mossHillside": "Moss hillside", // en
  "wallpaper.tangerineDunes": "Tangerine dunes", // en
  "wallpaper.blueTiles": "Blue tiles", // en
  "wallpaper.cherryBlossom": "Cherry blossom", // en
  "wallpaper.nightHarbour": "Night harbour", // en
  "wallpaper.lavenderClouds": "Lavender clouds", // en
  "wallpaper.mistyPines": "Misty pines", // en
  "wallpaper.openOcean": "Open ocean", // en
  "wallpaper.creamMarble": "Cream marble", // en
  "wallpaper.linenPaper": "Linen paper", // en
  "wallpaper.rainyNight": "Rainy night", // en
  "wallpaper.desertDunes": "Desert dunes", // en
  "wallpaper.inkMountains": "Ink mountains", // en
  "wallpaper.plumSilk": "Plum silk", // en
  "wallpaper.watercolourWash": "Watercolour wash", // en
  "wallpaper.milkyWayLake": "Milky Way lake", // en
  "wallpaper.northernLights": "Northern lights", // en
  "wallpaper.autumnBirches": "Autumn birches", // en
  "wallpaper.pastelTerrazzo": "Pastel terrazzo", // en
  "wallpaper.monsteraShadow": "Monstera shadow", // en
  "wallpaper.monstera": "Monstera", // en
  "wallpaper.garden": "Garden", // en
  "wallpaper.scribbles": "Sketch", // en
  "wallpaper.bars": "Bars", // en
  "wallpaper.moon": "Moon", // en
  "wallpaper.bubble.sticker": "Sticker", // en
  "wallpaper.bubble.pop": "Pop", // en
  "wallpaper.bubble.neon": "Neon", // en
  "wallpaper.bubble.auto": "Match theme", // en
  "wallpaper.cat.basics": "Basics", // en
  "wallpaper.cat.colours": "Colours", // en
  "wallpaper.cat.custom": "Custom colour", // en
  "wallpaper.cat.live": "Live", // en
  "wallpaper.cat.photos": "Your photos", // en
  "wallpaper.custom": "Custom colour", // en
  "wallpaper.custom.brightness": "Brightness", // en
  "wallpaper.custom.swatch": "Colour {n}", // en
  "wallpaper.live": "Live", // en
  "wallpaper.aurora": "Aurora", // en
  "wallpaper.tide": "Tide", // en
  "wallpaper.glow": "Glow", // en
  "wallpaper.select": "Select", // en
  "wallpaper.cancel": "Cancel", // en
  "wallpaper.selected": "{n} selected", // en
  "wallpaper.deleteSelected": "Delete ({n})", // en
  "wallpaper.photosDeleted": "Photos deleted", // en
  "wallpaper.photoN": "Photo {n}", // en
  "wallpaper.summary": "{wall} · {bubble}", // en
  "pdf.pageOf": "Page {n} of {count}", // en
  "pdf.cantOpen": "This PDF can't be opened here.", // en
  "pdf.share": "Share", // en
  "pdf.zoomIn": "Zoom in", // en
  "pdf.zoomOut": "Zoom out", // en
  "pdf.label": "{name}, PDF", // en
  "doc.viewerLabel": "{name}", // en
  "doc.noPreview": "Parley can't show this kind of file. Open it in another app, or save it.", // en
  "doc.openElsewhere": "Open in another app", // en
  "doc.cantRead": "This file can't be shown here.", // en
  "doc.cutShort": "Showing the start of a long file. Save it to see all of it.", // en
};
