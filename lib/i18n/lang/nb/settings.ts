import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const nb: Translation<typeof en> = {
  "appLock.biometric": "Lås opp med fingeravtrykk eller ansikt",
  "appLock.useBiometric": "Bruk fingeravtrykk eller ansikt",
  "appLock.biometricReason": "Lås opp Parley",
  "import.media.clear": "Tøm media",
  "import.media.clearTitle": "Fjerne medier fra alle enhetene dine?",
  "import.media.clearText": "Bildene, videoene og filene i denne chatten fjernes fra alle enhetene dine. Meldingene blir værende.",
  "import.media.clearConfirm": "Tøm media",
  "import.media.cleared": "Medier fjernet",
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
  "chats.showUpdates": "Vis oppdateringer",
  "chats.showUpdatesOn": "Oppdateringer vises i chatlisten din",
  "chats.showUpdatesOff": "Oppdateringer er skjult fra chatlisten din",
  "notify.testAlert": "Send et testvarsel",
  "notify.testAlertSub": "Sender ett til hver av enhetene dine",
  "notify.testAlertOff": "Slå på varsler øverst først",
  "notify.testAlertSend": "Send",
  "notify.testSent": "Testvarsel sendt. Det bør komme frem i løpet av noen sekunder.",
  "notify.testNone": "Ingen enhet er satt opp for varsler ennå.",
  "notify.testBody": "Varsler fungerer på denne enheten.",
  "privacy.messagesQuestion": "Hvem kan sende deg meldinger",
  "privacy.messagesNote": "Someone who can’t message you is told when they try to start a chat.", // en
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
  back: "Tilbake til innstillinger",
  title: "Innstillinger",
  "section.account": "Konto",
  "section.privacy": "Personvern",
  "section.devices": "Koblede enheter",
  "section.chats": "Chatter",
  "section.notifications": "Varsler",
  "section.appearance": "Appearance preferences", // en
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
  "twoStep.setupText": "Add this key to an authenticator app, then enter the six-digit code it shows.", // en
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
  "privacy.lastSeenNote": "Choosing Nobody also hides other people’s last-seen times from you.", // en
  "privacy.photo": "Profilbilde",
  "privacy.photoQuestion": "Hvem kan se profilbildet ditt",
  "privacy.about": "Om",
  "privacy.aboutQuestion": "Hvem kan se om-linjen din",
  "privacy.groups": "Grupper",
  "privacy.groupsQuestion": "Hvem kan legge deg til i grupper",
  "privacy.groupsNote": "Anyone who can’t add you can send you a link to join instead.", // en
  "privacy.calls": "Samtaler",
  "privacy.silenceCalls": "Demp ukjente anropere",
  "privacy.silenceCallsSub": "They don’t ring and show as missed calls.", // en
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
  "chats.timerNote": "Each chat can change its own timer from its info screen.", // en
  "chats.archive": "Arkiv",
  "chats.keepArchived": "Behold chatter i arkivet",
  "chats.keepArchivedOn": "Nye meldinger henter dem ikke ut av arkivet",
  "chats.keepArchivedOff": "Nye meldinger henter dem tilbake",
  "chats.links": "Lenker",
  "chats.linkPreviews": "Forhåndsvisning av lenker",
  "chats.linkPreviewsOn": "Kort for weblenker i chatter",
  "chats.linkPreviewsOff": "Ingen kort, og ingenting hentes for lenker du sender",
  "chats.voiceTranscripts": "Transkripsjoner av talemeldinger",
  "chats.voiceTranscriptsOn": "Talemeldinger får en skriftlig versjon, sendt sammen med dem.",
  "chats.voiceTranscriptsOff": "Talemeldinger sendes uten en skriftlig versjon.",
  "chats.voiceTranscriptsNote": "Chrome and Edge send the audio to their speech service. Other browsers send no text.", // en
  "chats.linkPreviewsNote": "Parley’s server fetches each link once to make its card.", // en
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
  "notify.blocked": "Blokkert i nettleserens innstillinger for siden",
  "notify.closedUnsupported": "Denne nettleseren kan ikke vise varsler når Parley er lukket",
  "notify.messages": "Meldinger",
  "notify.messagesSub": "Nye meldinger i én-til-én-chatter",
  "notify.groups": "Grupper",
  "notify.groupsSub": "Nye meldinger i grupper og kunngjøringer",
  "notify.calls": "Samtaler",
  "notify.callsSub": "Innkommende tale- og videosamtaler",
  "notify.previews": "Vis forhåndsvisninger",
  "notify.previewsSub": "Show the text of new messages in the alert", // en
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
  "tone.pop": "Pop",
  "tone.popHint": "En rask stigende lyd",
  "tone.chime": "Klokkespill",
  "tone.chimeHint": "Tre stigende toner",
  "tone.drop": "Dråpe",
  "tone.dropHint": "En fallende vanndråpe",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Lagret for kontoen din",
  "storage.chats": "Chatter",
  "storage.texts": "Tekstmeldinger",
  "storage.media": "Bilder, talemeldinger og klistremerker",
  "storage.documents": "Dokumenter",
  "storage.none": "Ingen",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Statuser",
  "storage.statusesValue": "{mine} dine · {others} fra andre",
  "storage.calls": "Oppføringer i samtaleloggen",
  "storage.note": "Chats live on Parley’s server, so every device you sign in to shows them.", // en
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
  "help.shortcutsSub": "Søk, ny chat, arkiv, sending",
  "help.questions": "Vanlige spørsmål",
  "help.q1": "Hvordan finner jeg noen?",
  "help.a1": "Trykk på skrive-knappen i Chatter, og søk etter navn, brukernavn eller telefonnummer. Noen vises bare hvis de har en Parley-konto.",
  "help.q2": "Hvordan starter jeg en gruppe?",
  "help.a2": "Trykk på skrive-knappen, velg Ny gruppe, velg personer, og gi den så et navn.",
  "help.q3": "Hva er fellesskap?",
  "help.a3": "Et fellesskap har en kanal for kunngjøringer som bare administratorene legger ut innlegg i, og alle grupper medlemmene starter. Bli med i ett fra Fellesskap.",
  "help.q4": "Hvordan fungerer planlagte samtaler?",
  "help.q5": "Hvordan fungerer gruppesamtaler?",
  "help.q6": "Hvordan skjuler jeg en chat?",
  "help.a6": "Åpne infoskjermen og slå på Chatlås. Den flyttes til Låste chatter øverst i Chatter, som åpnes med PIN-koden din.",
  "help.version": "Parley {version}",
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
  "privacy.seenNote": "My contacts are people you’ve chatted or called with.", // en
  "privacy.everyoneSub": "Alle på Parley",
  "privacy.contactsSub": "Personer du har chattet eller ringt med",
  "privacy.hiddenSub": "Skjult for alle",
  "privacy.noAddSub": "Ingen kan legge deg til",
  "privacy.photoNote": "Personer som ikke kan se bildet ditt, ser initialene dine.",
  "privacy.blockedTitle": "Blokkerte",
  "privacy.blockedNote": "Blocked people can’t message, call or see your profile.", // en
  "privacy.howToBlock": "For å blokkere noen, åpne infoen til chatten deres.",
  "privacy.unblock": "Fjern blokkering",
  "privacy.unblockName": "Fjern blokkering av {name}",
  "notify.style": "Varselstil",
  "notify.reactions": "Reaksjoner",
  "notify.reactionsSub": "Når noen reagerer på meldingen din",
  "chats.callLog": "Samtalehistorikk",
  "chats.callLogNote": "Older calls are deleted automatically.", // en
  "chats.callLogOff": "Samtalehistorikken beholdes til den slettes",
  "chats.callLogOn": "Samtaleloggene slettes etter {length}",
  "chats.fullQuality": "Send bilder i full kvalitet",
  "chats.fullQualitySub": "Bilder beholder størrelsen og detaljene sine",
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
  "clockOff": "Klokken på enheten din er {minutes} minutter feil, så tidspunktene på meldingene du sender kan være feil. Slå på automatisk dato og klokkeslett i innstillingene på enheten.",
  "home.invite": "Inviter en venn",
  "home.inviteSub": "Send noen lenken til Parley",
  "home.inviteText": "Bli med meg på Parley",
  "help.feedbackSub": "Fortell teamet hva som fungerer, og hva som ikke gjør det",
  "help.privacy": "Personvernerklæring",
  "help.privacySub": "Slik håndterer Parley dataene dine",
  "storage.sent": "Sendt",
  "storage.received": "Mottatt",
  "storage.mediaSent": "Sendte bilder, videoer, talemeldinger og filer",
  "storage.mediaReceived": "Mottatte bilder, videoer, talemeldinger og filer",
  "storage.lessData": "Bruk mindre data til samtaler",
  "storage.lessDataOn": "Lavere kvalitet, mindre data",
  "storage.lessDataOff": "Full kvalitet",
  "storage.lessDataNote": "Lowers call quality so calls use less mobile data.", // en
  "storage.usage": "Nettverksbruk",
  "storage.usageNote": "Counted since {date}. Calls aren’t included.", // en
  "storage.resetUsage": "Reset statistics", // en
  "privacy.protectIp": "Beskytt IP-adressen i samtaler",
  "privacy.protectIpSub": "Calls go through Parley’s relay, so your IP address stays hidden.", // en
  "privacy.cameraEffects": "Tillat kameraeffekter",
  "privacy.cameraEffectsSub": "Filters and backgrounds in video calls.", // en
  "privacy.callFiltering": "Samtaler fra ukjente personer",
  "privacy.callFilteringNote": "Calls from your contacts always ring.", // en
  "privacy.filterNever": "Ring som vanlig",
  "privacy.filterNeverSub": "Alle som kan ringe deg, kommer gjennom.",
  "privacy.filterAsk": "Spør hvorfor de ringer",
  "privacy.filterAskSub": "They say who they are and why they’re calling before it rings.", // en
  "help.setupSub": "Navnet og bildet ditt, chatter du vil ta med, og varsler",
  "help.a4": "Åpne Samtaler og trykk på Planlegg, eller trykk på Planlegg i infoen til noen. Velg hvem, en dag og et klokkeslett. Parley minner deg på det fem minutter før, og samtalen starter fra kortet under Kommende.",
  "help.a5": "Trykk på ringeknappen i en gruppe. En stemme- eller videosamtale ringer alle i gruppen som er ledige; en talechat ringer ingen, og andre blir med når de vil. Alle i gruppen kan bli med i en pågående samtale fra banneret øverst i chatten. Opptil 16 personer.",
  "locked.note": "Chatlås holder chatter skjult på skjermene dine, og varslene deres viser ingen navn eller tekst. Låste chatter er ende-til-ende-kryptert som alle andre chatter; PIN-koden skjuler dem bare på denne enheten.",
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
  "data.preparing": "Forbereder nedlastingen din",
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
