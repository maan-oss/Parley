import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const da: Translation<typeof en> = {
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
  "privacy.messagesQuestion": "Hvem kan skrive til dig",
  "privacy.messagesNote": "Den, der ikke kan skrive til dig, får besked, når vedkommende forsøger at starte en chat.",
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
  "section.chatBackup": "Chatbackup",
  "chatBackup.row": "Chatbackup",
  "chatBackup.rowOff": "Fra",
  "chatBackup.rowLast": "Seneste backup: {when}",
  "chatBackup.rowNone": "Til, den første backup er ikke færdig endnu",
  "chatBackup.offTitle": "Tag backup af dine chats",
  "chatBackup.offBody": "Få dine beskeder tilbage, hvis du mister eller skifter telefon, uden at du har brug for en anden enhed. Kun din gendannelsesnøgle eller adgangsnøgle kan åbne backuppen. Det kan Parley ikke.",
  "chatBackup.turnOn": "Slå backup til",
  "chatBackup.onTitle": "Der er taget backup af dine chats",
  "chatBackup.noneYetTitle": "Backup er slået til",
  "chatBackup.noneYet": "Den første backup er ikke færdig endnu.",
  "chatBackup.lastBackup": "Seneste backup",
  "chatBackup.size": "Størrelse",
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Lavet på denne enhed",
  "chatBackup.madeOn": "Lavet på {device}",
  "chatBackup.otherDevice": "{device} laver dine backups. Tag backup nu for i stedet at lave dem på denne enhed.",
  "chatBackup.deviceGone": "Den enhed, der lavede dine backups, er logget ud. Tag backup nu for at fortsætte fra denne enhed.",
  "chatBackup.olderOnServer": "Parleys server viser en ældre backup end den seneste, denne enhed har lavet, så der skal laves en ny nu.",
  "chatBackup.backUpNow": "Tag backup nu",
  "chatBackup.preparing": "Krypterer dine beskeder…",
  "chatBackup.backingUp": "Tager backup… {percent}",
  "chatBackup.sent": "{size} sendt, end-to-end-krypteret",
  "chatBackup.finishing": "Afslutter…",
  "chatBackup.doneToast": "Der er taget backup af dine chats.",
  "chatBackup.settings": "Backup",
  "chatBackup.frequency": "Tag automatisk backup",
  "chatBackup.daily": "Dagligt",
  "chatBackup.dailySub": "Én gang om dagen, mens Parley er åben",
  "chatBackup.weekly": "Ugentligt",
  "chatBackup.weeklySub": "Én gang om ugen, mens Parley er åben",
  "chatBackup.monthly": "Månedligt",
  "chatBackup.monthlySub": "Én gang om måneden, mens Parley er åben",
  "chatBackup.off": "Fra",
  "chatBackup.offSub": "Kun når du trykker på Tag backup nu",
  "chatBackup.videos": "Medtag videoer",
  "chatBackup.videosOn": "Videoer kan afspilles på en ny telefon",
  "chatBackup.videosOff": "Videoer forbliver låst på en ny telefon",
  "chatBackup.wifi": "Tag kun backup via wifi",
  "chatBackup.wifiOn": "Automatiske backups venter på wifi",
  "chatBackup.wifiOff": "Automatiske backups bruger også mobildata",
  "chatBackup.settingsNote": "En backup indeholder teksten i dine beskeder og nøglerne til dine fotos, videoer og dokumenter. Selve filerne forbliver krypteret på Parleys server, så en backup forbliver lille.",
  "chatBackup.protection": "End-to-end-kryptering",
  "chatBackup.byKey": "Beskyttet med en gendannelsesnøgle",
  "chatBackup.byKeySub": "Din nøgle på 64 cifre åbner den",
  "chatBackup.byPasskey": "Beskyttet med en adgangsnøgle",
  "chatBackup.byPasskeySub": "Dit fingeraftryk, dit ansigt eller din skærmlås åbner den",
  "chatBackup.protectionNote": "Parley kan ikke åbne din backup eller nulstille dens nøgle. Uden din nøgle eller adgangsnøgle kan backuppen ikke gendannes.",
  "chatBackup.changeTitle": "Skift beskyttelse",
  "chatBackup.changeKey": "Skift gendannelsesnøgle",
  "chatBackup.changeKeySub": "Få en ny nøgle. Den gamle holder op med at virke.",
  "chatBackup.usePasskey": "Brug i stedet en adgangsnøgle",
  "chatBackup.usePasskeySub": "Lås op med dit fingeraftryk, dit ansigt eller din skærmlås",
  "chatBackup.useKey": "Brug i stedet en gendannelsesnøgle",
  "chatBackup.useKeySub": "En nøgle på 64 cifre, der virker på alle telefoner",
  "chatBackup.changeNote": "Din backup krypteres straks igen. Den gamle beskyttelse holder op med at virke, når det er gjort.",
  "chatBackup.restoreRow": "Gendan fra backup",
  "chatBackup.restoreRowSub": "Hent beskeder fra din backup tilbage på denne enhed",
  "chatBackup.fileGroup": "Backupfil",
  "chatBackup.fileRow": "Backupfil",
  "chatBackup.turnOff": "Slå backup fra",
  "chatBackup.turnOffSub": "Sletter din backup fra Parleys server",
  "chatBackup.turnOffTitle": "Slå chatbackup fra?",
  "chatBackup.turnOffBody": "Din backup slettes nu fra Parleys server. Beskederne på dine enheder bliver.",
  "chatBackup.turnOffAction": "Slå fra",
  "chatBackup.turnedOff": "Chatbackup er slået fra. Din backup er slettet.",
  "chatBackup.protectTitle": "Beskyt din backup",
  "chatBackup.protectBody": "Vælg, hvad der åbner din backup. Parley kan ikke åbne den og kan ikke nulstille den for dig.",
  "chatBackup.passkeyOption": "Adgangsnøgle",
  "chatBackup.passkeyOptionSub": "Dit fingeraftryk, dit ansigt eller din skærmlås. Bedst, når dine adgangsnøgler følger med dig til en ny telefon.",
  "chatBackup.passkeyNo": "Denne browser kan ikke låse en backup med en adgangsnøgle.",
  "chatBackup.keyOption": "Gendannelsesnøgle på 64 cifre",
  "chatBackup.keyOptionSub": "Skriv den ned, eller gem den i en adgangskodeadministrator. Virker på alle telefoner.",
  "chatBackup.recommended": "Anbefalet",
  "chatBackup.continue": "Fortsæt",
  "chatBackup.keyTitle": "Din gendannelsesnøgle",
  "chatBackup.keyBody": "Skriv den ned, eller gem den et sikkert sted, væk fra denne telefon. Du skal bruge den for at gendanne dine chats, og Parley kan ikke vise den igen.",
  "chatBackup.keyAria": "Gendannelsesnøgle, 16 grupper af 4 cifre",
  "chatBackup.copy": "Kopiér",
  "chatBackup.copied": "Nøgle kopieret. Indsæt den et sikkert sted.",
  "chatBackup.download": "Gem som fil",
  "chatBackup.saved": "Jeg har gemt den",
  "chatBackup.group": "Gruppe {n}",
  "chatBackup.groupDigits": "Gruppe {n}: {digits}",
  "chatBackup.confirmTitle": "Bekræft din nøgle",
  "chatBackup.confirmBody": "Skriv gruppe {a} og {b} af din gendannelsesnøgle, så du ved, at du har den.",
  "chatBackup.confirmWrong": "Det passer ikke med din nøgle. Tjek de to grupper, og prøv igen.",
  "chatBackup.showAgain": "Vis nøgle",
  "chatBackup.confirm": "Slå backup til",
  "chatBackup.confirmChange": "Brug den nye nøgle",
  "chatBackup.passkeyWaiting": "Brug din adgangsnøgle til at låse backuppen…",
  "chatBackup.passkeyName": "Chatbackup",
  "chatBackup.keyFileTitle": "Parley-chatbackup: gendannelsesnøgle til @{handle}",
  "chatBackup.keyFileNote": "Opbevar dette et sikkert sted, væk fra din telefon. Den åbner din chatbackup, og Parley kan ikke nulstille den.",
  "chatBackup.restoreTitle": "Gendan dine chats",
  "chatBackup.restoreFrom": "Backup fra {when}",
  "chatBackup.restoreSize": "{size}, lavet på {device}",
  "chatBackup.restoreBody": "Indtast den gendannelsesnøgle, du gemte, da du slog backup til.",
  "chatBackup.restorePasskeyBody": "Denne backup er låst med en adgangsnøgle. Brug den til at gendanne dine chats.",
  "chatBackup.keyLabel": "Gendannelsesnøgle",
  "chatBackup.keyPlaceholder": "64 cifre",
  "chatBackup.keyCount": "{count} af 64 cifre",
  "chatBackup.restore": "Gendan",
  "chatBackup.restorePasskey": "Gendan med adgangsnøgle",
  "chatBackup.notNow": "Ikke nu",
  "chatBackup.checking": "Tjekker din nøgle…",
  "chatBackup.downloading": "{got} af {total}",
  "chatBackup.restoring": "Gendanner… {percent}",
  "chatBackup.restoredTitle": "Chats gendannet",
  "chatBackup.restored_one": "{count} besked kom tilbage fra din backup.",
  "chatBackup.restored_other": "{count} beskeder kom tilbage fra din backup.",
  "chatBackup.restoredNone": "Alt i din backup var allerede på denne enhed.",
  "chatBackup.restoredNote": "En besked, der kom efter {when}, viser „Venter på denne besked“, indtil du trykker på Spørg igen, så afsenderens telefon sender den igen.",
  "chatBackup.close": "Færdig",
  "chatBackup.unlockTitle": "Tag backup fra denne enhed",
  "chatBackup.unlockBody": "Indtast din gendannelsesnøgle én gang, så denne enhed kan lave dine backups.",
  "chatBackup.unlockPasskeyBody": "Brug din adgangsnøgle én gang, så denne enhed kan lave dine backups.",
  "chatBackup.unlock": "Fortsæt",
  "chatBackup.unlockPasskey": "Brug adgangsnøgle",
  "chatBackup.offerOther": "Du kan også godkende denne enhed på en telefon eller computer, hvor du er logget ind.",
  "back": "Tilbage til indstillinger",
  "title": "Indstillinger",
  "section.account": "Konto",
  "section.privacy": "Privatliv",
  "section.devices": "Tilknyttede enheder",
  "section.chats": "Chats", // en
  "section.notifications": "Notifikationer",
  "section.appearance": "Appearance preferences",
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
  "twoStep.setupText": "Føj denne nøgle til en autentificeringsapp, og indtast derefter den sekscifrede kode, den viser.",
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
  "privacy.lastSeenNote": "Hvis du vælger Ingen, skjules andres sidst set-tidspunkter også for dig.",
  "privacy.photo": "Profilbillede",
  "privacy.photoQuestion": "Hvem kan se dit profilbillede",
  "privacy.about": "Om",
  "privacy.aboutQuestion": "Hvem kan se din om-linje",
  "privacy.groups": "Grupper",
  "privacy.groupsQuestion": "Hvem kan tilføje dig til grupper",
  "privacy.groupsNote": "Alle, der ikke kan tilføje dig, kan i stedet sende dig et link, så du kan deltage.",
  "privacy.calls": "Opkald",
  "privacy.callFiltering": "Opkald fra ukendte personer",
  "privacy.callFilteringNote": "Opkald fra dine kontakter ringer altid.",
  "privacy.filterNever": "Ring som normalt",
  "privacy.filterNeverSub": "Alle, der kan ringe til dig, kommer igennem.",
  "privacy.filterAsk": "Spørg, hvorfor de ringer",
  "privacy.filterAskSub": "De siger, hvem de er, og hvorfor de ringer, før det ringer.",
  "privacy.silenceCalls": "Gør ukendte opkaldere lydløse",
  "privacy.silenceCallsSub": "De ringer ikke og vises som ubesvarede opkald.",
  "privacy.protectIp": "Beskyt IP-adresse i opkald",
  "privacy.protectIpSub": "Opkald går via Parleys relay, så din IP-adresse forbliver skjult.",
  "privacy.cameraEffects": "Tillad kameraeffekter",
  "privacy.cameraEffectsSub": "Filtre og baggrunde i videoopkald.",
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
  "devices.browser": "Browser", // en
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
  "chats.timerNote": "Hver chat kan ændre sin egen timer fra sin infoskærm.",
  "chats.archive": "Arkiv",
  "chats.keepArchived": "Behold chats i arkivet",
  "chats.keepArchivedOn": "Nye beskeder henter dem ikke ud af arkivet",
  "chats.keepArchivedOff": "Nye beskeder flytter dem tilbage",
  "chats.showUpdates": "Vis opdateringer",
  "chats.showUpdatesOn": "Opdateringer vises på din chatliste",
  "chats.showUpdatesOff": "Opdateringer er skjult fra din chatliste",
  "chats.links": "Links", // en
  "chats.linkPreviews": "Linkforhåndsvisninger",
  "chats.linkPreviewsOn": "Kort for weblinks i chats",
  "chats.linkPreviewsOff": "Ingen kort, og intet hentes for links, du sender",
  "chats.voiceTranscripts": "Udskrifter af talebeskeder",
  "chats.voiceTranscriptsOn": "Talebeskeder får en skriftlig version, sendt sammen med dem.",
  "chats.voiceTranscriptsOff": "Talebeskeder sendes uden en skriftlig version.",
  "chats.voiceTranscriptsNote": "Chrome og Edge sender lyden til deres taletjeneste. Andre browsere sender ingen tekst.",
  "chats.linkPreviewsNote": "Parleys server henter hvert link én gang for at lave kortet.",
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
  "locked.note": "Chatlås holder chats ude af syne på dine skærme, og deres notifikationer viser ingen navne eller tekst. Låste chats er end-to-end-krypterede ligesom alle andre chats; pinkoden skjuler dem kun på denne enhed.",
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
  "notify.testAlert": "Send en testnotifikation",
  "notify.testAlertSub": "Sender én til hver af dine enheder",
  "notify.testAlertOff": "Slå notifikationer til ovenfor først",
  "notify.testAlertSend": "Send", // en
  "notify.testSent": "Testnotifikation sendt. Den skulle komme frem i løbet af få sekunder.",
  "notify.testNone": "Der er endnu ingen enhed, der er sat op til notifikationer.",
  "notify.testBody": "Notifikationer virker på denne enhed.",
  "notify.blocked": "Blokeret i browserens indstillinger for webstedet",
  "notify.closedUnsupported": "Denne browser kan ikke vise notifikationer, mens Parley er lukket",
  "notify.messages": "Beskeder",
  "notify.messagesSub": "Nye beskeder i chats mellem to",
  "notify.groups": "Grupper",
  "notify.groupsSub": "Nye beskeder i grupper og meddelelseskanaler",
  "notify.calls": "Opkald",
  "notify.callsSub": "Indgående tale- og videoopkald",
  "clockOff": "Din enheds ur er {minutes} minutter forkert, så tidspunkterne på de beskeder, du sender, kan være forkerte. Slå automatisk dato og klokkeslæt til i enhedens indstillinger.",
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
  "appLock.biometric": "Lås op med fingeraftryk eller ansigt",
  "appLock.useBiometric": "Brug fingeraftryk eller ansigt",
  "appLock.biometricReason": "Lås Parley op",
  "import.media.clear": "Ryd medier",
  "import.media.clearTitle": "Ryd medier fra alle dine enheder?",
  "import.media.clearText": "Billederne, videoerne og filerne i denne chat fjernes fra alle dine enheder. Beskederne bliver.",
  "import.media.clearConfirm": "Ryd medier",
  "import.media.cleared": "Medier ryddet",
  "chats.callLog": "Opkaldshistorik",
  "chats.fullQuality": "Send billeder i fuld kvalitet",
  "chats.fullQualitySub": "Billeder beholder deres størrelse og detaljer",
  "chats.callLogOff": "Opkaldshistorik gemmes, indtil den slettes",
  "chats.callLogOn": "Opkaldslogs slettes efter {length}",
  "chats.callLogNote": "Ældre opkald slettes automatisk.",
  "notify.reactions": "Reaktioner",
  "notify.reactionsSub": "Når nogen reagerer på din besked",
  "notify.previews": "Vis forhåndsvisninger",
  "notify.previewsSub": "Vis teksten i nye beskeder i notifikationen",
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
  "tone.pop": "Pop", // en
  "tone.popHint": "Et hurtigt stigende plop",
  "tone.chime": "Klokkespil",
  "tone.chimeHint": "Tre stigende toner",
  "tone.drop": "Dråbe",
  "tone.dropHint": "En faldende vanddråbe",
  "tone.silent": "Lydløs",
  "tone.silentHint": "Ingen lyd",
  "storage.saved": "Gemt for din konto",
  "storage.chats": "Chats", // en
  "storage.texts": "Tekstbeskeder",
  "storage.media": "Billeder, talebeskeder og klistermærker",
  "storage.documents": "Dokumenter",
  "storage.none": "Ingen",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "Statusser",
  "storage.statusesValue": "{mine} dine · {others} fra andre",
  "storage.calls": "Poster i opkaldsloggen",
  "storage.note": "Chats ligger på Parleys server, så alle enheder, du logger ind på, viser dem.",
  "storage.sent": "Sendt",
  "storage.received": "Modtaget",
  "storage.mediaSent": "Sendte billeder, videoer, stemmebeskeder og filer",
  "storage.mediaReceived": "Modtagne billeder, videoer, stemmebeskeder og filer",
  "storage.lessData": "Brug mindre data til opkald",
  "storage.lessDataOn": "Lavere kvalitet, mindre data",
  "storage.lessDataOff": "Fuld kvalitet",
  "storage.lessDataNote": "Sænker opkaldskvaliteten, så opkald bruger mindre mobildata.",
  "storage.usage": "Netværksforbrug",
  "storage.usageNote": "Talt siden {date}. Opkald er ikke inkluderet.",
  "storage.resetUsage": "Nulstil statistik",
  "storage.power": "Strømbesparelse",
  "storage.powerOff": "Fra",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Automatisk",
  "storage.powerNote": "Stopper det meste bevægelse og billeder, så Parley bruger mindre batteri.",
  "storage.powerAutoNote": "Slår sig selv til, når batteriet er under {percent} og ikke oplader.",
  "storage.powerAutoNow": "Slået til nu: batteriet er på {percent}.",
  "storage.powerAutoUnknown": "Denne browser oplyser ikke, hvor opladet batteriet er, så Automatisk forbliver slået fra her.",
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
  "help.setupSub": "Dit navn og billede, chats, der skal importeres, og notifikationer",
  "help.shortcutsSub": "Søgning, ny chat, arkiv, afsendelse",
  "help.questions": "Almindelige spørgsmål",
  "help.q1": "Hvordan finder jeg nogen?",
  "help.a1": "Tryk på skriveknappen i Chats, og søg efter navn, brugernavn eller telefonnummer. Nogen dukker kun op, hvis de har en Parley-konto.",
  "help.q2": "Hvordan starter jeg en gruppe?",
  "help.a2": "Tryk på skriveknappen, vælg Ny gruppe, vælg personer, og giv den derefter et navn.",
  "help.q3": "Hvad er fællesskaber?",
  "help.a3": "Et fællesskab har en meddelelseskanal, som kun dets administratorer skriver i, og de grupper, dets medlemmer starter. Deltag i et fra Fællesskaber.",
  "help.q4": "Hvordan virker planlagte opkald?",
  "help.a4": "Åbn Opkald, og tryk på Planlæg, eller tryk på Planlæg i en persons info. Vælg hvem, en dag og et tidspunkt. Parley minder dig om det fem minutter før, og opkaldet starter fra dets kort under Kommende.",
  "help.q5": "Hvordan virker gruppeopkald?",
  "help.a5": "Tryk på opkaldsknappen i en gruppe. Et tale- eller videoopkald ringer til alle i gruppen, der har tid; en talechat ringer ikke til nogen, og andre deltager, når de har lyst. Alle i gruppen kan deltage i et igangværende opkald fra banneret øverst i chatten. Op til 64 personer.",
  "help.q6": "Hvordan skjuler jeg en chat?",
  "help.a6": "Åbn dens infoskærm, og slå Chatlås til. Den flytter til Låste chats øverst i Chats, som åbnes med din pinkode.",
  "help.version": "Parley {version}", // en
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
  "privacy.seenNote": "Mine kontakter er personer, du har chattet eller ringet med.",
  "privacy.everyoneSub": "Alle på Parley",
  "privacy.contactsSub": "Personer, du har chattet eller ringet med",
  "privacy.hiddenSub": "Skjult for alle",
  "privacy.noAddSub": "Ingen kan tilføje dig",
  "privacy.photoNote": "Personer, der ikke kan se dit billede, ser dine initialer.",
  "privacy.blockedTitle": "Blokeret",
  "privacy.blockedNote": "Blokerede personer kan ikke skrive til dig, ringe til dig eller se din profil.",
  "privacy.howToBlock": "For at blokere nogen skal du åbne deres chatinfo.",
  "privacy.unblock": "Fjern blokering",
  "privacy.unblockName": "Fjern blokering af {name}",
  "notify.style": "Notifikationsstil",
  "home.invite": "Inviter en ven",
  "home.inviteSub": "Send nogen linket til Parley",
  "home.inviteText": "Kom og chat med mig på Parley",
  "help.feedbackSub": "Fortæl holdet, hvad der virker, og hvad der ikke gør",
  "help.privacy": "Privatlivspolitik",
  "help.privacySub": "Sådan håndterer Parley dine data",
  "section.manageStorage": "Administrer lagerplads",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "Når den er slået fra, gøres fotos mindre, før de sendes.",
  "storage.device": "På denne enhed",
  "storage.manage": "Administrer lagerplads",
  "storage.manageSub": "{size} medier på denne enhed",
  "storage.manageSubNone": "Ingen medier gemt på denne enhed endnu",
  "storage.network": "Netværk",
  "autoDownload.title": "Automatisk download af medier",
  "autoDownload.mobile": "Når du bruger mobildata",
  "autoDownload.wifi": "Når du er forbundet til wifi",
  "autoDownload.none": "Ingen medier",
  "autoDownload.all": "Alle medier",
  "autoDownload.photos": "Fotos",
  "autoDownload.audio": "Lyd",
  "autoDownload.videos": "Videoer",
  "autoDownload.documents": "Dokumenter",
  "autoDownload.audioSub": "Talebeskeder og lydfiler",
  "autoDownload.documentsSub": "Gemmes på denne enhed, så de åbner med det samme",
  "autoDownload.note": "Dine egne medier vises altid. Computere tæller altid som wifi.",
  "autoDownload.sheetNote": "Det, der er markeret, hentes automatisk på dette netværk. Alt andet venter på et tryk.",
  "quality.title": "Uploadkvalitet for medier",
  "quality.row": "Fotos og videoer",
  "quality.standard": "Standardkvalitet",
  "quality.standardSub": "Mindre og hurtigere at sende, bedst på mobildata",
  "quality.hd": "HD-kvalitet",
  "quality.hdSub": "Skarpere og omkring fire gange større",
  "quality.note": "Hvert foto og hver video kan stadig sendes på den anden måde: tryk på HD, før du sender.",
  "manage.onDevice": "Medier på denne enhed",
  "manage.legendMedia": "Medier",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Lagerplads, som denne browser giver Parley: {media} medier, {other} andre data, {free} ledig",
  "manage.honest": "Sletning her frigør kun plads på denne enhed. Filer hentes igen, når du åbner dem.",
  "manage.review": "Gennemse og slet elementer",
  "manage.large": "Større end 5 MB",
  "manage.chats": "Chats", // en
  "manage.statuses": "Statusopdateringer",
  "manage.other": "Other media",
  "manage.otherSub": "Fra chats, som denne browser ikke har åbnet for nylig",
  "manage.count_one": "{count} fil · {size}",
  "manage.count_other": "{count} filer · {size}",
  "manage.files_one": "{count} fil",
  "manage.files_other": "{count} filer",
  "manage.emptyTitle": "Intet gemt her endnu",
  "manage.emptyText": "Medier, du åbner, gemmes på denne enhed, så de aldrig hentes to gange.",
  "manage.sort": "Sortér",
  "manage.largest": "Største",
  "manage.newest": "Nyeste",
  "manage.selectAll": "Vælg alle",
  "manage.selectNone": "Fravælg alle",
  "manage.selected_one": "{count} valgt · {size}",
  "manage.selected_other": "{count} valgt · {size}",
  "manage.delete": "Slet fra denne enhed",
  "manage.deleteTitle_one": "Slet {count} fil fra denne enhed?",
  "manage.deleteTitle_other": "Slet {count} filer fra denne enhed?",
  "manage.deleteBody": "De bliver i chatten. De hentes igen fra Parleys server, når du åbner dem.",
  "manage.freeUp": "Frigør plads",
  "manage.freeUpTitle": "Frigør {size}?",
  "manage.freeUpBody": "Beskederne bliver. Denne chats fotos, videoer, talebeskeder og dokumenter forlader denne enhed og hentes igen, når du åbner dem.",
  "manage.freed": "{size} frigjort",
  "manage.pick": "Vælg {name}",
  "manage.chatEmpty": "Intet fra denne chat er på denne enhed",
  "manage.back": "Tilbage til Administrer lagerplads",
  "manage.file": "Fil",
  "section.payments": "Betalinger",
  "home.paymentsSub": "Dit UPI-ID til betalingsanmodninger",
  "payments.yourId": "Dit UPI-ID",
  "payments.idLabel": "UPI-ID",
  "payments.idPlaceholder": "ditnavn@bank",
  "payments.idInvalid": "Indtast et UPI-ID som navn@bank.",
  "payments.nameLabel": "Navn, der vises for betalere",
  "payments.sealedNote": "Krypteret til dine egne enheder. Andre ser det kun på betalingskort, du sender dem.",
  "payments.saved": "UPI-ID gemt",
  "payments.cantSave": "Denne enhed kan ikke gemme det endnu. Åbn Parley på en af dine andre enheder, og prøv igen.",
  "payments.emptyTitle": "Tilføj dit UPI-ID",
  "payments.emptyBody": "Så folk kan betale dig fra en betalingsanmodning i deres egen UPI-app. Det er krypteret til dine enheder; andre ser det kun på de kort, du sender dem.",
  "payments.add": "Tilføj UPI-ID",
  "payments.change": "Skift UPI-ID",
  "payments.shownAs": "Vises som {name}",
  "payments.idNote": "Betalingsanmodninger, du sender, indeholder dette UPI-ID, krypteret i kortet.",
  "payments.showQr": "Vis min UPI-QR",
  "payments.showQrSub": "En kode, som alle kan scanne for at betale dig",
  "payments.qrLabel": "UPI-QR-kode til at betale {name}",
  "payments.qrScan": "Scan med en hvilken som helst UPI-app for at betale",
  "payments.remove": "Fjern UPI-ID",
  "payments.removeTitle": "Fjern dit UPI-ID?",
  "payments.removeBody": "Det fjernes fra alle dine enheder. Kort, du allerede har sendt, beholder det UPI-ID, de indeholder.",
  "payments.lockedTitle": "Gemt på dine andre enheder",
  "payments.lockedSub": "Krypteret, så kun dine enheder kan læse det",
  "payments.lockedNote": "Det vises her, så snart en af dine andre enheder med Parley åben har sendt nøglen til denne enhed.",
  "payments.lockedForm": "Dit gemte UPI-ID er krypteret til dine andre enheder og kan ikke læses her endnu. Åbn Parley på en af dem, eller skriv det her.",
  "payments.howTitle": "Sådan fungerer betalinger",
  "payments.how1": "Vedhæft → Betaling i en chat beder nogen om at betale dig, deler en regning i en gruppe eller betaler nogen. Betal med UPI åbner betalerens egen UPI-app med beløbet udfyldt; på en computer viser den en UPI-QR-kode, der kan scannes.",
  "payments.how2": "Parley flytter ikke penge og kan ikke se betalinger. „Jeg har betalt“ og „Modtaget“ er det, folk trykker på kortet, så tjek din UPI-app eller bank for at være sikker.",
  "payments.how3": "Kort er end-to-end-krypterede: serveren ser aldrig beløbet, noten eller nogens UPI-ID.",
  "import.auto": "Hver chat i filen importeres på én gang. Parley finder dit navn i hver af dem.",
  "import.source.whatsapp": "Vælg den .zip- eller .txt-fil, du eksporterede",
  "import.source.telegram": "Vælg den result.json, du eksporterede",
  "chatBackup.downloaded": "Hentet",
  "chats.callLogKeep": "Behold, indtil de slettes",
  "chats.callLogKeepSub": "Opkald bliver, indtil du sletter dem.",
  "chats.callLogDay": "1 dag",
  "chats.callLogDaySub": "Opkald slettes efter en dag.",
  "chats.callLogWeek": "1 uge",
  "chats.callLogWeekSub": "Opkald slettes efter en uge.",
  "chats.callLogQuarter": "3 måneder",
  "chats.callLogQuarterSub": "Opkald slettes efter tre måneder.",
  "data.downloadAction": "Hent",
  "data.started": "Hentning startet",
  "data.preparing": "Forbereder din download",
  "notify.status": "Status", // en
  "notify.statusSub": "Notifikationer, når nogen nævner dig i en statusopdatering",
  "notify.outgoingSound": "Lyd for sendte beskeder",
  "notify.outgoingSoundSub": "Afspiller chattens tone, når du sender en besked",
  "security.title": "Sikkerhed",
  "security.notify": "Sikkerhedsnotifikationer",
  "appearance.themeAuto": "Automatisk",
  "appearance.themeNote": "Automatisk følger din telefons lyse eller mørke indstilling.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "Få en notifikation på dine andre enheder, når din konto logger ind et nyt sted.",
  "security.alertTitle": "Ny login på din konto",
  "security.alertBody": "{device}. Hvis det ikke var dig, så log den ud under Indstillinger → Tilknyttede enheder.",
  "strict.group": "Streng tilstand",
  "strict.title": "Streng tilstand",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "Til alle, der kan blive udsat for målrettede angreb: journalister, aktivister, offentlige personer eller nogen, der bliver chikaneret.",
  "strict.onNote": "De indstillinger, den ændrede, holdes fast, mens den er slået til. Når du slår den fra, sættes de tilbage, som de var.",
  "strict.held": "Streng tilstand styrer dette. Slå den fra for at ændre det.",
  "strict.heldShort": "Slået fra, mens streng tilstand er slået til",
  "strict.askTitle": "Slå streng tilstand til?",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "Sikkerhedsnotifikationer forbliver slået til",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "Slå til",
  "strict.turnedOn": "Streng tilstand er slået til",
  "strict.turnedOff": "Streng tilstand er slået fra. Dine indstillinger er tilbage, som de var.",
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
