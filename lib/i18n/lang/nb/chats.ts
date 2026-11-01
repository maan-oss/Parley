import type { Translation } from "../../types";
import type { en } from "../../ns/chats";

export const nb: Translation<typeof en> = {
  "new.chooseContacts": "Velg kontakter",
  "new.checkContacts_one": "Sjekk {count} kontakt",
  "new.checkContacts_other": "Sjekk {count} kontakter",
  "new.noNumbers": "Ingen av kontaktene dine har et nummer.",
  "new.contactsDenied": "Parley trenger tilgang til kontaktene dine. Gi tilgang i innstillingene på telefonen.",
  "imported": "Importerte chatter",
  "new.fromContacts": "Fra telefonens kontakter",
  "new.fromContactsHint": "Sjekk numre fra kontaktene dine",
  "new.importing": "Sjekker…",
  "new.importNote": "Parley sjekker disse numrene én gang og beholder ingen av dem.",
  "new.importNone": "Ingen av disse numrene finnes på Parley.",
  title: "Chatter",
  backToChats: "Tilbake til chatter",
  archived: "Arkivert",
  locked: "Låste chatter",
  starred: "Stjernemerkede meldinger",
  newChat: "Ny chat",
  messageYourself: "Send melding til deg selv",
  messageYourselfHint: "Notater og påminnelser til deg selv",
  hideList: "Skjul chatter",
  showList: "Vis chatter",
  lockAgain: "Lås chatter igjen",
  lockedHidden: "Låste chatter er skjult igjen",
  lockedNote: "Skjult fra Chatter og søk til du åpner dem med PIN-koden din. Varsler fra dem viser ingen navn eller tekst.",
  lockedNew: "Låste chatter, nye meldinger",
  typing: "skriver",
  typingNames_one: "{names} skriver",
  typingNames_other: "{names} skriver",
  recording: "tar opp lyd",
  recordingNames_one: "{names} tar opp lyd",
  recordingNames_other: "{names} tar opp lyd",
  mentionYou: "@deg",
  mentioned: "Nevnte deg",
  unread_one: "{count} ulest",
  unread_other: "{count} uleste",
  unreadMuted_one: "{count} ulest, dempet",
  unreadMuted_other: "{count} uleste, dempet",
  selected_one: "{count} valgt",
  selected_other: "{count} valgt",
  "filter.label": "Filtrer chatter",
  "filter.all": "Alle",
  "filter.unread": "Uleste",
  "filter.groups": "Grupper",
  "filter.personal": "Personlige",
  "folders.new": "Ny mappe",
  "folders.edit": "Rediger mappe",
  "folders.name": "Mappenavn",
  "folders.chats": "Chatter i denne mappen",
  "folders.hint": "Velg hvilke chatter som vises under denne mappen i chatlisten din.",
  "folders.delete": "Slett mappe",
  "folders.deleteTitle": "Slette denne mappen?",
  "folders.deleteBody": "Chattene i den blir værende i chatlisten din. Bare mappen fjernes.",
  "folders.deleteAction": "Slett",
  "folders.noChats": "Start en chat først, og legg den deretter til i en mappe.",
  "folders.limit": "Du har nådd grensen for mapper. Slett én for å lage en ny.",
  "search.placeholder": "Søk eller start en ny chat",
  "search.locked": "Søk i låste chatter",
  "search.label": "Søk i chatter",
  "search.clear": "Tøm søket",
  "menu.newGroup": "Ny gruppe",
  "menu.newBroadcast": "Ny kringkastingsliste",
  "menu.refresh": "Oppdater",
  "menu.markAllRead": "Marker alle som lest",
  "menu.settings": "Chatinnstillinger",
  "menu.keyboard": "Tastatursnarveier",
  "shortcut.add": "Legg til snarvei",
  "shortcut.remove": "Fjern snarvei",
  "shortcut.added": "Snarvei lagt til",
  "shortcut.removed": "Snarvei fjernet",
  "shortcut.list": "Snarveier",
  "shortcut.open": "Åpne {name}",
  "row.pin": "Fest chat",
  "row.unpin": "Løsne chat",
  "row.markRead": "Marker som lest",
  "row.markUnread": "Marker som ulest",
  "row.archive": "Arkiver chat",
  "row.unarchive": "Fjern fra arkivet",
  "row.delete": "Slett chat",
  "row.options": "Alternativer for {name}",
  "swipe.pin": "Fest",
  "swipe.unpin": "Løsne",
  "swipe.archive": "Arkiver",
  "swipe.restore": "Gjenopprett",
  "empty.title": "Ingen chatter ennå",
  "empty.text": "Finn noen på Parley med navn, brukernavn eller telefonnummer for å starte en chat.",
  "empty.action": "Finn noen",
  "empty.noMatch": "Ingen chatter samsvarer med «{query}».",
  "empty.archived": "Ingen arkiverte chatter.",
  "empty.locked": "Ingen låste chatter.",
  "empty.filter": "Ingen chatter i dette filteret.",
  "desktop.title": "Parley for datamaskin",
  "desktop.hint": "Velg en chat for å starte. Bruk {keys} for å søke i alle chatter og meldinger.",
  "desktop.signedIn": "Logget inn som {name}",
  "keys.ctrl": "Ctrl",
  "keys.alt": "Alt",
  "keys.shift": "Shift",
  "keys.enter": "Enter",
  "keys.esc": "Esc",
  "keys.space": "Mellomrom",
  "new.search": "Navn, brukernavn eller telefon",
  "new.broadcastHint": "Én melding, sendt til hver person hver for seg",
  "new.contacts": "Kontaktene dine",
  "new.opening": "Åpner…",
  "new.onParley": "På Parley",
  "new.noMatch": "Ingen på Parley samsvarer med det. Sjekk stavingen, eller spør dem om brukernavnet deres.",
  "new.emptyText": "Søk etter navn, brukernavn eller telefonnummer. De må ha en konto på Parley for å chatte.",
  "group.search": "Søk etter personer",
  "group.selected": "Valgt",
  "group.hint": "Søk etter personer på Parley for å legge dem til. Du kan bare legge til personer som har en konto.",
  "group.choose": "Velg minst én person",
  "group.name": "Gruppenavn",
  "group.description": "Beskrivelse (valgfritt)",
  "group.inCommunity": "Denne gruppen vil være inne i {name}.",
  "group.members_one": "Medlemmer · {count}",
  "group.members_other": "Medlemmer · {count}",
  "group.creating": "Oppretter…",
  "group.create": "Opprett gruppe",
  "group.created": "Gruppen «{name}» er opprettet",
  "starredEmpty.title": "Ingen stjernemerkede meldinger",
  "starredEmpty.text": "Trykk og hold på en melding, og velg Stjernemerk. Den vises her.",
  starredUnstar: "Fjern stjernemerking",
  "nav.label": "Hoved",
  "nav.chats": "Chatter",
  "nav.people": "Personer",
  "nav.updates": "Oppdateringer",
  "nav.groups": "Grupper",
  "nav.calls": "Samtaler",
  "nav.settings": "Innstillinger",
  "nav.updatesNew": "{label}, nye oppdateringer",
  "nav.badgeMax": "{count}+",
  "nav.profile": "Profilen din",
  "nav.search": "Søk (Ctrl K)",
  "nav.themeLight": "Tema: lyst",
  "nav.themeDark": "Tema: mørkt",
  "nav.newChat": "Start en ny chat",
  "connection.connecting": "Kobler til…",
  "connection.waiting": "Venter på nettverk",
  "connection.back": "Tilkoblet",
  "nav.unread_one": "{label}, {count} ulest melding",
  "nav.unread_other": "{label}, {count} uleste meldinger",
  "palette.placeholder": "Søk i chatter og meldinger",
  "palette.noMessages": "Ingen meldinger ennå",
  "palette.fromYou": "Du: {text}",
  "palette.contact": "Kontakt",
  "palette.group": "Gruppe",
  "palette.messageIn": "{chat} · {sender}",
  "palette.noMatch": "Ingenting samsvarer med «{query}».",
  "palette.move": "flytt",
  "palette.open": "åpne",
  "palette.toggle": "veksle",
  "alert.locked": "Ny melding i en låst chat",
  "alert.newMessage": "Ny melding",
  "alert.mentioned": "{name} nevnte deg i {chat}",
  "alert.fromSender": "{name}: {text}",
  refreshed: "Oppdatert",
  "search.archived": "Søk i arkiverte chatter",
  "search.messages": "Meldinger",
  "swipe.mute": "Demp",
  "swipe.unmute": "Slå på lyd",
  "swipe.read": "Les",
  "swipe.unread": "Ulest",
  archivedKeep: "Disse chattene blir værende i arkivet når nye meldinger kommer.",
  archivedReturn: "En chat går tilbake til Chatter når en ny melding kommer.",
  "palette.recent": "Nylige chatter",
  resizeList: "Endre størrelsen på chatlisten",
  "empty.showAll": "Vis alle chatter",
  "feedback.title": "Rapporter en feil",
  "feedback.intro": "Fortell oss hva som gikk galt",
  "feedback.category": "Hva gjelder det?",
  "feedback.optional": "Valgfritt",
  "feedback.label": "Hva skjedde?",
  "feedback.placeholder": "For eksempel: etter at jeg arkiverte en chat, sluttet listen å scrolle.",
  "feedback.tooShort": "Skriv noen ord om hva som skjedde.",
  "feedback.limit": "Du har sendt flere rapporter den siste timen. Prøv igjen litt senere.",
  "feedback.note": "Sendes sammen med skjermen du var på og nettleseren din, aldri meldingene dine.",
  "feedback.send": "Send rapport",
  "feedback.sending": "Sender…",
  "feedback.thanksTitle": "Takk for at du sier fra",
  "feedback.thanksText": "Rapporten din er hos Parley-teamet. Vi leser alle sammen.",
  "feedback.cat.messages": "Meldinger",
  "feedback.cat.chats": "Chatliste",
  "feedback.cat.calls": "Samtaler",
  "feedback.cat.groups": "Grupper",
  "feedback.cat.looks": "Ser feil ut",
  "feedback.cat.slow": "Treg eller hengende",
  "feedback.cat.other": "Noe annet",
  "nav.feedback": "Tilbakemelding",
  "nav.themeCurrent": "Gjeldende",
  "menu.archive": "Arkiverte chatter",
  "menu.allReadDone": "Alle chatter er markert som lest",
  "menu.allReadAlready": "Du er helt oppdatert",
  "nav.theme": "Tema",
  "nav.themeLightShort": "Lyst",
  "nav.themeDarkShort": "Mørkt",
  "recordingVideo": "tar opp video",
  "recordingVideoNames_one": "{names} tar opp video",
  "recordingVideoNames_other": "{names} tar opp video",
  "new.scanQr": "Skann QR-kode",
  "new.scanQrHint": "Send en melding til noen ved å skanne koden deres",
  "contactLink.message": "Melding",
  "contactLink.opening": "Åpner…",
  "contactLink.notNow": "Ikke nå",
  "contactLink.self": "Dette er din egen QR-kode. Folk skanner den for å sende deg en melding.",
  "contactLink.signedOut": "Logg inn på Parley for å sende en melding til {name}.",
  "contactLink.invalidTitle": "Denne QR-koden er ikke gyldig lenger",
  "contactLink.invalidText": "Den kan ha blitt tilbakestilt. Be personen om den nåværende koden eller lenken.",
  "contactLink.openParley": "Åpne Parley",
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
