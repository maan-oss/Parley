import type { Translation } from "../../types";
import type { en } from "../../ns/chats";

export const hu: Translation<typeof en> = {
  "new.chooseContacts": "Névjegyek kiválasztása",
  "new.checkContacts_one": "{count} névjegy ellenőrzése",
  "new.checkContacts_other": "{count} névjegy ellenőrzése",
  "new.noNumbers": "Egyik névjegyének sincs telefonszáma.",
  "new.contactsDenied": "A Parley-nak hozzáférésre van szüksége a névjegyeihez. Engedélyezze a telefon beállításaiban.",
  "imported": "Importált csevegések",
  "new.fromContacts": "A telefonja névjegyeiből",
  "new.fromContactsHint": "Névjegyei számainak ellenőrzése",
  "new.importing": "Ellenőrzés…",
  "new.importNote": "A Parley egyszer ellenőrzi ezeket a számokat, és egyet sem tárol el közülük.",
  "new.importNone": "Ezek közül egyik szám sincs a Parleyon.",
  title: "Csevegések",
  backToChats: "Vissza a csevegésekhez",
  archived: "Archivált",
  locked: "Zárolt csevegések",
  starred: "Csillagozott üzenetek",
  newChat: "Új csevegés",
  messageYourself: "Üzenet saját magának",
  messageYourselfHint: "Jegyzetek és emlékeztetők saját magának",
  hideList: "Csevegések elrejtése",
  showList: "Csevegések megjelenítése",
  lockAgain: "Csevegések újbóli zárolása",
  lockedHidden: "A zárolt csevegések ismét el vannak rejtve",
  lockedNote: "A csevegések nem jelennek meg a Csevegések között és a keresésben, amíg PIN-kóddal meg nem nyitja őket. Az ezekből érkező értesítések nem mutatnak nevet vagy szöveget.",
  lockedNew: "Zárolt csevegések, új üzenetek",
  typing: "gépel",
  typingNames_one: "{names} gépel",
  typingNames_other: "{names} gépel",
  recording: "hangüzenetet rögzít",
  recordingNames_one: "{names} hangüzenetet rögzít",
  recordingNames_other: "{names} hangüzenetet rögzít",
  mentionYou: "@Ön",
  mentioned: "Megemlítette Önt",
  unread_one: "{count} olvasatlan",
  unread_other: "{count} olvasatlan",
  unreadMuted_one: "{count} olvasatlan, némítva",
  unreadMuted_other: "{count} olvasatlan, némítva",
  selected_one: "{count} kijelölve",
  selected_other: "{count} kijelölve",
  "filter.label": "Csevegések szűrése",
  "filter.all": "Összes",
  "filter.unread": "Olvasatlan",
  "filter.groups": "Csoportok",
  "filter.personal": "Személyes",
  "folders.new": "Új mappa",
  "folders.edit": "Mappa szerkesztése",
  "folders.name": "Mappa neve",
  "folders.chats": "Csevegések ebben a mappában",
  "folders.hint": "Válassza ki, mely csevegések jelenjenek meg ebben a mappában a Csevegések listájában.",
  "folders.delete": "Mappa törlése",
  "folders.deleteTitle": "Törli ezt a mappát?",
  "folders.deleteBody": "A csevegései a Csevegések listájában maradnak. Csak a mappa törlődik.",
  "folders.deleteAction": "Törlés",
  "folders.noChats": "Először indítson egy csevegést, majd adja hozzá egy mappához.",
  "folders.limit": "Elérte a mappák számának korlátját. Törljön egyet, ha újat szeretne létrehozni.",
  "search.placeholder": "Keresés vagy új csevegés indítása",
  "search.locked": "Keresés a zárolt csevegésekben",
  "search.label": "Csevegések keresése",
  "search.clear": "Keresés törlése",
  "menu.newGroup": "Új csoport",
  "menu.newBroadcast": "Új szórólista",
  "menu.refresh": "Frissítés",
  "menu.markAllRead": "Összes megjelölése olvasottként",
  "menu.settings": "Csevegésbeállítások",
  "menu.keyboard": "Billentyűparancsok",
  "shortcut.add": "Parancsikon hozzáadása",
  "shortcut.remove": "Parancsikon eltávolítása",
  "shortcut.added": "Parancsikon hozzáadva",
  "shortcut.removed": "Parancsikon eltávolítva",
  "shortcut.list": "Parancsikonok",
  "shortcut.open": "{name} megnyitása",
  "row.pin": "Csevegés kitűzése",
  "row.unpin": "Csevegés kitűzésének feloldása",
  "row.markRead": "Megjelölés olvasottként",
  "row.markUnread": "Megjelölés olvasatlanként",
  "row.archive": "Csevegés archiválása",
  "row.unarchive": "Csevegés archiválásának visszavonása",
  "row.delete": "Csevegés törlése",
  "row.options": "{name} beállításai",
  "swipe.pin": "Kitűzés",
  "swipe.unpin": "Kitűzés feloldása",
  "swipe.archive": "Archiválás",
  "swipe.restore": "Visszaállítás",
  "empty.title": "Még nincsenek csevegések",
  "empty.text": "Csevegés indításához keressen rá valakire a Parleyon a nevével, felhasználónevével vagy telefonszámával.",
  "empty.action": "Keressen valakit",
  "empty.noMatch": "Nincs olyan csevegés, amely megfelel ennek: „{query}”.",
  "empty.archived": "Nincs archivált csevegés.",
  "empty.locked": "Nincs zárolt csevegés.",
  "empty.filter": "Ebben a szűrőben nincs csevegés.",
  "desktop.title": "A Parley asztali gépre",
  "desktop.hint": "Az induláshoz válasszon egy csevegést. Az összes csevegés és üzenet közötti kereséshez nyomja meg: {keys}.",
  "desktop.signedIn": "Bejelentkezve mint: {name}",
  "keys.ctrl": "Ctrl",
  "keys.alt": "Alt",
  "keys.shift": "Shift",
  "keys.enter": "Enter",
  "keys.esc": "Esc",
  "keys.space": "Szóköz",
  "new.search": "Név, felhasználónév vagy telefonszám",
  "new.broadcastHint": "Egy üzenet, amelyet mindenkinek külön küldünk el",
  "new.contacts": "Az Ön névjegyei",
  "new.opening": "Megnyitás…",
  "new.onParley": "A Parleyon",
  "new.noMatch": "Erre senki sem található a Parleyon. Ellenőrizze a helyesírást, vagy kérje el tőle a felhasználónevét.",
  "new.emptyText": "Keressen név, felhasználónév vagy telefonszám alapján. Csevegéshez a másik félnek Parley-fiókkal kell rendelkeznie.",
  "group.search": "Emberek keresése",
  "group.selected": "Kiválasztva",
  "group.hint": "Keressen embereket a Parleyon, hogy hozzáadhassa őket. Csak olyanokat adhat hozzá, akiknek van fiókjuk.",
  "group.choose": "Válasszon legalább egy személyt",
  "group.name": "Csoport neve",
  "group.description": "Leírás (nem kötelező)",
  "group.inCommunity": "Ez a csoport a(z) {name} közösségen belül lesz.",
  "group.members_one": "Tagok · {count}",
  "group.members_other": "Tagok · {count}",
  "group.creating": "Létrehozás…",
  "group.create": "Csoport létrehozása",
  "group.created": "A(z) „{name}” csoport létrejött",
  "starredEmpty.title": "Nincsenek csillagozott üzenetek",
  "starredEmpty.text": "Tartsa nyomva egy üzenetet, majd válassza a Csillagozás lehetőséget. Itt fog megjelenni.",
  starredUnstar: "Csillagozás megszüntetése",
  "nav.label": "Fő navigáció",
  "nav.chats": "Csevegések",
  "nav.people": "Emberek",
  "nav.updates": "Állapotok",
  "nav.groups": "Csoportok",
  "nav.calls": "Hívások",
  "nav.settings": "Beállítások",
  "nav.updatesNew": "{label}, új állapotok",
  "nav.badgeMax": "{count}+",
  "nav.profile": "Az Ön profilja",
  "nav.search": "Keresés (Ctrl K)",
  "nav.themeLight": "Téma: világos",
  "nav.themeDark": "Téma: sötét",
  "nav.newChat": "Új csevegés indítása",
  "connection.connecting": "Csatlakozás…",
  "connection.waiting": "Várakozás a hálózatra",
  "connection.back": "Csatlakozva",
  "nav.unread_one": "{label}, {count} olvasatlan üzenet",
  "nav.unread_other": "{label}, {count} olvasatlan üzenet",
  "palette.placeholder": "Keresés csevegésekben és üzenetekben",
  "palette.noMessages": "Még nincsenek üzenetek",
  "palette.fromYou": "Ön: {text}",
  "palette.contact": "Névjegy",
  "palette.group": "Csoport",
  "palette.messageIn": "{chat} · {sender}",
  "palette.noMatch": "Nincs találat erre: „{query}”.",
  "palette.move": "mozgatás",
  "palette.open": "megnyitás",
  "palette.toggle": "váltás",
  "alert.locked": "Új üzenet zárolt csevegésben",
  "alert.newMessage": "Új üzenet",
  "alert.mentioned": "{name} megemlítette Önt ebben: {chat}",
  "alert.fromSender": "{name}: {text}",
  "refreshed": "Naprakész",
  "search.archived": "Archivált csevegések keresése",
  "search.messages": "Üzenetek",
  "swipe.mute": "Némítás",
  "swipe.unmute": "Némítás feloldása",
  "swipe.read": "Olvasott",
  "swipe.unread": "Olvasatlan",
  archivedKeep: "Ezek a csevegések archiválva maradnak, amikor új üzenet érkezik.",
  archivedReturn: "Új üzenet érkezésekor a csevegés visszakerül a Csevegések közé.",
  "palette.recent": "Legutóbbi csevegések",
  resizeList: "Csevegéslista átméretezése",
  "empty.showAll": "Összes csevegés megjelenítése",
  "feedback.title": "Hiba jelentése",
  "feedback.intro": "Írja le, mi nem működött",
  "feedback.category": "Miről van szó?",
  "feedback.optional": "Nem kötelező",
  "feedback.label": "Mi történt?",
  "feedback.placeholder": "Például: miután archiváltam egy csevegést, a lista már nem görgethető.",
  "feedback.tooShort": "Írjon néhány szót arról, mi történt.",
  "feedback.limit": "Az elmúlt órában több jelentést is küldött. Próbálja újra kis idő múlva.",
  "feedback.note": "A jelentés a képernyővel és a böngészővel együtt érkezik, üzenetei viszont soha.",
  "feedback.send": "Jelentés küldése",
  "feedback.sending": "Küldés…",
  "feedback.thanksTitle": "Köszönjük, hogy szólt",
  "feedback.thanksText": "A jelentése megérkezett a Parley csapatához. Minden jelentést elolvasunk.",
  "feedback.cat.messages": "Üzenetek",
  "feedback.cat.chats": "Csevegéslista",
  "feedback.cat.calls": "Hívások",
  "feedback.cat.groups": "Csoportok",
  "feedback.cat.looks": "Rossz a megjelenés",
  "feedback.cat.slow": "Lassú vagy megakad",
  "feedback.cat.other": "Valami más",
  "nav.feedback": "Visszajelzés",
  "nav.themeCurrent": "Jelenlegi",
  "menu.archive": "Archivált csevegések",
  "menu.allReadDone": "Minden csevegés olvasottként lett megjelölve",
  "menu.allReadAlready": "Minden naprakész",
  "nav.theme": "Téma",
  "nav.themeLightShort": "Világos",
  "nav.themeDarkShort": "Sötét",
  "recordingVideo": "videóüzenetet rögzít",
  "recordingVideoNames_one": "{names} videóüzenetet rögzít",
  "recordingVideoNames_other": "{names} videóüzenetet rögzít",
  "new.scanQr": "QR-kód beolvasása",
  "new.scanQrHint": "Üzenetküldés valakinek a kódja beolvasásával",
  "contactLink.message": "Üzenet",
  "contactLink.opening": "Megnyitás…",
  "contactLink.notNow": "Most nem",
  "contactLink.self": "Ez az Ön saját QR-kódja. Mások ennek beolvasásával küldhetnek Önnek üzenetet.",
  "contactLink.signedOut": "Jelentkezzen be a Parleyba, ha üzenetet szeretne küldeni {name} számára.",
  "contactLink.invalidTitle": "Ez a QR-kód már nem érvényes",
  "contactLink.invalidText": "Lehet, hogy visszaállították. Kérje el az illetőtől az aktuális kódját vagy hivatkozását.",
  "contactLink.openParley": "Parley megnyitása",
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
