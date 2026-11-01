import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const sr: Translation<typeof en> = {
  "appLock.biometric": "Otključaj otiskom prsta ili licem",
  "appLock.useBiometric": "Koristi otisak prsta ili lice",
  "appLock.biometricReason": "Otključaj Parley",
  "import.media.clear": "Obriši medije",
  "import.media.clearTitle": "Obrisati medije sa svih vaših uređaja?",
  "import.media.clearText": "Fotografije, video-snimci i fajlovi u ovom ćaskanju biće uklonjeni sa svih vaših uređaja. Poruke ostaju.",
  "import.media.clearConfirm": "Obriši medije",
  "import.media.cleared": "Mediji obrisani",
  "import.contacts.title": "Контакти из датотеке",
  "import.contacts.text": "Користите датотеку контаката (.vcf) са телефона, iCloud или Google Contacts.",
  "import.contacts.choose": "Изаберите датотеку контаката",
  "import.contacts.count_one": "{count} контакт са бројем",
  "import.contacts.count_few": "{count} контакта са бројем",
  "import.contacts.count_other": "{count} контаката са бројем",
  "import.contacts.find": "Пронађи на Parley",
  "import.contacts.error": "Ова датотека нема контаката са бројем.",
  "import.row.title": "Uvezi ćaskanja",
  "import.row.sub": "Uvezi ćaskanja iz WhatsApp-a ili Telegrama",
  "import.title": "Uvezena ćaskanja",
  "import.empty.title": "Nema uvezenih ćaskanja",
  "import.empty.text": "Ćaskanja koja uvozite su šifrovana od kraja do kraja. Prikazuju se na svim vašim uređajima, a Parley ih ne može čitati.",
  "import.count_one": "{count} poruka",
  "import.count_few": "{count} poruke",
  "import.count_other": "{count} poruka",
  "import.files_one": "{count} datoteka",
  "import.files_few": "{count} datoteke",
  "import.files_other": "{count} datoteka",
  "import.choose": "Izaberi datoteku",
  "import.another": "Izaberi drugu datoteku",
  "import.reading": "Čitanje datoteke…",
  "import.review.title": "Izaberi šta da uvezeš",
  "import.review.text": "Označi ćaskanja za uvoz. Zatim izaberi svoje ime u svakom od njih.",
  "import.review.me": "Koje je tvoje ime?",
  "import.review.notSure": "Nisam siguran",
  "import.review.import_one": "Uvezi {count} ćaskanje",
  "import.review.import_few": "Uvezi {count} ćaskanja",
  "import.review.import_other": "Uvezi {count} ćaskanja",
  "import.review.none": "Izaberi ćaskanje",
  "import.saving": "Uvoz… {done} od {total}",
  "import.done.title": "Ćaskanja su uvezena",
  "import.done.text": "Sada su ovde i stižu na vaše druge uređaje dok se sinhronizuju.",
  "import.missing_one": "{count} datoteka nije bila u izvozu, pa se ne može prikazati.",
  "import.missing_few": "{count} datoteke nisu bile u izvozu, pa se ne mogu prikazati.",
  "import.missing_other": "{count} datoteka nije bilo u izvozu, pa se ne mogu prikazati.",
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
  "chats.showUpdates": "Прикажи ажурирања",
  "chats.showUpdatesOn": "Ажурирања се приказују на листи разговора",
  "chats.showUpdatesOff": "Ажурирања су сакривена са листе разговора",
  "notify.testAlert": "Пошаљи тест обавештење",
  "notify.testAlertSub": "Шаље по једно на сваки од ваших уређаја",
  "notify.testAlertOff": "Прво укључите обавештења изнад",
  "notify.testAlertSend": "Пошаљи",
  "notify.testSent": "Тест обавештење је послато. Требало би да стигне за неколико секунди.",
  "notify.testNone": "Још ниједан уређај није подешен за обавештења.",
  "notify.testBody": "Обавештења раде на овом уређају.",
  "privacy.messagesQuestion": "Ko vam može slati poruke",
  "privacy.messagesNote": "Someone who can’t message you is told when they try to start a chat.", // en
  "privacy.noMessagesSub": "Niko ne može da započne razgovor sa vama",
  "backup.sub": "Čuvajte poruke u datoteci koju otvara samo vaša lozinka",
  "backup.saveTitle": "Sačuvaj rezervnu kopiju",
  "backup.saveBody": "Parley upisuje poruke koje je ovaj pregledač pročitao u jednu datoteku i šifruje je vašom lozinkom. Parley ne čuva datoteku. Ako izgubite lozinku, rezervna kopija se ne može otvoriti.",
  "backup.passphrase": "Lozinka",
  "backup.again": "Ukucajte ponovo",
  "backup.save": "Sačuvaj rezervnu kopiju",
  "backup.saving": "Pravi se rezervna kopija…",
  "backup.saved_one": "Sačuvana je rezervna kopija od {count} poruke.",
  "backup.saved_few": "Sačuvana je rezervna kopija od {count} poruke.",
  "backup.saved_other": "Sačuvana je rezervna kopija od {count} poruka.",
  "backup.restoreTitle": "Vrati rezervnu kopiju",
  "backup.restoreBody": "Izaberite datoteku rezervne kopije i unesite njenu lozinku. Poruke se vraćaju na ovaj pregledač, a stranica se ponovo učitava.",
  "backup.file": "Datoteka rezervne kopije",
  "backup.restore": "Vrati",
  "backup.restoring": "Vraćanje…",
  "backup.restored_one": "Vraćena je {count} poruka. Učitava se ponovo…",
  "backup.restored_few": "Vraćene su {count} poruke. Učitava se ponovo…",
  "backup.restored_other": "Vraćeno je {count} poruka. Učitava se ponovo…",
  back: "Nazad na podešavanja",
  title: "Podešavanja",
  "section.account": "Nalog",
  "section.privacy": "Privatnost",
  "section.devices": "Povezani uređaji",
  "section.chats": "Razgovori",
  "section.notifications": "Obaveštenja",
  "section.appearance": "Appearance preferences", // en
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
  "twoStep.setupText": "Add this key to an authenticator app, then enter the six-digit code it shows.", // en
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
  "privacy.lastSeenNote": "Choosing Nobody also hides other people’s last-seen times from you.", // en
  "privacy.photo": "Profilna fotografija",
  "privacy.photoQuestion": "Ko može da vidi vašu profilnu fotografiju",
  "privacy.about": "O meni",
  "privacy.aboutQuestion": "Ko može da vidi vaš red o sebi",
  "privacy.groups": "Grupe",
  "privacy.groupsQuestion": "Ko može da vas doda u grupe",
  "privacy.groupsNote": "Anyone who can’t add you can send you a link to join instead.", // en
  "privacy.calls": "Pozivi",
  "privacy.silenceCalls": "Utišaj nepoznate pozivaoce",
  "privacy.silenceCallsSub": "They don’t ring and show as missed calls.", // en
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
  "chats.timerNote": "Each chat can change its own timer from its info screen.", // en
  "chats.archive": "Arhiva",
  "chats.keepArchived": "Zadrži razgovore u arhivi",
  "chats.keepArchivedOn": "Nove poruke ih ne vraćaju iz arhive",
  "chats.keepArchivedOff": "Nove poruke ih vraćaju",
  "chats.links": "Linkovi",
  "chats.linkPreviews": "Pregledi linkova",
  "chats.linkPreviewsOn": "Kartice za veb linkove u razgovorima",
  "chats.linkPreviewsOff": "Bez kartica, i ništa se ne preuzima za linkove koje šaljete",
  "chats.voiceTranscripts": "Transkripti glasovnih poruka",
  "chats.voiceTranscriptsOn": "Glasovne poruke dobijaju pisanu verziju, poslatu uz njih.",
  "chats.voiceTranscriptsOff": "Glasovne poruke se šalju bez pisane verzije.",
  "chats.voiceTranscriptsNote": "Chrome and Edge send the audio to their speech service. Other browsers send no text.", // en
  "chats.linkPreviewsNote": "Parley’s server fetches each link once to make its card.", // en
  "chats.history": "Istorija",
  "chats.clearAll": "Obriši sve razgovore",
  "chats.clearAllSub": "Prazni svaki razgovor. Razgovori ostaju na vašem spisku.",
  "chats.clearAllTitle": "Obrisati sve razgovore?",
  "chats.clearAllBody": "Svaka poruka se uklanja iz vaših razgovora. Grupe i kontakti ostaju.",
  "chats.clearAllAction": "Obriši sve",
  "chats.cleared": "Svi razgovori su obrisani",
  "locked.count_one": "{count} razgovor, otvara se vašim PIN-om",
  "locked.count_few": "{count} razgovora, otvaraju se vašim PIN-om",
  "locked.count_other": "{count} razgovora, otvaraju se vašim PIN-om",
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
  "notify.blocked": "Blokirano u podešavanjima sajtova u pregledaču",
  "notify.closedUnsupported": "Ovaj pregledač ne može da prikaže upozorenja kada je Parley zatvoren",
  "notify.messages": "Poruke",
  "notify.messagesSub": "Nove poruke u razgovorima između dve osobe",
  "notify.groups": "Grupe",
  "notify.groupsSub": "Nove poruke u grupama i obaveštenjima",
  "notify.calls": "Pozivi",
  "notify.callsSub": "Dolazni glasovni i video pozivi",
  "notify.previews": "Prikaži preglede",
  "notify.previewsSub": "Show the text of new messages in the alert", // en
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
  "tone.pop": "Pop",
  "tone.popHint": "Brz zvuk koji raste",
  "tone.chime": "Zvono",
  "tone.chimeHint": "Tri tona koja rastu",
  "tone.drop": "Kap",
  "tone.dropHint": "Padajuća kap vode",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Sačuvano za vaš nalog",
  "storage.chats": "Razgovori",
  "storage.texts": "Tekstualne poruke",
  "storage.media": "Fotografije, glasovne poruke i nalepnice",
  "storage.documents": "Dokumenti",
  "storage.none": "Nijedno",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Statusi",
  "storage.statusesValue": "{mine} vaših · {others} od drugih",
  "storage.calls": "Stavke u dnevniku poziva",
  "storage.note": "Chats live on Parley’s server, so every device you sign in to shows them.", // en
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
  "help.shortcutsSub": "Pretraga, novi razgovor, arhiva, slanje",
  "help.questions": "Česta pitanja",
  "help.q1": "Kako da nađem nekoga?",
  "help.a1": "Dodirnite dugme za pisanje u Razgovorima i pretražite po imenu, korisničkom imenu ili broju telefona. Neko se pojavljuje samo ako ima Parley nalog.",
  "help.q2": "Kako da napravim grupu?",
  "help.a2": "Dodirnite dugme za pisanje, izaberite Nova grupa, izaberite osobe, pa joj dajte naziv.",
  "help.q3": "Šta su zajednice?",
  "help.a3": "Zajednica sadrži kanal za obaveštenja u kojem objavljuju samo njeni administratori, kao i grupe koje započnu njeni članovi. Pridružite se jednoj u odeljku Zajednice.",
  "help.q4": "Kako rade zakazani pozivi?",
  "help.q5": "Kako rade grupni pozivi?",
  "help.q6": "Kako da sakrijem razgovor?",
  "help.a6": "Otvorite njegov ekran sa informacijama i uključite Zaključavanje razgovora. Prebacuje se u Zaključane razgovore na vrhu Razgovora, koji se otvaraju vašim PIN-om.",
  "help.version": "Parley {version}",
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
  "privacy.seenNote": "My contacts are people you’ve chatted or called with.", // en
  "privacy.everyoneSub": "Svako na Parleyju",
  "privacy.contactsSub": "Osobe sa kojima ste razgovarali ili koje ste zvali",
  "privacy.hiddenSub": "Sakriveno od svih",
  "privacy.noAddSub": "Niko ne može da vas doda",
  "privacy.photoNote": "Osobe koje ne mogu da vide vašu fotografiju vide vaše inicijale.",
  "privacy.blockedTitle": "Blokirani",
  "privacy.blockedNote": "Blocked people can’t message, call or see your profile.", // en
  "privacy.howToBlock": "Da biste blokirali nekoga, otvorite podatke o njegovom razgovoru.",
  "privacy.unblock": "Odblokiraj",
  "privacy.unblockName": "Odblokiraj {name}",
  "notify.style": "Stil upozorenja",
  "notify.reactions": "Reakcije",
  "notify.reactionsSub": "Kada neko reaguje na vašu poruku",
  "chats.callLog": "Istorija poziva",
  "chats.callLogNote": "Older calls are deleted automatically.", // en
  "chats.callLogOff": "Istorija poziva čuva se dok se ne obriše",
  "chats.callLogOn": "Zapisi poziva brišu se posle {length}",
  "chats.fullQuality": "Šalji fotografije u punom kvalitetu",
  "chats.fullQualitySub": "Fotografije zadržavaju veličinu i detalje",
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
  "clockOff": "Sat vašeg uređaja pokazuje {minutes} minuta pogrešno, pa vreme na porukama koje šaljete može biti netačno. Uključite automatski datum i vreme u podešavanjima uređaja.",
  "home.invite": "Pozovi prijatelja",
  "home.inviteSub": "Pošalji nekome vezu do Parleya",
  "home.inviteText": "Pridruži mi se na Parleyu",
  "help.feedbackSub": "Reci timu šta radi, a šta ne",
  "help.privacy": "Politika privatnosti",
  "help.privacySub": "Kako Parley postupa sa vašim podacima",
  "storage.sent": "Poslato",
  "storage.received": "Primljeno",
  "storage.mediaSent": "Poslate fotografije, video-snimci, glasovne poruke i fajlovi",
  "storage.mediaReceived": "Primljene fotografije, video-snimci, glasovne poruke i fajlovi",
  "storage.lessData": "Koristi manje podataka za pozive",
  "storage.lessDataOn": "Niži kvalitet, manje podataka",
  "storage.lessDataOff": "Puni kvalitet",
  "storage.lessDataNote": "Lowers call quality so calls use less mobile data.", // en
  "storage.usage": "Korišćenje mreže",
  "storage.usageNote": "Counted since {date}. Calls aren’t included.", // en
  "storage.resetUsage": "Reset statistics", // en
  "privacy.protectIp": "Zaštiti IP adresu u pozivima",
  "privacy.protectIpSub": "Calls go through Parley’s relay, so your IP address stays hidden.", // en
  "privacy.cameraEffects": "Dozvoli efekte kamere",
  "privacy.cameraEffectsSub": "Filters and backgrounds in video calls.", // en
  "privacy.callFiltering": "Pozivi od nepoznatih osoba",
  "privacy.callFilteringNote": "Calls from your contacts always ring.", // en
  "privacy.filterNever": "Zvoni kao i obično",
  "privacy.filterNeverSub": "Pozivi od svih koji mogu da vas pozovu zvone kao i obično.",
  "privacy.filterAsk": "Pitaj zašto zovu",
  "privacy.filterAskSub": "They say who they are and why they’re calling before it rings.", // en
  "help.setupSub": "Vaše ime i fotografija, razgovori koje prenosite i obaveštenja",
  "help.a4": "Otvorite Pozive i dodirnite Zakaži ili dodirnite Zakaži u nečijim informacijama. Izaberite koga, dan i vreme. Parley vas podseća pet minuta ranije, a poziv počinje sa njegove kartice u odeljku Predstojeći.",
  "help.a5": "Dodirnite dugme za poziv u grupi. Glasovni ili video poziv zvoni svima u grupi koji su slobodni; glasovno ćaskanje ne zvoni nikome, a ostali se pridružuju kad žele. Svako u grupi može da se pridruži pozivu koji je u toku preko trake na vrhu razgovora. Do 16 osoba.",
  "locked.note": "Zaključavanje razgovora sklanja razgovore sa vaših ekrana, a njihova obaveštenja ne prikazuju imena ni tekst. Zaključani razgovori su šifrovani od kraja do kraja kao i svi ostali; PIN ih samo sakriva na ovom uređaju.",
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
  "data.preparing": "Pripremanje preuzimanja",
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
