import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const fr: Translation<typeof en> = {
  "created": "{who} a créé le groupe « {name} »",
  "createdYou": "Vous avez créé le groupe « {name} »",
  "added": "{who} a ajouté {names}",
  "addedYou": "Vous avez ajouté {names}",
  "addedYouTo": "{who} vous a ajouté(e)",
  "joinedByLink": "{who} a rejoint le groupe via un lien d’invitation",
  "joinedByLinkYou": "Vous avez rejoint le groupe via un lien d’invitation",
  "left": "{who} a quitté le groupe",
  "leftYou": "Vous avez quitté le groupe",
  "removed": "{who} a retiré {them}",
  "removedYou": "Vous avez retiré {them}",
  "removedYouBy": "{who} vous a retiré(e) du groupe",
  "madeYouAdmin": "{who} vous a nommé(e) admin",
  "dismissedYouAdmin": "{who} vous a retiré(e) des admins",
  "noLongerAdmin": "Vous n’êtes plus admin",
  "nowAdmin": "Vous êtes maintenant admin",
  "renamed": "{who} a renommé le groupe « {name} »",
  "renamedYou": "Vous avez renommé le groupe « {name} »",
  "createdSecret": "{who} a créé le groupe",
  "createdSecretYou": "Vous avez créé le groupe",
  "renamedSecret": "{who} a renommé le groupe",
  "renamedSecretYou": "Vous avez renommé le groupe",
  "descriptionChanged": "{who} a modifié la description du groupe",
  "descriptionChangedYou": "Vous avez modifié la description du groupe",
  "descriptionDeleted": "{who} a supprimé la description du groupe",
  "descriptionDeletedYou": "Vous avez supprimé la description du groupe",
  "photoChanged": "{who} a changé la photo du groupe",
  "photoChangedYou": "Vous avez changé la photo du groupe",
  "photoRemoved": "{who} a supprimé la photo du groupe",
  "photoRemovedYou": "Vous avez supprimé la photo du groupe",
  "channelPhotoChanged": "{who} a changé la photo de la chaîne",
  "channelPhotoChangedYou": "Vous avez changé la photo de la chaîne",
  "channelPhotoRemoved": "{who} a supprimé la photo de la chaîne",
  "channelPhotoRemovedYou": "Vous avez supprimé la photo de la chaîne",
  "rule.sendAdmins": "{who} a modifié les paramètres du groupe : seuls les admins peuvent désormais envoyer des messages",
  "rule.sendAdminsYou": "Vous avez modifié les paramètres du groupe : seuls les admins peuvent désormais envoyer des messages",
  "rule.sendAll": "{who} a modifié les paramètres du groupe : tous les membres peuvent désormais envoyer des messages",
  "rule.sendAllYou": "Vous avez modifié les paramètres du groupe : tous les membres peuvent désormais envoyer des messages",
  "rule.editInfoAdmins": "{who} a modifié les paramètres du groupe : seuls les admins peuvent désormais modifier les infos du groupe",
  "rule.editInfoAdminsYou": "Vous avez modifié les paramètres du groupe : seuls les admins peuvent désormais modifier les infos du groupe",
  "rule.editInfoAll": "{who} a modifié les paramètres du groupe : tous les membres peuvent désormais modifier les infos du groupe",
  "rule.editInfoAllYou": "Vous avez modifié les paramètres du groupe : tous les membres peuvent désormais modifier les infos du groupe",
  "rule.addMembersAdmins": "{who} a modifié les paramètres du groupe : seuls les admins peuvent désormais ajouter des personnes",
  "rule.addMembersAdminsYou": "Vous avez modifié les paramètres du groupe : seuls les admins peuvent désormais ajouter des personnes",
  "rule.addMembersAll": "{who} a modifié les paramètres du groupe : tous les membres peuvent désormais ajouter des personnes",
  "rule.addMembersAllYou": "Vous avez modifié les paramètres du groupe : tous les membres peuvent désormais ajouter des personnes",
  "rule.tagsAdmins": "{who} a modifié les paramètres du groupe : seuls les admins peuvent désormais définir les étiquettes des membres",
  "rule.tagsAdminsYou": "Vous avez modifié les paramètres du groupe : seuls les admins peuvent désormais définir les étiquettes des membres",
  "rule.tagsAll": "{who} a modifié les paramètres du groupe : tous les membres peuvent désormais définir leur propre étiquette",
  "rule.tagsAllYou": "Vous avez modifié les paramètres du groupe : tous les membres peuvent désormais définir leur propre étiquette",
  "historyShared": "{who} a partagé des messages récents avec {names}",
  "historySharedYou": "Vous avez partagé des messages récents avec {names}",
  "historySharedWithYou": "{who} a partagé des messages récents avec vous",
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
