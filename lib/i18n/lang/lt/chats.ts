import type { Translation } from "../../types";
import type { en } from "../../ns/chats";

export const lt: Translation<typeof en> = {
  "new.chooseContacts": "Pasirinkite kontaktus",
  "new.checkContacts_one": "Patikrinti {count} kontaktą",
  "new.checkContacts_few": "Patikrinti {count} kontaktus",
  "new.checkContacts_other": "Patikrinti {count} kontaktų",
  "new.noNumbers": "Nė vienas iš jūsų kontaktų neturi numerio.",
  "new.contactsDenied": "Parley reikia prieigos prie jūsų kontaktų. Leiskite ją telefono nustatymuose.",
  "imported": "Importuoti pokalbiai",
  "new.fromContacts": "Iš jūsų telefono kontaktų",
  "new.fromContactsHint": "Patikrinti kontaktų numerius",
  "new.importing": "Tikrinama…",
  "new.importNote": "Parley patikrina šiuos numerius vieną kartą ir nė vieno iš jų neišsaugo.",
  "new.importNone": "Nė vienas iš šių numerių nėra Parley.",
  title: "Pokalbiai",
  backToChats: "Atgal į pokalbius",
  archived: "Archyvas",
  locked: "Užrakinti pokalbiai",
  starred: "Pažymėtos žinutės",
  newChat: "Naujas pokalbis",
  messageYourself: "Rašyti sau",
  messageYourselfHint: "Užrašai ir priminimai sau",
  hideList: "Slėpti pokalbius",
  showList: "Rodyti pokalbius",
  lockAgain: "Vėl užrakinti pokalbius",
  lockedHidden: "Užrakinti pokalbiai vėl paslėpti",
  lockedNote: "Paslėpti nuo pokalbių sąrašo ir paieškos, kol juos neatversite savo PIN kodu. Pranešimuose apie juos nerodomi nei vardai, nei tekstas.",
  lockedNew: "Užrakinti pokalbiai, nauji pranešimai",
  typing: "rašo",
  typingNames_one: "{names} rašo",
  typingNames_other: "{names} rašo",
  recording: "įrašo garso žinutę",
  recordingNames_one: "{names} įrašo garso žinutę",
  recordingNames_other: "{names} įrašo garso žinutę",
  mentionYou: "@jūs",
  mentioned: "Paminėjo jus",
  unread_one: "{count} neperskaitytas",
  unread_few: "{count} neperskaityti",
  unread_other: "{count} neperskaitytų",
  unreadMuted_one: "{count} neperskaitytas, pokalbis nutildytas",
  unreadMuted_few: "{count} neperskaityti, pokalbis nutildytas",
  unreadMuted_other: "{count} neperskaitytų, pokalbis nutildytas",
  selected_one: "{count} pasirinktas",
  selected_few: "{count} pasirinkti",
  selected_other: "{count} pasirinktų",
  "filter.label": "Filtruoti pokalbius",
  "filter.all": "Visi",
  "filter.unread": "Neperskaityti",
  "filter.groups": "Grupės",
  "filter.personal": "Asmeniniai",
  "folders.new": "Naujas aplankas",
  "folders.edit": "Redaguoti aplanką",
  "folders.name": "Aplanko pavadinimas",
  "folders.chats": "Šiame aplanke esantys pokalbiai",
  "folders.hint": "Pasirinkite pokalbius, kurie bus rodomi po šiuo aplanku jūsų pokalbių sąraše.",
  "folders.delete": "Ištrinti aplanką",
  "folders.deleteTitle": "Ištrinti šį aplanką?",
  "folders.deleteBody": "Jo pokalbiai lieka jūsų pokalbių sąraše. Pašalinamas tik aplankas.",
  "folders.deleteAction": "Ištrinti",
  "folders.noChats": "Pirmiausia pradėkite pokalbį, tada jį įtraukite į aplanką.",
  "folders.limit": "Pasiekėte aplankų ribą. Ištrinkite vieną, kad galėtumėte sukurti kitą.",
  "search.placeholder": "Ieškoti arba pradėti naują pokalbį",
  "search.locked": "Ieškoti užrakintuose pokalbiuose",
  "search.label": "Ieškoti pokalbiuose",
  "search.clear": "Išvalyti paiešką",
  "menu.newGroup": "Nauja grupė",
  "menu.newBroadcast": "Naujas transliacijų sąrašas",
  "menu.refresh": "Atnaujinti",
  "menu.markAllRead": "Pažymėti visus kaip perskaitytus",
  "menu.settings": "Pokalbių nustatymai",
  "menu.keyboard": "Spartieji klavišai",
  "shortcut.add": "Pridėti sparčiuosius klavišus",
  "shortcut.remove": "Pašalinti sparčiuosius klavišus",
  "shortcut.added": "Sparčiasis klavišas pridėtas",
  "shortcut.removed": "Sparčiasis klavišas pašalintas",
  "shortcut.list": "Spartieji klavišai",
  "shortcut.open": "Atverti {name}",
  "row.pin": "Prisegti pokalbį",
  "row.unpin": "Atsegti pokalbį",
  "row.markRead": "Pažymėti kaip perskaitytą",
  "row.markUnread": "Pažymėti kaip neperskaitytą",
  "row.archive": "Archyvuoti pokalbį",
  "row.unarchive": "Išimti pokalbį iš archyvo",
  "row.delete": "Ištrinti pokalbį",
  "row.options": "Parinktys: {name}",
  "swipe.pin": "Prisegti",
  "swipe.unpin": "Atsegti",
  "swipe.archive": "Archyvuoti",
  "swipe.restore": "Atkurti",
  "empty.title": "Pokalbių dar nėra",
  "empty.text": "Raskite ką nors Parley pagal vardą, naudotojo vardą ar telefono numerį ir pradėkite pokalbį.",
  "empty.action": "Raskite ką nors",
  "empty.noMatch": "Nė vienas pokalbis neatitinka „{query}“.",
  "empty.archived": "Archyvuotų pokalbių nėra.",
  "empty.locked": "Užrakintų pokalbių nėra.",
  "empty.filter": "Šiame filtre pokalbių nėra.",
  "desktop.title": "Parley kompiuteriui",
  "desktop.hint": "Pasirinkite pokalbį, kad pradėtumėte. Spauskite {keys}, kad ieškotumėte visuose pokalbiuose ir žinutėse.",
  "desktop.signedIn": "Prisijungta kaip {name}",
  "keys.ctrl": "Ctrl",
  "keys.alt": "Alt",
  "keys.shift": "Shift",
  "keys.enter": "Enter",
  "keys.esc": "Esc",
  "keys.space": "Tarpas",
  "new.search": "Vardas, naudotojo vardas ar telefono numeris",
  "new.broadcastHint": "Viena žinutė, kiekvienam išsiunčiama atskirai",
  "new.contacts": "Jūsų kontaktai",
  "new.opening": "Atveriama…",
  "new.onParley": "Parley naudotojai",
  "new.noMatch": "Nė vienas Parley naudotojas neatitinka paieškos. Patikrinkite rašybą arba paprašykite jo naudotojo vardo.",
  "new.emptyText": "Ieškokite pagal vardą, naudotojo vardą ar telefono numerį. Kad galėtų bendrauti, jiems reikia Parley paskyros.",
  "group.search": "Ieškoti žmonių",
  "group.selected": "Pasirinkti",
  "group.hint": "Ieškokite žmonių Parley, kad juos pridėtumėte. Galite pridėti tik tuos, kurie turi paskyrą.",
  "group.choose": "Pasirinkite bent vieną žmogų",
  "group.name": "Grupės pavadinimas",
  "group.description": "Aprašymas (neprivaloma)",
  "group.inCommunity": "Ši grupė bus bendruomenėje {name}.",
  "group.members_one": "Nariai · {count}",
  "group.members_few": "Nariai · {count}",
  "group.members_other": "Nariai · {count}",
  "group.creating": "Kuriama…",
  "group.create": "Sukurti grupę",
  "group.created": "Grupė „{name}“ sukurta",
  "starredEmpty.title": "Pažymėtų žinučių nėra",
  "starredEmpty.text": "Palaikykite žinutę, tada pasirinkite Pažymėti. Ji bus rodoma čia.",
  starredUnstar: "Nebepažymėti žinutės",
  "nav.label": "Pagrindinis",
  "nav.chats": "Pokalbiai",
  "nav.people": "Žmonės",
  "nav.updates": "Naujienos",
  "nav.groups": "Grupės",
  "nav.calls": "Skambučiai",
  "nav.settings": "Nustatymai",
  "nav.updatesNew": "{label}, naujos naujienos",
  "nav.badgeMax": "{count}+",
  "nav.profile": "Jūsų profilis",
  "nav.search": "Ieškoti (Ctrl K)",
  "nav.themeLight": "Tema: šviesi",
  "nav.themeDark": "Tema: tamsi",
  "nav.newChat": "Pradėti naują pokalbį",
  "connection.connecting": "Jungiamasi…",
  "connection.waiting": "Laukiama tinklo ryšio",
  "connection.back": "Prisijungta",
  "nav.unread_one": "{label}, {count} neperskaityta žinutė",
  "nav.unread_few": "{label}, {count} neperskaitytos žinutės",
  "nav.unread_other": "{label}, {count} neperskaitytų žinučių",
  "palette.placeholder": "Ieškoti pokalbiuose ir žinutėse",
  "palette.noMessages": "Žinučių dar nėra",
  "palette.fromYou": "Jūs: {text}",
  "palette.contact": "Kontaktas",
  "palette.group": "Grupė",
  "palette.messageIn": "{chat} · {sender}",
  "palette.noMatch": "Nieko neatitinka „{query}“.",
  "palette.move": "perkelti",
  "palette.open": "atverti",
  "palette.toggle": "perjungti",
  "alert.locked": "Nauja žinutė užrakintame pokalbyje",
  "alert.newMessage": "Nauja žinutė",
  "alert.mentioned": "{name} paminėjo jus pokalbyje {chat}",
  "alert.fromSender": "{name}: {text}",
  "refreshed": "Atnaujinta",
  "search.archived": "Ieškoti archyvuotuose pokalbiuose",
  "search.messages": "Žinutės",
  "swipe.mute": "Nutildyti",
  "swipe.unmute": "Įjungti garsą",
  "swipe.read": "Perskaityta",
  "swipe.unread": "Neperskaityta",
  archivedKeep: "Šie pokalbiai lieka archyvuoti, kai gaunamos naujos žinutės.",
  archivedReturn: "Pokalbis grįžta į pokalbių sąrašą, kai gaunama nauja žinutė.",
  "palette.recent": "Neseniai atverti pokalbiai",
  resizeList: "Keisti pokalbių sąrašo dydį",
  "empty.showAll": "Rodyti visus pokalbius",
  "feedback.title": "Pranešti apie klaidą",
  "feedback.intro": "Papasakokite, kas nepavyko",
  "feedback.category": "Apie ką tai?",
  "feedback.optional": "Neprivaloma",
  "feedback.label": "Kas nutiko?",
  "feedback.placeholder": "Pavyzdžiui: po to, kai archyvavau pokalbį, sąrašas nebeslinko.",
  "feedback.tooShort": "Parašykite keletą žodžių apie tai, kas nutiko.",
  "feedback.limit": "Per paskutinę valandą išsiuntėte kelis pranešimus. Bandykite dar kartą šiek tiek vėliau.",
  "feedback.note": "Siunčiama kartu su ekranu, kuriame buvote, ir jūsų naršykle, niekada ne jūsų žinutėmis.",
  "feedback.send": "Siųsti pranešimą",
  "feedback.sending": "Siunčiama…",
  "feedback.thanksTitle": "Dėkojame, kad pranešėte",
  "feedback.thanksText": "Jūsų pranešimas pasiekė Parley komandą. Perskaitome kiekvieną.",
  "feedback.cat.messages": "Žinutės",
  "feedback.cat.chats": "Pokalbių sąrašas",
  "feedback.cat.calls": "Skambučiai",
  "feedback.cat.groups": "Grupės",
  "feedback.cat.looks": "Atrodo netinkamai",
  "feedback.cat.slow": "Lėta arba užstringa",
  "feedback.cat.other": "Kita",
  "nav.feedback": "Atsiliepimai",
  "nav.themeCurrent": "Dabartinė",
  "menu.archive": "Archyvuoti pokalbiai",
  "menu.allReadDone": "Visi pokalbiai pažymėti kaip perskaityti",
  "menu.allReadAlready": "Viskas perskaityta",
  "nav.theme": "Tema",
  "nav.themeLightShort": "Šviesi",
  "nav.themeDarkShort": "Tamsi",
  "recordingVideo": "įrašo vaizdo žinutę",
  "recordingVideoNames_one": "{names} įrašo vaizdo žinutę",
  "recordingVideoNames_other": "{names} įrašo vaizdo žinutę",
  "new.scanQr": "Nuskaityti QR kodą",
  "new.scanQrHint": "Parašykite kam nors nuskaitę jo kodą",
  "contactLink.message": "Žinutė",
  "contactLink.opening": "Atveriama…",
  "contactLink.notNow": "Ne dabar",
  "contactLink.self": "Tai jūsų QR kodas. Kiti jį nuskaito, kad galėtų jums parašyti.",
  "contactLink.signedOut": "Prisijunkite prie Parley, kad galėtumėte parašyti {name}.",
  "contactLink.invalidTitle": "Šis QR kodas nebegalioja",
  "contactLink.invalidText": "Galbūt jis buvo nustatytas iš naujo. Paprašykite to asmens dabartinio kodo ar nuorodos.",
  "contactLink.openParley": "Atidaryti Parley",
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
