import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const af: Translation<typeof en> = {
  "appLock.biometric": "Ontsluit met vingerafdruk of gesig",
  "appLock.useBiometric": "Gebruik vingerafdruk of gesig",
  "appLock.biometricReason": "Ontsluit Parley",
  "import.media.clear": "Vee media uit",
  "import.media.clearTitle": "Verwyder media van al jou toestelle?",
  "import.media.clearText": "Die foto's, video's en lêers in hierdie klets word van al jou toestelle verwyder. Die boodskappe bly.",
  "import.media.clearConfirm": "Vee media uit",
  "import.media.cleared": "Media verwyder",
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
  "chats.showUpdates": "Wys statusse",
  "chats.showUpdatesOn": "Statusse verskyn in jou gesprekslys",
  "chats.showUpdatesOff": "Statusse is versteek in jou gesprekslys",
  "notify.testAlert": "Stuur 'n toetswaarskuwing",
  "notify.testAlertSub": "Stuur een na elk van jou toestelle",
  "notify.testAlertOff": "Skakel eers waarskuwings hierbo aan",
  "notify.testAlertSend": "Stuur",
  "notify.testSent": "Toetswaarskuwing gestuur. Dit behoort binne 'n paar sekondes aan te kom.",
  "notify.testNone": "Nog geen toestel is vir waarskuwings opgestel nie.",
  "notify.testBody": "Waarskuwings werk op hierdie toestel.",
  "privacy.messagesQuestion": "Wie kan u boodskappe stuur",
  "privacy.messagesNote": "Someone who can’t message you is told when they try to start a chat.", // en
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
  back: "Terug na instellings",
  title: "Instellings",
  "section.account": "Rekening",
  "section.privacy": "Privaatheid",
  "section.devices": "Gekoppelde toestelle",
  "section.chats": "Kletse",
  "section.notifications": "Kennisgewings",
  "section.appearance": "Appearance preferences", // en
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
  "passkeys.title": "Passkeys",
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
  "passkeys.defaultName": "Passkey",
  "twoStep.turnedOn": "Tweestapverifikasie is aan",
  "twoStep.turnedOff": "Tweestapverifikasie is af",
  "twoStep.checking": "Kontroleer…",
  "twoStep.onText": "Aan. Aanmelding benodig ’n kode van u verifikasie-app.",
  "twoStep.yourPassword": "U wagwoord",
  "twoStep.passwordLabel": "Wagwoord om tweestap af te skakel",
  "twoStep.turnOff": "Skakel af",
  "twoStep.turnOffButton": "Skakel tweestap af",
  "twoStep.setupText": "Add this key to an authenticator app, then enter the six-digit code it shows.", // en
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
  "privacy.lastSeenNote": "Choosing Nobody also hides other people’s last-seen times from you.", // en
  "privacy.photo": "Profielfoto",
  "privacy.photoQuestion": "Wie kan u profielfoto sien",
  "privacy.about": "Oor",
  "privacy.aboutQuestion": "Wie kan u oor-reël sien",
  "privacy.groups": "Groepe",
  "privacy.groupsQuestion": "Wie kan u by groepe voeg",
  "privacy.groupsNote": "Anyone who can’t add you can send you a link to join instead.", // en
  "privacy.calls": "Oproepe",
  "privacy.silenceCalls": "Demp onbekende bellers",
  "privacy.silenceCallsSub": "They don’t ring and show as missed calls.", // en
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
  "chats.timerNote": "Each chat can change its own timer from its info screen.", // en
  "chats.archive": "Argief",
  "chats.keepArchived": "Hou kletse in die argief",
  "chats.keepArchivedOn": "Nuwe boodskappe haal hulle nie uit die argief nie",
  "chats.keepArchivedOff": "Nuwe boodskappe bring hulle terug",
  "chats.links": "Skakels",
  "chats.linkPreviews": "Skakelvoorskoue",
  "chats.linkPreviewsOn": "Kaartjies vir webskakels in kletse",
  "chats.linkPreviewsOff": "Geen kaartjies nie, en niks word gaan haal vir skakels wat u stuur nie",
  "chats.voiceTranscripts": "Transkripsies van stemboodskappe",
  "chats.voiceTranscriptsOn": "Stemboodskappe kry ’n geskrewe weergawe, saam met hulle gestuur.",
  "chats.voiceTranscriptsOff": "Stemboodskappe word sonder ’n geskrewe weergawe gestuur.",
  "chats.voiceTranscriptsNote": "Chrome and Edge send the audio to their speech service. Other browsers send no text.", // en
  "chats.linkPreviewsNote": "Parley’s server fetches each link once to make its card.", // en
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
  "notify.blocked": "Geblokkeer in u blaaier se webwerfinstellings",
  "notify.closedUnsupported": "Hierdie blaaier kan nie waarskuwings wys terwyl Parley gesluit is nie",
  "notify.messages": "Boodskappe",
  "notify.messagesSub": "Nuwe boodskappe in een-tot-een-kletse",
  "notify.groups": "Groepe",
  "notify.groupsSub": "Nuwe boodskappe in groepe en aankondigings",
  "notify.calls": "Oproepe",
  "notify.callsSub": "Inkomende stem- en video-oproepe",
  "notify.previews": "Wys voorskoue",
  "notify.previewsSub": "Show the text of new messages in the alert", // en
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
  "tone.pop": "Pop",
  "tone.popHint": "’n Vinnige opstygende piep",
  "tone.chime": "Klokkespel",
  "tone.chimeHint": "Drie opstygende note",
  "tone.drop": "Druppel",
  "tone.dropHint": "’n Vallende waterdruppel",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Gestoor vir u rekening",
  "storage.chats": "Kletse",
  "storage.texts": "Teksboodskappe",
  "storage.media": "Foto’s, stemnotas en plakkers",
  "storage.documents": "Dokumente",
  "storage.none": "Geen",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Statusse",
  "storage.statusesValue": "{mine} van u · {others} van ander",
  "storage.calls": "Oproeplogboek-inskrywings",
  "storage.note": "Chats live on Parley’s server, so every device you sign in to shows them.", // en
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
  "help.shortcutsSub": "Soek, nuwe klets, argief, stuur",
  "help.questions": "Algemene vrae",
  "help.q1": "Hoe vind ek iemand?",
  "help.a1": "Tik op die opstelknoppie in Kletse en soek volgens naam, gebruikersnaam of foonnommer. Iemand verskyn net as hulle ’n Parley-rekening het.",
  "help.q2": "Hoe begin ek ’n groep?",
  "help.a2": "Tik op die opstelknoppie, kies Nuwe groep, kies mense, en gee dit dan ’n naam.",
  "help.q3": "Wat is gemeenskappe?",
  "help.a3": "’n Gemeenskap bevat ’n aankondigingskanaal waarin net sy admins plaas, en enige groepe wat sy lede begin. Sluit by een aan vanaf Gemeenskappe.",
  "help.q4": "Hoe werk geskeduleerde oproepe?",
  "help.q5": "Hoe werk groepoproepe?",
  "help.q6": "Hoe verberg ek ’n klets?",
  "help.a6": "Maak sy inligtingskerm oop en skakel Kletsslot aan. Dit skuif na Gesluite kletse bo-aan Kletse, wat met u PIN oopgaan.",
  "help.version": "Parley {version}",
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
  "privacy.seenNote": "My contacts are people you’ve chatted or called with.", // en
  "privacy.everyoneSub": "Enigiemand op Parley",
  "privacy.contactsSub": "Mense met wie u geklets of gebel het",
  "privacy.hiddenSub": "Vir almal verborge",
  "privacy.noAddSub": "Niemand kan u byvoeg nie",
  "privacy.photoNote": "Mense wat u foto nie kan sien nie, sien u voorletters.",
  "privacy.blockedTitle": "Geblokkeer",
  "privacy.blockedNote": "Blocked people can’t message, call or see your profile.", // en
  "privacy.howToBlock": "Om iemand te blokkeer, maak hul klets-inligting oop.",
  "privacy.unblock": "Ontblokkeer",
  "privacy.unblockName": "Ontblokkeer {name}",
  "notify.style": "Waarskuwingstyl",
  "notify.reactions": "Reaksies",
  "notify.reactionsSub": "Wanneer iemand op jou boodskap reageer",
  "chats.callLog": "Oproepgeskiedenis",
  "chats.callLogNote": "Older calls are deleted automatically.", // en
  "chats.callLogOff": "Oproepgeskiedenis word bewaar totdat dit uitgevee word",
  "chats.callLogOn": "Oproeprekords word na {length} uitgevee",
  "chats.fullQuality": "Stuur foto’s in volle gehalte",
  "chats.fullQualitySub": "Foto’s behou hul grootte en detail",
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
  "clockOff": "Jou toestel se klok is {minutes} minute verkeerd, so die tye op boodskappe wat jy stuur, kan verkeerd wees. Skakel outomatiese datum en tyd aan in jou toestel se instellings.",
  "home.invite": "Nooi ’n vriend uit",
  "home.inviteSub": "Stuur iemand die skakel na Parley",
  "home.inviteText": "Sluit aan by my op Parley",
  "help.feedbackSub": "Vertel die span wat werk en wat nie werk nie",
  "help.privacy": "Privaatheidsbeleid",
  "help.privacySub": "Hoe Parley jou data hanteer",
  "storage.sent": "Gestuur",
  "storage.received": "Ontvang",
  "storage.mediaSent": "Foto's, video's, stemnotas en lêers gestuur",
  "storage.mediaReceived": "Foto's, video's, stemnotas en lêers ontvang",
  "storage.lessData": "Gebruik minder data vir oproepe",
  "storage.lessDataOn": "Laer gehalte, minder data",
  "storage.lessDataOff": "Volle gehalte",
  "storage.lessDataNote": "Lowers call quality so calls use less mobile data.", // en
  "storage.usage": "Netwerkgebruik",
  "storage.usageNote": "Counted since {date}. Calls aren’t included.", // en
  "storage.resetUsage": "Reset statistics", // en
  "privacy.protectIp": "Beskerm IP-adres in oproepe",
  "privacy.protectIpSub": "Calls go through Parley’s relay, so your IP address stays hidden.", // en
  "privacy.cameraEffects": "Laat kamera-effekte toe",
  "privacy.cameraEffectsSub": "Filters and backgrounds in video calls.", // en
  "privacy.callFiltering": "Oproepe van onbekende mense",
  "privacy.callFilteringNote": "Calls from your contacts always ring.", // en
  "privacy.filterNever": "Lui soos gewoonlik",
  "privacy.filterNeverSub": "Enigiemand wat u kan bel, lui deur.",
  "privacy.filterAsk": "Vra waarom hulle bel",
  "privacy.filterAskSub": "They say who they are and why they’re calling before it rings.", // en
  "help.setupSub": "U naam en foto, kletse om in te voer, en waarskuwings",
  "help.a4": "Maak Oproepe oop en tik op Skeduleer, of tik op Skeduleer in iemand se inligting. Kies wie, ’n dag en ’n tyd. Parley herinner u vyf minute vooraf, en die oproep begin vanaf sy kaart onder Komend.",
  "help.a5": "Tik op die oproepknoppie in ’n groep. ’n Stem- of video-oproep bel almal daarin wat beskikbaar is; ’n stemklets bel niemand nie, en ander sluit aan wanneer hulle wil. Enigiemand in die groep kan by ’n oproep wat aan die gang is aansluit vanaf die banier bo-aan die klets. Tot 16 mense.",
  "locked.note": "Kletsslot hou kletse uit sig op u skerms, en hul waarskuwings wys geen name of teks nie. Gesluite kletse is end-tot-end geënkripteer soos elke ander klets; die PIN versteek hulle net op hierdie toestel.",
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
  "data.preparing": "Maak u aflaai gereed",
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
