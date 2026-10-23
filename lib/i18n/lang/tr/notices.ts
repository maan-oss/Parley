import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const tr: Translation<typeof en> = {
  created: "{who} “{name}” grubunu oluşturdu",
  createdYou: "“{name}” grubunu oluşturdunuz",
  added: "{who} şu kişileri ekledi: {names}",
  addedYou: "Şu kişileri eklediniz: {names}",
  addedYouTo: "{who} sizi ekledi",
  joinedByLink: "{who} davet bağlantısıyla katıldı",
  joinedByLinkYou: "Davet bağlantısıyla katıldınız",
  left: "{who} ayrıldı",
  leftYou: "Ayrıldınız",
  removed: "{who} {them} kişisini çıkardı",
  removedYou: "{them} kişisini çıkardınız",
  removedYouBy: "{who} sizi çıkardı",
  madeYouAdmin: "{who} sizi yönetici yaptı",
  dismissedYouAdmin: "{who} sizi yöneticilikten çıkardı",
  noLongerAdmin: "Artık yönetici değilsiniz",
  nowAdmin: "Artık bir yöneticisiniz",
  renamed: "{who} grup adını “{name}” olarak değiştirdi",
  renamedYou: "Grup adını “{name}” olarak değiştirdiniz",
  createdSecret: "{who} grubu oluşturdu",
  createdSecretYou: "Grubu oluşturdunuz",
  renamedSecret: "{who} grup adını değiştirdi",
  renamedSecretYou: "Grup adını değiştirdiniz",
  descriptionChanged: "{who} grup açıklamasını değiştirdi",
  descriptionChangedYou: "Grup açıklamasını değiştirdiniz",
  descriptionDeleted: "{who} grup açıklamasını sildi",
  descriptionDeletedYou: "Grup açıklamasını sildiniz",
  photoChanged: "{who} grup fotoğrafını değiştirdi",
  photoChangedYou: "Grup fotoğrafını değiştirdiniz",
  photoRemoved: "{who} grup fotoğrafını kaldırdı",
  photoRemovedYou: "Grup fotoğrafını kaldırdınız",
  channelPhotoChanged: "{who} kanal fotoğrafını değiştirdi",
  channelPhotoChangedYou: "Kanal fotoğrafını değiştirdiniz",
  channelPhotoRemoved: "{who} kanal fotoğrafını kaldırdı",
  channelPhotoRemovedYou: "Kanal fotoğrafını kaldırdınız",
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
  "rule.tagsAdmins": "{who} changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAdminsYou": "You changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAll": "{who} changed this group's settings to allow all members to set their own member tag", // en
  "rule.tagsAllYou": "You changed this group's settings to allow all members to set their own member tag", // en
  "historyShared": "{who} shared recent messages with {names}", // en
  "historySharedYou": "You shared recent messages with {names}", // en
  "historySharedWithYou": "{who} shared recent messages with you", // en
};
