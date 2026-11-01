import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const nb: Translation<typeof en> = {
  "import.contacts.title": "Kontakter fra en fil",
  "import.contacts.text": "Bruk en kontaktfil (.vcf) fra telefonen, iCloud eller Google Contacts.",
  "import.contacts.choose": "Velg en kontaktfil",
  "import.contacts.count_one": "{count} kontakt med et nummer",
  "import.contacts.count_other": "{count} kontakter med et nummer",
  "import.contacts.find": "Finn på Parley",
  "import.contacts.error": "Denne filen har ingen kontakter med et nummer.",
  "import.row.title": "Importer chatter",
  "import.row.sub": "Importer chatter fra WhatsApp eller Telegram",
  "import.title": "Importerte chatter",
  "import.empty.title": "Ingen importerte chatter",
  "import.empty.text": "Chatter du importerer, er ende-til-ende-kryptert. De vises på alle enhetene dine, og Parley kan ikke lese dem.",
  "import.count_one": "{count} melding",
  "import.count_other": "{count} meldinger",
  "import.files_one": "{count} fil",
  "import.files_other": "{count} filer",
  "import.choose": "Velg en fil",
  "import.another": "Velg en annen fil",
  "import.reading": "Leser filen…",
  "import.review.title": "Velg hva du vil importere",
  "import.review.text": "Kryss av for chattene du vil importere. Velg deretter navnet ditt i hver av dem.",
  "import.review.me": "Hvilket navn er ditt?",
  "import.review.notSure": "Usikker",
  "import.review.import_one": "Importer {count} chat",
  "import.review.import_other": "Importer {count} chatter",
  "import.review.none": "Velg en chat",
  "import.saving": "Importerer… {done} av {total}",
  "import.done.title": "Chattene er importert",
  "import.done.text": "De er her nå, og de kommer til de andre enhetene dine når de synkroniseres.",
  "import.missing_one": "{count} fil var ikke med i eksporten, så den kan ikke vises.",
  "import.missing_other": "{count} filer var ikke med i eksporten, så de kan ikke vises.",
  "import.error.notExport": "Dette er ikke en eksport fra WhatsApp eller Telegram.",
  "import.error.read": "Parley kunne ikke lese filen.",
  "import.viewer.note": "Ende-til-ende-kryptert. Parley kan ikke lese disse chattene, og de vises på alle enhetene dine.",
  "import.syncing": "Sender til de andre enhetene dine…",
  "import.media.missing": "Ikke med i eksporten",
  "import.media.open": "Åpne",
  "import.remove": "Fjern chat",
  "import.remove.title": "Fjerne denne chatten?",
  "import.remove.text": "Den fjernes fra denne enheten og fra de andre enhetene dine. Eksportfilen din endres ikke.",
  "import.remove.confirm": "Fjern",
  "import.how.title": "Slik eksporterer du",
  "import.how.whatsapp": "Åpne chatten i WhatsApp og velg Eksporter chat. Velg Inkluder media for å ta med bilder og talemeldinger, og lagre deretter filen.",
  "import.how.telegram": "I Telegram Desktop velger du Eksporter chatlogg og deretter JSON. Velg så filen her.",
  "privacy.messagesQuestion": "Hvem kan sende deg meldinger",
  "privacy.messagesNote": "Den som ikke kan sende deg meldinger, får beskjed når vedkommende prøver å starte en chat.",
  "privacy.noMessagesSub": "Ingen kan starte en chat med deg",
  "backup.sub": "Behold meldingene dine i en fil som bare passfrasen din åpner",
  "backup.saveTitle": "Lagre en sikkerhetskopi",
  "backup.saveBody": "Parley skriver meldingene denne nettleseren har lest, til én fil, og krypterer den med passfrasen din. Parley beholder ikke filen. Hvis du mister passfrasen, kan ikke sikkerhetskopien åpnes.",
  "backup.passphrase": "Passfrase",
  "backup.again": "Skriv den inn igjen",
  "backup.save": "Lagre sikkerhetskopi",
  "backup.saving": "Lager sikkerhetskopien…",
  "backup.saved_one": "Lagret en sikkerhetskopi av {count} melding.",
  "backup.saved_other": "Lagret en sikkerhetskopi av {count} meldinger.",
  "backup.restoreTitle": "Gjenopprett en sikkerhetskopi",
  "backup.restoreBody": "Velg en sikkerhetskopifil, og skriv inn passfrasen. Meldingene kommer tilbake på denne nettleseren, og siden lastes på nytt.",
  "backup.file": "Sikkerhetskopifil",
  "backup.restore": "Gjenopprett",
  "backup.restoring": "Gjenoppretter…",
  "backup.restored_one": "Gjenopprettet {count} melding. Laster på nytt…",
  "backup.restored_other": "Gjenopprettet {count} meldinger. Laster på nytt…",
  "section.chatBackup": "Sikkerhetskopi av chatter",
  "chatBackup.row": "Sikkerhetskopi av chatter",
  "chatBackup.rowOff": "Av",
  "chatBackup.rowLast": "Siste sikkerhetskopi: {when}",
  "chatBackup.rowNone": "På, den første sikkerhetskopien er ikke ferdig",
  "chatBackup.offTitle": "Ta sikkerhetskopi av chattene dine",
  "chatBackup.offBody": "Få meldingene dine tilbake hvis du mister eller bytter telefon, uten at du trenger noen annen enhet. Bare gjenopprettingsnøkkelen eller passnøkkelen din kan åpne sikkerhetskopien. Det kan ikke Parley.",
  "chatBackup.turnOn": "Slå på sikkerhetskopiering",
  "chatBackup.onTitle": "Chattene dine er sikkerhetskopiert",
  "chatBackup.noneYetTitle": "Sikkerhetskopiering er på",
  "chatBackup.noneYet": "Den første sikkerhetskopien er ikke ferdig ennå.",
  "chatBackup.lastBackup": "Siste sikkerhetskopi",
  "chatBackup.size": "Størrelse",
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Laget på denne enheten",
  "chatBackup.madeOn": "Laget på {device}",
  "chatBackup.otherDevice": "{device} lager sikkerhetskopiene dine. Ta sikkerhetskopi nå for å lage dem på denne enheten i stedet.",
  "chatBackup.deviceGone": "Enheten som laget sikkerhetskopiene dine, er logget ut. Ta sikkerhetskopi nå for å fortsette fra denne enheten.",
  "chatBackup.olderOnServer": "Parleys server viser en eldre sikkerhetskopi enn den siste denne enheten laget, så det er på tide med en ny.",
  "chatBackup.backUpNow": "Ta sikkerhetskopi nå",
  "chatBackup.preparing": "Krypterer meldingene dine…",
  "chatBackup.backingUp": "Tar sikkerhetskopi… {percent}",
  "chatBackup.sent": "{size} sendt, ende-til-ende-kryptert",
  "chatBackup.finishing": "Fullfører…",
  "chatBackup.doneToast": "Chattene dine er sikkerhetskopiert.",
  "chatBackup.settings": "Sikkerhetskopiering",
  "chatBackup.frequency": "Ta sikkerhetskopi automatisk",
  "chatBackup.daily": "Daglig",
  "chatBackup.dailySub": "Én gang om dagen, mens Parley er åpen",
  "chatBackup.weekly": "Ukentlig",
  "chatBackup.weeklySub": "Én gang i uken, mens Parley er åpen",
  "chatBackup.monthly": "Månedlig",
  "chatBackup.monthlySub": "Én gang i måneden, mens Parley er åpen",
  "chatBackup.off": "Av",
  "chatBackup.offSub": "Bare når du trykker på Ta sikkerhetskopi nå",
  "chatBackup.videos": "Ta med videoer",
  "chatBackup.videosOn": "Videoer kan spilles av på en ny telefon",
  "chatBackup.videosOff": "Videoer forblir låst på en ny telefon",
  "chatBackup.wifi": "Ta sikkerhetskopi bare på Wi-Fi",
  "chatBackup.wifiOn": "Automatiske sikkerhetskopier venter på Wi-Fi",
  "chatBackup.wifiOff": "Automatiske sikkerhetskopier bruker også mobildata",
  "chatBackup.settingsNote": "En sikkerhetskopi inneholder teksten i meldingene dine og nøklene til bildene, videoene og dokumentene dine. Selve filene blir på Parleys server, kryptert, så sikkerhetskopien holder seg liten.",
  "chatBackup.protection": "Ende-til-ende-kryptering",
  "chatBackup.byKey": "Beskyttet med en gjenopprettingsnøkkel",
  "chatBackup.byKeySub": "Nøkkelen din med 64 sifre åpner den",
  "chatBackup.byPasskey": "Beskyttet med en passnøkkel",
  "chatBackup.byPasskeySub": "Fingeravtrykket, ansiktet eller skjermlåsen din åpner den",
  "chatBackup.protectionNote": "Parley kan ikke åpne sikkerhetskopien din eller tilbakestille nøkkelen. Uten nøkkelen eller passnøkkelen din kan ikke sikkerhetskopien gjenopprettes.",
  "chatBackup.changeTitle": "Endre beskyttelse",
  "chatBackup.changeKey": "Endre gjenopprettingsnøkkel",
  "chatBackup.changeKeySub": "Få en ny nøkkel. Den gamle slutter å virke.",
  "chatBackup.usePasskey": "Bruk en passnøkkel i stedet",
  "chatBackup.usePasskeySub": "Lås den opp med fingeravtrykk, ansikt eller skjermlås",
  "chatBackup.useKey": "Bruk en gjenopprettingsnøkkel i stedet",
  "chatBackup.useKeySub": "En nøkkel med 64 sifre som fungerer på alle telefoner",
  "chatBackup.changeNote": "Sikkerhetskopien din krypteres på nytt med en gang. Den gamle beskyttelsen slutter å virke når det er gjort.",
  "chatBackup.restoreRow": "Gjenopprett fra sikkerhetskopi",
  "chatBackup.restoreRowSub": "Hent tilbake meldinger fra sikkerhetskopien din på denne enheten",
  "chatBackup.fileGroup": "Sikkerhetskopifil",
  "chatBackup.fileRow": "Sikkerhetskopifil",
  "chatBackup.turnOff": "Slå av sikkerhetskopiering",
  "chatBackup.turnOffSub": "Sletter sikkerhetskopien din fra Parleys server",
  "chatBackup.turnOffTitle": "Slå av sikkerhetskopiering av chatter?",
  "chatBackup.turnOffBody": "Sikkerhetskopien din slettes fra Parleys server nå. Meldingene på enhetene dine blir værende.",
  "chatBackup.turnOffAction": "Slå av",
  "chatBackup.turnedOff": "Sikkerhetskopiering av chatter er av. Sikkerhetskopien din ble slettet.",
  "chatBackup.protectTitle": "Beskytt sikkerhetskopien din",
  "chatBackup.protectBody": "Velg hva som åpner sikkerhetskopien din. Parley kan ikke åpne den, og kan ikke tilbakestille den for deg.",
  "chatBackup.passkeyOption": "Passnøkkel",
  "chatBackup.passkeyOptionSub": "Fingeravtrykket, ansiktet eller skjermlåsen din. Best når passnøklene dine flyttes med deg til en ny telefon.",
  "chatBackup.passkeyNo": "Denne nettleseren kan ikke låse en sikkerhetskopi med en passnøkkel.",
  "chatBackup.keyOption": "Gjenopprettingsnøkkel med 64 sifre",
  "chatBackup.keyOptionSub": "Skriv den ned, eller ta vare på den i en passordbehandler. Fungerer på alle telefoner.",
  "chatBackup.recommended": "Anbefalt",
  "chatBackup.continue": "Fortsett",
  "chatBackup.keyTitle": "Gjenopprettingsnøkkelen din",
  "chatBackup.keyBody": "Skriv den ned, eller lagre den et trygt sted, borte fra denne telefonen. Du trenger den for å gjenopprette chattene dine, og Parley kan ikke vise den igjen.",
  "chatBackup.keyAria": "Gjenopprettingsnøkkel, 16 grupper med 4 sifre",
  "chatBackup.copy": "Kopier",
  "chatBackup.copied": "Nøkkelen er kopiert. Lim den inn et trygt sted.",
  "chatBackup.download": "Lagre som fil",
  "chatBackup.saved": "Jeg har lagret den",
  "chatBackup.group": "Gruppe {n}",
  "chatBackup.groupDigits": "Gruppe {n}: {digits}",
  "chatBackup.confirmTitle": "Bekreft nøkkelen din",
  "chatBackup.confirmBody": "Skriv inn gruppe {a} og {b} av gjenopprettingsnøkkelen din, så vi vet at du har den.",
  "chatBackup.confirmWrong": "Det stemmer ikke med nøkkelen din. Sjekk de to gruppene, og prøv igjen.",
  "chatBackup.showAgain": "Vis nøkkelen",
  "chatBackup.confirm": "Slå på sikkerhetskopiering",
  "chatBackup.confirmChange": "Bruk den nye nøkkelen",
  "chatBackup.passkeyWaiting": "Bruk passnøkkelen din for å låse sikkerhetskopien…",
  "chatBackup.passkeyName": "Sikkerhetskopi av chatter",
  "chatBackup.keyFileTitle": "Parley-sikkerhetskopi av chatter: gjenopprettingsnøkkel for @{handle}",
  "chatBackup.keyFileNote": "Ta vare på dette et trygt sted, borte fra telefonen din. Det åpner sikkerhetskopien av chattene dine, og Parley kan ikke tilbakestille det.",
  "chatBackup.restoreTitle": "Gjenopprett chattene dine",
  "chatBackup.restoreFrom": "Sikkerhetskopi fra {when}",
  "chatBackup.restoreSize": "{size}, laget på {device}",
  "chatBackup.restoreBody": "Skriv inn gjenopprettingsnøkkelen du lagret da du slo på sikkerhetskopiering.",
  "chatBackup.restorePasskeyBody": "Denne sikkerhetskopien er låst med en passnøkkel. Bruk den for å gjenopprette chattene dine.",
  "chatBackup.keyLabel": "Gjenopprettingsnøkkel",
  "chatBackup.keyPlaceholder": "64 sifre",
  "chatBackup.keyCount": "{count} av 64 sifre",
  "chatBackup.restore": "Gjenopprett",
  "chatBackup.restorePasskey": "Gjenopprett med passnøkkel",
  "chatBackup.notNow": "Ikke nå",
  "chatBackup.checking": "Sjekker nøkkelen din…",
  "chatBackup.downloading": "{got} av {total}",
  "chatBackup.restoring": "Gjenoppretter… {percent}",
  "chatBackup.restoredTitle": "Chattene er gjenopprettet",
  "chatBackup.restored_one": "{count} melding kom tilbake fra sikkerhetskopien din.",
  "chatBackup.restored_other": "{count} meldinger kom tilbake fra sikkerhetskopien din.",
  "chatBackup.restoredNone": "Alt i sikkerhetskopien din var allerede på denne enheten.",
  "chatBackup.restoredNote": "En melding som kom etter {when}, viser «Venter på denne meldingen» til du trykker på Be om den på nytt, slik at avsenderens telefon sender den igjen.",
  "chatBackup.close": "Ferdig",
  "chatBackup.unlockTitle": "Ta sikkerhetskopi fra denne enheten",
  "chatBackup.unlockBody": "Skriv inn gjenopprettingsnøkkelen din én gang, så denne enheten kan lage sikkerhetskopiene dine.",
  "chatBackup.unlockPasskeyBody": "Bruk passnøkkelen din én gang, så denne enheten kan lage sikkerhetskopiene dine.",
  "chatBackup.unlock": "Fortsett",
  "chatBackup.unlockPasskey": "Bruk passnøkkel",
  "chatBackup.offerOther": "Du kan også godkjenne denne enheten på en telefon eller datamaskin som er logget inn.",
  "back": "Tilbake til innstillinger",
  "title": "Innstillinger",
  "section.account": "Konto",
  "section.privacy": "Personvern",
  "section.devices": "Koblede enheter",
  "section.chats": "Chatter",
  "section.notifications": "Varsler",
  "section.appearance": "Appearance preferences",
  "section.accessibility": "Tilgjengelighet",
  "section.storage": "Dine data",
  "section.help": "Hjelp og om",
  "section.notFound": "Ikke funnet",
  "section.missing": "Den innstillingssiden finnes ikke.",
  "appearance.theme": "Tema",
  "appearance.themeLight": "Lyst",
  "appearance.themeDark": "Mørkt",
  "appearance.languageHint": "Menyer og etiketter endres med en gang. Meldinger beholder språket de ble skrevet på.",
  "home.aboutEmpty": "Legg til en om-linje",
  "home.accountSub": "Bilde, navn, brukernavn, telefon, passord, dine data",
  "home.privacySub": "Sist sett, bilde, om, grupper, status, lesekvitteringer, blokkerte personer",
  "home.devicesSub": "Hvor du er logget inn, koble til en ny enhet",
  "home.chatsSub": "Nye chatter, arkiv, medier, låste chatter",
  "home.notificationsSub": "Meldinger, grupper, samtaler, meldingslyd",
  "home.accessibilitySub": "Bevegelse, tekststørrelse, kontrast",
  "home.helpSub": "Spørsmål, tastatursnarveier, hva Parley ikke gjør ennå",
  "home.signOut": "Logg ut",
  "home.signingOut": "Logger ut…",
  "home.signOutTitle": "Logge ut av Parley?",
  "home.signOutBody": "Denne nettleseren glemmer chattene og nøklene dine. Du kan logge inn igjen når som helst.",
  "home.signOutAction": "Logg ut",
  "home.signedInAs": "Logget inn som {handle}",
  "account.photoUpdated": "Profilbildet er oppdatert",
  "account.photoRemoved": "Profilbildet er fjernet",
  "account.name": "Navn",
  "account.about": "Om",
  "account.saveProfile": "Lagre profil",
  "account.profileSaved": "Profilen er lagret",
  "account.saving": "Lagrer…",
  "profile.editName": "Rediger navn",
  "profile.editAbout": "Rediger om",
  "profile.addAbout": "Legg til en linje om deg selv",
  "profile.hint": "Trykk på navnet, linjen eller banneret ditt for å endre det.",
  "profile.bannerUpdated": "Banneret er oppdatert",
  "profile.bannerRemoved": "Banneret er fjernet",
  "qr.open": "QR-kode",
  "qr.title": "QR-kode",
  "qr.mine": "Min kode",
  "qr.scan": "Skann kode",
  "qr.contact": "Parley-kontakt",
  "qr.codeLabel": "QR-kode for å sende en melding til {name} på Parley",
  "qr.private": "QR-koden din er privat. Alle du deler den med, kan skanne den for å sende deg meldinger, selv om bare kontaktene dine kan sende deg meldinger.",
  "qr.copyLink": "Kopier lenke",
  "qr.copied": "Lenke kopiert",
  "qr.shareText": "Send en melding til {name} på Parley",
  "qr.reset": "Tilbakestill QR-kode",
  "qr.resetTitle": "Vil du tilbakestille QR-koden?",
  "qr.resetBody": "Den nåværende QR-koden og lenken din slutter å virke. Alle som har dem, trenger den nye koden din.",
  "qr.resetAction": "Tilbakestill",
  "qr.resetDone": "QR-koden er tilbakestilt",
  "qr.pointCamera": "Rett kameraet mot en QR-kode fra Parley",
  "qr.scanHint": "Skann QR-koden til noen på Parley for å se hvem det er, og sende dem en melding.",
  "qr.fromPhoto": "Skann fra et bilde",
  "qr.scanAgain": "Skann på nytt",
  "qr.reading": "Leser bildet…",
  "bump.open": "Støt for å dele",
  "bump.title": "Støt for å dele",
  "bump.listenTitle": "Berør telefonene mot hverandre",
  "bump.timeout": "Ingen telefon kom nær nok",
  "bump.again": "Prøv igjen",
  "bump.noSound": "Denne nettleseren kan ikke dele med lyd",
  "bump.micOff": "Tillat mikrofonen, slik at Parley kan støte",
  "bump.save": "Lagre kontakt",
  "bump.notNow": "Ikke nå",
  "bump.saved": "Lagret i kontaktene dine",
  "username.title": "Brukernavn",
  "username.changed": "Brukernavnet ditt er nå {handle}",
  "username.wait": "Du endret brukernavnet ditt nylig. Du kan endre det igjen {date}.",
  "username.invalid": "Bruk 3 til 24 små bokstaver, tall, punktum eller understrek.",
  "username.rules": "3 til 24 små bokstaver, tall, punktum eller understrek. Du kan endre det én gang hver 14. dag.",
  "username.change": "Endre brukernavn",
  "phone.title": "Telefonnummer",
  "phone.placeholder": "Valgfritt, f.eks. +47 400 00 000",
  "phone.hint": "Folk kan finne deg med nummer når de søker på Parley. Nummeret ditt vises aldri for noen i søkeresultater.",
  "phone.save": "Lagre nummer",
  "phone.saved": "Telefonnummeret er lagret",
  "phone.removed": "Telefonnummeret er fjernet",
  "password.title": "Passord",
  "password.mismatch": "De nye passordene stemmer ikke overens.",
  "password.changed": "Passordet er endret. Andre enheter er logget ut.",
  "password.current": "Nåværende passord",
  "password.newPlaceholder": "Nytt passord ({min} eller flere tegn)",
  "password.new": "Nytt passord",
  "password.againPlaceholder": "Skriv det nye passordet igjen",
  "password.confirm": "Bekreft nytt passord",
  "password.changing": "Endrer…",
  "password.change": "Endre passord",
  "twoStep.title": "Totrinnsbekreftelse",
  "passkeys.title": "Passnøkler",
  "passkeys.intro": "Logg inn med fingeravtrykket, ansiktet eller skjermlåsen din i stedet for passordet.",
  "passkeys.none": "Ingen passnøkler ennå.",
  "passkeys.addedOn": "Lagt til {date}",
  "passkeys.lastUsed": "Sist brukt {date}",
  "passkeys.neverUsed": "Ikke brukt ennå",
  "passkeys.namePlaceholder": "Gi denne passnøkkelen et navn",
  "passkeys.add": "Legg til en passnøkkel",
  "passkeys.remove": "Fjern",
  "passkeys.removeTitle": "Fjerne denne passnøkkelen?",
  "passkeys.removeText": "Du kan ikke logge inn med den lenger.",
  "passkeys.removed": "Passnøkkelen er fjernet",
  "passkeys.added": "Passnøkkelen er lagt til",
  "passkeys.unsupported": "Denne nettleseren kan ikke bruke passnøkler.",
  "passkeys.defaultName": "Passnøkkel",
  "twoStep.turnedOn": "Totrinnsbekreftelse er på",
  "twoStep.turnedOff": "Totrinnsbekreftelse er av",
  "twoStep.checking": "Sjekker…",
  "twoStep.onText": "På. Innlogging krever en kode fra autentiseringsappen din.",
  "twoStep.yourPassword": "Passordet ditt",
  "twoStep.passwordLabel": "Passord for å slå av totrinnsbekreftelse",
  "twoStep.turnOff": "Slå av",
  "twoStep.turnOffButton": "Slå av totrinnsbekreftelse",
  "twoStep.setupText": "Legg til denne nøkkelen i en autentiseringsapp, og skriv inn den sekssifrede koden den viser.",
  "twoStep.copyKey": "Kopier oppsettsnøkkel",
  "twoStep.keyCopied": "Oppsettsnøkkelen er kopiert",
  "twoStep.codePlaceholder": "6-sifret kode",
  "twoStep.codeLabel": "Kode fra appen din",
  "twoStep.turnOn": "Slå på",
  "twoStep.offText": "Av. Legg til et ekstra trinn for å logge inn fra en ny enhet.",
  "twoStep.setUp": "Sett opp",
  "recovery.title": "Gjenopprettingskode",
  "recovery.created": "Ny gjenopprettingskode laget. Den gamle fungerer ikke lenger.",
  "recovery.text": "Bruk denne koden sammen med brukernavnet ditt for å tilbakestille et glemt passord. Hvis du lager en ny kode, slutter den gamle å virke.",
  "recovery.passwordLabel": "Passord for å lage en ny gjenopprettingskode",
  "recovery.createCode": "Lag ny kode",
  "recovery.createNew": "Lag en ny gjenopprettingskode",
  "recovery.sheetTitle": "Din nye gjenopprettingskode",
  "recovery.sheetText": "Skriv dette ned, og behold det et trygt sted. Det vises ikke igjen.",
  "recovery.saved": "Jeg har lagret den",
  "data.download": "Last ned dataene mine",
  "data.downloadSub": "En ZIP-fil med chattene, samtalene, statusene, innstillingene og mediene dine",
  "deleteAccount.row": "Slett konto",
  "deleteAccount.rowSub": "Fjerner profilen din, chatter du startet, og dataene dine",
  "deleteAccount.title": "Slette kontoen din?",
  "deleteAccount.body": "Dette kan ikke angres. Du forlater hver gruppe, meldingene dine fjernes fra chattene dine, og kontaktene dine ser «Slettet konto» der du var.",
  "deleteAccount.name": "Slettet konto",
  "deleteAccount.passwordLabel": "Passord for å slette kontoen",
  "deleteAccount.keep": "Behold kontoen",
  "deleteAccount.deleting": "Sletter…",
  "visibility.everyone": "Alle",
  "visibility.contacts": "Mine kontakter",
  "visibility.nobody": "Ingen",
  "privacy.lastSeen": "Sist pålogget",
  "privacy.lastSeenQuestion": "Hvem kan se når du sist var pålogget",
  "privacy.lastSeenNote": "Hvis du velger Ingen, ser du heller ikke når andre sist var pålogget.",
  "privacy.photo": "Profilbilde",
  "privacy.photoQuestion": "Hvem kan se profilbildet ditt",
  "privacy.about": "Om",
  "privacy.aboutQuestion": "Hvem kan se om-linjen din",
  "privacy.groups": "Grupper",
  "privacy.groupsQuestion": "Hvem kan legge deg til i grupper",
  "privacy.groupsNote": "De som ikke kan legge deg til, kan sende deg en lenke for å bli med i stedet.",
  "privacy.calls": "Samtaler",
  "privacy.callFiltering": "Samtaler fra ukjente personer",
  "privacy.callFilteringNote": "Samtaler fra kontaktene dine ringer alltid.",
  "privacy.filterNever": "Ring som vanlig",
  "privacy.filterNeverSub": "Alle som kan ringe deg, kommer gjennom.",
  "privacy.filterAsk": "Spør hvorfor de ringer",
  "privacy.filterAskSub": "De sier hvem de er og hvorfor de ringer før det ringer.",
  "privacy.silenceCalls": "Demp ukjente anropere",
  "privacy.silenceCallsSub": "De ringer ikke og vises som tapte samtaler.",
  "privacy.protectIp": "Beskytt IP-adressen i samtaler",
  "privacy.protectIpSub": "Samtaler går via Parleys reléserver, så IP-adressen din forblir skjult.",
  "privacy.cameraEffects": "Tillat kameraeffekter",
  "privacy.cameraEffectsSub": "Filtre og bakgrunner i videosamtaler.",
  "privacy.messages": "Meldinger",
  "privacy.readReceipts": "Lesekvitteringer",
  "privacy.readReceiptsSub": "Blå haker når du har lest en melding",
  "privacy.typing": "Skriveindikator",
  "privacy.typingSub": "La folk se når du skriver",
  "privacy.blocked": "Blokkert ({count})",
  "privacy.noneBlocked": "Ingen er blokkert",
  "privacy.unknownPerson": "Ukjent person",
  "privacy.unblocked": "Blokkeringen er fjernet",
  "devices.title": "Bruk Parley i en annen nettleser",
  "devices.text": "Vis en kode her, skann eller skriv den inn der, og tillat den. Ingen passord trengs i den nye nettleseren.",
  "devices.signedIn": "Innlogget",
  "devices.thisDevice": "{device} · denne enheten",
  "devices.activeNow": "Aktiv nå · siden {since}",
  "devices.lastActive": "Sist aktiv {when} · siden {since}",
  "devices.signOut": "Logg ut {device}",
  "devices.signedOut": "Logget ut av den enheten",
  "devices.othersTitle": "Logge ut andre enheter?",
  "devices.othersBody": "Overalt unntatt på denne enheten må du logge inn igjen.",
  "devices.othersAction": "Logg ut andre",
  "devices.othersDone": "Andre enheter er logget ut",
  "devices.signOutAll": "Logg ut av alle andre enheter",
  "devices.label": "{browser} på {os}",
  "devices.browser": "Nettleser",
  "devices.unknownOs": "Ukjent enhet",
  "timer.off": "Av",
  "timer.offSub": "Meldinger blir til noen sletter dem",
  "timer.24h": "24 timer",
  "timer.24hSub": "Meldinger forsvinner etter en dag",
  "timer.7d": "7 dager",
  "timer.7dSub": "Meldinger forsvinner etter en uke",
  "timer.90d": "90 dager",
  "timer.90dSub": "Meldinger forsvinner etter tre måneder",
  "chats.display": "Visning",
  "chats.enterSends": "Enter sender",
  "chats.enterSendsSub": "På datamaskin: Enter sender, Shift+Enter legger til en linje",
  "chats.listOpensOn": "Chatlisten åpnes på",
  "chats.newChats": "Nye chatter",
  "chats.timer": "Standard meldinger som forsvinner",
  "chats.timerOffSub": "Av. Nye chatter beholder meldingene sine",
  "chats.timerOn": "Nye chatter starter med {length}",
  "chats.timerOff": "Nye chatter beholder meldingene sine",
  "chats.timerNote": "Hver chat kan endre sin egen timer fra infoskjermen.",
  "chats.archive": "Arkiv",
  "chats.keepArchived": "Behold chatter i arkivet",
  "chats.keepArchivedOn": "Nye meldinger henter dem ikke ut av arkivet",
  "chats.keepArchivedOff": "Nye meldinger henter dem tilbake",
  "chats.showUpdates": "Vis oppdateringer",
  "chats.showUpdatesOn": "Oppdateringer vises i chatlisten din",
  "chats.showUpdatesOff": "Oppdateringer er skjult fra chatlisten din",
  "chats.links": "Lenker",
  "chats.linkPreviews": "Forhåndsvisning av lenker",
  "chats.linkPreviewsOn": "Kort for weblenker i chatter",
  "chats.linkPreviewsOff": "Ingen kort, og ingenting hentes for lenker du sender",
  "chats.voiceTranscripts": "Transkripsjoner av talemeldinger",
  "chats.voiceTranscriptsOn": "Talemeldinger får en skriftlig versjon, sendt sammen med dem.",
  "chats.voiceTranscriptsOff": "Talemeldinger sendes uten en skriftlig versjon.",
  "chats.voiceTranscriptsNote": "Chrome og Edge sender lyden til talegjenkjenningstjenesten sin. Andre nettlesere sender ingen tekst.",
  "chats.linkPreviewsNote": "Parleys server henter hver lenke én gang for å lage kortet.",
  "chats.history": "Historikk",
  "chats.clearAll": "Tøm alle chatter",
  "chats.clearAllSub": "Tømmer alle chatter. Chattene blir i listen din.",
  "chats.clearAllTitle": "Tømme alle chatter?",
  "chats.clearAllBody": "Hver melding fjernes fra chattene dine. Grupper og kontakter blir.",
  "chats.clearAllAction": "Tøm alle",
  "chats.cleared": "Alle chatter er tømt",
  "locked.count_one": "{count} chat, åpnet med PIN-koden din",
  "locked.count_other": "{count} chatter, åpnet med PIN-koden din",
  "locked.none": "Ingen er låst akkurat nå",
  "locked.start": "Lås en chat fra infoskjermen for å starte",
  "locked.show": "Vis i chatlisten",
  "locked.showOn": "En rad øverst i Chatter",
  "locked.showOff": "Åpne dem bare herfra",
  "locked.showLabel": "Vis låste chatter i chatlisten",
  "locked.changePin": "Endre PIN-kode",
  "locked.changePinSub": "PIN-koden som åpner alle låste chatter",
  "locked.turnOff": "Slå av chatlås",
  "locked.turnOffSub": "Låser opp alle chatter og glemmer PIN-koden",
  "locked.note": "Chatlås holder chatter skjult på skjermene dine, og varslene deres viser ingen navn eller tekst. Låste chatter er ende-til-ende-kryptert som alle andre chatter; PIN-koden skjuler dem bare på denne enheten.",
  "locked.currentPin": "Skriv inn den nåværende PIN-koden din",
  "locked.currentPinHint": "Den du bruker for å åpne låste chatter.",
  "locked.newPin": "Velg en ny PIN-kode",
  "locked.newPinHint": "4 til 6 sifre.",
  "locked.newPinAgain": "Skriv den nye PIN-koden igjen",
  "locked.pinChanged": "PIN-koden er endret",
  "locked.turnOffHint": "Hver låste chat går tilbake til Chatter, og PIN-koden glemmes.",
  "locked.turnedOff": "Chatlås er av. Låste chatter er tilbake i Chatter.",
  "notify.desktopOn": "Varsler på datamaskin er på",
  "notify.stayOff": "Varslene er fortsatt av",
  "notify.pushOn": "Varsler er på for denne nettleseren",
  "notify.pushOff": "Varsler er av for denne nettleseren",
  "notify.closedOn": "På for denne nettleseren, selv når Parley er lukket",
  "notify.closedOff": "Få meldinger og samtaler i denne nettleseren når Parley er lukket",
  "notify.testAlert": "Send et testvarsel",
  "notify.testAlertSub": "Sender ett til hver av enhetene dine",
  "notify.testAlertOff": "Slå på varsler øverst først",
  "notify.testAlertSend": "Send", // en
  "notify.testSent": "Testvarsel sendt. Det bør komme frem i løpet av noen sekunder.",
  "notify.testNone": "Ingen enhet er satt opp for varsler ennå.",
  "notify.testBody": "Varsler fungerer på denne enheten.",
  "notify.blocked": "Blokkert i nettleserens innstillinger for siden",
  "notify.closedUnsupported": "Denne nettleseren kan ikke vise varsler når Parley er lukket",
  "notify.messages": "Meldinger",
  "notify.messagesSub": "Nye meldinger i én-til-én-chatter",
  "notify.groups": "Grupper",
  "notify.groupsSub": "Nye meldinger i grupper og kunngjøringer",
  "notify.calls": "Samtaler",
  "notify.callsSub": "Innkommende tale- og videosamtaler",
  "clockOff": "Klokken på enheten din er {minutes} minutter feil, så tidspunktene på meldingene du sender kan være feil. Slå på automatisk dato og klokkeslett i innstillingene på enheten.",
  "appLock.title": "Applås",
  "appLock.note": "Krever en PIN-kode for å åpne Parley på denne enheten. Det er ikke låsen på telefonen din. Den lagres bare på denne enheten og låser skjermen; chattene forblir som de er.",
  "appLock.onSub": "På. Parley ber om PIN-koden sin etter at du har vært borte",
  "appLock.offSub": "Av. Parley åpnes uten PIN-kode",
  "appLock.setTitle": "Slå på applås",
  "appLock.turnOn": "Slå på",
  "appLock.on": "Applås er på",
  "appLock.off": "Applås er av",
  "appLock.change": "Endre PIN-kode",
  "appLock.changeSub": "Velg en ny PIN-kode for applås",
  "appLock.changed": "PIN-koden for applås er endret",
  "appLock.turnOff": "Slå av applås",
  "appLock.offHint": "Skriv inn PIN-koden for applås for å slå den av",
  "appLock.after": "Lås etter",
  "appLock.now": "Med en gang",
  "appLock.oneMinute": "1 minutt borte",
  "appLock.fiveMinutes": "5 minutter borte",
  "appLock.newPin": "Ny PIN-kode",
  "appLock.newPinHint": "4 til 6 siffer",
  "appLock.again": "Skriv den inn igjen",
  "appLock.currentPin": "Nåværende PIN-kode",
  "appLock.currentPinHint": "PIN-koden du bruker nå",
  "appLock.enter": "Skriv inn PIN-koden din",
  "appLock.lockedHint": "4 til 6 siffer",
  "appLock.lockedTitle": "Parley er låst",
  "appLock.lockedSub": "Skriv inn PIN-koden for applås for å åpne den",
  "appLock.unlock": "Lås opp",
  "appLock.biometric": "Lås opp med fingeravtrykk eller ansikt",
  "appLock.useBiometric": "Bruk fingeravtrykk eller ansikt",
  "appLock.biometricReason": "Lås opp Parley",
  "import.media.clear": "Tøm media",
  "import.media.clearTitle": "Fjerne medier fra alle enhetene dine?",
  "import.media.clearText": "Bildene, videoene og filene i denne chatten fjernes fra alle enhetene dine. Meldingene blir værende.",
  "import.media.clearConfirm": "Tøm media",
  "import.media.cleared": "Medier fjernet",
  "chats.callLog": "Samtalehistorikk",
  "chats.fullQuality": "Send bilder i full kvalitet",
  "chats.fullQualitySub": "Bilder beholder størrelsen og detaljene sine",
  "chats.callLogOff": "Samtalehistorikken beholdes til den slettes",
  "chats.callLogOn": "Samtaleloggene slettes etter {length}",
  "chats.callLogNote": "Eldre samtaler slettes automatisk.",
  "notify.reactions": "Reaksjoner",
  "notify.reactionsSub": "Når noen reagerer på meldingen din",
  "notify.previews": "Vis forhåndsvisninger",
  "notify.previewsSub": "Vis teksten i nye meldinger i varselet",
  "notify.sounds": "Lyder",
  "notify.soundsSub": "En lyd for hvert varsel",
  "notify.permGranted": "På mens Parley er åpen i en annen fane",
  "notify.permUnsupported": "Støttes ikke i denne nettleseren",
  "notify.permDefault": "Tillat at varsler vises når du er et annet sted",
  "notify.desktop": "Varsler på datamaskin",
  "notify.allow": "Tillat",
  "notify.on": "På",
  "notify.off": "Av",
  "notify.closed": "Varsler når Parley er lukket",
  "notify.sendFor": "Send meg varsler for",
  "notify.tone": "Meldingslyd",
  "notify.play": "Spill av {tone}",
  "notify.toneOn": "Spilles når en melding kommer mens Parley er åpen, med mindre den chatten er på skjermen eller dempet.",
  "notify.toneOff": "Lyder er av, så meldinger kommer stille. Slå på Lyder ovenfor for å høre denne tonen.",
  "notify.footer": "Varsler på datamaskin vises mens Parley er åpen i en bakgrunnsfane. Varsler når Parley er lukket, settes per nettleser. På iPhone og iPad: legg først til Parley på hjemskjermen, og slå dem på der.",
  "tone.glass": "Glass",
  "tone.glassHint": "To lyse tapp",
  "tone.pop": "Pop", // en
  "tone.popHint": "En rask stigende lyd",
  "tone.chime": "Klokkespill",
  "tone.chimeHint": "Tre stigende toner",
  "tone.drop": "Dråpe",
  "tone.dropHint": "En fallende vanndråpe",
  "tone.silent": "Lydløs",
  "tone.silentHint": "Ingen lyd",
  "storage.saved": "Lagret for kontoen din",
  "storage.chats": "Chatter",
  "storage.texts": "Tekstmeldinger",
  "storage.media": "Bilder, talemeldinger og klistremerker",
  "storage.documents": "Dokumenter",
  "storage.none": "Ingen",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "Statuser",
  "storage.statusesValue": "{mine} dine · {others} fra andre",
  "storage.calls": "Oppføringer i samtaleloggen",
  "storage.note": "Chattene ligger på Parleys server, så alle enhetene du logger inn på, viser dem.",
  "storage.sent": "Sendt",
  "storage.received": "Mottatt",
  "storage.mediaSent": "Sendte bilder, videoer, talemeldinger og filer",
  "storage.mediaReceived": "Mottatte bilder, videoer, talemeldinger og filer",
  "storage.lessData": "Bruk mindre data til samtaler",
  "storage.lessDataOn": "Lavere kvalitet, mindre data",
  "storage.lessDataOff": "Full kvalitet",
  "storage.lessDataNote": "Senker samtalekvaliteten slik at samtaler bruker mindre mobildata.",
  "storage.usage": "Nettverksbruk",
  "storage.usageNote": "Talt siden {date}. Samtaler er ikke med.",
  "storage.resetUsage": "Nullstill statistikk",
  "storage.power": "Strømsparing",
  "storage.powerOff": "Av",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Automatisk",
  "storage.powerNote": "Stopper det meste av bevegelse og bilder, så Parley bruker mindre batteri.",
  "storage.powerAutoNote": "Slår seg på av seg selv når batteriet er under {percent} og ikke lader.",
  "storage.powerAutoNow": "På nå: batteriet er på {percent}.",
  "storage.powerAutoUnknown": "Denne nettleseren sier ikke hvor mye batteriet er ladet, så Automatisk forblir av her.",
  "a11y.motion": "Bevegelse og kontrast",
  "a11y.reduceMotion": "Reduser bevegelse",
  "a11y.reduceMotionSub": "Slå av de fleste animasjoner",
  "a11y.highContrast": "Høy kontrast",
  "a11y.highContrastSub": "Sterkere kanter og tekst",
  "a11y.textSize": "Tekststørrelse",
  "a11y.sizeDefault": "Standard",
  "a11y.sizeLarger": "Større",
  "a11y.sizeLargest": "Størst",
  "a11y.textNote": "Teksten vokser i hele appen.",
  "help.setupSub": "Navnet og bildet ditt, chatter du vil ta med, og varsler",
  "help.shortcutsSub": "Søk, ny chat, arkiv, sending",
  "help.questions": "Vanlige spørsmål",
  "help.q1": "Hvordan finner jeg noen?",
  "help.a1": "Trykk på skrive-knappen i Chatter, og søk etter navn, brukernavn eller telefonnummer. Noen vises bare hvis de har en Parley-konto.",
  "help.q2": "Hvordan starter jeg en gruppe?",
  "help.a2": "Trykk på skrive-knappen, velg Ny gruppe, velg personer, og gi den så et navn.",
  "help.q3": "Hva er fellesskap?",
  "help.a3": "Et fellesskap har en kanal for kunngjøringer som bare administratorene legger ut innlegg i, og alle grupper medlemmene starter. Bli med i ett fra Fellesskap.",
  "help.q4": "Hvordan fungerer planlagte samtaler?",
  "help.a4": "Åpne Samtaler og trykk på Planlegg, eller trykk på Planlegg i infoen til noen. Velg hvem, en dag og et klokkeslett. Parley minner deg på det fem minutter før, og samtalen starter fra kortet under Kommende.",
  "help.q5": "Hvordan fungerer gruppesamtaler?",
  "help.a5": "Trykk på ringeknappen i en gruppe. En stemme- eller videosamtale ringer alle i gruppen som er ledige; en talechat ringer ingen, og andre blir med når de vil. Alle i gruppen kan bli med i en pågående samtale fra banneret øverst i chatten. Opptil 64 personer.",
  "help.q6": "Hvordan skjuler jeg en chat?",
  "help.a6": "Åpne infoskjermen og slå på Chatlås. Den flyttes til Låste chatter øverst i Chatter, som åpnes med PIN-koden din.",
  "help.version": "Parley {version}", // en
  "home.pick": "Velg en del for å se og endre innstillingene.",
  "chats.theme": "Chattetema",
  "wallpaper.plain": "Enkel",
  "wallpaper.photo": "Ditt bilde",
  "wallpaper.upload": "Last opp bilde",
  "wallpaper.change": "Endre bilde",
  "wallpaper.uploading": "Laster opp bilde…",
  "wallpaper.photoSet": "Bildet er satt som chattetema",
  "wallpaper.photoRemoved": "Bildet er fjernet",
  "wallpaper.remove": "Fjern bilde",
  "privacy.seen": "Hva andre ser",
  "privacy.seenNote": "Mine kontakter er personer du har chattet eller ringt med.",
  "privacy.everyoneSub": "Alle på Parley",
  "privacy.contactsSub": "Personer du har chattet eller ringt med",
  "privacy.hiddenSub": "Skjult for alle",
  "privacy.noAddSub": "Ingen kan legge deg til",
  "privacy.photoNote": "Personer som ikke kan se bildet ditt, ser initialene dine.",
  "privacy.blockedTitle": "Blokkerte",
  "privacy.blockedNote": "Blokkerte personer kan ikke sende deg meldinger, ringe deg eller se profilen din.",
  "privacy.howToBlock": "For å blokkere noen, åpne infoen til chatten deres.",
  "privacy.unblock": "Fjern blokkering",
  "privacy.unblockName": "Fjern blokkering av {name}",
  "notify.style": "Varselstil",
  "home.invite": "Inviter en venn",
  "home.inviteSub": "Send noen lenken til Parley",
  "home.inviteText": "Bli med meg på Parley",
  "help.feedbackSub": "Fortell teamet hva som fungerer, og hva som ikke gjør det",
  "help.privacy": "Personvernerklæring",
  "help.privacySub": "Slik håndterer Parley dataene dine",
  "section.manageStorage": "Administrer lagring",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "Når den er av, gjøres bilder mindre før de sendes.",
  "storage.device": "På denne enheten",
  "storage.manage": "Administrer lagring",
  "storage.manageSub": "{size} medier på denne enheten",
  "storage.manageSubNone": "Ingen medier lagret på denne enheten ennå",
  "storage.network": "Nettverk",
  "autoDownload.title": "Automatisk nedlasting av medier",
  "autoDownload.mobile": "Ved bruk av mobildata",
  "autoDownload.wifi": "Når tilkoblet Wi-Fi",
  "autoDownload.none": "Ingen medier",
  "autoDownload.all": "Alle medier",
  "autoDownload.photos": "Bilder",
  "autoDownload.audio": "Lyd",
  "autoDownload.videos": "Videoer",
  "autoDownload.documents": "Dokumenter",
  "autoDownload.audioSub": "Talemeldinger og lydfiler",
  "autoDownload.documentsSub": "Lagres på denne enheten, så de åpnes med en gang",
  "autoDownload.note": "Dine egne medier vises alltid. Datamaskiner regnes alltid som Wi-Fi.",
  "autoDownload.sheetNote": "Det som er huket av, lastes ned av seg selv på dette nettverket. Alt annet venter på et trykk.",
  "quality.title": "Opplastingskvalitet for medier",
  "quality.row": "Bilder og videoer",
  "quality.standard": "Standardkvalitet",
  "quality.standardSub": "Mindre og raskere å sende, best på mobildata",
  "quality.hd": "HD-kvalitet",
  "quality.hdSub": "Skarpere, og omtrent fire ganger større",
  "quality.note": "Hvert bilde og hver video kan fortsatt gå motsatt vei: trykk på HD før du sender.",
  "manage.onDevice": "Medier på denne enheten",
  "manage.legendMedia": "Medier",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Lagring denne nettleseren gir Parley: {media} medier, {other} andre data, {free} ledig",
  "manage.honest": "Sletting her frigjør bare plass på denne enheten. Filer lastes ned på nytt når du åpner dem.",
  "manage.review": "Se gjennom og slett elementer",
  "manage.large": "Større enn 5 MB",
  "manage.chats": "Chatter",
  "manage.statuses": "Statusoppdateringer",
  "manage.other": "Other media",
  "manage.otherSub": "Fra chatter denne nettleseren ikke har åpnet i det siste",
  "manage.count_one": "{count} fil · {size}",
  "manage.count_other": "{count} filer · {size}",
  "manage.files_one": "{count} fil",
  "manage.files_other": "{count} filer",
  "manage.emptyTitle": "Ingenting lagret her ennå",
  "manage.emptyText": "Medier du åpner, lagres på denne enheten, så de aldri lastes ned to ganger.",
  "manage.sort": "Sorter",
  "manage.largest": "Størst",
  "manage.newest": "Nyest",
  "manage.selectAll": "Velg alle",
  "manage.selectNone": "Velg ingen",
  "manage.selected_one": "{count} valgt · {size}",
  "manage.selected_other": "{count} valgt · {size}",
  "manage.delete": "Slett fra denne enheten",
  "manage.deleteTitle_one": "Slette {count} fil fra denne enheten?",
  "manage.deleteTitle_other": "Slette {count} filer fra denne enheten?",
  "manage.deleteBody": "De blir værende i chatten. De lastes ned på nytt fra Parleys server når du åpner dem.",
  "manage.freeUp": "Frigjør plass",
  "manage.freeUpTitle": "Frigjøre {size}?",
  "manage.freeUpBody": "Meldingene blir værende. Bildene, videoene, talemeldingene og dokumentene i denne chatten fjernes fra denne enheten, og lastes ned på nytt når du åpner dem.",
  "manage.freed": "Frigjorde {size}",
  "manage.pick": "Velg {name}",
  "manage.chatEmpty": "Ingenting fra denne chatten er på denne enheten",
  "manage.back": "Tilbake til Administrer lagring",
  "manage.file": "Fil",
  "section.payments": "Betalinger",
  "home.paymentsSub": "UPI-ID-en din for betalingsforespørsler",
  "payments.yourId": "Din UPI-ID",
  "payments.idLabel": "UPI-ID",
  "payments.idPlaceholder": "navnet@bank",
  "payments.idInvalid": "Skriv inn en UPI-ID som navn@bank.",
  "payments.nameLabel": "Navn som vises for betalere",
  "payments.sealedNote": "Kryptert for dine egne enheter. Andre ser den bare på betalingskort du sender dem.",
  "payments.saved": "UPI-ID lagret",
  "payments.cantSave": "Denne enheten kan ikke lagre den ennå. Åpne Parley på en av de andre enhetene dine, og prøv igjen.",
  "payments.emptyTitle": "Legg til UPI-ID-en din",
  "payments.emptyBody": "Slik at folk kan betale deg fra en betalingsforespørsel, i sin egen UPI-app. Den er kryptert for enhetene dine; andre ser den bare på kortene du sender dem.",
  "payments.add": "Legg til UPI-ID",
  "payments.change": "Endre UPI-ID",
  "payments.shownAs": "Vises som {name}",
  "payments.idNote": "Betalingsforespørsler du sender, har denne UPI-ID-en, kryptert i kortet.",
  "payments.showQr": "Vis UPI-QR-koden min",
  "payments.showQrSub": "En kode som alle kan skanne for å betale deg",
  "payments.qrLabel": "UPI-QR-kode for å betale {name}",
  "payments.qrScan": "Skann med en hvilken som helst UPI-app for å betale",
  "payments.remove": "Fjern UPI-ID",
  "payments.removeTitle": "Fjerne UPI-ID-en din?",
  "payments.removeBody": "Den fjernes fra alle enhetene dine. Kort du allerede har sendt, beholder UPI-ID-en de har.",
  "payments.lockedTitle": "Lagret på de andre enhetene dine",
  "payments.lockedSub": "Kryptert slik at bare enhetene dine kan lese den",
  "payments.lockedNote": "Den vises her når en av de andre enhetene dine med Parley åpen har sendt nøkkelen til denne.",
  "payments.lockedForm": "Den lagrede UPI-ID-en din er kryptert for de andre enhetene dine og kan ikke leses her ennå. Åpne Parley på en av dem, eller skriv den inn her.",
  "payments.howTitle": "Slik fungerer betalinger",
  "payments.how1": "Legg ved → Betaling i en chat ber noen om å betale deg, deler en regning i en gruppe eller betaler noen. Betal med UPI åpner betalerens egen UPI-app med beløpet fylt ut; på en datamaskin vises en UPI-QR-kode som kan skannes.",
  "payments.how2": "Parley flytter ikke penger og kan ikke se betalinger. «Jeg har betalt» og «Mottatt» er det folk trykker på kortet, så sjekk UPI-appen eller banken din for å være sikker.",
  "payments.how3": "Kortene er ende-til-ende-krypterte: serveren ser aldri beløpet, notatet eller noens UPI-ID.",
  "import.auto": "Hver chat i filen kommer inn på en gang. Parley finner navnet ditt i hver av dem.",
  "import.source.whatsapp": "Velg .zip- eller .txt-filen du eksporterte",
  "import.source.telegram": "Velg result.json-filen du eksporterte",
  "chatBackup.downloaded": "Lastet ned",
  "chats.callLogKeep": "Behold til jeg sletter",
  "chats.callLogKeepSub": "Samtaler blir værende til du sletter dem.",
  "chats.callLogDay": "1 dag",
  "chats.callLogDaySub": "Samtaler slettes etter en dag.",
  "chats.callLogWeek": "1 uke",
  "chats.callLogWeekSub": "Samtaler slettes etter en uke.",
  "chats.callLogQuarter": "3 måneder",
  "chats.callLogQuarterSub": "Samtaler slettes etter tre måneder.",
  "data.downloadAction": "Last ned",
  "data.started": "Nedlastingen er startet",
  "data.preparing": "Forbereder nedlastingen din",
  "notify.status": "Status", // en
  "notify.statusSub": "Varsler når noen nevner deg i en statusoppdatering",
  "notify.outgoingSound": "Lyd for utgående meldinger",
  "notify.outgoingSoundSub": "Spiller av chattens lyd når du sender en melding",
  "security.title": "Sikkerhet",
  "security.notify": "Sikkerhetsvarsler",
  "appearance.themeAuto": "Automatisk",
  "appearance.themeNote": "Automatisk følger telefonens lyse eller mørke innstilling.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "Få et varsel på de andre enhetene dine når kontoen din logges inn et nytt sted.",
  "security.alertTitle": "Ny pålogging på kontoen din",
  "security.alertBody": "{device}. Hvis dette ikke var deg, logger du den ut under Innstillinger → Koblede enheter.",
  "strict.group": "Strikt modus",
  "strict.title": "Strikt modus",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "For alle som kan bli utsatt for målrettede angrep: journalister, aktivister, offentlige personer eller noen som blir trakassert.",
  "strict.onNote": "Innstillingene den endret, holdes fast mens den er på. Når du slår den av, settes de tilbake som de var.",
  "strict.held": "Strikt modus styrer dette. Slå den av for å endre det.",
  "strict.heldShort": "Av mens strikt modus er på",
  "strict.askTitle": "Slå på strikt modus?",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "Sikkerhetsvarsler forblir på",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "Slå på",
  "strict.turnedOn": "Strikt modus er på",
  "strict.turnedOff": "Strikt modus er av. Innstillingene dine er tilbake som de var.",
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
