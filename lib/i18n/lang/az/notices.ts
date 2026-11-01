import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const az: Translation<typeof en> = {
  "created": "{who} “{name}” qrupunu yaratdı",
  "createdYou": "Siz “{name}” qrupunu yaratdınız",
  "added": "{names} {who} tərəfindən əlavə edildi",
  "addedYou": "{names} sizin tərəfinizdən əlavə edildi",
  "addedYouTo": "{who} sizi əlavə etdi",
  "joinedByLink": "{who} dəvət linki ilə qoşuldu",
  "joinedByLinkYou": "Siz dəvət linki ilə qoşuldunuz",
  "left": "{who} çıxdı",
  "leftYou": "Siz çıxdınız",
  "removed": "{them} {who} tərəfindən qrupdan çıxarıldı",
  "removedYou": "{them} sizin tərəfinizdən qrupdan çıxarıldı",
  "removedYouBy": "{who} sizi çıxardı",
  "madeYouAdmin": "{who} sizi admin etdi",
  "dismissedYouAdmin": "{who} sizi admin vəzifəsindən azad etdi",
  "noLongerAdmin": "Siz artıq admin deyilsiniz",
  "nowAdmin": "Siz indi adminsiniz",
  "renamed": "{who} qrupun adını “{name}” olaraq dəyişdi",
  "renamedYou": "Siz qrupun adını “{name}” olaraq dəyişdiniz",
  "createdSecret": "{who} qrupu yaratdı",
  "createdSecretYou": "Siz qrupu yaratdınız",
  "renamedSecret": "{who} qrupun adını dəyişdi",
  "renamedSecretYou": "Siz qrupun adını dəyişdiniz",
  "descriptionChanged": "{who} qrupun təsvirini dəyişdi",
  "descriptionChangedYou": "Siz qrupun təsvirini dəyişdiniz",
  "descriptionDeleted": "{who} qrupun təsvirini sildi",
  "descriptionDeletedYou": "Siz qrupun təsvirini sildiniz",
  "photoChanged": "{who} qrupun şəklini dəyişdi",
  "photoChangedYou": "Siz qrupun şəklini dəyişdiniz",
  "photoRemoved": "{who} qrupun şəklini sildi",
  "photoRemovedYou": "Siz qrupun şəklini sildiniz",
  "channelPhotoChanged": "{who} kanalın şəklini dəyişdi",
  "channelPhotoChangedYou": "Siz kanalın şəklini dəyişdiniz",
  "channelPhotoRemoved": "{who} kanalın şəklini sildi",
  "channelPhotoRemovedYou": "Siz kanalın şəklini sildiniz",
  "rule.sendAdmins": "{who} bu qrupun parametrlərini dəyişdi: qrupa mesajı yalnız adminlər göndərə bilsin",
  "rule.sendAdminsYou": "Siz bu qrupun parametrlərini dəyişdiniz: qrupa mesajı yalnız adminlər göndərə bilsin",
  "rule.sendAll": "{who} bu qrupun parametrlərini dəyişdi: qrupa mesajı bütün üzvlər göndərə bilsin",
  "rule.sendAllYou": "Siz bu qrupun parametrlərini dəyişdiniz: qrupa mesajı bütün üzvlər göndərə bilsin",
  "rule.editInfoAdmins": "{who} bu qrupun parametrlərini dəyişdi: qrup məlumatını yalnız adminlər redaktə edə bilsin",
  "rule.editInfoAdminsYou": "Siz bu qrupun parametrlərini dəyişdiniz: qrup məlumatını yalnız adminlər redaktə edə bilsin",
  "rule.editInfoAll": "{who} bu qrupun parametrlərini dəyişdi: qrup məlumatını bütün üzvlər redaktə edə bilsin",
  "rule.editInfoAllYou": "Siz bu qrupun parametrlərini dəyişdiniz: qrup məlumatını bütün üzvlər redaktə edə bilsin",
  "rule.addMembersAdmins": "{who} bu qrupun parametrlərini dəyişdi: qrupa başqalarını yalnız adminlər əlavə edə bilsin",
  "rule.addMembersAdminsYou": "Siz bu qrupun parametrlərini dəyişdiniz: qrupa başqalarını yalnız adminlər əlavə edə bilsin",
  "rule.addMembersAll": "{who} bu qrupun parametrlərini dəyişdi: qrupa başqalarını bütün üzvlər əlavə edə bilsin",
  "rule.addMembersAllYou": "Siz bu qrupun parametrlərini dəyişdiniz: qrupa başqalarını bütün üzvlər əlavə edə bilsin",
  "rule.tagsAdmins": "{who} bu qrupun parametrlərini dəyişdi: üzv etiketlərini yalnız adminlər təyin edə bilsin",
  "rule.tagsAdminsYou": "Siz bu qrupun parametrlərini dəyişdiniz: üzv etiketlərini yalnız adminlər təyin edə bilsin",
  "rule.tagsAll": "{who} bu qrupun parametrlərini dəyişdi: hər üzv öz etiketini təyin edə bilsin",
  "rule.viralAdmins": "{who} changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAdminsYou": "You changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAll": "{who} changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.viralAllYou": "You changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.tagsAllYou": "Siz bu qrupun parametrlərini dəyişdiniz: hər üzv öz etiketini təyin edə bilsin",
  "historyShared": "{who} son mesajları {names} ilə paylaşdı",
  "historySharedYou": "Siz son mesajları {names} ilə paylaşdınız",
  "historySharedWithYou": "{who} son mesajları sizinlə paylaşdı",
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
