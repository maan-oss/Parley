import type { Translation } from "../../types";
import type { en } from "../../ns/chats";

export const de: Translation<typeof en> = {
  "new.chooseContacts": "Kontakte auswählen",
  "new.checkContacts_one": "{count} Kontakt prüfen",
  "new.checkContacts_other": "{count} Kontakte prüfen",
  "new.noNumbers": "Keiner Ihrer Kontakte hat eine Nummer.",
  "new.contactsDenied": "Parley benötigt Zugriff auf Ihre Kontakte. Erlauben Sie den Zugriff in den Einstellungen Ihres Telefons.",
  "imported": "Importierte Chats",
  "new.fromContacts": "Aus Ihren Telefonkontakten",
  "new.fromContactsHint": "Nummern aus Ihren Kontakten prüfen",
  "new.importing": "Wird geprüft…",
  "new.importNote": "Parley prüft diese Nummern einmal und speichert keine davon.",
  "new.importNone": "Keine dieser Nummern ist bei Parley.",
  title: "Chats",
  backToChats: "Zurück zu den Chats",
  archived: "Archiviert",
  locked: "Gesperrte Chats",
  starred: "Markierte Nachrichten",
  newChat: "Neuer Chat",
  messageYourself: "Nachricht an mich selbst",
  messageYourselfHint: "Notizen und Erinnerungen für sich selbst",
  hideList: "Chats ausblenden",
  showList: "Chats einblenden",
  lockAgain: "Chats wieder sperren",
  lockedHidden: "Gesperrte Chats sind wieder ausgeblendet",
  lockedNote: "Sie sind in den Chats und in der Suche ausgeblendet, bis Sie sie mit Ihrer PIN öffnen. Benachrichtigungen von ihnen zeigen weder Namen noch Text.",
  lockedNew: "Gesperrte Chats, neue Nachrichten",
  typing: "schreibt",
  typingNames_one: "{names} schreibt",
  typingNames_other: "{names} schreiben",
  recording: "nimmt Audio auf",
  recordingNames_one: "{names} nimmt Audio auf",
  recordingNames_other: "{names} nehmen Audio auf",
  mentionYou: "@Sie",
  mentioned: "Hat Sie erwähnt",
  unread_one: "{count} ungelesen",
  unread_other: "{count} ungelesen",
  unreadMuted_one: "{count} ungelesen, stummgeschaltet",
  unreadMuted_other: "{count} ungelesen, stummgeschaltet",
  selected_one: "{count} ausgewählt",
  selected_other: "{count} ausgewählt",
  "filter.label": "Chats filtern",
  "filter.all": "Alle",
  "filter.unread": "Ungelesen",
  "filter.groups": "Gruppen",
  "filter.personal": "Persönlich",
  "folders.new": "Neuer Ordner",
  "folders.edit": "Ordner bearbeiten",
  "folders.name": "Ordnername",
  "folders.chats": "Chats in diesem Ordner",
  "folders.hint": "Wählen Sie die Chats aus, die in Ihrer Chat-Liste unter diesem Ordner erscheinen.",
  "folders.delete": "Ordner löschen",
  "folders.deleteTitle": "Diesen Ordner löschen?",
  "folders.deleteBody": "Die Chats bleiben in Ihrer Chat-Liste. Nur der Ordner wird entfernt.",
  "folders.deleteAction": "Löschen",
  "folders.noChats": "Starten Sie zuerst einen Chat und fügen Sie ihn dann einem Ordner hinzu.",
  "folders.limit": "Sie haben die Obergrenze für Ordner erreicht. Löschen Sie einen, um einen neuen anzulegen.",
  "search.placeholder": "Suchen oder neuen Chat starten",
  "search.locked": "Gesperrte Chats durchsuchen",
  "search.label": "Chats durchsuchen",
  "search.clear": "Suche leeren",
  "menu.newGroup": "Neue Gruppe",
  "menu.newBroadcast": "Neue Rundsendeliste",
  "menu.refresh": "Aktualisieren",
  "menu.markAllRead": "Alle als gelesen markieren",
  "menu.settings": "Chat-Einstellungen",
  "menu.keyboard": "Tastenkürzel",
  "shortcut.add": "Tastenkürzel hinzufügen",
  "shortcut.remove": "Tastenkürzel entfernen",
  "shortcut.added": "Tastenkürzel hinzugefügt",
  "shortcut.removed": "Tastenkürzel entfernt",
  "shortcut.list": "Tastenkürzel",
  "shortcut.open": "{name} öffnen",
  "row.pin": "Chat anheften",
  "row.unpin": "Anheften aufheben",
  "row.markRead": "Als gelesen markieren",
  "row.markUnread": "Als ungelesen markieren",
  "row.archive": "Chat archivieren",
  "row.unarchive": "Aus dem Archiv holen",
  "row.delete": "Chat löschen",
  "row.options": "Optionen für {name}",
  "swipe.pin": "Anheften",
  "swipe.unpin": "Lösen",
  "swipe.archive": "Archivieren",
  "swipe.restore": "Wiederherstellen",
  "empty.title": "Noch keine Chats",
  "empty.text": "Finden Sie jemanden bei Parley über Name, Benutzername oder Telefonnummer, um einen Chat zu starten.",
  "empty.action": "Jemanden finden",
  "empty.noMatch": "Keine Chats passen zu „{query}“.",
  "empty.archived": "Keine archivierten Chats.",
  "empty.locked": "Keine gesperrten Chats.",
  "empty.filter": "Keine Chats in diesem Filter.",
  "desktop.title": "Parley für den Computer",
  "desktop.hint": "Wählen Sie einen Chat aus. Mit {keys} durchsuchen Sie alle Chats und Nachrichten.",
  "desktop.signedIn": "Angemeldet als {name}",
  "keys.ctrl": "Strg",
  "keys.alt": "Alt",
  "keys.shift": "Umschalt",
  "keys.enter": "Eingabe",
  "keys.esc": "Esc",
  "keys.space": "Leertaste",
  "new.search": "Name, Benutzername oder Telefonnummer",
  "new.broadcastHint": "Eine Nachricht, die jeder Person einzeln gesendet wird",
  "new.contacts": "Ihre Kontakte",
  "new.opening": "Wird geöffnet…",
  "new.onParley": "Bei Parley",
  "new.noMatch": "Niemand bei Parley passt dazu. Prüfen Sie die Schreibweise oder fragen Sie nach dem Benutzernamen.",
  "new.emptyText": "Suchen Sie nach Name, Benutzername oder Telefonnummer. Die Person braucht ein Konto bei Parley, um zu chatten.",
  "group.search": "Personen suchen",
  "group.selected": "Ausgewählt",
  "group.hint": "Suchen Sie nach Personen bei Parley, um sie hinzuzufügen. Sie können nur Personen mit einem Konto hinzufügen.",
  "group.choose": "Wählen Sie mindestens eine Person aus",
  "group.name": "Gruppenname",
  "group.description": "Beschreibung (optional)",
  "group.inCommunity": "Diese Gruppe gehört zu {name}.",
  "group.members_one": "Mitglied · {count}",
  "group.members_other": "Mitglieder · {count}",
  "group.creating": "Wird erstellt…",
  "group.create": "Gruppe erstellen",
  "group.created": "Gruppe „{name}“ erstellt",
  "starredEmpty.title": "Keine markierten Nachrichten",
  "starredEmpty.text": "Halten Sie eine Nachricht gedrückt und wählen Sie dann Markieren. Sie erscheint dann hier.",
  starredUnstar: "Markierung entfernen",
  "nav.label": "Hauptnavigation",
  "nav.chats": "Chats",
  "nav.people": "Personen",
  "nav.updates": "Status",
  "nav.groups": "Gruppen",
  "nav.calls": "Anrufe",
  "nav.settings": "Einstellungen",
  "nav.updatesNew": "{label}, neue Status-Updates",
  "nav.badgeMax": "{count}+",
  "nav.profile": "Ihr Profil",
  "nav.search": "Suchen (Strg K)",
  "nav.themeLight": "Design: hell",
  "nav.themeDark": "Design: dunkel",
  "nav.newChat": "Neuen Chat starten",
  "connection.connecting": "Verbindung wird hergestellt…",
  "connection.waiting": "Warten auf Netzwerk",
  "connection.back": "Verbunden",
  "nav.unread_one": "{label}, {count} ungelesene Nachricht",
  "nav.unread_other": "{label}, {count} ungelesene Nachrichten",
  "palette.placeholder": "Chats und Nachrichten durchsuchen",
  "palette.noMessages": "Noch keine Nachrichten",
  "palette.fromYou": "Sie: {text}",
  "palette.contact": "Kontakt",
  "palette.group": "Gruppe",
  "palette.messageIn": "{chat} · {sender}",
  "palette.noMatch": "Nichts passt zu „{query}“.",
  "palette.move": "navigieren",
  "palette.open": "öffnen",
  "palette.toggle": "umschalten",
  "alert.locked": "Neue Nachricht in einem gesperrten Chat",
  "alert.newMessage": "Neue Nachricht",
  "alert.mentioned": "{name} hat Sie in {chat} erwähnt",
  "alert.fromSender": "{name}: {text}",
  "refreshed": "Auf dem neuesten Stand",
  "search.archived": "Archivierte Chats durchsuchen",
  "search.messages": "Nachrichten",
  "swipe.mute": "Stummschalten",
  "swipe.unmute": "Stummschaltung aufheben",
  "swipe.read": "Gelesen",
  "swipe.unread": "Ungelesen",
  archivedKeep: "Diese Chats bleiben archiviert, wenn neue Nachrichten eingehen.",
  archivedReturn: "Ein Chat kehrt zu den Chats zurück, sobald eine neue Nachricht eingeht.",
  "palette.recent": "Zuletzt verwendete Chats",
  resizeList: "Größe der Chat-Liste ändern",
  "empty.showAll": "Alle Chats anzeigen",
  "feedback.title": "Fehler melden",
  "feedback.intro": "Sagen Sie uns, was schiefgelaufen ist",
  "feedback.category": "Worum geht es?",
  "feedback.optional": "Optional",
  "feedback.label": "Was ist passiert?",
  "feedback.placeholder": "Zum Beispiel: Nachdem ich einen Chat archiviert habe, lässt sich die Liste nicht mehr scrollen.",
  "feedback.tooShort": "Schreiben Sie ein paar Worte dazu, was passiert ist.",
  "feedback.limit": "Sie haben in der letzten Stunde mehrere Meldungen gesendet. Versuchen Sie es etwas später noch einmal.",
  "feedback.note": "Wird zusammen mit dem Bildschirm, auf dem Sie waren, und Ihrem Browser gesendet, aber nie mit Ihren Nachrichten.",
  "feedback.send": "Meldung senden",
  "feedback.sending": "Wird gesendet…",
  "feedback.thanksTitle": "Danke für Ihre Rückmeldung",
  "feedback.thanksText": "Ihre Meldung ist beim Parley-Team angekommen. Wir lesen jede einzelne.",
  "feedback.cat.messages": "Nachrichten",
  "feedback.cat.chats": "Chat-Liste",
  "feedback.cat.calls": "Anrufe",
  "feedback.cat.groups": "Gruppen",
  "feedback.cat.looks": "Sieht falsch aus",
  "feedback.cat.slow": "Langsam oder hängt",
  "feedback.cat.other": "Etwas anderes",
  "nav.feedback": "Feedback",
  "nav.themeCurrent": "Aktuell",
  "menu.archive": "Archivierte Chats",
  "menu.allReadDone": "Alle Chats als gelesen markiert",
  "menu.allReadAlready": "Sie sind auf dem neuesten Stand",
  "nav.theme": "Design",
  "nav.themeLightShort": "Hell",
  "nav.themeDarkShort": "Dunkel",
  "recordingVideo": "nimmt Video auf",
  "recordingVideoNames_one": "{names} nimmt Video auf",
  "recordingVideoNames_other": "{names} nehmen Video auf",
  "new.scanQr": "QR-Code scannen",
  "new.scanQrHint": "Schreiben Sie jemandem, indem Sie den Code der Person scannen",
  "contactLink.message": "Nachricht",
  "contactLink.opening": "Wird geöffnet…",
  "contactLink.notNow": "Nicht jetzt",
  "contactLink.self": "Das ist Ihr eigener QR-Code. Andere scannen ihn, um Ihnen zu schreiben.",
  "contactLink.signedOut": "Melden Sie sich bei Parley an, um {name} zu schreiben.",
  "contactLink.invalidTitle": "Dieser QR-Code ist nicht mehr gültig",
  "contactLink.invalidText": "Er wurde möglicherweise zurückgesetzt. Bitten Sie die Person um ihren aktuellen Code oder Link.",
  "contactLink.openParley": "Parley öffnen",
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
