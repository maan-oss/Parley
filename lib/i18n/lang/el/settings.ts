import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const el: Translation<typeof en> = {
  "appLock.biometric": "Ξεκλείδωμα με δακτυλικό αποτύπωμα ή πρόσωπο",
  "appLock.useBiometric": "Χρήση δακτυλικού αποτυπώματος ή προσώπου",
  "appLock.biometricReason": "Ξεκλείδωμα του Parley",
  "import.media.clear": "Εκκαθάριση πολυμέσων",
  "import.media.clearTitle": "Να διαγραφούν τα πολυμέσα από όλες τις συσκευές σας;",
  "import.media.clearText": "Οι φωτογραφίες, τα βίντεο και τα αρχεία αυτής της συνομιλίας θα αφαιρεθούν από όλες τις συσκευές σας. Τα μηνύματα παραμένουν.",
  "import.media.clearConfirm": "Εκκαθάριση πολυμέσων",
  "import.media.cleared": "Τα πολυμέσα διαγράφηκαν",
  "import.contacts.title": "Επαφές από αρχείο",
  "import.contacts.text": "Χρησιμοποιήστε ένα αρχείο επαφών (.vcf) από το τηλέφωνό σας, το iCloud ή τις Google Contacts.",
  "import.contacts.choose": "Επιλέξτε αρχείο επαφών",
  "import.contacts.count_one": "{count} επαφή με αριθμό",
  "import.contacts.count_other": "{count} επαφές με αριθμό",
  "import.contacts.find": "Αναζήτηση στο Parley",
  "import.contacts.error": "Αυτό το αρχείο δεν έχει επαφές με αριθμό.",
  "import.row.title": "Εισαγωγή συνομιλιών",
  "import.row.sub": "Μεταφορά συνομιλιών από WhatsApp ή Telegram",
  "import.title": "Εισαγόμενες συνομιλίες",
  "import.empty.title": "Δεν υπάρχουν εισαγόμενες συνομιλίες",
  "import.empty.text": "Οι συνομιλίες που εισάγετε είναι κρυπτογραφημένες από άκρο σε άκρο. Εμφανίζονται σε όλες τις συσκευές σας και το Parley δεν μπορεί να τις διαβάσει.",
  "import.count_one": "{count} μήνυμα",
  "import.count_other": "{count} μηνύματα",
  "import.files_one": "{count} αρχείο",
  "import.files_other": "{count} αρχεία",
  "import.choose": "Επιλέξτε ένα αρχείο",
  "import.another": "Επιλέξτε άλλο αρχείο",
  "import.reading": "Ανάγνωση αρχείου…",
  "import.review.title": "Επιλέξτε τι θα εισαχθεί",
  "import.review.text": "Επιλέξτε τις συνομιλίες που θέλετε να εισαγάγετε. Έπειτα επιλέξτε το όνομά σας σε καθεμία.",
  "import.review.me": "Ποιο όνομα είστε εσείς;",
  "import.review.notSure": "Δεν είμαι σίγουρος",
  "import.review.import_one": "Εισαγωγή {count} συνομιλίας",
  "import.review.import_other": "Εισαγωγή {count} συνομιλιών",
  "import.review.none": "Επιλέξτε μια συνομιλία",
  "import.saving": "Εισαγωγή… {done} από {total}",
  "import.done.title": "Οι συνομιλίες εισήχθησαν",
  "import.done.text": "Είναι εδώ τώρα και φτάνουν στις άλλες συσκευές σας καθώς συγχρονίζονται.",
  "import.missing_one": "{count} αρχείο δεν υπήρχε στην εξαγωγή, οπότε δεν μπορεί να εμφανιστεί.",
  "import.missing_other": "{count} αρχεία δεν υπήρχαν στην εξαγωγή, οπότε δεν μπορούν να εμφανιστούν.",
  "import.error.notExport": "Αυτό δεν είναι εξαγωγή από WhatsApp ή Telegram.",
  "import.error.read": "Το Parley δεν μπόρεσε να διαβάσει αυτό το αρχείο.",
  "import.viewer.note": "Κρυπτογραφημένο από άκρο σε άκρο. Το Parley δεν μπορεί να διαβάσει αυτές τις συνομιλίες και εμφανίζονται σε όλες τις συσκευές σας.",
  "import.syncing": "Αποστολή στις άλλες συσκευές σας…",
  "import.media.missing": "Δεν υπάρχει στην εξαγωγή",
  "import.media.open": "Άνοιγμα",
  "import.remove": "Αφαίρεση συνομιλίας",
  "import.remove.title": "Αφαίρεση αυτής της συνομιλίας;",
  "import.remove.text": "Αφαιρείται από αυτή τη συσκευή και από τις άλλες συσκευές σας. Το αρχείο εξαγωγής σας δεν αλλάζει.",
  "import.remove.confirm": "Αφαίρεση",
  "import.how.title": "Πώς να εξαγάγετε",
  "import.how.whatsapp": "Στο WhatsApp, ανοίξτε τη συνομιλία και επιλέξτε Εξαγωγή συνομιλίας. Επιλέξτε Συμπερίληψη πολυμέσων για να εισάγετε φωτογραφίες και φωνητικά μηνύματα, και μετά αποθηκεύστε το αρχείο.",
  "import.how.telegram": "Στο Telegram Desktop, επιλέξτε Εξαγωγή ιστορικού συνομιλίας και επιλέξτε JSON. Έπειτα επιλέξτε εδώ αυτό το αρχείο.",
  "chats.showUpdates": "Εμφάνιση ενημερώσεων",
  "chats.showUpdatesOn": "Οι ενημερώσεις εμφανίζονται στη λίστα συνομιλιών σας",
  "chats.showUpdatesOff": "Οι ενημερώσεις είναι κρυφές από τη λίστα συνομιλιών σας",
  "notify.testAlert": "Αποστολή δοκιμαστικής ειδοποίησης",
  "notify.testAlertSub": "Στέλνεται μία σε καθεμία από τις συσκευές σας",
  "notify.testAlertOff": "Ενεργοποιήστε πρώτα τις ειδοποιήσεις παραπάνω",
  "notify.testAlertSend": "Αποστολή",
  "notify.testSent": "Η δοκιμαστική ειδοποίηση στάλθηκε. Θα πρέπει να φτάσει σε λίγα δευτερόλεπτα.",
  "notify.testNone": "Δεν έχει ρυθμιστεί ακόμη καμία συσκευή για ειδοποιήσεις.",
  "notify.testBody": "Οι ειδοποιήσεις λειτουργούν σε αυτή τη συσκευή.",
  "privacy.messagesQuestion": "Ποιος μπορεί να σας στείλει μήνυμα",
  "privacy.messagesNote": "Someone who can’t message you is told when they try to start a chat.", // en
  "privacy.noMessagesSub": "Κανείς δεν μπορεί να ξεκινήσει συνομιλία μαζί σας",
  "backup.sub": "Κρατήστε τα μηνύματά σας σε ένα αρχείο που ανοίγει μόνο με τη φράση πρόσβασής σας",
  "backup.saveTitle": "Αποθήκευση αντιγράφου ασφαλείας",
  "backup.saveBody": "Το Parley γράφει τα μηνύματα που έχει διαβάσει αυτό το πρόγραμμα περιήγησης σε ένα αρχείο και το κρυπτογραφεί με τη φράση πρόσβασής σας. Το Parley δεν κρατά το αρχείο. Αν χάσετε τη φράση πρόσβασης, το αντίγραφο δεν μπορεί να ανοιχτεί.",
  "backup.passphrase": "Φράση πρόσβασης",
  "backup.again": "Πληκτρολογήστε την ξανά",
  "backup.save": "Αποθήκευση αντιγράφου",
  "backup.saving": "Δημιουργία αντιγράφου ασφαλείας…",
  "backup.saved_one": "Αποθηκεύτηκε αντίγραφο ασφαλείας {count} μηνύματος.",
  "backup.saved_other": "Αποθηκεύτηκε αντίγραφο ασφαλείας {count} μηνυμάτων.",
  "backup.restoreTitle": "Επαναφορά αντιγράφου ασφαλείας",
  "backup.restoreBody": "Επιλέξτε ένα αρχείο αντιγράφου ασφαλείας και εισαγάγετε τη φράση πρόσβασής του. Τα μηνύματα επιστρέφουν σε αυτό το πρόγραμμα περιήγησης και η σελίδα φορτώνει ξανά.",
  "backup.file": "Αρχείο αντιγράφου ασφαλείας",
  "backup.restore": "Επαναφορά",
  "backup.restoring": "Επαναφορά…",
  "backup.restored_one": "Επαναφέρθηκε {count} μήνυμα. Φόρτωση…",
  "backup.restored_other": "Επαναφέρθηκαν {count} μηνύματα. Φόρτωση…",
  back: "Επιστροφή στις ρυθμίσεις",
  title: "Ρυθμίσεις",
  "section.account": "Λογαριασμός",
  "section.privacy": "Απόρρητο",
  "section.devices": "Συνδεδεμένες συσκευές",
  "section.chats": "Συνομιλίες",
  "section.notifications": "Ειδοποιήσεις",
  "section.appearance": "Appearance preferences", // en
  "section.accessibility": "Προσβασιμότητα",
  "section.storage": "Τα δεδομένα σας",
  "section.help": "Βοήθεια και πληροφορίες",
  "section.notFound": "Δεν βρέθηκε",
  "section.missing": "Αυτή η σελίδα ρυθμίσεων δεν υπάρχει.",
  "appearance.theme": "Θέμα",
  "appearance.themeLight": "Φωτεινό",
  "appearance.themeDark": "Σκοτεινό",
  "appearance.languageHint": "Τα μενού και οι ετικέτες αλλάζουν αμέσως. Τα μηνύματα μένουν στη γλώσσα στην οποία γράφτηκαν.",
  "home.aboutEmpty": "Προσθέστε μια γραμμή για εσάς",
  "home.accountSub": "Φωτογραφία, όνομα, όνομα χρήστη, τηλέφωνο, κωδικός πρόσβασης, τα δεδομένα σας",
  "home.privacySub": "Τελευταία εμφάνιση, φωτογραφία, σχετικά, ομάδες, κατάσταση, αποδείξεις ανάγνωσης, αποκλεισμένα άτομα",
  "home.devicesSub": "Πού είστε συνδεδεμένοι, σύνδεση νέας συσκευής",
  "home.chatsSub": "Νέες συνομιλίες, αρχειοθέτηση, πολυμέσα, κλειδωμένες συνομιλίες",
  "home.notificationsSub": "Μηνύματα, ομάδες, κλήσεις, ήχος μηνυμάτων",
  "home.accessibilitySub": "Κίνηση, μέγεθος κειμένου, αντίθεση",
  "home.helpSub": "Ερωτήσεις, συντομεύσεις πληκτρολογίου, τι δεν κάνει ακόμη το Parley",
  "home.signOut": "Αποσύνδεση",
  "home.signingOut": "Αποσύνδεση…",
  "home.signOutTitle": "Αποσύνδεση από το Parley;",
  "home.signOutBody": "Αυτό το πρόγραμμα περιήγησης θα ξεχάσει τις συνομιλίες και τα κλειδιά σας. Μπορείτε να συνδεθείτε ξανά όποτε θέλετε.",
  "home.signOutAction": "Αποσύνδεση",
  "home.signedInAs": "Συνδεδεμένος/η ως {handle}",
  "account.photoUpdated": "Η φωτογραφία προφίλ ενημερώθηκε",
  "account.photoRemoved": "Η φωτογραφία προφίλ αφαιρέθηκε",
  "account.name": "Όνομα",
  "account.about": "Σχετικά",
  "account.saveProfile": "Αποθήκευση προφίλ",
  "account.profileSaved": "Το προφίλ αποθηκεύτηκε",
  "account.saving": "Αποθήκευση…",
  "profile.editName": "Επεξεργασία ονόματος",
  "profile.editAbout": "Επεξεργασία σχετικά με εσάς",
  "profile.addAbout": "Προσθέστε μια γραμμή για εσάς",
  "profile.hint": "Πατήστε το όνομα, τη γραμμή σας ή το banner σας για να το αλλάξετε.",
  "profile.bannerUpdated": "Το banner ενημερώθηκε",
  "profile.bannerRemoved": "Το banner αφαιρέθηκε",
  "bump.open": "Bump για κοινοποίηση",
  "bump.title": "Bump για κοινοποίηση",
  "bump.listenTitle": "Ακουμπήστε τα τηλέφωνα μεταξύ τους",
  "bump.timeout": "Κανένα τηλέφωνο δεν ήρθε αρκετά κοντά",
  "bump.again": "Δοκιμάστε ξανά",
  "bump.noSound": "Αυτό το πρόγραμμα περιήγησης δεν μπορεί να κάνει κοινοποίηση μέσω ήχου",
  "bump.micOff": "Επιτρέψτε το μικρόφωνο για να κάνει το Parley bump",
  "bump.save": "Αποθήκευση επαφής",
  "bump.notNow": "Όχι τώρα",
  "bump.saved": "Αποθηκεύτηκε στις επαφές σας",
  "username.title": "Όνομα χρήστη",
  "username.changed": "Το όνομα χρήστη σας είναι τώρα {handle}",
  "username.wait": "Αλλάξατε πρόσφατα το όνομα χρήστη σας. Μπορείτε να το αλλάξετε ξανά στις {date}.",
  "username.invalid": "Χρησιμοποιήστε 3 έως 24 πεζά γράμματα, αριθμούς, τελείες ή κάτω παύλες.",
  "username.rules": "3 έως 24 πεζά γράμματα, αριθμούς, τελείες ή κάτω παύλες. Μπορείτε να αλλάξετε το όνομα χρήστη μία φορά κάθε 14 ημέρες.",
  "username.change": "Αλλαγή ονόματος χρήστη",
  "phone.title": "Αριθμός τηλεφώνου",
  "phone.placeholder": "Προαιρετικό, π.χ. +61 400 000 000",
  "phone.hint": "Τα άτομα μπορούν να σας βρουν με τον αριθμό σας όταν αναζητούν στο Parley. Ο αριθμός σας δεν εμφανίζεται ποτέ στα αποτελέσματα αναζήτησης.",
  "phone.save": "Αποθήκευση αριθμού",
  "phone.saved": "Ο αριθμός τηλεφώνου αποθηκεύτηκε",
  "phone.removed": "Ο αριθμός τηλεφώνου αφαιρέθηκε",
  "password.title": "Κωδικός πρόσβασης",
  "password.mismatch": "Οι νέοι κωδικοί πρόσβασης δεν ταιριάζουν.",
  "password.changed": "Ο κωδικός πρόσβασης άλλαξε. Οι άλλες συσκευές αποσυνδέθηκαν.",
  "password.current": "Τρέχων κωδικός πρόσβασης",
  "password.newPlaceholder": "Νέος κωδικός πρόσβασης ({min} ή περισσότεροι χαρακτήρες)",
  "password.new": "Νέος κωδικός πρόσβασης",
  "password.againPlaceholder": "Πληκτρολογήστε ξανά τον νέο κωδικό πρόσβασης",
  "password.confirm": "Επιβεβαίωση νέου κωδικού πρόσβασης",
  "password.changing": "Αλλαγή…",
  "password.change": "Αλλαγή κωδικού πρόσβασης",
  "twoStep.title": "Επαλήθευση σε δύο βήματα",
  "passkeys.title": "Κλειδιά πρόσβασης",
  "passkeys.intro": "Συνδεθείτε με το δακτυλικό σας αποτύπωμα, το πρόσωπό σας ή το κλείδωμα οθόνης αντί για τον κωδικό πρόσβασης.",
  "passkeys.none": "Δεν υπάρχουν ακόμη κλειδιά πρόσβασης.",
  "passkeys.addedOn": "Προστέθηκε στις {date}",
  "passkeys.lastUsed": "Χρησιμοποιήθηκε τελευταία φορά {date}",
  "passkeys.neverUsed": "Δεν έχει χρησιμοποιηθεί ακόμη",
  "passkeys.namePlaceholder": "Ονομάστε αυτό το κλειδί πρόσβασης",
  "passkeys.add": "Προσθήκη κλειδιού πρόσβασης",
  "passkeys.remove": "Αφαίρεση",
  "passkeys.removeTitle": "Αφαίρεση αυτού του κλειδιού πρόσβασης;",
  "passkeys.removeText": "Δεν θα μπορείτε πια να συνδεθείτε με αυτό.",
  "passkeys.removed": "Το κλειδί πρόσβασης αφαιρέθηκε",
  "passkeys.added": "Το κλειδί πρόσβασης προστέθηκε",
  "passkeys.unsupported": "Αυτό το πρόγραμμα περιήγησης δεν μπορεί να χρησιμοποιήσει κλειδιά πρόσβασης.",
  "passkeys.defaultName": "Κλειδί πρόσβασης",
  "twoStep.turnedOn": "Η επαλήθευση σε δύο βήματα είναι ενεργή",
  "twoStep.turnedOff": "Η επαλήθευση σε δύο βήματα είναι ανενεργή",
  "twoStep.checking": "Έλεγχος…",
  "twoStep.onText": "Ενεργή. Η σύνδεση απαιτεί κωδικό από την εφαρμογή ταυτοποίησής σας.",
  "twoStep.yourPassword": "Ο κωδικός πρόσβασής σας",
  "twoStep.passwordLabel": "Κωδικός πρόσβασης για απενεργοποίηση της επαλήθευσης σε δύο βήματα",
  "twoStep.turnOff": "Απενεργοποίηση",
  "twoStep.turnOffButton": "Απενεργοποίηση επαλήθευσης σε δύο βήματα",
  "twoStep.setupText": "Add this key to an authenticator app, then enter the six-digit code it shows.", // en
  "twoStep.copyKey": "Αντιγραφή κλειδιού ρύθμισης",
  "twoStep.keyCopied": "Το κλειδί ρύθμισης αντιγράφηκε",
  "twoStep.codePlaceholder": "Εξαψήφιος κωδικός",
  "twoStep.codeLabel": "Κωδικός από την εφαρμογή σας",
  "twoStep.turnOn": "Ενεργοποίηση",
  "twoStep.offText": "Ανενεργή. Προσθέστε ένα δεύτερο βήμα για σύνδεση από νέα συσκευή.",
  "twoStep.setUp": "Ρύθμιση",
  "recovery.title": "Κωδικός ανάκτησης",
  "recovery.created": "Δημιουργήθηκε νέος κωδικός ανάκτησης. Ο παλιός δεν ισχύει πια.",
  "recovery.text": "Χρησιμοποιήστε αυτόν τον κωδικό με το όνομα χρήστη σας για να επαναφέρετε έναν ξεχασμένο κωδικό πρόσβασης. Η δημιουργία νέου κωδικού κάνει τον παλιό να σταματήσει να λειτουργεί.",
  "recovery.passwordLabel": "Κωδικός πρόσβασης για δημιουργία νέου κωδικού ανάκτησης",
  "recovery.createCode": "Δημιουργία νέου κωδικού",
  "recovery.createNew": "Δημιουργία νέου κωδικού ανάκτησης",
  "recovery.sheetTitle": "Ο νέος σας κωδικός ανάκτησης",
  "recovery.sheetText": "Γράψτε τον και φυλάξτε τον κάπου ασφαλές. Δεν θα εμφανιστεί ξανά.",
  "recovery.saved": "Τον αποθήκευσα",
  "data.download": "Λήψη των δεδομένων μου",
  "data.downloadSub": "Ένα ZIP με τις συνομιλίες, τις κλήσεις, τις ενημερώσεις, τις ρυθμίσεις και τα πολυμέσα σας",
  "deleteAccount.row": "Διαγραφή λογαριασμού",
  "deleteAccount.rowSub": "Αφαιρεί το προφίλ σας, τις συνομιλίες που ξεκινήσατε και τα δεδομένα σας",
  "deleteAccount.title": "Διαγραφή του λογαριασμού σας;",
  "deleteAccount.body": "Αυτό δεν μπορεί να αναιρεθεί. Αποχωρείτε από κάθε ομάδα, τα μηνύματά σας αφαιρούνται από τις συνομιλίες, και οι επαφές σας βλέπουν «Διαγραμμένος λογαριασμός» στη θέση σας.",
  "deleteAccount.name": "Διαγραμμένος λογαριασμός",
  "deleteAccount.passwordLabel": "Κωδικός πρόσβασης για διαγραφή λογαριασμού",
  "deleteAccount.keep": "Διατήρηση λογαριασμού",
  "deleteAccount.deleting": "Διαγραφή…",
  "visibility.everyone": "Όλοι",
  "visibility.contacts": "Οι επαφές μου",
  "visibility.nobody": "Κανείς",
  "privacy.lastSeen": "Τελευταία εμφάνιση στο διαδίκτυο",
  "privacy.lastSeenQuestion": "Ποιος μπορεί να βλέπει πότε ήσασταν τελευταία φορά online",
  "privacy.lastSeenNote": "Choosing Nobody also hides other people’s last-seen times from you.", // en
  "privacy.photo": "Φωτογραφία προφίλ",
  "privacy.photoQuestion": "Ποιος μπορεί να βλέπει τη φωτογραφία προφίλ σας",
  "privacy.about": "Σχετικά",
  "privacy.aboutQuestion": "Ποιος μπορεί να βλέπει τη γραμμή σας «σχετικά»",
  "privacy.groups": "Ομάδες",
  "privacy.groupsQuestion": "Ποιος μπορεί να σας προσθέσει σε ομάδες",
  "privacy.groupsNote": "Anyone who can’t add you can send you a link to join instead.", // en
  "privacy.calls": "Κλήσεις",
  "privacy.silenceCalls": "Σίγαση άγνωστων καλούντων",
  "privacy.silenceCallsSub": "They don’t ring and show as missed calls.", // en
  "privacy.messages": "Μηνύματα",
  "privacy.readReceipts": "Αποδείξεις ανάγνωσης",
  "privacy.readReceiptsSub": "Μπλε σημάδια όταν έχετε διαβάσει ένα μήνυμα",
  "privacy.typing": "Ένδειξη πληκτρολόγησης",
  "privacy.typingSub": "Επιτρέψτε στους άλλους να βλέπουν πότε πληκτρολογείτε",
  "privacy.blocked": "Αποκλεισμένα ({count})",
  "privacy.noneBlocked": "Κανείς δεν είναι αποκλεισμένος",
  "privacy.unknownPerson": "Άγνωστο άτομο",
  "privacy.unblocked": "Ο αποκλεισμός αφαιρέθηκε",
  "devices.title": "Χρήση του Parley σε άλλο πρόγραμμα περιήγησης",
  "devices.text": "Εμφανίστε έναν κωδικό εδώ, σαρώστε ή πληκτρολογήστε τον εκεί, και μετά επιτρέψτε τον. Δεν χρειάζεται κωδικός πρόσβασης στο νέο πρόγραμμα περιήγησης.",
  "devices.signedIn": "Συνδεδεμένες",
  "devices.thisDevice": "{device} · αυτή η συσκευή",
  "devices.activeNow": "Ενεργή τώρα · από {since}",
  "devices.lastActive": "Τελευταία ενεργή {when} · από {since}",
  "devices.signOut": "Αποσύνδεση {device}",
  "devices.signedOut": "Αποσυνδεθήκατε από εκείνη τη συσκευή",
  "devices.othersTitle": "Αποσύνδεση των άλλων συσκευών;",
  "devices.othersBody": "Παντού εκτός από αυτή τη συσκευή, θα χρειαστεί να συνδεθείτε ξανά.",
  "devices.othersAction": "Αποσύνδεση των άλλων",
  "devices.othersDone": "Οι άλλες συσκευές αποσυνδέθηκαν",
  "devices.signOutAll": "Αποσύνδεση από όλες τις άλλες συσκευές",
  "devices.label": "{browser} σε {os}",
  "devices.browser": "Πρόγραμμα περιήγησης",
  "devices.unknownOs": "Άγνωστη συσκευή",
  "timer.off": "Ανενεργό",
  "timer.offSub": "Τα μηνύματα μένουν έως ότου κάποιος τα διαγράψει",
  "timer.24h": "24 ώρες",
  "timer.24hSub": "Τα μηνύματα εξαφανίζονται μετά από μία ημέρα",
  "timer.7d": "7 ημέρες",
  "timer.7dSub": "Τα μηνύματα εξαφανίζονται μετά από μία εβδομάδα",
  "timer.90d": "90 ημέρες",
  "timer.90dSub": "Τα μηνύματα εξαφανίζονται μετά από τρεις μήνες",
  "chats.display": "Εμφάνιση",
  "chats.enterSends": "Το Enter στέλνει",
  "chats.enterSendsSub": "Σε υπολογιστή: το Enter στέλνει, το Shift+Enter προσθέτει γραμμή",
  "chats.listOpensOn": "Η λίστα συνομιλιών ανοίγει στο",
  "chats.newChats": "Νέες συνομιλίες",
  "chats.timer": "Προεπιλεγμένα εξαφανιζόμενα μηνύματα",
  "chats.timerOffSub": "Ανενεργό. Οι νέες συνομιλίες κρατούν τα μηνύματά τους",
  "chats.timerOn": "Οι νέες συνομιλίες ξεκινούν με {length}",
  "chats.timerOff": "Οι νέες συνομιλίες κρατούν τα μηνύματά τους",
  "chats.timerNote": "Each chat can change its own timer from its info screen.", // en
  "chats.archive": "Αρχειοθέτηση",
  "chats.keepArchived": "Διατήρηση των συνομιλιών αρχειοθετημένων",
  "chats.keepArchivedOn": "Τα νέα μηνύματα δεν τις βγάζουν από το αρχείο",
  "chats.keepArchivedOff": "Τα νέα μηνύματα τις επαναφέρουν",
  "chats.links": "Σύνδεσμοι",
  "chats.linkPreviews": "Προεπισκοπήσεις συνδέσμων",
  "chats.linkPreviewsOn": "Κάρτες για συνδέσμους ιστού στις συνομιλίες",
  "chats.linkPreviewsOff": "Χωρίς κάρτες, και δεν ανακτάται τίποτα για συνδέσμους που στέλνετε",
  "chats.voiceTranscripts": "Μεταγραφές φωνητικών μηνυμάτων",
  "chats.voiceTranscriptsOn": "Τα φωνητικά μηνύματα αποστέλλονται με γραπτή εκδοχή.",
  "chats.voiceTranscriptsOff": "Τα φωνητικά μηνύματα αποστέλλονται χωρίς γραπτή εκδοχή.",
  "chats.voiceTranscriptsNote": "Chrome and Edge send the audio to their speech service. Other browsers send no text.", // en
  "chats.linkPreviewsNote": "Parley’s server fetches each link once to make its card.", // en
  "chats.history": "Ιστορικό",
  "chats.clearAll": "Εκκαθάριση όλων των συνομιλιών",
  "chats.clearAllSub": "Αδειάζει κάθε συνομιλία. Οι συνομιλίες μένουν στη λίστα σας.",
  "chats.clearAllTitle": "Εκκαθάριση όλων των συνομιλιών;",
  "chats.clearAllBody": "Κάθε μήνυμα αφαιρείται από τις συνομιλίες σας. Οι ομάδες και οι επαφές μένουν.",
  "chats.clearAllAction": "Εκκαθάριση όλων",
  "chats.cleared": "Όλες οι συνομιλίες εκκαθαρίστηκαν",
  "locked.count_one": "{count} συνομιλία, ανοίγει με το PIN σας",
  "locked.count_other": "{count} συνομιλίες, ανοίγουν με το PIN σας",
  "locked.none": "Καμία δεν είναι κλειδωμένη αυτή τη στιγμή",
  "locked.start": "Κλειδώστε μια συνομιλία από την οθόνη πληροφοριών της για να ξεκινήσετε",
  "locked.show": "Εμφάνιση στη λίστα συνομιλιών",
  "locked.showOn": "Μια γραμμή στην κορυφή των Συνομιλιών",
  "locked.showOff": "Ανοίγονται μόνο από εδώ",
  "locked.showLabel": "Εμφάνιση κλειδωμένων συνομιλιών στη λίστα συνομιλιών",
  "locked.changePin": "Αλλαγή PIN",
  "locked.changePinSub": "Το PIN που ανοίγει κάθε κλειδωμένη συνομιλία",
  "locked.turnOff": "Απενεργοποίηση κλειδώματος συνομιλιών",
  "locked.turnOffSub": "Ξεκλειδώνει κάθε συνομιλία και ξεχνά το PIN",
  "locked.currentPin": "Εισαγάγετε το τρέχον PIN σας",
  "locked.currentPinHint": "Αυτό που χρησιμοποιείτε για να ανοίγετε τις κλειδωμένες συνομιλίες.",
  "locked.newPin": "Επιλέξτε νέο PIN",
  "locked.newPinHint": "4 έως 6 ψηφία.",
  "locked.newPinAgain": "Πληκτρολογήστε ξανά το νέο PIN",
  "locked.pinChanged": "Το PIN άλλαξε",
  "locked.turnOffHint": "Κάθε κλειδωμένη συνομιλία επιστρέφει στις Συνομιλίες, και το PIN ξεχνιέται.",
  "locked.turnedOff": "Το κλείδωμα συνομιλιών είναι απενεργοποιημένο. Οι κλειδωμένες συνομιλίες επέστρεψαν στις Συνομιλίες.",
  "notify.desktopOn": "Οι ειδοποιήσεις επιφάνειας εργασίας είναι ενεργές",
  "notify.stayOff": "Οι ειδοποιήσεις παραμένουν ανενεργές",
  "notify.pushOn": "Οι ειδοποιήσεις είναι ενεργές σε αυτό το πρόγραμμα περιήγησης",
  "notify.pushOff": "Οι ειδοποιήσεις είναι ανενεργές σε αυτό το πρόγραμμα περιήγησης",
  "notify.closedOn": "Ενεργό σε αυτό το πρόγραμμα περιήγησης, ακόμη και όταν το Parley είναι κλειστό",
  "notify.closedOff": "Λάβετε μηνύματα και κλήσεις σε αυτό το πρόγραμμα περιήγησης όταν το Parley είναι κλειστό",
  "notify.blocked": "Αποκλεισμένο στις ρυθμίσεις ιστοτόπων του προγράμματος περιήγησης",
  "notify.closedUnsupported": "Αυτό το πρόγραμμα περιήγησης δεν μπορεί να δείξει ειδοποιήσεις όταν το Parley είναι κλειστό",
  "notify.messages": "Μηνύματα",
  "notify.messagesSub": "Νέα μηνύματα σε συνομιλίες μεταξύ δύο ατόμων",
  "notify.groups": "Ομάδες",
  "notify.groupsSub": "Νέα μηνύματα σε ομάδες και ανακοινώσεις",
  "notify.calls": "Κλήσεις",
  "notify.callsSub": "Εισερχόμενες φωνητικές και βιντεοκλήσεις",
  "notify.previews": "Εμφάνιση προεπισκοπήσεων",
  "notify.previewsSub": "Show the text of new messages in the alert", // en
  "notify.sounds": "Ήχοι",
  "notify.soundsSub": "Ένας ήχος με κάθε ειδοποίηση",
  "notify.permGranted": "Ενεργό όσο το Parley είναι ανοιχτό σε άλλη καρτέλα",
  "notify.permUnsupported": "Δεν υποστηρίζεται σε αυτό το πρόγραμμα περιήγησης",
  "notify.permDefault": "Επιτρέψτε τις ειδοποιήσεις για να εμφανίζονται όταν είστε αλλού",
  "notify.desktop": "Ειδοποιήσεις επιφάνειας εργασίας",
  "notify.allow": "Να επιτραπεί",
  "notify.on": "Ενεργές",
  "notify.off": "Ανενεργές",
  "notify.closed": "Ειδοποιήσεις όταν το Parley είναι κλειστό",
  "notify.sendFor": "Στείλτε μου ειδοποιήσεις για",
  "notify.tone": "Ήχος μηνυμάτων",
  "notify.play": "Αναπαραγωγή {tone}",
  "notify.toneOn": "Ακούγεται όταν φτάνει μήνυμα ενώ το Parley είναι ανοιχτό, εκτός αν αυτή η συνομιλία είναι στην οθόνη ή σε σίγαση.",
  "notify.toneOff": "Οι ήχοι είναι ανενεργοί, οπότε τα μηνύματα φτάνουν χωρίς ήχο. Ενεργοποιήστε τους Ήχους παραπάνω για να ακούσετε αυτόν τον ήχο.",
  "notify.footer": "Οι ειδοποιήσεις επιφάνειας εργασίας εμφανίζονται όσο το Parley είναι ανοιχτό σε καρτέλα στο παρασκήνιο. Οι ειδοποιήσεις όταν το Parley είναι κλειστό ορίζονται ανά πρόγραμμα περιήγησης. Στο iPhone και στο iPad, προσθέστε πρώτα το Parley στην αρχική οθόνη σας και μετά ενεργοποιήστε τις εκεί.",
  "tone.glass": "Γυαλί",
  "tone.glassHint": "Δύο φωτεινά χτυπήματα",
  "tone.pop": "Ποπ",
  "tone.popHint": "Ένας γρήγορος ανερχόμενος ήχος",
  "tone.chime": "Κουδούνι",
  "tone.chimeHint": "Τρεις ανερχόμενες νότες",
  "tone.drop": "Σταγόνα",
  "tone.dropHint": "Μια πέφτουσα σταγόνα νερού",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Αποθηκευμένα για τον λογαριασμό σας",
  "storage.chats": "Συνομιλίες",
  "storage.texts": "Μηνύματα κειμένου",
  "storage.media": "Φωτογραφίες, φωνητικά μηνύματα και αυτοκόλλητα",
  "storage.documents": "Έγγραφα",
  "storage.none": "Κανένα",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Ενημερώσεις κατάστασης",
  "storage.statusesValue": "{mine} δικές σας · {others} από άλλους",
  "storage.calls": "Εγγραφές ιστορικού κλήσεων",
  "storage.note": "Chats live on Parley’s server, so every device you sign in to shows them.", // en
  "a11y.motion": "Κίνηση και αντίθεση",
  "a11y.reduceMotion": "Μείωση κίνησης",
  "a11y.reduceMotionSub": "Απενεργοποιεί τις περισσότερες κινούμενες εικόνες",
  "a11y.highContrast": "Υψηλή αντίθεση",
  "a11y.highContrastSub": "Πιο έντονα περιγράμματα και κείμενο",
  "a11y.textSize": "Μέγεθος κειμένου",
  "a11y.sizeDefault": "Προεπιλεγμένο",
  "a11y.sizeLarger": "Μεγαλύτερο",
  "a11y.sizeLargest": "Το μεγαλύτερο",
  "a11y.textNote": "Το κείμενο μεγαλώνει σε όλη την εφαρμογή.",
  "help.shortcutsSub": "Αναζήτηση, νέα συνομιλία, αρχειοθετημένες, αποστολή",
  "help.questions": "Συχνές ερωτήσεις",
  "help.q1": "Πώς βρίσκω κάποιον;",
  "help.a1": "Πατήστε το κουμπί σύνταξης στις Συνομιλίες και αναζητήστε με όνομα, όνομα χρήστη ή αριθμό τηλεφώνου. Κάποιος εμφανίζεται μόνο αν έχει λογαριασμό στο Parley.",
  "help.q2": "Πώς ξεκινάω μια ομάδα;",
  "help.a2": "Πατήστε το κουμπί σύνταξης, επιλέξτε Νέα ομάδα, επιλέξτε άτομα και μετά δώστε της όνομα.",
  "help.q3": "Τι είναι οι κοινότητες;",
  "help.a3": "Μια κοινότητα περιλαμβάνει ένα κανάλι ανακοινώσεων στο οποίο δημοσιεύουν μόνο οι διαχειριστές της, και όσες ομάδες ξεκινήσουν τα μέλη της. Συμμετάσχετε σε μία από την ενότητα Κοινότητες.",
  "help.q4": "Πώς λειτουργούν οι προγραμματισμένες κλήσεις;",
  "help.q5": "Πώς λειτουργούν οι ομαδικές κλήσεις;",
  "help.q6": "Πώς κρύβω μια συνομιλία;",
  "help.a6": "Ανοίξτε την οθόνη πληροφοριών της και ενεργοποιήστε το Κλείδωμα συνομιλίας. Μεταφέρεται στις Κλειδωμένες συνομιλίες στην κορυφή των Συνομιλιών, που ανοίγουν με το PIN σας.",
  "help.version": "Parley {version}",
  "home.pick": "Επιλέξτε μια ενότητα για να δείτε και να αλλάξετε τις ρυθμίσεις της.",
  "chats.theme": "Θέμα συνομιλίας",
  "wallpaper.plain": "Απλό",
  "wallpaper.photo": "Η φωτογραφία σας",
  "wallpaper.upload": "Μεταφόρτωση φωτογραφίας",
  "wallpaper.change": "Αλλαγή φωτογραφίας",
  "wallpaper.uploading": "Μεταφόρτωση φωτογραφίας…",
  "wallpaper.photoSet": "Η φωτογραφία ορίστηκε ως θέμα συνομιλίας",
  "wallpaper.photoRemoved": "Η φωτογραφία αφαιρέθηκε",
  "wallpaper.remove": "Αφαίρεση φωτογραφίας",
  "privacy.seen": "Τι βλέπουν οι άλλοι",
  "privacy.seenNote": "My contacts are people you’ve chatted or called with.", // en
  "privacy.everyoneSub": "Οποιοσδήποτε στο Parley",
  "privacy.contactsSub": "Άτομα με τα οποία έχετε συνομιλήσει ή μιλήσει",
  "privacy.hiddenSub": "Κρυφό από όλους",
  "privacy.noAddSub": "Κανείς δεν μπορεί να σας προσθέσει",
  "privacy.photoNote": "Όσοι δεν μπορούν να δουν τη φωτογραφία σας βλέπουν τα αρχικά σας.",
  "privacy.blockedTitle": "Αποκλεισμένοι",
  "privacy.blockedNote": "Blocked people can’t message, call or see your profile.", // en
  "privacy.howToBlock": "Για να αποκλείσετε κάποιον, ανοίξτε τις πληροφορίες της συνομιλίας του.",
  "privacy.unblock": "Άρση αποκλεισμού",
  "privacy.unblockName": "Άρση αποκλεισμού του/της {name}",
  "notify.style": "Στυλ ειδοποίησης",
  "notify.reactions": "Αντιδράσεις",
  "notify.reactionsSub": "Όταν κάποιος αντιδρά στο μήνυμά σας",
  "chats.callLog": "Ιστορικό κλήσεων",
  "chats.callLogNote": "Older calls are deleted automatically.", // en
  "chats.callLogOff": "Το ιστορικό κλήσεων διατηρείται έως ότου διαγραφεί",
  "chats.callLogOn": "Τα αρχεία κλήσεων διαγράφονται μετά από {length}",
  "chats.fullQuality": "Αποστολή φωτογραφιών σε πλήρη ποιότητα",
  "chats.fullQualitySub": "Οι φωτογραφίες διατηρούν το μέγεθος και τις λεπτομέρειές τους",
  "appLock.title": "Κλείδωμα εφαρμογής",
  "appLock.note": "Ζητά PIN για να ανοίξει το Parley σε αυτή τη συσκευή. Δεν είναι το κλείδωμα του τηλεφώνου σας. Αποθηκεύεται μόνο σε αυτή τη συσκευή και κλειδώνει την οθόνη· οι συνομιλίες μένουν όπως είναι.",
  "appLock.onSub": "Ενεργό. Το Parley ζητά το PIN του αφού απομακρυνθείτε",
  "appLock.offSub": "Ανενεργό. Το Parley ανοίγει χωρίς PIN",
  "appLock.setTitle": "Ενεργοποίηση κλειδώματος εφαρμογής",
  "appLock.turnOn": "Ενεργοποίηση",
  "appLock.on": "Το κλείδωμα εφαρμογής είναι ενεργό",
  "appLock.off": "Το κλείδωμα εφαρμογής είναι ανενεργό",
  "appLock.change": "Αλλαγή PIN",
  "appLock.changeSub": "Επιλέξτε νέο PIN για το κλείδωμα εφαρμογής",
  "appLock.changed": "Το PIN κλειδώματος εφαρμογής άλλαξε",
  "appLock.turnOff": "Απενεργοποίηση κλειδώματος εφαρμογής",
  "appLock.offHint": "Εισαγάγετε το PIN κλειδώματος εφαρμογής για να το απενεργοποιήσετε",
  "appLock.after": "Κλείδωμα μετά από",
  "appLock.now": "Αμέσως",
  "appLock.oneMinute": "1 λεπτό μακριά",
  "appLock.fiveMinutes": "5 λεπτά μακριά",
  "appLock.newPin": "Νέο PIN",
  "appLock.newPinHint": "4 έως 6 ψηφία",
  "appLock.again": "Εισαγάγετέ το ξανά",
  "appLock.currentPin": "Τρέχον PIN",
  "appLock.currentPinHint": "Το PIN που χρησιμοποιείτε τώρα",
  "appLock.enter": "Εισαγάγετε το PIN σας",
  "appLock.lockedHint": "4 έως 6 ψηφία",
  "appLock.lockedTitle": "Το Parley είναι κλειδωμένο",
  "appLock.lockedSub": "Εισαγάγετε το PIN κλειδώματος εφαρμογής για να το ανοίξετε",
  "appLock.unlock": "Ξεκλείδωμα",
  "clockOff": "Το ρολόι της συσκευής σας πάει {minutes} λεπτά λάθος, οπότε οι ώρες στα μηνύματα που στέλνετε ενδέχεται να είναι λανθασμένες. Ενεργοποιήστε την αυτόματη ημερομηνία και ώρα στις ρυθμίσεις της συσκευής σας.",
  "home.invite": "Πρόσκληση φίλου",
  "home.inviteSub": "Στείλε σε κάποιον τον σύνδεσμο του Parley",
  "home.inviteText": "Έλα στο Parley μαζί μου",
  "help.feedbackSub": "Πες στην ομάδα τι λειτουργεί και τι όχι",
  "help.privacy": "Πολιτική απορρήτου",
  "help.privacySub": "Πώς το Parley χειρίζεται τα δεδομένα σου",
  "storage.sent": "Εστάλη",
  "storage.received": "Ελήφθη",
  "storage.mediaSent": "Εστάλησαν φωτογραφίες, βίντεο, φωνητικά μηνύματα και αρχεία",
  "storage.mediaReceived": "Ελήφθησαν φωτογραφίες, βίντεο, φωνητικά μηνύματα και αρχεία",
  "storage.lessData": "Χρήση λιγότερων δεδομένων για κλήσεις",
  "storage.lessDataOn": "Χαμηλότερη ποιότητα, λιγότερα δεδομένα",
  "storage.lessDataOff": "Πλήρης ποιότητα",
  "storage.lessDataNote": "Lowers call quality so calls use less mobile data.", // en
  "storage.usage": "Χρήση δικτύου",
  "storage.usageNote": "Counted since {date}. Calls aren’t included.", // en
  "storage.resetUsage": "Reset statistics", // en
  "privacy.protectIp": "Προστασία διεύθυνσης IP στις κλήσεις",
  "privacy.protectIpSub": "Calls go through Parley’s relay, so your IP address stays hidden.", // en
  "privacy.cameraEffects": "Να επιτρέπονται τα εφέ κάμερας",
  "privacy.cameraEffectsSub": "Filters and backgrounds in video calls.", // en
  "privacy.callFiltering": "Κλήσεις από άγνωστα άτομα",
  "privacy.callFilteringNote": "Calls from your contacts always ring.", // en
  "privacy.filterNever": "Κανονικό κουδούνισμα",
  "privacy.filterNeverSub": "Οι κλήσεις από όποιον μπορεί να σας καλέσει χτυπούν κανονικά.",
  "privacy.filterAsk": "Ερώτηση για τον λόγο της κλήσης",
  "privacy.filterAskSub": "They say who they are and why they’re calling before it rings.", // en
  "help.setupSub": "Το όνομα και η φωτογραφία σας, συνομιλίες για εισαγωγή και ειδοποιήσεις",
  "help.a4": "Ανοίξτε τις Κλήσεις και πατήστε Προγραμματισμός ή πατήστε Προγραμματισμός στις πληροφορίες κάποιου. Επιλέξτε ποιον, μια μέρα και μια ώρα. Το Parley σας υπενθυμίζει πέντε λεπτά πριν και η κλήση ξεκινά από την κάρτα της στις Επερχόμενες.",
  "help.a5": "Πατήστε το κουμπί κλήσης σε μια ομάδα. Μια φωνητική κλήση ή βιντεοκλήση καλεί όλους στην ομάδα που είναι διαθέσιμοι· μια φωνητική συνομιλία δεν καλεί κανέναν και οι άλλοι συμμετέχουν όποτε θέλουν. Οποιοσδήποτε στην ομάδα μπορεί να συμμετάσχει σε κλήση σε εξέλιξη από τη λωρίδα στο πάνω μέρος της συνομιλίας. Έως 16 άτομα.",
  "locked.note": "Το Κλείδωμα συνομιλίας κρατά τις συνομιλίες μακριά από τα βλέμματα στις οθόνες σας, και οι ειδοποιήσεις τους δεν δείχνουν ονόματα ή κείμενο. Οι κλειδωμένες συνομιλίες είναι κρυπτογραφημένες από άκρο σε άκρο όπως κάθε άλλη συνομιλία· το PIN απλώς τις κρύβει σε αυτή τη συσκευή.",
  "qr.open": "Κωδικός QR",
  "qr.title": "Κωδικός QR",
  "qr.mine": "Ο κωδικός μου",
  "qr.scan": "Σάρωση κωδικού",
  "qr.contact": "Επαφή Parley",
  "qr.codeLabel": "Κωδικός QR για μήνυμα στον/στην {name} στο Parley",
  "qr.private": "Ο κωδικός QR σας είναι ιδιωτικός. Όποιος τον λάβει από εσάς μπορεί να τον σαρώσει για να σας στείλει μήνυμα, ακόμη κι αν μόνο οι επαφές σας μπορούν να σας στέλνουν μηνύματα.",
  "qr.copyLink": "Αντιγραφή συνδέσμου",
  "qr.copied": "Ο σύνδεσμος αντιγράφηκε",
  "qr.shareText": "Στείλτε μήνυμα στον/στην {name} στο Parley",
  "qr.reset": "Επαναφορά κωδικού QR",
  "qr.resetTitle": "Επαναφορά του κωδικού QR σας;",
  "qr.resetBody": "Ο τρέχων κωδικός QR και ο σύνδεσμός σας θα σταματήσουν να λειτουργούν. Όποιος τα έχει θα χρειαστεί τον νέο σας κωδικό.",
  "qr.resetAction": "Επαναφορά",
  "qr.resetDone": "Έγινε επαναφορά του κωδικού QR",
  "qr.pointCamera": "Στρέψτε την κάμερα σε έναν κωδικό QR του Parley",
  "qr.scanHint": "Σαρώστε τον κωδικό QR του Parley κάποιου για να δείτε ποιος είναι και να του στείλετε μήνυμα.",
  "qr.fromPhoto": "Σάρωση από φωτογραφία",
  "qr.scanAgain": "Νέα σάρωση",
  "qr.reading": "Ανάγνωση φωτογραφίας…",
  "section.manageStorage": "Manage storage", // en
  "home.storageMediaSub": "Storage on this device, network usage, auto-download", // en
  "chats.fullQualityHdNote": "Off, photos are made smaller before they’re sent.", // en
  "storage.device": "On this device", // en
  "storage.manage": "Manage storage", // en
  "storage.manageSub": "{size} of media on this device", // en
  "storage.manageSubNone": "No media kept on this device yet", // en
  "storage.network": "Network", // en
  "autoDownload.title": "Media auto-download", // en
  "autoDownload.mobile": "When using mobile data", // en
  "autoDownload.wifi": "When connected on Wi-Fi", // en
  "autoDownload.none": "No media", // en
  "autoDownload.all": "All media", // en
  "autoDownload.photos": "Photos", // en
  "autoDownload.audio": "Audio", // en
  "autoDownload.videos": "Videos", // en
  "autoDownload.documents": "Documents", // en
  "autoDownload.audioSub": "Voice messages and audio files", // en
  "autoDownload.documentsSub": "Kept on this device, so they open at once", // en
  "autoDownload.note": "Your own media always shows. Computers always count as Wi-Fi.", // en
  "autoDownload.sheetNote": "What’s ticked downloads by itself on this network. Anything else waits for a tap.", // en
  "quality.title": "Media upload quality", // en
  "quality.row": "Photos and videos", // en
  "quality.standard": "Standard quality", // en
  "quality.standardSub": "Smaller and quicker to send, best on mobile data", // en
  "quality.hd": "HD quality", // en
  "quality.hdSub": "Sharper, and about four times larger", // en
  "quality.note": "Each photo and video can still go the other way: tap HD before you send it.", // en
  "manage.onDevice": "Media on this device", // en
  "manage.legendMedia": "Media", // en
  "manage.legendOther": "Other Parley data", // en
  "manage.legendFree": "Free for Parley", // en
  "manage.barLabel": "Storage this browser gives Parley: {media} of media, {other} of other data, {free} free", // en
  "manage.honest": "Deleting here frees space on this device only. Files download again when you open them.", // en
  "manage.review": "Review and delete items", // en
  "manage.large": "Larger than 5 MB", // en
  "manage.chats": "Chats", // en
  "manage.statuses": "Status updates", // en
  "manage.other": "Other media", // en
  "manage.otherSub": "From chats this browser hasn’t opened lately", // en
  "manage.count_one": "{count} file · {size}", // en
  "manage.count_other": "{count} files · {size}", // en
  "manage.emptyTitle": "Nothing kept here yet", // en
  "manage.emptyText": "Media you open is kept on this device, so it never downloads twice.", // en
  "manage.sort": "Sort", // en
  "manage.largest": "Largest", // en
  "manage.newest": "Newest", // en
  "manage.selectAll": "Select all", // en
  "manage.selectNone": "Select none", // en
  "manage.selected_one": "{count} selected · {size}", // en
  "manage.selected_other": "{count} selected · {size}", // en
  "manage.delete": "Delete from this device", // en
  "manage.deleteTitle_one": "Delete {count} file from this device?", // en
  "manage.deleteTitle_other": "Delete {count} files from this device?", // en
  "manage.deleteBody": "They stay in the chat. They download again from Parley’s server when you open them.", // en
  "manage.freeUp": "Free up space", // en
  "manage.freeUpTitle": "Free up {size}?", // en
  "manage.freeUpBody": "The messages stay. This chat’s photos, videos, voice messages and documents leave this device, and download again when you open them.", // en
  "manage.freed": "Freed {size}", // en
  "manage.pick": "Select {name}", // en
  "manage.chatEmpty": "Nothing from this chat is on this device", // en
  "manage.back": "Back to Manage storage", // en
  "manage.file": "File", // en
  "manage.files_one": "{count} file", // en
  "manage.files_other": "{count} files", // en
  "section.payments": "Payments", // en
  "home.paymentsSub": "Your UPI ID for payment requests", // en
  "payments.yourId": "Your UPI ID", // en
  "payments.idLabel": "UPI ID", // en
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "Enter a UPI ID like name@bank.", // en
  "payments.nameLabel": "Name shown to payers", // en
  "payments.sealedNote": "Sealed for your own devices. Others see it only on payment cards you send them.", // en
  "payments.saved": "UPI ID saved", // en
  "payments.cantSave": "This device can’t save it yet. Open Parley on one of your other devices, then try again.", // en
  "payments.emptyTitle": "Add your UPI ID", // en
  "payments.emptyBody": "So people can pay you from a payment request, in their own UPI app. It’s sealed for your devices; others see it only on the cards you send them.", // en
  "payments.add": "Add UPI ID", // en
  "payments.change": "Change UPI ID", // en
  "payments.shownAs": "Shown as {name}", // en
  "payments.idNote": "Payment requests you send carry this UPI ID, sealed in the card.", // en
  "payments.showQr": "Show my UPI QR", // en
  "payments.showQrSub": "A code anyone can scan to pay you", // en
  "payments.qrLabel": "UPI QR code to pay {name}", // en
  "payments.qrScan": "Scan with any UPI app to pay", // en
  "payments.remove": "Remove UPI ID", // en
  "payments.removeTitle": "Remove your UPI ID?", // en
  "payments.removeBody": "It’s removed from all your devices. Cards you’ve already sent keep the UPI ID they carry.", // en
  "payments.lockedTitle": "Saved on your other devices", // en
  "payments.lockedSub": "Sealed so only your devices can read it", // en
  "payments.lockedNote": "It shows here once one of your other devices with Parley open has sent this one the key.", // en
  "payments.lockedForm": "Your saved UPI ID is sealed for your other devices and can’t be read here yet. Open Parley on one of them, or type it here.", // en
  "payments.howTitle": "How payments work", // en
  "payments.how1": "Attach → Payment in a chat asks someone to pay you, splits a bill in a group, or pays someone. Pay with UPI opens the payer’s own UPI app with the amount filled in; on a computer it shows a UPI QR code to scan.", // en
  "payments.how2": "Parley doesn’t move money and can’t see payments. “I’ve paid” and “Received” are what people tap on the card, so check your UPI app or bank to be sure.", // en
  "payments.how3": "Cards are end-to-end encrypted: the server never sees the amount, the note or anyone’s UPI ID.", // en
  "storage.power": "Power saving", // en
  "storage.powerOff": "Off", // en
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Automatic", // en
  "storage.powerNote": "Stops most motion and images so Parley uses less battery.", // en
  "storage.powerAutoNote": "Turns on by itself while the battery is below {percent} and not charging.", // en
  "storage.powerAutoNow": "On now: the battery is at {percent}.", // en
  "storage.powerAutoUnknown": "This browser doesn’t say how charged the battery is, so Automatic stays off here.", // en
  "section.chatBackup": "Chat backup", // en
  "chatBackup.row": "Chat backup", // en
  "chatBackup.rowOff": "Off", // en
  "chatBackup.rowLast": "Last backup: {when}", // en
  "chatBackup.rowNone": "On, the first backup hasn’t finished", // en
  "chatBackup.offTitle": "Back up your chats", // en
  "chatBackup.offBody": "Get your messages back if you lose or change your phone, with no other device needed. Only your recovery key or passkey can open the backup. Parley can’t.", // en
  "chatBackup.turnOn": "Turn on backup", // en
  "chatBackup.onTitle": "Your chats are backed up", // en
  "chatBackup.noneYetTitle": "Backup is on", // en
  "chatBackup.noneYet": "The first backup hasn’t finished yet.", // en
  "chatBackup.lastBackup": "Last backup", // en
  "chatBackup.size": "Size", // en
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Made on this device", // en
  "chatBackup.madeOn": "Made on {device}", // en
  "chatBackup.otherDevice": "{device} makes your backups. Back up now to make them on this device instead.", // en
  "chatBackup.deviceGone": "The device that made your backups has signed out. Back up now to carry on from this device.", // en
  "chatBackup.olderOnServer": "Parley’s server lists an older backup than the last one this device made, so a new one is due now.", // en
  "chatBackup.backUpNow": "Back up now", // en
  "chatBackup.preparing": "Sealing your messages…", // en
  "chatBackup.backingUp": "Backing up… {percent}", // en
  "chatBackup.sent": "{size} sent, end-to-end encrypted", // en
  "chatBackup.finishing": "Finishing…", // en
  "chatBackup.doneToast": "Your chats are backed up.", // en
  "chatBackup.settings": "Back up", // en
  "chatBackup.frequency": "Back up automatically", // en
  "chatBackup.daily": "Daily", // en
  "chatBackup.dailySub": "Once a day, while Parley is open", // en
  "chatBackup.weekly": "Weekly", // en
  "chatBackup.weeklySub": "Once a week, while Parley is open", // en
  "chatBackup.monthly": "Monthly", // en
  "chatBackup.monthlySub": "Once a month, while Parley is open", // en
  "chatBackup.off": "Off", // en
  "chatBackup.offSub": "Only when you tap Back up now", // en
  "chatBackup.videos": "Include videos", // en
  "chatBackup.videosOn": "Videos play on a new phone", // en
  "chatBackup.videosOff": "Videos stay locked on a new phone", // en
  "chatBackup.wifi": "Back up on Wi-Fi only", // en
  "chatBackup.wifiOn": "Automatic backups wait for Wi-Fi", // en
  "chatBackup.wifiOff": "Automatic backups use mobile data too", // en
  "chatBackup.settingsNote": "A backup holds your messages’ text and the keys to your photos, videos and documents. The files themselves stay on Parley’s server, sealed, so a backup stays small.", // en
  "chatBackup.protection": "End-to-end encryption", // en
  "chatBackup.byKey": "Protected with a recovery key", // en
  "chatBackup.byKeySub": "Your 64-digit key opens it", // en
  "chatBackup.byPasskey": "Protected with a passkey", // en
  "chatBackup.byPasskeySub": "Your fingerprint, face or screen lock opens it", // en
  "chatBackup.protectionNote": "Parley can’t open your backup or reset its key. Without your key or passkey, the backup can’t be restored.", // en
  "chatBackup.changeTitle": "Change protection", // en
  "chatBackup.changeKey": "Change recovery key", // en
  "chatBackup.changeKeySub": "Get a new key. The old one stops working.", // en
  "chatBackup.usePasskey": "Use a passkey instead", // en
  "chatBackup.usePasskeySub": "Unlock it with your fingerprint, face or screen lock", // en
  "chatBackup.useKey": "Use a recovery key instead", // en
  "chatBackup.useKeySub": "A 64-digit key that works on any phone", // en
  "chatBackup.changeNote": "Your backup is sealed again right away. The old protection stops working once that’s done.", // en
  "chatBackup.restoreRow": "Restore from backup", // en
  "chatBackup.restoreRowSub": "Bring back messages from your backup on this device", // en
  "chatBackup.fileGroup": "Backup file", // en
  "chatBackup.fileRow": "Backup file", // en
  "chatBackup.turnOff": "Turn off backup", // en
  "chatBackup.turnOffSub": "Deletes your backup from Parley’s server", // en
  "chatBackup.turnOffTitle": "Turn off chat backup?", // en
  "chatBackup.turnOffBody": "Your backup is deleted from Parley’s server now. The messages on your devices stay.", // en
  "chatBackup.turnOffAction": "Turn off", // en
  "chatBackup.turnedOff": "Chat backup is off. Your backup was deleted.", // en
  "chatBackup.protectTitle": "Protect your backup", // en
  "chatBackup.protectBody": "Choose what opens your backup. Parley can’t open it, and can’t reset it for you.", // en
  "chatBackup.passkeyOption": "Passkey", // en
  "chatBackup.passkeyOptionSub": "Your fingerprint, face or screen lock. Best when your passkeys move with you to a new phone.", // en
  "chatBackup.passkeyNo": "This browser can’t lock a backup with a passkey.", // en
  "chatBackup.keyOption": "64-digit recovery key", // en
  "chatBackup.keyOptionSub": "Write it down or keep it in a password manager. Works on any phone.", // en
  "chatBackup.recommended": "Recommended", // en
  "chatBackup.continue": "Continue", // en
  "chatBackup.keyTitle": "Your recovery key", // en
  "chatBackup.keyBody": "Write it down or save it somewhere safe, away from this phone. You’ll need it to restore your chats, and Parley can’t show it again.", // en
  "chatBackup.keyAria": "Recovery key, 16 groups of 4 digits", // en
  "chatBackup.copy": "Copy", // en
  "chatBackup.copied": "Key copied. Paste it somewhere safe.", // en
  "chatBackup.download": "Save as file", // en
  "chatBackup.saved": "I’ve saved it", // en
  "chatBackup.group": "Group {n}", // en
  "chatBackup.groupDigits": "Group {n}: {digits}", // en
  "chatBackup.confirmTitle": "Confirm your key", // en
  "chatBackup.confirmBody": "Type groups {a} and {b} of your recovery key, so you know you have it.", // en
  "chatBackup.confirmWrong": "That doesn’t match your key. Check those two groups and try again.", // en
  "chatBackup.showAgain": "Show key", // en
  "chatBackup.confirm": "Turn on backup", // en
  "chatBackup.confirmChange": "Use the new key", // en
  "chatBackup.passkeyWaiting": "Use your passkey to lock the backup…", // en
  "chatBackup.passkeyName": "Chat backup", // en
  "chatBackup.keyFileTitle": "Parley chat backup: recovery key for @{handle}", // en
  "chatBackup.keyFileNote": "Keep this somewhere safe, away from your phone. It opens your chat backup, and Parley can’t reset it.", // en
  "chatBackup.restoreTitle": "Restore your chats", // en
  "chatBackup.restoreFrom": "Backup from {when}", // en
  "chatBackup.restoreSize": "{size}, made on {device}", // en
  "chatBackup.restoreBody": "Enter the recovery key you saved when you turned on backup.", // en
  "chatBackup.restorePasskeyBody": "This backup is locked with a passkey. Use it to restore your chats.", // en
  "chatBackup.keyLabel": "Recovery key", // en
  "chatBackup.keyPlaceholder": "64 digits", // en
  "chatBackup.keyCount": "{count} of 64 digits", // en
  "chatBackup.restore": "Restore", // en
  "chatBackup.restorePasskey": "Restore with passkey", // en
  "chatBackup.notNow": "Not now", // en
  "chatBackup.checking": "Checking your key…", // en
  "chatBackup.downloading": "{got} of {total}", // en
  "chatBackup.restoring": "Restoring… {percent}", // en
  "chatBackup.restoredTitle": "Chats restored", // en
  "chatBackup.restored_one": "{count} message came back from your backup.", // en
  "chatBackup.restored_other": "{count} messages came back from your backup.", // en
  "chatBackup.restoredNone": "Everything in your backup was already on this device.", // en
  "chatBackup.restoredNote": "A message that arrived after {when} shows “Waiting for this message” until you tap Ask again, so the sender’s phone sends it again.", // en
  "chatBackup.close": "Done", // en
  "chatBackup.unlockTitle": "Back up from this device", // en
  "chatBackup.unlockBody": "Enter your recovery key once, so this device can make your backups.", // en
  "chatBackup.unlockPasskeyBody": "Use your passkey once, so this device can make your backups.", // en
  "chatBackup.unlock": "Continue", // en
  "chatBackup.unlockPasskey": "Use passkey", // en
  "chatBackup.offerOther": "You can also approve this device on a phone or computer that’s signed in.", // en
  "import.auto": "Each chat in the file comes in at once. Parley finds your name in each one.", // en
  "import.source.whatsapp": "Pick the .zip or .txt you exported", // en
  "import.source.telegram": "Pick the result.json you exported", // en
  "chatBackup.downloaded": "Downloaded", // en
  "chats.callLogKeep": "Keep until deleted", // en
  "chats.callLogKeepSub": "Calls stay until you delete them.", // en
  "chats.callLogDay": "1 day", // en
  "chats.callLogDaySub": "Calls are deleted after a day.", // en
  "chats.callLogWeek": "1 week", // en
  "chats.callLogWeekSub": "Calls are deleted after a week.", // en
  "chats.callLogQuarter": "3 months", // en
  "chats.callLogQuarterSub": "Calls are deleted after three months.", // en
  "data.downloadAction": "Download", // en
  "data.started": "Download started", // en
  "data.preparing": "Προετοιμασία της λήψης σας",
  "notify.status": "Status", // en
  "notify.statusSub": "Alerts when someone mentions you in a status update", // en
  "notify.outgoingSound": "Sound for outgoing messages", // en
  "notify.outgoingSoundSub": "Plays the chat’s tone when you send a message", // en
  "security.title": "Security", // en
  "security.notify": "Security notifications", // en
  "appearance.themeAuto": "Automatic", // en
  "appearance.themeNote": "Automatic follows your phone’s light or dark setting.", // en
  "security.notifyOn": "Get an alert on your other devices when your account signs in somewhere new.", // en
  "security.alertTitle": "New sign-in to your account", // en
  "security.alertBody": "{device}. If this wasn’t you, sign it out in Settings → Linked devices.", // en
  "strict.group": "Strict mode", // en
  "strict.title": "Strict mode", // en
  "strict.sub": "The tightest privacy and security, in one switch", // en
  "strict.onSub": "On. Only your contacts can reach you.", // en
  "strict.offNote": "For anyone who may be targeted: journalists, activists, public figures, or someone being harassed.", // en
  "strict.onNote": "The settings it changed are held while it’s on. Turning it off puts them back as they were.", // en
  "strict.held": "Strict mode sets this. Turn it off to change it.", // en
  "strict.heldShort": "Off while strict mode is on", // en
  "strict.askTitle": "Turn on strict mode?", // en
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:", // en
  "strict.lineMessages": "Only your contacts can start a chat with you", // en
  "strict.lineProfile": "Only your contacts see your last seen, photo and about", // en
  "strict.lineGroups": "Only your contacts can add you to groups", // en
  "strict.lineCalls": "Calls from people not in your contacts don’t ring", // en
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address", // en
  "strict.lineLinks": "No link previews, so no page is opened for a link", // en
  "strict.lineAlerts": "Security notifications stay on", // en
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.", // en
  "strict.turnOn": "Turn on", // en
  "strict.turnedOn": "Strict mode is on", // en
  "strict.turnedOff": "Strict mode is off. Your settings are back as they were.", // en
};
