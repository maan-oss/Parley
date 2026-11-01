import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

// Every settings screen (components/parley/settings.tsx and the sheets it opens). Keys are grouped by
// section: "home.*" for the list, then "account.*", "username.*", "phone.*", "password.*", "twoStep.*",
// "recovery.*", "privacy.*", "devices.*", "chats.*", "wallpaper.*" (the chat-theme sheet), "locked.*", "notify.*",
// "storage.*", "a11y.*", "help.*".
// "visibility.*" (Everyone, My contacts, Nobody), "a11y.size*" and "tone.*" are shared with the setup and
// the message tones (setup.tsx, tones.ts). Server refusals are in the errors namespace under "settings.*".

export const sl: Translation<typeof en> = {
  "import.contacts.title": "Stiki iz datoteke",
  "import.contacts.text": "Uporabite datoteko stikov (.vcf) iz telefona, iCloud ali Google Contacts.",
  "import.contacts.choose": "Izberite datoteko stikov",
  "import.contacts.count_one": "{count} stik s številko",
  "import.contacts.count_other": "{count} stikov s številko",
  "import.contacts.count_two": "{count} stika s številko",
  "import.contacts.count_few": "{count} stiki s številko",
  "import.contacts.find": "Poišči v Parleyju",
  "import.contacts.error": "Ta datoteka nima stikov s številko.",
  "import.row.title": "Uvozi klepete",
  "import.row.sub": "Uvozite klepete iz WhatsAppa ali Telegrama",
  "import.title": "Uvoženi klepeti",
  "import.empty.title": "Ni uvoženih klepetov",
  "import.empty.text": "Pogovori, ki jih uvažate, so šifrirani od konca do konca. Prikazani so na vseh vaših napravah, Parley pa jih ne more brati.",
  "import.count_one": "{count} sporočilo",
  "import.count_other": "{count} sporočil",
  "import.count_two": "{count} sporočili",
  "import.count_few": "{count} sporočila",
  "import.files_one": "{count} datoteka",
  "import.files_other": "{count} datotek",
  "import.files_two": "{count} datoteki",
  "import.files_few": "{count} datoteke",
  "import.choose": "Izberite datoteko",
  "import.another": "Izberite drugo datoteko",
  "import.reading": "Branje datoteke…",
  "import.review.title": "Izberite, kaj uvoziti",
  "import.review.text": "Označite klepete za uvoz. Nato v vsakem izberite svoje ime.",
  "import.review.me": "Katero ime ste vi?",
  "import.review.notSure": "Ne vem",
  "import.review.import_one": "Uvozi {count} klepet",
  "import.review.import_other": "Uvozi {count} klepetov",
  "import.review.import_two": "Uvozi {count} klepeta",
  "import.review.import_few": "Uvozi {count} klepete",
  "import.review.none": "Izberite klepet",
  "import.saving": "Uvažanje… {done} od {total}",
  "import.done.title": "Klepeti uvoženi",
  "import.done.text": "Zdaj so tukaj in ob sinhronizaciji pridejo na vaše druge naprave.",
  "import.missing_one": "{count} datoteka ni bila v izvozu, zato je ni mogoče prikazati.",
  "import.missing_other": "{count} datotek ni bilo v izvozu, zato jih ni mogoče prikazati.",
  "import.missing_two": "{count} datoteki nista bili v izvozu, zato ju ni mogoče prikazati.",
  "import.missing_few": "{count} datoteke niso bile v izvozu, zato jih ni mogoče prikazati.",
  "import.error.notExport": "To ni izvoz iz WhatsAppa ali Telegrama.",
  "import.error.read": "Parley ne more prebrati te datoteke.",
  "import.viewer.note": "Šifrirano od konca do konca. Parley teh pogovorov ne more brati, prikazani pa so na vseh vaših napravah.",
  "import.syncing": "Pošiljanje na vaše druge naprave…",
  "import.media.missing": "Ni v izvozu",
  "import.media.open": "Odpri",
  "import.remove": "Odstrani klepet",
  "import.remove.title": "Želite odstraniti ta klepet?",
  "import.remove.text": "Odstranjen bo s te naprave in z vaših drugih naprav. Vaša izvožena datoteka se ne spremeni.",
  "import.remove.confirm": "Odstrani",
  "import.how.title": "Kako izvoziti",
  "import.how.whatsapp": "V WhatsAppu odprite klepet in izberite Izvozi klepet. Izberite Vključi medije, da uvozite fotografije in glasovna sporočila, nato datoteko shranite.",
  "import.how.telegram": "V Telegram Desktop izberite Izvozi zgodovino klepeta in izberite JSON. Nato tukaj izberite to datoteko.",
  "privacy.messagesQuestion": "Kdo vam lahko piše",
  "privacy.messagesNote": "Oseba, ki vam ne more pošiljati sporočil, je o tem obveščena, ko poskuša začeti klepet.",
  "privacy.noMessagesSub": "Nihče ne more začeti klepeta z vami",
  "backup.sub": "Sporočila hranite v datoteki, ki jo odpre samo vaša geslna fraza",
  "backup.saveTitle": "Shranjevanje varnostne kopije",
  "backup.saveBody": "Parley zapiše sporočila, ki jih je ta brskalnik prebral, v eno datoteko in jo šifrira z vašo geslno fraze. Parley datoteke ne hrani. Če izgubite geslno frazo, varnostne kopije ni mogoče odpreti.",
  "backup.passphrase": "Geslna fraza",
  "backup.again": "Ponovno vnesite geslno frazo",
  "backup.save": "Shraniti varnostno kopijo",
  "backup.saving": "Ustvarjam varnostno kopijo…",
  "backup.saved_one": "Shranjena je varnostna kopija z {count} sporočilom.",
  "backup.saved_other": "Shranjena je varnostna kopija z {count} sporočili.",
  "backup.saved_two": "Shranjena je varnostna kopija z {count} sporočiloma.",
  "backup.saved_few": "Shranjena je varnostna kopija z {count} sporočili.",
  "backup.restoreTitle": "Obnovitev varnostne kopije",
  "backup.restoreBody": "Izberite datoteko varnostne kopije in vnesite njeno geslno frazo. Sporočila se vrnejo v ta brskalnik, stran pa se ponovno naloži.",
  "backup.file": "Datoteka varnostne kopije",
  "backup.restore": "Obnoviti",
  "backup.restoring": "Obnavljam…",
  "backup.restored_one": "Obnovljeno je {count} sporočilo. Ponovno nalaganje…",
  "backup.restored_other": "Obnovljenih je {count} sporočil. Ponovno nalaganje…",
  "backup.restored_two": "Obnovljeni sta {count} sporočili. Ponovno nalaganje…",
  "backup.restored_few": "Obnovljena so {count} sporočila. Ponovno nalaganje…",
  "section.chatBackup": "Varnostna kopija klepetov",
  "chatBackup.row": "Varnostna kopija klepetov",
  "chatBackup.rowOff": "Izklopljeno",
  "chatBackup.rowLast": "Zadnja kopija: {when}",
  "chatBackup.rowNone": "Vklopljeno, prva kopija še ni končana",
  "chatBackup.offTitle": "Ustvarite varnostno kopijo klepetov",
  "chatBackup.offBody": "Povrnite svoja sporočila, če izgubite ali zamenjate telefon, brez potrebe po drugi napravi. Varnostno kopijo lahko odpre samo vaš obnovitveni ključ ali ključ za dostop. Parley je ne more odpreti.",
  "chatBackup.turnOn": "Vklopi varnostno kopiranje",
  "chatBackup.onTitle": "Vaši klepeti so varnostno kopirani",
  "chatBackup.noneYetTitle": "Varnostno kopiranje je vklopljeno",
  "chatBackup.noneYet": "Prva kopija še ni končana.",
  "chatBackup.lastBackup": "Zadnja kopija",
  "chatBackup.size": "Velikost",
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Ustvarjena v tej napravi",
  "chatBackup.madeOn": "Ustvarjena v napravi {device}",
  "chatBackup.otherDevice": "Vaše kopije ustvarja {device}. Ustvarite kopijo zdaj, da jih bo namesto tega ustvarjala ta naprava.",
  "chatBackup.deviceGone": "Naprava, ki je ustvarjala vaše kopije, je odjavljena. Ustvarite kopijo zdaj, da nadaljujete s te naprave.",
  "chatBackup.olderOnServer": "Strežnik Parleyja navaja starejšo kopijo, kot je zadnja, ki jo je ustvarila ta naprava, zato je zdaj čas za novo.",
  "chatBackup.backUpNow": "Ustvari kopijo zdaj",
  "chatBackup.preparing": "Šifriranje sporočil…",
  "chatBackup.backingUp": "Ustvarjanje kopije… {percent}",
  "chatBackup.sent": "Poslano: {size}, šifrirano od konca do konca",
  "chatBackup.finishing": "Zaključevanje…",
  "chatBackup.doneToast": "Vaši klepeti so varnostno kopirani.",
  "chatBackup.settings": "Varnostno kopiranje",
  "chatBackup.frequency": "Samodejno varnostno kopiranje",
  "chatBackup.daily": "Dnevno",
  "chatBackup.dailySub": "Enkrat na dan, ko je Parley odprt",
  "chatBackup.weekly": "Tedensko",
  "chatBackup.weeklySub": "Enkrat na teden, ko je Parley odprt",
  "chatBackup.monthly": "Mesečno",
  "chatBackup.monthlySub": "Enkrat na mesec, ko je Parley odprt",
  "chatBackup.off": "Izklopljeno",
  "chatBackup.offSub": "Samo ko se dotaknete Ustvari kopijo zdaj",
  "chatBackup.videos": "Vključi videoposnetke",
  "chatBackup.videosOn": "Videoposnetki se predvajajo v novem telefonu",
  "chatBackup.videosOff": "Videoposnetki ostanejo zaklenjeni v novem telefonu",
  "chatBackup.wifi": "Kopiranje samo prek omrežja Wi-Fi",
  "chatBackup.wifiOn": "Samodejne kopije počakajo na Wi-Fi",
  "chatBackup.wifiOff": "Samodejne kopije uporabljajo tudi mobilne podatke",
  "chatBackup.settingsNote": "Kopija vsebuje besedilo vaših sporočil in ključe za vaše fotografije, videoposnetke in dokumente. Same datoteke ostanejo šifrirane na strežniku Parleyja, zato kopija ostane majhna.",
  "chatBackup.protection": "Šifriranje od konca do konca",
  "chatBackup.byKey": "Zaščiteno z obnovitvenim ključem",
  "chatBackup.byKeySub": "Odpre jo vaš 64-mestni ključ",
  "chatBackup.byPasskey": "Zaščiteno s ključem za dostop",
  "chatBackup.byPasskeySub": "Odpre jo vaš prstni odtis, obraz ali zaklepanje zaslona",
  "chatBackup.protectionNote": "Parley ne more odpreti vaše varnostne kopije ali ponastaviti njenega ključa. Brez vašega ključa ali ključa za dostop kopije ni mogoče obnoviti.",
  "chatBackup.changeTitle": "Spremeni zaščito",
  "chatBackup.changeKey": "Spremeni obnovitveni ključ",
  "chatBackup.changeKeySub": "Pridobite nov ključ. Stari preneha delovati.",
  "chatBackup.usePasskey": "Namesto tega uporabi ključ za dostop",
  "chatBackup.usePasskeySub": "Odklenite s prstnim odtisom, obrazom ali zaklepanjem zaslona",
  "chatBackup.useKey": "Namesto tega uporabi obnovitveni ključ",
  "chatBackup.useKeySub": "64-mestni ključ, ki deluje na vsakem telefonu",
  "chatBackup.changeNote": "Vaša kopija se takoj znova šifrira. Stara zaščita preneha delovati, ko je to končano.",
  "chatBackup.restoreRow": "Obnovi iz varnostne kopije",
  "chatBackup.restoreRowSub": "Obnovite sporočila iz varnostne kopije v tej napravi",
  "chatBackup.fileGroup": "Datoteka varnostne kopije",
  "chatBackup.fileRow": "Datoteka varnostne kopije",
  "chatBackup.turnOff": "Izklopi varnostno kopiranje",
  "chatBackup.turnOffSub": "Izbriše vašo kopijo s strežnika Parleyja",
  "chatBackup.turnOffTitle": "Želite izklopiti varnostno kopiranje klepetov?",
  "chatBackup.turnOffBody": "Vaša kopija bo zdaj izbrisana s strežnika Parleyja. Sporočila v vaših napravah ostanejo.",
  "chatBackup.turnOffAction": "Izklopi",
  "chatBackup.turnedOff": "Varnostno kopiranje klepetov je izklopljeno. Vaša kopija je izbrisana.",
  "chatBackup.protectTitle": "Zaščitite svojo kopijo",
  "chatBackup.protectBody": "Izberite, kaj odpre vašo kopijo. Parley je ne more odpreti ali ponastaviti namesto vas.",
  "chatBackup.passkeyOption": "Ključ za dostop",
  "chatBackup.passkeyOptionSub": "Vaš prstni odtis, obraz ali zaklepanje zaslona. Najbolje, kadar se vaši ključi za dostop preselijo z vami v nov telefon.",
  "chatBackup.passkeyNo": "Ta brskalnik ne more zakleniti kopije s ključem za dostop.",
  "chatBackup.keyOption": "64-mestni obnovitveni ključ",
  "chatBackup.keyOptionSub": "Zapišite ga ali shranite v upravitelju gesel. Deluje na vsakem telefonu.",
  "chatBackup.recommended": "Priporočeno",
  "chatBackup.continue": "Nadaljuj",
  "chatBackup.keyTitle": "Vaš obnovitveni ključ",
  "chatBackup.keyBody": "Zapišite ga ali ga shranite na varno mesto, stran od tega telefona. Potrebovali ga boste za obnovitev klepetov, Parley pa ga ne more znova prikazati.",
  "chatBackup.keyAria": "Obnovitveni ključ, 16 skupin po 4 števke",
  "chatBackup.copy": "Kopiraj",
  "chatBackup.copied": "Ključ je kopiran. Prilepite ga na varno mesto.",
  "chatBackup.download": "Shrani kot datoteko",
  "chatBackup.saved": "Ključ imam shranjen",
  "chatBackup.group": "Skupina {n}",
  "chatBackup.groupDigits": "Skupina {n}: {digits}",
  "chatBackup.confirmTitle": "Potrdite svoj ključ",
  "chatBackup.confirmBody": "Vnesite skupini {a} in {b} svojega obnovitvenega ključa, da potrdite, da ga imate.",
  "chatBackup.confirmWrong": "To se ne ujema z vašim ključem. Preverite ti dve skupini in poskusite znova.",
  "chatBackup.showAgain": "Pokaži ključ",
  "chatBackup.confirm": "Vklopi varnostno kopiranje",
  "chatBackup.confirmChange": "Uporabi nov ključ",
  "chatBackup.passkeyWaiting": "Uporabite ključ za dostop za zaklepanje kopije…",
  "chatBackup.passkeyName": "Varnostna kopija klepetov",
  "chatBackup.keyFileTitle": "Varnostna kopija klepetov Parley: obnovitveni ključ za @{handle}",
  "chatBackup.keyFileNote": "To hranite na varnem, stran od telefona. Odpre varnostno kopijo vaših klepetov, Parley pa ga ne more ponastaviti.",
  "chatBackup.restoreTitle": "Obnovite svoje klepete",
  "chatBackup.restoreFrom": "Kopija: {when}",
  "chatBackup.restoreSize": "{size}, ustvarjena v napravi {device}",
  "chatBackup.restoreBody": "Vnesite obnovitveni ključ, ki ste ga shranili ob vklopu varnostnega kopiranja.",
  "chatBackup.restorePasskeyBody": "Ta kopija je zaklenjena s ključem za dostop. Uporabite ga za obnovitev klepetov.",
  "chatBackup.keyLabel": "Obnovitveni ključ",
  "chatBackup.keyPlaceholder": "64 števk",
  "chatBackup.keyCount": "Števke: {count} od 64",
  "chatBackup.restore": "Obnovi",
  "chatBackup.restorePasskey": "Obnovi s ključem za dostop",
  "chatBackup.notNow": "Ne zdaj",
  "chatBackup.checking": "Preverjanje ključa…",
  "chatBackup.downloading": "{got} od {total}",
  "chatBackup.restoring": "Obnavljanje… {percent}",
  "chatBackup.restoredTitle": "Klepeti obnovljeni",
  "chatBackup.restored_one": "Iz vaše kopije je bilo obnovljeno {count} sporočilo.",
  "chatBackup.restored_other": "Iz vaše kopije je bilo obnovljenih {count} sporočil.",
  "chatBackup.restored_two": "Iz vaše kopije sta bili obnovljeni {count} sporočili.",
  "chatBackup.restored_few": "Iz vaše kopije so bila obnovljena {count} sporočila.",
  "chatBackup.restoredNone": "Vse iz vaše kopije je bilo že v tej napravi.",
  "chatBackup.restoredNote": "Sporočilo, ki je prispelo po {when}, kaže „Čakam na to sporočilo“, dokler se ne dotaknete možnosti Ponovno zahtevati, da ga telefon pošiljatelja pošlje znova.",
  "chatBackup.close": "Končano",
  "chatBackup.unlockTitle": "Varnostno kopiranje s te naprave",
  "chatBackup.unlockBody": "Enkrat vnesite obnovitveni ključ, da bo ta naprava lahko ustvarjala vaše kopije.",
  "chatBackup.unlockPasskeyBody": "Enkrat uporabite ključ za dostop, da bo ta naprava lahko ustvarjala vaše kopije.",
  "chatBackup.unlock": "Nadaljuj",
  "chatBackup.unlockPasskey": "Uporabi ključ za dostop",
  "chatBackup.offerOther": "To napravo lahko odobrite tudi v telefonu ali računalniku, v katerem ste prijavljeni.",
  "back": "Nazaj na nastavitve",
  "title": "Nastavitve",
  "section.account": "Račun",
  "section.privacy": "Zasebnost",
  "section.devices": "Povezane naprave",
  "section.chats": "Klepeti",
  "section.notifications": "Obvestila",
  "section.appearance": "Appearance preferences",
  "section.accessibility": "Dostopnost",
  "section.storage": "Vaši podatki",
  "section.help": "Pomoč in o aplikaciji",
  "section.notFound": "Ni najdeno",
  "section.missing": "Ta stran z nastavitvami ne obstaja.",
  "appearance.theme": "Tema",
  "appearance.themeLight": "Svetla",
  "appearance.themeDark": "Temna",
  "appearance.languageHint": "Meniji in oznake se spremenijo takoj. Sporočila ostanejo v jeziku, v katerem so bila napisana.",
  "home.aboutEmpty": "Dodajte vrstico o sebi",
  "home.accountSub": "Fotografija, ime, uporabniško ime, telefonska številka, geslo, vaši podatki",
  "home.privacySub": "Zadnja aktivnost, fotografija, opis, skupine, stanje, potrditve branja, blokirane osebe",
  "home.devicesSub": "Kje ste prijavljeni, povežite novo napravo",
  "home.chatsSub": "Novi klepeti, arhiv, predstavnosti, zaklenjeni klepeti",
  "home.notificationsSub": "Sporočila, skupine, klici, ton sporočil",
  "home.accessibilitySub": "Gibanje, velikost besedila, kontrast",
  "home.helpSub": "Vprašanja, bližnjice na tipkovnici, kaj Parley še ne počne",
  "home.signOut": "Odjava",
  "home.signingOut": "Odjavljam…",
  "home.signOutTitle": "Ali se želite odjaviti iz Parleyja?",
  "home.signOutBody": "Ta brskalnik bo pozabil vaše klepete in ključe. Ponovno se lahko prijavite kadar koli.",
  "home.signOutAction": "Odjaviti se",
  "home.signedInAs": "Prijavljeni ste kot {handle}",
  "account.photoUpdated": "Profilna fotografija je posodobljena",
  "account.photoRemoved": "Profilna fotografija je odstranjena",
  "account.name": "Ime",
  "account.about": "O meni",
  "account.saveProfile": "Shraniti profil",
  "account.profileSaved": "Profil je shranjen",
  "account.saving": "Shranjujem…",
  "profile.editName": "Urediti ime",
  "profile.editAbout": "Urediti opis",
  "profile.addAbout": "Dodajte vrstico o sebi",
  "profile.hint": "Dotaknite se imena, vrstice ali naslovne slike, da jo spremenite.",
  "profile.bannerUpdated": "Naslovna slika je posodobljena",
  "profile.bannerRemoved": "Naslovna slika je odstranjena",
  "qr.open": "QR koda",
  "qr.title": "QR koda",
  "qr.mine": "Moja koda",
  "qr.scan": "Skeniraj kodo",
  "qr.contact": "Stik v Parleyju",
  "qr.codeLabel": "QR koda za pošiljanje sporočil osebi {name} na Parleyju",
  "qr.private": "Vaša QR koda je zasebna. Vsak, s komer jo delite, jo lahko skenira in vam pošlje sporočilo, tudi če vam lahko pišejo samo vaši stiki.",
  "qr.copyLink": "Kopirati povezavo",
  "qr.copied": "Povezava je kopirana",
  "qr.shareText": "Pošljite sporočilo osebi {name} na Parleyju",
  "qr.reset": "Ponastaviti QR kodo",
  "qr.resetTitle": "Želite ponastaviti QR kodo?",
  "qr.resetBody": "Vaša trenutna QR koda in povezava ne bosta več delovali. Kdor ju ima, bo potreboval vašo novo kodo.",
  "qr.resetAction": "Ponastaviti",
  "qr.resetDone": "QR koda je ponastavljena",
  "qr.pointCamera": "Usmerite kamero v QR kodo Parleyja",
  "qr.scanHint": "Skenirajte QR kodo Parleyja druge osebe, da vidite, kdo je, in ji pošljete sporočilo.",
  "qr.fromPhoto": "Skenirati s fotografije",
  "qr.scanAgain": "Skenirati znova",
  "qr.reading": "Berem fotografijo…",
  "bump.open": "Deljenje s trkom",
  "bump.title": "Deljenje s trkom",
  "bump.listenTitle": "Dotaknite se telefonov skupaj",
  "bump.timeout": "Noben telefon ni bil dovolj blizu",
  "bump.again": "Poskusite znova",
  "bump.noSound": "Ta brskalnik ne more deliti z zvokom",
  "bump.micOff": "Za trkanje dovolite Parleyju dostop do mikrofona",
  "bump.save": "Shraniti stik",
  "bump.notNow": "Ne zdaj",
  "bump.saved": "Shranjeno med stike",
  "username.title": "Uporabniško ime",
  "username.changed": "Vaše uporabniško ime je zdaj {handle}",
  "username.wait": "Uporabniško ime ste nedavno spremenili. Znova ga lahko spremenite {date}.",
  "username.invalid": "Uporabite od 3 do 24 malih črk, številk, pik ali podčrtajev.",
  "username.rules": "Od 3 do 24 malih črk, številk, pik ali podčrtajev. Uporabniško ime lahko spremenite enkrat na 14 dni.",
  "username.change": "Spremeniti uporabniško ime",
  "phone.title": "Telefonska številka",
  "phone.placeholder": "Neobvezno, npr. +61 400 000 000",
  "phone.hint": "Ljudje vas lahko najdejo po številki, ko iščejo na Parleyju. Vaša številka nikoli ni prikazana v rezultatih iskanja.",
  "phone.save": "Shraniti številko",
  "phone.saved": "Telefonska številka je shranjena",
  "phone.removed": "Telefonska številka je odstranjena",
  "password.title": "Geslo",
  "password.mismatch": "Novi gesli se ne ujemata.",
  "password.changed": "Geslo je spremenjeno. Druge naprave so odjavljene.",
  "password.current": "Trenutno geslo",
  "password.newPlaceholder": "Novo geslo ({min} ali več znakov)",
  "password.new": "Novo geslo",
  "password.againPlaceholder": "Ponovno vnesite novo geslo",
  "password.confirm": "Potrdite novo geslo",
  "password.changing": "Spreminjam…",
  "password.change": "Spremeniti geslo",
  "twoStep.title": "Dvostopenjsko preverjanje",
  "passkeys.title": "Ključi za dostop",
  "passkeys.intro": "Prijavite se s prstnim odtisom, obrazom ali zaklepanjem zaslona namesto z geslom.",
  "passkeys.none": "Še ni ključev za dostop.",
  "passkeys.addedOn": "Dodano {date}",
  "passkeys.lastUsed": "Nazadnje uporabljeno {date}",
  "passkeys.neverUsed": "Še ni uporabljeno",
  "passkeys.namePlaceholder": "Poimenujte ta ključ za dostop",
  "passkeys.add": "Dodati ključ za dostop",
  "passkeys.remove": "Odstraniti",
  "passkeys.removeTitle": "Ali želite odstraniti ta ključ za dostop?",
  "passkeys.removeText": "Z njim se ne boste mogli več prijaviti.",
  "passkeys.removed": "Ključ za dostop je odstranjen",
  "passkeys.added": "Ključ za dostop je dodan",
  "passkeys.unsupported": "Ta brskalnik ne more uporabljati ključev za dostop.",
  "passkeys.defaultName": "Ključ za dostop",
  "twoStep.turnedOn": "Dvostopenjsko preverjanje je vklopljeno",
  "twoStep.turnedOff": "Dvostopenjsko preverjanje je izklopljeno",
  "twoStep.checking": "Preverjam…",
  "twoStep.onText": "Vklopljeno. Za prijavo potrebujete kodo iz aplikacije za overjanje.",
  "twoStep.yourPassword": "Vaše geslo",
  "twoStep.passwordLabel": "Geslo za izklop dvostopenjskega preverjanja",
  "twoStep.turnOff": "Izklopiti",
  "twoStep.turnOffButton": "Izklopiti dvostopenjsko preverjanje",
  "twoStep.setupText": "Ta ključ dodajte v aplikacijo za preverjanje pristnosti, nato vnesite šestmestno kodo, ki jo prikaže.",
  "twoStep.copyKey": "Kopirati nastavitveni ključ",
  "twoStep.keyCopied": "Nastavitveni ključ je kopiran",
  "twoStep.codePlaceholder": "Šestmestna koda",
  "twoStep.codeLabel": "Koda iz vaše aplikacije",
  "twoStep.turnOn": "Vklopiti",
  "twoStep.offText": "Izklopljeno. Dodajte drugi korak za prijavo z nove naprave.",
  "twoStep.setUp": "Nastaviti",
  "recovery.title": "Obnovitvena koda",
  "recovery.created": "Nova obnovitvena koda je ustvarjena. Stara ne deluje več.",
  "recovery.text": "To kodo uporabite z uporabniškim imenom za ponastavitev pozabljenega gesla. Z ustvarjanjem nove kode preneha delovati stara.",
  "recovery.passwordLabel": "Geslo za ustvarjanje nove obnovitvene kode",
  "recovery.createCode": "Ustvariti novo kodo",
  "recovery.createNew": "Ustvariti novo obnovitveno kodo",
  "recovery.sheetTitle": "Vaša nova obnovitvena koda",
  "recovery.sheetText": "Zapišite jo in shranite na varno. Ne bo je mogoče znova prikazati.",
  "recovery.saved": "Shranjeno",
  "data.download": "Prenesti moje podatke",
  "data.downloadSub": "ZIP z vašimi klepeti, klici, stanji, nastavitvami in predstavnostmi",
  "deleteAccount.row": "Izbrisati račun",
  "deleteAccount.rowSub": "Odstranite vaš profil, klepete, ki ste jih začeli, in vaše podatke",
  "deleteAccount.title": "Ali želite izbrisati svoj račun?",
  "deleteAccount.body": "Tega ni mogoče razveljaviti. Zapustili boste vsako skupino, vaša sporočila bodo odstranjena iz klepetov, vaši stiki pa bodo tam, kjer ste bili, videli „Izbrisan račun“.",
  "deleteAccount.name": "Izbrisan račun",
  "deleteAccount.passwordLabel": "Geslo za izbris računa",
  "deleteAccount.keep": "Ohraniti račun",
  "deleteAccount.deleting": "Brišem…",
  "visibility.everyone": "Vsi",
  "visibility.contacts": "Moji stiki",
  "visibility.nobody": "Nihče",
  "privacy.lastSeen": "Zadnja aktivnost na spletu",
  "privacy.lastSeenQuestion": "Kdo lahko vidi, kdaj ste bili nazadnje na spletu",
  "privacy.lastSeenNote": "Če izberete Nihče, vam bo skrito tudi, kdaj so bili drugi zadnjič na spletu.",
  "privacy.photo": "Profilna fotografija",
  "privacy.photoQuestion": "Kdo lahko vidi vašo profilno fotografijo",
  "privacy.about": "O meni",
  "privacy.aboutQuestion": "Kdo lahko vidi vašo vrstico o meni",
  "privacy.groups": "Skupine",
  "privacy.groupsQuestion": "Kdo vas lahko doda v skupine",
  "privacy.groupsNote": "Kdor vas ne more dodati, vam lahko namesto tega pošlje povezavo za pridružitev.",
  "privacy.calls": "Klici",
  "privacy.callFiltering": "Klici neznanih oseb",
  "privacy.callFilteringNote": "Klici vaših stikov vedno zvonijo.",
  "privacy.filterNever": "Zvoni kot običajno",
  "privacy.filterNeverSub": "Klici vseh, ki vas lahko pokličejo, zvonijo kot običajno.",
  "privacy.filterAsk": "Vprašaj, zakaj kličejo",
  "privacy.filterAskSub": "Preden zazvoni, povedo, kdo so in zakaj kličejo.",
  "privacy.silenceCalls": "Utišanje neznanih klicateljev",
  "privacy.silenceCallsSub": "Ne zvonijo in se prikažejo kot zgrešeni klici.",
  "privacy.protectIp": "Zaščita naslova IP v klicih",
  "privacy.protectIpSub": "Klici potekajo prek releja Parleyja, zato vaš naslov IP ostane skrit.",
  "privacy.cameraEffects": "Dovoli učinke kamere",
  "privacy.cameraEffectsSub": "Filtri in ozadja v videoklicih.",
  "privacy.messages": "Sporočila",
  "privacy.readReceipts": "Potrditve branja",
  "privacy.readReceiptsSub": "Modri kljukici, ko ste prebrali sporočilo",
  "privacy.typing": "Kazalnik tipkanja",
  "privacy.typingSub": "Dovolite ljudem, da vidijo, ko tipkate",
  "privacy.blocked": "Blokirani ({count})",
  "privacy.noneBlocked": "Nihče ni blokiran",
  "privacy.unknownPerson": "Neznana oseba",
  "privacy.unblocked": "Odblokirano",
  "devices.title": "Uporaba Parleyja v drugem brskalniku",
  "devices.text": "Tukaj prikažite kodo, jo na drugi napravi optično preberite ali vnesite, nato pa jo dovolite. Na novem brskalniku geslo ni potrebno.",
  "devices.signedIn": "Prijavljeno",
  "devices.thisDevice": "{device} · ta naprava",
  "devices.activeNow": "Zdaj aktivno · od {since}",
  "devices.lastActive": "Nazadnje aktivno {when} · od {since}",
  "devices.signOut": "Odjaviti {device}",
  "devices.signedOut": "Ta naprava je odjavljena",
  "devices.othersTitle": "Ali želite odjaviti druge naprave?",
  "devices.othersBody": "Povsod, razen na tej napravi, se boste morali znova prijaviti.",
  "devices.othersAction": "Odjaviti druge",
  "devices.othersDone": "Druge naprave so odjavljene",
  "devices.signOutAll": "Odjaviti se z vseh drugih naprav",
  "devices.label": "{browser} na {os}",
  "devices.browser": "Brskalnik",
  "devices.unknownOs": "Neznana naprava",
  "timer.off": "Izklopljeno",
  "timer.offSub": "Sporočila ostanejo, dokler jih kdo ne izbriše",
  "timer.24h": "24 ur",
  "timer.24hSub": "Sporočila izginejo po enem dnevu",
  "timer.7d": "7 dni",
  "timer.7dSub": "Sporočila izginejo po enem tednu",
  "timer.90d": "90 dni",
  "timer.90dSub": "Sporočila izginejo po treh mesecih",
  "chats.display": "Prikaz",
  "chats.enterSends": "Enter pošlje",
  "chats.enterSendsSub": "Na računalniku: Enter pošlje, Shift+Enter doda vrstico",
  "chats.listOpensOn": "Seznam klepetov se odpre na",
  "chats.newChats": "Novi klepeti",
  "chats.timer": "Privzeta izginjajoča sporočila",
  "chats.timerOffSub": "Izklopljeno. Novi klepeti ohranijo svoja sporočila",
  "chats.timerOn": "Novi klepeti se začnejo z {length}",
  "chats.timerOff": "Novi klepeti ohranijo svoja sporočila",
  "chats.timerNote": "Vsak klepet lahko na zaslonu s podatki spremeni svoj časovnik izginjanja.",
  "chats.archive": "Arhiv",
  "chats.keepArchived": "Ohrani klepete v arhivu",
  "chats.keepArchivedOn": "Nova sporočila jih ne odarhivirajo",
  "chats.keepArchivedOff": "Nova sporočila jih vrnejo",
  "chats.showUpdates": "Prikaži posodobitve",
  "chats.showUpdatesOn": "Posodobitve se prikazujejo na seznamu klepetov",
  "chats.showUpdatesOff": "Posodobitve so skrite na seznamu klepetov",
  "chats.links": "Povezave",
  "chats.linkPreviews": "Predogledi povezav",
  "chats.linkPreviewsOn": "Kartice za spletne povezave v klepetih",
  "chats.linkPreviewsOff": "Brez kartic in brez prenosa povezav, ki jih pošljete",
  "chats.voiceTranscripts": "Prepisi glasovnih sporočil",
  "chats.voiceTranscriptsOn": "Glasovna sporočila dobijo pisno različico, poslano skupaj z njimi.",
  "chats.voiceTranscriptsOff": "Glasovna sporočila se pošljejo brez pisne različice.",
  "chats.voiceTranscriptsNote": "Chrome in Edge pošiljata zvok svoji storitvi za prepoznavanje govora. Drugi brskalniki ne pošiljajo nobenega besedila.",
  "chats.linkPreviewsNote": "Strežnik Parleyja enkrat pridobi vsako povezavo, da ustvari njeno kartico.",
  "chats.history": "Zgodovina",
  "chats.clearAll": "Počistiti vse klepete",
  "chats.clearAllSub": "Izprazni vse klepete. Klepeti ostanejo na vašem seznamu.",
  "chats.clearAllTitle": "Ali želite počistiti vse klepete?",
  "chats.clearAllBody": "Vsa sporočila bodo odstranjena iz vaših klepetov. Skupine in stiki ostanejo.",
  "chats.clearAllAction": "Počistiti vse",
  "chats.cleared": "Vsi klepeti so počiščeni",
  "locked.count_one": "{count} klepet, odprt z vašim PIN-om",
  "locked.count_other": "{count} klepetov, odprtih z vašim PIN-om",
  "locked.count_two": "{count} klepeta, odprta z vašim PIN-om",
  "locked.count_few": "{count} klepeti, odprti z vašim PIN-om",
  "locked.none": "Trenutno ni nobenega zaklenjenega",
  "locked.start": "Za začetek zaklenite klepet na njegovem zaslonu z informacijami",
  "locked.show": "Prikaži na seznamu klepetov",
  "locked.showOn": "Vrstica na vrhu Klepetov",
  "locked.showOff": "Odprite jih samo tukaj",
  "locked.showLabel": "Prikaži zaklenjene klepete na seznamu klepetov",
  "locked.changePin": "Spremeniti PIN",
  "locked.changePinSub": "PIN, ki odpre vse zaklenjene klepete",
  "locked.turnOff": "Izklopiti zaklep klepeta",
  "locked.turnOffSub": "Odklene vse klepete in pozabi PIN",
  "locked.note": "Zaklep klepeta skrije klepete z vaših zaslonov, njihova obvestila pa ne prikazujejo imen ali besedila. Zaklenjeni klepeti so šifrirani od konca do konca kot vsi drugi klepeti; PIN jih le skrije v tej napravi.",
  "locked.currentPin": "Vnesite trenutni PIN",
  "locked.currentPinHint": "Tistega, ki ga uporabljate za odpiranje zaklenjenih klepetov.",
  "locked.newPin": "Izberite nov PIN",
  "locked.newPinHint": "Od 4 do 6 števk.",
  "locked.newPinAgain": "Ponovno vnesite nov PIN",
  "locked.pinChanged": "PIN je spremenjen",
  "locked.turnOffHint": "Vsak zaklenjen klepet se vrne med Klepete, PIN pa bo pozabljen.",
  "locked.turnedOff": "Zaklep klepeta je izklopljen. Zaklenjeni klepeti so spet med Klepeti.",
  "notify.desktopOn": "Namizna obvestila so vklopljena",
  "notify.stayOff": "Obvestila ostanejo izklopljena",
  "notify.pushOn": "Obvestila so vklopljena za ta brskalnik",
  "notify.pushOff": "Obvestila so izklopljena za ta brskalnik",
  "notify.closedOn": "Vklopljeno za ta brskalnik, tudi ko je Parley zaprt",
  "notify.closedOff": "Prejemajte sporočila in klice v tem brskalniku, ko je Parley zaprt",
  "notify.testAlert": "Pošlji testno obvestilo",
  "notify.testAlertSub": "Pošlje eno na vsako vašo napravo",
  "notify.testAlertOff": "Najprej vklopite obvestila zgoraj",
  "notify.testAlertSend": "Pošlji",
  "notify.testSent": "Testno obvestilo je poslano. Prispeti bi moralo v nekaj sekundah.",
  "notify.testNone": "Še nobena naprava ni nastavljena za obvestila.",
  "notify.testBody": "Obvestila delujejo na tej napravi.",
  "notify.blocked": "Blokirano v nastavitvah spletnega mesta v vašem brskalniku",
  "notify.closedUnsupported": "Ta brskalnik ne more prikazovati obvestil, ko je Parley zaprt",
  "notify.messages": "Sporočila",
  "notify.messagesSub": "Nova sporočila v pogovorih z eno osebo",
  "notify.groups": "Skupine",
  "notify.groupsSub": "Nova sporočila v skupinah in objavah",
  "notify.calls": "Klici",
  "notify.callsSub": "Dohodni glasovni klici in videoklici",
  "clockOff": "Ura v vaši napravi je za {minutes} minut narobe, zato so časi na sporočilih, ki jih pošiljate, lahko napačni. V nastavitvah naprave vklopite samodejni datum in čas.",
  "appLock.title": "Zaklep aplikacije",
  "appLock.note": "Zahteva PIN za odpiranje Parley v tej napravi. To ni zaklep vašega telefona. Shranjen je samo v tej napravi in zaklene zaslon; klepeti ostanejo takšni, kot so.",
  "appLock.onSub": "Vklopljeno. Parley po nekaj časa odsotnosti zahteva svoj PIN",
  "appLock.offSub": "Izklopljeno. Parley se odpre brez PIN-a",
  "appLock.setTitle": "Vklopi zaklep aplikacije",
  "appLock.turnOn": "Vklopi",
  "appLock.on": "Zaklep aplikacije je vklopljen",
  "appLock.off": "Zaklep aplikacije je izklopljen",
  "appLock.change": "Spremeni PIN",
  "appLock.changeSub": "Izberite nov PIN za zaklep aplikacije",
  "appLock.changed": "PIN zaklepa aplikacije je spremenjen",
  "appLock.turnOff": "Izklopi zaklep aplikacije",
  "appLock.offHint": "Za izklop vnesite PIN zaklepa aplikacije",
  "appLock.after": "Zakleni po",
  "appLock.now": "Takoj",
  "appLock.oneMinute": "1 minuta odsotnosti",
  "appLock.fiveMinutes": "5 minut odsotnosti",
  "appLock.newPin": "Nov PIN",
  "appLock.newPinHint": "4 do 6 številk",
  "appLock.again": "Vnesite ponovno",
  "appLock.currentPin": "Trenutni PIN",
  "appLock.currentPinHint": "PIN, ki ga trenutno uporabljate",
  "appLock.enter": "Vnesite svoj PIN",
  "appLock.lockedHint": "4 do 6 številk",
  "appLock.lockedTitle": "Parley je zaklenjen",
  "appLock.lockedSub": "Za odpiranje vnesite PIN zaklepa aplikacije",
  "appLock.unlock": "Odkleni",
  "appLock.biometric": "Odkleni s prstnim odtisom ali obrazom",
  "appLock.useBiometric": "Uporabi prstni odtis ali obraz",
  "appLock.biometricReason": "Odkleni Parley",
  "import.media.clear": "Počisti predstavnosti",
  "import.media.clearTitle": "Želite odstraniti predstavnostne vsebine z vseh svojih naprav?",
  "import.media.clearText": "Slike, videoposnetki in datoteke v tem pogovoru bodo odstranjeni z vseh vaših naprav. Sporočila ostanejo.",
  "import.media.clearConfirm": "Počisti predstavnosti",
  "import.media.cleared": "Predstavnostne vsebine odstranjene",
  "chats.callLog": "Zgodovina klicev",
  "chats.fullQuality": "Pošiljaj fotografije v polni kakovosti",
  "chats.fullQualitySub": "Fotografije ohranijo velikost in podrobnosti",
  "chats.callLogOff": "Zgodovina klicev se hrani, dokler je ne izbrišete",
  "chats.callLogOn": "Dnevniki klicev se izbrišejo po {length}",
  "chats.callLogNote": "Starejši klici se samodejno izbrišejo.",
  "notify.reactions": "Odzivi",
  "notify.reactionsSub": "Ko se nekdo odzove na vaše sporočilo",
  "notify.previews": "Prikaži predoglede",
  "notify.previewsSub": "Prikaži besedilo novih sporočil v obvestilu",
  "notify.sounds": "Zvoki",
  "notify.soundsSub": "Zvok ob vsakem obvestilu",
  "notify.permGranted": "Vklopljeno, ko je Parley odprt v drugem zavihku",
  "notify.permUnsupported": "Ni podprto v tem brskalniku",
  "notify.permDefault": "Dovolite, da se obvestila prikažejo, ko ste drugje",
  "notify.desktop": "Namizna obvestila",
  "notify.allow": "Dovoliti",
  "notify.on": "Vklopljeno",
  "notify.off": "Izklopljeno",
  "notify.closed": "Obvestila, ko je Parley zaprt",
  "notify.sendFor": "Obvestila za",
  "notify.tone": "Ton sporočil",
  "notify.play": "Predvajanje: {tone}",
  "notify.toneOn": "Predvaja se, ko prispe sporočilo, medtem ko je Parley odprt, razen če je ta klepet na zaslonu ali utišan.",
  "notify.toneOff": "Zvoki so izklopljeni, zato sporočila prihajajo tiho. Za slišanje tega tona vklopite zvoke zgoraj.",
  "notify.footer": "Namizna obvestila se prikažejo, ko je Parley odprt v zavihku v ozadju. Obvestila, ko je Parley zaprt, se nastavijo za vsak brskalnik posebej. Na iPhonu in iPadu najprej dodajte Parley na začetni zaslon, nato ga tam vklopite.",
  "tone.glass": "Steklo",
  "tone.glassHint": "Dva svetla dotika",
  "tone.pop": "Pop", // en
  "tone.popHint": "Hiter dvigajoč se zvok",
  "tone.chime": "Zvonec",
  "tone.chimeHint": "Tri naraščajoče note",
  "tone.drop": "Kapljica",
  "tone.dropHint": "Padajoča vodna kapljica",
  "tone.silent": "Tiho",
  "tone.silentHint": "Brez zvoka",
  "storage.saved": "Shranjeno za vaš račun",
  "storage.chats": "Klepeti",
  "storage.texts": "Besedilna sporočila",
  "storage.media": "Fotografije, glasovna sporočila in nalepke",
  "storage.documents": "Dokumenti",
  "storage.none": "Nič",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "Stanja",
  "storage.statusesValue": "{mine} vaših · {others} od drugih",
  "storage.calls": "Vnosi v dnevniku klicev",
  "storage.note": "Klepeti so na strežniku Parleyja, zato jih prikaže vsaka naprava, v katero se prijavite.",
  "storage.sent": "Poslano",
  "storage.received": "Prejeto",
  "storage.mediaSent": "Poslane fotografije, videoposnetki, glasovna sporočila in datoteke",
  "storage.mediaReceived": "Prejete fotografije, videoposnetki, glasovna sporočila in datoteke",
  "storage.lessData": "Za klice porabi manj podatkov",
  "storage.lessDataOn": "Nižja kakovost, manj podatkov",
  "storage.lessDataOff": "Polna kakovost",
  "storage.lessDataNote": "Zniža kakovost klicev, da klici porabijo manj mobilnih podatkov.",
  "storage.usage": "Poraba omrežja",
  "storage.usageNote": "Šteje se od {date}. Klici niso vključeni.",
  "storage.resetUsage": "Ponastavi statistiko",
  "storage.power": "Varčevanje z energijo",
  "storage.powerOff": "Izklopljeno",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Samodejno",
  "storage.powerNote": "Ustavi večino gibanja in slik, da Parley porabi manj baterije.",
  "storage.powerAutoNote": "Vklopi se samodejno, ko je baterija pod {percent} in se ne polni.",
  "storage.powerAutoNow": "Zdaj vklopljeno: baterija je na {percent}.",
  "storage.powerAutoUnknown": "Ta brskalnik ne sporoča, kako polna je baterija, zato Samodejno tukaj ostane izklopljeno.",
  "a11y.motion": "Gibanje in kontrast",
  "a11y.reduceMotion": "Zmanjšati gibanje",
  "a11y.reduceMotionSub": "Izklopite večino animacij",
  "a11y.highContrast": "Visok kontrast",
  "a11y.highContrastSub": "Močnejši robovi in besedilo",
  "a11y.textSize": "Velikost besedila",
  "a11y.sizeDefault": "Privzeto",
  "a11y.sizeLarger": "Večje",
  "a11y.sizeLargest": "Največje",
  "a11y.textNote": "Besedilo se poveča po vsej aplikaciji.",
  "help.setupSub": "Vaše ime in fotografija, klepeti za uvoz in obvestila",
  "help.shortcutsSub": "Iskanje, nov klepet, arhiv, pošiljanje",
  "help.questions": "Pogosta vprašanja",
  "help.q1": "Kako najdem nekoga?",
  "help.a1": "Dotaknite se gumba za pisanje v Klepetih in iščite po imenu, uporabniškem imenu ali telefonski številki. Oseba se prikaže le, če ima račun na Parleyju.",
  "help.q2": "Kako začnem skupino?",
  "help.a2": "Dotaknite se gumba za pisanje, izberite Nova skupina, izberite osebe in nato skupini dajte ime.",
  "help.q3": "Kaj so skupnosti?",
  "help.a3": "Skupnost ima kanal z objavami, v katerem objavljajo samo njeni skrbniki, in vse skupine, ki jih začnejo njeni člani. Pridružite se jim v razdelku Skupnosti.",
  "help.q4": "Kako delujejo načrtovani klici?",
  "help.a4": "Odprite Klice in se dotaknite možnosti Načrtovati ali pa se dotaknite možnosti Načrtovati v podatkih o osebi. Izberite koga, dan in uro. Parley vas opomni pet minut prej, klic pa se začne z njegove kartice v razdelku Prihajajoči.",
  "help.q5": "Kako delujejo skupinski klici?",
  "help.a5": "Dotaknite se gumba za klic v skupini. Glasovni klic ali videoklic pozvoni vsem v skupini, ki so prosti; glasovni klepet ne pozvoni nikomur, drugi pa se pridružijo, ko želijo. Vsak v skupini se lahko klicu, ki poteka, pridruži prek pasice na vrhu klepeta. Do 64 oseb.",
  "help.q6": "Kako skrijem klepet?",
  "help.a6": "Odprite njegov zaslon z informacijami in vklopite Zaklep klepeta. Premakne se med Zaklenjene klepete na vrhu Klepetov, ki se odprejo s PIN-om.",
  "help.version": "Parley {version}", // en
  "home.pick": "Izberite razdelek, da vidite in spremenite njegove nastavitve.",
  "chats.theme": "Tema klepeta",
  "wallpaper.plain": "Enobarvno",
  "wallpaper.photo": "Vaša fotografija",
  "wallpaper.upload": "Naložiti fotografijo",
  "wallpaper.change": "Spremeniti fotografijo",
  "wallpaper.uploading": "Nalagam fotografijo…",
  "wallpaper.photoSet": "Fotografija je nastavljena kot tema klepeta",
  "wallpaper.photoRemoved": "Fotografija je odstranjena",
  "wallpaper.remove": "Odstraniti fotografijo",
  "privacy.seen": "Kaj vidijo drugi",
  "privacy.seenNote": "Moji stiki so osebe, s katerimi ste klepetali ali jih klicali.",
  "privacy.everyoneSub": "Vsak na Parleyju",
  "privacy.contactsSub": "Osebe, s katerimi ste klepetali ali klicali",
  "privacy.hiddenSub": "Skrito pred vsemi",
  "privacy.noAddSub": "Nihče vas ne more dodati",
  "privacy.photoNote": "Osebe, ki ne vidijo vaše fotografije, vidijo vaše začetnice.",
  "privacy.blockedTitle": "Blokirani",
  "privacy.blockedNote": "Blokirane osebe vam ne morejo pošiljati sporočil, vas klicati ali videti vašega profila.",
  "privacy.howToBlock": "Če želite nekoga blokirati, odprite podatke o njegovem klepetu.",
  "privacy.unblock": "Odblokirati",
  "privacy.unblockName": "Odblokirati {name}",
  "notify.style": "Slog obvestil",
  "home.invite": "Povabi prijatelja",
  "home.inviteSub": "Pošlji nekomu povezavo do Parleyja",
  "home.inviteText": "Pridruži se mi v Parleyju",
  "help.feedbackSub": "Povej ekipi, kaj deluje in kaj ne",
  "help.privacy": "Politika zasebnosti",
  "help.privacySub": "Kako Parley ravna s tvojimi podatki",
  "section.manageStorage": "Upravljanje shrambe",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "Ko je izklopljeno, se fotografije pred pošiljanjem zmanjšajo.",
  "storage.device": "V tej napravi",
  "storage.manage": "Upravljanje shrambe",
  "storage.manageSub": "{size} medijskih vsebin v tej napravi",
  "storage.manageSubNone": "V tej napravi še ni shranjenih medijskih vsebin",
  "storage.network": "Omrežje",
  "autoDownload.title": "Samodejni prenos medijev",
  "autoDownload.mobile": "Pri uporabi mobilnih podatkov",
  "autoDownload.wifi": "Ko ste povezani z omrežjem Wi-Fi",
  "autoDownload.none": "Brez medijev",
  "autoDownload.all": "Vsi mediji",
  "autoDownload.photos": "Fotografije",
  "autoDownload.audio": "Zvok",
  "autoDownload.videos": "Videoposnetki",
  "autoDownload.documents": "Dokumenti",
  "autoDownload.audioSub": "Glasovna sporočila in zvočne datoteke",
  "autoDownload.documentsSub": "Shranjeni so v tej napravi, zato se odprejo takoj",
  "autoDownload.note": "Vaše lastne medijske vsebine se vedno prikažejo. Računalniki se vedno štejejo kot Wi-Fi.",
  "autoDownload.sheetNote": "Označeno se v tem omrežju prenese samodejno. Vse ostalo čaka na dotik.",
  "quality.title": "Kakovost pošiljanja medijev",
  "quality.row": "Fotografije in videoposnetki",
  "quality.standard": "Standardna kakovost",
  "quality.standardSub": "Manjše in hitrejše za pošiljanje, najboljše za mobilne podatke",
  "quality.hd": "Kakovost HD",
  "quality.hdSub": "Ostrejše in približno štirikrat večje",
  "quality.note": "Vsaka fotografija in videoposnetek lahko še vedno gre drugače: pred pošiljanjem se dotaknite HD.",
  "manage.onDevice": "Medijske vsebine v tej napravi",
  "manage.legendMedia": "Mediji",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Prostor, ki ga brskalnik dodeli Parleyju: {media} medijev, {other} drugih podatkov, {free} prosto",
  "manage.honest": "Brisanje tukaj sprosti prostor samo v tej napravi. Datoteke se znova prenesejo, ko jih odprete.",
  "manage.review": "Preglej in izbriši elemente",
  "manage.large": "Večje od 5 MB",
  "manage.chats": "Klepeti",
  "manage.statuses": "Posodobitve stanja",
  "manage.other": "Other media",
  "manage.otherSub": "Iz klepetov, ki jih ta brskalnik nedavno ni odprl",
  "manage.count_one": "{count} datoteka · {size}",
  "manage.count_other": "{count} datotek · {size}",
  "manage.count_two": "{count} datoteki · {size}",
  "manage.count_few": "{count} datoteke · {size}",
  "manage.files_one": "{count} datoteka",
  "manage.files_other": "{count} datotek",
  "manage.files_two": "{count} datoteki",
  "manage.files_few": "{count} datoteke",
  "manage.emptyTitle": "Tukaj še ni nič shranjenega",
  "manage.emptyText": "Mediji, ki jih odprete, se shranijo v tej napravi, zato se nikoli ne prenesejo dvakrat.",
  "manage.sort": "Razvrsti",
  "manage.largest": "Največji",
  "manage.newest": "Najnovejši",
  "manage.selectAll": "Izberi vse",
  "manage.selectNone": "Prekliči izbor",
  "manage.selected_one": "Izbrano: {count} · {size}",
  "manage.selected_other": "Izbrano: {count} · {size}",
  "manage.selected_two": "Izbrano: {count} · {size}",
  "manage.selected_few": "Izbrano: {count} · {size}",
  "manage.delete": "Izbriši iz te naprave",
  "manage.deleteTitle_one": "Želite izbrisati {count} datoteko iz te naprave?",
  "manage.deleteTitle_other": "Želite izbrisati {count} datotek iz te naprave?",
  "manage.deleteTitle_two": "Želite izbrisati {count} datoteki iz te naprave?",
  "manage.deleteTitle_few": "Želite izbrisati {count} datoteke iz te naprave?",
  "manage.deleteBody": "Ostanejo v klepetu. Ko jih odprete, se znova prenesejo s strežnika Parleyja.",
  "manage.freeUp": "Sprosti prostor",
  "manage.freeUpTitle": "Želite sprostiti {size}?",
  "manage.freeUpBody": "Sporočila ostanejo. Fotografije, videoposnetki, glasovna sporočila in dokumenti iz tega klepeta zapustijo to napravo in se znova prenesejo, ko jih odprete.",
  "manage.freed": "Sproščeno: {size}",
  "manage.pick": "Izberi: {name}",
  "manage.chatEmpty": "Nič iz tega klepeta ni v tej napravi",
  "manage.back": "Nazaj na Upravljanje shrambe",
  "manage.file": "Datoteka",
  "section.payments": "Plačila",
  "home.paymentsSub": "Vaš UPI ID za zahteve za plačilo",
  "payments.yourId": "Vaš UPI ID",
  "payments.idLabel": "UPI ID", // en
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "Vnesite UPI ID, na primer name@bank.",
  "payments.nameLabel": "Ime, ki ga vidijo plačniki",
  "payments.sealedNote": "Šifrirano samo za vaše naprave. Drugi ga vidijo samo na plačilnih karticah, ki jim jih pošljete.",
  "payments.saved": "UPI ID shranjen",
  "payments.cantSave": "Ta naprava ga še ne more shraniti. Odprite Parley v eni od svojih drugih naprav in poskusite znova.",
  "payments.emptyTitle": "Dodajte svoj UPI ID",
  "payments.emptyBody": "Tako vas lahko ljudje plačajo iz zahteve za plačilo v svoji aplikaciji UPI. Šifriran je za vaše naprave; drugi ga vidijo samo na karticah, ki jim jih pošljete.",
  "payments.add": "Dodaj UPI ID",
  "payments.change": "Spremeni UPI ID",
  "payments.shownAs": "Prikazano kot {name}",
  "payments.idNote": "Zahteve za plačilo, ki jih pošljete, vsebujejo ta UPI ID, šifriran v kartici.",
  "payments.showQr": "Pokaži moj UPI QR",
  "payments.showQrSub": "Koda, ki jo lahko vsak skenira, da vas plača",
  "payments.qrLabel": "Koda UPI QR za plačilo osebi {name}",
  "payments.qrScan": "Za plačilo skenirajte s katero koli aplikacijo UPI",
  "payments.remove": "Odstrani UPI ID",
  "payments.removeTitle": "Želite odstraniti svoj UPI ID?",
  "payments.removeBody": "Odstranjen bo z vseh vaših naprav. Kartice, ki ste jih že poslali, obdržijo UPI ID, ki ga vsebujejo.",
  "payments.lockedTitle": "Shranjeno v vaših drugih napravah",
  "payments.lockedSub": "Šifrirano, da ga lahko berejo samo vaše naprave",
  "payments.lockedNote": "Prikazal se bo tukaj, ko mu ena od vaših drugih naprav z odprtim Parleyjem pošlje ključ.",
  "payments.lockedForm": "Vaš shranjeni UPI ID je šifriran za vaše druge naprave in ga tukaj še ni mogoče prebrati. Odprite Parley v eni od njih ali ga vnesite tukaj.",
  "payments.howTitle": "Kako delujejo plačila",
  "payments.how1": "Priložiti → Plačilo v klepetu od nekoga zahteva plačilo, razdeli račun v skupini ali plača nekomu. Plačaj z UPI odpre platnikovo aplikacijo UPI z vnesenim zneskom; v računalniku prikaže kodo UPI QR za skeniranje.",
  "payments.how2": "Parley ne prenaša denarja in ne vidi plačil. „Plačal/a sem“ in „Prejeto“ sta tisto, česar se ljudje dotaknejo na kartici, zato za gotovost preverite svojo aplikacijo UPI ali banko.",
  "payments.how3": "Kartice so šifrirane od konca do konca: strežnik nikoli ne vidi zneska, opombe ali UPI ID kogar koli.",
  "import.auto": "Vsak klepet iz datoteke se uvozi naenkrat. Parley v vsakem poišče vaše ime.",
  "import.source.whatsapp": "Izberite .zip ali .txt, ki ste ga izvozili",
  "import.source.telegram": "Izberite result.json, ki ste ga izvozili",
  "chatBackup.downloaded": "Preneseno",
  "chats.callLogKeep": "Obdrži, dokler ne izbrišem",
  "chats.callLogKeepSub": "Klici ostanejo, dokler jih ne izbrišete.",
  "chats.callLogDay": "1 dan",
  "chats.callLogDaySub": "Klici se izbrišejo po enem dnevu.",
  "chats.callLogWeek": "1 teden",
  "chats.callLogWeekSub": "Klici se izbrišejo po enem tednu.",
  "chats.callLogQuarter": "3 mesece",
  "chats.callLogQuarterSub": "Klici se izbrišejo po treh mesecih.",
  "data.downloadAction": "Prenesi",
  "data.started": "Prenos se je začel",
  "data.preparing": "Pripravljam vaš prenos",
  "notify.status": "Stanje",
  "notify.statusSub": "Obvestila, ko vas nekdo omeni v posodobitvi stanja",
  "notify.outgoingSound": "Zvok za odhodna sporočila",
  "notify.outgoingSoundSub": "Predvaja zvok klepeta, ko pošljete sporočilo",
  "security.title": "Varnost",
  "security.notify": "Varnostna obvestila",
  "appearance.themeAuto": "Samodejno",
  "appearance.themeNote": "Samodejno sledi svetli ali temni nastavitvi telefona.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "Prejmite obvestilo v drugih svojih napravah, ko se vaš račun prijavi na novem mestu.",
  "security.alertTitle": "Nova prijava v vaš račun",
  "security.alertBody": "{device}. Če to niste bili vi, ga odjavite v Nastavitve → Povezane naprave.",
  "strict.group": "Strogi način",
  "strict.title": "Strogi način",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "Za vsakogar, ki bi lahko bil tarča: novinarje, aktiviste, javne osebnosti ali nekoga, ki je žrtev nadlegovanja.",
  "strict.onNote": "Nastavitve, ki jih je spremenil, so zadržane, dokler je vklopljen. Z izklopom se vrnejo, kakršne so bile.",
  "strict.held": "To nastavi strogi način. Izklopite ga, če želite to spremeniti.",
  "strict.heldShort": "Izklopljeno, dokler je strogi način vklopljen",
  "strict.askTitle": "Želite vklopiti strogi način?",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "Varnostna obvestila ostanejo vklopljena",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "Vklopi",
  "strict.turnedOn": "Strogi način je vklopljen",
  "strict.turnedOff": "Strogi način je izklopljen. Vaše nastavitve so spet takšne, kot so bile.",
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
