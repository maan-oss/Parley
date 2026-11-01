import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const ca: Translation<typeof en> = {
  "created": "{who} ha creat «{name}»",
  "createdYou": "Ha creat «{name}»",
  "added": "{who} ha afegit {names}",
  "addedYou": "Ha afegit {names}",
  "addedYouTo": "{who} l’ha afegit",
  "joinedByLink": "{who} s’ha unit amb un enllaç d’invitació",
  "joinedByLinkYou": "S’ha unit amb un enllaç d’invitació",
  "left": "{who} ha sortit",
  "leftYou": "Ha sortit",
  "removed": "{who} ha eliminat {them}",
  "removedYou": "Ha eliminat {them}",
  "removedYouBy": "{who} l’ha eliminat",
  "madeYouAdmin": "{who} l’ha fet administrador",
  "dismissedYouAdmin": "{who} l’ha deixat de fer administrador",
  "noLongerAdmin": "Ja no és administrador",
  "nowAdmin": "Ara és administrador",
  "renamed": "{who} ha canviat el nom del grup a «{name}»",
  "renamedYou": "Ha canviat el nom del grup a «{name}»",
  "createdSecret": "{who} ha creat el grup",
  "createdSecretYou": "Ha creat el grup",
  "renamedSecret": "{who} ha canviat el nom del grup",
  "renamedSecretYou": "Ha canviat el nom del grup",
  "descriptionChanged": "{who} ha canviat la descripció del grup",
  "descriptionChangedYou": "Ha canviat la descripció del grup",
  "descriptionDeleted": "{who} ha suprimit la descripció del grup",
  "descriptionDeletedYou": "Ha suprimit la descripció del grup",
  "photoChanged": "{who} ha canviat la foto del grup",
  "photoChangedYou": "Ha canviat la foto del grup",
  "photoRemoved": "{who} ha eliminat la foto del grup",
  "photoRemovedYou": "Ha eliminat la foto del grup",
  "channelPhotoChanged": "{who} ha canviat la foto del canal",
  "channelPhotoChangedYou": "Ha canviat la foto del canal",
  "channelPhotoRemoved": "{who} ha eliminat la foto del canal",
  "channelPhotoRemovedYou": "Ha eliminat la foto del canal",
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
  "rule.tagsAdmins": "{who} ha canviat la configuració del grup perquè només els administradors puguin definir les etiquetes dels membres",
  "rule.tagsAdminsYou": "Ha canviat la configuració del grup perquè només els administradors puguin definir les etiquetes dels membres",
  "rule.tagsAll": "{who} ha canviat la configuració del grup perquè tots els membres puguin definir la seva pròpia etiqueta de membre",
  "rule.viralAdmins": "{who} changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAdminsYou": "You changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAll": "{who} changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.viralAllYou": "You changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.tagsAllYou": "Ha canviat la configuració del grup perquè tots els membres puguin definir la seva pròpia etiqueta de membre",
  "historyShared": "{who} ha compartit missatges recents amb {names}",
  "historySharedYou": "Ha compartit missatges recents amb {names}",
  "historySharedWithYou": "{who} ha compartit missatges recents amb vostè",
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
