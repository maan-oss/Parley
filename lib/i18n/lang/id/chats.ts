import type { Translation } from "../../types";
import type { en } from "../../ns/chats";

export const id: Translation<typeof en> = {
  "new.chooseContacts": "Pilih kontak",
  "new.checkContacts_one": "Periksa {count} kontak",
  "new.checkContacts_other": "Periksa {count} kontak",
  "new.noNumbers": "Tidak ada kontak Anda yang punya nomor.",
  "new.contactsDenied": "Parley perlu akses ke kontak Anda. Izinkan di pengaturan ponsel Anda.",
  "imported": "Chat yang diimpor",
  "new.fromContacts": "Dari kontak di ponsel Anda",
  "new.fromContactsHint": "Periksa nomor dari kontak Anda",
  "new.importing": "Memeriksa…",
  "new.importNote": "Parley memeriksa nomor ini sekali dan tidak menyimpan satu pun dari nomor tersebut.",
  "new.importNone": "Tidak ada nomor ini yang ada di Parley.",
  title: "Chat",
  backToChats: "Kembali ke chat",
  archived: "Diarsipkan",
  locked: "Chat terkunci",
  starred: "Pesan berbintang",
  newChat: "Chat baru",
  messageYourself: "Kirim pesan ke diri sendiri",
  messageYourselfHint: "Catatan dan pengingat untuk diri sendiri",
  hideList: "Sembunyikan chat",
  showList: "Tampilkan chat",
  lockAgain: "Kunci chat lagi",
  lockedHidden: "Chat terkunci disembunyikan lagi",
  lockedNote: "Disembunyikan dari Chat dan pencarian sampai Anda membukanya dengan PIN. Notifikasi dari chat ini tidak menampilkan nama atau teks.",
  lockedNew: "Chat terkunci, pesan baru",
  typing: "mengetik",
  typingNames_one: "{names} sedang mengetik",
  typingNames_other: "{names} sedang mengetik",
  recording: "merekam audio",
  recordingNames_one: "{names} sedang merekam audio",
  recordingNames_other: "{names} sedang merekam audio",
  mentionYou: "@Anda",
  mentioned: "Menyebut Anda",
  unread_one: "{count} belum dibaca",
  unread_other: "{count} belum dibaca",
  unreadMuted_one: "{count} belum dibaca, dibisukan",
  unreadMuted_other: "{count} belum dibaca, dibisukan",
  selected_one: "{count} dipilih",
  selected_other: "{count} dipilih",
  "filter.label": "Saring chat",
  "filter.all": "Semua",
  "filter.unread": "Belum dibaca",
  "filter.groups": "Grup",
  "filter.personal": "Pribadi",
  "folders.new": "Folder baru",
  "folders.edit": "Edit folder",
  "folders.name": "Nama folder",
  "folders.chats": "Chat dalam folder ini",
  "folders.hint": "Pilih chat yang akan tampil di folder ini pada daftar Chat Anda.",
  "folders.delete": "Hapus folder",
  "folders.deleteTitle": "Hapus folder ini?",
  "folders.deleteBody": "Chat di dalamnya tetap ada di daftar Chat Anda. Hanya folder yang dihapus.",
  "folders.deleteAction": "Hapus",
  "folders.noChats": "Mulai chat terlebih dahulu, lalu tambahkan ke folder.",
  "folders.limit": "Anda sudah mencapai batas folder. Hapus salah satu untuk membuat yang baru.",
  "search.placeholder": "Cari atau mulai chat baru",
  "search.locked": "Cari chat terkunci",
  "search.label": "Cari chat",
  "search.clear": "Hapus pencarian",
  "menu.newGroup": "Grup baru",
  "menu.newBroadcast": "Daftar siaran baru",
  "menu.refresh": "Muat ulang",
  "menu.markAllRead": "Tandai semua sudah dibaca",
  "menu.settings": "Pengaturan chat",
  "menu.keyboard": "Pintasan keyboard",
  "shortcut.add": "Tambahkan pintasan",
  "shortcut.remove": "Hapus pintasan",
  "shortcut.added": "Pintasan ditambahkan",
  "shortcut.removed": "Pintasan dihapus",
  "shortcut.list": "Pintasan",
  "shortcut.open": "Buka {name}",
  "row.pin": "Sematkan chat",
  "row.unpin": "Lepas sematan chat",
  "row.markRead": "Tandai sudah dibaca",
  "row.markUnread": "Tandai belum dibaca",
  "row.archive": "Arsipkan chat",
  "row.unarchive": "Keluarkan chat dari arsip",
  "row.delete": "Hapus chat",
  "row.options": "Opsi untuk {name}",
  "swipe.pin": "Sematkan",
  "swipe.unpin": "Lepas sematan",
  "swipe.archive": "Arsipkan",
  "swipe.restore": "Pulihkan",
  "empty.title": "Belum ada chat",
  "empty.text": "Cari seseorang di Parley dengan nama, nama pengguna, atau nomor telepon untuk mulai chat.",
  "empty.action": "Cari seseorang",
  "empty.noMatch": "Tidak ada chat yang cocok dengan “{query}”.",
  "empty.archived": "Tidak ada chat yang diarsipkan.",
  "empty.locked": "Tidak ada chat terkunci.",
  "empty.filter": "Tidak ada chat dalam saringan ini.",
  "desktop.title": "Parley untuk desktop",
  "desktop.hint": "Pilih chat untuk mulai. Gunakan {keys} untuk mencari di semua chat dan pesan.",
  "desktop.signedIn": "Masuk sebagai {name}",
  "keys.ctrl": "Ctrl",
  "keys.alt": "Alt",
  "keys.shift": "Shift",
  "keys.enter": "Enter",
  "keys.esc": "Esc",
  "keys.space": "Spasi",
  "new.search": "Nama, nama pengguna, atau nomor telepon",
  "new.broadcastHint": "Satu pesan, dikirim ke setiap orang secara terpisah",
  "new.contacts": "Kontak Anda",
  "new.opening": "Membuka…",
  "new.onParley": "Di Parley",
  "new.noMatch": "Tidak ada yang di Parley cocok dengan itu. Periksa ejaannya, atau minta nama pengguna mereka.",
  "new.emptyText": "Cari dengan nama, nama pengguna, atau nomor telepon. Mereka perlu punya akun di Parley untuk bisa chat.",
  "group.search": "Cari orang",
  "group.selected": "Dipilih",
  "group.hint": "Cari orang di Parley untuk menambahkan mereka. Anda hanya bisa menambahkan orang yang punya akun.",
  "group.choose": "Pilih minimal satu orang",
  "group.name": "Nama grup",
  "group.description": "Deskripsi (opsional)",
  "group.inCommunity": "Grup ini akan berada di dalam {name}.",
  "group.members_one": "Anggota · {count}",
  "group.members_other": "Anggota · {count}",
  "group.creating": "Membuat…",
  "group.create": "Buat grup",
  "group.created": "Grup “{name}” dibuat",
  "starredEmpty.title": "Belum ada pesan berbintang",
  "starredEmpty.text": "Tekan dan tahan pesan, lalu pilih Beri bintang. Pesan akan muncul di sini.",
  starredUnstar: "Hapus bintang pesan",
  "nav.label": "Utama",
  "nav.chats": "Chat",
  "nav.people": "Orang",
  "nav.updates": "Pembaruan",
  "nav.groups": "Grup",
  "nav.calls": "Panggilan",
  "nav.settings": "Pengaturan",
  "nav.updatesNew": "{label}, pembaruan baru",
  "nav.badgeMax": "{count}+",
  "nav.profile": "Profil Anda",
  "nav.search": "Cari (Ctrl K)",
  "nav.themeLight": "Tema: terang",
  "nav.themeDark": "Tema: gelap",
  "nav.newChat": "Mulai chat baru",
  "connection.connecting": "Menghubungkan…",
  "connection.waiting": "Menunggu jaringan",
  "connection.back": "Terhubung",
  "nav.unread_one": "{label}, {count} pesan belum dibaca",
  "nav.unread_other": "{label}, {count} pesan belum dibaca",
  "palette.placeholder": "Cari chat dan pesan",
  "palette.noMessages": "Belum ada pesan",
  "palette.fromYou": "Anda: {text}",
  "palette.contact": "Kontak",
  "palette.group": "Grup",
  "palette.messageIn": "{chat} · {sender}",
  "palette.noMatch": "Tidak ada yang cocok dengan “{query}”.",
  "palette.move": "pindah",
  "palette.open": "buka",
  "palette.toggle": "ganti",
  "alert.locked": "Pesan baru di chat terkunci",
  "alert.newMessage": "Pesan baru",
  "alert.mentioned": "{name} menyebut Anda di {chat}",
  "alert.fromSender": "{name}: {text}",
  "refreshed": "Sudah terbaru",
  "search.archived": "Cari chat yang diarsipkan",
  "search.messages": "Pesan",
  "swipe.mute": "Bisukan",
  "swipe.unmute": "Aktifkan suara",
  "swipe.read": "Baca",
  "swipe.unread": "Belum dibaca",
  archivedKeep: "Chat ini tetap diarsipkan saat ada pesan baru.",
  archivedReturn: "Chat kembali ke Chat saat ada pesan baru.",
  "palette.recent": "Chat terbaru",
  resizeList: "Ubah ukuran daftar chat",
  "empty.showAll": "Tampilkan semua chat",
  "feedback.title": "Laporkan masalah",
  "feedback.intro": "Beri tahu kami apa yang salah",
  "feedback.category": "Tentang apa?",
  "feedback.optional": "Opsional",
  "feedback.label": "Apa yang terjadi?",
  "feedback.placeholder": "Contoh: setelah saya mengarsipkan chat, daftarnya berhenti bisa digulir.",
  "feedback.tooShort": "Tambahkan beberapa kata tentang apa yang terjadi.",
  "feedback.limit": "Anda sudah mengirim beberapa laporan dalam satu jam terakhir. Coba lagi sebentar lagi.",
  "feedback.note": "Dikirim beserta layar yang sedang Anda lihat dan browser Anda, tidak pernah pesan Anda.",
  "feedback.send": "Kirim laporan",
  "feedback.sending": "Mengirim…",
  "feedback.thanksTitle": "Terima kasih sudah memberi tahu kami",
  "feedback.thanksText": "Laporan Anda sudah sampai ke tim Parley. Kami membaca setiap laporan.",
  "feedback.cat.messages": "Pesan",
  "feedback.cat.chats": "Daftar chat",
  "feedback.cat.calls": "Panggilan",
  "feedback.cat.groups": "Grup",
  "feedback.cat.looks": "Tampilannya salah",
  "feedback.cat.slow": "Lambat atau macet",
  "feedback.cat.other": "Lainnya",
  "nav.feedback": "Masukan",
  "nav.themeCurrent": "Saat ini",
  "menu.archive": "Chat yang diarsipkan",
  "menu.allReadDone": "Semua chat ditandai sudah dibaca",
  "menu.allReadAlready": "Semua chat sudah dibaca",
  "nav.theme": "Tema",
  "nav.themeLightShort": "Terang",
  "nav.themeDarkShort": "Gelap",
  "recordingVideo": "merekam video",
  "recordingVideoNames_one": "{names} sedang merekam video",
  "recordingVideoNames_other": "{names} sedang merekam video",
  "new.scanQr": "Pindai kode QR",
  "new.scanQrHint": "Kirim pesan ke seseorang dengan memindai kodenya",
  "contactLink.message": "Kirim pesan",
  "contactLink.opening": "Membuka…",
  "contactLink.notNow": "Nanti saja",
  "contactLink.self": "Ini kode QR Anda sendiri. Orang lain memindainya untuk mengirim pesan kepada Anda.",
  "contactLink.signedOut": "Masuk ke Parley untuk mengirim pesan ke {name}.",
  "contactLink.invalidTitle": "Kode QR ini sudah tidak berlaku",
  "contactLink.invalidText": "Kode ini mungkin sudah diatur ulang. Minta kode atau tautan terbaru kepada orang tersebut.",
  "contactLink.openParley": "Buka Parley",
  "requests.title": "Message requests", // en
  "requests.row_one": "Message requests, {count} waiting", // en
  "requests.row_other": "Message requests, {count} waiting", // en
  "requests.note": "Messages from people who aren’t in your contacts. They make no sound, and the sender won’t know you’ve read them until you accept.", // en
  "requests.search": "Search requests", // en
  "requests.empty": "No message requests", // en
  "requests.accept": "Accept", // en
  "requests.delete": "Delete", // en
  "requests.block": "Block", // en
  "requests.report": "Report", // en
  "requests.accepted": "{name} moved to Chats", // en
  "requests.deleted": "Request deleted", // en
  "requests.blocked": "{name} blocked", // en
  "requests.blockTitle": "Block {name}?", // en
  "requests.blockBody": "They won’t be able to message or call you, and this request is deleted.", // en
  "requests.panel": "Message request", // en
  "requests.notContact": "{name} isn’t in your contacts", // en
  "requests.noGroups": "No groups in common", // en
  "requests.oneGroup": "You’re both in {name}", // en
  "requests.groups_one": "{count} group in common", // en
  "requests.groups_other": "{count} groups in common", // en
  "requests.explain": "They won’t know you’ve read their messages until you accept. Replying accepts too.", // en
  "requests.scam": "Possible scam", // en
  "requests.addedBy": "Added by {name} · Tap to review", // en
  "requests.reviewGroup": "Waiting for you to review", // en
  "filter.favorites": "Favourites", // en
  "favorites.title": "Favourites", // en
  "favorites.add": "Add to Favourites", // en
  "favorites.remove": "Remove from Favourites", // en
  "favorites.added": "{name} added to Favourites", // en
  "favorites.removed": "{name} removed from Favourites", // en
  "favorites.full": "Favourites are full ({max}). Remove one first.", // en
  "favorites.edit": "Edit Favourites", // en
  "favorites.editNote": "The people and groups you pick, in your order. They show under Favourites in Chats, and the people at the top of Calls. Drag one by its handle to move it.", // en
  "favorites.none": "No favourites yet", // en
  "favorites.noneHint": "Add the people and groups you talk to most, to reach them in one tap.", // en
  "favorites.emptyText": "Add the chats you open most, and they wait here in your order.", // en
  "favorites.emptyAction": "Add favourites", // en
  "favorites.addTitle": "Add to Favourites", // en
  "favorites.addMore": "Add people or groups", // en
  "favorites.addOne": "Add {name}", // en
  "favorites.search": "Search chats", // en
  "favorites.noMatch": "No more chats to add", // en
  "favorites.count": "{shown} of {max}", // en
  "favorites.move": "Move {name}", // en
  "favorites.removeOne": "Remove {name} from Favourites", // en
  "favorites.group": "Group", // en
  "favorites.person": "Contact", // en
  "favorites.rowTitle": "Favourite", // en
  "favorites.rowHint": "Shows under Favourites in Chats", // en
  "search.groupsInCommon": "Groups in common", // en
  "search.withNames": "With {names}", // en
  "reminder.alertTitle": "Reminder", // en
  "reminder.alertBody": "You asked to be reminded about a message", // en
  "reminder.menu": "Remind me", // en
  "reminder.menuSet": "Reminder · {when}", // en
  "reminder.title": "Remind me about this message", // en
  "reminder.inHour": "In 1 hour", // en
  "reminder.tonight": "Tonight", // en
  "reminder.tomorrow": "Tomorrow morning", // en
  "reminder.custom": "Pick a day and time", // en
  "reminder.setAt": "Remind me {when}", // en
  "reminder.setFor": "Reminder set for {when}", // en
  "reminder.tomorrowAt": "Tomorrow, {time}", // en
  "reminder.dayAt": "{day}, {time}", // en
  "reminder.remove": "Remove reminder", // en
  "reminder.removed": "Reminder removed", // en
  "reminder.badTime": "Pick a time from a minute from now to a year ahead.", // en
  "reminder.note": "Only you see this reminder. What it’s about is sealed on your devices: Parley’s server keeps only when to remind you.", // en
  "reminder.body": "{name}: {text}", // en
  "reminder.bodyIn": "{name} in {chat}: {text}", // en
  "reminder.from": "A message from {name}", // en
  "reminder.fromIn": "A message from {name} in {chat}", // en
  "reminder.open": "Go to message", // en
  "reminder.dismiss": "Dismiss reminder", // en
  "reminder.gone": "This message is no longer in the chat", // en
  "reminder.set": "Reminder set", // en
  "reminder.yours": "Your message", // en
  "reminder.yoursIn": "Your message in {chat}", // en
  "update.ready": "Update ready", // en
  "update.restart": "Restart", // en
  "update.later": "Not now", // en
  "alerts.off": "Desktop alerts are off", // en
  "alerts.dismiss": "Dismiss", // en
  "select.start": "Select chats", // en
  "select.count": "{count} selected", // en
  "select.cancel": "Cancel selection", // en
  "select.bar": "Actions for the selected chats", // en
  "select.read": "Mark as read", // en
  "select.archive": "Archive", // en
  "select.favourite": "Favourite", // en
  "select.unfavourite": "Unfavourite", // en
  "select.mute": "Mute", // en
  "select.unmute": "Unmute", // en
  "select.delete": "Delete", // en
  "select.deleteTitle": "Delete the selected chats?", // en
  "select.deleteBody": "They leave your Chats list along with their messages. A group among them is left first.", // en
  "select.deleteAction": "Delete chats", // en
  "folders.addTo": "Add to folder", // en
  "folders.addToRow": "Show this chat under one of your folders", // en
  "folders.addToHint": "Tick the folders this chat should show under.", // en
  "folders.addToNone": "You don’t have any folders yet. Make one, then add this chat to it.", // en
  "folders.saved": "Folders saved", // en
  "select.marked_one": "{count} chat marked as read", // en
  "select.marked_other": "{count} chats marked as read", // en
  "select.archived_one": "{count} chat archived", // en
  "select.archived_other": "{count} chats archived", // en
  "select.deleted_one": "{count} chat deleted", // en
  "select.deleted_other": "{count} chats deleted", // en
  "select.muted_one": "{count} chat muted", // en
  "select.muted_other": "{count} chats muted", // en
  "select.unmuted_one": "{count} chat unmuted", // en
  "select.unmuted_other": "{count} chats unmuted", // en
  "select.favourited_one": "{count} chat added to favourites", // en
  "select.favourited_other": "{count} chats added to favourites", // en
  "select.unfavourited_one": "{count} chat taken out of favourites", // en
  "select.unfavourited_other": "{count} chats taken out of favourites", // en
};
