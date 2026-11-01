import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const id: Translation<typeof en> = {
  "created": "{who} membuat “{name}”",
  "createdYou": "Anda membuat “{name}”",
  "added": "{who} menambahkan {names}",
  "addedYou": "Anda menambahkan {names}",
  "addedYouTo": "{who} menambahkan Anda",
  "joinedByLink": "{who} bergabung menggunakan tautan undangan",
  "joinedByLinkYou": "Anda bergabung menggunakan tautan undangan",
  "left": "{who} keluar",
  "leftYou": "Anda keluar",
  "removed": "{who} mengeluarkan {them}",
  "removedYou": "Anda mengeluarkan {them}",
  "removedYouBy": "{who} mengeluarkan Anda",
  "madeYouAdmin": "{who} menjadikan Anda admin",
  "dismissedYouAdmin": "{who} mencabut status admin Anda",
  "noLongerAdmin": "Anda bukan admin lagi",
  "nowAdmin": "Anda sekarang admin",
  "renamed": "{who} mengganti nama grup menjadi “{name}”",
  "renamedYou": "Anda mengganti nama grup menjadi “{name}”",
  "createdSecret": "{who} membuat grup",
  "createdSecretYou": "Anda membuat grup",
  "renamedSecret": "{who} mengganti nama grup",
  "renamedSecretYou": "Anda mengganti nama grup",
  "descriptionChanged": "{who} mengubah deskripsi grup",
  "descriptionChangedYou": "Anda mengubah deskripsi grup",
  "descriptionDeleted": "{who} menghapus deskripsi grup",
  "descriptionDeletedYou": "Anda menghapus deskripsi grup",
  "photoChanged": "{who} mengganti foto grup",
  "photoChangedYou": "Anda mengganti foto grup",
  "photoRemoved": "{who} menghapus foto grup",
  "photoRemovedYou": "Anda menghapus foto grup",
  "channelPhotoChanged": "{who} mengganti foto saluran",
  "channelPhotoChangedYou": "Anda mengganti foto saluran",
  "channelPhotoRemoved": "{who} menghapus foto saluran",
  "channelPhotoRemovedYou": "Anda menghapus foto saluran",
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
  "rule.tagsAdmins": "{who} mengubah pengaturan grup ini agar hanya admin yang bisa menyetel tag anggota",
  "rule.tagsAdminsYou": "Anda mengubah pengaturan grup ini agar hanya admin yang bisa menyetel tag anggota",
  "rule.tagsAll": "{who} mengubah pengaturan grup ini agar semua anggota bisa menyetel tag anggota mereka sendiri",
  "rule.tagsAllYou": "Anda mengubah pengaturan grup ini agar semua anggota bisa menyetel tag anggota mereka sendiri",
  "historyShared": "{who} membagikan pesan terbaru dengan {names}",
  "historySharedYou": "Anda membagikan pesan terbaru dengan {names}",
  "historySharedWithYou": "{who} membagikan pesan terbaru dengan Anda",
  "rule.viralAdmins": "{who} changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAdminsYou": "You changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAll": "{who} changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.viralAllYou": "You changed this group's settings to allow all members to share messages forwarded many times", // en
  "family.started": "You now supervise {teen}’s account. Alerts about it come here. You can’t see their messages.", // en
  "family.startedTeen": "{parent} now supervises your account. They can’t read your messages or see who you talk to. Settings → Family shows exactly what they can see.", // en
  "family.changed": "You changed {teen}’s family settings", // en
  "family.changedTeen": "{parent} changed your family settings. Settings → Family shows them.", // en
  "family.inGroup_one": "{teen} is now in a group of {count} person", // en
  "family.inGroup_other": "{teen} is now in a group of {count} people", // en
  "family.inGroupTeen_one": "{parent} was told you’re now in a group of {count} person", // en
  "family.inGroupTeen_other": "{parent} was told you’re now in a group of {count} people", // en
  "family.leftGroup_one": "{teen} left a group of {count} person", // en
  "family.leftGroup_other": "{teen} left a group of {count} people", // en
  "family.leftGroupTeen_one": "{parent} was told you left a group of {count} person", // en
  "family.leftGroupTeen_other": "{parent} was told you left a group of {count} people", // en
  "family.removedGroup_one": "{teen} was removed from a group of {count} person", // en
  "family.removedGroup_other": "{teen} was removed from a group of {count} people", // en
  "family.removedGroupTeen_one": "{parent} was told you were removed from a group of {count} person", // en
  "family.removedGroupTeen_other": "{parent} was told you were removed from a group of {count} people", // en
  "family.groupSize": "A group {teen} is in has reached {size} people", // en
  "family.groupSizeTeen": "{parent} was told a group you’re in has reached {size} people", // en
  "family.request": "{teen} got a message request", // en
  "family.requestTeen": "{parent} was told you got a message request", // en
  "family.askMessage": "Someone new wants to message {teen}. Open Settings → Family to say yes or no.", // en
  "family.askMessageTeen": "Someone new wants to message you. {parent} was asked to say yes or no first.", // en
  "family.askGroup_one": "Someone wants to add {teen} to a group of {count} person. Open Settings → Family to say yes or no.", // en
  "family.askGroup_other": "Someone wants to add {teen} to a group of {count} people. Open Settings → Family to say yes or no.", // en
  "family.askGroupTeen_one": "Someone wants to add you to a group of {count} person. {parent} was asked to say yes or no first.", // en
  "family.askGroupTeen_other": "Someone wants to add you to a group of {count} people. {parent} was asked to say yes or no first.", // en
  "family.allowedMessage": "You said yes to a message request for {teen}. It’s theirs to accept or not.", // en
  "family.allowedMessageTeen": "{parent} said yes to a message request. It’s in your message requests, for you to accept or not.", // en
  "family.declinedMessage": "You said no to a message request for {teen}", // en
  "family.declinedMessageTeen": "{parent} said no to a message request for you", // en
  "family.allowedGroup": "You said yes to adding {teen} to a group", // en
  "family.allowedGroupTeen": "{parent} said yes to adding you to a group", // en
  "family.declinedGroup": "You said no to adding {teen} to a group", // en
  "family.declinedGroupTeen": "{parent} said no to adding you to a group", // en
  "family.endAsked": "{teen} asked to end supervision. It ends in 7 days, or now if you agree in Settings → Family.", // en
  "family.endAskedTeen": "You asked to end supervision, and {parent} was told. It ends in 7 days, or sooner if they agree.", // en
  "family.endKept": "{teen} chose to keep supervision", // en
  "family.endKeptTeen": "You chose to keep supervision, and {parent} was told", // en
  "family.ended": "Supervision of {teen}’s account has ended. Their settings are theirs to change again.", // en
  "family.endedTeen": "Supervision by {parent} has ended. Your settings are yours to change again.", // en
};
