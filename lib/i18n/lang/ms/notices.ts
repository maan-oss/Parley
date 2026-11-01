import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const ms: Translation<typeof en> = {
  "created": "{who} mencipta “{name}”",
  "createdYou": "Anda mencipta “{name}”",
  "added": "{who} menambah {names}",
  "addedYou": "Anda menambah {names}",
  "addedYouTo": "{who} menambah anda",
  "joinedByLink": "{who} menyertai menggunakan pautan jemputan",
  "joinedByLinkYou": "Anda menyertai menggunakan pautan jemputan",
  "left": "{who} telah keluar",
  "leftYou": "Anda telah keluar",
  "removed": "{who} mengeluarkan {them}",
  "removedYou": "Anda mengeluarkan {them}",
  "removedYouBy": "{who} mengeluarkan anda",
  "madeYouAdmin": "{who} menjadikan anda admin",
  "dismissedYouAdmin": "{who} menyingkirkan anda daripada jawatan admin",
  "noLongerAdmin": "Anda bukan lagi admin",
  "nowAdmin": "Anda kini admin",
  "renamed": "{who} menukar nama kumpulan kepada “{name}”",
  "renamedYou": "Anda menukar nama kumpulan kepada “{name}”",
  "createdSecret": "{who} mencipta kumpulan",
  "createdSecretYou": "Anda mencipta kumpulan",
  "renamedSecret": "{who} menukar nama kumpulan",
  "renamedSecretYou": "Anda menukar nama kumpulan",
  "descriptionChanged": "{who} menukar perihal kumpulan",
  "descriptionChangedYou": "Anda menukar perihal kumpulan",
  "descriptionDeleted": "{who} memadamkan perihal kumpulan",
  "descriptionDeletedYou": "Anda memadamkan perihal kumpulan",
  "photoChanged": "{who} menukar foto kumpulan",
  "photoChangedYou": "Anda menukar foto kumpulan",
  "photoRemoved": "{who} mengeluarkan foto kumpulan",
  "photoRemovedYou": "Anda mengeluarkan foto kumpulan",
  "channelPhotoChanged": "{who} menukar foto saluran",
  "channelPhotoChangedYou": "Anda menukar foto saluran",
  "channelPhotoRemoved": "{who} mengeluarkan foto saluran",
  "channelPhotoRemovedYou": "Anda mengeluarkan foto saluran",
  "rule.sendAdmins": "{who} menukar tetapan kumpulan ini untuk membenarkan hanya admin menghantar mesej kepada kumpulan ini",
  "rule.sendAdminsYou": "Anda menukar tetapan kumpulan ini untuk membenarkan hanya admin menghantar mesej kepada kumpulan ini",
  "rule.sendAll": "{who} menukar tetapan kumpulan ini untuk membenarkan semua ahli menghantar mesej kepada kumpulan ini",
  "rule.sendAllYou": "Anda menukar tetapan kumpulan ini untuk membenarkan semua ahli menghantar mesej kepada kumpulan ini",
  "rule.editInfoAdmins": "{who} menukar tetapan kumpulan ini untuk membenarkan hanya admin mengedit maklumat kumpulan ini",
  "rule.editInfoAdminsYou": "Anda menukar tetapan kumpulan ini untuk membenarkan hanya admin mengedit maklumat kumpulan ini",
  "rule.editInfoAll": "{who} menukar tetapan kumpulan ini untuk membenarkan semua ahli mengedit maklumat kumpulan ini",
  "rule.editInfoAllYou": "Anda menukar tetapan kumpulan ini untuk membenarkan semua ahli mengedit maklumat kumpulan ini",
  "rule.addMembersAdmins": "{who} menukar tetapan kumpulan ini untuk membenarkan hanya admin menambah orang lain ke kumpulan ini",
  "rule.addMembersAdminsYou": "Anda menukar tetapan kumpulan ini untuk membenarkan hanya admin menambah orang lain ke kumpulan ini",
  "rule.addMembersAll": "{who} menukar tetapan kumpulan ini untuk membenarkan semua ahli menambah orang lain ke kumpulan ini",
  "rule.addMembersAllYou": "Anda menukar tetapan kumpulan ini untuk membenarkan semua ahli menambah orang lain ke kumpulan ini",
  "rule.tagsAdmins": "{who} menukar tetapan kumpulan ini untuk membenarkan hanya admin menetapkan tag ahli",
  "rule.tagsAdminsYou": "Anda menukar tetapan kumpulan ini untuk membenarkan hanya admin menetapkan tag ahli",
  "rule.tagsAll": "{who} menukar tetapan kumpulan ini untuk membenarkan semua ahli menetapkan tag ahli mereka sendiri",
  "rule.viralAdmins": "{who} changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAdminsYou": "You changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAll": "{who} changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.viralAllYou": "You changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.tagsAllYou": "Anda menukar tetapan kumpulan ini untuk membenarkan semua ahli menetapkan tag ahli mereka sendiri",
  "historyShared": "{who} berkongsi mesej terkini dengan {names}",
  "historySharedYou": "Anda berkongsi mesej terkini dengan {names}",
  "historySharedWithYou": "{who} berkongsi mesej terkini dengan anda",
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
