import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const et: Translation<typeof en> = {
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
  "privacy.messagesQuestion": "Kes võib teile sõnumeid saata",
  "privacy.messagesNote": "Kui keegi ei saa teile sõnumeid saata, antakse talle vestluse alustamisel sellest teada.",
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
  "section.chatBackup": "Vestluste varukoopia",
  "chatBackup.row": "Vestluste varukoopia",
  "chatBackup.rowOff": "Väljas",
  "chatBackup.rowLast": "Viimane varukoopia: {when}",
  "chatBackup.rowNone": "Sees, esimene varukoopia ei ole veel valmis",
  "chatBackup.offTitle": "Varundage oma vestlused",
  "chatBackup.offBody": "Saate oma sõnumid tagasi, kui kaotate telefoni või vahetate selle välja, ilma et oleks vaja teist seadet. Varukoopiat saavad avada ainult teie taastevõti või pääsuvõti. Parley ei saa.",
  "chatBackup.turnOn": "Lülita varukoopia sisse",
  "chatBackup.onTitle": "Teie vestlused on varundatud",
  "chatBackup.noneYetTitle": "Varukoopia on sees",
  "chatBackup.noneYet": "Esimene varukoopia ei ole veel valmis.",
  "chatBackup.lastBackup": "Viimane varukoopia",
  "chatBackup.size": "Suurus",
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Tehtud sellel seadmel",
  "chatBackup.madeOn": "Tehtud seadmel {device}",
  "chatBackup.otherDevice": "Teie varukoopiaid teeb {device}. Varundage nüüd, et teha neid hoopis sellel seadmel.",
  "chatBackup.deviceGone": "Seade, mis teie varukoopiaid tegi, on välja logitud. Varundage nüüd, et jätkata sellelt seadmelt.",
  "chatBackup.olderOnServer": "Parley server näitab vanemat varukoopiat kui viimane, mille see seade tegi, seega on uus varukoopia nüüd vajalik.",
  "chatBackup.backUpNow": "Varunda kohe",
  "chatBackup.preparing": "Sõnumite krüptimine…",
  "chatBackup.backingUp": "Varundamine… {percent}",
  "chatBackup.sent": "{size} saadetud, otsast-lõpuni krüptitud",
  "chatBackup.finishing": "Lõpetamine…",
  "chatBackup.doneToast": "Teie vestlused on varundatud.",
  "chatBackup.settings": "Varunda",
  "chatBackup.frequency": "Varunda automaatselt",
  "chatBackup.daily": "Iga päev",
  "chatBackup.dailySub": "Kord päevas, kui Parley on avatud",
  "chatBackup.weekly": "Iga nädal",
  "chatBackup.weeklySub": "Kord nädalas, kui Parley on avatud",
  "chatBackup.monthly": "Iga kuu",
  "chatBackup.monthlySub": "Kord kuus, kui Parley on avatud",
  "chatBackup.off": "Väljas",
  "chatBackup.offSub": "Ainult siis, kui puudutate nuppu Varunda kohe",
  "chatBackup.videos": "Kaasa videod",
  "chatBackup.videosOn": "Videod esitatakse uues telefonis",
  "chatBackup.videosOff": "Videod jäävad uues telefonis lukku",
  "chatBackup.wifi": "Varunda ainult Wi-Fi kaudu",
  "chatBackup.wifiOn": "Automaatsed varukoopiad ootavad Wi-Fi-ühendust",
  "chatBackup.wifiOff": "Automaatsed varukoopiad kasutavad ka mobiilset andmesidet",
  "chatBackup.settingsNote": "Varukoopia sisaldab teie sõnumite teksti ning teie fotode, videote ja dokumentide võtmeid. Failid ise jäävad krüptituna Parley serverisse, nii et varukoopia püsib väike.",
  "chatBackup.protection": "Otsast-lõpuni krüptimine",
  "chatBackup.byKey": "Kaitstud taastevõtmega",
  "chatBackup.byKeySub": "Selle avab teie 64-kohaline võti",
  "chatBackup.byPasskey": "Kaitstud pääsuvõtmega",
  "chatBackup.byPasskeySub": "Selle avab teie sõrmejälg, nägu või ekraanilukk",
  "chatBackup.protectionNote": "Parley ei saa teie varukoopiat avada ega selle võtit lähtestada. Ilma teie võtme või pääsuvõtmeta ei saa varukoopiat taastada.",
  "chatBackup.changeTitle": "Muuda kaitset",
  "chatBackup.changeKey": "Muuda taastevõtit",
  "chatBackup.changeKeySub": "Hankige uus võti. Vana lakkab töötamast.",
  "chatBackup.usePasskey": "Kasuta hoopis pääsuvõtit",
  "chatBackup.usePasskeySub": "Avage see sõrmejälje, näo või ekraaniluku abil",
  "chatBackup.useKey": "Kasuta hoopis taastevõtit",
  "chatBackup.useKeySub": "64-kohaline võti, mis töötab igas telefonis",
  "chatBackup.changeNote": "Teie varukoopia krüptitakse kohe uuesti. Vana kaitse lakkab töötamast, kui see on tehtud.",
  "chatBackup.restoreRow": "Taasta varukoopiast",
  "chatBackup.restoreRowSub": "Too sellel seadmel oma varukoopiast sõnumid tagasi",
  "chatBackup.fileGroup": "Varukoopia fail",
  "chatBackup.fileRow": "Varukoopia fail",
  "chatBackup.turnOff": "Lülita varukoopia välja",
  "chatBackup.turnOffSub": "Kustutab teie varukoopia Parley serverist",
  "chatBackup.turnOffTitle": "Kas lülitada vestluste varukoopia välja?",
  "chatBackup.turnOffBody": "Teie varukoopia kustutatakse nüüd Parley serverist. Teie seadmetes olevad sõnumid jäävad alles.",
  "chatBackup.turnOffAction": "Lülita välja",
  "chatBackup.turnedOff": "Vestluste varukoopia on väljas. Teie varukoopia kustutati.",
  "chatBackup.protectTitle": "Kaitske oma varukoopiat",
  "chatBackup.protectBody": "Valige, mis teie varukoopia avab. Parley ei saa seda avada ega teie eest lähtestada.",
  "chatBackup.passkeyOption": "Pääsuvõti",
  "chatBackup.passkeyOptionSub": "Teie sõrmejälg, nägu või ekraanilukk. Parim, kui teie pääsuvõtmed liiguvad teiega uude telefoni.",
  "chatBackup.passkeyNo": "See brauser ei saa varukoopiat pääsuvõtmega lukustada.",
  "chatBackup.keyOption": "64-kohaline taastevõti",
  "chatBackup.keyOptionSub": "Kirjutage see üles või hoidke paroolihalduris. Töötab igas telefonis.",
  "chatBackup.recommended": "Soovitatud",
  "chatBackup.continue": "Jätka",
  "chatBackup.keyTitle": "Teie taastevõti",
  "chatBackup.keyBody": "Kirjutage see üles või salvestage turvalisse kohta, telefonist eemal. Vajate seda oma vestluste taastamiseks ja Parley ei saa seda uuesti näidata.",
  "chatBackup.keyAria": "Taastevõti, 16 rühma 4 numbriga",
  "chatBackup.copy": "Kopeeri",
  "chatBackup.copied": "Võti kopeeritud. Kleepige see turvalisse kohta.",
  "chatBackup.download": "Salvesta failina",
  "chatBackup.saved": "Olen selle salvestanud",
  "chatBackup.group": "Rühm {n}",
  "chatBackup.groupDigits": "Rühm {n}: {digits}",
  "chatBackup.confirmTitle": "Kinnitage oma võti",
  "chatBackup.confirmBody": "Sisestage oma taastevõtme rühmad {a} ja {b}, et teaksite, et see teil olemas on.",
  "chatBackup.confirmWrong": "See ei ühti teie võtmega. Kontrollige neid kahte rühma ja proovige uuesti.",
  "chatBackup.showAgain": "Näita võtit",
  "chatBackup.confirm": "Lülita varukoopia sisse",
  "chatBackup.confirmChange": "Kasuta uut võtit",
  "chatBackup.passkeyWaiting": "Kasutage varukoopia lukustamiseks oma pääsuvõtit…",
  "chatBackup.passkeyName": "Vestluste varukoopia",
  "chatBackup.keyFileTitle": "Parley vestluste varukoopia: taastevõti kasutajale @{handle}",
  "chatBackup.keyFileNote": "Hoidke see turvalises kohas, telefonist eemal. See avab teie vestluste varukoopia ja Parley ei saa seda lähtestada.",
  "chatBackup.restoreTitle": "Taastage oma vestlused",
  "chatBackup.restoreFrom": "Varukoopia ajast {when}",
  "chatBackup.restoreSize": "{size}, tehtud seadmel {device}",
  "chatBackup.restoreBody": "Sisestage taastevõti, mille salvestasite varukoopia sisselülitamisel.",
  "chatBackup.restorePasskeyBody": "See varukoopia on lukustatud pääsuvõtmega. Kasutage seda oma vestluste taastamiseks.",
  "chatBackup.keyLabel": "Taastevõti",
  "chatBackup.keyPlaceholder": "64 numbrit",
  "chatBackup.keyCount": "{count} / 64 numbrit",
  "chatBackup.restore": "Taasta",
  "chatBackup.restorePasskey": "Taasta pääsuvõtmega",
  "chatBackup.notNow": "Mitte praegu",
  "chatBackup.checking": "Võtme kontrollimine…",
  "chatBackup.downloading": "{got} / {total}",
  "chatBackup.restoring": "Taastamine… {percent}",
  "chatBackup.restoredTitle": "Vestlused taastatud",
  "chatBackup.restored_one": "{count} sõnum tuli teie varukoopiast tagasi.",
  "chatBackup.restored_other": "{count} sõnumit tuli teie varukoopiast tagasi.",
  "chatBackup.restoredNone": "Kõik teie varukoopias olev oli sellel seadmel juba olemas.",
  "chatBackup.restoredNote": "Sõnum, mis saabus pärast {when}, kuvab teksti „Ootan seda sõnumit“, kuni puudutate nuppu Küsi uuesti, et saatja telefon selle uuesti saadaks.",
  "chatBackup.close": "Valmis",
  "chatBackup.unlockTitle": "Varundage sellelt seadmelt",
  "chatBackup.unlockBody": "Sisestage oma taastevõti üks kord, et see seade saaks teie varukoopiaid teha.",
  "chatBackup.unlockPasskeyBody": "Kasutage oma pääsuvõtit üks kord, et see seade saaks teie varukoopiaid teha.",
  "chatBackup.unlock": "Jätka",
  "chatBackup.unlockPasskey": "Kasuta pääsuvõtit",
  "chatBackup.offerOther": "Võite selle seadme kinnitada ka sisse logitud telefonis või arvutis.",
  "back": "Tagasi seadete juurde",
  "title": "Seaded",
  "section.account": "Konto",
  "section.privacy": "Privaatsus",
  "section.devices": "Seotud seadmed",
  "section.chats": "Vestlused",
  "section.notifications": "Teavitused",
  "section.appearance": "Appearance preferences",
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
  "bump.open": "Jaga puudutamisega",
  "bump.title": "Jaga puudutamisega",
  "bump.listenTitle": "Puudutage telefone kokku",
  "bump.timeout": "Ükski telefon ei tulnud piisavalt lähedale",
  "bump.again": "Proovi uuesti",
  "bump.noSound": "See brauser ei saa heli kaudu jagada",
  "bump.micOff": "Lubage Parleyl puudutamiseks mikrofon",
  "bump.save": "Salvesta kontakt",
  "bump.notNow": "Mitte praegu",
  "bump.saved": "Salvestati teie kontaktidesse",
  "username.title": "Kasutajanimi",
  "username.changed": "Teie kasutajanimi on nüüd {handle}",
  "username.wait": "Muutsite oma kasutajanime hiljuti. Saate seda uuesti muuta {date}.",
  "username.invalid": "Kasutage 3 kuni 24 väiketähte, numbrit, punkti või allkriipsu.",
  "username.rules": "3 kuni 24 väiketähte, numbrit, punkti või allkriipsu. Kasutajanime saab muuta kord 14 päeva jooksul.",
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
  "twoStep.setupText": "Lisage see võti autentimisrakendusse ja sisestage seejärel selle kuvatav kuuekohaline kood.",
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
  "visibility.nobody": "Mitte keegi",
  "privacy.lastSeen": "Viimati võrgus",
  "privacy.lastSeenQuestion": "Kes näeb, millal olite viimati võrgus",
  "privacy.lastSeenNote": "Valik „Mitte keegi“ peidab teie eest ka teiste inimeste viimati võrgus olemise ajad.",
  "privacy.photo": "Profiilifoto",
  "privacy.photoQuestion": "Kes näeb teie profiilifotot",
  "privacy.about": "Kirjeldus",
  "privacy.aboutQuestion": "Kes näeb teie kirjeldust",
  "privacy.groups": "Grupid",
  "privacy.groupsQuestion": "Kes võib teid gruppidesse lisada",
  "privacy.groupsNote": "Igaüks, kes ei saa teid lisada, võib teile selle asemel saata liitumislingi.",
  "privacy.calls": "Kõned",
  "privacy.callFiltering": "Kõned tundmatutelt inimestelt",
  "privacy.callFilteringNote": "Teie kontaktide kõned heliseevad alati.",
  "privacy.filterNever": "Helise nagu tavaliselt",
  "privacy.filterNeverSub": "Kõigi kõned, kes saavad teile helistada, helisevad.",
  "privacy.filterAsk": "Küsi, miks nad helistavad",
  "privacy.filterAskSub": "Nad ütlevad, kes nad on ja miks helistavad, enne kui telefon heliseb.",
  "privacy.silenceCalls": "Vaigista tundmatud helistajad",
  "privacy.silenceCallsSub": "Need ei helise ja kuvatakse vastamata kõnedena.",
  "privacy.protectIp": "Kaitse kõnedes IP-aadressi",
  "privacy.protectIpSub": "Kõned lähevad läbi Parley releeserveri, nii et teie IP-aadress jääb peidetuks.",
  "privacy.cameraEffects": "Luba kaameraefektid",
  "privacy.cameraEffectsSub": "Filtrid ja taustad videokõnedes.",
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
  "chats.timerNote": "Iga vestlus saab oma taimerit muuta oma teabeekraanil.",
  "chats.archive": "Arhiiv",
  "chats.keepArchived": "Hoia vestlused arhiveerituna",
  "chats.keepArchivedOn": "Uued sõnumid neid arhiivist ei too",
  "chats.keepArchivedOff": "Uued sõnumid toovad need tagasi",
  "chats.showUpdates": "Näita uuendusi",
  "chats.showUpdatesOn": "Uuendused kuvatakse vestluste loendis",
  "chats.showUpdatesOff": "Uuendused on vestluste loendist peidetud",
  "chats.links": "Lingid",
  "chats.linkPreviews": "Lingi eelvaated",
  "chats.linkPreviewsOn": "Veebilinkide kaardid vestlustes",
  "chats.linkPreviewsOff": "Kaarte ei kuvata ja teie saadetud linkide kohta ei laadita midagi",
  "chats.voiceTranscripts": "Häälsõnumite tekstiversioonid",
  "chats.voiceTranscriptsOn": "Häälsõnumitele lisatakse tekstiversioon, mis saadetakse koos nendega.",
  "chats.voiceTranscriptsOff": "Häälsõnumid saadetakse ilma tekstiversioonita.",
  "chats.voiceTranscriptsNote": "Chrome ja Edge saadavad heli oma kõneteenusele. Teised brauserid tekste ei anna.",
  "chats.linkPreviewsNote": "Parley server laeb iga lingi kaardi tegemiseks ühe korra.",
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
  "locked.note": "Vestluse lukk hoiab vestlused teie ekraanidel varjul ja nende teavitustes ei kuvata nimesid ega teksti. Lukustatud vestlused on otsast-lõpuni krüptitud nagu iga teine vestlus; PIN-kood peidab need ainult selles seadmes.",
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
  "notify.testAlert": "Saada katseteavitus",
  "notify.testAlertSub": "Saadab ühe igasse teie seadmesse",
  "notify.testAlertOff": "Lülitage kõigepealt sisse ülal olevad teavitused",
  "notify.testAlertSend": "Saada",
  "notify.testSent": "Katseteavitus saadetud. See peaks saabuma mõne sekundi jooksul.",
  "notify.testNone": "Ühtegi seadet pole teavituste jaoks veel seadistatud.",
  "notify.testBody": "Teavitused töötavad selles seadmes.",
  "notify.blocked": "Blokeeritud teie brauseri saidiseadetes",
  "notify.closedUnsupported": "See brauser ei saa näidata teavitusi, kui Parley on suletud",
  "notify.messages": "Sõnumid",
  "notify.messagesSub": "Uued sõnumid ühe-ühele vestlustes",
  "notify.groups": "Grupid",
  "notify.groupsSub": "Uued sõnumid gruppides ja teadetes",
  "notify.calls": "Kõned",
  "notify.callsSub": "Sissetulevad häälkõned ja videokõned",
  "clockOff": "Teie seadme kell on {minutes} minutit valesti, seega võivad teie saadetud sõnumite kellaajad olla valed. Lülitage seadme seadetes sisse automaatne kuupäev ja kellaaeg.",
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
  "appLock.biometric": "Ava sõrmejäljega või näoga",
  "appLock.useBiometric": "Kasuta sõrmejälge või nägu",
  "appLock.biometricReason": "Ava Parley",
  "import.media.clear": "Kustuta meedia",
  "import.media.clearTitle": "Kas kustutada meedia kõigist sinu seadmetest?",
  "import.media.clearText": "Selles vestluses olevad pildid, videod ja failid eemaldatakse kõigist sinu seadmetest. Sõnumid jäävad alles.",
  "import.media.clearConfirm": "Kustuta meedia",
  "import.media.cleared": "Meedia kustutatud",
  "chats.callLog": "Kõnede ajalugu",
  "chats.fullQuality": "Saada fotod täiskvaliteedis",
  "chats.fullQualitySub": "Fotod säilitavad oma suuruse ja detailid",
  "chats.callLogOff": "Kõnede ajalugu säilib, kuni see kustutatakse",
  "chats.callLogOn": "Kõnelogid kustutatakse pärast {length}",
  "chats.callLogNote": "Vanemad kõned kustutatakse automaatselt.",
  "notify.reactions": "Reaktsioonid",
  "notify.reactionsSub": "Kui keegi reageerib teie sõnumile",
  "notify.previews": "Näita eelvaateid",
  "notify.previewsSub": "Näita uute sõnumite teksti teavituses",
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
  "tone.pop": "Pop", // en
  "tone.popHint": "Kiire tõusev piiks",
  "tone.chime": "Kellahelin",
  "tone.chimeHint": "Kolm tõusvat nooti",
  "tone.drop": "Tilk",
  "tone.dropHint": "Langev veepiisk",
  "tone.silent": "Hääletu",
  "tone.silentHint": "Heli puudub",
  "storage.saved": "Salvestatud teie kontole",
  "storage.chats": "Vestlused",
  "storage.texts": "Tekstisõnumid",
  "storage.media": "Fotod, häälsõnumid ja kleebised",
  "storage.documents": "Dokumendid",
  "storage.none": "Puudub",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "Olekud",
  "storage.statusesValue": "{mine} teie · {others} teistelt",
  "storage.calls": "Kõnelogi kirjed",
  "storage.note": "Vestlused asuvad Parley serveris, nii et iga seade, kuhu sisse logite, kuvab need.",
  "storage.sent": "Saadetud",
  "storage.received": "Vastu võetud",
  "storage.mediaSent": "Saadetud fotod, videod, häälsõnumid ja failid",
  "storage.mediaReceived": "Vastu võetud fotod, videod, häälsõnumid ja failid",
  "storage.lessData": "Kõnedes kasuta vähem andmeid",
  "storage.lessDataOn": "Madalam kvaliteet, vähem andmeid",
  "storage.lessDataOff": "Täis kvaliteet",
  "storage.lessDataNote": "Vähendab kõnede kvaliteeti, et kõned kasutaksid vähem mobiilset andmesidet.",
  "storage.usage": "Võrgukasutus",
  "storage.usageNote": "Loetud alates {date}. Kõned ei ole kaasatud.",
  "storage.resetUsage": "Lähtesta statistika",
  "storage.power": "Energiasääst",
  "storage.powerOff": "Väljas",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Automaatne",
  "storage.powerNote": "Peatab enamiku liikumisest ja piltidest, et Parley kasutaks vähem akut.",
  "storage.powerAutoNote": "Lülitub ise sisse, kui aku tase on alla {percent} ja seade ei lae.",
  "storage.powerAutoNow": "Praegu sees: aku tase on {percent}.",
  "storage.powerAutoUnknown": "See brauser ei ütle, kui laetud aku on, seega jääb Automaatne siin välja lülitatuks.",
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
  "help.setupSub": "Teie nimi ja foto, imporditavad vestlused ja teavitused",
  "help.shortcutsSub": "Otsing, uus vestlus, arhiiv, saatmine",
  "help.questions": "Levinud küsimused",
  "help.q1": "Kuidas leida kedagi?",
  "help.a1": "Puudutage vestluste nupul ja otsige nime, kasutajanime või telefoninumbri järgi. Inimene ilmub ainult siis, kui tal on Parley konto.",
  "help.q2": "Kuidas alustada gruppi?",
  "help.a2": "Puudutage kirjutamise nuppu, valige Uus grupp, valige inimesed ja seejärel andke grupile nimi.",
  "help.q3": "Mis on kogukonnad?",
  "help.a3": "Kogukonnas on teadete kanal, kuhu postitavad ainult adminid, ja kõik grupid, mille liikmed alustavad. Liituge kogukonnaga valikust Kogukonnad.",
  "help.q4": "Kuidas plaanitud kõned toimivad?",
  "help.a4": "Avage Kõned ja puudutage nuppu Plaani või puudutage kellegi teabes nuppu Plaani. Valige, kellega, päev ja kellaaeg. Parley tuletab teile viis minutit varem meelde ja kõne algab selle kaardilt jaotises Tulevased.",
  "help.q5": "Kuidas grupikõned toimivad?",
  "help.a5": "Puudutage grupis kõnenuppu. Hääl- või videokõne heliseb kõigil grupiliikmetel, kes on vabad; häälvestlus ei helise kellelgi ja teised liituvad, millal soovivad. Iga grupiliige saab käimasoleva kõnega liituda vestluse ülaosas olevalt ribalt. Kuni 64 inimest.",
  "help.q6": "Kuidas vestlust peita?",
  "help.a6": "Avage selle teabeekraan ja lülitage sisse Vestluse lukk. Vestlus liigub vestluste ülaosas olevasse jaotisse Lukustatud vestlused, mis avaneb teie PIN-koodiga.",
  "help.version": "Parley {version}", // en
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
  "privacy.seenNote": "Minu kontaktid on inimesed, kellega olete vestelnud või helistanud.",
  "privacy.everyoneSub": "Igaüks Parleys",
  "privacy.contactsSub": "Inimesed, kellega olete vestelnud või helistanud",
  "privacy.hiddenSub": "Kõigi eest peidetud",
  "privacy.noAddSub": "Keegi ei saa teid lisada",
  "privacy.photoNote": "Inimesed, kes ei saa teie fotot näha, näevad teie initsiaale.",
  "privacy.blockedTitle": "Blokeeritud",
  "privacy.blockedNote": "Blokeeritud inimesed ei saa teile sõnumeid saata, helistada ega teie profiili näha.",
  "privacy.howToBlock": "Inimese blokeerimiseks avage tema vestluse teave.",
  "privacy.unblock": "Eemalda blokeering",
  "privacy.unblockName": "Eemalda {name} blokeering",
  "notify.style": "Teavituse stiil",
  "home.invite": "Kutsu sõber",
  "home.inviteSub": "Saada kellelegi Parley link",
  "home.inviteText": "Liitu minuga Parleys",
  "help.feedbackSub": "Ütle meeskonnale, mis töötab ja mis mitte",
  "help.privacy": "Privaatsuspoliitika",
  "help.privacySub": "Kuidas Parley sinu andmeid käsitleb",
  "section.manageStorage": "Halda salvestusruumi",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "Kui see on välja lülitatud, tehakse fotod enne saatmist väiksemaks.",
  "storage.device": "Sellel seadmel",
  "storage.manage": "Halda salvestusruumi",
  "storage.manageSub": "{size} meediat sellel seadmel",
  "storage.manageSubNone": "Sellel seadmel ei ole veel meediat",
  "storage.network": "Võrk",
  "autoDownload.title": "Meedia automaatne allalaadimine",
  "autoDownload.mobile": "Mobiilse andmeside kasutamisel",
  "autoDownload.wifi": "Wi-Fi-ga ühendatuna",
  "autoDownload.none": "Meediat pole",
  "autoDownload.all": "Kogu meedia",
  "autoDownload.photos": "Fotod",
  "autoDownload.audio": "Heli",
  "autoDownload.videos": "Videod",
  "autoDownload.documents": "Dokumendid",
  "autoDownload.audioSub": "Häälsõnumid ja helifailid",
  "autoDownload.documentsSub": "Hoitakse sellel seadmel, et need avaneksid kohe",
  "autoDownload.note": "Teie enda meedia kuvatakse alati. Arvutid loetakse alati Wi-Fi-ks.",
  "autoDownload.sheetNote": "Märgitu laaditakse selles võrgus ise alla. Kõik muu ootab puudutust.",
  "quality.title": "Meedia üleslaadimise kvaliteet",
  "quality.row": "Fotod ja videod",
  "quality.standard": "Tavakvaliteet",
  "quality.standardSub": "Väiksem ja kiiremini saadetav, parim mobiilse andmeside jaoks",
  "quality.hd": "HD-kvaliteet",
  "quality.hdSub": "Teravam ja umbes neli korda suurem",
  "quality.note": "Iga foto ja video võib siiski minna teisiti: puudutage enne saatmist HD.",
  "manage.onDevice": "Meedia sellel seadmel",
  "manage.legendMedia": "Meedia",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Salvestusruum, mille see brauser Parleyle annab: {media} meediat, {other} muid andmeid, {free} vaba",
  "manage.honest": "Siin kustutamine vabastab ruumi ainult sellel seadmel. Failid laaditakse uuesti alla, kui need avate.",
  "manage.review": "Vaata üle ja kustuta üksused",
  "manage.large": "Suuremad kui 5 MB",
  "manage.chats": "Vestlused",
  "manage.statuses": "Olekuuendused",
  "manage.other": "Other media",
  "manage.otherSub": "Vestlustest, mida see brauser pole hiljuti avanud",
  "manage.count_one": "{count} fail · {size}",
  "manage.count_other": "{count} faili · {size}",
  "manage.files_one": "{count} fail",
  "manage.files_other": "{count} faili",
  "manage.emptyTitle": "Siin pole veel midagi",
  "manage.emptyText": "Teie avatud meedia hoitakse sellel seadmel, nii et seda ei laadita kunagi kaks korda alla.",
  "manage.sort": "Sorteeri",
  "manage.largest": "Suurimad",
  "manage.newest": "Uusimad",
  "manage.selectAll": "Vali kõik",
  "manage.selectNone": "Tühista valik",
  "manage.selected_one": "{count} valitud · {size}",
  "manage.selected_other": "{count} valitud · {size}",
  "manage.delete": "Kustuta sellelt seadmelt",
  "manage.deleteTitle_one": "Kas kustutada {count} fail sellelt seadmelt?",
  "manage.deleteTitle_other": "Kas kustutada {count} faili sellelt seadmelt?",
  "manage.deleteBody": "Need jäävad vestlusesse. Need laaditakse uuesti alla Parley serverist, kui need avate.",
  "manage.freeUp": "Vabasta ruumi",
  "manage.freeUpTitle": "Kas vabastada {size}?",
  "manage.freeUpBody": "Sõnumid jäävad alles. Selle vestluse fotod, videod, häälsõnumid ja dokumendid eemaldatakse sellelt seadmelt ja laaditakse uuesti alla, kui need avate.",
  "manage.freed": "Vabastati {size}",
  "manage.pick": "Vali {name}",
  "manage.chatEmpty": "Sellest vestlusest ei ole sellel seadmel midagi",
  "manage.back": "Tagasi jaotisse Halda salvestusruumi",
  "manage.file": "Fail",
  "section.payments": "Maksed",
  "home.paymentsSub": "Teie UPI ID maksetaotluste jaoks",
  "payments.yourId": "Teie UPI ID",
  "payments.idLabel": "UPI ID", // en
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "Sisestage UPI ID kujul name@bank.",
  "payments.nameLabel": "Maksjatele kuvatav nimi",
  "payments.sealedNote": "Krüptitud ainult teie enda seadmetele. Teised näevad seda ainult teie saadetud maksekaartidel.",
  "payments.saved": "UPI ID salvestatud",
  "payments.cantSave": "See seade ei saa seda veel salvestada. Avage Parley mõnes oma teises seadmes ja proovige siis uuesti.",
  "payments.emptyTitle": "Lisage oma UPI ID",
  "payments.emptyBody": "Et inimesed saaksid teile maksetaotluse kaudu oma UPI rakenduses maksta. See on krüptitud teie seadmetele; teised näevad seda ainult teie saadetud kaartidel.",
  "payments.add": "Lisa UPI ID",
  "payments.change": "Muuda UPI ID-d",
  "payments.shownAs": "Kuvatakse nimega {name}",
  "payments.idNote": "Teie saadetavad maksetaotlused sisaldavad seda UPI ID-d, krüptituna kaardis.",
  "payments.showQr": "Näita minu UPI QR-koodi",
  "payments.showQrSub": "Kood, mille igaüks saab teile maksmiseks skaneerida",
  "payments.qrLabel": "UPI QR-kood kasutajale {name} maksmiseks",
  "payments.qrScan": "Makske skaneerides mis tahes UPI rakendusega",
  "payments.remove": "Eemalda UPI ID",
  "payments.removeTitle": "Kas eemaldada teie UPI ID?",
  "payments.removeBody": "See eemaldatakse kõigist teie seadmetest. Juba saadetud kaardid säilitavad neis oleva UPI ID.",
  "payments.lockedTitle": "Salvestatud teistes teie seadmetes",
  "payments.lockedSub": "Krüptitud nii, et seda saavad lugeda ainult teie seadmed",
  "payments.lockedNote": "See kuvatakse siin, kui üks teie teistest Parley avatud seadmetest on sellele võtme saatnud.",
  "payments.lockedForm": "Teie salvestatud UPI ID on krüptitud teie teistele seadmetele ja seda ei saa siin veel lugeda. Avage Parley ühes neist või sisestage see siia.",
  "payments.howTitle": "Kuidas maksed töötavad",
  "payments.how1": "Valik Lisa manus → Makse vestluses palub kellelgi teile maksta, jagab grupis arve või maksab kellelegi. Nupp Maksa UPI-ga avab maksja enda UPI rakenduse summa juba sisestatult; arvutis kuvab see skaneeritava UPI QR-koodi.",
  "payments.how2": "Parley ei liiguta raha ega näe makseid. „Olen maksnud“ ja „Kätte saadud“ on see, mida inimesed kaardil puudutavad, seega veenduge oma UPI rakenduses või pangas.",
  "payments.how3": "Kaardid on otsast-lõpuni krüptitud: server ei näe kunagi summat, märkust ega kellegi UPI ID-d.",
  "import.auto": "Iga failis olev vestlus tuuakse korraga sisse. Parley leiab igaühest teie nime.",
  "import.source.whatsapp": "Vali eksporditud .zip või .txt",
  "import.source.telegram": "Vali eksporditud result.json",
  "chatBackup.downloaded": "Alla laaditud",
  "chats.callLogKeep": "Hoia kuni kustutamiseni",
  "chats.callLogKeepSub": "Kõned jäävad alles, kuni need kustutate.",
  "chats.callLogDay": "1 päev",
  "chats.callLogDaySub": "Kõned kustutatakse ühe päeva pärast.",
  "chats.callLogWeek": "1 nädal",
  "chats.callLogWeekSub": "Kõned kustutatakse ühe nädala pärast.",
  "chats.callLogQuarter": "3 kuud",
  "chats.callLogQuarterSub": "Kõned kustutatakse kolme kuu pärast.",
  "data.downloadAction": "Laadi alla",
  "data.started": "Allalaadimine algas",
  "data.preparing": "Valmistan teie allalaadimist ette",
  "notify.status": "Olek",
  "notify.statusSub": "Teavitused, kui keegi mainib teid olekuuenduses",
  "notify.outgoingSound": "Väljaminevate sõnumite heli",
  "notify.outgoingSoundSub": "Esitab vestluse tooni, kui saadate sõnumi",
  "security.title": "Turvalisus",
  "security.notify": "Turvateavitused",
  "appearance.themeAuto": "Automaatne",
  "appearance.themeNote": "Automaatne järgib teie telefoni heleda või tumeda kuva seadet.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "Saate teavituse oma teistes seadmetes, kui teie kontole logitakse sisse uues kohas.",
  "security.alertTitle": "Uus sisselogimine teie kontole",
  "security.alertBody": "{device}. Kui see ei olnud teie, logige see välja jaotises Seaded → Seotud seadmed.",
  "strict.group": "Range režiim",
  "strict.title": "Range režiim",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "Neile, keda võidakse sihikule võtta: ajakirjanikele, aktivistidele, avaliku elu tegelastele või taga kiusatavatele.",
  "strict.onNote": "Selle muudetud seaded on sees olemise ajal külmutatud. Väljalülitamine toob need tagasi nii, nagu need olid.",
  "strict.held": "Selle seab range režiim. Muutmiseks lülitage see välja.",
  "strict.heldShort": "Väljas, kui range režiim on sees",
  "strict.askTitle": "Kas lülitada range režiim sisse?",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "Turvateavitused jäävad sisse",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "Lülita sisse",
  "strict.turnedOn": "Range režiim on sees",
  "strict.turnedOff": "Range režiim on väljas. Teie seaded on tagasi nii, nagu olid.",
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
