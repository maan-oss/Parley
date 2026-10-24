import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const lt: Translation<typeof en> = {
  "appLock.biometric": "Atrakinti pirštų atspaudu arba veidu",
  "appLock.useBiometric": "Naudoti pirštų atspaudą arba veidą",
  "appLock.biometricReason": "Atrakinti Parley",
  "import.media.clear": "Išvalyti mediją",
  "import.media.clearTitle": "Ištrinti mediją iš visų jūsų įrenginių?",
  "import.media.clearText": "Šio pokalbio nuotraukos, vaizdo įrašai ir failai bus pašalinti iš visų jūsų įrenginių. Žinutės liks.",
  "import.media.clearConfirm": "Išvalyti mediją",
  "import.media.cleared": "Medija ištrinta",
  "import.contacts.title": "Kontaktai iš failo",
  "import.contacts.text": "Naudokite kontaktų failą (.vcf) iš telefono, iCloud arba Google Contacts.",
  "import.contacts.choose": "Pasirinkite kontaktų failą",
  "import.contacts.count_one": "{count} kontaktas su numeriu",
  "import.contacts.count_few": "{count} kontaktai su numeriu",
  "import.contacts.count_other": "{count} kontaktų su numeriu",
  "import.contacts.find": "Ieškoti Parley",
  "import.contacts.error": "Šiame faile nėra kontaktų su numeriu.",
  "import.row.title": "Importuoti pokalbius",
  "import.row.sub": "Importuoti pokalbius iš WhatsApp arba Telegram",
  "import.title": "Importuoti pokalbiai",
  "import.empty.title": "Importuotų pokalbių nėra",
  "import.empty.text": "Importuojami pokalbiai šifruojami visu kelių. Jie rodomi visuose jūsų įrenginiuose, o „Parley“ negali jų perskaityti.",
  "import.count_one": "{count} žinutė",
  "import.count_few": "{count} žinutės",
  "import.count_other": "{count} žinučių",
  "import.files_one": "{count} failas",
  "import.files_few": "{count} failai",
  "import.files_other": "{count} failų",
  "import.choose": "Pasirinkti failą",
  "import.another": "Pasirinkti kitą failą",
  "import.reading": "Skaitomas failas…",
  "import.review.title": "Pasirinkite, ką importuoti",
  "import.review.text": "Pažymėkite pokalbius, kuriuos norite importuoti. Tada kiekviename pasirinkite savo vardą.",
  "import.review.me": "Kuris vardas yra jūsų?",
  "import.review.notSure": "Nežinau",
  "import.review.import_one": "Importuoti {count} pokalbį",
  "import.review.import_few": "Importuoti {count} pokalbius",
  "import.review.import_other": "Importuoti {count} pokalbių",
  "import.review.none": "Pasirinkite pokalbį",
  "import.saving": "Importuojama… {done} / {total}",
  "import.done.title": "Pokalbiai importuoti",
  "import.done.text": "Jie jau čia ir pasieks kitus jūsų įrenginius sinchronizuojant.",
  "import.missing_one": "{count} failas nebuvo eksporte, todėl jo negalima rodyti.",
  "import.missing_few": "{count} failai nebuvo eksporte, todėl jų negalima rodyti.",
  "import.missing_other": "{count} failų nebuvo eksporte, todėl jų negalima rodyti.",
  "import.error.notExport": "Tai nėra WhatsApp arba Telegram eksportas.",
  "import.error.read": "Parley nepavyko perskaityti to failo.",
  "import.viewer.note": "Šifruota visu kelių. „Parley“ negali skaityti šių pokalbių, o jie rodomi visuose jūsų įrenginiuose.",
  "import.syncing": "Siunčiama į kitus jūsų įrenginius…",
  "import.media.missing": "Nėra eksporte",
  "import.media.open": "Atidaryti",
  "import.remove": "Pašalinti pokalbį",
  "import.remove.title": "Pašalinti šį pokalbį?",
  "import.remove.text": "Jis pašalinamas iš šio įrenginio ir kitų jūsų įrenginių. Jūsų eksporto failas nekeičiamas.",
  "import.remove.confirm": "Pašalinti",
  "import.how.title": "Kaip eksportuoti",
  "import.how.whatsapp": "WhatsApp atidarykite pokalbį ir pasirinkite Eksportuoti pokalbį. Norėdami importuoti nuotraukas ir balso žinutes, pasirinkite Įtraukti mediją, tada išsaugokite failą.",
  "import.how.telegram": "Telegram Desktop pasirinkite Eksportuoti pokalbių istoriją ir pasirinkite JSON. Tada čia pasirinkite tą failą.",
  "chats.showUpdates": "Rodyti atnaujinimus",
  "chats.showUpdatesOn": "Atnaujinimai rodomi pokalbių sąraše",
  "chats.showUpdatesOff": "Atnaujinimai paslėpti iš pokalbių sąrašo",
  "notify.testAlert": "Siųsti bandomąjį pranešimą",
  "notify.testAlertSub": "Po vieną išsiunčiama į kiekvieną jūsų įrenginį",
  "notify.testAlertOff": "Pirmiausia įjunkite pranešimus aukščiau",
  "notify.testAlertSend": "Siųsti",
  "notify.testSent": "Bandomasis pranešimas išsiųstas. Jis turėtų pasiekti per kelias sekundes.",
  "notify.testNone": "Nė vienas įrenginys dar nenustatytas pranešimams gauti.",
  "notify.testBody": "Pranešimai veikia šiame įrenginyje.",
  "privacy.messagesQuestion": "Kas gali jums rašyti",
  "privacy.messagesNote": "Tas, kas negali jums rašyti, apie tai informuojamas, kai bando pradėti pokalbį. Pokalbis, kurį jau bendrinate, lieka atviras.",
  "privacy.noMessagesSub": "Niekas negali pradėti pokalbio su jumis",
  "backup.sub": "Laikykite žinutes faile, kurį atrakina tik jūsų slaptafrazė",
  "backup.saveTitle": "Išsaugoti atsarginę kopiją",
  "backup.saveBody": "Parley surašo žinutes, kurias ši naršyklė jau perskaitė, į vieną failą ir jį užšifruoja jūsų slaptafraze. Parley failo nesaugo. Jei pamesite slaptafrazę, atsarginės kopijos nebus galima atverti.",
  "backup.passphrase": "Slaptafrazė",
  "backup.again": "Įveskite dar kartą",
  "backup.save": "Išsaugoti atsarginę kopiją",
  "backup.saving": "Kuriama atsarginė kopija…",
  "backup.saved_one": "Išsaugota atsarginė kopija: {count} žinutė.",
  "backup.saved_few": "Išsaugota atsarginė kopija: {count} žinutės.",
  "backup.saved_other": "Išsaugota atsarginė kopija: {count} žinučių.",
  "backup.restoreTitle": "Atkurti atsarginę kopiją",
  "backup.restoreBody": "Pasirinkite atsarginės kopijos failą ir įveskite jo slaptafrazę. Žinutės grįš į šią naršyklę, o puslapis persikraus.",
  "backup.file": "Atsarginės kopijos failas",
  "backup.restore": "Atkurti",
  "backup.restoring": "Atkuriama…",
  "backup.restored_one": "Atkurta {count} žinutė. Perkraunama…",
  "backup.restored_few": "Atkurtos {count} žinutės. Perkraunama…",
  "backup.restored_other": "Atkurta {count} žinučių. Perkraunama…",
  back: "Atgal į nustatymus",
  title: "Nustatymai",
  "section.account": "Paskyra",
  "section.privacy": "Privatumas",
  "section.devices": "Susieti įrenginiai",
  "section.chats": "Pokalbiai",
  "section.notifications": "Pranešimai",
  "section.appearance": "Išvaizda",
  "section.accessibility": "Prieinamumas",
  "section.storage": "Jūsų duomenys",
  "section.help": "Pagalba ir apie",
  "section.notFound": "Nerasta",
  "section.missing": "Tokio nustatymų puslapio nėra.",
  "appearance.theme": "Tema",
  "appearance.themeLight": "Šviesi",
  "appearance.themeDark": "Tamsi",
  "appearance.languageHint": "Meniu ir etiketės pakinta iš karto. Žinutės lieka ta kalba, kuria buvo parašytos.",
  "home.aboutEmpty": "Pridėkite eilutę apie save",
  "home.accountSub": "Nuotrauka, vardas, naudotojo vardas, telefonas, slaptažodis, jūsų duomenys",
  "home.privacySub": "Paskutinis apsilankymas, nuotrauka, apie, grupės, būsena, perskaitymo patvirtinimai, užblokuoti asmenys",
  "home.devicesSub": "Kur esate prisijungę, susieti naują įrenginį",
  "home.chatsSub": "Nauji pokalbiai, archyvas, medija, užrakinti pokalbiai",
  "home.notificationsSub": "Žinutės, grupės, skambučiai, žinutės signalas",
  "home.accessibilitySub": "Judesys, teksto dydis, kontrastas",
  "home.helpSub": "Klausimai, klaviatūros trumpiniai, ko Parley dar nedaro",
  "home.signOut": "Atsijungti",
  "home.signingOut": "Atsijungiama…",
  "home.signOutTitle": "Atsijungti nuo Parley?",
  "home.signOutBody": "Ši naršyklė pamirš jūsų pokalbius ir raktus. Galite prisijungti iš naujo bet kada.",
  "home.signOutAction": "Atsijungti",
  "home.signedInAs": "Prisijungta kaip {handle}",
  "account.photoUpdated": "Profilio nuotrauka atnaujinta",
  "account.photoRemoved": "Profilio nuotrauka pašalinta",
  "account.name": "Vardas",
  "account.about": "Apie",
  "account.saveProfile": "Išsaugoti profilį",
  "account.profileSaved": "Profilis išsaugotas",
  "account.saving": "Išsaugoma…",
  "profile.editName": "Keisti vardą",
  "profile.editAbout": "Keisti eilutę „Apie“",
  "profile.addAbout": "Pridėkite eilutę apie save",
  "profile.hint": "Palieskite savo vardą, eilutę ar baneris, kad jį pakeistumėte.",
  "profile.bannerUpdated": "Baneris atnaujintas",
  "profile.bannerRemoved": "Baneris pašalintas",
  "bump.open": "Susiduokite, kad bendrintumėte",
  "bump.title": "Susiduokite, kad bendrintumėte",
  "bump.listenTitle": "Palieskite telefonus vieną prie kito",
  "bump.timeout": "Nė vienas telefonas nebuvo pakankamai arti",
  "bump.again": "Bandyti dar kartą",
  "bump.desktop": "Susidūrimas veikia tarp dviejų telefonų, kuriuose atidarytas Parley",
  "bump.noSound": "Ši naršyklė negali bendrinti garsu",
  "bump.micOff": "Leiskite Parley naudoti mikrofoną, kad veiktų susidūrimas",
  "bump.save": "Išsaugoti kontaktą",
  "bump.notNow": "Ne dabar",
  "bump.saved": "Išsaugota į kontaktus",
  "username.title": "Naudotojo vardas",
  "username.changed": "Jūsų naudotojo vardas dabar yra {handle}",
  "username.wait": "Neseniai keitėte naudotojo vardą. Galėsite jį pakeisti dar kartą {date}.",
  "username.invalid": "Naudokite 3–24 mažąsias raides, skaičius, taškus ar pabraukimus.",
  "username.rules": "3–24 mažosios raidės, skaičiai, taškai ar pabraukimai. Naudotojo vardą galite keisti kartą per 14 dienų. Senasis naudotojo vardas tampa laisvas, ir jį gali pasiimti bet kas, o žmonės, kurie jus pažįsta, matys naująjį.",
  "username.change": "Keisti naudotojo vardą",
  "phone.title": "Telefono numeris",
  "phone.placeholder": "Neprivaloma, pvz., +61 400 000 000",
  "phone.hint": "Žmonės gali jus rasti pagal numerį, kai ieško Parley. Jūsų numeris paieškos rezultatuose niekam nerodomas.",
  "phone.save": "Išsaugoti numerį",
  "phone.saved": "Telefono numeris išsaugotas",
  "phone.removed": "Telefono numeris pašalintas",
  "password.title": "Slaptažodis",
  "password.mismatch": "Nauji slaptažodžiai nesutampa.",
  "password.changed": "Slaptažodis pakeistas. Kiti įrenginiai atjungti.",
  "password.current": "Dabartinis slaptažodis",
  "password.newPlaceholder": "Naujas slaptažodis (ne trumpesnis nei {min} simbolių)",
  "password.new": "Naujas slaptažodis",
  "password.againPlaceholder": "Įveskite naują slaptažodį dar kartą",
  "password.confirm": "Patvirtinkite naują slaptažodį",
  "password.changing": "Keičiama…",
  "password.change": "Keisti slaptažodį",
  "twoStep.title": "Dviejų žingsnių patvirtinimas",
  "passkeys.title": "Slaptažodžio raktai",
  "passkeys.intro": "Prisijunkite pirštų atspaudu, veidu ar ekrano užraktu vietoj slaptažodžio.",
  "passkeys.none": "Slaptažodžio raktų dar nėra.",
  "passkeys.addedOn": "Pridėtas {date}",
  "passkeys.lastUsed": "Paskutinį kartą naudotas {date}",
  "passkeys.neverUsed": "Dar nenaudotas",
  "passkeys.namePlaceholder": "Pavadinkite šį raktą",
  "passkeys.add": "Pridėti slaptažodžio raktą",
  "passkeys.remove": "Pašalinti",
  "passkeys.removeTitle": "Pašalinti šį slaptažodžio raktą?",
  "passkeys.removeText": "Daugiau negalėsite prisijungti su juo.",
  "passkeys.removed": "Slaptažodžio raktas pašalintas",
  "passkeys.added": "Slaptažodžio raktas pridėtas",
  "passkeys.unsupported": "Ši naršyklė negali naudoti slaptažodžio raktų.",
  "passkeys.defaultName": "Slaptažodžio raktas",
  "twoStep.turnedOn": "Dviejų žingsnių patvirtinimas įjungtas",
  "twoStep.turnedOff": "Dviejų žingsnių patvirtinimas išjungtas",
  "twoStep.checking": "Tikrinama…",
  "twoStep.onText": "Įjungta. Prisijungiant reikia kodo iš jūsų autentifikavimo programėlės.",
  "twoStep.yourPassword": "Jūsų slaptažodis",
  "twoStep.passwordLabel": "Slaptažodis dviejų žingsnių patvirtinimui išjungti",
  "twoStep.turnOff": "Išjungti",
  "twoStep.turnOffButton": "Išjungti dviejų žingsnių patvirtinimą",
  "twoStep.setupText": "Įtraukite šį raktą į autentifikavimo programėlę (Google Authenticator, 1Password, Authy), tada įveskite jos rodomą šešiaženklį kodą.",
  "twoStep.copyKey": "Kopijuoti sąrankos raktą",
  "twoStep.keyCopied": "Sąrankos raktas nukopijuotas",
  "twoStep.codePlaceholder": "6 skaitmenų kodas",
  "twoStep.codeLabel": "Kodas iš jūsų programėlės",
  "twoStep.turnOn": "Įjungti",
  "twoStep.offText": "Išjungta. Pridėkite antrą žingsnį, kad galėtumėte prisijungti iš naujo įrenginio.",
  "twoStep.setUp": "Nustatyti",
  "recovery.title": "Atkūrimo kodas",
  "recovery.created": "Sukurtas naujas atkūrimo kodas. Senasis nebeveikia.",
  "recovery.text": "Šį kodą su naudotojo vardu naudokite, kad atstatytumėte pamirštą slaptažodį. Sukūrus naują kodą, senasis nustos veikti.",
  "recovery.passwordLabel": "Slaptažodis naujam atkūrimo kodui sukurti",
  "recovery.createCode": "Sukurti naują kodą",
  "recovery.createNew": "Sukurti naują atkūrimo kodą",
  "recovery.sheetTitle": "Jūsų naujas atkūrimo kodas",
  "recovery.sheetText": "Užsirašykite jį ir laikykite saugioje vietoje. Jis nebus rodomas dar kartą.",
  "recovery.saved": "Išsaugojau",
  "data.download": "Atsisiųsti mano duomenis",
  "data.downloadSub": "ZIP failas su jūsų pokalbiais, skambučiais, būsenomis, nustatymais ir medija",
  "data.preparing": "Ruošiama jūsų atsisiuntimo kopija",
  "deleteAccount.row": "Ištrinti paskyrą",
  "deleteAccount.rowSub": "Pašalina jūsų profilį, pokalbius, kuriuos pradėjote, ir jūsų duomenis",
  "deleteAccount.title": "Ištrinti savo paskyrą?",
  "deleteAccount.body": "Šio veiksmo nebus galima atšaukti. Išeisite iš visų grupių, jūsų žinutės pašalinamos iš pokalbių, o jūsų kontaktai vietoje jūsų matys „Ištrinta paskyra“.",
  "deleteAccount.name": "Ištrinta paskyra",
  "deleteAccount.passwordLabel": "Slaptažodis paskyrai ištrinti",
  "deleteAccount.keep": "Palikti paskyrą",
  "deleteAccount.deleting": "Trinama…",
  "visibility.everyone": "Visi",
  "visibility.contacts": "Mano kontaktai",
  "visibility.nobody": "Niekas",
  "privacy.lastSeen": "Paskutinis apsilankymas internete",
  "privacy.lastSeenQuestion": "Kas gali matyti, kada paskutinį kartą buvote prisijungę",
  "privacy.lastSeenNote": "Jei pasirinksite „Niekas“, negalėsite matyti ir kitų žmonių paskutinio apsilankymo laiko.",
  "privacy.photo": "Profilio nuotrauka",
  "privacy.photoQuestion": "Kas gali matyti jūsų profilio nuotrauką",
  "privacy.about": "Apie",
  "privacy.aboutQuestion": "Kas gali matyti jūsų eilutę „Apie“",
  "privacy.groups": "Grupės",
  "privacy.groupsQuestion": "Kas gali pridėti jus į grupes",
  "privacy.groupsNote": "Visi, kurie negali jūsų pridėti, apie tai informuojami ir gali atsiųsti nuorodą, kad prisijungtų.",
  "privacy.calls": "Skambučiai",
  "privacy.silenceCalls": "Nutildyti nežinomus skambinančiuosius",
  "privacy.silenceCallsSub": "Skambučiai iš žmonių, kurie nėra jūsų kontaktai, nesiskambina. Jie skambučių žurnale rodomi kaip praleisti.",
  "privacy.messages": "Žinutės",
  "privacy.readReceipts": "Perskaitymo patvirtinimai",
  "privacy.readReceiptsSub": "Mėlynos varnelės, kai perskaitėte žinutę",
  "privacy.typing": "Rašymo indikatorius",
  "privacy.typingSub": "Leiskite žmonėms matyti, kai rašote",
  "privacy.blocked": "Užblokuoti ({count})",
  "privacy.noneBlocked": "Niekas neužblokuotas",
  "privacy.unknownPerson": "Nežinomas asmuo",
  "privacy.unblocked": "Atblokuota",
  "devices.title": "Naudokite Parley kitoje naršyklėje",
  "devices.text": "Čia rodykite kodą, ten nuskaitykite arba įveskite jį, tada patvirtinkite. Naujoje naršyklėje slaptažodžio nereikia.",
  "devices.signedIn": "Prisijungta",
  "devices.thisDevice": "{device} · šis įrenginys",
  "devices.activeNow": "Aktyvus dabar · nuo {since}",
  "devices.lastActive": "Paskutinį kartą aktyvus {when} · nuo {since}",
  "devices.signOut": "Atjungti {device}",
  "devices.signedOut": "Atjungta nuo to įrenginio",
  "devices.othersTitle": "Atjungti kitus įrenginius?",
  "devices.othersBody": "Visur, išskyrus šį įrenginį, reikės prisijungti iš naujo.",
  "devices.othersAction": "Atjungti kitus",
  "devices.othersDone": "Kiti įrenginiai atjungti",
  "devices.signOutAll": "Atjungti visus kitus įrenginius",
  "devices.label": "{browser}, {os}",
  "devices.browser": "Naršyklė",
  "devices.unknownOs": "Nežinomas įrenginys",
  "timer.off": "Išjungta",
  "timer.offSub": "Žinutės lieka, kol kas nors jas ištrins",
  "timer.24h": "24 valandos",
  "timer.24hSub": "Žinutės išnyksta po dienos",
  "timer.7d": "7 dienos",
  "timer.7dSub": "Žinutės išnyksta po savaitės",
  "timer.90d": "90 dienų",
  "timer.90dSub": "Žinutės išnyksta po trijų mėnesių",
  "chats.display": "Rodymas",
  "chats.enterSends": "Enter siunčia",
  "chats.enterSendsSub": "Kompiuteryje: Enter siunčia, Shift+Enter prideda eilutę",
  "chats.listOpensOn": "Pokalbių sąrašas atsidaro su",
  "chats.newChats": "Nauji pokalbiai",
  "chats.timer": "Numatytosios išnykstančios žinutės",
  "chats.timerOffSub": "Išjungta. Naujuose pokalbiuose žinutės lieka",
  "chats.timerOn": "Naujuose pokalbiuose taikoma: {length}",
  "chats.timerOff": "Naujuose pokalbiuose žinutės lieka",
  "chats.timerNote": "Taikoma pokalbiams, kurie naujai atsiranda jūsų sąraše. Kiekvienas pokalbis vis tiek gali keisti savo laikmatį iš informacijos ekrano.",
  "chats.archive": "Archyvas",
  "chats.keepArchived": "Palikti pokalbius archyvuotus",
  "chats.keepArchivedOn": "Naujos žinutės jų neišarchyvuoja",
  "chats.keepArchivedOff": "Naujos žinutės juos grąžina",
  "chats.links": "Nuorodos",
  "chats.linkPreviews": "Nuorodų peržiūros",
  "chats.linkPreviewsOn": "Kortelės žiniatinklio nuorodoms pokalbiuose",
  "chats.linkPreviewsOff": "Be kortelių, o siunčiamoms nuorodoms nieko neįkeliama",
  "chats.voiceTranscripts": "Balso žinučių transkripcijos",
  "chats.voiceTranscriptsOn": "Balso žinutės gauna rašytinę versiją, siunčiamą kartu su jomis.",
  "chats.voiceTranscriptsOff": "Balso žinutės siunčiamos be rašytinės versijos.",
  "chats.voiceTranscriptsNote": "„Chrome“ ir „Edge“ siunčia garsą savo kalbos atpažinimo paslaugai, kad ją užrašytų, todėl tekstas gaunamas iš tos paslaugos. Kitos naršyklės tekstų nesiunčia.",
  "chats.linkPreviewsNote": "Kai siunčiate nuorodą, Parley serveris kartą atsisiunčia puslapį, kad sukurtų jo kortelę, todėl svetainė mato serverį, o ne jus. Išjungus šią funkciją, siunčiamoms nuorodoms nieko neatsisiunčiama.",
  "chats.history": "Istorija",
  "chats.clearAll": "Išvalyti visus pokalbius",
  "chats.clearAllSub": "Išvalo kiekvieną pokalbį. Pokalbiai lieka jūsų sąraše.",
  "chats.clearAllTitle": "Išvalyti visus pokalbius?",
  "chats.clearAllBody": "Visos žinutės pašalinamos iš jūsų pokalbių. Grupės ir kontaktai lieka.",
  "chats.clearAllAction": "Išvalyti visus",
  "chats.cleared": "Visi pokalbiai išvalyti",
  "locked.count_one": "{count} pokalbis, atidaromas su jūsų PIN kodu",
  "locked.count_few": "{count} pokalbiai, atidaromi su jūsų PIN kodu",
  "locked.count_other": "{count} pokalbių, atidaromų su jūsų PIN kodu",
  "locked.none": "Šiuo metu nieko neužrakinta",
  "locked.start": "Norėdami pradėti, užrakinkite pokalbį iš jo informacijos ekrano",
  "locked.show": "Rodyti pokalbių sąraše",
  "locked.showOn": "Eilutė pokalbių viršuje",
  "locked.showOff": "Atidaryti tik iš čia",
  "locked.showLabel": "Rodyti užrakintus pokalbius pokalbių sąraše",
  "locked.changePin": "Keisti PIN kodą",
  "locked.changePinSub": "PIN kodas, kuris atveria visus užrakintus pokalbius",
  "locked.turnOff": "Išjungti pokalbio užraktą",
  "locked.turnOffSub": "Atrakina visus pokalbius ir pamiršta PIN kodą",
  "locked.currentPin": "Įveskite dabartinį PIN kodą",
  "locked.currentPinHint": "Tas, kurį naudojate užrakintiems pokalbiams atidaryti.",
  "locked.newPin": "Pasirinkite naują PIN kodą",
  "locked.newPinHint": "Nuo 4 iki 6 skaitmenų.",
  "locked.newPinAgain": "Įveskite naują PIN kodą dar kartą",
  "locked.pinChanged": "PIN kodas pakeistas",
  "locked.turnOffHint": "Kiekvienas užrakintas pokalbis grįš į pokalbius, o PIN kodas bus pamirštas.",
  "locked.turnedOff": "Pokalbio užraktas išjungtas. Užrakinti pokalbiai grįžo į pokalbius.",
  "notify.desktopOn": "Darbalaukio įspėjimai įjungti",
  "notify.stayOff": "Įspėjimai lieka išjungti",
  "notify.pushOn": "Įspėjimai įjungti šiai naršyklei",
  "notify.pushOff": "Įspėjimai išjungti šiai naršyklei",
  "notify.closedOn": "Įjungta šiai naršyklei, net kai Parley uždarytas",
  "notify.closedOff": "Gaukite žinutes ir skambučius šioje naršyklėje, kai Parley uždarytas",
  "notify.blocked": "Užblokuota jūsų naršyklės svetainės nustatymuose",
  "notify.closedUnsupported": "Ši naršyklė negali rodyti įspėjimų, kai Parley uždarytas",
  "notify.messages": "Žinutės",
  "notify.messagesSub": "Naujos žinutės asmeniniuose pokalbiuose",
  "notify.groups": "Grupės",
  "notify.groupsSub": "Naujos žinutės grupėse ir skelbimuose",
  "notify.calls": "Skambučiai",
  "notify.callsSub": "Gaunami balso ir vaizdo skambučiai",
  "notify.previews": "Rodyti peržiūras",
  "notify.previewsSub": "Žinutės tekstas įspėjime",
  "notify.sounds": "Garsai",
  "notify.soundsSub": "Garsas su kiekvienu įspėjimu",
  "notify.permGranted": "Įjungta, kol Parley atidarytas kitame skirtuke",
  "notify.permUnsupported": "Šioje naršyklėje nepalaikoma",
  "notify.permDefault": "Leiskite įspėjimus, kad jie rodytųsi, kai esate kitur",
  "notify.desktop": "Darbalaukio įspėjimai",
  "notify.allow": "Leisti",
  "notify.on": "Įjungta",
  "notify.off": "Išjungta",
  "notify.closed": "Įspėjimai, kai Parley uždarytas",
  "notify.sendFor": "Siųsti man įspėjimus apie",
  "notify.tone": "Žinutės signalas",
  "notify.play": "Groti: {tone}",
  "notify.toneOn": "Groja, kai ateina žinutė, kol Parley atidarytas, nebent tas pokalbis rodomas ekrane arba nutildytas.",
  "notify.toneOff": "Garsai išjungti, todėl žinutės ateina tyliai. Įjunkite garsus aukščiau, kad girdėtumėte šį signalą.",
  "notify.footer": "Darbalaukio įspėjimai rodomi, kai Parley atidarytas fono skirtuke. Įspėjimai, kai Parley uždarytas, nustatomi kiekvienai naršyklei atskirai. „iPhone“ ir „iPad“ įrenginiuose pirma pridėkite Parley prie pagrindinio ekrano, tada ten juos įjunkite.",
  "tone.glass": "Stiklas",
  "tone.glassHint": "Du ryškūs bakstelėjimai",
  "tone.pop": "Pop",
  "tone.popHint": "Greitas kylantis pyptelėjimas",
  "tone.chime": "Varpelis",
  "tone.chimeHint": "Trys kylantys garsai",
  "tone.drop": "Lašas",
  "tone.dropHint": "Krintantis vandens lašas",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Išsaugota jūsų paskyrai",
  "storage.chats": "Pokalbiai",
  "storage.texts": "Tekstinės žinutės",
  "storage.media": "Nuotraukos, balso žinutės ir lipdukai",
  "storage.documents": "Dokumentai",
  "storage.none": "Nėra",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Būsenos",
  "storage.statusesValue": "{mine} jūsų · {others} iš kitų",
  "storage.calls": "Skambučių žurnalo įrašai",
  "storage.note": "Jūsų pokalbiai saugomi Parley serveryje, todėl jie matomi kiekviename įrenginyje, kuriame prisijungiate. Būsenos išnyksta po 24 valandų. Išnykstančios žinutės seka kiekvieno pokalbio nustatymą.",
  "storage.zipNote": "ZIP faile yra JSON failas su viskuo iš jūsų paskyros ir nuotraukomis, vaizdo įrašais, balso žinutėmis bei dokumentais, kuriuos matote. Norėdami pašalinti viską, ištrinkite paskyrą skiltyje Paskyra.",
  "a11y.motion": "Judesys ir kontrastas",
  "a11y.reduceMotion": "Mažinti judesį",
  "a11y.reduceMotionSub": "Išjungti daugumą animacijų",
  "a11y.highContrast": "Didelis kontrastas",
  "a11y.highContrastSub": "Ryškesni rėmeliai ir tekstas",
  "a11y.textSize": "Teksto dydis",
  "a11y.sizeDefault": "Numatytasis",
  "a11y.sizeLarger": "Didesnis",
  "a11y.sizeLargest": "Didžiausias",
  "a11y.textNote": "Tekstas didėja visoje programėlėje.",
  "help.shortcutsSub": "Paieška, naujas pokalbis, archyvas, siuntimas",
  "help.questions": "Dažni klausimai",
  "help.q1": "Kaip surasti kitą žmogų?",
  "help.a1": "Pokalbių skiltyje bakstelėkite rašymo mygtuką ir ieškokite pagal vardą, naudotojo vardą ar telefono numerį. Žmogus rodomas tik tuo atveju, jei turi Parley paskyrą.",
  "help.q2": "Kaip pradėti grupę?",
  "help.a2": "Bakstelėkite rašymo mygtuką, pasirinkite „Nauja grupė“, pasirinkite žmones, tada suteikite grupei pavadinimą.",
  "help.q3": "Kas yra bendruomenės?",
  "help.a3": "Bendruomenėje yra skelbimų kanalas, kuriame skelbti gali tik jos administratoriai, ir bet kokios grupės, kurias pradeda jos nariai. Prisijunkite skiltyje Bendruomenės.",
  "help.q4": "Kaip veikia suplanuoti skambučiai?",
  "help.q5": "Kaip veikia grupiniai skambučiai?",
  "help.q6": "Kaip paslėpti pokalbį?",
  "help.a6": "Atidarykite jo informacijos ekraną ir įjunkite Pokalbio užraktą. Jis perkeliamas į Užrakintus pokalbius pokalbių viršuje, kurie atidaromi su jūsų PIN kodu.",
  "help.version": "Parley {version}",
  "home.pick": "Pasirinkite skiltį, kad pamatytumėte ir pakeistumėte jos nustatymus.",
  "chats.theme": "Pokalbio tema",
  "wallpaper.plain": "Paprasta",
  "wallpaper.photo": "Jūsų nuotrauka",
  "wallpaper.upload": "Įkelti nuotrauką",
  "wallpaper.change": "Keisti nuotrauką",
  "wallpaper.uploading": "Nuotrauka įkeliama…",
  "wallpaper.photoSet": "Nuotrauka nustatyta kaip pokalbio tema",
  "wallpaper.photoRemoved": "Nuotrauka pašalinta",
  "wallpaper.remove": "Pašalinti nuotrauką",
  "privacy.seen": "Ką mato kiti",
  "privacy.seenNote": "Mano kontaktai – tai žmonės, su kuriais esate kalbėję ar skambinę. Užblokuoti žmonės nemato nieko iš to.",
  "privacy.everyoneSub": "Bet kas Parley",
  "privacy.contactsSub": "Žmonės, su kuriais esate kalbėję ar skambinę",
  "privacy.hiddenSub": "Paslėpta visiems",
  "privacy.noAddSub": "Niekas negali jūsų pridėti",
  "privacy.photoNote": "Žmonės, kurie negali matyti jūsų nuotraukos, mato jūsų inicialus.",
  "privacy.blockedTitle": "Užblokuoti",
  "privacy.blockedNote": "Užblokuoti žmonės negali rašyti ar skambinti jums ir negali matyti jūsų paskutinio apsilankymo, nuotraukos ar apie.",
  "privacy.howToBlock": "Norėdami kam nors užblokuoti, atidarykite jo pokalbio informaciją.",
  "privacy.unblock": "Atblokuoti",
  "privacy.unblockName": "Atblokuoti {name}",
  "notify.style": "Įspėjimo stilius",
  "notify.reactions": "Reakcijos",
  "notify.reactionsSub": "Kai kas nors reaguoja į jūsų žinutę",
  "chats.callLog": "Skambučių istorija",
  "chats.callLogNote": "Skambučių įrašai, senesni už tai, ištrinami kaip išnykstančios žinutės. Praleistas skambutis pokalbyje rodomas tol, kol išnyksta jo žinutės.",
  "chats.callLogOff": "Skambučių istorija saugoma, kol ji ištrinama",
  "chats.callLogOn": "Skambučių įrašai ištrinami po {length}",
  "chats.fullQuality": "Siųsti nuotraukas visa kokybe",
  "chats.fullQualitySub": "Nuotraukos išlaiko dydį ir detales",
  "appLock.title": "Programėlės užraktas",
  "appLock.note": "Reikalauja PIN kodo, kad šiame įrenginyje atidarytumėte Parley. Tai ne jūsų telefono užraktas. PIN kodas saugomas tik šiame įrenginyje ir užrakina ekraną; pokalbiai lieka tokie, kokie buvo.",
  "appLock.onSub": "Įjungta. Parley prašo savo PIN kodo po to, kai buvote išėję",
  "appLock.offSub": "Išjungta. Parley atsidaro be PIN kodo",
  "appLock.setTitle": "Įjungti programėlės užraktą",
  "appLock.turnOn": "Įjungti",
  "appLock.on": "Programėlės užraktas įjungtas",
  "appLock.off": "Programėlės užraktas išjungtas",
  "appLock.change": "Keisti PIN kodą",
  "appLock.changeSub": "Pasirinkite naują programėlės užrakto PIN kodą",
  "appLock.changed": "Programėlės užrakto PIN kodas pakeistas",
  "appLock.turnOff": "Išjungti programėlės užraktą",
  "appLock.offHint": "Įveskite programėlės užrakto PIN kodą, kad jį išjungtumėte",
  "appLock.after": "Užrakinti po",
  "appLock.now": "Iš karto",
  "appLock.oneMinute": "Po 1 minutės nebuvimo",
  "appLock.fiveMinutes": "Po 5 minučių nebuvimo",
  "appLock.newPin": "Naujas PIN kodas",
  "appLock.newPinHint": "Nuo 4 iki 6 skaitmenų",
  "appLock.again": "Įveskite dar kartą",
  "appLock.currentPin": "Dabartinis PIN kodas",
  "appLock.currentPinHint": "PIN kodas, kurį naudojate dabar",
  "appLock.enter": "Įveskite PIN kodą",
  "appLock.lockedHint": "Nuo 4 iki 6 skaitmenų",
  "appLock.lockedTitle": "Parley užrakintas",
  "appLock.lockedSub": "Įveskite programėlės užrakto PIN kodą, kad atidarytumėte",
  "appLock.unlock": "Atrakinti",
  "clockOff": "Jūsų įrenginio laikrodis rodo {minutes} min. neteisingą laiką, todėl jūsų siunčiamų žinučių laikas gali būti neteisingas. Įjunkite automatinę datą ir laiką įrenginio nustatymuose.",
  "home.invite": "Pakviesti draugą",
  "home.inviteSub": "Nusiųsti kam nors Parley nuorodą",
  "home.inviteText": "Prisijunk prie manęs Parley",
  "help.feedbackSub": "Pasakykite komandai, kas veikia, o kas ne",
  "help.privacy": "Privatumo politika",
  "help.privacySub": "Kaip Parley tvarko jūsų duomenis",
  "storage.sent": "Išsiųsta",
  "storage.received": "Gauta",
  "storage.mediaSent": "Išsiųstos nuotraukos, vaizdo įrašai, balso žinutės ir failai",
  "storage.mediaReceived": "Gautos nuotraukos, vaizdo įrašai, balso žinutės ir failai",
  "storage.lessData": "Skambučiams naudoti mažiau duomenų",
  "storage.lessDataOn": "Žemesnė kokybė, mažiau duomenų",
  "storage.lessDataOff": "Visa kokybė",
  "storage.lessDataNote": "Sumažina skambučių vaizdo ir garso kokybę, kad naudotų mažiau mobiliųjų duomenų. Galios nuo kito skambučio.",
  "storage.usage": "Tinklo naudojimas",
  "storage.usageNote": "Ką ši naršyklė išsiuntė ir gavo nuo {date}. Skambučiai neskaičiuojami: jų garsas ir vaizdas perduodami tiesiogiai tarp įrenginių.",
  "storage.resetUsage": "Atstatyti skaitiklius",
  "privacy.protectIp": "Apsaugoti IP adresą skambučiuose",
  "privacy.protectIpSub": "Jūsų skambučiai perduodami per Parley perdavimo serverį, todėl žmonės, kuriems skambinate, nemato jūsų IP adreso. Skambučio kokybė gali būti šiek tiek prastesnė.",
  "privacy.cameraEffects": "Leisti kameros efektus",
  "privacy.cameraEffectsSub": "Filtrai ir fonai jūsų kamerai vaizdo skambučiuose. Išjungus efektų mygtukas paslepiamas.",
  "privacy.callFiltering": "Skambučiai iš nežinomų žmonių",
  "privacy.callFilteringNote": "Nežinomi žmonės – tai žmonės, kurių nėra jūsų kontaktuose. Jūsų kontaktų skambučiai visada skamba.",
  "privacy.filterNever": "Skambėti kaip įprasta",
  "privacy.filterNeverSub": "Visi, kurie gali jums skambinti, prisiskambina.",
  "privacy.filterAsk": "Klausti, kodėl skambina",
  "privacy.filterAskSub": "Jų paprašoma pasakyti, kas jie ir kodėl skambina. Kai skamba, matote jų žodžius ir nusprendžiate, ar atsiliepti.",
  "help.setupSub": "Jūsų vardas ir nuotrauka, pokalbiai, kuriuos norite perkelti, ir pranešimai",
  "help.a4": "Atidarykite Skambučius ir palieskite „Suplanuoti“ arba palieskite „Suplanuoti“ kieno nors informacijoje. Pasirinkite, su kuo, dieną ir laiką. Parley jums primins likus penkioms minutėms, o skambutis pradedamas iš jo kortelės skiltyje „Artėjantys“.",
  "help.a5": "Grupėje palieskite skambučio mygtuką. Balso ar vaizdo skambutis skambina visiems laisviems grupės nariams; balso pokalbis neskambina niekam, o kiti prisijungia, kada nori. Bet kuris grupės narys gali prisijungti prie vykstančio skambučio iš juostos pokalbio viršuje. Iki 16 žmonių.",
  "locked.note": "Pokalbio užraktas slepia pokalbius nuo pašalinių akių jūsų ekranuose, o jų pranešimuose nerodomi vardai ar tekstas. Užrakinti pokalbiai šifruojami nuo galo iki galo kaip ir visi kiti pokalbiai; PIN kodas juos tik paslepia šiame įrenginyje.",
  "qr.open": "QR kodas",
  "qr.title": "QR kodas",
  "qr.mine": "Mano kodas",
  "qr.scan": "Nuskaityti kodą",
  "qr.contact": "Parley kontaktas",
  "qr.codeLabel": "QR kodas, skirtas rašyti {name} Parley",
  "qr.private": "Jūsų QR kodas yra privatus. Bet kas, su kuo juo pasidalysite, gali jį nuskaityti ir jums parašyti, net jei rašyti jums gali tik jūsų kontaktai.",
  "qr.copyLink": "Kopijuoti nuorodą",
  "qr.copied": "Nuoroda nukopijuota",
  "qr.shareText": "Parašykite {name} Parley",
  "qr.reset": "Nustatyti QR kodą iš naujo",
  "qr.resetTitle": "Nustatyti QR kodą iš naujo?",
  "qr.resetBody": "Dabartinis jūsų QR kodas ir nuoroda nustos veikti. Visiems, kas juos turi, reikės jūsų naujo kodo.",
  "qr.resetAction": "Nustatyti iš naujo",
  "qr.resetDone": "QR kodas nustatytas iš naujo",
  "qr.pointCamera": "Nukreipkite kamerą į Parley QR kodą",
  "qr.scanHint": "Nuskaitykite kieno nors Parley QR kodą, kad pamatytumėte, kas tai, ir parašytumėte jam.",
  "qr.fromPhoto": "Nuskaityti iš nuotraukos",
  "qr.scanAgain": "Nuskaityti dar kartą",
  "qr.reading": "Skaitoma nuotrauka…",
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
