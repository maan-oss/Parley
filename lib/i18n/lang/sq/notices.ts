import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const sq: Translation<typeof en> = {
  created: "{who} krijoi “{name}”",
  createdYou: "Ju krijuat “{name}”",
  added: "{who} shtoi {names}",
  addedYou: "Ju shtuat {names}",
  addedYouTo: "{who} ju shtoi",
  joinedByLink: "{who} u bashkua duke përdorur një lidhje ftese",
  joinedByLinkYou: "Ju u bashkuat duke përdorur një lidhje ftese",
  left: "{who} u largua",
  leftYou: "Ju u larguat",
  removed: "{who} hoqi {them}",
  removedYou: "Ju hoqët {them}",
  removedYouBy: "{who} ju hoqi",
  madeYouAdmin: "{who} ju bëri administrator",
  dismissedYouAdmin: "{who} ju hoqi si administrator",
  noLongerAdmin: "Nuk jeni më administrator",
  nowAdmin: "Tani jeni administrator",
  renamed: "{who} e ndryshoi emrin e grupit në “{name}”",
  renamedYou: "Ju e ndryshuat emrin e grupit në “{name}”",
  createdSecret: "{who} krijoi grupin",
  createdSecretYou: "Ju krijuat grupin",
  renamedSecret: "{who} e ndryshoi emrin e grupit",
  renamedSecretYou: "Ju e ndryshuat emrin e grupit",
  descriptionChanged: "{who} e ndryshoi përshkrimin e grupit",
  descriptionChangedYou: "Ju e ndryshuat përshkrimin e grupit",
  descriptionDeleted: "{who} e fshiu përshkrimin e grupit",
  descriptionDeletedYou: "Ju e fshitë përshkrimin e grupit",
  photoChanged: "{who} e ndryshoi foton e grupit",
  photoChangedYou: "Ju e ndryshuat foton e grupit",
  photoRemoved: "{who} e hoqi foton e grupit",
  photoRemovedYou: "Ju e hoqët foton e grupit",
  channelPhotoChanged: "{who} e ndryshoi foton e kanalit",
  channelPhotoChangedYou: "Ju e ndryshuat foton e kanalit",
  channelPhotoRemoved: "{who} e hoqi foton e kanalit",
  channelPhotoRemovedYou: "Ju e hoqët foton e kanalit",
  "rule.sendAdmins": "{who} i ndryshoi cilësimet e grupit, duke lejuar vetëm administratorët të dërgojnë mesazhe në këtë grup",
  "rule.sendAdminsYou": "Ju i ndryshuat cilësimet e grupit, duke lejuar vetëm administratorët të dërgojnë mesazhe në këtë grup",
  "rule.sendAll": "{who} i ndryshoi cilësimet e grupit, duke lejuar të gjithë anëtarët të dërgojnë mesazhe në këtë grup",
  "rule.sendAllYou": "Ju i ndryshuat cilësimet e grupit, duke lejuar të gjithë anëtarët të dërgojnë mesazhe në këtë grup",
  "rule.editInfoAdmins": "{who} i ndryshoi cilësimet e grupit, duke lejuar vetëm administratorët të redaktojnë informacionin e grupit",
  "rule.editInfoAdminsYou": "Ju i ndryshuat cilësimet e grupit, duke lejuar vetëm administratorët të redaktojnë informacionin e grupit",
  "rule.editInfoAll": "{who} i ndryshoi cilësimet e grupit, duke lejuar të gjithë anëtarët të redaktojnë informacionin e grupit",
  "rule.editInfoAllYou": "Ju i ndryshuat cilësimet e grupit, duke lejuar të gjithë anëtarët të redaktojnë informacionin e grupit",
  "rule.addMembersAdmins": "{who} i ndryshoi cilësimet e grupit, duke lejuar vetëm administratorët të shtojnë të tjerë në këtë grup",
  "rule.addMembersAdminsYou": "Ju i ndryshuat cilësimet e grupit, duke lejuar vetëm administratorët të shtojnë të tjerë në këtë grup",
  "rule.addMembersAll": "{who} i ndryshoi cilësimet e grupit, duke lejuar të gjithë anëtarët të shtojnë të tjerë në këtë grup",
  "rule.addMembersAllYou": "Ju i ndryshuat cilësimet e grupit, duke lejuar të gjithë anëtarët të shtojnë të tjerë në këtë grup",
  "rule.tagsAdmins": "{who} changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAdminsYou": "You changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAll": "{who} changed this group's settings to allow all members to set their own member tag", // en
  "rule.tagsAllYou": "You changed this group's settings to allow all members to set their own member tag", // en
  "historyShared": "{who} shared recent messages with {names}", // en
  "historySharedYou": "You shared recent messages with {names}", // en
  "historySharedWithYou": "{who} shared recent messages with you", // en
};
