import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const sr: Translation<typeof en> = {
  created: "{who} je napravio/napravila „{name}“",
  createdYou: "Vi ste napravili „{name}“",
  added: "{who} je dodao/dodala članove: {names}",
  addedYou: "Vi ste dodali članove: {names}",
  addedYouTo: "{who} vas je dodao/dodala",
  joinedByLink: "{who} se pridružio/pridružila preko linka za pozivnicu",
  joinedByLinkYou: "Pridružili ste se preko linka za pozivnicu",
  left: "{who} je napustio/napustila grupu",
  leftYou: "Vi ste napustili grupu",
  removed: "{who} je uklonio/uklonila člana „{them}“",
  removedYou: "Vi ste uklonili člana „{them}“",
  removedYouBy: "{who} vas je uklonio/uklonila",
  madeYouAdmin: "{who} vas je postavio/postavila za administratora",
  dismissedYouAdmin: "{who} vas je uklonio/uklonila sa mesta administratora",
  noLongerAdmin: "Više niste administrator",
  nowAdmin: "Sada ste administrator",
  renamed: "{who} je promenio/promenila naziv grupe u „{name}“",
  renamedYou: "Vi ste promenili naziv grupe u „{name}“",
  createdSecret: "{who} je napravio/napravila grupu",
  createdSecretYou: "Vi ste napravili grupu",
  renamedSecret: "{who} je promenio/promenila naziv grupe",
  renamedSecretYou: "Vi ste promenili naziv grupe",
  descriptionChanged: "{who} je promenio/promenila opis grupe",
  descriptionChangedYou: "Vi ste promenili opis grupe",
  descriptionDeleted: "{who} je obrisao/obrisala opis grupe",
  descriptionDeletedYou: "Vi ste obrisali opis grupe",
  photoChanged: "{who} je promenio/promenila fotografiju grupe",
  photoChangedYou: "Vi ste promenili fotografiju grupe",
  photoRemoved: "{who} je uklonio/uklonila fotografiju grupe",
  photoRemovedYou: "Vi ste uklonili fotografiju grupe",
  channelPhotoChanged: "{who} je promenio/promenila fotografiju kanala",
  channelPhotoChangedYou: "Vi ste promenili fotografiju kanala",
  channelPhotoRemoved: "{who} je uklonio/uklonila fotografiju kanala",
  channelPhotoRemovedYou: "Vi ste uklonili fotografiju kanala",
  "rule.sendAdmins": "{who} je promenio/promenila podešavanja ove grupe tako da samo administratori mogu da šalju poruke u grupu",
  "rule.sendAdminsYou": "Vi ste promenili podešavanja ove grupe tako da samo administratori mogu da šalju poruke u grupu",
  "rule.sendAll": "{who} je promenio/promenila podešavanja ove grupe tako da svi članovi mogu da šalju poruke u grupu",
  "rule.sendAllYou": "Vi ste promenili podešavanja ove grupe tako da svi članovi mogu da šalju poruke u grupu",
  "rule.editInfoAdmins": "{who} je promenio/promenila podešavanja ove grupe tako da samo administratori mogu da menjaju podatke o grupi",
  "rule.editInfoAdminsYou": "Vi ste promenili podešavanja ove grupe tako da samo administratori mogu da menjaju podatke o grupi",
  "rule.editInfoAll": "{who} je promenio/promenila podešavanja ove grupe tako da svi članovi mogu da menjaju podatke o grupi",
  "rule.editInfoAllYou": "Vi ste promenili podešavanja ove grupe tako da svi članovi mogu da menjaju podatke o grupi",
  "rule.addMembersAdmins": "{who} je promenio/promenila podešavanja ove grupe tako da samo administratori mogu da dodaju druge u grupu",
  "rule.addMembersAdminsYou": "Vi ste promenili podešavanja ove grupe tako da samo administratori mogu da dodaju druge u grupu",
  "rule.addMembersAll": "{who} je promenio/promenila podešavanja ove grupe tako da svi članovi mogu da dodaju druge u grupu",
  "rule.addMembersAllYou": "Vi ste promenili podešavanja ove grupe tako da svi članovi mogu da dodaju druge u grupu",
  "rule.tagsAdmins": "{who} changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAdminsYou": "You changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAll": "{who} changed this group's settings to allow all members to set their own member tag", // en
  "rule.tagsAllYou": "You changed this group's settings to allow all members to set their own member tag", // en
  "historyShared": "{who} shared recent messages with {names}", // en
  "historySharedYou": "You shared recent messages with {names}", // en
  "historySharedWithYou": "{who} shared recent messages with you", // en
};
