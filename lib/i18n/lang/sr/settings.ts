import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const sr: Translation<typeof en> = {
  "import.contacts.title": "Контакти из датотеке",
  "import.contacts.text": "Користите датотеку контаката (.vcf) са телефона, iCloud или Google Contacts.",
  "import.contacts.choose": "Изаберите датотеку контаката",
  "import.contacts.count_one": "{count} контакт са бројем",
  "import.contacts.count_other": "{count} контаката са бројем",
  "import.contacts.count_few": "{count} контакта са бројем",
  "import.contacts.find": "Пронађи на Parley",
  "import.contacts.error": "Ова датотека нема контаката са бројем.",
  "import.row.title": "Uvezi ćaskanja",
  "import.row.sub": "Uvezi ćaskanja iz WhatsApp-a ili Telegrama",
  "import.title": "Uvezena ćaskanja",
  "import.empty.title": "Nema uvezenih ćaskanja",
  "import.empty.text": "Ćaskanja koja uvozite su šifrovana od kraja do kraja. Prikazuju se na svim vašim uređajima, a Parley ih ne može čitati.",
  "import.count_one": "{count} poruka",
  "import.count_other": "{count} poruka",
  "import.count_few": "{count} poruke",
  "import.files_one": "{count} datoteka",
  "import.files_other": "{count} datoteka",
  "import.files_few": "{count} datoteke",
  "import.choose": "Izaberi datoteku",
  "import.another": "Izaberi drugu datoteku",
  "import.reading": "Čitanje datoteke…",
  "import.review.title": "Izaberi šta da uvezeš",
  "import.review.text": "Označi ćaskanja za uvoz. Zatim izaberi svoje ime u svakom od njih.",
  "import.review.me": "Koje je tvoje ime?",
  "import.review.notSure": "Nisam siguran",
  "import.review.import_one": "Uvezi {count} ćaskanje",
  "import.review.import_other": "Uvezi {count} ćaskanja",
  "import.review.import_few": "Uvezi {count} ćaskanja",
  "import.review.none": "Izaberi ćaskanje",
  "import.saving": "Uvoz… {done} od {total}",
  "import.done.title": "Ćaskanja su uvezena",
  "import.done.text": "Sada su ovde i stižu na vaše druge uređaje dok se sinhronizuju.",
  "import.missing_one": "{count} datoteka nije bila u izvozu, pa se ne može prikazati.",
  "import.missing_other": "{count} datoteka nije bilo u izvozu, pa se ne mogu prikazati.",
  "import.missing_few": "{count} datoteke nisu bile u izvozu, pa se ne mogu prikazati.",
  "import.error.notExport": "Ovo nije izvoz iz WhatsApp-a ili Telegrama.",
  "import.error.read": "Parley nije mogao da pročita tu datoteku.",
  "import.viewer.note": "Šifrovano od kraja do kraja. Parley ne može da čita ova ćaskanja, a prikazuju se na svim vašim uređajima.",
  "import.syncing": "Šalje se na vaše druge uređaje…",
  "import.media.missing": "Nije u izvozu",
  "import.media.open": "Otvori",
  "import.remove": "Ukloni ćaskanje",
  "import.remove.title": "Ukloniti ovo ćaskanje?",
  "import.remove.text": "Uklanja se sa ovog uređaja i sa vaših drugih uređaja. Vaš fajl izvoza ostaje nepromenjen.",
  "import.remove.confirm": "Ukloni",
  "import.how.title": "Kako izvesti",
  "import.how.whatsapp": "U aplikaciji WhatsApp otvori ćaskanje i izaberi „Izvezi ćaskanje“. Izaberi „Uključi medije“ da uvezeš fotografije i glasovne poruke, pa sačuvaj datoteku.",
  "import.how.telegram": "U aplikaciji Telegram Desktop izaberi Izvezi istoriju ćaskanja i izaberi JSON. Zatim ovde izaberi tu datoteku.",
  "privacy.messagesQuestion": "Ko vam može slati poruke",
  "privacy.messagesNote": "Osoba koja ne može da vam šalje poruke dobija obaveštenje kada pokuša da započne razgovor.",
  "privacy.noMessagesSub": "Niko ne može da započne razgovor sa vama",
  "backup.sub": "Čuvajte poruke u datoteci koju otvara samo vaša lozinka",
  "backup.saveTitle": "Sačuvaj rezervnu kopiju",
  "backup.saveBody": "Parley upisuje poruke koje je ovaj pregledač pročitao u jednu datoteku i šifruje je vašom lozinkom. Parley ne čuva datoteku. Ako izgubite lozinku, rezervna kopija se ne može otvoriti.",
  "backup.passphrase": "Lozinka",
  "backup.again": "Ukucajte ponovo",
  "backup.save": "Sačuvaj rezervnu kopiju",
  "backup.saving": "Pravi se rezervna kopija…",
  "backup.saved_one": "Sačuvana je rezervna kopija od {count} poruke.",
  "backup.saved_other": "Sačuvana je rezervna kopija od {count} poruka.",
  "backup.saved_few": "Sačuvana je rezervna kopija od {count} poruke.",
  "backup.restoreTitle": "Vrati rezervnu kopiju",
  "backup.restoreBody": "Izaberite datoteku rezervne kopije i unesite njenu lozinku. Poruke se vraćaju na ovaj pregledač, a stranica se ponovo učitava.",
  "backup.file": "Datoteka rezervne kopije",
  "backup.restore": "Vrati",
  "backup.restoring": "Vraćanje…",
  "backup.restored_one": "Vraćena je {count} poruka. Učitava se ponovo…",
  "backup.restored_other": "Vraćeno je {count} poruka. Učitava se ponovo…",
  "backup.restored_few": "Vraćene su {count} poruke. Učitava se ponovo…",
  "section.chatBackup": "Rezervna kopija razgovora",
  "chatBackup.row": "Rezervna kopija razgovora",
  "chatBackup.rowOff": "Isključeno",
  "chatBackup.rowLast": "Poslednja kopija: {when}",
  "chatBackup.rowNone": "Uključeno, prva kopija još nije završena",
  "chatBackup.offTitle": "Napravite rezervnu kopiju razgovora",
  "chatBackup.offBody": "Povratite svoje poruke ako izgubite ili promenite telefon, bez potrebe za drugim uređajem. Rezervnu kopiju može da otvori samo vaš ključ za oporavak ili pristupni ključ. Parley ne može.",
  "chatBackup.turnOn": "Uključi rezervnu kopiju",
  "chatBackup.onTitle": "Vaši razgovori su u rezervnoj kopiji",
  "chatBackup.noneYetTitle": "Rezervna kopija je uključena",
  "chatBackup.noneYet": "Prva kopija još nije završena.",
  "chatBackup.lastBackup": "Poslednja kopija",
  "chatBackup.size": "Veličina",
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Napravljena na ovom uređaju",
  "chatBackup.madeOn": "Napravljena na uređaju {device}",
  "chatBackup.otherDevice": "Vaše kopije pravi {device}. Napravite kopiju sada da ih umesto toga pravi ovaj uređaj.",
  "chatBackup.deviceGone": "Uređaj koji je pravio vaše kopije je odjavljen. Napravite kopiju sada da biste nastavili sa ovog uređaja.",
  "chatBackup.olderOnServer": "Server Parleya navodi stariju kopiju od poslednje koju je napravio ovaj uređaj, pa je nova sada na redu.",
  "chatBackup.backUpNow": "Napravi kopiju sada",
  "chatBackup.preparing": "Šifrovanje poruka…",
  "chatBackup.backingUp": "Pravljenje kopije… {percent}",
  "chatBackup.sent": "Poslato: {size}, šifrovano od kraja do kraja",
  "chatBackup.finishing": "Završavanje…",
  "chatBackup.doneToast": "Vaši razgovori su sačuvani u rezervnoj kopiji.",
  "chatBackup.settings": "Pravljenje kopije",
  "chatBackup.frequency": "Automatsko pravljenje kopije",
  "chatBackup.daily": "Dnevno",
  "chatBackup.dailySub": "Jednom dnevno, dok je Parley otvoren",
  "chatBackup.weekly": "Nedeljno",
  "chatBackup.weeklySub": "Jednom nedeljno, dok je Parley otvoren",
  "chatBackup.monthly": "Mesečno",
  "chatBackup.monthlySub": "Jednom mesečno, dok je Parley otvoren",
  "chatBackup.off": "Isključeno",
  "chatBackup.offSub": "Samo kada dodirnete Napravi kopiju sada",
  "chatBackup.videos": "Uključi video snimke",
  "chatBackup.videosOn": "Video snimci se puštaju na novom telefonu",
  "chatBackup.videosOff": "Video snimci ostaju zaključani na novom telefonu",
  "chatBackup.wifi": "Kopija samo preko Wi-Fi mreže",
  "chatBackup.wifiOn": "Automatske kopije čekaju Wi-Fi",
  "chatBackup.wifiOff": "Automatske kopije koriste i mobilne podatke",
  "chatBackup.settingsNote": "Kopija sadrži tekst vaših poruka i ključeve za vaše fotografije, video snimke i dokumente. Same datoteke ostaju na serveru Parleya, šifrovane, pa kopija ostaje mala.",
  "chatBackup.protection": "Šifrovanje od kraja do kraja",
  "chatBackup.byKey": "Zaštićeno ključem za oporavak",
  "chatBackup.byKeySub": "Otvara je vaš ključ od 64 cifre",
  "chatBackup.byPasskey": "Zaštićeno pristupnim ključem",
  "chatBackup.byPasskeySub": "Otvara je vaš otisak prsta, lice ili zaključavanje ekrana",
  "chatBackup.protectionNote": "Parley ne može da otvori vašu rezervnu kopiju niti da resetuje njen ključ. Bez vašeg ključa ili pristupnog ključa kopija ne može da se vrati.",
  "chatBackup.changeTitle": "Promeni zaštitu",
  "chatBackup.changeKey": "Promeni ključ za oporavak",
  "chatBackup.changeKeySub": "Dobijte novi ključ. Stari prestaje da radi.",
  "chatBackup.usePasskey": "Umesto toga koristi pristupni ključ",
  "chatBackup.usePasskeySub": "Otključajte otiskom prsta, licem ili zaključavanjem ekrana",
  "chatBackup.useKey": "Umesto toga koristi ključ za oporavak",
  "chatBackup.useKeySub": "Ključ od 64 cifre koji radi na svakom telefonu",
  "chatBackup.changeNote": "Vaša kopija se odmah ponovo šifruje. Stara zaštita prestaje da važi čim se to završi.",
  "chatBackup.restoreRow": "Vrati iz rezervne kopije",
  "chatBackup.restoreRowSub": "Vratite poruke iz rezervne kopije na ovaj uređaj",
  "chatBackup.fileGroup": "Datoteka rezervne kopije",
  "chatBackup.fileRow": "Datoteka rezervne kopije",
  "chatBackup.turnOff": "Isključi rezervnu kopiju",
  "chatBackup.turnOffSub": "Briše vašu kopiju sa servera Parleya",
  "chatBackup.turnOffTitle": "Isključiti rezervnu kopiju razgovora?",
  "chatBackup.turnOffBody": "Vaša kopija se sada briše sa servera Parleya. Poruke na vašim uređajima ostaju.",
  "chatBackup.turnOffAction": "Isključi",
  "chatBackup.turnedOff": "Rezervna kopija razgovora je isključena. Vaša kopija je obrisana.",
  "chatBackup.protectTitle": "Zaštitite svoju kopiju",
  "chatBackup.protectBody": "Izaberite šta otvara vašu kopiju. Parley ne može da je otvori niti da je resetuje umesto vas.",
  "chatBackup.passkeyOption": "Pristupni ključ",
  "chatBackup.passkeyOptionSub": "Vaš otisak prsta, lice ili zaključavanje ekrana. Najbolje kada se vaši pristupni ključevi sele sa vama na novi telefon.",
  "chatBackup.passkeyNo": "Ovaj pregledač ne može da zaključa kopiju pristupnim ključem.",
  "chatBackup.keyOption": "Ključ za oporavak od 64 cifre",
  "chatBackup.keyOptionSub": "Zapišite ga ili sačuvajte u menadžeru lozinki. Radi na svakom telefonu.",
  "chatBackup.recommended": "Preporučeno",
  "chatBackup.continue": "Nastavi",
  "chatBackup.keyTitle": "Vaš ključ za oporavak",
  "chatBackup.keyBody": "Zapišite ga ili sačuvajte na sigurnom mestu, podalje od ovog telefona. Biće vam potreban za vraćanje razgovora, a Parley ne može ponovo da ga prikaže.",
  "chatBackup.keyAria": "Ključ za oporavak, 16 grupa od po 4 cifre",
  "chatBackup.copy": "Kopiraj",
  "chatBackup.copied": "Ključ je kopiran. Nalepite ga na sigurno mesto.",
  "chatBackup.download": "Sačuvaj kao datoteku",
  "chatBackup.saved": "Sačuvao/la sam ga",
  "chatBackup.group": "Grupa {n}",
  "chatBackup.groupDigits": "Grupa {n}: {digits}",
  "chatBackup.confirmTitle": "Potvrdite svoj ključ",
  "chatBackup.confirmBody": "Unesite grupe {a} i {b} svog ključa za oporavak da biste potvrdili da ga imate.",
  "chatBackup.confirmWrong": "To se ne poklapa sa vašim ključem. Proverite te dve grupe i pokušajte ponovo.",
  "chatBackup.showAgain": "Prikaži ključ",
  "chatBackup.confirm": "Uključi rezervnu kopiju",
  "chatBackup.confirmChange": "Koristi novi ključ",
  "chatBackup.passkeyWaiting": "Upotrebite pristupni ključ da zaključate kopiju…",
  "chatBackup.passkeyName": "Rezervna kopija razgovora",
  "chatBackup.keyFileTitle": "Parley rezervna kopija razgovora: ključ za oporavak za @{handle}",
  "chatBackup.keyFileNote": "Čuvajte ovo na sigurnom mestu, podalje od telefona. Otvara rezervnu kopiju vaših razgovora, a Parley ne može da ga resetuje.",
  "chatBackup.restoreTitle": "Vratite svoje razgovore",
  "chatBackup.restoreFrom": "Kopija od {when}",
  "chatBackup.restoreSize": "{size}, napravljena na uređaju {device}",
  "chatBackup.restoreBody": "Unesite ključ za oporavak koji ste sačuvali kada ste uključili rezervnu kopiju.",
  "chatBackup.restorePasskeyBody": "Ova kopija je zaključana pristupnim ključem. Upotrebite ga za vraćanje razgovora.",
  "chatBackup.keyLabel": "Ključ za oporavak",
  "chatBackup.keyPlaceholder": "64 cifre",
  "chatBackup.keyCount": "Cifre: {count} od 64",
  "chatBackup.restore": "Vrati",
  "chatBackup.restorePasskey": "Vrati pristupnim ključem",
  "chatBackup.notNow": "Ne sada",
  "chatBackup.checking": "Provera ključa…",
  "chatBackup.downloading": "{got} od {total}",
  "chatBackup.restoring": "Vraćanje… {percent}",
  "chatBackup.restoredTitle": "Razgovori su vraćeni",
  "chatBackup.restored_one": "Iz vaše kopije je vraćena {count} poruka.",
  "chatBackup.restored_other": "Iz vaše kopije vraćeno je {count} poruka.",
  "chatBackup.restored_few": "Iz vaše kopije vraćene su {count} poruke.",
  "chatBackup.restoredNone": "Sve iz vaše kopije već je bilo na ovom uređaju.",
  "chatBackup.restoredNote": "Poruka koja je stigla nakon {when} prikazuje „Čeka se ova poruka“ dok ne dodirnete Zatraži ponovo, pa je telefon pošiljaoca šalje ponovo.",
  "chatBackup.close": "Gotovo",
  "chatBackup.unlockTitle": "Pravljenje kopije sa ovog uređaja",
  "chatBackup.unlockBody": "Jednom unesite ključ za oporavak da bi ovaj uređaj mogao da pravi vaše kopije.",
  "chatBackup.unlockPasskeyBody": "Jednom upotrebite pristupni ključ da bi ovaj uređaj mogao da pravi vaše kopije.",
  "chatBackup.unlock": "Nastavi",
  "chatBackup.unlockPasskey": "Upotrebi pristupni ključ",
  "chatBackup.offerOther": "Ovaj uređaj možete odobriti i na telefonu ili računaru na kome ste prijavljeni.",
  "back": "Nazad na podešavanja",
  "title": "Podešavanja",
  "section.account": "Nalog",
  "section.privacy": "Privatnost",
  "section.devices": "Povezani uređaji",
  "section.chats": "Razgovori",
  "section.notifications": "Obaveštenja",
  "section.appearance": "Appearance preferences",
  "section.accessibility": "Pristupačnost",
  "section.storage": "Vaši podaci",
  "section.help": "Pomoć i o aplikaciji",
  "section.notFound": "Nije pronađeno",
  "section.missing": "Ta stranica podešavanja ne postoji.",
  "appearance.theme": "Tema",
  "appearance.themeLight": "Svetla",
  "appearance.themeDark": "Tamna",
  "appearance.languageHint": "Meniji i oznake se menjaju odmah. Poruke ostaju na jeziku na kom su napisane.",
  "home.aboutEmpty": "Dodajte red o sebi",
  "home.accountSub": "Fotografija, ime, korisničko ime, telefon, lozinka, vaši podaci",
  "home.privacySub": "Poslednje viđenje, fotografija, o meni, grupe, status, potvrde čitanja, blokirane osobe",
  "home.devicesSub": "Gde ste prijavljeni, povežite novi uređaj",
  "home.chatsSub": "Novi razgovori, arhiva, mediji, zaključani razgovori",
  "home.notificationsSub": "Poruke, grupe, pozivi, ton poruka",
  "home.accessibilitySub": "Pokret, veličina teksta, kontrast",
  "home.helpSub": "Pitanja, prečice na tastaturi, šta Parley još ne radi",
  "home.signOut": "Odjavi se",
  "home.signingOut": "Odjavljivanje…",
  "home.signOutTitle": "Odjaviti se sa Parleya?",
  "home.signOutBody": "Ovaj pregledač će zaboraviti vaše razgovore i ključeve. Možete se ponovo prijaviti kad god želite.",
  "home.signOutAction": "Odjavi se",
  "home.signedInAs": "Prijavljeni ste kao {handle}",
  "account.photoUpdated": "Profilna fotografija je izmenjena",
  "account.photoRemoved": "Profilna fotografija je uklonjena",
  "account.name": "Ime",
  "account.about": "O meni",
  "account.saveProfile": "Sačuvaj profil",
  "account.profileSaved": "Profil je sačuvan",
  "account.saving": "Čuvanje…",
  "profile.editName": "Izmeni ime",
  "profile.editAbout": "Izmeni opis",
  "profile.addAbout": "Dodajte red o sebi",
  "profile.hint": "Dodirnite svoje ime, red ili baner da biste ih promenili.",
  "profile.bannerUpdated": "Baner je izmenjen",
  "profile.bannerRemoved": "Baner je uklonjen",
  "qr.open": "QR kod",
  "qr.title": "QR kod",
  "qr.mine": "Moj kod",
  "qr.scan": "Skeniraj kod",
  "qr.contact": "Parley kontakt",
  "qr.codeLabel": "QR kod za slanje poruke osobi {name} na Parleyju",
  "qr.private": "Vaš QR kod je privatan. Svako s kim ga podelite može da ga skenira i pošalje vam poruku, čak i ako vam poruke mogu slati samo kontakti.",
  "qr.copyLink": "Kopiraj vezu",
  "qr.copied": "Veza je kopirana",
  "qr.shareText": "Pošaljite poruku osobi {name} na Parleyju",
  "qr.reset": "Resetuj QR kod",
  "qr.resetTitle": "Resetovati QR kod?",
  "qr.resetBody": "Vaš trenutni QR kod i veza prestaće da rade. Svako ko ih ima trebaće vaš novi kod.",
  "qr.resetAction": "Resetuj",
  "qr.resetDone": "QR kod je resetovan",
  "qr.pointCamera": "Usmerite kameru ka Parley QR kodu",
  "qr.scanHint": "Skenirajte nečiji Parley QR kod da vidite ko je to i pošaljete mu poruku.",
  "qr.fromPhoto": "Skeniraj sa fotografije",
  "qr.scanAgain": "Skeniraj ponovo",
  "qr.reading": "Čitamo fotografiju…",
  "bump.open": "Dodirnite da podelite",
  "bump.title": "Dodirnite da podelite",
  "bump.listenTitle": "Dodirnite telefone jedan o drugi",
  "bump.timeout": "Nijedan telefon nije bio dovoljno blizu",
  "bump.again": "Pokušaj ponovo",
  "bump.noSound": "Ovaj pregledač ne može da deli zvukom",
  "bump.micOff": "Dozvolite pristup mikrofonu da bi Parley radio dodirivanje",
  "bump.save": "Sačuvaj kontakt",
  "bump.notNow": "Ne sada",
  "bump.saved": "Sačuvano u vašim kontaktima",
  "username.title": "Korisničko ime",
  "username.changed": "Vaše korisničko ime je sada {handle}",
  "username.wait": "Nedavno ste promenili korisničko ime. Možete ga ponovo promeniti {date}.",
  "username.invalid": "Koristite 3 do 24 mala slova, brojeve, tačke ili donje crte.",
  "username.rules": "3 do 24 mala slova, brojevi, tačke ili donje crte. Korisničko ime možete promeniti jednom na 14 dana.",
  "username.change": "Promeni korisničko ime",
  "phone.title": "Broj telefona",
  "phone.placeholder": "Nije obavezno, npr. +61 400 000 000",
  "phone.hint": "Ljudi vas mogu pronaći po broju kada pretražuju na Parleyju. Vaš broj se nikada ne prikazuje u rezultatima pretrage.",
  "phone.save": "Sačuvaj broj",
  "phone.saved": "Broj telefona je sačuvan",
  "phone.removed": "Broj telefona je uklonjen",
  "password.title": "Lozinka",
  "password.mismatch": "Nove lozinke se ne podudaraju.",
  "password.changed": "Lozinka je promenjena. Ostali uređaji su odjavljeni.",
  "password.current": "Trenutna lozinka",
  "password.newPlaceholder": "Nova lozinka (najmanje {min} znakova)",
  "password.new": "Nova lozinka",
  "password.againPlaceholder": "Ukucajte novu lozinku ponovo",
  "password.confirm": "Potvrdi novu lozinku",
  "password.changing": "Menjanje…",
  "password.change": "Promeni lozinku",
  "twoStep.title": "Dvostepena verifikacija",
  "passkeys.title": "Pristupni ključevi",
  "passkeys.intro": "Prijavite se otiskom prsta, licem ili zaključavanjem ekrana umesto lozinkom.",
  "passkeys.none": "Još nema pristupnih ključeva.",
  "passkeys.addedOn": "Dodat {date}",
  "passkeys.lastUsed": "Poslednji put korišćen {date}",
  "passkeys.neverUsed": "Još nije korišćen",
  "passkeys.namePlaceholder": "Nazovite ovaj pristupni ključ",
  "passkeys.add": "Dodaj pristupni ključ",
  "passkeys.remove": "Ukloni",
  "passkeys.removeTitle": "Ukloniti ovaj pristupni ključ?",
  "passkeys.removeText": "Više se nećete moći prijaviti pomoću njega.",
  "passkeys.removed": "Pristupni ključ je uklonjen",
  "passkeys.added": "Pristupni ključ je dodat",
  "passkeys.unsupported": "Ovaj pregledač ne može da koristi pristupne ključeve.",
  "passkeys.defaultName": "Pristupni ključ",
  "twoStep.turnedOn": "Dvostepena verifikacija je uključena",
  "twoStep.turnedOff": "Dvostepena verifikacija je isključena",
  "twoStep.checking": "Provera…",
  "twoStep.onText": "Uključeno. Za prijavu je potreban kod iz aplikacije za autentifikaciju.",
  "twoStep.yourPassword": "Vaša lozinka",
  "twoStep.passwordLabel": "Lozinka za isključivanje dvostepene verifikacije",
  "twoStep.turnOff": "Isključi",
  "twoStep.turnOffButton": "Isključi dvostepenu verifikaciju",
  "twoStep.setupText": "Dodajte ovaj ključ u aplikaciju za autentifikaciju, pa unesite šestocifreni kod koji prikazuje.",
  "twoStep.copyKey": "Kopiraj ključ za podešavanje",
  "twoStep.keyCopied": "Ključ za podešavanje je kopiran",
  "twoStep.codePlaceholder": "Šestocifreni kod",
  "twoStep.codeLabel": "Kod iz aplikacije",
  "twoStep.turnOn": "Uključi",
  "twoStep.offText": "Isključeno. Dodajte drugi korak da biste se prijavili sa novog uređaja.",
  "twoStep.setUp": "Podesi",
  "recovery.title": "Kod za oporavak",
  "recovery.created": "Napravljen je novi kod za oporavak. Stari više ne radi.",
  "recovery.text": "Koristite ovaj kod sa korisničkim imenom da biste resetovali zaboravljenu lozinku. Pravljenje novog koda čini da stari prestaje da radi.",
  "recovery.passwordLabel": "Lozinka za pravljenje novog koda za oporavak",
  "recovery.createCode": "Napravi novi kod",
  "recovery.createNew": "Napravi novi kod za oporavak",
  "recovery.sheetTitle": "Vaš novi kod za oporavak",
  "recovery.sheetText": "Zapišite ga i čuvajte na sigurnom mestu. Neće se ponovo prikazati.",
  "recovery.saved": "Sačuvano",
  "data.download": "Preuzmi moje podatke",
  "data.downloadSub": "ZIP datoteka sa vašim razgovorima, pozivima, statusima, podešavanjima i medijima",
  "deleteAccount.row": "Obriši nalog",
  "deleteAccount.rowSub": "Uklanja vaš profil, razgovore koje ste započeli i vaše podatke",
  "deleteAccount.title": "Obrisati vaš nalog?",
  "deleteAccount.body": "Ovo se ne može poništiti. Napuštate svaku grupu, vaše poruke se uklanjaju iz razgovora, a vaši kontakti na vašem mestu vide „Obrisan nalog”.",
  "deleteAccount.name": "Obrisan nalog",
  "deleteAccount.passwordLabel": "Lozinka za brisanje naloga",
  "deleteAccount.keep": "Zadrži nalog",
  "deleteAccount.deleting": "Brisanje…",
  "visibility.everyone": "Svi",
  "visibility.contacts": "Moji kontakti",
  "visibility.nobody": "Niko",
  "privacy.lastSeen": "Poslednje viđenje na mreži",
  "privacy.lastSeenQuestion": "Ko može da vidi kada ste poslednji put bili na mreži",
  "privacy.lastSeenNote": "Ako izaberete Niko, i vama će biti sakriveno kada su drugi poslednji put bili na mreži.",
  "privacy.photo": "Profilna fotografija",
  "privacy.photoQuestion": "Ko može da vidi vašu profilnu fotografiju",
  "privacy.about": "O meni",
  "privacy.aboutQuestion": "Ko može da vidi vaš red o sebi",
  "privacy.groups": "Grupe",
  "privacy.groupsQuestion": "Ko može da vas doda u grupe",
  "privacy.groupsNote": "Ko ne može da vas doda u grupu može umesto toga da vam pošalje link za pridruživanje.",
  "privacy.calls": "Pozivi",
  "privacy.callFiltering": "Pozivi od nepoznatih osoba",
  "privacy.callFilteringNote": "Pozivi vaših kontakata uvek zvone.",
  "privacy.filterNever": "Zvoni kao i obično",
  "privacy.filterNeverSub": "Pozivi od svih koji mogu da vas pozovu zvone kao i obično.",
  "privacy.filterAsk": "Pitaj zašto zovu",
  "privacy.filterAskSub": "Pre nego što zazvoni, kažu ko su i zašto zovu.",
  "privacy.silenceCalls": "Utišaj nepoznate pozivaoce",
  "privacy.silenceCallsSub": "Ne zvone i prikazuju se kao propušteni pozivi.",
  "privacy.protectIp": "Zaštiti IP adresu u pozivima",
  "privacy.protectIpSub": "Pozivi idu preko releja Parleya, pa vaša IP adresa ostaje skrivena.",
  "privacy.cameraEffects": "Dozvoli efekte kamere",
  "privacy.cameraEffectsSub": "Filteri i pozadine u video pozivima.",
  "privacy.messages": "Poruke",
  "privacy.readReceipts": "Potvrde čitanja",
  "privacy.readReceiptsSub": "Plave kvačice kada pročitate poruku",
  "privacy.typing": "Indikator kucanja",
  "privacy.typingSub": "Dozvolite ljudima da vide kada kucate",
  "privacy.blocked": "Blokirani ({count})",
  "privacy.noneBlocked": "Nijedna osoba nije blokirana",
  "privacy.unknownPerson": "Nepoznata osoba",
  "privacy.unblocked": "Odblokirano",
  "devices.title": "Koristite Parley na drugom pregledaču",
  "devices.text": "Prikažite kod ovde, skenirajte ga ili ukucajte tamo, pa ga dozvolite. Na novom pregledaču nije potrebna lozinka.",
  "devices.signedIn": "Prijavljeno",
  "devices.thisDevice": "{device} · ovaj uređaj",
  "devices.activeNow": "Aktivan sada · od {since}",
  "devices.lastActive": "Poslednji put aktivan {when} · od {since}",
  "devices.signOut": "Odjavi {device}",
  "devices.signedOut": "Odjavljeno sa tog uređaja",
  "devices.othersTitle": "Odjaviti ostale uređaje?",
  "devices.othersBody": "Na svim uređajima osim na ovom, moraćete ponovo da se prijavite.",
  "devices.othersAction": "Odjavi ostale",
  "devices.othersDone": "Ostali uređaji su odjavljeni",
  "devices.signOutAll": "Odjavi se sa svih ostalih uređaja",
  "devices.label": "{browser} na {os}",
  "devices.browser": "Pregledač",
  "devices.unknownOs": "Nepoznat uređaj",
  "timer.off": "Isključeno",
  "timer.offSub": "Poruke ostaju dok ih neko ne obriše",
  "timer.24h": "24 sata",
  "timer.24hSub": "Poruke nestaju posle jednog dana",
  "timer.7d": "7 dana",
  "timer.7dSub": "Poruke nestaju posle nedelju dana",
  "timer.90d": "90 dana",
  "timer.90dSub": "Poruke nestaju posle tri meseca",
  "chats.display": "Prikaz",
  "chats.enterSends": "Enter šalje",
  "chats.enterSendsSub": "Na računaru: Enter šalje, Shift+Enter dodaje red",
  "chats.listOpensOn": "Lista razgovora se otvara na",
  "chats.newChats": "Novi razgovori",
  "chats.timer": "Podrazumevano nestajanje poruka",
  "chats.timerOffSub": "Isključeno. Novi razgovori zadržavaju svoje poruke",
  "chats.timerOn": "Novi razgovori počinju sa {length}",
  "chats.timerOff": "Novi razgovori zadržavaju svoje poruke",
  "chats.timerNote": "Svaki razgovor može da promeni sopstveni tajmer na ekranu sa podacima.",
  "chats.archive": "Arhiva",
  "chats.keepArchived": "Zadrži razgovore u arhivi",
  "chats.keepArchivedOn": "Nove poruke ih ne vraćaju iz arhive",
  "chats.keepArchivedOff": "Nove poruke ih vraćaju",
  "chats.showUpdates": "Прикажи ажурирања",
  "chats.showUpdatesOn": "Ажурирања се приказују на листи разговора",
  "chats.showUpdatesOff": "Ажурирања су сакривена са листе разговора",
  "chats.links": "Linkovi",
  "chats.linkPreviews": "Pregledi linkova",
  "chats.linkPreviewsOn": "Kartice za veb linkove u razgovorima",
  "chats.linkPreviewsOff": "Bez kartica, i ništa se ne preuzima za linkove koje šaljete",
  "chats.voiceTranscripts": "Transkripti glasovnih poruka",
  "chats.voiceTranscriptsOn": "Glasovne poruke dobijaju pisanu verziju, poslatu uz njih.",
  "chats.voiceTranscriptsOff": "Glasovne poruke se šalju bez pisane verzije.",
  "chats.voiceTranscriptsNote": "Chrome i Edge šalju zvuk svojoj usluzi za prepoznavanje govora. Drugi pregledači ne šalju nikakav tekst.",
  "chats.linkPreviewsNote": "Server Parleya jednom preuzima svaki link da bi napravio njegovu karticu.",
  "chats.history": "Istorija",
  "chats.clearAll": "Obriši sve razgovore",
  "chats.clearAllSub": "Prazni svaki razgovor. Razgovori ostaju na vašem spisku.",
  "chats.clearAllTitle": "Obrisati sve razgovore?",
  "chats.clearAllBody": "Svaka poruka se uklanja iz vaših razgovora. Grupe i kontakti ostaju.",
  "chats.clearAllAction": "Obriši sve",
  "chats.cleared": "Svi razgovori su obrisani",
  "locked.count_one": "{count} razgovor, otvara se vašim PIN-om",
  "locked.count_other": "{count} razgovora, otvaraju se vašim PIN-om",
  "locked.count_few": "{count} razgovora, otvaraju se vašim PIN-om",
  "locked.none": "Trenutno nijedan nije zaključan",
  "locked.start": "Zaključajte razgovor sa njegovog ekrana sa informacijama da biste počeli",
  "locked.show": "Prikaži na spisku razgovora",
  "locked.showOn": "Red na vrhu Razgovora",
  "locked.showOff": "Otvarate ih samo odavde",
  "locked.showLabel": "Prikaži zaključane razgovore na spisku razgovora",
  "locked.changePin": "Promeni PIN",
  "locked.changePinSub": "PIN koji otvara svaki zaključani razgovor",
  "locked.turnOff": "Isključi zaključavanje razgovora",
  "locked.turnOffSub": "Otključava svaki razgovor i zaboravlja PIN",
  "locked.note": "Zaključavanje razgovora sklanja razgovore sa vaših ekrana, a njihova obaveštenja ne prikazuju imena ni tekst. Zaključani razgovori su šifrovani od kraja do kraja kao i svi ostali; PIN ih samo sakriva na ovom uređaju.",
  "locked.currentPin": "Unesite trenutni PIN",
  "locked.currentPinHint": "PIN koji koristite za otvaranje zaključanih razgovora.",
  "locked.newPin": "Izaberite novi PIN",
  "locked.newPinHint": "4 do 6 cifara.",
  "locked.newPinAgain": "Ukucajte novi PIN ponovo",
  "locked.pinChanged": "PIN je promenjen",
  "locked.turnOffHint": "Svaki zaključani razgovor se vraća u Razgovore, a PIN se zaboravlja.",
  "locked.turnedOff": "Zaključavanje razgovora je isključeno. Zaključani razgovori su vraćeni u Razgovore.",
  "notify.desktopOn": "Upozorenja na računaru su uključena",
  "notify.stayOff": "Upozorenja ostaju isključena",
  "notify.pushOn": "Upozorenja su uključena za ovaj pregledač",
  "notify.pushOff": "Upozorenja su isključena za ovaj pregledač",
  "notify.closedOn": "Uključeno za ovaj pregledač, čak i kada je Parley zatvoren",
  "notify.closedOff": "Primajte poruke i pozive na ovom pregledaču kada je Parley zatvoren",
  "notify.testAlert": "Пошаљи тест обавештење",
  "notify.testAlertSub": "Шаље по једно на сваки од ваших уређаја",
  "notify.testAlertOff": "Прво укључите обавештења изнад",
  "notify.testAlertSend": "Пошаљи",
  "notify.testSent": "Тест обавештење је послато. Требало би да стигне за неколико секунди.",
  "notify.testNone": "Још ниједан уређај није подешен за обавештења.",
  "notify.testBody": "Обавештења раде на овом уређају.",
  "notify.blocked": "Blokirano u podešavanjima sajtova u pregledaču",
  "notify.closedUnsupported": "Ovaj pregledač ne može da prikaže upozorenja kada je Parley zatvoren",
  "notify.messages": "Poruke",
  "notify.messagesSub": "Nove poruke u razgovorima između dve osobe",
  "notify.groups": "Grupe",
  "notify.groupsSub": "Nove poruke u grupama i obaveštenjima",
  "notify.calls": "Pozivi",
  "notify.callsSub": "Dolazni glasovni i video pozivi",
  "clockOff": "Sat vašeg uređaja pokazuje {minutes} minuta pogrešno, pa vreme na porukama koje šaljete može biti netačno. Uključite automatski datum i vreme u podešavanjima uređaja.",
  "appLock.title": "Zaključavanje aplikacije",
  "appLock.note": "Traži PIN za otvaranje aplikacije Parley na ovom uređaju. Ovo nije zaključavanje vašeg telefona. Čuva se samo na ovom uređaju i zaključava ekran; razgovori ostaju kakvi jesu.",
  "appLock.onSub": "Uključeno. Parley traži svoj PIN posle izvesnog vremena odsutnosti",
  "appLock.offSub": "Isključeno. Parley se otvara bez PIN-a",
  "appLock.setTitle": "Uključi zaključavanje aplikacije",
  "appLock.turnOn": "Uključi",
  "appLock.on": "Zaključavanje aplikacije je uključeno",
  "appLock.off": "Zaključavanje aplikacije je isključeno",
  "appLock.change": "Promeni PIN",
  "appLock.changeSub": "Izaberite novi PIN za zaključavanje aplikacije",
  "appLock.changed": "PIN za zaključavanje aplikacije je promenjen",
  "appLock.turnOff": "Isključi zaključavanje aplikacije",
  "appLock.offHint": "Upišite PIN za zaključavanje aplikacije da biste ga isključili",
  "appLock.after": "Zaključaj posle",
  "appLock.now": "Odmah",
  "appLock.oneMinute": "1 minut odsutnosti",
  "appLock.fiveMinutes": "5 minuta odsutnosti",
  "appLock.newPin": "Novi PIN",
  "appLock.newPinHint": "4 do 6 cifara",
  "appLock.again": "Upišite ponovo",
  "appLock.currentPin": "Trenutni PIN",
  "appLock.currentPinHint": "PIN koji sada koristite",
  "appLock.enter": "Upišite svoj PIN",
  "appLock.lockedHint": "4 do 6 cifara",
  "appLock.lockedTitle": "Parley je zaključan",
  "appLock.lockedSub": "Upišite PIN za zaključavanje aplikacije da biste je otvorili",
  "appLock.unlock": "Otključaj",
  "appLock.biometric": "Otključaj otiskom prsta ili licem",
  "appLock.useBiometric": "Koristi otisak prsta ili lice",
  "appLock.biometricReason": "Otključaj Parley",
  "import.media.clear": "Obriši medije",
  "import.media.clearTitle": "Obrisati medije sa svih vaših uređaja?",
  "import.media.clearText": "Fotografije, video-snimci i fajlovi u ovom ćaskanju biće uklonjeni sa svih vaših uređaja. Poruke ostaju.",
  "import.media.clearConfirm": "Obriši medije",
  "import.media.cleared": "Mediji obrisani",
  "chats.callLog": "Istorija poziva",
  "chats.fullQuality": "Šalji fotografije u punom kvalitetu",
  "chats.fullQualitySub": "Fotografije zadržavaju veličinu i detalje",
  "chats.callLogOff": "Istorija poziva čuva se dok se ne obriše",
  "chats.callLogOn": "Zapisi poziva brišu se posle {length}",
  "chats.callLogNote": "Stariji pozivi se brišu automatski.",
  "notify.reactions": "Reakcije",
  "notify.reactionsSub": "Kada neko reaguje na vašu poruku",
  "notify.previews": "Prikaži preglede",
  "notify.previewsSub": "Prikaži tekst novih poruka u obaveštenju",
  "notify.sounds": "Zvuci",
  "notify.soundsSub": "Zvuk uz svako upozorenje",
  "notify.permGranted": "Uključeno dok je Parley otvoren u drugom tabu",
  "notify.permUnsupported": "Nije podržano u ovom pregledaču",
  "notify.permDefault": "Dozvolite da se upozorenja prikazuju kada ste na drugom mestu",
  "notify.desktop": "Upozorenja na računaru",
  "notify.allow": "Dozvoli",
  "notify.on": "Uključeno",
  "notify.off": "Isključeno",
  "notify.closed": "Upozorenja kada je Parley zatvoren",
  "notify.sendFor": "Šaljite mi upozorenja za",
  "notify.tone": "Ton poruka",
  "notify.play": "Pusti {tone}",
  "notify.toneOn": "Svira kada stigne poruka dok je Parley otvoren, osim ako je taj razgovor na ekranu ili je isključen.",
  "notify.toneOff": "Zvuci su isključeni, pa poruke stižu tiho. Uključite Zvuke gore da biste čuli ovaj ton.",
  "notify.footer": "Upozorenja na računaru se prikazuju dok je Parley otvoren u pozadinskom tabu. Upozorenja kada je Parley zatvoren podešavaju se po pregledaču. Na iPhone-u i iPad-u, prvo dodajte Parley na početni ekran, pa ih tek onda uključite tamo.",
  "tone.glass": "Staklo",
  "tone.glassHint": "Dva svetla dodira",
  "tone.pop": "Pop", // en
  "tone.popHint": "Brz zvuk koji raste",
  "tone.chime": "Zvono",
  "tone.chimeHint": "Tri tona koja rastu",
  "tone.drop": "Kap",
  "tone.dropHint": "Padajuća kap vode",
  "tone.silent": "Tiho",
  "tone.silentHint": "Bez zvuka",
  "storage.saved": "Sačuvano za vaš nalog",
  "storage.chats": "Razgovori",
  "storage.texts": "Tekstualne poruke",
  "storage.media": "Fotografije, glasovne poruke i nalepnice",
  "storage.documents": "Dokumenti",
  "storage.none": "Nijedno",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "Statusi",
  "storage.statusesValue": "{mine} vaših · {others} od drugih",
  "storage.calls": "Stavke u dnevniku poziva",
  "storage.note": "Razgovori su na serveru Parleya, pa ih prikazuje svaki uređaj na koji se prijavite.",
  "storage.sent": "Poslato",
  "storage.received": "Primljeno",
  "storage.mediaSent": "Poslate fotografije, video-snimci, glasovne poruke i fajlovi",
  "storage.mediaReceived": "Primljene fotografije, video-snimci, glasovne poruke i fajlovi",
  "storage.lessData": "Koristi manje podataka za pozive",
  "storage.lessDataOn": "Niži kvalitet, manje podataka",
  "storage.lessDataOff": "Puni kvalitet",
  "storage.lessDataNote": "Smanjuje kvalitet poziva da bi pozivi trošili manje mobilnih podataka.",
  "storage.usage": "Korišćenje mreže",
  "storage.usageNote": "Broji se od {date}. Pozivi nisu uključeni.",
  "storage.resetUsage": "Resetuj statistiku",
  "storage.power": "Štednja energije",
  "storage.powerOff": "Isključeno",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Automatski",
  "storage.powerNote": "Zaustavlja većinu pokreta i slika da bi Parley trošio manje baterije.",
  "storage.powerAutoNote": "Uključuje se samo dok je baterija ispod {percent} i ne puni se.",
  "storage.powerAutoNow": "Sada je uključeno: baterija je na {percent}.",
  "storage.powerAutoUnknown": "Ovaj pregledač ne javlja koliko je baterija napunjena, pa Automatski ovde ostaje isključen.",
  "a11y.motion": "Pokret i kontrast",
  "a11y.reduceMotion": "Smanji pokret",
  "a11y.reduceMotionSub": "Isključi većinu animacija",
  "a11y.highContrast": "Visok kontrast",
  "a11y.highContrastSub": "Jače ivice i tekst",
  "a11y.textSize": "Veličina teksta",
  "a11y.sizeDefault": "Podrazumevano",
  "a11y.sizeLarger": "Veće",
  "a11y.sizeLargest": "Najveće",
  "a11y.textNote": "Tekst raste u celoj aplikaciji.",
  "help.setupSub": "Vaše ime i fotografija, razgovori koje prenosite i obaveštenja",
  "help.shortcutsSub": "Pretraga, novi razgovor, arhiva, slanje",
  "help.questions": "Česta pitanja",
  "help.q1": "Kako da nađem nekoga?",
  "help.a1": "Dodirnite dugme za pisanje u Razgovorima i pretražite po imenu, korisničkom imenu ili broju telefona. Neko se pojavljuje samo ako ima Parley nalog.",
  "help.q2": "Kako da napravim grupu?",
  "help.a2": "Dodirnite dugme za pisanje, izaberite Nova grupa, izaberite osobe, pa joj dajte naziv.",
  "help.q3": "Šta su zajednice?",
  "help.a3": "Zajednica sadrži kanal za obaveštenja u kojem objavljuju samo njeni administratori, kao i grupe koje započnu njeni članovi. Pridružite se jednoj u odeljku Zajednice.",
  "help.q4": "Kako rade zakazani pozivi?",
  "help.a4": "Otvorite Pozive i dodirnite Zakaži ili dodirnite Zakaži u nečijim informacijama. Izaberite koga, dan i vreme. Parley vas podseća pet minuta ranije, a poziv počinje sa njegove kartice u odeljku Predstojeći.",
  "help.q5": "Kako rade grupni pozivi?",
  "help.a5": "Dodirnite dugme za poziv u grupi. Glasovni ili video poziv zvoni svima u grupi koji su slobodni; glasovno ćaskanje ne zvoni nikome, a ostali se pridružuju kad žele. Svako u grupi može da se pridruži pozivu koji je u toku preko trake na vrhu razgovora. Do 64 osoba.",
  "help.q6": "Kako da sakrijem razgovor?",
  "help.a6": "Otvorite njegov ekran sa informacijama i uključite Zaključavanje razgovora. Prebacuje se u Zaključane razgovore na vrhu Razgovora, koji se otvaraju vašim PIN-om.",
  "help.version": "Parley {version}", // en
  "home.pick": "Izaberite odeljak da biste videli i menjali njegova podešavanja.",
  "chats.theme": "Tema razgovora",
  "wallpaper.plain": "Obična",
  "wallpaper.photo": "Vaša fotografija",
  "wallpaper.upload": "Otpremi fotografiju",
  "wallpaper.change": "Promeni fotografiju",
  "wallpaper.uploading": "Otpremanje fotografije…",
  "wallpaper.photoSet": "Fotografija je postavljena kao tema razgovora",
  "wallpaper.photoRemoved": "Fotografija je uklonjena",
  "wallpaper.remove": "Ukloni fotografiju",
  "privacy.seen": "Šta drugi vide",
  "privacy.seenNote": "Moji kontakti su osobe sa kojima ste razgovarali ili ih zvali.",
  "privacy.everyoneSub": "Svako na Parleyju",
  "privacy.contactsSub": "Osobe sa kojima ste razgovarali ili koje ste zvali",
  "privacy.hiddenSub": "Sakriveno od svih",
  "privacy.noAddSub": "Niko ne može da vas doda",
  "privacy.photoNote": "Osobe koje ne mogu da vide vašu fotografiju vide vaše inicijale.",
  "privacy.blockedTitle": "Blokirani",
  "privacy.blockedNote": "Blokirane osobe ne mogu da vam šalju poruke, da vas zovu niti da vide vaš profil.",
  "privacy.howToBlock": "Da biste blokirali nekoga, otvorite podatke o njegovom razgovoru.",
  "privacy.unblock": "Odblokiraj",
  "privacy.unblockName": "Odblokiraj {name}",
  "notify.style": "Stil upozorenja",
  "home.invite": "Pozovi prijatelja",
  "home.inviteSub": "Pošalji nekome vezu do Parleya",
  "home.inviteText": "Pridruži mi se na Parleyu",
  "help.feedbackSub": "Reci timu šta radi, a šta ne",
  "help.privacy": "Politika privatnosti",
  "help.privacySub": "Kako Parley postupa sa vašim podacima",
  "section.manageStorage": "Upravljanje prostorom",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "Kada je isključeno, fotografije se pre slanja smanjuju.",
  "storage.device": "Na ovom uređaju",
  "storage.manage": "Upravljanje prostorom",
  "storage.manageSub": "{size} medija na ovom uređaju",
  "storage.manageSubNone": "Na ovom uređaju još nema sačuvanih medija",
  "storage.network": "Mreža",
  "autoDownload.title": "Automatsko preuzimanje medija",
  "autoDownload.mobile": "Pri korišćenju mobilnih podataka",
  "autoDownload.wifi": "Kada ste povezani na Wi-Fi",
  "autoDownload.none": "Nema medija",
  "autoDownload.all": "Svi mediji",
  "autoDownload.photos": "Fotografije",
  "autoDownload.audio": "Zvuk",
  "autoDownload.videos": "Video snimci",
  "autoDownload.documents": "Dokumenti",
  "autoDownload.audioSub": "Glasovne poruke i audio datoteke",
  "autoDownload.documentsSub": "Čuvaju se na ovom uređaju, pa se otvaraju odmah",
  "autoDownload.note": "Vaši sopstveni mediji se uvek prikazuju. Računari se uvek računaju kao Wi-Fi.",
  "autoDownload.sheetNote": "Ono što je označeno preuzima se samo na ovoj mreži. Sve ostalo čeka dodir.",
  "quality.title": "Kvalitet slanja medija",
  "quality.row": "Fotografije i video snimci",
  "quality.standard": "Standardni kvalitet",
  "quality.standardSub": "Manje i brže za slanje, najbolje za mobilne podatke",
  "quality.hd": "HD kvalitet",
  "quality.hdSub": "Oštrije i otprilike četiri puta veće",
  "quality.note": "Svaka fotografija i video snimak i dalje može ići drugačije: dodirnite HD pre slanja.",
  "manage.onDevice": "Mediji na ovom uređaju",
  "manage.legendMedia": "Mediji",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Prostor koji pregledač daje Parleyu: {media} medija, {other} ostalih podataka, {free} slobodno",
  "manage.honest": "Brisanjem ovde oslobađa se prostor samo na ovom uređaju. Datoteke se ponovo preuzimaju kada ih otvorite.",
  "manage.review": "Pregledaj i obriši stavke",
  "manage.large": "Veće od 5 MB",
  "manage.chats": "Razgovori",
  "manage.statuses": "Ažuriranja statusa",
  "manage.other": "Other media",
  "manage.otherSub": "Iz razgovora koje ovaj pregledač nedavno nije otvarao",
  "manage.count_one": "{count} datoteka · {size}",
  "manage.count_other": "{count} datoteka · {size}",
  "manage.count_few": "{count} datoteke · {size}",
  "manage.files_one": "{count} datoteka",
  "manage.files_other": "{count} datoteka",
  "manage.files_few": "{count} datoteke",
  "manage.emptyTitle": "Ovde još ništa nije sačuvano",
  "manage.emptyText": "Mediji koje otvorite čuvaju se na ovom uređaju, pa se nikada ne preuzimaju dvaput.",
  "manage.sort": "Poređaj",
  "manage.largest": "Najveći",
  "manage.newest": "Najnoviji",
  "manage.selectAll": "Izaberi sve",
  "manage.selectNone": "Poništi izbor",
  "manage.selected_one": "Izabrano: {count} · {size}",
  "manage.selected_other": "Izabrano: {count} · {size}",
  "manage.selected_few": "Izabrano: {count} · {size}",
  "manage.delete": "Obriši sa ovog uređaja",
  "manage.deleteTitle_one": "Obrisati {count} datoteku sa ovog uređaja?",
  "manage.deleteTitle_other": "Obrisati {count} datoteka sa ovog uređaja?",
  "manage.deleteTitle_few": "Obrisati {count} datoteke sa ovog uređaja?",
  "manage.deleteBody": "Ostaju u razgovoru. Ponovo se preuzimaju sa servera Parleya kada ih otvorite.",
  "manage.freeUp": "Oslobodi prostor",
  "manage.freeUpTitle": "Osloboditi {size}?",
  "manage.freeUpBody": "Poruke ostaju. Fotografije, video snimci, glasovne poruke i dokumenti iz ovog razgovora napuštaju ovaj uređaj i ponovo se preuzimaju kada ih otvorite.",
  "manage.freed": "Oslobođeno: {size}",
  "manage.pick": "Izaberi: {name}",
  "manage.chatEmpty": "Ništa iz ovog razgovora nije na ovom uređaju",
  "manage.back": "Nazad na Upravljanje prostorom",
  "manage.file": "Datoteka",
  "section.payments": "Plaćanja",
  "home.paymentsSub": "Vaš UPI ID za zahteve za plaćanje",
  "payments.yourId": "Vaš UPI ID",
  "payments.idLabel": "UPI ID", // en
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "Unesite UPI ID poput name@bank.",
  "payments.nameLabel": "Ime koje vide platioci",
  "payments.sealedNote": "Šifrovano samo za vaše uređaje. Drugi ga vide samo na karticama za plaćanje koje im pošaljete.",
  "payments.saved": "UPI ID je sačuvan",
  "payments.cantSave": "Ovaj uređaj ga još ne može sačuvati. Otvorite Parley na jednom od svojih drugih uređaja, pa pokušajte ponovo.",
  "payments.emptyTitle": "Dodajte svoj UPI ID",
  "payments.emptyBody": "Da bi vas ljudi mogli platiti iz zahteva za plaćanje, u sopstvenoj UPI aplikaciji. Šifrovan je za vaše uređaje; drugi ga vide samo na karticama koje im pošaljete.",
  "payments.add": "Dodaj UPI ID",
  "payments.change": "Promeni UPI ID",
  "payments.shownAs": "Prikazuje se kao {name}",
  "payments.idNote": "Zahtevi za plaćanje koje šaljete nose ovaj UPI ID, šifrovan u kartici.",
  "payments.showQr": "Prikaži moj UPI QR",
  "payments.showQrSub": "Kod koji svako može da skenira da bi vas platio",
  "payments.qrLabel": "UPI QR kod za plaćanje osobi {name}",
  "payments.qrScan": "Skenirajte bilo kojom UPI aplikacijom da platite",
  "payments.remove": "Ukloni UPI ID",
  "payments.removeTitle": "Ukloniti vaš UPI ID?",
  "payments.removeBody": "Uklanja se sa svih vaših uređaja. Kartice koje ste već poslali zadržavaju UPI ID koji nose.",
  "payments.lockedTitle": "Sačuvano na vašim drugim uređajima",
  "payments.lockedSub": "Šifrovano tako da ga mogu čitati samo vaši uređaji",
  "payments.lockedNote": "Prikazaće se ovde čim mu jedan od vaših drugih uređaja sa otvorenim Parleyem pošalje ključ.",
  "payments.lockedForm": "Vaš sačuvani UPI ID je šifrovan za vaše druge uređaje i ovde se još ne može pročitati. Otvorite Parley na jednom od njih ili ga unesite ovde.",
  "payments.howTitle": "Kako funkcionišu plaćanja",
  "payments.how1": "Priloži → Plaćanje u razgovoru traži od nekoga da vas plati, deli račun u grupi ili plaća nekome. Plati preko UPI-ja otvara UPI aplikaciju platioca sa unetim iznosom; na računaru prikazuje UPI QR kod za skeniranje.",
  "payments.how2": "Parley ne prenosi novac i ne može da vidi uplate. „Platio/la sam“ i „Primljeno“ su ono što ljudi dodirnu na kartici, pa proverite svoju UPI aplikaciju ili banku da biste bili sigurni.",
  "payments.how3": "Kartice su šifrovane od kraja do kraja: server nikada ne vidi iznos, napomenu niti ičiji UPI ID.",
  "import.auto": "Svako ćaskanje iz datoteke se uvozi odjednom. Parley u svakom pronalazi vaše ime.",
  "import.source.whatsapp": "Izaberite .zip ili .txt koji ste izvezli",
  "import.source.telegram": "Izaberite result.json koji ste izvezli",
  "chatBackup.downloaded": "Preuzeto",
  "chats.callLogKeep": "Čuvaj dok ne obrišem",
  "chats.callLogKeepSub": "Pozivi ostaju dok ih ne obrišete.",
  "chats.callLogDay": "1 dan",
  "chats.callLogDaySub": "Pozivi se brišu nakon jednog dana.",
  "chats.callLogWeek": "1 nedelja",
  "chats.callLogWeekSub": "Pozivi se brišu nakon nedelju dana.",
  "chats.callLogQuarter": "3 meseca",
  "chats.callLogQuarterSub": "Pozivi se brišu nakon tri meseca.",
  "data.downloadAction": "Preuzmi",
  "data.started": "Preuzimanje je počelo",
  "data.preparing": "Pripremanje preuzimanja",
  "notify.status": "Status", // en
  "notify.statusSub": "Obaveštenja kada vas neko pomene u ažuriranju statusa",
  "notify.outgoingSound": "Zvuk za odlazne poruke",
  "notify.outgoingSoundSub": "Pušta ton razgovora kada pošaljete poruku",
  "security.title": "Bezbednost",
  "security.notify": "Bezbednosna obaveštenja",
  "appearance.themeAuto": "Automatski",
  "appearance.themeNote": "Automatski prati svetlu ili tamnu postavku telefona.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "Dobijte obaveštenje na svojim drugim uređajima kada se vaš nalog prijavi na novom mestu.",
  "security.alertTitle": "Nova prijava na vaš nalog",
  "security.alertBody": "{device}. Ako to niste bili vi, odjavite ga u Podešavanja → Povezani uređaji.",
  "strict.group": "Strogi režim",
  "strict.title": "Strogi režim",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "Za svakoga ko bi mogao biti meta napada: novinare, aktiviste, javne ličnosti ili nekoga ko je izložen uznemiravanju.",
  "strict.onNote": "Podešavanja koja je promenio ostaju zadržana dok je uključen. Isključivanjem se vraćaju kakva su bila.",
  "strict.held": "Ovo podešava strogi režim. Isključite ga da biste to promenili.",
  "strict.heldShort": "Isključeno dok je strogi režim uključen",
  "strict.askTitle": "Uključiti strogi režim?",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "Bezbednosna obaveštenja ostaju uključena",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "Uključi",
  "strict.turnedOn": "Strogi režim je uključen",
  "strict.turnedOff": "Strogi režim je isključen. Vaša podešavanja su vraćena kakva su bila.",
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
