import type { Translation } from "../../types";
import type { en } from "../../ns/groups";

export const ca: Translation<typeof en> = {
  "invite.title": "Convidar amb un enllaç",
  "invite.subtitle": "Qualsevol persona amb l’enllaç s’hi pot unir",
  "invite.body": "Qualsevol persona amb aquest enllaç pot unir-se a {name} sense esperar a ser afegida. Restableixi l’enllaç perquè l’anterior deixi de funcionar.",
  "invite.copy": "Copiar l’enllaç",
  "invite.copied": "Enllaç copiat",
  "invite.shareText": "Uneix-te a {name} a Parley",
  "invite.reset": "Restablir l’enllaç",
  "invite.resetDone": "S’ha creat un enllaç nou. L’anterior ja no funciona.",
  "invite.message": "Segueixi aquest enllaç per unir-se al meu grup de Parley «{name}»: {url}",
  "invite.linkMessage": "Segueixi aquest enllaç per unir-se al meu grup de Parley: {url}",
  "join.invalidTitle": "Aquest enllaç d’invitació ja no és vàlid",
  "join.invalidText": "Demani a algú del grup un de nou.",
  "join.members_one": "{count} membre",
  "join.members_other": "{count} membres",
  "join.already": "Ja és en aquest grup.",
  "join.note": "S’hi unirà amb el seu nom, perquè el grup vegi que hi és.",
  "join.open": "Obrir el grup",
  "join.joining": "Unint-se…",
  "join.join": "Unir-se al grup",
  "join.request": "Sol·licitar unir-se",
  "join.requestNote": "Aquest grup aprova els membres nous. Un administrador decidirà si li permet entrar.",
  "join.requested": "Sol·licitud enviada. Un administrador la revisarà.",
  "join.requestedNote": "Podrà entrar quan un administrador l’aprovi. Pot tancar aquesta pàgina.",
  "community.title": "Comunitats",
  "community.new": "Comunitat nova",
  "community.name": "Nom de la comunitat",
  "community.about": "De què va? (opcional)",
  "community.description": "Descripció",
  "community.note": "Vostè en serà administrador. Només els administradors poden publicar al canal d’anuncis.",
  "community.create": "Crear comunitat",
  "community.ready": "{name} ja està a punt",
  "community.yours": "Les seves comunitats",
  "community.noDescription": "Sense descripció",
  "community.discover": "Descobrir",
  "community.members_one": "{count} membre",
  "community.members_other": "{count} membres",
  "community.joinButton": "Unir-se",
  "community.joined": "Ara és membre de {name}",
  "community.empty": "Encara no hi ha comunitats. Creï’n una per a un grup de grups, amb un canal d’anuncis.",
  "community.notFound": "No s’ha trobat la comunitat.",
  "community.heading": "Comunitat",
  "community.groups_one": "{count} grup",
  "community.groups_other": "{count} grups",
  "community.groupsTitle": "Grups",
  "community.announcements": "Anuncis · només publiquen els administradors",
  "community.tapToJoin_one": "{count} membre · toqui per unir-se",
  "community.tapToJoin_other": "{count} membres · toqui per unir-se",
  "community.noGroups": "Encara no hi ha grups.",
  "community.newGroup": "Grup nou en aquesta comunitat",
  "community.leaveConfirm": "Vol sortir de {name}? També sortirà dels seus grups.",
  "community.keep": "Quedar-s’hi",
  "community.leave": "Sortir",
  "community.leaveTitle": "Sortir de la comunitat",
  "community.join": "Unir-se a la comunitat",
  "admin.nameRequired": "Un grup necessita un nom.",
  "admin.editInfo": "Editar la informació del grup",
  "admin.editInfoText": "Canviar el nom, la descripció i la foto del grup.",
  "admin.send": "Enviar missatges",
  "admin.sendText": "Escriure al grup. Tothom pot continuar llegint-lo.",
  "admin.addMembers": "Afegir membres",
  "admin.addMembersText": "Afegir persones i compartir l’enllaç d’invitació del grup.",
  "admin.everyone": "Tothom",
  "admin.onlyAdmins": "Només els administradors",
  "admin.note": "Els administradors sempre poden fer tot això. Els canvis es mostren al grup per a tothom.",
  "summary.none": "Tothom pot editar la informació, enviar missatges i afegir persones",
  "summary.e": "Només els administradors poden editar la informació",
  "summary.s": "Només els administradors poden enviar missatges",
  "summary.a": "Només els administradors poden afegir persones",
  "summary.es": "Només els administradors poden editar la informació i enviar missatges",
  "summary.ea": "Només els administradors poden editar la informació i afegir persones",
  "summary.sa": "Només els administradors poden enviar missatges i afegir persones",
  "summary.esa": "Només els administradors poden editar la informació, enviar missatges i afegir persones",
  "refused.titleOne": "No s’ha pogut afegir {name}",
  "refused.titleMany_one": "No s’ha pogut afegir {count} persona",
  "refused.titleMany_other": "No s’han pogut afegir {count} persones",
  "refused.list": "Persones que no s’han pogut afegir",
  "refused.text_one": "{names} no es pot afegir per la seva configuració de privacitat.",
  "refused.text_other": "{names} no es poden afegir per la seva configuració de privacitat.",
  "refused.invite": "Pot enviar-les un enllaç privat per unir-se.",
  "refused.notNow": "Ara no",
  "refused.sending": "Enviant…",
  "refused.send": "Enviar l’enllaç d’invitació",
  "refused.sent": "Enllaç d’invitació enviat",
  "refused.sentTo_one": "Enllaç d’invitació enviat a {count} persona",
  "refused.sentTo_other": "Enllaç d’invitació enviat a {count} persones",
  "refused.ok": "OK",
  "broadcast.recipients_one": "{count} destinatari",
  "broadcast.recipients_other": "{count} destinataris",
  "broadcast.separator": ", ",
  "broadcast.namesMore": "{names} i {count} més",
  "broadcast.chosen": "Triats",
  "broadcast.remove": "Eliminar {name}",
  "broadcast.search": "Cercar als seus contactes",
  "broadcast.loading": "Carregant els seus contactes…",
  "broadcast.noMatch": "Cap contacte coincideix amb «{query}».",
  "broadcast.pickedOf": "{count} de {max} seleccionats",
  "broadcast.noContacts": "Encara no hi ha contactes",
  "broadcast.noContactsText": "Les persones amb qui xateja, comparteix un grup o truca són els seus contactes. Quan en tingui, podrà enviar-los difusions.",
  "broadcast.intro": "Cada persona rep el seu missatge al seu propi xat amb vostè. Ningú no veu qui més és a la llista, i les respostes arriben només a vostè.",
  "broadcast.listName": "Nom de la llista",
  "broadcast.recipientsHeading": "Destinataris · {count}",
  "broadcast.create": "Crear llista de difusió",
  "broadcast.editRecipients": "Editar els destinataris",
  "broadcast.countOf": "{count} de {max}",
  "broadcast.updated": "Destinataris actualitzats",
  "broadcast.deleteTitle": "Voleu eliminar «{name}»?",
  "broadcast.deleteBody": "Se suprimeixen la llista i el seu fil. Els missatges ja enviats es mantenen al xat de cada persona amb vostè.",
  "broadcast.deleteList": "Eliminar la llista",
  "broadcast.deleted": "S’ha eliminat la llista de difusió",
  "broadcast.gone": "Aquesta llista de difusió ja no hi és",
  "broadcast.goneText": "Aquesta llista de difusió ja no hi és.",
  "broadcast.kinds": "Les llistes de difusió poden enviar text, fotos i missatges de veu.",
  "broadcast.noViewOnce": "Les fotos de visualització única no es poden enviar a una llista de difusió.",
  "broadcast.info": "Informació de la llista de difusió",
  "broadcast.rename": "Canviar el nom de la llista",
  "broadcast.delete": "Eliminar la llista de difusió",
  "broadcast.label": "Llista de difusió {name}",
  "broadcast.sendingTo": "Envia missatges a {recipients}. Cada persona rep el seu missatge al seu propi xat amb vostè, i ningú no veu qui més és a la llista.",
  "broadcast.emptyTitle": "Encara no s’ha enviat res",
  "broadcast.emptyText": "Escrigui a continuació per enviar un missatge, una foto o un missatge de veu a tothom de la llista alhora.",
  "broadcast.readBy": "Llegit per",
  "broadcast.deliveredTo": "Entregat a",
  "broadcast.notDelivered": "Encara no s’ha entregat",
  "broadcast.groupCount": "{title} · {count}",
  "broadcast.sendingToList": "Enviant a {recipients}…",
  "broadcast.at": "{day} · {time}",
  "broadcast.backToList": "Tornar a la llista",
  "broadcast.subtitle": "Llista de difusió · {recipients}",
  "broadcast.created": "Creada {when}",
  "broadcast.infoNote": "Els missatges d’aquesta llista arriben a cada persona al seu propi xat amb vostè. Ningú no veu qui més hi és, i les seves respostes arriben només a vostè.",
  "broadcast.lists": "Llistes de difusió",
  "broadcast.newList": "Llista nova",
  "invite.qr": "Codi QR per unir-se a {name}",
  "invite.scan": "Escanegi amb la càmera d’un telèfon per unir-se a {name}.",
  "invite.sendTitle": "Enviar la invitació a…",
  "invite.sent": "Invitació enviada a {chat}",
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
