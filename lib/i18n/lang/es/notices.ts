import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const es: Translation<typeof en> = {
  "created": "{who} creó el grupo «{name}»",
  "createdYou": "Creaste el grupo «{name}»",
  "added": "{who} añadió a {names}",
  "addedYou": "Añadiste a {names}",
  "addedYouTo": "{who} te añadió",
  "joinedByLink": "{who} se unió con un enlace de invitación",
  "joinedByLinkYou": "Te uniste con un enlace de invitación",
  "left": "{who} salió del grupo",
  "leftYou": "Saliste del grupo",
  "removed": "{who} quitó a {them}",
  "removedYou": "Quitaste a {them}",
  "removedYouBy": "{who} te quitó del grupo",
  "madeYouAdmin": "{who} te nombró admin",
  "dismissedYouAdmin": "{who} te quitó como admin",
  "noLongerAdmin": "Ya no eres admin",
  "nowAdmin": "Ahora eres admin",
  "renamed": "{who} cambió el nombre del grupo a «{name}»",
  "renamedYou": "Cambiaste el nombre del grupo a «{name}»",
  "createdSecret": "{who} creó el grupo",
  "createdSecretYou": "Creaste el grupo",
  "renamedSecret": "{who} cambió el nombre del grupo",
  "renamedSecretYou": "Cambiaste el nombre del grupo",
  "descriptionChanged": "{who} cambió la descripción del grupo",
  "descriptionChangedYou": "Cambiaste la descripción del grupo",
  "descriptionDeleted": "{who} eliminó la descripción del grupo",
  "descriptionDeletedYou": "Eliminaste la descripción del grupo",
  "photoChanged": "{who} cambió la foto del grupo",
  "photoChangedYou": "Cambiaste la foto del grupo",
  "photoRemoved": "{who} eliminó la foto del grupo",
  "photoRemovedYou": "Eliminaste la foto del grupo",
  "channelPhotoChanged": "{who} cambió la foto del canal",
  "channelPhotoChangedYou": "Cambiaste la foto del canal",
  "channelPhotoRemoved": "{who} eliminó la foto del canal",
  "channelPhotoRemovedYou": "Eliminaste la foto del canal",
  "rule.sendAdmins": "{who} cambió los ajustes del grupo: ahora solo los admins pueden enviar mensajes",
  "rule.sendAdminsYou": "Cambiaste los ajustes del grupo: ahora solo los admins pueden enviar mensajes",
  "rule.sendAll": "{who} cambió los ajustes del grupo: ahora todos los miembros pueden enviar mensajes",
  "rule.sendAllYou": "Cambiaste los ajustes del grupo: ahora todos los miembros pueden enviar mensajes",
  "rule.editInfoAdmins": "{who} cambió los ajustes del grupo: ahora solo los admins pueden editar la info del grupo",
  "rule.editInfoAdminsYou": "Cambiaste los ajustes del grupo: ahora solo los admins pueden editar la info del grupo",
  "rule.editInfoAll": "{who} cambió los ajustes del grupo: ahora todos los miembros pueden editar la info del grupo",
  "rule.editInfoAllYou": "Cambiaste los ajustes del grupo: ahora todos los miembros pueden editar la info del grupo",
  "rule.addMembersAdmins": "{who} cambió los ajustes del grupo: ahora solo los admins pueden añadir personas",
  "rule.addMembersAdminsYou": "Cambiaste los ajustes del grupo: ahora solo los admins pueden añadir personas",
  "rule.addMembersAll": "{who} cambió los ajustes del grupo: ahora todos los miembros pueden añadir personas",
  "rule.addMembersAllYou": "Cambiaste los ajustes del grupo: ahora todos los miembros pueden añadir personas",
  "rule.tagsAdmins": "{who} cambió los ajustes del grupo: ahora solo los admins pueden poner etiquetas de miembro",
  "rule.tagsAdminsYou": "Cambiaste los ajustes del grupo: ahora solo los admins pueden poner etiquetas de miembro",
  "rule.tagsAll": "{who} cambió los ajustes del grupo: ahora todos los miembros pueden poner su propia etiqueta de miembro",
  "rule.tagsAllYou": "Cambiaste los ajustes del grupo: ahora todos los miembros pueden poner su propia etiqueta de miembro",
  "historyShared": "{who} compartió mensajes recientes con {names}",
  "historySharedYou": "Compartiste mensajes recientes con {names}",
  "historySharedWithYou": "{who} compartió mensajes recientes contigo",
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
