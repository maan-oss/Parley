import type { Translation } from "../../types";
import type { en } from "../../ns/chats";

export const el: Translation<typeof en> = {
  "new.chooseContacts": "Επιλογή επαφών",
  "new.checkContacts_one": "Έλεγχος {count} επαφής",
  "new.checkContacts_other": "Έλεγχος {count} επαφών",
  "new.noNumbers": "Καμία από τις επαφές σας δεν έχει αριθμό.",
  "new.contactsDenied": "Το Parley χρειάζεται πρόσβαση στις επαφές σας. Επιτρέψτε την πρόσβαση από τις ρυθμίσεις του τηλεφώνου σας.",
  "imported": "Εισαγόμενες συνομιλίες",
  "new.fromContacts": "Από τις επαφές του τηλεφώνου σας",
  "new.fromContactsHint": "Ελέγξτε αριθμούς από τις επαφές σας",
  "new.importing": "Έλεγχος…",
  "new.importNote": "Το Parley ελέγχει αυτούς τους αριθμούς μία φορά και δεν κρατά κανέναν από αυτούς.",
  "new.importNone": "Κανένας από αυτούς τους αριθμούς δεν είναι στο Parley.",
  title: "Συνομιλίες",
  backToChats: "Πίσω στις συνομιλίες",
  archived: "Αρχειοθετημένες",
  locked: "Κλειδωμένες συνομιλίες",
  starred: "Μηνύματα με αστέρι",
  newChat: "Νέα συνομιλία",
  messageYourself: "Μήνυμα στον εαυτό σας",
  messageYourselfHint: "Σημειώσεις και υπενθυμίσεις για εσάς",
  hideList: "Απόκρυψη συνομιλιών",
  showList: "Εμφάνιση συνομιλιών",
  lockAgain: "Κλείδωμα συνομιλιών ξανά",
  lockedHidden: "Οι κλειδωμένες συνομιλίες είναι ξανά κρυφές",
  lockedNote: "Κρύβονται από τις Συνομιλίες και την αναζήτηση μέχρι να τις ανοίξετε με τον κωδικό PIN σας. Οι ειδοποιήσεις από αυτές δεν δείχνουν ονόματα ή κείμενο.",
  lockedNew: "Κλειδωμένες συνομιλίες, νέα μηνύματα",
  typing: "γράφει",
  typingNames_one: "{names} γράφει",
  typingNames_other: "{names} γράφουν",
  recording: "ηχογραφεί ήχο",
  recordingNames_one: "{names} ηχογραφεί ήχο",
  recordingNames_other: "{names} ηχογραφούν ήχο",
  mentionYou: "@εσείς",
  mentioned: "Σας ανέφερε",
  unread_one: "{count} μη αναγνωσμένο",
  unread_other: "{count} μη αναγνωσμένα",
  unreadMuted_one: "{count} μη αναγνωσμένο, σε σίγαση",
  unreadMuted_other: "{count} μη αναγνωσμένα, σε σίγαση",
  selected_one: "{count} επιλεγμένο",
  selected_other: "{count} επιλεγμένα",
  "filter.label": "Φιλτράρισμα συνομιλιών",
  "filter.all": "Όλες",
  "filter.unread": "Μη αναγνωσμένες",
  "filter.groups": "Ομάδες",
  "filter.personal": "Προσωπικές",
  "folders.new": "Νέος φάκελος",
  "folders.edit": "Επεξεργασία φακέλου",
  "folders.name": "Όνομα φακέλου",
  "folders.chats": "Συνομιλίες σε αυτόν τον φάκελο",
  "folders.hint": "Επιλέξτε τις συνομιλίες που θα εμφανίζονται κάτω από αυτόν τον φάκελο στη λίστα Συνομιλιών σας.",
  "folders.delete": "Διαγραφή φακέλου",
  "folders.deleteTitle": "Να διαγραφεί αυτός ο φάκελος;",
  "folders.deleteBody": "Οι συνομιλίες του παραμένουν στη λίστα Συνομιλιών σας. Διαγράφεται μόνο ο φάκελος.",
  "folders.deleteAction": "Διαγραφή",
  "folders.noChats": "Ξεκινήστε πρώτα μια συνομιλία και, στη συνέχεια, προσθέστε την σε φάκελο.",
  "folders.limit": "Έχετε φτάσει το όριο φακέλων. Διαγράψτε έναν για να δημιουργήσετε άλλον.",
  "search.placeholder": "Αναζήτηση ή έναρξη νέας συνομιλίας",
  "search.locked": "Αναζήτηση κλειδωμένων συνομιλιών",
  "search.label": "Αναζήτηση συνομιλιών",
  "search.clear": "Εκκαθάριση αναζήτησης",
  "menu.newGroup": "Νέα ομάδα",
  "menu.newBroadcast": "Νέα λίστα εκπομπής",
  "menu.refresh": "Ανανέωση",
  "menu.markAllRead": "Σήμανση όλων ως αναγνωσμένων",
  "menu.settings": "Ρυθμίσεις συνομιλιών",
  "menu.keyboard": "Συντομεύσεις πληκτρολογίου",
  "shortcut.add": "Προσθήκη συντόμευσης",
  "shortcut.remove": "Αφαίρεση συντόμευσης",
  "shortcut.added": "Η συντόμευση προστέθηκε",
  "shortcut.removed": "Η συντόμευση αφαιρέθηκε",
  "shortcut.list": "Συντομεύσεις",
  "shortcut.open": "Άνοιγμα: {name}",
  "row.pin": "Καρφίτσωμα συνομιλίας",
  "row.unpin": "Ξεκαρφίτσωμα συνομιλίας",
  "row.markRead": "Σήμανση ως αναγνωσμένης",
  "row.markUnread": "Σήμανση ως μη αναγνωσμένης",
  "row.archive": "Αρχειοθέτηση συνομιλίας",
  "row.unarchive": "Αφαίρεση από τα αρχειοθετημένα",
  "row.delete": "Διαγραφή συνομιλίας",
  "row.options": "Επιλογές: {name}",
  "swipe.pin": "Καρφίτσωμα",
  "swipe.unpin": "Ξεκαρφίτσωμα",
  "swipe.archive": "Αρχειοθέτηση",
  "swipe.restore": "Επαναφορά",
  "empty.title": "Δεν υπάρχουν ακόμη συνομιλίες",
  "empty.text": "Βρείτε κάποιον στο Parley με το όνομα, το όνομα χρήστη ή τον αριθμό τηλεφώνου του για να ξεκινήσετε μια συνομιλία.",
  "empty.action": "Βρείτε κάποιον",
  "empty.noMatch": "Δεν υπάρχουν συνομιλίες που να ταιριάζουν με το «{query}».",
  "empty.archived": "Δεν υπάρχουν αρχειοθετημένες συνομιλίες.",
  "empty.locked": "Δεν υπάρχουν κλειδωμένες συνομιλίες.",
  "empty.filter": "Δεν υπάρχουν συνομιλίες σε αυτό το φίλτρο.",
  "desktop.title": "Το Parley για υπολογιστή",
  "desktop.hint": "Επιλέξτε μια συνομιλία για να ξεκινήσετε. Χρησιμοποιήστε {keys} για να αναζητήσετε σε όλες τις συνομιλίες και τα μηνύματα.",
  "desktop.signedIn": "Έχετε συνδεθεί ως {name}",
  "keys.ctrl": "Ctrl",
  "keys.alt": "Alt",
  "keys.shift": "Shift",
  "keys.enter": "Enter",
  "keys.esc": "Esc",
  "keys.space": "Διάστημα",
  "new.search": "Όνομα, όνομα χρήστη ή τηλέφωνο",
  "new.broadcastHint": "Ένα μήνυμα, που στέλνεται ξεχωριστά στον καθένα",
  "new.contacts": "Οι επαφές σας",
  "new.opening": "Άνοιγμα…",
  "new.onParley": "Στο Parley",
  "new.noMatch": "Κανείς στο Parley δεν ταιριάζει με αυτό. Ελέγξτε την ορθογραφία ή ζητήστε του το όνομα χρήστη του.",
  "new.emptyText": "Αναζητήστε με όνομα, όνομα χρήστη ή αριθμό τηλεφώνου. Χρειάζεται λογαριασμός στο Parley για να συνομιλήσετε.",
  "group.search": "Αναζήτηση ατόμων",
  "group.selected": "Επιλεγμένα",
  "group.hint": "Αναζητήστε άτομα στο Parley για να τα προσθέσετε. Μπορείτε να προσθέσετε μόνο άτομα που έχουν λογαριασμό.",
  "group.choose": "Επιλέξτε τουλάχιστον ένα άτομο",
  "group.name": "Όνομα ομάδας",
  "group.description": "Περιγραφή (προαιρετικό)",
  "group.inCommunity": "Αυτή η ομάδα θα ανήκει στην κοινότητα «{name}».",
  "group.members_one": "Μέλη · {count}",
  "group.members_other": "Μέλη · {count}",
  "group.creating": "Δημιουργία…",
  "group.create": "Δημιουργία ομάδας",
  "group.created": "Η ομάδα «{name}» δημιουργήθηκε",
  "starredEmpty.title": "Δεν υπάρχουν μηνύματα με αστέρι",
  "starredEmpty.text": "Πατήστε παρατεταμένα ένα μήνυμα και μετά επιλέξτε Αστέρι. Θα εμφανιστεί εδώ.",
  starredUnstar: "Αφαίρεση αστεριού",
  "nav.label": "Κύριο",
  "nav.chats": "Συνομιλίες",
  "nav.people": "Άνθρωποι",
  "nav.updates": "Ενημερώσεις",
  "nav.groups": "Ομάδες",
  "nav.calls": "Κλήσεις",
  "nav.settings": "Ρυθμίσεις",
  "nav.updatesNew": "{label}, νέες ενημερώσεις",
  "nav.badgeMax": "{count}+",
  "nav.profile": "Το προφίλ σας",
  "nav.search": "Αναζήτηση (Ctrl K)",
  "nav.themeLight": "Θέμα: φωτεινό",
  "nav.themeDark": "Θέμα: σκοτεινό",
  "nav.newChat": "Έναρξη νέας συνομιλίας",
  "connection.connecting": "Σύνδεση…",
  "connection.waiting": "Αναμονή για δίκτυο",
  "connection.back": "Συνδέθηκε",
  "nav.unread_one": "{label}, {count} μη αναγνωσμένο μήνυμα",
  "nav.unread_other": "{label}, {count} μη αναγνωσμένα μηνύματα",
  "palette.placeholder": "Αναζήτηση συνομιλιών και μηνυμάτων",
  "palette.noMessages": "Δεν υπάρχουν ακόμη μηνύματα",
  "palette.fromYou": "Εσείς: {text}",
  "palette.contact": "Επαφή",
  "palette.group": "Ομάδα",
  "palette.messageIn": "{chat} · {sender}",
  "palette.noMatch": "Τίποτα δεν ταιριάζει με το «{query}».",
  "palette.move": "μετακίνηση",
  "palette.open": "άνοιγμα",
  "palette.toggle": "εναλλαγή",
  "alert.locked": "Νέο μήνυμα σε κλειδωμένη συνομιλία",
  "alert.newMessage": "Νέο μήνυμα",
  "alert.mentioned": "{name} σας ανέφερε στη συνομιλία «{chat}»",
  "alert.fromSender": "{name}: {text}",
  "refreshed": "Ενημερωμένο",
  "search.archived": "Αναζήτηση αρχειοθετημένων συνομιλιών",
  "search.messages": "Μηνύματα",
  "swipe.mute": "Σίγαση",
  "swipe.unmute": "Κατάργηση σίγασης",
  "swipe.read": "Αναγνωσμένο",
  "swipe.unread": "Μη αναγνωσμένο",
  archivedKeep: "Αυτές οι συνομιλίες παραμένουν αρχειοθετημένες όταν φτάνουν νέα μηνύματα.",
  archivedReturn: "Μια συνομιλία επιστρέφει στις Συνομιλίες όταν φτάνει νέο μήνυμα.",
  "palette.recent": "Πρόσφατες συνομιλίες",
  resizeList: "Αλλαγή μεγέθους λίστας συνομιλιών",
  "empty.showAll": "Εμφάνιση όλων των συνομιλιών",
  "feedback.title": "Αναφορά σφάλματος",
  "feedback.intro": "Πείτε μας τι πήγε στραβά",
  "feedback.category": "Τι αφορά;",
  "feedback.optional": "Προαιρετικό",
  "feedback.label": "Τι συνέβη;",
  "feedback.placeholder": "Για παράδειγμα: αφού αρχειοθέτησα μια συνομιλία, η λίστα σταμάτησε να κυλά.",
  "feedback.tooShort": "Προσθέστε μερικές λέξεις για το τι συνέβη.",
  "feedback.limit": "Έχετε στείλει αρκετές αναφορές την τελευταία ώρα. Δοκιμάστε ξανά λίγο αργότερα.",
  "feedback.note": "Στέλνεται μαζί με την οθόνη που βλέπατε και το πρόγραμμα περιήγησής σας, ποτέ όμως τα μηνύματά σας.",
  "feedback.send": "Αποστολή αναφοράς",
  "feedback.sending": "Αποστολή…",
  "feedback.thanksTitle": "Ευχαριστούμε που μας το είπατε",
  "feedback.thanksText": "Η αναφορά σας έφτασε στην ομάδα του Parley. Τις διαβάζουμε όλες.",
  "feedback.cat.messages": "Μηνύματα",
  "feedback.cat.chats": "Λίστα συνομιλιών",
  "feedback.cat.calls": "Κλήσεις",
  "feedback.cat.groups": "Ομάδες",
  "feedback.cat.looks": "Φαίνεται λάθος",
  "feedback.cat.slow": "Αργό ή κολλημένο",
  "feedback.cat.other": "Κάτι άλλο",
  "nav.feedback": "Σχόλια",
  "nav.themeCurrent": "Τρέχον",
  "menu.archive": "Αρχειοθετημένες συνομιλίες",
  "menu.allReadDone": "Όλες οι συνομιλίες σημάνθηκαν ως αναγνωσμένες",
  "menu.allReadAlready": "Έχετε δει όλα τα μηνύματα",
  "nav.theme": "Θέμα",
  "nav.themeLightShort": "Φωτεινό",
  "nav.themeDarkShort": "Σκοτεινό",
  "recordingVideo": "εγγράφει βίντεο",
  "recordingVideoNames_one": "{names} εγγράφει βίντεο",
  "recordingVideoNames_other": "{names} εγγράφουν βίντεο",
  "new.scanQr": "Σάρωση κωδικού QR",
  "new.scanQrHint": "Στείλτε μήνυμα σε κάποιον σαρώνοντας τον κωδικό του",
  "contactLink.message": "Μήνυμα",
  "contactLink.opening": "Άνοιγμα…",
  "contactLink.notNow": "Όχι τώρα",
  "contactLink.self": "Αυτός είναι ο δικός σας κωδικός QR. Οι άλλοι τον σαρώνουν για να σας στείλουν μήνυμα.",
  "contactLink.signedOut": "Συνδεθείτε στο Parley για να στείλετε μήνυμα στον/στην {name}.",
  "contactLink.invalidTitle": "Αυτός ο κωδικός QR δεν ισχύει πια",
  "contactLink.invalidText": "Μπορεί να έχει γίνει επαναφορά του. Ζητήστε από το άτομο τον τρέχοντα κωδικό ή σύνδεσμό του.",
  "contactLink.openParley": "Άνοιγμα του Parley",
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
