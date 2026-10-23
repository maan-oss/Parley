import type { Translation } from "../../types";
import type { en } from "../../ns/groups";

// Group admin and broadcast lists: permissions, admins, adding people, invite links, communities (group-admin.tsx, broadcast.tsx, invite.tsx, join.tsx, communities.tsx).
// Invite links ("invite.*", invite.tsx), the join page ("join.*", join.tsx), communities ("community.*",
// communities.tsx), group admin tools ("admin.*", the permissions summary "summary.*" and the people a group
// couldn't take, "refused.*", group-admin.tsx) and broadcast lists ("broadcast.*", broadcast.tsx).

export const it: Translation<typeof en> = {
  "invite.title": "Invita tramite link",
  "invite.subtitle": "Chiunque abbia il link può entrare",
  "invite.body": "Chiunque abbia questo link può entrare in {name} senza essere aggiunto. Reimposti il link per impedire che quello vecchio funzioni ancora.",
  "invite.copy": "Copia link",
  "invite.copied": "Link copiato",
  "invite.shareText": "Invito a {name} su Parley",
  "invite.reset": "Reimposta link",
  "invite.resetDone": "Nuovo link creato. Quello vecchio non funziona più.",
  "invite.message": "Per entrare nel mio gruppo Parley “{name}”, apra questo link: {url}",
  "invite.linkMessage": "Per entrare nel mio gruppo Parley, apra questo link: {url}",
  "join.invalidTitle": "Questo link di invito non è più valido",
  "join.invalidText": "Chieda a qualcuno del gruppo di inviarne uno nuovo.",
  "join.members_one": "{count} membro",
  "join.members_other": "{count} membri",
  "join.already": "È già in questo gruppo.",
  "join.note": "Entrerà con il suo nome, così il gruppo sa che è presente.",
  "join.open": "Apri gruppo",
  "join.joining": "Ingresso in corso…",
  "join.join": "Entra nel gruppo",
  "join.request": "Richiedi di entrare",
  "join.requestNote": "Questo gruppo approva i nuovi membri. Un amministratore deciderà se farla entrare.",
  "join.requested": "Richiesta inviata. Un amministratore la esaminerà.",
  "join.requestedNote": "Potrà entrare quando un amministratore la approverà. Può chiudere questa pagina.",
  "community.title": "Comunità",
  "community.new": "Nuova comunità",
  "community.name": "Nome della comunità",
  "community.about": "Di cosa si tratta? (facoltativo)",
  "community.description": "Descrizione",
  "community.note": "Lei ne diventa amministratore. Solo gli amministratori possono pubblicare nel canale degli annunci.",
  "community.create": "Crea comunità",
  "community.ready": "{name} è pronta",
  "community.yours": "Le sue comunità",
  "community.noDescription": "Nessuna descrizione",
  "community.discover": "Scopri",
  "community.members_one": "{count} membro",
  "community.members_other": "{count} membri",
  "community.joinButton": "Entra",
  "community.joined": "Ora fa parte di {name}",
  "community.empty": "Ancora nessuna comunità. Ne crei una per un insieme di gruppi, con un canale degli annunci.",
  "community.notFound": "Comunità non trovata.",
  "community.heading": "Comunità",
  "community.groups_one": "{count} gruppo",
  "community.groups_other": "{count} gruppi",
  "community.groupsTitle": "Gruppi",
  "community.announcements": "Annunci · pubblicano solo gli amministratori",
  "community.tapToJoin_one": "{count} membro · tocchi per entrare",
  "community.tapToJoin_other": "{count} membri · tocchi per entrare",
  "community.noGroups": "Ancora nessun gruppo.",
  "community.newGroup": "Nuovo gruppo in questa comunità",
  "community.leaveConfirm": "Uscire da {name}? Uscirà anche dai suoi gruppi.",
  "community.keep": "Resta",
  "community.leave": "Esci",
  "community.leaveTitle": "Esci dalla comunità",
  "community.join": "Entra nella comunità",
  "admin.nameRequired": "Un gruppo deve avere un nome.",
  "admin.editInfo": "Modifica informazioni del gruppo",
  "admin.editInfoText": "Cambia il nome, la descrizione e la foto del gruppo.",
  "admin.send": "Invia messaggi",
  "admin.sendText": "Scrivere nel gruppo. Tutti possono comunque leggere.",
  "admin.addMembers": "Aggiungi membri",
  "admin.addMembersText": "Aggiungere persone e condividere il link di invito del gruppo.",
  "admin.everyone": "Tutti",
  "admin.onlyAdmins": "Solo amministratori",
  "admin.note": "Gli amministratori possono sempre fare tutto questo. Le modifiche sono visibili a tutti nel gruppo.",
  "summary.none": "Tutti possono modificare le info, inviare messaggi e aggiungere persone",
  "summary.e": "Solo gli amministratori possono modificare le info",
  "summary.s": "Solo gli amministratori possono inviare messaggi",
  "summary.a": "Solo gli amministratori possono aggiungere persone",
  "summary.es": "Solo gli amministratori possono modificare le info e inviare messaggi",
  "summary.ea": "Solo gli amministratori possono modificare le info e aggiungere persone",
  "summary.sa": "Solo gli amministratori possono inviare messaggi e aggiungere persone",
  "summary.esa": "Solo gli amministratori possono modificare le info, inviare messaggi e aggiungere persone",
  "refused.titleOne": "Impossibile aggiungere {name}",
  "refused.titleMany_one": "Impossibile aggiungere {count} persona",
  "refused.titleMany_other": "Impossibile aggiungere {count} persone",
  "refused.list": "Persone che non è stato possibile aggiungere",
  "refused.text_one": "Non è possibile aggiungere {names} per via delle impostazioni di privacy.",
  "refused.text_other": "Non è possibile aggiungere {names} per via delle impostazioni di privacy.",
  "refused.invite": "Può inviare loro un link privato per entrare.",
  "refused.notNow": "Non ora",
  "refused.sending": "Invio in corso…",
  "refused.send": "Invia link di invito",
  "refused.sent": "Link di invito inviato",
  "refused.sentTo_one": "Link di invito inviato a {count} persona",
  "refused.sentTo_other": "Link di invito inviato a {count} persone",
  "refused.ok": "OK",
  "broadcast.recipients_one": "{count} destinatario",
  "broadcast.recipients_other": "{count} destinatari",
  "broadcast.separator": ", ",
  "broadcast.namesMore": "{names} e altri {count}",
  "broadcast.chosen": "Scelti",
  "broadcast.remove": "Rimuovi {name}",
  "broadcast.search": "Cerca tra i contatti",
  "broadcast.loading": "Caricamento dei contatti…",
  "broadcast.noMatch": "Nessun contatto corrisponde a “{query}”.",
  "broadcast.pickedOf": "{count} su {max} selezionati",
  "broadcast.noContacts": "Ancora nessun contatto",
  "broadcast.noContactsText": "Sono suoi contatti le persone con cui chatta, con cui condivide un gruppo o che chiama. Quando ne avrà, potrà inviare messaggi a tutti loro.",
  "broadcast.intro": "Ogni persona riceve il messaggio nella propria chat con Lei. Nessuno vede chi altro è nella lista, e le risposte tornano solo a Lei.",
  "broadcast.listName": "Nome della lista",
  "broadcast.recipientsHeading": "Destinatari · {count}",
  "broadcast.create": "Crea lista broadcast",
  "broadcast.editRecipients": "Modifica destinatari",
  "broadcast.countOf": "{count} su {max}",
  "broadcast.updated": "Destinatari aggiornati",
  "broadcast.deleteTitle": "Eliminare “{name}”?",
  "broadcast.deleteBody": "La lista e la sua conversazione vengono eliminate. I messaggi già inviati restano nella chat di ciascuno con Lei.",
  "broadcast.deleteList": "Elimina lista",
  "broadcast.deleted": "Lista broadcast eliminata",
  "broadcast.gone": "Questa lista broadcast non c’è più",
  "broadcast.goneText": "Questa lista broadcast non c’è più.",
  "broadcast.kinds": "Le liste broadcast possono inviare testo, foto e messaggi vocali.",
  "broadcast.noViewOnce": "Le foto a visualizzazione singola non possono essere inviate a una lista broadcast.",
  "broadcast.info": "Informazioni sulla lista broadcast",
  "broadcast.rename": "Rinomina lista",
  "broadcast.delete": "Elimina lista broadcast",
  "broadcast.label": "Lista broadcast {name}",
  "broadcast.sendingTo": "Sta inviando a {recipients}. Ciascuno riceve il messaggio nella propria chat con Lei, e nessuno vede chi altro è nella lista.",
  "broadcast.emptyTitle": "Ancora nulla di inviato",
  "broadcast.emptyText": "Scriva qui sotto per inviare un messaggio, una foto o un messaggio vocale a tutti i destinatari della lista in una sola volta.",
  "broadcast.readBy": "Letto da",
  "broadcast.deliveredTo": "Consegnato a",
  "broadcast.notDelivered": "Non ancora consegnato",
  "broadcast.groupCount": "{title} · {count}",
  "broadcast.sendingToList": "Invio a {recipients}…",
  "broadcast.at": "{day} · {time}",
  "broadcast.backToList": "Torna alla lista",
  "broadcast.subtitle": "Lista broadcast · {recipients}",
  "broadcast.created": "Creata {when}",
  "broadcast.infoNote": "I messaggi inviati a questa lista arrivano a ciascuna persona nella propria chat con Lei. Nessuno vede chi altro è nella lista, e le risposte arrivano solo a Lei.",
  "broadcast.lists": "Liste broadcast",
  "broadcast.newList": "Nuova lista",
  "invite.qr": "Codice QR per entrare in {name}",
  "invite.scan": "Inquadri con la fotocamera del telefono per entrare in {name}.",
  "invite.sendTitle": "Invia l’invito a…",
  "invite.sent": "Invito inviato a {chat}",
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
