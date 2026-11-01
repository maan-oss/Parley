import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const sq: Translation<typeof en> = {
  "import.contacts.title": "Kontakte nga një skedar",
  "import.contacts.text": "Përdor një skedar kontaktesh (.vcf) nga telefoni yt, iCloud ose Google Contacts.",
  "import.contacts.choose": "Zgjidh një skedar kontaktesh",
  "import.contacts.count_one": "{count} kontakt me numër",
  "import.contacts.count_other": "{count} kontakte me numër",
  "import.contacts.find": "Gjej në Parley",
  "import.contacts.error": "Ky skedar nuk ka kontakte me numër.",
  "import.row.title": "Importo bisedat",
  "import.row.sub": "Sill bisedat nga WhatsApp ose Telegram",
  "import.title": "Biseda të importuara",
  "import.empty.title": "Nuk ka biseda të importuara",
  "import.empty.text": "Bisedat që importon janë të enkriptuara end-to-end. Shfaqen në të gjitha pajisjet e tua, dhe Parley nuk mund t'i lexojë.",
  "import.count_one": "{count} mesazh",
  "import.count_other": "{count} mesazhe",
  "import.files_one": "{count} skedar",
  "import.files_other": "{count} skedarë",
  "import.choose": "Zgjidh një skedar",
  "import.another": "Zgjidh një skedar tjetër",
  "import.reading": "Po lexohet skedari…",
  "import.review.title": "Zgjidh çfarë të importohet",
  "import.review.text": "Shëno bisedat që do të importohen. Pastaj zgjidh emrin tënd në secilën prej tyre.",
  "import.review.me": "Cili emër je ti?",
  "import.review.notSure": "Nuk jam i sigurt",
  "import.review.import_one": "Importo {count} bisedë",
  "import.review.import_other": "Importo {count} biseda",
  "import.review.none": "Zgjidh një bisedë",
  "import.saving": "Po importohet… {done} nga {total}",
  "import.done.title": "Bisedat u importuan",
  "import.done.text": "Tani janë këtu dhe arrijnë te pajisjet e tua të tjera gjatë sinkronizimit.",
  "import.missing_one": "{count} skedar nuk ishte në eksport, prandaj nuk mund të shfaqet.",
  "import.missing_other": "{count} skedarë nuk ishin në eksport, prandaj nuk mund të shfaqen.",
  "import.error.notExport": "Ky nuk është një eksport nga WhatsApp ose Telegram.",
  "import.error.read": "Parley nuk arriti ta lexojë këtë skedar.",
  "import.viewer.note": "Të enkriptuara end-to-end. Parley nuk mund t'i lexojë këto biseda, dhe ato shfaqen në të gjitha pajisjet e tua.",
  "import.syncing": "Po dërgohet te pajisjet e tua të tjera…",
  "import.media.missing": "Nuk është në eksport",
  "import.media.open": "Hap",
  "import.remove": "Hiq bisedën",
  "import.remove.title": "Të hiqet kjo bisedë?",
  "import.remove.text": "Hiqet nga kjo pajisje dhe nga pajisjet e tua të tjera. Skedari yt i eksportimit nuk ndryshon.",
  "import.remove.confirm": "Hiq",
  "import.how.title": "Si të eksportosh",
  "import.how.whatsapp": "Në WhatsApp, hap bisedën dhe zgjidh Eksporto bisedën. Zgjidh Përfshi median për të sjellë foto dhe mesazhe zanore, pastaj ruaje skedarin.",
  "import.how.telegram": "Në Telegram Desktop, zgjidh Eksporto historikun e bisedës dhe zgjidh JSON. Pastaj zgjidh atë skedar këtu.",
  "privacy.messagesQuestion": "Kush mund t’ju shkruajë",
  "privacy.messagesNote": "Dikush që nuk mund t’ju shkruajë njoftohet kur përpiqet të nisë një bisedë.",
  "privacy.noMessagesSub": "Askush nuk mund të nisë një bisedë me ju",
  "backup.sub": "Mbani mesazhet tuaja në një skedar që hapet vetëm me frazën tuaj të kalimit",
  "backup.saveTitle": "Ruaj një kopje rezervë",
  "backup.saveBody": "Parley shkruan mesazhet që ky shfletues i ka lexuar në një skedar të vetëm, dhe e enkripton me frazën tuaj të kalimit. Parley nuk e mban skedarin. Nëse e humbni frazën e kalimit, kopja rezervë nuk mund të hapet.",
  "backup.passphrase": "Fraza e kalimit",
  "backup.again": "Shkruajeni përsëri",
  "backup.save": "Ruaj kopjen rezervë",
  "backup.saving": "Po bëhet kopja rezervë…",
  "backup.saved_one": "U ruajt një kopje rezervë e {count} mesazhi.",
  "backup.saved_other": "U ruajt një kopje rezervë e {count} mesazheve.",
  "backup.restoreTitle": "Rikthe një kopje rezervë",
  "backup.restoreBody": "Zgjidhni një skedar kopje rezervë dhe shkruani frazën e tij të kalimit. Mesazhet kthehen në këtë shfletues, dhe faqja rifreskohet.",
  "backup.file": "Skedari i kopjes rezervë",
  "backup.restore": "Rikthe",
  "backup.restoring": "Po rikthehet…",
  "backup.restored_one": "U rikthye {count} mesazh. Po rifreskohet…",
  "backup.restored_other": "U rikthyen {count} mesazhe. Po rifreskohet…",
  "section.chatBackup": "Kopja rezervë e bisedave",
  "chatBackup.row": "Kopja rezervë e bisedave",
  "chatBackup.rowOff": "Joaktiv",
  "chatBackup.rowLast": "Kopja e fundit: {when}",
  "chatBackup.rowNone": "Aktiv, kopja e parë nuk ka përfunduar",
  "chatBackup.offTitle": "Bëni kopje rezervë të bisedave tuaja",
  "chatBackup.offBody": "Rikthejini mesazhet tuaja nëse e humbni ose e ndryshoni telefonin, pa nevojë për pajisje tjetër. Vetëm çelësi i rikuperimit ose çelësi i kalimit mund ta hapë kopjen rezervë. Parley nuk mundet.",
  "chatBackup.turnOn": "Aktivizo kopjen rezervë",
  "chatBackup.onTitle": "Bisedat tuaja kanë kopje rezervë",
  "chatBackup.noneYetTitle": "Kopja rezervë është aktive",
  "chatBackup.noneYet": "Kopja e parë rezervë nuk ka përfunduar ende.",
  "chatBackup.lastBackup": "Kopja e fundit rezervë",
  "chatBackup.size": "Madhësia",
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Bërë në këtë pajisje",
  "chatBackup.madeOn": "Bërë në {device}",
  "chatBackup.otherDevice": "{device} bën kopjet tuaja rezervë. Bëni kopje tani që ato të bëhen në këtë pajisje.",
  "chatBackup.deviceGone": "Pajisja që bënte kopjet tuaja rezervë ka dalë. Bëni kopje tani për të vazhduar nga kjo pajisje.",
  "chatBackup.olderOnServer": "Serveri i Parley liston një kopje rezervë më të vjetër se e fundit që bëri kjo pajisje, ndaj tani duhet bërë një e re.",
  "chatBackup.backUpNow": "Bëj kopje tani",
  "chatBackup.preparing": "Po mbyllen mesazhet tuaja…",
  "chatBackup.backingUp": "Po bëhet kopja rezervë… {percent}",
  "chatBackup.sent": "{size} u dërguan, të enkriptuara nga skaji në skaj",
  "chatBackup.finishing": "Po përfundon…",
  "chatBackup.doneToast": "Bisedat tuaja kanë kopje rezervë.",
  "chatBackup.settings": "Kopje rezervë",
  "chatBackup.frequency": "Kopje rezervë automatike",
  "chatBackup.daily": "Çdo ditë",
  "chatBackup.dailySub": "Një herë në ditë, ndërsa Parley është i hapur",
  "chatBackup.weekly": "Çdo javë",
  "chatBackup.weeklySub": "Një herë në javë, ndërsa Parley është i hapur",
  "chatBackup.monthly": "Çdo muaj",
  "chatBackup.monthlySub": "Një herë në muaj, ndërsa Parley është i hapur",
  "chatBackup.off": "Joaktiv",
  "chatBackup.offSub": "Vetëm kur prekni “Bëj kopje tani”",
  "chatBackup.videos": "Përfshi videot",
  "chatBackup.videosOn": "Videot luhen në një telefon të ri",
  "chatBackup.videosOff": "Videot mbeten të kyçura në një telefon të ri",
  "chatBackup.wifi": "Kopje rezervë vetëm me Wi-Fi",
  "chatBackup.wifiOn": "Kopjet automatike rezervë presin Wi-Fi",
  "chatBackup.wifiOff": "Kopjet automatike rezervë përdorin edhe të dhëna mobile",
  "chatBackup.settingsNote": "Një kopje rezervë përmban tekstin e mesazheve tuaja dhe çelësat për fotot, videot dhe dokumentet tuaja. Vetë skedarët mbeten në serverin e Parley, të mbyllur, kështu që kopja rezervë mbetet e vogël.",
  "chatBackup.protection": "Enkriptim nga skaji në skaj",
  "chatBackup.byKey": "Mbrohet me çelës rikuperimi",
  "chatBackup.byKeySub": "Çelësi juaj 64-shifror e hap",
  "chatBackup.byPasskey": "Mbrohet me çelës kalimi",
  "chatBackup.byPasskeySub": "Gjurma e gishtit, fytyra ose kyçja e ekranit e hap",
  "chatBackup.protectionNote": "Parley nuk mund ta hapë kopjen tuaj rezervë dhe as ta rivendosë çelësin e saj. Pa çelësin ose çelësin e kalimit, kopja rezervë nuk mund të rikthehet.",
  "chatBackup.changeTitle": "Ndrysho mbrojtjen",
  "chatBackup.changeKey": "Ndrysho çelësin e rikuperimit",
  "chatBackup.changeKeySub": "Merrni një çelës të ri. I vjetri nuk funksionon më.",
  "chatBackup.usePasskey": "Përdor çelës kalimi në vend të tij",
  "chatBackup.usePasskeySub": "Zhbllokojeni me gjurmën e gishtit, fytyrën ose kyçjen e ekranit",
  "chatBackup.useKey": "Përdor çelës rikuperimi në vend të tij",
  "chatBackup.useKeySub": "Një çelës 64-shifror që funksionon në çdo telefon",
  "chatBackup.changeNote": "Kopja juaj rezervë mbyllet përsëri menjëherë. Mbrojtja e vjetër pushon së funksionuari kur të bëhet kjo.",
  "chatBackup.restoreRow": "Rikthe nga kopja rezervë",
  "chatBackup.restoreRowSub": "Rikthejini mesazhet nga kopja rezervë në këtë pajisje",
  "chatBackup.fileGroup": "Skedari i kopjes rezervë",
  "chatBackup.fileRow": "Skedari i kopjes rezervë",
  "chatBackup.turnOff": "Çaktivizo kopjen rezervë",
  "chatBackup.turnOffSub": "Fshin kopjen tuaj rezervë nga serveri i Parley",
  "chatBackup.turnOffTitle": "Të çaktivizohet kopja rezervë e bisedave?",
  "chatBackup.turnOffBody": "Kopja juaj rezervë fshihet tani nga serveri i Parley. Mesazhet në pajisjet tuaja mbeten.",
  "chatBackup.turnOffAction": "Çaktivizo",
  "chatBackup.turnedOff": "Kopja rezervë e bisedave është çaktivizuar. Kopja juaj u fshi.",
  "chatBackup.protectTitle": "Mbroni kopjen tuaj rezervë",
  "chatBackup.protectBody": "Zgjidhni çfarë e hap kopjen tuaj rezervë. Parley nuk mund ta hapë dhe as ta rivendosë për ju.",
  "chatBackup.passkeyOption": "Çelës kalimi",
  "chatBackup.passkeyOptionSub": "Gjurma e gishtit, fytyra ose kyçja e ekranit. Më e mira kur çelësat tuaj të kalimit ju ndjekin në një telefon të ri.",
  "chatBackup.passkeyNo": "Ky shfletues nuk mund ta kyçë një kopje rezervë me çelës kalimi.",
  "chatBackup.keyOption": "Çelës rikuperimi 64-shifror",
  "chatBackup.keyOptionSub": "Shkruajeni ose mbajeni në një menaxher fjalëkalimesh. Funksionon në çdo telefon.",
  "chatBackup.recommended": "E rekomanduar",
  "chatBackup.continue": "Vazhdo",
  "chatBackup.keyTitle": "Çelësi juaj i rikuperimit",
  "chatBackup.keyBody": "Shkruajeni ose ruajeni diku të sigurt, larg këtij telefoni. Do t’ju duhet për të rikthyer bisedat tuaja, dhe Parley nuk mund ta shfaqë përsëri.",
  "chatBackup.keyAria": "Çelësi i rikuperimit, 16 grupe me nga 4 shifra",
  "chatBackup.copy": "Kopjo",
  "chatBackup.copied": "Çelësi u kopjua. Ngjiteni diku të sigurt.",
  "chatBackup.download": "Ruaj si skedar",
  "chatBackup.saved": "E ruajta",
  "chatBackup.group": "Grupi {n}",
  "chatBackup.groupDigits": "Grupi {n}: {digits}",
  "chatBackup.confirmTitle": "Konfirmoni çelësin tuaj",
  "chatBackup.confirmBody": "Shkruani grupet {a} dhe {b} të çelësit tuaj të rikuperimit, që të jeni të sigurt se e keni.",
  "chatBackup.confirmWrong": "Kjo nuk përputhet me çelësin tuaj. Kontrolloni ato dy grupe dhe provoni përsëri.",
  "chatBackup.showAgain": "Shfaq çelësin",
  "chatBackup.confirm": "Aktivizo kopjen rezervë",
  "chatBackup.confirmChange": "Përdor çelësin e ri",
  "chatBackup.passkeyWaiting": "Përdorni çelësin tuaj të kalimit për të kyçur kopjen rezervë…",
  "chatBackup.passkeyName": "Kopja rezervë e bisedave",
  "chatBackup.keyFileTitle": "Kopja rezervë e bisedave në Parley: çelësi i rikuperimit për @{handle}",
  "chatBackup.keyFileNote": "Mbajeni diku të sigurt, larg telefonit tuaj. Hap kopjen rezervë të bisedave tuaja, dhe Parley nuk mund ta rivendosë.",
  "chatBackup.restoreTitle": "Rikthe bisedat tuaja",
  "chatBackup.restoreFrom": "Kopje rezervë nga {when}",
  "chatBackup.restoreSize": "{size}, bërë në {device}",
  "chatBackup.restoreBody": "Shkruani çelësin e rikuperimit që ruajtët kur aktivizuat kopjen rezervë.",
  "chatBackup.restorePasskeyBody": "Kjo kopje rezervë është e kyçur me një çelës kalimi. Përdoreni për të rikthyer bisedat tuaja.",
  "chatBackup.keyLabel": "Çelësi i rikuperimit",
  "chatBackup.keyPlaceholder": "64 shifra",
  "chatBackup.keyCount": "{count} nga 64 shifra",
  "chatBackup.restore": "Rikthe",
  "chatBackup.restorePasskey": "Rikthe me çelës kalimi",
  "chatBackup.notNow": "Jo tani",
  "chatBackup.checking": "Po kontrollohet çelësi juaj…",
  "chatBackup.downloading": "{got} nga {total}",
  "chatBackup.restoring": "Po rikthehet… {percent}",
  "chatBackup.restoredTitle": "Bisedat u rikthyen",
  "chatBackup.restored_one": "{count} mesazh u rikthye nga kopja juaj rezervë.",
  "chatBackup.restored_other": "{count} mesazhe u rikthyen nga kopja juaj rezervë.",
  "chatBackup.restoredNone": "Gjithçka në kopjen tuaj rezervë ishte tashmë në këtë pajisje.",
  "chatBackup.restoredNote": "Një mesazh që mbërriti pas {when} shfaq “Po pritet ky mesazh” derisa të prekni Kërkoje sërish, që telefoni i dërguesit ta dërgojë përsëri.",
  "chatBackup.close": "U bë",
  "chatBackup.unlockTitle": "Bëj kopje nga kjo pajisje",
  "chatBackup.unlockBody": "Shkruani çelësin e rikuperimit një herë, që kjo pajisje të mund të bëjë kopjet tuaja rezervë.",
  "chatBackup.unlockPasskeyBody": "Përdorni çelësin tuaj të kalimit një herë, që kjo pajisje të mund të bëjë kopjet tuaja rezervë.",
  "chatBackup.unlock": "Vazhdo",
  "chatBackup.unlockPasskey": "Përdor çelësin e kalimit",
  "chatBackup.offerOther": "Mund ta miratoni këtë pajisje edhe nga një telefon ose kompjuter që ka hyrë në llogari.",
  "back": "Kthehu te cilësimet",
  "title": "Cilësimet",
  "section.account": "Llogaria",
  "section.privacy": "Privatësia",
  "section.devices": "Pajisjet e lidhura",
  "section.chats": "Bisedat",
  "section.notifications": "Njoftimet",
  "section.appearance": "Appearance preferences",
  "section.accessibility": "Qasshmëria",
  "section.storage": "Të dhënat tuaja",
  "section.help": "Ndihma dhe rreth",
  "section.notFound": "Nuk u gjet",
  "section.missing": "Kjo faqe cilësimesh nuk ekziston.",
  "appearance.theme": "Tema",
  "appearance.themeLight": "E çelët",
  "appearance.themeDark": "E errët",
  "appearance.languageHint": "Menutë dhe etiketat ndryshojnë menjëherë. Mesazhet mbeten në gjuhën me të cilën janë shkruar.",
  "home.aboutEmpty": "Shtoni një rresht rreth jush",
  "home.accountSub": "Foto, emri, emri i përdoruesit, telefoni, fjalëkalimi, të dhënat tuaja",
  "home.privacySub": "Herën e fundit online, foto, rreth, grupet, statusi, konfirmimet e leximit, personat e bllokuar",
  "home.devicesSub": "Ku jeni futur në llogari, lidhni një pajisje të re",
  "home.chatsSub": "Bisedat e reja, arkivi, media, bisedat e kyçura",
  "home.notificationsSub": "Mesazhet, grupet, telefonatat, tingulli i mesazhit",
  "home.accessibilitySub": "Lëvizja, madhësia e tekstit, kontrasti",
  "home.helpSub": "Pyetje, shkurtore tastiere, çfarë nuk bën Parley ende",
  "home.signOut": "Dil nga llogaria",
  "home.signingOut": "Po dilni nga llogaria…",
  "home.signOutTitle": "Të dilet nga Parley?",
  "home.signOutBody": "Ky shfletues do të harrojë bisedat dhe çelësat tuaj. Mund të hyni sërish në llogari kur të dëshironi.",
  "home.signOutAction": "Dil nga llogaria",
  "home.signedInAs": "I futur si {handle}",
  "account.photoUpdated": "Foto e profilit u përditësua",
  "account.photoRemoved": "Foto e profilit u hoq",
  "account.name": "Emri",
  "account.about": "Rreth",
  "account.saveProfile": "Ruaj profilin",
  "account.profileSaved": "Profili u ruajt",
  "account.saving": "Po ruhet…",
  "profile.editName": "Ndrysho emrin",
  "profile.editAbout": "Ndrysho rrethin",
  "profile.addAbout": "Shkruani një rresht për veten",
  "profile.hint": "Prekni emrin, rreshtin ose banderolën tuaj për ta ndryshuar.",
  "profile.bannerUpdated": "Banderola u përditësua",
  "profile.bannerRemoved": "Banderola u hoq",
  "qr.open": "Kodi QR",
  "qr.title": "Kodi QR",
  "qr.mine": "Kodi im",
  "qr.scan": "Skano kodin",
  "qr.contact": "Kontakt në Parley",
  "qr.codeLabel": "Kod QR për t’i shkruar {name} në Parley",
  "qr.private": "Kodi juaj QR është privat. Kushdo me të cilin e ndani mund ta skanojë për t’ju shkruar, edhe nëse vetëm kontaktet tuaja mund t’ju shkruajnë.",
  "qr.copyLink": "Kopjo linkun",
  "qr.copied": "Linku u kopjua",
  "qr.shareText": "Shkruaji {name} në Parley",
  "qr.reset": "Rivendos kodin QR",
  "qr.resetTitle": "Të rivendoset kodi juaj QR?",
  "qr.resetBody": "Kodi juaj aktual QR dhe linku do të ndalojnë së punuari. Kushdo që i ka do të ketë nevojë për kodin tuaj të ri.",
  "qr.resetAction": "Rivendos",
  "qr.resetDone": "Kodi QR u rivendos",
  "qr.pointCamera": "Drejtoni kamerën te një kod QR i Parley",
  "qr.scanHint": "Skanoni kodin QR të Parley të dikujt për të parë kush është dhe për t’i shkruar.",
  "qr.fromPhoto": "Skano nga një foto",
  "qr.scanAgain": "Skano përsëri",
  "qr.reading": "Duke lexuar foton…",
  "bump.open": "Përplas për të ndarë",
  "bump.title": "Përplas për të ndarë",
  "bump.listenTitle": "Prekni telefonat bashkë",
  "bump.timeout": "Asnjë telefon nuk u afrua mjaft",
  "bump.again": "Provo përsëri",
  "bump.noSound": "Ky shfletues nuk mund të ndajë me zë",
  "bump.micOff": "Lejoni mikrofonin për Parley që të përplasë",
  "bump.save": "Ruaj kontaktin",
  "bump.notNow": "Jo tani",
  "bump.saved": "U ruajt te kontaktet tuaja",
  "username.title": "Emri i përdoruesit",
  "username.changed": "Emri juaj i përdoruesit është tani {handle}",
  "username.wait": "E keni ndryshuar emrin e përdoruesit kohët e fundit. Mund ta ndryshoni sërish më {date}.",
  "username.invalid": "Përdorni 3 deri në 24 shkronja të vogla, numra, pika ose nënvija.",
  "username.rules": "3 deri në 24 shkronja të vogla, numra, pika ose nënvija. Mund ta ndryshoni një herë çdo 14 ditë.",
  "username.change": "Ndrysho emrin e përdoruesit",
  "phone.title": "Numri i telefonit",
  "phone.placeholder": "Opsionale, p.sh. +61 400 000 000",
  "phone.hint": "Personat mund t’ju gjejnë me numër kur kërkojnë në Parley. Numri juaj nuk shfaqet kurrë në rezultatet e kërkimit.",
  "phone.save": "Ruaj numrin",
  "phone.saved": "Numri i telefonit u ruajt",
  "phone.removed": "Numri i telefonit u hoq",
  "password.title": "Fjalëkalimi",
  "password.mismatch": "Fjalëkalimet e reja nuk përputhen.",
  "password.changed": "Fjalëkalimi u ndryshua. Pajisjet e tjera u shkëputën nga llogaria.",
  "password.current": "Fjalëkalimi aktual",
  "password.newPlaceholder": "Fjalëkalimi i ri ({min} karaktere ose më shumë)",
  "password.new": "Fjalëkalimi i ri",
  "password.againPlaceholder": "Shkruani sërish fjalëkalimin e ri",
  "password.confirm": "Konfirmo fjalëkalimin e ri",
  "password.changing": "Po ndryshohet…",
  "password.change": "Ndrysho fjalëkalimin",
  "twoStep.title": "Verifikimi me dy hapa",
  "passkeys.title": "Çelësat e kalimit",
  "passkeys.intro": "Hyni në llogari me gjurmën e gishtit, fytyrën ose kyçjen e ekranit në vend të fjalëkalimit.",
  "passkeys.none": "Ende nuk ka çelës kalimi.",
  "passkeys.addedOn": "U shtua më {date}",
  "passkeys.lastUsed": "Përdorur për herë të fundit më {date}",
  "passkeys.neverUsed": "Ende nuk është përdorur",
  "passkeys.namePlaceholder": "Emërtoni këtë çelës kalimi",
  "passkeys.add": "Shto një çelës kalimi",
  "passkeys.remove": "Hiq",
  "passkeys.removeTitle": "Të hiqet ky çelës kalimi?",
  "passkeys.removeText": "Nuk do të mund të hyni më në llogari me të.",
  "passkeys.removed": "Çelësi i kalimit u hoq",
  "passkeys.added": "Çelësi i kalimit u shtua",
  "passkeys.unsupported": "Ky shfletues nuk mund të përdorë çelësa kalimi.",
  "passkeys.defaultName": "Çelës kalimi",
  "twoStep.turnedOn": "Verifikimi me dy hapa është aktiv",
  "twoStep.turnedOff": "Verifikimi me dy hapa është joaktiv",
  "twoStep.checking": "Po kontrollohet…",
  "twoStep.onText": "Aktiv. Hyrja në llogari kërkon një kod nga aplikacioni juaj i autentikimit.",
  "twoStep.yourPassword": "Fjalëkalimi juaj",
  "twoStep.passwordLabel": "Fjalëkalimi për të çaktivizuar verifikimin me dy hapa",
  "twoStep.turnOff": "Çaktivizo",
  "twoStep.turnOffButton": "Çaktivizo verifikimin me dy hapa",
  "twoStep.setupText": "Shtoni këtë çelës në një aplikacion autentikimi, pastaj shkruani kodin gjashtëshifror që shfaq.",
  "twoStep.copyKey": "Kopjo çelësin e konfigurimit",
  "twoStep.keyCopied": "Çelësi i konfigurimit u kopjua",
  "twoStep.codePlaceholder": "Kodi me 6 shifra",
  "twoStep.codeLabel": "Kodi nga aplikacioni juaj",
  "twoStep.turnOn": "Aktivizo",
  "twoStep.offText": "Joaktiv. Shtoni një hap të dytë për t’u futur nga një pajisje e re.",
  "twoStep.setUp": "Konfiguro",
  "recovery.title": "Kodi i rikuperimit",
  "recovery.created": "U krijua një kod i ri rikuperimi. Kodi i vjetër nuk funksionon më.",
  "recovery.text": "Përdoreni këtë kod me emrin tuaj të përdoruesit për të rivendosur një fjalëkalim të harruar. Krijimi i një kodi të ri e bën të vjetrin të mos funksionojë.",
  "recovery.passwordLabel": "Fjalëkalimi për të krijuar një kod të ri rikuperimi",
  "recovery.createCode": "Krijo kod të ri",
  "recovery.createNew": "Krijo një kod të ri rikuperimi",
  "recovery.sheetTitle": "Kodi juaj i ri i rikuperimit",
  "recovery.sheetText": "Shkruajeni dhe mbajeni diku të sigurt. Nuk do të shfaqet sërish.",
  "recovery.saved": "E kam ruajtur",
  "data.download": "Shkarko të dhënat e mia",
  "data.downloadSub": "Një ZIP me bisedat, telefonatat, statuset, cilësimet dhe median tuaj",
  "deleteAccount.row": "Fshi llogarinë",
  "deleteAccount.rowSub": "Heq profilin tuaj, bisedat që keni nisur dhe të dhënat tuaja",
  "deleteAccount.title": "Të fshihet llogaria juaj?",
  "deleteAccount.body": "Kjo nuk mund të zhbëhet. Ju largoheni nga çdo grup, mesazhet tuaja hiqen nga bisedat, dhe kontaktet tuaja shohin “Llogari e fshirë” aty ku ishit ju.",
  "deleteAccount.name": "Llogari e fshirë",
  "deleteAccount.passwordLabel": "Fjalëkalimi për të fshirë llogarinë",
  "deleteAccount.keep": "Mbaj llogarinë",
  "deleteAccount.deleting": "Po fshihet…",
  "visibility.everyone": "Të gjithë",
  "visibility.contacts": "Kontaktet e mia",
  "visibility.nobody": "Askush",
  "privacy.lastSeen": "Hera e fundit online",
  "privacy.lastSeenQuestion": "Kush mund të shohë kur ishit online për herë të fundit",
  "privacy.lastSeenNote": "Nëse zgjidhni “Askush”, nuk shihni as ju herën e fundit online të të tjerëve.",
  "privacy.photo": "Foto e profilit",
  "privacy.photoQuestion": "Kush mund ta shohë foton tuaj të profilit",
  "privacy.about": "Rreth",
  "privacy.aboutQuestion": "Kush mund ta shohë rreshtin tuaj “rreth”",
  "privacy.groups": "Grupet",
  "privacy.groupsQuestion": "Kush mund t’ju shtojë në grupe",
  "privacy.groupsNote": "Kushdo që nuk mund t’ju shtojë mund t’ju dërgojë në vend të kësaj një link për t’u bashkuar.",
  "privacy.calls": "Telefonatat",
  "privacy.callFiltering": "Telefonatat nga persona të panjohur",
  "privacy.callFilteringNote": "Telefonatat nga kontaktet tuaja gjithmonë bien.",
  "privacy.filterNever": "Bie zilja si zakonisht",
  "privacy.filterNeverSub": "Telefonatat nga kushdo që mund t’ju telefonojë bien zile si zakonisht.",
  "privacy.filterAsk": "Pyet pse po telefonojnë",
  "privacy.filterAskSub": "Thonë kush janë dhe pse po telefonojnë para se të bjerë.",
  "privacy.silenceCalls": "Heshtni telefonuesit e panjohur",
  "privacy.silenceCallsSub": "Nuk bien dhe shfaqen si telefonata të humbura.",
  "privacy.protectIp": "Mbro adresën IP në telefonata",
  "privacy.protectIpSub": "Telefonatat kalojnë përmes rele të Parley, kështu që adresa juaj IP mbetet e fshehur.",
  "privacy.cameraEffects": "Lejo efektet e kamerës",
  "privacy.cameraEffectsSub": "Filtra dhe sfonde në telefonatat video.",
  "privacy.messages": "Mesazhet",
  "privacy.readReceipts": "Konfirmimet e leximit",
  "privacy.readReceiptsSub": "Shenja blu kur keni lexuar një mesazh",
  "privacy.typing": "Treguesi i shkrimit",
  "privacy.typingSub": "Lejoni personat të shohin kur po shkruani",
  "privacy.blocked": "Të bllokuar ({count})",
  "privacy.noneBlocked": "Asnjë nuk është bllokuar",
  "privacy.unknownPerson": "Person i panjohur",
  "privacy.unblocked": "U zhbllokua",
  "devices.title": "Përdorni Parley në një shfletues tjetër",
  "devices.text": "Shfaqni një kod këtu, skanojeni ose shkruajeni atje, pastaj lejoni. Nuk nevojitet fjalëkalim në shfletuesin e ri.",
  "devices.signedIn": "I futur në llogari",
  "devices.thisDevice": "{device} · kjo pajisje",
  "devices.activeNow": "Aktive tani · që nga {since}",
  "devices.lastActive": "Aktive për herë të fundit {when} · që nga {since}",
  "devices.signOut": "Dil nga {device}",
  "devices.signedOut": "U dole nga ajo pajisje",
  "devices.othersTitle": "Të shkyçen pajisjet e tjera?",
  "devices.othersBody": "Kudo përveç kësaj pajisjeje, do t’ju duhet të hyni sërish në llogari.",
  "devices.othersAction": "Shkyç të tjerat",
  "devices.othersDone": "Pajisjet e tjera u shkyçën",
  "devices.signOutAll": "Dil nga të gjitha pajisjet e tjera",
  "devices.label": "{browser} në {os}",
  "devices.browser": "Shfletuesi",
  "devices.unknownOs": "Pajisje e panjohur",
  "timer.off": "Joaktiv",
  "timer.offSub": "Mesazhet qëndrojnë derisa dikush t’i fshijë",
  "timer.24h": "24 orë",
  "timer.24hSub": "Mesazhet zhduken pas një dite",
  "timer.7d": "7 ditë",
  "timer.7dSub": "Mesazhet zhduken pas një jave",
  "timer.90d": "90 ditë",
  "timer.90dSub": "Mesazhet zhduken pas tre muajsh",
  "chats.display": "Shfaqja",
  "chats.enterSends": "Enter dërgon",
  "chats.enterSendsSub": "Në kompjuter: Enter dërgon, Shift+Enter shton një rresht",
  "chats.listOpensOn": "Lista e bisedave hapet te",
  "chats.newChats": "Bisedat e reja",
  "chats.timer": "Mesazhet e zhdukshme si parazgjedhje",
  "chats.timerOffSub": "Joaktiv. Bisedat e reja mbajnë mesazhet e tyre",
  "chats.timerOn": "Bisedat e reja fillojnë me {length}",
  "chats.timerOff": "Bisedat e reja mbajnë mesazhet e tyre",
  "chats.timerNote": "Çdo bisedë mund ta ndryshojë kohëmatësin e vet nga ekrani i informacionit.",
  "chats.archive": "Arkivi",
  "chats.keepArchived": "Mbaj bisedat e arkivuara",
  "chats.keepArchivedOn": "Mesazhet e reja nuk i nxjerrin nga arkivi",
  "chats.keepArchivedOff": "Mesazhet e reja i kthejnë ato",
  "chats.showUpdates": "Shfaq përditësimet",
  "chats.showUpdatesOn": "Përditësimet shfaqen në listën e bisedave",
  "chats.showUpdatesOff": "Përditësimet janë fshehur nga lista e bisedave",
  "chats.links": "Lidhjet",
  "chats.linkPreviews": "Pamjet paraprake të lidhjeve",
  "chats.linkPreviewsOn": "Karta për lidhjet në internet në biseda",
  "chats.linkPreviewsOff": "Pa karta, dhe asgjë nuk merret për lidhjet që dërgoni",
  "chats.voiceTranscripts": "Transkriptet e mesazheve zanore",
  "chats.voiceTranscriptsOn": "Mesazhet zanore marrin një version të shkruar, të dërguar bashkë me to.",
  "chats.voiceTranscriptsOff": "Mesazhet zanore dërgohen pa një version të shkruar.",
  "chats.voiceTranscriptsNote": "Chrome dhe Edge e dërgojnë audion te shërbimi i tyre i të folurit. Shfletuesit e tjerë nuk dërgojnë tekst.",
  "chats.linkPreviewsNote": "Serveri i Parley e merr çdo link një herë për të bërë kartën e tij.",
  "chats.history": "Historiku",
  "chats.clearAll": "Pastro të gjitha bisedat",
  "chats.clearAllSub": "Zbraz çdo bisedë. Bisedat mbeten në listën tuaj.",
  "chats.clearAllTitle": "Të pastrohen të gjitha bisedat?",
  "chats.clearAllBody": "Çdo mesazh hiqet nga bisedat tuaja. Grupet dhe kontaktet mbeten.",
  "chats.clearAllAction": "Pastro të gjitha",
  "chats.cleared": "Të gjitha bisedat u pastruan",
  "locked.count_one": "{count} bisedë, e hapur me PIN-in tuaj",
  "locked.count_other": "{count} biseda, të hapura me PIN-in tuaj",
  "locked.none": "Asnjë nuk është i kyçur tani",
  "locked.start": "Kyçni një bisedë nga ekrani i saj i informacionit për të filluar",
  "locked.show": "Shfaq në listën e bisedave",
  "locked.showOn": "Një rresht në krye të Bisedave",
  "locked.showOff": "Hapini vetëm nga këtu",
  "locked.showLabel": "Shfaq bisedat e kyçura në listën e bisedave",
  "locked.changePin": "Ndrysho PIN-in",
  "locked.changePinSub": "PIN-i që hap çdo bisedë të kyçur",
  "locked.turnOff": "Çaktivizo kyçjen e bisedave",
  "locked.turnOffSub": "Zhkyç çdo bisedë dhe harron PIN-in",
  "locked.note": "Kyçja e bisedave i mban bisedat larg syve në ekranet tuaja dhe njoftimet e tyre nuk shfaqin emra apo tekst. Bisedat e kyçura janë të enkriptuara nga skaji në skaj si çdo bisedë tjetër; PIN-i thjesht i fsheh në këtë pajisje.",
  "locked.currentPin": "Shkruani PIN-in tuaj aktual",
  "locked.currentPinHint": "Ai që përdorni për të hapur bisedat e kyçura.",
  "locked.newPin": "Zgjidhni një PIN të ri",
  "locked.newPinHint": "4 deri në 6 shifra.",
  "locked.newPinAgain": "Shkruani sërish PIN-in e ri",
  "locked.pinChanged": "PIN-i u ndryshua",
  "locked.turnOffHint": "Çdo bisedë e kyçur kthehet te Bisedat, dhe PIN-i harrohet.",
  "locked.turnedOff": "Kyçja e bisedave është joaktive. Bisedat e kyçura janë kthyer te Bisedat.",
  "notify.desktopOn": "Njoftimet në desktop janë aktive",
  "notify.stayOff": "Njoftimet mbeten joaktive",
  "notify.pushOn": "Njoftimet janë aktive për këtë shfletues",
  "notify.pushOff": "Njoftimet janë joaktive për këtë shfletues",
  "notify.closedOn": "Aktive për këtë shfletues, edhe kur Parley është i mbyllur",
  "notify.closedOff": "Merrni mesazhe dhe telefonata në këtë shfletues kur Parley është i mbyllur",
  "notify.testAlert": "Dërgo një njoftim provë",
  "notify.testAlertSub": "Dërgon nga një në çdo pajisje tënde",
  "notify.testAlertOff": "Aktivizo së pari njoftimet më lart",
  "notify.testAlertSend": "Dërgo",
  "notify.testSent": "Njoftimi provë u dërgua. Duhet të arrijë brenda disa sekondave.",
  "notify.testNone": "Asnjë pajisje nuk është konfiguruar ende për njoftimet.",
  "notify.testBody": "Njoftimet funksionojnë në këtë pajisje.",
  "notify.blocked": "Bllokuar te cilësimet e faqeve të shfletuesit tuaj",
  "notify.closedUnsupported": "Ky shfletues nuk mund të shfaqë njoftime kur Parley është i mbyllur",
  "notify.messages": "Mesazhet",
  "notify.messagesSub": "Mesazhe të reja në bisedat me dy persona",
  "notify.groups": "Grupet",
  "notify.groupsSub": "Mesazhe të reja në grupe dhe njoftime",
  "notify.calls": "Telefonatat",
  "notify.callsSub": "Telefonata zanore dhe video hyrëse",
  "clockOff": "Ora e pajisjes suaj është {minutes} minuta e gabuar, kështu që oraret e mesazheve që dërgoni mund të jenë të pasakta. Aktivizoni datën dhe orën automatike te cilësimet e pajisjes.",
  "appLock.title": "Kyçja e aplikacionit",
  "appLock.note": "Kërkon një PIN për të hapur Parley në këtë pajisje. Nuk është kyçja e telefonit tuaj. Ruhet vetëm në këtë pajisje dhe kyç ekranin; bisedat qëndrojnë ashtu si janë.",
  "appLock.onSub": "Aktive. Parley kërkon PIN-in e vet pasi të jeni larguar për një kohë",
  "appLock.offSub": "Joaktive. Parley hapet pa PIN",
  "appLock.setTitle": "Aktivizo kyçjen e aplikacionit",
  "appLock.turnOn": "Aktivizo",
  "appLock.on": "Kyçja e aplikacionit është aktive",
  "appLock.off": "Kyçja e aplikacionit është joaktive",
  "appLock.change": "Ndrysho PIN-in",
  "appLock.changeSub": "Zgjidhni një PIN të ri për kyçjen e aplikacionit",
  "appLock.changed": "PIN-i i kyçjes së aplikacionit u ndryshua",
  "appLock.turnOff": "Çaktivizo kyçjen e aplikacionit",
  "appLock.offHint": "Shkruani PIN-in e kyçjes së aplikacionit për ta çaktivizuar",
  "appLock.after": "Kyç pas",
  "appLock.now": "Menjëherë",
  "appLock.oneMinute": "1 minutë larg",
  "appLock.fiveMinutes": "5 minuta larg",
  "appLock.newPin": "PIN i ri",
  "appLock.newPinHint": "4 deri në 6 shifra",
  "appLock.again": "Shkruajeni përsëri",
  "appLock.currentPin": "PIN-i aktual",
  "appLock.currentPinHint": "PIN-i që përdorni tani",
  "appLock.enter": "Shkruani PIN-in tuaj",
  "appLock.lockedHint": "4 deri në 6 shifra",
  "appLock.lockedTitle": "Parley është i kyçur",
  "appLock.lockedSub": "Shkruani PIN-in e kyçjes së aplikacionit për ta hapur",
  "appLock.unlock": "Zhbllokoje",
  "appLock.biometric": "Zhbllokoje me gjurmën e gishtit ose fytyrën",
  "appLock.useBiometric": "Përdor gjurmën e gishtit ose fytyrën",
  "appLock.biometricReason": "Zhbllokoje Parley",
  "import.media.clear": "Pastro mediat",
  "import.media.clearTitle": "Të fshihet media nga të gjitha pajisjet e tua?",
  "import.media.clearText": "Fotot, videot dhe skedarët e kësaj bisede do të hiqen nga të gjitha pajisjet e tua. Mesazhet mbeten.",
  "import.media.clearConfirm": "Pastro mediat",
  "import.media.cleared": "Media u fshi",
  "chats.callLog": "Historiku i telefonatave",
  "chats.fullQuality": "Dërgo fotografitë në cilësi të plotë",
  "chats.fullQualitySub": "Fotografitë ruajnë madhësinë dhe detajet",
  "chats.callLogOff": "Historiku i telefonatave ruhet derisa të fshihet",
  "chats.callLogOn": "Regjistrimet e telefonatave fshihen pas {length}",
  "chats.callLogNote": "Telefonatat më të vjetra fshihen automatikisht.",
  "notify.reactions": "Reagime",
  "notify.reactionsSub": "Kur dikush reagon ndaj mesazhit tuaj",
  "notify.previews": "Shfaq paraprakisht",
  "notify.previewsSub": "Shfaq tekstin e mesazheve të reja në njoftim",
  "notify.sounds": "Tingujt",
  "notify.soundsSub": "Një tingull me çdo njoftim",
  "notify.permGranted": "Aktive ndërsa Parley është i hapur në një skedë tjetër",
  "notify.permUnsupported": "Nuk mbështetet në këtë shfletues",
  "notify.permDefault": "Lejoni njoftimet të shfaqen kur jeni diku tjetër",
  "notify.desktop": "Njoftimet në desktop",
  "notify.allow": "Lejo",
  "notify.on": "Aktiv",
  "notify.off": "Joaktiv",
  "notify.closed": "Njoftimet kur Parley është i mbyllur",
  "notify.sendFor": "Më dërgo njoftime për",
  "notify.tone": "Tingulli i mesazhit",
  "notify.play": "Luaj {tone}",
  "notify.toneOn": "Luhet kur arrin një mesazh ndërsa Parley është i hapur, përveç rasteve kur ajo bisedë është në ekran ose e heshtur.",
  "notify.toneOff": "Tingujt janë joaktivë, ndaj mesazhet arrijnë në heshtje. Aktivizoni Tingujt më lart për ta dëgjuar këtë ton.",
  "notify.footer": "Njoftimet në desktop shfaqen ndërsa Parley është i hapur në një skedë në sfond. Njoftimet kur Parley është i mbyllur caktohen për çdo shfletues. Në iPhone dhe iPad, shtoni së pari Parley në ekranin tuaj kryesor, pastaj aktivizoni ato atje.",
  "tone.glass": "Qelq",
  "tone.glassHint": "Dy prekje të ndritshme",
  "tone.pop": "Pop", // en
  "tone.popHint": "Një pulsim i shpejtë në rritje",
  "tone.chime": "Zile",
  "tone.chimeHint": "Tre nota në rritje",
  "tone.drop": "Pikë",
  "tone.dropHint": "Një pikë uji që bie",
  "tone.silent": "Pa zë",
  "tone.silentHint": "Pa zë",
  "storage.saved": "Ruajtur për llogarinë tuaj",
  "storage.chats": "Bisedat",
  "storage.texts": "Mesazhet me tekst",
  "storage.media": "Foto, mesazhe zanore dhe ngjitëse",
  "storage.documents": "Dokumentet",
  "storage.none": "Asnjë",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "Statuset",
  "storage.statusesValue": "{mine} tuajat · {others} nga të tjerët",
  "storage.calls": "Hyrjet e regjistrit të telefonatave",
  "storage.note": "Bisedat ndodhen në serverin e Parley, ndaj çdo pajisje ku hyni i shfaq ato.",
  "storage.sent": "U dërgua",
  "storage.received": "U mor",
  "storage.mediaSent": "Foto, video, mesazhe zanore dhe skedarë të dërguar",
  "storage.mediaReceived": "Foto, video, mesazhe zanore dhe skedarë të marrë",
  "storage.lessData": "Përdor më pak të dhëna për telefonata",
  "storage.lessDataOn": "Cilësi më e ulët, më pak të dhëna",
  "storage.lessDataOff": "Cilësi e plotë",
  "storage.lessDataNote": "Ul cilësinë e telefonatave që ato të përdorin më pak të dhëna mobile.",
  "storage.usage": "Përdorimi i rrjetit",
  "storage.usageNote": "Numërohet që nga {date}. Telefonatat nuk përfshihen.",
  "storage.resetUsage": "Rivendos statistikat",
  "storage.power": "Kursim energjie",
  "storage.powerOff": "Joaktiv",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Automatik",
  "storage.powerNote": "Ndalon pjesën më të madhe të lëvizjes dhe imazheve që Parley të përdorë më pak bateri.",
  "storage.powerAutoNote": "Aktivizohet vetë kur bateria është nën {percent} dhe nuk po ngarkohet.",
  "storage.powerAutoNow": "Aktiv tani: bateria është në {percent}.",
  "storage.powerAutoUnknown": "Ky shfletues nuk tregon sa e ngarkuar është bateria, ndaj Automatik mbetet joaktiv këtu.",
  "a11y.motion": "Lëvizja dhe kontrasti",
  "a11y.reduceMotion": "Zvogëlo lëvizjen",
  "a11y.reduceMotionSub": "Fik shumicën e animacioneve",
  "a11y.highContrast": "Kontrast i lartë",
  "a11y.highContrastSub": "Kufij dhe tekst më të theksuar",
  "a11y.textSize": "Madhësia e tekstit",
  "a11y.sizeDefault": "Standarde",
  "a11y.sizeLarger": "Më e madhe",
  "a11y.sizeLargest": "Më e madhja",
  "a11y.textNote": "Teksti rritet në të gjithë aplikacionin.",
  "help.setupSub": "Emri dhe fotoja juaj, bisedat për t’i sjellë dhe njoftimet",
  "help.shortcutsSub": "Kërkimi, biseda e re, arkivi, dërgimi",
  "help.questions": "Pyetjet e zakonshme",
  "help.q1": "Si gjej dikë?",
  "help.a1": "Prekni butonin e shkrimit te Bisedat dhe kërkoni me emër, emër përdoruesi ose numër telefoni. Dikush shfaqet vetëm nëse ka një llogari në Parley.",
  "help.q2": "Si nis një grup?",
  "help.a2": "Prekni butonin e shkrimit, zgjidhni Grup i ri, zgjidhni persona, pastaj vendosni një emër.",
  "help.q3": "Çfarë janë komunitetet?",
  "help.a3": "Një komunitet mban një kanal njoftimesh ku postojnë vetëm administratorët e tij, dhe çdo grup që nisin anëtarët e tij. Bashkohuni me një te Komunitetet.",
  "help.q4": "Si funksionojnë telefonatat e planifikuara?",
  "help.a4": "Hapni Telefonata dhe prekni Planifiko, ose prekni Planifiko te informacioni i dikujt. Zgjidhni kë, një ditë dhe një orë. Parley ju kujton pesë minuta përpara dhe telefonata nis nga karta e saj te Të ardhshme.",
  "help.q5": "Si funksionojnë telefonatat e grupit?",
  "help.a5": "Prekni butonin e telefonatës në një grup. Një telefonatë zanore ose me video u bie të gjithëve në grup që janë të lirë; një bisedë zanore nuk i bie askujt dhe të tjerët bashkohen kur të duan. Kushdo në grup mund të bashkohet me një telefonatë në vazhdim nga shiriti në krye të bisedës. Deri në 64 persona.",
  "help.q6": "Si fsheh një bisedë?",
  "help.a6": "Hapni ekranin e saj të informacionit dhe aktivizoni Kyçjen e bisedës. Ajo kalon te Bisedat e kyçura në krye të Bisedave, që hapen me PIN-in tuaj.",
  "help.version": "Parley {version}", // en
  "home.pick": "Zgjidhni një seksion për të parë dhe ndryshuar cilësimet e tij.",
  "chats.theme": "Tema e bisedës",
  "wallpaper.plain": "E thjeshtë",
  "wallpaper.photo": "Foto juaj",
  "wallpaper.upload": "Ngarko foto",
  "wallpaper.change": "Ndrysho foton",
  "wallpaper.uploading": "Po ngarkohet fotoja…",
  "wallpaper.photoSet": "Fotoja u vendos si temë bisede",
  "wallpaper.photoRemoved": "Fotoja u hoq",
  "wallpaper.remove": "Hiq fotonë",
  "privacy.seen": "Çfarë shohin të tjerët",
  "privacy.seenNote": "Kontaktet e mia janë personat me të cilët keni biseduar ose telefonuar.",
  "privacy.everyoneSub": "Kushdo në Parley",
  "privacy.contactsSub": "Persona me të cilët keni biseduar ose telefonuar",
  "privacy.hiddenSub": "Fshehur nga të gjithë",
  "privacy.noAddSub": "Askush nuk mund t’ju shtojë",
  "privacy.photoNote": "Personat që nuk mund ta shohin foton tuaj shohin inicialet tuaja.",
  "privacy.blockedTitle": "Të bllokuar",
  "privacy.blockedNote": "Personat e bllokuar nuk mund t’ju shkruajnë, t’ju telefonojnë ose të shohin profilin tuaj.",
  "privacy.howToBlock": "Për të bllokuar dikë, hapni informacionin e bisedës së tij.",
  "privacy.unblock": "Zhblloko",
  "privacy.unblockName": "Zhblloko {name}",
  "notify.style": "Stili i njoftimit",
  "home.invite": "Fto një shok",
  "home.inviteSub": "Dërgo te dikush lidhjen e Parley",
  "home.inviteText": "Bashkohu me mua në Parley",
  "help.feedbackSub": "Thuaji ekipit çfarë funksionon dhe çfarë jo",
  "help.privacy": "Politika e privatësisë",
  "help.privacySub": "Si e trajton Parley të dhënat e tua",
  "section.manageStorage": "Menaxho hapësirën ruajtëse",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "Kur është çaktivizuar, fotot zvogëlohen para se të dërgohen.",
  "storage.device": "Në këtë pajisje",
  "storage.manage": "Menaxho hapësirën ruajtëse",
  "storage.manageSub": "{size} media në këtë pajisje",
  "storage.manageSubNone": "Ende nuk ka media në këtë pajisje",
  "storage.network": "Rrjeti",
  "autoDownload.title": "Shkarkimi automatik i medias",
  "autoDownload.mobile": "Kur përdorni të dhëna mobile",
  "autoDownload.wifi": "Kur jeni të lidhur me Wi-Fi",
  "autoDownload.none": "Pa media",
  "autoDownload.all": "Të gjitha mediat",
  "autoDownload.photos": "Foto",
  "autoDownload.audio": "Audio", // en
  "autoDownload.videos": "Video",
  "autoDownload.documents": "Dokumente",
  "autoDownload.audioSub": "Mesazhe zanore dhe skedarë audio",
  "autoDownload.documentsSub": "Mbahen në këtë pajisje, ndaj hapen menjëherë",
  "autoDownload.note": "Mediat tuaja shfaqen gjithmonë. Kompjuterët llogariten gjithmonë si Wi-Fi.",
  "autoDownload.sheetNote": "Ç’është e shënuar shkarkohet vetë në këtë rrjet. Çdo gjë tjetër pret një prekje.",
  "quality.title": "Cilësia e ngarkimit të medias",
  "quality.row": "Foto dhe video",
  "quality.standard": "Cilësi standarde",
  "quality.standardSub": "Më të vogla dhe më të shpejta për t’u dërguar, më të mirat për të dhëna mobile",
  "quality.hd": "Cilësi HD",
  "quality.hdSub": "Më të qarta dhe rreth katër herë më të mëdha",
  "quality.note": "Çdo foto dhe video mund të shkojë prapë në mënyrën tjetër: prekni HD para se ta dërgoni.",
  "manage.onDevice": "Media në këtë pajisje",
  "manage.legendMedia": "Media", // en
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Hapësira që ky shfletues i jep Parley: {media} media, {other} të dhëna të tjera, {free} e lirë",
  "manage.honest": "Fshirja këtu çliron hapësirë vetëm në këtë pajisje. Skedarët shkarkohen përsëri kur i hapni.",
  "manage.review": "Shqyrto dhe fshi elementë",
  "manage.large": "Më të mëdha se 5 MB",
  "manage.chats": "Bisedat",
  "manage.statuses": "Përditësimet e statusit",
  "manage.other": "Other media",
  "manage.otherSub": "Nga biseda që ky shfletues nuk i ka hapur së fundmi",
  "manage.count_one": "{count} skedar · {size}",
  "manage.count_other": "{count} skedarë · {size}",
  "manage.files_one": "{count} skedar",
  "manage.files_other": "{count} skedarë",
  "manage.emptyTitle": "Ende nuk mbahet asgjë këtu",
  "manage.emptyText": "Media që hapni mbahet në këtë pajisje, ndaj nuk shkarkohet kurrë dy herë.",
  "manage.sort": "Rendit",
  "manage.largest": "Më të mëdhatë",
  "manage.newest": "Më të rejat",
  "manage.selectAll": "Zgjidh të gjitha",
  "manage.selectNone": "Mos zgjidh asnjë",
  "manage.selected_one": "{count} e zgjedhur · {size}",
  "manage.selected_other": "{count} të zgjedhura · {size}",
  "manage.delete": "Fshi nga kjo pajisje",
  "manage.deleteTitle_one": "Të fshihet {count} skedar nga kjo pajisje?",
  "manage.deleteTitle_other": "Të fshihen {count} skedarë nga kjo pajisje?",
  "manage.deleteBody": "Mbeten në bisedë. Shkarkohen përsëri nga serveri i Parley kur i hapni.",
  "manage.freeUp": "Liro hapësirë",
  "manage.freeUpTitle": "Të çlirohen {size}?",
  "manage.freeUpBody": "Mesazhet mbeten. Fotot, videot, mesazhet zanore dhe dokumentet e kësaj bisede largohen nga kjo pajisje dhe shkarkohen përsëri kur i hapni.",
  "manage.freed": "U çliruan {size}",
  "manage.pick": "Zgjidh {name}",
  "manage.chatEmpty": "Asgjë nga kjo bisedë nuk është në këtë pajisje",
  "manage.back": "Kthehu te Menaxho hapësirën ruajtëse",
  "manage.file": "Skedar",
  "section.payments": "Pagesat",
  "home.paymentsSub": "UPI ID-ja juaj për kërkesat për pagesë",
  "payments.yourId": "UPI ID-ja juaj",
  "payments.idLabel": "UPI ID", // en
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "Shkruani një UPI ID si name@bank.",
  "payments.nameLabel": "Emri i shfaqur për paguesit",
  "payments.sealedNote": "E mbyllur për pajisjet tuaja. Të tjerët e shohin vetëm në kartat e pagesës që u dërgoni.",
  "payments.saved": "UPI ID u ruajt",
  "payments.cantSave": "Kjo pajisje nuk e ruan dot ende. Hapni Parley në një nga pajisjet tuaja të tjera, pastaj provoni përsëri.",
  "payments.emptyTitle": "Shtoni UPI ID-në tuaj",
  "payments.emptyBody": "Që njerëzit të mund t’ju paguajnë nga një kërkesë pagese, në aplikacionin e tyre UPI. Është e mbyllur për pajisjet tuaja; të tjerët e shohin vetëm në kartat që u dërgoni.",
  "payments.add": "Shto UPI ID",
  "payments.change": "Ndrysho UPI ID",
  "payments.shownAs": "Shfaqet si {name}",
  "payments.idNote": "Kërkesat për pagesë që dërgoni mbartin këtë UPI ID, të mbyllur në kartë.",
  "payments.showQr": "Shfaq QR-në time UPI",
  "payments.showQrSub": "Një kod që kushdo mund ta skanojë për t’ju paguar",
  "payments.qrLabel": "Kod QR UPI për të paguar {name}",
  "payments.qrScan": "Skanojeni me çdo aplikacion UPI për të paguar",
  "payments.remove": "Hiq UPI ID",
  "payments.removeTitle": "Të hiqet UPI ID-ja juaj?",
  "payments.removeBody": "Hiqet nga të gjitha pajisjet tuaja. Kartat që keni dërguar tashmë e mbajnë UPI ID-në që mbartin.",
  "payments.lockedTitle": "Ruajtur në pajisjet tuaja të tjera",
  "payments.lockedSub": "E mbyllur që ta lexojnë vetëm pajisjet tuaja",
  "payments.lockedNote": "Shfaqet këtu sapo një nga pajisjet tuaja të tjera me Parley të hapur t’i dërgojë këtij çelësin.",
  "payments.lockedForm": "UPI ID-ja juaj e ruajtur është e mbyllur për pajisjet tuaja të tjera dhe nuk mund të lexohet ende këtu. Hapni Parley në njërën prej tyre, ose shkruajeni këtu.",
  "payments.howTitle": "Si funksionojnë pagesat",
  "payments.how1": "Bashkëngjit → Pagesë në një bisedë i kërkon dikujt të paguajë, ndan një faturë në një grup, ose paguan dikë. Paguaj me UPI hap aplikacionin UPI të vetë paguesit me shumën të plotësuar; në kompjuter shfaq një kod QR UPI për t’u skanuar.",
  "payments.how2": "Parley nuk lëviz para dhe nuk i sheh pagesat. “E pagova” dhe “E marrë” janë ato që njerëzit prekin në kartë, ndaj kontrolloni aplikacionin tuaj UPI ose bankën për t’u siguruar.",
  "payments.how3": "Kartat janë të enkriptuara nga skaji në skaj: serveri nuk e sheh kurrë shumën, shënimin ose UPI ID-në e askujt.",
  "import.auto": "Çdo bisedë në skedar hyn menjëherë. Parley e gjen emrin tuaj në secilën.",
  "import.source.whatsapp": "Zgjidhni .zip ose .txt që keni eksportuar",
  "import.source.telegram": "Zgjidhni result.json që keni eksportuar",
  "chatBackup.downloaded": "U shkarkua",
  "chats.callLogKeep": "Mbaji derisa të fshihen",
  "chats.callLogKeepSub": "Telefonatat mbeten derisa t’i fshini.",
  "chats.callLogDay": "1 ditë",
  "chats.callLogDaySub": "Telefonatat fshihen pas një dite.",
  "chats.callLogWeek": "1 javë",
  "chats.callLogWeekSub": "Telefonatat fshihen pas një jave.",
  "chats.callLogQuarter": "3 muaj",
  "chats.callLogQuarterSub": "Telefonatat fshihen pas tre muajsh.",
  "data.downloadAction": "Shkarko",
  "data.started": "Shkarkimi filloi",
  "data.preparing": "Po përgatitet shkarkimi juaj",
  "notify.status": "Statusi",
  "notify.statusSub": "Njoftime kur dikush ju përmend në një përditësim statusi",
  "notify.outgoingSound": "Zë për mesazhet dalëse",
  "notify.outgoingSoundSub": "Luan tonin e bisedës kur dërgoni një mesazh",
  "security.title": "Siguria",
  "security.notify": "Njoftimet e sigurisë",
  "appearance.themeAuto": "Automatik",
  "appearance.themeNote": "Automatik ndjek cilësimin e telefonit tuaj për temë të çelët ose të errët.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "Merrni një njoftim në pajisjet tuaja të tjera kur llogaria juaj hyn diku të re.",
  "security.alertTitle": "Hyrje e re në llogarinë tuaj",
  "security.alertBody": "{device}. Nëse nuk ishit ju, nxirreni nga Cilësimet → Pajisjet e lidhura.",
  "strict.group": "Modaliteti i rreptë",
  "strict.title": "Modaliteti i rreptë",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "Për këdo që mund të jetë shënjestër: gazetarë, aktivistë, figura publike ose dikë që po ngacmohet.",
  "strict.onNote": "Cilësimet që ndryshoi mbahen aq kohë sa është aktive. Kur e çaktivizoni, kthehen siç ishin.",
  "strict.held": "Këtë e cakton modaliteti i rreptë. Çaktivizojeni për ta ndryshuar.",
  "strict.heldShort": "Joaktiv derisa modaliteti i rreptë është aktiv",
  "strict.askTitle": "Të aktivizohet modaliteti i rreptë?",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "Njoftimet e sigurisë mbeten aktive",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "Aktivizo",
  "strict.turnedOn": "Modaliteti i rreptë është aktiv",
  "strict.turnedOff": "Modaliteti i rreptë është çaktivizuar. Cilësimet tuaja u kthyen siç ishin.",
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
