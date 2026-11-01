import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const sq: Translation<typeof en> = {
  "appLock.biometric": "Zhbllokoje me gjurmën e gishtit ose fytyrën",
  "appLock.useBiometric": "Përdor gjurmën e gishtit ose fytyrën",
  "appLock.biometricReason": "Zhbllokoje Parley",
  "import.media.clear": "Pastro mediat",
  "import.media.clearTitle": "Të fshihet media nga të gjitha pajisjet e tua?",
  "import.media.clearText": "Fotot, videot dhe skedarët e kësaj bisede do të hiqen nga të gjitha pajisjet e tua. Mesazhet mbeten.",
  "import.media.clearConfirm": "Pastro mediat",
  "import.media.cleared": "Media u fshi",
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
  "chats.showUpdates": "Shfaq përditësimet",
  "chats.showUpdatesOn": "Përditësimet shfaqen në listën e bisedave",
  "chats.showUpdatesOff": "Përditësimet janë fshehur nga lista e bisedave",
  "notify.testAlert": "Dërgo një njoftim provë",
  "notify.testAlertSub": "Dërgon nga një në çdo pajisje tënde",
  "notify.testAlertOff": "Aktivizo së pari njoftimet më lart",
  "notify.testAlertSend": "Dërgo",
  "notify.testSent": "Njoftimi provë u dërgua. Duhet të arrijë brenda disa sekondave.",
  "notify.testNone": "Asnjë pajisje nuk është konfiguruar ende për njoftimet.",
  "notify.testBody": "Njoftimet funksionojnë në këtë pajisje.",
  "privacy.messagesQuestion": "Kush mund t’ju shkruajë",
  "privacy.messagesNote": "Someone who can’t message you is told when they try to start a chat.", // en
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
  back: "Kthehu te cilësimet",
  title: "Cilësimet",
  "section.account": "Llogaria",
  "section.privacy": "Privatësia",
  "section.devices": "Pajisjet e lidhura",
  "section.chats": "Bisedat",
  "section.notifications": "Njoftimet",
  "section.appearance": "Appearance preferences", // en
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
  "twoStep.setupText": "Add this key to an authenticator app, then enter the six-digit code it shows.", // en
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
  "privacy.lastSeenNote": "Choosing Nobody also hides other people’s last-seen times from you.", // en
  "privacy.photo": "Foto e profilit",
  "privacy.photoQuestion": "Kush mund ta shohë foton tuaj të profilit",
  "privacy.about": "Rreth",
  "privacy.aboutQuestion": "Kush mund ta shohë rreshtin tuaj “rreth”",
  "privacy.groups": "Grupet",
  "privacy.groupsQuestion": "Kush mund t’ju shtojë në grupe",
  "privacy.groupsNote": "Anyone who can’t add you can send you a link to join instead.", // en
  "privacy.calls": "Telefonatat",
  "privacy.silenceCalls": "Heshtni telefonuesit e panjohur",
  "privacy.silenceCallsSub": "They don’t ring and show as missed calls.", // en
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
  "chats.timerNote": "Each chat can change its own timer from its info screen.", // en
  "chats.archive": "Arkivi",
  "chats.keepArchived": "Mbaj bisedat e arkivuara",
  "chats.keepArchivedOn": "Mesazhet e reja nuk i nxjerrin nga arkivi",
  "chats.keepArchivedOff": "Mesazhet e reja i kthejnë ato",
  "chats.links": "Lidhjet",
  "chats.linkPreviews": "Pamjet paraprake të lidhjeve",
  "chats.linkPreviewsOn": "Karta për lidhjet në internet në biseda",
  "chats.linkPreviewsOff": "Pa karta, dhe asgjë nuk merret për lidhjet që dërgoni",
  "chats.voiceTranscripts": "Transkriptet e mesazheve zanore",
  "chats.voiceTranscriptsOn": "Mesazhet zanore marrin një version të shkruar, të dërguar bashkë me to.",
  "chats.voiceTranscriptsOff": "Mesazhet zanore dërgohen pa një version të shkruar.",
  "chats.voiceTranscriptsNote": "Chrome and Edge send the audio to their speech service. Other browsers send no text.", // en
  "chats.linkPreviewsNote": "Parley’s server fetches each link once to make its card.", // en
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
  "notify.blocked": "Bllokuar te cilësimet e faqeve të shfletuesit tuaj",
  "notify.closedUnsupported": "Ky shfletues nuk mund të shfaqë njoftime kur Parley është i mbyllur",
  "notify.messages": "Mesazhet",
  "notify.messagesSub": "Mesazhe të reja në bisedat me dy persona",
  "notify.groups": "Grupet",
  "notify.groupsSub": "Mesazhe të reja në grupe dhe njoftime",
  "notify.calls": "Telefonatat",
  "notify.callsSub": "Telefonata zanore dhe video hyrëse",
  "notify.previews": "Shfaq paraprakisht",
  "notify.previewsSub": "Show the text of new messages in the alert", // en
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
  "tone.pop": "Pop",
  "tone.popHint": "Një pulsim i shpejtë në rritje",
  "tone.chime": "Zile",
  "tone.chimeHint": "Tre nota në rritje",
  "tone.drop": "Pikë",
  "tone.dropHint": "Një pikë uji që bie",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Ruajtur për llogarinë tuaj",
  "storage.chats": "Bisedat",
  "storage.texts": "Mesazhet me tekst",
  "storage.media": "Foto, mesazhe zanore dhe ngjitëse",
  "storage.documents": "Dokumentet",
  "storage.none": "Asnjë",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Statuset",
  "storage.statusesValue": "{mine} tuajat · {others} nga të tjerët",
  "storage.calls": "Hyrjet e regjistrit të telefonatave",
  "storage.note": "Chats live on Parley’s server, so every device you sign in to shows them.", // en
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
  "help.shortcutsSub": "Kërkimi, biseda e re, arkivi, dërgimi",
  "help.questions": "Pyetjet e zakonshme",
  "help.q1": "Si gjej dikë?",
  "help.a1": "Prekni butonin e shkrimit te Bisedat dhe kërkoni me emër, emër përdoruesi ose numër telefoni. Dikush shfaqet vetëm nëse ka një llogari në Parley.",
  "help.q2": "Si nis një grup?",
  "help.a2": "Prekni butonin e shkrimit, zgjidhni Grup i ri, zgjidhni persona, pastaj vendosni një emër.",
  "help.q3": "Çfarë janë komunitetet?",
  "help.a3": "Një komunitet mban një kanal njoftimesh ku postojnë vetëm administratorët e tij, dhe çdo grup që nisin anëtarët e tij. Bashkohuni me një te Komunitetet.",
  "help.q4": "Si funksionojnë telefonatat e planifikuara?",
  "help.q5": "Si funksionojnë telefonatat e grupit?",
  "help.q6": "Si fsheh një bisedë?",
  "help.a6": "Hapni ekranin e saj të informacionit dhe aktivizoni Kyçjen e bisedës. Ajo kalon te Bisedat e kyçura në krye të Bisedave, që hapen me PIN-in tuaj.",
  "help.version": "Parley {version}",
  "home.pick": "Zgjidhni një seksion për të parë dhe ndryshuar cilësimet e tij.",
  // Settings → Chats and the chat-theme sheet (pickers.tsx): the theme row, and a photo of your own as a theme.
  "chats.theme": "Tema e bisedës",
  "wallpaper.plain": "E thjeshtë",
  "wallpaper.photo": "Foto juaj",
  "wallpaper.upload": "Ngarko foto",
  "wallpaper.change": "Ndrysho foton",
  "wallpaper.uploading": "Po ngarkohet fotoja…",
  "wallpaper.photoSet": "Fotoja u vendos si temë bisede",
  "wallpaper.photoRemoved": "Fotoja u hoq",
  "wallpaper.remove": "Hiq fotonë",
  // Settings → Privacy: who sees what (each row opens its choices), and the people you’ve blocked.
  "privacy.seen": "Çfarë shohin të tjerët",
  "privacy.seenNote": "My contacts are people you’ve chatted or called with.", // en
  "privacy.everyoneSub": "Kushdo në Parley",
  "privacy.contactsSub": "Persona me të cilët keni biseduar ose telefonuar",
  "privacy.hiddenSub": "Fshehur nga të gjithë",
  "privacy.noAddSub": "Askush nuk mund t’ju shtojë",
  "privacy.photoNote": "Personat që nuk mund ta shohin foton tuaj shohin inicialet tuaja.",
  "privacy.blockedTitle": "Të bllokuar",
  "privacy.blockedNote": "Blocked people can’t message, call or see your profile.", // en
  "privacy.howToBlock": "Për të bllokuar dikë, hapni informacionin e bisedës së tij.",
  "privacy.unblock": "Zhblloko",
  "privacy.unblockName": "Zhblloko {name}",
  "notify.style": "Stili i njoftimit",
  "notify.reactions": "Reagime",
  "notify.reactionsSub": "Kur dikush reagon ndaj mesazhit tuaj",
  "chats.callLog": "Historiku i telefonatave",
  "chats.callLogNote": "Older calls are deleted automatically.", // en
  "chats.callLogOff": "Historiku i telefonatave ruhet derisa të fshihet",
  "chats.callLogOn": "Regjistrimet e telefonatave fshihen pas {length}",
  "chats.fullQuality": "Dërgo fotografitë në cilësi të plotë",
  "chats.fullQualitySub": "Fotografitë ruajnë madhësinë dhe detajet",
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
  "clockOff": "Ora e pajisjes suaj është {minutes} minuta e gabuar, kështu që oraret e mesazheve që dërgoni mund të jenë të pasakta. Aktivizoni datën dhe orën automatike te cilësimet e pajisjes.",
  "home.invite": "Fto një shok",
  "home.inviteSub": "Dërgo te dikush lidhjen e Parley",
  "home.inviteText": "Bashkohu me mua në Parley",
  "help.feedbackSub": "Thuaji ekipit çfarë funksionon dhe çfarë jo",
  "help.privacy": "Politika e privatësisë",
  "help.privacySub": "Si e trajton Parley të dhënat e tua",
  "storage.sent": "U dërgua",
  "storage.received": "U mor",
  "storage.mediaSent": "Foto, video, mesazhe zanore dhe skedarë të dërguar",
  "storage.mediaReceived": "Foto, video, mesazhe zanore dhe skedarë të marrë",
  "storage.lessData": "Përdor më pak të dhëna për telefonata",
  "storage.lessDataOn": "Cilësi më e ulët, më pak të dhëna",
  "storage.lessDataOff": "Cilësi e plotë",
  "storage.lessDataNote": "Lowers call quality so calls use less mobile data.", // en
  "storage.usage": "Përdorimi i rrjetit",
  "storage.usageNote": "Counted since {date}. Calls aren’t included.", // en
  "storage.resetUsage": "Reset statistics", // en
  "privacy.protectIp": "Mbro adresën IP në telefonata",
  "privacy.protectIpSub": "Calls go through Parley’s relay, so your IP address stays hidden.", // en
  "privacy.cameraEffects": "Lejo efektet e kamerës",
  "privacy.cameraEffectsSub": "Filters and backgrounds in video calls.", // en
  "privacy.callFiltering": "Telefonatat nga persona të panjohur",
  "privacy.callFilteringNote": "Calls from your contacts always ring.", // en
  "privacy.filterNever": "Bie zilja si zakonisht",
  "privacy.filterNeverSub": "Telefonatat nga kushdo që mund t’ju telefonojë bien zile si zakonisht.",
  "privacy.filterAsk": "Pyet pse po telefonojnë",
  "privacy.filterAskSub": "They say who they are and why they’re calling before it rings.", // en
  "help.setupSub": "Emri dhe fotoja juaj, bisedat për t’i sjellë dhe njoftimet",
  "help.a4": "Hapni Telefonata dhe prekni Planifiko, ose prekni Planifiko te informacioni i dikujt. Zgjidhni kë, një ditë dhe një orë. Parley ju kujton pesë minuta përpara dhe telefonata nis nga karta e saj te Të ardhshme.",
  "help.a5": "Prekni butonin e telefonatës në një grup. Një telefonatë zanore ose me video u bie të gjithëve në grup që janë të lirë; një bisedë zanore nuk i bie askujt dhe të tjerët bashkohen kur të duan. Kushdo në grup mund të bashkohet me një telefonatë në vazhdim nga shiriti në krye të bisedës. Deri në 16 persona.",
  "locked.note": "Kyçja e bisedave i mban bisedat larg syve në ekranet tuaja dhe njoftimet e tyre nuk shfaqin emra apo tekst. Bisedat e kyçura janë të enkriptuara nga skaji në skaj si çdo bisedë tjetër; PIN-i thjesht i fsheh në këtë pajisje.",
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
  "data.preparing": "Po përgatitet shkarkimi juaj",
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
