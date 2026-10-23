import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const uk: Translation<typeof en> = {
  created: "{who} створив(ла) “{name}”",
  createdYou: "Ви створили “{name}”",
  added: "{who} додав(ла) {names}",
  addedYou: "Ви додали {names}",
  addedYouTo: "{who} додав(ла) вас",
  joinedByLink: "{who} приєднався(лася) за посиланням-запрошенням",
  joinedByLinkYou: "Ви приєдналися за посиланням-запрошенням",
  left: "{who} вийшов(ла)",
  leftYou: "Ви вийшли",
  removed: "{who} видалив(ла) {them}",
  removedYou: "Ви видалили {them}",
  removedYouBy: "{who} видалив(ла) вас",
  madeYouAdmin: "{who} призначив(ла) вас адміністратором",
  dismissedYouAdmin: "{who} зняв(ла) вас із посади адміністратора",
  noLongerAdmin: "Ви більше не адміністратор",
  nowAdmin: "Тепер ви адміністратор",
  renamed: "{who} змінив(ла) назву групи на “{name}”",
  renamedYou: "Ви змінили назву групи на “{name}”",
  createdSecret: "{who} створив(ла) групу",
  createdSecretYou: "Ви створили групу",
  renamedSecret: "{who} змінив(ла) назву групи",
  renamedSecretYou: "Ви змінили назву групи",
  descriptionChanged: "{who} змінив(ла) опис групи",
  descriptionChangedYou: "Ви змінили опис групи",
  descriptionDeleted: "{who} видалив(ла) опис групи",
  descriptionDeletedYou: "Ви видалили опис групи",
  photoChanged: "{who} змінив(ла) фото групи",
  photoChangedYou: "Ви змінили фото групи",
  photoRemoved: "{who} видалив(ла) фото групи",
  photoRemovedYou: "Ви видалили фото групи",
  channelPhotoChanged: "{who} змінив(ла) фото каналу",
  channelPhotoChangedYou: "Ви змінили фото каналу",
  channelPhotoRemoved: "{who} видалив(ла) фото каналу",
  channelPhotoRemovedYou: "Ви видалили фото каналу",
  "rule.sendAdmins": "{who} змінив(ла) налаштування групи: писати в групу можуть лише адміністратори",
  "rule.sendAdminsYou": "Ви змінили налаштування групи: писати в групу можуть лише адміністратори",
  "rule.sendAll": "{who} змінив(ла) налаштування групи: писати в групу можуть усі учасники",
  "rule.sendAllYou": "Ви змінили налаштування групи: писати в групу можуть усі учасники",
  "rule.editInfoAdmins": "{who} змінив(ла) налаштування групи: змінювати її інформацію можуть лише адміністратори",
  "rule.editInfoAdminsYou": "Ви змінили налаштування групи: змінювати її інформацію можуть лише адміністратори",
  "rule.editInfoAll": "{who} змінив(ла) налаштування групи: змінювати її інформацію можуть усі учасники",
  "rule.editInfoAllYou": "Ви змінили налаштування групи: змінювати її інформацію можуть усі учасники",
  "rule.addMembersAdmins": "{who} змінив(ла) налаштування групи: додавати інших можуть лише адміністратори",
  "rule.addMembersAdminsYou": "Ви змінили налаштування групи: додавати інших можуть лише адміністратори",
  "rule.addMembersAll": "{who} змінив(ла) налаштування групи: додавати інших можуть усі учасники",
  "rule.addMembersAllYou": "Ви змінили налаштування групи: додавати інших можуть усі учасники",
  "rule.tagsAdmins": "{who} changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAdminsYou": "You changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAll": "{who} changed this group's settings to allow all members to set their own member tag", // en
  "rule.tagsAllYou": "You changed this group's settings to allow all members to set their own member tag", // en
  "historyShared": "{who} shared recent messages with {names}", // en
  "historySharedYou": "You shared recent messages with {names}", // en
  "historySharedWithYou": "{who} shared recent messages with you", // en
};
