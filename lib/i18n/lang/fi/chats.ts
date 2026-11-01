import type { Translation } from "../../types";
import type { en } from "../../ns/chats";

export const fi: Translation<typeof en> = {
  "new.chooseContacts": "Valitse yhteystiedot",
  "new.checkContacts_one": "Tarkista {count} yhteystieto",
  "new.checkContacts_other": "Tarkista {count} yhteystietoa",
  "new.noNumbers": "Yhdelläkään yhteystiedollanne ei ole numeroa.",
  "new.contactsDenied": "Parley tarvitsee pääsyn yhteystietoihinne. Salli se puhelimen asetuksista.",
  "imported": "Tuodut keskustelut",
  "new.fromContacts": "Puhelimenne yhteystiedoista",
  "new.fromContactsHint": "Tarkista yhteystietojenne numerot",
  "new.importing": "Tarkistetaan…",
  "new.importNote": "Parley tarkistaa nämä numerot kerran eikä tallenna niistä yhtäkään.",
  "new.importNone": "Mikään näistä numeroista ei ole Parleyssa.",
  title: "Keskustelut",
  backToChats: "Takaisin keskusteluihin",
  archived: "Arkistoidut",
  locked: "Lukitut keskustelut",
  starred: "Tähdelliset viestit",
  newChat: "Uusi keskustelu",
  messageYourself: "Viesti itsellenne",
  messageYourselfHint: "Muistiinpanot ja muistutukset itsellenne",
  hideList: "Piilota keskustelut",
  showList: "Näytä keskustelut",
  lockAgain: "Lukitse keskustelut uudelleen",
  lockedHidden: "Lukitut keskustelut on taas piilotettu",
  lockedNote: "Piilossa keskusteluluettelosta ja hausta, kunnes avaatte ne PIN-koodilla. Näiden keskustelujen ilmoituksissa ei näy nimiä eikä tekstiä.",
  lockedNew: "Lukitut keskustelut, uudet viestit",
  typing: "kirjoittaa",
  typingNames_one: "{names} kirjoittaa",
  typingNames_other: "{names} kirjoittavat",
  recording: "nauhoittaa ääntä",
  recordingNames_one: "{names} nauhoittaa ääntä",
  recordingNames_other: "{names} nauhoittavat ääntä",
  mentionYou: "@te",
  mentioned: "Mainitsi teidät",
  unread_one: "{count} lukematon",
  unread_other: "{count} lukematonta",
  unreadMuted_one: "{count} lukematon, mykistetty",
  unreadMuted_other: "{count} lukematonta, mykistetty",
  selected_one: "{count} valittu",
  selected_other: "{count} valittua",
  "filter.label": "Suodata keskusteluja",
  "filter.all": "Kaikki",
  "filter.unread": "Lukemattomat",
  "filter.groups": "Ryhmät",
  "filter.personal": "Henkilökohtaiset",
  "folders.new": "Uusi kansio",
  "folders.edit": "Muokkaa kansiota",
  "folders.name": "Kansion nimi",
  "folders.chats": "Tämän kansion keskustelut",
  "folders.hint": "Valitse keskustelut, jotka näkyvät tämän kansion alla keskusteluluettelossanne.",
  "folders.delete": "Poista kansio",
  "folders.deleteTitle": "Poistetaanko tämä kansio?",
  "folders.deleteBody": "Sen keskustelut pysyvät keskusteluluettelossanne. Poistetaan vain kansio.",
  "folders.deleteAction": "Poista",
  "folders.noChats": "Aloita ensin keskustelu ja lisää se sitten kansioon.",
  "folders.limit": "Olette saavuttaneet kansioiden enimmäismäärän. Poista yksi, jotta voitte luoda uuden.",
  "search.placeholder": "Hae tai aloita uusi keskustelu",
  "search.locked": "Hae lukituista keskusteluista",
  "search.label": "Hae keskusteluista",
  "search.clear": "Tyhjennä haku",
  "menu.newGroup": "Uusi ryhmä",
  "menu.newBroadcast": "Uusi lähetyslista",
  "menu.refresh": "Päivitä",
  "menu.markAllRead": "Merkitse kaikki luetuiksi",
  "menu.settings": "Keskusteluasetukset",
  "menu.keyboard": "Pikanäppäimet",
  "shortcut.add": "Lisää pikakuvake",
  "shortcut.remove": "Poista pikakuvake",
  "shortcut.added": "Pikakuvake lisätty",
  "shortcut.removed": "Pikakuvake poistettu",
  "shortcut.list": "Pikakuvakkeet",
  "shortcut.open": "Avaa {name}",
  "row.pin": "Kiinnitä keskustelu",
  "row.unpin": "Poista keskustelun kiinnitys",
  "row.markRead": "Merkitse luetuksi",
  "row.markUnread": "Merkitse lukemattomaksi",
  "row.archive": "Arkistoi keskustelu",
  "row.unarchive": "Palauta arkistosta",
  "row.delete": "Poista keskustelu",
  "row.options": "Asetukset: {name}",
  "swipe.pin": "Kiinnitä",
  "swipe.unpin": "Poista kiinnitys",
  "swipe.archive": "Arkistoi",
  "swipe.restore": "Palauta",
  "empty.title": "Ei vielä keskusteluja",
  "empty.text": "Hae Parleysta henkilö nimen, käyttäjätunnuksen tai puhelinnumeron perusteella ja aloita keskustelu.",
  "empty.action": "Etsi henkilö",
  "empty.noMatch": "Haulla ”{query}” ei löydy keskusteluja.",
  "empty.archived": "Ei arkistoituja keskusteluja.",
  "empty.locked": "Ei lukittuja keskusteluja.",
  "empty.filter": "Tässä suodattimessa ei ole keskusteluja.",
  "desktop.title": "Parley työpöydälle",
  "desktop.hint": "Aloita valitsemalla keskustelu. Hae kaikista keskusteluista ja viesteistä painamalla {keys}.",
  "desktop.signedIn": "Kirjautunut nimellä {name}",
  "keys.ctrl": "Ctrl",
  "keys.alt": "Alt",
  "keys.shift": "Shift",
  "keys.enter": "Enter",
  "keys.esc": "Esc",
  "keys.space": "Välilyönti",
  "new.search": "Nimi, käyttäjätunnus tai puhelinnumero",
  "new.broadcastHint": "Yksi viesti, joka lähetetään jokaiselle erikseen",
  "new.contacts": "Yhteystietonne",
  "new.opening": "Avataan…",
  "new.onParley": "Parleyssa",
  "new.noMatch": "Kukaan Parleyn käyttäjä ei vastaa hakua. Tarkista kirjoitusasu tai pyydä häneltä käyttäjätunnus.",
  "new.emptyText": "Hae nimellä, käyttäjätunnuksella tai puhelinnumerolla. Keskusteluun tarvitaan Parley-tili.",
  "group.search": "Hae ihmisiä",
  "group.selected": "Valitut",
  "group.hint": "Hae Parleyn käyttäjiä ja lisää heitä ryhmään. Voitte lisätä vain tilin luoneita henkilöitä.",
  "group.choose": "Valitse vähintään yksi henkilö",
  "group.name": "Ryhmän nimi",
  "group.description": "Kuvaus (valinnainen)",
  "group.inCommunity": "Tämä ryhmä kuuluu yhteisöön {name}.",
  "group.members_one": "Jäsenet · {count}",
  "group.members_other": "Jäsenet · {count}",
  "group.creating": "Luodaan…",
  "group.create": "Luo ryhmä",
  "group.created": "Ryhmä ”{name}” luotu",
  "starredEmpty.title": "Ei tähdellisiä viestejä",
  "starredEmpty.text": "Paina viestiä pitkään ja valitse Tähti. Se näkyy täällä.",
  starredUnstar: "Poista viestin tähti",
  "nav.label": "Päänavigointi",
  "nav.chats": "Keskustelut",
  "nav.people": "Ihmiset",
  "nav.updates": "Päivitykset",
  "nav.groups": "Ryhmät",
  "nav.calls": "Puhelut",
  "nav.settings": "Asetukset",
  "nav.updatesNew": "{label}, uusia päivityksiä",
  "nav.badgeMax": "{count}+",
  "nav.profile": "Oma profiilinne",
  "nav.search": "Haku (Ctrl K)",
  "nav.themeLight": "Teema: vaalea",
  "nav.themeDark": "Teema: tumma",
  "nav.newChat": "Aloita uusi keskustelu",
  "connection.connecting": "Yhdistetään…",
  "connection.waiting": "Odotetaan verkkoyhteyttä",
  "connection.back": "Yhdistetty",
  "nav.unread_one": "{label}, {count} lukematon viesti",
  "nav.unread_other": "{label}, {count} lukematonta viestiä",
  "palette.placeholder": "Hae keskusteluista ja viesteistä",
  "palette.noMessages": "Ei vielä viestejä",
  "palette.fromYou": "Te: {text}",
  "palette.contact": "Yhteystieto",
  "palette.group": "Ryhmä",
  "palette.messageIn": "{chat} · {sender}",
  "palette.noMatch": "Mikään ei vastaa hakua ”{query}”.",
  "palette.move": "siirry",
  "palette.open": "avaa",
  "palette.toggle": "vaihda",
  "alert.locked": "Uusi viesti lukitussa keskustelussa",
  "alert.newMessage": "Uusi viesti",
  "alert.mentioned": "{name} mainitsi teidät keskustelussa {chat}",
  "alert.fromSender": "{name}: {text}",
  "refreshed": "Ajan tasalla",
  "search.archived": "Hae arkistoiduista keskusteluista",
  "search.messages": "Viestit",
  "swipe.mute": "Mykistä",
  "swipe.unmute": "Poista mykistys",
  "swipe.read": "Luettu",
  "swipe.unread": "Lukematon",
  archivedKeep: "Nämä keskustelut pysyvät arkistoituina, kun niihin tulee uusia viestejä.",
  archivedReturn: "Keskustelu palaa keskusteluihin, kun siihen tulee uusi viesti.",
  "palette.recent": "Viimeisimmät keskustelut",
  resizeList: "Muuta keskusteluluettelon kokoa",
  "empty.showAll": "Näytä kaikki keskustelut",
  "feedback.title": "Ilmoita virheestä",
  "feedback.intro": "Kerro, mikä meni pieleen",
  "feedback.category": "Mistä on kyse?",
  "feedback.optional": "Valinnainen",
  "feedback.label": "Mitä tapahtui?",
  "feedback.placeholder": "Esimerkiksi: arkistoin keskustelun, ja luettelo lakkasi vierimästä.",
  "feedback.tooShort": "Kirjoita muutama sana siitä, mitä tapahtui.",
  "feedback.limit": "Olette lähettäneet useita ilmoituksia viimeisen tunnin aikana. Yritä hetken päästä uudelleen.",
  "feedback.note": "Lähetetään mukana näkymä, jossa olitte, ja selaimenne tiedot. Viestejänne ei lähetetä koskaan.",
  "feedback.send": "Lähetä ilmoitus",
  "feedback.sending": "Lähetetään…",
  "feedback.thanksTitle": "Kiitos, että kerroitte",
  "feedback.thanksText": "Ilmoituksenne on Parley-tiimin käsittelyssä. Luemme jokaisen.",
  "feedback.cat.messages": "Viestit",
  "feedback.cat.chats": "Keskusteluluettelo",
  "feedback.cat.calls": "Puhelut",
  "feedback.cat.groups": "Ryhmät",
  "feedback.cat.looks": "Näyttää väärältä",
  "feedback.cat.slow": "Hidas tai jumittuu",
  "feedback.cat.other": "Jotain muuta",
  "nav.feedback": "Palaute",
  "nav.themeCurrent": "Nykyinen",
  "menu.archive": "Arkistoidut keskustelut",
  "menu.allReadDone": "Kaikki keskustelut merkittiin luetuiksi",
  "menu.allReadAlready": "Kaikki on jo luettu",
  "nav.theme": "Teema",
  "nav.themeLightShort": "Vaalea",
  "nav.themeDarkShort": "Tumma",
  "recordingVideo": "nauhoittaa videota",
  "recordingVideoNames_one": "{names} nauhoittaa videota",
  "recordingVideoNames_other": "{names} nauhoittavat videota",
  "new.scanQr": "Skannaa QR-koodi",
  "new.scanQrHint": "Lähetä jollekulle viesti skannaamalla hänen koodinsa",
  "contactLink.message": "Lähetä viesti",
  "contactLink.opening": "Avataan…",
  "contactLink.notNow": "Ei nyt",
  "contactLink.self": "Tämä on oma QR-koodinne. Muut skannaavat sen lähettääkseen teille viestin.",
  "contactLink.signedOut": "Kirjautukaa Parleyyn lähettääksenne viestin henkilölle {name}.",
  "contactLink.invalidTitle": "Tämä QR-koodi ei ole enää voimassa",
  "contactLink.invalidText": "Se on ehkä nollattu. Pyytäkää henkilöltä hänen nykyinen koodinsa tai linkkinsä.",
  "contactLink.openParley": "Avaa Parley",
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
