import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const nl: Translation<typeof en> = {
  "appLock.biometric": "Ontgrendelen met vingerafdruk of gezicht",
  "appLock.useBiometric": "Vingerafdruk of gezicht gebruiken",
  "appLock.biometricReason": "Parley ontgrendelen",
  "import.media.clear": "Media wissen",
  "import.media.clearTitle": "Media van al je apparaten verwijderen?",
  "import.media.clearText": "De foto's, video's en bestanden in deze chat worden van al je apparaten verwijderd. De berichten blijven staan.",
  "import.media.clearConfirm": "Media wissen",
  "import.media.cleared": "Media verwijderd",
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
  "chats.showUpdates": "Updates tonen",
  "chats.showUpdatesOn": "Updates verschijnen in je chatlijst",
  "chats.showUpdatesOff": "Updates zijn verborgen in je chatlijst",
  "notify.testAlert": "Testmelding versturen",
  "notify.testAlertSub": "Stuurt er één naar elk van je apparaten",
  "notify.testAlertOff": "Zet eerst meldingen hierboven aan",
  "notify.testAlertSend": "Verstuur",
  "notify.testSent": "Testmelding verstuurd. Die zou binnen een paar seconden moeten aankomen.",
  "notify.testNone": "Er is nog geen apparaat ingesteld voor meldingen.",
  "notify.testBody": "Meldingen werken op dit apparaat.",
  "privacy.messagesQuestion": "Wie u berichten kan sturen",
  "privacy.messagesNote": "Someone who can’t message you is told when they try to start a chat.", // en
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
  back: "Terug naar instellingen",
  title: "Instellingen",
  "section.account": "Account",
  "section.privacy": "Privacy",
  "section.devices": "Gekoppelde apparaten",
  "section.chats": "Chats",
  "section.notifications": "Meldingen",
  "section.appearance": "Appearance preferences", // en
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
  "twoStep.setupText": "Add this key to an authenticator app, then enter the six-digit code it shows.", // en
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
  "privacy.lastSeenNote": "Choosing Nobody also hides other people’s last-seen times from you.", // en
  "privacy.photo": "Profielfoto",
  "privacy.photoQuestion": "Wie kan uw profielfoto zien",
  "privacy.about": "Info",
  "privacy.aboutQuestion": "Wie kan uw info-regel zien",
  "privacy.groups": "Groepen",
  "privacy.groupsQuestion": "Wie kan u aan groepen toevoegen",
  "privacy.groupsNote": "Anyone who can’t add you can send you a link to join instead.", // en
  "privacy.calls": "Oproepen",
  "privacy.silenceCalls": "Onbekende bellers stilzetten",
  "privacy.silenceCallsSub": "They don’t ring and show as missed calls.", // en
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
  "devices.browser": "Browser",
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
  "chats.timerNote": "Each chat can change its own timer from its info screen.", // en
  "chats.archive": "Archief",
  "chats.keepArchived": "Chats in het archief houden",
  "chats.keepArchivedOn": "Nieuwe berichten halen ze niet uit het archief",
  "chats.keepArchivedOff": "Nieuwe berichten halen ze terug",
  "chats.links": "Links",
  "chats.linkPreviews": "Linkvoorbeelden",
  "chats.linkPreviewsOn": "Kaartjes voor weblinks in chats",
  "chats.linkPreviewsOff": "Geen kaartjes, en voor links die u verstuurt wordt niets opgehaald",
  "chats.voiceTranscripts": "Transcripties van spraakberichten",
  "chats.voiceTranscriptsOn": "Spraakberichten krijgen een geschreven versie, die met het bericht wordt verstuurd.",
  "chats.voiceTranscriptsOff": "Spraakberichten worden zonder geschreven versie verstuurd.",
  "chats.voiceTranscriptsNote": "Chrome and Edge send the audio to their speech service. Other browsers send no text.", // en
  "chats.linkPreviewsNote": "Parley’s server fetches each link once to make its card.", // en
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
  "notify.blocked": "Geblokkeerd in de sitinstellingen van uw browser",
  "notify.closedUnsupported": "Deze browser kan geen meldingen tonen als Parley gesloten is",
  "notify.messages": "Berichten",
  "notify.messagesSub": "Nieuwe berichten in één-op-één-chats",
  "notify.groups": "Groepen",
  "notify.groupsSub": "Nieuwe berichten in groepen en aankondigingen",
  "notify.calls": "Oproepen",
  "notify.callsSub": "Inkomende spraak- en videooproepen",
  "notify.previews": "Voorvertoningen tonen",
  "notify.previewsSub": "Show the text of new messages in the alert", // en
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
  "tone.pop": "Pop",
  "tone.popHint": "Een kort oplopend piepje",
  "tone.chime": "Belletje",
  "tone.chimeHint": "Drie oplopende tonen",
  "tone.drop": "Druppel",
  "tone.dropHint": "Een vallende waterdruppel",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Opgeslagen voor uw account",
  "storage.chats": "Chats",
  "storage.texts": "Tekstberichten",
  "storage.media": "Foto’s, spraakberichten en stickers",
  "storage.documents": "Documenten",
  "storage.none": "Geen",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Statussen",
  "storage.statusesValue": "{mine} van u · {others} van anderen",
  "storage.calls": "Items in de oproepgeschiedenis",
  "storage.note": "Chats live on Parley’s server, so every device you sign in to shows them.", // en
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
  "help.shortcutsSub": "Zoeken, nieuwe chat, archief, verzenden",
  "help.questions": "Veelgestelde vragen",
  "help.q1": "Hoe vind ik iemand?",
  "help.a1": "Tik in Chats op de knop om te schrijven en zoek op naam, gebruikersnaam of telefoonnummer. Iemand verschijnt alleen als hij een Parley-account heeft.",
  "help.q2": "Hoe start ik een groep?",
  "help.a2": "Tik op de knop om te schrijven, kies Nieuwe groep, kies mensen en geef de groep daarna een naam.",
  "help.q3": "Wat zijn communities?",
  "help.a3": "Een community heeft een aankondigingskanaal waarin alleen de beheerders posten, en alle groepen die de leden starten. Word lid van een community via Communities.",
  "help.q4": "Hoe werken geplande oproepen?",
  "help.q5": "Hoe werken groepsoproepen?",
  "help.q6": "Hoe verberg ik een chat?",
  "help.a6": "Open het infoscherm en zet Chatvergrendeling aan. De chat gaat naar Vergrendelde chats bovenaan in Chats, die u met uw pincode opent.",
  "help.version": "Parley {version}",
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
  "privacy.seenNote": "My contacts are people you’ve chatted or called with.", // en
  "privacy.everyoneSub": "Iedereen op Parley",
  "privacy.contactsSub": "Mensen met wie u heeft gechat of gebeld",
  "privacy.hiddenSub": "Voor iedereen verborgen",
  "privacy.noAddSub": "Niemand kan u toevoegen",
  "privacy.photoNote": "Wie uw foto niet kan zien, ziet uw initialen.",
  "privacy.blockedTitle": "Geblokkeerd",
  "privacy.blockedNote": "Blocked people can’t message, call or see your profile.", // en
  "privacy.howToBlock": "Om iemand te blokkeren, opent u diens chatinfo.",
  "privacy.unblock": "Deblokkeren",
  "privacy.unblockName": "{name} deblokkeren",
  "notify.style": "Meldingsstijl",
  "notify.reactions": "Reacties",
  "notify.reactionsSub": "Wanneer iemand op uw bericht reageert",
  "chats.callLog": "Oproepgeschiedenis",
  "chats.callLogNote": "Older calls are deleted automatically.", // en
  "chats.callLogOff": "Oproepgeschiedenis wordt bewaard tot ze wordt verwijderd",
  "chats.callLogOn": "Oproeplogs worden verwijderd na {length}",
  "chats.fullQuality": "Foto’s in volledige kwaliteit verzenden",
  "chats.fullQualitySub": "Foto’s behouden hun formaat en detail",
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
  "clockOff": "De klok van uw apparaat wijkt {minutes} minuten af, dus de tijden bij de berichten die u verstuurt kunnen onjuist zijn. Zet automatische datum en tijd aan in de instellingen van uw apparaat.",
  "home.invite": "Nodig een vriend uit",
  "home.inviteSub": "Stuur iemand de link naar Parley",
  "home.inviteText": "Doe mee op Parley",
  "help.feedbackSub": "Vertel het team wat goed werkt en wat niet",
  "help.privacy": "Privacybeleid",
  "help.privacySub": "Hoe Parley met je gegevens omgaat",
  "storage.sent": "Verzonden",
  "storage.received": "Ontvangen",
  "storage.mediaSent": "Verzonden foto's, video's, spraakberichten en bestanden",
  "storage.mediaReceived": "Ontvangen foto's, video's, spraakberichten en bestanden",
  "storage.lessData": "Minder data gebruiken voor gesprekken",
  "storage.lessDataOn": "Lagere kwaliteit, minder data",
  "storage.lessDataOff": "Volledige kwaliteit",
  "storage.lessDataNote": "Lowers call quality so calls use less mobile data.", // en
  "storage.usage": "Netwerkgebruik",
  "storage.usageNote": "Counted since {date}. Calls aren’t included.", // en
  "storage.resetUsage": "Reset statistics", // en
  "privacy.protectIp": "IP-adres beschermen in oproepen",
  "privacy.protectIpSub": "Calls go through Parley’s relay, so your IP address stays hidden.", // en
  "privacy.cameraEffects": "Camera-effecten toestaan",
  "privacy.cameraEffectsSub": "Filters and backgrounds in video calls.", // en
  "privacy.callFiltering": "Oproepen van onbekenden",
  "privacy.callFilteringNote": "Calls from your contacts always ring.", // en
  "privacy.filterNever": "Normaal laten overgaan",
  "privacy.filterNeverSub": "Iedereen die u kan bellen, komt gewoon door.",
  "privacy.filterAsk": "Vragen waarom ze bellen",
  "privacy.filterAskSub": "They say who they are and why they’re calling before it rings.", // en
  "help.setupSub": "Uw naam en foto, chats om mee te nemen en meldingen",
  "help.a4": "Open Oproepen en tik op Inplannen, of tik op Inplannen in iemands info. Kies wie, een dag en een tijd. Parley herinnert u er vijf minuten van tevoren aan, en de oproep start vanaf de kaart onder Aankomend.",
  "help.a5": "Tik in een groep op de belknop. Een spraak- of video-oproep belt iedereen in de groep die beschikbaar is; een spraakchat belt niemand en anderen doen mee wanneer ze willen. Iedereen in de groep kan via de banner boven in de chat deelnemen aan een lopende oproep. Maximaal 16 mensen.",
  "locked.note": "Chatvergrendeling houdt chats uit het zicht op uw schermen, en hun meldingen tonen geen namen of tekst. Vergrendelde chats zijn eind-tot-eind versleuteld zoals elke andere chat; de pincode verbergt ze alleen op dit apparaat.",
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
  "data.preparing": "Uw download wordt voorbereid",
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
