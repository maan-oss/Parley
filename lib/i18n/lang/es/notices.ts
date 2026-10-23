import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const es: Translation<typeof en> = {
  created: "{who} creó el grupo «{name}»",
  createdYou: "Creaste el grupo «{name}»",
  added: "{who} añadió a {names}",
  addedYou: "Añadiste a {names}",
  addedYouTo: "{who} te añadió",
  joinedByLink: "{who} se unió con un enlace de invitación",
  joinedByLinkYou: "Te uniste con un enlace de invitación",
  left: "{who} salió del grupo",
  leftYou: "Saliste del grupo",
  removed: "{who} quitó a {them}",
  removedYou: "Quitaste a {them}",
  removedYouBy: "{who} te quitó del grupo",
  madeYouAdmin: "{who} te nombró admin",
  dismissedYouAdmin: "{who} te quitó como admin",
  noLongerAdmin: "Ya no eres admin",
  nowAdmin: "Ahora eres admin",
  renamed: "{who} cambió el nombre del grupo a «{name}»",
  renamedYou: "Cambiaste el nombre del grupo a «{name}»",
  createdSecret: "{who} creó el grupo",
  createdSecretYou: "Creaste el grupo",
  renamedSecret: "{who} cambió el nombre del grupo",
  renamedSecretYou: "Cambiaste el nombre del grupo",
  descriptionChanged: "{who} cambió la descripción del grupo",
  descriptionChangedYou: "Cambiaste la descripción del grupo",
  descriptionDeleted: "{who} eliminó la descripción del grupo",
  descriptionDeletedYou: "Eliminaste la descripción del grupo",
  photoChanged: "{who} cambió la foto del grupo",
  photoChangedYou: "Cambiaste la foto del grupo",
  photoRemoved: "{who} eliminó la foto del grupo",
  photoRemovedYou: "Eliminaste la foto del grupo",
  channelPhotoChanged: "{who} cambió la foto del canal",
  channelPhotoChangedYou: "Cambiaste la foto del canal",
  channelPhotoRemoved: "{who} eliminó la foto del canal",
  channelPhotoRemovedYou: "Eliminaste la foto del canal",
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
  "rule.tagsAdmins": "{who} changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAdminsYou": "You changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAll": "{who} changed this group's settings to allow all members to set their own member tag", // en
  "rule.tagsAllYou": "You changed this group's settings to allow all members to set their own member tag", // en
  "historyShared": "{who} shared recent messages with {names}", // en
  "historySharedYou": "You shared recent messages with {names}", // en
  "historySharedWithYou": "{who} shared recent messages with you", // en
};
