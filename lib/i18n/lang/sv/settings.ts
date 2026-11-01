import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const sv: Translation<typeof en> = {
  "appLock.biometric": "Lås upp med fingeravtryck eller ansikte",
  "appLock.useBiometric": "Använd fingeravtryck eller ansikte",
  "appLock.biometricReason": "Lås upp Parley",
  "import.media.clear": "Rensa media",
  "import.media.clearTitle": "Ta bort media från alla dina enheter?",
  "import.media.clearText": "Bilderna, videorna och filerna i den här chatten tas bort från alla dina enheter. Meddelandena finns kvar.",
  "import.media.clearConfirm": "Rensa media",
  "import.media.cleared": "Media borttagen",
  "import.contacts.title": "Kontakter från en fil",
  "import.contacts.text": "Använd en kontaktfil (.vcf) från din telefon, iCloud eller Google Contacts.",
  "import.contacts.choose": "Välj en kontaktfil",
  "import.contacts.count_one": "{count} kontakt med ett nummer",
  "import.contacts.count_other": "{count} kontakter med ett nummer",
  "import.contacts.find": "Hitta i Parley",
  "import.contacts.error": "Den här filen har inga kontakter med ett nummer.",
  "import.row.title": "Importera chattar",
  "import.row.sub": "Ta med chattar från WhatsApp eller Telegram",
  "import.title": "Importerade chattar",
  "import.empty.title": "Inga importerade chattar",
  "import.empty.text": "Chattar du importerar är krypterade från början till slut. De visas på alla dina enheter, och Parley kan inte läsa dem.",
  "import.count_one": "{count} meddelande",
  "import.count_other": "{count} meddelanden",
  "import.files_one": "{count} fil",
  "import.files_other": "{count} filer",
  "import.choose": "Välj en fil",
  "import.another": "Välj en annan fil",
  "import.reading": "Läser filen…",
  "import.review.title": "Välj vad du vill ta med",
  "import.review.text": "Markera chattarna du vill importera. Välj sedan ditt namn i var och en.",
  "import.review.me": "Vilket namn är ditt?",
  "import.review.notSure": "Osäker",
  "import.review.import_one": "Importera {count} chatt",
  "import.review.import_other": "Importera {count} chattar",
  "import.review.none": "Välj en chatt",
  "import.saving": "Importerar… {done} av {total}",
  "import.done.title": "Chattar importerade",
  "import.done.text": "De finns här nu och når dina andra enheter när de synkroniseras.",
  "import.missing_one": "{count} fil fanns inte i exporten, så den kan inte visas.",
  "import.missing_other": "{count} filer fanns inte i exporten, så de kan inte visas.",
  "import.error.notExport": "Det här är inte en export från WhatsApp eller Telegram.",
  "import.error.read": "Parley kunde inte läsa filen.",
  "import.viewer.note": "Krypterat från början till slut. Parley kan inte läsa dessa chattar, och de visas på alla dina enheter.",
  "import.syncing": "Skickar till dina andra enheter…",
  "import.media.missing": "Finns inte i exporten",
  "import.media.open": "Öppna",
  "import.remove": "Ta bort chatt",
  "import.remove.title": "Ta bort den här chatten?",
  "import.remove.text": "Den tas bort från den här enheten och från dina andra enheter. Din exportfil ändras inte.",
  "import.remove.confirm": "Ta bort",
  "import.how.title": "Så exporterar du",
  "import.how.whatsapp": "I WhatsApp öppnar du chatten och väljer Exportera chatt. Välj Inkludera media för att ta med foton och röstmeddelanden, och spara sedan filen.",
  "import.how.telegram": "I Telegram Desktop väljer du Exportera chatthistorik och väljer JSON. Välj sedan filen här.",
  "chats.showUpdates": "Visa uppdateringar",
  "chats.showUpdatesOn": "Uppdateringar visas i din chattlista",
  "chats.showUpdatesOff": "Uppdateringar är dolda från din chattlista",
  "notify.testAlert": "Skicka en testavisering",
  "notify.testAlertSub": "Skickar en till varje av dina enheter",
  "notify.testAlertOff": "Aktivera aviseringar ovan först",
  "notify.testAlertSend": "Skicka",
  "notify.testSent": "Testavisering skickad. Den bör komma fram inom några sekunder.",
  "notify.testNone": "Ingen enhet är konfigurerad för aviseringar ännu.",
  "notify.testBody": "Aviseringar fungerar på den här enheten.",
  "privacy.messagesQuestion": "Vem kan skicka meddelanden till er",
  "privacy.messagesNote": "Someone who can’t message you is told when they try to start a chat.", // en
  "privacy.noMessagesSub": "Ingen kan starta en chatt med er",
  "backup.sub": "Behåll era meddelanden i en fil som bara er lösenfras kan öppna",
  "backup.saveTitle": "Spara en säkerhetskopia",
  "backup.saveBody": "Parley skriver meddelandena som den här webbläsaren har läst till en fil och krypterar den med er lösenfras. Parley sparar inte filen. Om ni tappar bort lösenfrasen går det inte att öppna säkerhetskopian.",
  "backup.passphrase": "Lösenfras",
  "backup.again": "Skriv den igen",
  "backup.save": "Spara säkerhetskopia",
  "backup.saving": "Skapar säkerhetskopian…",
  "backup.saved_one": "Sparade en säkerhetskopia av {count} meddelande.",
  "backup.saved_other": "Sparade en säkerhetskopia av {count} meddelanden.",
  "backup.restoreTitle": "Återställ en säkerhetskopia",
  "backup.restoreBody": "Välj en säkerhetskopiefil och ange dess lösenfras. Meddelandena kommer tillbaka i den här webbläsaren, och sidan laddas om.",
  "backup.file": "Säkerhetskopiefil",
  "backup.restore": "Återställ",
  "backup.restoring": "Återställer…",
  "backup.restored_one": "Återställde {count} meddelande. Laddar om…",
  "backup.restored_other": "Återställde {count} meddelanden. Laddar om…",
  back: "Tillbaka till inställningarna",
  title: "Inställningar",
  "section.account": "Konto",
  "section.privacy": "Integritet",
  "section.devices": "Länkade enheter",
  "section.chats": "Chattar",
  "section.notifications": "Aviseringar",
  "section.appearance": "Appearance preferences", // en
  "section.accessibility": "Tillgänglighet",
  "section.storage": "Era uppgifter",
  "section.help": "Hjälp och om",
  "section.notFound": "Hittades inte",
  "section.missing": "Den inställningssidan finns inte.",
  "appearance.theme": "Tema",
  "appearance.themeLight": "Ljust",
  "appearance.themeDark": "Mörkt",
  "appearance.languageHint": "Menyer och etiketter ändras direkt. Meddelanden behåller språket de skrevs på.",
  "home.aboutEmpty": "Lägg till en presentationsrad",
  "home.accountSub": "Foto, namn, användarnamn, telefonnummer, lösenord, era uppgifter",
  "home.privacySub": "Senast sedd, foto, presentation, grupper, status, läskvitton, blockerade personer",
  "home.devicesSub": "Var ni är inloggade, länka en ny enhet",
  "home.chatsSub": "Nya chattar, arkiv, media, låsta chattar",
  "home.notificationsSub": "Meddelanden, grupper, samtal, meddelandeton",
  "home.accessibilitySub": "Rörelse, textstorlek, kontrast",
  "home.helpSub": "Frågor, tangentbordsgenvägar, vad Parley inte kan ännu",
  "home.signOut": "Logga ut",
  "home.signingOut": "Loggar ut…",
  "home.signOutTitle": "Vill ni logga ut från Parley?",
  "home.signOutBody": "Den här webbläsaren glömmer era chattar och nycklar. Ni kan logga in igen när som helst.",
  "home.signOutAction": "Logga ut",
  "home.signedInAs": "Inloggad som {handle}",
  "account.photoUpdated": "Profilfotot uppdaterades",
  "account.photoRemoved": "Profilfotot togs bort",
  "account.name": "Namn",
  "account.about": "Presentation",
  "account.saveProfile": "Spara profilen",
  "account.profileSaved": "Profilen sparades",
  "account.saving": "Sparar…",
  "profile.editName": "Redigera namn",
  "profile.editAbout": "Redigera presentation",
  "profile.addAbout": "Skriv en rad om er själva",
  "profile.hint": "Tryck på ert namn, er rad eller er banner för att ändra den.",
  "profile.bannerUpdated": "Bannern uppdaterades",
  "profile.bannerRemoved": "Bannern togs bort",
  "bump.open": "Stöt för att dela",
  "bump.title": "Stöt för att dela",
  "bump.listenTitle": "För telefonerna mot varandra",
  "bump.timeout": "Ingen telefon kom tillräckligt nära",
  "bump.again": "Försök igen",
  "bump.noSound": "Den här webbläsaren kan inte dela med ljud",
  "bump.micOff": "Tillåt mikrofonen så att Parley kan använda stöt",
  "bump.save": "Spara kontakt",
  "bump.notNow": "Inte nu",
  "bump.saved": "Sparad bland era kontakter",
  "username.title": "Användarnamn",
  "username.changed": "Ert användarnamn är nu {handle}",
  "username.wait": "Ni ändrade ert användarnamn nyligen. Ni kan ändra det igen den {date}.",
  "username.invalid": "Använd 3 till 24 gemener, siffror, punkter eller understreck.",
  "username.rules": "3 till 24 gemener, siffror, punkter eller understreck. Ni kan ändra det en gång var 14:e dag.",
  "username.change": "Ändra användarnamn",
  "phone.title": "Telefonnummer",
  "phone.placeholder": "Valfritt, t.ex. +61 400 000 000",
  "phone.hint": "Andra kan hitta er via nummer när de söker på Parley. Ert nummer visas aldrig för någon i sökresultaten.",
  "phone.save": "Spara numret",
  "phone.saved": "Telefonnumret sparades",
  "phone.removed": "Telefonnumret togs bort",
  "password.title": "Lösenord",
  "password.mismatch": "De nya lösenorden stämmer inte överens.",
  "password.changed": "Lösenordet ändrades. Andra enheter loggades ut.",
  "password.current": "Nuvarande lösenord",
  "password.newPlaceholder": "Nytt lösenord ({min} tecken eller fler)",
  "password.new": "Nytt lösenord",
  "password.againPlaceholder": "Skriv det nya lösenordet igen",
  "password.confirm": "Bekräfta nytt lösenord",
  "password.changing": "Ändrar…",
  "password.change": "Ändra lösenord",
  "twoStep.title": "Tvåstegsverifiering",
  "passkeys.title": "Åtkomstnycklar",
  "passkeys.intro": "Logga in med ert fingeravtryck, ansikte eller skärmlås i stället för ert lösenord.",
  "passkeys.none": "Inga åtkomstnycklar än.",
  "passkeys.addedOn": "Tillagd {date}",
  "passkeys.lastUsed": "Senast använd {date}",
  "passkeys.neverUsed": "Inte använd än",
  "passkeys.namePlaceholder": "Ge den här åtkomstnyckeln ett namn",
  "passkeys.add": "Lägg till en åtkomstnyckel",
  "passkeys.remove": "Ta bort",
  "passkeys.removeTitle": "Vill ni ta bort den här åtkomstnyckeln?",
  "passkeys.removeText": "Ni kommer inte längre att kunna logga in med den.",
  "passkeys.removed": "Åtkomstnyckeln togs bort",
  "passkeys.added": "Åtkomstnyckeln lades till",
  "passkeys.unsupported": "Den här webbläsaren kan inte använda åtkomstnycklar.",
  "passkeys.defaultName": "Åtkomstnyckel",
  "twoStep.turnedOn": "Tvåstegsverifiering är på",
  "twoStep.turnedOff": "Tvåstegsverifiering är av",
  "twoStep.checking": "Kontrollerar…",
  "twoStep.onText": "På. Inloggning kräver en kod från er autentiseringsapp.",
  "twoStep.yourPassword": "Ert lösenord",
  "twoStep.passwordLabel": "Lösenord för att stänga av tvåstegsverifieringen",
  "twoStep.turnOff": "Stäng av",
  "twoStep.turnOffButton": "Stäng av tvåstegsverifiering",
  "twoStep.setupText": "Add this key to an authenticator app, then enter the six-digit code it shows.", // en
  "twoStep.copyKey": "Kopiera installationsnyckeln",
  "twoStep.keyCopied": "Installationsnyckeln kopierades",
  "twoStep.codePlaceholder": "Sexsiffrig kod",
  "twoStep.codeLabel": "Kod från er app",
  "twoStep.turnOn": "Slå på",
  "twoStep.offText": "Av. Lägg till ett andra steg för att logga in från en ny enhet.",
  "twoStep.setUp": "Ställ in",
  "recovery.title": "Återställningskod",
  "recovery.created": "En ny återställningskod skapades. Den gamla fungerar inte längre.",
  "recovery.text": "Använd den här koden tillsammans med ert användarnamn för att återställa ett glömt lösenord. Om ni skapar en ny kod slutar den gamla att fungera.",
  "recovery.passwordLabel": "Lösenord för att skapa en ny återställningskod",
  "recovery.createCode": "Skapa ny kod",
  "recovery.createNew": "Skapa en ny återställningskod",
  "recovery.sheetTitle": "Er nya återställningskod",
  "recovery.sheetText": "Skriv upp den och förvara den på ett säkert ställe. Den visas inte igen.",
  "recovery.saved": "Jag har sparat den",
  "data.download": "Ladda ner mina uppgifter",
  "data.downloadSub": "En ZIP-fil med era chattar, samtal, statusar, inställningar och media",
  "deleteAccount.row": "Ta bort kontot",
  "deleteAccount.rowSub": "Tar bort er profil, de chattar ni startade och era uppgifter",
  "deleteAccount.title": "Vill ni ta bort ert konto?",
  "deleteAccount.body": "Det går inte att ångra. Ni lämnar varje grupp, era meddelanden tas bort från era chattar, och era kontakter ser ”Borttaget konto” där ni var.",
  "deleteAccount.name": "Borttaget konto",
  "deleteAccount.passwordLabel": "Lösenord för att ta bort kontot",
  "deleteAccount.keep": "Behåll kontot",
  "deleteAccount.deleting": "Tar bort…",
  "visibility.everyone": "Alla",
  "visibility.contacts": "Mina kontakter",
  "visibility.nobody": "Ingen",
  "privacy.lastSeen": "Senast online",
  "privacy.lastSeenQuestion": "Vem kan se när ni senast var online",
  "privacy.lastSeenNote": "Choosing Nobody also hides other people’s last-seen times from you.", // en
  "privacy.photo": "Profilfoto",
  "privacy.photoQuestion": "Vem kan se ert profilfoto",
  "privacy.about": "Presentation",
  "privacy.aboutQuestion": "Vem kan se er presentationsrad",
  "privacy.groups": "Grupper",
  "privacy.groupsQuestion": "Vem kan lägga till er i grupper",
  "privacy.groupsNote": "Anyone who can’t add you can send you a link to join instead.", // en
  "privacy.calls": "Samtal",
  "privacy.silenceCalls": "Tysta okända samtalare",
  "privacy.silenceCallsSub": "They don’t ring and show as missed calls.", // en
  "privacy.messages": "Meddelanden",
  "privacy.readReceipts": "Läskvitton",
  "privacy.readReceiptsSub": "Blå bockar när ni har läst ett meddelande",
  "privacy.typing": "Indikator för skrivande",
  "privacy.typingSub": "Låt andra se när ni skriver",
  "privacy.blocked": "Blockerade ({count})",
  "privacy.noneBlocked": "Ingen är blockerad",
  "privacy.unknownPerson": "Okänd person",
  "privacy.unblocked": "Avblockerad",
  "devices.title": "Använd Parley i en annan webbläsare",
  "devices.text": "Visa en kod här, skanna eller skriv den där, och tillåt sedan. Inget lösenord behövs i den nya webbläsaren.",
  "devices.signedIn": "Inloggad",
  "devices.thisDevice": "{device} · den här enheten",
  "devices.activeNow": "Aktiv nu · sedan {since}",
  "devices.lastActive": "Senast aktiv {when} · sedan {since}",
  "devices.signOut": "Logga ut {device}",
  "devices.signedOut": "Utloggad från den enheten",
  "devices.othersTitle": "Vill ni logga ut andra enheter?",
  "devices.othersBody": "Överallt utom på den här enheten behöver ni logga in igen.",
  "devices.othersAction": "Logga ut andra",
  "devices.othersDone": "Andra enheter loggades ut",
  "devices.signOutAll": "Logga ut från alla andra enheter",
  "devices.label": "{browser} på {os}",
  "devices.browser": "Webbläsare",
  "devices.unknownOs": "Okänd enhet",
  "timer.off": "Av",
  "timer.offSub": "Meddelandena finns kvar tills någon tar bort dem",
  "timer.24h": "24 timmar",
  "timer.24hSub": "Meddelandena försvinner efter en dag",
  "timer.7d": "7 dagar",
  "timer.7dSub": "Meddelandena försvinner efter en vecka",
  "timer.90d": "90 dagar",
  "timer.90dSub": "Meddelandena försvinner efter tre månader",
  "chats.display": "Visning",
  "chats.enterSends": "Enter skickar",
  "chats.enterSendsSub": "På datorn: Enter skickar, Skift+Enter lägger till en rad",
  "chats.listOpensOn": "Chattlistan öppnas på",
  "chats.newChats": "Nya chattar",
  "chats.timer": "Standardtid för försvinnande meddelanden",
  "chats.timerOffSub": "Av. Nya chattar behåller sina meddelanden",
  "chats.timerOn": "Nya chattar börjar med {length}",
  "chats.timerOff": "Nya chattar behåller sina meddelanden",
  "chats.timerNote": "Each chat can change its own timer from its info screen.", // en
  "chats.archive": "Arkiv",
  "chats.keepArchived": "Behåll chattar i arkivet",
  "chats.keepArchivedOn": "Nya meddelanden tar inte ut dem ur arkivet",
  "chats.keepArchivedOff": "Nya meddelanden tar tillbaka dem",
  "chats.links": "Länkar",
  "chats.linkPreviews": "Förhandsvisning av länkar",
  "chats.linkPreviewsOn": "Kort för webblänkar i chattar",
  "chats.linkPreviewsOff": "Inga kort, och inget hämtas för länkar ni skickar",
  "chats.voiceTranscripts": "Textning av röstmeddelanden",
  "chats.voiceTranscriptsOn": "Röstmeddelanden får en skriftlig version som skickas med dem.",
  "chats.voiceTranscriptsOff": "Röstmeddelanden skickas utan en skriftlig version.",
  "chats.voiceTranscriptsNote": "Chrome and Edge send the audio to their speech service. Other browsers send no text.", // en
  "chats.linkPreviewsNote": "Parley’s server fetches each link once to make its card.", // en
  "chats.history": "Historik",
  "chats.clearAll": "Rensa alla chattar",
  "chats.clearAllSub": "Töms alla chattar. Chattarna finns kvar i er lista.",
  "chats.clearAllTitle": "Vill ni rensa alla chattar?",
  "chats.clearAllBody": "Alla meddelanden tas bort från era chattar. Grupper och kontakter finns kvar.",
  "chats.clearAllAction": "Rensa alla",
  "chats.cleared": "Alla chattar rensades",
  "locked.count_one": "{count} chatt, öppnas med er PIN-kod",
  "locked.count_other": "{count} chattar, öppnas med er PIN-kod",
  "locked.none": "Inga är låsta just nu",
  "locked.start": "Lås en chatt från dess informationsskärm för att börja",
  "locked.show": "Visa i chattlistan",
  "locked.showOn": "En rad överst i Chattar",
  "locked.showOff": "Öppna dem bara härifrån",
  "locked.showLabel": "Visa låsta chattar i chattlistan",
  "locked.changePin": "Byt PIN-kod",
  "locked.changePinSub": "PIN-koden som öppnar alla låsta chattar",
  "locked.turnOff": "Stäng av chattlåset",
  "locked.turnOffSub": "Låser upp alla chattar och glömmer PIN-koden",
  "locked.currentPin": "Ange er nuvarande PIN-kod",
  "locked.currentPinHint": "Den ni använder för att öppna låsta chattar.",
  "locked.newPin": "Välj en ny PIN-kod",
  "locked.newPinHint": "4 till 6 siffror.",
  "locked.newPinAgain": "Skriv den nya PIN-koden igen",
  "locked.pinChanged": "PIN-koden ändrades",
  "locked.turnOffHint": "Varje låst chatt går tillbaka till Chattar, och PIN-koden glöms.",
  "locked.turnedOff": "Chattlåset är av. Låsta chattar finns tillbaka i Chattar.",
  "notify.desktopOn": "Aviseringar på datorn är på",
  "notify.stayOff": "Aviseringarna förblir av",
  "notify.pushOn": "Aviseringar är på för den här webbläsaren",
  "notify.pushOff": "Aviseringar är av för den här webbläsaren",
  "notify.closedOn": "På för den här webbläsaren, även när Parley är stängt",
  "notify.closedOff": "Få meddelanden och samtal i den här webbläsaren när Parley är stängt",
  "notify.blocked": "Blockerat i webbläsarens inställningar för webbplatser",
  "notify.closedUnsupported": "Den här webbläsaren kan inte visa aviseringar när Parley är stängt",
  "notify.messages": "Meddelanden",
  "notify.messagesSub": "Nya meddelanden i chattar mellan två personer",
  "notify.groups": "Grupper",
  "notify.groupsSub": "Nya meddelanden i grupper och annonser",
  "notify.calls": "Samtal",
  "notify.callsSub": "Inkommande röst- och videosamtal",
  "notify.previews": "Visa förhandsvisningar",
  "notify.previewsSub": "Show the text of new messages in the alert", // en
  "notify.sounds": "Ljud",
  "notify.soundsSub": "Ett ljud för varje avisering",
  "notify.permGranted": "På medan Parley är öppet i en annan flik",
  "notify.permUnsupported": "Stöds inte i den här webbläsaren",
  "notify.permDefault": "Tillåt aviseringar så att de visas när ni är i något annat",
  "notify.desktop": "Aviseringar på datorn",
  "notify.allow": "Tillåt",
  "notify.on": "På",
  "notify.off": "Av",
  "notify.closed": "Aviseringar när Parley är stängt",
  "notify.sendFor": "Skicka aviseringar för",
  "notify.tone": "Meddelandeton",
  "notify.play": "Spela upp {tone}",
  "notify.toneOn": "Spelas upp när ett meddelande kommer medan Parley är öppet, om chatten inte visas på skärmen eller är avstängd.",
  "notify.toneOff": "Ljudet är av, så meddelanden kommer tyst. Slå på Ljud ovan för att höra den här tonen.",
  "notify.footer": "Aviseringar på datorn visas när Parley är öppet i en flik i bakgrunden. Aviseringar när Parley är stängt ställs in per webbläsare. På iPhone och iPad lägger ni först till Parley på hemskärmen och slår sedan på dem där.",
  "tone.glass": "Glas",
  "tone.glassHint": "Två klara knackningar",
  "tone.pop": "Pop",
  "tone.popHint": "Ett snabbt stigande pip",
  "tone.chime": "Klocka",
  "tone.chimeHint": "Tre stigande toner",
  "tone.drop": "Droppe",
  "tone.dropHint": "En fallande vattendroppe",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Sparat för ert konto",
  "storage.chats": "Chattar",
  "storage.texts": "Textmeddelanden",
  "storage.media": "Foton, röstmeddelanden och klistermärken",
  "storage.documents": "Dokument",
  "storage.none": "Ingen",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Statusar",
  "storage.statusesValue": "{mine} era · {others} från andra",
  "storage.calls": "Poster i samtalsloggen",
  "storage.note": "Chats live on Parley’s server, so every device you sign in to shows them.", // en
  "a11y.motion": "Rörelse och kontrast",
  "a11y.reduceMotion": "Minska rörelse",
  "a11y.reduceMotionSub": "Stäng av de flesta animeringar",
  "a11y.highContrast": "Hög kontrast",
  "a11y.highContrastSub": "Tydligare kanter och text",
  "a11y.textSize": "Textstorlek",
  "a11y.sizeDefault": "Standard",
  "a11y.sizeLarger": "Större",
  "a11y.sizeLargest": "Störst",
  "a11y.textNote": "Texten växer i hela appen.",
  "help.shortcutsSub": "Sök, ny chatt, arkiv, skicka",
  "help.questions": "Vanliga frågor",
  "help.q1": "Hur hittar jag någon?",
  "help.a1": "Tryck på skrivknappen i Chattar och sök på namn, användarnamn eller telefonnummer. Någon visas bara om hen har ett Parley-konto.",
  "help.q2": "Hur startar jag en grupp?",
  "help.a2": "Tryck på skrivknappen, välj Ny grupp, välj personer och ge sedan gruppen ett namn.",
  "help.q3": "Vad är gemenskaper?",
  "help.a3": "En gemenskap har en annonskanal som bara dess admins kan skriva i, och alla grupper som medlemmarna startar. Gå med i en från Gemenskaper.",
  "help.q4": "Hur fungerar schemalagda samtal?",
  "help.q5": "Hur fungerar gruppsamtal?",
  "help.q6": "Hur döljer jag en chatt?",
  "help.a6": "Öppna dess informationsskärm och slå på Chattlås. Den flyttas till Låsta chattar överst i Chattar, som öppnas med er PIN-kod.",
  "help.version": "Parley {version}",
  "home.pick": "Välj ett avsnitt för att se och ändra dess inställningar.",
  // Settings → Chats and the chat-theme sheet (pickers.tsx): the theme row, and a photo of your own as a theme.
  "chats.theme": "Chatttema",
  "wallpaper.plain": "Enfärgad",
  "wallpaper.photo": "Ert foto",
  "wallpaper.upload": "Ladda upp foto",
  "wallpaper.change": "Byt foto",
  "wallpaper.uploading": "Laddar upp foto…",
  "wallpaper.photoSet": "Fotot angavs som chatttema",
  "wallpaper.photoRemoved": "Fotot togs bort",
  "wallpaper.remove": "Ta bort foto",
  // Settings → Privacy: who sees what (each row opens its choices), and the people you’ve blocked.
  "privacy.seen": "Vad andra ser",
  "privacy.seenNote": "My contacts are people you’ve chatted or called with.", // en
  "privacy.everyoneSub": "Vem som helst på Parley",
  "privacy.contactsSub": "Personer som ni har chattat eller ringt med",
  "privacy.hiddenSub": "Dold för alla",
  "privacy.noAddSub": "Ingen kan lägga till er",
  "privacy.photoNote": "Personer som inte kan se ert foto ser era initialer.",
  "privacy.blockedTitle": "Blockerade",
  "privacy.blockedNote": "Blocked people can’t message, call or see your profile.", // en
  "privacy.howToBlock": "För att blockera någon, öppna den personens chattinfo.",
  "privacy.unblock": "Avblockera",
  "privacy.unblockName": "Avblockera {name}",
  "notify.style": "Aviseringsstil",
  "notify.reactions": "Reaktioner",
  "notify.reactionsSub": "När någon reagerar på ditt meddelande",
  "chats.callLog": "Samtalshistorik",
  "chats.callLogNote": "Older calls are deleted automatically.", // en
  "chats.callLogOff": "Samtalshistoriken sparas tills den raderas",
  "chats.callLogOn": "Samtalsloggar raderas efter {length}",
  "chats.fullQuality": "Skicka foton i full kvalitet",
  "chats.fullQualitySub": "Foton behåller sin storlek och detaljer",
  "appLock.title": "Applås",
  "appLock.note": "Kräver en PIN-kod för att öppna Parley på den här enheten. Det är inte telefonens lås. Den sparas bara på den här enheten och låser skärmen; chattarna är kvar som de är.",
  "appLock.onSub": "På. Parley frågar efter sin PIN-kod efter att du varit borta en stund",
  "appLock.offSub": "Av. Parley öppnas utan PIN-kod",
  "appLock.setTitle": "Slå på applås",
  "appLock.turnOn": "Slå på",
  "appLock.on": "Applåset är på",
  "appLock.off": "Applåset är av",
  "appLock.change": "Byt PIN-kod",
  "appLock.changeSub": "Välj en ny PIN-kod för applåset",
  "appLock.changed": "PIN-koden för applåset ändrades",
  "appLock.turnOff": "Stäng av applås",
  "appLock.offHint": "Ange PIN-koden för applåset för att stänga av det",
  "appLock.after": "Lås efter",
  "appLock.now": "Direkt",
  "appLock.oneMinute": "1 minut borta",
  "appLock.fiveMinutes": "5 minuter borta",
  "appLock.newPin": "Ny PIN-kod",
  "appLock.newPinHint": "4 till 6 siffror",
  "appLock.again": "Ange den igen",
  "appLock.currentPin": "Nuvarande PIN-kod",
  "appLock.currentPinHint": "PIN-koden du använder nu",
  "appLock.enter": "Ange din PIN-kod",
  "appLock.lockedHint": "4 till 6 siffror",
  "appLock.lockedTitle": "Parley är låst",
  "appLock.lockedSub": "Ange PIN-koden för applåset för att öppna",
  "appLock.unlock": "Lås upp",
  "clockOff": "Klockan på din enhet är {minutes} minuter fel, så tiderna på meddelanden du skickar kan vara fel. Slå på automatiskt datum och tid i enhetens inställningar.",
  "home.invite": "Bjud in en vän",
  "home.inviteSub": "Skicka någon länken till Parley",
  "home.inviteText": "Hänga med mig på Parley",
  "help.feedbackSub": "Berätta för teamet vad som fungerar och vad som inte gör det",
  "help.privacy": "Integritetspolicy",
  "help.privacySub": "Så hanterar Parley dina uppgifter",
  "storage.sent": "Skickat",
  "storage.received": "Mottaget",
  "storage.mediaSent": "Skickade foton, videor, röstmeddelanden och filer",
  "storage.mediaReceived": "Mottagna foton, videor, röstmeddelanden och filer",
  "storage.lessData": "Använd mindre data för samtal",
  "storage.lessDataOn": "Lägre kvalitet, mindre data",
  "storage.lessDataOff": "Full kvalitet",
  "storage.lessDataNote": "Lowers call quality so calls use less mobile data.", // en
  "storage.usage": "Nätverksanvändning",
  "storage.usageNote": "Counted since {date}. Calls aren’t included.", // en
  "storage.resetUsage": "Reset statistics", // en
  "privacy.protectIp": "Skydda IP-adress i samtal",
  "privacy.protectIpSub": "Calls go through Parley’s relay, so your IP address stays hidden.", // en
  "privacy.cameraEffects": "Tillåt kameraeffekter",
  "privacy.cameraEffectsSub": "Filters and backgrounds in video calls.", // en
  "privacy.callFiltering": "Samtal från okända personer",
  "privacy.callFilteringNote": "Calls from your contacts always ring.", // en
  "privacy.filterNever": "Ring som vanligt",
  "privacy.filterNeverSub": "Alla som kan ringa er kommer fram som vanligt.",
  "privacy.filterAsk": "Fråga varför de ringer",
  "privacy.filterAskSub": "They say who they are and why they’re calling before it rings.", // en
  "help.setupSub": "Ert namn och foto, chattar att ta med och aviseringar",
  "help.a4": "Öppna Samtal och tryck på Schemalägg, eller tryck på Schemalägg i någons info. Välj vem, en dag och en tid. Parley påminner er fem minuter innan, och samtalet startar från dess kort under Kommande.",
  "help.a5": "Tryck på samtalsknappen i en grupp. Ett röst- eller videosamtal ringer till alla i gruppen som är lediga; en röstchatt ringer ingen, och andra går med när de vill. Alla i gruppen kan gå med i ett pågående samtal från bannern högst upp i chatten. Upp till 16 personer.",
  "locked.note": "Chattlås håller chattar borta från era skärmar, och deras aviseringar visar inga namn eller texter. Låsta chattar är krypterade från början till slut precis som alla andra chattar; PIN-koden döljer dem bara på den här enheten.",
  "qr.open": "QR-kod",
  "qr.title": "QR-kod",
  "qr.mine": "Min kod",
  "qr.scan": "Skanna kod",
  "qr.contact": "Parley-kontakt",
  "qr.codeLabel": "QR-kod för att skicka meddelanden till {name} på Parley",
  "qr.private": "Er QR-kod är privat. Alla ni delar den med kan skanna den för att skicka meddelanden till er, även om bara era kontakter kan det.",
  "qr.copyLink": "Kopiera länk",
  "qr.copied": "Länken kopierades",
  "qr.shareText": "Skriv till {name} på Parley",
  "qr.reset": "Återställ QR-kod",
  "qr.resetTitle": "Vill ni återställa er QR-kod?",
  "qr.resetBody": "Er nuvarande QR-kod och länk slutar fungera. Alla som har dem behöver er nya kod.",
  "qr.resetAction": "Återställ",
  "qr.resetDone": "QR-koden återställdes",
  "qr.pointCamera": "Rikta kameran mot en Parley-QR-kod",
  "qr.scanHint": "Skanna någons Parley-QR-kod för att se vem det är och skicka meddelanden till hen.",
  "qr.fromPhoto": "Skanna från ett foto",
  "qr.scanAgain": "Skanna igen",
  "qr.reading": "Läser fotot…",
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
  "data.preparing": "Förbereder er nedladdning",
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
