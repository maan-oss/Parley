import type { Translation } from "../../types";
import type { en } from "../../ns/chats";

export const pl: Translation<typeof en> = {
  "new.chooseContacts": "Wybierz kontakty",
  "new.checkContacts_one": "Sprawdź {count} kontakt",
  "new.checkContacts_few": "Sprawdź {count} kontakty",
  "new.checkContacts_many": "Sprawdź {count} kontaktów",
  "new.checkContacts_other": "Sprawdź {count} kontaktu",
  "new.noNumbers": "Żaden z twoich kontaktów nie ma numeru.",
  "new.contactsDenied": "Parley potrzebuje dostępu do twoich kontaktów. Zezwól na to w ustawieniach telefonu.",
  "imported": "Zaimportowane czaty",
  "new.fromContacts": "Z kontaktów w telefonie",
  "new.fromContactsHint": "Sprawdź numery z kontaktów",
  "new.importing": "Sprawdzanie…",
  "new.importNote": "Parley sprawdza te numery jednorazowo i żadnego z nich nie zachowuje.",
  "new.importNone": "Żaden z tych numerów nie jest w Parley.",
  title: "Czaty",
  backToChats: "Wróć do czatów",
  archived: "Zarchiwizowane",
  locked: "Zablokowane czaty",
  starred: "Oznaczone wiadomości",
  newChat: "Nowy czat",
  messageYourself: "Napisz do siebie",
  messageYourselfHint: "Notatki i przypomnienia dla siebie",
  hideList: "Ukryj czaty",
  showList: "Pokaż czaty",
  lockAgain: "Zablokuj czaty ponownie",
  lockedHidden: "Zablokowane czaty są znów ukryte",
  lockedNote: "Ukryte w Czatach i wyszukiwaniu, dopóki ich nie otworzysz kodem PIN. Powiadomienia z nich nie pokazują nazw ani treści.",
  lockedNew: "Zablokowane czaty, nowe wiadomości",
  typing: "pisze",
  typingNames_one: "{names} pisze",
  typingNames_few: "{names} piszą",
  typingNames_many: "{names} piszą",
  typingNames_other: "{names} piszą",
  recording: "nagrywa audio",
  recordingNames_one: "{names} nagrywa audio",
  recordingNames_few: "{names} nagrywają audio",
  recordingNames_many: "{names} nagrywają audio",
  recordingNames_other: "{names} nagrywają audio",
  mentionYou: "@Ty",
  mentioned: "Wspomniano o Tobie",
  unread_one: "{count} nieprzeczytana",
  unread_few: "{count} nieprzeczytane",
  unread_many: "{count} nieprzeczytanych",
  unread_other: "{count} nieprzeczytanych",
  unreadMuted_one: "{count} nieprzeczytana, wyciszona",
  unreadMuted_few: "{count} nieprzeczytane, wyciszone",
  unreadMuted_many: "{count} nieprzeczytanych, wyciszone",
  unreadMuted_other: "{count} nieprzeczytanych, wyciszone",
  selected_one: "Zaznaczono: {count}",
  selected_few: "Zaznaczono: {count}",
  selected_many: "Zaznaczono: {count}",
  selected_other: "Zaznaczono: {count}",
  "filter.label": "Filtruj czaty",
  "filter.all": "Wszystkie",
  "filter.unread": "Nieprzeczytane",
  "filter.groups": "Grupy",
  "filter.personal": "Prywatne",
  "folders.new": "Nowy folder",
  "folders.edit": "Edytuj folder",
  "folders.name": "Nazwa folderu",
  "folders.chats": "Czaty w tym folderze",
  "folders.hint": "Wybierz czaty, które mają się pokazywać w tym folderze na liście czatów.",
  "folders.delete": "Usuń folder",
  "folders.deleteTitle": "Usunąć ten folder?",
  "folders.deleteBody": "Jego czaty zostaną na liście czatów. Usunięty zostanie tylko folder.",
  "folders.deleteAction": "Usuń",
  "folders.noChats": "Najpierw rozpocznij czat, a potem dodaj go do folderu.",
  "folders.limit": "Osiągnięto limit folderów. Usuń jeden, aby utworzyć nowy.",
  "search.placeholder": "Szukaj lub rozpocznij nowy czat",
  "search.locked": "Szukaj w zablokowanych czatach",
  "search.label": "Szukaj czatów",
  "search.clear": "Wyczyść wyszukiwanie",
  "menu.newGroup": "Nowa grupa",
  "menu.newBroadcast": "Nowa lista rozsyłania",
  "menu.refresh": "Odśwież",
  "menu.markAllRead": "Oznacz wszystko jako przeczytane",
  "menu.settings": "Ustawienia czatów",
  "menu.keyboard": "Skróty klawiszowe",
  "shortcut.add": "Dodaj skrót",
  "shortcut.remove": "Usuń skrót",
  "shortcut.added": "Dodano skrót",
  "shortcut.removed": "Usunięto skrót",
  "shortcut.list": "Skróty",
  "shortcut.open": "Otwórz: {name}",
  "row.pin": "Przypnij czat",
  "row.unpin": "Odepnij czat",
  "row.markRead": "Oznacz jako przeczytane",
  "row.markUnread": "Oznacz jako nieprzeczytane",
  "row.archive": "Zarchiwizuj czat",
  "row.unarchive": "Przywróć czat z archiwum",
  "row.delete": "Usuń czat",
  "row.options": "Opcje dla: {name}",
  "swipe.pin": "Przypnij",
  "swipe.unpin": "Odepnij",
  "swipe.archive": "Archiwizuj",
  "swipe.restore": "Przywróć",
  "empty.title": "Nie ma jeszcze czatów",
  "empty.text": "Znajdź kogoś w Parley po imieniu, nazwie użytkownika lub numerze telefonu, aby rozpocząć czat.",
  "empty.action": "Znajdź kogoś",
  "empty.noMatch": "Żaden czat nie pasuje do „{query}”.",
  "empty.archived": "Brak zarchiwizowanych czatów.",
  "empty.locked": "Brak zablokowanych czatów.",
  "empty.filter": "Brak czatów w tym filtrze.",
  "desktop.title": "Parley na komputer",
  "desktop.hint": "Wybierz czat, aby zacząć. Naciśnij {keys}, aby wyszukać we wszystkich czatach i wiadomościach.",
  "desktop.signedIn": "Zalogowano jako {name}",
  "keys.ctrl": "Ctrl",
  "keys.alt": "Alt",
  "keys.shift": "Shift",
  "keys.enter": "Enter",
  "keys.esc": "Esc",
  "keys.space": "Spacja",
  "new.search": "Imię, nazwa użytkownika lub numer telefonu",
  "new.broadcastHint": "Jedna wiadomość, wysłana do każdej osoby osobno",
  "new.contacts": "Twoje kontakty",
  "new.opening": "Otwieranie…",
  "new.onParley": "W Parley",
  "new.noMatch": "Nikt w Parley nie pasuje do tej frazy. Sprawdź pisownię albo poproś o nazwę użytkownika.",
  "new.emptyText": "Szukaj po imieniu, nazwie użytkownika lub numerze telefonu. Aby pisać, osoba musi mieć konto w Parley.",
  "group.search": "Szukaj osób",
  "group.selected": "Wybrane",
  "group.hint": "Szukaj osób w Parley, aby je dodać. Możesz dodawać tylko osoby, które mają konto.",
  "group.choose": "Wybierz co najmniej jedną osobę",
  "group.name": "Nazwa grupy",
  "group.description": "Opis (opcjonalnie)",
  "group.inCommunity": "Ta grupa będzie w społeczności {name}.",
  "group.members_one": "Członkowie · {count}",
  "group.members_few": "Członkowie · {count}",
  "group.members_many": "Członkowie · {count}",
  "group.members_other": "Członkowie · {count}",
  "group.creating": "Tworzenie…",
  "group.create": "Utwórz grupę",
  "group.created": "Utworzono grupę „{name}”",
  "starredEmpty.title": "Brak oznaczonych wiadomości",
  "starredEmpty.text": "Przytrzymaj wiadomość, a potem wybierz Oznacz gwiazdką. Pojawi się tutaj.",
  starredUnstar: "Usuń oznaczenie wiadomości",
  "nav.label": "Główna nawigacja",
  "nav.chats": "Czaty",
  "nav.people": "Osoby",
  "nav.updates": "Aktualizacje",
  "nav.groups": "Grupy",
  "nav.calls": "Połączenia",
  "nav.settings": "Ustawienia",
  "nav.updatesNew": "{label}, nowe aktualizacje",
  "nav.badgeMax": "{count}+",
  "nav.profile": "Twój profil",
  "nav.search": "Szukaj (Ctrl K)",
  "nav.themeLight": "Motyw: jasny",
  "nav.themeDark": "Motyw: ciemny",
  "nav.newChat": "Rozpocznij nowy czat",
  "connection.connecting": "Łączenie…",
  "connection.waiting": "Oczekiwanie na sieć",
  "connection.back": "Połączono",
  "nav.unread_one": "{label}, {count} nieprzeczytana wiadomość",
  "nav.unread_few": "{label}, {count} nieprzeczytane wiadomości",
  "nav.unread_many": "{label}, {count} nieprzeczytanych wiadomości",
  "nav.unread_other": "{label}, {count} nieprzeczytanych wiadomości",
  "palette.placeholder": "Szukaj czatów i wiadomości",
  "palette.noMessages": "Brak wiadomości",
  "palette.fromYou": "Ty: {text}",
  "palette.contact": "Kontakt",
  "palette.group": "Grupa",
  "palette.messageIn": "{chat} · {sender}",
  "palette.noMatch": "Nic nie pasuje do „{query}”.",
  "palette.move": "przesuń",
  "palette.open": "otwórz",
  "palette.toggle": "przełącz",
  "alert.locked": "Nowa wiadomość w zablokowanym czacie",
  "alert.newMessage": "Nowa wiadomość",
  "alert.mentioned": "{name} wspomniał(a) o Tobie w: {chat}",
  "alert.fromSender": "{name}: {text}",
  "refreshed": "Wszystko aktualne",
  "search.archived": "Szukaj w zarchiwizowanych czatach",
  "search.messages": "Wiadomości",
  "swipe.mute": "Wycisz",
  "swipe.unmute": "Wyłącz wyciszenie",
  "swipe.read": "Przeczytane",
  "swipe.unread": "Nieprzeczytane",
  archivedKeep: "Te czaty pozostają w archiwum, gdy przychodzą nowe wiadomości.",
  archivedReturn: "Czat wraca do Czatów, gdy przyjdzie nowa wiadomość.",
  "palette.recent": "Ostatnie czaty",
  resizeList: "Zmień szerokość listy czatów",
  "empty.showAll": "Pokaż wszystkie czaty",
  "feedback.title": "Zgłoś błąd",
  "feedback.intro": "Napisz, co poszło nie tak",
  "feedback.category": "Czego dotyczy?",
  "feedback.optional": "Opcjonalne",
  "feedback.label": "Co się stało?",
  "feedback.placeholder": "Na przykład: po zarchiwizowaniu czatu lista przestała się przewijać.",
  "feedback.tooShort": "Dopisz kilka słów o tym, co się stało.",
  "feedback.limit": "W ciągu ostatniej godziny wysłano już kilka zgłoszeń. Spróbuj ponownie trochę później.",
  "feedback.note": "Wysyłane są ekran, na którym się znajdujesz, oraz przeglądarka, nigdy wiadomości.",
  "feedback.send": "Wyślij zgłoszenie",
  "feedback.sending": "Wysyłanie…",
  "feedback.thanksTitle": "Dziękujemy za informację",
  "feedback.thanksText": "Twoje zgłoszenie trafiło do zespołu Parley. Czytamy każde z nich.",
  "feedback.cat.messages": "Wiadomości",
  "feedback.cat.chats": "Lista czatów",
  "feedback.cat.calls": "Połączenia",
  "feedback.cat.groups": "Grupy",
  "feedback.cat.looks": "Wygląda źle",
  "feedback.cat.slow": "Wolno lub się zacina",
  "feedback.cat.other": "Coś innego",
  "nav.feedback": "Opinia",
  "nav.themeCurrent": "Aktualny",
  "menu.archive": "Zarchiwizowane czaty",
  "menu.allReadDone": "Wszystkie czaty oznaczono jako przeczytane",
  "menu.allReadAlready": "Wszystko przeczytane",
  "nav.theme": "Motyw",
  "nav.themeLightShort": "Jasny",
  "nav.themeDarkShort": "Ciemny",
  "recordingVideo": "nagrywa wideo",
  "recordingVideoNames_one": "{names} nagrywa wideo",
  "recordingVideoNames_other": "{names} nagrywają wideo",
  "recordingVideoNames_many": "{names} nagrywają wideo",
  "recordingVideoNames_few": "{names} nagrywają wideo",
  "new.scanQr": "Zeskanuj kod QR",
  "new.scanQrHint": "Napisz do kogoś, skanując jego kod",
  "contactLink.message": "Napisz",
  "contactLink.opening": "Otwieranie…",
  "contactLink.notNow": "Nie teraz",
  "contactLink.self": "To Twój własny kod QR. Inni skanują go, aby do Ciebie napisać.",
  "contactLink.signedOut": "Zaloguj się do Parley, aby napisać do {name}.",
  "contactLink.invalidTitle": "Ten kod QR nie jest już ważny",
  "contactLink.invalidText": "Mógł zostać zresetowany. Poproś tę osobę o jej aktualny kod lub link.",
  "contactLink.openParley": "Otwórz Parley",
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
