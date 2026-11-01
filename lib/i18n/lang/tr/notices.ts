import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const tr: Translation<typeof en> = {
  "created": "{who} “{name}” grubunu oluşturdu",
  "createdYou": "“{name}” grubunu oluşturdunuz",
  "added": "{who} şu kişileri ekledi: {names}",
  "addedYou": "Şu kişileri eklediniz: {names}",
  "addedYouTo": "{who} sizi ekledi",
  "joinedByLink": "{who} davet bağlantısıyla katıldı",
  "joinedByLinkYou": "Davet bağlantısıyla katıldınız",
  "left": "{who} ayrıldı",
  "leftYou": "Ayrıldınız",
  "removed": "{who} {them} kişisini çıkardı",
  "removedYou": "{them} kişisini çıkardınız",
  "removedYouBy": "{who} sizi çıkardı",
  "madeYouAdmin": "{who} sizi yönetici yaptı",
  "dismissedYouAdmin": "{who} sizi yöneticilikten çıkardı",
  "noLongerAdmin": "Artık yönetici değilsiniz",
  "nowAdmin": "Artık bir yöneticisiniz",
  "renamed": "{who} grup adını “{name}” olarak değiştirdi",
  "renamedYou": "Grup adını “{name}” olarak değiştirdiniz",
  "createdSecret": "{who} grubu oluşturdu",
  "createdSecretYou": "Grubu oluşturdunuz",
  "renamedSecret": "{who} grup adını değiştirdi",
  "renamedSecretYou": "Grup adını değiştirdiniz",
  "descriptionChanged": "{who} grup açıklamasını değiştirdi",
  "descriptionChangedYou": "Grup açıklamasını değiştirdiniz",
  "descriptionDeleted": "{who} grup açıklamasını sildi",
  "descriptionDeletedYou": "Grup açıklamasını sildiniz",
  "photoChanged": "{who} grup fotoğrafını değiştirdi",
  "photoChangedYou": "Grup fotoğrafını değiştirdiniz",
  "photoRemoved": "{who} grup fotoğrafını kaldırdı",
  "photoRemovedYou": "Grup fotoğrafını kaldırdınız",
  "channelPhotoChanged": "{who} kanal fotoğrafını değiştirdi",
  "channelPhotoChangedYou": "Kanal fotoğrafını değiştirdiniz",
  "channelPhotoRemoved": "{who} kanal fotoğrafını kaldırdı",
  "channelPhotoRemovedYou": "Kanal fotoğrafını kaldırdınız",
  "rule.sendAdmins": "{who} grup ayarlarını değiştirdi: yalnızca yöneticiler gruba mesaj gönderebilir",
  "rule.sendAdminsYou": "Grup ayarlarını değiştirdiniz: yalnızca yöneticiler gruba mesaj gönderebilir",
  "rule.sendAll": "{who} grup ayarlarını değiştirdi: tüm üyeler gruba mesaj gönderebilir",
  "rule.sendAllYou": "Grup ayarlarını değiştirdiniz: tüm üyeler gruba mesaj gönderebilir",
  "rule.editInfoAdmins": "{who} grup ayarlarını değiştirdi: yalnızca yöneticiler grup bilgilerini düzenleyebilir",
  "rule.editInfoAdminsYou": "Grup ayarlarını değiştirdiniz: yalnızca yöneticiler grup bilgilerini düzenleyebilir",
  "rule.editInfoAll": "{who} grup ayarlarını değiştirdi: tüm üyeler grup bilgilerini düzenleyebilir",
  "rule.editInfoAllYou": "Grup ayarlarını değiştirdiniz: tüm üyeler grup bilgilerini düzenleyebilir",
  "rule.addMembersAdmins": "{who} grup ayarlarını değiştirdi: yalnızca yöneticiler gruba başkalarını ekleyebilir",
  "rule.addMembersAdminsYou": "Grup ayarlarını değiştirdiniz: yalnızca yöneticiler gruba başkalarını ekleyebilir",
  "rule.addMembersAll": "{who} grup ayarlarını değiştirdi: tüm üyeler gruba başkalarını ekleyebilir",
  "rule.addMembersAllYou": "Grup ayarlarını değiştirdiniz: tüm üyeler gruba başkalarını ekleyebilir",
  "rule.tagsAdmins": "{who}, grup ayarlarını üye etiketlerini yalnızca yöneticilerin ayarlayabileceği şekilde değiştirdi",
  "rule.tagsAdminsYou": "Grup ayarlarını üye etiketlerini yalnızca yöneticilerin ayarlayabileceği şekilde değiştirdiniz",
  "rule.tagsAll": "{who}, grup ayarlarını tüm üyelerin kendi üye etiketini ayarlayabileceği şekilde değiştirdi",
  "rule.tagsAllYou": "Grup ayarlarını tüm üyelerin kendi üye etiketini ayarlayabileceği şekilde değiştirdiniz",
  "historyShared": "{who}, son mesajları şu kişilerle paylaştı: {names}",
  "historySharedYou": "Son mesajları şu kişilerle paylaştınız: {names}",
  "historySharedWithYou": "{who} son mesajları sizinle paylaştı",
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
