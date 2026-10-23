import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const id: Translation<typeof en> = {
  created: "{who} membuat “{name}”",
  createdYou: "Anda membuat “{name}”",
  added: "{who} menambahkan {names}",
  addedYou: "Anda menambahkan {names}",
  addedYouTo: "{who} menambahkan Anda",
  joinedByLink: "{who} bergabung menggunakan tautan undangan",
  joinedByLinkYou: "Anda bergabung menggunakan tautan undangan",
  left: "{who} keluar",
  leftYou: "Anda keluar",
  removed: "{who} mengeluarkan {them}",
  removedYou: "Anda mengeluarkan {them}",
  removedYouBy: "{who} mengeluarkan Anda",
  madeYouAdmin: "{who} menjadikan Anda admin",
  dismissedYouAdmin: "{who} mencabut status admin Anda",
  noLongerAdmin: "Anda bukan admin lagi",
  nowAdmin: "Anda sekarang admin",
  renamed: "{who} mengganti nama grup menjadi “{name}”",
  renamedYou: "Anda mengganti nama grup menjadi “{name}”",
  createdSecret: "{who} membuat grup",
  createdSecretYou: "Anda membuat grup",
  renamedSecret: "{who} mengganti nama grup",
  renamedSecretYou: "Anda mengganti nama grup",
  descriptionChanged: "{who} mengubah deskripsi grup",
  descriptionChangedYou: "Anda mengubah deskripsi grup",
  descriptionDeleted: "{who} menghapus deskripsi grup",
  descriptionDeletedYou: "Anda menghapus deskripsi grup",
  photoChanged: "{who} mengganti foto grup",
  photoChangedYou: "Anda mengganti foto grup",
  photoRemoved: "{who} menghapus foto grup",
  photoRemovedYou: "Anda menghapus foto grup",
  channelPhotoChanged: "{who} mengganti foto saluran",
  channelPhotoChangedYou: "Anda mengganti foto saluran",
  channelPhotoRemoved: "{who} menghapus foto saluran",
  channelPhotoRemovedYou: "Anda menghapus foto saluran",
  "rule.sendAdmins": "{who} mengubah pengaturan grup ini agar hanya admin yang bisa mengirim pesan ke grup ini",
  "rule.sendAdminsYou": "Anda mengubah pengaturan grup ini agar hanya admin yang bisa mengirim pesan ke grup ini",
  "rule.sendAll": "{who} mengubah pengaturan grup ini agar semua anggota bisa mengirim pesan ke grup ini",
  "rule.sendAllYou": "Anda mengubah pengaturan grup ini agar semua anggota bisa mengirim pesan ke grup ini",
  "rule.editInfoAdmins": "{who} mengubah pengaturan grup ini agar hanya admin yang bisa mengedit info grup ini",
  "rule.editInfoAdminsYou": "Anda mengubah pengaturan grup ini agar hanya admin yang bisa mengedit info grup ini",
  "rule.editInfoAll": "{who} mengubah pengaturan grup ini agar semua anggota bisa mengedit info grup ini",
  "rule.editInfoAllYou": "Anda mengubah pengaturan grup ini agar semua anggota bisa mengedit info grup ini",
  "rule.addMembersAdmins": "{who} mengubah pengaturan grup ini agar hanya admin yang bisa menambahkan orang lain ke grup ini",
  "rule.addMembersAdminsYou": "Anda mengubah pengaturan grup ini agar hanya admin yang bisa menambahkan orang lain ke grup ini",
  "rule.addMembersAll": "{who} mengubah pengaturan grup ini agar semua anggota bisa menambahkan orang lain ke grup ini",
  "rule.addMembersAllYou": "Anda mengubah pengaturan grup ini agar semua anggota bisa menambahkan orang lain ke grup ini",
  "rule.tagsAdmins": "{who} changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAdminsYou": "You changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAll": "{who} changed this group's settings to allow all members to set their own member tag", // en
  "rule.tagsAllYou": "You changed this group's settings to allow all members to set their own member tag", // en
  "historyShared": "{who} shared recent messages with {names}", // en
  "historySharedYou": "You shared recent messages with {names}", // en
  "historySharedWithYou": "{who} shared recent messages with you", // en
};
