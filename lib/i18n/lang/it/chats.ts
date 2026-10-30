import type { Translation } from "../../types";
import type { en } from "../../ns/chats";

// The chat list: filters, search, the new chat entries, Archived, Locked chats and the way into Starred
// (chat-list.tsx, chats-frame.tsx, new-chat.tsx, starred.tsx), and the app's frame around it: the tab bar,
// the rail and the search palette (shell.tsx). The key caps under "keys.*" are what the keyboard itself shows.
// "alert.*" are the words of message alerts, in the open tab (provider.tsx) and in Web Push (lib/server/engine.ts).
// "feedback.*" is the Report a bug sheet the rail opens (FeedbackSheet in chat-controls.tsx).

export const it: Translation<typeof en> = {
  "new.chooseContacts": "Scelga i contatti",
  "new.checkContacts_one": "Verifichi {count} contatto",
  "new.checkContacts_other": "Verifichi {count} contatti",
  "new.noNumbers": "Nessuno dei Suoi contatti ha un numero.",
  "new.contactsDenied": "Parley ha bisogno dell’accesso ai Suoi contatti. Lo consenta nelle impostazioni del telefono.",
  "imported": "Chat importate",
  "new.fromContacts": "Dai contatti del telefono",
  "new.fromContactsHint": "Verifica i numeri in rubrica",
  "new.importing": "Verifica in corso…",
  "new.importNote": "Parley verifica questi numeri una sola volta e non ne conserva nessuno.",
  "new.importNone": "Nessuno di questi numeri è su Parley.",
  title: "Chat",
  backToChats: "Torna alle chat",
  archived: "Archiviate",
  locked: "Chat bloccate",
  starred: "Messaggi speciali",
  newChat: "Nuova chat",
  messageYourself: "Chat con sé stesso",
  messageYourselfHint: "Note e promemoria personali",
  hideList: "Nascondi chat",
  showList: "Mostra chat",
  lockAgain: "Blocca di nuovo le chat",
  lockedHidden: "Le chat bloccate sono di nuovo nascoste",
  lockedNote: "Nascoste da Chat e dalla ricerca finché non le apre con il PIN. Le notifiche da queste chat non mostrano nomi né testo.",
  lockedNew: "Chat bloccate, nuovi messaggi",
  typing: "sta scrivendo",
  typingNames_one: "{names} sta scrivendo",
  typingNames_other: "{names} stanno scrivendo",
  recording: "sta registrando un audio",
  recordingNames_one: "{names} sta registrando un audio",
  recordingNames_other: "{names} stanno registrando un audio",
  mentionYou: "@Lei",
  mentioned: "Ha menzionato Lei",
  unread_one: "{count} non letto",
  unread_other: "{count} non letti",
  unreadMuted_one: "{count} non letto, silenziato",
  unreadMuted_other: "{count} non letti, silenziati",
  selected_one: "{count} selezionato",
  selected_other: "{count} selezionati",
  "filter.label": "Filtra chat",
  "filter.all": "Tutte",
  "filter.unread": "Non lette",
  "filter.groups": "Gruppi",
  "filter.personal": "Personali",
  "folders.new": "Nuova cartella",
  "folders.edit": "Modifica cartella",
  "folders.name": "Nome della cartella",
  "folders.chats": "Chat in questa cartella",
  "folders.hint": "Scelga le chat da mostrare in questa cartella nell’elenco Chat.",
  "folders.delete": "Elimina cartella",
  "folders.deleteTitle": "Eliminare questa cartella?",
  "folders.deleteBody": "Le chat restano nell’elenco Chat. Viene eliminata solo la cartella.",
  "folders.deleteAction": "Elimina",
  "folders.noChats": "Avvii prima una chat, poi la aggiunga a una cartella.",
  "folders.limit": "Ha raggiunto il limite di cartelle. Ne elimini una per crearne un’altra.",
  "search.placeholder": "Cerca o avvia una nuova chat",
  "search.locked": "Cerca nelle chat bloccate",
  "search.label": "Cerca chat",
  "search.clear": "Cancella ricerca",
  "menu.newGroup": "Nuovo gruppo",
  "menu.newBroadcast": "Nuova lista broadcast",
  "menu.refresh": "Aggiorna",
  "menu.markAllRead": "Segna tutto come letto",
  "menu.settings": "Impostazioni chat",
  "menu.keyboard": "Scorciatoie da tastiera",
  "shortcut.add": "Aggiungi scorciatoia",
  "shortcut.remove": "Rimuovi scorciatoia",
  "shortcut.added": "Scorciatoia aggiunta",
  "shortcut.removed": "Scorciatoia rimossa",
  "shortcut.list": "Scorciatoie",
  "shortcut.open": "Apri {name}",
  "row.pin": "Fissa chat",
  "row.unpin": "Rimuovi chat fissata",
  "row.markRead": "Segna come letta",
  "row.markUnread": "Segna come non letta",
  "row.archive": "Archivia chat",
  "row.unarchive": "Togli dall’archivio",
  "row.delete": "Elimina chat",
  "row.options": "Opzioni per {name}",
  "swipe.pin": "Fissa",
  "swipe.unpin": "Rimuovi",
  "swipe.archive": "Archivia",
  "swipe.restore": "Ripristina",
  "empty.title": "Ancora nessuna chat",
  "empty.text": "Trovi qualcuno su Parley per nome, nome utente o numero di telefono per avviare una chat.",
  "empty.action": "Trova qualcuno",
  "empty.noMatch": "Nessuna chat corrisponde a “{query}”.",
  "empty.archived": "Nessuna chat archiviata.",
  "empty.locked": "Nessuna chat bloccata.",
  "empty.filter": "Nessuna chat in questo filtro.",
  "desktop.title": "Parley per desktop",
  "desktop.hint": "Scelga una chat per iniziare. Usi {keys} per cercare in tutte le chat e i messaggi.",
  "desktop.signedIn": "Accesso effettuato come {name}",
  "keys.ctrl": "Ctrl",
  "keys.alt": "Alt",
  "keys.shift": "Maiusc",
  "keys.enter": "Invio",
  "keys.esc": "Esc",
  "keys.space": "Spazio",
  "new.search": "Nome, nome utente o telefono",
  "new.broadcastHint": "Un solo messaggio, inviato a ciascuna persona separatamente",
  "new.contacts": "I suoi contatti",
  "new.opening": "Apertura…",
  "new.onParley": "Su Parley",
  "new.noMatch": "Nessuno su Parley corrisponde. Controlli l’ortografia oppure chieda loro il nome utente.",
  "new.emptyText": "Cerchi per nome, nome utente o numero di telefono. Per chattare, le persone devono avere un account su Parley.",
  "group.search": "Cerca persone",
  "group.selected": "Selezionati",
  "group.hint": "Cerchi persone su Parley per aggiungerle. Può aggiungere solo le persone che hanno un account.",
  "group.choose": "Scelga almeno una persona",
  "group.name": "Nome del gruppo",
  "group.description": "Descrizione (facoltativa)",
  "group.inCommunity": "Questo gruppo farà parte di {name}.",
  "group.members_one": "Membri · {count}",
  "group.members_other": "Membri · {count}",
  "group.creating": "Creazione in corso…",
  "group.create": "Crea gruppo",
  "group.created": "Gruppo “{name}” creato",
  "starredEmpty.title": "Nessun messaggio speciale",
  "starredEmpty.text": "Tenga premuto un messaggio, poi scelga Speciale. Il messaggio comparirà qui.",
  starredUnstar: "Rimuovi dagli speciali",
  "nav.label": "Principale",
  "nav.chats": "Chat",
  "nav.people": "Persone",
  "nav.updates": "Aggiornamenti",
  "nav.groups": "Gruppi",
  "nav.calls": "Chiamate",
  "nav.settings": "Impostazioni",
  "nav.updatesNew": "{label}, nuovi aggiornamenti",
  "nav.badgeMax": "{count}+",
  "nav.profile": "Il suo profilo",
  "nav.search": "Cerca (Ctrl K)",
  "nav.themeLight": "Tema: chiaro",
  "nav.themeDark": "Tema: scuro",
  "nav.newChat": "Avvia una nuova chat",
  "connection.connecting": "Connessione in corso…",
  "connection.waiting": "In attesa della rete",
  "connection.back": "Connesso",
  "nav.unread_one": "{label}, {count} messaggio non letto",
  "nav.unread_other": "{label}, {count} messaggi non letti",
  "palette.placeholder": "Cerca chat e messaggi",
  "palette.noMessages": "Ancora nessun messaggio",
  "palette.fromYou": "Lei: {text}",
  "palette.contact": "Contatto",
  "palette.group": "Gruppo",
  "palette.messageIn": "{chat} · {sender}",
  "palette.noMatch": "Nulla corrisponde a “{query}”.",
  "palette.move": "sposta",
  "palette.open": "apri",
  "palette.toggle": "attiva/disattiva",
  "alert.locked": "Nuovo messaggio in una chat bloccata",
  "alert.newMessage": "Nuovo messaggio",
  "alert.mentioned": "{name} ha menzionato Lei in {chat}",
  "alert.fromSender": "{name}: {text}",
  "refreshed": "Tutto aggiornato",
  "search.archived": "Cerca nelle chat archiviate",
  "search.messages": "Messaggi",
  "swipe.mute": "Silenzia",
  "swipe.unmute": "Riattiva",
  "swipe.read": "Letto",
  "swipe.unread": "Non letto",
  archivedKeep: "Queste chat restano archiviate quando arrivano nuovi messaggi.",
  archivedReturn: "Una chat torna in Chat quando arriva un nuovo messaggio.",
  "palette.recent": "Chat recenti",
  resizeList: "Ridimensiona l’elenco delle chat",
  "empty.showAll": "Mostra tutte le chat",
  "feedback.title": "Segnali un problema",
  "feedback.intro": "Ci dica cosa non ha funzionato",
  "feedback.category": "Di cosa si tratta?",
  "feedback.optional": "Facoltativo",
  "feedback.label": "Cosa è successo?",
  "feedback.placeholder": "Ad esempio: dopo aver archiviato una chat, l’elenco ha smesso di scorrere.",
  "feedback.tooShort": "Aggiunga qualche parola su cosa è successo.",
  "feedback.limit": "Ha inviato più segnalazioni nell’ultima ora. Riprovi tra poco.",
  "feedback.note": "Inviata con la schermata che stava usando e il browser, mai con i suoi messaggi.",
  "feedback.send": "Invia segnalazione",
  "feedback.sending": "Invio in corso…",
  "feedback.thanksTitle": "Grazie per la segnalazione",
  "feedback.thanksText": "La sua segnalazione è arrivata al team di Parley. Le leggiamo tutte.",
  "feedback.cat.messages": "Messaggi",
  "feedback.cat.chats": "Elenco chat",
  "feedback.cat.calls": "Chiamate",
  "feedback.cat.groups": "Gruppi",
  "feedback.cat.looks": "Aspetto errato",
  "feedback.cat.slow": "Lento o bloccato",
  "feedback.cat.other": "Altro",
  "nav.feedback": "Feedback",
  "nav.themeCurrent": "Attuale",
  "menu.archive": "Chat archiviate",
  "menu.allReadDone": "Tutte le chat sono state segnate come lette",
  "menu.allReadAlready": "Non c’è nulla da leggere",
  "nav.theme": "Tema",
  "nav.themeLightShort": "Chiaro",
  "nav.themeDarkShort": "Scuro",
  "recordingVideo": "sta registrando un video",
  "recordingVideoNames_one": "{names} sta registrando un video",
  "recordingVideoNames_other": "{names} stanno registrando un video",
  "new.scanQr": "Scansiona codice QR",
  "new.scanQrHint": "Scriva a qualcuno scansionando il suo codice",
  "contactLink.message": "Messaggio",
  "contactLink.opening": "Apertura…",
  "contactLink.notNow": "Non ora",
  "contactLink.self": "Questo è il Suo codice QR. Gli altri lo scansionano per scriverLe.",
  "contactLink.signedOut": "Acceda a Parley per scrivere a {name}.",
  "contactLink.invalidTitle": "Questo codice QR non è più valido",
  "contactLink.invalidText": "Potrebbe essere stato reimpostato. Chieda alla persona il suo codice o link attuale.",
  "contactLink.openParley": "Apri Parley",
  "requests.title": "Message requests", // en
  "requests.row_one": "Message requests, {count} waiting", // en
  "requests.row_other": "Message requests, {count} waiting", // en
  "requests.note": "Messages from people who aren’t in your contacts. They make no sound, and the sender won’t know you’ve read them until you accept.", // en
  "requests.search": "Search requests", // en
  "requests.empty": "No message requests", // en
  "requests.accept": "Accept", // en
  "requests.delete": "Delete", // en
  "requests.block": "Block", // en
  "requests.report": "Report", // en
  "requests.accepted": "{name} moved to Chats", // en
  "requests.deleted": "Request deleted", // en
  "requests.blocked": "{name} blocked", // en
  "requests.blockTitle": "Block {name}?", // en
  "requests.blockBody": "They won’t be able to message or call you, and this request is deleted.", // en
  "requests.panel": "Message request", // en
  "requests.notContact": "{name} isn’t in your contacts", // en
  "requests.noGroups": "No groups in common", // en
  "requests.oneGroup": "You’re both in {name}", // en
  "requests.groups_one": "{count} group in common", // en
  "requests.groups_other": "{count} groups in common", // en
  "requests.explain": "They won’t know you’ve read their messages until you accept. Replying accepts too.", // en
  "requests.scam": "Possible scam", // en
  "requests.addedBy": "Added by {name} · Tap to review", // en
  "requests.reviewGroup": "Waiting for you to review", // en
  "filter.favorites": "Favourites", // en
  "favorites.title": "Favourites", // en
  "favorites.add": "Add to Favourites", // en
  "favorites.remove": "Remove from Favourites", // en
  "favorites.added": "{name} added to Favourites", // en
  "favorites.removed": "{name} removed from Favourites", // en
  "favorites.full": "Favourites are full ({max}). Remove one first.", // en
  "favorites.edit": "Edit Favourites", // en
  "favorites.editNote": "The people and groups you pick, in your order. They show under Favourites in Chats, and the people at the top of Calls. Drag one by its handle to move it.", // en
  "favorites.none": "No favourites yet", // en
  "favorites.noneHint": "Add the people and groups you talk to most, to reach them in one tap.", // en
  "favorites.emptyText": "Add the chats you open most, and they wait here in your order.", // en
  "favorites.emptyAction": "Add favourites", // en
  "favorites.addTitle": "Add to Favourites", // en
  "favorites.addMore": "Add people or groups", // en
  "favorites.addOne": "Add {name}", // en
  "favorites.search": "Search chats", // en
  "favorites.noMatch": "No more chats to add", // en
  "favorites.count": "{shown} of {max}", // en
  "favorites.move": "Move {name}", // en
  "favorites.removeOne": "Remove {name} from Favourites", // en
  "favorites.group": "Group", // en
  "favorites.person": "Contact", // en
  "favorites.rowTitle": "Favourite", // en
  "favorites.rowHint": "Shows under Favourites in Chats", // en
  "search.groupsInCommon": "Groups in common", // en
  "search.withNames": "With {names}", // en
  "reminder.alertTitle": "Reminder", // en
  "reminder.alertBody": "You asked to be reminded about a message", // en
  "reminder.menu": "Remind me", // en
  "reminder.menuSet": "Reminder · {when}", // en
  "reminder.title": "Remind me about this message", // en
  "reminder.inHour": "In 1 hour", // en
  "reminder.tonight": "Tonight", // en
  "reminder.tomorrow": "Tomorrow morning", // en
  "reminder.custom": "Pick a day and time", // en
  "reminder.setAt": "Remind me {when}", // en
  "reminder.setFor": "Reminder set for {when}", // en
  "reminder.tomorrowAt": "Tomorrow, {time}", // en
  "reminder.dayAt": "{day}, {time}", // en
  "reminder.remove": "Remove reminder", // en
  "reminder.removed": "Reminder removed", // en
  "reminder.badTime": "Pick a time from a minute from now to a year ahead.", // en
  "reminder.note": "Only you see this reminder. What it’s about is sealed on your devices: Parley’s server keeps only when to remind you.", // en
  "reminder.body": "{name}: {text}", // en
  "reminder.bodyIn": "{name} in {chat}: {text}", // en
  "reminder.from": "A message from {name}", // en
  "reminder.fromIn": "A message from {name} in {chat}", // en
  "reminder.open": "Go to message", // en
  "reminder.dismiss": "Dismiss reminder", // en
  "reminder.gone": "This message is no longer in the chat", // en
  "reminder.set": "Reminder set", // en
  "reminder.yours": "Your message", // en
  "reminder.yoursIn": "Your message in {chat}", // en
  "update.ready": "Update ready", // en
  "update.restart": "Restart", // en
  "update.later": "Not now", // en
  "alerts.off": "Desktop alerts are off", // en
  "alerts.dismiss": "Dismiss", // en
  "select.start": "Select chats", // en
  "select.count": "{count} selected", // en
  "select.cancel": "Cancel selection", // en
  "select.bar": "Actions for the selected chats", // en
  "select.read": "Mark as read", // en
  "select.archive": "Archive", // en
  "select.favourite": "Favourite", // en
  "select.unfavourite": "Unfavourite", // en
  "select.mute": "Mute", // en
  "select.unmute": "Unmute", // en
  "select.delete": "Delete", // en
  "select.deleteTitle": "Delete the selected chats?", // en
  "select.deleteBody": "They leave your Chats list along with their messages. A group among them is left first.", // en
  "select.deleteAction": "Delete chats", // en
  "folders.addTo": "Add to folder", // en
  "folders.addToRow": "Show this chat under one of your folders", // en
  "folders.addToHint": "Tick the folders this chat should show under.", // en
  "folders.addToNone": "You don’t have any folders yet. Make one, then add this chat to it.", // en
  "folders.saved": "Folders saved", // en
  "select.marked_one": "{count} chat marked as read", // en
  "select.marked_other": "{count} chats marked as read", // en
  "select.archived_one": "{count} chat archived", // en
  "select.archived_other": "{count} chats archived", // en
  "select.deleted_one": "{count} chat deleted", // en
  "select.deleted_other": "{count} chats deleted", // en
  "select.muted_one": "{count} chat muted", // en
  "select.muted_other": "{count} chats muted", // en
  "select.unmuted_one": "{count} chat unmuted", // en
  "select.unmuted_other": "{count} chats unmuted", // en
  "select.favourited_one": "{count} chat added to favourites", // en
  "select.favourited_other": "{count} chats added to favourites", // en
  "select.unfavourited_one": "{count} chat taken out of favourites", // en
  "select.unfavourited_other": "{count} chats taken out of favourites", // en
};
