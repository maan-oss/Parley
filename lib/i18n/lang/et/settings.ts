import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const et: Translation<typeof en> = {
  "appLock.biometric": "Ava sõrmejäljega või näoga",
  "appLock.useBiometric": "Kasuta sõrmejälge või nägu",
  "appLock.biometricReason": "Ava Parley",
  "import.media.clear": "Kustuta meedia",
  "import.media.clearTitle": "Kas kustutada meedia kõigist sinu seadmetest?",
  "import.media.clearText": "Selles vestluses olevad pildid, videod ja failid eemaldatakse kõigist sinu seadmetest. Sõnumid jäävad alles.",
  "import.media.clearConfirm": "Kustuta meedia",
  "import.media.cleared": "Meedia kustutatud",
  "import.contacts.title": "Kontaktid failist",
  "import.contacts.text": "Kasuta kontaktifaili (.vcf), mis on pärit telefonist, iCloudist või Google Contacts'ist.",
  "import.contacts.choose": "Vali kontaktifail",
  "import.contacts.count_one": "{count} kontakt, millel on number",
  "import.contacts.count_other": "{count} kontakti, millel on number",
  "import.contacts.find": "Otsi Parley'st",
  "import.contacts.error": "Selles failis ei ole ühtegi numbriga kontakti.",
  "import.row.title": "Impordi vestlused",
  "import.row.sub": "Too vestlused WhatsAppist või Telegramist",
  "import.title": "Imporditud vestlused",
  "import.empty.title": "Imporditud vestlusi pole",
  "import.empty.text": "Imporditud vestlused on läbivalt krüptitud. Need kuvatakse kõigis sinu seadmetes ning Parley ei saa neid lugeda.",
  "import.count_one": "{count} sõnum",
  "import.count_other": "{count} sõnumit",
  "import.files_one": "{count} fail",
  "import.files_other": "{count} faili",
  "import.choose": "Vali fail",
  "import.another": "Vali teine fail",
  "import.reading": "Faili loetakse…",
  "import.review.title": "Vali, mida importida",
  "import.review.text": "Märgi vestlused, mida soovid importida. Seejärel vali igas neist oma nimi.",
  "import.review.me": "Kumb nimi on sinu?",
  "import.review.notSure": "Pole kindel",
  "import.review.import_one": "Impordi {count} vestlus",
  "import.review.import_other": "Impordi {count} vestlust",
  "import.review.none": "Vali vestlus",
  "import.saving": "Importimine… {done} / {total}",
  "import.done.title": "Vestlused imporditud",
  "import.done.text": "Need on nüüd siin ja jõuavad sünkroonimisel su teistesse seadmetesse.",
  "import.missing_one": "{count} faili polnud eksportfailis, seega seda ei saa näidata.",
  "import.missing_other": "{count} faili polnud eksportfailis, seega neid ei saa näidata.",
  "import.error.notExport": "See pole WhatsAppi ega Telegrami eksport.",
  "import.error.read": "Parley ei suutnud seda faili lugeda.",
  "import.viewer.note": "Läbivalt krüptitud. Parley ei saa neid vestlusi lugeda ja need kuvatakse kõigis sinu seadmetes.",
  "import.syncing": "Saadetakse su teistesse seadmetesse…",
  "import.media.missing": "Pole eksportfailis",
  "import.media.open": "Ava",
  "import.remove": "Eemalda vestlus",
  "import.remove.title": "Kas eemaldada see vestlus?",
  "import.remove.text": "See eemaldatakse sellest seadmest ja su teistest seadmetest. Su ekspordifail ei muutu.",
  "import.remove.confirm": "Eemalda",
  "import.how.title": "Kuidas eksportida",
  "import.how.whatsapp": "Ava WhatsAppis vestlus ja vali Ekspordi vestlus. Foto- ja häälsõnumite lisamiseks vali Lisa meedia ning salvesta fail.",
  "import.how.telegram": "Telegram Desktopis vali Ekspordi vestluse ajalugu ja vali JSON. Seejärel vali see fail siit.",
  "chats.showUpdates": "Näita uuendusi",
  "chats.showUpdatesOn": "Uuendused kuvatakse vestluste loendis",
  "chats.showUpdatesOff": "Uuendused on vestluste loendist peidetud",
  "notify.testAlert": "Saada katseteavitus",
  "notify.testAlertSub": "Saadab ühe igasse teie seadmesse",
  "notify.testAlertOff": "Lülitage kõigepealt sisse ülal olevad teavitused",
  "notify.testAlertSend": "Saada",
  "notify.testSent": "Katseteavitus saadetud. See peaks saabuma mõne sekundi jooksul.",
  "notify.testNone": "Ühtegi seadet pole teavituste jaoks veel seadistatud.",
  "notify.testBody": "Teavitused töötavad selles seadmes.",
  "privacy.messagesQuestion": "Kes võib teile sõnumeid saata",
  "privacy.messagesNote": "Kui keegi ei saa teile sõnumeid saata, teatatakse sellest talle vestluse alustamisel. Juba jagatud vestlus jääb avatuks.",
  "privacy.noMessagesSub": "Keegi ei saa teiega vestlust alustada",
  "backup.sub": "Hoidke oma sõnumeid failis, mida avab ainult teie paroolifraas",
  "backup.saveTitle": "Salvesta varukoopia",
  "backup.saveBody": "Parley kirjutab selle brauseri loetud sõnumid ühte faili ja krüptib selle teie paroolifraasiga. Parley faili ei hoia. Kui paroolifraas kaob, ei saa varukoopiat avada.",
  "backup.passphrase": "Paroolifraas",
  "backup.again": "Sisestage uuesti",
  "backup.save": "Salvesta varukoopia",
  "backup.saving": "Teen varukoopiat…",
  "backup.saved_one": "Salvestati varukoopia {count} sõnumist.",
  "backup.saved_other": "Salvestati varukoopia {count} sõnumist.",
  "backup.restoreTitle": "Taasta varukoopia",
  "backup.restoreBody": "Valige varukoopia fail ja sisestage selle paroolifraas. Sõnumid tulevad sellesse brauserisse tagasi ning leht laaditakse uuesti.",
  "backup.file": "Varukoopia fail",
  "backup.restore": "Taasta",
  "backup.restoring": "Taastan…",
  "backup.restored_one": "Taastati {count} sõnum. Laadin uuesti…",
  "backup.restored_other": "Taastati {count} sõnumit. Laadin uuesti…",
  back: "Tagasi seadete juurde",
  title: "Seaded",
  "section.account": "Konto",
  "section.privacy": "Privaatsus",
  "section.devices": "Seotud seadmed",
  "section.chats": "Vestlused",
  "section.notifications": "Teavitused",
  "section.appearance": "Välimus",
  "section.accessibility": "Juurdepääsetavus",
  "section.storage": "Teie andmed",
  "section.help": "Abi ja teave",
  "section.notFound": "Ei leitud",
  "section.missing": "Seda seadete lehte ei ole olemas.",
  "appearance.theme": "Teema",
  "appearance.themeLight": "Hele",
  "appearance.themeDark": "Tume",
  "appearance.languageHint": "Menüüd ja sildid muutuvad kohe. Sõnumid jäävad keelde, milles need kirjutati.",
  "home.aboutEmpty": "Lisage lühikirjeldus",
  "home.accountSub": "Foto, nimi, kasutajanimi, telefon, parool, teie andmed",
  "home.privacySub": "Viimati nähtud, foto, kirjeldus, grupid, olek, lugemiskviitungid, blokeeritud inimesed",
  "home.devicesSub": "Kus olete sisse logitud, uue seadme sidumine",
  "home.chatsSub": "Uued vestlused, arhiiv, meedia, lukustatud vestlused",
  "home.notificationsSub": "Sõnumid, grupid, kõned, sõnumi heli",
  "home.accessibilitySub": "Liikumine, teksti suurus, kontrast",
  "home.helpSub": "Küsimused, klaviatuuri otseteed, mida Parley veel ei tee",
  "home.signOut": "Logi välja",
  "home.signingOut": "Login välja…",
  "home.signOutTitle": "Kas logida Parleyst välja?",
  "home.signOutBody": "See brauser unustab teie vestlused ja võtmed. Saate igal ajal uuesti sisse logida.",
  "home.signOutAction": "Logi välja",
  "home.signedInAs": "Sisse logitud kui {handle}",
  "account.photoUpdated": "Profiilifoto uuendati",
  "account.photoRemoved": "Profiilifoto eemaldati",
  "account.name": "Nimi",
  "account.about": "Kirjeldus",
  "account.saveProfile": "Salvesta profiil",
  "account.profileSaved": "Profiil salvestati",
  "account.saving": "Salvestan…",
  "profile.editName": "Muuda nime",
  "profile.editAbout": "Muuda kirjeldust",
  "profile.addAbout": "Lisage lühike kirjeldus endast",
  "profile.hint": "Muutmiseks puudutage oma nime, kirjeldust või bännerit.",
  "profile.bannerUpdated": "Bänner uuendati",
  "profile.bannerRemoved": "Bänner eemaldati",
  "bump.open": "Jaga puudutamisega",
  "bump.title": "Jaga puudutamisega",
  "bump.listenTitle": "Puudutage telefone kokku",
  "bump.timeout": "Ükski telefon ei tulnud piisavalt lähedale",
  "bump.again": "Proovi uuesti",
  "bump.desktop": "Puudutamine töötab kahe telefoni vahel, kus mõlemas on Parley avatud",
  "bump.noSound": "See brauser ei saa heli kaudu jagada",
  "bump.micOff": "Lubage Parleyl puudutamiseks mikrofon",
  "bump.save": "Salvesta kontakt",
  "bump.notNow": "Mitte praegu",
  "bump.saved": "Salvestati teie kontaktidesse",
  "username.title": "Kasutajanimi",
  "username.changed": "Teie kasutajanimi on nüüd {handle}",
  "username.wait": "Muutsite oma kasutajanime hiljuti. Saate seda uuesti muuta {date}.",
  "username.invalid": "Kasutage 3 kuni 24 väiketähte, numbrit, punkti või allkriipsu.",
  "username.rules": "3 kuni 24 väiketähte, numbrit, punkti või allkriipsu. Kasutajanime saab muuta kord 14 päeva jooksul. Teie vana kasutajanimi vabaneb, et seda võiks võtta igaüks, ning teid tundvad inimesed näevad uut.",
  "username.change": "Muuda kasutajanime",
  "phone.title": "Telefoninumber",
  "phone.placeholder": "Valikuline, nt +372 5000 0000",
  "phone.hint": "Inimesed saavad teid Parleys otsides leida numbri järgi. Teie number ei ole otsingutulemustes kellelegi nähtav.",
  "phone.save": "Salvesta number",
  "phone.saved": "Telefoninumber salvestati",
  "phone.removed": "Telefoninumber eemaldati",
  "password.title": "Parool",
  "password.mismatch": "Uued paroolid ei ühti.",
  "password.changed": "Parool muudeti. Teised seadmed logiti välja.",
  "password.current": "Praegune parool",
  "password.newPlaceholder": "Uus parool ({min} või rohkem tähemärki)",
  "password.new": "Uus parool",
  "password.againPlaceholder": "Sisestage uus parool uuesti",
  "password.confirm": "Kinnitage uus parool",
  "password.changing": "Muudan…",
  "password.change": "Muuda parooli",
  "twoStep.title": "Kaheastmeline kinnitamine",
  "passkeys.title": "Pääsuvõtmed",
  "passkeys.intro": "Logige sisse sõrmejäljega, näotuvastusega või ekraanilukuga parooli asemel.",
  "passkeys.none": "Pääsuvõtmeid pole veel.",
  "passkeys.addedOn": "Lisatud {date}",
  "passkeys.lastUsed": "Viimati kasutatud {date}",
  "passkeys.neverUsed": "Pole veel kasutatud",
  "passkeys.namePlaceholder": "Nimeta see pääsuvõti",
  "passkeys.add": "Lisa pääsuvõti",
  "passkeys.remove": "Eemalda",
  "passkeys.removeTitle": "Kas eemaldada see pääsuvõti?",
  "passkeys.removeText": "Selle abil ei saa te enam sisse logida.",
  "passkeys.removed": "Pääsuvõti eemaldati",
  "passkeys.added": "Pääsuvõti lisati",
  "passkeys.unsupported": "See brauser ei saa pääsuvõtmeid kasutada.",
  "passkeys.defaultName": "Pääsuvõti",
  "twoStep.turnedOn": "Kaheastmeline kinnitamine on sisse lülitatud",
  "twoStep.turnedOff": "Kaheastmeline kinnitamine on välja lülitatud",
  "twoStep.checking": "Kontrollin…",
  "twoStep.onText": "Sisse lülitatud. Sisselogimiseks on vaja koodi autentimisrakendusest.",
  "twoStep.yourPassword": "Teie parool",
  "twoStep.passwordLabel": "Parool kaheastmelise kinnituse väljalülitamiseks",
  "twoStep.turnOff": "Lülita välja",
  "twoStep.turnOffButton": "Lülita kaheastmeline kinnitamine välja",
  "twoStep.setupText": "Lisage see võti autentimisrakendusse (Google Authenticator, 1Password, Authy) ja sisestage seejärel rakenduse kuvatav kuuekohaline kood.",
  "twoStep.copyKey": "Kopeeri seadistamise võti",
  "twoStep.keyCopied": "Seadistamise võti kopeeriti",
  "twoStep.codePlaceholder": "6-kohaline kood",
  "twoStep.codeLabel": "Kood teie rakendusest",
  "twoStep.turnOn": "Lülita sisse",
  "twoStep.offText": "Väljas. Lisage teine samm, et logida sisse uuest seadmest.",
  "twoStep.setUp": "Seadista",
  "recovery.title": "Taastekood",
  "recovery.created": "Loodi uus taastekood. Vana kood ei tööta enam.",
  "recovery.text": "Kasutage seda koodi koos kasutajanimega, et lähtestada unustatud parool. Uue koodi loomine lõpetab vana koodi toimimise.",
  "recovery.passwordLabel": "Parool uue taastekoodi loomiseks",
  "recovery.createCode": "Loo uus kood",
  "recovery.createNew": "Loo uus taastekood",
  "recovery.sheetTitle": "Teie uus taastekood",
  "recovery.sheetText": "Kirjutage see üles ja hoidke turvalises kohas. Seda ei kuvata uuesti.",
  "recovery.saved": "Olen salvestanud",
  "data.download": "Laadi alla minu andmed",
  "data.downloadSub": "ZIP teie vestluste, kõnede, olekute, seadete ja meediaga",
  "data.preparing": "Valmistan teie allalaadimist ette",
  "deleteAccount.row": "Kustuta konto",
  "deleteAccount.rowSub": "Eemaldab teie profiili, teie alustatud vestlused ja teie andmed",
  "deleteAccount.title": "Kas kustutada teie konto?",
  "deleteAccount.body": "Seda ei saa tagasi võtta. Lahkute igast grupist, teie sõnumid eemaldatakse vestlustest ja teie kontaktid näevad teie asemel sõnumit „Kustutatud konto“.",
  "deleteAccount.name": "Kustutatud konto",
  "deleteAccount.passwordLabel": "Parool konto kustutamiseks",
  "deleteAccount.keep": "Säilita konto",
  "deleteAccount.deleting": "Kustutan…",
  "visibility.everyone": "Kõik",
  "visibility.contacts": "Minu kontaktid",
  "visibility.nobody": "Keegi",
  "privacy.lastSeen": "Viimati võrgus",
  "privacy.lastSeenQuestion": "Kes näeb, millal olite viimati võrgus",
  "privacy.lastSeenNote": "Kui valite Keegi, ei näe te ka teiste viimase võrgus oleku aegu.",
  "privacy.photo": "Profiilifoto",
  "privacy.photoQuestion": "Kes näeb teie profiilifotot",
  "privacy.about": "Kirjeldus",
  "privacy.aboutQuestion": "Kes näeb teie kirjeldust",
  "privacy.groups": "Grupid",
  "privacy.groupsQuestion": "Kes võib teid gruppidesse lisada",
  "privacy.groupsNote": "Igaüks, kes ei saa teid lisada, teatatakse sellest ja ta saab selle asemel saata teile liitumislingi.",
  "privacy.calls": "Kõned",
  "privacy.silenceCalls": "Vaigista tundmatud helistajad",
  "privacy.silenceCallsSub": "Inimeste kõned, kes ei ole teie kontaktid, ei heli. Need kuvatakse kõnedes vastamata kõnedena.",
  "privacy.messages": "Sõnumid",
  "privacy.readReceipts": "Lugemiskviitungid",
  "privacy.readReceiptsSub": "Sinised linnukesed, kui olete sõnumi lugenud",
  "privacy.typing": "Kirjutamise näitaja",
  "privacy.typingSub": "Lubage inimestel näha, kui kirjutate",
  "privacy.blocked": "Blokeeritud ({count})",
  "privacy.noneBlocked": "Keegi pole blokeeritud",
  "privacy.unknownPerson": "Tundmatu inimene",
  "privacy.unblocked": "Blokeering eemaldati",
  "devices.title": "Kasutage Parleyt teises brauseris",
  "devices.text": "Kuvage siin kood, sisestage või skannige see seal ja lubage seejärel. Uues brauseris parooli ei vajata.",
  "devices.signedIn": "Sisse logitud",
  "devices.thisDevice": "{device} · see seade",
  "devices.activeNow": "Aktiivne praegu · alates {since}",
  "devices.lastActive": "Viimati aktiivne {when} · alates {since}",
  "devices.signOut": "Logi välja: {device}",
  "devices.signedOut": "Seadmest logiti välja",
  "devices.othersTitle": "Kas logida teistest seadmetest välja?",
  "devices.othersBody": "Kõigis seadmetes, välja arvatud see seade, peate uuesti sisse logima.",
  "devices.othersAction": "Logi teised seadmed välja",
  "devices.othersDone": "Teised seadmed logiti välja",
  "devices.signOutAll": "Logi kõigist teistest seadmetest välja",
  "devices.label": "{browser}, {os}",
  "devices.browser": "Brauser",
  "devices.unknownOs": "Tundmatu seade",
  "timer.off": "Väljas",
  "timer.offSub": "Sõnumid jäävad alles, kuni keegi need kustutab",
  "timer.24h": "24 tundi",
  "timer.24hSub": "Sõnumid kaovad ühe päeva pärast",
  "timer.7d": "7 päeva",
  "timer.7dSub": "Sõnumid kaovad ühe nädala pärast",
  "timer.90d": "90 päeva",
  "timer.90dSub": "Sõnumid kaovad kolme kuu pärast",
  "chats.display": "Kuvamine",
  "chats.enterSends": "Enter saadab",
  "chats.enterSendsSub": "Arvutis: Enter saadab, Shift+Enter lisab rea",
  "chats.listOpensOn": "Vestluste loend avaneb",
  "chats.newChats": "Uued vestlused",
  "chats.timer": "Vaikimisi kaduvad sõnumid",
  "chats.timerOffSub": "Väljas. Uued vestlused hoiavad oma sõnumeid",
  "chats.timerOn": "Uued vestlused algavad {length}",
  "chats.timerOff": "Uued vestlused hoiavad oma sõnumeid",
  "chats.timerNote": "Kehtib vestlustele, mis on teie nimekirjas uued. Iga vestlus saab oma taimerit ikka muuta teabeekraanilt.",
  "chats.archive": "Arhiiv",
  "chats.keepArchived": "Hoia vestlused arhiveerituna",
  "chats.keepArchivedOn": "Uued sõnumid neid arhiivist ei too",
  "chats.keepArchivedOff": "Uued sõnumid toovad need tagasi",
  "chats.links": "Lingid",
  "chats.linkPreviews": "Lingi eelvaated",
  "chats.linkPreviewsOn": "Veebilinkide kaardid vestlustes",
  "chats.linkPreviewsOff": "Kaarte ei kuvata ja teie saadetud linkide kohta ei laadita midagi",
  "chats.voiceTranscripts": "Häälsõnumite tekstiversioonid",
  "chats.voiceTranscriptsOn": "Häälsõnumitele lisatakse tekstiversioon, mis saadetakse koos nendega.",
  "chats.voiceTranscriptsOff": "Häälsõnumid saadetakse ilma tekstiversioonita.",
  "chats.voiceTranscriptsNote": "Chrome ja Edge saadavad heli oma kõnetuvastusteenusesse, et see kirja panna, seega tuleb tekst sellelt teenuselt. Teised brauserid tekste ei saada.",
  "chats.linkPreviewsNote": "Kui saadate lingi, laadib Parley server lehe üks kord, et teha sellest kaart, seega näeb sait serverit, mitte teid. Kui see välja lülitada, ei laadita teie saadetud linkide kohta midagi.",
  "chats.history": "Ajalugu",
  "chats.clearAll": "Tühjenda kõik vestlused",
  "chats.clearAllSub": "Tühjendab kõik vestlused. Vestlused jäävad nimekirja.",
  "chats.clearAllTitle": "Kas tühjendada kõik vestlused?",
  "chats.clearAllBody": "Iga sõnum eemaldatakse teie vestlustest. Grupid ja kontaktid jäävad alles.",
  "chats.clearAllAction": "Tühjenda kõik",
  "chats.cleared": "Kõik vestlused tühjendati",
  "locked.count_one": "{count} vestlus, avatakse teie PIN-koodiga",
  "locked.count_other": "{count} vestlust, avatakse teie PIN-koodiga",
  "locked.none": "Praegu pole ühtegi lukustatud",
  "locked.start": "Alustamiseks lukustage vestlus selle teabeekraanilt",
  "locked.show": "Kuva vestluste loendis",
  "locked.showOn": "Rida Vestluste ülaosas",
  "locked.showOff": "Avage need ainult siit",
  "locked.showLabel": "Kuva lukustatud vestlused vestluste loendis",
  "locked.changePin": "Muuda PIN-koodi",
  "locked.changePinSub": "PIN-kood, mis avab kõik lukustatud vestlused",
  "locked.turnOff": "Lülita vestluse lukk välja",
  "locked.turnOffSub": "Avab kõik vestlused ja unustab PIN-koodi",
  "locked.currentPin": "Sisestage praegune PIN-kood",
  "locked.currentPinHint": "See, mida kasutate lukustatud vestluste avamiseks.",
  "locked.newPin": "Valige uus PIN-kood",
  "locked.newPinHint": "4 kuni 6 numbrit.",
  "locked.newPinAgain": "Sisestage uus PIN-kood uuesti",
  "locked.pinChanged": "PIN-kood muudeti",
  "locked.turnOffHint": "Iga lukustatud vestlus läheb tagasi vestluste hulka ja PIN-kood unustatakse.",
  "locked.turnedOff": "Vestluse lukk on välja lülitatud. Lukustatud vestlused on tagasi vestluste hulgas.",
  "notify.desktopOn": "Töölaua teavitused on sisse lülitatud",
  "notify.stayOff": "Teavitused jäävad välja",
  "notify.pushOn": "Teavitused on selles brauseris sisse lülitatud",
  "notify.pushOff": "Teavitused on selles brauseris välja lülitatud",
  "notify.closedOn": "Selles brauseris sees ka siis, kui Parley on suletud",
  "notify.closedOff": "Saage sõnumeid ja kõnesid selles brauseris ka siis, kui Parley on suletud",
  "notify.blocked": "Blokeeritud teie brauseri saidiseadetes",
  "notify.closedUnsupported": "See brauser ei saa näidata teavitusi, kui Parley on suletud",
  "notify.messages": "Sõnumid",
  "notify.messagesSub": "Uued sõnumid ühe-ühele vestlustes",
  "notify.groups": "Grupid",
  "notify.groupsSub": "Uued sõnumid gruppides ja teadetes",
  "notify.calls": "Kõned",
  "notify.callsSub": "Sissetulevad häälkõned ja videokõned",
  "notify.previews": "Näita eelvaateid",
  "notify.previewsSub": "Sõnumi tekst teavituses",
  "notify.sounds": "Helid",
  "notify.soundsSub": "Heli igal teavitusel",
  "notify.permGranted": "Sees, kui Parley on avatud teises vahekaardis",
  "notify.permUnsupported": "Selles brauseris ei toetata",
  "notify.permDefault": "Lubage teavitused, et need kuvataks, kui olete mujal",
  "notify.desktop": "Töölaua teavitused",
  "notify.allow": "Luba",
  "notify.on": "Sees",
  "notify.off": "Väljas",
  "notify.closed": "Teavitused, kui Parley on suletud",
  "notify.sendFor": "Saada mulle teavitusi",
  "notify.tone": "Sõnumi heli",
  "notify.play": "Mängi: {tone}",
  "notify.toneOn": "Mängib, kui sõnum saabub, kui Parley on avatud, välja arvatud juhul, kui see vestlus on ekraanil või vaigistatud.",
  "notify.toneOff": "Helid on välja lülitatud, seega sõnumid saabuvad vaikselt. Selle heli kuulmiseks lülitage ülal helid sisse.",
  "notify.footer": "Töölaua teavitused kuvatakse, kui Parley on avatud taustal olevas vahekaardis. Teavitused, kui Parley on suletud, seadistatakse brauseriti. iPhone'is ja iPadis lisage kõigepealt Parley avakuvale ja lülitage siis seal teavitused sisse.",
  "tone.glass": "Klaas",
  "tone.glassHint": "Kaks heledat koputust",
  "tone.pop": "Pop",
  "tone.popHint": "Kiire tõusev piiks",
  "tone.chime": "Kellahelin",
  "tone.chimeHint": "Kolm tõusvat nooti",
  "tone.drop": "Tilk",
  "tone.dropHint": "Langev veepiisk",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Salvestatud teie kontole",
  "storage.chats": "Vestlused",
  "storage.texts": "Tekstisõnumid",
  "storage.media": "Fotod, häälsõnumid ja kleebised",
  "storage.documents": "Dokumendid",
  "storage.none": "Puudub",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Olekud",
  "storage.statusesValue": "{mine} teie · {others} teistelt",
  "storage.calls": "Kõnelogi kirjed",
  "storage.note": "Teie vestlused asuvad Parley serveris, seega ilmuvad need igas seadmes, kuhu sisse logite. Olekud kaovad 24 tunni pärast. Kaduvad sõnumid järgivad iga vestluse seadet.",
  "storage.zipNote": "ZIP sisaldab JSON-faili kõigest teie kontol ning fotodest, videotest, häälsõnumitest ja dokumentidest, mida näete. Kõige eemaldamiseks kustutage konto jaotisest Konto.",
  "a11y.motion": "Liikumine ja kontrast",
  "a11y.reduceMotion": "Vähenda liikumist",
  "a11y.reduceMotionSub": "Lülita välja enamik animatsioone",
  "a11y.highContrast": "Kõrge kontrast",
  "a11y.highContrastSub": "Tugevamad piirjooned ja tekst",
  "a11y.textSize": "Teksti suurus",
  "a11y.sizeDefault": "Tavaline",
  "a11y.sizeLarger": "Suurem",
  "a11y.sizeLargest": "Suurim",
  "a11y.textNote": "Tekst suureneb kogu rakenduses.",
  "help.shortcutsSub": "Otsing, uus vestlus, arhiiv, saatmine",
  "help.questions": "Levinud küsimused",
  "help.q1": "Kuidas leida kedagi?",
  "help.a1": "Puudutage vestluste nupul ja otsige nime, kasutajanime või telefoninumbri järgi. Inimene ilmub ainult siis, kui tal on Parley konto.",
  "help.q2": "Kuidas alustada gruppi?",
  "help.a2": "Puudutage kirjutamise nuppu, valige Uus grupp, valige inimesed ja seejärel andke grupile nimi.",
  "help.q3": "Mis on kogukonnad?",
  "help.a3": "Kogukonnas on teadete kanal, kuhu postitavad ainult adminid, ja kõik grupid, mille liikmed alustavad. Liituge kogukonnaga valikust Kogukonnad.",
  "help.q4": "Kuidas plaanitud kõned toimivad?",
  "help.q5": "Kuidas grupikõned toimivad?",
  "help.q6": "Kuidas vestlust peita?",
  "help.a6": "Avage selle teabeekraan ja lülitage sisse Vestluse lukk. Vestlus liigub vestluste ülaosas olevasse jaotisse Lukustatud vestlused, mis avaneb teie PIN-koodiga.",
  "help.version": "Parley {version}",
  "home.pick": "Valige jaotis, et vaadata ja muuta selle seadeid.",
  "chats.theme": "Vestluse teema",
  "wallpaper.plain": "Lihtne",
  "wallpaper.photo": "Teie foto",
  "wallpaper.upload": "Laadi foto üles",
  "wallpaper.change": "Muuda fotot",
  "wallpaper.uploading": "Laadin fotot üles…",
  "wallpaper.photoSet": "Foto määrati vestluse teemaks",
  "wallpaper.photoRemoved": "Foto eemaldati",
  "wallpaper.remove": "Eemalda foto",
  "privacy.seen": "Mida teised näevad",
  "privacy.seenNote": "Minu kontaktid on inimesed, kellega olete vestelnud või helistanud. Inimesed, keda blokeerite, ei näe sellest midagi.",
  "privacy.everyoneSub": "Igaüks Parleys",
  "privacy.contactsSub": "Inimesed, kellega olete vestelnud või helistanud",
  "privacy.hiddenSub": "Kõigi eest peidetud",
  "privacy.noAddSub": "Keegi ei saa teid lisada",
  "privacy.photoNote": "Inimesed, kes ei saa teie fotot näha, näevad teie initsiaale.",
  "privacy.blockedTitle": "Blokeeritud",
  "privacy.blockedNote": "Blokeeritud inimesed ei saa teile sõnumeid saata ega helistada ning ei näe teie viimast võrgus olekut, fotot ega kirjeldust.",
  "privacy.howToBlock": "Inimese blokeerimiseks avage tema vestluse teave.",
  "privacy.unblock": "Eemalda blokeering",
  "privacy.unblockName": "Eemalda {name} blokeering",
  "notify.style": "Teavituse stiil",
  "notify.reactions": "Reaktsioonid",
  "notify.reactionsSub": "Kui keegi reageerib teie sõnumile",
  "chats.callLog": "Kõnede ajalugu",
  "chats.callLogNote": "Sellest vanemad kõnelogid kustutatakse nagu kaduvad sõnumid. Vastamata kõne on vestluses nähtav seni, kuni selle sõnumid kaovad.",
  "chats.callLogOff": "Kõnede ajalugu säilib, kuni see kustutatakse",
  "chats.callLogOn": "Kõnelogid kustutatakse pärast {length}",
  "chats.fullQuality": "Saada fotod täiskvaliteedis",
  "chats.fullQualitySub": "Fotod säilitavad oma suuruse ja detailid",
  "appLock.title": "Rakenduse lukk",
  "appLock.note": "Küsib selles seadmes Parley avamiseks PIN-koodi. See ei ole teie telefoni lukk. See salvestatakse ainult sellesse seadmesse ja lukustab ekraani; vestlused jäävad samaks.",
  "appLock.onSub": "Sees. Parley küsib oma PIN-koodi pärast eemalolekut",
  "appLock.offSub": "Väljas. Parley avaneb ilma PIN-koodita",
  "appLock.setTitle": "Lülita rakenduse lukk sisse",
  "appLock.turnOn": "Lülita sisse",
  "appLock.on": "Rakenduse lukk on sees",
  "appLock.off": "Rakenduse lukk on väljas",
  "appLock.change": "Muuda PIN-koodi",
  "appLock.changeSub": "Valige rakenduse luku uus PIN-kood",
  "appLock.changed": "Rakenduse luku PIN-kood muudeti",
  "appLock.turnOff": "Lülita rakenduse lukk välja",
  "appLock.offHint": "Rakenduse luku väljalülitamiseks sisestage selle PIN-kood",
  "appLock.after": "Lukusta pärast",
  "appLock.now": "Kohe",
  "appLock.oneMinute": "1 minut eemal",
  "appLock.fiveMinutes": "5 minutit eemal",
  "appLock.newPin": "Uus PIN-kood",
  "appLock.newPinHint": "4 kuni 6 numbrit",
  "appLock.again": "Sisestage uuesti",
  "appLock.currentPin": "Praegune PIN-kood",
  "appLock.currentPinHint": "PIN-kood, mida praegu kasutate",
  "appLock.enter": "Sisestage oma PIN-kood",
  "appLock.lockedHint": "4 kuni 6 numbrit",
  "appLock.lockedTitle": "Parley on lukus",
  "appLock.lockedSub": "Avamiseks sisestage rakenduse luku PIN-kood",
  "appLock.unlock": "Ava lukk",
  "clockOff": "Teie seadme kell on {minutes} minutit valesti, seega võivad teie saadetud sõnumite kellaajad olla valed. Lülitage seadme seadetes sisse automaatne kuupäev ja kellaaeg.",
  "home.invite": "Kutsu sõber",
  "home.inviteSub": "Saada kellelegi Parley link",
  "home.inviteText": "Liitu minuga Parleys",
  "help.feedbackSub": "Ütle meeskonnale, mis töötab ja mis mitte",
  "help.privacy": "Privaatsuspoliitika",
  "help.privacySub": "Kuidas Parley sinu andmeid käsitleb",
  "storage.sent": "Saadetud",
  "storage.received": "Vastu võetud",
  "storage.mediaSent": "Saadetud fotod, videod, häälsõnumid ja failid",
  "storage.mediaReceived": "Vastu võetud fotod, videod, häälsõnumid ja failid",
  "storage.lessData": "Kõnedes kasuta vähem andmeid",
  "storage.lessDataOn": "Madalam kvaliteet, vähem andmeid",
  "storage.lessDataOff": "Täis kvaliteet",
  "storage.lessDataNote": "Vähendab kõnede pildi- ja helikvaliteeti, et need kasutaksid vähem mobiilset andmesidet. Rakendub järgmisest kõnest.",
  "storage.usage": "Võrgukasutus",
  "storage.usageNote": "Mida see brauser on alates {date} saatnud ja vastu võtnud. Kõnesid ei arvestata: nende heli ja pilt liiguvad otse seadmete vahel.",
  "storage.resetUsage": "Lähtesta loendurid",
  "privacy.protectIp": "Kaitse kõnedes IP-aadressi",
  "privacy.protectIpSub": "Teie kõned liiguvad läbi Parley releeserveri, nii et inimesed, kellele helistate, ei näe teie IP-aadressi. Kõne kvaliteet võib olla veidi madalam.",
  "privacy.cameraEffects": "Luba kaameraefektid",
  "privacy.cameraEffectsSub": "Filtrid ja taustad teie kaamerale videokõnedes. Kui see on väljas, on efektide nupp peidetud.",
  "privacy.callFiltering": "Kõned tundmatutelt inimestelt",
  "privacy.callFilteringNote": "Tundmatud inimesed on need, kes ei ole teie kontaktides. Teie kontaktide kõned helisevad alati.",
  "privacy.filterNever": "Helise nagu tavaliselt",
  "privacy.filterNeverSub": "Kõigi kõned, kes saavad teile helistada, helisevad.",
  "privacy.filterAsk": "Küsi, miks nad helistavad",
  "privacy.filterAskSub": "Neil palutakse öelda, kes nad on ja miks nad helistavad. Näete nende sõnu, kui telefon heliseb, ja otsustate, kas vastata.",
  "help.setupSub": "Teie nimi ja foto, imporditavad vestlused ja teavitused",
  "help.a4": "Avage Kõned ja puudutage nuppu Plaani või puudutage kellegi teabes nuppu Plaani. Valige, kellega, päev ja kellaaeg. Parley tuletab teile viis minutit varem meelde ja kõne algab selle kaardilt jaotises Tulevased.",
  "help.a5": "Puudutage grupis kõnenuppu. Hääl- või videokõne heliseb kõigil grupiliikmetel, kes on vabad; häälvestlus ei helise kellelgi ja teised liituvad, millal soovivad. Iga grupiliige saab käimasoleva kõnega liituda vestluse ülaosas olevalt ribalt. Kuni 16 inimest.",
  "locked.note": "Vestluse lukk hoiab vestlused teie ekraanidel varjul ja nende teavitustes ei kuvata nimesid ega teksti. Lukustatud vestlused on otsast-lõpuni krüptitud nagu iga teine vestlus; PIN-kood peidab need ainult selles seadmes.",
  "qr.open": "QR-kood",
  "qr.title": "QR-kood",
  "qr.mine": "Minu kood",
  "qr.scan": "Skanni kood",
  "qr.contact": "Parley kontakt",
  "qr.codeLabel": "QR-kood, et saata Parleys sõnum kontaktile {name}",
  "qr.private": "Teie QR-kood on privaatne. Igaüks, kellega seda jagate, saab selle skannida ja teile sõnumi saata, isegi kui muidu saavad teile kirjutada ainult teie kontaktid.",
  "qr.copyLink": "Kopeeri link",
  "qr.copied": "Link kopeeriti",
  "qr.shareText": "Saada Parleys sõnum kontaktile {name}",
  "qr.reset": "Lähtesta QR-kood",
  "qr.resetTitle": "Kas lähtestada teie QR-kood?",
  "qr.resetBody": "Teie praegune QR-kood ja link lakkavad töötamast. Kõik, kellel need on, vajavad teie uut koodi.",
  "qr.resetAction": "Lähtesta",
  "qr.resetDone": "QR-kood lähtestati",
  "qr.pointCamera": "Suunake kaamera Parley QR-koodile",
  "qr.scanHint": "Skannige kellegi Parley QR-kood, et näha, kes see on, ja talle sõnum saata.",
  "qr.fromPhoto": "Skanni fotolt",
  "qr.scanAgain": "Skanni uuesti",
  "qr.reading": "Foto lugemine…",
  "section.manageStorage": "Manage storage", // en
  "home.storageMediaSub": "Storage on this device, network usage, auto-download", // en
  "chats.fullQualityHdNote": "Off, photos are made smaller before they go: standard or HD, as Your data → Media upload quality says. On, they go up as they were taken, which takes more data. Documents always go up as they are.", // en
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
  "autoDownload.note": "Your own media always shows. Media that waits shows a small blurred picture and its size; tap it to download. Most computers don’t tell the browser which network they’re on, so Parley counts them as Wi-Fi, and no browser can tell when a phone is roaming.", // en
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
  "manage.honest": "Your chats and their files stay on Parley’s server, sealed so only the people in each chat can open them. Deleting here frees space on this device only: a file downloads again when you open it.", // en
  "manage.review": "Review and delete items", // en
  "manage.large": "Larger than 5 MB", // en
  "manage.chats": "Chats", // en
  "manage.statuses": "Status updates", // en
  "manage.other": "Other media", // en
  "manage.otherSub": "From chats this browser hasn’t opened lately", // en
  "manage.count_one": "{count} file · {size}", // en
  "manage.count_other": "{count} files · {size}", // en
  "manage.emptyTitle": "Nothing kept here yet", // en
  "manage.emptyText": "Photos, videos, voice messages and documents you open are kept on this device, so they never download twice.", // en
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
  "storage.powerNote": "Stickers and GIFs show a still picture, video messages don’t play by themselves, most motion stops and surfaces are drawn solid instead of blurred, so Parley uses less battery.", // en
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
};
