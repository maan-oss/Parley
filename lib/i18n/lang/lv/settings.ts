import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const lv: Translation<typeof en> = {
  "appLock.biometric": "Atbloķēt ar pirksta nospiedumu vai seju",
  "appLock.useBiometric": "Izmantot pirksta nospiedumu vai seju",
  "appLock.biometricReason": "Atbloķēt Parley",
  "import.media.clear": "Notīrīt multividi",
  "import.media.clearTitle": "Dzēst multividi no visām jūsu ierīcēm?",
  "import.media.clearText": "Šajā tērzēšanā esošie attēli, video un faili tiks noņemti no visām jūsu ierīcēm. Ziņas paliks.",
  "import.media.clearConfirm": "Notīrīt multividi",
  "import.media.cleared": "Multivide dzēsta",
  "import.contacts.title": "Kontakti no faila",
  "import.contacts.text": "Izmantojiet kontaktu failu (.vcf) no sava tālruņa, iCloud vai Google Contacts.",
  "import.contacts.choose": "Izvēlieties kontaktu failu",
  "import.contacts.count_zero": "{count} kontaktu ar numuru",
  "import.contacts.count_one": "{count} kontakts ar numuru",
  "import.contacts.count_other": "{count} kontakti ar numuru",
  "import.contacts.find": "Meklēt Parley",
  "import.contacts.error": "Šajā failā nav kontaktu ar numuru.",
  "import.row.title": "Importēt tērzēšanas",
  "import.row.sub": "Importēt tērzēšanas no WhatsApp vai Telegram",
  "import.title": "Importētās tērzēšanas",
  "import.empty.title": "Nav importētu tērzēšanu",
  "import.empty.text": "Importētās tērzēšanas ir šifrētas no gala līdz galam. Tās redzamas visās jūsu ierīcēs, un Parley tās nevar nolasīt.",
  "import.count_zero": "{count} ziņojumu",
  "import.count_one": "{count} ziņojums",
  "import.count_other": "{count} ziņojumi",
  "import.files_zero": "{count} failu",
  "import.files_one": "{count} fails",
  "import.files_other": "{count} faili",
  "import.choose": "Izvēlēties failu",
  "import.another": "Izvēlēties citu failu",
  "import.reading": "Notiek faila lasīšana…",
  "import.review.title": "Izvēlieties, ko importēt",
  "import.review.text": "Atzīmējiet tērzēšanas, ko importēt. Pēc tam katrā izvēlieties savu vārdu.",
  "import.review.me": "Kurš vārds ir jūsu?",
  "import.review.notSure": "Nezinu",
  "import.review.import_one": "Importēt {count} tērzēšanu",
  "import.review.import_other": "Importēt {count} tērzēšanas",
  "import.review.none": "Izvēlieties tērzēšanu",
  "import.saving": "Notiek importēšana… {done} / {total}",
  "import.done.title": "Tērzēšanas importētas",
  "import.done.text": "Tās ir šeit tagad, un tās nonāk jūsu citās ierīcēs, kad notiek sinhronizācija.",
  "import.missing_one": "{count} fails nebija eksportā, tāpēc to nevar parādīt.",
  "import.missing_other": "{count} faili nebija eksportā, tāpēc tos nevar parādīt.",
  "import.error.notExport": "Šis nav WhatsApp vai Telegram eksports.",
  "import.error.read": "Parley nevarēja nolasīt šo failu.",
  "import.viewer.note": "Šifrēts no gala līdz galam. Parley nevar nolasīt šīs tērzēšanas, un tās redzamas visās jūsu ierīcēs.",
  "import.syncing": "Notiek sūtīšana uz jūsu citām ierīcēm…",
  "import.media.missing": "Nav eksportā",
  "import.media.open": "Atvērt",
  "import.remove": "Noņemt tērzēšanu",
  "import.remove.title": "Noņemt šo tērzēšanu?",
  "import.remove.text": "Tas tiks noņemts no šīs ierīces un no jūsu citām ierīcēm. Jūsu eksporta fails nemainās.",
  "import.remove.confirm": "Noņemt",
  "import.how.title": "Kā eksportēt",
  "import.how.whatsapp": "WhatsApp atveriet tērzēšanu un izvēlieties Eksportēt tērzēšanu. Lai importētu fotoattēlus un balss ziņas, izvēlieties Iekļaut multividi, pēc tam saglabājiet failu.",
  "import.how.telegram": "Telegram Desktop izvēlieties Eksportēt tērzēšanas vēsturi un izvēlieties JSON. Pēc tam šeit izvēlieties šo failu.",
  "chats.showUpdates": "Rādīt atjauninājumus",
  "chats.showUpdatesOn": "Atjauninājumi tiek rādīti jūsu sarunu sarakstā",
  "chats.showUpdatesOff": "Atjauninājumi ir paslēpti no jūsu sarunu saraksta",
  "notify.testAlert": "Nosūtīt testa paziņojumu",
  "notify.testAlertSub": "Tiks nosūtīts pa vienam katrā no jūsu ierīcēm",
  "notify.testAlertOff": "Vispirms ieslēdziet augstāk esošos paziņojumus",
  "notify.testAlertSend": "Nosūtīt",
  "notify.testSent": "Testa paziņojums nosūtīts. Tam vajadzētu ierasties dažu sekunžu laikā.",
  "notify.testNone": "Vēl nav iestatīta neviena ierīce paziņojumiem.",
  "notify.testBody": "Paziņojumi šajā ierīcē darbojas.",
  "privacy.messagesQuestion": "Kas var jums rakstīt",
  "privacy.messagesNote": "Someone who can’t message you is told when they try to start a chat.", // en
  "privacy.noMessagesSub": "Neviens nevar sākt tērzēšanu ar jums",
  "backup.sub": "Glabājiet savas ziņas failā, ko var atvērt tikai ar jūsu paroles frāzi",
  "backup.saveTitle": "Saglabāt dublējumu",
  "backup.saveBody": "Parley ieraksta ziņas, ko šī pārlūkprogramma ir nolasījusi, vienā failā un šifrē to ar jūsu paroles frāzi. Parley šo failu neglabā. Ja pazaudēsiet paroles frāzi, dublējumu nevarēs atvērt.",
  "backup.passphrase": "Paroles frāze",
  "backup.again": "Ierakstiet vēlreiz",
  "backup.save": "Saglabāt dublējumu",
  "backup.saving": "Veido dublējumu…",
  "backup.saved_one": "Dublējums saglabāts. Ziņu skaits: {count}.",
  "backup.saved_other": "Dublējums saglabāts. Ziņu skaits: {count}.",
  "backup.restoreTitle": "Atjaunot dublējumu",
  "backup.restoreBody": "Izvēlieties dublējuma failu un ievadiet tā paroles frāzi. Ziņas atgriezīsies šajā pārlūkprogrammā, un lapa tiks pārlādēta.",
  "backup.file": "Dublējuma fails",
  "backup.restore": "Atjaunot",
  "backup.restoring": "Atjauno…",
  "backup.restored_one": "Atjaunots. Ziņu skaits: {count}. Notiek lapas pārlāde…",
  "backup.restored_other": "Atjaunots. Ziņu skaits: {count}. Notiek lapas pārlāde…",
  back: "Atpakaļ uz iestatījumiem",
  title: "Iestatījumi",
  "section.account": "Konts",
  "section.privacy": "Privātums",
  "section.devices": "Saistītās ierīces",
  "section.chats": "Tērzēšanas",
  "section.notifications": "Paziņojumi",
  "section.appearance": "Appearance preferences", // en
  "section.accessibility": "Pieejamība",
  "section.storage": "Jūsu dati",
  "section.help": "Palīdzība un par",
  "section.notFound": "Nav atrasts",
  "section.missing": "Šāda iestatījumu lapa nepastāv.",
  "appearance.theme": "Motīvs",
  "appearance.themeLight": "Gaišs",
  "appearance.themeDark": "Tumšs",
  "appearance.languageHint": "Izvēlnes un etiķetes mainās uzreiz. Ziņas paliek valodā, kurā tās tika uzrakstītas.",
  "home.aboutEmpty": "Pievienojiet īsu aprakstu",
  "home.accountSub": "Fotoattēls, vārds, lietotājvārds, tālrunis, parole, jūsu dati",
  "home.privacySub": "Pēdējo reizi redzēts, fotoattēls, apraksts, grupas, statuss, lasīšanas apliecinājumi, bloķētās personas",
  "home.devicesSub": "Kur esat pierakstīts, saistīt jaunu ierīci",
  "home.chatsSub": "Jaunās tērzēšanas, arhīvs, multivide, slēgtās tērzēšanas",
  "home.notificationsSub": "Ziņas, grupas, zvani, ziņu signāls",
  "home.accessibilitySub": "Kustība, teksta izmērs, kontrasts",
  "home.helpSub": "Jautājumi, tastatūras saīsnes, ko Parley vēl nedara",
  "home.signOut": "Izrakstīties",
  "home.signingOut": "Izraksta…",
  "home.signOutTitle": "Izrakstīties no Parley?",
  "home.signOutBody": "Šī pārlūkprogramma aizmirsīs jūsu tērzēšanas un atslēgas. Jūs jebkurā laikā varat pierakstīties atkal.",
  "home.signOutAction": "Izrakstīties",
  "home.signedInAs": "Pierakstīts kā {handle}",
  "account.photoUpdated": "Profila fotoattēls atjaunināts",
  "account.photoRemoved": "Profila fotoattēls noņemts",
  "account.name": "Vārds",
  "account.about": "Apraksts",
  "account.saveProfile": "Saglabāt profilu",
  "account.profileSaved": "Profils saglabāts",
  "account.saving": "Saglabā…",
  "profile.editName": "Rediģēt vārdu",
  "profile.editAbout": "Rediģēt aprakstu",
  "profile.addAbout": "Pievienojiet rindiņu par sevi",
  "profile.hint": "Pieskarieties savam vārdam, aprakstam vai baneram, lai to mainītu.",
  "profile.bannerUpdated": "Baneris atjaunināts",
  "profile.bannerRemoved": "Baneris noņemts",
  "bump.open": "Piesitiet, lai kopīgotu",
  "bump.title": "Piesitiet, lai kopīgotu",
  "bump.listenTitle": "Savieniet tālruņus kopā",
  "bump.timeout": "Neviens tālrunis nenonāca pietiekami tuvu",
  "bump.again": "Mēģināt vēlreiz",
  "bump.noSound": "Šī pārlūkprogramma nevar kopīgot ar skaņas palīdzību",
  "bump.micOff": "Atļaujiet Parley piekļuvi mikrofonam, lai varētu piesist",
  "bump.save": "Saglabāt kontaktu",
  "bump.notNow": "Ne tagad",
  "bump.saved": "Saglabāts jūsu kontaktos",
  "username.title": "Lietotājvārds",
  "username.changed": "Jūsu lietotājvārds tagad ir {handle}",
  "username.wait": "Jūs nesen mainījāt lietotājvārdu. Varēsiet to mainīt vēlreiz {date}.",
  "username.invalid": "Izmantojiet 3 līdz 24 mazos burtus, ciparus, punktus vai pasvītras.",
  "username.rules": "3 līdz 24 mazie burti, cipari, punkti vai pasvītras. Lietotājvārdu var mainīt reizi 14 dienās.",
  "username.change": "Mainīt lietotājvārdu",
  "phone.title": "Tālruņa numurs",
  "phone.placeholder": "Neobligāti, piemēram, +371 20 000 000",
  "phone.hint": "Cilvēki var jūs atrast pēc numura, meklējot Parley. Jūsu numurs meklēšanas rezultātos nekad nav redzams nevienam.",
  "phone.save": "Saglabāt numuru",
  "phone.saved": "Tālruņa numurs saglabāts",
  "phone.removed": "Tālruņa numurs noņemts",
  "password.title": "Parole",
  "password.mismatch": "Jaunās paroles nesakrīt.",
  "password.changed": "Parole nomainīta. Citas ierīces izrakstītas.",
  "password.current": "Pašreizējā parole",
  "password.newPlaceholder": "Jaunā parole (vismaz {min} rakstzīmes)",
  "password.new": "Jaunā parole",
  "password.againPlaceholder": "Ierakstiet jauno paroli vēlreiz",
  "password.confirm": "Apstiprināt jauno paroli",
  "password.changing": "Maina…",
  "password.change": "Mainīt paroli",
  "twoStep.title": "Divpakāpju verifikācija",
  "passkeys.title": "Piekļuves atslēgas",
  "passkeys.intro": "Pierakstieties ar pirksta nospiedumu, seju vai ekrāna bloķēšanu, nevis ar paroli.",
  "passkeys.none": "Vēl nav piekļuves atslēgu.",
  "passkeys.addedOn": "Pievienota {date}",
  "passkeys.lastUsed": "Pēdējo reizi izmantota {date}",
  "passkeys.neverUsed": "Vēl nav izmantota",
  "passkeys.namePlaceholder": "Nosaukt šo piekļuves atslēgu",
  "passkeys.add": "Pievienot piekļuves atslēgu",
  "passkeys.remove": "Noņemt",
  "passkeys.removeTitle": "Noņemt šo piekļuves atslēgu?",
  "passkeys.removeText": "Ar to vairs nevarēsiet pierakstīties.",
  "passkeys.removed": "Piekļuves atslēga noņemta",
  "passkeys.added": "Piekļuves atslēga pievienota",
  "passkeys.unsupported": "Šī pārlūkprogramma nevar izmantot piekļuves atslēgas.",
  "passkeys.defaultName": "Piekļuves atslēga",
  "twoStep.turnedOn": "Divpakāpju verifikācija ir ieslēgta",
  "twoStep.turnedOff": "Divpakāpju verifikācija ir izslēgta",
  "twoStep.checking": "Pārbauda…",
  "twoStep.onText": "Ieslēgta. Pierakstīšanās prasa kodu no jūsu autentifikācijas lietotnes.",
  "twoStep.yourPassword": "Jūsu parole",
  "twoStep.passwordLabel": "Parole divpakāpju verifikācijas izslēgšanai",
  "twoStep.turnOff": "Izslēgt",
  "twoStep.turnOffButton": "Izslēgt divpakāpju verifikāciju",
  "twoStep.setupText": "Add this key to an authenticator app, then enter the six-digit code it shows.", // en
  "twoStep.copyKey": "Kopēt iestatīšanas atslēgu",
  "twoStep.keyCopied": "Iestatīšanas atslēga nokopēta",
  "twoStep.codePlaceholder": "6 ciparu kods",
  "twoStep.codeLabel": "Kods no jūsu lietotnes",
  "twoStep.turnOn": "Ieslēgt",
  "twoStep.offText": "Izslēgta. Pievienojiet otru soli, lai pierakstītos no jaunas ierīces.",
  "twoStep.setUp": "Iestatīt",
  "recovery.title": "Atkopšanas kods",
  "recovery.created": "Izveidots jauns atkopšanas kods. Vecais vairs nedarbojas.",
  "recovery.text": "Izmantojiet šo kodu kopā ar lietotājvārdu, lai atiestatītu aizmirstu paroli. Jauna koda izveide padara veco nederīgu.",
  "recovery.passwordLabel": "Parole jauna atkopšanas koda izveidei",
  "recovery.createCode": "Izveidot jaunu kodu",
  "recovery.createNew": "Izveidot jaunu atkopšanas kodu",
  "recovery.sheetTitle": "Jūsu jaunais atkopšanas kods",
  "recovery.sheetText": "Pierakstiet to un glabājiet drošā vietā. Tas vairs netiks rādīts.",
  "recovery.saved": "Tas ir saglabāts",
  "data.download": "Lejupielādēt manus datus",
  "data.downloadSub": "ZIP fails ar jūsu tērzēšanām, zvaniem, statusiem, iestatījumiem un multividi",
  "deleteAccount.row": "Dzēst kontu",
  "deleteAccount.rowSub": "Noņem jūsu profilu, sāktās tērzēšanas un jūsu datus",
  "deleteAccount.title": "Dzēst savu kontu?",
  "deleteAccount.body": "To nevar atsaukt. Jūs pametat katru grupu, jūsu ziņas tiek noņemtas no tērzēšanām, un jūsu kontakti jūsu vietā redz „Dzēsts konts”.",
  "deleteAccount.name": "Dzēsts konts",
  "deleteAccount.passwordLabel": "Parole konta dzēšanai",
  "deleteAccount.keep": "Paturēt kontu",
  "deleteAccount.deleting": "Dzēš…",
  "visibility.everyone": "Visi",
  "visibility.contacts": "Mani kontakti",
  "visibility.nobody": "Neviens",
  "privacy.lastSeen": "Pēdējo reizi tiešsaistē",
  "privacy.lastSeenQuestion": "Kas var redzēt, kad jūs pēdējo reizi bijāt tiešsaistē",
  "privacy.lastSeenNote": "Choosing Nobody also hides other people’s last-seen times from you.", // en
  "privacy.photo": "Profila fotoattēls",
  "privacy.photoQuestion": "Kas var redzēt jūsu profila fotoattēlu",
  "privacy.about": "Apraksts",
  "privacy.aboutQuestion": "Kas var redzēt jūsu aprakstu",
  "privacy.groups": "Grupas",
  "privacy.groupsQuestion": "Kas var jūs pievienot grupām",
  "privacy.groupsNote": "Anyone who can’t add you can send you a link to join instead.", // en
  "privacy.calls": "Zvani",
  "privacy.silenceCalls": "Klusēt nepazīstamu zvanītāju zvanus",
  "privacy.silenceCallsSub": "They don’t ring and show as missed calls.", // en
  "privacy.messages": "Ziņas",
  "privacy.readReceipts": "Lasīšanas apliecinājumi",
  "privacy.readReceiptsSub": "Zilas atzīmes, kad esat izlasījis ziņu",
  "privacy.typing": "Rakstīšanas indikators",
  "privacy.typingSub": "Ļaut cilvēkiem redzēt, kad rakstāt",
  "privacy.blocked": "Bloķētie ({count})",
  "privacy.noneBlocked": "Neviens nav bloķēts",
  "privacy.unknownPerson": "Nezināma persona",
  "privacy.unblocked": "Atbloķēts",
  "devices.title": "Parley izmantošana citā pārlūkprogrammā",
  "devices.text": "Šeit parādiet kodu, tur to noskenējiet vai ierakstiet, pēc tam atļaujiet. Jaunajā pārlūkprogrammā parole nav vajadzīga.",
  "devices.signedIn": "Pierakstīts",
  "devices.thisDevice": "{device} · šī ierīce",
  "devices.activeNow": "Aktīvs tagad · kopš {since}",
  "devices.lastActive": "Pēdējo reizi aktīvs {when} · kopš {since}",
  "devices.signOut": "Izrakstīt {device}",
  "devices.signedOut": "Izrakstīts no šīs ierīces",
  "devices.othersTitle": "Izrakstīt citas ierīces?",
  "devices.othersBody": "Visur, izņemot šajā ierīcē, būs jāpierakstās vēlreiz.",
  "devices.othersAction": "Izrakstīt citas",
  "devices.othersDone": "Citas ierīces izrakstītas",
  "devices.signOutAll": "Izrakstīt visas citas ierīces",
  "devices.label": "{browser} ierīcē {os}",
  "devices.browser": "Pārlūkprogramma",
  "devices.unknownOs": "Nezināma ierīce",
  "timer.off": "Izslēgts",
  "timer.offSub": "Ziņas paliek, līdz kāds tās dzēš",
  "timer.24h": "24 stundas",
  "timer.24hSub": "Ziņas pazūd pēc dienas",
  "timer.7d": "7 dienas",
  "timer.7dSub": "Ziņas pazūd pēc nedēļas",
  "timer.90d": "90 dienas",
  "timer.90dSub": "Ziņas pazūd pēc trim mēnešiem",
  "chats.display": "Attēlošana",
  "chats.enterSends": "Enter sūta",
  "chats.enterSendsSub": "Datorā: Enter sūta, Shift+Enter pievieno rindiņu",
  "chats.listOpensOn": "Tērzēšanu saraksts atveras",
  "chats.newChats": "Jaunas tērzēšanas",
  "chats.timer": "Noklusējuma pazūdošās ziņas",
  "chats.timerOffSub": "Izslēgts. Jaunās tērzēšanas saglabā savas ziņas",
  "chats.timerOn": "Jaunās tērzēšanas sākas ar {length}",
  "chats.timerOff": "Jaunās tērzēšanas saglabā savas ziņas",
  "chats.timerNote": "Each chat can change its own timer from its info screen.", // en
  "chats.archive": "Arhīvs",
  "chats.keepArchived": "Turēt tērzēšanas arhivētas",
  "chats.keepArchivedOn": "Jaunas ziņas tās neizņem no arhīva",
  "chats.keepArchivedOff": "Jaunas ziņas tās atgriež",
  "chats.links": "Saites",
  "chats.linkPreviews": "Saišu priekšskatījumi",
  "chats.linkPreviewsOn": "Kartītes tīmekļa saitēm tērzēšanās",
  "chats.linkPreviewsOff": "Nav kartīšu, un saitēm, ko sūtāt, nekas netiek ielādēts",
  "chats.voiceTranscripts": "Balss ziņu transkripti",
  "chats.voiceTranscriptsOn": "Balss ziņas tiek nosūtītas ar rakstisku versiju.",
  "chats.voiceTranscriptsOff": "Balss ziņas tiek nosūtītas bez rakstiskas versijas.",
  "chats.voiceTranscriptsNote": "Chrome and Edge send the audio to their speech service. Other browsers send no text.", // en
  "chats.linkPreviewsNote": "Parley’s server fetches each link once to make its card.", // en
  "chats.history": "Vēsture",
  "chats.clearAll": "Notīrīt visas tērzēšanas",
  "chats.clearAllSub": "Iztukšo katru tērzēšanu. Tērzēšanas paliek jūsu sarakstā.",
  "chats.clearAllTitle": "Notīrīt visas tērzēšanas?",
  "chats.clearAllBody": "Katra ziņa tiek noņemta no jūsu tērzēšanām. Grupas un kontakti paliek.",
  "chats.clearAllAction": "Notīrīt visu",
  "chats.cleared": "Visas tērzēšanas notīrītas",
  "locked.count_zero": "{count} tērzēšanu, ko atver jūsu PIN kods",
  "locked.count_one": "{count} tērzēšana, ko atver jūsu PIN kods",
  "locked.count_other": "{count} tērzēšanas, ko atver jūsu PIN kods",
  "locked.none": "Pašlaik nav nevienas slēgtas tērzēšanas",
  "locked.start": "Lai sāktu, slēdziet tērzēšanu no tās informācijas ekrāna",
  "locked.show": "Rādīt tērzēšanu sarakstā",
  "locked.showOn": "Rindiņa Tērzēšanu augšdaļā",
  "locked.showOff": "Atveriet tās tikai no šejienes",
  "locked.showLabel": "Rādīt slēgtās tērzēšanas tērzēšanu sarakstā",
  "locked.changePin": "Mainīt PIN kodu",
  "locked.changePinSub": "PIN kods, kas atver katru slēgto tērzēšanu",
  "locked.turnOff": "Izslēgt tērzēšanas slēgšanu",
  "locked.turnOffSub": "Atslēdz katru tērzēšanu un aizmirst PIN kodu",
  "locked.currentPin": "Ievadiet pašreizējo PIN kodu",
  "locked.currentPinHint": "Tas, ko izmantojat slēgto tērzēšanu atvēršanai.",
  "locked.newPin": "Izvēlieties jaunu PIN kodu",
  "locked.newPinHint": "4 līdz 6 cipari.",
  "locked.newPinAgain": "Ierakstiet jauno PIN kodu vēlreiz",
  "locked.pinChanged": "PIN kods mainīts",
  "locked.turnOffHint": "Katra slēgtā tērzēšana atgriezīsies sarakstā Tērzēšanas, un PIN kods tiks aizmirsts.",
  "locked.turnedOff": "Tērzēšanas slēgšana ir izslēgta. Slēgtās tērzēšanas atgriezušās sarakstā Tērzēšanas.",
  "notify.desktopOn": "Darbvirsmas brīdinājumi ir ieslēgti",
  "notify.stayOff": "Brīdinājumi paliek izslēgti",
  "notify.pushOn": "Brīdinājumi ieslēgti šai pārlūkprogrammai",
  "notify.pushOff": "Brīdinājumi izslēgti šai pārlūkprogrammai",
  "notify.closedOn": "Ieslēgts šai pārlūkprogrammai, pat kad Parley ir aizvērts",
  "notify.closedOff": "Saņemiet ziņas un zvanus šajā pārlūkprogrammā, kad Parley ir aizvērts",
  "notify.blocked": "Bloķēts jūsu pārlūkprogrammas vietņu iestatījumos",
  "notify.closedUnsupported": "Šī pārlūkprogramma nevar rādīt brīdinājumus, kad Parley ir aizvērts",
  "notify.messages": "Ziņas",
  "notify.messagesSub": "Jaunas ziņas divpersonu tērzēšanās",
  "notify.groups": "Grupas",
  "notify.groupsSub": "Jaunas ziņas grupās un sludinājumos",
  "notify.calls": "Zvani",
  "notify.callsSub": "Ienākošie balss un video zvani",
  "notify.previews": "Rādīt priekšskatījumus",
  "notify.previewsSub": "Show the text of new messages in the alert", // en
  "notify.sounds": "Skaņas",
  "notify.soundsSub": "Skaņa katram brīdinājumam",
  "notify.permGranted": "Ieslēgts, kamēr Parley ir atvērts citā cilnē",
  "notify.permUnsupported": "Šajā pārlūkprogrammā netiek atbalstīts",
  "notify.permDefault": "Atļaut brīdinājumus, kad atrodaties citur",
  "notify.desktop": "Darbvirsmas brīdinājumi",
  "notify.allow": "Atļaut",
  "notify.on": "Ieslēgts",
  "notify.off": "Izslēgts",
  "notify.closed": "Brīdinājumi, kad Parley ir aizvērts",
  "notify.sendFor": "Sūtīt man brīdinājumus par",
  "notify.tone": "Ziņu signāls",
  "notify.play": "Atskaņot {tone}",
  "notify.toneOn": "Atskan, kad ierodas ziņa, kamēr Parley ir atvērts, ja vien šī tērzēšana nav ekrānā vai izslēgta.",
  "notify.toneOff": "Skaņas ir izslēgtas, tāpēc ziņas ienāk klusi. Lai dzirdētu šo signālu, ieslēdziet augstāk esošo „Skaņas”.",
  "notify.footer": "Darbvirsmas brīdinājumi tiek rādīti, kamēr Parley ir atvērts fona cilnē. Brīdinājumi, kad Parley ir aizvērts, tiek iestatīti katrā pārlūkprogrammā atsevišķi. iPhone un iPad ierīcēs vispirms pievienojiet Parley sākuma ekrānam, un tad tur tos ieslēdziet.",
  "tone.glass": "Stikls",
  "tone.glassHint": "Divi spilgti klauvējieni",
  "tone.pop": "Pops",
  "tone.popHint": "Īss augošs signāls",
  "tone.chime": "Zvaniņš",
  "tone.chimeHint": "Trīs augošas notis",
  "tone.drop": "Piles",
  "tone.dropHint": "Krītoša ūdens piles",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Saglabāts jūsu kontam",
  "storage.chats": "Tērzēšanas",
  "storage.texts": "Teksta ziņas",
  "storage.media": "Fotoattēli, balss ieraksti un uzlīmes",
  "storage.documents": "Dokumenti",
  "storage.none": "Nav",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Statusi",
  "storage.statusesValue": "{mine} jūsu · {others} no citiem",
  "storage.calls": "Zvanu žurnāla ieraksti",
  "storage.note": "Chats live on Parley’s server, so every device you sign in to shows them.", // en
  "a11y.motion": "Kustība un kontrasts",
  "a11y.reduceMotion": "Samazināt kustību",
  "a11y.reduceMotionSub": "Izslēgt vairumu animāciju",
  "a11y.highContrast": "Augsts kontrasts",
  "a11y.highContrastSub": "Spēcīgākas malas un teksts",
  "a11y.textSize": "Teksta izmērs",
  "a11y.sizeDefault": "Noklusējums",
  "a11y.sizeLarger": "Lielāks",
  "a11y.sizeLargest": "Vislielākais",
  "a11y.textNote": "Teksts visā lietotnē palielinās.",
  "help.shortcutsSub": "Meklēšana, jauna tērzēšana, arhīvs, sūtīšana",
  "help.questions": "Biežākie jautājumi",
  "help.q1": "Kā atrast kādu?",
  "help.a1": "Pieskarieties rakstīšanas pogai sadaļā Tērzēšanas un meklējiet pēc vārda, lietotājvārda vai tālruņa numura. Persona parādās tikai tad, ja tai ir Parley konts.",
  "help.q2": "Kā izveidot grupu?",
  "help.a2": "Pieskarieties rakstīšanas pogai, izvēlieties „Jauna grupa”, izvēlieties cilvēkus un pēc tam nosauciet grupu.",
  "help.q3": "Kas ir kopienas?",
  "help.a3": "Kopienā ir sludinājumu kanāls, kurā publicē tikai tās administratori, un visas grupas, ko izveido tās dalībnieki. Pievienojieties kopienai sadaļā Kopienas.",
  "help.q4": "Kā darbojas ieplānotie zvani?",
  "help.q5": "Kā darbojas grupu zvani?",
  "help.q6": "Kā paslēpt tērzēšanu?",
  "help.a6": "Atveriet tās informācijas ekrānu un ieslēdziet Tērzēšanas slēgšanu. Tā pārvietojas uz Slēgtajām tērzēšanām tērzēšanu sarakstā augšdaļā, un to atver ar jūsu PIN kodu.",
  "help.version": "Parley {version}",
  "home.pick": "Izvēlieties sadaļu, lai skatītu un mainītu tās iestatījumus.",
  "chats.theme": "Tērzēšanas motīvs",
  "wallpaper.plain": "Vienkāršs",
  "wallpaper.photo": "Jūsu fotoattēls",
  "wallpaper.upload": "Augšupielādēt fotoattēlu",
  "wallpaper.change": "Mainīt fotoattēlu",
  "wallpaper.uploading": "Augšupielādē fotoattēlu…",
  "wallpaper.photoSet": "Fotoattēls iestatīts kā tērzēšanas motīvs",
  "wallpaper.photoRemoved": "Fotoattēls noņemts",
  "wallpaper.remove": "Noņemt fotoattēlu",
  "privacy.seen": "Ko redz citi",
  "privacy.seenNote": "My contacts are people you’ve chatted or called with.", // en
  "privacy.everyoneSub": "Ikviens Parley",
  "privacy.contactsSub": "Cilvēki, ar kuriem esat tērzējis vai zvanījis",
  "privacy.hiddenSub": "Paslēpts no visiem",
  "privacy.noAddSub": "Neviens nevar jūs pievienot",
  "privacy.photoNote": "Cilvēki, kas nevar redzēt jūsu fotoattēlu, redz jūsu iniciāļus.",
  "privacy.blockedTitle": "Bloķētie",
  "privacy.blockedNote": "Blocked people can’t message, call or see your profile.", // en
  "privacy.howToBlock": "Lai bloķētu kādu, atveriet viņa tērzēšanas informāciju.",
  "privacy.unblock": "Atbloķēt",
  "privacy.unblockName": "Atbloķēt {name}",
  "notify.style": "Brīdinājumu stils",
  "notify.reactions": "Reakcijas",
  "notify.reactionsSub": "Kad kāds reaģē uz jūsu ziņu",
  "chats.callLog": "Zvanu vēsture",
  "chats.callLogNote": "Older calls are deleted automatically.", // en
  "chats.callLogOff": "Zvanu vēsture tiek glabāta, līdz to dzēš",
  "chats.callLogOn": "Zvanu žurnāli tiek dzēsti pēc {length}",
  "chats.fullQuality": "Sūtīt fotoattēlus pilnā kvalitātē",
  "chats.fullQualitySub": "Fotoattēli saglabā izmēru un detaļas",
  "appLock.title": "Lietotnes bloķēšana",
  "appLock.note": "Pieprasa PIN kodu, lai šajā ierīcē atvērtu Parley. Tā nav jūsu tālruņa bloķēšana. PIN kods tiek glabāts tikai šajā ierīcē un bloķē ekrānu; sarunas paliek kā ir.",
  "appLock.onSub": "Ieslēgts. Parley pēc prombūtnes pieprasa savu PIN kodu",
  "appLock.offSub": "Izslēgts. Parley atveras bez PIN koda",
  "appLock.setTitle": "Ieslēgt lietotnes bloķēšanu",
  "appLock.turnOn": "Ieslēgt",
  "appLock.on": "Lietotnes bloķēšana ir ieslēgta",
  "appLock.off": "Lietotnes bloķēšana ir izslēgta",
  "appLock.change": "Mainīt PIN kodu",
  "appLock.changeSub": "Izvēlieties jaunu lietotnes bloķēšanas PIN kodu",
  "appLock.changed": "Lietotnes bloķēšanas PIN kods mainīts",
  "appLock.turnOff": "Izslēgt lietotnes bloķēšanu",
  "appLock.offHint": "Ievadiet lietotnes bloķēšanas PIN kodu, lai to izslēgtu",
  "appLock.after": "Bloķēt pēc",
  "appLock.now": "Uzreiz",
  "appLock.oneMinute": "Pēc 1 minūtes prombūtnes",
  "appLock.fiveMinutes": "Pēc 5 minūtēm prombūtnes",
  "appLock.newPin": "Jauns PIN kods",
  "appLock.newPinHint": "No 4 līdz 6 cipariem",
  "appLock.again": "Ievadiet vēlreiz",
  "appLock.currentPin": "Pašreizējais PIN kods",
  "appLock.currentPinHint": "PIN kods, ko lietojat tagad",
  "appLock.enter": "Ievadiet savu PIN kodu",
  "appLock.lockedHint": "No 4 līdz 6 cipariem",
  "appLock.lockedTitle": "Parley ir bloķēts",
  "appLock.lockedSub": "Lai atvērtu, ievadiet lietotnes bloķēšanas PIN kodu",
  "appLock.unlock": "Atbloķēt",
  "clockOff": "Jūsu ierīces pulkstenis ir par {minutes} minūtēm novirzījies, tāpēc jūsu nosūtīto ziņu laiks var būt nepareizs. Ierīces iestatījumos ieslēdziet automātisku datumu un laiku.",
  "home.invite": "Uzaicini draugu",
  "home.inviteSub": "Nosūtīt kādam saiti uz Parley",
  "home.inviteText": "Pievienojies man Parley",
  "help.feedbackSub": "Pastāsti komandai, kas darbojas un kas ne",
  "help.privacy": "Privātuma politika",
  "help.privacySub": "Kā Parley apstrādā tavus datus",
  "storage.sent": "Nosūtīts",
  "storage.received": "Saņemts",
  "storage.mediaSent": "Nosūtītās fotogrāfijas, videoklipi, balss ziņas un faili",
  "storage.mediaReceived": "Saņemtās fotogrāfijas, videoklipi, balss ziņas un faili",
  "storage.lessData": "Zvanos izmantot mazāk datu",
  "storage.lessDataOn": "Zemāka kvalitāte, mazāk datu",
  "storage.lessDataOff": "Pilna kvalitāte",
  "storage.lessDataNote": "Lowers call quality so calls use less mobile data.", // en
  "storage.usage": "Tīkla lietojums",
  "storage.usageNote": "Counted since {date}. Calls aren’t included.", // en
  "storage.resetUsage": "Reset statistics", // en
  "privacy.protectIp": "Aizsargāt IP adresi zvanos",
  "privacy.protectIpSub": "Calls go through Parley’s relay, so your IP address stays hidden.", // en
  "privacy.cameraEffects": "Atļaut kameras efektus",
  "privacy.cameraEffectsSub": "Filters and backgrounds in video calls.", // en
  "privacy.callFiltering": "Zvani no nepazīstamiem cilvēkiem",
  "privacy.callFilteringNote": "Calls from your contacts always ring.", // en
  "privacy.filterNever": "Zvanīt kā parasti",
  "privacy.filterNeverSub": "Zvana visi, kas var jums zvanīt.",
  "privacy.filterAsk": "Jautāt, kāpēc zvana",
  "privacy.filterAskSub": "They say who they are and why they’re calling before it rings.", // en
  "help.setupSub": "Jūsu vārds un fotoattēls, tērzēšanas, ko pārnest, un brīdinājumi",
  "help.a4": "Atveriet sadaļu Zvani un pieskarieties „Ieplānot“ vai pieskarieties „Ieplānot“ kādas personas informācijā. Izvēlieties, kam zvanīt, dienu un laiku. Parley jums atgādinās piecas minūtes iepriekš, un zvans sākas no tā kartītes sadaļā „Gaidāmie“.",
  "help.a5": "Grupā pieskarieties zvana pogai. Balss vai video zvans zvana visiem grupas dalībniekiem, kuri ir brīvi; balss tērzēšana nezvana nevienam, un citi pievienojas, kad vēlas. Ikviens grupas dalībnieks var pievienoties notiekošam zvanam no banera tērzēšanas augšdaļā. Līdz 16 cilvēkiem.",
  "locked.note": "Tērzēšanas slēgšana paslēpj tērzēšanas no jūsu ekrāniem, un to brīdinājumos nav redzami ne vārdi, ne teksts. Slēgtās tērzēšanas ir pilnībā šifrētas tāpat kā visas citas tērzēšanas; PIN kods tās tikai paslēpj šajā ierīcē.",
  "qr.open": "QR kods",
  "qr.title": "QR kods",
  "qr.mine": "Mans kods",
  "qr.scan": "Skenēt kodu",
  "qr.contact": "Parley kontakts",
  "qr.codeLabel": "QR kods, lai sarakstītos ar {name} Parley",
  "qr.private": "Jūsu QR kods ir privāts. Ikviens, ar ko to kopīgojat, var to noskenēt, lai jums rakstītu, pat ja rakstīt jums var tikai jūsu kontakti.",
  "qr.copyLink": "Kopēt saiti",
  "qr.copied": "Saite nokopēta",
  "qr.shareText": "Sazinieties ar {name} Parley",
  "qr.reset": "Atiestatīt QR kodu",
  "qr.resetTitle": "Atiestatīt QR kodu?",
  "qr.resetBody": "Jūsu pašreizējais QR kods un saite vairs nedarbosies. Ikvienam, kam tie ir, būs vajadzīgs jūsu jaunais kods.",
  "qr.resetAction": "Atiestatīt",
  "qr.resetDone": "QR kods atiestatīts",
  "qr.pointCamera": "Pavērsiet kameru pret Parley QR kodu",
  "qr.scanHint": "Noskenējiet kāda Parley QR kodu, lai redzētu, kas tas ir, un rakstītu viņam.",
  "qr.fromPhoto": "Skenēt no fotoattēla",
  "qr.scanAgain": "Skenēt vēlreiz",
  "qr.reading": "Nolasa fotoattēlu…",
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
  "data.preparing": "Sagatavo jūsu lejupielādi",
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
