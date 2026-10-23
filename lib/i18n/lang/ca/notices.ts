import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const ca: Translation<typeof en> = {
  created: "{who} ha creat «{name}»",
  createdYou: "Ha creat «{name}»",
  added: "{who} ha afegit {names}",
  addedYou: "Ha afegit {names}",
  addedYouTo: "{who} l’ha afegit",
  joinedByLink: "{who} s’ha unit amb un enllaç d’invitació",
  joinedByLinkYou: "S’ha unit amb un enllaç d’invitació",
  left: "{who} ha sortit",
  leftYou: "Ha sortit",
  removed: "{who} ha eliminat {them}",
  removedYou: "Ha eliminat {them}",
  removedYouBy: "{who} l’ha eliminat",
  madeYouAdmin: "{who} l’ha fet administrador",
  dismissedYouAdmin: "{who} l’ha deixat de fer administrador",
  noLongerAdmin: "Ja no és administrador",
  nowAdmin: "Ara és administrador",
  renamed: "{who} ha canviat el nom del grup a «{name}»",
  renamedYou: "Ha canviat el nom del grup a «{name}»",
  createdSecret: "{who} ha creat el grup",
  createdSecretYou: "Ha creat el grup",
  renamedSecret: "{who} ha canviat el nom del grup",
  renamedSecretYou: "Ha canviat el nom del grup",
  descriptionChanged: "{who} ha canviat la descripció del grup",
  descriptionChangedYou: "Ha canviat la descripció del grup",
  descriptionDeleted: "{who} ha suprimit la descripció del grup",
  descriptionDeletedYou: "Ha suprimit la descripció del grup",
  photoChanged: "{who} ha canviat la foto del grup",
  photoChangedYou: "Ha canviat la foto del grup",
  photoRemoved: "{who} ha eliminat la foto del grup",
  photoRemovedYou: "Ha eliminat la foto del grup",
  channelPhotoChanged: "{who} ha canviat la foto del canal",
  channelPhotoChangedYou: "Ha canviat la foto del canal",
  channelPhotoRemoved: "{who} ha eliminat la foto del canal",
  channelPhotoRemovedYou: "Ha eliminat la foto del canal",
  "rule.sendAdmins": "{who} ha canviat la configuració d’aquest grup perquè només els administradors puguin enviar missatges al grup",
  "rule.sendAdminsYou": "Ha canviat la configuració d’aquest grup perquè només els administradors puguin enviar missatges al grup",
  "rule.sendAll": "{who} ha canviat la configuració d’aquest grup perquè tots els membres puguin enviar missatges al grup",
  "rule.sendAllYou": "Ha canviat la configuració d’aquest grup perquè tots els membres puguin enviar missatges al grup",
  "rule.editInfoAdmins": "{who} ha canviat la configuració d’aquest grup perquè només els administradors puguin editar-ne la informació",
  "rule.editInfoAdminsYou": "Ha canviat la configuració d’aquest grup perquè només els administradors puguin editar-ne la informació",
  "rule.editInfoAll": "{who} ha canviat la configuració d’aquest grup perquè tots els membres puguin editar-ne la informació",
  "rule.editInfoAllYou": "Ha canviat la configuració d’aquest grup perquè tots els membres puguin editar-ne la informació",
  "rule.addMembersAdmins": "{who} ha canviat la configuració d’aquest grup perquè només els administradors puguin afegir altres persones al grup",
  "rule.addMembersAdminsYou": "Ha canviat la configuració d’aquest grup perquè només els administradors puguin afegir altres persones al grup",
  "rule.addMembersAll": "{who} ha canviat la configuració d’aquest grup perquè tots els membres puguin afegir altres persones al grup",
  "rule.addMembersAllYou": "Ha canviat la configuració d’aquest grup perquè tots els membres puguin afegir altres persones al grup",
  "rule.tagsAdmins": "{who} changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAdminsYou": "You changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAll": "{who} changed this group's settings to allow all members to set their own member tag", // en
  "rule.tagsAllYou": "You changed this group's settings to allow all members to set their own member tag", // en
  "historyShared": "{who} shared recent messages with {names}", // en
  "historySharedYou": "You shared recent messages with {names}", // en
  "historySharedWithYou": "{who} shared recent messages with you", // en
};
