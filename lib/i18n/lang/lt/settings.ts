import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const lt: Translation<typeof en> = {
  "import.contacts.title": "Kontaktai iš failo",
  "import.contacts.text": "Naudokite kontaktų failą (.vcf) iš telefono, iCloud arba Google Contacts.",
  "import.contacts.choose": "Pasirinkite kontaktų failą",
  "import.contacts.count_one": "{count} kontaktas su numeriu",
  "import.contacts.count_other": "{count} kontaktų su numeriu",
  "import.contacts.count_few": "{count} kontaktai su numeriu",
  "import.contacts.find": "Ieškoti Parley",
  "import.contacts.error": "Šiame faile nėra kontaktų su numeriu.",
  "import.row.title": "Importuoti pokalbius",
  "import.row.sub": "Importuoti pokalbius iš WhatsApp arba Telegram",
  "import.title": "Importuoti pokalbiai",
  "import.empty.title": "Importuotų pokalbių nėra",
  "import.empty.text": "Importuojami pokalbiai šifruojami visu kelių. Jie rodomi visuose jūsų įrenginiuose, o „Parley“ negali jų perskaityti.",
  "import.count_one": "{count} žinutė",
  "import.count_other": "{count} žinučių",
  "import.count_few": "{count} žinutės",
  "import.files_one": "{count} failas",
  "import.files_other": "{count} failų",
  "import.files_few": "{count} failai",
  "import.choose": "Pasirinkti failą",
  "import.another": "Pasirinkti kitą failą",
  "import.reading": "Skaitomas failas…",
  "import.review.title": "Pasirinkite, ką importuoti",
  "import.review.text": "Pažymėkite pokalbius, kuriuos norite importuoti. Tada kiekviename pasirinkite savo vardą.",
  "import.review.me": "Kuris vardas yra jūsų?",
  "import.review.notSure": "Nežinau",
  "import.review.import_one": "Importuoti {count} pokalbį",
  "import.review.import_other": "Importuoti {count} pokalbių",
  "import.review.import_few": "Importuoti {count} pokalbius",
  "import.review.none": "Pasirinkite pokalbį",
  "import.saving": "Importuojama… {done} / {total}",
  "import.done.title": "Pokalbiai importuoti",
  "import.done.text": "Jie jau čia ir pasieks kitus jūsų įrenginius sinchronizuojant.",
  "import.missing_one": "{count} failas nebuvo eksporte, todėl jo negalima rodyti.",
  "import.missing_other": "{count} failų nebuvo eksporte, todėl jų negalima rodyti.",
  "import.missing_few": "{count} failai nebuvo eksporte, todėl jų negalima rodyti.",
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
  "privacy.messagesQuestion": "Kas gali jums rašyti",
  "privacy.messagesNote": "Jei kas nors negali jums rašyti, jam pranešama, kai jis bando pradėti pokalbį.",
  "privacy.noMessagesSub": "Niekas negali pradėti pokalbio su jumis",
  "backup.sub": "Laikykite žinutes faile, kurį atrakina tik jūsų slaptafrazė",
  "backup.saveTitle": "Išsaugoti atsarginę kopiją",
  "backup.saveBody": "Parley surašo žinutes, kurias ši naršyklė jau perskaitė, į vieną failą ir jį užšifruoja jūsų slaptafraze. Parley failo nesaugo. Jei pamesite slaptafrazę, atsarginės kopijos nebus galima atverti.",
  "backup.passphrase": "Slaptafrazė",
  "backup.again": "Įveskite dar kartą",
  "backup.save": "Išsaugoti atsarginę kopiją",
  "backup.saving": "Kuriama atsarginė kopija…",
  "backup.saved_one": "Išsaugota atsarginė kopija: {count} žinutė.",
  "backup.saved_other": "Išsaugota atsarginė kopija: {count} žinučių.",
  "backup.saved_few": "Išsaugota atsarginė kopija: {count} žinutės.",
  "backup.restoreTitle": "Atkurti atsarginę kopiją",
  "backup.restoreBody": "Pasirinkite atsarginės kopijos failą ir įveskite jo slaptafrazę. Žinutės grįš į šią naršyklę, o puslapis persikraus.",
  "backup.file": "Atsarginės kopijos failas",
  "backup.restore": "Atkurti",
  "backup.restoring": "Atkuriama…",
  "backup.restored_one": "Atkurta {count} žinutė. Perkraunama…",
  "backup.restored_other": "Atkurta {count} žinučių. Perkraunama…",
  "backup.restored_few": "Atkurtos {count} žinutės. Perkraunama…",
  "section.chatBackup": "Pokalbių atsarginė kopija",
  "chatBackup.row": "Pokalbių atsarginė kopija",
  "chatBackup.rowOff": "Išjungta",
  "chatBackup.rowLast": "Paskutinė atsarginė kopija: {when}",
  "chatBackup.rowNone": "Įjungta, pirmoji atsarginė kopija dar nebaigta",
  "chatBackup.offTitle": "Kurkite atsarginę pokalbių kopiją",
  "chatBackup.offBody": "Susigrąžinkite savo žinutes, jei prarasite ar pakeisite telefoną, nereikalaujant kito įrenginio. Atsarginę kopiją gali atidaryti tik jūsų atkūrimo raktas arba prieigos raktas. Parley to padaryti negali.",
  "chatBackup.turnOn": "Įjungti atsarginį kopijavimą",
  "chatBackup.onTitle": "Jūsų pokalbių atsarginė kopija sukurta",
  "chatBackup.noneYetTitle": "Atsarginis kopijavimas įjungtas",
  "chatBackup.noneYet": "Pirmoji atsarginė kopija dar nebaigta.",
  "chatBackup.lastBackup": "Paskutinė atsarginė kopija",
  "chatBackup.size": "Dydis",
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Sukurta šiame įrenginyje",
  "chatBackup.madeOn": "Sukurta įrenginyje {device}",
  "chatBackup.otherDevice": "Jūsų atsargines kopijas kuria {device}. Sukurkite atsarginę kopiją dabar, kad jos būtų kuriamos šiame įrenginyje.",
  "chatBackup.deviceGone": "Įrenginys, kuris kūrė jūsų atsargines kopijas, buvo atjungtas. Sukurkite atsarginę kopiją dabar, kad tęstumėte iš šio įrenginio.",
  "chatBackup.olderOnServer": "Parley serveryje nurodyta senesnė atsarginė kopija nei paskutinė, kurią sukūrė šis įrenginys, todėl dabar reikia sukurti naują.",
  "chatBackup.backUpNow": "Kurti atsarginę kopiją dabar",
  "chatBackup.preparing": "Šifruojamos jūsų žinutės…",
  "chatBackup.backingUp": "Kuriama atsarginė kopija… {percent}",
  "chatBackup.sent": "Išsiųsta: {size}, šifruota nuo galo iki galo",
  "chatBackup.finishing": "Baigiama…",
  "chatBackup.doneToast": "Jūsų pokalbių atsarginė kopija sukurta.",
  "chatBackup.settings": "Atsarginė kopija",
  "chatBackup.frequency": "Kurti atsarginę kopiją automatiškai",
  "chatBackup.daily": "Kasdien",
  "chatBackup.dailySub": "Kartą per dieną, kol Parley atidarytas",
  "chatBackup.weekly": "Kas savaitę",
  "chatBackup.weeklySub": "Kartą per savaitę, kol Parley atidarytas",
  "chatBackup.monthly": "Kas mėnesį",
  "chatBackup.monthlySub": "Kartą per mėnesį, kol Parley atidarytas",
  "chatBackup.off": "Išjungta",
  "chatBackup.offSub": "Tik kai paliečiate „Kurti atsarginę kopiją dabar“",
  "chatBackup.videos": "Įtraukti vaizdo įrašus",
  "chatBackup.videosOn": "Vaizdo įrašai groja naujame telefone",
  "chatBackup.videosOff": "Vaizdo įrašai naujame telefone lieka užrakinti",
  "chatBackup.wifi": "Kurti atsarginę kopiją tik per Wi-Fi",
  "chatBackup.wifiOn": "Automatinės atsarginės kopijos laukia Wi-Fi",
  "chatBackup.wifiOff": "Automatinės atsarginės kopijos naudoja ir mobiliuosius duomenis",
  "chatBackup.settingsNote": "Atsarginėje kopijoje yra jūsų žinučių tekstas ir raktai į jūsų nuotraukas, vaizdo įrašus ir dokumentus. Patys failai lieka Parley serveryje užšifruoti, todėl atsarginė kopija išlieka maža.",
  "chatBackup.protection": "Šifravimas nuo galo iki galo",
  "chatBackup.byKey": "Apsaugota atkūrimo raktu",
  "chatBackup.byKeySub": "Ją atrakina jūsų 64 skaitmenų raktas",
  "chatBackup.byPasskey": "Apsaugota prieigos raktu",
  "chatBackup.byPasskeySub": "Ją atrakina jūsų piršto antspaudas, veidas ar ekrano užraktas",
  "chatBackup.protectionNote": "Parley negali atidaryti jūsų atsarginės kopijos ar nustatyti jos rakto iš naujo. Be jūsų rakto ar prieigos rakto atsarginės kopijos atkurti neįmanoma.",
  "chatBackup.changeTitle": "Keisti apsaugą",
  "chatBackup.changeKey": "Keisti atkūrimo raktą",
  "chatBackup.changeKeySub": "Gaukite naują raktą. Senasis nustos veikti.",
  "chatBackup.usePasskey": "Vietoj to naudoti prieigos raktą",
  "chatBackup.usePasskeySub": "Atrakinkite piršto antspaudu, veidu ar ekrano užraktu",
  "chatBackup.useKey": "Vietoj to naudoti atkūrimo raktą",
  "chatBackup.useKeySub": "64 skaitmenų raktas, veikiantis bet kuriame telefone",
  "chatBackup.changeNote": "Jūsų atsarginė kopija iš karto užšifruojama iš naujo. Kai tai atlikta, senoji apsauga nustoja veikti.",
  "chatBackup.restoreRow": "Atkurti iš atsarginės kopijos",
  "chatBackup.restoreRowSub": "Susigrąžinkite žinutes šiame įrenginyje iš savo atsarginės kopijos",
  "chatBackup.fileGroup": "Atsarginės kopijos failas",
  "chatBackup.fileRow": "Atsarginės kopijos failas",
  "chatBackup.turnOff": "Išjungti atsarginį kopijavimą",
  "chatBackup.turnOffSub": "Ištrina jūsų atsarginę kopiją iš Parley serverio",
  "chatBackup.turnOffTitle": "Išjungti pokalbių atsarginį kopijavimą?",
  "chatBackup.turnOffBody": "Jūsų atsarginė kopija dabar ištrinama iš Parley serverio. Žinutės jūsų įrenginiuose lieka.",
  "chatBackup.turnOffAction": "Išjungti",
  "chatBackup.turnedOff": "Pokalbių atsarginis kopijavimas išjungtas. Jūsų atsarginė kopija ištrinta.",
  "chatBackup.protectTitle": "Apsaugokite savo atsarginę kopiją",
  "chatBackup.protectBody": "Pasirinkite, kas atidaro jūsų atsarginę kopiją. Parley jos atidaryti negali ir negali jums nustatyti iš naujo.",
  "chatBackup.passkeyOption": "Prieigos raktas",
  "chatBackup.passkeyOptionSub": "Jūsų piršto antspaudas, veidas ar ekrano užraktas. Geriausia, kai jūsų prieigos raktai persikelia kartu su jumis į naują telefoną.",
  "chatBackup.passkeyNo": "Ši naršyklė negali užrakinti atsarginės kopijos prieigos raktu.",
  "chatBackup.keyOption": "64 skaitmenų atkūrimo raktas",
  "chatBackup.keyOptionSub": "Užsirašykite jį arba laikykite slaptažodžių tvarkyklėje. Veikia bet kuriame telefone.",
  "chatBackup.recommended": "Rekomenduojama",
  "chatBackup.continue": "Tęsti",
  "chatBackup.keyTitle": "Jūsų atkūrimo raktas",
  "chatBackup.keyBody": "Užsirašykite jį arba išsaugokite saugioje vietoje, toliau nuo šio telefono. Jo prireiks pokalbiams atkurti, o Parley jo pakartotinai parodyti negali.",
  "chatBackup.keyAria": "Atkūrimo raktas, 16 grupių po 4 skaitmenis",
  "chatBackup.copy": "Kopijuoti",
  "chatBackup.copied": "Raktas nukopijuotas. Įklijuokite jį saugioje vietoje.",
  "chatBackup.download": "Išsaugoti kaip failą",
  "chatBackup.saved": "Raktas išsaugotas",
  "chatBackup.group": "{n} grupė",
  "chatBackup.groupDigits": "{n} grupė: {digits}",
  "chatBackup.confirmTitle": "Patvirtinkite savo raktą",
  "chatBackup.confirmBody": "Įveskite savo atkūrimo rakto {a} ir {b} grupes, kad žinotumėte, jog jį turite.",
  "chatBackup.confirmWrong": "Tai nesutampa su jūsų raktu. Patikrinkite tas dvi grupes ir bandykite dar kartą.",
  "chatBackup.showAgain": "Rodyti raktą",
  "chatBackup.confirm": "Įjungti atsarginį kopijavimą",
  "chatBackup.confirmChange": "Naudoti naująjį raktą",
  "chatBackup.passkeyWaiting": "Naudokite savo prieigos raktą atsarginei kopijai užrakinti…",
  "chatBackup.passkeyName": "Pokalbių atsarginė kopija",
  "chatBackup.keyFileTitle": "Parley pokalbių atsarginė kopija: atkūrimo raktas naudotojui @{handle}",
  "chatBackup.keyFileNote": "Laikykite tai saugioje vietoje, toliau nuo telefono. Tai atidaro jūsų pokalbių atsarginę kopiją, o Parley jos nustatyti iš naujo negali.",
  "chatBackup.restoreTitle": "Atkurkite savo pokalbius",
  "chatBackup.restoreFrom": "Atsarginė kopija iš {when}",
  "chatBackup.restoreSize": "{size}, sukurta įrenginyje {device}",
  "chatBackup.restoreBody": "Įveskite atkūrimo raktą, kurį išsaugojote įjungdami atsarginį kopijavimą.",
  "chatBackup.restorePasskeyBody": "Ši atsarginė kopija užrakinta prieigos raktu. Naudokite jį pokalbiams atkurti.",
  "chatBackup.keyLabel": "Atkūrimo raktas",
  "chatBackup.keyPlaceholder": "64 skaitmenys",
  "chatBackup.keyCount": "{count} iš 64 skaitmenų",
  "chatBackup.restore": "Atkurti",
  "chatBackup.restorePasskey": "Atkurti prieigos raktu",
  "chatBackup.notNow": "Ne dabar",
  "chatBackup.checking": "Tikrinamas jūsų raktas…",
  "chatBackup.downloading": "{got} iš {total}",
  "chatBackup.restoring": "Atkuriama… {percent}",
  "chatBackup.restoredTitle": "Pokalbiai atkurti",
  "chatBackup.restored_one": "Iš jūsų atsarginės kopijos grįžo {count} žinutė.",
  "chatBackup.restored_other": "Iš jūsų atsarginės kopijos grįžo {count} žinučių.",
  "chatBackup.restored_few": "Iš jūsų atsarginės kopijos grįžo {count} žinutės.",
  "chatBackup.restored_many": "Iš jūsų atsarginės kopijos grįžo {count} žinutės.",
  "chatBackup.restoredNone": "Viskas, kas buvo jūsų atsarginėje kopijoje, jau buvo šiame įrenginyje.",
  "chatBackup.restoredNote": "Žinutė, atėjusi po {when}, rodo „Laukiama šios žinutės“, kol bakstelėsite „Paprašyti dar kartą“, kad siuntėjo telefonas ją išsiųstų iš naujo.",
  "chatBackup.close": "Atlikta",
  "chatBackup.unlockTitle": "Kurti atsarginę kopiją iš šio įrenginio",
  "chatBackup.unlockBody": "Vieną kartą įveskite atkūrimo raktą, kad šis įrenginys galėtų kurti jūsų atsargines kopijas.",
  "chatBackup.unlockPasskeyBody": "Vieną kartą naudokite prieigos raktą, kad šis įrenginys galėtų kurti jūsų atsargines kopijas.",
  "chatBackup.unlock": "Tęsti",
  "chatBackup.unlockPasskey": "Naudoti prieigos raktą",
  "chatBackup.offerOther": "Šį įrenginį taip pat galite patvirtinti telefone ar kompiuteryje, kuriame esate prisijungę.",
  "back": "Atgal į nustatymus",
  "title": "Nustatymai",
  "section.account": "Paskyra",
  "section.privacy": "Privatumas",
  "section.devices": "Susieti įrenginiai",
  "section.chats": "Pokalbiai",
  "section.notifications": "Pranešimai",
  "section.appearance": "Appearance preferences",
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
  "bump.open": "Susiduokite, kad bendrintumėte",
  "bump.title": "Susiduokite, kad bendrintumėte",
  "bump.listenTitle": "Palieskite telefonus vieną prie kito",
  "bump.timeout": "Nė vienas telefonas nebuvo pakankamai arti",
  "bump.again": "Bandyti dar kartą",
  "bump.noSound": "Ši naršyklė negali bendrinti garsu",
  "bump.micOff": "Leiskite Parley naudoti mikrofoną, kad veiktų susidūrimas",
  "bump.save": "Išsaugoti kontaktą",
  "bump.notNow": "Ne dabar",
  "bump.saved": "Išsaugota į kontaktus",
  "username.title": "Naudotojo vardas",
  "username.changed": "Jūsų naudotojo vardas dabar yra {handle}",
  "username.wait": "Neseniai keitėte naudotojo vardą. Galėsite jį pakeisti dar kartą {date}.",
  "username.invalid": "Naudokite 3–24 mažąsias raides, skaičius, taškus ar pabraukimus.",
  "username.rules": "3–24 mažosios raidės, skaičiai, taškai ar pabraukimai. Naudotojo vardą galite keisti kartą per 14 dienų.",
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
  "twoStep.setupText": "Pridėkite šį raktą į autentifikavimo programėlę, tada įveskite joje rodomą šešių skaitmenų kodą.",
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
  "privacy.lastSeenNote": "Pasirinkus „Niekas“, jūs taip pat nematysite kitų žmonių paskutinio apsilankymo laiko.",
  "privacy.photo": "Profilio nuotrauka",
  "privacy.photoQuestion": "Kas gali matyti jūsų profilio nuotrauką",
  "privacy.about": "Apie",
  "privacy.aboutQuestion": "Kas gali matyti jūsų eilutę „Apie“",
  "privacy.groups": "Grupės",
  "privacy.groupsQuestion": "Kas gali pridėti jus į grupes",
  "privacy.groupsNote": "Kas negali jūsų pridėti, vietoj to gali atsiųsti nuorodą prisijungti.",
  "privacy.calls": "Skambučiai",
  "privacy.callFiltering": "Skambučiai iš nežinomų žmonių",
  "privacy.callFilteringNote": "Skambučiai iš jūsų kontaktų visada skamba.",
  "privacy.filterNever": "Skambėti kaip įprasta",
  "privacy.filterNeverSub": "Visi, kurie gali jums skambinti, prisiskambina.",
  "privacy.filterAsk": "Klausti, kodėl skambina",
  "privacy.filterAskSub": "Skambintojai prisistato ir pasako, kodėl skambina, kol dar neskamba telefonas.",
  "privacy.silenceCalls": "Nutildyti nežinomus skambinančiuosius",
  "privacy.silenceCallsSub": "Jie neskamba ir rodomi kaip praleisti skambučiai.",
  "privacy.protectIp": "Apsaugoti IP adresą skambučiuose",
  "privacy.protectIpSub": "Skambučiai eina per Parley relę, todėl jūsų IP adresas lieka paslėptas.",
  "privacy.cameraEffects": "Leisti kameros efektus",
  "privacy.cameraEffectsSub": "Filtrai ir fonai vaizdo skambučiuose.",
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
  "chats.timerNote": "Kiekvienas pokalbis gali pakeisti savo laikmatį informacijos ekrane.",
  "chats.archive": "Archyvas",
  "chats.keepArchived": "Palikti pokalbius archyvuotus",
  "chats.keepArchivedOn": "Naujos žinutės jų neišarchyvuoja",
  "chats.keepArchivedOff": "Naujos žinutės juos grąžina",
  "chats.showUpdates": "Rodyti atnaujinimus",
  "chats.showUpdatesOn": "Atnaujinimai rodomi pokalbių sąraše",
  "chats.showUpdatesOff": "Atnaujinimai paslėpti iš pokalbių sąrašo",
  "chats.links": "Nuorodos",
  "chats.linkPreviews": "Nuorodų peržiūros",
  "chats.linkPreviewsOn": "Kortelės žiniatinklio nuorodoms pokalbiuose",
  "chats.linkPreviewsOff": "Be kortelių, o siunčiamoms nuorodoms nieko neįkeliama",
  "chats.voiceTranscripts": "Balso žinučių transkripcijos",
  "chats.voiceTranscriptsOn": "Balso žinutės gauna rašytinę versiją, siunčiamą kartu su jomis.",
  "chats.voiceTranscriptsOff": "Balso žinutės siunčiamos be rašytinės versijos.",
  "chats.voiceTranscriptsNote": "Chrome ir Edge siunčia garsą savo kalbos paslaugai. Kitos naršyklės teksto neteikia.",
  "chats.linkPreviewsNote": "Parley serveris kiekvieną nuorodą įkelia vieną kartą, kad sukurtų jos kortelę.",
  "chats.history": "Istorija",
  "chats.clearAll": "Išvalyti visus pokalbius",
  "chats.clearAllSub": "Išvalo kiekvieną pokalbį. Pokalbiai lieka jūsų sąraše.",
  "chats.clearAllTitle": "Išvalyti visus pokalbius?",
  "chats.clearAllBody": "Visos žinutės pašalinamos iš jūsų pokalbių. Grupės ir kontaktai lieka.",
  "chats.clearAllAction": "Išvalyti visus",
  "chats.cleared": "Visi pokalbiai išvalyti",
  "locked.count_one": "{count} pokalbis, atidaromas su jūsų PIN kodu",
  "locked.count_other": "{count} pokalbių, atidaromų su jūsų PIN kodu",
  "locked.count_few": "{count} pokalbiai, atidaromi su jūsų PIN kodu",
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
  "locked.note": "Pokalbio užraktas slepia pokalbius nuo pašalinių akių jūsų ekranuose, o jų pranešimuose nerodomi vardai ar tekstas. Užrakinti pokalbiai šifruojami nuo galo iki galo kaip ir visi kiti pokalbiai; PIN kodas juos tik paslepia šiame įrenginyje.",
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
  "notify.testAlert": "Siųsti bandomąjį pranešimą",
  "notify.testAlertSub": "Po vieną išsiunčiama į kiekvieną jūsų įrenginį",
  "notify.testAlertOff": "Pirmiausia įjunkite pranešimus aukščiau",
  "notify.testAlertSend": "Siųsti",
  "notify.testSent": "Bandomasis pranešimas išsiųstas. Jis turėtų pasiekti per kelias sekundes.",
  "notify.testNone": "Nė vienas įrenginys dar nenustatytas pranešimams gauti.",
  "notify.testBody": "Pranešimai veikia šiame įrenginyje.",
  "notify.blocked": "Užblokuota jūsų naršyklės svetainės nustatymuose",
  "notify.closedUnsupported": "Ši naršyklė negali rodyti įspėjimų, kai Parley uždarytas",
  "notify.messages": "Žinutės",
  "notify.messagesSub": "Naujos žinutės asmeniniuose pokalbiuose",
  "notify.groups": "Grupės",
  "notify.groupsSub": "Naujos žinutės grupėse ir skelbimuose",
  "notify.calls": "Skambučiai",
  "notify.callsSub": "Gaunami balso ir vaizdo skambučiai",
  "clockOff": "Jūsų įrenginio laikrodis rodo {minutes} min. neteisingą laiką, todėl jūsų siunčiamų žinučių laikas gali būti neteisingas. Įjunkite automatinę datą ir laiką įrenginio nustatymuose.",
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
  "appLock.biometric": "Atrakinti pirštų atspaudu arba veidu",
  "appLock.useBiometric": "Naudoti pirštų atspaudą arba veidą",
  "appLock.biometricReason": "Atrakinti Parley",
  "import.media.clear": "Išvalyti mediją",
  "import.media.clearTitle": "Ištrinti mediją iš visų jūsų įrenginių?",
  "import.media.clearText": "Šio pokalbio nuotraukos, vaizdo įrašai ir failai bus pašalinti iš visų jūsų įrenginių. Žinutės liks.",
  "import.media.clearConfirm": "Išvalyti mediją",
  "import.media.cleared": "Medija ištrinta",
  "chats.callLog": "Skambučių istorija",
  "chats.fullQuality": "Siųsti nuotraukas visa kokybe",
  "chats.fullQualitySub": "Nuotraukos išlaiko dydį ir detales",
  "chats.callLogOff": "Skambučių istorija saugoma, kol ji ištrinama",
  "chats.callLogOn": "Skambučių įrašai ištrinami po {length}",
  "chats.callLogNote": "Senesni skambučiai ištrinami automatiškai.",
  "notify.reactions": "Reakcijos",
  "notify.reactionsSub": "Kai kas nors reaguoja į jūsų žinutę",
  "notify.previews": "Rodyti peržiūras",
  "notify.previewsSub": "Rodyti naujų žinučių tekstą pranešime",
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
  "tone.pop": "Pop", // en
  "tone.popHint": "Greitas kylantis pyptelėjimas",
  "tone.chime": "Varpelis",
  "tone.chimeHint": "Trys kylantys garsai",
  "tone.drop": "Lašas",
  "tone.dropHint": "Krintantis vandens lašas",
  "tone.silent": "Be garso",
  "tone.silentHint": "Be garso",
  "storage.saved": "Išsaugota jūsų paskyrai",
  "storage.chats": "Pokalbiai",
  "storage.texts": "Tekstinės žinutės",
  "storage.media": "Nuotraukos, balso žinutės ir lipdukai",
  "storage.documents": "Dokumentai",
  "storage.none": "Nėra",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "Būsenos",
  "storage.statusesValue": "{mine} jūsų · {others} iš kitų",
  "storage.calls": "Skambučių žurnalo įrašai",
  "storage.note": "Pokalbiai saugomi Parley serveryje, todėl juos rodo kiekvienas įrenginys, kuriame prisijungiate.",
  "storage.sent": "Išsiųsta",
  "storage.received": "Gauta",
  "storage.mediaSent": "Išsiųstos nuotraukos, vaizdo įrašai, balso žinutės ir failai",
  "storage.mediaReceived": "Gautos nuotraukos, vaizdo įrašai, balso žinutės ir failai",
  "storage.lessData": "Skambučiams naudoti mažiau duomenų",
  "storage.lessDataOn": "Žemesnė kokybė, mažiau duomenų",
  "storage.lessDataOff": "Visa kokybė",
  "storage.lessDataNote": "Sumažina skambučių kokybę, kad skambučiai naudotų mažiau mobiliųjų duomenų.",
  "storage.usage": "Tinklo naudojimas",
  "storage.usageNote": "Skaičiuojama nuo {date}. Skambučiai neįtraukti.",
  "storage.resetUsage": "Nustatyti statistiką iš naujo",
  "storage.power": "Energijos taupymas",
  "storage.powerOff": "Išjungta",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Automatinis",
  "storage.powerNote": "Sustabdo daugumą judesio ir paveikslėlių, kad Parley naudotų mažiau akumuliatoriaus energijos.",
  "storage.powerAutoNote": "Įsijungia pats, kai akumuliatoriaus įkrova mažesnė nei {percent} ir įrenginys nekraunamas.",
  "storage.powerAutoNow": "Įjungta dabar: akumuliatoriaus įkrova {percent}.",
  "storage.powerAutoUnknown": "Ši naršyklė nenurodo akumuliatoriaus įkrovos, todėl „Automatinis“ čia lieka išjungtas.",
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
  "help.setupSub": "Jūsų vardas ir nuotrauka, pokalbiai, kuriuos norite perkelti, ir pranešimai",
  "help.shortcutsSub": "Paieška, naujas pokalbis, archyvas, siuntimas",
  "help.questions": "Dažni klausimai",
  "help.q1": "Kaip surasti kitą žmogų?",
  "help.a1": "Pokalbių skiltyje bakstelėkite rašymo mygtuką ir ieškokite pagal vardą, naudotojo vardą ar telefono numerį. Žmogus rodomas tik tuo atveju, jei turi Parley paskyrą.",
  "help.q2": "Kaip pradėti grupę?",
  "help.a2": "Bakstelėkite rašymo mygtuką, pasirinkite „Nauja grupė“, pasirinkite žmones, tada suteikite grupei pavadinimą.",
  "help.q3": "Kas yra bendruomenės?",
  "help.a3": "Bendruomenėje yra skelbimų kanalas, kuriame skelbti gali tik jos administratoriai, ir bet kokios grupės, kurias pradeda jos nariai. Prisijunkite skiltyje Bendruomenės.",
  "help.q4": "Kaip veikia suplanuoti skambučiai?",
  "help.a4": "Atidarykite Skambučius ir palieskite „Suplanuoti“ arba palieskite „Suplanuoti“ kieno nors informacijoje. Pasirinkite, su kuo, dieną ir laiką. Parley jums primins likus penkioms minutėms, o skambutis pradedamas iš jo kortelės skiltyje „Artėjantys“.",
  "help.q5": "Kaip veikia grupiniai skambučiai?",
  "help.a5": "Grupėje palieskite skambučio mygtuką. Balso ar vaizdo skambutis skambina visiems laisviems grupės nariams; balso pokalbis neskambina niekam, o kiti prisijungia, kada nori. Bet kuris grupės narys gali prisijungti prie vykstančio skambučio iš juostos pokalbio viršuje. Iki 64 žmonių.",
  "help.q6": "Kaip paslėpti pokalbį?",
  "help.a6": "Atidarykite jo informacijos ekraną ir įjunkite Pokalbio užraktą. Jis perkeliamas į Užrakintus pokalbius pokalbių viršuje, kurie atidaromi su jūsų PIN kodu.",
  "help.version": "Parley {version}", // en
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
  "privacy.seenNote": "Mano kontaktai yra žmonės, su kuriais esate kalbėję ar skambinę.",
  "privacy.everyoneSub": "Bet kas Parley",
  "privacy.contactsSub": "Žmonės, su kuriais esate kalbėję ar skambinę",
  "privacy.hiddenSub": "Paslėpta visiems",
  "privacy.noAddSub": "Niekas negali jūsų pridėti",
  "privacy.photoNote": "Žmonės, kurie negali matyti jūsų nuotraukos, mato jūsų inicialus.",
  "privacy.blockedTitle": "Užblokuoti",
  "privacy.blockedNote": "Užblokuoti žmonės negali jums rašyti, skambinti ar matyti jūsų profilio.",
  "privacy.howToBlock": "Norėdami kam nors užblokuoti, atidarykite jo pokalbio informaciją.",
  "privacy.unblock": "Atblokuoti",
  "privacy.unblockName": "Atblokuoti {name}",
  "notify.style": "Įspėjimo stilius",
  "home.invite": "Pakviesti draugą",
  "home.inviteSub": "Nusiųsti kam nors Parley nuorodą",
  "home.inviteText": "Prisijunk prie manęs Parley",
  "help.feedbackSub": "Pasakykite komandai, kas veikia, o kas ne",
  "help.privacy": "Privatumo politika",
  "help.privacySub": "Kaip Parley tvarko jūsų duomenis",
  "section.manageStorage": "Tvarkyti saugyklą",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "Kai išjungta, nuotraukos prieš siunčiant sumažinamos.",
  "storage.device": "Šiame įrenginyje",
  "storage.manage": "Tvarkyti saugyklą",
  "storage.manageSub": "{size} medijos šiame įrenginyje",
  "storage.manageSubNone": "Šiame įrenginyje dar nėra išsaugotos medijos",
  "storage.network": "Tinklas",
  "autoDownload.title": "Automatinis medijos atsisiuntimas",
  "autoDownload.mobile": "Naudojant mobiliuosius duomenis",
  "autoDownload.wifi": "Prisijungus prie Wi-Fi",
  "autoDownload.none": "Jokios medijos",
  "autoDownload.all": "Visa medija",
  "autoDownload.photos": "Nuotraukos",
  "autoDownload.audio": "Garsas",
  "autoDownload.videos": "Vaizdo įrašai",
  "autoDownload.documents": "Dokumentai",
  "autoDownload.audioSub": "Balso žinutės ir garso failai",
  "autoDownload.documentsSub": "Laikomi šiame įrenginyje, todėl atsidaro iš karto",
  "autoDownload.note": "Jūsų pačių medija rodoma visada. Kompiuteriai visada laikomi Wi-Fi.",
  "autoDownload.sheetNote": "Tai, kas pažymėta, šiame tinkle atsisiunčiama automatiškai. Kita laukia palietimo.",
  "quality.title": "Medijos įkėlimo kokybė",
  "quality.row": "Nuotraukos ir vaizdo įrašai",
  "quality.standard": "Standartinė kokybė",
  "quality.standardSub": "Mažesnė ir greičiau išsiunčiama, geriausia mobiliesiems duomenims",
  "quality.hd": "HD kokybė",
  "quality.hdSub": "Ryškesnė ir maždaug keturis kartus didesnė",
  "quality.note": "Kiekvieną nuotrauką ir vaizdo įrašą vis tiek galima išsiųsti kitaip: prieš siųsdami palieskite HD.",
  "manage.onDevice": "Medija šiame įrenginyje",
  "manage.legendMedia": "Medija",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Saugykla, kurią ši naršyklė suteikia Parley: {media} medijos, {other} kitų duomenų, {free} laisva",
  "manage.honest": "Ištrynus čia atlaisvinama vietos tik šiame įrenginyje. Failai atsisiunčiami iš naujo, kai juos atidarote.",
  "manage.review": "Peržiūrėti ir ištrinti elementus",
  "manage.large": "Didesni nei 5 MB",
  "manage.chats": "Pokalbiai",
  "manage.statuses": "Būsenos atnaujinimai",
  "manage.other": "Other media",
  "manage.otherSub": "Iš pokalbių, kurių ši naršyklė neseniai neatidarė",
  "manage.count_one": "{count} failas · {size}",
  "manage.count_other": "{count} failų · {size}",
  "manage.count_few": "{count} failai · {size}",
  "manage.count_many": "{count} failo · {size}",
  "manage.files_one": "{count} failas",
  "manage.files_other": "{count} failų",
  "manage.files_few": "{count} failai",
  "manage.files_many": "{count} failo",
  "manage.emptyTitle": "Čia dar nieko nėra",
  "manage.emptyText": "Medija, kurią atidarote, laikoma šiame įrenginyje, todėl niekada neatsisiunčiama du kartus.",
  "manage.sort": "Rūšiuoti",
  "manage.largest": "Didžiausi",
  "manage.newest": "Naujausi",
  "manage.selectAll": "Pasirinkti visus",
  "manage.selectNone": "Nepasirinkti nė vieno",
  "manage.selected_one": "Pasirinktas {count} · {size}",
  "manage.selected_other": "Pasirinkta {count} · {size}",
  "manage.selected_few": "Pasirinkti {count} · {size}",
  "manage.selected_many": "Pasirinkta {count} · {size}",
  "manage.delete": "Ištrinti iš šio įrenginio",
  "manage.deleteTitle_one": "Ištrinti {count} failą iš šio įrenginio?",
  "manage.deleteTitle_other": "Ištrinti {count} failų iš šio įrenginio?",
  "manage.deleteTitle_few": "Ištrinti {count} failus iš šio įrenginio?",
  "manage.deleteTitle_many": "Ištrinti {count} failo iš šio įrenginio?",
  "manage.deleteBody": "Jie lieka pokalbyje. Atidarius jie atsisiunčiami iš Parley serverio iš naujo.",
  "manage.freeUp": "Atlaisvinti vietos",
  "manage.freeUpTitle": "Atlaisvinti {size}?",
  "manage.freeUpBody": "Žinutės lieka. Šio pokalbio nuotraukos, vaizdo įrašai, balso žinutės ir dokumentai pašalinami iš šio įrenginio ir atsisiunčiami iš naujo, kai juos atidarote.",
  "manage.freed": "Atlaisvinta: {size}",
  "manage.pick": "Pasirinkti: {name}",
  "manage.chatEmpty": "Iš šio pokalbio šiame įrenginyje nieko nėra",
  "manage.back": "Atgal į Tvarkyti saugyklą",
  "manage.file": "Failas",
  "section.payments": "Mokėjimai",
  "home.paymentsSub": "Jūsų UPI ID mokėjimo užklausoms",
  "payments.yourId": "Jūsų UPI ID",
  "payments.idLabel": "UPI ID", // en
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "Įveskite UPI ID, pavyzdžiui, name@bank.",
  "payments.nameLabel": "Mokėtojams rodomas vardas",
  "payments.sealedNote": "Užšifruota tik jūsų pačių įrenginiams. Kiti jį mato tik jūsų siunčiamose mokėjimo kortelėse.",
  "payments.saved": "UPI ID išsaugotas",
  "payments.cantSave": "Šis įrenginys dar negali jo išsaugoti. Atidarykite Parley viename iš kitų savo įrenginių ir bandykite dar kartą.",
  "payments.emptyTitle": "Pridėkite savo UPI ID",
  "payments.emptyBody": "Kad žmonės galėtų jums sumokėti iš mokėjimo užklausos savo UPI programėlėje. Jis užšifruotas jūsų įrenginiams; kiti jį mato tik jūsų siunčiamose kortelėse.",
  "payments.add": "Pridėti UPI ID",
  "payments.change": "Keisti UPI ID",
  "payments.shownAs": "Rodoma kaip {name}",
  "payments.idNote": "Jūsų siunčiamose mokėjimo užklausose yra šis UPI ID, užšifruotas kortelėje.",
  "payments.showQr": "Rodyti mano UPI QR kodą",
  "payments.showQrSub": "Kodas, kurį kiekvienas gali nuskaityti, kad jums sumokėtų",
  "payments.qrLabel": "UPI QR kodas mokėjimui {name}",
  "payments.qrScan": "Nuskaitykite bet kuria UPI programėle, kad sumokėtumėte",
  "payments.remove": "Pašalinti UPI ID",
  "payments.removeTitle": "Pašalinti jūsų UPI ID?",
  "payments.removeBody": "Jis pašalinamas iš visų jūsų įrenginių. Jau išsiųstos kortelės išsaugo jose esantį UPI ID.",
  "payments.lockedTitle": "Išsaugota jūsų kituose įrenginiuose",
  "payments.lockedSub": "Užšifruota, kad ją galėtų perskaityti tik jūsų įrenginiai",
  "payments.lockedNote": "Jis bus rodomas čia, kai vienas iš jūsų kitų įrenginių su atidarytu Parley atsiųs šiam raktą.",
  "payments.lockedForm": "Jūsų išsaugotas UPI ID užšifruotas jūsų kitiems įrenginiams ir čia dar negali būti perskaitytas. Atidarykite Parley viename iš jų arba įveskite jį čia.",
  "payments.howTitle": "Kaip veikia mokėjimai",
  "payments.how1": "Pasirinkus Pridėti → Mokėjimas pokalbyje prašoma, kad kas nors jums sumokėtų, padalijama sąskaita grupėje arba sumokama kam nors. „Mokėti per UPI“ atidaro paties mokėtojo UPI programėlę su jau įvesta suma; kompiuteryje rodomas nuskaitomas UPI QR kodas.",
  "payments.how2": "Parley neperveda pinigų ir nemato mokėjimų. „Sumokėta“ ir „Gauta“ yra tai, ką žmonės paliečia kortelėje, todėl patikrinkite savo UPI programėlę ar banką.",
  "payments.how3": "Kortelės šifruojamos nuo galo iki galo: serveris niekada nemato sumos, pastabos ar niekieno UPI ID.",
  "import.auto": "Kiekvienas failo pokalbis importuojamas iš karto. Parley kiekviename suranda jūsų vardą.",
  "import.source.whatsapp": "Pasirinkite eksportuotą .zip arba .txt",
  "import.source.telegram": "Pasirinkite eksportuotą result.json",
  "chatBackup.downloaded": "Atsisiųsta",
  "chats.callLogKeep": "Laikyti, kol ištrinsiu",
  "chats.callLogKeepSub": "Skambučiai lieka, kol juos ištrinate.",
  "chats.callLogDay": "1 diena",
  "chats.callLogDaySub": "Skambučiai ištrinami po vienos dienos.",
  "chats.callLogWeek": "1 savaitė",
  "chats.callLogWeekSub": "Skambučiai ištrinami po savaitės.",
  "chats.callLogQuarter": "3 mėnesiai",
  "chats.callLogQuarterSub": "Skambučiai ištrinami po trijų mėnesių.",
  "data.downloadAction": "Atsisiųsti",
  "data.started": "Atsisiuntimas pradėtas",
  "data.preparing": "Ruošiama jūsų atsisiuntimo kopija",
  "notify.status": "Būsena",
  "notify.statusSub": "Pranešimai, kai kas nors jus mini būsenos atnaujinime",
  "notify.outgoingSound": "Siunčiamų žinučių garsas",
  "notify.outgoingSoundSub": "Paleidžia pokalbio toną, kai siunčiate žinutę",
  "security.title": "Sauga",
  "security.notify": "Saugos pranešimai",
  "appearance.themeAuto": "Automatinė",
  "appearance.themeNote": "Automatinė seka jūsų telefono šviesaus ar tamsaus režimo nustatymą.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "Gaukite pranešimą kituose savo įrenginiuose, kai kas nors prisijungia prie jūsų paskyros naujoje vietoje.",
  "security.alertTitle": "Naujas prisijungimas prie jūsų paskyros",
  "security.alertBody": "{device}. Jei tai nebuvote jūs, atjunkite jį skiltyje Nustatymai → Susieti įrenginiai.",
  "strict.group": "Griežtasis režimas",
  "strict.title": "Griežtasis režimas",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "Tiems, kurie gali tapti taikiniu: žurnalistams, aktyvistams, visuomenės veikėjams ar žmonėms, kurie yra persekiojami.",
  "strict.onNote": "Jo pakeisti nustatymai užfiksuojami, kol jis įjungtas. Išjungus jie grįžta į ankstesnę būseną.",
  "strict.held": "Tai nustato griežtasis režimas. Išjunkite jį, jei norite pakeisti.",
  "strict.heldShort": "Išjungta, kol įjungtas griežtasis režimas",
  "strict.askTitle": "Įjungti griežtąjį režimą?",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "Saugos pranešimai lieka įjungti",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "Įjungti",
  "strict.turnedOn": "Griežtasis režimas įjungtas",
  "strict.turnedOff": "Griežtasis režimas išjungtas. Jūsų nustatymai grįžo į ankstesnę būseną.",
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
