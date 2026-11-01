import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

// Every settings screen (components/parley/settings.tsx and the sheets it opens). Keys are grouped by
// section: "home.*" for the list, then "account.*", "username.*", "phone.*", "password.*", "twoStep.*",
// "recovery.*", "privacy.*", "devices.*", "chats.*", "wallpaper.*" (the chat-theme sheet), "locked.*", "notify.*",
// "storage.*", "a11y.*", "help.*".
// "visibility.*" (Everyone, My contacts, Nobody), "a11y.size*" and "tone.*" are shared with the setup and
// the message tones (setup.tsx, tones.ts). Server refusals are in the errors namespace under "settings.*".

export const hr: Translation<typeof en> = {
  "import.contacts.title": "Kontakti iz datoteke",
  "import.contacts.text": "Koristite datoteku kontakata (.vcf) s telefona, iClouda ili Google Contacts.",
  "import.contacts.choose": "Odaberite datoteku kontakata",
  "import.contacts.count_one": "{count} kontakt s brojem",
  "import.contacts.count_other": "{count} kontakata s brojem",
  "import.contacts.count_few": "{count} kontakta s brojem",
  "import.contacts.find": "Pronađi u aplikaciji Parley",
  "import.contacts.error": "Ova datoteka nema kontakata s brojem.",
  "import.row.title": "Uvezi razgovore",
  "import.row.sub": "Uvezi razgovore iz WhatsAppa ili Telegrama",
  "import.title": "Uvezeni razgovori",
  "import.empty.title": "Nema uvezenih razgovora",
  "import.empty.text": "Razgovori koje uvoziš šifrirani su od kraja do kraja. Prikazuju se na svim tvojim uređajima, a Parley ih ne može čitati.",
  "import.count_one": "{count} poruka",
  "import.count_other": "{count} poruka",
  "import.count_few": "{count} poruke",
  "import.files_one": "{count} datoteka",
  "import.files_other": "{count} datoteka",
  "import.files_few": "{count} datoteke",
  "import.choose": "Odaberi datoteku",
  "import.another": "Odaberi drugu datoteku",
  "import.reading": "Čitam datoteku…",
  "import.review.title": "Odaberi što želiš uvesti",
  "import.review.text": "Označi razgovore koje želiš uvesti. Zatim odaberi svoje ime u svakom.",
  "import.review.me": "Koje si ime ti?",
  "import.review.notSure": "Nisam siguran",
  "import.review.import_one": "Uvezi {count} razgovor",
  "import.review.import_other": "Uvezi {count} razgovora",
  "import.review.none": "Odaberi razgovor",
  "import.saving": "Uvoz… {done} / {total}",
  "import.done.title": "Razgovori su uvezeni",
  "import.done.text": "Sada su ovdje i stižu na tvoje ostale uređaje dok se sinkroniziraju.",
  "import.missing_one": "{count} datoteka nije u izvozu, pa se ne može prikazati.",
  "import.missing_other": "{count} datoteka nije u izvozu, pa se ne može prikazati.",
  "import.missing_few": "{count} datoteke nisu u izvozu, pa se ne mogu prikazati.",
  "import.error.notExport": "Ovo nije izvoz iz WhatsAppa ili Telegrama.",
  "import.error.read": "Parley nije mogao pročitati tu datoteku.",
  "import.viewer.note": "Šifrirano od kraja do kraja. Parley ne može čitati ove razgovore, a prikazuju se na svim tvojim uređajima.",
  "import.syncing": "Šalje se na tvoje ostale uređaje…",
  "import.media.missing": "Nije u izvozu",
  "import.media.open": "Otvori",
  "import.remove": "Ukloni razgovor",
  "import.remove.title": "Ukloniti ovaj razgovor?",
  "import.remove.text": "Uklanja se s ovog uređaja i s tvojih ostalih uređaja. Tvoja datoteka izvoza ostaje nepromijenjena.",
  "import.remove.confirm": "Ukloni",
  "import.how.title": "Kako izvesti",
  "import.how.whatsapp": "U WhatsAppu otvori razgovor i odaberi Izvezi chat. Odaberi Uključi medije da uvezeš fotografije i glasovne poruke, zatim spremi datoteku.",
  "import.how.telegram": "U Telegram Desktopu odaberi Izvezi povijest razgovora i odaberi JSON. Zatim ovdje odaberi tu datoteku.",
  "privacy.messagesQuestion": "Tko vam može slati poruke",
  "privacy.messagesNote": "Osoba koja vam ne može slati poruke dobiva obavijest kad pokuša započeti razgovor.",
  "privacy.noMessagesSub": "Nitko ne može započeti razgovor s vama",
  "backup.sub": "Čuvajte poruke u datoteci koju otvara samo vaša pristupna fraza",
  "backup.saveTitle": "Spremi sigurnosnu kopiju",
  "backup.saveBody": "Parley poruke koje je ovaj preglednik pročitao zapisuje u jednu datoteku i šifrira je vašom pristupnom frazom. Parley datoteku ne čuva. Ako izgubite pristupnu frazu, sigurnosnu kopiju nije moguće otvoriti.",
  "backup.passphrase": "Pristupna fraza",
  "backup.again": "Upišite je ponovo",
  "backup.save": "Spremi sigurnosnu kopiju",
  "backup.saving": "Izrada sigurnosne kopije…",
  "backup.saved_one": "Spremljena je sigurnosna kopija za {count} poruku.",
  "backup.saved_other": "Spremljena je sigurnosna kopija za {count} poruka.",
  "backup.saved_few": "Spremljena je sigurnosna kopija za {count} poruke.",
  "backup.restoreTitle": "Vrati sigurnosnu kopiju",
  "backup.restoreBody": "Odaberite datoteku sigurnosne kopije i upišite njezinu pristupnu frazu. Poruke se vraćaju u ovaj preglednik, a stranica se ponovo učitava.",
  "backup.file": "Datoteka sigurnosne kopije",
  "backup.restore": "Vrati",
  "backup.restoring": "Vraćanje…",
  "backup.restored_one": "Vraćena je {count} poruka. Ponovo se učitava…",
  "backup.restored_other": "Vraćeno je {count} poruka. Ponovo se učitava…",
  "backup.restored_few": "Vraćene su {count} poruke. Ponovo se učitava…",
  "section.chatBackup": "Sigurnosna kopija razgovora",
  "chatBackup.row": "Sigurnosna kopija razgovora",
  "chatBackup.rowOff": "Isključeno",
  "chatBackup.rowLast": "Zadnja kopija: {when}",
  "chatBackup.rowNone": "Uključeno, prva kopija još nije dovršena",
  "chatBackup.offTitle": "Napravite sigurnosnu kopiju razgovora",
  "chatBackup.offBody": "Vratite svoje poruke ako izgubite ili promijenite telefon, bez potrebe za drugim uređajem. Sigurnosnu kopiju može otvoriti samo vaš ključ za oporavak ili pristupni ključ. Parley ne može.",
  "chatBackup.turnOn": "Uključi sigurnosnu kopiju",
  "chatBackup.onTitle": "Vaši su razgovori spremljeni u sigurnosnu kopiju",
  "chatBackup.noneYetTitle": "Sigurnosna kopija je uključena",
  "chatBackup.noneYet": "Prva kopija još nije dovršena.",
  "chatBackup.lastBackup": "Zadnja kopija",
  "chatBackup.size": "Veličina",
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Napravljena na ovom uređaju",
  "chatBackup.madeOn": "Napravljena na uređaju {device}",
  "chatBackup.otherDevice": "Vaše kopije izrađuje {device}. Napravite kopiju sada da ih umjesto toga izrađuje ovaj uređaj.",
  "chatBackup.deviceGone": "Uređaj koji je izrađivao vaše kopije odjavljen je. Napravite kopiju sada da nastavite s ovog uređaja.",
  "chatBackup.olderOnServer": "Poslužitelj Parleyja navodi stariju kopiju od zadnje koju je napravio ovaj uređaj, pa je nova sada na redu.",
  "chatBackup.backUpNow": "Napravi kopiju sada",
  "chatBackup.preparing": "Šifriranje poruka…",
  "chatBackup.backingUp": "Izrada kopije… {percent}",
  "chatBackup.sent": "Poslano: {size}, šifrirano od kraja do kraja",
  "chatBackup.finishing": "Završavanje…",
  "chatBackup.doneToast": "Vaši su razgovori spremljeni u sigurnosnu kopiju.",
  "chatBackup.settings": "Izrada kopije",
  "chatBackup.frequency": "Automatska izrada kopije",
  "chatBackup.daily": "Dnevno",
  "chatBackup.dailySub": "Jednom dnevno, dok je Parley otvoren",
  "chatBackup.weekly": "Tjedno",
  "chatBackup.weeklySub": "Jednom tjedno, dok je Parley otvoren",
  "chatBackup.monthly": "Mjesečno",
  "chatBackup.monthlySub": "Jednom mjesečno, dok je Parley otvoren",
  "chatBackup.off": "Isključeno",
  "chatBackup.offSub": "Samo kad dodirnete Napravi kopiju sada",
  "chatBackup.videos": "Uključi videozapise",
  "chatBackup.videosOn": "Videozapisi se reproduciraju na novom telefonu",
  "chatBackup.videosOff": "Videozapisi ostaju zaključani na novom telefonu",
  "chatBackup.wifi": "Kopija samo putem Wi-Fi mreže",
  "chatBackup.wifiOn": "Automatske kopije čekaju Wi-Fi",
  "chatBackup.wifiOff": "Automatske kopije koriste i mobilne podatke",
  "chatBackup.settingsNote": "Kopija sadrži tekst vaših poruka i ključeve za vaše fotografije, videozapise i dokumente. Same datoteke ostaju na poslužitelju Parleyja, šifrirane, pa kopija ostaje mala.",
  "chatBackup.protection": "Šifriranje od kraja do kraja",
  "chatBackup.byKey": "Zaštićeno ključem za oporavak",
  "chatBackup.byKeySub": "Otvara je vaš ključ od 64 znamenke",
  "chatBackup.byPasskey": "Zaštićeno pristupnim ključem",
  "chatBackup.byPasskeySub": "Otvara je vaš otisak prsta, lice ili zaključavanje zaslona",
  "chatBackup.protectionNote": "Parley ne može otvoriti vašu sigurnosnu kopiju niti resetirati njezin ključ. Bez vašeg ključa ili pristupnog ključa kopija se ne može vratiti.",
  "chatBackup.changeTitle": "Promijeni zaštitu",
  "chatBackup.changeKey": "Promijeni ključ za oporavak",
  "chatBackup.changeKeySub": "Dobijte novi ključ. Stari prestaje raditi.",
  "chatBackup.usePasskey": "Umjesto toga upotrijebi pristupni ključ",
  "chatBackup.usePasskeySub": "Otključajte otiskom prsta, licem ili zaključavanjem zaslona",
  "chatBackup.useKey": "Umjesto toga upotrijebi ključ za oporavak",
  "chatBackup.useKeySub": "Ključ od 64 znamenke koji radi na svakom telefonu",
  "chatBackup.changeNote": "Vaša se kopija odmah ponovo šifrira. Stara zaštita prestaje raditi čim to završi.",
  "chatBackup.restoreRow": "Vrati iz sigurnosne kopije",
  "chatBackup.restoreRowSub": "Vratite poruke iz sigurnosne kopije na ovaj uređaj",
  "chatBackup.fileGroup": "Datoteka sigurnosne kopije",
  "chatBackup.fileRow": "Datoteka sigurnosne kopije",
  "chatBackup.turnOff": "Isključi sigurnosnu kopiju",
  "chatBackup.turnOffSub": "Briše vašu kopiju s poslužitelja Parleyja",
  "chatBackup.turnOffTitle": "Isključiti sigurnosnu kopiju razgovora?",
  "chatBackup.turnOffBody": "Vaša se kopija sada briše s poslužitelja Parleyja. Poruke na vašim uređajima ostaju.",
  "chatBackup.turnOffAction": "Isključi",
  "chatBackup.turnedOff": "Sigurnosna kopija razgovora je isključena. Vaša je kopija izbrisana.",
  "chatBackup.protectTitle": "Zaštitite svoju kopiju",
  "chatBackup.protectBody": "Odaberite što otvara vašu kopiju. Parley je ne može otvoriti niti je resetirati umjesto vas.",
  "chatBackup.passkeyOption": "Pristupni ključ",
  "chatBackup.passkeyOptionSub": "Vaš otisak prsta, lice ili zaključavanje zaslona. Najbolje kad se vaši pristupni ključevi sele s vama na novi telefon.",
  "chatBackup.passkeyNo": "Ovaj preglednik ne može zaključati kopiju pristupnim ključem.",
  "chatBackup.keyOption": "Ključ za oporavak od 64 znamenke",
  "chatBackup.keyOptionSub": "Zapišite ga ili spremite u upravitelj lozinki. Radi na svakom telefonu.",
  "chatBackup.recommended": "Preporučeno",
  "chatBackup.continue": "Nastavi",
  "chatBackup.keyTitle": "Vaš ključ za oporavak",
  "chatBackup.keyBody": "Zapišite ga ili spremite na sigurno mjesto, podalje od ovog telefona. Trebat će vam za vraćanje razgovora, a Parley ga ne može ponovo prikazati.",
  "chatBackup.keyAria": "Ključ za oporavak, 16 skupina od 4 znamenke",
  "chatBackup.copy": "Kopiraj",
  "chatBackup.copied": "Ključ je kopiran. Zalijepite ga na sigurno mjesto.",
  "chatBackup.download": "Spremi kao datoteku",
  "chatBackup.saved": "Spremljeno",
  "chatBackup.group": "Skupina {n}",
  "chatBackup.groupDigits": "Skupina {n}: {digits}",
  "chatBackup.confirmTitle": "Potvrdite svoj ključ",
  "chatBackup.confirmBody": "Upišite skupine {a} i {b} svojeg ključa za oporavak da potvrdite da ga imate.",
  "chatBackup.confirmWrong": "To se ne podudara s vašim ključem. Provjerite te dvije skupine i pokušajte ponovo.",
  "chatBackup.showAgain": "Prikaži ključ",
  "chatBackup.confirm": "Uključi sigurnosnu kopiju",
  "chatBackup.confirmChange": "Koristi novi ključ",
  "chatBackup.passkeyWaiting": "Upotrijebite pristupni ključ za zaključavanje kopije…",
  "chatBackup.passkeyName": "Sigurnosna kopija razgovora",
  "chatBackup.keyFileTitle": "Parley sigurnosna kopija razgovora: ključ za oporavak za @{handle}",
  "chatBackup.keyFileNote": "Čuvajte ovo na sigurnom mjestu, podalje od telefona. Otvara sigurnosnu kopiju vaših razgovora, a Parley ga ne može resetirati.",
  "chatBackup.restoreTitle": "Vratite svoje razgovore",
  "chatBackup.restoreFrom": "Kopija od {when}",
  "chatBackup.restoreSize": "{size}, napravljena na uređaju {device}",
  "chatBackup.restoreBody": "Unesite ključ za oporavak koji ste spremili kad ste uključili sigurnosnu kopiju.",
  "chatBackup.restorePasskeyBody": "Ova je kopija zaključana pristupnim ključem. Upotrijebite ga za vraćanje razgovora.",
  "chatBackup.keyLabel": "Ključ za oporavak",
  "chatBackup.keyPlaceholder": "64 znamenke",
  "chatBackup.keyCount": "Znamenki: {count} od 64",
  "chatBackup.restore": "Vrati",
  "chatBackup.restorePasskey": "Vrati pristupnim ključem",
  "chatBackup.notNow": "Ne sada",
  "chatBackup.checking": "Provjera ključa…",
  "chatBackup.downloading": "{got} od {total}",
  "chatBackup.restoring": "Vraćanje… {percent}",
  "chatBackup.restoredTitle": "Razgovori vraćeni",
  "chatBackup.restored_one": "Iz vaše kopije vraćena je {count} poruka.",
  "chatBackup.restored_other": "Iz vaše kopije vraćeno je {count} poruka.",
  "chatBackup.restored_few": "Iz vaše kopije vraćene su {count} poruke.",
  "chatBackup.restoredNone": "Sve iz vaše kopije već je bilo na ovom uređaju.",
  "chatBackup.restoredNote": "Poruka koja je stigla nakon {when} prikazuje „Čeka se ova poruka“ dok ne dodirnete Zatraži ponovo, tako da je telefon pošiljatelja pošalje ponovo.",
  "chatBackup.close": "Gotovo",
  "chatBackup.unlockTitle": "Izrada kopije s ovog uređaja",
  "chatBackup.unlockBody": "Jednom unesite ključ za oporavak da ovaj uređaj može izrađivati vaše kopije.",
  "chatBackup.unlockPasskeyBody": "Jednom upotrijebite pristupni ključ da ovaj uređaj može izrađivati vaše kopije.",
  "chatBackup.unlock": "Nastavi",
  "chatBackup.unlockPasskey": "Upotrijebi pristupni ključ",
  "chatBackup.offerOther": "Ovaj uređaj možete odobriti i na telefonu ili računalu na kojem ste prijavljeni.",
  "back": "Natrag na postavke",
  "title": "Postavke",
  "section.account": "Račun",
  "section.privacy": "Privatnost",
  "section.devices": "Povezani uređaji",
  "section.chats": "Razgovori",
  "section.notifications": "Obavijesti",
  "section.appearance": "Appearance preferences",
  "section.accessibility": "Pristupačnost",
  "section.storage": "Vaši podaci",
  "section.help": "Pomoć i o aplikaciji",
  "section.notFound": "Nije pronađeno",
  "section.missing": "Ta stranica postavki ne postoji.",
  "appearance.theme": "Tema",
  "appearance.themeLight": "Svijetla",
  "appearance.themeDark": "Tamna",
  "appearance.languageHint": "Izbornici i oznake mijenjaju se odmah. Poruke ostaju na jeziku na kojem su napisane.",
  "home.aboutEmpty": "Dodajte redak o sebi",
  "home.accountSub": "Fotografija, ime, korisničko ime, telefon, lozinka, vaši podaci",
  "home.privacySub": "Zadnji put viđen, fotografija, opis, grupe, status, potvrde čitanja, blokirane osobe",
  "home.devicesSub": "Gdje ste prijavljeni, povežite novi uređaj",
  "home.chatsSub": "Novi razgovori, arhiva, mediji, zaključani razgovori",
  "home.notificationsSub": "Poruke, grupe, pozivi, ton poruke",
  "home.accessibilitySub": "Animacije, veličina teksta, kontrast",
  "home.helpSub": "Pitanja, tipkovnički prečaci, što Parley još ne radi",
  "home.signOut": "Odjava",
  "home.signingOut": "Odjava…",
  "home.signOutTitle": "Odjaviti se s Parleyja?",
  "home.signOutBody": "Ovaj preglednik će zaboraviti vaše razgovore i ključeve. Ponovo se možete prijaviti kad god želite.",
  "home.signOutAction": "Odjavi se",
  "home.signedInAs": "Prijavljeni ste kao {handle}",
  "account.photoUpdated": "Profilna fotografija je ažurirana",
  "account.photoRemoved": "Profilna fotografija je uklonjena",
  "account.name": "Ime",
  "account.about": "O meni",
  "account.saveProfile": "Spremi profil",
  "account.profileSaved": "Profil je spremljen",
  "account.saving": "Spremanje…",
  "profile.editName": "Uredi ime",
  "profile.editAbout": "Uredi opis",
  "profile.addAbout": "Dodajte redak o sebi",
  "profile.hint": "Dodirnite svoje ime, redak ili baner da biste ih promijenili.",
  "profile.bannerUpdated": "Baner je ažuriran",
  "profile.bannerRemoved": "Baner je uklonjen",
  "qr.open": "QR kod",
  "qr.title": "QR kod",
  "qr.mine": "Moj kod",
  "qr.scan": "Skeniraj kod",
  "qr.contact": "Parley kontakt",
  "qr.codeLabel": "QR kod za slanje poruke osobi {name} na Parleyju",
  "qr.private": "Vaš QR kod je privatan. Svatko s kim ga podijelite može ga skenirati i poslati vam poruku, čak i ako vam poruke mogu slati samo vaši kontakti.",
  "qr.copyLink": "Kopiraj poveznicu",
  "qr.copied": "Poveznica je kopirana",
  "qr.shareText": "Pošaljite poruku osobi {name} na Parleyju",
  "qr.reset": "Resetiraj QR kod",
  "qr.resetTitle": "Resetirati QR kod?",
  "qr.resetBody": "Vaš trenutačni QR kod i poveznica prestat će raditi. Svatko tko ih ima trebat će vaš novi kod.",
  "qr.resetAction": "Resetiraj",
  "qr.resetDone": "QR kod je resetiran",
  "qr.pointCamera": "Usmjerite kameru na Parley QR kod",
  "qr.scanHint": "Skenirajte nečiji Parley QR kod da biste vidjeli tko je to i poslali mu poruku.",
  "qr.fromPhoto": "Skeniraj s fotografije",
  "qr.scanAgain": "Skeniraj ponovo",
  "qr.reading": "Čitanje fotografije…",
  "bump.open": "Dodirnite telefone za dijeljenje",
  "bump.title": "Dodir telefona za dijeljenje",
  "bump.listenTitle": "Dodirnite telefone jedan o drugi",
  "bump.timeout": "Nijedan telefon nije bio dovoljno blizu",
  "bump.again": "Pokušaj ponovo",
  "bump.noSound": "Ovaj preglednik ne može dijeliti zvukom",
  "bump.micOff": "Dopustite pristup mikrofonu za Parley da biste koristili dodir telefona",
  "bump.save": "Spremi kontakt",
  "bump.notNow": "Ne sada",
  "bump.saved": "Spremljeno među kontakte",
  "username.title": "Korisničko ime",
  "username.changed": "Vaše je korisničko ime sada {handle}",
  "username.wait": "Nedavno ste promijenili korisničko ime. Možete ga ponovo promijeniti {date}.",
  "username.invalid": "Upotrijebite 3 do 24 mala slova, brojeve, točke ili donje crte.",
  "username.rules": "3 do 24 mala slova, brojeve, točke ili donje crte. Možete ga promijeniti jednom u 14 dana.",
  "username.change": "Promijeni korisničko ime",
  "phone.title": "Telefonski broj",
  "phone.placeholder": "Nije obavezno, npr. +385 91 000 0000",
  "phone.hint": "Ljudi vas mogu pronaći po broju kad traže na Parleyju. Vaš broj se nikad ne prikazuje u rezultatima pretrage.",
  "phone.save": "Spremi broj",
  "phone.saved": "Telefonski broj je spremljen",
  "phone.removed": "Telefonski broj je uklonjen",
  "password.title": "Lozinka",
  "password.mismatch": "Nove lozinke se ne podudaraju.",
  "password.changed": "Lozinka je promijenjena. Ostali uređaji su odjavljeni.",
  "password.current": "Trenutna lozinka",
  "password.newPlaceholder": "Nova lozinka (najmanje {min} znakova)",
  "password.new": "Nova lozinka",
  "password.againPlaceholder": "Ponovo upišite novu lozinku",
  "password.confirm": "Potvrdi novu lozinku",
  "password.changing": "Mijenjanje…",
  "password.change": "Promijeni lozinku",
  "twoStep.title": "Dvostupanjska provjera",
  "passkeys.title": "Pristupni ključevi",
  "passkeys.intro": "Prijavite se otiskom prsta, licem ili zaključavanjem zaslona umjesto lozinkom.",
  "passkeys.none": "Još nema pristupnih ključeva.",
  "passkeys.addedOn": "Dodano {date}",
  "passkeys.lastUsed": "Zadnji put korišten {date}",
  "passkeys.neverUsed": "Još nije korišten",
  "passkeys.namePlaceholder": "Nazovite ovaj pristupni ključ",
  "passkeys.add": "Dodaj pristupni ključ",
  "passkeys.remove": "Ukloni",
  "passkeys.removeTitle": "Ukloniti ovaj pristupni ključ?",
  "passkeys.removeText": "Više se nećete moći prijaviti njime.",
  "passkeys.removed": "Pristupni ključ je uklonjen",
  "passkeys.added": "Pristupni ključ je dodan",
  "passkeys.unsupported": "Ovaj preglednik ne može koristiti pristupne ključeve.",
  "passkeys.defaultName": "Pristupni ključ",
  "twoStep.turnedOn": "Dvostupanjska provjera je uključena",
  "twoStep.turnedOff": "Dvostupanjska provjera je isključena",
  "twoStep.checking": "Provjera…",
  "twoStep.onText": "Uključeno. Za prijavu je potreban kôd iz aplikacije za autentifikaciju.",
  "twoStep.yourPassword": "Vaša lozinka",
  "twoStep.passwordLabel": "Lozinka za isključivanje dvostupanjske provjere",
  "twoStep.turnOff": "Isključi",
  "twoStep.turnOffButton": "Isključi dvostupanjsku provjeru",
  "twoStep.setupText": "Dodajte ovaj ključ u aplikaciju za autentifikaciju, zatim unesite šesteroznamenkasti kôd koji prikazuje.",
  "twoStep.copyKey": "Kopiraj ključ za postavljanje",
  "twoStep.keyCopied": "Ključ za postavljanje je kopiran",
  "twoStep.codePlaceholder": "Šesteroznamenkasti kôd",
  "twoStep.codeLabel": "Kôd iz vaše aplikacije",
  "twoStep.turnOn": "Uključi",
  "twoStep.offText": "Isključeno. Dodajte drugi korak za prijavu s novog uređaja.",
  "twoStep.setUp": "Postavi",
  "recovery.title": "Kôd za oporavak",
  "recovery.created": "Novi kôd za oporavak je izrađen. Stari više ne radi.",
  "recovery.text": "Upotrijebite ovaj kôd s korisničkim imenom za poništavanje zaboravljene lozinke. Izrada novog kôda čini stari neupotrebljivim.",
  "recovery.passwordLabel": "Lozinka za izradu novog kôda za oporavak",
  "recovery.createCode": "Izradi novi kôd",
  "recovery.createNew": "Izradi novi kôd za oporavak",
  "recovery.sheetTitle": "Vaš novi kôd za oporavak",
  "recovery.sheetText": "Zapišite ga i čuvajte na sigurnom. Neće se ponovo prikazati.",
  "recovery.saved": "Zapisano",
  "data.download": "Preuzmi moje podatke",
  "data.downloadSub": "ZIP s vašim razgovorima, pozivima, objavama, postavkama i medijima",
  "deleteAccount.row": "Izbriši račun",
  "deleteAccount.rowSub": "Uklanja vaš profil, razgovore koje ste započeli i vaše podatke",
  "deleteAccount.title": "Izbrisati račun?",
  "deleteAccount.body": "Ovo se ne može poništiti. Napuštate svaku grupu, vaše poruke se uklanjaju iz razgovora, a vaši kontakti na vašem mjestu vide „Izbrisani račun”.",
  "deleteAccount.name": "Izbrisani račun",
  "deleteAccount.passwordLabel": "Lozinka za brisanje računa",
  "deleteAccount.keep": "Zadrži račun",
  "deleteAccount.deleting": "Brisanje…",
  "visibility.everyone": "Svi",
  "visibility.contacts": "Moji kontakti",
  "visibility.nobody": "Nitko",
  "privacy.lastSeen": "Zadnji put viđen na mreži",
  "privacy.lastSeenQuestion": "Tko može vidjeti kada ste bili zadnji put na mreži",
  "privacy.lastSeenNote": "Ako odaberete Nitko, i vama će biti skriveno kad su drugi posljednji put bili na mreži.",
  "privacy.photo": "Profilna fotografija",
  "privacy.photoQuestion": "Tko može vidjeti vašu profilnu fotografiju",
  "privacy.about": "O meni",
  "privacy.aboutQuestion": "Tko može vidjeti vaš redak o sebi",
  "privacy.groups": "Grupe",
  "privacy.groupsQuestion": "Tko vas može dodati u grupe",
  "privacy.groupsNote": "Tko vas ne može dodati u grupu može vam umjesto toga poslati poveznicu za pridruživanje.",
  "privacy.calls": "Pozivi",
  "privacy.callFiltering": "Pozivi od nepoznatih osoba",
  "privacy.callFilteringNote": "Pozivi vaših kontakata uvijek zvone.",
  "privacy.filterNever": "Zvoni kao i obično",
  "privacy.filterNeverSub": "Pozivi od svakoga tko vas može nazvati zvone.",
  "privacy.filterAsk": "Pitaj zašto zovu",
  "privacy.filterAskSub": "Prije nego zazvoni, kažu tko su i zašto zovu.",
  "privacy.silenceCalls": "Utišaj nepoznate pozivatelje",
  "privacy.silenceCallsSub": "Ne zvone i prikazuju se kao propušteni pozivi.",
  "privacy.protectIp": "Zaštiti IP adresu u pozivima",
  "privacy.protectIpSub": "Pozivi idu preko releja Parleyja, pa vaša IP adresa ostaje skrivena.",
  "privacy.cameraEffects": "Dopusti efekte kamere",
  "privacy.cameraEffectsSub": "Filtri i pozadine u video pozivima.",
  "privacy.messages": "Poruke",
  "privacy.readReceipts": "Potvrde čitanja",
  "privacy.readReceiptsSub": "Plave kvačice kad pročitate poruku",
  "privacy.typing": "Pokazatelj tipkanja",
  "privacy.typingSub": "Neka ljudi vide kad tipkate",
  "privacy.blocked": "Blokirani ({count})",
  "privacy.noneBlocked": "Nitko nije blokiran",
  "privacy.unknownPerson": "Nepoznata osoba",
  "privacy.unblocked": "Deblokirano",
  "devices.title": "Koristite Parley u drugom pregledniku",
  "devices.text": "Ovdje prikažite kôd, na drugom uređaju ga skenirajte ili upišite, zatim ga dopustite. Na novom pregledniku nije potrebna lozinka.",
  "devices.signedIn": "Prijavljeni ste",
  "devices.thisDevice": "{device} · ovaj uređaj",
  "devices.activeNow": "Aktivno sada · od {since}",
  "devices.lastActive": "Zadnji put aktivno {when} · od {since}",
  "devices.signOut": "Odjavi {device}",
  "devices.signedOut": "Odjavljeni ste s tog uređaja",
  "devices.othersTitle": "Odjaviti ostale uređaje?",
  "devices.othersBody": "Na svim uređajima osim na ovom morat ćete se ponovo prijaviti.",
  "devices.othersAction": "Odjavi ostale",
  "devices.othersDone": "Ostali uređaji su odjavljeni",
  "devices.signOutAll": "Odjavi se sa svih ostalih uređaja",
  "devices.label": "{browser} na {os}",
  "devices.browser": "Preglednik",
  "devices.unknownOs": "Nepoznati uređaj",
  "timer.off": "Isključeno",
  "timer.offSub": "Poruke ostaju dok ih netko ne izbriše",
  "timer.24h": "24 sata",
  "timer.24hSub": "Poruke nestaju nakon jednog dana",
  "timer.7d": "7 dana",
  "timer.7dSub": "Poruke nestaju nakon tjedan dana",
  "timer.90d": "90 dana",
  "timer.90dSub": "Poruke nestaju nakon tri mjeseca",
  "chats.display": "Prikaz",
  "chats.enterSends": "Enter šalje",
  "chats.enterSendsSub": "Na računalu: Enter šalje, Shift+Enter dodaje redak",
  "chats.listOpensOn": "Popis razgovora otvara se na",
  "chats.newChats": "Novi razgovori",
  "chats.timer": "Zadani nestajući poruke",
  "chats.timerOffSub": "Isključeno. Novi razgovori zadržavaju svoje poruke",
  "chats.timerOn": "Novi razgovori počinju s {length}",
  "chats.timerOff": "Novi razgovori zadržavaju svoje poruke",
  "chats.timerNote": "Svaki razgovor može promijeniti vlastiti tajmer na zaslonu s informacijama.",
  "chats.archive": "Arhiva",
  "chats.keepArchived": "Zadrži razgovore u arhivi",
  "chats.keepArchivedOn": "Nove poruke ih ne vraćaju iz arhive",
  "chats.keepArchivedOff": "Nove poruke ih vraćaju",
  "chats.showUpdates": "Prikaži ažuriranja",
  "chats.showUpdatesOn": "Ažuriranja se prikazuju na popisu razgovora",
  "chats.showUpdatesOff": "Ažuriranja su skrivena s popisa razgovora",
  "chats.links": "Poveznice",
  "chats.linkPreviews": "Pregledi poveznica",
  "chats.linkPreviewsOn": "Kartice za web-poveznice u razgovorima",
  "chats.linkPreviewsOff": "Nema kartica i ništa se ne dohvaća za poveznice koje šaljete",
  "chats.voiceTranscripts": "Prijepisi glasovnih poruka",
  "chats.voiceTranscriptsOn": "Glasovne poruke dobivaju pisanu verziju koja se šalje uz njih.",
  "chats.voiceTranscriptsOff": "Glasovne poruke šalju se bez pisane verzije.",
  "chats.voiceTranscriptsNote": "Chrome i Edge šalju zvuk svojoj usluzi za prepoznavanje govora. Drugi preglednici ne šalju nikakav tekst.",
  "chats.linkPreviewsNote": "Poslužitelj Parleyja jednom dohvaća svaku poveznicu kako bi izradio njezinu karticu.",
  "chats.history": "Povijest",
  "chats.clearAll": "Očisti sve razgovore",
  "chats.clearAllSub": "Prazni svaki razgovor. Razgovori ostaju na vašem popisu.",
  "chats.clearAllTitle": "Očistiti sve razgovore?",
  "chats.clearAllBody": "Svaka poruka uklanja se iz vaših razgovora. Grupe i kontakti ostaju.",
  "chats.clearAllAction": "Očisti sve",
  "chats.cleared": "Svi razgovori su očišćeni",
  "locked.count_one": "{count} razgovor, otvara se vašim PIN-om",
  "locked.count_other": "{count} razgovora, otvaraju se vašim PIN-om",
  "locked.count_few": "{count} razgovora, otvaraju se vašim PIN-om",
  "locked.none": "Trenutno nema zaključanih",
  "locked.start": "Zaključajte razgovor s njegovog zaslona s informacijama da biste počeli",
  "locked.show": "Prikaži na popisu razgovora",
  "locked.showOn": "Redak na vrhu Razgovora",
  "locked.showOff": "Otvaraju se samo odavde",
  "locked.showLabel": "Prikaži zaključane razgovore na popisu razgovora",
  "locked.changePin": "Promijeni PIN",
  "locked.changePinSub": "PIN koji otvara svaki zaključani razgovor",
  "locked.turnOff": "Isključi zaključavanje razgovora",
  "locked.turnOffSub": "Otključava svaki razgovor i zaboravlja PIN",
  "locked.note": "Zaključavanje razgovora skriva razgovore s vaših zaslona, a njihove obavijesti ne prikazuju imena ni tekst. Zaključani razgovori šifrirani su s kraja na kraj kao i svi drugi razgovori; PIN ih samo skriva na ovom uređaju.",
  "locked.currentPin": "Upišite svoj trenutni PIN",
  "locked.currentPinHint": "Onaj kojim otvarate zaključane razgovore.",
  "locked.newPin": "Odaberite novi PIN",
  "locked.newPinHint": "4 do 6 znamenki.",
  "locked.newPinAgain": "Ponovo upišite novi PIN",
  "locked.pinChanged": "PIN je promijenjen",
  "locked.turnOffHint": "Svaki zaključani razgovor vraća se u Razgovore, a PIN se zaboravlja.",
  "locked.turnedOff": "Zaključavanje razgovora je isključeno. Zaključani razgovori vraćeni su u Razgovore.",
  "notify.desktopOn": "Obavijesti na računalu su uključene",
  "notify.stayOff": "Obavijesti ostaju isključene",
  "notify.pushOn": "Obavijesti su uključene za ovaj preglednik",
  "notify.pushOff": "Obavijesti su isključene za ovaj preglednik",
  "notify.closedOn": "Uključeno za ovaj preglednik, čak i kad je Parley zatvoren",
  "notify.closedOff": "Primajte poruke i pozive u ovom pregledniku kad je Parley zatvoren",
  "notify.testAlert": "Pošalji testnu obavijest",
  "notify.testAlertSub": "Šalje po jednu na svaki tvoj uređaj",
  "notify.testAlertOff": "Najprije uključi obavijesti iznad",
  "notify.testAlertSend": "Pošalji",
  "notify.testSent": "Testna obavijest poslana. Trebala bi stići za nekoliko sekundi.",
  "notify.testNone": "Još nijedan uređaj nije postavljen za obavijesti.",
  "notify.testBody": "Obavijesti rade na ovom uređaju.",
  "notify.blocked": "Blokirano u postavkama web-mjesta vašeg preglednika",
  "notify.closedUnsupported": "Ovaj preglednik ne može prikazivati obavijesti dok je Parley zatvoren",
  "notify.messages": "Poruke",
  "notify.messagesSub": "Nove poruke u razgovorima između dvije osobe",
  "notify.groups": "Grupe",
  "notify.groupsSub": "Nove poruke u grupama i obavijestima",
  "notify.calls": "Pozivi",
  "notify.callsSub": "Dolazni glasovni i video pozivi",
  "clockOff": "Sat vašeg uređaja pokazuje {minutes} minuta krivo, pa vrijeme na porukama koje šaljete može biti netočno. Uključite automatski datum i vrijeme u postavkama uređaja.",
  "appLock.title": "Zaključavanje aplikacije",
  "appLock.note": "Traži PIN za otvaranje aplikacije Parley na ovom uređaju. Ovo nije zaključavanje vašeg telefona. Čuva se samo na ovom uređaju i zaključava zaslon; razgovori ostaju kakvi jesu.",
  "appLock.onSub": "Uključeno. Parley traži svoj PIN nakon što ste neko vrijeme odsutni",
  "appLock.offSub": "Isključeno. Parley se otvara bez PIN-a",
  "appLock.setTitle": "Uključi zaključavanje aplikacije",
  "appLock.turnOn": "Uključi",
  "appLock.on": "Zaključavanje aplikacije je uključeno",
  "appLock.off": "Zaključavanje aplikacije je isključeno",
  "appLock.change": "Promijeni PIN",
  "appLock.changeSub": "Odaberite novi PIN za zaključavanje aplikacije",
  "appLock.changed": "PIN za zaključavanje aplikacije je promijenjen",
  "appLock.turnOff": "Isključi zaključavanje aplikacije",
  "appLock.offHint": "Upišite PIN za zaključavanje aplikacije da biste ga isključili",
  "appLock.after": "Zaključaj nakon",
  "appLock.now": "Odmah",
  "appLock.oneMinute": "1 minuta odsutnosti",
  "appLock.fiveMinutes": "5 minuta odsutnosti",
  "appLock.newPin": "Novi PIN",
  "appLock.newPinHint": "4 do 6 znamenki",
  "appLock.again": "Upišite ponovno",
  "appLock.currentPin": "Trenutni PIN",
  "appLock.currentPinHint": "PIN koji sada koristite",
  "appLock.enter": "Upišite svoj PIN",
  "appLock.lockedHint": "4 do 6 znamenki",
  "appLock.lockedTitle": "Parley je zaključan",
  "appLock.lockedSub": "Upišite PIN za zaključavanje aplikacije da biste je otvorili",
  "appLock.unlock": "Otključaj",
  "appLock.biometric": "Otključaj otiskom prsta ili licem",
  "appLock.useBiometric": "Koristi otisak prsta ili lice",
  "appLock.biometricReason": "Otključaj Parley",
  "import.media.clear": "Obriši medije",
  "import.media.clearTitle": "Izbrisati medije sa svih tvojih uređaja?",
  "import.media.clearText": "Fotografije, videozapisi i datoteke u ovom razgovoru bit će uklonjeni sa svih tvojih uređaja. Poruke ostaju.",
  "import.media.clearConfirm": "Obriši medije",
  "import.media.cleared": "Mediji izbrisani",
  "chats.callLog": "Povijest poziva",
  "chats.fullQuality": "Šalji fotografije punom kvalitetom",
  "chats.fullQualitySub": "Fotografije zadržavaju veličinu i detalje",
  "chats.callLogOff": "Povijest poziva čuva se dok se ne izbriše",
  "chats.callLogOn": "Zapisi poziva brišu se nakon {length}",
  "chats.callLogNote": "Stariji pozivi brišu se automatski.",
  "notify.reactions": "Reakcije",
  "notify.reactionsSub": "Kada netko reagira na vašu poruku",
  "notify.previews": "Prikaži pretpreglede",
  "notify.previewsSub": "Prikaži tekst novih poruka u obavijesti",
  "notify.sounds": "Zvukovi",
  "notify.soundsSub": "Zvuk uz svaku obavijest",
  "notify.permGranted": "Uključeno dok je Parley otvoren u drugoj kartici",
  "notify.permUnsupported": "Nije podržano u ovom pregledniku",
  "notify.permDefault": "Dopustite obavijesti da se prikazuju kad ste drugdje",
  "notify.desktop": "Obavijesti na računalu",
  "notify.allow": "Dopusti",
  "notify.on": "Uključeno",
  "notify.off": "Isključeno",
  "notify.closed": "Obavijesti kad je Parley zatvoren",
  "notify.sendFor": "Šalji mi obavijesti za",
  "notify.tone": "Ton poruke",
  "notify.play": "Pusti {tone}",
  "notify.toneOn": "Svira kad stigne poruka dok je Parley otvoren, osim ako je taj razgovor na zaslonu ili utišan.",
  "notify.toneOff": "Zvukovi su isključeni, pa poruke stižu tiho. Uključite Zvukove iznad da biste čuli ovaj ton.",
  "notify.footer": "Obavijesti na računalu prikazuju se dok je Parley otvoren u pozadinskoj kartici. Obavijesti kad je Parley zatvoren postavljaju se po pregledniku. Na iPhoneu i iPadu prvo dodajte Parley na početni zaslon, zatim ih tamo uključite.",
  "tone.glass": "Staklo",
  "tone.glassHint": "Dva svijetla dodira",
  "tone.pop": "Pop", // en
  "tone.popHint": "Brzi uzlazni zvuk",
  "tone.chime": "Zvono",
  "tone.chimeHint": "Tri uzlazne note",
  "tone.drop": "Kap",
  "tone.dropHint": "Pad vodene kapi",
  "tone.silent": "Tiho",
  "tone.silentHint": "Bez zvuka",
  "storage.saved": "Spremljeno za vaš račun",
  "storage.chats": "Razgovori",
  "storage.texts": "Tekstualne poruke",
  "storage.media": "Fotografije, glasovne poruke i naljepnice",
  "storage.documents": "Dokumenti",
  "storage.none": "Nema",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "Statusi",
  "storage.statusesValue": "{mine} vaših · {others} od drugih",
  "storage.calls": "Stavke dnevnika poziva",
  "storage.note": "Razgovori su na poslužitelju Parleyja pa ih prikazuje svaki uređaj na koji se prijavite.",
  "storage.sent": "Poslano",
  "storage.received": "Primljeno",
  "storage.mediaSent": "Poslane fotografije, videozapisi, glasovne poruke i datoteke",
  "storage.mediaReceived": "Primljene fotografije, videozapisi, glasovne poruke i datoteke",
  "storage.lessData": "Koristi manje podataka za pozive",
  "storage.lessDataOn": "Niža kvaliteta, manje podataka",
  "storage.lessDataOff": "Puna kvaliteta",
  "storage.lessDataNote": "Smanjuje kvalitetu poziva kako bi pozivi trošili manje mobilnih podataka.",
  "storage.usage": "Korištenje mreže",
  "storage.usageNote": "Broji se od {date}. Pozivi nisu uključeni.",
  "storage.resetUsage": "Resetiraj statistiku",
  "storage.power": "Štednja energije",
  "storage.powerOff": "Isključeno",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Automatski",
  "storage.powerNote": "Zaustavlja većinu pokreta i slika kako bi Parley trošio manje baterije.",
  "storage.powerAutoNote": "Uključuje se samo kad je baterija ispod {percent} i ne puni se.",
  "storage.powerAutoNow": "Sada je uključeno: baterija je na {percent}.",
  "storage.powerAutoUnknown": "Ovaj preglednik ne javlja koliko je baterija napunjena pa Automatski ovdje ostaje isključen.",
  "a11y.motion": "Animacije i kontrast",
  "a11y.reduceMotion": "Smanji animacije",
  "a11y.reduceMotionSub": "Isključi većinu animacija",
  "a11y.highContrast": "Visoki kontrast",
  "a11y.highContrastSub": "Jači obrubi i tekst",
  "a11y.textSize": "Veličina teksta",
  "a11y.sizeDefault": "Zadano",
  "a11y.sizeLarger": "Veće",
  "a11y.sizeLargest": "Najveće",
  "a11y.textNote": "Tekst se povećava u cijeloj aplikaciji.",
  "help.setupSub": "Vaše ime i fotografija, razgovori za uvoz i obavijesti",
  "help.shortcutsSub": "Pretraga, novi razgovor, arhiva, slanje",
  "help.questions": "Česta pitanja",
  "help.q1": "Kako pronaći nekoga?",
  "help.a1": "Dodirnite gumb za pisanje u Razgovorima i pretražite po imenu, korisničkom imenu ili telefonskom broju. Netko se prikazuje samo ako ima Parley račun.",
  "help.q2": "Kako započeti grupu?",
  "help.a2": "Dodirnite gumb za pisanje, odaberite Nova grupa, odaberite osobe, zatim joj dajte naziv.",
  "help.q3": "Što su zajednice?",
  "help.a3": "Zajednica sadrži kanal obavijesti u kojem objavljuju samo njezini administratori, i sve grupe koje su pokrenuli njezini članovi. Pridružite se u odjeljku Zajednice.",
  "help.q4": "Kako rade zakazani pozivi?",
  "help.a4": "Otvorite Pozive i dodirnite Zakaži ili dodirnite Zakaži u nečijim podacima. Odaberite s kim, dan i vrijeme. Parley vas podsjeća pet minuta prije, a poziv počinje s njegove kartice pod Predstojeći.",
  "help.q5": "Kako rade grupni pozivi?",
  "help.a5": "Dodirnite gumb za poziv u grupi. Glasovni ili video poziv zvoni svima u grupi koji su slobodni; glasovni chat ne zvoni nikome, a drugi se pridružuju kad žele. Svatko u grupi može se pridružiti pozivu u tijeku putem natpisa na vrhu razgovora. Do 64 osoba.",
  "help.q6": "Kako sakriti razgovor?",
  "help.a6": "Otvorite njegov zaslon s informacijama i uključite Zaključavanje razgovora. Prebacuje se u Zaključane razgovore na vrhu Razgovora, koji se otvaraju vašim PIN-om.",
  "help.version": "Parley {version}", // en
  "home.pick": "Odaberite odjeljak da biste vidjeli i promijenili njegove postavke.",
  "chats.theme": "Tema razgovora",
  "wallpaper.plain": "Jednobojna",
  "wallpaper.photo": "Vaša fotografija",
  "wallpaper.upload": "Prenesi fotografiju",
  "wallpaper.change": "Promijeni fotografiju",
  "wallpaper.uploading": "Prijenos fotografije…",
  "wallpaper.photoSet": "Fotografija je postavljena kao tema razgovora",
  "wallpaper.photoRemoved": "Fotografija je uklonjena",
  "wallpaper.remove": "Ukloni fotografiju",
  "privacy.seen": "Što drugi vide",
  "privacy.seenNote": "Moji kontakti su osobe s kojima ste razgovarali ili ih zvali.",
  "privacy.everyoneSub": "Bilo tko na Parleyju",
  "privacy.contactsSub": "Osobe s kojima ste razgovarali ili telefonirali",
  "privacy.hiddenSub": "Skriveno od svih",
  "privacy.noAddSub": "Nitko vas ne može dodati",
  "privacy.photoNote": "Osobe koje ne mogu vidjeti vašu fotografiju vide vaše inicijale.",
  "privacy.blockedTitle": "Blokirani",
  "privacy.blockedNote": "Blokirane osobe ne mogu vam slati poruke, zvati vas niti vidjeti vaš profil.",
  "privacy.howToBlock": "Za blokiranje nekoga otvorite podatke o njegovom razgovoru.",
  "privacy.unblock": "Deblokiraj",
  "privacy.unblockName": "Deblokiraj {name}",
  "notify.style": "Stil obavijesti",
  "home.invite": "Pozovi prijatelja",
  "home.inviteSub": "Pošalji nekome poveznicu na Parley",
  "home.inviteText": "Pridruži mi se na Parleyju",
  "help.feedbackSub": "Reci timu što radi, a što ne",
  "help.privacy": "Politika privatnosti",
  "help.privacySub": "Kako Parley postupa s vašim podacima",
  "section.manageStorage": "Upravljanje pohranom",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "Kad je isključeno, fotografije se prije slanja smanjuju.",
  "storage.device": "Na ovom uređaju",
  "storage.manage": "Upravljanje pohranom",
  "storage.manageSub": "{size} medija na ovom uređaju",
  "storage.manageSubNone": "Na ovom uređaju još nema spremljenih medija",
  "storage.network": "Mreža",
  "autoDownload.title": "Automatsko preuzimanje medija",
  "autoDownload.mobile": "Pri korištenju mobilnih podataka",
  "autoDownload.wifi": "Pri povezivanju na Wi-Fi",
  "autoDownload.none": "Nema medija",
  "autoDownload.all": "Svi mediji",
  "autoDownload.photos": "Fotografije",
  "autoDownload.audio": "Zvuk",
  "autoDownload.videos": "Videozapisi",
  "autoDownload.documents": "Dokumenti",
  "autoDownload.audioSub": "Glasovne poruke i audio datoteke",
  "autoDownload.documentsSub": "Spremaju se na ovom uređaju pa se otvaraju odmah",
  "autoDownload.note": "Vaši vlastiti mediji uvijek se prikazuju. Računala se uvijek računaju kao Wi-Fi.",
  "autoDownload.sheetNote": "Označeno se samo preuzima na ovoj mreži. Ostalo čeka dodir.",
  "quality.title": "Kvaliteta slanja medija",
  "quality.row": "Fotografije i videozapisi",
  "quality.standard": "Standardna kvaliteta",
  "quality.standardSub": "Manje i brže za slanje, najbolje za mobilne podatke",
  "quality.hd": "HD kvaliteta",
  "quality.hdSub": "Oštrije i otprilike četiri puta veće",
  "quality.note": "Svaka fotografija i videozapis i dalje može ići drugačije: dodirnite HD prije slanja.",
  "manage.onDevice": "Mediji na ovom uređaju",
  "manage.legendMedia": "Mediji",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Pohrana koju preglednik daje Parleyju: {media} medija, {other} ostalih podataka, {free} slobodno",
  "manage.honest": "Brisanjem ovdje oslobađa se prostor samo na ovom uređaju. Datoteke se ponovo preuzimaju kad ih otvorite.",
  "manage.review": "Pregledaj i izbriši stavke",
  "manage.large": "Veće od 5 MB",
  "manage.chats": "Razgovori",
  "manage.statuses": "Ažuriranja statusa",
  "manage.other": "Other media",
  "manage.otherSub": "Iz razgovora koje ovaj preglednik nedavno nije otvarao",
  "manage.count_one": "{count} datoteka · {size}",
  "manage.count_other": "{count} datoteka · {size}",
  "manage.count_few": "{count} datoteke · {size}",
  "manage.files_one": "{count} datoteka",
  "manage.files_other": "{count} datoteka",
  "manage.files_few": "{count} datoteke",
  "manage.emptyTitle": "Ovdje još ništa nije spremljeno",
  "manage.emptyText": "Mediji koje otvorite spremaju se na ovom uređaju pa se nikad ne preuzimaju dvaput.",
  "manage.sort": "Poredaj",
  "manage.largest": "Najveći",
  "manage.newest": "Najnoviji",
  "manage.selectAll": "Odaberi sve",
  "manage.selectNone": "Poništi odabir",
  "manage.selected_one": "Odabrano: {count} · {size}",
  "manage.selected_other": "Odabrano: {count} · {size}",
  "manage.selected_few": "Odabrano: {count} · {size}",
  "manage.delete": "Izbriši s ovog uređaja",
  "manage.deleteTitle_one": "Izbrisati {count} datoteku s ovog uređaja?",
  "manage.deleteTitle_other": "Izbrisati {count} datoteka s ovog uređaja?",
  "manage.deleteTitle_few": "Izbrisati {count} datoteke s ovog uređaja?",
  "manage.deleteBody": "Ostaju u razgovoru. Ponovo se preuzimaju s poslužitelja Parleyja kad ih otvorite.",
  "manage.freeUp": "Oslobodi prostor",
  "manage.freeUpTitle": "Osloboditi {size}?",
  "manage.freeUpBody": "Poruke ostaju. Fotografije, videozapisi, glasovne poruke i dokumenti iz ovog razgovora napuštaju ovaj uređaj i ponovo se preuzimaju kad ih otvorite.",
  "manage.freed": "Oslobođeno: {size}",
  "manage.pick": "Odaberi: {name}",
  "manage.chatEmpty": "Ništa iz ovog razgovora nije na ovom uređaju",
  "manage.back": "Natrag na Upravljanje pohranom",
  "manage.file": "Datoteka",
  "section.payments": "Plaćanja",
  "home.paymentsSub": "Vaš UPI ID za zahtjeve za plaćanje",
  "payments.yourId": "Vaš UPI ID",
  "payments.idLabel": "UPI ID", // en
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "Unesite UPI ID poput name@bank.",
  "payments.nameLabel": "Ime koje vide platitelji",
  "payments.sealedNote": "Šifrirano samo za vaše uređaje. Drugi ga vide samo na karticama plaćanja koje im pošaljete.",
  "payments.saved": "UPI ID spremljen",
  "payments.cantSave": "Ovaj uređaj ga još ne može spremiti. Otvorite Parley na jednom od svojih drugih uređaja pa pokušajte ponovo.",
  "payments.emptyTitle": "Dodajte svoj UPI ID",
  "payments.emptyBody": "Da vas ljudi mogu platiti iz zahtjeva za plaćanje, u vlastitoj UPI aplikaciji. Šifriran je za vaše uređaje; drugi ga vide samo na karticama koje im pošaljete.",
  "payments.add": "Dodaj UPI ID",
  "payments.change": "Promijeni UPI ID",
  "payments.shownAs": "Prikazuje se kao {name}",
  "payments.idNote": "Zahtjevi za plaćanje koje šaljete nose ovaj UPI ID, šifriran u kartici.",
  "payments.showQr": "Prikaži moj UPI QR",
  "payments.showQrSub": "Kod koji svatko može skenirati da vas plati",
  "payments.qrLabel": "UPI QR kod za plaćanje osobi {name}",
  "payments.qrScan": "Skenirajte bilo kojom UPI aplikacijom za plaćanje",
  "payments.remove": "Ukloni UPI ID",
  "payments.removeTitle": "Ukloniti vaš UPI ID?",
  "payments.removeBody": "Uklanja se sa svih vaših uređaja. Kartice koje ste već poslali zadržavaju UPI ID koji nose.",
  "payments.lockedTitle": "Spremljeno na vašim drugim uređajima",
  "payments.lockedSub": "Šifrirano tako da ga mogu čitati samo vaši uređaji",
  "payments.lockedNote": "Prikazat će se ovdje čim mu jedan od vaših drugih uređaja s otvorenim Parleyjem pošalje ključ.",
  "payments.lockedForm": "Vaš spremljeni UPI ID šifriran je za vaše druge uređaje i ovdje se još ne može pročitati. Otvorite Parley na jednom od njih ili ga upišite ovdje.",
  "payments.howTitle": "Kako funkcioniraju plaćanja",
  "payments.how1": "Priloži → Plaćanje u razgovoru traži od nekoga da vas plati, dijeli račun u grupi ili plaća nekome. Plati putem UPI-ja otvara platiteljevu UPI aplikaciju s upisanim iznosom; na računalu prikazuje UPI QR kod za skeniranje.",
  "payments.how2": "Parley ne premješta novac i ne može vidjeti plaćanja. „Platio/la sam“ i „Primljeno“ ono su što ljudi dodirnu na kartici, pa provjerite svoju UPI aplikaciju ili banku da biste bili sigurni.",
  "payments.how3": "Kartice su šifrirane od kraja do kraja: poslužitelj nikada ne vidi iznos, napomenu niti ičiji UPI ID.",
  "import.auto": "Svaki razgovor iz datoteke uvozi se odjednom. Parley u svakom pronalazi vaše ime.",
  "import.source.whatsapp": "Odaberite .zip ili .txt koji ste izvezli",
  "import.source.telegram": "Odaberite result.json koji ste izvezli",
  "chatBackup.downloaded": "Preuzeto",
  "chats.callLogKeep": "Čuvaj dok ne izbrišem",
  "chats.callLogKeepSub": "Pozivi ostaju dok ih ne izbrišete.",
  "chats.callLogDay": "1 dan",
  "chats.callLogDaySub": "Pozivi se brišu nakon jednog dana.",
  "chats.callLogWeek": "1 tjedan",
  "chats.callLogWeekSub": "Pozivi se brišu nakon tjedan dana.",
  "chats.callLogQuarter": "3 mjeseca",
  "chats.callLogQuarterSub": "Pozivi se brišu nakon tri mjeseca.",
  "data.downloadAction": "Preuzmi",
  "data.started": "Preuzimanje je započelo",
  "data.preparing": "Priprema vašeg preuzimanja",
  "notify.status": "Status", // en
  "notify.statusSub": "Obavijesti kad vas netko spomene u ažuriranju statusa",
  "notify.outgoingSound": "Zvuk za odlazne poruke",
  "notify.outgoingSoundSub": "Reproducira ton razgovora kad pošaljete poruku",
  "security.title": "Sigurnost",
  "security.notify": "Sigurnosne obavijesti",
  "appearance.themeAuto": "Automatski",
  "appearance.themeNote": "Automatski prati svijetlu ili tamnu postavku telefona.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "Primite obavijest na svojim drugim uređajima kad se vaš račun prijavi negdje novo.",
  "security.alertTitle": "Nova prijava na vaš račun",
  "security.alertBody": "{device}. Ako to niste bili vi, odjavite ga u Postavke → Povezani uređaji.",
  "strict.group": "Strogi način",
  "strict.title": "Strogi način",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "Za svakoga tko bi mogao biti meta napada: novinare, aktiviste, javne osobe ili nekoga tko je izložen uznemiravanju.",
  "strict.onNote": "Postavke koje je promijenio ostaju zadržane dok je uključen. Isključivanjem se vraćaju kakve su bile.",
  "strict.held": "Ovo postavlja strogi način. Isključite ga da biste to promijenili.",
  "strict.heldShort": "Isključeno dok je strogi način uključen",
  "strict.askTitle": "Uključiti strogi način?",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "Sigurnosne obavijesti ostaju uključene",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "Uključi",
  "strict.turnedOn": "Strogi način je uključen",
  "strict.turnedOff": "Strogi način je isključen. Vaše postavke vraćene su kakve su bile.",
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
