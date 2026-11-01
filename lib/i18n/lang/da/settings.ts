import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const da: Translation<typeof en> = {
  "appLock.biometric": "Lås op med fingeraftryk eller ansigt",
  "appLock.useBiometric": "Brug fingeraftryk eller ansigt",
  "appLock.biometricReason": "Lås Parley op",
  "import.media.clear": "Ryd medier",
  "import.media.clearTitle": "Ryd medier fra alle dine enheder?",
  "import.media.clearText": "Billederne, videoerne og filerne i denne chat fjernes fra alle dine enheder. Beskederne bliver.",
  "import.media.clearConfirm": "Ryd medier",
  "import.media.cleared": "Medier ryddet",
  "import.contacts.title": "Kontakter fra en fil",
  "import.contacts.text": "Brug en kontaktfil (.vcf) fra din telefon, iCloud eller Google Contacts.",
  "import.contacts.choose": "Vælg en kontaktfil",
  "import.contacts.count_one": "{count} kontakt med et nummer",
  "import.contacts.count_other": "{count} kontakter med et nummer",
  "import.contacts.find": "Find på Parley",
  "import.contacts.error": "Denne fil har ingen kontakter med et nummer.",
  "import.row.title": "Importér chats",
  "import.row.sub": "Hent chats fra WhatsApp eller Telegram",
  "import.title": "Importerede chats",
  "import.empty.title": "Ingen importerede chats",
  "import.empty.text": "Chats, du importerer, er end-to-end-krypterede. De vises på alle dine enheder, og Parley kan ikke læse dem.",
  "import.count_one": "{count} besked",
  "import.count_other": "{count} beskeder",
  "import.files_one": "{count} fil",
  "import.files_other": "{count} filer",
  "import.choose": "Vælg en fil",
  "import.another": "Vælg en anden fil",
  "import.reading": "Læser filen…",
  "import.review.title": "Vælg hvad der skal importeres",
  "import.review.text": "Markér de chats du vil importere. Vælg derefter dit navn i hver af dem.",
  "import.review.me": "Hvilket navn er dit?",
  "import.review.notSure": "Usikker",
  "import.review.import_one": "Importer {count} chat",
  "import.review.import_other": "Importer {count} chats",
  "import.review.none": "Vælg en chat",
  "import.saving": "Importerer… {done} af {total}",
  "import.done.title": "Chats importeret",
  "import.done.text": "De er her nu, og de når dine andre enheder, når de synkroniseres.",
  "import.missing_one": "{count} fil var ikke i eksporten, så den kan ikke vises.",
  "import.missing_other": "{count} filer var ikke i eksporten, så de kan ikke vises.",
  "import.error.notExport": "Dette er ikke en eksport fra WhatsApp eller Telegram.",
  "import.error.read": "Parley kunne ikke læse filen.",
  "import.viewer.note": "End-to-end-krypteret. Parley kan ikke læse disse chats, og de vises på alle dine enheder.",
  "import.syncing": "Sender til dine andre enheder…",
  "import.media.missing": "Ikke i eksporten",
  "import.media.open": "Åbn",
  "import.remove": "Fjern chat",
  "import.remove.title": "Fjern denne chat?",
  "import.remove.text": "Den fjernes fra denne enhed og fra dine andre enheder. Din eksportfil ændres ikke.",
  "import.remove.confirm": "Fjern",
  "import.how.title": "Sådan eksporterer du",
  "import.how.whatsapp": "Åbn chatten i WhatsApp og vælg Eksportér chat. Vælg Inkludér medier for at hente billeder og stemmebeskeder med, og gem derefter filen.",
  "import.how.telegram": "Vælg i Telegram Desktop Eksportér chathistorik og vælg JSON. Vælg derefter filen her.",
  "chats.showUpdates": "Vis opdateringer",
  "chats.showUpdatesOn": "Opdateringer vises på din chatliste",
  "chats.showUpdatesOff": "Opdateringer er skjult fra din chatliste",
  "notify.testAlert": "Send en testnotifikation",
  "notify.testAlertSub": "Sender én til hver af dine enheder",
  "notify.testAlertOff": "Slå notifikationer til ovenfor først",
  "notify.testAlertSend": "Send",
  "notify.testSent": "Testnotifikation sendt. Den skulle komme frem i løbet af få sekunder.",
  "notify.testNone": "Der er endnu ingen enhed, der er sat op til notifikationer.",
  "notify.testBody": "Notifikationer virker på denne enhed.",
  "privacy.messagesQuestion": "Hvem kan skrive til dig",
  "privacy.messagesNote": "Someone who can’t message you is told when they try to start a chat.", // en
  "privacy.noMessagesSub": "Ingen kan starte en chat med dig",
  "backup.sub": "Gem dine beskeder i en fil, som kun din adgangssætning kan åbne",
  "backup.saveTitle": "Gem en backup",
  "backup.saveBody": "Parley skriver de beskeder, denne browser har læst, ind i én fil og krypterer den med din adgangssætning. Parley gemmer ikke filen. Hvis du mister adgangssætningen, kan backuppen ikke åbnes.",
  "backup.passphrase": "Adgangssætning",
  "backup.again": "Skriv den igen",
  "backup.save": "Gem backup",
  "backup.saving": "Laver backuppen…",
  "backup.saved_one": "Gemte en backup af {count} besked.",
  "backup.saved_other": "Gemte en backup af {count} beskeder.",
  "backup.restoreTitle": "Gendan en backup",
  "backup.restoreBody": "Vælg en backupfil, og indtast dens adgangssætning. Beskederne kommer tilbage på denne browser, og siden genindlæses.",
  "backup.file": "Backupfil",
  "backup.restore": "Gendan",
  "backup.restoring": "Gendanner…",
  "backup.restored_one": "Gendannede {count} besked. Genindlæser…",
  "backup.restored_other": "Gendannede {count} beskeder. Genindlæser…",
  back: "Tilbage til indstillinger",
  title: "Indstillinger",
  "section.account": "Konto",
  "section.privacy": "Privatliv",
  "section.devices": "Tilknyttede enheder",
  "section.chats": "Chats",
  "section.notifications": "Notifikationer",
  "section.appearance": "Appearance preferences", // en
  "section.accessibility": "Tilgængelighed",
  "section.storage": "Dine data",
  "section.help": "Hjælp og om",
  "section.notFound": "Ikke fundet",
  "section.missing": "Den indstillingsside findes ikke.",
  "appearance.theme": "Tema",
  "appearance.themeLight": "Lys",
  "appearance.themeDark": "Mørk",
  "appearance.languageHint": "Menuer og tekster skifter med det samme. Beskeder bliver på det sprog, de blev skrevet på.",
  "home.aboutEmpty": "Tilføj en linje om dig selv",
  "home.accountSub": "Foto, navn, brugernavn, telefon, adgangskode, dine data",
  "home.privacySub": "Sidst set, foto, om, grupper, status, læsekvitteringer, blokerede personer",
  "home.devicesSub": "Hvor du er logget ind, link en ny enhed",
  "home.chatsSub": "Nye chats, arkiv, medier, låste chats",
  "home.notificationsSub": "Beskeder, grupper, opkald, beskedtone",
  "home.accessibilitySub": "Bevægelse, tekststørrelse, kontrast",
  "home.helpSub": "Spørgsmål, tastaturgenveje, hvad Parley ikke kan endnu",
  "home.signOut": "Log ud",
  "home.signingOut": "Logger ud…",
  "home.signOutTitle": "Log ud af Parley?",
  "home.signOutBody": "Denne browser glemmer dine chats og nøgler. Du kan logge ind igen når som helst.",
  "home.signOutAction": "Log ud",
  "home.signedInAs": "Logget ind som {handle}",
  "account.photoUpdated": "Profilbillede opdateret",
  "account.photoRemoved": "Profilbillede fjernet",
  "account.name": "Navn",
  "account.about": "Om",
  "account.saveProfile": "Gem profil",
  "account.profileSaved": "Profil gemt",
  "account.saving": "Gemmer…",
  "profile.editName": "Redigér navn",
  "profile.editAbout": "Redigér om",
  "profile.addAbout": "Skriv en linje om dig selv",
  "profile.hint": "Tryk på dit navn, din linje eller dit banner for at ændre det.",
  "profile.bannerUpdated": "Banner opdateret",
  "profile.bannerRemoved": "Banner fjernet",
  "bump.open": "Bump for at dele",
  "bump.title": "Bump for at dele",
  "bump.listenTitle": "Stød telefonerne sammen",
  "bump.timeout": "Ingen telefon kom tæt nok på",
  "bump.again": "Prøv igen",
  "bump.noSound": "Denne browser kan ikke dele via lyd",
  "bump.micOff": "Tillad mikrofonen, så Parley kan bruge bump",
  "bump.save": "Gem kontakt",
  "bump.notNow": "Ikke nu",
  "bump.saved": "Gemt i dine kontakter",
  "username.title": "Brugernavn",
  "username.changed": "Dit brugernavn er nu {handle}",
  "username.wait": "Du har for nylig ændret dit brugernavn. Du kan ændre det igen den {date}.",
  "username.invalid": "Brug 3 til 24 små bogstaver, tal, punktummer eller understregninger.",
  "username.rules": "3 til 24 små bogstaver, tal, punktummer eller understregninger. Du kan ændre det én gang hver 14. dag.",
  "username.change": "Skift brugernavn",
  "phone.title": "Telefonnummer",
  "phone.placeholder": "Valgfrit, f.eks. +61 400 000 000",
  "phone.hint": "Folk kan finde dig via dit nummer, når de søger på Parley. Dit nummer vises aldrig for nogen i søgeresultaterne.",
  "phone.save": "Gem nummer",
  "phone.saved": "Telefonnummer gemt",
  "phone.removed": "Telefonnummer fjernet",
  "password.title": "Adgangskode",
  "password.mismatch": "De nye adgangskoder er ikke ens.",
  "password.changed": "Adgangskoden er ændret. Andre enheder er blevet logget ud.",
  "password.current": "Nuværende adgangskode",
  "password.newPlaceholder": "Ny adgangskode ({min} tegn eller flere)",
  "password.new": "Ny adgangskode",
  "password.againPlaceholder": "Skriv den nye adgangskode igen",
  "password.confirm": "Bekræft ny adgangskode",
  "password.changing": "Ændrer…",
  "password.change": "Skift adgangskode",
  "twoStep.title": "To-trinsbekræftelse",
  "passkeys.title": "Adgangsnøgler",
  "passkeys.intro": "Log ind med dit fingeraftryk, dit ansigt eller din skærmlås i stedet for din adgangskode.",
  "passkeys.none": "Ingen adgangsnøgler endnu.",
  "passkeys.addedOn": "Tilføjet {date}",
  "passkeys.lastUsed": "Sidst brugt {date}",
  "passkeys.neverUsed": "Ikke brugt endnu",
  "passkeys.namePlaceholder": "Navngiv denne adgangsnøgle",
  "passkeys.add": "Tilføj en adgangsnøgle",
  "passkeys.remove": "Fjern",
  "passkeys.removeTitle": "Fjern denne adgangsnøgle?",
  "passkeys.removeText": "Du kan ikke længere logge ind med den.",
  "passkeys.removed": "Adgangsnøgle fjernet",
  "passkeys.added": "Adgangsnøgle tilføjet",
  "passkeys.unsupported": "Denne browser kan ikke bruge adgangsnøgler.",
  "passkeys.defaultName": "Adgangsnøgle",
  "twoStep.turnedOn": "To-trinsbekræftelse er slået til",
  "twoStep.turnedOff": "To-trinsbekræftelse er slået fra",
  "twoStep.checking": "Tjekker…",
  "twoStep.onText": "Til. Login kræver en kode fra din godkendelsesapp.",
  "twoStep.yourPassword": "Din adgangskode",
  "twoStep.passwordLabel": "Adgangskode for at slå to-trinsbekræftelse fra",
  "twoStep.turnOff": "Slå fra",
  "twoStep.turnOffButton": "Slå to-trinsbekræftelse fra",
  "twoStep.setupText": "Add this key to an authenticator app, then enter the six-digit code it shows.", // en
  "twoStep.copyKey": "Kopiér opsætningsnøgle",
  "twoStep.keyCopied": "Opsætningsnøgle kopieret",
  "twoStep.codePlaceholder": "6-cifret kode",
  "twoStep.codeLabel": "Kode fra din app",
  "twoStep.turnOn": "Slå til",
  "twoStep.offText": "Fra. Tilføj et ekstra trin for at logge ind fra en ny enhed.",
  "twoStep.setUp": "Opsæt",
  "recovery.title": "Gendannelseskode",
  "recovery.created": "En ny gendannelseskode er oprettet. Den gamle virker ikke længere.",
  "recovery.text": "Brug denne kode sammen med dit brugernavn til at nulstille en glemt adgangskode. Hvis du opretter en ny kode, holder den gamle op med at virke.",
  "recovery.passwordLabel": "Adgangskode for at oprette en ny gendannelseskode",
  "recovery.createCode": "Opret ny kode",
  "recovery.createNew": "Opret en ny gendannelseskode",
  "recovery.sheetTitle": "Din nye gendannelseskode",
  "recovery.sheetText": "Skriv den ned, og gem den et sikkert sted. Den vises ikke igen.",
  "recovery.saved": "Jeg har gemt den",
  "data.download": "Hent mine data",
  "data.downloadSub": "En ZIP med dine chats, opkald, statusser, indstillinger og medier",
  "deleteAccount.row": "Slet konto",
  "deleteAccount.rowSub": "Fjerner din profil, de chats du har startet, og dine data",
  "deleteAccount.title": "Slet din konto?",
  "deleteAccount.body": "Det kan ikke fortrydes. Du forlader alle grupper, dine beskeder fjernes fra dine chats, og dine kontakter ser »Slettet konto« dér, hvor du var.",
  "deleteAccount.name": "Slettet konto",
  "deleteAccount.passwordLabel": "Adgangskode for at slette kontoen",
  "deleteAccount.keep": "Behold konto",
  "deleteAccount.deleting": "Sletter…",
  "visibility.everyone": "Alle",
  "visibility.contacts": "Mine kontakter",
  "visibility.nobody": "Ingen",
  "privacy.lastSeen": "Sidst set online",
  "privacy.lastSeenQuestion": "Hvem kan se, hvornår du sidst var online",
  "privacy.lastSeenNote": "Choosing Nobody also hides other people’s last-seen times from you.", // en
  "privacy.photo": "Profilbillede",
  "privacy.photoQuestion": "Hvem kan se dit profilbillede",
  "privacy.about": "Om",
  "privacy.aboutQuestion": "Hvem kan se din om-linje",
  "privacy.groups": "Grupper",
  "privacy.groupsQuestion": "Hvem kan tilføje dig til grupper",
  "privacy.groupsNote": "Anyone who can’t add you can send you a link to join instead.", // en
  "privacy.calls": "Opkald",
  "privacy.silenceCalls": "Gør ukendte opkaldere lydløse",
  "privacy.silenceCallsSub": "They don’t ring and show as missed calls.", // en
  "privacy.messages": "Beskeder",
  "privacy.readReceipts": "Læsekvitteringer",
  "privacy.readReceiptsSub": "Blå flueben, når du har læst en besked",
  "privacy.typing": "Skriveindikator",
  "privacy.typingSub": "Lad folk se, når du skriver",
  "privacy.blocked": "Blokerede ({count})",
  "privacy.noneBlocked": "Ingen er blokeret",
  "privacy.unknownPerson": "Ukendt person",
  "privacy.unblocked": "Blokering fjernet",
  "devices.title": "Brug Parley i en anden browser",
  "devices.text": "Vis en kode her, scan eller skriv den dér, og tillad den. Den nye browser skal ikke bruge en adgangskode.",
  "devices.signedIn": "Logget ind",
  "devices.thisDevice": "{device} · denne enhed",
  "devices.activeNow": "Aktiv nu · siden {since}",
  "devices.lastActive": "Sidst aktiv {when} · siden {since}",
  "devices.signOut": "Log {device} ud",
  "devices.signedOut": "Logget ud af den enhed",
  "devices.othersTitle": "Log andre enheder ud?",
  "devices.othersBody": "Alle andre steder end på denne enhed skal logge ind igen.",
  "devices.othersAction": "Log andre ud",
  "devices.othersDone": "Andre enheder er logget ud",
  "devices.signOutAll": "Log ud af alle andre enheder",
  "devices.label": "{browser} på {os}",
  "devices.browser": "Browser",
  "devices.unknownOs": "Ukendt enhed",
  "timer.off": "Fra",
  "timer.offSub": "Beskeder bliver, indtil nogen sletter dem",
  "timer.24h": "24 timer",
  "timer.24hSub": "Beskeder forsvinder efter en dag",
  "timer.7d": "7 dage",
  "timer.7dSub": "Beskeder forsvinder efter en uge",
  "timer.90d": "90 dage",
  "timer.90dSub": "Beskeder forsvinder efter tre måneder",
  "chats.display": "Visning",
  "chats.enterSends": "Enter sender",
  "chats.enterSendsSub": "På computer: Enter sender, Shift+Enter tilføjer en linje",
  "chats.listOpensOn": "Chatlisten åbnes på",
  "chats.newChats": "Nye chats",
  "chats.timer": "Standard for forsvindende beskeder",
  "chats.timerOffSub": "Fra. Nye chats beholder deres beskeder",
  "chats.timerOn": "Nye chats starter med {length}",
  "chats.timerOff": "Nye chats beholder deres beskeder",
  "chats.timerNote": "Each chat can change its own timer from its info screen.", // en
  "chats.archive": "Arkiv",
  "chats.keepArchived": "Behold chats i arkivet",
  "chats.keepArchivedOn": "Nye beskeder henter dem ikke ud af arkivet",
  "chats.keepArchivedOff": "Nye beskeder flytter dem tilbage",
  "chats.links": "Links",
  "chats.linkPreviews": "Linkforhåndsvisninger",
  "chats.linkPreviewsOn": "Kort for weblinks i chats",
  "chats.linkPreviewsOff": "Ingen kort, og intet hentes for links, du sender",
  "chats.voiceTranscripts": "Udskrifter af talebeskeder",
  "chats.voiceTranscriptsOn": "Talebeskeder får en skriftlig version, sendt sammen med dem.",
  "chats.voiceTranscriptsOff": "Talebeskeder sendes uden en skriftlig version.",
  "chats.voiceTranscriptsNote": "Chrome and Edge send the audio to their speech service. Other browsers send no text.", // en
  "chats.linkPreviewsNote": "Parley’s server fetches each link once to make its card.", // en
  "chats.history": "Historik",
  "chats.clearAll": "Ryd alle chats",
  "chats.clearAllSub": "Tømmer hver chat. Chatsene bliver på din liste.",
  "chats.clearAllTitle": "Ryd alle chats?",
  "chats.clearAllBody": "Hver besked fjernes fra dine chats. Grupper og kontakter bliver.",
  "chats.clearAllAction": "Ryd alle",
  "chats.cleared": "Alle chats er ryddet",
  "locked.count_one": "{count} chat, åbnet med din pinkode",
  "locked.count_other": "{count} chats, åbnet med din pinkode",
  "locked.none": "Ingen er låst lige nu",
  "locked.start": "Lås en chat fra dens infoskærm for at starte",
  "locked.show": "Vis i chatlisten",
  "locked.showOn": "En række øverst i Chats",
  "locked.showOff": "Åbn dem kun herfra",
  "locked.showLabel": "Vis låste chats i chatlisten",
  "locked.changePin": "Skift pinkode",
  "locked.changePinSub": "Pinkoden, der åbner alle låste chats",
  "locked.turnOff": "Slå chatlås fra",
  "locked.turnOffSub": "Låser alle chats op og glemmer pinkoden",
  "locked.currentPin": "Indtast din nuværende pinkode",
  "locked.currentPinHint": "Den du bruger til at åbne låste chats.",
  "locked.newPin": "Vælg en ny pinkode",
  "locked.newPinHint": "4 til 6 cifre.",
  "locked.newPinAgain": "Skriv den nye pinkode igen",
  "locked.pinChanged": "Pinkoden er ændret",
  "locked.turnOffHint": "Hver låst chat går tilbage til Chats, og pinkoden glemmes.",
  "locked.turnedOff": "Chatlås er slået fra. Låste chats er tilbage i Chats.",
  "notify.desktopOn": "Skrivebordsnotifikationer er slået til",
  "notify.stayOff": "Notifikationer er slået fra",
  "notify.pushOn": "Notifikationer er slået til for denne browser",
  "notify.pushOff": "Notifikationer er slået fra for denne browser",
  "notify.closedOn": "Til for denne browser, også når Parley er lukket",
  "notify.closedOff": "Få beskeder og opkald på denne browser, når Parley er lukket",
  "notify.blocked": "Blokeret i browserens indstillinger for webstedet",
  "notify.closedUnsupported": "Denne browser kan ikke vise notifikationer, mens Parley er lukket",
  "notify.messages": "Beskeder",
  "notify.messagesSub": "Nye beskeder i chats mellem to",
  "notify.groups": "Grupper",
  "notify.groupsSub": "Nye beskeder i grupper og meddelelseskanaler",
  "notify.calls": "Opkald",
  "notify.callsSub": "Indgående tale- og videoopkald",
  "notify.previews": "Vis forhåndsvisninger",
  "notify.previewsSub": "Show the text of new messages in the alert", // en
  "notify.sounds": "Lyde",
  "notify.soundsSub": "En lyd med hver notifikation",
  "notify.permGranted": "Til, mens Parley er åben i en anden fane",
  "notify.permUnsupported": "Ikke understøttet i denne browser",
  "notify.permDefault": "Tillad notifikationer, så de kan vises, når du er et andet sted",
  "notify.desktop": "Skrivebordsnotifikationer",
  "notify.allow": "Tillad",
  "notify.on": "Til",
  "notify.off": "Fra",
  "notify.closed": "Notifikationer, når Parley er lukket",
  "notify.sendFor": "Send mig notifikationer for",
  "notify.tone": "Beskedtone",
  "notify.play": "Afspil {tone}",
  "notify.toneOn": "Afspilles, når en besked kommer ind, mens Parley er åben, medmindre chatten er på skærmen eller slået fra.",
  "notify.toneOff": "Lyde er slået fra, så beskeder kommer lydløst. Slå Lyde til ovenfor for at høre denne tone.",
  "notify.footer": "Skrivebordsnotifikationer vises, mens Parley er åben i en baggrundsfane. Notifikationer, når Parley er lukket, sættes for hver browser. På iPhone og iPad skal du først føje Parley til din hjemmeskærm og derefter slå dem til der.",
  "tone.glass": "Glas",
  "tone.glassHint": "To klare tap",
  "tone.pop": "Pop",
  "tone.popHint": "Et hurtigt stigende plop",
  "tone.chime": "Klokkespil",
  "tone.chimeHint": "Tre stigende toner",
  "tone.drop": "Dråbe",
  "tone.dropHint": "En faldende vanddråbe",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Gemt for din konto",
  "storage.chats": "Chats",
  "storage.texts": "Tekstbeskeder",
  "storage.media": "Billeder, talebeskeder og klistermærker",
  "storage.documents": "Dokumenter",
  "storage.none": "Ingen",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Statusser",
  "storage.statusesValue": "{mine} dine · {others} fra andre",
  "storage.calls": "Poster i opkaldsloggen",
  "storage.note": "Chats live on Parley’s server, so every device you sign in to shows them.", // en
  "a11y.motion": "Bevægelse og kontrast",
  "a11y.reduceMotion": "Reducér bevægelse",
  "a11y.reduceMotionSub": "Slå de fleste animationer fra",
  "a11y.highContrast": "Høj kontrast",
  "a11y.highContrastSub": "Kraftigere kanter og tekst",
  "a11y.textSize": "Tekststørrelse",
  "a11y.sizeDefault": "Standard",
  "a11y.sizeLarger": "Større",
  "a11y.sizeLargest": "Størst",
  "a11y.textNote": "Teksten vokser i hele appen.",
  "help.shortcutsSub": "Søgning, ny chat, arkiv, afsendelse",
  "help.questions": "Almindelige spørgsmål",
  "help.q1": "Hvordan finder jeg nogen?",
  "help.a1": "Tryk på skriveknappen i Chats, og søg efter navn, brugernavn eller telefonnummer. Nogen dukker kun op, hvis de har en Parley-konto.",
  "help.q2": "Hvordan starter jeg en gruppe?",
  "help.a2": "Tryk på skriveknappen, vælg Ny gruppe, vælg personer, og giv den derefter et navn.",
  "help.q3": "Hvad er fællesskaber?",
  "help.a3": "Et fællesskab har en meddelelseskanal, som kun dets administratorer skriver i, og de grupper, dets medlemmer starter. Deltag i et fra Fællesskaber.",
  "help.q4": "Hvordan virker planlagte opkald?",
  "help.q5": "Hvordan virker gruppeopkald?",
  "help.q6": "Hvordan skjuler jeg en chat?",
  "help.a6": "Åbn dens infoskærm, og slå Chatlås til. Den flytter til Låste chats øverst i Chats, som åbnes med din pinkode.",
  "help.version": "Parley {version}",
  "home.pick": "Vælg et afsnit for at se og ændre dets indstillinger.",
  "chats.theme": "Chattema",
  "wallpaper.plain": "Enkel",
  "wallpaper.photo": "Dit billede",
  "wallpaper.upload": "Upload billede",
  "wallpaper.change": "Skift billede",
  "wallpaper.uploading": "Uploader billede…",
  "wallpaper.photoSet": "Billede valgt som chattema",
  "wallpaper.photoRemoved": "Billede fjernet",
  "wallpaper.remove": "Fjern billede",
  "privacy.seen": "Hvad andre ser",
  "privacy.seenNote": "My contacts are people you’ve chatted or called with.", // en
  "privacy.everyoneSub": "Alle på Parley",
  "privacy.contactsSub": "Personer, du har chattet eller ringet med",
  "privacy.hiddenSub": "Skjult for alle",
  "privacy.noAddSub": "Ingen kan tilføje dig",
  "privacy.photoNote": "Personer, der ikke kan se dit billede, ser dine initialer.",
  "privacy.blockedTitle": "Blokeret",
  "privacy.blockedNote": "Blocked people can’t message, call or see your profile.", // en
  "privacy.howToBlock": "For at blokere nogen skal du åbne deres chatinfo.",
  "privacy.unblock": "Fjern blokering",
  "privacy.unblockName": "Fjern blokering af {name}",
  "notify.style": "Notifikationsstil",
  "notify.reactions": "Reaktioner",
  "notify.reactionsSub": "Når nogen reagerer på din besked",
  "chats.callLog": "Opkaldshistorik",
  "chats.callLogNote": "Older calls are deleted automatically.", // en
  "chats.callLogOff": "Opkaldshistorik gemmes, indtil den slettes",
  "chats.callLogOn": "Opkaldslogs slettes efter {length}",
  "chats.fullQuality": "Send billeder i fuld kvalitet",
  "chats.fullQualitySub": "Billeder beholder deres størrelse og detaljer",
  "appLock.title": "App-lås",
  "appLock.note": "Beder om en pinkode for at åbne Parley på denne enhed. Det er ikke din telefons lås. Den gemmes kun på denne enhed og låser skærmen; chats bliver, som de er.",
  "appLock.onSub": "Til. Parley beder om sin pinkode, efter at du har været væk",
  "appLock.offSub": "Fra. Parley åbnes uden pinkode",
  "appLock.setTitle": "Slå app-lås til",
  "appLock.turnOn": "Slå til",
  "appLock.on": "App-lås er slået til",
  "appLock.off": "App-lås er slået fra",
  "appLock.change": "Skift pinkode",
  "appLock.changeSub": "Vælg en ny pinkode til app-lås",
  "appLock.changed": "Pinkoden til app-lås er ændret",
  "appLock.turnOff": "Slå app-lås fra",
  "appLock.offHint": "Indtast pinkoden til app-lås for at slå den fra",
  "appLock.after": "Lås efter",
  "appLock.now": "Med det samme",
  "appLock.oneMinute": "1 minut væk",
  "appLock.fiveMinutes": "5 minutter væk",
  "appLock.newPin": "Ny pinkode",
  "appLock.newPinHint": "4 til 6 cifre",
  "appLock.again": "Indtast den igen",
  "appLock.currentPin": "Nuværende pinkode",
  "appLock.currentPinHint": "Den pinkode, du bruger nu",
  "appLock.enter": "Indtast din pinkode",
  "appLock.lockedHint": "4 til 6 cifre",
  "appLock.lockedTitle": "Parley er låst",
  "appLock.lockedSub": "Indtast din pinkode til app-lås for at åbne den",
  "appLock.unlock": "Lås op",
  "clockOff": "Din enheds ur er {minutes} minutter forkert, så tidspunkterne på de beskeder, du sender, kan være forkerte. Slå automatisk dato og klokkeslæt til i enhedens indstillinger.",
  "home.invite": "Inviter en ven",
  "home.inviteSub": "Send nogen linket til Parley",
  "home.inviteText": "Kom og chat med mig på Parley",
  "help.feedbackSub": "Fortæl holdet, hvad der virker, og hvad der ikke gør",
  "help.privacy": "Privatlivspolitik",
  "help.privacySub": "Sådan håndterer Parley dine data",
  "storage.sent": "Sendt",
  "storage.received": "Modtaget",
  "storage.mediaSent": "Sendte billeder, videoer, stemmebeskeder og filer",
  "storage.mediaReceived": "Modtagne billeder, videoer, stemmebeskeder og filer",
  "storage.lessData": "Brug mindre data til opkald",
  "storage.lessDataOn": "Lavere kvalitet, mindre data",
  "storage.lessDataOff": "Fuld kvalitet",
  "storage.lessDataNote": "Lowers call quality so calls use less mobile data.", // en
  "storage.usage": "Netværksforbrug",
  "storage.usageNote": "Counted since {date}. Calls aren’t included.", // en
  "storage.resetUsage": "Reset statistics", // en
  "privacy.protectIp": "Beskyt IP-adresse i opkald",
  "privacy.protectIpSub": "Calls go through Parley’s relay, so your IP address stays hidden.", // en
  "privacy.cameraEffects": "Tillad kameraeffekter",
  "privacy.cameraEffectsSub": "Filters and backgrounds in video calls.", // en
  "privacy.callFiltering": "Opkald fra ukendte personer",
  "privacy.callFilteringNote": "Calls from your contacts always ring.", // en
  "privacy.filterNever": "Ring som normalt",
  "privacy.filterNeverSub": "Alle, der kan ringe til dig, kommer igennem.",
  "privacy.filterAsk": "Spørg, hvorfor de ringer",
  "privacy.filterAskSub": "They say who they are and why they’re calling before it rings.", // en
  "help.setupSub": "Dit navn og billede, chats, der skal importeres, og notifikationer",
  "help.a4": "Åbn Opkald, og tryk på Planlæg, eller tryk på Planlæg i en persons info. Vælg hvem, en dag og et tidspunkt. Parley minder dig om det fem minutter før, og opkaldet starter fra dets kort under Kommende.",
  "help.a5": "Tryk på opkaldsknappen i en gruppe. Et tale- eller videoopkald ringer til alle i gruppen, der har tid; en talechat ringer ikke til nogen, og andre deltager, når de har lyst. Alle i gruppen kan deltage i et igangværende opkald fra banneret øverst i chatten. Op til 16 personer.",
  "locked.note": "Chatlås holder chats ude af syne på dine skærme, og deres notifikationer viser ingen navne eller tekst. Låste chats er end-to-end-krypterede ligesom alle andre chats; pinkoden skjuler dem kun på denne enhed.",
  "qr.open": "QR-kode",
  "qr.title": "QR-kode",
  "qr.mine": "Min kode",
  "qr.scan": "Scan kode",
  "qr.contact": "Parley-kontakt",
  "qr.codeLabel": "QR-kode til at skrive til {name} på Parley",
  "qr.private": "Din QR-kode er privat. Alle, du deler den med, kan scanne den for at skrive til dig, også selvom kun dine kontakter ellers kan skrive til dig.",
  "qr.copyLink": "Kopiér link",
  "qr.copied": "Link kopieret",
  "qr.shareText": "Skriv til {name} på Parley",
  "qr.reset": "Nulstil QR-kode",
  "qr.resetTitle": "Vil du nulstille din QR-kode?",
  "qr.resetBody": "Din nuværende QR-kode og dit link holder op med at virke. Alle, der har dem, skal bruge din nye kode.",
  "qr.resetAction": "Nulstil",
  "qr.resetDone": "QR-kode nulstillet",
  "qr.pointCamera": "Ret kameraet mod en Parley-QR-kode",
  "qr.scanHint": "Scan en persons Parley-QR-kode for at se, hvem det er, og skrive til dem.",
  "qr.fromPhoto": "Scan fra et billede",
  "qr.scanAgain": "Scan igen",
  "qr.reading": "Læser billedet…",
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
  "data.preparing": "Forbereder din download",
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
