import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const it: Translation<typeof en> = {
  "appLock.biometric": "Sblocchi con l’impronta o il volto",
  "appLock.useBiometric": "Usi impronta o volto",
  "appLock.biometricReason": "Sblocchi Parley",
  "import.media.clear": "Cancella contenuti multimediali",
  "import.media.clearTitle": "Eliminare i contenuti multimediali da tutti i tuoi dispositivi?",
  "import.media.clearText": "Foto, video e file di questa chat verranno rimossi da tutti i tuoi dispositivi. I messaggi restano.",
  "import.media.clearConfirm": "Cancella contenuti multimediali",
  "import.media.cleared": "Contenuti multimediali eliminati",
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
  "chats.showUpdates": "Mostra aggiornamenti",
  "chats.showUpdatesOn": "Gli aggiornamenti appaiono nella lista delle chat",
  "chats.showUpdatesOff": "Gli aggiornamenti sono nascosti nella lista delle chat",
  "notify.testAlert": "Invia un avviso di prova",
  "notify.testAlertSub": "Ne invia uno a ciascuno dei tuoi dispositivi",
  "notify.testAlertOff": "Attiva prima gli avvisi qui sopra",
  "notify.testAlertSend": "Invia",
  "notify.testSent": "Avviso di prova inviato. Dovrebbe arrivare in pochi secondi.",
  "notify.testNone": "Nessun dispositivo è ancora configurato per gli avvisi.",
  "notify.testBody": "Gli avvisi funzionano su questo dispositivo.",
  "privacy.messagesQuestion": "Chi può inviare messaggi a Lei",
  "privacy.messagesNote": "Chi non può inviare messaggi a Lei viene avvisato quando prova ad avviare una chat. Una chat già condivisa resta aperta.",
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
  back: "Torna alle impostazioni",
  title: "Impostazioni",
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
  "home.accountSub": "Foto, nome, nome utente, telefono, password, i Suoi dati",
  "home.privacySub": "Ultimo accesso, foto, info, gruppi, stato, conferme di lettura, persone bloccate",
  "home.devicesSub": "Dove è connesso, collega un nuovo dispositivo",
  "home.chatsSub": "Nuove chat, archivio, contenuti multimediali, chat bloccate",
  "home.notificationsSub": "Messaggi, gruppi, chiamate, suono dei messaggi",
  "home.accessibilitySub": "Movimento, dimensione del testo, contrasto",
  "home.helpSub": "Domande, scorciatoie da tastiera, che cosa Parley non fa ancora",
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
  "bump.open": "Avvicinare per condividere",
  "bump.title": "Avvicinare per condividere",
  "bump.listenTitle": "Avvicini i telefoni l’uno all’altro",
  "bump.timeout": "Nessun telefono si è avvicinato abbastanza",
  "bump.again": "Riprova",
  "bump.desktop": "Lo scambio per avvicinamento funziona tra due telefoni, con Parley aperto su entrambi",
  "bump.noSound": "Questo browser non può condividere tramite suono",
  "bump.micOff": "Consenta a Parley l’uso del microfono per l’avvicinamento",
  "bump.save": "Salva contatto",
  "bump.notNow": "Non ora",
  "bump.saved": "Salvato nei contatti",
  "username.title": "Nome utente",
  "username.changed": "Il Suo nome utente ora è {handle}",
  "username.wait": "Ha cambiato il nome utente di recente. Potrà cambiarlo di nuovo il {date}.",
  "username.invalid": "Usi da 3 a 24 lettere minuscole, numeri, punti o trattini bassi.",
  "username.rules": "Da 3 a 24 lettere minuscole, numeri, punti o trattini bassi. Può cambiarlo una volta ogni 14 giorni. Il vecchio nome utente torna disponibile per chiunque, e chi La conosce vede quello nuovo.",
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
  "twoStep.setupText": "Aggiunga questa chiave a un’app di autenticazione (Google Authenticator, 1Password, Authy), poi digiti il codice di sei cifre che mostra.",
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
  "data.preparing": "Preparazione del download",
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
  "privacy.lastSeenNote": "Se sceglie Nessuno, non potrà vedere l’ultimo accesso delle altre persone.",
  "privacy.photo": "Foto del profilo",
  "privacy.photoQuestion": "Chi può vedere la Sua foto del profilo",
  "privacy.about": "Info",
  "privacy.aboutQuestion": "Chi può vedere la Sua riga informativa",
  "privacy.groups": "Gruppi",
  "privacy.groupsQuestion": "Chi può aggiungerLa ai gruppi",
  "privacy.groupsNote": "Chi non può aggiungerLa viene avvisato, e può inviarLe un link per entrare.",
  "privacy.calls": "Chiamate",
  "privacy.silenceCalls": "Silenzia i chiamanti sconosciuti",
  "privacy.silenceCallsSub": "Le chiamate di persone che non sono nei Suoi contatti non squillano. Compaiono tra le chiamate come perse.",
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
  "chats.timerNote": "Vale per le chat nuove nel Suo elenco. Ogni chat può comunque cambiare il proprio timer dalla sua schermata Info.",
  "chats.archive": "Archivio",
  "chats.keepArchived": "Mantieni le chat archiviate",
  "chats.keepArchivedOn": "I nuovi messaggi non le estraggono dall’archivio",
  "chats.keepArchivedOff": "I nuovi messaggi le riportano nell’elenco",
  "chats.links": "Link",
  "chats.linkPreviews": "Anteprime dei link",
  "chats.linkPreviewsOn": "Schede per i link web nelle chat",
  "chats.linkPreviewsOff": "Nessuna scheda, e nessun recupero per i link che invia",
  "chats.voiceTranscripts": "Trascrizioni dei messaggi vocali",
  "chats.voiceTranscriptsOn": "I messaggi vocali vengono inviati insieme a una versione scritta.",
  "chats.voiceTranscriptsOff": "I messaggi vocali vengono inviati senza versione scritta.",
  "chats.voiceTranscriptsNote": "Chrome ed Edge inviano l’audio al loro servizio di riconoscimento vocale per scriverlo, quindi il testo proviene da quel servizio. Gli altri browser non inviano testo.",
  "chats.linkPreviewsNote": "Quando Lei invia un link, il server di Parley recupera la pagina una volta per creare la scheda, quindi il sito vede il server e non Lei. Se lo disattiva, non viene recuperato nulla per i link che invia.",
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
  "notify.blocked": "Bloccato nelle impostazioni del sito del browser",
  "notify.closedUnsupported": "Questo browser non può mostrare avvisi quando Parley è chiuso",
  "notify.messages": "Messaggi",
  "notify.messagesSub": "Nuovi messaggi nelle chat individuali",
  "notify.groups": "Gruppi",
  "notify.groupsSub": "Nuovi messaggi nei gruppi e negli annunci",
  "notify.calls": "Chiamate",
  "notify.callsSub": "Chiamate vocali e video in arrivo",
  "notify.previews": "Mostra anteprime",
  "notify.previewsSub": "Testo del messaggio nell’avviso",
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
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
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
  "storage.note": "Le Sue chat sono sul server di Parley, quindi compaiono su ogni dispositivo su cui accede. Gli stati scompaiono dopo 24 ore. I messaggi a scomparsa seguono l’impostazione di ogni chat.",
  "storage.zipNote": "Lo ZIP contiene un file JSON con tutto ciò che è nel Suo account, insieme alle foto, ai video, alle note vocali e ai documenti che può vedere. Per rimuovere tutto, elimini l’account dalla sezione Account.",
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
  "help.shortcutsSub": "Ricerca, nuova chat, archiviate, invio",
  "help.questions": "Domande frequenti",
  "help.q1": "Come trovo qualcuno?",
  "help.a1": "Tocchi il pulsante di scrittura nelle chat e cerchi per nome, nome utente o numero di telefono. Una persona compare solo se ha un account Parley.",
  "help.q2": "Come avvio un gruppo?",
  "help.a2": "Tocchi il pulsante di scrittura, scelga Nuovo gruppo, selezioni le persone, poi gli dia un nome.",
  "help.q3": "Che cosa sono le comunità?",
  "help.a3": "Una comunità contiene un canale di annunci in cui scrivono solo i suoi amministratori, e i gruppi avviati dai suoi membri. Per unirsi, usi la sezione Comunità.",
  "help.q4": "Come funzionano le chiamate programmate?",
  "help.q5": "Come funzionano le chiamate di gruppo?",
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
  "privacy.seenNote": "I miei contatti sono le persone con cui ha chattato o chiamato. Le persone bloccate da Lei non vedono nulla di tutto ciò.",
  "privacy.everyoneSub": "Chiunque su Parley",
  "privacy.contactsSub": "Persone con cui ha chattato o chiamato",
  "privacy.hiddenSub": "Nascosto a tutti",
  "privacy.noAddSub": "Nessuno può aggiungerLa",
  "privacy.photoNote": "Chi non può vedere la Sua foto vede le Sue iniziali.",
  "privacy.blockedTitle": "Bloccati",
  "privacy.blockedNote": "Le persone bloccate non possono scriverLe né chiamarLa, e non possono vedere l’ultimo accesso, la foto o le info.",
  "privacy.howToBlock": "Per bloccare qualcuno, apra le info della chat.",
  "privacy.unblock": "Sblocca",
  "privacy.unblockName": "Sblocca {name}",
  "notify.style": "Stile degli avvisi",
  "notify.reactions": "Reazioni",
  "notify.reactionsSub": "Quando qualcuno reagisce al Suo messaggio",
  "chats.callLog": "Cronologia chiamate",
  "chats.callLogNote": "I registri delle chiamate più vecchi di questo periodo vengono eliminati, come i messaggi a scomparsa. Una chiamata persa resta visibile nella chat finché non scompaiono i suoi messaggi.",
  "chats.callLogOff": "La cronologia delle chiamate viene conservata finché non viene eliminata",
  "chats.callLogOn": "I registri delle chiamate vengono eliminati dopo {length}",
  "chats.fullQuality": "Invia foto in qualità originale",
  "chats.fullQualitySub": "Le foto mantengono dimensioni e dettagli",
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
  "clockOff": "L’orologio del dispositivo è sfasato di {minutes} minuti, quindi gli orari dei messaggi che invia potrebbero essere sbagliati. Attivi data e ora automatiche nelle impostazioni del dispositivo.",
  "home.invite": "Invita un amico",
  "home.inviteSub": "Manda a qualcuno il link di Parley",
  "home.inviteText": "Unisciti a me su Parley",
  "help.feedbackSub": "Dì al team cosa funziona e cosa no",
  "help.privacy": "Informativa sulla privacy",
  "help.privacySub": "Come Parley tratta i tuoi dati",
  "storage.sent": "Inviato",
  "storage.received": "Ricevuto",
  "storage.mediaSent": "Foto, video, note vocali e file inviati",
  "storage.mediaReceived": "Foto, video, note vocali e file ricevuti",
  "storage.lessData": "Usa meno dati per le chiamate",
  "storage.lessDataOn": "Qualità più bassa, meno dati",
  "storage.lessDataOff": "Qualità completa",
  "storage.lessDataNote": "Riduce la qualità di immagine e audio delle chiamate, così consumano meno dati mobili. Si applica dalla prossima chiamata.",
  "storage.usage": "Utilizzo di rete",
  "storage.usageNote": "Ciò che questo browser ha inviato e ricevuto dal {date}. Le chiamate non vengono conteggiate: audio e video passano direttamente tra i dispositivi.",
  "storage.resetUsage": "Azzera i conteggi",
  "privacy.protectIp": "Proteggi l’indirizzo IP nelle chiamate",
  "privacy.protectIpSub": "Le Sue chiamate passano attraverso il relay di Parley, così le persone che chiama non possono vedere il Suo indirizzo IP. La qualità della chiamata potrebbe essere leggermente inferiore.",
  "privacy.cameraEffects": "Consenti effetti della fotocamera",
  "privacy.cameraEffectsSub": "Filtri e sfondi per la Sua fotocamera nelle videochiamate. Se disattivato, il pulsante degli effetti viene nascosto.",
  "privacy.callFiltering": "Chiamate da persone sconosciute",
  "privacy.callFilteringNote": "Le persone sconosciute sono quelle che non sono nei Suoi contatti. Le chiamate dei Suoi contatti squillano sempre.",
  "privacy.filterNever": "Squilla normalmente",
  "privacy.filterNeverSub": "Le chiamate di chiunque possa chiamarLa squillano normalmente.",
  "privacy.filterAsk": "Chiedi il motivo della chiamata",
  "privacy.filterAskSub": "Viene chiesto loro di dire chi sono e perché chiamano. Lei vede le loro parole quando squilla e decide se rispondere.",
  "help.setupSub": "Il Suo nome e la Sua foto, le chat da importare e le notifiche",
  "help.a4": "Apra Chiamate e tocchi Programma, oppure tocchi Programma nelle info di un contatto. Scelga chi, il giorno e l’ora. Parley glielo ricorda cinque minuti prima e la chiamata parte dalla sua scheda in Prossime.",
  "help.a5": "Tocchi il pulsante di chiamata in un gruppo. Una chiamata vocale o una videochiamata fa squillare tutti i membri disponibili; una chat vocale non fa squillare nessuno e gli altri partecipano quando vogliono. Chiunque nel gruppo può partecipare a una chiamata in corso dal banner in cima alla chat. Fino a 16 persone.",
  "locked.note": "Il blocco chat tiene le chat lontane dagli sguardi sui Suoi schermi, e le loro notifiche non mostrano nomi né testo. Le chat bloccate sono crittografate end-to-end come tutte le altre; il PIN le nasconde solo su questo dispositivo.",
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
  "section.manageStorage": "Manage storage", // en
  "home.storageMediaSub": "Storage on this device, network usage, auto-download", // en
  "chats.fullQualityHdNote": "Off, photos are made smaller before they go: standard or HD, as Your data → Media upload quality says. On, they go up as they were taken, which takes more data. Documents always go up as they are.", // en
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
  "autoDownload.note": "Your own media always shows. Media that waits shows a small blurred picture and its size; tap it to download. Most computers don’t tell the browser which network they’re on, so Parley counts them as Wi-Fi, and no browser can tell when a phone is roaming.", // en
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
  "manage.honest": "Your chats and their files stay on Parley’s server, sealed so only the people in each chat can open them. Deleting here frees space on this device only: a file downloads again when you open it.", // en
  "manage.review": "Review and delete items", // en
  "manage.large": "Larger than 5 MB", // en
  "manage.chats": "Chats", // en
  "manage.statuses": "Status updates", // en
  "manage.other": "Other media", // en
  "manage.otherSub": "From chats this browser hasn’t opened lately", // en
  "manage.count_one": "{count} file · {size}", // en
  "manage.count_other": "{count} files · {size}", // en
  "manage.emptyTitle": "Nothing kept here yet", // en
  "manage.emptyText": "Photos, videos, voice messages and documents you open are kept on this device, so they never download twice.", // en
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
  "storage.powerNote": "Stickers and GIFs show a still picture, video messages don’t play by themselves, most motion stops and surfaces are drawn solid instead of blurred, so Parley uses less battery.", // en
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
};
