import type { Translation } from "../../types";
import type { en } from "../../ns/groups";

export const id: Translation<typeof en> = {
  "invite.title": "Undang lewat tautan",
  "invite.subtitle": "Siapa pun yang punya tautan bisa bergabung",
  "invite.body": "Siapa pun yang memiliki tautan ini bisa bergabung ke {name} tanpa menunggu untuk ditambahkan. Atur ulang tautan untuk menghentikan tautan lama.",
  "invite.copy": "Salin tautan",
  "invite.copied": "Tautan disalin",
  "invite.shareText": "Gabung ke {name} di Parley",
  "invite.reset": "Atur ulang tautan",
  "invite.resetDone": "Tautan baru dibuat. Tautan lama sudah tidak berfungsi.",
  "invite.message": "Buka tautan ini untuk bergabung ke grup Parley saya “{name}”: {url}",
  "invite.linkMessage": "Buka tautan ini untuk bergabung ke grup Parley saya: {url}",
  "join.invalidTitle": "Tautan undangan ini sudah tidak berlaku",
  "join.invalidText": "Minta tautan baru kepada seseorang di grup.",
  "join.members_one": "{count} anggota",
  "join.members_other": "{count} anggota",
  "join.already": "Anda sudah ada di grup ini.",
  "join.note": "Anda akan bergabung dengan nama Anda, supaya grup tahu Anda ada di sini.",
  "join.open": "Buka grup",
  "join.joining": "Bergabung…",
  "join.join": "Gabung ke grup",
  "join.request": "Minta bergabung",
  "join.requestNote": "Grup ini menyetujui anggota baru. Admin akan memutuskan apakah Anda diizinkan masuk.",
  "join.requested": "Permintaan terkirim. Admin akan meninjaunya.",
  "join.requestedNote": "Anda akan diizinkan masuk setelah admin menyetujui. Anda bisa menutup halaman ini.",
  "community.title": "Komunitas",
  "community.new": "Komunitas baru",
  "community.name": "Nama komunitas",
  "community.about": "Tentang apa? (opsional)",
  "community.description": "Deskripsi",
  "community.note": "Anda menjadi adminnya. Hanya admin yang bisa mengirim pesan di saluran pengumumannya.",
  "community.create": "Buat komunitas",
  "community.ready": "{name} sudah siap",
  "community.yours": "Komunitas Anda",
  "community.noDescription": "Tidak ada deskripsi",
  "community.discover": "Jelajahi",
  "community.members_one": "{count} anggota",
  "community.members_other": "{count} anggota",
  "community.joinButton": "Gabung",
  "community.joined": "Bergabung ke {name}",
  "community.empty": "Belum ada komunitas. Mulai satu untuk kumpulan grup, dengan saluran pengumuman.",
  "community.notFound": "Komunitas tidak ditemukan.",
  "community.heading": "Komunitas",
  "community.groups_one": "{count} grup",
  "community.groups_other": "{count} grup",
  "community.groupsTitle": "Grup",
  "community.announcements": "Pengumuman · hanya admin yang bisa mengirim",
  "community.tapToJoin_one": "{count} anggota · ketuk untuk bergabung",
  "community.tapToJoin_other": "{count} anggota · ketuk untuk bergabung",
  "community.noGroups": "Belum ada grup.",
  "community.newGroup": "Grup baru dalam komunitas ini",
  "community.leaveConfirm": "Keluar dari {name}? Anda juga akan keluar dari grupnya.",
  "community.keep": "Tetap",
  "community.leave": "Keluar",
  "community.leaveTitle": "Keluar dari komunitas",
  "community.join": "Gabung ke komunitas",
  "admin.nameRequired": "Grup memerlukan nama.",
  "admin.editInfo": "Edit info grup",
  "admin.editInfoText": "Ubah nama, deskripsi, dan foto grup.",
  "admin.send": "Kirim pesan",
  "admin.sendText": "Tulis di grup. Semua orang tetap bisa membacanya.",
  "admin.addMembers": "Tambah anggota",
  "admin.addMembersText": "Tambahkan orang dan bagikan tautan undangan grup.",
  "admin.everyone": "Semua orang",
  "admin.onlyAdmins": "Hanya admin",
  "admin.note": "Admin selalu bisa melakukan semua ini. Perubahan akan terlihat di grup untuk semua orang.",
  "summary.none": "Semua orang bisa mengedit info, mengirim pesan, dan menambah anggota",
  "summary.e": "Hanya admin yang bisa mengedit info",
  "summary.s": "Hanya admin yang bisa mengirim pesan",
  "summary.a": "Hanya admin yang bisa menambah anggota",
  "summary.es": "Hanya admin yang bisa mengedit info dan mengirim pesan",
  "summary.ea": "Hanya admin yang bisa mengedit info dan menambah anggota",
  "summary.sa": "Hanya admin yang bisa mengirim pesan dan menambah anggota",
  "summary.esa": "Hanya admin yang bisa mengedit info, mengirim pesan, dan menambah anggota",
  "refused.titleOne": "Tidak bisa menambahkan {name}",
  "refused.titleMany_one": "Tidak bisa menambahkan {count} orang",
  "refused.titleMany_other": "Tidak bisa menambahkan {count} orang",
  "refused.list": "Orang yang tidak bisa ditambahkan",
  "refused.text_one": "{names} tidak bisa ditambahkan karena pengaturan privasi mereka.",
  "refused.text_other": "{names} tidak bisa ditambahkan karena pengaturan privasi mereka.",
  "refused.invite": "Anda bisa mengirimi mereka tautan privat untuk bergabung.",
  "refused.notNow": "Nanti saja",
  "refused.sending": "Mengirim…",
  "refused.send": "Kirim tautan undangan",
  "refused.sent": "Tautan undangan terkirim",
  "refused.sentTo_one": "Tautan undangan terkirim ke {count} orang",
  "refused.sentTo_other": "Tautan undangan terkirim ke {count} orang",
  "refused.ok": "OK",
  "broadcast.recipients_one": "{count} penerima",
  "broadcast.recipients_other": "{count} penerima",
  "broadcast.separator": ", ",
  "broadcast.namesMore": "{names} dan {count} lainnya",
  "broadcast.chosen": "Dipilih",
  "broadcast.remove": "Hapus {name}",
  "broadcast.search": "Cari kontak Anda",
  "broadcast.loading": "Memuat kontak Anda…",
  "broadcast.noMatch": "Tidak ada kontak yang cocok dengan “{query}”.",
  "broadcast.pickedOf": "{count} dari {max} dipilih",
  "broadcast.noContacts": "Belum ada kontak",
  "broadcast.noContactsText": "Orang yang Anda chat, ajak grup bersama, atau telepon akan menjadi kontak Anda. Setelah ada beberapa, Anda bisa mengirim siaran kepada mereka.",
  "broadcast.intro": "Setiap orang menerima pesan Anda di chat pribadinya dengan Anda. Tidak ada yang melihat siapa lagi di daftar ini, dan balasan hanya datang kepada Anda.",
  "broadcast.listName": "Nama daftar",
  "broadcast.recipientsHeading": "Penerima · {count}",
  "broadcast.create": "Buat daftar siaran",
  "broadcast.editRecipients": "Edit penerima",
  "broadcast.countOf": "{count} dari {max}",
  "broadcast.updated": "Penerima diperbarui",
  "broadcast.deleteTitle": "Hapus “{name}”?",
  "broadcast.deleteBody": "Daftar dan percakapannya akan dihapus. Pesan yang sudah terkirim tetap ada di chat masing-masing orang dengan Anda.",
  "broadcast.deleteList": "Hapus daftar",
  "broadcast.deleted": "Daftar siaran dihapus",
  "broadcast.gone": "Daftar siaran ini sudah tidak ada",
  "broadcast.goneText": "Daftar siaran ini sudah tidak ada.",
  "broadcast.kinds": "Daftar siaran bisa mengirim teks, foto, dan pesan suara.",
  "broadcast.noViewOnce": "Foto sekali lihat tidak bisa dikirim ke daftar siaran.",
  "broadcast.info": "Info daftar siaran",
  "broadcast.rename": "Ganti nama daftar",
  "broadcast.delete": "Hapus daftar siaran",
  "broadcast.label": "Daftar siaran {name}",
  "broadcast.sendingTo": "Anda mengirim ke {recipients}. Setiap orang menerima pesan Anda di chat pribadinya dengan Anda, dan tidak ada yang melihat siapa lagi di daftar ini.",
  "broadcast.emptyTitle": "Belum ada yang terkirim",
  "broadcast.emptyText": "Tulis di bawah untuk mengirim pesan, foto, atau pesan suara ke semua orang di daftar ini sekaligus.",
  "broadcast.readBy": "Dibaca oleh",
  "broadcast.deliveredTo": "Terkirim ke",
  "broadcast.notDelivered": "Belum terkirim",
  "broadcast.groupCount": "{title} · {count}",
  "broadcast.sendingToList": "Mengirim ke {recipients}…",
  "broadcast.at": "{day} · {time}",
  "broadcast.backToList": "Kembali ke daftar",
  "broadcast.subtitle": "Daftar siaran · {recipients}",
  "broadcast.created": "Dibuat {when}",
  "broadcast.infoNote": "Pesan ke daftar ini dikirim ke setiap orang di chat pribadinya dengan Anda. Tidak ada yang melihat siapa lagi di dalamnya, dan balasan mereka hanya datang kepada Anda.",
  "broadcast.lists": "Daftar siaran",
  "broadcast.newList": "Daftar baru",
  "invite.qr": "Kode QR untuk bergabung ke {name}",
  "invite.scan": "Pindai dengan kamera ponsel untuk bergabung ke {name}.",
  "invite.sendTitle": "Kirim undangan ke…",
  "invite.sent": "Undangan terkirim ke {chat}",
  "safety.subtitle": "Someone outside your contacts added you to this group", // en
  "safety.about": "About this group", // en
  "safety.addedBy": "{name} added you", // en
  "safety.notContact": "Not in your contacts", // en
  "safety.members_one": "{count} member", // en
  "safety.members_other": "{count} members", // en
  "safety.contactsIn_one": "{names} from your contacts is in it", // en
  "safety.contactsIn_other": "{count} of your contacts are in it, including {names}", // en
  "safety.noContacts": "None of your contacts are in it", // en
  "safety.made": "Made {when}", // en
  "safety.madeOn": "Made on {date}", // en
  "safety.community": "Part of the {name} community", // en
  "safety.warning": "Scammers add people to groups to share fake job offers, investment tips and links. If you don’t know who added you, leave without opening it.", // en
  "safety.exit": "Exit group", // en
  "safety.stay": "Stay", // en
  "safety.quiet": "Its messages stay hidden and it makes no sound until you choose.", // en
  "safety.left": "You left the group", // en
  "admin.tags": "Set member tags", // en
  "admin.tagsText": "Everyone: each member sets their own tag, and admins can set anyone’s. Only admins: only admins set tags.", // en
  "tags.yours": "Your member tag", // en
  "tags.addHint": "A short label beside your name here, like “Treasurer”", // en
  "tags.label": "Member tag", // en
  "tags.hint": "Everyone in the group sees it beside the name, on messages and in the member list. It’s sealed with the group’s key, as the group’s name is. Leave it empty to remove it.", // en
  "tags.forName": "{name}’s member tag", // en
  "tags.set": "Set member tag", // en
  "tags.edit": "Edit member tag", // en
  "tags.clear": "Remove member tag", // en
  "tags.saved": "Member tag saved", // en
  "tags.cleared": "Member tag removed", // en
  "tags.noKey": "This device can’t read this group’s key yet, so tags can’t be set from here.", // en
  "share.title": "Add {name}?", // en
  "share.lead": "{name} will be added to {group}.", // en
  "share.history": "Share recent messages", // en
  "share.none": "Don’t share", // en
  "share.day": "Last 24 hours", // en
  "share.week": "Last 7 days", // en
  "share.hundred": "Last 100 messages", // en
  "share.messages_one": "{count} message", // en
  "share.messages_other": "{count} messages", // en
  "share.countNone": "None", // en
  "share.note": "They’re shared from this device and sealed for {name}’s devices only: Parley’s server can’t read them. The group sees that you shared recent messages.", // en
  "share.add": "Add", // en
  "share.addShare": "Add and share", // en
  "share.done_one": "Added {name} and shared {count} recent message", // en
  "share.done_other": "Added {name} and shared {count} recent messages", // en
  "share.failed": "{name} was added, but the recent messages couldn’t be shared.", // en
};
