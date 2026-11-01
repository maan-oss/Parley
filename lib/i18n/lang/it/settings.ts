import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const it: Translation<typeof en> = {
  "import.contacts.title": "Contatti da un file",
  "import.contacts.text": "Usa un file di contatti (.vcf) dal tuo telefono, iCloud o Google Contacts.",
  "import.contacts.choose": "Scegli un file di contatti",
  "import.contacts.count_one": "{count} contatto con un numero",
  "import.contacts.count_other": "{count} contatti con un numero",
  "import.contacts.find": "Trova su Parley",
  "import.contacts.error": "Questo file non ha contatti con un numero.",
  "import.row.title": "Importa chat",
  "import.row.sub": "Importa chat da WhatsApp o Telegram",
  "import.title": "Chat importate",
  "import.empty.title": "Nessuna chat importata",
  "import.empty.text": "Le chat che importi sono crittografate end-to-end. Compaiono su tutti i tuoi dispositivi e Parley non può leggerle.",
  "import.count_one": "{count} messaggio",
  "import.count_other": "{count} messaggi",
  "import.files_one": "{count} file",
  "import.files_other": "{count} file",
  "import.choose": "Scegli un file",
  "import.another": "Scegli un altro file",
  "import.reading": "Lettura del file…",
  "import.review.title": "Scegli cosa importare",
  "import.review.text": "Seleziona le chat da importare. Poi scegli il tuo nome in ciascuna.",
  "import.review.me": "Quale nome sei tu?",
  "import.review.notSure": "Non so",
  "import.review.import_one": "Importa {count} chat",
  "import.review.import_other": "Importa {count} chat",
  "import.review.none": "Scegli una chat",
  "import.saving": "Importazione… {done} di {total}",
  "import.done.title": "Chat importate",
  "import.done.text": "Sono qui adesso e arrivano sugli altri tuoi dispositivi man mano che si sincronizzano.",
  "import.missing_one": "{count} file non era nell'esportazione, quindi non può essere mostrato.",
  "import.missing_other": "{count} file non erano nell'esportazione, quindi non possono essere mostrati.",
  "import.error.notExport": "Questa non è un'esportazione di WhatsApp o Telegram.",
  "import.error.read": "Parley non è riuscito a leggere quel file.",
  "import.viewer.note": "Crittografate end-to-end. Parley non può leggere queste chat, che compaiono su tutti i tuoi dispositivi.",
  "import.syncing": "Invio agli altri tuoi dispositivi…",
  "import.media.missing": "Non nell'esportazione",
  "import.media.open": "Apri",
  "import.remove": "Rimuovi chat",
  "import.remove.title": "Rimuovere questa chat?",
  "import.remove.text": "Viene rimossa da questo dispositivo e dagli altri tuoi dispositivi. Il file di esportazione non cambia.",
  "import.remove.confirm": "Rimuovi",
  "import.how.title": "Come esportare",
  "import.how.whatsapp": "In WhatsApp apri la chat e scegli Esporta chat. Scegli Includi file multimediali per importare foto e note vocali, poi salva il file.",
  "import.how.telegram": "In Telegram Desktop scegli Esporta cronologia chat e seleziona JSON. Poi scegli qui quel file.",
  "privacy.messagesQuestion": "Chi può inviare messaggi a Lei",
  "privacy.messagesNote": "Chi non può inviarLe messaggi viene avvisato quando prova ad avviare una chat.",
  "privacy.noMessagesSub": "Nessuno può avviare una chat con Lei",
  "backup.sub": "Conservi i messaggi in un file che si apre solo con la Sua passphrase",
  "backup.saveTitle": "Salva un backup",
  "backup.saveBody": "Parley scrive i messaggi letti da questo browser in un unico file e lo cifra con la Sua passphrase. Parley non conserva il file. Se perde la passphrase, il backup non potrà essere aperto.",
  "backup.passphrase": "Passphrase",
  "backup.again": "Digiti di nuovo",
  "backup.save": "Salva backup",
  "backup.saving": "Creazione del backup…",
  "backup.saved_one": "Backup di {count} messaggio salvato.",
  "backup.saved_other": "Backup di {count} messaggi salvato.",
  "backup.restoreTitle": "Ripristina un backup",
  "backup.restoreBody": "Scelga un file di backup e inserisca la Sua passphrase. I messaggi tornano su questo browser e la pagina si ricarica.",
  "backup.file": "File di backup",
  "backup.restore": "Ripristina",
  "backup.restoring": "Ripristino…",
  "backup.restored_one": "Ripristinato {count} messaggio. Ricaricamento…",
  "backup.restored_other": "Ripristinati {count} messaggi. Ricaricamento…",
  "section.chatBackup": "Backup delle chat",
  "chatBackup.row": "Backup delle chat",
  "chatBackup.rowOff": "Disattivato",
  "chatBackup.rowLast": "Ultimo backup: {when}",
  "chatBackup.rowNone": "Attivo, il primo backup non è ancora terminato",
  "chatBackup.offTitle": "Esegua il backup delle Sue chat",
  "chatBackup.offBody": "Recuperi i Suoi messaggi se perde o cambia telefono, senza bisogno di un altro dispositivo. Solo la Sua chiave di recupero o la Sua passkey possono aprire il backup. Parley non può.",
  "chatBackup.turnOn": "Attiva backup",
  "chatBackup.onTitle": "Il backup delle Sue chat è attivo",
  "chatBackup.noneYetTitle": "Il backup è attivo",
  "chatBackup.noneYet": "Il primo backup non è ancora terminato.",
  "chatBackup.lastBackup": "Ultimo backup",
  "chatBackup.size": "Dimensione",
  "chatBackup.when": "{day}, {time}",
  "chatBackup.madeHere": "Creato su questo dispositivo",
  "chatBackup.madeOn": "Creato su {device}",
  "chatBackup.otherDevice": "I Suoi backup vengono creati da {device}. Esegua ora un backup per crearli invece da questo dispositivo.",
  "chatBackup.deviceGone": "Il dispositivo che creava i Suoi backup è uscito dall’account. Esegua ora un backup per continuare da questo dispositivo.",
  "chatBackup.olderOnServer": "Sul server di Parley c’è un backup più vecchio dell’ultimo creato da questo dispositivo, quindi è il momento di farne uno nuovo.",
  "chatBackup.backUpNow": "Esegui backup ora",
  "chatBackup.preparing": "Protezione dei messaggi…",
  "chatBackup.backingUp": "Backup in corso… {percent}",
  "chatBackup.sent": "{size} inviati, con crittografia end-to-end",
  "chatBackup.finishing": "Completamento…",
  "chatBackup.doneToast": "Backup delle chat completato.",
  "chatBackup.settings": "Backup",
  "chatBackup.frequency": "Backup automatico",
  "chatBackup.daily": "Giornaliero",
  "chatBackup.dailySub": "Una volta al giorno, mentre Parley è aperto",
  "chatBackup.weekly": "Settimanale",
  "chatBackup.weeklySub": "Una volta alla settimana, mentre Parley è aperto",
  "chatBackup.monthly": "Mensile",
  "chatBackup.monthlySub": "Una volta al mese, mentre Parley è aperto",
  "chatBackup.off": "Disattivato",
  "chatBackup.offSub": "Solo quando tocca Esegui backup ora",
  "chatBackup.videos": "Includi video",
  "chatBackup.videosOn": "I video si riproducono su un nuovo telefono",
  "chatBackup.videosOff": "I video restano bloccati su un nuovo telefono",
  "chatBackup.wifi": "Backup solo con Wi-Fi",
  "chatBackup.wifiOn": "I backup automatici aspettano il Wi-Fi",
  "chatBackup.wifiOff": "I backup automatici usano anche i dati mobili",
  "chatBackup.settingsNote": "Un backup contiene il testo dei Suoi messaggi e le chiavi di foto, video e documenti. I file restano sul server di Parley, protetti, così il backup rimane leggero.",
  "chatBackup.protection": "Crittografia end-to-end",
  "chatBackup.byKey": "Protetto con una chiave di recupero",
  "chatBackup.byKeySub": "Si apre con la Sua chiave di 64 cifre",
  "chatBackup.byPasskey": "Protetto con una passkey",
  "chatBackup.byPasskeySub": "Si apre con impronta, volto o blocco schermo",
  "chatBackup.protectionNote": "Parley non può aprire il Suo backup né reimpostarne la chiave. Senza la Sua chiave o passkey, il backup non può essere ripristinato.",
  "chatBackup.changeTitle": "Cambia protezione",
  "chatBackup.changeKey": "Cambia chiave di recupero",
  "chatBackup.changeKeySub": "Ottenga una nuova chiave. Quella vecchia smette di funzionare.",
  "chatBackup.usePasskey": "Usa invece una passkey",
  "chatBackup.usePasskeySub": "Lo sblocchi con impronta, volto o blocco schermo",
  "chatBackup.useKey": "Usa invece una chiave di recupero",
  "chatBackup.useKeySub": "Una chiave di 64 cifre che funziona su qualsiasi telefono",
  "chatBackup.changeNote": "Il backup viene protetto di nuovo subito. La vecchia protezione smette di funzionare appena l’operazione termina.",
  "chatBackup.restoreRow": "Ripristina dal backup",
  "chatBackup.restoreRowSub": "Recuperi su questo dispositivo i messaggi del backup",
  "chatBackup.fileGroup": "File di backup",
  "chatBackup.fileRow": "File di backup",
  "chatBackup.turnOff": "Disattiva backup",
  "chatBackup.turnOffSub": "Elimina il backup dal server di Parley",
  "chatBackup.turnOffTitle": "Disattivare il backup delle chat?",
  "chatBackup.turnOffBody": "Il backup verrà eliminato subito dal server di Parley. I messaggi sui Suoi dispositivi restano.",
  "chatBackup.turnOffAction": "Disattiva",
  "chatBackup.turnedOff": "Il backup delle chat è disattivato. Il backup è stato eliminato.",
  "chatBackup.protectTitle": "Protegga il Suo backup",
  "chatBackup.protectBody": "Scelga cosa apre il backup. Parley non può aprirlo né reimpostarlo al posto Suo.",
  "chatBackup.passkeyOption": "Passkey",
  "chatBackup.passkeyOptionSub": "Impronta, volto o blocco schermo. Ideale se le Sue passkey passano con Lei a un nuovo telefono.",
  "chatBackup.passkeyNo": "Questo browser non può proteggere un backup con una passkey.",
  "chatBackup.keyOption": "Chiave di recupero di 64 cifre",
  "chatBackup.keyOptionSub": "La scriva su carta o la conservi in un gestore di password. Funziona su qualsiasi telefono.",
  "chatBackup.recommended": "Consigliata",
  "chatBackup.continue": "Continua",
  "chatBackup.keyTitle": "La Sua chiave di recupero",
  "chatBackup.keyBody": "La scriva o la salvi in un posto sicuro, lontano da questo telefono. Le servirà per ripristinare le chat, e Parley non può mostrarla di nuovo.",
  "chatBackup.keyAria": "Chiave di recupero, 16 gruppi di 4 cifre",
  "chatBackup.copy": "Copia",
  "chatBackup.copied": "Chiave copiata. La incolli in un posto sicuro.",
  "chatBackup.download": "Salva come file",
  "chatBackup.saved": "L’ho salvata",
  "chatBackup.group": "Gruppo {n}",
  "chatBackup.groupDigits": "Gruppo {n}: {digits}",
  "chatBackup.confirmTitle": "Confermi la chiave",
  "chatBackup.confirmBody": "Scriva i gruppi {a} e {b} della Sua chiave di recupero, per verificare di averla.",
  "chatBackup.confirmWrong": "Non corrisponde alla Sua chiave. Controlli quei due gruppi e riprovi.",
  "chatBackup.showAgain": "Mostra chiave",
  "chatBackup.confirm": "Attiva backup",
  "chatBackup.confirmChange": "Usa la nuova chiave",
  "chatBackup.passkeyWaiting": "Usi la passkey per proteggere il backup…",
  "chatBackup.passkeyName": "Backup delle chat",
  "chatBackup.keyFileTitle": "Backup delle chat di Parley: chiave di recupero di @{handle}",
  "chatBackup.keyFileNote": "La conservi in un posto sicuro, lontano dal telefono. Apre il backup delle Sue chat e Parley non può reimpostarla.",
  "chatBackup.restoreTitle": "Ripristini le Sue chat",
  "chatBackup.restoreFrom": "Backup: {when}",
  "chatBackup.restoreSize": "{size}, creato su {device}",
  "chatBackup.restoreBody": "Inserisca la chiave di recupero che ha salvato quando ha attivato il backup.",
  "chatBackup.restorePasskeyBody": "Questo backup è protetto con una passkey. La usi per ripristinare le chat.",
  "chatBackup.keyLabel": "Chiave di recupero",
  "chatBackup.keyPlaceholder": "64 cifre",
  "chatBackup.keyCount": "{count} di 64 cifre",
  "chatBackup.restore": "Ripristina",
  "chatBackup.restorePasskey": "Ripristina con passkey",
  "chatBackup.notNow": "Non ora",
  "chatBackup.checking": "Verifica della chiave…",
  "chatBackup.downloading": "{got} di {total}",
  "chatBackup.restoring": "Ripristino… {percent}",
  "chatBackup.restoredTitle": "Chat ripristinate",
  "chatBackup.restored_one": "{count} messaggio è stato recuperato dal backup.",
  "chatBackup.restored_other": "{count} messaggi sono stati recuperati dal backup.",
  "chatBackup.restoredNone": "Tutto il contenuto del backup era già su questo dispositivo.",
  "chatBackup.restoredNote": "Un messaggio arrivato dopo {when} mostra “In attesa di questo messaggio” finché non tocca Richiedi di nuovo, così il telefono del mittente lo invia un’altra volta.",
  "chatBackup.close": "Fine",
  "chatBackup.unlockTitle": "Backup da questo dispositivo",
  "chatBackup.unlockBody": "Inserisca la chiave di recupero una volta, così questo dispositivo potrà creare i Suoi backup.",
  "chatBackup.unlockPasskeyBody": "Usi la passkey una volta, così questo dispositivo potrà creare i Suoi backup.",
  "chatBackup.unlock": "Continua",
  "chatBackup.unlockPasskey": "Usa passkey",
  "chatBackup.offerOther": "Può anche approvare questo dispositivo da un telefono o un computer su cui ha effettuato l’accesso.",
  "back": "Torna alle impostazioni",
  "title": "Impostazioni",
  "section.account": "Account",
  "section.privacy": "Privacy",
  "section.devices": "Dispositivi collegati",
  "section.chats": "Chat",
  "section.notifications": "Notifiche",
  "section.appearance": "Aspetto",
  "section.accessibility": "Accessibilità",
  "section.storage": "I Suoi dati",
  "section.help": "Aiuto e informazioni",
  "section.notFound": "Non trovato",
  "section.missing": "Questa pagina delle impostazioni non esiste.",
  "appearance.theme": "Tema",
  "appearance.themeLight": "Chiaro",
  "appearance.themeDark": "Scuro",
  "appearance.languageHint": "Menu ed etichette cambiano subito. I messaggi restano nella lingua in cui sono stati scritti.",
  "home.aboutEmpty": "Aggiunga una riga su di Sé",
  "home.accountSub": "Profilo, nome utente, password",
  "home.privacySub": "Ultimo accesso, conferme di lettura",
  "home.devicesSub": "Dove ha effettuato l’accesso",
  "home.chatsSub": "Backup, cronologia, qualità foto",
  "home.notificationsSub": "Messaggi, gruppi e chiamate",
  "home.accessibilitySub": "Tema, dimensione testo, lingua",
  "home.helpSub": "Domande, segnalazioni, privacy",
  "home.signOut": "Esci",
  "home.signingOut": "Uscita in corso…",
  "home.signOutTitle": "Uscire da Parley?",
  "home.signOutBody": "Questo browser dimenticherà le Sue chat e le Sue chiavi. Potrà accedere di nuovo in qualsiasi momento.",
  "home.signOutAction": "Esci",
  "home.signedInAs": "Connesso come {handle}",
  "account.photoUpdated": "Foto del profilo aggiornata",
  "account.photoRemoved": "Foto del profilo rimossa",
  "account.name": "Nome",
  "account.about": "Info",
  "account.saveProfile": "Salva profilo",
  "account.profileSaved": "Profilo salvato",
  "account.saving": "Salvataggio…",
  "profile.editName": "Modifica nome",
  "profile.editAbout": "Modifica info",
  "profile.addAbout": "Aggiunga una riga su di Sé",
  "profile.hint": "Tocchi il nome, la riga o il banner per modificarlo.",
  "profile.bannerUpdated": "Banner aggiornato",
  "profile.bannerRemoved": "Banner rimosso",
  "qr.open": "Codice QR",
  "qr.title": "Codice QR",
  "qr.mine": "Il mio codice",
  "qr.scan": "Scansiona codice",
  "qr.contact": "Contatto Parley",
  "qr.codeLabel": "Codice QR per scrivere a {name} su Parley",
  "qr.private": "Il Suo codice QR è privato. Chiunque lo riceva da Lei può scansionarlo per scriverLe, anche se solo i Suoi contatti possono scriverLe.",
  "qr.copyLink": "Copia link",
  "qr.copied": "Link copiato",
  "qr.shareText": "Scrivi a {name} su Parley",
  "qr.reset": "Reimposta codice QR",
  "qr.resetTitle": "Reimpostare il codice QR?",
  "qr.resetBody": "Il Suo codice QR e il Suo link attuali smetteranno di funzionare. Chi li ha dovrà ricevere il Suo nuovo codice.",
  "qr.resetAction": "Reimposta",
  "qr.resetDone": "Codice QR reimpostato",
  "qr.pointCamera": "Inquadri un codice QR di Parley con la fotocamera",
  "qr.scanHint": "Scansioni il codice QR di Parley di qualcuno per vedere chi è e scrivergli.",
  "qr.fromPhoto": "Scansiona da una foto",
  "qr.scanAgain": "Scansiona di nuovo",
  "qr.reading": "Lettura della foto…",
  "bump.open": "Avvicinare per condividere",
  "bump.title": "Avvicinare per condividere",
  "bump.listenTitle": "Avvicini i telefoni l’uno all’altro",
  "bump.timeout": "Nessun telefono si è avvicinato abbastanza",
  "bump.again": "Riprova",
  "bump.noSound": "Questo browser non può condividere tramite suono",
  "bump.micOff": "Consenta a Parley l’uso del microfono per l’avvicinamento",
  "bump.save": "Salva contatto",
  "bump.notNow": "Non ora",
  "bump.saved": "Salvato nei contatti",
  "username.title": "Nome utente",
  "username.changed": "Il Suo nome utente ora è {handle}",
  "username.wait": "Ha cambiato il nome utente di recente. Potrà cambiarlo di nuovo il {date}.",
  "username.invalid": "Usi da 3 a 24 lettere minuscole, numeri, punti o trattini bassi.",
  "username.rules": "Da 3 a 24 lettere minuscole, numeri, punti o trattini bassi. Può cambiarlo una volta ogni 14 giorni.",
  "username.change": "Cambia nome utente",
  "phone.title": "Numero di telefono",
  "phone.placeholder": "Facoltativo, ad es. +61 400 000 000",
  "phone.hint": "Le persone possono trovarLa tramite numero quando cercano su Parley. Il Suo numero non viene mai mostrato nei risultati di ricerca.",
  "phone.save": "Salva numero",
  "phone.saved": "Numero di telefono salvato",
  "phone.removed": "Numero di telefono rimosso",
  "password.title": "Password",
  "password.mismatch": "Le nuove password non corrispondono.",
  "password.changed": "Password cambiata. Gli altri dispositivi sono stati disconnessi.",
  "password.current": "Password attuale",
  "password.newPlaceholder": "Nuova password (almeno {min} caratteri)",
  "password.new": "Nuova password",
  "password.againPlaceholder": "Digiti di nuovo la nuova password",
  "password.confirm": "Conferma nuova password",
  "password.changing": "Modifica in corso…",
  "password.change": "Cambia password",
  "twoStep.title": "Verifica in due passaggi",
  "passkeys.title": "Passkey",
  "passkeys.intro": "Acceda con l’impronta, il volto o il blocco schermo invece che con la password.",
  "passkeys.none": "Nessuna passkey per ora.",
  "passkeys.addedOn": "Aggiunta il {date}",
  "passkeys.lastUsed": "Ultimo utilizzo il {date}",
  "passkeys.neverUsed": "Non ancora utilizzata",
  "passkeys.namePlaceholder": "Dia un nome a questa passkey",
  "passkeys.add": "Aggiungi una passkey",
  "passkeys.remove": "Rimuovi",
  "passkeys.removeTitle": "Rimuovere questa passkey?",
  "passkeys.removeText": "Non potrà più accedere con essa.",
  "passkeys.removed": "Passkey rimossa",
  "passkeys.added": "Passkey aggiunta",
  "passkeys.unsupported": "Questo browser non può usare le passkey.",
  "passkeys.defaultName": "Passkey",
  "twoStep.turnedOn": "La verifica in due passaggi è attiva",
  "twoStep.turnedOff": "La verifica in due passaggi è disattivata",
  "twoStep.checking": "Verifica…",
  "twoStep.onText": "Attiva. L’accesso richiede un codice dalla Sua app di autenticazione.",
  "twoStep.yourPassword": "La Sua password",
  "twoStep.passwordLabel": "Password per disattivare la verifica in due passaggi",
  "twoStep.turnOff": "Disattiva",
  "twoStep.turnOffButton": "Disattiva verifica in due passaggi",
  "twoStep.setupText": "Aggiunga questa chiave a un’app di autenticazione, poi inserisca il codice a sei cifre che mostra.",
  "twoStep.copyKey": "Copia chiave di configurazione",
  "twoStep.keyCopied": "Chiave di configurazione copiata",
  "twoStep.codePlaceholder": "Codice di 6 cifre",
  "twoStep.codeLabel": "Codice dalla Sua app",
  "twoStep.turnOn": "Attiva",
  "twoStep.offText": "Disattivata. Aggiunge un secondo passaggio per accedere da un nuovo dispositivo.",
  "twoStep.setUp": "Configura",
  "recovery.title": "Codice di recupero",
  "recovery.created": "Nuovo codice di recupero creato. Il precedente non funziona più.",
  "recovery.text": "Usi questo codice con il nome utente per reimpostare una password dimenticata. Creare un nuovo codice rende inutilizzabile quello precedente.",
  "recovery.passwordLabel": "Password per creare un nuovo codice di recupero",
  "recovery.createCode": "Crea nuovo codice",
  "recovery.createNew": "Crea un nuovo codice di recupero",
  "recovery.sheetTitle": "Il Suo nuovo codice di recupero",
  "recovery.sheetText": "Lo scriva e lo conservi in un luogo sicuro. Non verrà mostrato di nuovo.",
  "recovery.saved": "L’ho salvato",
  "data.download": "Scarica i Suoi dati",
  "data.downloadSub": "Un file ZIP con le Sue chat, chiamate, stati, impostazioni e contenuti multimediali",
  "deleteAccount.row": "Elimina account",
  "deleteAccount.rowSub": "Rimuove il Suo profilo, le chat avviate da Lei e i Suoi dati",
  "deleteAccount.title": "Eliminare il Suo account?",
  "deleteAccount.body": "L’operazione non può essere annullata. Lei esce da ogni gruppo, i Suoi messaggi vengono rimossi dalle chat e i Suoi contatti vedono «Account eliminato» al Suo posto.",
  "deleteAccount.name": "Account eliminato",
  "deleteAccount.passwordLabel": "Password per eliminare l’account",
  "deleteAccount.keep": "Mantieni account",
  "deleteAccount.deleting": "Eliminazione in corso…",
  "visibility.everyone": "Tutti",
  "visibility.contacts": "I miei contatti",
  "visibility.nobody": "Nessuno",
  "privacy.lastSeen": "Ultimo accesso online",
  "privacy.lastSeenQuestion": "Chi può vedere quando Lei era online l’ultima volta",
  "privacy.lastSeenNote": "Se sceglie Nessuno, non vedrà nemmeno l’ultimo accesso degli altri.",
  "privacy.photo": "Foto del profilo",
  "privacy.photoQuestion": "Chi può vedere la Sua foto del profilo",
  "privacy.about": "Info",
  "privacy.aboutQuestion": "Chi può vedere la Sua riga informativa",
  "privacy.groups": "Gruppi",
  "privacy.groupsQuestion": "Chi può aggiungerLa ai gruppi",
  "privacy.groupsNote": "Chi non può aggiungerLa può inviarLe invece un link per entrare.",
  "privacy.calls": "Chiamate",
  "privacy.callFiltering": "Chiamate da persone sconosciute",
  "privacy.callFilteringNote": "Le chiamate dai Suoi contatti squillano sempre.",
  "privacy.filterNever": "Squilla normalmente",
  "privacy.filterNeverSub": "Le chiamate di chiunque possa chiamarLa squillano normalmente.",
  "privacy.filterAsk": "Chiedi il motivo della chiamata",
  "privacy.filterAskSub": "Dicono chi sono e perché chiamano prima che squilli.",
  "privacy.silenceCalls": "Silenzia i chiamanti sconosciuti",
  "privacy.silenceCallsSub": "Non squillano e compaiono come chiamate perse.",
  "privacy.protectIp": "Proteggi l’indirizzo IP nelle chiamate",
  "privacy.protectIpSub": "Le chiamate passano dal server di inoltro di Parley, così il Suo indirizzo IP resta nascosto.",
  "privacy.cameraEffects": "Consenti effetti della fotocamera",
  "privacy.cameraEffectsSub": "Filtri e sfondi nelle videochiamate.",
  "privacy.messages": "Messaggi",
  "privacy.readReceipts": "Conferme di lettura",
  "privacy.readReceiptsSub": "Spunte blu quando ha letto un messaggio",
  "privacy.typing": "Indicatore di scrittura",
  "privacy.typingSub": "Consente agli altri di vedere quando sta scrivendo",
  "privacy.blocked": "Bloccati ({count})",
  "privacy.noneBlocked": "Nessuno è bloccato",
  "privacy.unknownPerson": "Persona sconosciuta",
  "privacy.unblocked": "Sbloccato",
  "devices.title": "Usi Parley su un altro browser",
  "devices.text": "Mostri qui un codice, poi lo inquadri o lo digiti sull’altro dispositivo, e lo consenta. Non serve la password sul nuovo browser.",
  "devices.signedIn": "Connesso",
  "devices.thisDevice": "{device} · questo dispositivo",
  "devices.activeNow": "Attivo ora · dal {since}",
  "devices.lastActive": "Ultima attività {when} · dal {since}",
  "devices.signOut": "Disconnetti {device}",
  "devices.signedOut": "Disconnesso da quel dispositivo",
  "devices.othersTitle": "Disconnettere gli altri dispositivi?",
  "devices.othersBody": "Ovunque tranne su questo dispositivo, dovrà accedere di nuovo.",
  "devices.othersAction": "Disconnetti gli altri",
  "devices.othersDone": "Altri dispositivi disconnessi",
  "devices.signOutAll": "Disconnetti da tutti gli altri dispositivi",
  "devices.label": "{browser} su {os}",
  "devices.browser": "Browser",
  "devices.unknownOs": "Dispositivo sconosciuto",
  "timer.off": "Disattivato",
  "timer.offSub": "I messaggi restano finché qualcuno non li elimina",
  "timer.24h": "24 ore",
  "timer.24hSub": "I messaggi scompaiono dopo un giorno",
  "timer.7d": "7 giorni",
  "timer.7dSub": "I messaggi scompaiono dopo una settimana",
  "timer.90d": "90 giorni",
  "timer.90dSub": "I messaggi scompaiono dopo tre mesi",
  "chats.display": "Visualizzazione",
  "chats.enterSends": "Invio invia",
  "chats.enterSendsSub": "Su computer: Invio invia, Maiusc+Invio aggiunge una riga",
  "chats.listOpensOn": "L’elenco chat si apre su",
  "chats.newChats": "Nuove chat",
  "chats.timer": "Messaggi a scomparsa predefiniti",
  "chats.timerOffSub": "Disattivati. Le nuove chat conservano i messaggi",
  "chats.timerOn": "Le nuove chat iniziano con {length}",
  "chats.timerOff": "Le nuove chat conservano i messaggi",
  "chats.timerNote": "Ogni chat può cambiare il proprio timer dalla schermata delle info.",
  "chats.archive": "Archivio",
  "chats.keepArchived": "Mantieni le chat archiviate",
  "chats.keepArchivedOn": "I nuovi messaggi non le estraggono dall’archivio",
  "chats.keepArchivedOff": "I nuovi messaggi le riportano nell’elenco",
  "chats.showUpdates": "Mostra aggiornamenti",
  "chats.showUpdatesOn": "Gli aggiornamenti appaiono nella lista delle chat",
  "chats.showUpdatesOff": "Gli aggiornamenti sono nascosti nella lista delle chat",
  "chats.links": "Link",
  "chats.linkPreviews": "Anteprime dei link",
  "chats.linkPreviewsOn": "Schede per i link web nelle chat",
  "chats.linkPreviewsOff": "Nessuna scheda, e nessun recupero per i link che invia",
  "chats.voiceTranscripts": "Trascrizioni dei messaggi vocali",
  "chats.voiceTranscriptsOn": "I messaggi vocali vengono inviati insieme a una versione scritta.",
  "chats.voiceTranscriptsOff": "I messaggi vocali vengono inviati senza versione scritta.",
  "chats.voiceTranscriptsNote": "Chrome ed Edge inviano l’audio al loro servizio di riconoscimento vocale. Gli altri browser non inviano testo.",
  "chats.linkPreviewsNote": "Il server di Parley apre ogni link una volta per crearne l’anteprima.",
  "chats.history": "Cronologia",
  "chats.clearAll": "Cancella tutte le chat",
  "chats.clearAllSub": "Svuota ogni chat. Le chat restano nell’elenco.",
  "chats.clearAllTitle": "Cancellare tutte le chat?",
  "chats.clearAllBody": "Ogni messaggio viene rimosso dalle chat. Gruppi e contatti restano.",
  "chats.clearAllAction": "Cancella tutto",
  "chats.cleared": "Tutte le chat cancellate",
  "locked.count_one": "{count} chat, aperta con il Suo PIN",
  "locked.count_other": "{count} chat, aperte con il Suo PIN",
  "locked.none": "Nessuna chat bloccata al momento",
  "locked.start": "Blocchi una chat dalla sua schermata Info per iniziare",
  "locked.show": "Mostra nell’elenco chat",
  "locked.showOn": "Una riga in cima alle chat",
  "locked.showOff": "Le apre solo da qui",
  "locked.showLabel": "Mostra le chat bloccate nell’elenco chat",
  "locked.changePin": "Cambia PIN",
  "locked.changePinSub": "Il PIN che apre ogni chat bloccata",
  "locked.turnOff": "Disattiva blocco chat",
  "locked.turnOffSub": "Sblocca ogni chat e dimentica il PIN",
  "locked.note": "Il blocco chat tiene le chat lontane dagli sguardi sui Suoi schermi, e le loro notifiche non mostrano nomi né testo. Le chat bloccate sono crittografate end-to-end come tutte le altre; il PIN le nasconde solo su questo dispositivo.",
  "locked.currentPin": "Inserisca il PIN attuale",
  "locked.currentPinHint": "Quello che usa per aprire le chat bloccate.",
  "locked.newPin": "Scelga un nuovo PIN",
  "locked.newPinHint": "Da 4 a 6 cifre.",
  "locked.newPinAgain": "Digiti di nuovo il nuovo PIN",
  "locked.pinChanged": "PIN cambiato",
  "locked.turnOffHint": "Ogni chat bloccata torna tra le chat e il PIN viene dimenticato.",
  "locked.turnedOff": "Il blocco chat è disattivato. Le chat bloccate sono tornate tra le chat.",
  "notify.desktopOn": "Avvisi desktop attivi",
  "notify.stayOff": "Gli avvisi restano disattivati",
  "notify.pushOn": "Avvisi attivi per questo browser",
  "notify.pushOff": "Avvisi disattivati per questo browser",
  "notify.closedOn": "Attivi per questo browser, anche quando Parley è chiuso",
  "notify.closedOff": "Riceva messaggi e chiamate su questo browser quando Parley è chiuso",
  "notify.testAlert": "Invia un avviso di prova",
  "notify.testAlertSub": "Ne invia uno a ciascuno dei tuoi dispositivi",
  "notify.testAlertOff": "Attiva prima gli avvisi qui sopra",
  "notify.testAlertSend": "Invia",
  "notify.testSent": "Avviso di prova inviato. Dovrebbe arrivare in pochi secondi.",
  "notify.testNone": "Nessun dispositivo è ancora configurato per gli avvisi.",
  "notify.testBody": "Gli avvisi funzionano su questo dispositivo.",
  "notify.blocked": "Bloccato nelle impostazioni del sito del browser",
  "notify.closedUnsupported": "Questo browser non può mostrare avvisi quando Parley è chiuso",
  "notify.messages": "Messaggi",
  "notify.messagesSub": "Nuovi messaggi nelle chat individuali",
  "notify.groups": "Gruppi",
  "notify.groupsSub": "Nuovi messaggi nei gruppi e negli annunci",
  "notify.calls": "Chiamate",
  "notify.callsSub": "Chiamate vocali e video in arrivo",
  "clockOff": "L’orologio del dispositivo è sfasato di {minutes} minuti, quindi gli orari dei messaggi che invia potrebbero essere sbagliati. Attivi data e ora automatiche nelle impostazioni del dispositivo.",
  "appLock.title": "Blocco app",
  "appLock.note": "Chiede un PIN per aprire Parley su questo dispositivo. Non è il blocco del telefono. Viene conservato solo su questo dispositivo e blocca lo schermo; le chat restano come sono.",
  "appLock.onSub": "Attivo. Parley chiede il Suo PIN dopo un periodo di inattività",
  "appLock.offSub": "Disattivo. Parley si apre senza PIN",
  "appLock.setTitle": "Attiva il blocco app",
  "appLock.turnOn": "Attiva",
  "appLock.on": "Il blocco app è attivo",
  "appLock.off": "Il blocco app è disattivato",
  "appLock.change": "Cambia PIN",
  "appLock.changeSub": "Scelga un nuovo PIN per il blocco app",
  "appLock.changed": "PIN del blocco app cambiato",
  "appLock.turnOff": "Disattiva blocco app",
  "appLock.offHint": "Inserisca il PIN del blocco app per disattivarlo",
  "appLock.after": "Blocca dopo",
  "appLock.now": "Subito",
  "appLock.oneMinute": "1 minuto di inattività",
  "appLock.fiveMinutes": "5 minuti di inattività",
  "appLock.newPin": "Nuovo PIN",
  "appLock.newPinHint": "Da 4 a 6 cifre",
  "appLock.again": "Lo inserisca di nuovo",
  "appLock.currentPin": "PIN attuale",
  "appLock.currentPinHint": "Il PIN che usa adesso",
  "appLock.enter": "Inserisca il PIN",
  "appLock.lockedHint": "Da 4 a 6 cifre",
  "appLock.lockedTitle": "Parley è bloccato",
  "appLock.lockedSub": "Inserisca il PIN del blocco app per aprirlo",
  "appLock.unlock": "Sblocca",
  "appLock.biometric": "Sblocchi con l’impronta o il volto",
  "appLock.useBiometric": "Usi impronta o volto",
  "appLock.biometricReason": "Sblocchi Parley",
  "import.media.clear": "Cancella contenuti multimediali",
  "import.media.clearTitle": "Eliminare i contenuti multimediali da tutti i tuoi dispositivi?",
  "import.media.clearText": "Foto, video e file di questa chat verranno rimossi da tutti i tuoi dispositivi. I messaggi restano.",
  "import.media.clearConfirm": "Cancella contenuti multimediali",
  "import.media.cleared": "Contenuti multimediali eliminati",
  "chats.callLog": "Cronologia chiamate",
  "chats.fullQuality": "Invia foto in qualità originale",
  "chats.fullQualitySub": "Le foto mantengono dimensioni e dettagli",
  "chats.callLogOff": "La cronologia delle chiamate viene conservata finché non viene eliminata",
  "chats.callLogOn": "I registri delle chiamate vengono eliminati dopo {length}",
  "chats.callLogNote": "Le chiamate più vecchie vengono eliminate automaticamente.",
  "notify.reactions": "Reazioni",
  "notify.reactionsSub": "Quando qualcuno reagisce al Suo messaggio",
  "notify.previews": "Mostra anteprime",
  "notify.previewsSub": "Mostra il testo dei nuovi messaggi nella notifica",
  "notify.sounds": "Suoni",
  "notify.soundsSub": "Un suono per ogni avviso",
  "notify.permGranted": "Attivi mentre Parley è aperto in un’altra scheda",
  "notify.permUnsupported": "Non supportato da questo browser",
  "notify.permDefault": "Consenta agli avvisi di comparire quando si trova altrove",
  "notify.desktop": "Avvisi desktop",
  "notify.allow": "Consenti",
  "notify.on": "Attivo",
  "notify.off": "Disattivo",
  "notify.closed": "Avvisi quando Parley è chiuso",
  "notify.sendFor": "Avvisi per",
  "notify.tone": "Suono dei messaggi",
  "notify.play": "Riproduci {tone}",
  "notify.toneOn": "Suona quando arriva un messaggio mentre Parley è aperto, a meno che quella chat non sia visibile o silenziata.",
  "notify.toneOff": "I suoni sono disattivati, quindi i messaggi arrivano in silenzio. Attivi Suoni qui sopra per sentire questo suono.",
  "notify.footer": "Gli avvisi desktop compaiono mentre Parley è aperto in una scheda in secondo piano. Gli avvisi a Parley chiuso si impostano per ogni browser. Su iPhone e iPad, aggiunga prima Parley alla schermata Home, poi li attivi lì.",
  "tone.glass": "Vetro",
  "tone.glassHint": "Due tocchi brillanti",
  "tone.pop": "Pop",
  "tone.popHint": "Un breve suono ascendente",
  "tone.chime": "Campanella",
  "tone.chimeHint": "Tre note ascendenti",
  "tone.drop": "Goccia",
  "tone.dropHint": "Una goccia d’acqua che cade",
  "tone.silent": "Silenzioso",
  "tone.silentHint": "Nessun suono",
  "storage.saved": "Salvato per il Suo account",
  "storage.chats": "Chat",
  "storage.texts": "Messaggi di testo",
  "storage.media": "Foto, note vocali e adesivi",
  "storage.documents": "Documenti",
  "storage.none": "Nessuno",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Stati",
  "storage.statusesValue": "{mine} Suoi · {others} di altri",
  "storage.calls": "Voci del registro chiamate",
  "storage.note": "Le chat si trovano sul server di Parley, quindi compaiono su ogni dispositivo da cui accede.",
  "storage.sent": "Inviato",
  "storage.received": "Ricevuto",
  "storage.mediaSent": "Foto, video, note vocali e file inviati",
  "storage.mediaReceived": "Foto, video, note vocali e file ricevuti",
  "storage.lessData": "Usa meno dati per le chiamate",
  "storage.lessDataOn": "Qualità più bassa, meno dati",
  "storage.lessDataOff": "Qualità completa",
  "storage.lessDataNote": "Riduce la qualità delle chiamate per usare meno dati mobili.",
  "storage.usage": "Utilizzo di rete",
  "storage.usageNote": "Conteggio dal {date}. Le chiamate non sono incluse.",
  "storage.resetUsage": "Azzera statistiche",
  "storage.power": "Risparmio energetico",
  "storage.powerOff": "Disattivato",
  "storage.powerOn": "On",
  "storage.powerAuto": "Automatico",
  "storage.powerNote": "Ferma quasi tutte le animazioni e le immagini, così Parley consuma meno batteria.",
  "storage.powerAutoNote": "Si attiva da solo quando la batteria è sotto il {percent} e non è in carica.",
  "storage.powerAutoNow": "Attivo ora: la batteria è al {percent}.",
  "storage.powerAutoUnknown": "Questo browser non indica il livello della batteria, quindi qui Automatico resta disattivato.",
  "a11y.motion": "Movimento e contrasto",
  "a11y.reduceMotion": "Riduci movimento",
  "a11y.reduceMotionSub": "Disattiva la maggior parte delle animazioni",
  "a11y.highContrast": "Alto contrasto",
  "a11y.highContrastSub": "Bordi e testo più marcati",
  "a11y.textSize": "Dimensione del testo",
  "a11y.sizeDefault": "Predefinita",
  "a11y.sizeLarger": "Più grande",
  "a11y.sizeLargest": "Massima",
  "a11y.textNote": "Il testo si ingrandisce in tutta l’app.",
  "help.setupSub": "Il Suo nome e la Sua foto, le chat da importare e le notifiche",
  "help.shortcutsSub": "Ricerca, nuova chat, archiviate, invio",
  "help.questions": "Domande frequenti",
  "help.q1": "Come trovo qualcuno?",
  "help.a1": "Tocchi il pulsante di scrittura nelle chat e cerchi per nome, nome utente o numero di telefono. Una persona compare solo se ha un account Parley.",
  "help.q2": "Come avvio un gruppo?",
  "help.a2": "Tocchi il pulsante di scrittura, scelga Nuovo gruppo, selezioni le persone, poi gli dia un nome.",
  "help.q3": "Che cosa sono le comunità?",
  "help.a3": "Una comunità contiene un canale di annunci in cui scrivono solo i suoi amministratori, e i gruppi avviati dai suoi membri. Per unirsi, usi la sezione Comunità.",
  "help.q4": "Come funzionano le chiamate programmate?",
  "help.a4": "Apra Chiamate e tocchi Programma, oppure tocchi Programma nelle info di un contatto. Scelga chi, il giorno e l’ora. Parley glielo ricorda cinque minuti prima e la chiamata parte dalla sua scheda in Prossime.",
  "help.q5": "Come funzionano le chiamate di gruppo?",
  "help.a5": "Tocchi il pulsante di chiamata in un gruppo. Una chiamata vocale o una videochiamata fa squillare tutti i membri disponibili; una chat vocale non fa squillare nessuno e gli altri partecipano quando vogliono. Chiunque nel gruppo può partecipare a una chiamata in corso dal banner in cima alla chat. Fino a 64 persone.",
  "help.q6": "Come nascondo una chat?",
  "help.a6": "Apra la Sua schermata Info e attivi Blocco chat. La chat passa tra le chat bloccate in cima all’elenco, che si apre con il Suo PIN.",
  "help.version": "Parley {version}",
  "home.pick": "Scelga una sezione per vedere e modificare le Sue impostazioni.",
  "chats.theme": "Tema della chat",
  "wallpaper.plain": "Semplice",
  "wallpaper.photo": "La Sua foto",
  "wallpaper.upload": "Carica foto",
  "wallpaper.change": "Cambia foto",
  "wallpaper.uploading": "Caricamento foto…",
  "wallpaper.photoSet": "Foto impostata come tema della chat",
  "wallpaper.photoRemoved": "Foto rimossa",
  "wallpaper.remove": "Rimuovi foto",
  "privacy.seen": "Cosa vedono gli altri",
  "privacy.seenNote": "I miei contatti sono le persone con cui ha chattato o che ha chiamato.",
  "privacy.everyoneSub": "Chiunque su Parley",
  "privacy.contactsSub": "Persone con cui ha chattato o chiamato",
  "privacy.hiddenSub": "Nascosto a tutti",
  "privacy.noAddSub": "Nessuno può aggiungerLa",
  "privacy.photoNote": "Chi non può vedere la Sua foto vede le Sue iniziali.",
  "privacy.blockedTitle": "Bloccati",
  "privacy.blockedNote": "Le persone bloccate non possono inviarLe messaggi, chiamarLa né vedere il Suo profilo.",
  "privacy.howToBlock": "Per bloccare qualcuno, apra le info della chat.",
  "privacy.unblock": "Sblocca",
  "privacy.unblockName": "Sblocca {name}",
  "notify.style": "Stile degli avvisi",
  "home.invite": "Invita un amico",
  "home.inviteSub": "Manda a qualcuno il link di Parley",
  "home.inviteText": "Unisciti a me su Parley",
  "help.feedbackSub": "Dì al team cosa funziona e cosa no",
  "help.privacy": "Informativa sulla privacy",
  "help.privacySub": "Come Parley tratta i tuoi dati",
  "section.manageStorage": "Gestisci spazio",
  "home.storageMediaSub": "Spazio, download",
  "chats.fullQualityHdNote": "Disattivato: le foto vengono ridotte prima dell’invio.",
  "storage.device": "Su questo dispositivo",
  "storage.manage": "Gestisci spazio",
  "storage.manageSub": "{size} di media su questo dispositivo",
  "storage.manageSubNone": "Ancora nessun media su questo dispositivo",
  "storage.network": "Rete",
  "autoDownload.title": "Download automatico dei media",
  "autoDownload.mobile": "Con i dati mobili",
  "autoDownload.wifi": "Con il Wi-Fi",
  "autoDownload.none": "Nessun file",
  "autoDownload.all": "Tutti i file",
  "autoDownload.photos": "Foto",
  "autoDownload.audio": "Audio",
  "autoDownload.videos": "Video",
  "autoDownload.documents": "Documenti",
  "autoDownload.audioSub": "Messaggi vocali e file audio",
  "autoDownload.documentsSub": "Conservati su questo dispositivo, così si aprono subito",
  "autoDownload.note": "I Suoi media si vedono sempre. I computer contano sempre come Wi-Fi.",
  "autoDownload.sheetNote": "Ciò che è spuntato si scarica da solo su questa rete. Il resto aspetta un tocco.",
  "quality.title": "Qualità di caricamento dei media",
  "quality.row": "Foto e video",
  "quality.standard": "Qualità standard",
  "quality.standardSub": "Più leggera e veloce da inviare, ideale con i dati mobili",
  "quality.hd": "Qualità HD",
  "quality.hdSub": "Più nitida e circa quattro volte più pesante",
  "quality.note": "Ogni foto e video può comunque essere inviato nell’altra qualità: tocchi HD prima di inviarlo.",
  "manage.onDevice": "Media su questo dispositivo",
  "manage.legendMedia": "Media",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Spazio che questo browser concede a Parley: {media} di media, {other} di altri dati, {free} liberi",
  "manage.honest": "Eliminare qui libera spazio solo su questo dispositivo. I file si scaricano di nuovo quando li apre.",
  "manage.review": "Rivedi ed elimina elementi",
  "manage.large": "Più di 5 MB",
  "manage.chats": "Chat",
  "manage.statuses": "Aggiornamenti di stato",
  "manage.other": "Other media",
  "manage.otherSub": "Da chat che questo browser non apre da tempo",
  "manage.count_one": "{count} file · {size}",
  "manage.count_other": "{count} file · {size}",
  "manage.files_one": "{count} file",
  "manage.files_other": "{count} file",
  "manage.emptyTitle": "Ancora nulla qui",
  "manage.emptyText": "I media che apre restano su questo dispositivo, così non si scaricano mai due volte.",
  "manage.sort": "Ordina",
  "manage.largest": "Più grandi",
  "manage.newest": "Più recenti",
  "manage.selectAll": "Seleziona tutto",
  "manage.selectNone": "Deseleziona tutto",
  "manage.selected_one": "{count} selezionato · {size}",
  "manage.selected_other": "{count} selezionati · {size}",
  "manage.delete": "Elimina da questo dispositivo",
  "manage.deleteTitle_one": "Eliminare {count} file da questo dispositivo?",
  "manage.deleteTitle_other": "Eliminare {count} file da questo dispositivo?",
  "manage.deleteBody": "Restano nella chat. Si scaricano di nuovo dal server di Parley quando li apre.",
  "manage.freeUp": "Libera spazio",
  "manage.freeUpTitle": "Liberare {size}?",
  "manage.freeUpBody": "I messaggi restano. Foto, video, messaggi vocali e documenti di questa chat vengono rimossi da questo dispositivo e si scaricano di nuovo quando li apre.",
  "manage.freed": "{size} liberati",
  "manage.pick": "Seleziona {name}",
  "manage.chatEmpty": "Nulla di questa chat si trova su questo dispositivo",
  "manage.back": "Torna a Gestisci spazio",
  "manage.file": "File",
  "section.payments": "Pagamenti",
  "home.paymentsSub": "Il Suo ID UPI per le richieste di pagamento",
  "payments.yourId": "Il Suo ID UPI",
  "payments.idLabel": "ID UPI",
  "payments.idPlaceholder": "nome@banca",
  "payments.idInvalid": "Inserisca un ID UPI nel formato nome@banca.",
  "payments.nameLabel": "Nome mostrato a chi paga",
  "payments.sealedNote": "Protetto per i Suoi dispositivi. Gli altri lo vedono solo nei messaggi di pagamento che invia loro.",
  "payments.saved": "ID UPI salvato",
  "payments.cantSave": "Questo dispositivo non può ancora salvarlo. Apra Parley su un altro dei Suoi dispositivi, poi riprovi.",
  "payments.emptyTitle": "Aggiunga il Suo ID UPI",
  "payments.emptyBody": "Così le persone possono pagarLa da una richiesta di pagamento, con la loro app UPI. È protetto per i Suoi dispositivi; gli altri lo vedono solo nei messaggi di pagamento che invia loro.",
  "payments.add": "Aggiungi ID UPI",
  "payments.change": "Cambia ID UPI",
  "payments.shownAs": "Mostrato come {name}",
  "payments.idNote": "Le richieste di pagamento che invia contengono questo ID UPI, protetto nel messaggio.",
  "payments.showQr": "Mostra il mio QR UPI",
  "payments.showQrSub": "Un codice che chiunque può scansionare per pagarLa",
  "payments.qrLabel": "Codice QR UPI per pagare {name}",
  "payments.qrScan": "Da scansionare con qualsiasi app UPI per pagare",
  "payments.remove": "Rimuovi ID UPI",
  "payments.removeTitle": "Rimuovere il Suo ID UPI?",
  "payments.removeBody": "Verrà rimosso da tutti i Suoi dispositivi. I messaggi di pagamento già inviati mantengono l’ID UPI che contengono.",
  "payments.lockedTitle": "Salvato sugli altri Suoi dispositivi",
  "payments.lockedSub": "Protetto in modo che solo i Suoi dispositivi possano leggerlo",
  "payments.lockedNote": "Comparirà qui quando uno degli altri Suoi dispositivi con Parley aperto avrà inviato la chiave a questo.",
  "payments.lockedForm": "L’ID UPI salvato è protetto per gli altri Suoi dispositivi e qui non è ancora leggibile. Apra Parley su uno di essi o lo scriva qui.",
  "payments.howTitle": "Come funzionano i pagamenti",
  "payments.how1": "In una chat, Allega → Pagamento serve a chiedere a qualcuno di pagarLa, dividere un conto in un gruppo o pagare qualcuno. Paga con UPI apre l’app UPI di chi paga con l’importo già inserito; su computer mostra un codice QR UPI da scansionare.",
  "payments.how2": "Parley non sposta denaro e non può vedere i pagamenti. “Ho pagato” e “Ricevuto” sono ciò che le persone toccano nel messaggio, quindi controlli la Sua app UPI o la banca per averne la certezza.",
  "payments.how3": "I messaggi di pagamento sono protetti dalla crittografia end-to-end: il server non vede mai l’importo, la nota né l’ID UPI di nessuno.",
  "import.auto": "Ogni chat del file viene importata subito. Parley trova il Suo nome in ciascuna.",
  "import.source.whatsapp": "Scelga il file .zip o .txt esportato",
  "import.source.telegram": "Scelga il file result.json esportato",
  "chatBackup.downloaded": "Scaricato",
  "chats.callLogKeep": "Fino all’eliminazione",
  "chats.callLogKeepSub": "Le chiamate restano finché non le elimina.",
  "chats.callLogDay": "1 giorno",
  "chats.callLogDaySub": "Le chiamate vengono eliminate dopo un giorno.",
  "chats.callLogWeek": "1 settimana",
  "chats.callLogWeekSub": "Le chiamate vengono eliminate dopo una settimana.",
  "chats.callLogQuarter": "3 mesi",
  "chats.callLogQuarterSub": "Le chiamate vengono eliminate dopo tre mesi.",
  "data.downloadAction": "Scarica",
  "data.started": "Download avviato",
  "data.preparing": "Preparazione del download",
  "notify.status": "Stato",
  "notify.statusSub": "Notifiche quando qualcuno La menziona in un aggiornamento di stato",
  "notify.outgoingSound": "Suono dei messaggi inviati",
  "notify.outgoingSoundSub": "Riproduce il suono della chat quando invia un messaggio",
  "security.title": "Sicurezza",
  "security.notify": "Notifiche di sicurezza",
  "appearance.themeAuto": "Automatico",
  "appearance.themeNote": "Automatico segue l’impostazione chiara o scura del Suo telefono.",
  "security.notifyOn": "Riceva un avviso sugli altri dispositivi quando viene effettuato l’accesso al Suo account da un nuovo dispositivo.",
  "security.alertTitle": "Nuovo accesso al Suo account",
  "security.alertBody": "{device}. Se non è stato Lei, disconnetta il dispositivo in Impostazioni → Dispositivi collegati.",
  "strict.group": "Modalità rigorosa",
  "strict.title": "Modalità rigorosa",
  "strict.sub": "Massima privacy e sicurezza",
  "strict.onSub": "Solo i contatti possono raggiungerti",
  "strict.offNote": "Per chi potrebbe essere preso di mira: giornalisti, attivisti, personaggi pubblici o persone vittime di molestie.",
  "strict.onNote": "Le impostazioni modificate restano bloccate finché è attiva. Disattivandola, tornano com’erano.",
  "strict.held": "Questa impostazione dipende dalla modalità rigorosa. La disattivi per modificarla.",
  "strict.heldShort": "Disattivato finché la modalità rigorosa è attiva",
  "strict.askTitle": "Attivare la modalità rigorosa?",
  "strict.askBody": "Chiude le strade che gli sconosciuti usano per truffe e spyware.",
  "strict.lineMessages": "Solo i contatti possono scriverti",
  "strict.lineProfile": "Solo i contatti vedono ultimo accesso, foto e info",
  "strict.lineGroups": "Solo i contatti possono aggiungerti ai gruppi",
  "strict.lineCalls": "Le chiamate da sconosciuti non squillano",
  "strict.lineIp": "Le chiamate passano dal relay di Parley, che nasconde il tuo IP",
  "strict.lineLinks": "Nessuna anteprima dei link",
  "strict.lineAlerts": "Le notifiche di sicurezza restano attive",
  "strict.askNote": "Disattivala quando vuoi per rimettere tutto com’era.",
  "strict.turnOn": "Attiva",
  "strict.turnedOn": "La modalità rigorosa è attiva",
  "strict.turnedOff": "La modalità rigorosa è disattivata. Le Sue impostazioni sono tornate com’erano.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.directoryTitle": "A key you don’t know is listed for your account", // en
  "security.directoryBody": "Parley’s key directory lists a key for your account that isn’t one of your devices. Check Settings → Linked devices and sign out any you don’t recognise.", // en
  "security.directoryCheckTitle": "Your account’s keys couldn’t be confirmed", // en
  "security.directoryCheckBody": "Parley’s key directory showed this device something that doesn’t add up. Compare safety numbers in person before you share anything private.", // en
  "section.family": "Family", // en
  "home.familySub": "Supervise a teen’s account, or join a family", // en
  "home.familySupervising": "Supervising {name}", // en
  "home.familySupervisingMany_one": "Supervising {count} account", // en
  "home.familySupervisingMany_other": "Supervising {count} accounts", // en
  "home.familySupervisedBy": "Supervised by {name}", // en
  "home.familyWaiting": "Waiting for {name} to confirm", // en
  "family.alertTitle": "Family", // en
  "family.intro.title": "Family supervision", // en
  "family.intro.text": "A parent or carer can choose who reaches a teen on Parley. Messages stay end-to-end encrypted: nobody in the family can read them, and neither can Parley.", // en
  "family.start.group": "Get started", // en
  "family.start.supervise": "Supervise a teen’s account", // en
  "family.start.superviseSub": "Show a code for your teen to enter on their phone", // en
  "family.start.join": "Join a family", // en
  "family.start.joinSub": "Enter the code from your parent or carer", // en
  "family.sees.title": "What a parent sees", // en
  "family.sees.groups": "When the teen joins or leaves a group, and how many people are in it", // en
  "family.sees.size": "When a group the teen is in reaches 30, 100 or 250 people", // en
  "family.sees.requests": "When the teen gets a message request, but not who it’s from", // en
  "family.sees.approve": "Who wants to message the teen or add them to a group, if the parent chose to say yes or no to those", // en
  "family.never.title": "What a parent never sees", // en
  "family.never.messages": "Messages, photos, voice notes, calls or status updates", // en
  "family.never.who": "Who the teen talks to", // en
  "family.never.groups": "Group names, or who is in them", // en
  "family.never.note": "Parley can’t read messages either: they’re end-to-end encrypted. Every alert the parent gets also shows to the teen, in their chat with each other.", // en
  "family.code.title": "Supervise a teen’s account", // en
  "family.code.making": "Making a code…", // en
  "family.code.label": "Family code {digits}", // en
  "family.code.qr": "QR code for joining {name}’s family", // en
  "family.code.orType": "Or type this code on their phone", // en
  "family.code.until": "Works until {time}", // en
  "family.code.step1": "On your teen’s phone, open Parley and go to Settings → Family.", // en
  "family.code.step2": "Tap Join a family, then scan this code or type the six digits.", // en
  "family.code.step3": "They see your name and exactly what you can see, and say yes. Then you confirm here.", // en
  "family.code.expiredTitle": "This code has run out", // en
  "family.code.expiredText": "Codes work for 15 minutes. Make a new one when your teen is ready.", // en
  "family.code.new": "New code", // en
  "family.code.failed": "Couldn’t make a code", // en
  "family.confirm.title": "{name} entered your code", // en
  "family.confirm.text": "Confirm only if this is your teen’s account. Next you choose who can reach them.", // en
  "family.confirm.yes": "Confirm", // en
  "family.confirm.no": "Not my teen", // en
  "family.confirm.done": "You now supervise {name}’s account", // en
  "family.confirm.declined": "Done. {name} isn’t linked to you.", // en
  "family.join.title": "Join a family", // en
  "family.join.enter": "Enter the six-digit code from your parent or carer.", // en
  "family.join.codeLabel": "Family code", // en
  "family.join.continue": "Continue", // en
  "family.join.scan": "Scan their code", // en
  "family.join.type": "Type the code instead", // en
  "family.join.pointCamera": "Point your camera at the code on their phone", // en
  "family.join.who": "{name} will supervise your account", // en
  "family.join.can": "{name} will be able to", // en
  "family.join.canRules": "Choose who can message you and who can add you to groups", // en
  "family.join.canApps": "Turn channels and Meet people on or off, and set quiet hours", // en
  "family.join.canAlerts": "Get the alerts below. You’ll see each one too.", // en
  "family.join.cant": "{name} won’t be able to read your messages or see who you talk to.", // en
  "family.join.leave": "You can ask to end it at any time. It ends 7 days later, or sooner if {name} agrees.", // en
  "family.join.yes": "Join", // en
  "family.join.joining": "Joining…", // en
  "family.join.sent": "Now {name} confirms on their phone", // en
  "family.join.back": "Use another code", // en
  "family.pending.title": "Waiting for {name}", // en
  "family.pending.text": "{name} confirms on their phone. Nothing changes until they do.", // en
  "family.pending.cancel": "Cancel", // en
  "family.pending.cancelled": "Cancelled. You’re not in a family.", // en
  "family.teen.title": "Your account is supervised by {name}", // en
  "family.teen.since": "Since {date}", // en
  "family.teen.setTitle": "What {name} has set", // en
  "family.teen.messages": "Who can message you", // en
  "family.teen.groups": "Who can add you to groups", // en
  "family.teen.channels": "Channels", // en
  "family.teen.meet": "Meet people", // en
  "family.teen.profile": "Who sees your status, photo, about and last seen", // en
  "family.teen.quiet": "Quiet hours", // en
  "family.teen.media": "Media from people who aren’t your contacts", // en
  "family.teen.mediaValue": "Waits for you to tap it", // en
  "family.teen.lockedNote": "These stay as {name} set them while you’re supervised. Ask them if you’d like one changed.", // en
  "family.teen.messagesContacts": "Your contacts", // en
  "family.teen.messagesApprove": "Your contacts, and people {name} says yes to", // en
  "family.teen.groupsContacts": "Your contacts", // en
  "family.teen.groupsApprove": "Only with {name}’s yes", // en
  "family.teen.groupsNobody": "Nobody. Invite links still work.", // en
  "family.teen.profileContacts": "Your contacts", // en
  "family.teen.profileNobody": "Nobody", // en
  "family.teen.sees.title": "What {name} sees", // en
  "family.teen.sees.groups": "When you join or leave a group, and how many people are in it", // en
  "family.teen.sees.size": "When a group you’re in reaches 30, 100 or 250 people", // en
  "family.teen.sees.requests": "When you get a message request, but not who it’s from", // en
  "family.teen.sees.approve": "Who wants to message you or add you to a group, so they can say yes or no", // en
  "family.teen.never.title": "What {name} never sees", // en
  "family.teen.never.messages": "Your messages, photos, voice notes, calls or status updates", // en
  "family.teen.never.who": "Who you talk to", // en
  "family.teen.never.groups": "Group names, or who is in them", // en
  "family.teen.never.note": "Parley can’t read your messages either. Every alert {name} gets also shows to you, in your chat with them.", // en
  "family.teen.askEnd": "Ask to end supervision", // en
  "family.teen.askEndSub": "{name} is told. It ends after 7 days, or sooner if they agree.", // en
  "family.teen.askEndTitle": "Ask to end supervision?", // en
  "family.teen.askEndBody": "{name} will be told. Supervision ends on {date}, or sooner if they agree. You can change your mind until then.", // en
  "family.teen.askEndAction": "Ask to end", // en
  "family.teen.asked": "{name} was told", // en
  "family.teen.ending": "Supervision ends on {date}", // en
  "family.teen.endingSub": "Or sooner, if {name} agrees.", // en
  "family.teen.keep": "Keep supervision", // en
  "family.teen.kept": "Supervision stays on. {name} was told.", // en
  "family.on": "On", // en
  "family.off": "Off", // en
  "family.quiet.span": "{from} to {to}", // en
  "family.setBy": "Set by {name}", // en
  "family.held": "{name} set this in Family. Ask them if you’d like it changed.", // en
  "family.quietRow": "Quiet hours", // en
  "family.quietRowSub": "{span}, set by {name}. Only {name}’s calls ring then.", // en
  "family.parent.pick": "Whose account", // en
  "family.parent.since": "Supervised since {date}", // en
  "family.parent.reach": "Who can reach {name}", // en
  "family.parent.messages": "Who can message {name}", // en
  "family.parent.groups": "Who can add {name} to groups", // en
  "family.parent.messagesContacts": "Contacts only", // en
  "family.parent.messagesContactsSub": "People {name} doesn’t know can’t start a chat", // en
  "family.parent.messagesApprove": "Contacts, and people you say yes to", // en
  "family.parent.messagesApproveSub": "Someone new waits for your yes before {name} sees anything from them", // en
  "family.parent.groupsContacts": "Contacts only", // en
  "family.parent.groupsContactsSub": "Only people {name} knows can add them", // en
  "family.parent.groupsApprove": "Ask me first", // en
  "family.parent.groupsApproveSub": "Each time someone adds {name} to a group, you say yes or no", // en
  "family.parent.groupsNobody": "Nobody", // en
  "family.parent.groupsNobodySub": "{name} can still join with an invite link someone sends them", // en
  "family.parent.use": "What {name} can use", // en
  "family.parent.channels": "Channels", // en
  "family.parent.channelsSub": "Following public channels", // en
  "family.parent.meet": "Meet people", // en
  "family.parent.meetSub": "Finding, and being found by, people they don’t know", // en
  "family.parent.profile": "Who sees their status, photo, about and last seen", // en
  "family.parent.profileContacts": "Contacts only", // en
  "family.parent.profileContactsSub": "Anyone else sees only their name", // en
  "family.parent.profileNobody": "Nobody", // en
  "family.parent.profileNobodySub": "No one sees their status, photo, about or last seen", // en
  "family.parent.profileGroup": "Profile", // en
  "family.parent.quiet": "Quiet hours", // en
  "family.parent.quietSub": "No alerts on {name}’s phone between these times. Your calls still ring.", // en
  "family.parent.quietFrom": "From", // en
  "family.parent.quietTo": "To", // en
  "family.parent.quietNote": "On {name}’s own clock, wherever they are.", // en
  "family.parent.media": "Media from people they don’t know", // en
  "family.parent.mediaSub": "Photos, videos and files from people who aren’t {name}’s contacts wait for a tap. Always on.", // en
  "family.parent.waiting": "Waiting for you", // en
  "family.parent.askMessage": "Wants to message {name}", // en
  "family.parent.askGroup_one": "Wants to add {name} to a group of {count} person", // en
  "family.parent.askGroup_other": "Wants to add {name} to a group of {count} people", // en
  "family.parent.askNote": "You see who is asking, so you can decide. You never see what they wrote.", // en
  "family.parent.allow": "Say yes", // en
  "family.parent.decline": "Say no", // en
  "family.parent.allowLabel": "Say yes to {name}", // en
  "family.parent.declineLabel": "Say no to {name}", // en
  "family.parent.allowedMessage": "Done. {name} sees it in their message requests.", // en
  "family.parent.allowedGroup": "Done. {name} is in the group now.", // en
  "family.parent.declined": "Done. {name} won’t see it.", // en
  "family.parent.endAsked": "{name} asked to end supervision", // en
  "family.parent.endAskedSub": "It ends on {date}. You can agree and end it now.", // en
  "family.parent.agree": "End it now", // en
  "family.parent.end": "Stop supervising", // en
  "family.parent.endTitle": "Stop supervising {name}?", // en
  "family.parent.endBody": "Their settings stay as they are now, and become theirs to change. You’ll both be told.", // en
  "family.parent.endAction": "Stop supervising", // en
  "family.parent.ended": "You no longer supervise {name}’s account", // en
  "family.parent.another": "Supervise another account", // en
  "family.parent.anotherSub": "Each teen has their own settings", // en
  "family.channelsOff.title": "Channels are off", // en
  "family.channelsOff.text": "{name} turned off channels for your account in Family. You can ask them about it.", // en
  "family.meetOff.title": "Meet people is off", // en
  "family.meetOff.text": "{name} turned off Meet people for your account, so people you don’t know can’t find you here.", // en
  "chats.voiceTranscriptsNoteLocal": "Your voice messages are written down on this device. The recording doesn’t leave it.", // en
  "chats.voiceTranscriptsNoteSoon": "This browser can write {language} down on this device once it has downloaded it, which starts with your next voice message. Until then, its speech service hears each recording: Chrome sends it to Google, and Edge to Microsoft.", // en
  "chats.voiceTranscriptsNoteService": "To write a voice message down, this browser’s speech service hears the recording: Chrome sends it to Google, and Edge to Microsoft.", // en
  "chats.voiceTranscriptsNoteNone": "This browser can’t write voice messages down, so they’re sent without words.", // en
  "section.business": "Business tools", // en
  "home.businessSub": "Profile, hours, catalogue, labels", // en
  "home.businessOn": "On · {category}", // en
  "business.introTitle": "Parley for business", // en
  "business.introBody": "Everything a small shop needs, free: a business profile, opening hours, greeting and away notes, quick replies, labels and a catalogue. No fees per message, no ads, and your chats stay end-to-end encrypted.", // en
  "business.account": "Business account", // en
  "business.accountOn": "Customers see your business profile and the Business mark", // en
  "business.accountOff": "Turn on to use the tools below", // en
  "business.turnedOn": "Business tools are on", // en
  "business.turnedOff": "Business tools are off. Your profile is kept for when you turn them back on.", // en
  "business.cantLoad": "Business tools didn’t load. Check your connection and try again.", // en
  "business.profileTitle": "Business profile", // en
  "business.profileNote": "Your business profile is public: anyone on Parley who can see you can read it, as they can your name and photo.", // en
  "business.category": "Category", // en
  "business.description": "Description", // en
  "business.descriptionHint": "What you sell or do, in a line or two", // en
  "business.address": "Address", // en
  "business.addressHint": "Where customers can find you", // en
  "business.website": "Website", // en
  "business.websiteHint": "shop.example.com", // en
  "business.email": "Email", // en
  "business.emailHint": "orders@example.com", // en
  "business.notSet": "Not set", // en
  "business.saved": "Saved", // en
  "business.hoursTitle": "Opening hours", // en
  "business.hoursRow": "Hours", // en
  "business.hoursNone": "Not set, so customers never see you as closed", // en
  "business.hoursSummary": "{state} · {when}", // en
  "business.hoursSetHint": "While you’re closed, your away note shows by itself.", // en
  "business.hoursZone": "Time zone", // en
  "business.hoursZoneHint": "Your hours are kept in this time zone, so customers anywhere see when you’re open.", // en
  "business.hoursOpen": "Opens", // en
  "business.hoursClose": "Closes", // en
  "business.hoursOpenOn": "Opens on {day}", // en
  "business.hoursCloseOn": "Closes on {day}", // en
  "business.hoursAllDay": "Open 24 hours", // en
  "business.hoursClosed": "Closed", // en
  "business.hoursDay": "Open on {day}", // en
  "business.hoursPastMidnight": "Closes after midnight", // en
  "business.hoursSaved": "Opening hours saved", // en
  "business.hoursCleared": "Opening hours removed", // en
  "business.hoursRemove": "Remove opening hours", // en
  "business.hoursNoneOpen": "Open at least one day, or remove your opening hours.", // en
  "business.notesTitle": "Messages to customers", // en
  "business.notesNote": "These show in your customers’ own app. Nothing is sent as a message, so your chats stay end-to-end encrypted.", // en
  "business.greeting": "Greeting", // en
  "business.greetingSub": "Shows at the top of a new chat with you", // en
  "business.greetingPlaceholder": "Hi! Thanks for getting in touch. How can we help?", // en
  "business.away": "Away note", // en
  "business.awaySub": "Shows above the message box while you’re closed", // en
  "business.awayPlaceholder": "We’re closed right now. We’ll reply as soon as we open.", // en
  "business.awayNow": "Away now", // en
  "business.awayNowSub": "Show your away note now, whatever your hours say", // en
  "business.awayNowNeedsNote": "Write an away note first, then turn on Away now.", // en
  "business.toolsTitle": "Tools", // en
  "business.quickReplies": "Quick replies", // en
  "business.quickRepliesSub": "Type / in a chat to use one", // en
  "business.labels": "Labels", // en
  "business.labelsSub": "Sort your chats: New customer, Paid…", // en
  "business.catalogue": "Catalogue", // en
  "business.catalogueSub": "Show what you sell, and send it into any chat", // en
  "business.preview": "See your profile as customers do", // en
  "business.previewTitle": "Your business profile", // en
  "business.free": "Free for every business. No fees per message, no paid badges, no ads.", // en
  "business.category.shop": "Shop", // en
  "business.category.food": "Food and drink", // en
  "business.category.grocery": "Grocery", // en
  "business.category.clothing": "Clothing and shoes", // en
  "business.category.beauty": "Beauty, salon and spa", // en
  "business.category.health": "Health and medical", // en
  "business.category.education": "Education and tuition", // en
  "business.category.professional": "Professional services", // en
  "business.category.home": "Home services and repairs", // en
  "business.category.auto": "Cars and bikes", // en
  "business.category.travel": "Travel and hotels", // en
  "business.category.events": "Events and photography", // en
  "business.category.tech": "Phones, computers and electronics", // en
  "business.category.other": "Other business", // en
  "business.quick.title": "Quick replies", // en
  "business.quick.empty": "No quick replies yet. Save the answers you give most, then type / in any chat to send one.", // en
  "business.quick.add": "New quick reply", // en
  "business.quick.edit": "Edit quick reply", // en
  "business.quick.shortcut": "Shortcut", // en
  "business.quick.shortcutHint": "Letters and numbers, no spaces", // en
  "business.quick.text": "Reply", // en
  "business.quick.delete": "Delete quick reply", // en
  "business.quick.taken": "Another quick reply already has this shortcut.", // en
  "business.quick.limit": "You can save up to {max} quick replies.", // en
  "business.quick.defaultThanks": "Thank you for your order! We’ll let you know as soon as it’s ready.", // en
  "business.quick.defaultShortcut": "thanks", // en
  "business.quick.saved": "Quick reply saved", // en
  "business.quick.deleted": "Quick reply deleted", // en
  "business.labels.title": "Labels", // en
  "business.labels.hint": "Put labels on chats from a chat’s menu or its info, then filter by them in Chats.", // en
  "business.labels.add": "New label", // en
  "business.labels.edit": "Edit label", // en
  "business.labels.name": "Label name", // en
  "business.labels.color": "Colour", // en
  "business.labels.colorName": "Colour {n}", // en
  "business.labels.delete": "Delete label", // en
  "business.labels.deleteTitle": "Delete this label?", // en
  "business.labels.deleteBody": "It comes off every chat it’s on. The chats stay as they are.", // en
  "business.labels.chats_one": "{count} chat", // en
  "business.labels.chats_other": "{count} chats", // en
  "business.labels.limit": "You can have up to {max} labels.", // en
  "business.labels.empty": "No labels yet.", // en
  "business.labels.default.newCustomer": "New customer", // en
  "business.labels.default.newOrder": "New order", // en
  "business.labels.default.pendingPayment": "Pending payment", // en
  "business.labels.default.paid": "Paid", // en
  "business.labels.default.orderComplete": "Order complete", // en
  "business.items.title": "Catalogue", // en
  "business.items.empty": "Add what you sell: a photo, a name and a price. Customers see it on your profile, and you can send any item into a chat.", // en
  "business.items.add": "Add item", // en
  "business.items.edit": "Edit item", // en
  "business.items.count": "{count} of {max}", // en
  "business.items.photos": "Photos", // en
  "business.items.addPhoto": "Add photo", // en
  "business.items.removePhoto": "Remove photo", // en
  "business.items.photosHint": "Up to {max} photos. The first one shows in your catalogue.", // en
  "business.items.name": "Name", // en
  "business.items.price": "Price", // en
  "business.items.priceHint": "Leave empty to show no price", // en
  "business.items.currency": "Currency", // en
  "business.items.description": "Description", // en
  "business.items.link": "Link", // en
  "business.items.linkHint": "A web page for this item, if it has one", // en
  "business.items.delete": "Remove from catalogue", // en
  "business.items.deleteTitle": "Remove this item?", // en
  "business.items.deleteBody": "It goes from your catalogue. Cards you’ve already sent stay in their chats.", // en
  "business.items.saved": "Item saved", // en
  "business.items.removed": "Item removed", // en
  "business.items.uploading": "Adding photo…", // en
  "business.items.full": "Your catalogue is full ({max} items). Remove one to add another.", // en
  "business.items.photoFailed": "That photo couldn’t be added. Try another one.", // en
  "autoDownload.roaming": "When roaming", // en
  "autoDownload.roamingNote": "What’s ticked downloads by itself while your phone is roaming. Anything else waits for a tap.", // en
  "autoDownload.roamingUnknown": "What’s ticked downloads by itself while your phone is roaming. This device can’t tell when it’s roaming, so on mobile data it follows the mobile data list. The Android app can tell.", // en
  "autoDownload.strangers": "From people who aren’t your contacts", // en
  "autoDownload.strangersOn": "Only when you tap", // en
  "autoDownload.strangersOff": "As the lists above say", // en
  "autoDownload.strangersSwitch": "Only when you tap, from people who aren’t your contacts", // en
  "cleanup.title": "Remove old media from this device", // en
  "cleanup.off": "Off", // en
  "cleanup.30d": "After 30 days", // en
  "cleanup.90d": "After 90 days", // en
  "cleanup.1y": "After 1 year", // en
  "cleanup.offSub": "Media stays on this device until you delete it", // en
  "cleanup.30dSub": "For a phone that’s short on space", // en
  "cleanup.90dSub": "Keeps about the last three months", // en
  "cleanup.1ySub": "Keeps about the last year", // en
  "cleanup.note": "Media this device has kept for longer goes, when Parley opens and once a day. Starred messages, your saved files and chat theme photos keep theirs. Only the copy on this device goes: the message stays, and its media downloads again when you open it.", // en
  "cleanup.pending": "Runs when Parley opens, and once a day after that.", // en
  "cleanup.last_one": "Last run {when}: removed {count} file, freeing {size}.", // en
  "cleanup.last_other": "Last run {when}: removed {count} files, freeing {size}.", // en
  "cleanup.lastNone": "Last run {when}: nothing was old enough to remove.", // en
  "cleanup.done_one": "Removed {count} old file from this device, freeing {size}", // en
  "cleanup.done_other": "Removed {count} old files from this device, freeing {size}", // en
  "cleanup.doneNone": "Nothing on this device is old enough to remove yet", // en
  "manage.legendPhotos": "Photos", // en
  "manage.legendVideos": "Videos", // en
  "manage.legendAudio": "Audio", // en
  "manage.legendDocuments": "Documents", // en
  "manage.legendOtherMedia": "Other media", // en
  "manage.kindValue": "{kind} {size}", // en
  "manage.barKinds": "Storage this browser gives Parley. Media: {kinds}. Other data: {other}. Free: {free}.", // en
  "manage.biggest": "Biggest files", // en
  "manage.biggestSub": "Everything on this device, largest first, with its chat and date", // en
  "manage.rowLabel": "{name}, {place}, {date}, {size}", // en
  "manage.showMore_one": "Show {count} more", // en
  "manage.showMore_other": "Show {count} more", // en
  "manage.dupes": "Duplicates", // en
  "manage.dupesChecking": "Looking for copies…", // en
  "manage.dupesCheckingCount_one": "Comparing {count} file…", // en
  "manage.dupesCheckingCount_other": "Comparing {count} files…", // en
  "manage.dupesNone": "None found", // en
  "manage.dupesFound_one": "{count} extra copy · {size} to free", // en
  "manage.dupesFound_other": "{count} extra copies · {size} to free", // en
  "manage.dupesFree": "{size} to free", // en
  "manage.dupesSub_one": "{count} extra copy of a file kept here", // en
  "manage.dupesSub_other": "{count} extra copies of files kept here", // en
  "manage.dupesAll": "Keep one of each", // en
  "manage.dupesAllBody": "One copy of each file stays on this device. The others leave it: their messages stay, and download again when you open them.", // en
  "manage.copies_one": "{count} copy · {size}", // en
  "manage.copies_other": "{count} copies · {size} each", // en
  "manage.frees": "Frees {size}", // en
  "manage.keep": "Keep", // en
  "manage.keepWhich": "Which copy to keep", // en
  "manage.keepThis": "Keep this copy: {name}, {place}, {date}", // en
  "manage.keepOne": "Keep one, delete the rest", // en
  "manage.dupesEmptyTitle": "No duplicates on this device", // en
  "manage.dupesEmptyText": "When the same file is kept here twice, sent in two chats or sent again, it shows here.", // en
  "manage.dupesNote": "Copies are found by what’s in them, not their names, and only among files that are wholly on this device. The copies you delete stay in their chats and download again when you open them.", // en
  "strict.lineMedia": "Media from strangers waits until you tap it", // en
};
