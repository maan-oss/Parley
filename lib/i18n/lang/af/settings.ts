import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const af: Translation<typeof en> = {
  "import.contacts.title": "Kontakte uit 'n lêer",
  "import.contacts.text": "Gebruik 'n kontaklêer (.vcf) van jou foon, iCloud of Google Contacts.",
  "import.contacts.choose": "Kies 'n kontaklêer",
  "import.contacts.count_one": "{count} kontak met 'n nommer",
  "import.contacts.count_other": "{count} kontakte met 'n nommer",
  "import.contacts.find": "Vind op Parley",
  "import.contacts.error": "Hierdie lêer het geen kontakte met 'n nommer nie.",
  "import.row.title": "Voer klets in",
  "import.row.sub": "Bring klets oor vanaf WhatsApp of Telegram",
  "import.title": "Ingevoerde klets",
  "import.empty.title": "Geen ingevoerde klets nie",
  "import.empty.text": "Klets wat jy invoer, is end-tot-end geënkripteer. Hulle wys op al jou toestelle, en Parley kan hulle nie lees nie.",
  "import.count_one": "{count} boodskap",
  "import.count_other": "{count} boodskappe",
  "import.files_one": "{count} lêer",
  "import.files_other": "{count} lêers",
  "import.choose": "Kies 'n lêer",
  "import.another": "Kies nog 'n lêer",
  "import.reading": "Lees die lêer…",
  "import.review.title": "Kies wat jy wil invoer",
  "import.review.text": "Merk die klets wat jy wil invoer. Kies dan jou naam in elkeen.",
  "import.review.me": "Watter naam is joune?",
  "import.review.notSure": "Nie seker nie",
  "import.review.import_one": "Voer {count} klets in",
  "import.review.import_other": "Voer {count} klets in",
  "import.review.none": "Kies 'n klets",
  "import.saving": "Voer in… {done} van {total}",
  "import.done.title": "Klets ingevoer",
  "import.done.text": "Hulle is nou hier, en hulle bereik jou ander toestelle soos hulle sinkroniseer.",
  "import.missing_one": "{count} lêer was nie in die uitvoer nie, so dit kan nie gewys word nie.",
  "import.missing_other": "{count} lêers was nie in die uitvoer nie, so hulle kan nie gewys word nie.",
  "import.error.notExport": "Dit is nie 'n WhatsApp- of Telegram-uitvoer nie.",
  "import.error.read": "Parley kon nie daardie lêer lees nie.",
  "import.viewer.note": "End-tot-end geënkripteer. Parley kan hierdie kletse nie lees nie, en hulle wys op al jou toestelle.",
  "import.syncing": "Stuur na jou ander toestelle…",
  "import.media.missing": "Nie in die uitvoer nie",
  "import.media.open": "Maak oop",
  "import.remove": "Verwyder klets",
  "import.remove.title": "Verwyder hierdie klets?",
  "import.remove.text": "Dit word van hierdie toestel en van jou ander toestelle verwyder. Jou uitvoerlêer bly onveranderd.",
  "import.remove.confirm": "Verwyder",
  "import.how.title": "Hoe om uit te voer",
  "import.how.whatsapp": "Maak die klets oop in WhatsApp en kies Voer klets uit. Kies Sluit media in om foto's en stemnotas in te sluit, en stoor dan die lêer.",
  "import.how.telegram": "Kies in Telegram Desktop Voer kletsgeskiedenis uit en kies JSON. Kies dan daardie lêer hier.",
  "privacy.messagesQuestion": "Wie kan u boodskappe stuur",
  "privacy.messagesNote": "Iemand wat nie vir u boodskappe kan stuur nie, word ingelig wanneer hulle ’n klets probeer begin.",
  "privacy.noMessagesSub": "Niemand kan ’n klets met u begin nie",
  "backup.sub": "Hou u boodskappe in ’n lêer wat net u wagfrase oopmaak",
  "backup.saveTitle": "Stoor ’n rugsteun",
  "backup.saveBody": "Parley skryf die boodskappe wat hierdie blaaier gelees het in een lêer, en enkripteer dit met u wagfrase. Parley hou nie die lêer nie. As u die wagfrase verloor, kan die rugsteun nie oopgemaak word nie.",
  "backup.passphrase": "Wagfrase",
  "backup.again": "Tik dit weer in",
  "backup.save": "Stoor rugsteun",
  "backup.saving": "Maak tans die rugsteun…",
  "backup.saved_one": "’n Rugsteun van {count} boodskap is gestoor.",
  "backup.saved_other": "’n Rugsteun van {count} boodskappe is gestoor.",
  "backup.restoreTitle": "Herstel ’n rugsteun",
  "backup.restoreBody": "Kies ’n rugsteunlêer en tik die wagfrase in. Die boodskappe kom terug op hierdie blaaier, en die bladsy laai weer.",
  "backup.file": "Rugsteunlêer",
  "backup.restore": "Herstel",
  "backup.restoring": "Herstel tans…",
  "backup.restored_one": "{count} boodskap is herstel. Laai tans weer…",
  "backup.restored_other": "{count} boodskappe is herstel. Laai tans weer…",
  "section.chatBackup": "Klets-rugsteun",
  "chatBackup.row": "Klets-rugsteun",
  "chatBackup.rowOff": "Af",
  "chatBackup.rowLast": "Laaste rugsteun: {when}",
  "chatBackup.rowNone": "Aan, die eerste rugsteun is nog nie klaar nie",
  "chatBackup.offTitle": "Maak ’n rugsteun van u kletse",
  "chatBackup.offBody": "Kry u boodskappe terug as u u foon verloor of verander, sonder dat ’n ander toestel nodig is. Net u herstelsleutel of passkey kan die rugsteun oopmaak. Parley kan nie.",
  "chatBackup.turnOn": "Skakel rugsteun aan",
  "chatBackup.onTitle": "Daar is ’n rugsteun van u kletse",
  "chatBackup.noneYetTitle": "Rugsteun is aan",
  "chatBackup.noneYet": "Die eerste rugsteun is nog nie klaar nie.",
  "chatBackup.lastBackup": "Laaste rugsteun",
  "chatBackup.size": "Grootte",
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Op hierdie toestel gemaak",
  "chatBackup.madeOn": "Op {device} gemaak",
  "chatBackup.otherDevice": "{device} maak u rugsteun. Maak nou ’n rugsteun om dit eerder op hierdie toestel te maak.",
  "chatBackup.deviceGone": "Die toestel wat u rugsteun gemaak het, het afgeteken. Maak nou ’n rugsteun om vanaf hierdie toestel voort te gaan.",
  "chatBackup.olderOnServer": "Parley se bediener wys ’n ouer rugsteun as die laaste een wat hierdie toestel gemaak het, so ’n nuwe een is nou nodig.",
  "chatBackup.backUpNow": "Maak nou rugsteun",
  "chatBackup.preparing": "U boodskappe word geënkripteer…",
  "chatBackup.backingUp": "Maak rugsteun… {percent}",
  "chatBackup.sent": "{size} gestuur, end-tot-end geënkripteer",
  "chatBackup.finishing": "Rond af…",
  "chatBackup.doneToast": "Daar is ’n rugsteun van u kletse gemaak.",
  "chatBackup.settings": "Rugsteun",
  "chatBackup.frequency": "Maak outomaties rugsteun",
  "chatBackup.daily": "Daagliks",
  "chatBackup.dailySub": "Een keer per dag, terwyl Parley oop is",
  "chatBackup.weekly": "Weekliks",
  "chatBackup.weeklySub": "Een keer per week, terwyl Parley oop is",
  "chatBackup.monthly": "Maandeliks",
  "chatBackup.monthlySub": "Een keer per maand, terwyl Parley oop is",
  "chatBackup.off": "Af",
  "chatBackup.offSub": "Net wanneer u op Maak nou rugsteun tik",
  "chatBackup.videos": "Sluit video’s in",
  "chatBackup.videosOn": "Video’s speel op ’n nuwe foon",
  "chatBackup.videosOff": "Video’s bly gesluit op ’n nuwe foon",
  "chatBackup.wifi": "Maak net rugsteun oor Wi-Fi",
  "chatBackup.wifiOn": "Outomatiese rugsteun wag vir Wi-Fi",
  "chatBackup.wifiOff": "Outomatiese rugsteun gebruik ook mobiele data",
  "chatBackup.settingsNote": "’n Rugsteun bevat die teks van u boodskappe en die sleutels tot u foto’s, video’s en dokumente. Die lêers self bly geënkripteer op Parley se bediener, so ’n rugsteun bly klein.",
  "chatBackup.protection": "End-tot-end-enkripsie",
  "chatBackup.byKey": "Beskerm met ’n herstelsleutel",
  "chatBackup.byKeySub": "U sleutel van 64 syfers maak dit oop",
  "chatBackup.byPasskey": "Beskerm met ’n passkey",
  "chatBackup.byPasskeySub": "U vingerafdruk, gesig of skermslot maak dit oop",
  "chatBackup.protectionNote": "Parley kan nie u rugsteun oopmaak of die sleutel terugstel nie. Sonder u sleutel of passkey kan die rugsteun nie herstel word nie.",
  "chatBackup.changeTitle": "Verander beskerming",
  "chatBackup.changeKey": "Verander herstelsleutel",
  "chatBackup.changeKeySub": "Kry ’n nuwe sleutel. Die ou een hou op werk.",
  "chatBackup.usePasskey": "Gebruik eerder ’n passkey",
  "chatBackup.usePasskeySub": "Ontsluit dit met u vingerafdruk, gesig of skermslot",
  "chatBackup.useKey": "Gebruik eerder ’n herstelsleutel",
  "chatBackup.useKeySub": "’n Sleutel van 64 syfers wat op enige foon werk",
  "chatBackup.changeNote": "U rugsteun word dadelik weer geënkripteer. Die ou beskerming hou op werk sodra dit klaar is.",
  "chatBackup.restoreRow": "Herstel uit rugsteun",
  "chatBackup.restoreRowSub": "Bring boodskappe uit u rugsteun terug op hierdie toestel",
  "chatBackup.fileGroup": "Rugsteunlêer",
  "chatBackup.fileRow": "Rugsteunlêer",
  "chatBackup.turnOff": "Skakel rugsteun af",
  "chatBackup.turnOffSub": "Vee u rugsteun van Parley se bediener uit",
  "chatBackup.turnOffTitle": "Skakel klets-rugsteun af?",
  "chatBackup.turnOffBody": "U rugsteun word nou van Parley se bediener uitgevee. Die boodskappe op u toestelle bly.",
  "chatBackup.turnOffAction": "Skakel af",
  "chatBackup.turnedOff": "Klets-rugsteun is af. U rugsteun is uitgevee.",
  "chatBackup.protectTitle": "Beskerm u rugsteun",
  "chatBackup.protectBody": "Kies wat u rugsteun oopmaak. Parley kan dit nie oopmaak nie, en kan dit nie vir u terugstel nie.",
  "chatBackup.passkeyOption": "Passkey", // en
  "chatBackup.passkeyOptionSub": "U vingerafdruk, gesig of skermslot. Die beste keuse wanneer u passkeys saam met u na ’n nuwe foon skuif.",
  "chatBackup.passkeyNo": "Hierdie blaaier kan nie ’n rugsteun met ’n passkey sluit nie.",
  "chatBackup.keyOption": "Herstelsleutel van 64 syfers",
  "chatBackup.keyOptionSub": "Skryf dit neer of hou dit in ’n wagwoordbestuurder. Werk op enige foon.",
  "chatBackup.recommended": "Aanbeveel",
  "chatBackup.continue": "Gaan voort",
  "chatBackup.keyTitle": "U herstelsleutel",
  "chatBackup.keyBody": "Skryf dit neer of stoor dit iewers veilig, weg van hierdie foon. U sal dit nodig hê om u kletse te herstel, en Parley kan dit nie weer wys nie.",
  "chatBackup.keyAria": "Herstelsleutel, 16 groepe van 4 syfers",
  "chatBackup.copy": "Kopieer",
  "chatBackup.copied": "Sleutel gekopieer. Plak dit iewers veilig.",
  "chatBackup.download": "Stoor as lêer",
  "chatBackup.saved": "Ek het dit gestoor",
  "chatBackup.group": "Groep {n}",
  "chatBackup.groupDigits": "Groep {n}: {digits}",
  "chatBackup.confirmTitle": "Bevestig u sleutel",
  "chatBackup.confirmBody": "Tik groepe {a} en {b} van u herstelsleutel in, sodat u weet u het dit.",
  "chatBackup.confirmWrong": "Dit stem nie met u sleutel ooreen nie. Gaan daardie twee groepe na en probeer weer.",
  "chatBackup.showAgain": "Wys sleutel",
  "chatBackup.confirm": "Skakel rugsteun aan",
  "chatBackup.confirmChange": "Gebruik die nuwe sleutel",
  "chatBackup.passkeyWaiting": "Gebruik u passkey om die rugsteun te sluit…",
  "chatBackup.passkeyName": "Klets-rugsteun",
  "chatBackup.keyFileTitle": "Parley-klets-rugsteun: herstelsleutel vir @{handle}",
  "chatBackup.keyFileNote": "Hou dit iewers veilig, weg van u foon. Dit maak u klets-rugsteun oop, en Parley kan dit nie terugstel nie.",
  "chatBackup.restoreTitle": "Herstel u kletse",
  "chatBackup.restoreFrom": "Rugsteun van {when}",
  "chatBackup.restoreSize": "{size}, gemaak op {device}",
  "chatBackup.restoreBody": "Voer die herstelsleutel in wat u gestoor het toe u rugsteun aangeskakel het.",
  "chatBackup.restorePasskeyBody": "Hierdie rugsteun is met ’n passkey gesluit. Gebruik dit om u kletse te herstel.",
  "chatBackup.keyLabel": "Herstelsleutel",
  "chatBackup.keyPlaceholder": "64 syfers",
  "chatBackup.keyCount": "{count} van 64 syfers",
  "chatBackup.restore": "Herstel",
  "chatBackup.restorePasskey": "Herstel met passkey",
  "chatBackup.notNow": "Nie nou nie",
  "chatBackup.checking": "Kontroleer u sleutel…",
  "chatBackup.downloading": "{got} van {total}",
  "chatBackup.restoring": "Herstel tans… {percent}",
  "chatBackup.restoredTitle": "Kletse herstel",
  "chatBackup.restored_one": "{count} boodskap het uit u rugsteun teruggekom.",
  "chatBackup.restored_other": "{count} boodskappe het uit u rugsteun teruggekom.",
  "chatBackup.restoredNone": "Alles in u rugsteun was reeds op hierdie toestel.",
  "chatBackup.restoredNote": "’n Boodskap wat ná {when} aangekom het, wys “Wag vir hierdie boodskap” totdat u op Vra weer tik, sodat die sender se foon dit weer stuur.",
  "chatBackup.close": "Klaar",
  "chatBackup.unlockTitle": "Maak rugsteun vanaf hierdie toestel",
  "chatBackup.unlockBody": "Voer u herstelsleutel een keer in, sodat hierdie toestel u rugsteun kan maak.",
  "chatBackup.unlockPasskeyBody": "Gebruik u passkey een keer, sodat hierdie toestel u rugsteun kan maak.",
  "chatBackup.unlock": "Gaan voort",
  "chatBackup.unlockPasskey": "Gebruik passkey",
  "chatBackup.offerOther": "U kan hierdie toestel ook goedkeur op ’n foon of rekenaar wat aangemeld is.",
  "back": "Terug na instellings",
  "title": "Instellings",
  "section.account": "Rekening",
  "section.privacy": "Privaatheid",
  "section.devices": "Gekoppelde toestelle",
  "section.chats": "Kletse",
  "section.notifications": "Kennisgewings",
  "section.appearance": "Appearance preferences",
  "section.accessibility": "Toeganklikheid",
  "section.storage": "U data",
  "section.help": "Hulp en oor",
  "section.notFound": "Nie gevind nie",
  "section.missing": "Daardie instellingsbladsy bestaan nie.",
  "appearance.theme": "Tema",
  "appearance.themeLight": "Lig",
  "appearance.themeDark": "Donker",
  "appearance.languageHint": "Kieslyste en etikette verander dadelik. Boodskappe bly in die taal waarin hulle geskryf is.",
  "home.aboutEmpty": "Voeg ’n oor-reël by",
  "home.accountSub": "Foto, naam, gebruikersnaam, foonnommer, wagwoord, u data",
  "home.privacySub": "Laas gesien, foto, oor, groepe, status, leesbewyse, geblokkeerde mense",
  "home.devicesSub": "Waar u aangemeld is, koppel ’n nuwe toestel",
  "home.chatsSub": "Nuwe kletse, argief, media, gesluite kletse",
  "home.notificationsSub": "Boodskappe, groepe, oproepe, boodskaptoon",
  "home.accessibilitySub": "Beweging, teksgrootte, kontras",
  "home.helpSub": "Vrae, kortpaaie, wat Parley nog nie doen nie",
  "home.signOut": "Meld af",
  "home.signingOut": "Meld tans af…",
  "home.signOutTitle": "Meld af by Parley?",
  "home.signOutBody": "Hierdie blaaier sal u kletse en sleutels vergeet. U kan enige tyd weer aanmeld.",
  "home.signOutAction": "Meld af",
  "home.signedInAs": "Aangemeld as {handle}",
  "account.photoUpdated": "Profielfoto is opgedateer",
  "account.photoRemoved": "Profielfoto is verwyder",
  "account.name": "Naam",
  "account.about": "Oor",
  "account.saveProfile": "Stoor profiel",
  "account.profileSaved": "Profiel is gestoor",
  "account.saving": "Stoor tans…",
  "profile.editName": "Wysig naam",
  "profile.editAbout": "Wysig oor",
  "profile.addAbout": "Voeg ’n reël oor uself by",
  "profile.hint": "Tik op u naam, u reël of u banier om dit te verander.",
  "profile.bannerUpdated": "Banier is opgedateer",
  "profile.bannerRemoved": "Banier is verwyder",
  "qr.open": "QR-kode",
  "qr.title": "QR-kode",
  "qr.mine": "My kode",
  "qr.scan": "Skandeer kode",
  "qr.contact": "Parley-kontak",
  "qr.codeLabel": "QR-kode om {name} op Parley ’n boodskap te stuur",
  "qr.private": "U QR-kode is privaat. Enigiemand met wie u dit deel, kan dit skandeer om u ’n boodskap te stuur, selfs as net u kontakte u boodskappe kan stuur.",
  "qr.copyLink": "Kopieer skakel",
  "qr.copied": "Skakel gekopieer",
  "qr.shareText": "Stuur {name} ’n boodskap op Parley",
  "qr.reset": "Stel QR-kode terug",
  "qr.resetTitle": "Stel u QR-kode terug?",
  "qr.resetBody": "U huidige QR-kode en skakel sal ophou werk. Enigiemand wat dit het, sal u nuwe kode nodig hê.",
  "qr.resetAction": "Stel terug",
  "qr.resetDone": "QR-kode is teruggestel",
  "qr.pointCamera": "Rig die kamera op ’n Parley-QR-kode",
  "qr.scanHint": "Skandeer iemand se Parley-QR-kode om te sien wie dit is en hulle ’n boodskap te stuur.",
  "qr.fromPhoto": "Skandeer vanaf ’n foto",
  "qr.scanAgain": "Skandeer weer",
  "qr.reading": "Lees die foto…",
  "bump.open": "Stamp om te deel",
  "bump.title": "Stamp om te deel",
  "bump.listenTitle": "Raak die foonne teen mekaar",
  "bump.timeout": "Geen foon het naby genoeg gekom nie",
  "bump.again": "Probeer weer",
  "bump.noSound": "Hierdie blaaier kan nie deur klank deel nie",
  "bump.micOff": "Laat die mikrofoon vir Parley toe om te stamp",
  "bump.save": "Stoor kontak",
  "bump.notNow": "Nie nou nie",
  "bump.saved": "Gestoor na u kontakte",
  "username.title": "Gebruikersnaam",
  "username.changed": "U gebruikersnaam is nou {handle}",
  "username.wait": "U het onlangs u gebruikersnaam verander. U kan dit weer op {date} verander.",
  "username.invalid": "Gebruik 3 tot 24 kleinletters, syfers, punte of onderstrepings.",
  "username.rules": "3 tot 24 kleinletters, syfers, punte of onderstrepings. U kan dit een keer elke 14 dae verander.",
  "username.change": "Verander gebruikersnaam",
  "phone.title": "Foonnommer",
  "phone.placeholder": "Opsioneel, bv. +61 400 000 000",
  "phone.hint": "Mense kan u per nommer vind wanneer hulle op Parley soek. U nommer word nooit in soekresultate aan iemand gewys nie.",
  "phone.save": "Stoor nommer",
  "phone.saved": "Foonnommer is gestoor",
  "phone.removed": "Foonnommer is verwyder",
  "password.title": "Wagwoord",
  "password.mismatch": "Die nuwe wagwoorde stem nie ooreen nie.",
  "password.changed": "Wagwoord is verander. Ander toestelle is afgemeld.",
  "password.current": "Huidige wagwoord",
  "password.newPlaceholder": "Nuwe wagwoord ({min} of meer karakters)",
  "password.new": "Nuwe wagwoord",
  "password.againPlaceholder": "Tik die nuwe wagwoord weer in",
  "password.confirm": "Bevestig nuwe wagwoord",
  "password.changing": "Verander tans…",
  "password.change": "Verander wagwoord",
  "twoStep.title": "Tweestapverifikasie",
  "passkeys.title": "Passkeys", // en
  "passkeys.intro": "Meld aan met u vingerafdruk, gesig of skermslot in plaas van u wagwoord.",
  "passkeys.none": "Nog geen passkeys nie.",
  "passkeys.addedOn": "Bygevoeg op {date}",
  "passkeys.lastUsed": "Laas gebruik op {date}",
  "passkeys.neverUsed": "Nog nie gebruik nie",
  "passkeys.namePlaceholder": "Noem hierdie passkey",
  "passkeys.add": "Voeg ’n passkey by",
  "passkeys.remove": "Verwyder",
  "passkeys.removeTitle": "Verwyder hierdie passkey?",
  "passkeys.removeText": "U sal nie meer met dit kan aanmeld nie.",
  "passkeys.removed": "Passkey is verwyder",
  "passkeys.added": "Passkey is bygevoeg",
  "passkeys.unsupported": "Hierdie blaaier kan nie passkeys gebruik nie.",
  "passkeys.defaultName": "Passkey", // en
  "twoStep.turnedOn": "Tweestapverifikasie is aan",
  "twoStep.turnedOff": "Tweestapverifikasie is af",
  "twoStep.checking": "Kontroleer…",
  "twoStep.onText": "Aan. Aanmelding benodig ’n kode van u verifikasie-app.",
  "twoStep.yourPassword": "U wagwoord",
  "twoStep.passwordLabel": "Wagwoord om tweestap af te skakel",
  "twoStep.turnOff": "Skakel af",
  "twoStep.turnOffButton": "Skakel tweestap af",
  "twoStep.setupText": "Voeg hierdie sleutel by ’n verifikasieprogram en voer dan die sesyfer-kode in wat dit wys.",
  "twoStep.copyKey": "Kopieer opstelsleutel",
  "twoStep.keyCopied": "Opstelsleutel is gekopieer",
  "twoStep.codePlaceholder": "Sescyfferkode",
  "twoStep.codeLabel": "Kode uit u app",
  "twoStep.turnOn": "Skakel aan",
  "twoStep.offText": "Af. Voeg ’n tweede stap by om vanaf ’n nuwe toestel aan te meld.",
  "twoStep.setUp": "Stel op",
  "recovery.title": "Herstelkode",
  "recovery.created": "Nuwe herstelkode is geskep. Die ou een werk nie meer nie.",
  "recovery.text": "Gebruik hierdie kode saam met u gebruikersnaam om ’n vergete wagwoord terug te stel. As u ’n nuwe kode skep, hou die ou een op werk.",
  "recovery.passwordLabel": "Wagwoord om ’n nuwe herstelkode te skep",
  "recovery.createCode": "Skep nuwe kode",
  "recovery.createNew": "Skep ’n nuwe herstelkode",
  "recovery.sheetTitle": "U nuwe herstelkode",
  "recovery.sheetText": "Skryf dit neer en bewaar dit op ’n veilige plek. Dit sal nie weer gewys word nie.",
  "recovery.saved": "Ek het dit gestoor",
  "data.download": "Laai my data af",
  "data.downloadSub": "’n ZIP van u kletse, oproepe, statusse, instellings en media",
  "deleteAccount.row": "Vee rekening uit",
  "deleteAccount.rowSub": "Verwyder u profiel, kletse wat u begin het en u data",
  "deleteAccount.title": "Vee u rekening uit?",
  "deleteAccount.body": "Dit kan nie ongedaan gemaak word nie. U verlaat elke groep, u boodskappe word uit u kletse verwyder, en u kontakte sien “Uitgevee rekening” waar u was.",
  "deleteAccount.name": "Uitgevee rekening",
  "deleteAccount.passwordLabel": "Wagwoord om rekening uit te vee",
  "deleteAccount.keep": "Hou rekening",
  "deleteAccount.deleting": "Vee tans uit…",
  "visibility.everyone": "Almal",
  "visibility.contacts": "My kontakte",
  "visibility.nobody": "Niemand",
  "privacy.lastSeen": "Laas aanlyn gesien",
  "privacy.lastSeenQuestion": "Wie kan sien wanneer u laas aanlyn was",
  "privacy.lastSeenNote": "As u Niemand kies, word ander mense se laas-gesien-tye ook vir u versteek.",
  "privacy.photo": "Profielfoto",
  "privacy.photoQuestion": "Wie kan u profielfoto sien",
  "privacy.about": "Oor",
  "privacy.aboutQuestion": "Wie kan u oor-reël sien",
  "privacy.groups": "Groepe",
  "privacy.groupsQuestion": "Wie kan u by groepe voeg",
  "privacy.groupsNote": "Enigiemand wat u nie kan byvoeg nie, kan eerder vir u ’n skakel stuur om aan te sluit.",
  "privacy.calls": "Oproepe",
  "privacy.callFiltering": "Oproepe van onbekende mense",
  "privacy.callFilteringNote": "Oproepe van u kontakte lui altyd.",
  "privacy.filterNever": "Lui soos gewoonlik",
  "privacy.filterNeverSub": "Enigiemand wat u kan bel, lui deur.",
  "privacy.filterAsk": "Vra waarom hulle bel",
  "privacy.filterAskSub": "Hulle sê wie hulle is en hoekom hulle bel voordat dit lui.",
  "privacy.silenceCalls": "Demp onbekende bellers",
  "privacy.silenceCallsSub": "Dit lui nie en wys as gemiste oproepe.",
  "privacy.protectIp": "Beskerm IP-adres in oproepe",
  "privacy.protectIpSub": "Oproepe gaan deur Parley se relay, so u IP-adres bly versteek.",
  "privacy.cameraEffects": "Laat kamera-effekte toe",
  "privacy.cameraEffectsSub": "Filters en agtergronde in video-oproepe.",
  "privacy.messages": "Boodskappe",
  "privacy.readReceipts": "Leesbewyse",
  "privacy.readReceiptsSub": "Blou merkers wanneer u ’n boodskap gelees het",
  "privacy.typing": "Tik-aanduiding",
  "privacy.typingSub": "Laat mense sien wanneer u tik",
  "privacy.blocked": "Geblokkeer ({count})",
  "privacy.noneBlocked": "Niemand is geblokkeer nie",
  "privacy.unknownPerson": "Onbekende persoon",
  "privacy.unblocked": "Ontblokkeer",
  "devices.title": "Gebruik Parley op ’n ander blaaier",
  "devices.text": "Wys hier ’n kode, skandeer of tik dit daar in, en laat dit dan toe. Geen wagwoord is nodig op die nuwe blaaier nie.",
  "devices.signedIn": "Aangemeld",
  "devices.thisDevice": "{device} · hierdie toestel",
  "devices.activeNow": "Nou aktief · sedert {since}",
  "devices.lastActive": "Laas aktief {when} · sedert {since}",
  "devices.signOut": "Meld {device} af",
  "devices.signedOut": "Afgemeld van daardie toestel",
  "devices.othersTitle": "Meld ander toestelle af?",
  "devices.othersBody": "Oral behalwe op hierdie toestel sal u weer moet aanmeld.",
  "devices.othersAction": "Meld ander af",
  "devices.othersDone": "Ander toestelle is afgemeld",
  "devices.signOutAll": "Meld af van alle ander toestelle",
  "devices.label": "{browser} op {os}",
  "devices.browser": "Blaaier",
  "devices.unknownOs": "Onbekende toestel",
  "timer.off": "Af",
  "timer.offSub": "Boodskappe bly totdat iemand dit uitvee",
  "timer.24h": "24 uur",
  "timer.24hSub": "Boodskappe verdwyn na een dag",
  "timer.7d": "7 dae",
  "timer.7dSub": "Boodskappe verdwyn na een week",
  "timer.90d": "90 dae",
  "timer.90dSub": "Boodskappe verdwyn na drie maande",
  "chats.display": "Vertoning",
  "chats.enterSends": "Enter stuur",
  "chats.enterSendsSub": "Op die rekenaar: Enter stuur, Shift+Enter voeg ’n reël by",
  "chats.listOpensOn": "Kletslys open op",
  "chats.newChats": "Nuwe kletse",
  "chats.timer": "Verstek verdwynende boodskappe",
  "chats.timerOffSub": "Af. Nuwe kletse hou hul boodskappe",
  "chats.timerOn": "Nuwe kletse begin met {length}",
  "chats.timerOff": "Nuwe kletse hou hul boodskappe",
  "chats.timerNote": "Elke klets kan sy eie timer vanaf sy inligtingskerm verander.",
  "chats.archive": "Argief",
  "chats.keepArchived": "Hou kletse in die argief",
  "chats.keepArchivedOn": "Nuwe boodskappe haal hulle nie uit die argief nie",
  "chats.keepArchivedOff": "Nuwe boodskappe bring hulle terug",
  "chats.showUpdates": "Wys statusse",
  "chats.showUpdatesOn": "Statusse verskyn in jou gesprekslys",
  "chats.showUpdatesOff": "Statusse is versteek in jou gesprekslys",
  "chats.links": "Skakels",
  "chats.linkPreviews": "Skakelvoorskoue",
  "chats.linkPreviewsOn": "Kaartjies vir webskakels in kletse",
  "chats.linkPreviewsOff": "Geen kaartjies nie, en niks word gaan haal vir skakels wat u stuur nie",
  "chats.voiceTranscripts": "Transkripsies van stemboodskappe",
  "chats.voiceTranscriptsOn": "Stemboodskappe kry ’n geskrewe weergawe, saam met hulle gestuur.",
  "chats.voiceTranscriptsOff": "Stemboodskappe word sonder ’n geskrewe weergawe gestuur.",
  "chats.voiceTranscriptsNote": "Chrome en Edge stuur die klank na hul spraakdiens. Ander blaaiers stuur geen teks nie.",
  "chats.linkPreviewsNote": "Parley se bediener haal elke skakel een keer om sy kaartjie te maak.",
  "chats.history": "Geskiedenis",
  "chats.clearAll": "Maak alle kletse leeg",
  "chats.clearAllSub": "Maak elke klets leeg. Die kletse bly in u lys.",
  "chats.clearAllTitle": "Maak alle kletse leeg?",
  "chats.clearAllBody": "Elke boodskap word uit u kletse verwyder. Groepe en kontakte bly.",
  "chats.clearAllAction": "Maak alles leeg",
  "chats.cleared": "Alle kletse is leeggemaak",
  "locked.count_one": "{count} klets, oopgemaak met u PIN",
  "locked.count_other": "{count} kletse, oopgemaak met u PIN",
  "locked.none": "Niks is nou gesluit nie",
  "locked.start": "Sluit ’n klets vanaf sy inligtingskerm om te begin",
  "locked.show": "Wys in kletslys",
  "locked.showOn": "’n Ry bo-aan Kletse",
  "locked.showOff": "Maak hulle net vanaf hier oop",
  "locked.showLabel": "Wys gesluite kletse in die kletslys",
  "locked.changePin": "Verander PIN",
  "locked.changePinSub": "Die PIN wat elke gesluite klets oopmaak",
  "locked.turnOff": "Skakel kletsslot af",
  "locked.turnOffSub": "Ontsluit elke klets en vergeet die PIN",
  "locked.note": "Kletsslot hou kletse uit sig op u skerms, en hul waarskuwings wys geen name of teks nie. Gesluite kletse is end-tot-end geënkripteer soos elke ander klets; die PIN versteek hulle net op hierdie toestel.",
  "locked.currentPin": "Tik u huidige PIN in",
  "locked.currentPinHint": "Die een wat u gebruik om gesluite kletse oop te maak.",
  "locked.newPin": "Kies ’n nuwe PIN",
  "locked.newPinHint": "4 tot 6 syfers.",
  "locked.newPinAgain": "Tik die nuwe PIN weer in",
  "locked.pinChanged": "PIN is verander",
  "locked.turnOffHint": "Elke gesluite klets gaan terug na Kletse, en die PIN word vergeet.",
  "locked.turnedOff": "Kletsslot is af. Gesluite kletse is terug in Kletse.",
  "notify.desktopOn": "Waarskuwings op die rekenaar is aan",
  "notify.stayOff": "Waarskuwings bly af",
  "notify.pushOn": "Waarskuwings is aan vir hierdie blaaier",
  "notify.pushOff": "Waarskuwings is af vir hierdie blaaier",
  "notify.closedOn": "Aan vir hierdie blaaier, selfs wanneer Parley gesluit is",
  "notify.closedOff": "Kry boodskappe en oproepe op hierdie blaaier wanneer Parley gesluit is",
  "notify.testAlert": "Stuur 'n toetswaarskuwing",
  "notify.testAlertSub": "Stuur een na elk van jou toestelle",
  "notify.testAlertOff": "Skakel eers waarskuwings hierbo aan",
  "notify.testAlertSend": "Stuur",
  "notify.testSent": "Toetswaarskuwing gestuur. Dit behoort binne 'n paar sekondes aan te kom.",
  "notify.testNone": "Nog geen toestel is vir waarskuwings opgestel nie.",
  "notify.testBody": "Waarskuwings werk op hierdie toestel.",
  "notify.blocked": "Geblokkeer in u blaaier se webwerfinstellings",
  "notify.closedUnsupported": "Hierdie blaaier kan nie waarskuwings wys terwyl Parley gesluit is nie",
  "notify.messages": "Boodskappe",
  "notify.messagesSub": "Nuwe boodskappe in een-tot-een-kletse",
  "notify.groups": "Groepe",
  "notify.groupsSub": "Nuwe boodskappe in groepe en aankondigings",
  "notify.calls": "Oproepe",
  "notify.callsSub": "Inkomende stem- en video-oproepe",
  "clockOff": "Jou toestel se klok is {minutes} minute verkeerd, so die tye op boodskappe wat jy stuur, kan verkeerd wees. Skakel outomatiese datum en tyd aan in jou toestel se instellings.",
  "appLock.title": "Programslot",
  "appLock.note": "Vra vir ’n PIN om Parley op hierdie toestel oop te maak. Dit is nie jou foon se slot nie. Dit word net op hierdie toestel bewaar, en dit sluit die skerm; die klets bly soos dit is.",
  "appLock.onSub": "Aan. Parley vra vir sy PIN nadat dit weg was",
  "appLock.offSub": "Af. Parley maak oop sonder ’n PIN",
  "appLock.setTitle": "Skakel programslot aan",
  "appLock.turnOn": "Skakel aan",
  "appLock.on": "Programslot is aan",
  "appLock.off": "Programslot is af",
  "appLock.change": "Verander PIN",
  "appLock.changeSub": "Kies ’n nuwe programslot-PIN",
  "appLock.changed": "Programslot-PIN is verander",
  "appLock.turnOff": "Skakel programslot af",
  "appLock.offHint": "Tik die programslot-PIN in om dit af te skakel",
  "appLock.after": "Sluit na",
  "appLock.now": "Dadelik",
  "appLock.oneMinute": "1 minuut weg",
  "appLock.fiveMinutes": "5 minute weg",
  "appLock.newPin": "Nuwe PIN",
  "appLock.newPinHint": "4 tot 6 syfers",
  "appLock.again": "Tik dit weer in",
  "appLock.currentPin": "Huidige PIN",
  "appLock.currentPinHint": "Die PIN wat jy nou gebruik",
  "appLock.enter": "Tik jou PIN in",
  "appLock.lockedHint": "4 tot 6 syfers",
  "appLock.lockedTitle": "Parley is gesluit",
  "appLock.lockedSub": "Tik jou programslot-PIN in om dit oop te maak",
  "appLock.unlock": "Ontsluit",
  "appLock.biometric": "Ontsluit met vingerafdruk of gesig",
  "appLock.useBiometric": "Gebruik vingerafdruk of gesig",
  "appLock.biometricReason": "Ontsluit Parley",
  "import.media.clear": "Vee media uit",
  "import.media.clearTitle": "Verwyder media van al jou toestelle?",
  "import.media.clearText": "Die foto's, video's en lêers in hierdie klets word van al jou toestelle verwyder. Die boodskappe bly.",
  "import.media.clearConfirm": "Vee media uit",
  "import.media.cleared": "Media verwyder",
  "chats.callLog": "Oproepgeskiedenis",
  "chats.fullQuality": "Stuur foto’s in volle gehalte",
  "chats.fullQualitySub": "Foto’s behou hul grootte en detail",
  "chats.callLogOff": "Oproepgeskiedenis word bewaar totdat dit uitgevee word",
  "chats.callLogOn": "Oproeprekords word na {length} uitgevee",
  "chats.callLogNote": "Ouer oproepe word outomaties uitgevee.",
  "notify.reactions": "Reaksies",
  "notify.reactionsSub": "Wanneer iemand op jou boodskap reageer",
  "notify.previews": "Wys voorskoue",
  "notify.previewsSub": "Wys die teks van nuwe boodskappe in die waarskuwing",
  "notify.sounds": "Klanke",
  "notify.soundsSub": "’n Klank by elke waarskuwing",
  "notify.permGranted": "Aan terwyl Parley in ’n ander blad oop is",
  "notify.permUnsupported": "Word nie in hierdie blaaier ondersteun nie",
  "notify.permDefault": "Laat waarskuwings toe om te wys wanneer u elders is",
  "notify.desktop": "Waarskuwings op die rekenaar",
  "notify.allow": "Laat toe",
  "notify.on": "Aan",
  "notify.off": "Af",
  "notify.closed": "Waarskuwings wanneer Parley gesluit is",
  "notify.sendFor": "Stuur my waarskuwings vir",
  "notify.tone": "Boodskaptoon",
  "notify.play": "Speel {tone}",
  "notify.toneOn": "Speel wanneer ’n boodskap aankom terwyl Parley oop is, tensy daardie klets op die skerm is of gedemp is.",
  "notify.toneOff": "Klanke is af, so boodskappe kom stil aan. Skakel Klanke hierbo aan om hierdie toon te hoor.",
  "notify.footer": "Waarskuwings op die rekenaar wys terwyl Parley oop is in ’n agtergrondblad. Waarskuwings wanneer Parley gesluit is, word per blaaier ingestel. Op iPhone en iPad, voeg eers Parley by u tuisskerm, en skakel dit dan daar aan.",
  "tone.glass": "Glas",
  "tone.glassHint": "Twee helder tikke",
  "tone.pop": "Pop", // en
  "tone.popHint": "’n Vinnige opstygende piep",
  "tone.chime": "Klokkespel",
  "tone.chimeHint": "Drie opstygende note",
  "tone.drop": "Druppel",
  "tone.dropHint": "’n Vallende waterdruppel",
  "tone.silent": "Stil",
  "tone.silentHint": "Geen klank",
  "storage.saved": "Gestoor vir u rekening",
  "storage.chats": "Kletse",
  "storage.texts": "Teksboodskappe",
  "storage.media": "Foto’s, stemnotas en plakkers",
  "storage.documents": "Dokumente",
  "storage.none": "Geen",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "Statusse",
  "storage.statusesValue": "{mine} van u · {others} van ander",
  "storage.calls": "Oproeplogboek-inskrywings",
  "storage.note": "Kletse is op Parley se bediener, so elke toestel waarop u aanmeld, wys hulle.",
  "storage.sent": "Gestuur",
  "storage.received": "Ontvang",
  "storage.mediaSent": "Foto's, video's, stemnotas en lêers gestuur",
  "storage.mediaReceived": "Foto's, video's, stemnotas en lêers ontvang",
  "storage.lessData": "Gebruik minder data vir oproepe",
  "storage.lessDataOn": "Laer gehalte, minder data",
  "storage.lessDataOff": "Volle gehalte",
  "storage.lessDataNote": "Verlaag oproepgehalte sodat oproepe minder mobiele data gebruik.",
  "storage.usage": "Netwerkgebruik",
  "storage.usageNote": "Getel sedert {date}. Oproepe is nie ingesluit nie.",
  "storage.resetUsage": "Stel statistiek terug",
  "storage.power": "Kragbesparing",
  "storage.powerOff": "Af",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Outomaties",
  "storage.powerNote": "Stop die meeste beweging en prente sodat Parley minder battery gebruik.",
  "storage.powerAutoNote": "Skakel vanself aan terwyl die battery onder {percent} is en nie laai nie.",
  "storage.powerAutoNow": "Nou aan: die battery is by {percent}.",
  "storage.powerAutoUnknown": "Hierdie blaaier sê nie hoe vol die battery is nie, so Outomaties bly hier af.",
  "a11y.motion": "Beweging en kontras",
  "a11y.reduceMotion": "Verminder beweging",
  "a11y.reduceMotionSub": "Skakel die meeste animasies af",
  "a11y.highContrast": "Hoë kontras",
  "a11y.highContrastSub": "Sterker rande en teks",
  "a11y.textSize": "Teksgrootte",
  "a11y.sizeDefault": "Verstek",
  "a11y.sizeLarger": "Groter",
  "a11y.sizeLargest": "Grootste",
  "a11y.textNote": "Teks word groter oor die program.",
  "help.setupSub": "U naam en foto, kletse om in te voer, en waarskuwings",
  "help.shortcutsSub": "Soek, nuwe klets, argief, stuur",
  "help.questions": "Algemene vrae",
  "help.q1": "Hoe vind ek iemand?",
  "help.a1": "Tik op die opstelknoppie in Kletse en soek volgens naam, gebruikersnaam of foonnommer. Iemand verskyn net as hulle ’n Parley-rekening het.",
  "help.q2": "Hoe begin ek ’n groep?",
  "help.a2": "Tik op die opstelknoppie, kies Nuwe groep, kies mense, en gee dit dan ’n naam.",
  "help.q3": "Wat is gemeenskappe?",
  "help.a3": "’n Gemeenskap bevat ’n aankondigingskanaal waarin net sy admins plaas, en enige groepe wat sy lede begin. Sluit by een aan vanaf Gemeenskappe.",
  "help.q4": "Hoe werk geskeduleerde oproepe?",
  "help.a4": "Maak Oproepe oop en tik op Skeduleer, of tik op Skeduleer in iemand se inligting. Kies wie, ’n dag en ’n tyd. Parley herinner u vyf minute vooraf, en die oproep begin vanaf sy kaart onder Komend.",
  "help.q5": "Hoe werk groepoproepe?",
  "help.a5": "Tik op die oproepknoppie in ’n groep. ’n Stem- of video-oproep bel almal daarin wat beskikbaar is; ’n stemklets bel niemand nie, en ander sluit aan wanneer hulle wil. Enigiemand in die groep kan by ’n oproep wat aan die gang is aansluit vanaf die banier bo-aan die klets. Tot 64 mense.",
  "help.q6": "Hoe verberg ek ’n klets?",
  "help.a6": "Maak sy inligtingskerm oop en skakel Kletsslot aan. Dit skuif na Gesluite kletse bo-aan Kletse, wat met u PIN oopgaan.",
  "help.version": "Parley {version}", // en
  "home.pick": "Kies ’n afdeling om sy instellings te sien en te verander.",
  "chats.theme": "Kletstema",
  "wallpaper.plain": "Eenvoudig",
  "wallpaper.photo": "U foto",
  "wallpaper.upload": "Laai foto op",
  "wallpaper.change": "Verander foto",
  "wallpaper.uploading": "Laai foto op…",
  "wallpaper.photoSet": "Foto is as kletstema gestel",
  "wallpaper.photoRemoved": "Foto is verwyder",
  "wallpaper.remove": "Verwyder foto",
  "privacy.seen": "Wat ander sien",
  "privacy.seenNote": "My kontakte is mense met wie u geklets of gebel het.",
  "privacy.everyoneSub": "Enigiemand op Parley",
  "privacy.contactsSub": "Mense met wie u geklets of gebel het",
  "privacy.hiddenSub": "Vir almal verborge",
  "privacy.noAddSub": "Niemand kan u byvoeg nie",
  "privacy.photoNote": "Mense wat u foto nie kan sien nie, sien u voorletters.",
  "privacy.blockedTitle": "Geblokkeer",
  "privacy.blockedNote": "Geblokkeerde mense kan nie vir u boodskappe stuur, bel of u profiel sien nie.",
  "privacy.howToBlock": "Om iemand te blokkeer, maak hul klets-inligting oop.",
  "privacy.unblock": "Ontblokkeer",
  "privacy.unblockName": "Ontblokkeer {name}",
  "notify.style": "Waarskuwingstyl",
  "home.invite": "Nooi ’n vriend uit",
  "home.inviteSub": "Stuur iemand die skakel na Parley",
  "home.inviteText": "Sluit aan by my op Parley",
  "help.feedbackSub": "Vertel die span wat werk en wat nie werk nie",
  "help.privacy": "Privaatheidsbeleid",
  "help.privacySub": "Hoe Parley jou data hanteer",
  "section.manageStorage": "Bestuur berging",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "As dit af is, word foto’s kleiner gemaak voordat dit gestuur word.",
  "storage.device": "Op hierdie toestel",
  "storage.manage": "Bestuur berging",
  "storage.manageSub": "{size} media op hierdie toestel",
  "storage.manageSubNone": "Nog geen media op hierdie toestel gehou nie",
  "storage.network": "Netwerk",
  "autoDownload.title": "Outomatiese media-aflaai",
  "autoDownload.mobile": "Wanneer mobiele data gebruik word",
  "autoDownload.wifi": "Wanneer met Wi-Fi gekoppel",
  "autoDownload.none": "Geen media",
  "autoDownload.all": "Alle media",
  "autoDownload.photos": "Foto’s",
  "autoDownload.audio": "Klank",
  "autoDownload.videos": "Video’s",
  "autoDownload.documents": "Dokumente",
  "autoDownload.audioSub": "Stemboodskappe en klanklêers",
  "autoDownload.documentsSub": "Op hierdie toestel gehou, so hulle maak dadelik oop",
  "autoDownload.note": "U eie media word altyd gewys. Rekenaars tel altyd as Wi-Fi.",
  "autoDownload.sheetNote": "Wat gemerk is, word vanself op hierdie netwerk afgelaai. Alles anders wag vir ’n tik.",
  "quality.title": "Media-oplaaigehalte",
  "quality.row": "Foto’s en video’s",
  "quality.standard": "Standaardgehalte",
  "quality.standardSub": "Kleiner en vinniger om te stuur, die beste op mobiele data",
  "quality.hd": "HD-gehalte",
  "quality.hdSub": "Skerper, en omtrent vier keer groter",
  "quality.note": "Elke foto en video kan steeds anders gestuur word: tik HD voordat u dit stuur.",
  "manage.onDevice": "Media op hierdie toestel",
  "manage.legendMedia": "Media", // en
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Berging wat hierdie blaaier aan Parley gee: {media} media, {other} ander data, {free} vry",
  "manage.honest": "Om hier uit te vee, maak net spasie op hierdie toestel vry. Lêers word weer afgelaai wanneer u hulle oopmaak.",
  "manage.review": "Hersien en vee items uit",
  "manage.large": "Groter as 5 MB",
  "manage.chats": "Kletse",
  "manage.statuses": "Statusopdaterings",
  "manage.other": "Other media",
  "manage.otherSub": "Uit kletse wat hierdie blaaier onlangs nie oopgemaak het nie",
  "manage.count_one": "{count} lêer · {size}",
  "manage.count_other": "{count} lêers · {size}",
  "manage.files_one": "{count} lêer",
  "manage.files_other": "{count} lêers",
  "manage.emptyTitle": "Nog niks hier gehou nie",
  "manage.emptyText": "Media wat u oopmaak, word op hierdie toestel gehou, so dit word nooit twee keer afgelaai nie.",
  "manage.sort": "Sorteer",
  "manage.largest": "Grootste",
  "manage.newest": "Nuutste",
  "manage.selectAll": "Kies alles",
  "manage.selectNone": "Kies niks",
  "manage.selected_one": "{count} gekies · {size}",
  "manage.selected_other": "{count} gekies · {size}",
  "manage.delete": "Vee van hierdie toestel uit",
  "manage.deleteTitle_one": "Vee {count} lêer van hierdie toestel uit?",
  "manage.deleteTitle_other": "Vee {count} lêers van hierdie toestel uit?",
  "manage.deleteBody": "Hulle bly in die klets. Hulle word weer van Parley se bediener afgelaai wanneer u hulle oopmaak.",
  "manage.freeUp": "Maak spasie vry",
  "manage.freeUpTitle": "Maak {size} vry?",
  "manage.freeUpBody": "Die boodskappe bly. Hierdie klets se foto’s, video’s, stemboodskappe en dokumente verlaat hierdie toestel, en word weer afgelaai wanneer u hulle oopmaak.",
  "manage.freed": "{size} vrygemaak",
  "manage.pick": "Kies {name}",
  "manage.chatEmpty": "Niks uit hierdie klets is op hierdie toestel nie",
  "manage.back": "Terug na Bestuur berging",
  "manage.file": "Lêer",
  "section.payments": "Betalings",
  "home.paymentsSub": "U UPI-ID vir betaalversoeke",
  "payments.yourId": "U UPI-ID",
  "payments.idLabel": "UPI-ID",
  "payments.idPlaceholder": "unaam@bank",
  "payments.idInvalid": "Voer ’n UPI-ID soos naam@bank in.",
  "payments.nameLabel": "Naam wat aan betalers gewys word",
  "payments.sealedNote": "Geënkripteer vir u eie toestelle. Ander sien dit net op betaalkaarte wat u vir hulle stuur.",
  "payments.saved": "UPI-ID gestoor",
  "payments.cantSave": "Hierdie toestel kan dit nog nie stoor nie. Maak Parley op een van u ander toestelle oop en probeer dan weer.",
  "payments.emptyTitle": "Voeg u UPI-ID by",
  "payments.emptyBody": "Sodat mense u kan betaal vanaf ’n betaalversoek, in hul eie UPI-program. Dit is vir u toestelle geënkripteer; ander sien dit net op die kaarte wat u vir hulle stuur.",
  "payments.add": "Voeg UPI-ID by",
  "payments.change": "Verander UPI-ID",
  "payments.shownAs": "Gewys as {name}",
  "payments.idNote": "Betaalversoeke wat u stuur, dra hierdie UPI-ID, geënkripteer in die kaart.",
  "payments.showQr": "Wys my UPI-QR",
  "payments.showQrSub": "’n Kode wat enigiemand kan skandeer om u te betaal",
  "payments.qrLabel": "UPI-QR-kode om {name} te betaal",
  "payments.qrScan": "Skandeer met enige UPI-program om te betaal",
  "payments.remove": "Verwyder UPI-ID",
  "payments.removeTitle": "Verwyder u UPI-ID?",
  "payments.removeBody": "Dit word van al u toestelle verwyder. Kaarte wat u reeds gestuur het, behou die UPI-ID wat hulle dra.",
  "payments.lockedTitle": "Gestoor op u ander toestelle",
  "payments.lockedSub": "Geënkripteer sodat net u toestelle dit kan lees",
  "payments.lockedNote": "Dit verskyn hier sodra een van u ander toestelle met Parley oop die sleutel aan hierdie een gestuur het.",
  "payments.lockedForm": "U gestoorde UPI-ID is vir u ander toestelle geënkripteer en kan nog nie hier gelees word nie. Maak Parley op een daarvan oop, of tik dit hier in.",
  "payments.howTitle": "Hoe betalings werk",
  "payments.how1": "Heg aan → Betaling in ’n klets vra iemand om u te betaal, deel ’n rekening in ’n groep, of betaal iemand. Betaal met UPI maak die betaler se eie UPI-program oop met die bedrag reeds ingevul; op ’n rekenaar wys dit ’n UPI-QR-kode om te skandeer.",
  "payments.how2": "Parley skuif nie geld nie en kan nie betalings sien nie. “Ek het betaal” en “Ontvang” is wat mense op die kaart tik, so kyk in u UPI-program of bank om seker te maak.",
  "payments.how3": "Kaarte is end-tot-end geënkripteer: die bediener sien nooit die bedrag, die nota of iemand se UPI-ID nie.",
  "import.auto": "Elke klets in die lêer word dadelik ingebring. Parley vind u naam in elkeen.",
  "import.source.whatsapp": "Kies die .zip of .txt wat u uitgevoer het",
  "import.source.telegram": "Kies die result.json wat u uitgevoer het",
  "chatBackup.downloaded": "Afgelaai",
  "chats.callLogKeep": "Hou totdat dit uitgevee word",
  "chats.callLogKeepSub": "Oproepe bly totdat u hulle uitvee.",
  "chats.callLogDay": "1 dag",
  "chats.callLogDaySub": "Oproepe word ná ’n dag uitgevee.",
  "chats.callLogWeek": "1 week", // en
  "chats.callLogWeekSub": "Oproepe word ná ’n week uitgevee.",
  "chats.callLogQuarter": "3 maande",
  "chats.callLogQuarterSub": "Oproepe word ná drie maande uitgevee.",
  "data.downloadAction": "Laai af",
  "data.started": "Aflaai het begin",
  "data.preparing": "Maak u aflaai gereed",
  "notify.status": "Status", // en
  "notify.statusSub": "Waarskuwings wanneer iemand u in ’n statusopdatering noem",
  "notify.outgoingSound": "Klank vir uitgaande boodskappe",
  "notify.outgoingSoundSub": "Speel die klets se toon wanneer u ’n boodskap stuur",
  "security.title": "Sekuriteit",
  "security.notify": "Sekuriteitskennisgewings",
  "appearance.themeAuto": "Outomaties",
  "appearance.themeNote": "Outomaties volg u foon se lig- of donkerinstelling.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "Kry ’n waarskuwing op u ander toestelle wanneer u rekening êrens nuut aanmeld.",
  "security.alertTitle": "Nuwe aanmelding by u rekening",
  "security.alertBody": "{device}. As dit nie u was nie, meld dit af in Instellings → Gekoppelde toestelle.",
  "strict.group": "Streng modus",
  "strict.title": "Streng modus",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "Vir enigiemand wat dalk geteiken word: joernaliste, aktiviste, openbare figure, of iemand wat geteister word.",
  "strict.onNote": "Die instellings wat dit verander het, word vasgehou terwyl dit aan is. As u dit afskakel, kom hulle terug soos hulle was.",
  "strict.held": "Streng modus stel dit. Skakel dit af om dit te verander.",
  "strict.heldShort": "Af terwyl streng modus aan is",
  "strict.askTitle": "Skakel streng modus aan?",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "Sekuriteitskennisgewings bly aan",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "Skakel aan",
  "strict.turnedOn": "Streng modus is aan",
  "strict.turnedOff": "Streng modus is af. U instellings is terug soos hulle was.",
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
