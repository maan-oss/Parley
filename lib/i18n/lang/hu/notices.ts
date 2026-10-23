import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const hu: Translation<typeof en> = {
  created: "{who} létrehozta a(z) „{name}” csoportot",
  createdYou: "Ön létrehozta a(z) „{name}” csoportot",
  added: "{who} hozzáadta: {names}",
  addedYou: "Ön hozzáadta: {names}",
  addedYouTo: "{who} hozzáadta Önt",
  joinedByLink: "{who} meghívó-hivatkozással csatlakozott",
  joinedByLinkYou: "Ön meghívó-hivatkozással csatlakozott",
  left: "{who} kilépett",
  leftYou: "Ön kilépett",
  removed: "{who} eltávolította: {them}",
  removedYou: "Ön eltávolította: {them}",
  removedYouBy: "{who} eltávolította Önt",
  madeYouAdmin: "{who} adminisztrátorrá tette Önt",
  dismissedYouAdmin: "{who} megszüntette az Ön adminisztrátori jogát",
  noLongerAdmin: "Ön már nem adminisztrátor",
  nowAdmin: "Ön mostantól adminisztrátor",
  renamed: "{who} megváltoztatta a csoport nevét: „{name}”",
  renamedYou: "Ön megváltoztatta a csoport nevét: „{name}”",
  createdSecret: "{who} létrehozta a csoportot",
  createdSecretYou: "Ön létrehozta a csoportot",
  renamedSecret: "{who} megváltoztatta a csoport nevét",
  renamedSecretYou: "Ön megváltoztatta a csoport nevét",
  descriptionChanged: "{who} megváltoztatta a csoport leírását",
  descriptionChangedYou: "Ön megváltoztatta a csoport leírását",
  descriptionDeleted: "{who} törölte a csoport leírását",
  descriptionDeletedYou: "Ön törölte a csoport leírását",
  photoChanged: "{who} megváltoztatta a csoport fényképét",
  photoChangedYou: "Ön megváltoztatta a csoport fényképét",
  photoRemoved: "{who} eltávolította a csoport fényképét",
  photoRemovedYou: "Ön eltávolította a csoport fényképét",
  channelPhotoChanged: "{who} megváltoztatta a csatorna fényképét",
  channelPhotoChangedYou: "Ön megváltoztatta a csatorna fényképét",
  channelPhotoRemoved: "{who} eltávolította a csatorna fényképét",
  channelPhotoRemovedYou: "Ön eltávolította a csatorna fényképét",
  "rule.sendAdmins": "{who} úgy módosította a csoport beállításait, hogy csak az adminisztrátorok küldhessenek üzenetet a csoportba",
  "rule.sendAdminsYou": "Ön úgy módosította a csoport beállításait, hogy csak az adminisztrátorok küldhessenek üzenetet a csoportba",
  "rule.sendAll": "{who} úgy módosította a csoport beállításait, hogy minden tag küldhessen üzenetet a csoportba",
  "rule.sendAllYou": "Ön úgy módosította a csoport beállításait, hogy minden tag küldhessen üzenetet a csoportba",
  "rule.editInfoAdmins": "{who} úgy módosította a csoport beállításait, hogy csak az adminisztrátorok szerkeszthessék a csoport adatait",
  "rule.editInfoAdminsYou": "Ön úgy módosította a csoport beállításait, hogy csak az adminisztrátorok szerkeszthessék a csoport adatait",
  "rule.editInfoAll": "{who} úgy módosította a csoport beállításait, hogy minden tag szerkeszthesse a csoport adatait",
  "rule.editInfoAllYou": "Ön úgy módosította a csoport beállításait, hogy minden tag szerkeszthesse a csoport adatait",
  "rule.addMembersAdmins": "{who} úgy módosította a csoport beállításait, hogy csak az adminisztrátorok adhassanak hozzá másokat a csoporthoz",
  "rule.addMembersAdminsYou": "Ön úgy módosította a csoport beállításait, hogy csak az adminisztrátorok adhassanak hozzá másokat a csoporthoz",
  "rule.addMembersAll": "{who} úgy módosította a csoport beállításait, hogy minden tag hozzáadhasson másokat a csoporthoz",
  "rule.addMembersAllYou": "Ön úgy módosította a csoport beállításait, hogy minden tag hozzáadhasson másokat a csoporthoz",
  "rule.tagsAdmins": "{who} changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAdminsYou": "You changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAll": "{who} changed this group's settings to allow all members to set their own member tag", // en
  "rule.tagsAllYou": "You changed this group's settings to allow all members to set their own member tag", // en
  "historyShared": "{who} shared recent messages with {names}", // en
  "historySharedYou": "You shared recent messages with {names}", // en
  "historySharedWithYou": "{who} shared recent messages with you", // en
};
