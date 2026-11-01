import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const ro: Translation<typeof en> = {
  "appLock.biometric": "Deblocați cu amprenta sau fața",
  "appLock.useBiometric": "Folosiți amprenta sau fața",
  "appLock.biometricReason": "Deblocați Parley",
  "import.media.clear": "Goliți fișierele media",
  "import.media.clearTitle": "Ștergi fișierele media de pe toate dispozitivele tale?",
  "import.media.clearText": "Fotografiile, videoclipurile și fișierele din această conversație vor fi șterse de pe toate dispozitivele tale. Mesajele rămân.",
  "import.media.clearConfirm": "Goliți fișierele media",
  "import.media.cleared": "Fișiere media șterse",
  "import.contacts.title": "Contacte dintr-un fișier",
  "import.contacts.text": "Folosește un fișier de contacte (.vcf) de pe telefon, din iCloud sau din Google Contacts.",
  "import.contacts.choose": "Alege un fișier de contacte",
  "import.contacts.count_one": "{count} contact cu număr",
  "import.contacts.count_few": "{count} contacte cu număr",
  "import.contacts.count_other": "{count} de contacte cu număr",
  "import.contacts.find": "Găsește în Parley",
  "import.contacts.error": "Acest fișier nu are contacte cu număr.",
  "import.row.title": "Importă conversații",
  "import.row.sub": "Adu conversații din WhatsApp sau Telegram",
  "import.title": "Conversații importate",
  "import.empty.title": "Nicio conversație importată",
  "import.empty.text": "Conversațiile pe care le imporți sunt criptate integral. Apar pe toate dispozitivele tale, iar Parley nu le poate citi.",
  "import.count_one": "{count} mesaj",
  "import.count_few": "{count} mesaje",
  "import.count_other": "{count} de mesaje",
  "import.files_one": "{count} fișier",
  "import.files_few": "{count} fișiere",
  "import.files_other": "{count} de fișiere",
  "import.choose": "Alege un fișier",
  "import.another": "Alege alt fișier",
  "import.reading": "Se citește fișierul…",
  "import.review.title": "Alege ce să imporți",
  "import.review.text": "Bifează conversațiile pe care vrei să le imporți. Apoi alege-ți numele în fiecare.",
  "import.review.me": "Care nume ești tu?",
  "import.review.notSure": "Nu sunt sigur",
  "import.review.import_one": "Importă {count} conversație",
  "import.review.import_few": "Importă {count} conversații",
  "import.review.import_other": "Importă {count} de conversații",
  "import.review.none": "Alege o conversație",
  "import.saving": "Se importă… {done} din {total}",
  "import.done.title": "Conversații importate",
  "import.done.text": "Sunt aici acum și ajung pe celelalte dispozitive pe măsură ce se sincronizează.",
  "import.missing_one": "{count} fișier nu era în export, așa că nu poate fi afișat.",
  "import.missing_few": "{count} fișiere nu erau în export, așa că nu pot fi afișate.",
  "import.missing_other": "{count} de fișiere nu erau în export, așa că nu pot fi afișate.",
  "import.error.notExport": "Acesta nu este un export din WhatsApp sau Telegram.",
  "import.error.read": "Parley nu a putut citi fișierul.",
  "import.viewer.note": "Criptate integral. Parley nu poate citi aceste conversații, iar ele apar pe toate dispozitivele tale.",
  "import.syncing": "Se trimite pe celelalte dispozitive…",
  "import.media.missing": "Nu este în export",
  "import.media.open": "Deschide",
  "import.remove": "Elimină conversația",
  "import.remove.title": "Elimini această conversație?",
  "import.remove.text": "Se șterge de pe acest dispozitiv și de pe celelalte dispozitive. Fișierul tău de export nu se modifică.",
  "import.remove.confirm": "Elimină",
  "import.how.title": "Cum să exporți",
  "import.how.whatsapp": "În WhatsApp, deschide conversația și alege Exportă conversația. Alege Include fișiere media ca să aduci fotografiile și mesajele vocale, apoi salvează fișierul.",
  "import.how.telegram": "În Telegram Desktop, alege Exportă istoricul conversației și selectează JSON. Apoi alege aici fișierul respectiv.",
  "chats.showUpdates": "Afișează actualizările",
  "chats.showUpdatesOn": "Actualizările apar în lista ta de conversații",
  "chats.showUpdatesOff": "Actualizările sunt ascunse din lista ta de conversații",
  "notify.testAlert": "Trimite o alertă de test",
  "notify.testAlertSub": "Trimite câte una pe fiecare dintre dispozitivele tale",
  "notify.testAlertOff": "Activează mai întâi alertele de mai sus",
  "notify.testAlertSend": "Trimite",
  "notify.testSent": "Alerta de test a fost trimisă. Ar trebui să ajungă în câteva secunde.",
  "notify.testNone": "Niciun dispozitiv nu este configurat pentru alerte încă.",
  "notify.testBody": "Alertele funcționează pe acest dispozitiv.",
  "privacy.messagesQuestion": "Cine vă poate scrie",
  "privacy.messagesNote": "Someone who can’t message you is told when they try to start a chat.", // en
  "privacy.noMessagesSub": "Nimeni nu poate începe o conversație cu dumneavoastră",
  "backup.sub": "Păstrați mesajele într-un fișier pe care îl deschide doar fraza de acces",
  "backup.saveTitle": "Salvați o copie de rezervă",
  "backup.saveBody": "Parley scrie mesajele citite de acest browser într-un singur fișier și îl criptează cu fraza dumneavoastră de acces. Parley nu păstrează fișierul. Dacă pierdeți fraza de acces, copia de rezervă nu mai poate fi deschisă.",
  "backup.passphrase": "Frază de acces",
  "backup.again": "Scrieți-o din nou",
  "backup.save": "Salvați copia de rezervă",
  "backup.saving": "Se creează copia de rezervă…",
  "backup.saved_one": "Am salvat o copie de rezervă pentru {count} mesaj.",
  "backup.saved_few": "Am salvat o copie de rezervă pentru {count} mesaje.",
  "backup.saved_other": "Am salvat o copie de rezervă pentru {count} de mesaje.",
  "backup.restoreTitle": "Restaurați o copie de rezervă",
  "backup.restoreBody": "Alegeți un fișier de copie de rezervă și introduceți fraza de acces. Mesajele revin în acest browser, iar pagina se reîncarcă.",
  "backup.file": "Fișier de copie de rezervă",
  "backup.restore": "Restaurați",
  "backup.restoring": "Se restaurează…",
  "backup.restored_one": "{count} mesaj a fost restaurat. Se reîncarcă…",
  "backup.restored_few": "{count} mesaje au fost restaurate. Se reîncarcă…",
  "backup.restored_other": "{count} de mesaje au fost restaurate. Se reîncarcă…",
  back: "Înapoi la setări",
  title: "Setări",
  "section.account": "Cont",
  "section.privacy": "Confidențialitate",
  "section.devices": "Dispozitive conectate",
  "section.chats": "Conversații",
  "section.notifications": "Notificări",
  "section.appearance": "Appearance preferences", // en
  "section.accessibility": "Accesibilitate",
  "section.storage": "Datele dumneavoastră",
  "section.help": "Ajutor și despre",
  "section.notFound": "Negăsit",
  "section.missing": "Această pagină de setări nu există.",
  "appearance.theme": "Temă",
  "appearance.themeLight": "Luminoasă",
  "appearance.themeDark": "Întunecată",
  "appearance.languageHint": "Meniurile și etichetele se schimbă imediat. Mesajele rămân în limba în care au fost scrise.",
  "home.aboutEmpty": "Adăugați o linie despre dumneavoastră",
  "home.accountSub": "Fotografie, nume, nume de utilizator, telefon, parolă, datele dumneavoastră",
  "home.privacySub": "Ultima conectare, fotografia, despre, grupuri, stări, confirmările de citire, persoanele blocate",
  "home.devicesSub": "Unde sunteți conectat, conectați un dispozitiv nou",
  "home.chatsSub": "Conversații noi, arhivă, fișiere media, conversații blocate",
  "home.notificationsSub": "Mesaje, grupuri, apeluri, tonul mesajelor",
  "home.accessibilitySub": "Animații, mărimea textului, contrast",
  "home.helpSub": "Întrebări, comenzi rapide de la tastatură, ce nu face încă Parley",
  "home.signOut": "Deconectați-vă",
  "home.signingOut": "Se deconectează…",
  "home.signOutTitle": "Vă deconectați de la Parley?",
  "home.signOutBody": "Acest browser va uita conversațiile și cheile dumneavoastră. Vă puteți conecta din nou oricând.",
  "home.signOutAction": "Deconectați-vă",
  "home.signedInAs": "Conectat ca {handle}",
  "account.photoUpdated": "Fotografia de profil a fost actualizată",
  "account.photoRemoved": "Fotografia de profil a fost eliminată",
  "account.name": "Nume",
  "account.about": "Despre",
  "account.saveProfile": "Salvați profilul",
  "account.profileSaved": "Profilul a fost salvat",
  "account.saving": "Se salvează…",
  "profile.editName": "Editați numele",
  "profile.editAbout": "Editați rubrica Despre",
  "profile.addAbout": "Adăugați o linie despre dumneavoastră",
  "profile.hint": "Atingeți numele, linia sau bannerul pentru a le schimba.",
  "profile.bannerUpdated": "Bannerul a fost actualizat",
  "profile.bannerRemoved": "Bannerul a fost eliminat",
  "bump.open": "Atingere pentru a partaja",
  "bump.title": "Atingere pentru a partaja",
  "bump.listenTitle": "Atingeți telefoanele unul de altul",
  "bump.timeout": "Niciun telefon nu s-a apropiat suficient",
  "bump.again": "Încercați din nou",
  "bump.noSound": "Acest browser nu poate partaja prin sunet",
  "bump.micOff": "Permiteți accesul la microfon ca Parley să funcționeze la atingere",
  "bump.save": "Salvați contactul",
  "bump.notNow": "Nu acum",
  "bump.saved": "Salvat în contactele dumneavoastră",
  "username.title": "Nume de utilizator",
  "username.changed": "Numele dumneavoastră de utilizator este acum {handle}",
  "username.wait": "V-ați schimbat recent numele de utilizator. Îl puteți schimba din nou pe {date}.",
  "username.invalid": "Folosiți între 3 și 24 de litere mici, cifre, puncte sau liniuțe de subliniere.",
  "username.rules": "Între 3 și 24 de litere mici, cifre, puncte sau liniuțe de subliniere. Îl puteți schimba o dată la 14 zile.",
  "username.change": "Schimbați numele de utilizator",
  "phone.title": "Număr de telefon",
  "phone.placeholder": "Opțional, de ex. +40 712 345 678",
  "phone.hint": "Persoanele vă pot găsi după număr când caută pe Parley. Numărul dumneavoastră nu este arătat niciodată în rezultatele căutării.",
  "phone.save": "Salvați numărul",
  "phone.saved": "Numărul de telefon a fost salvat",
  "phone.removed": "Numărul de telefon a fost eliminat",
  "password.title": "Parolă",
  "password.mismatch": "Parolele noi nu coincid.",
  "password.changed": "Parola a fost schimbată. Celelalte dispozitive au fost deconectate.",
  "password.current": "Parola actuală",
  "password.newPlaceholder": "Parola nouă ({min} sau mai multe caractere)",
  "password.new": "Parolă nouă",
  "password.againPlaceholder": "Scrieți din nou parola nouă",
  "password.confirm": "Confirmați parola nouă",
  "password.changing": "Se schimbă…",
  "password.change": "Schimbați parola",
  "twoStep.title": "Verificare în doi pași",
  "passkeys.title": "Chei de acces",
  "passkeys.intro": "Conectați-vă cu amprenta, fața sau blocarea ecranului, în loc de parolă.",
  "passkeys.none": "Încă nu există chei de acces.",
  "passkeys.addedOn": "Adăugată la {date}",
  "passkeys.lastUsed": "Folosită ultima dată la {date}",
  "passkeys.neverUsed": "Nefolosită încă",
  "passkeys.namePlaceholder": "Dați un nume acestei chei de acces",
  "passkeys.add": "Adăugați o cheie de acces",
  "passkeys.remove": "Eliminați",
  "passkeys.removeTitle": "Eliminați această cheie de acces?",
  "passkeys.removeText": "Nu vă mai puteți conecta cu ea.",
  "passkeys.removed": "Cheia de acces a fost eliminată",
  "passkeys.added": "Cheia de acces a fost adăugată",
  "passkeys.unsupported": "Acest browser nu poate folosi chei de acces.",
  "passkeys.defaultName": "Cheie de acces",
  "twoStep.turnedOn": "Verificarea în doi pași este activată",
  "twoStep.turnedOff": "Verificarea în doi pași este dezactivată",
  "twoStep.checking": "Se verifică…",
  "twoStep.onText": "Activată. Conectarea necesită un cod din aplicația de autentificare.",
  "twoStep.yourPassword": "Parola dumneavoastră",
  "twoStep.passwordLabel": "Parola pentru dezactivarea verificării în doi pași",
  "twoStep.turnOff": "Dezactivați",
  "twoStep.turnOffButton": "Dezactivați verificarea în doi pași",
  "twoStep.setupText": "Add this key to an authenticator app, then enter the six-digit code it shows.", // en
  "twoStep.copyKey": "Copiați cheia de configurare",
  "twoStep.keyCopied": "Cheia de configurare a fost copiată",
  "twoStep.codePlaceholder": "Cod de 6 cifre",
  "twoStep.codeLabel": "Cod din aplicație",
  "twoStep.turnOn": "Activați",
  "twoStep.offText": "Dezactivată. Adăugați un al doilea pas ca să vă conectați de pe un dispozitiv nou.",
  "twoStep.setUp": "Configurați",
  "recovery.title": "Cod de recuperare",
  "recovery.created": "A fost creat un cod nou de recuperare. Cel vechi nu mai funcționează.",
  "recovery.text": "Folosiți acest cod împreună cu numele de utilizator ca să resetați o parolă uitată. Crearea unui cod nou face ca cel vechi să nu mai funcționeze.",
  "recovery.passwordLabel": "Parola pentru crearea unui cod nou de recuperare",
  "recovery.createCode": "Creați un cod nou",
  "recovery.createNew": "Creați un cod nou de recuperare",
  "recovery.sheetTitle": "Noul dumneavoastră cod de recuperare",
  "recovery.sheetText": "Notați-l și păstrați-l într-un loc sigur. Nu va mai fi afișat.",
  "recovery.saved": "L-am salvat",
  "data.download": "Descărcați datele",
  "data.downloadSub": "Un fișier ZIP cu conversațiile, apelurile, stările, setările și fișierele media",
  "deleteAccount.row": "Ștergeți contul",
  "deleteAccount.rowSub": "Elimină profilul, conversațiile începute și datele dumneavoastră",
  "deleteAccount.title": "Ștergeți contul?",
  "deleteAccount.body": "Nu se poate anula. Părăsiți fiecare grup, mesajele dumneavoastră sunt eliminate din conversații, iar contactele dumneavoastră văd „Cont șters” în locul dumneavoastră.",
  "deleteAccount.name": "Cont șters",
  "deleteAccount.passwordLabel": "Parola pentru ștergerea contului",
  "deleteAccount.keep": "Păstrați contul",
  "deleteAccount.deleting": "Se șterge…",
  "visibility.everyone": "Toată lumea",
  "visibility.contacts": "Contactele mele",
  "visibility.nobody": "Nimeni",
  "privacy.lastSeen": "Ultima dată online",
  "privacy.lastSeenQuestion": "Cine poate vedea când ați fost online ultima dată",
  "privacy.lastSeenNote": "Choosing Nobody also hides other people’s last-seen times from you.", // en
  "privacy.photo": "Fotografia de profil",
  "privacy.photoQuestion": "Cine vă poate vedea fotografia de profil",
  "privacy.about": "Despre",
  "privacy.aboutQuestion": "Cine vă poate vedea rubrica Despre",
  "privacy.groups": "Grupuri",
  "privacy.groupsQuestion": "Cine vă poate adăuga în grupuri",
  "privacy.groupsNote": "Anyone who can’t add you can send you a link to join instead.", // en
  "privacy.calls": "Apeluri",
  "privacy.silenceCalls": "Dezactivați sunetul apelurilor necunoscute",
  "privacy.silenceCallsSub": "They don’t ring and show as missed calls.", // en
  "privacy.messages": "Mesaje",
  "privacy.readReceipts": "Confirmări de citire",
  "privacy.readReceiptsSub": "Bife albastre când ați citit un mesaj",
  "privacy.typing": "Indicator de scriere",
  "privacy.typingSub": "Lăsați persoanele să vadă când scrieți",
  "privacy.blocked": "Blocate ({count})",
  "privacy.noneBlocked": "Nu este blocat nimeni",
  "privacy.unknownPerson": "Persoană necunoscută",
  "privacy.unblocked": "Deblocat",
  "devices.title": "Folosiți Parley pe alt browser",
  "devices.text": "Afișați un cod aici, scanați-l sau scrieți-l acolo, apoi permiteți. Nu este nevoie de parolă pe noul browser.",
  "devices.signedIn": "Conectat",
  "devices.thisDevice": "{device} · acest dispozitiv",
  "devices.activeNow": "Activ acum · din {since}",
  "devices.lastActive": "Ultima activitate {when} · din {since}",
  "devices.signOut": "Deconectați {device}",
  "devices.signedOut": "Ați fost deconectat de pe acel dispozitiv",
  "devices.othersTitle": "Deconectați celelalte dispozitive?",
  "devices.othersBody": "Peste tot, în afară de acest dispozitiv, va trebui să vă conectați din nou.",
  "devices.othersAction": "Deconectați celelalte",
  "devices.othersDone": "Celelalte dispozitive au fost deconectate",
  "devices.signOutAll": "Deconectați-vă de pe toate celelalte dispozitive",
  "devices.label": "{browser} pe {os}",
  "devices.browser": "Browser",
  "devices.unknownOs": "Dispozitiv necunoscut",
  "timer.off": "Dezactivat",
  "timer.offSub": "Mesajele rămân până le șterge cineva",
  "timer.24h": "24 de ore",
  "timer.24hSub": "Mesajele dispar după o zi",
  "timer.7d": "7 zile",
  "timer.7dSub": "Mesajele dispar după o săptămână",
  "timer.90d": "90 de zile",
  "timer.90dSub": "Mesajele dispar după trei luni",
  "chats.display": "Afișare",
  "chats.enterSends": "Enter trimite",
  "chats.enterSendsSub": "Pe desktop: Enter trimite, Shift+Enter adaugă o linie",
  "chats.listOpensOn": "Lista de conversații se deschide la",
  "chats.newChats": "Conversații noi",
  "chats.timer": "Mesaje cu dispariție implicită",
  "chats.timerOffSub": "Dezactivat. Conversațiile noi își păstrează mesajele",
  "chats.timerOn": "Conversațiile noi încep cu {length}",
  "chats.timerOff": "Conversațiile noi își păstrează mesajele",
  "chats.timerNote": "Each chat can change its own timer from its info screen.", // en
  "chats.archive": "Arhivă",
  "chats.keepArchived": "Păstrați conversațiile arhivate",
  "chats.keepArchivedOn": "Mesajele noi nu le dezarhivează",
  "chats.keepArchivedOff": "Mesajele noi le aduc înapoi",
  "chats.links": "Linkuri",
  "chats.linkPreviews": "Previzualizări de linkuri",
  "chats.linkPreviewsOn": "Carduri pentru linkurile web din conversații",
  "chats.linkPreviewsOff": "Fără carduri, iar pentru linkurile pe care le trimiteți nu se preia nimic",
  "chats.voiceTranscripts": "Transcrierile mesajelor vocale",
  "chats.voiceTranscriptsOn": "Mesajele vocale primesc o versiune scrisă, trimisă împreună cu ele.",
  "chats.voiceTranscriptsOff": "Mesajele vocale sunt trimise fără o versiune scrisă.",
  "chats.voiceTranscriptsNote": "Chrome and Edge send the audio to their speech service. Other browsers send no text.", // en
  "chats.linkPreviewsNote": "Parley’s server fetches each link once to make its card.", // en
  "chats.history": "Istoric",
  "chats.clearAll": "Goliți toate conversațiile",
  "chats.clearAllSub": "Goliți fiecare conversație. Conversațiile rămân în lista dumneavoastră.",
  "chats.clearAllTitle": "Goliți toate conversațiile?",
  "chats.clearAllBody": "Fiecare mesaj este eliminat din conversațiile dumneavoastră. Grupurile și contactele rămân.",
  "chats.clearAllAction": "Goliți tot",
  "chats.cleared": "Toate conversațiile au fost golite",
  "locked.count_one": "{count} conversație, deschisă cu PIN-ul dumneavoastră",
  "locked.count_few": "{count} conversații, deschise cu PIN-ul dumneavoastră",
  "locked.count_other": "{count} de conversații, deschise cu PIN-ul dumneavoastră",
  "locked.none": "Nicio conversație blocată momentan",
  "locked.start": "Blocați o conversație din ecranul ei de informații ca să începeți",
  "locked.show": "Afișare în lista de conversații",
  "locked.showOn": "Un rând în partea de sus a Conversațiilor",
  "locked.showOff": "Deschideți-le doar de aici",
  "locked.showLabel": "Afișați conversațiile blocate în lista de conversații",
  "locked.changePin": "Schimbați PIN-ul",
  "locked.changePinSub": "PIN-ul care deschide fiecare conversație blocată",
  "locked.turnOff": "Dezactivați blocarea conversațiilor",
  "locked.turnOffSub": "Deblocați fiecare conversație și uitați PIN-ul",
  "locked.currentPin": "Introduceți PIN-ul actual",
  "locked.currentPinHint": "Cel pe care îl folosiți pentru a deschide conversațiile blocate.",
  "locked.newPin": "Alegeți un PIN nou",
  "locked.newPinHint": "Între 4 și 6 cifre.",
  "locked.newPinAgain": "Scrieți din nou PIN-ul nou",
  "locked.pinChanged": "PIN-ul a fost schimbat",
  "locked.turnOffHint": "Fiecare conversație blocată revine în Conversații, iar PIN-ul este uitat.",
  "locked.turnedOff": "Blocarea conversațiilor este dezactivată. Conversațiile blocate au revenit în Conversații.",
  "notify.desktopOn": "Alertele de pe desktop sunt active",
  "notify.stayOff": "Alertele rămân dezactivate",
  "notify.pushOn": "Notificările sunt active pentru acest browser",
  "notify.pushOff": "Notificările sunt dezactivate pentru acest browser",
  "notify.closedOn": "Active pentru acest browser, chiar și când Parley este închis",
  "notify.closedOff": "Primiți mesaje și apeluri pe acest browser când Parley este închis",
  "notify.blocked": "Blocate în setările site-urilor din browser",
  "notify.closedUnsupported": "Acest browser nu poate afișa alerte când Parley este închis",
  "notify.messages": "Mesaje",
  "notify.messagesSub": "Mesaje noi în conversațiile private",
  "notify.groups": "Grupuri",
  "notify.groupsSub": "Mesaje noi în grupuri și în anunțuri",
  "notify.calls": "Apeluri",
  "notify.callsSub": "Apeluri vocale și video primite",
  "notify.previews": "Afișați previzualizările",
  "notify.previewsSub": "Show the text of new messages in the alert", // en
  "notify.sounds": "Sunete",
  "notify.soundsSub": "Un sunet la fiecare alertă",
  "notify.permGranted": "Active cât timp Parley este deschis într-o altă filă",
  "notify.permUnsupported": "Nu este acceptat în acest browser",
  "notify.permDefault": "Permiteți ca alertele să apară când sunteți în altă parte",
  "notify.desktop": "Alerte pe desktop",
  "notify.allow": "Permiteți",
  "notify.on": "Activat",
  "notify.off": "Dezactivat",
  "notify.closed": "Alerte când Parley este închis",
  "notify.sendFor": "Trimiteți-mi alerte pentru",
  "notify.tone": "Tonul mesajelor",
  "notify.play": "Redați {tone}",
  "notify.toneOn": "Se redă când sosește un mesaj cât timp Parley este deschis, dacă conversația nu este pe ecran sau silențioasă.",
  "notify.toneOff": "Sunetele sunt dezactivate, așa că mesajele sosesc în liniște. Activați Sunetele mai sus ca să auziți acest ton.",
  "notify.footer": "Alertele de pe desktop apar cât timp Parley este deschis într-o filă din fundal. Alertele când Parley este închis se setează pentru fiecare browser. Pe iPhone și iPad, adăugați mai întâi Parley pe ecranul de pornire, apoi activați-le acolo.",
  "tone.glass": "Sticlă",
  "tone.glassHint": "Două atingeri luminoase",
  "tone.pop": "Pop",
  "tone.popHint": "Un bip scurt, ascendent",
  "tone.chime": "Clopoțel",
  "tone.chimeHint": "Trei note ascendente",
  "tone.drop": "Picătură",
  "tone.dropHint": "O picătură de apă care cade",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Salvat pentru contul dumneavoastră",
  "storage.chats": "Conversații",
  "storage.texts": "Mesaje text",
  "storage.media": "Fotografii, mesaje vocale și autocolante",
  "storage.documents": "Documente",
  "storage.none": "Niciunul",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Stări",
  "storage.statusesValue": "{mine} ale dumneavoastră · {others} de la alții",
  "storage.calls": "Intrări în jurnalul de apeluri",
  "storage.note": "Chats live on Parley’s server, so every device you sign in to shows them.", // en
  "a11y.motion": "Animații și contrast",
  "a11y.reduceMotion": "Reduceți animațiile",
  "a11y.reduceMotionSub": "Dezactivează majoritatea animațiilor",
  "a11y.highContrast": "Contrast ridicat",
  "a11y.highContrastSub": "Margini și text mai accentuate",
  "a11y.textSize": "Mărimea textului",
  "a11y.sizeDefault": "Implicită",
  "a11y.sizeLarger": "Mai mare",
  "a11y.sizeLargest": "Cea mai mare",
  "a11y.textNote": "Textul crește în toată aplicația.",
  "help.shortcutsSub": "Căutare, conversație nouă, arhivate, trimitere",
  "help.questions": "Întrebări frecvente",
  "help.q1": "Cum găsesc pe cineva?",
  "help.a1": "Atingeți butonul de scriere din Conversații și căutați după nume, nume de utilizator sau număr de telefon. Cineva apare doar dacă are un cont Parley.",
  "help.q2": "Cum încep un grup?",
  "help.a2": "Atingeți butonul de scriere, alegeți Grup nou, selectați persoanele, apoi dați-i un nume.",
  "help.q3": "Ce sunt comunitățile?",
  "help.a3": "O comunitate are un canal de anunțuri în care postează doar administratorii ei, plus orice grupuri pornite de membrii săi. Alăturați-vă uneia din secțiunea Comunități.",
  "help.q4": "Cum funcționează apelurile programate?",
  "help.q5": "Cum funcționează apelurile de grup?",
  "help.q6": "Cum ascund o conversație?",
  "help.a6": "Deschideți ecranul ei de informații și activați Blocarea conversației. Conversația trece în Conversații blocate, din partea de sus a Conversațiilor, care se deschide cu PIN-ul dumneavoastră.",
  "help.version": "Parley {version}",
  "home.pick": "Alegeți o secțiune ca să vedeți și să modificați setările ei.",
  "chats.theme": "Tema conversației",
  "wallpaper.plain": "Simplă",
  "wallpaper.photo": "Fotografia dumneavoastră",
  "wallpaper.upload": "Încărcați o fotografie",
  "wallpaper.change": "Schimbați fotografia",
  "wallpaper.uploading": "Se încarcă fotografia…",
  "wallpaper.photoSet": "Fotografia a fost setată ca temă a conversației",
  "wallpaper.photoRemoved": "Fotografia a fost eliminată",
  "wallpaper.remove": "Eliminați fotografia",
  "privacy.seen": "Ce văd ceilalți",
  "privacy.seenNote": "My contacts are people you’ve chatted or called with.", // en
  "privacy.everyoneSub": "Oricine este pe Parley",
  "privacy.contactsSub": "Persoane cu care ați vorbit sau ați sunat",
  "privacy.hiddenSub": "Ascuns pentru toată lumea",
  "privacy.noAddSub": "Nimeni nu vă poate adăuga",
  "privacy.photoNote": "Persoanele care nu vă pot vedea fotografia văd inițialele dumneavoastră.",
  "privacy.blockedTitle": "Blocate",
  "privacy.blockedNote": "Blocked people can’t message, call or see your profile.", // en
  "privacy.howToBlock": "Pentru a bloca pe cineva, deschideți informațiile conversației cu acea persoană.",
  "privacy.unblock": "Deblocați",
  "privacy.unblockName": "Deblocați pe {name}",
  "notify.style": "Stilul alertelor",
  "notify.reactions": "Reacții",
  "notify.reactionsSub": "Când cineva reacționează la mesajul dvs.",
  "chats.callLog": "Istoric apeluri",
  "chats.callLogNote": "Older calls are deleted automatically.", // en
  "chats.callLogOff": "Istoricul apelurilor se păstrează până când este șters",
  "chats.callLogOn": "Jurnalele de apeluri se șterg după {length}",
  "chats.fullQuality": "Trimite fotografiile în calitate maximă",
  "chats.fullQualitySub": "Fotografiile își păstrează dimensiunea și detaliile",
  "appLock.title": "Blocarea aplicației",
  "appLock.note": "Cere un PIN pentru a deschide Parley pe acest dispozitiv. Nu este blocarea telefonului dvs. Se păstrează doar pe acest dispozitiv și blochează ecranul; conversațiile rămân neschimbate.",
  "appLock.onSub": "Activat. Parley cere PIN-ul după ce ați fost plecat un timp",
  "appLock.offSub": "Dezactivat. Parley se deschide fără PIN",
  "appLock.setTitle": "Activați blocarea aplicației",
  "appLock.turnOn": "Activați",
  "appLock.on": "Blocarea aplicației este activată",
  "appLock.off": "Blocarea aplicației este dezactivată",
  "appLock.change": "Schimbați PIN-ul",
  "appLock.changeSub": "Alegeți un nou PIN pentru blocarea aplicației",
  "appLock.changed": "PIN-ul blocării aplicației a fost schimbat",
  "appLock.turnOff": "Dezactivați blocarea aplicației",
  "appLock.offHint": "Introduceți PIN-ul blocării aplicației pentru a o dezactiva",
  "appLock.after": "Blocați după",
  "appLock.now": "Imediat",
  "appLock.oneMinute": "1 minut de absență",
  "appLock.fiveMinutes": "5 minute de absență",
  "appLock.newPin": "PIN nou",
  "appLock.newPinHint": "4 până la 6 cifre",
  "appLock.again": "Introduceți-l din nou",
  "appLock.currentPin": "PIN-ul actual",
  "appLock.currentPinHint": "PIN-ul pe care îl folosiți acum",
  "appLock.enter": "Introduceți PIN-ul",
  "appLock.lockedHint": "4 până la 6 cifre",
  "appLock.lockedTitle": "Parley este blocat",
  "appLock.lockedSub": "Introduceți PIN-ul blocării aplicației pentru a-l deschide",
  "appLock.unlock": "Deblocați",
  "clockOff": "Ceasul dispozitivului dvs. are o diferență de {minutes} minute, așa că orele mesajelor pe care le trimiteți pot fi greșite. Activați data și ora automate din setările dispozitivului.",
  "home.invite": "Invită un prieten",
  "home.inviteSub": "Trimite cuiva linkul către Parley",
  "home.inviteText": "Alătură-te mie pe Parley",
  "help.feedbackSub": "Spune echipei ce funcționează și ce nu",
  "help.privacy": "Politica de confidențialitate",
  "help.privacySub": "Cum tratează Parley datele tale",
  "storage.sent": "Trimise",
  "storage.received": "Primite",
  "storage.mediaSent": "Fotografii, videoclipuri, mesaje vocale și fișiere trimise",
  "storage.mediaReceived": "Fotografii, videoclipuri, mesaje vocale și fișiere primite",
  "storage.lessData": "Folosește mai puține date pentru apeluri",
  "storage.lessDataOn": "Calitate mai mică, mai puține date",
  "storage.lessDataOff": "Calitate maximă",
  "storage.lessDataNote": "Lowers call quality so calls use less mobile data.", // en
  "storage.usage": "Utilizarea rețelei",
  "storage.usageNote": "Counted since {date}. Calls aren’t included.", // en
  "storage.resetUsage": "Reset statistics", // en
  "privacy.protectIp": "Protejați adresa IP în apeluri",
  "privacy.protectIpSub": "Calls go through Parley’s relay, so your IP address stays hidden.", // en
  "privacy.cameraEffects": "Permiteți efectele camerei",
  "privacy.cameraEffectsSub": "Filters and backgrounds in video calls.", // en
  "privacy.callFiltering": "Apeluri de la persoane necunoscute",
  "privacy.callFilteringNote": "Calls from your contacts always ring.", // en
  "privacy.filterNever": "Sună ca de obicei",
  "privacy.filterNeverSub": "Apelurile de la oricine vă poate suna sună normal.",
  "privacy.filterAsk": "Întrebați de ce sună",
  "privacy.filterAskSub": "They say who they are and why they’re calling before it rings.", // en
  "help.setupSub": "Numele și fotografia dumneavoastră, conversațiile de adus și notificările",
  "help.a4": "Deschideți Apeluri și atingeți Programați sau atingeți Programați în informațiile unei persoane. Alegeți cu cine, ziua și ora. Parley vă amintește cu cinci minute înainte, iar apelul începe de pe cardul lui din secțiunea Programate.",
  "help.a5": "Atingeți butonul de apel într-un grup. Un apel vocal sau video îi sună pe toți cei din grup care sunt disponibili; un chat vocal nu sună pe nimeni, iar ceilalți intră când doresc. Oricine din grup poate intra într-un apel în desfășurare din bannerul din partea de sus a conversației. Până la 16 persoane.",
  "locked.note": "Blocarea conversațiilor ascunde conversațiile de pe ecranele dumneavoastră, iar notificările lor nu afișează nume sau text. Conversațiile blocate sunt criptate cap-coadă ca orice altă conversație; PIN-ul doar le ascunde pe acest dispozitiv.",
  "qr.open": "Cod QR",
  "qr.title": "Cod QR",
  "qr.mine": "Codul meu",
  "qr.scan": "Scanați codul",
  "qr.contact": "Contact Parley",
  "qr.codeLabel": "Cod QR pentru a-i trimite un mesaj lui {name} pe Parley",
  "qr.private": "Codul dumneavoastră QR este privat. Oricine cu care îl distribuiți îl poate scana ca să vă trimită mesaje, chiar dacă doar contactele dumneavoastră vă pot scrie.",
  "qr.copyLink": "Copiați linkul",
  "qr.copied": "Linkul a fost copiat",
  "qr.shareText": "Trimiteți-i un mesaj lui {name} pe Parley",
  "qr.reset": "Resetați codul QR",
  "qr.resetTitle": "Resetați codul QR?",
  "qr.resetBody": "Codul QR și linkul actuale nu vor mai funcționa. Oricine le are va avea nevoie de noul dumneavoastră cod.",
  "qr.resetAction": "Resetați",
  "qr.resetDone": "Codul QR a fost resetat",
  "qr.pointCamera": "Îndreptați camera spre un cod QR Parley",
  "qr.scanHint": "Scanați codul QR Parley al cuiva ca să vedeți cine este și să-i trimiteți un mesaj.",
  "qr.fromPhoto": "Scanați dintr-o fotografie",
  "qr.scanAgain": "Scanați din nou",
  "qr.reading": "Se citește fotografia…",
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
  "data.preparing": "Se pregătește descărcarea",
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
