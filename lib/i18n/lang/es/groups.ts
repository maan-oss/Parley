import type { Translation } from "../../types";
import type { en } from "../../ns/groups";

export const es: Translation<typeof en> = {
  "invite.title": "Invitar con un enlace",
  "invite.subtitle": "Cualquiera con el enlace puede unirse",
  "invite.body": "Cualquiera con este enlace puede unirse a {name} sin esperar a que lo añadan. Restablece el enlace para que el anterior deje de funcionar.",
  "invite.copy": "Copiar enlace",
  "invite.copied": "Enlace copiado",
  "invite.shareText": "Únete a {name} en Parley",
  "invite.reset": "Restablecer enlace",
  "invite.resetDone": "Se creó un enlace nuevo. El anterior ya no funciona.",
  "invite.message": "Abre este enlace para unirte a mi grupo de Parley «{name}»: {url}",
  "invite.linkMessage": "Abre este enlace para unirte a mi grupo de Parley: {url}",
  "join.invalidTitle": "Este enlace de invitación ya no es válido",
  "join.invalidText": "Pide uno nuevo a alguien del grupo.",
  "join.members_one": "{count} miembro",
  "join.members_other": "{count} miembros",
  "join.already": "Ya estás en este grupo.",
  "join.note": "Te unirás con tu nombre, así el grupo sabrá que estás aquí.",
  "join.open": "Abrir grupo",
  "join.joining": "Uniéndote…",
  "join.join": "Unirse al grupo",
  "join.request": "Solicitar unirse",
  "join.requestNote": "Este grupo aprueba a los nuevos miembros. Un administrador decidirá si te deja entrar.",
  "join.requested": "Solicitud enviada. Un administrador la revisará.",
  "join.requestedNote": "Entrarás cuando un administrador te apruebe. Puedes cerrar esta página.",
  "community.title": "Comunidades",
  "community.new": "Nueva comunidad",
  "community.name": "Nombre de la comunidad",
  "community.about": "¿De qué trata? (opcional)",
  "community.description": "Descripción",
  "community.note": "Serás su administrador. Solo los administradores pueden publicar en su canal de avisos.",
  "community.create": "Crear comunidad",
  "community.ready": "{name} está lista",
  "community.yours": "Tus comunidades",
  "community.noDescription": "Sin descripción",
  "community.discover": "Descubrir",
  "community.members_one": "{count} miembro",
  "community.members_other": "{count} miembros",
  "community.joinButton": "Unirse",
  "community.joined": "Te uniste a {name}",
  "community.empty": "Aún no hay comunidades. Crea una para reunir varios grupos, con un canal de avisos.",
  "community.notFound": "No se encontró la comunidad.",
  "community.heading": "Comunidad",
  "community.groups_one": "{count} grupo",
  "community.groups_other": "{count} grupos",
  "community.groupsTitle": "Grupos",
  "community.announcements": "Avisos · solo publican los administradores",
  "community.tapToJoin_one": "{count} miembro · toca para unirte",
  "community.tapToJoin_other": "{count} miembros · toca para unirte",
  "community.noGroups": "Aún no hay grupos.",
  "community.newGroup": "Nuevo grupo en esta comunidad",
  "community.leaveConfirm": "¿Salir de {name}? También saldrás de sus grupos.",
  "community.keep": "Quedarme",
  "community.leave": "Salir",
  "community.leaveTitle": "Salir de la comunidad",
  "community.join": "Unirse a la comunidad",
  "admin.nameRequired": "Un grupo necesita un nombre.",
  "admin.editInfo": "Editar la info del grupo",
  "admin.editInfoText": "Cambiar el nombre, la descripción y la foto del grupo.",
  "admin.send": "Enviar mensajes",
  "admin.sendText": "Escribir en el grupo. Todos pueden seguir leyéndolo.",
  "admin.addMembers": "Añadir miembros",
  "admin.addMembersText": "Añadir personas y compartir el enlace de invitación del grupo.",
  "admin.everyone": "Todos",
  "admin.onlyAdmins": "Solo admins",
  "admin.note": "Los admins siempre pueden hacer todo esto. Los cambios aparecen en el grupo para todos.",
  "summary.none": "Todos pueden editar la info, enviar mensajes y añadir personas",
  "summary.e": "Solo los admins pueden editar la info",
  "summary.s": "Solo los admins pueden enviar mensajes",
  "summary.a": "Solo los admins pueden añadir personas",
  "summary.es": "Solo los admins pueden editar la info y enviar mensajes",
  "summary.ea": "Solo los admins pueden editar la info y añadir personas",
  "summary.sa": "Solo los admins pueden enviar mensajes y añadir personas",
  "summary.esa": "Solo los admins pueden editar la info, enviar mensajes y añadir personas",
  "refused.titleOne": "No se pudo añadir a {name}",
  "refused.titleMany_one": "No se pudo añadir a {count} persona",
  "refused.titleMany_other": "No se pudo añadir a {count} personas",
  "refused.list": "Personas que no se pudieron añadir",
  "refused.text_one": "No se puede añadir a {names} por su configuración de privacidad.",
  "refused.text_other": "No se puede añadir a {names} por su configuración de privacidad.",
  "refused.invite": "En su lugar, puedes enviarles un enlace privado para unirse.",
  "refused.notNow": "Ahora no",
  "refused.sending": "Enviando…",
  "refused.send": "Enviar enlace de invitación",
  "refused.sent": "Enlace de invitación enviado",
  "refused.sentTo_one": "Enlace de invitación enviado a {count} persona",
  "refused.sentTo_other": "Enlace de invitación enviado a {count} personas",
  "refused.ok": "Aceptar",
  "broadcast.recipients_one": "{count} destinatario",
  "broadcast.recipients_other": "{count} destinatarios",
  "broadcast.separator": ", ",
  "broadcast.namesMore": "{names} y {count} más",
  "broadcast.chosen": "Elegidos",
  "broadcast.remove": "Quitar a {name}",
  "broadcast.search": "Buscar en tus contactos",
  "broadcast.loading": "Cargando tus contactos…",
  "broadcast.noMatch": "Ningún contacto coincide con «{query}».",
  "broadcast.pickedOf": "{count} de {max} seleccionados",
  "broadcast.noContacts": "Aún no tienes contactos",
  "broadcast.noContactsText": "Tus contactos son las personas con quienes chateas, compartes un grupo o hablas por llamada. Cuando tengas alguno, podrás enviarles difusiones.",
  "broadcast.intro": "Cada persona recibe tu mensaje en su propio chat contigo. Nadie ve quién más está en la lista, y las respuestas solo te llegan a ti.",
  "broadcast.listName": "Nombre de la lista",
  "broadcast.recipientsHeading": "Destinatarios · {count}",
  "broadcast.create": "Crear lista de difusión",
  "broadcast.editRecipients": "Editar destinatarios",
  "broadcast.countOf": "{count} de {max}",
  "broadcast.updated": "Destinatarios actualizados",
  "broadcast.deleteTitle": "¿Eliminar «{name}»?",
  "broadcast.deleteBody": "Se eliminan la lista y su conversación. Los mensajes ya enviados se quedan en el chat de cada persona contigo.",
  "broadcast.deleteList": "Eliminar lista",
  "broadcast.deleted": "Lista de difusión eliminada",
  "broadcast.gone": "Esta lista de difusión ya no existe",
  "broadcast.goneText": "Esta lista de difusión ya no existe.",
  "broadcast.kinds": "Las listas de difusión pueden enviar texto, fotos y mensajes de voz.",
  "broadcast.noViewOnce": "Las fotos de una sola vista no se pueden enviar a una lista de difusión.",
  "broadcast.info": "Info. de la lista de difusión",
  "broadcast.rename": "Cambiar nombre de la lista",
  "broadcast.delete": "Eliminar lista de difusión",
  "broadcast.label": "Lista de difusión {name}",
  "broadcast.sendingTo": "Estás enviando a {recipients}. Cada uno recibe tu mensaje en su propio chat contigo, y nadie ve quién más está en la lista.",
  "broadcast.emptyTitle": "Aún no has enviado nada",
  "broadcast.emptyText": "Escribe abajo para enviar un mensaje, una foto o un mensaje de voz a todos los de esta lista a la vez.",
  "broadcast.readBy": "Leído por",
  "broadcast.deliveredTo": "Entregado a",
  "broadcast.notDelivered": "Aún sin entregar",
  "broadcast.groupCount": "{title} · {count}",
  "broadcast.sendingToList": "Enviando a {recipients}…",
  "broadcast.at": "{day} · {time}",
  "broadcast.backToList": "Volver a la lista",
  "broadcast.subtitle": "Lista de difusión · {recipients}",
  "broadcast.created": "Creada: {when}",
  "broadcast.infoNote": "Los mensajes a esta lista le llegan a cada persona en su propio chat contigo. Nadie ve quién más está en ella, y sus respuestas solo te llegan a ti.",
  "broadcast.lists": "Listas de difusión",
  "broadcast.newList": "Nueva lista",
  "invite.qr": "Código QR para unirse a {name}",
  "invite.scan": "Escanéalo con la cámara de un teléfono para unirte a {name}.",
  "invite.sendTitle": "Enviar la invitación a…",
  "invite.sent": "Invitación enviada a {chat}",
  "safety.subtitle": "Someone outside your contacts added you to this group", // en
  "safety.about": "About this group", // en
  "safety.addedBy": "{name} added you", // en
  "safety.notContact": "Not in your contacts", // en
  "safety.members_one": "{count} member", // en
  "safety.members_other": "{count} members", // en
  "safety.contactsIn_one": "{names} from your contacts is in it", // en
  "safety.contactsIn_other": "{count} of your contacts are in it, including {names}", // en
  "safety.noContacts": "None of your contacts are in it", // en
  "safety.made": "Made {when}", // en
  "safety.madeOn": "Made on {date}", // en
  "safety.community": "Part of the {name} community", // en
  "safety.warning": "Scammers add people to groups to share fake job offers, investment tips and links. If you don’t know who added you, leave without opening it.", // en
  "safety.exit": "Exit group", // en
  "safety.stay": "Stay", // en
  "safety.quiet": "Its messages stay hidden and it makes no sound until you choose.", // en
  "safety.left": "You left the group", // en
  "admin.tags": "Set member tags", // en
  "admin.tagsText": "Everyone: each member sets their own tag, and admins can set anyone’s. Only admins: only admins set tags.", // en
  "tags.yours": "Your member tag", // en
  "tags.addHint": "A short label beside your name here, like “Treasurer”", // en
  "tags.label": "Member tag", // en
  "tags.hint": "Everyone in the group sees it beside the name, on messages and in the member list. It’s sealed with the group’s key, as the group’s name is. Leave it empty to remove it.", // en
  "tags.forName": "{name}’s member tag", // en
  "tags.set": "Set member tag", // en
  "tags.edit": "Edit member tag", // en
  "tags.clear": "Remove member tag", // en
  "tags.saved": "Member tag saved", // en
  "tags.cleared": "Member tag removed", // en
  "tags.noKey": "This device can’t read this group’s key yet, so tags can’t be set from here.", // en
  "share.title": "Add {name}?", // en
  "share.lead": "{name} will be added to {group}.", // en
  "share.history": "Share recent messages", // en
  "share.none": "Don’t share", // en
  "share.day": "Last 24 hours", // en
  "share.week": "Last 7 days", // en
  "share.hundred": "Last 100 messages", // en
  "share.messages_one": "{count} message", // en
  "share.messages_other": "{count} messages", // en
  "share.countNone": "None", // en
  "share.note": "They’re shared from this device and sealed for {name}’s devices only: Parley’s server can’t read them. The group sees that you shared recent messages.", // en
  "share.add": "Add", // en
  "share.addShare": "Add and share", // en
  "share.done_one": "Added {name} and shared {count} recent message", // en
  "share.done_other": "Added {name} and shared {count} recent messages", // en
  "share.failed": "{name} was added, but the recent messages couldn’t be shared.", // en
};
