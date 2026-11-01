import type { Translation } from "../../types";
import type { en } from "../../ns/chats";

export const sv: Translation<typeof en> = {
  "new.chooseContacts": "Välj kontakter",
  "new.checkContacts_one": "Kontrollera {count} kontakt",
  "new.checkContacts_other": "Kontrollera {count} kontakter",
  "new.noNumbers": "Ingen av era kontakter har ett nummer.",
  "new.contactsDenied": "Parley behöver åtkomst till era kontakter. Tillåt det i telefonens inställningar.",
  "imported": "Importerade chattar",
  "new.fromContacts": "Från telefonens kontakter",
  "new.fromContactsHint": "Kontrollera nummer från era kontakter",
  "new.importing": "Kontrollerar…",
  "new.importNote": "Parley kontrollerar de här numren en gång och sparar inget av dem.",
  "new.importNone": "Inget av de här numren finns på Parley.",
  title: "Chattar",
  backToChats: "Tillbaka till chattarna",
  archived: "Arkiverade",
  locked: "Låsta chattar",
  starred: "Stjärnmärkta meddelanden",
  newChat: "Ny chatt",
  messageYourself: "Anteckningar",
  messageYourselfHint: "Anteckningar och påminnelser för egen del",
  hideList: "Dölj chattar",
  showList: "Visa chattar",
  lockAgain: "Lås chattarna igen",
  lockedHidden: "Låsta chattar är dolda igen",
  lockedNote: "Döljs från Chattar och sökningen tills ni öppnar dem med er PIN-kod. Aviseringar från dem visar inga namn eller texter.",
  lockedNew: "Låsta chattar, nya meddelanden",
  typing: "skriver",
  typingNames_one: "{names} skriver",
  typingNames_other: "{names} skriver",
  recording: "spelar in ljud",
  recordingNames_one: "{names} spelar in ljud",
  recordingNames_other: "{names} spelar in ljud",
  mentionYou: "@ni",
  mentioned: "Nämnde er",
  unread_one: "{count} oläst",
  unread_other: "{count} olästa",
  unreadMuted_one: "{count} oläst, tystad",
  unreadMuted_other: "{count} olästa, tystade",
  selected_one: "{count} vald",
  selected_other: "{count} valda",
  "filter.label": "Filtrera chattar",
  "filter.all": "Alla",
  "filter.unread": "Olästa",
  "filter.groups": "Grupper",
  "filter.personal": "Personliga",
  "folders.new": "Ny mapp",
  "folders.edit": "Redigera mapp",
  "folders.name": "Mappens namn",
  "folders.chats": "Chattar i den här mappen",
  "folders.hint": "Välj de chattar som ska visas under den här mappen i er chattlista.",
  "folders.delete": "Ta bort mapp",
  "folders.deleteTitle": "Ta bort den här mappen?",
  "folders.deleteBody": "Dess chattar finns kvar i er chattlista. Det är bara mappen som tas bort.",
  "folders.deleteAction": "Ta bort",
  "folders.noChats": "Starta en chatt först och lägg den sedan i en mapp.",
  "folders.limit": "Ni har nått gränsen för mappar. Ta bort en för att skapa en ny.",
  "search.placeholder": "Sök eller starta en ny chatt",
  "search.locked": "Sök i låsta chattar",
  "search.label": "Sök i chattar",
  "search.clear": "Rensa sökningen",
  "menu.newGroup": "Ny grupp",
  "menu.newBroadcast": "Ny sändlista",
  "menu.refresh": "Uppdatera",
  "menu.markAllRead": "Markera alla som lästa",
  "menu.settings": "Chattinställningar",
  "menu.keyboard": "Kortkommandon",
  "shortcut.add": "Lägg till genväg",
  "shortcut.remove": "Ta bort genväg",
  "shortcut.added": "Genvägen är tillagd",
  "shortcut.removed": "Genvägen är borttagen",
  "shortcut.list": "Genvägar",
  "shortcut.open": "Öppna {name}",
  "row.pin": "Fäst chatt",
  "row.unpin": "Lossa chatt",
  "row.markRead": "Markera som läst",
  "row.markUnread": "Markera som oläst",
  "row.archive": "Arkivera chatt",
  "row.unarchive": "Ta ur arkivet",
  "row.delete": "Ta bort chatt",
  "row.options": "Alternativ för {name}",
  "swipe.pin": "Fäst",
  "swipe.unpin": "Lossa",
  "swipe.archive": "Arkivera",
  "swipe.restore": "Återställ",
  "empty.title": "Inga chattar än",
  "empty.text": "Hitta någon på Parley med namn, användarnamn eller telefonnummer för att starta en chatt.",
  "empty.action": "Hitta någon",
  "empty.noMatch": "Inga chattar matchar ”{query}”.",
  "empty.archived": "Inga arkiverade chattar.",
  "empty.locked": "Inga låsta chattar.",
  "empty.filter": "Inga chattar i det här filtret.",
  "desktop.title": "Parley för datorn",
  "desktop.hint": "Välj en chatt för att börja. Använd {keys} för att söka i alla chattar och meddelanden.",
  "desktop.signedIn": "Inloggad som {name}",
  "keys.ctrl": "Ctrl",
  "keys.alt": "Alt",
  "keys.shift": "Skift",
  "keys.enter": "Enter",
  "keys.esc": "Esc",
  "keys.space": "Mellanslag",
  "new.search": "Namn, användarnamn eller telefonnummer",
  "new.broadcastHint": "Ett meddelande, skickat till var och en för sig",
  "new.contacts": "Era kontakter",
  "new.opening": "Öppnar…",
  "new.onParley": "På Parley",
  "new.noMatch": "Ingen på Parley matchar det. Kontrollera stavningen, eller be personen om användarnamnet.",
  "new.emptyText": "Sök med namn, användarnamn eller telefonnummer. Personen behöver ett konto på Parley för att kunna chatta.",
  "group.search": "Sök personer",
  "group.selected": "Valda",
  "group.hint": "Sök efter personer på Parley för att lägga till dem. Ni kan bara lägga till personer som har ett konto.",
  "group.choose": "Välj minst en person",
  "group.name": "Gruppnamn",
  "group.description": "Beskrivning (valfritt)",
  "group.inCommunity": "Gruppen kommer att ingå i {name}.",
  "group.members_one": "Medlemmar · {count}",
  "group.members_other": "Medlemmar · {count}",
  "group.creating": "Skapar…",
  "group.create": "Skapa grupp",
  "group.created": "Gruppen ”{name}” skapad",
  "starredEmpty.title": "Inga stjärnmärkta meddelanden",
  "starredEmpty.text": "Tryck länge på ett meddelande och välj sedan Stjärnmärk. Det visas här.",
  starredUnstar: "Ta bort stjärnmarkering",
  "nav.label": "Huvudnavigering",
  "nav.chats": "Chattar",
  "nav.people": "Personer",
  "nav.updates": "Uppdateringar",
  "nav.groups": "Grupper",
  "nav.calls": "Samtal",
  "nav.settings": "Inställningar",
  "nav.updatesNew": "{label}, nya uppdateringar",
  "nav.badgeMax": "{count}+",
  "nav.profile": "Er profil",
  "nav.search": "Sök (Ctrl K)",
  "nav.themeLight": "Tema: ljust",
  "nav.themeDark": "Tema: mörkt",
  "nav.newChat": "Starta en ny chatt",
  "connection.connecting": "Ansluter…",
  "connection.waiting": "Väntar på nätverket",
  "connection.back": "Ansluten",
  "nav.unread_one": "{label}, {count} oläst meddelande",
  "nav.unread_other": "{label}, {count} olästa meddelanden",
  "palette.placeholder": "Sök i chattar och meddelanden",
  "palette.noMessages": "Inga meddelanden än",
  "palette.fromYou": "Ni: {text}",
  "palette.contact": "Kontakt",
  "palette.group": "Grupp",
  "palette.messageIn": "{chat} · {sender}",
  "palette.noMatch": "Inget matchar ”{query}”.",
  "palette.move": "flytta",
  "palette.open": "öppna",
  "palette.toggle": "växla",
  "alert.locked": "Nytt meddelande i en låst chatt",
  "alert.newMessage": "Nytt meddelande",
  "alert.mentioned": "{name} nämnde er i {chat}",
  "alert.fromSender": "{name}: {text}",
  refreshed: "Allt är uppdaterat",
  "search.archived": "Sök i arkiverade chattar",
  "search.messages": "Meddelanden",
  "swipe.mute": "Tysta",
  "swipe.unmute": "Ljud på",
  "swipe.read": "Läst",
  "swipe.unread": "Oläst",
  archivedKeep: "De här chattarna ligger kvar i arkivet när nya meddelanden kommer.",
  archivedReturn: "En chatt går tillbaka till Chattar när ett nytt meddelande kommer.",
  "palette.recent": "Senaste chattar",
  resizeList: "Ändra storlek på chattlistan",
  "empty.showAll": "Visa alla chattar",
  "feedback.title": "Rapportera ett fel",
  "feedback.intro": "Berätta vad som gick fel",
  "feedback.category": "Vad gäller det?",
  "feedback.optional": "Valfritt",
  "feedback.label": "Vad hände?",
  "feedback.placeholder": "Till exempel: efter att jag arkiverade en chatt gick det inte att rulla i listan.",
  "feedback.tooShort": "Skriv några ord om vad som hände.",
  "feedback.limit": "Ni har skickat flera rapporter under den senaste timmen. Försök igen lite senare.",
  "feedback.note": "Skickas tillsammans med skärmen ni var på och er webbläsare, aldrig era meddelanden.",
  "feedback.send": "Skicka rapport",
  "feedback.sending": "Skickar…",
  "feedback.thanksTitle": "Tack för att ni berättar",
  "feedback.thanksText": "Er rapport är hos Parley-teamet. Vi läser varje en.",
  "feedback.cat.messages": "Meddelanden",
  "feedback.cat.chats": "Chattlista",
  "feedback.cat.calls": "Samtal",
  "feedback.cat.groups": "Grupper",
  "feedback.cat.looks": "Ser fel ut",
  "feedback.cat.slow": "Långsamt eller fastnat",
  "feedback.cat.other": "Något annat",
  "nav.feedback": "Feedback",
  "nav.themeCurrent": "Aktuellt",
  "menu.archive": "Arkiverade chattar",
  "menu.allReadDone": "Alla chattar är markerade som lästa",
  "menu.allReadAlready": "Inget nytt att läsa",
  "nav.theme": "Tema",
  "nav.themeLightShort": "Ljust",
  "nav.themeDarkShort": "Mörkt",
  "recordingVideo": "spelar in video",
  "recordingVideoNames_one": "{names} spelar in video",
  "recordingVideoNames_other": "{names} spelar in video",
  "new.scanQr": "Skanna QR-kod",
  "new.scanQrHint": "Skicka meddelanden till någon genom att skanna hens kod",
  "contactLink.message": "Meddelande",
  "contactLink.opening": "Öppnar…",
  "contactLink.notNow": "Inte nu",
  "contactLink.self": "Det här är er egen QR-kod. Andra skannar den för att skicka meddelanden till er.",
  "contactLink.signedOut": "Logga in på Parley för att skicka ett meddelande till {name}.",
  "contactLink.invalidTitle": "Den här QR-koden är inte giltig längre",
  "contactLink.invalidText": "Den kan ha återställts. Be personen om hens nuvarande kod eller länk.",
  "contactLink.openParley": "Öppna Parley",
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
