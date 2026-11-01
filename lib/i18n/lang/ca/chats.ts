import type { Translation } from "../../types";
import type { en } from "../../ns/chats";

export const ca: Translation<typeof en> = {
  "new.chooseContacts": "Triï els contactes",
  "new.checkContacts_one": "Comprovi {count} contacte",
  "new.checkContacts_other": "Comprovi {count} contactes",
  "new.noNumbers": "Cap dels seus contactes no té número.",
  "new.contactsDenied": "Parley necessita accés als seus contactes. Permeti’n l’accés a la configuració del telèfon.",
  "imported": "Xats importats",
  "new.fromContacts": "Dels contactes del telèfon",
  "new.fromContactsHint": "Comprovi els números dels seus contactes",
  "new.importing": "Comprovant…",
  "new.importNote": "Parley comprova aquests números una sola vegada i no en guarda cap.",
  "new.importNone": "Cap d’aquests números és a Parley.",
  title: "Xats",
  backToChats: "Tornar als xats",
  archived: "Arxivats",
  locked: "Xats bloquejats",
  starred: "Missatges destacats",
  newChat: "Xat nou",
  messageYourself: "Xat amb un mateix",
  messageYourselfHint: "Notes i recordatoris per a un mateix",
  hideList: "Amagar els xats",
  showList: "Mostrar els xats",
  lockAgain: "Tornar a bloquejar els xats",
  lockedHidden: "Els xats bloquejats tornen a estar amagats",
  lockedNote: "Amagats de Xats i de la cerca fins que els obri amb el seu PIN. Els avisos d’aquests xats no mostren noms ni text.",
  lockedNew: "Xats bloquejats, missatges nous",
  typing: "escrivint",
  typingNames_one: "{names} està escrivint",
  typingNames_other: "{names} estan escrivint",
  recording: "gravant un àudio",
  recordingNames_one: "{names} està gravant un àudio",
  recordingNames_other: "{names} estan gravant un àudio",
  mentionYou: "@vostè",
  mentioned: "L’han esmentat",
  unread_one: "{count} sense llegir",
  unread_other: "{count} sense llegir",
  unreadMuted_one: "{count} sense llegir, silenciat",
  unreadMuted_other: "{count} sense llegir, silenciats",
  selected_one: "{count} seleccionat",
  selected_other: "{count} seleccionats",
  "filter.label": "Filtrar xats",
  "filter.all": "Tots",
  "filter.unread": "Sense llegir",
  "filter.groups": "Grups",
  "filter.personal": "Personals",
  "folders.new": "Carpeta nova",
  "folders.edit": "Editar la carpeta",
  "folders.name": "Nom de la carpeta",
  "folders.chats": "Xats en aquesta carpeta",
  "folders.hint": "Triï els xats que es mostren en aquesta carpeta a la seva llista de xats.",
  "folders.delete": "Eliminar la carpeta",
  "folders.deleteTitle": "Vol eliminar aquesta carpeta?",
  "folders.deleteBody": "Els seus xats es mantenen a la llista de xats. Només se suprimeix la carpeta.",
  "folders.deleteAction": "Eliminar",
  "folders.noChats": "Comenci primer un xat i després afegeixi’l a una carpeta.",
  "folders.limit": "Ha arribat al límit de carpetes. Elimini’n una per crear-ne una altra.",
  "search.placeholder": "Cerca o inicia un xat nou",
  "search.locked": "Cercar en els xats bloquejats",
  "search.label": "Cercar xats",
  "search.clear": "Esborrar la cerca",
  "menu.newGroup": "Grup nou",
  "menu.newBroadcast": "Llista de difusió nova",
  "menu.refresh": "Actualitzar",
  "menu.markAllRead": "Marcar tot com a llegit",
  "menu.settings": "Configuració dels xats",
  "menu.keyboard": "Dreceres de teclat",
  "shortcut.add": "Afegir una drecera",
  "shortcut.remove": "Eliminar la drecera",
  "shortcut.added": "Drecera afegida",
  "shortcut.removed": "Drecera eliminada",
  "shortcut.list": "Dreceres",
  "shortcut.open": "Obrir {name}",
  "row.pin": "Fixar el xat",
  "row.unpin": "Desfixar el xat",
  "row.markRead": "Marcar com a llegit",
  "row.markUnread": "Marcar com a no llegit",
  "row.archive": "Arxivar el xat",
  "row.unarchive": "Desarxivar el xat",
  "row.delete": "Eliminar el xat",
  "row.options": "Opcions de {name}",
  "swipe.pin": "Fixar",
  "swipe.unpin": "Desfixar",
  "swipe.archive": "Arxivar",
  "swipe.restore": "Restaurar",
  "empty.title": "Encara no hi ha xats",
  "empty.text": "Cerqui algú a Parley pel nom, el nom d’usuari o el número de telèfon per començar un xat.",
  "empty.action": "Cercar algú",
  "empty.noMatch": "Cap xat coincideix amb «{query}».",
  "empty.archived": "No hi ha xats arxivats.",
  "empty.locked": "No hi ha xats bloquejats.",
  "empty.filter": "No hi ha xats en aquest filtre.",
  "desktop.title": "Parley per a escriptori",
  "desktop.hint": "Triï un xat per començar. Utilitzi {keys} per cercar en tots els xats i missatges.",
  "desktop.signedIn": "Sessió iniciada com a {name}",
  "keys.ctrl": "Ctrl",
  "keys.alt": "Alt",
  "keys.shift": "Maj",
  "keys.enter": "Intro",
  "keys.esc": "Esc",
  "keys.space": "Espai",
  "new.search": "Nom, nom d’usuari o telèfon",
  "new.broadcastHint": "Un sol missatge, enviat a cadascú per separat",
  "new.contacts": "Els seus contactes",
  "new.opening": "Obrint…",
  "new.onParley": "A Parley",
  "new.noMatch": "Ningú a Parley coincideix amb això. Comprovi l’ortografia o demani’ls el seu nom d’usuari.",
  "new.emptyText": "Cerqui pel nom, el nom d’usuari o el número de telèfon. Han de tenir un compte a Parley per xatejar.",
  "group.search": "Cercar persones",
  "group.selected": "Seleccionats",
  "group.hint": "Cerqui persones a Parley per afegir-les. Només pot afegir persones que tinguin un compte.",
  "group.choose": "Triï almenys una persona",
  "group.name": "Nom del grup",
  "group.description": "Descripció (opcional)",
  "group.inCommunity": "Aquest grup serà dins de {name}.",
  "group.members_one": "Membres · {count}",
  "group.members_other": "Membres · {count}",
  "group.creating": "Creant…",
  "group.create": "Crear grup",
  "group.created": "S’ha creat el grup «{name}»",
  "starredEmpty.title": "No hi ha missatges destacats",
  "starredEmpty.text": "Mantingui premut un missatge i després triï Destacar. Apareixerà aquí.",
  starredUnstar: "Desmarcar com a destacat",
  "nav.label": "Principal",
  "nav.chats": "Xats",
  "nav.people": "Persones",
  "nav.updates": "Actualitzacions",
  "nav.groups": "Grups",
  "nav.calls": "Trucades",
  "nav.settings": "Configuració",
  "nav.updatesNew": "{label}, actualitzacions noves",
  "nav.badgeMax": "{count}+",
  "nav.profile": "El seu perfil",
  "nav.search": "Cerca (Ctrl K)",
  "nav.themeLight": "Tema: clar",
  "nav.themeDark": "Tema: fosc",
  "nav.newChat": "Iniciar un xat nou",
  "connection.connecting": "Connectant…",
  "connection.waiting": "Esperant la xarxa",
  "connection.back": "Connectat",
  "nav.unread_one": "{label}, {count} missatge sense llegir",
  "nav.unread_other": "{label}, {count} missatges sense llegir",
  "palette.placeholder": "Cercar xats i missatges",
  "palette.noMessages": "Encara no hi ha missatges",
  "palette.fromYou": "Vostè: {text}",
  "palette.contact": "Contacte",
  "palette.group": "Grup",
  "palette.messageIn": "{chat} · {sender}",
  "palette.noMatch": "Res no coincideix amb «{query}».",
  "palette.move": "moure",
  "palette.open": "obrir",
  "palette.toggle": "canviar",
  "alert.locked": "Missatge nou en un xat bloquejat",
  "alert.newMessage": "Missatge nou",
  "alert.mentioned": "{name} l’ha esmentat a {chat}",
  "alert.fromSender": "{name}: {text}",
  "refreshed": "Al dia",
  "search.archived": "Cercar en els xats arxivats",
  "search.messages": "Missatges",
  "swipe.mute": "Silenciar",
  "swipe.unmute": "Deixar de silenciar",
  "swipe.read": "Llegit",
  "swipe.unread": "No llegit",
  archivedKeep: "Aquests xats es mantenen arxivats quan arriben missatges nous.",
  archivedReturn: "Un xat torna a Xats quan arriba un missatge nou.",
  "palette.recent": "Xats recents",
  resizeList: "Canviar la mida de la llista de xats",
  "empty.showAll": "Mostrar tots els xats",
  "feedback.title": "Informar d’un error",
  "feedback.intro": "Digui’ns què ha anat malament",
  "feedback.category": "De què es tracta?",
  "feedback.optional": "Opcional",
  "feedback.label": "Què ha passat?",
  "feedback.placeholder": "Per exemple: després d’arxivar un xat, la llista ha deixat de desplaçar-se.",
  "feedback.tooShort": "Escrigui unes quantes paraules sobre el que ha passat.",
  "feedback.limit": "Ha enviat diversos informes durant l’última hora. Torni-ho a provar una mica més tard.",
  "feedback.note": "S’envia amb la pantalla on era i amb el seu navegador, mai amb els seus missatges.",
  "feedback.send": "Enviar l’informe",
  "feedback.sending": "Enviant…",
  "feedback.thanksTitle": "Gràcies per avisar-nos",
  "feedback.thanksText": "El seu informe ja és a l’equip de Parley. El llegim tot.",
  "feedback.cat.messages": "Missatges",
  "feedback.cat.chats": "Llista de xats",
  "feedback.cat.calls": "Trucades",
  "feedback.cat.groups": "Grups",
  "feedback.cat.looks": "Es veu malament",
  "feedback.cat.slow": "Lent o bloquejat",
  "feedback.cat.other": "Una altra cosa",
  "nav.feedback": "Comentaris",
  "nav.themeCurrent": "Actual",
  "menu.archive": "Xats arxivats",
  "menu.allReadDone": "Tots els xats s’han marcat com a llegits",
  "menu.allReadAlready": "Ja està tot al dia",
  "nav.theme": "Tema",
  "nav.themeLightShort": "Clar",
  "nav.themeDarkShort": "Fosc",
  "recordingVideo": "gravant un vídeo",
  "recordingVideoNames_one": "{names} està gravant un vídeo",
  "recordingVideoNames_other": "{names} estan gravant un vídeo",
  "new.scanQr": "Escaneja un codi QR",
  "new.scanQrHint": "Enviï un missatge a algú escanejant el seu codi",
  "contactLink.message": "Missatge",
  "contactLink.opening": "Obrint…",
  "contactLink.notNow": "Ara no",
  "contactLink.self": "Aquest és el seu codi QR. La gent l’escaneja per enviar-li missatges.",
  "contactLink.signedOut": "Iniciï sessió a Parley per enviar un missatge a {name}.",
  "contactLink.invalidTitle": "Aquest codi QR ja no és vàlid",
  "contactLink.invalidText": "Pot ser que s’hagi restablert. Demani a la persona el seu codi o enllaç actual.",
  "contactLink.openParley": "Obre Parley",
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
  "favorites.rowHint": "Shown in Favourites", // en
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
  "folders.addToRow": "Pick a folder for this chat", // en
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
  "alert.reacted": "Reacted to your message", // en
};
