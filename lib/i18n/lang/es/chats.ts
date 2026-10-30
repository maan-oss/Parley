import type { Translation } from "../../types";
import type { en } from "../../ns/chats";

export const es: Translation<typeof en> = {
  "new.chooseContacts": "Elige contactos",
  "new.checkContacts_one": "Comprobar {count} contacto",
  "new.checkContacts_other": "Comprobar {count} contactos",
  "new.noNumbers": "Ninguno de tus contactos tiene número.",
  "new.contactsDenied": "Parley necesita acceso a tus contactos. Permítelo en los ajustes de tu teléfono.",
  "imported": "Chats importados",
  "new.fromContacts": "De los contactos de tu teléfono",
  "new.fromContactsHint": "Comprobar números de tus contactos",
  "new.importing": "Comprobando…",
  "new.importNote": "Parley comprueba estos números una vez y no guarda ninguno.",
  "new.importNone": "Ninguno de estos números está en Parley.",
  title: "Chats",
  backToChats: "Volver a Chats",
  archived: "Archivados",
  locked: "Chats bloqueados",
  starred: "Mensajes destacados",
  newChat: "Nuevo chat",
  messageYourself: "Mensaje para ti",
  messageYourselfHint: "Notas y recordatorios para ti",
  hideList: "Ocultar chats",
  showList: "Mostrar chats",
  lockAgain: "Volver a bloquear los chats",
  lockedHidden: "Los chats bloqueados vuelven a estar ocultos",
  lockedNote: "No aparecen en Chats ni en la búsqueda hasta que los abras con tu PIN. Sus notificaciones no muestran nombres ni texto.",
  lockedNew: "Chats bloqueados, mensajes nuevos",
  typing: "escribiendo",
  typingNames_one: "{names} está escribiendo",
  typingNames_other: "{names} están escribiendo",
  recording: "grabando audio",
  recordingNames_one: "{names} está grabando audio",
  recordingNames_other: "{names} están grabando audio",
  mentionYou: "@tú",
  mentioned: "Te mencionaron",
  unread_one: "{count} sin leer",
  unread_other: "{count} sin leer",
  unreadMuted_one: "{count} sin leer, silenciado",
  unreadMuted_other: "{count} sin leer, silenciado",
  selected_one: "{count} seleccionado",
  selected_other: "{count} seleccionados",
  "filter.label": "Filtrar chats",
  "filter.all": "Todos",
  "filter.unread": "No leídos",
  "filter.groups": "Grupos",
  "filter.personal": "Personales",
  "folders.new": "Nueva carpeta",
  "folders.edit": "Editar carpeta",
  "folders.name": "Nombre de la carpeta",
  "folders.chats": "Chats de esta carpeta",
  "folders.hint": "Elige los chats que se verán en esta carpeta dentro de tu lista de chats.",
  "folders.delete": "Eliminar carpeta",
  "folders.deleteTitle": "¿Eliminar esta carpeta?",
  "folders.deleteBody": "Sus chats seguirán en tu lista. Solo se elimina la carpeta.",
  "folders.deleteAction": "Eliminar",
  "folders.noChats": "Primero inicia un chat y luego añádelo a una carpeta.",
  "folders.limit": "Has llegado al límite de carpetas. Elimina una para crear otra.",
  "search.placeholder": "Busca o empieza un chat nuevo",
  "search.locked": "Buscar en chats bloqueados",
  "search.label": "Buscar chats",
  "search.clear": "Borrar búsqueda",
  "menu.newGroup": "Nuevo grupo",
  "menu.newBroadcast": "Nueva lista de difusión",
  "menu.refresh": "Actualizar",
  "menu.markAllRead": "Marcar todos como leídos",
  "menu.settings": "Ajustes de chats",
  "menu.keyboard": "Atajos de teclado",
  "shortcut.add": "Añadir acceso directo",
  "shortcut.remove": "Quitar acceso directo",
  "shortcut.added": "Acceso directo añadido",
  "shortcut.removed": "Acceso directo quitado",
  "shortcut.list": "Accesos directos",
  "shortcut.open": "Abrir {name}",
  "row.pin": "Fijar chat",
  "row.unpin": "Dejar de fijar chat",
  "row.markRead": "Marcar como leído",
  "row.markUnread": "Marcar como no leído",
  "row.archive": "Archivar chat",
  "row.unarchive": "Desarchivar chat",
  "row.delete": "Eliminar chat",
  "row.options": "Opciones de {name}",
  "swipe.pin": "Fijar",
  "swipe.unpin": "No fijar",
  "swipe.archive": "Archivar",
  "swipe.restore": "Restaurar",
  "empty.title": "Aún no hay chats",
  "empty.text": "Busca a alguien en Parley por su nombre, nombre de usuario o número de teléfono para empezar un chat.",
  "empty.action": "Buscar a alguien",
  "empty.noMatch": "Ningún chat coincide con «{query}».",
  "empty.archived": "No hay chats archivados.",
  "empty.locked": "No hay chats bloqueados.",
  "empty.filter": "No hay chats con este filtro.",
  "desktop.title": "Parley para escritorio",
  "desktop.hint": "Elige un chat para empezar. Usa {keys} para buscar en todos los chats y mensajes.",
  "desktop.signedIn": "Sesión iniciada como {name}",
  "keys.ctrl": "Ctrl",
  "keys.alt": "Alt",
  "keys.shift": "Mayús",
  "keys.enter": "Intro",
  "keys.esc": "Esc",
  "keys.space": "Espacio",
  "new.search": "Nombre, usuario o teléfono",
  "new.broadcastHint": "Un mensaje que le llega a cada persona por separado",
  "new.contacts": "Tus contactos",
  "new.opening": "Abriendo…",
  "new.onParley": "En Parley",
  "new.noMatch": "Nadie en Parley coincide con eso. Revisa cómo está escrito o pídele su nombre de usuario.",
  "new.emptyText": "Busca por nombre, nombre de usuario o número de teléfono. La otra persona necesita una cuenta en Parley para chatear.",
  "group.search": "Buscar personas",
  "group.selected": "Seleccionados",
  "group.hint": "Busca personas en Parley para añadirlas. Solo puedes añadir a quienes tienen una cuenta.",
  "group.choose": "Elige al menos a una persona",
  "group.name": "Nombre del grupo",
  "group.description": "Descripción (opcional)",
  "group.inCommunity": "Este grupo estará dentro de {name}.",
  "group.members_one": "Miembros · {count}",
  "group.members_other": "Miembros · {count}",
  "group.creating": "Creando…",
  "group.create": "Crear grupo",
  "group.created": "Grupo «{name}» creado",
  "starredEmpty.title": "No hay mensajes destacados",
  "starredEmpty.text": "Mantén pulsado un mensaje y elige «Destacar». Aparecerá aquí.",
  starredUnstar: "Quitar de destacados",
  "nav.label": "Navegación principal",
  "nav.chats": "Chats",
  "nav.people": "Personas",
  "nav.updates": "Novedades",
  "nav.groups": "Grupos",
  "nav.calls": "Llamadas",
  "nav.settings": "Ajustes",
  "nav.updatesNew": "{label}, hay novedades",
  "nav.badgeMax": "{count}+",
  "nav.profile": "Tu perfil",
  "nav.search": "Buscar (Ctrl K)",
  "nav.themeLight": "Tema: claro",
  "nav.themeDark": "Tema: oscuro",
  "nav.newChat": "Empezar un chat nuevo",
  "connection.connecting": "Conectando…",
  "connection.waiting": "Esperando la red",
  "connection.back": "Conectado",
  "nav.unread_one": "{label}, {count} mensaje sin leer",
  "nav.unread_other": "{label}, {count} mensajes sin leer",
  "palette.placeholder": "Buscar chats y mensajes",
  "palette.noMessages": "Aún no hay mensajes",
  "palette.fromYou": "Tú: {text}",
  "palette.contact": "Contacto",
  "palette.group": "Grupo",
  "palette.messageIn": "{chat} · {sender}",
  "palette.noMatch": "Nada coincide con «{query}».",
  "palette.move": "moverse",
  "palette.open": "abrir",
  "palette.toggle": "mostrar u ocultar",
  "alert.locked": "Mensaje nuevo en un chat bloqueado",
  "alert.newMessage": "Mensaje nuevo",
  "alert.mentioned": "{name} te mencionó en {chat}",
  "alert.fromSender": "{name}: {text}",
  "refreshed": "Todo al día",
  "search.archived": "Buscar en chats archivados",
  "search.messages": "Mensajes",
  "swipe.mute": "Silenciar",
  "swipe.unmute": "Activar",
  "swipe.read": "Leído",
  "swipe.unread": "No leído",
  archivedKeep: "Estos chats siguen archivados aunque lleguen mensajes nuevos.",
  archivedReturn: "Un chat vuelve a Chats cuando llega un mensaje nuevo.",
  "palette.recent": "Chats recientes",
  resizeList: "Cambiar el ancho de la lista de chats",
  "empty.showAll": "Ver todos los chats",
  "feedback.title": "Informar de un error",
  "feedback.intro": "Cuéntanos qué salió mal",
  "feedback.category": "¿De qué se trata?",
  "feedback.optional": "Opcional",
  "feedback.label": "¿Qué pasó?",
  "feedback.placeholder": "Por ejemplo: después de archivar un chat, la lista dejó de desplazarse.",
  "feedback.tooShort": "Añade unas palabras sobre lo que pasó.",
  "feedback.limit": "Has enviado varios informes en la última hora. Vuelve a intentarlo un poco más tarde.",
  "feedback.note": "Se envía con la pantalla en la que estabas y tu navegador, nunca con tus mensajes.",
  "feedback.send": "Enviar informe",
  "feedback.sending": "Enviando…",
  "feedback.thanksTitle": "Gracias por contárnoslo",
  "feedback.thanksText": "Tu informe ya está con el equipo de Parley. Leemos todos.",
  "feedback.cat.messages": "Mensajes",
  "feedback.cat.chats": "Lista de chats",
  "feedback.cat.calls": "Llamadas",
  "feedback.cat.groups": "Grupos",
  "feedback.cat.looks": "Se ve mal",
  "feedback.cat.slow": "Lento o bloqueado",
  "feedback.cat.other": "Otra cosa",
  "nav.feedback": "Opinión",
  "nav.themeCurrent": "Actual",
  "menu.archive": "Chats archivados",
  "menu.allReadDone": "Todos los chats se marcaron como leídos",
  "menu.allReadAlready": "No tienes nada pendiente",
  "nav.theme": "Tema",
  "nav.themeLightShort": "Claro",
  "nav.themeDarkShort": "Oscuro",
  "recordingVideo": "grabando video",
  "recordingVideoNames_one": "{names} está grabando video",
  "recordingVideoNames_other": "{names} están grabando video",
  "new.scanQr": "Escanear código QR",
  "new.scanQrHint": "Envía un mensaje a alguien escaneando su código",
  "contactLink.message": "Enviar mensaje",
  "contactLink.opening": "Abriendo…",
  "contactLink.notNow": "Ahora no",
  "contactLink.self": "Este es tu propio código QR. Otras personas lo escanean para enviarte mensajes.",
  "contactLink.signedOut": "Inicia sesión en Parley para enviarle un mensaje a {name}.",
  "contactLink.invalidTitle": "Este código QR ya no es válido",
  "contactLink.invalidText": "Es posible que se haya restablecido. Pídele a la persona su código o enlace actual.",
  "contactLink.openParley": "Abrir Parley",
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
