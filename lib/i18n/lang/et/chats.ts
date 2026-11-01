import type { Translation } from "../../types";
import type { en } from "../../ns/chats";

export const et: Translation<typeof en> = {
  "new.chooseContacts": "Vali kontaktid",
  "new.checkContacts_one": "Kontrolli {count} kontakt",
  "new.checkContacts_other": "Kontrolli {count} kontakti",
  "new.noNumbers": "Ühelgi teie kontaktil ei ole numbrit.",
  "new.contactsDenied": "Parley vajab juurdepääsu teie kontaktidele. Lubage see telefoni seadetes.",
  "imported": "Imporditud vestlused",
  "new.fromContacts": "Telefoni kontaktidest",
  "new.fromContactsHint": "Kontrollige oma kontaktide numbreid",
  "new.importing": "Kontrollimine…",
  "new.importNote": "Parley kontrollib neid numbreid ühe korra ja ei salvesta neist ühtegi.",
  "new.importNone": "Ükski neist numbritest ei ole Parley’is.",
  title: "Vestlused",
  backToChats: "Tagasi vestlustesse",
  archived: "Arhiveeritud",
  locked: "Lukustatud vestlused",
  starred: "Tärnitud sõnumid",
  newChat: "Uus vestlus",
  messageYourself: "Saada sõnum endale",
  messageYourselfHint: "Märkmed ja meeldetuletused endale",
  hideList: "Peida vestlused",
  showList: "Näita vestlusi",
  lockAgain: "Lukusta vestlused uuesti",
  lockedHidden: "Lukustatud vestlused on uuesti peidetud",
  lockedNote: "Need on vestluste loendist ja otsingust peidetud, kuni avate need oma PIN-koodiga. Nende teavitustes ei kuvata nimesid ega teksti.",
  lockedNew: "Lukustatud vestlused, uued sõnumid",
  typing: "kirjutab",
  typingNames_one: "{names} kirjutab",
  typingNames_other: "{names} kirjutavad",
  recording: "salvestab häält",
  recordingNames_one: "{names} salvestab häält",
  recordingNames_other: "{names} salvestavad häält",
  mentionYou: "@teie",
  mentioned: "Mainis teid",
  unread_one: "{count} lugemata",
  unread_other: "{count} lugemata",
  unreadMuted_one: "{count} lugemata, vaigistatud",
  unreadMuted_other: "{count} lugemata, vaigistatud",
  selected_one: "{count} valitud",
  selected_other: "{count} valitud",
  "filter.label": "Filtreeri vestlusi",
  "filter.all": "Kõik",
  "filter.unread": "Lugemata",
  "filter.groups": "Grupid",
  "filter.personal": "Isiklikud",
  "folders.new": "Uus kaust",
  "folders.edit": "Muuda kausta",
  "folders.name": "Kausta nimi",
  "folders.chats": "Selles kaustas olevad vestlused",
  "folders.hint": "Valige, millised vestlused kuvatakse selle kausta all teie vestluste loendis.",
  "folders.delete": "Kustuta kaust",
  "folders.deleteTitle": "Kas kustutada see kaust?",
  "folders.deleteBody": "Selle vestlused jäävad teie vestluste loendisse. Kustutatakse ainult kaust.",
  "folders.deleteAction": "Kustuta",
  "folders.noChats": "Alustage kõigepealt vestlust, seejärel lisage see kausta.",
  "folders.limit": "Olete jõudnud kaustade piirini. Uue loomiseks kustutage üks.",
  "search.placeholder": "Otsi või alusta uut vestlust",
  "search.locked": "Otsi lukustatud vestlustest",
  "search.label": "Otsi vestlusi",
  "search.clear": "Tühjenda otsing",
  "menu.newGroup": "Uus grupp",
  "menu.newBroadcast": "Uus ringkirja nimekiri",
  "menu.refresh": "Värskenda",
  "menu.markAllRead": "Märgi kõik loetuks",
  "menu.settings": "Vestluse seaded",
  "menu.keyboard": "Klaviatuuri otseteed",
  "shortcut.add": "Lisa otsetee",
  "shortcut.remove": "Eemalda otsetee",
  "shortcut.added": "Otsetee lisatud",
  "shortcut.removed": "Otsetee eemaldatud",
  "shortcut.list": "Otseteed",
  "shortcut.open": "Ava {name}",
  "row.pin": "Kinnita vestlus",
  "row.unpin": "Eemalda vestluse kinnitus",
  "row.markRead": "Märgi loetuks",
  "row.markUnread": "Märgi lugemata",
  "row.archive": "Arhiveeri vestlus",
  "row.unarchive": "Too vestlus arhiivist",
  "row.delete": "Kustuta vestlus",
  "row.options": "{name} valikud",
  "swipe.pin": "Kinnita",
  "swipe.unpin": "Eemalda kinnitus",
  "swipe.archive": "Arhiveeri",
  "swipe.restore": "Taasta",
  "empty.title": "Vestlusi pole veel",
  "empty.text": "Vestluse alustamiseks leidke Parley’is keegi nime, kasutajanime või telefoninumbri järgi.",
  "empty.action": "Leia keegi",
  "empty.noMatch": "Ükski vestlus ei vasta päringule „{query}“.",
  "empty.archived": "Arhiveeritud vestlusi pole.",
  "empty.locked": "Lukustatud vestlusi pole.",
  "empty.filter": "Selles filtris vestlusi pole.",
  "desktop.title": "Parley töölaual",
  "desktop.hint": "Alustamiseks valige vestlus. Kõigi vestluste ja sõnumite otsimiseks vajutage {keys}.",
  "desktop.signedIn": "Sisse logitud kui {name}",
  "keys.ctrl": "Ctrl",
  "keys.alt": "Alt",
  "keys.shift": "Shift",
  "keys.enter": "Enter",
  "keys.esc": "Esc",
  "keys.space": "Tühik",
  "new.search": "Nimi, kasutajanimi või telefoninumber",
  "new.broadcastHint": "Üks sõnum, mis saadetakse igale inimesele eraldi",
  "new.contacts": "Teie kontaktid",
  "new.opening": "Avamine…",
  "new.onParley": "Parley’is",
  "new.noMatch": "Parley’is pole selle järgi kedagi. Kontrollige kirjapilti või küsige tema kasutajanime.",
  "new.emptyText": "Otsige nime, kasutajanime või telefoninumbri järgi. Vestlemiseks peab neil olema Parley’is konto.",
  "group.search": "Otsi inimesi",
  "group.selected": "Valitud",
  "group.hint": "Inimeste lisamiseks otsige neid Parley’is. Saate lisada ainult neid, kellel on konto.",
  "group.choose": "Valige vähemalt üks inimene",
  "group.name": "Grupi nimi",
  "group.description": "Kirjeldus (valikuline)",
  "group.inCommunity": "See grupp kuulub kogukonda {name}.",
  "group.members_one": "Liige · {count}",
  "group.members_other": "Liikmed · {count}",
  "group.creating": "Loomine…",
  "group.create": "Loo grupp",
  "group.created": "Grupp „{name}“ on loodud",
  "starredEmpty.title": "Tärnitud sõnumeid pole",
  "starredEmpty.text": "Vajutage sõnumit ja hoidke, seejärel valige „Lisa tärn“. See ilmub siia.",
  starredUnstar: "Eemalda tärn",
  "nav.label": "Peamine",
  "nav.chats": "Vestlused",
  "nav.people": "Inimesed",
  "nav.updates": "Olekud",
  "nav.groups": "Grupid",
  "nav.calls": "Kõned",
  "nav.settings": "Seaded",
  "nav.updatesNew": "{label}, uusi olekuid",
  "nav.badgeMax": "{count}+",
  "nav.profile": "Teie profiil",
  "nav.search": "Otsi (Ctrl K)",
  "nav.themeLight": "Teema: hele",
  "nav.themeDark": "Teema: tume",
  "nav.newChat": "Alusta uut vestlust",
  "connection.connecting": "Ühendamine…",
  "connection.waiting": "Ootan võrku",
  "connection.back": "Ühendatud",
  "nav.unread_one": "{label}, {count} lugemata sõnum",
  "nav.unread_other": "{label}, {count} lugemata sõnumit",
  "palette.placeholder": "Otsi vestlusi ja sõnumeid",
  "palette.noMessages": "Sõnumeid pole veel",
  "palette.fromYou": "Teie: {text}",
  "palette.contact": "Kontakt",
  "palette.group": "Grupp",
  "palette.messageIn": "{chat} · {sender}",
  "palette.noMatch": "Miski ei vasta päringule „{query}“.",
  "palette.move": "liiguta",
  "palette.open": "ava",
  "palette.toggle": "lülita",
  "alert.locked": "Uus sõnum lukustatud vestluses",
  "alert.newMessage": "Uus sõnum",
  "alert.mentioned": "{name} mainis teid vestluses {chat}",
  "alert.fromSender": "{name}: {text}",
  "refreshed": "Kõik on ajakohane",
  "search.archived": "Otsi arhiveeritud vestlustest",
  "search.messages": "Sõnumid",
  "swipe.mute": "Vaigista",
  "swipe.unmute": "Tühista vaigistus",
  "swipe.read": "Loetud",
  "swipe.unread": "Lugemata",
  archivedKeep: "Need vestlused jäävad arhiivi ka siis, kui tulevad uued sõnumid.",
  archivedReturn: "Vestlus tuleb uue sõnumi saabudes tagasi vestluste hulka.",
  "palette.recent": "Hiljutised vestlused",
  resizeList: "Muuda vestluste loendi suurust",
  "empty.showAll": "Näita kõiki vestlusi",
  "feedback.title": "Teata veast",
  "feedback.intro": "Kirjeldage, mis läks valesti",
  "feedback.category": "Millest on jutt?",
  "feedback.optional": "Valikuline",
  "feedback.label": "Mis juhtus?",
  "feedback.placeholder": "Näiteks: pärast vestluse arhiveerimist lakkas loend kerimast.",
  "feedback.tooShort": "Lisage paar sõna, mis juhtus.",
  "feedback.limit": "Olete viimase tunni jooksul saatnud mitu teadet. Proovige natuke hiljem uuesti.",
  "feedback.note": "Saadetakse koos ekraaniga, millel olite, ja teie brauseriga, mitte kunagi teie sõnumid.",
  "feedback.send": "Saada teade",
  "feedback.sending": "Saatmine…",
  "feedback.thanksTitle": "Aitäh, et teatasite",
  "feedback.thanksText": "Teie teade on Parley meeskonnale kätte jõudnud. Loeme iga teadet.",
  "feedback.cat.messages": "Sõnumid",
  "feedback.cat.chats": "Vestluste loend",
  "feedback.cat.calls": "Kõned",
  "feedback.cat.groups": "Grupid",
  "feedback.cat.looks": "Näeb valesti välja",
  "feedback.cat.slow": "Aeglane või kinni jääv",
  "feedback.cat.other": "Midagi muud",
  "nav.feedback": "Tagasiside",
  "nav.themeCurrent": "Praegune",
  "menu.archive": "Arhiveeritud vestlused",
  "menu.allReadDone": "Kõik vestlused on loetuks märgitud",
  "menu.allReadAlready": "Teil pole lugemata vestlusi",
  "nav.theme": "Teema",
  "nav.themeLightShort": "Hele",
  "nav.themeDarkShort": "Tume",
  "recordingVideo": "salvestab videot",
  "recordingVideoNames_one": "{names} salvestab videot",
  "recordingVideoNames_other": "{names} salvestavad videot",
  "new.scanQr": "Skanni QR-kood",
  "new.scanQrHint": "Saatke kellelegi sõnum, skannides tema koodi",
  "contactLink.message": "Saada sõnum",
  "contactLink.opening": "Avamine…",
  "contactLink.notNow": "Mitte praegu",
  "contactLink.self": "See on teie enda QR-kood. Inimesed skannivad seda, et teile sõnum saata.",
  "contactLink.signedOut": "Kontaktile {name} sõnumi saatmiseks logige Parleysse sisse.",
  "contactLink.invalidTitle": "See QR-kood ei kehti enam",
  "contactLink.invalidText": "See võib olla lähtestatud. Küsige inimeselt tema praegust koodi või linki.",
  "contactLink.openParley": "Ava Parley",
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
