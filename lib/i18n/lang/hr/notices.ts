import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const hr: Translation<typeof en> = {
  created: "{who} je stvorio/stvorila „{name}“",
  createdYou: "Stvorili/stvorile ste „{name}“",
  added: "{who} je dodao/dodala {names}",
  addedYou: "Dodali/dodale ste {names}",
  addedYouTo: "{who} vas je dodao/dodala",
  joinedByLink: "{who} se pridružio/pridružila putem poveznice za pozivnicu",
  joinedByLinkYou: "Pridružili/pridružile ste se putem poveznice za pozivnicu",
  left: "{who} je napustio/napustila grupu",
  leftYou: "Napustili/napustile ste grupu",
  removed: "{who} je uklonio/uklonila {them}",
  removedYou: "Uklonili/uklonile ste {them}",
  removedYouBy: "{who} vas je uklonio/uklonila",
  madeYouAdmin: "{who} vas je postavio/postavila za administratora",
  dismissedYouAdmin: "{who} vas je uklonio/uklonila s mjesta administratora",
  noLongerAdmin: "Više niste administrator",
  nowAdmin: "Sada ste administrator",
  renamed: "{who} je promijenio/promijenila naziv grupe u „{name}“",
  renamedYou: "Promijenili/promijenile ste naziv grupe u „{name}“",
  createdSecret: "{who} je stvorio/stvorila grupu",
  createdSecretYou: "Stvorili/stvorile ste grupu",
  renamedSecret: "{who} je promijenio/promijenila naziv grupe",
  renamedSecretYou: "Promijenili/promijenile ste naziv grupe",
  descriptionChanged: "{who} je promijenio/promijenila opis grupe",
  descriptionChangedYou: "Promijenili/promijenile ste opis grupe",
  descriptionDeleted: "{who} je izbrisao/izbrisala opis grupe",
  descriptionDeletedYou: "Izbrisali/izbrisale ste opis grupe",
  photoChanged: "{who} je promijenio/promijenila fotografiju grupe",
  photoChangedYou: "Promijenili/promijenile ste fotografiju grupe",
  photoRemoved: "{who} je uklonio/uklonila fotografiju grupe",
  photoRemovedYou: "Uklonili/uklonile ste fotografiju grupe",
  channelPhotoChanged: "{who} je promijenio/promijenila fotografiju kanala",
  channelPhotoChangedYou: "Promijenili/promijenile ste fotografiju kanala",
  channelPhotoRemoved: "{who} je uklonio/uklonila fotografiju kanala",
  channelPhotoRemovedYou: "Uklonili/uklonile ste fotografiju kanala",
  "rule.sendAdmins": "{who} je promijenio/promijenila postavke ove grupe tako da samo administratori mogu slati poruke u ovu grupu",
  "rule.sendAdminsYou": "Promijenili/promijenile ste postavke ove grupe tako da samo administratori mogu slati poruke u ovu grupu",
  "rule.sendAll": "{who} je promijenio/promijenila postavke ove grupe tako da svi članovi mogu slati poruke u ovu grupu",
  "rule.sendAllYou": "Promijenili/promijenile ste postavke ove grupe tako da svi članovi mogu slati poruke u ovu grupu",
  "rule.editInfoAdmins": "{who} je promijenio/promijenila postavke ove grupe tako da samo administratori mogu uređivati podatke o grupi",
  "rule.editInfoAdminsYou": "Promijenili/promijenile ste postavke ove grupe tako da samo administratori mogu uređivati podatke o grupi",
  "rule.editInfoAll": "{who} je promijenio/promijenila postavke ove grupe tako da svi članovi mogu uređivati podatke o grupi",
  "rule.editInfoAllYou": "Promijenili/promijenile ste postavke ove grupe tako da svi članovi mogu uređivati podatke o grupi",
  "rule.addMembersAdmins": "{who} je promijenio/promijenila postavke ove grupe tako da samo administratori mogu dodavati druge u grupu",
  "rule.addMembersAdminsYou": "Promijenili/promijenile ste postavke ove grupe tako da samo administratori mogu dodavati druge u grupu",
  "rule.addMembersAll": "{who} je promijenio/promijenila postavke ove grupe tako da svi članovi mogu dodavati druge u grupu",
  "rule.addMembersAllYou": "Promijenili/promijenile ste postavke ove grupe tako da svi članovi mogu dodavati druge u grupu",
  "rule.tagsAdmins": "{who} changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAdminsYou": "You changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAll": "{who} changed this group's settings to allow all members to set their own member tag", // en
  "rule.tagsAllYou": "You changed this group's settings to allow all members to set their own member tag", // en
  "historyShared": "{who} shared recent messages with {names}", // en
  "historySharedYou": "You shared recent messages with {names}", // en
  "historySharedWithYou": "{who} shared recent messages with you", // en
};
