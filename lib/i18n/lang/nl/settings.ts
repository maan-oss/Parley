import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const nl: Translation<typeof en> = {
  "import.contacts.title": "Contacten uit een bestand",
  "import.contacts.text": "Gebruik een contactenbestand (.vcf) van je telefoon, iCloud of Google Contacts.",
  "import.contacts.choose": "Kies een contactenbestand",
  "import.contacts.count_one": "{count} contact met een nummer",
  "import.contacts.count_other": "{count} contacten met een nummer",
  "import.contacts.find": "Zoek op Parley",
  "import.contacts.error": "Dit bestand heeft geen contacten met een nummer.",
  "import.row.title": "Chats importeren",
  "import.row.sub": "Chats uit WhatsApp of Telegram importeren",
  "import.title": "Geïmporteerde chats",
  "import.empty.title": "Geen geïmporteerde chats",
  "import.empty.text": "Chats die je importeert, zijn eind-tot-eind versleuteld. Ze verschijnen op al je apparaten, en Parley kan ze niet lezen.",
  "import.count_one": "{count} bericht",
  "import.count_other": "{count} berichten",
  "import.files_one": "{count} bestand",
  "import.files_other": "{count} bestanden",
  "import.choose": "Kies een bestand",
  "import.another": "Kies een ander bestand",
  "import.reading": "Bestand wordt gelezen…",
  "import.review.title": "Kies wat je wilt importeren",
  "import.review.text": "Vink de chats aan die je wilt importeren. Kies daarna in elke chat je eigen naam.",
  "import.review.me": "Welke naam ben jij?",
  "import.review.notSure": "Weet ik niet",
  "import.review.import_one": "{count} chat importeren",
  "import.review.import_other": "{count} chats importeren",
  "import.review.none": "Kies een chat",
  "import.saving": "Importeren… {done} van {total}",
  "import.done.title": "Chats geïmporteerd",
  "import.done.text": "Ze staan er nu, en ze komen op je andere apparaten terecht zodra ze gesynchroniseerd zijn.",
  "import.missing_one": "{count} bestand stond niet in de export, dus het kan niet worden getoond.",
  "import.missing_other": "{count} bestanden stonden niet in de export, dus ze kunnen niet worden getoond.",
  "import.error.notExport": "Dit is geen export van WhatsApp of Telegram.",
  "import.error.read": "Parley kon dat bestand niet lezen.",
  "import.viewer.note": "Eind-tot-eind versleuteld. Parley kan deze chats niet lezen, en ze verschijnen op al je apparaten.",
  "import.syncing": "Verzenden naar je andere apparaten…",
  "import.media.missing": "Niet in de export",
  "import.media.open": "Openen",
  "import.remove": "Chat verwijderen",
  "import.remove.title": "Deze chat verwijderen?",
  "import.remove.text": "Hij wordt van dit apparaat en van je andere apparaten verwijderd. Je exportbestand verandert niet.",
  "import.remove.confirm": "Verwijderen",
  "import.how.title": "Zo exporteer je",
  "import.how.whatsapp": "Open in WhatsApp de chat en kies Chat exporteren. Kies Media toevoegen om foto's en spraakberichten mee te nemen en sla daarna het bestand op.",
  "import.how.telegram": "Kies in Telegram Desktop Chatgeschiedenis exporteren en kies JSON. Kies daarna hier dat bestand.",
  "privacy.messagesQuestion": "Wie u berichten kan sturen",
  "privacy.messagesNote": "Iemand die u geen berichten kan sturen, krijgt een melding wanneer diegene een chat probeert te starten.",
  "privacy.noMessagesSub": "Niemand kan een chat met u starten",
  "backup.sub": "Bewaar uw berichten in een bestand dat alleen met uw wachtzin kan worden geopend",
  "backup.saveTitle": "Een back-up opslaan",
  "backup.saveBody": "Parley schrijft de berichten die deze browser heeft gelezen naar één bestand en versleutelt dat met uw wachtzin. Parley bewaart het bestand niet. Als u de wachtzin kwijt bent, kan de back-up niet worden geopend.",
  "backup.passphrase": "Wachtzin",
  "backup.again": "Typ opnieuw",
  "backup.save": "Back-up opslaan",
  "backup.saving": "Back-up wordt gemaakt…",
  "backup.saved_one": "Back-up van {count} bericht opgeslagen.",
  "backup.saved_other": "Back-up van {count} berichten opgeslagen.",
  "backup.restoreTitle": "Een back-up herstellen",
  "backup.restoreBody": "Kies een back-upbestand en voer de wachtzin in. De berichten komen terug op deze browser en de pagina wordt opnieuw geladen.",
  "backup.file": "Back-upbestand",
  "backup.restore": "Herstellen",
  "backup.restoring": "Herstellen…",
  "backup.restored_one": "{count} bericht hersteld. Pagina wordt opnieuw geladen…",
  "backup.restored_other": "{count} berichten hersteld. Pagina wordt opnieuw geladen…",
  "section.chatBackup": "Back-up van chats",
  "chatBackup.row": "Back-up van chats",
  "chatBackup.rowOff": "Uit",
  "chatBackup.rowLast": "Laatste back-up: {when}",
  "chatBackup.rowNone": "Aan, de eerste back-up is nog niet voltooid",
  "chatBackup.offTitle": "Maak een back-up van uw chats",
  "chatBackup.offBody": "Krijg uw berichten terug als u uw telefoon kwijtraakt of vervangt, zonder dat u een ander apparaat nodig heeft. Alleen uw herstelsleutel of toegangssleutel kan de back-up openen. Parley kan dat niet.",
  "chatBackup.turnOn": "Back-up aanzetten",
  "chatBackup.onTitle": "Er is een back-up van uw chats",
  "chatBackup.noneYetTitle": "Back-up staat aan",
  "chatBackup.noneYet": "De eerste back-up is nog niet voltooid.",
  "chatBackup.lastBackup": "Laatste back-up",
  "chatBackup.size": "Grootte",
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Gemaakt op dit apparaat",
  "chatBackup.madeOn": "Gemaakt op {device}",
  "chatBackup.otherDevice": "{device} maakt uw back-ups. Maak nu een back-up om ze voortaan op dit apparaat te maken.",
  "chatBackup.deviceGone": "Het apparaat dat uw back-ups maakte, is uitgelogd. Maak nu een back-up om vanaf dit apparaat verder te gaan.",
  "chatBackup.olderOnServer": "De server van Parley toont een oudere back-up dan de laatste die dit apparaat heeft gemaakt, dus er is nu een nieuwe nodig.",
  "chatBackup.backUpNow": "Nu back-up maken",
  "chatBackup.preparing": "Uw berichten worden versleuteld…",
  "chatBackup.backingUp": "Back-up maken… {percent}",
  "chatBackup.sent": "{size} verzonden, eind-tot-eind versleuteld",
  "chatBackup.finishing": "Afronden…",
  "chatBackup.doneToast": "Er is een back-up van uw chats gemaakt.",
  "chatBackup.settings": "Back-up",
  "chatBackup.frequency": "Automatisch back-up maken",
  "chatBackup.daily": "Dagelijks",
  "chatBackup.dailySub": "Eén keer per dag, terwijl Parley open is",
  "chatBackup.weekly": "Wekelijks",
  "chatBackup.weeklySub": "Eén keer per week, terwijl Parley open is",
  "chatBackup.monthly": "Maandelijks",
  "chatBackup.monthlySub": "Eén keer per maand, terwijl Parley open is",
  "chatBackup.off": "Uit",
  "chatBackup.offSub": "Alleen wanneer u op Nu back-up maken tikt",
  "chatBackup.videos": "Video’s opnemen",
  "chatBackup.videosOn": "Video’s kunnen worden afgespeeld op een nieuwe telefoon",
  "chatBackup.videosOff": "Video’s blijven vergrendeld op een nieuwe telefoon",
  "chatBackup.wifi": "Alleen back-up maken via wifi",
  "chatBackup.wifiOn": "Automatische back-ups wachten op wifi",
  "chatBackup.wifiOff": "Automatische back-ups gebruiken ook mobiele data",
  "chatBackup.settingsNote": "Een back-up bevat de tekst van uw berichten en de sleutels van uw foto’s, video’s en documenten. De bestanden zelf blijven versleuteld op de server van Parley, zodat een back-up klein blijft.",
  "chatBackup.protection": "Eind-tot-eind-versleuteling",
  "chatBackup.byKey": "Beveiligd met een herstelsleutel",
  "chatBackup.byKeySub": "Uw sleutel van 64 cijfers opent de back-up",
  "chatBackup.byPasskey": "Beveiligd met een toegangssleutel",
  "chatBackup.byPasskeySub": "Uw vingerafdruk, gezicht of schermvergrendeling opent de back-up",
  "chatBackup.protectionNote": "Parley kan uw back-up niet openen of de sleutel opnieuw instellen. Zonder uw sleutel of toegangssleutel kan de back-up niet worden hersteld.",
  "chatBackup.changeTitle": "Beveiliging wijzigen",
  "chatBackup.changeKey": "Herstelsleutel wijzigen",
  "chatBackup.changeKeySub": "Ontvang een nieuwe sleutel. De oude werkt dan niet meer.",
  "chatBackup.usePasskey": "In plaats daarvan een toegangssleutel gebruiken",
  "chatBackup.usePasskeySub": "Ontgrendel met uw vingerafdruk, gezicht of schermvergrendeling",
  "chatBackup.useKey": "In plaats daarvan een herstelsleutel gebruiken",
  "chatBackup.useKeySub": "Een sleutel van 64 cijfers die op elke telefoon werkt",
  "chatBackup.changeNote": "Uw back-up wordt meteen opnieuw versleuteld. De oude beveiliging werkt niet meer zodra dat klaar is.",
  "chatBackup.restoreRow": "Herstellen vanuit back-up",
  "chatBackup.restoreRowSub": "Berichten uit uw back-up terugzetten op dit apparaat",
  "chatBackup.fileGroup": "Back-upbestand",
  "chatBackup.fileRow": "Back-upbestand",
  "chatBackup.turnOff": "Back-up uitzetten",
  "chatBackup.turnOffSub": "Verwijdert uw back-up van de server van Parley",
  "chatBackup.turnOffTitle": "Back-up van chats uitzetten?",
  "chatBackup.turnOffBody": "Uw back-up wordt nu van de server van Parley verwijderd. De berichten op uw apparaten blijven staan.",
  "chatBackup.turnOffAction": "Uitzetten",
  "chatBackup.turnedOff": "Back-up van chats staat uit. Uw back-up is verwijderd.",
  "chatBackup.protectTitle": "Beveilig uw back-up",
  "chatBackup.protectBody": "Kies wat uw back-up opent. Parley kan hem niet openen en kan hem ook niet voor u opnieuw instellen.",
  "chatBackup.passkeyOption": "Toegangssleutel",
  "chatBackup.passkeyOptionSub": "Uw vingerafdruk, gezicht of schermvergrendeling. Het beste als uw toegangssleutels met u meeverhuizen naar een nieuwe telefoon.",
  "chatBackup.passkeyNo": "Deze browser kan een back-up niet vergrendelen met een toegangssleutel.",
  "chatBackup.keyOption": "Herstelsleutel van 64 cijfers",
  "chatBackup.keyOptionSub": "Schrijf hem op of bewaar hem in een wachtwoordbeheerder. Werkt op elke telefoon.",
  "chatBackup.recommended": "Aanbevolen",
  "chatBackup.continue": "Doorgaan",
  "chatBackup.keyTitle": "Uw herstelsleutel",
  "chatBackup.keyBody": "Schrijf hem op of bewaar hem op een veilige plek, los van deze telefoon. U heeft hem nodig om uw chats te herstellen en Parley kan hem niet opnieuw tonen.",
  "chatBackup.keyAria": "Herstelsleutel, 16 groepen van 4 cijfers",
  "chatBackup.copy": "Kopiëren",
  "chatBackup.copied": "Sleutel gekopieerd. Plak hem op een veilige plek.",
  "chatBackup.download": "Opslaan als bestand",
  "chatBackup.saved": "Ik heb hem opgeslagen",
  "chatBackup.group": "Groep {n}",
  "chatBackup.groupDigits": "Groep {n}: {digits}",
  "chatBackup.confirmTitle": "Bevestig uw sleutel",
  "chatBackup.confirmBody": "Typ groep {a} en {b} van uw herstelsleutel, zodat u zeker weet dat u hem heeft.",
  "chatBackup.confirmWrong": "Dat komt niet overeen met uw sleutel. Controleer die twee groepen en probeer het opnieuw.",
  "chatBackup.showAgain": "Sleutel tonen",
  "chatBackup.confirm": "Back-up aanzetten",
  "chatBackup.confirmChange": "De nieuwe sleutel gebruiken",
  "chatBackup.passkeyWaiting": "Gebruik uw toegangssleutel om de back-up te vergrendelen…",
  "chatBackup.passkeyName": "Back-up van chats",
  "chatBackup.keyFileTitle": "Back-up van Parley-chats: herstelsleutel voor @{handle}",
  "chatBackup.keyFileNote": "Bewaar dit op een veilige plek, los van uw telefoon. Hiermee opent u de back-up van uw chats en Parley kan hem niet opnieuw instellen.",
  "chatBackup.restoreTitle": "Uw chats herstellen",
  "chatBackup.restoreFrom": "Back-up van {when}",
  "chatBackup.restoreSize": "{size}, gemaakt op {device}",
  "chatBackup.restoreBody": "Voer de herstelsleutel in die u heeft bewaard toen u de back-up aanzette.",
  "chatBackup.restorePasskeyBody": "Deze back-up is vergrendeld met een toegangssleutel. Gebruik die om uw chats te herstellen.",
  "chatBackup.keyLabel": "Herstelsleutel",
  "chatBackup.keyPlaceholder": "64 cijfers",
  "chatBackup.keyCount": "{count} van 64 cijfers",
  "chatBackup.restore": "Herstellen",
  "chatBackup.restorePasskey": "Herstellen met toegangssleutel",
  "chatBackup.notNow": "Niet nu",
  "chatBackup.checking": "Uw sleutel wordt gecontroleerd…",
  "chatBackup.downloading": "{got} van {total}",
  "chatBackup.restoring": "Herstellen… {percent}",
  "chatBackup.restoredTitle": "Chats hersteld",
  "chatBackup.restored_one": "{count} bericht is teruggekomen uit uw back-up.",
  "chatBackup.restored_other": "{count} berichten zijn teruggekomen uit uw back-up.",
  "chatBackup.restoredNone": "Alles in uw back-up stond al op dit apparaat.",
  "chatBackup.restoredNote": "Een bericht dat na {when} is aangekomen, toont “Wachten op dit bericht” totdat u op Opnieuw vragen tikt, zodat de telefoon van de afzender het opnieuw verstuurt.",
  "chatBackup.close": "Klaar",
  "chatBackup.unlockTitle": "Back-up maken vanaf dit apparaat",
  "chatBackup.unlockBody": "Voer uw herstelsleutel eenmalig in, zodat dit apparaat uw back-ups kan maken.",
  "chatBackup.unlockPasskeyBody": "Gebruik uw toegangssleutel eenmalig, zodat dit apparaat uw back-ups kan maken.",
  "chatBackup.unlock": "Doorgaan",
  "chatBackup.unlockPasskey": "Toegangssleutel gebruiken",
  "chatBackup.offerOther": "U kunt dit apparaat ook goedkeuren op een telefoon of computer waarop u bent ingelogd.",
  "back": "Terug naar instellingen",
  "title": "Instellingen",
  "section.account": "Account", // en
  "section.privacy": "Privacy", // en
  "section.devices": "Gekoppelde apparaten",
  "section.chats": "Chats", // en
  "section.notifications": "Meldingen",
  "section.appearance": "Appearance preferences",
  "section.accessibility": "Toegankelijkheid",
  "section.storage": "Uw gegevens",
  "section.help": "Hulp en info",
  "section.notFound": "Niet gevonden",
  "section.missing": "Die instellingenpagina bestaat niet.",
  "appearance.theme": "Thema",
  "appearance.themeLight": "Licht",
  "appearance.themeDark": "Donker",
  "appearance.languageHint": "Menu’s en labels veranderen meteen. Berichten blijven in de taal waarin ze zijn geschreven.",
  "home.aboutEmpty": "Voeg een info-regel toe",
  "home.accountSub": "Foto, naam, gebruikersnaam, telefoon, wachtwoord, uw gegevens",
  "home.privacySub": "Laatst online, foto, info, groepen, status, leesbevestigingen, geblokkeerde personen",
  "home.devicesSub": "Waar u bent ingelogd, een nieuw apparaat koppelen",
  "home.chatsSub": "Nieuwe chats, archief, media, vergrendelde chats",
  "home.notificationsSub": "Berichten, groepen, oproepen, berichttoon",
  "home.accessibilitySub": "Beweging, tekstgrootte, contrast",
  "home.helpSub": "Vragen, sneltoetsen, wat Parley nog niet doet",
  "home.signOut": "Uitloggen",
  "home.signingOut": "Uitloggen…",
  "home.signOutTitle": "Uitloggen bij Parley?",
  "home.signOutBody": "Deze browser vergeet uw chats en sleutels. U kunt altijd weer inloggen.",
  "home.signOutAction": "Uitloggen",
  "home.signedInAs": "Ingelogd als {handle}",
  "account.photoUpdated": "Profielfoto bijgewerkt",
  "account.photoRemoved": "Profielfoto verwijderd",
  "account.name": "Naam",
  "account.about": "Info",
  "account.saveProfile": "Profiel opslaan",
  "account.profileSaved": "Profiel opgeslagen",
  "account.saving": "Opslaan…",
  "profile.editName": "Naam bewerken",
  "profile.editAbout": "Info bewerken",
  "profile.addAbout": "Schrijf een regel over uzelf",
  "profile.hint": "Tik op uw naam, uw regel of uw banner om die te wijzigen.",
  "profile.bannerUpdated": "Banner bijgewerkt",
  "profile.bannerRemoved": "Banner verwijderd",
  "qr.open": "QR-code",
  "qr.title": "QR-code",
  "qr.mine": "Mijn code",
  "qr.scan": "Code scannen",
  "qr.contact": "Parley-contact",
  "qr.codeLabel": "QR-code om {name} een bericht te sturen op Parley",
  "qr.private": "Uw QR-code is privé. Iedereen met wie u hem deelt, kan hem scannen om u een bericht te sturen, ook als alleen uw contacten u berichten mogen sturen.",
  "qr.copyLink": "Link kopiëren",
  "qr.copied": "Link gekopieerd",
  "qr.shareText": "Stuur {name} een bericht op Parley",
  "qr.reset": "QR-code opnieuw instellen",
  "qr.resetTitle": "QR-code opnieuw instellen?",
  "qr.resetBody": "Uw huidige QR-code en link werken dan niet meer. Iedereen die ze heeft, heeft uw nieuwe code nodig.",
  "qr.resetAction": "Opnieuw instellen",
  "qr.resetDone": "QR-code opnieuw ingesteld",
  "qr.pointCamera": "Richt de camera op een Parley-QR-code",
  "qr.scanHint": "Scan iemands Parley-QR-code om te zien wie het is en een bericht te sturen.",
  "qr.fromPhoto": "Scannen vanaf een foto",
  "qr.scanAgain": "Opnieuw scannen",
  "qr.reading": "Foto lezen…",
  "bump.open": "Bump om te delen",
  "bump.title": "Bump om te delen",
  "bump.listenTitle": "Houd de telefoons tegen elkaar",
  "bump.timeout": "Er kwam geen telefoon dichtbij genoeg",
  "bump.again": "Opnieuw proberen",
  "bump.noSound": "Deze browser kan niet via geluid delen",
  "bump.micOff": "Sta Parley toe de microfoon te gebruiken om te bumpen",
  "bump.save": "Contact opslaan",
  "bump.notNow": "Niet nu",
  "bump.saved": "Opgeslagen in uw contacten",
  "username.title": "Gebruikersnaam",
  "username.changed": "Uw gebruikersnaam is nu {handle}",
  "username.wait": "U hebt uw gebruikersnaam onlangs gewijzigd. U kunt hem weer wijzigen op {date}.",
  "username.invalid": "Gebruik 3 tot 24 kleine letters, cijfers, punten of underscores.",
  "username.rules": "3 tot 24 kleine letters, cijfers, punten of underscores. U kunt hem één keer per 14 dagen wijzigen.",
  "username.change": "Gebruikersnaam wijzigen",
  "phone.title": "Telefoonnummer",
  "phone.placeholder": "Optioneel, bijv. +31 6 1234 5678",
  "phone.hint": "Mensen kunnen u via uw nummer vinden wanneer ze op Parley zoeken. Uw nummer wordt nooit aan iemand getoond in de zoekresultaten.",
  "phone.save": "Nummer opslaan",
  "phone.saved": "Telefoonnummer opgeslagen",
  "phone.removed": "Telefoonnummer verwijderd",
  "password.title": "Wachtwoord",
  "password.mismatch": "De nieuwe wachtwoorden komen niet overeen.",
  "password.changed": "Wachtwoord gewijzigd. Andere apparaten zijn uitgelogd.",
  "password.current": "Huidig wachtwoord",
  "password.newPlaceholder": "Nieuw wachtwoord ({min} tekens of meer)",
  "password.new": "Nieuw wachtwoord",
  "password.againPlaceholder": "Typ het nieuwe wachtwoord opnieuw",
  "password.confirm": "Nieuw wachtwoord bevestigen",
  "password.changing": "Wijzigen…",
  "password.change": "Wachtwoord wijzigen",
  "twoStep.title": "Tweestapsverificatie",
  "passkeys.title": "Toegangssleutels",
  "passkeys.intro": "Log in met uw vingerafdruk, gezicht of schermvergrendeling in plaats van uw wachtwoord.",
  "passkeys.none": "Nog geen toegangssleutels.",
  "passkeys.addedOn": "Toegevoegd op {date}",
  "passkeys.lastUsed": "Laatst gebruikt op {date}",
  "passkeys.neverUsed": "Nog niet gebruikt",
  "passkeys.namePlaceholder": "Geef deze toegangssleutel een naam",
  "passkeys.add": "Een toegangssleutel toevoegen",
  "passkeys.remove": "Verwijderen",
  "passkeys.removeTitle": "Deze toegangssleutel verwijderen?",
  "passkeys.removeText": "U kunt er niet meer mee inloggen.",
  "passkeys.removed": "Toegangssleutel verwijderd",
  "passkeys.added": "Toegangssleutel toegevoegd",
  "passkeys.unsupported": "Deze browser kan geen toegangssleutels gebruiken.",
  "passkeys.defaultName": "Toegangssleutel",
  "twoStep.turnedOn": "Tweestapsverificatie staat aan",
  "twoStep.turnedOff": "Tweestapsverificatie staat uit",
  "twoStep.checking": "Controleren…",
  "twoStep.onText": "Aan. Inloggen vraagt om een code uit uw authenticator-app.",
  "twoStep.yourPassword": "Uw wachtwoord",
  "twoStep.passwordLabel": "Wachtwoord om tweestapsverificatie uit te zetten",
  "twoStep.turnOff": "Uitzetten",
  "twoStep.turnOffButton": "Tweestapsverificatie uitzetten",
  "twoStep.setupText": "Voeg deze sleutel toe aan een authenticator-app en voer daarna de zescijferige code in die de app toont.",
  "twoStep.copyKey": "Installatiesleutel kopiëren",
  "twoStep.keyCopied": "Installatiesleutel gekopieerd",
  "twoStep.codePlaceholder": "Zescijferige code",
  "twoStep.codeLabel": "Code uit uw app",
  "twoStep.turnOn": "Aanzetten",
  "twoStep.offText": "Uit. Voeg een tweede stap toe om in te loggen vanaf een nieuw apparaat.",
  "twoStep.setUp": "Instellen",
  "recovery.title": "Herstelcode",
  "recovery.created": "Nieuwe herstelcode aangemaakt. De oude werkt niet meer.",
  "recovery.text": "Gebruik deze code samen met uw gebruikersnaam om een vergeten wachtwoord opnieuw in te stellen. Een nieuwe code maken zorgt dat de oude niet meer werkt.",
  "recovery.passwordLabel": "Wachtwoord om een nieuwe herstelcode te maken",
  "recovery.createCode": "Nieuwe code maken",
  "recovery.createNew": "Een nieuwe herstelcode maken",
  "recovery.sheetTitle": "Uw nieuwe herstelcode",
  "recovery.sheetText": "Schrijf deze op en bewaar hem op een veilige plek. Hij wordt niet opnieuw getoond.",
  "recovery.saved": "Ik heb hem opgeslagen",
  "data.download": "Mijn gegevens downloaden",
  "data.downloadSub": "Een ZIP met uw chats, oproepen, statussen, instellingen en media",
  "deleteAccount.row": "Account verwijderen",
  "deleteAccount.rowSub": "Verwijdert uw profiel, de chats die u bent begonnen en uw gegevens",
  "deleteAccount.title": "Uw account verwijderen?",
  "deleteAccount.body": "Dit kan niet ongedaan worden gemaakt. U verlaat elke groep, uw berichten worden uit uw chats verwijderd, en uw contacten zien op uw plek “Verwijderd account”.",
  "deleteAccount.name": "Verwijderd account",
  "deleteAccount.passwordLabel": "Wachtwoord om account te verwijderen",
  "deleteAccount.keep": "Account behouden",
  "deleteAccount.deleting": "Verwijderen…",
  "visibility.everyone": "Iedereen",
  "visibility.contacts": "Mijn contacten",
  "visibility.nobody": "Niemand",
  "privacy.lastSeen": "Laatst online",
  "privacy.lastSeenQuestion": "Wie kan zien wanneer u voor het laatst online was",
  "privacy.lastSeenNote": "Als u Niemand kiest, ziet u ook niet meer wanneer anderen voor het laatst online waren.",
  "privacy.photo": "Profielfoto",
  "privacy.photoQuestion": "Wie kan uw profielfoto zien",
  "privacy.about": "Info",
  "privacy.aboutQuestion": "Wie kan uw info-regel zien",
  "privacy.groups": "Groepen",
  "privacy.groupsQuestion": "Wie kan u aan groepen toevoegen",
  "privacy.groupsNote": "Wie u niet kan toevoegen, kan u in plaats daarvan een link sturen om lid te worden.",
  "privacy.calls": "Oproepen",
  "privacy.callFiltering": "Oproepen van onbekenden",
  "privacy.callFilteringNote": "Oproepen van uw contacten gaan altijd over.",
  "privacy.filterNever": "Normaal laten overgaan",
  "privacy.filterNeverSub": "Iedereen die u kan bellen, komt gewoon door.",
  "privacy.filterAsk": "Vragen waarom ze bellen",
  "privacy.filterAskSub": "Ze zeggen wie ze zijn en waarom ze bellen voordat het overgaat.",
  "privacy.silenceCalls": "Onbekende bellers stilzetten",
  "privacy.silenceCallsSub": "Ze gaan niet over en verschijnen als gemiste oproepen.",
  "privacy.protectIp": "IP-adres beschermen in oproepen",
  "privacy.protectIpSub": "Oproepen lopen via de relay van Parley, zodat uw IP-adres verborgen blijft.",
  "privacy.cameraEffects": "Camera-effecten toestaan",
  "privacy.cameraEffectsSub": "Filters en achtergronden in videooproepen.",
  "privacy.messages": "Berichten",
  "privacy.readReceipts": "Leesbevestigingen",
  "privacy.readReceiptsSub": "Blauwe vinkjes wanneer u een bericht hebt gelezen",
  "privacy.typing": "Typindicator",
  "privacy.typingSub": "Laat mensen zien wanneer u typt",
  "privacy.blocked": "Geblokkeerd ({count})",
  "privacy.noneBlocked": "Niemand is geblokkeerd",
  "privacy.unknownPerson": "Onbekend persoon",
  "privacy.unblocked": "Gedeblokkeerd",
  "devices.title": "Parley gebruiken in een andere browser",
  "devices.text": "Toon hier een code, scan of typ hem daar, en geef dan toestemming. Op de nieuwe browser is geen wachtwoord nodig.",
  "devices.signedIn": "Ingelogd",
  "devices.thisDevice": "{device} · dit apparaat",
  "devices.activeNow": "Nu actief · sinds {since}",
  "devices.lastActive": "Laatst actief {when} · sinds {since}",
  "devices.signOut": "{device} uitloggen",
  "devices.signedOut": "Uitgelogd bij dat apparaat",
  "devices.othersTitle": "Andere apparaten uitloggen?",
  "devices.othersBody": "Overal behalve op dit apparaat moet u opnieuw inloggen.",
  "devices.othersAction": "Andere apparaten uitloggen",
  "devices.othersDone": "Andere apparaten zijn uitgelogd",
  "devices.signOutAll": "Uitloggen bij alle andere apparaten",
  "devices.label": "{browser} op {os}",
  "devices.browser": "Browser", // en
  "devices.unknownOs": "Onbekend apparaat",
  "timer.off": "Uit",
  "timer.offSub": "Berichten blijven staan tot iemand ze verwijdert",
  "timer.24h": "24 uur",
  "timer.24hSub": "Berichten verdwijnen na een dag",
  "timer.7d": "7 dagen",
  "timer.7dSub": "Berichten verdwijnen na een week",
  "timer.90d": "90 dagen",
  "timer.90dSub": "Berichten verdwijnen na drie maanden",
  "chats.display": "Weergave",
  "chats.enterSends": "Enter verzendt",
  "chats.enterSendsSub": "Op de computer: Enter verzendt, Shift+Enter voegt een regel toe",
  "chats.listOpensOn": "Chatlijst opent op",
  "chats.newChats": "Nieuwe chats",
  "chats.timer": "Standaard verdwijnende berichten",
  "chats.timerOffSub": "Uit. Nieuwe chats houden hun berichten",
  "chats.timerOn": "Nieuwe chats beginnen met {length}",
  "chats.timerOff": "Nieuwe chats houden hun berichten",
  "chats.timerNote": "Elke chat kan zijn eigen timer wijzigen via het infoscherm.",
  "chats.archive": "Archief",
  "chats.keepArchived": "Chats in het archief houden",
  "chats.keepArchivedOn": "Nieuwe berichten halen ze niet uit het archief",
  "chats.keepArchivedOff": "Nieuwe berichten halen ze terug",
  "chats.showUpdates": "Updates tonen",
  "chats.showUpdatesOn": "Updates verschijnen in je chatlijst",
  "chats.showUpdatesOff": "Updates zijn verborgen in je chatlijst",
  "chats.links": "Links", // en
  "chats.linkPreviews": "Linkvoorbeelden",
  "chats.linkPreviewsOn": "Kaartjes voor weblinks in chats",
  "chats.linkPreviewsOff": "Geen kaartjes, en voor links die u verstuurt wordt niets opgehaald",
  "chats.voiceTranscripts": "Transcripties van spraakberichten",
  "chats.voiceTranscriptsOn": "Spraakberichten krijgen een geschreven versie, die met het bericht wordt verstuurd.",
  "chats.voiceTranscriptsOff": "Spraakberichten worden zonder geschreven versie verstuurd.",
  "chats.voiceTranscriptsNote": "Chrome en Edge sturen de audio naar hun spraakdienst. Andere browsers sturen geen tekst mee.",
  "chats.linkPreviewsNote": "De server van Parley haalt elke link één keer op om de kaart te maken.",
  "chats.history": "Geschiedenis",
  "chats.clearAll": "Alle chats wissen",
  "chats.clearAllSub": "Leegt elke chat. De chats blijven in uw lijst staan.",
  "chats.clearAllTitle": "Alle chats wissen?",
  "chats.clearAllBody": "Elk bericht wordt uit uw chats verwijderd. Groepen en contacten blijven staan.",
  "chats.clearAllAction": "Alles wissen",
  "chats.cleared": "Alle chats gewist",
  "locked.count_one": "{count} chat, geopend met uw pincode",
  "locked.count_other": "{count} chats, geopend met uw pincode",
  "locked.none": "Nu is er niets vergrendeld",
  "locked.start": "Vergrendel een chat via het infoscherm om te beginnen",
  "locked.show": "Tonen in chatlijst",
  "locked.showOn": "Een rij bovenaan in Chats",
  "locked.showOff": "Alleen vanaf hier openen",
  "locked.showLabel": "Vergrendelde chats tonen in de chatlijst",
  "locked.changePin": "Pincode wijzigen",
  "locked.changePinSub": "De pincode waarmee elke vergrendelde chat opent",
  "locked.turnOff": "Chatvergrendeling uitzetten",
  "locked.turnOffSub": "Ontgrendelt elke chat en vergeet de pincode",
  "locked.note": "Chatvergrendeling houdt chats uit het zicht op uw schermen, en hun meldingen tonen geen namen of tekst. Vergrendelde chats zijn eind-tot-eind versleuteld zoals elke andere chat; de pincode verbergt ze alleen op dit apparaat.",
  "locked.currentPin": "Voer uw huidige pincode in",
  "locked.currentPinHint": "De pincode waarmee u vergrendelde chats opent.",
  "locked.newPin": "Kies een nieuwe pincode",
  "locked.newPinHint": "4 tot 6 cijfers.",
  "locked.newPinAgain": "Typ de nieuwe pincode opnieuw",
  "locked.pinChanged": "Pincode gewijzigd",
  "locked.turnOffHint": "Elke vergrendelde chat keert terug naar Chats, en de pincode wordt vergeten.",
  "locked.turnedOff": "Chatvergrendeling staat uit. Vergrendelde chats staan weer in Chats.",
  "notify.desktopOn": "Bureaubladmeldingen staan aan",
  "notify.stayOff": "Meldingen blijven uit",
  "notify.pushOn": "Meldingen staan aan voor deze browser",
  "notify.pushOff": "Meldingen staan uit voor deze browser",
  "notify.closedOn": "Aan voor deze browser, zelfs als Parley gesloten is",
  "notify.closedOff": "Berichten en oproepen ontvangen op deze browser als Parley gesloten is",
  "notify.testAlert": "Testmelding versturen",
  "notify.testAlertSub": "Stuurt er één naar elk van je apparaten",
  "notify.testAlertOff": "Zet eerst meldingen hierboven aan",
  "notify.testAlertSend": "Verstuur",
  "notify.testSent": "Testmelding verstuurd. Die zou binnen een paar seconden moeten aankomen.",
  "notify.testNone": "Er is nog geen apparaat ingesteld voor meldingen.",
  "notify.testBody": "Meldingen werken op dit apparaat.",
  "notify.blocked": "Geblokkeerd in de sitinstellingen van uw browser",
  "notify.closedUnsupported": "Deze browser kan geen meldingen tonen als Parley gesloten is",
  "notify.messages": "Berichten",
  "notify.messagesSub": "Nieuwe berichten in één-op-één-chats",
  "notify.groups": "Groepen",
  "notify.groupsSub": "Nieuwe berichten in groepen en aankondigingen",
  "notify.calls": "Oproepen",
  "notify.callsSub": "Inkomende spraak- en videooproepen",
  "clockOff": "De klok van uw apparaat wijkt {minutes} minuten af, dus de tijden bij de berichten die u verstuurt kunnen onjuist zijn. Zet automatische datum en tijd aan in de instellingen van uw apparaat.",
  "appLock.title": "Appvergrendeling",
  "appLock.note": "Vraagt om een pincode om Parley op dit apparaat te openen. Het is niet de vergrendeling van uw telefoon. De pincode wordt alleen op dit apparaat bewaard en vergrendelt het scherm; de chats blijven zoals ze zijn.",
  "appLock.onSub": "Aan. Parley vraagt om de pincode nadat u even weg bent geweest",
  "appLock.offSub": "Uit. Parley opent zonder pincode",
  "appLock.setTitle": "Appvergrendeling aanzetten",
  "appLock.turnOn": "Aanzetten",
  "appLock.on": "Appvergrendeling staat aan",
  "appLock.off": "Appvergrendeling staat uit",
  "appLock.change": "Pincode wijzigen",
  "appLock.changeSub": "Kies een nieuwe pincode voor de appvergrendeling",
  "appLock.changed": "Pincode van de appvergrendeling gewijzigd",
  "appLock.turnOff": "Appvergrendeling uitzetten",
  "appLock.offHint": "Voer de pincode van de appvergrendeling in om die uit te zetten",
  "appLock.after": "Vergrendelen na",
  "appLock.now": "Meteen",
  "appLock.oneMinute": "1 minuut weg",
  "appLock.fiveMinutes": "5 minuten weg",
  "appLock.newPin": "Nieuwe pincode",
  "appLock.newPinHint": "4 tot 6 cijfers",
  "appLock.again": "Voer opnieuw in",
  "appLock.currentPin": "Huidige pincode",
  "appLock.currentPinHint": "De pincode die u nu gebruikt",
  "appLock.enter": "Voer uw pincode in",
  "appLock.lockedHint": "4 tot 6 cijfers",
  "appLock.lockedTitle": "Parley is vergrendeld",
  "appLock.lockedSub": "Voer de pincode van de appvergrendeling in om te openen",
  "appLock.unlock": "Ontgrendelen",
  "appLock.biometric": "Ontgrendelen met vingerafdruk of gezicht",
  "appLock.useBiometric": "Vingerafdruk of gezicht gebruiken",
  "appLock.biometricReason": "Parley ontgrendelen",
  "import.media.clear": "Media wissen",
  "import.media.clearTitle": "Media van al je apparaten verwijderen?",
  "import.media.clearText": "De foto's, video's en bestanden in deze chat worden van al je apparaten verwijderd. De berichten blijven staan.",
  "import.media.clearConfirm": "Media wissen",
  "import.media.cleared": "Media verwijderd",
  "chats.callLog": "Oproepgeschiedenis",
  "chats.fullQuality": "Foto’s in volledige kwaliteit verzenden",
  "chats.fullQualitySub": "Foto’s behouden hun formaat en detail",
  "chats.callLogOff": "Oproepgeschiedenis wordt bewaard tot ze wordt verwijderd",
  "chats.callLogOn": "Oproeplogs worden verwijderd na {length}",
  "chats.callLogNote": "Oudere oproepen worden automatisch verwijderd.",
  "notify.reactions": "Reacties",
  "notify.reactionsSub": "Wanneer iemand op uw bericht reageert",
  "notify.previews": "Voorvertoningen tonen",
  "notify.previewsSub": "Toon de tekst van nieuwe berichten in de melding",
  "notify.sounds": "Geluiden",
  "notify.soundsSub": "Een geluid bij elke melding",
  "notify.permGranted": "Aan terwijl Parley in een ander tabblad open is",
  "notify.permUnsupported": "Niet ondersteund in deze browser",
  "notify.permDefault": "Sta meldingen toe om te tonen wanneer u ergens anders bent",
  "notify.desktop": "Bureaubladmeldingen",
  "notify.allow": "Toestaan",
  "notify.on": "Aan",
  "notify.off": "Uit",
  "notify.closed": "Meldingen als Parley gesloten is",
  "notify.sendFor": "Meldingen sturen voor",
  "notify.tone": "Berichttoon",
  "notify.play": "{tone} afspelen",
  "notify.toneOn": "Speelt wanneer er een bericht binnenkomt terwijl Parley open is, tenzij die chat in beeld of gedempt is.",
  "notify.toneOff": "Geluiden staan uit, dus berichten komen stil binnen. Zet hierboven Geluiden aan om deze toon te horen.",
  "notify.footer": "Bureaubladmeldingen verschijnen terwijl Parley open is in een tabblad op de achtergrond. Meldingen als Parley gesloten is, worden per browser ingesteld. Op iPhone en iPad voegt u Parley eerst toe aan uw beginscherm en zet u ze daar aan.",
  "tone.glass": "Glas",
  "tone.glassHint": "Twee heldere tikjes",
  "tone.pop": "Pop", // en
  "tone.popHint": "Een kort oplopend piepje",
  "tone.chime": "Belletje",
  "tone.chimeHint": "Drie oplopende tonen",
  "tone.drop": "Druppel",
  "tone.dropHint": "Een vallende waterdruppel",
  "tone.silent": "Stil",
  "tone.silentHint": "Geen geluid",
  "storage.saved": "Opgeslagen voor uw account",
  "storage.chats": "Chats", // en
  "storage.texts": "Tekstberichten",
  "storage.media": "Foto’s, spraakberichten en stickers",
  "storage.documents": "Documenten",
  "storage.none": "Geen",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "Statussen",
  "storage.statusesValue": "{mine} van u · {others} van anderen",
  "storage.calls": "Items in de oproepgeschiedenis",
  "storage.note": "Chats staan op de server van Parley, dus elk apparaat waarop u inlogt, toont ze.",
  "storage.sent": "Verzonden",
  "storage.received": "Ontvangen",
  "storage.mediaSent": "Verzonden foto's, video's, spraakberichten en bestanden",
  "storage.mediaReceived": "Ontvangen foto's, video's, spraakberichten en bestanden",
  "storage.lessData": "Minder data gebruiken voor gesprekken",
  "storage.lessDataOn": "Lagere kwaliteit, minder data",
  "storage.lessDataOff": "Volledige kwaliteit",
  "storage.lessDataNote": "Verlaagt de gesprekskwaliteit, zodat oproepen minder mobiele data gebruiken.",
  "storage.usage": "Netwerkgebruik",
  "storage.usageNote": "Geteld sinds {date}. Oproepen zijn niet inbegrepen.",
  "storage.resetUsage": "Statistieken opnieuw instellen",
  "storage.power": "Energiebesparing",
  "storage.powerOff": "Uit",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Automatisch",
  "storage.powerNote": "Stopt de meeste beweging en afbeeldingen, zodat Parley minder batterij gebruikt.",
  "storage.powerAutoNote": "Gaat vanzelf aan als de batterij onder {percent} staat en niet wordt opgeladen.",
  "storage.powerAutoNow": "Nu aan: de batterij staat op {percent}.",
  "storage.powerAutoUnknown": "Deze browser geeft niet aan hoe vol de batterij is, dus Automatisch blijft hier uit.",
  "a11y.motion": "Beweging en contrast",
  "a11y.reduceMotion": "Beweging verminderen",
  "a11y.reduceMotionSub": "Zet de meeste animaties uit",
  "a11y.highContrast": "Hoog contrast",
  "a11y.highContrastSub": "Sterkere randen en tekst",
  "a11y.textSize": "Tekstgrootte",
  "a11y.sizeDefault": "Standaard",
  "a11y.sizeLarger": "Groter",
  "a11y.sizeLargest": "Grootst",
  "a11y.textNote": "Tekst wordt groter in de hele app.",
  "help.setupSub": "Uw naam en foto, chats om mee te nemen en meldingen",
  "help.shortcutsSub": "Zoeken, nieuwe chat, archief, verzenden",
  "help.questions": "Veelgestelde vragen",
  "help.q1": "Hoe vind ik iemand?",
  "help.a1": "Tik in Chats op de knop om te schrijven en zoek op naam, gebruikersnaam of telefoonnummer. Iemand verschijnt alleen als hij een Parley-account heeft.",
  "help.q2": "Hoe start ik een groep?",
  "help.a2": "Tik op de knop om te schrijven, kies Nieuwe groep, kies mensen en geef de groep daarna een naam.",
  "help.q3": "Wat zijn communities?",
  "help.a3": "Een community heeft een aankondigingskanaal waarin alleen de beheerders posten, en alle groepen die de leden starten. Word lid van een community via Communities.",
  "help.q4": "Hoe werken geplande oproepen?",
  "help.a4": "Open Oproepen en tik op Inplannen, of tik op Inplannen in iemands info. Kies wie, een dag en een tijd. Parley herinnert u er vijf minuten van tevoren aan, en de oproep start vanaf de kaart onder Aankomend.",
  "help.q5": "Hoe werken groepsoproepen?",
  "help.a5": "Tik in een groep op de belknop. Een spraak- of video-oproep belt iedereen in de groep die beschikbaar is; een spraakchat belt niemand en anderen doen mee wanneer ze willen. Iedereen in de groep kan via de banner boven in de chat deelnemen aan een lopende oproep. Maximaal 64 mensen.",
  "help.q6": "Hoe verberg ik een chat?",
  "help.a6": "Open het infoscherm en zet Chatvergrendeling aan. De chat gaat naar Vergrendelde chats bovenaan in Chats, die u met uw pincode opent.",
  "help.version": "Parley {version}", // en
  "home.pick": "Kies een onderdeel om de instellingen ervan te zien en te wijzigen.",
  "chats.theme": "Chatthema",
  "wallpaper.plain": "Effen",
  "wallpaper.photo": "Uw foto",
  "wallpaper.upload": "Foto uploaden",
  "wallpaper.change": "Foto wijzigen",
  "wallpaper.uploading": "Foto wordt geüpload…",
  "wallpaper.photoSet": "Foto ingesteld als chatthema",
  "wallpaper.photoRemoved": "Foto verwijderd",
  "wallpaper.remove": "Foto verwijderen",
  "privacy.seen": "Wat anderen zien",
  "privacy.seenNote": "Mijn contacten zijn mensen met wie u heeft gechat of gebeld.",
  "privacy.everyoneSub": "Iedereen op Parley",
  "privacy.contactsSub": "Mensen met wie u heeft gechat of gebeld",
  "privacy.hiddenSub": "Voor iedereen verborgen",
  "privacy.noAddSub": "Niemand kan u toevoegen",
  "privacy.photoNote": "Wie uw foto niet kan zien, ziet uw initialen.",
  "privacy.blockedTitle": "Geblokkeerd",
  "privacy.blockedNote": "Geblokkeerde personen kunnen u geen berichten sturen, u niet bellen en uw profiel niet zien.",
  "privacy.howToBlock": "Om iemand te blokkeren, opent u diens chatinfo.",
  "privacy.unblock": "Deblokkeren",
  "privacy.unblockName": "{name} deblokkeren",
  "notify.style": "Meldingsstijl",
  "home.invite": "Nodig een vriend uit",
  "home.inviteSub": "Stuur iemand de link naar Parley",
  "home.inviteText": "Doe mee op Parley",
  "help.feedbackSub": "Vertel het team wat goed werkt en wat niet",
  "help.privacy": "Privacybeleid",
  "help.privacySub": "Hoe Parley met je gegevens omgaat",
  "section.manageStorage": "Opslag beheren",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "Als dit uit staat, worden foto’s verkleind voordat ze worden verstuurd.",
  "storage.device": "Op dit apparaat",
  "storage.manage": "Opslag beheren",
  "storage.manageSub": "{size} aan media op dit apparaat",
  "storage.manageSubNone": "Nog geen media op dit apparaat bewaard",
  "storage.network": "Netwerk",
  "autoDownload.title": "Media automatisch downloaden",
  "autoDownload.mobile": "Bij gebruik van mobiele data",
  "autoDownload.wifi": "Bij verbinding met wifi",
  "autoDownload.none": "Geen media",
  "autoDownload.all": "Alle media",
  "autoDownload.photos": "Foto’s",
  "autoDownload.audio": "Audio", // en
  "autoDownload.videos": "Video’s",
  "autoDownload.documents": "Documenten",
  "autoDownload.audioSub": "Spraakberichten en audiobestanden",
  "autoDownload.documentsSub": "Bewaard op dit apparaat, zodat ze direct openen",
  "autoDownload.note": "Uw eigen media worden altijd getoond. Computers tellen altijd als wifi.",
  "autoDownload.sheetNote": "Wat is aangevinkt, wordt op dit netwerk automatisch gedownload. De rest wacht op een tik.",
  "quality.title": "Uploadkwaliteit van media",
  "quality.row": "Foto’s en video’s",
  "quality.standard": "Standaardkwaliteit",
  "quality.standardSub": "Kleiner en sneller te versturen, het beste voor mobiele data",
  "quality.hd": "HD-kwaliteit",
  "quality.hdSub": "Scherper en ongeveer vier keer groter",
  "quality.note": "Elke foto en video kan nog steeds anders: tik op HD voordat u verstuurt.",
  "manage.onDevice": "Media op dit apparaat",
  "manage.legendMedia": "Media", // en
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Opslag die deze browser aan Parley geeft: {media} aan media, {other} aan overige gegevens, {free} vrij",
  "manage.honest": "Verwijderen hier maakt alleen ruimte vrij op dit apparaat. Bestanden worden opnieuw gedownload wanneer u ze opent.",
  "manage.review": "Items bekijken en verwijderen",
  "manage.large": "Groter dan 5 MB",
  "manage.chats": "Chats", // en
  "manage.statuses": "Statusupdates",
  "manage.other": "Other media",
  "manage.otherSub": "Uit chats die deze browser de laatste tijd niet heeft geopend",
  "manage.count_one": "{count} bestand · {size}",
  "manage.count_other": "{count} bestanden · {size}",
  "manage.files_one": "{count} bestand",
  "manage.files_other": "{count} bestanden",
  "manage.emptyTitle": "Hier is nog niets bewaard",
  "manage.emptyText": "Media die u opent, wordt op dit apparaat bewaard, zodat het nooit twee keer wordt gedownload.",
  "manage.sort": "Sorteren",
  "manage.largest": "Grootste",
  "manage.newest": "Nieuwste",
  "manage.selectAll": "Alles selecteren",
  "manage.selectNone": "Niets selecteren",
  "manage.selected_one": "{count} geselecteerd · {size}",
  "manage.selected_other": "{count} geselecteerd · {size}",
  "manage.delete": "Van dit apparaat verwijderen",
  "manage.deleteTitle_one": "{count} bestand van dit apparaat verwijderen?",
  "manage.deleteTitle_other": "{count} bestanden van dit apparaat verwijderen?",
  "manage.deleteBody": "Ze blijven in de chat staan. Ze worden opnieuw van de server van Parley gedownload wanneer u ze opent.",
  "manage.freeUp": "Ruimte vrijmaken",
  "manage.freeUpTitle": "{size} vrijmaken?",
  "manage.freeUpBody": "De berichten blijven staan. De foto’s, video’s, spraakberichten en documenten van deze chat verdwijnen van dit apparaat en worden opnieuw gedownload wanneer u ze opent.",
  "manage.freed": "{size} vrijgemaakt",
  "manage.pick": "{name} selecteren",
  "manage.chatEmpty": "Er staat niets van deze chat op dit apparaat",
  "manage.back": "Terug naar Opslag beheren",
  "manage.file": "Bestand",
  "section.payments": "Betalingen",
  "home.paymentsSub": "Uw UPI-ID voor betaalverzoeken",
  "payments.yourId": "Uw UPI-ID",
  "payments.idLabel": "UPI-ID",
  "payments.idPlaceholder": "uwnaam@bank",
  "payments.idInvalid": "Voer een UPI-ID in zoals naam@bank.",
  "payments.nameLabel": "Naam die aan betalers wordt getoond",
  "payments.sealedNote": "Versleuteld voor uw eigen apparaten. Anderen zien het alleen op betaalkaarten die u hen stuurt.",
  "payments.saved": "UPI-ID opgeslagen",
  "payments.cantSave": "Dit apparaat kan het nog niet opslaan. Open Parley op een van uw andere apparaten en probeer het daarna opnieuw.",
  "payments.emptyTitle": "Voeg uw UPI-ID toe",
  "payments.emptyBody": "Zodat mensen u kunnen betalen vanuit een betaalverzoek, in hun eigen UPI-app. Het is versleuteld voor uw apparaten; anderen zien het alleen op de kaarten die u hen stuurt.",
  "payments.add": "UPI-ID toevoegen",
  "payments.change": "UPI-ID wijzigen",
  "payments.shownAs": "Getoond als {name}",
  "payments.idNote": "Betaalverzoeken die u verstuurt, bevatten dit UPI-ID, versleuteld in de kaart.",
  "payments.showQr": "Mijn UPI-QR tonen",
  "payments.showQrSub": "Een code die iedereen kan scannen om u te betalen",
  "payments.qrLabel": "UPI-QR-code om {name} te betalen",
  "payments.qrScan": "Scan met een UPI-app om te betalen",
  "payments.remove": "UPI-ID verwijderen",
  "payments.removeTitle": "Uw UPI-ID verwijderen?",
  "payments.removeBody": "Het wordt van al uw apparaten verwijderd. Kaarten die u al hebt verstuurd, behouden het UPI-ID dat ze bevatten.",
  "payments.lockedTitle": "Opgeslagen op uw andere apparaten",
  "payments.lockedSub": "Versleuteld, zodat alleen uw apparaten het kunnen lezen",
  "payments.lockedNote": "Het verschijnt hier zodra een van uw andere apparaten met Parley open de sleutel naar dit apparaat heeft gestuurd.",
  "payments.lockedForm": "Uw opgeslagen UPI-ID is versleuteld voor uw andere apparaten en kan hier nog niet worden gelezen. Open Parley op een daarvan of typ het hier in.",
  "payments.howTitle": "Hoe betalingen werken",
  "payments.how1": "Bijvoegen → Betaling in een chat vraagt iemand om u te betalen, verdeelt een rekening in een groep of betaalt iemand. Betalen met UPI opent de eigen UPI-app van de betaler met het bedrag al ingevuld; op een computer toont het een UPI-QR-code om te scannen.",
  "payments.how2": "Parley verplaatst geen geld en kan betalingen niet zien. “Ik heb betaald” en “Ontvangen” zijn wat mensen op de kaart aantikken, dus controleer uw UPI-app of bank om zeker te zijn.",
  "payments.how3": "Kaarten zijn eind-tot-eind versleuteld: de server ziet nooit het bedrag, de notitie of iemands UPI-ID.",
  "import.auto": "Elke chat in het bestand wordt in één keer geïmporteerd. Parley vindt uw naam in elke chat.",
  "import.source.whatsapp": "Kies de .zip of .txt die u heeft geëxporteerd",
  "import.source.telegram": "Kies de result.json die u heeft geëxporteerd",
  "chatBackup.downloaded": "Gedownload",
  "chats.callLogKeep": "Bewaren tot verwijderd",
  "chats.callLogKeepSub": "Oproepen blijven staan totdat u ze verwijdert.",
  "chats.callLogDay": "1 dag",
  "chats.callLogDaySub": "Oproepen worden na een dag verwijderd.",
  "chats.callLogWeek": "1 week", // en
  "chats.callLogWeekSub": "Oproepen worden na een week verwijderd.",
  "chats.callLogQuarter": "3 maanden",
  "chats.callLogQuarterSub": "Oproepen worden na drie maanden verwijderd.",
  "data.downloadAction": "Downloaden",
  "data.started": "Download gestart",
  "data.preparing": "Uw download wordt voorbereid",
  "notify.status": "Status", // en
  "notify.statusSub": "Meldingen wanneer iemand u noemt in een statusupdate",
  "notify.outgoingSound": "Geluid voor verzonden berichten",
  "notify.outgoingSoundSub": "Speelt de toon van de chat af wanneer u een bericht verstuurt",
  "security.title": "Beveiliging",
  "security.notify": "Beveiligingsmeldingen",
  "appearance.themeAuto": "Automatisch",
  "appearance.themeNote": "Automatisch volgt de lichte of donkere instelling van uw telefoon.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "Ontvang een melding op uw andere apparaten wanneer er ergens nieuw op uw account wordt ingelogd.",
  "security.alertTitle": "Nieuwe aanmelding bij uw account",
  "security.alertBody": "{device}. Was u dit niet? Log het uit via Instellingen → Gekoppelde apparaten.",
  "strict.group": "Strikte modus",
  "strict.title": "Strikte modus",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "Voor iedereen die doelwit kan zijn: journalisten, activisten, publieke figuren of iemand die wordt lastiggevallen.",
  "strict.onNote": "De instellingen die het heeft gewijzigd, blijven vastgezet zolang het aan staat. Als u het uitzet, staan ze weer zoals ze waren.",
  "strict.held": "De strikte modus bepaalt dit. Zet de modus uit om dit te wijzigen.",
  "strict.heldShort": "Uit zolang de strikte modus aan staat",
  "strict.askTitle": "Strikte modus aanzetten?",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "Beveiligingsmeldingen blijven aan",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "Aanzetten",
  "strict.turnedOn": "Strikte modus staat aan",
  "strict.turnedOff": "De strikte modus staat uit. Uw instellingen zijn weer zoals ze waren.",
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
