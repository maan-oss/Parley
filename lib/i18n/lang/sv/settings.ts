import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const sv: Translation<typeof en> = {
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
  "privacy.messagesQuestion": "Vem kan skicka meddelanden till er",
  "privacy.messagesNote": "Den som inte kan skicka meddelanden till er får veta det när personen försöker starta en chatt.",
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
  "section.chatBackup": "Säkerhetskopia av chattar",
  "chatBackup.row": "Säkerhetskopia av chattar",
  "chatBackup.rowOff": "Av",
  "chatBackup.rowLast": "Senaste säkerhetskopia: {when}",
  "chatBackup.rowNone": "På, den första säkerhetskopian är inte klar",
  "chatBackup.offTitle": "Säkerhetskopiera era chattar",
  "chatBackup.offBody": "Få tillbaka era meddelanden om ni tappar bort eller byter telefon, utan att behöva någon annan enhet. Bara er återställningsnyckel eller åtkomstnyckel kan öppna säkerhetskopian. Det kan inte Parley.",
  "chatBackup.turnOn": "Slå på säkerhetskopiering",
  "chatBackup.onTitle": "Era chattar är säkerhetskopierade",
  "chatBackup.noneYetTitle": "Säkerhetskopiering är på",
  "chatBackup.noneYet": "Den första säkerhetskopian är inte klar än.",
  "chatBackup.lastBackup": "Senaste säkerhetskopia",
  "chatBackup.size": "Storlek",
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Gjord på den här enheten",
  "chatBackup.madeOn": "Gjord på {device}",
  "chatBackup.otherDevice": "{device} gör era säkerhetskopior. Säkerhetskopiera nu för att göra dem på den här enheten i stället.",
  "chatBackup.deviceGone": "Enheten som gjorde era säkerhetskopior har loggats ut. Säkerhetskopiera nu för att fortsätta från den här enheten.",
  "chatBackup.olderOnServer": "Parleys server visar en äldre säkerhetskopia än den senaste som den här enheten gjorde, så det är dags för en ny.",
  "chatBackup.backUpNow": "Säkerhetskopiera nu",
  "chatBackup.preparing": "Krypterar era meddelanden…",
  "chatBackup.backingUp": "Säkerhetskopierar… {percent}",
  "chatBackup.sent": "{size} skickat, krypterat från början till slut",
  "chatBackup.finishing": "Slutför…",
  "chatBackup.doneToast": "Era chattar är säkerhetskopierade.",
  "chatBackup.settings": "Säkerhetskopiera",
  "chatBackup.frequency": "Säkerhetskopiera automatiskt",
  "chatBackup.daily": "Dagligen",
  "chatBackup.dailySub": "En gång om dagen, medan Parley är öppet",
  "chatBackup.weekly": "Varje vecka",
  "chatBackup.weeklySub": "En gång i veckan, medan Parley är öppet",
  "chatBackup.monthly": "Varje månad",
  "chatBackup.monthlySub": "En gång i månaden, medan Parley är öppet",
  "chatBackup.off": "Av",
  "chatBackup.offSub": "Bara när ni trycker på Säkerhetskopiera nu",
  "chatBackup.videos": "Ta med videor",
  "chatBackup.videosOn": "Videor kan spelas upp på en ny telefon",
  "chatBackup.videosOff": "Videor förblir låsta på en ny telefon",
  "chatBackup.wifi": "Säkerhetskopiera bara på Wi-Fi",
  "chatBackup.wifiOn": "Automatiska säkerhetskopior väntar på Wi-Fi",
  "chatBackup.wifiOff": "Automatiska säkerhetskopior använder även mobildata",
  "chatBackup.settingsNote": "En säkerhetskopia innehåller texten i era meddelanden och nycklarna till era foton, videor och dokument. Själva filerna ligger kvar på Parleys server, krypterade, så säkerhetskopian förblir liten.",
  "chatBackup.protection": "Kryptering från början till slut",
  "chatBackup.byKey": "Skyddad med en återställningsnyckel",
  "chatBackup.byKeySub": "Er nyckel med 64 siffror öppnar den",
  "chatBackup.byPasskey": "Skyddad med en åtkomstnyckel",
  "chatBackup.byPasskeySub": "Ert fingeravtryck, ansikte eller skärmlås öppnar den",
  "chatBackup.protectionNote": "Parley kan inte öppna er säkerhetskopia eller återställa dess nyckel. Utan er nyckel eller åtkomstnyckel kan säkerhetskopian inte återställas.",
  "chatBackup.changeTitle": "Ändra skydd",
  "chatBackup.changeKey": "Ändra återställningsnyckel",
  "chatBackup.changeKeySub": "Skaffa en ny nyckel. Den gamla slutar fungera.",
  "chatBackup.usePasskey": "Använd en åtkomstnyckel i stället",
  "chatBackup.usePasskeySub": "Lås upp den med fingeravtryck, ansikte eller skärmlås",
  "chatBackup.useKey": "Använd en återställningsnyckel i stället",
  "chatBackup.useKeySub": "En nyckel med 64 siffror som fungerar på alla telefoner",
  "chatBackup.changeNote": "Er säkerhetskopia krypteras om direkt. Det gamla skyddet slutar fungera när det är klart.",
  "chatBackup.restoreRow": "Återställ från säkerhetskopia",
  "chatBackup.restoreRowSub": "Hämta tillbaka meddelanden från er säkerhetskopia på den här enheten",
  "chatBackup.fileGroup": "Säkerhetskopiefil",
  "chatBackup.fileRow": "Säkerhetskopiefil",
  "chatBackup.turnOff": "Stäng av säkerhetskopiering",
  "chatBackup.turnOffSub": "Tar bort er säkerhetskopia från Parleys server",
  "chatBackup.turnOffTitle": "Stänga av säkerhetskopiering av chattar?",
  "chatBackup.turnOffBody": "Er säkerhetskopia tas bort från Parleys server nu. Meddelandena på era enheter finns kvar.",
  "chatBackup.turnOffAction": "Stäng av",
  "chatBackup.turnedOff": "Säkerhetskopiering av chattar är avstängd. Er säkerhetskopia har tagits bort.",
  "chatBackup.protectTitle": "Skydda er säkerhetskopia",
  "chatBackup.protectBody": "Välj vad som öppnar er säkerhetskopia. Parley kan inte öppna den och kan inte återställa den åt er.",
  "chatBackup.passkeyOption": "Åtkomstnyckel",
  "chatBackup.passkeyOptionSub": "Ert fingeravtryck, ansikte eller skärmlås. Bäst när era åtkomstnycklar följer med er till en ny telefon.",
  "chatBackup.passkeyNo": "Den här webbläsaren kan inte låsa en säkerhetskopia med en åtkomstnyckel.",
  "chatBackup.keyOption": "Återställningsnyckel med 64 siffror",
  "chatBackup.keyOptionSub": "Skriv ner den eller förvara den i en lösenordshanterare. Fungerar på alla telefoner.",
  "chatBackup.recommended": "Rekommenderas",
  "chatBackup.continue": "Fortsätt",
  "chatBackup.keyTitle": "Er återställningsnyckel",
  "chatBackup.keyBody": "Skriv ner den eller spara den på ett säkert ställe, borta från den här telefonen. Ni behöver den för att återställa era chattar, och Parley kan inte visa den igen.",
  "chatBackup.keyAria": "Återställningsnyckel, 16 grupper med 4 siffror",
  "chatBackup.copy": "Kopiera",
  "chatBackup.copied": "Nyckeln kopierades. Klistra in den på ett säkert ställe.",
  "chatBackup.download": "Spara som fil",
  "chatBackup.saved": "Jag har sparat den",
  "chatBackup.group": "Grupp {n}",
  "chatBackup.groupDigits": "Grupp {n}: {digits}",
  "chatBackup.confirmTitle": "Bekräfta er nyckel",
  "chatBackup.confirmBody": "Skriv in grupp {a} och {b} i er återställningsnyckel, så att ni vet att ni har den.",
  "chatBackup.confirmWrong": "Det stämmer inte med er nyckel. Kontrollera de två grupperna och försök igen.",
  "chatBackup.showAgain": "Visa nyckeln",
  "chatBackup.confirm": "Slå på säkerhetskopiering",
  "chatBackup.confirmChange": "Använd den nya nyckeln",
  "chatBackup.passkeyWaiting": "Använd er åtkomstnyckel för att låsa säkerhetskopian…",
  "chatBackup.passkeyName": "Säkerhetskopia av chattar",
  "chatBackup.keyFileTitle": "Parley, säkerhetskopia av chattar: återställningsnyckel för @{handle}",
  "chatBackup.keyFileNote": "Förvara den här på ett säkert ställe, borta från telefonen. Den öppnar säkerhetskopian av era chattar, och Parley kan inte återställa den.",
  "chatBackup.restoreTitle": "Återställ era chattar",
  "chatBackup.restoreFrom": "Säkerhetskopia från {when}",
  "chatBackup.restoreSize": "{size}, gjord på {device}",
  "chatBackup.restoreBody": "Ange återställningsnyckeln som ni sparade när ni slog på säkerhetskopiering.",
  "chatBackup.restorePasskeyBody": "Den här säkerhetskopian är låst med en åtkomstnyckel. Använd den för att återställa era chattar.",
  "chatBackup.keyLabel": "Återställningsnyckel",
  "chatBackup.keyPlaceholder": "64 siffror",
  "chatBackup.keyCount": "{count} av 64 siffror",
  "chatBackup.restore": "Återställ",
  "chatBackup.restorePasskey": "Återställ med åtkomstnyckel",
  "chatBackup.notNow": "Inte nu",
  "chatBackup.checking": "Kontrollerar er nyckel…",
  "chatBackup.downloading": "{got} av {total}",
  "chatBackup.restoring": "Återställer… {percent}",
  "chatBackup.restoredTitle": "Chattarna är återställda",
  "chatBackup.restored_one": "{count} meddelande kom tillbaka från er säkerhetskopia.",
  "chatBackup.restored_other": "{count} meddelanden kom tillbaka från er säkerhetskopia.",
  "chatBackup.restoredNone": "Allt i er säkerhetskopia fanns redan på den här enheten.",
  "chatBackup.restoredNote": "Ett meddelande som kom efter {when} visar ”Väntar på det här meddelandet” tills ni trycker på Fråga igen, så att avsändarens telefon skickar det på nytt.",
  "chatBackup.close": "Klart",
  "chatBackup.unlockTitle": "Säkerhetskopiera från den här enheten",
  "chatBackup.unlockBody": "Ange er återställningsnyckel en gång, så att den här enheten kan göra era säkerhetskopior.",
  "chatBackup.unlockPasskeyBody": "Använd er åtkomstnyckel en gång, så att den här enheten kan göra era säkerhetskopior.",
  "chatBackup.unlock": "Fortsätt",
  "chatBackup.unlockPasskey": "Använd åtkomstnyckel",
  "chatBackup.offerOther": "Ni kan också godkänna den här enheten på en telefon eller dator som är inloggad.",
  "back": "Tillbaka till inställningarna",
  "title": "Inställningar",
  "section.account": "Konto",
  "section.privacy": "Integritet",
  "section.devices": "Länkade enheter",
  "section.chats": "Chattar",
  "section.notifications": "Aviseringar",
  "section.appearance": "Appearance preferences",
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
  "twoStep.setupText": "Lägg till den här nyckeln i en autentiseringsapp och ange sedan den sexsiffriga koden som visas.",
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
  "privacy.lastSeenNote": "Om ni väljer Ingen ser ni inte heller när andra senast var online.",
  "privacy.photo": "Profilfoto",
  "privacy.photoQuestion": "Vem kan se ert profilfoto",
  "privacy.about": "Presentation",
  "privacy.aboutQuestion": "Vem kan se er presentationsrad",
  "privacy.groups": "Grupper",
  "privacy.groupsQuestion": "Vem kan lägga till er i grupper",
  "privacy.groupsNote": "De som inte kan lägga till er kan skicka en länk som ni kan gå med via i stället.",
  "privacy.calls": "Samtal",
  "privacy.callFiltering": "Samtal från okända personer",
  "privacy.callFilteringNote": "Samtal från era kontakter ringer alltid.",
  "privacy.filterNever": "Ring som vanligt",
  "privacy.filterNeverSub": "Alla som kan ringa er kommer fram som vanligt.",
  "privacy.filterAsk": "Fråga varför de ringer",
  "privacy.filterAskSub": "De berättar vilka de är och varför de ringer innan det ringer.",
  "privacy.silenceCalls": "Tysta okända samtalare",
  "privacy.silenceCallsSub": "De ringer inte och visas som missade samtal.",
  "privacy.protectIp": "Skydda IP-adress i samtal",
  "privacy.protectIpSub": "Samtal går via Parleys reläserver, så er IP-adress förblir dold.",
  "privacy.cameraEffects": "Tillåt kameraeffekter",
  "privacy.cameraEffectsSub": "Filter och bakgrunder i videosamtal.",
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
  "chats.timerNote": "Varje chatt kan ändra sin egen timer från infoskärmen.",
  "chats.archive": "Arkiv",
  "chats.keepArchived": "Behåll chattar i arkivet",
  "chats.keepArchivedOn": "Nya meddelanden tar inte ut dem ur arkivet",
  "chats.keepArchivedOff": "Nya meddelanden tar tillbaka dem",
  "chats.showUpdates": "Visa uppdateringar",
  "chats.showUpdatesOn": "Uppdateringar visas i din chattlista",
  "chats.showUpdatesOff": "Uppdateringar är dolda från din chattlista",
  "chats.links": "Länkar",
  "chats.linkPreviews": "Förhandsvisning av länkar",
  "chats.linkPreviewsOn": "Kort för webblänkar i chattar",
  "chats.linkPreviewsOff": "Inga kort, och inget hämtas för länkar ni skickar",
  "chats.voiceTranscripts": "Textning av röstmeddelanden",
  "chats.voiceTranscriptsOn": "Röstmeddelanden får en skriftlig version som skickas med dem.",
  "chats.voiceTranscriptsOff": "Röstmeddelanden skickas utan en skriftlig version.",
  "chats.voiceTranscriptsNote": "Chrome och Edge skickar ljudet till sin taligenkänningstjänst. Andra webbläsare skickar ingen text.",
  "chats.linkPreviewsNote": "Parleys server hämtar varje länk en gång för att skapa kortet.",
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
  "locked.note": "Chattlås håller chattar borta från era skärmar, och deras aviseringar visar inga namn eller texter. Låsta chattar är krypterade från början till slut precis som alla andra chattar; PIN-koden döljer dem bara på den här enheten.",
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
  "notify.testAlert": "Skicka en testavisering",
  "notify.testAlertSub": "Skickar en till varje av dina enheter",
  "notify.testAlertOff": "Aktivera aviseringar ovan först",
  "notify.testAlertSend": "Skicka",
  "notify.testSent": "Testavisering skickad. Den bör komma fram inom några sekunder.",
  "notify.testNone": "Ingen enhet är konfigurerad för aviseringar ännu.",
  "notify.testBody": "Aviseringar fungerar på den här enheten.",
  "notify.blocked": "Blockerat i webbläsarens inställningar för webbplatser",
  "notify.closedUnsupported": "Den här webbläsaren kan inte visa aviseringar när Parley är stängt",
  "notify.messages": "Meddelanden",
  "notify.messagesSub": "Nya meddelanden i chattar mellan två personer",
  "notify.groups": "Grupper",
  "notify.groupsSub": "Nya meddelanden i grupper och annonser",
  "notify.calls": "Samtal",
  "notify.callsSub": "Inkommande röst- och videosamtal",
  "clockOff": "Klockan på din enhet är {minutes} minuter fel, så tiderna på meddelanden du skickar kan vara fel. Slå på automatiskt datum och tid i enhetens inställningar.",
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
  "appLock.biometric": "Lås upp med fingeravtryck eller ansikte",
  "appLock.useBiometric": "Använd fingeravtryck eller ansikte",
  "appLock.biometricReason": "Lås upp Parley",
  "import.media.clear": "Rensa media",
  "import.media.clearTitle": "Ta bort media från alla dina enheter?",
  "import.media.clearText": "Bilderna, videorna och filerna i den här chatten tas bort från alla dina enheter. Meddelandena finns kvar.",
  "import.media.clearConfirm": "Rensa media",
  "import.media.cleared": "Media borttagen",
  "chats.callLog": "Samtalshistorik",
  "chats.fullQuality": "Skicka foton i full kvalitet",
  "chats.fullQualitySub": "Foton behåller sin storlek och detaljer",
  "chats.callLogOff": "Samtalshistoriken sparas tills den raderas",
  "chats.callLogOn": "Samtalsloggar raderas efter {length}",
  "chats.callLogNote": "Äldre samtal tas bort automatiskt.",
  "notify.reactions": "Reaktioner",
  "notify.reactionsSub": "När någon reagerar på ditt meddelande",
  "notify.previews": "Visa förhandsvisningar",
  "notify.previewsSub": "Visa texten i nya meddelanden i aviseringen",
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
  "tone.pop": "Pop", // en
  "tone.popHint": "Ett snabbt stigande pip",
  "tone.chime": "Klocka",
  "tone.chimeHint": "Tre stigande toner",
  "tone.drop": "Droppe",
  "tone.dropHint": "En fallande vattendroppe",
  "tone.silent": "Ljudlös",
  "tone.silentHint": "Inget ljud",
  "storage.saved": "Sparat för ert konto",
  "storage.chats": "Chattar",
  "storage.texts": "Textmeddelanden",
  "storage.media": "Foton, röstmeddelanden och klistermärken",
  "storage.documents": "Dokument",
  "storage.none": "Ingen",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "Statusar",
  "storage.statusesValue": "{mine} era · {others} från andra",
  "storage.calls": "Poster i samtalsloggen",
  "storage.note": "Chattarna ligger på Parleys server, så alla enheter ni loggar in på visar dem.",
  "storage.sent": "Skickat",
  "storage.received": "Mottaget",
  "storage.mediaSent": "Skickade foton, videor, röstmeddelanden och filer",
  "storage.mediaReceived": "Mottagna foton, videor, röstmeddelanden och filer",
  "storage.lessData": "Använd mindre data för samtal",
  "storage.lessDataOn": "Lägre kvalitet, mindre data",
  "storage.lessDataOff": "Full kvalitet",
  "storage.lessDataNote": "Sänker samtalskvaliteten så att samtal använder mindre mobildata.",
  "storage.usage": "Nätverksanvändning",
  "storage.usageNote": "Räknat sedan {date}. Samtal ingår inte.",
  "storage.resetUsage": "Nollställ statistik",
  "storage.power": "Strömsparläge",
  "storage.powerOff": "Av",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Automatiskt",
  "storage.powerNote": "Stoppar det mesta av rörelserna och bilderna så att Parley drar mindre batteri.",
  "storage.powerAutoNote": "Slås på av sig själv när batteriet är under {percent} och inte laddas.",
  "storage.powerAutoNow": "På nu: batteriet är på {percent}.",
  "storage.powerAutoUnknown": "Den här webbläsaren uppger inte hur laddat batteriet är, så Automatiskt förblir avstängt här.",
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
  "help.setupSub": "Ert namn och foto, chattar att ta med och aviseringar",
  "help.shortcutsSub": "Sök, ny chatt, arkiv, skicka",
  "help.questions": "Vanliga frågor",
  "help.q1": "Hur hittar jag någon?",
  "help.a1": "Tryck på skrivknappen i Chattar och sök på namn, användarnamn eller telefonnummer. Någon visas bara om hen har ett Parley-konto.",
  "help.q2": "Hur startar jag en grupp?",
  "help.a2": "Tryck på skrivknappen, välj Ny grupp, välj personer och ge sedan gruppen ett namn.",
  "help.q3": "Vad är gemenskaper?",
  "help.a3": "En gemenskap har en annonskanal som bara dess admins kan skriva i, och alla grupper som medlemmarna startar. Gå med i en från Gemenskaper.",
  "help.q4": "Hur fungerar schemalagda samtal?",
  "help.a4": "Öppna Samtal och tryck på Schemalägg, eller tryck på Schemalägg i någons info. Välj vem, en dag och en tid. Parley påminner er fem minuter innan, och samtalet startar från dess kort under Kommande.",
  "help.q5": "Hur fungerar gruppsamtal?",
  "help.a5": "Tryck på samtalsknappen i en grupp. Ett röst- eller videosamtal ringer till alla i gruppen som är lediga; en röstchatt ringer ingen, och andra går med när de vill. Alla i gruppen kan gå med i ett pågående samtal från bannern högst upp i chatten. Upp till 64 personer.",
  "help.q6": "Hur döljer jag en chatt?",
  "help.a6": "Öppna dess informationsskärm och slå på Chattlås. Den flyttas till Låsta chattar överst i Chattar, som öppnas med er PIN-kod.",
  "help.version": "Parley {version}", // en
  "home.pick": "Välj ett avsnitt för att se och ändra dess inställningar.",
  "chats.theme": "Chatttema",
  "wallpaper.plain": "Enfärgad",
  "wallpaper.photo": "Ert foto",
  "wallpaper.upload": "Ladda upp foto",
  "wallpaper.change": "Byt foto",
  "wallpaper.uploading": "Laddar upp foto…",
  "wallpaper.photoSet": "Fotot angavs som chatttema",
  "wallpaper.photoRemoved": "Fotot togs bort",
  "wallpaper.remove": "Ta bort foto",
  "privacy.seen": "Vad andra ser",
  "privacy.seenNote": "Mina kontakter är personer som ni har chattat eller ringt med.",
  "privacy.everyoneSub": "Vem som helst på Parley",
  "privacy.contactsSub": "Personer som ni har chattat eller ringt med",
  "privacy.hiddenSub": "Dold för alla",
  "privacy.noAddSub": "Ingen kan lägga till er",
  "privacy.photoNote": "Personer som inte kan se ert foto ser era initialer.",
  "privacy.blockedTitle": "Blockerade",
  "privacy.blockedNote": "Blockerade personer kan inte skicka meddelanden till er, ringa er eller se er profil.",
  "privacy.howToBlock": "För att blockera någon, öppna den personens chattinfo.",
  "privacy.unblock": "Avblockera",
  "privacy.unblockName": "Avblockera {name}",
  "notify.style": "Aviseringsstil",
  "home.invite": "Bjud in en vän",
  "home.inviteSub": "Skicka någon länken till Parley",
  "home.inviteText": "Hänga med mig på Parley",
  "help.feedbackSub": "Berätta för teamet vad som fungerar och vad som inte gör det",
  "help.privacy": "Integritetspolicy",
  "help.privacySub": "Så hanterar Parley dina uppgifter",
  "section.manageStorage": "Hantera lagring",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "När det är avstängt görs foton mindre innan de skickas.",
  "storage.device": "På den här enheten",
  "storage.manage": "Hantera lagring",
  "storage.manageSub": "{size} media på den här enheten",
  "storage.manageSubNone": "Ingen media sparad på den här enheten än",
  "storage.network": "Nätverk",
  "autoDownload.title": "Automatisk nedladdning av media",
  "autoDownload.mobile": "Vid användning av mobildata",
  "autoDownload.wifi": "När ansluten till Wi-Fi",
  "autoDownload.none": "Ingen media",
  "autoDownload.all": "All media", // en
  "autoDownload.photos": "Foton",
  "autoDownload.audio": "Ljud",
  "autoDownload.videos": "Videor",
  "autoDownload.documents": "Dokument",
  "autoDownload.audioSub": "Röstmeddelanden och ljudfiler",
  "autoDownload.documentsSub": "Sparas på den här enheten, så de öppnas direkt",
  "autoDownload.note": "Er egen media visas alltid. Datorer räknas alltid som Wi-Fi.",
  "autoDownload.sheetNote": "Det som är ikryssat laddas ner av sig självt på det här nätverket. Allt annat väntar på ett tryck.",
  "quality.title": "Uppladdningskvalitet för media",
  "quality.row": "Foton och videor",
  "quality.standard": "Standardkvalitet",
  "quality.standardSub": "Mindre och snabbare att skicka, bäst på mobildata",
  "quality.hd": "HD-kvalitet",
  "quality.hdSub": "Skarpare, och ungefär fyra gånger större",
  "quality.note": "Varje foto och varje video kan fortfarande gå åt andra hållet: tryck på HD innan ni skickar.",
  "manage.onDevice": "Media på den här enheten",
  "manage.legendMedia": "Media", // en
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Lagring som den här webbläsaren ger Parley: {media} media, {other} övriga data, {free} ledigt",
  "manage.honest": "Att ta bort här frigör bara utrymme på den här enheten. Filerna laddas ner igen när ni öppnar dem.",
  "manage.review": "Granska och ta bort objekt",
  "manage.large": "Större än 5 MB",
  "manage.chats": "Chattar",
  "manage.statuses": "Statusuppdateringar",
  "manage.other": "Other media",
  "manage.otherSub": "Från chattar som den här webbläsaren inte har öppnat på sistone",
  "manage.count_one": "{count} fil · {size}",
  "manage.count_other": "{count} filer · {size}",
  "manage.files_one": "{count} fil",
  "manage.files_other": "{count} filer",
  "manage.emptyTitle": "Inget sparat här än",
  "manage.emptyText": "Media som ni öppnar sparas på den här enheten, så att den aldrig laddas ner två gånger.",
  "manage.sort": "Sortera",
  "manage.largest": "Störst",
  "manage.newest": "Nyast",
  "manage.selectAll": "Markera alla",
  "manage.selectNone": "Avmarkera alla",
  "manage.selected_one": "{count} markerad · {size}",
  "manage.selected_other": "{count} markerade · {size}",
  "manage.delete": "Ta bort från den här enheten",
  "manage.deleteTitle_one": "Ta bort {count} fil från den här enheten?",
  "manage.deleteTitle_other": "Ta bort {count} filer från den här enheten?",
  "manage.deleteBody": "De finns kvar i chatten. De laddas ner igen från Parleys server när ni öppnar dem.",
  "manage.freeUp": "Frigör utrymme",
  "manage.freeUpTitle": "Frigöra {size}?",
  "manage.freeUpBody": "Meddelandena finns kvar. Den här chattens foton, videor, röstmeddelanden och dokument tas bort från den här enheten och laddas ner igen när ni öppnar dem.",
  "manage.freed": "Frigjorde {size}",
  "manage.pick": "Välj {name}",
  "manage.chatEmpty": "Inget från den här chatten finns på den här enheten",
  "manage.back": "Tillbaka till Hantera lagring",
  "manage.file": "Fil",
  "section.payments": "Betalningar",
  "home.paymentsSub": "Ert UPI-ID för betalningsförfrågningar",
  "payments.yourId": "Ert UPI-ID",
  "payments.idLabel": "UPI-ID",
  "payments.idPlaceholder": "dittnamn@bank",
  "payments.idInvalid": "Ange ett UPI-ID som namn@bank.",
  "payments.nameLabel": "Namn som visas för betalare",
  "payments.sealedNote": "Krypterat för era egna enheter. Andra ser det bara på betalkort som ni skickar till dem.",
  "payments.saved": "UPI-ID sparat",
  "payments.cantSave": "Den här enheten kan inte spara det än. Öppna Parley på en av era andra enheter och försök sedan igen.",
  "payments.emptyTitle": "Lägg till ert UPI-ID",
  "payments.emptyBody": "Så att människor kan betala er från en betalningsförfrågan, i sin egen UPI-app. Det är krypterat för era enheter; andra ser det bara på de kort ni skickar till dem.",
  "payments.add": "Lägg till UPI-ID",
  "payments.change": "Ändra UPI-ID",
  "payments.shownAs": "Visas som {name}",
  "payments.idNote": "Betalningsförfrågningar som ni skickar innehåller det här UPI-ID:t, krypterat i kortet.",
  "payments.showQr": "Visa min UPI-QR-kod",
  "payments.showQrSub": "En kod som vem som helst kan skanna för att betala er",
  "payments.qrLabel": "UPI-QR-kod för att betala {name}",
  "payments.qrScan": "Skanna med valfri UPI-app för att betala",
  "payments.remove": "Ta bort UPI-ID",
  "payments.removeTitle": "Ta bort ert UPI-ID?",
  "payments.removeBody": "Det tas bort från alla era enheter. Kort som ni redan har skickat behåller det UPI-ID de innehåller.",
  "payments.lockedTitle": "Sparat på era andra enheter",
  "payments.lockedSub": "Krypterat så att bara era enheter kan läsa det",
  "payments.lockedNote": "Det visas här när en av era andra enheter med Parley öppet har skickat nyckeln till den här.",
  "payments.lockedForm": "Ert sparade UPI-ID är krypterat för era andra enheter och kan inte läsas här än. Öppna Parley på en av dem, eller skriv in det här.",
  "payments.howTitle": "Så fungerar betalningar",
  "payments.how1": "Bifoga → Betalning i en chatt ber någon att betala er, delar en räkning i en grupp eller betalar någon. Betala med UPI öppnar betalarens egen UPI-app med beloppet ifyllt; på en dator visas en UPI-QR-kod att skanna.",
  "payments.how2": "Parley flyttar inte pengar och kan inte se betalningar. ”Jag har betalat” och ”Mottaget” är vad människor trycker på kortet, så kontrollera er UPI-app eller bank för att vara säkra.",
  "payments.how3": "Korten är krypterade från början till slut: servern ser aldrig beloppet, anteckningen eller någons UPI-ID.",
  "import.auto": "Varje chatt i filen kommer in på en gång. Parley hittar ert namn i var och en av dem.",
  "import.source.whatsapp": "Välj den .zip- eller .txt-fil ni exporterade",
  "import.source.telegram": "Välj den result.json-fil ni exporterade",
  "chatBackup.downloaded": "Nedladdad",
  "chats.callLogKeep": "Behåll tills jag tar bort",
  "chats.callLogKeepSub": "Samtal finns kvar tills ni tar bort dem.",
  "chats.callLogDay": "1 dag",
  "chats.callLogDaySub": "Samtal tas bort efter en dag.",
  "chats.callLogWeek": "1 vecka",
  "chats.callLogWeekSub": "Samtal tas bort efter en vecka.",
  "chats.callLogQuarter": "3 månader",
  "chats.callLogQuarterSub": "Samtal tas bort efter tre månader.",
  "data.downloadAction": "Ladda ner",
  "data.started": "Nedladdningen har startat",
  "data.preparing": "Förbereder er nedladdning",
  "notify.status": "Status", // en
  "notify.statusSub": "Aviseringar när någon nämner er i en statusuppdatering",
  "notify.outgoingSound": "Ljud för utgående meddelanden",
  "notify.outgoingSoundSub": "Spelar upp chattens ton när ni skickar ett meddelande",
  "security.title": "Säkerhet",
  "security.notify": "Säkerhetsaviseringar",
  "appearance.themeAuto": "Automatiskt",
  "appearance.themeNote": "Automatiskt följer telefonens ljusa eller mörka inställning.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "Få en avisering på era andra enheter när ert konto loggas in på ett nytt ställe.",
  "security.alertTitle": "Ny inloggning på ert konto",
  "security.alertBody": "{device}. Om det inte var ni, logga ut den under Inställningar → Länkade enheter.",
  "strict.group": "Strikt läge",
  "strict.title": "Strikt läge",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "För alla som kan bli måltavlor: journalister, aktivister, offentliga personer eller någon som utsätts för trakasserier.",
  "strict.onNote": "De inställningar som ändrades hålls fasta medan läget är på. När ni stänger av det återställs de som de var.",
  "strict.held": "Strikt läge styr det här. Stäng av det för att ändra.",
  "strict.heldShort": "Av medan strikt läge är på",
  "strict.askTitle": "Slå på strikt läge?",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "Säkerhetsaviseringar förblir på",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "Slå på",
  "strict.turnedOn": "Strikt läge är på",
  "strict.turnedOff": "Strikt läge är av. Era inställningar är tillbaka som de var.",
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
