import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

// Every settings screen (components/parley/settings.tsx and the sheets it opens). Keys are grouped by
// section: "home.*" for the list, then "account.*", "username.*", "phone.*", "password.*", "twoStep.*",
// "recovery.*", "privacy.*", "devices.*", "chats.*", "wallpaper.*" (the chat-theme sheet), "locked.*", "notify.*",
// "storage.*", "a11y.*", "help.*".
// "visibility.*" (Everyone, My contacts, Nobody), "a11y.size*" and "tone.*" are shared with the setup and
// the message tones (setup.tsx, tones.ts). Server refusals are in the errors namespace under "settings.*".

export const hr: Translation<typeof en> = {
  "appLock.biometric": "Otključaj otiskom prsta ili licem",
  "appLock.useBiometric": "Koristi otisak prsta ili lice",
  "appLock.biometricReason": "Otključaj Parley",
  "import.media.clear": "Obriši medije",
  "import.media.clearTitle": "Izbrisati medije sa svih tvojih uređaja?",
  "import.media.clearText": "Fotografije, videozapisi i datoteke u ovom razgovoru bit će uklonjeni sa svih tvojih uređaja. Poruke ostaju.",
  "import.media.clearConfirm": "Obriši medije",
  "import.media.cleared": "Mediji izbrisani",
  "import.contacts.title": "Kontakti iz datoteke",
  "import.contacts.text": "Koristite datoteku kontakata (.vcf) s telefona, iClouda ili Google Contacts.",
  "import.contacts.choose": "Odaberite datoteku kontakata",
  "import.contacts.count_one": "{count} kontakt s brojem",
  "import.contacts.count_few": "{count} kontakta s brojem",
  "import.contacts.count_other": "{count} kontakata s brojem",
  "import.contacts.find": "Pronađi u aplikaciji Parley",
  "import.contacts.error": "Ova datoteka nema kontakata s brojem.",
  "import.row.title": "Uvezi razgovore",
  "import.row.sub": "Uvezi razgovore iz WhatsAppa ili Telegrama",
  "import.title": "Uvezeni razgovori",
  "import.empty.title": "Nema uvezenih razgovora",
  "import.empty.text": "Razgovori koje uvoziš šifrirani su od kraja do kraja. Prikazuju se na svim tvojim uređajima, a Parley ih ne može čitati.",
  "import.count_one": "{count} poruka",
  "import.count_few": "{count} poruke",
  "import.count_other": "{count} poruka",
  "import.files_one": "{count} datoteka",
  "import.files_few": "{count} datoteke",
  "import.files_other": "{count} datoteka",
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
  "import.missing_few": "{count} datoteke nisu u izvozu, pa se ne mogu prikazati.",
  "import.missing_other": "{count} datoteka nije u izvozu, pa se ne može prikazati.",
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
  "chats.showUpdates": "Prikaži ažuriranja",
  "chats.showUpdatesOn": "Ažuriranja se prikazuju na popisu razgovora",
  "chats.showUpdatesOff": "Ažuriranja su skrivena s popisa razgovora",
  "notify.testAlert": "Pošalji testnu obavijest",
  "notify.testAlertSub": "Šalje po jednu na svaki tvoj uređaj",
  "notify.testAlertOff": "Najprije uključi obavijesti iznad",
  "notify.testAlertSend": "Pošalji",
  "notify.testSent": "Testna obavijest poslana. Trebala bi stići za nekoliko sekundi.",
  "notify.testNone": "Još nijedan uređaj nije postavljen za obavijesti.",
  "notify.testBody": "Obavijesti rade na ovom uređaju.",
  "privacy.messagesQuestion": "Tko vam može slati poruke",
  "privacy.messagesNote": "Someone who can’t message you is told when they try to start a chat.", // en
  "privacy.noMessagesSub": "Nitko ne može započeti razgovor s vama",
  "backup.sub": "Čuvajte poruke u datoteci koju otvara samo vaša pristupna fraza",
  "backup.saveTitle": "Spremi sigurnosnu kopiju",
  "backup.saveBody": "Parley poruke koje je ovaj preglednik pročitao zapisuje u jednu datoteku i šifrira je vašom pristupnom frazom. Parley datoteku ne čuva. Ako izgubite pristupnu frazu, sigurnosnu kopiju nije moguće otvoriti.",
  "backup.passphrase": "Pristupna fraza",
  "backup.again": "Upišite je ponovo",
  "backup.save": "Spremi sigurnosnu kopiju",
  "backup.saving": "Izrada sigurnosne kopije…",
  "backup.saved_one": "Spremljena je sigurnosna kopija za {count} poruku.",
  "backup.saved_few": "Spremljena je sigurnosna kopija za {count} poruke.",
  "backup.saved_other": "Spremljena je sigurnosna kopija za {count} poruka.",
  "backup.restoreTitle": "Vrati sigurnosnu kopiju",
  "backup.restoreBody": "Odaberite datoteku sigurnosne kopije i upišite njezinu pristupnu frazu. Poruke se vraćaju u ovaj preglednik, a stranica se ponovo učitava.",
  "backup.file": "Datoteka sigurnosne kopije",
  "backup.restore": "Vrati",
  "backup.restoring": "Vraćanje…",
  "backup.restored_one": "Vraćena je {count} poruka. Ponovo se učitava…",
  "backup.restored_few": "Vraćene su {count} poruke. Ponovo se učitava…",
  "backup.restored_other": "Vraćeno je {count} poruka. Ponovo se učitava…",
  back: "Natrag na postavke",
  title: "Postavke",
  "section.account": "Račun",
  "section.privacy": "Privatnost",
  "section.devices": "Povezani uređaji",
  "section.chats": "Razgovori",
  "section.notifications": "Obavijesti",
  "section.appearance": "Appearance preferences", // en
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
  "twoStep.setupText": "Add this key to an authenticator app, then enter the six-digit code it shows.", // en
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
  "privacy.lastSeenNote": "Choosing Nobody also hides other people’s last-seen times from you.", // en
  "privacy.photo": "Profilna fotografija",
  "privacy.photoQuestion": "Tko može vidjeti vašu profilnu fotografiju",
  "privacy.about": "O meni",
  "privacy.aboutQuestion": "Tko može vidjeti vaš redak o sebi",
  "privacy.groups": "Grupe",
  "privacy.groupsQuestion": "Tko vas može dodati u grupe",
  "privacy.groupsNote": "Anyone who can’t add you can send you a link to join instead.", // en
  "privacy.calls": "Pozivi",
  "privacy.silenceCalls": "Utišaj nepoznate pozivatelje",
  "privacy.silenceCallsSub": "They don’t ring and show as missed calls.", // en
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
  "chats.timerNote": "Each chat can change its own timer from its info screen.", // en
  "chats.archive": "Arhiva",
  "chats.keepArchived": "Zadrži razgovore u arhivi",
  "chats.keepArchivedOn": "Nove poruke ih ne vraćaju iz arhive",
  "chats.keepArchivedOff": "Nove poruke ih vraćaju",
  "chats.links": "Poveznice",
  "chats.linkPreviews": "Pregledi poveznica",
  "chats.linkPreviewsOn": "Kartice za web-poveznice u razgovorima",
  "chats.linkPreviewsOff": "Nema kartica i ništa se ne dohvaća za poveznice koje šaljete",
  "chats.voiceTranscripts": "Prijepisi glasovnih poruka",
  "chats.voiceTranscriptsOn": "Glasovne poruke dobivaju pisanu verziju koja se šalje uz njih.",
  "chats.voiceTranscriptsOff": "Glasovne poruke šalju se bez pisane verzije.",
  "chats.voiceTranscriptsNote": "Chrome and Edge send the audio to their speech service. Other browsers send no text.", // en
  "chats.linkPreviewsNote": "Parley’s server fetches each link once to make its card.", // en
  "chats.history": "Povijest",
  "chats.clearAll": "Očisti sve razgovore",
  "chats.clearAllSub": "Prazni svaki razgovor. Razgovori ostaju na vašem popisu.",
  "chats.clearAllTitle": "Očistiti sve razgovore?",
  "chats.clearAllBody": "Svaka poruka uklanja se iz vaših razgovora. Grupe i kontakti ostaju.",
  "chats.clearAllAction": "Očisti sve",
  "chats.cleared": "Svi razgovori su očišćeni",
  "locked.count_one": "{count} razgovor, otvara se vašim PIN-om",
  "locked.count_few": "{count} razgovora, otvaraju se vašim PIN-om",
  "locked.count_other": "{count} razgovora, otvaraju se vašim PIN-om",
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
  "notify.blocked": "Blokirano u postavkama web-mjesta vašeg preglednika",
  "notify.closedUnsupported": "Ovaj preglednik ne može prikazivati obavijesti dok je Parley zatvoren",
  "notify.messages": "Poruke",
  "notify.messagesSub": "Nove poruke u razgovorima između dvije osobe",
  "notify.groups": "Grupe",
  "notify.groupsSub": "Nove poruke u grupama i obavijestima",
  "notify.calls": "Pozivi",
  "notify.callsSub": "Dolazni glasovni i video pozivi",
  "notify.previews": "Prikaži pretpreglede",
  "notify.previewsSub": "Show the text of new messages in the alert", // en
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
  "tone.pop": "Pop",
  "tone.popHint": "Brzi uzlazni zvuk",
  "tone.chime": "Zvono",
  "tone.chimeHint": "Tri uzlazne note",
  "tone.drop": "Kap",
  "tone.dropHint": "Pad vodene kapi",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Spremljeno za vaš račun",
  "storage.chats": "Razgovori",
  "storage.texts": "Tekstualne poruke",
  "storage.media": "Fotografije, glasovne poruke i naljepnice",
  "storage.documents": "Dokumenti",
  "storage.none": "Nema",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Statusi",
  "storage.statusesValue": "{mine} vaših · {others} od drugih",
  "storage.calls": "Stavke dnevnika poziva",
  "storage.note": "Chats live on Parley’s server, so every device you sign in to shows them.", // en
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
  "help.shortcutsSub": "Pretraga, novi razgovor, arhiva, slanje",
  "help.questions": "Česta pitanja",
  "help.q1": "Kako pronaći nekoga?",
  "help.a1": "Dodirnite gumb za pisanje u Razgovorima i pretražite po imenu, korisničkom imenu ili telefonskom broju. Netko se prikazuje samo ako ima Parley račun.",
  "help.q2": "Kako započeti grupu?",
  "help.a2": "Dodirnite gumb za pisanje, odaberite Nova grupa, odaberite osobe, zatim joj dajte naziv.",
  "help.q3": "Što su zajednice?",
  "help.a3": "Zajednica sadrži kanal obavijesti u kojem objavljuju samo njezini administratori, i sve grupe koje su pokrenuli njezini članovi. Pridružite se u odjeljku Zajednice.",
  "help.q4": "Kako rade zakazani pozivi?",
  "help.q5": "Kako rade grupni pozivi?",
  "help.q6": "Kako sakriti razgovor?",
  "help.a6": "Otvorite njegov zaslon s informacijama i uključite Zaključavanje razgovora. Prebacuje se u Zaključane razgovore na vrhu Razgovora, koji se otvaraju vašim PIN-om.",
  "help.version": "Parley {version}",
  "home.pick": "Odaberite odjeljak da biste vidjeli i promijenili njegove postavke.",
  // Settings → Chats and the chat-theme sheet (pickers.tsx): the theme row, and a photo of your own as a theme.
  "chats.theme": "Tema razgovora",
  "wallpaper.plain": "Jednobojna",
  "wallpaper.photo": "Vaša fotografija",
  "wallpaper.upload": "Prenesi fotografiju",
  "wallpaper.change": "Promijeni fotografiju",
  "wallpaper.uploading": "Prijenos fotografije…",
  "wallpaper.photoSet": "Fotografija je postavljena kao tema razgovora",
  "wallpaper.photoRemoved": "Fotografija je uklonjena",
  "wallpaper.remove": "Ukloni fotografiju",
  // Settings → Privacy: who sees what (each row opens its choices), and the people you’ve blocked.
  "privacy.seen": "Što drugi vide",
  "privacy.seenNote": "My contacts are people you’ve chatted or called with.", // en
  "privacy.everyoneSub": "Bilo tko na Parleyju",
  "privacy.contactsSub": "Osobe s kojima ste razgovarali ili telefonirali",
  "privacy.hiddenSub": "Skriveno od svih",
  "privacy.noAddSub": "Nitko vas ne može dodati",
  "privacy.photoNote": "Osobe koje ne mogu vidjeti vašu fotografiju vide vaše inicijale.",
  "privacy.blockedTitle": "Blokirani",
  "privacy.blockedNote": "Blocked people can’t message, call or see your profile.", // en
  "privacy.howToBlock": "Za blokiranje nekoga otvorite podatke o njegovom razgovoru.",
  "privacy.unblock": "Deblokiraj",
  "privacy.unblockName": "Deblokiraj {name}",
  "notify.style": "Stil obavijesti",
  "notify.reactions": "Reakcije",
  "notify.reactionsSub": "Kada netko reagira na vašu poruku",
  "chats.callLog": "Povijest poziva",
  "chats.callLogNote": "Older calls are deleted automatically.", // en
  "chats.callLogOff": "Povijest poziva čuva se dok se ne izbriše",
  "chats.callLogOn": "Zapisi poziva brišu se nakon {length}",
  "chats.fullQuality": "Šalji fotografije punom kvalitetom",
  "chats.fullQualitySub": "Fotografije zadržavaju veličinu i detalje",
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
  "clockOff": "Sat vašeg uređaja pokazuje {minutes} minuta krivo, pa vrijeme na porukama koje šaljete može biti netočno. Uključite automatski datum i vrijeme u postavkama uređaja.",
  "home.invite": "Pozovi prijatelja",
  "home.inviteSub": "Pošalji nekome poveznicu na Parley",
  "home.inviteText": "Pridruži mi se na Parleyju",
  "help.feedbackSub": "Reci timu što radi, a što ne",
  "help.privacy": "Politika privatnosti",
  "help.privacySub": "Kako Parley postupa s vašim podacima",
  "storage.sent": "Poslano",
  "storage.received": "Primljeno",
  "storage.mediaSent": "Poslane fotografije, videozapisi, glasovne poruke i datoteke",
  "storage.mediaReceived": "Primljene fotografije, videozapisi, glasovne poruke i datoteke",
  "storage.lessData": "Koristi manje podataka za pozive",
  "storage.lessDataOn": "Niža kvaliteta, manje podataka",
  "storage.lessDataOff": "Puna kvaliteta",
  "storage.lessDataNote": "Lowers call quality so calls use less mobile data.", // en
  "storage.usage": "Korištenje mreže",
  "storage.usageNote": "Counted since {date}. Calls aren’t included.", // en
  "storage.resetUsage": "Reset statistics", // en
  "privacy.protectIp": "Zaštiti IP adresu u pozivima",
  "privacy.protectIpSub": "Calls go through Parley’s relay, so your IP address stays hidden.", // en
  "privacy.cameraEffects": "Dopusti efekte kamere",
  "privacy.cameraEffectsSub": "Filters and backgrounds in video calls.", // en
  "privacy.callFiltering": "Pozivi od nepoznatih osoba",
  "privacy.callFilteringNote": "Calls from your contacts always ring.", // en
  "privacy.filterNever": "Zvoni kao i obično",
  "privacy.filterNeverSub": "Pozivi od svakoga tko vas može nazvati zvone.",
  "privacy.filterAsk": "Pitaj zašto zovu",
  "privacy.filterAskSub": "They say who they are and why they’re calling before it rings.", // en
  "help.setupSub": "Vaše ime i fotografija, razgovori za uvoz i obavijesti",
  "help.a4": "Otvorite Pozive i dodirnite Zakaži ili dodirnite Zakaži u nečijim podacima. Odaberite s kim, dan i vrijeme. Parley vas podsjeća pet minuta prije, a poziv počinje s njegove kartice pod Predstojeći.",
  "help.a5": "Dodirnite gumb za poziv u grupi. Glasovni ili video poziv zvoni svima u grupi koji su slobodni; glasovni chat ne zvoni nikome, a drugi se pridružuju kad žele. Svatko u grupi može se pridružiti pozivu u tijeku putem natpisa na vrhu razgovora. Do 16 osoba.",
  "locked.note": "Zaključavanje razgovora skriva razgovore s vaših zaslona, a njihove obavijesti ne prikazuju imena ni tekst. Zaključani razgovori šifrirani su s kraja na kraj kao i svi drugi razgovori; PIN ih samo skriva na ovom uređaju.",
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
  "data.preparing": "Priprema vašeg preuzimanja",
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
