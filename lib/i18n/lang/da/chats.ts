import type { Translation } from "../../types";
import type { en } from "../../ns/chats";

export const da: Translation<typeof en> = {
  "new.chooseContacts": "Vælg kontakter",
  "new.checkContacts_one": "Tjek {count} kontakt",
  "new.checkContacts_other": "Tjek {count} kontakter",
  "new.noNumbers": "Ingen af dine kontakter har et nummer.",
  "new.contactsDenied": "Parley har brug for adgang til dine kontakter. Tillad det i telefonens indstillinger.",
  "imported": "Importerede chats",
  "new.fromContacts": "Fra dine telefonkontakter",
  "new.fromContactsHint": "Tjek numre fra dine kontakter",
  "new.importing": "Tjekker…",
  "new.importNote": "Parley tjekker disse numre én gang og gemmer ingen af dem.",
  "new.importNone": "Ingen af disse numre findes på Parley.",
  title: "Chats",
  backToChats: "Tilbage til chats",
  archived: "Arkiveret",
  locked: "Låste chats",
  starred: "Stjernemarkerede beskeder",
  newChat: "Ny chat",
  messageYourself: "Skriv til dig selv",
  messageYourselfHint: "Noter og påmindelser til dig selv",
  hideList: "Skjul chats",
  showList: "Vis chats",
  lockAgain: "Lås chats igen",
  lockedHidden: "Låste chats er skjult igen",
  lockedNote: "Skjult fra Chats og søgning, indtil du åbner dem med din PIN-kode. Notifikationer fra dem viser ingen navne eller tekst.",
  lockedNew: "Låste chats, nye beskeder",
  typing: "skriver",
  typingNames_one: "{names} skriver",
  typingNames_other: "{names} skriver",
  recording: "optager lyd",
  recordingNames_one: "{names} optager lyd",
  recordingNames_other: "{names} optager lyd",
  mentionYou: "@dig",
  mentioned: "Nævnte dig",
  unread_one: "{count} ulæst",
  unread_other: "{count} ulæste",
  unreadMuted_one: "{count} ulæst, lyden er slået fra",
  unreadMuted_other: "{count} ulæste, lyden er slået fra",
  selected_one: "{count} valgt",
  selected_other: "{count} valgte",
  "filter.label": "Filtrér chats",
  "filter.all": "Alle",
  "filter.unread": "Ulæste",
  "filter.groups": "Grupper",
  "filter.personal": "Personlige",
  "folders.new": "Ny mappe",
  "folders.edit": "Redigér mappe",
  "folders.name": "Mappens navn",
  "folders.chats": "Chats i denne mappe",
  "folders.hint": "Vælg de chats, der vises under denne mappe på din chatliste.",
  "folders.delete": "Slet mappe",
  "folders.deleteTitle": "Slet denne mappe?",
  "folders.deleteBody": "Dens chats bliver på din chatliste. Kun mappen fjernes.",
  "folders.deleteAction": "Slet",
  "folders.noChats": "Start en chat først, og føj den derefter til en mappe.",
  "folders.limit": "Du har nået grænsen for mapper. Slet en for at oprette en ny.",
  "search.placeholder": "Søg eller start en ny chat",
  "search.locked": "Søg i låste chats",
  "search.label": "Søg i chats",
  "search.clear": "Ryd søgning",
  "menu.newGroup": "Ny gruppe",
  "menu.newBroadcast": "Ny udsendelsesliste",
  "menu.refresh": "Opdatér",
  "menu.markAllRead": "Markér alle som læst",
  "menu.settings": "Chatindstillinger",
  "menu.keyboard": "Tastaturgenveje",
  "shortcut.add": "Tilføj genvej",
  "shortcut.remove": "Fjern genvej",
  "shortcut.added": "Genvej tilføjet",
  "shortcut.removed": "Genvej fjernet",
  "shortcut.list": "Genveje",
  "shortcut.open": "Åbn {name}",
  "row.pin": "Fastgør chat",
  "row.unpin": "Frigør chat",
  "row.markRead": "Markér som læst",
  "row.markUnread": "Markér som ulæst",
  "row.archive": "Arkivér chat",
  "row.unarchive": "Fjern fra arkiv",
  "row.delete": "Slet chat",
  "row.options": "Valg for {name}",
  "swipe.pin": "Fastgør",
  "swipe.unpin": "Frigør",
  "swipe.archive": "Arkivér",
  "swipe.restore": "Gendan",
  "empty.title": "Ingen chats endnu",
  "empty.text": "Find nogen på Parley ved navn, brugernavn eller telefonnummer for at starte en chat.",
  "empty.action": "Find nogen",
  "empty.noMatch": "Ingen chats matcher „{query}“.",
  "empty.archived": "Ingen arkiverede chats.",
  "empty.locked": "Ingen låste chats.",
  "empty.filter": "Ingen chats i dette filter.",
  "desktop.title": "Parley til desktop",
  "desktop.hint": "Vælg en chat for at begynde. Brug {keys} til at søge i alle chats og beskeder.",
  "desktop.signedIn": "Logget ind som {name}",
  "keys.ctrl": "Ctrl",
  "keys.alt": "Alt",
  "keys.shift": "Shift",
  "keys.enter": "Enter",
  "keys.esc": "Esc",
  "keys.space": "Mellemrum",
  "new.search": "Navn, brugernavn eller telefonnummer",
  "new.broadcastHint": "Én besked, sendt til hver person for sig",
  "new.contacts": "Dine kontakter",
  "new.opening": "Åbner…",
  "new.onParley": "På Parley",
  "new.noMatch": "Ingen på Parley matcher det. Tjek stavningen, eller bed dem om deres brugernavn.",
  "new.emptyText": "Søg efter navn, brugernavn eller telefonnummer. De skal have en konto på Parley for at chatte.",
  "group.search": "Søg efter personer",
  "group.selected": "Valgt",
  "group.hint": "Søg efter personer på Parley for at tilføje dem. Du kan kun tilføje personer, der har en konto.",
  "group.choose": "Vælg mindst én person",
  "group.name": "Gruppenavn",
  "group.description": "Beskrivelse (valgfri)",
  "group.inCommunity": "Denne gruppe bliver en del af {name}.",
  "group.members_one": "Medlemmer · {count}",
  "group.members_other": "Medlemmer · {count}",
  "group.creating": "Opretter…",
  "group.create": "Opret gruppe",
  "group.created": "Gruppen „{name}“ er oprettet",
  "starredEmpty.title": "Ingen stjernemarkerede beskeder",
  "starredEmpty.text": "Tryk og hold på en besked, og vælg derefter Stjernemarkér. Den vises her.",
  starredUnstar: "Fjern stjernemarkering",
  "nav.label": "Hoved",
  "nav.chats": "Chats",
  "nav.people": "Personer",
  "nav.updates": "Opdateringer",
  "nav.groups": "Grupper",
  "nav.calls": "Opkald",
  "nav.settings": "Indstillinger",
  "nav.updatesNew": "{label}, nye opdateringer",
  "nav.badgeMax": "{count}+",
  "nav.profile": "Din profil",
  "nav.search": "Søg (Ctrl K)",
  "nav.themeLight": "Tema: lys",
  "nav.themeDark": "Tema: mørk",
  "nav.newChat": "Start en ny chat",
  "connection.connecting": "Opretter forbindelse…",
  "connection.waiting": "Venter på netværk",
  "connection.back": "Forbundet",
  "nav.unread_one": "{label}, {count} ulæst besked",
  "nav.unread_other": "{label}, {count} ulæste beskeder",
  "palette.placeholder": "Søg i chats og beskeder",
  "palette.noMessages": "Ingen beskeder endnu",
  "palette.fromYou": "Dig: {text}",
  "palette.contact": "Kontakt",
  "palette.group": "Gruppe",
  "palette.messageIn": "{chat} · {sender}",
  "palette.noMatch": "Intet matcher „{query}“.",
  "palette.move": "flyt",
  "palette.open": "åbn",
  "palette.toggle": "skift",
  "alert.locked": "Ny besked i en låst chat",
  "alert.newMessage": "Ny besked",
  "alert.mentioned": "{name} nævnte dig i {chat}",
  "alert.fromSender": "{name}: {text}",
  "refreshed": "Opdateret",
  "search.archived": "Søg i arkiverede chats",
  "search.messages": "Beskeder",
  "swipe.mute": "Slå lyd fra",
  "swipe.unmute": "Slå lyd til",
  "swipe.read": "Læst",
  "swipe.unread": "Ulæst",
  archivedKeep: "Disse chats bliver i arkivet, når nye beskeder kommer.",
  archivedReturn: "En chat går tilbage til Chats, når en ny besked kommer.",
  "palette.recent": "Seneste chats",
  resizeList: "Ændr størrelse på chatlisten",
  "empty.showAll": "Vis alle chats",
  "feedback.title": "Rapportér en fejl",
  "feedback.intro": "Fortæl os, hvad der gik galt",
  "feedback.category": "Hvad drejer det sig om?",
  "feedback.optional": "Valgfrit",
  "feedback.label": "Hvad skete der?",
  "feedback.placeholder": "For eksempel: Efter jeg arkiverede en chat, holdt listen op med at scrolle.",
  "feedback.tooShort": "Skriv et par ord om, hvad der skete.",
  "feedback.limit": "Du har sendt flere rapporter i løbet af den sidste time. Prøv igen om lidt.",
  "feedback.note": "Sendes sammen med den skærm, du var på, og din browser, aldrig dine beskeder.",
  "feedback.send": "Send rapport",
  "feedback.sending": "Sender…",
  "feedback.thanksTitle": "Tak, fordi du fortæller os det",
  "feedback.thanksText": "Din rapport er sendt til Parley-teamet. Vi læser hver eneste en.",
  "feedback.cat.messages": "Beskeder",
  "feedback.cat.chats": "Chatliste",
  "feedback.cat.calls": "Opkald",
  "feedback.cat.groups": "Grupper",
  "feedback.cat.looks": "Ser forkert ud",
  "feedback.cat.slow": "Langsom eller hænger fast",
  "feedback.cat.other": "Noget andet",
  "nav.feedback": "Feedback",
  "nav.themeCurrent": "Aktuel",
  "menu.archive": "Arkiverede chats",
  "menu.allReadDone": "Alle chats er markeret som læst",
  "menu.allReadAlready": "Du er helt ajour",
  "nav.theme": "Tema",
  "nav.themeLightShort": "Lys",
  "nav.themeDarkShort": "Mørk",
  "recordingVideo": "optager video",
  "recordingVideoNames_one": "{names} optager video",
  "recordingVideoNames_other": "{names} optager video",
  "new.scanQr": "Scan QR-kode",
  "new.scanQrHint": "Skriv til nogen ved at scanne deres kode",
  "contactLink.message": "Skriv",
  "contactLink.opening": "Åbner…",
  "contactLink.notNow": "Ikke nu",
  "contactLink.self": "Det er din egen QR-kode. Folk scanner den for at skrive til dig.",
  "contactLink.signedOut": "Log ind på Parley for at skrive til {name}.",
  "contactLink.invalidTitle": "Denne QR-kode er ikke længere gyldig",
  "contactLink.invalidText": "Den er måske blevet nulstillet. Bed personen om deres nuværende kode eller link.",
  "contactLink.openParley": "Åbn Parley",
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
