import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const fr: Translation<typeof en> = {
  created: "{who} a créé le groupe «\u00a0{name}\u00a0»",
  createdYou: "Vous avez créé le groupe «\u00a0{name}\u00a0»",
  added: "{who} a ajouté {names}",
  addedYou: "Vous avez ajouté {names}",
  addedYouTo: "{who} vous a ajouté(e)",
  joinedByLink: "{who} a rejoint le groupe via un lien d’invitation",
  joinedByLinkYou: "Vous avez rejoint le groupe via un lien d’invitation",
  left: "{who} a quitté le groupe",
  leftYou: "Vous avez quitté le groupe",
  removed: "{who} a retiré {them}",
  removedYou: "Vous avez retiré {them}",
  removedYouBy: "{who} vous a retiré(e) du groupe",
  madeYouAdmin: "{who} vous a nommé(e) admin",
  dismissedYouAdmin: "{who} vous a retiré(e) des admins",
  noLongerAdmin: "Vous n’êtes plus admin",
  nowAdmin: "Vous êtes maintenant admin",
  renamed: "{who} a renommé le groupe «\u00a0{name}\u00a0»",
  renamedYou: "Vous avez renommé le groupe «\u00a0{name}\u00a0»",
  createdSecret: "{who} a créé le groupe",
  createdSecretYou: "Vous avez créé le groupe",
  renamedSecret: "{who} a renommé le groupe",
  renamedSecretYou: "Vous avez renommé le groupe",
  descriptionChanged: "{who} a modifié la description du groupe",
  descriptionChangedYou: "Vous avez modifié la description du groupe",
  descriptionDeleted: "{who} a supprimé la description du groupe",
  descriptionDeletedYou: "Vous avez supprimé la description du groupe",
  photoChanged: "{who} a changé la photo du groupe",
  photoChangedYou: "Vous avez changé la photo du groupe",
  photoRemoved: "{who} a supprimé la photo du groupe",
  photoRemovedYou: "Vous avez supprimé la photo du groupe",
  channelPhotoChanged: "{who} a changé la photo de la chaîne",
  channelPhotoChangedYou: "Vous avez changé la photo de la chaîne",
  channelPhotoRemoved: "{who} a supprimé la photo de la chaîne",
  channelPhotoRemovedYou: "Vous avez supprimé la photo de la chaîne",
  "rule.sendAdmins": "{who} a modifié les paramètres du groupe\u00a0: seuls les admins peuvent désormais envoyer des messages",
  "rule.sendAdminsYou": "Vous avez modifié les paramètres du groupe\u00a0: seuls les admins peuvent désormais envoyer des messages",
  "rule.sendAll": "{who} a modifié les paramètres du groupe\u00a0: tous les membres peuvent désormais envoyer des messages",
  "rule.sendAllYou": "Vous avez modifié les paramètres du groupe\u00a0: tous les membres peuvent désormais envoyer des messages",
  "rule.editInfoAdmins": "{who} a modifié les paramètres du groupe\u00a0: seuls les admins peuvent désormais modifier les infos du groupe",
  "rule.editInfoAdminsYou": "Vous avez modifié les paramètres du groupe\u00a0: seuls les admins peuvent désormais modifier les infos du groupe",
  "rule.editInfoAll": "{who} a modifié les paramètres du groupe\u00a0: tous les membres peuvent désormais modifier les infos du groupe",
  "rule.editInfoAllYou": "Vous avez modifié les paramètres du groupe\u00a0: tous les membres peuvent désormais modifier les infos du groupe",
  "rule.addMembersAdmins": "{who} a modifié les paramètres du groupe\u00a0: seuls les admins peuvent désormais ajouter des personnes",
  "rule.addMembersAdminsYou": "Vous avez modifié les paramètres du groupe\u00a0: seuls les admins peuvent désormais ajouter des personnes",
  "rule.addMembersAll": "{who} a modifié les paramètres du groupe\u00a0: tous les membres peuvent désormais ajouter des personnes",
  "rule.addMembersAllYou": "Vous avez modifié les paramètres du groupe\u00a0: tous les membres peuvent désormais ajouter des personnes",
  "rule.tagsAdmins": "{who} changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAdminsYou": "You changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAll": "{who} changed this group's settings to allow all members to set their own member tag", // en
  "rule.tagsAllYou": "You changed this group's settings to allow all members to set their own member tag", // en
  "historyShared": "{who} shared recent messages with {names}", // en
  "historySharedYou": "You shared recent messages with {names}", // en
  "historySharedWithYou": "{who} shared recent messages with you", // en
};
