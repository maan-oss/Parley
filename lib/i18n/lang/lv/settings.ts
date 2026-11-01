import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const lv: Translation<typeof en> = {
  "import.contacts.title": "Kontakti no faila",
  "import.contacts.text": "Izmantojiet kontaktu failu (.vcf) no sava tālruņa, iCloud vai Google Contacts.",
  "import.contacts.choose": "Izvēlieties kontaktu failu",
  "import.contacts.count_one": "{count} kontakts ar numuru",
  "import.contacts.count_other": "{count} kontakti ar numuru",
  "import.contacts.count_zero": "{count} kontaktu ar numuru",
  "import.contacts.find": "Meklēt Parley",
  "import.contacts.error": "Šajā failā nav kontaktu ar numuru.",
  "import.row.title": "Importēt tērzēšanas",
  "import.row.sub": "Importēt tērzēšanas no WhatsApp vai Telegram",
  "import.title": "Importētās tērzēšanas",
  "import.empty.title": "Nav importētu tērzēšanu",
  "import.empty.text": "Importētās tērzēšanas ir šifrētas no gala līdz galam. Tās redzamas visās jūsu ierīcēs, un Parley tās nevar nolasīt.",
  "import.count_one": "{count} ziņojums",
  "import.count_other": "{count} ziņojumi",
  "import.count_zero": "{count} ziņojumu",
  "import.files_one": "{count} fails",
  "import.files_other": "{count} faili",
  "import.files_zero": "{count} failu",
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
  "privacy.messagesQuestion": "Kas var jums rakstīt",
  "privacy.messagesNote": "Ja kāds nevar jums rakstīt, viņš saņem paziņojumu, mēģinot sākt tērzēšanu.",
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
  "section.chatBackup": "Tērzēšanu dublējums",
  "chatBackup.row": "Tērzēšanu dublējums",
  "chatBackup.rowOff": "Izslēgts",
  "chatBackup.rowLast": "Pēdējais dublējums: {when}",
  "chatBackup.rowNone": "Ieslēgts, pirmais dublējums vēl nav pabeigts",
  "chatBackup.offTitle": "Dublējiet savas tērzēšanas",
  "chatBackup.offBody": "Atgūstiet savas ziņas, ja pazaudējat vai nomaināt tālruni, un citu ierīci nevajag. Dublējumu var atvērt tikai jūsu atkopšanas atslēga vai piekļuves atslēga. Parley to nevar.",
  "chatBackup.turnOn": "Ieslēgt dublēšanu",
  "chatBackup.onTitle": "Jūsu tērzēšanas ir dublētas",
  "chatBackup.noneYetTitle": "Dublēšana ir ieslēgta",
  "chatBackup.noneYet": "Pirmais dublējums vēl nav pabeigts.",
  "chatBackup.lastBackup": "Pēdējais dublējums",
  "chatBackup.size": "Izmērs",
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Izveidots šajā ierīcē",
  "chatBackup.madeOn": "Izveidots ierīcē {device}",
  "chatBackup.otherDevice": "Jūsu dublējumus veido {device}. Dublējiet tūlīt, lai tos veidotu šajā ierīcē.",
  "chatBackup.deviceGone": "Ierīce, kas veidoja jūsu dublējumus, ir izrakstīta. Dublējiet tūlīt, lai turpinātu no šīs ierīces.",
  "chatBackup.olderOnServer": "Parley serverī ir norādīts vecāks dublējums nekā pēdējais, ko izveidoja šī ierīce, tāpēc tagad jāizveido jauns.",
  "chatBackup.backUpNow": "Dublēt tūlīt",
  "chatBackup.preparing": "Šifrē jūsu ziņas…",
  "chatBackup.backingUp": "Dublē… {percent}",
  "chatBackup.sent": "Nosūtīts: {size}, šifrēts no gala līdz galam",
  "chatBackup.finishing": "Pabeidz…",
  "chatBackup.doneToast": "Jūsu tērzēšanas ir dublētas.",
  "chatBackup.settings": "Dublēt",
  "chatBackup.frequency": "Dublēt automātiski",
  "chatBackup.daily": "Katru dienu",
  "chatBackup.dailySub": "Reizi dienā, kamēr Parley ir atvērts",
  "chatBackup.weekly": "Katru nedēļu",
  "chatBackup.weeklySub": "Reizi nedēļā, kamēr Parley ir atvērts",
  "chatBackup.monthly": "Katru mēnesi",
  "chatBackup.monthlySub": "Reizi mēnesī, kamēr Parley ir atvērts",
  "chatBackup.off": "Izslēgts",
  "chatBackup.offSub": "Tikai tad, kad pieskaraties pie „Dublēt tūlīt“",
  "chatBackup.videos": "Iekļaut video",
  "chatBackup.videosOn": "Video tiek atskaņoti jaunā tālrunī",
  "chatBackup.videosOff": "Video jaunā tālrunī paliek aizslēgti",
  "chatBackup.wifi": "Dublēt tikai Wi-Fi tīklā",
  "chatBackup.wifiOn": "Automātiskie dublējumi gaida Wi-Fi",
  "chatBackup.wifiOff": "Automātiskie dublējumi izmanto arī mobilos datus",
  "chatBackup.settingsNote": "Dublējums satur jūsu ziņu tekstu un atslēgas uz jūsu fotoattēliem, video un dokumentiem. Paši faili paliek Parley serverī šifrēti, tāpēc dublējums paliek neliels.",
  "chatBackup.protection": "Šifrēšana no gala līdz galam",
  "chatBackup.byKey": "Aizsargāts ar atkopšanas atslēgu",
  "chatBackup.byKeySub": "To atver jūsu 64 ciparu atslēga",
  "chatBackup.byPasskey": "Aizsargāts ar piekļuves atslēgu",
  "chatBackup.byPasskeySub": "To atver jūsu pirksta nospiedums, seja vai ekrāna bloķēšana",
  "chatBackup.protectionNote": "Parley nevar atvērt jūsu dublējumu vai atiestatīt tā atslēgu. Bez jūsu atslēgas vai piekļuves atslēgas dublējumu nevar atjaunot.",
  "chatBackup.changeTitle": "Mainīt aizsardzību",
  "chatBackup.changeKey": "Mainīt atkopšanas atslēgu",
  "chatBackup.changeKeySub": "Iegūstiet jaunu atslēgu. Vecā pārstās darboties.",
  "chatBackup.usePasskey": "Tā vietā izmantot piekļuves atslēgu",
  "chatBackup.usePasskeySub": "Atslēdziet ar pirksta nospiedumu, seju vai ekrāna bloķēšanu",
  "chatBackup.useKey": "Tā vietā izmantot atkopšanas atslēgu",
  "chatBackup.useKeySub": "64 ciparu atslēga, kas darbojas jebkurā tālrunī",
  "chatBackup.changeNote": "Jūsu dublējums uzreiz tiek šifrēts no jauna. Kad tas ir izdarīts, vecā aizsardzība pārstāj darboties.",
  "chatBackup.restoreRow": "Atjaunot no dublējuma",
  "chatBackup.restoreRowSub": "Atgūt ziņas šajā ierīcē no sava dublējuma",
  "chatBackup.fileGroup": "Dublējuma fails",
  "chatBackup.fileRow": "Dublējuma fails",
  "chatBackup.turnOff": "Izslēgt dublēšanu",
  "chatBackup.turnOffSub": "Dzēš jūsu dublējumu no Parley servera",
  "chatBackup.turnOffTitle": "Izslēgt tērzēšanu dublēšanu?",
  "chatBackup.turnOffBody": "Jūsu dublējums tagad tiek izdzēsts no Parley servera. Ziņas jūsu ierīcēs paliek.",
  "chatBackup.turnOffAction": "Izslēgt",
  "chatBackup.turnedOff": "Tērzēšanu dublēšana ir izslēgta. Jūsu dublējums tika izdzēsts.",
  "chatBackup.protectTitle": "Aizsargājiet savu dublējumu",
  "chatBackup.protectBody": "Izvēlieties, kas atver jūsu dublējumu. Parley to nevar atvērt un nevar jūsu vietā atiestatīt.",
  "chatBackup.passkeyOption": "Piekļuves atslēga",
  "chatBackup.passkeyOptionSub": "Jūsu pirksta nospiedums, seja vai ekrāna bloķēšana. Vislabāk, ja jūsu piekļuves atslēgas pārceļas uz jaunu tālruni kopā ar jums.",
  "chatBackup.passkeyNo": "Šī pārlūkprogramma nevar aizslēgt dublējumu ar piekļuves atslēgu.",
  "chatBackup.keyOption": "64 ciparu atkopšanas atslēga",
  "chatBackup.keyOptionSub": "Pierakstiet to vai glabājiet paroļu pārvaldniekā. Darbojas jebkurā tālrunī.",
  "chatBackup.recommended": "Ieteicams",
  "chatBackup.continue": "Turpināt",
  "chatBackup.keyTitle": "Jūsu atkopšanas atslēga",
  "chatBackup.keyBody": "Pierakstiet to vai saglabājiet drošā vietā, prom no šī tālruņa. Tā jums būs vajadzīga, lai atjaunotu tērzēšanas, un Parley to nevar parādīt vēlreiz.",
  "chatBackup.keyAria": "Atkopšanas atslēga, 16 grupas pa 4 cipariem",
  "chatBackup.copy": "Kopēt",
  "chatBackup.copied": "Atslēga nokopēta. Ielīmējiet to drošā vietā.",
  "chatBackup.download": "Saglabāt kā failu",
  "chatBackup.saved": "Atslēga ir saglabāta",
  "chatBackup.group": "{n}. grupa",
  "chatBackup.groupDigits": "{n}. grupa: {digits}",
  "chatBackup.confirmTitle": "Apstipriniet savu atslēgu",
  "chatBackup.confirmBody": "Ievadiet savas atkopšanas atslēgas {a}. un {b}. grupu, lai pārliecinātos, ka tā jums ir.",
  "chatBackup.confirmWrong": "Tas nesakrīt ar jūsu atslēgu. Pārbaudiet šīs divas grupas un mēģiniet vēlreiz.",
  "chatBackup.showAgain": "Rādīt atslēgu",
  "chatBackup.confirm": "Ieslēgt dublēšanu",
  "chatBackup.confirmChange": "Izmantot jauno atslēgu",
  "chatBackup.passkeyWaiting": "Izmantojiet savu piekļuves atslēgu, lai aizslēgtu dublējumu…",
  "chatBackup.passkeyName": "Tērzēšanu dublējums",
  "chatBackup.keyFileTitle": "Parley tērzēšanu dublējums: atkopšanas atslēga lietotājam @{handle}",
  "chatBackup.keyFileNote": "Glabājiet to drošā vietā, prom no tālruņa. Tā atver jūsu tērzēšanu dublējumu, un Parley to nevar atiestatīt.",
  "chatBackup.restoreTitle": "Atjaunojiet savas tērzēšanas",
  "chatBackup.restoreFrom": "Dublējums no {when}",
  "chatBackup.restoreSize": "{size}, izveidots ierīcē {device}",
  "chatBackup.restoreBody": "Ievadiet atkopšanas atslēgu, ko saglabājāt, ieslēdzot dublēšanu.",
  "chatBackup.restorePasskeyBody": "Šis dublējums ir aizslēgts ar piekļuves atslēgu. Izmantojiet to, lai atjaunotu savas tērzēšanas.",
  "chatBackup.keyLabel": "Atkopšanas atslēga",
  "chatBackup.keyPlaceholder": "64 cipari",
  "chatBackup.keyCount": "{count} no 64 cipariem",
  "chatBackup.restore": "Atjaunot",
  "chatBackup.restorePasskey": "Atjaunot ar piekļuves atslēgu",
  "chatBackup.notNow": "Ne tagad",
  "chatBackup.checking": "Pārbauda jūsu atslēgu…",
  "chatBackup.downloading": "{got} no {total}",
  "chatBackup.restoring": "Atjauno… {percent}",
  "chatBackup.restoredTitle": "Tērzēšanas atjaunotas",
  "chatBackup.restored_one": "No jūsu dublējuma atgūta {count} ziņa.",
  "chatBackup.restored_other": "No jūsu dublējuma atgūtas {count} ziņas.",
  "chatBackup.restored_zero": "No jūsu dublējuma atgūtas ziņas: {count}.",
  "chatBackup.restoredNone": "Viss jūsu dublējumā jau bija šajā ierīcē.",
  "chatBackup.restoredNote": "Ziņa, kas ienāca pēc {when}, rāda „Gaida šo ziņu“, līdz pieskaraties pie „Pieprasīt vēlreiz“, lai sūtītāja tālrunis to nosūtītu vēlreiz.",
  "chatBackup.close": "Gatavs",
  "chatBackup.unlockTitle": "Dublēšana no šīs ierīces",
  "chatBackup.unlockBody": "Vienreiz ievadiet atkopšanas atslēgu, lai šī ierīce varētu veidot jūsu dublējumus.",
  "chatBackup.unlockPasskeyBody": "Vienreiz izmantojiet piekļuves atslēgu, lai šī ierīce varētu veidot jūsu dublējumus.",
  "chatBackup.unlock": "Turpināt",
  "chatBackup.unlockPasskey": "Izmantot piekļuves atslēgu",
  "chatBackup.offerOther": "Šo ierīci varat apstiprināt arī tālrunī vai datorā, kurā esat pierakstījies.",
  "back": "Atpakaļ uz iestatījumiem",
  "title": "Iestatījumi",
  "section.account": "Konts",
  "section.privacy": "Privātums",
  "section.devices": "Saistītās ierīces",
  "section.chats": "Tērzēšanas",
  "section.notifications": "Paziņojumi",
  "section.appearance": "Appearance preferences",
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
  "twoStep.setupText": "Pievienojiet šo atslēgu autentifikācijas lietotnei un pēc tam ievadiet tās parādīto sešciparu kodu.",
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
  "privacy.lastSeenNote": "Izvēloties „Neviens“, jūs neredzēsiet arī citu cilvēku pēdējo reizi tiešsaistē.",
  "privacy.photo": "Profila fotoattēls",
  "privacy.photoQuestion": "Kas var redzēt jūsu profila fotoattēlu",
  "privacy.about": "Apraksts",
  "privacy.aboutQuestion": "Kas var redzēt jūsu aprakstu",
  "privacy.groups": "Grupas",
  "privacy.groupsQuestion": "Kas var jūs pievienot grupām",
  "privacy.groupsNote": "Ikviens, kas nevar jūs pievienot, tā vietā var nosūtīt jums saiti, lai pievienotos.",
  "privacy.calls": "Zvani",
  "privacy.callFiltering": "Zvani no nepazīstamiem cilvēkiem",
  "privacy.callFilteringNote": "Zvani no jūsu kontaktiem vienmēr zvana.",
  "privacy.filterNever": "Zvanīt kā parasti",
  "privacy.filterNeverSub": "Zvana visi, kas var jums zvanīt.",
  "privacy.filterAsk": "Jautāt, kāpēc zvana",
  "privacy.filterAskSub": "Zvanītāji pasaka, kas viņi ir un kāpēc zvana, pirms tālrunis zvana.",
  "privacy.silenceCalls": "Klusēt nepazīstamu zvanītāju zvanus",
  "privacy.silenceCallsSub": "Tie neskan un tiek rādīti kā neatbildēti zvani.",
  "privacy.protectIp": "Aizsargāt IP adresi zvanos",
  "privacy.protectIpSub": "Zvani iet caur Parley releju, tāpēc jūsu IP adrese paliek slēpta.",
  "privacy.cameraEffects": "Atļaut kameras efektus",
  "privacy.cameraEffectsSub": "Filtri un fons video zvanos.",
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
  "chats.timerNote": "Katra tērzēšana var mainīt savu taimeri savā informācijas ekrānā.",
  "chats.archive": "Arhīvs",
  "chats.keepArchived": "Turēt tērzēšanas arhivētas",
  "chats.keepArchivedOn": "Jaunas ziņas tās neizņem no arhīva",
  "chats.keepArchivedOff": "Jaunas ziņas tās atgriež",
  "chats.showUpdates": "Rādīt atjauninājumus",
  "chats.showUpdatesOn": "Atjauninājumi tiek rādīti jūsu sarunu sarakstā",
  "chats.showUpdatesOff": "Atjauninājumi ir paslēpti no jūsu sarunu saraksta",
  "chats.links": "Saites",
  "chats.linkPreviews": "Saišu priekšskatījumi",
  "chats.linkPreviewsOn": "Kartītes tīmekļa saitēm tērzēšanās",
  "chats.linkPreviewsOff": "Nav kartīšu, un saitēm, ko sūtāt, nekas netiek ielādēts",
  "chats.voiceTranscripts": "Balss ziņu transkripti",
  "chats.voiceTranscriptsOn": "Balss ziņas tiek nosūtītas ar rakstisku versiju.",
  "chats.voiceTranscriptsOff": "Balss ziņas tiek nosūtītas bez rakstiskas versijas.",
  "chats.voiceTranscriptsNote": "Chrome un Edge sūta audio savam runas pakalpojumam. Citas pārlūkprogrammas tekstu nesniedz.",
  "chats.linkPreviewsNote": "Parley serveris katru saiti ielādē vienu reizi, lai izveidotu tās kartīti.",
  "chats.history": "Vēsture",
  "chats.clearAll": "Notīrīt visas tērzēšanas",
  "chats.clearAllSub": "Iztukšo katru tērzēšanu. Tērzēšanas paliek jūsu sarakstā.",
  "chats.clearAllTitle": "Notīrīt visas tērzēšanas?",
  "chats.clearAllBody": "Katra ziņa tiek noņemta no jūsu tērzēšanām. Grupas un kontakti paliek.",
  "chats.clearAllAction": "Notīrīt visu",
  "chats.cleared": "Visas tērzēšanas notīrītas",
  "locked.count_one": "{count} tērzēšana, ko atver jūsu PIN kods",
  "locked.count_other": "{count} tērzēšanas, ko atver jūsu PIN kods",
  "locked.count_zero": "{count} tērzēšanu, ko atver jūsu PIN kods",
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
  "locked.note": "Tērzēšanas slēgšana paslēpj tērzēšanas no jūsu ekrāniem, un to brīdinājumos nav redzami ne vārdi, ne teksts. Slēgtās tērzēšanas ir pilnībā šifrētas tāpat kā visas citas tērzēšanas; PIN kods tās tikai paslēpj šajā ierīcē.",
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
  "notify.testAlert": "Nosūtīt testa paziņojumu",
  "notify.testAlertSub": "Tiks nosūtīts pa vienam katrā no jūsu ierīcēm",
  "notify.testAlertOff": "Vispirms ieslēdziet augstāk esošos paziņojumus",
  "notify.testAlertSend": "Nosūtīt",
  "notify.testSent": "Testa paziņojums nosūtīts. Tam vajadzētu ierasties dažu sekunžu laikā.",
  "notify.testNone": "Vēl nav iestatīta neviena ierīce paziņojumiem.",
  "notify.testBody": "Paziņojumi šajā ierīcē darbojas.",
  "notify.blocked": "Bloķēts jūsu pārlūkprogrammas vietņu iestatījumos",
  "notify.closedUnsupported": "Šī pārlūkprogramma nevar rādīt brīdinājumus, kad Parley ir aizvērts",
  "notify.messages": "Ziņas",
  "notify.messagesSub": "Jaunas ziņas divpersonu tērzēšanās",
  "notify.groups": "Grupas",
  "notify.groupsSub": "Jaunas ziņas grupās un sludinājumos",
  "notify.calls": "Zvani",
  "notify.callsSub": "Ienākošie balss un video zvani",
  "clockOff": "Jūsu ierīces pulkstenis ir par {minutes} minūtēm novirzījies, tāpēc jūsu nosūtīto ziņu laiks var būt nepareizs. Ierīces iestatījumos ieslēdziet automātisku datumu un laiku.",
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
  "appLock.biometric": "Atbloķēt ar pirksta nospiedumu vai seju",
  "appLock.useBiometric": "Izmantot pirksta nospiedumu vai seju",
  "appLock.biometricReason": "Atbloķēt Parley",
  "import.media.clear": "Notīrīt multividi",
  "import.media.clearTitle": "Dzēst multividi no visām jūsu ierīcēm?",
  "import.media.clearText": "Šajā tērzēšanā esošie attēli, video un faili tiks noņemti no visām jūsu ierīcēm. Ziņas paliks.",
  "import.media.clearConfirm": "Notīrīt multividi",
  "import.media.cleared": "Multivide dzēsta",
  "chats.callLog": "Zvanu vēsture",
  "chats.fullQuality": "Sūtīt fotoattēlus pilnā kvalitātē",
  "chats.fullQualitySub": "Fotoattēli saglabā izmēru un detaļas",
  "chats.callLogOff": "Zvanu vēsture tiek glabāta, līdz to dzēš",
  "chats.callLogOn": "Zvanu žurnāli tiek dzēsti pēc {length}",
  "chats.callLogNote": "Vecāki zvani tiek dzēsti automātiski.",
  "notify.reactions": "Reakcijas",
  "notify.reactionsSub": "Kad kāds reaģē uz jūsu ziņu",
  "notify.previews": "Rādīt priekšskatījumus",
  "notify.previewsSub": "Rādīt jauno ziņu tekstu paziņojumā",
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
  "tone.silent": "Bez skaņas",
  "tone.silentHint": "Bez skaņas",
  "storage.saved": "Saglabāts jūsu kontam",
  "storage.chats": "Tērzēšanas",
  "storage.texts": "Teksta ziņas",
  "storage.media": "Fotoattēli, balss ieraksti un uzlīmes",
  "storage.documents": "Dokumenti",
  "storage.none": "Nav",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "Statusi",
  "storage.statusesValue": "{mine} jūsu · {others} no citiem",
  "storage.calls": "Zvanu žurnāla ieraksti",
  "storage.note": "Tērzēšanas atrodas Parley serverī, tāpēc tās rāda katra ierīce, kurā pierakstāties.",
  "storage.sent": "Nosūtīts",
  "storage.received": "Saņemts",
  "storage.mediaSent": "Nosūtītās fotogrāfijas, videoklipi, balss ziņas un faili",
  "storage.mediaReceived": "Saņemtās fotogrāfijas, videoklipi, balss ziņas un faili",
  "storage.lessData": "Zvanos izmantot mazāk datu",
  "storage.lessDataOn": "Zemāka kvalitāte, mazāk datu",
  "storage.lessDataOff": "Pilna kvalitāte",
  "storage.lessDataNote": "Pazemina zvanu kvalitāti, lai zvaniem tiktu izmantots mazāk mobilo datu.",
  "storage.usage": "Tīkla lietojums",
  "storage.usageNote": "Skaitīts kopš {date}. Zvani nav iekļauti.",
  "storage.resetUsage": "Atiestatīt statistiku",
  "storage.power": "Enerģijas taupīšana",
  "storage.powerOff": "Izslēgta",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Automātiska",
  "storage.powerNote": "Aptur lielāko daļu kustības un attēlu, lai Parley patērētu mazāk akumulatora enerģijas.",
  "storage.powerAutoNote": "Ieslēdzas pati, kamēr akumulatora uzlādes līmenis ir zem {percent} un ierīce neuzlādējas.",
  "storage.powerAutoNow": "Tagad ieslēgta: akumulatora uzlādes līmenis ir {percent}.",
  "storage.powerAutoUnknown": "Šī pārlūkprogramma nesaka, cik uzlādēts ir akumulators, tāpēc režīms „Automātiska“ šeit paliek izslēgts.",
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
  "help.setupSub": "Jūsu vārds un fotoattēls, tērzēšanas, ko pārnest, un brīdinājumi",
  "help.shortcutsSub": "Meklēšana, jauna tērzēšana, arhīvs, sūtīšana",
  "help.questions": "Biežākie jautājumi",
  "help.q1": "Kā atrast kādu?",
  "help.a1": "Pieskarieties rakstīšanas pogai sadaļā Tērzēšanas un meklējiet pēc vārda, lietotājvārda vai tālruņa numura. Persona parādās tikai tad, ja tai ir Parley konts.",
  "help.q2": "Kā izveidot grupu?",
  "help.a2": "Pieskarieties rakstīšanas pogai, izvēlieties „Jauna grupa”, izvēlieties cilvēkus un pēc tam nosauciet grupu.",
  "help.q3": "Kas ir kopienas?",
  "help.a3": "Kopienā ir sludinājumu kanāls, kurā publicē tikai tās administratori, un visas grupas, ko izveido tās dalībnieki. Pievienojieties kopienai sadaļā Kopienas.",
  "help.q4": "Kā darbojas ieplānotie zvani?",
  "help.a4": "Atveriet sadaļu Zvani un pieskarieties „Ieplānot“ vai pieskarieties „Ieplānot“ kādas personas informācijā. Izvēlieties, kam zvanīt, dienu un laiku. Parley jums atgādinās piecas minūtes iepriekš, un zvans sākas no tā kartītes sadaļā „Gaidāmie“.",
  "help.q5": "Kā darbojas grupu zvani?",
  "help.a5": "Grupā pieskarieties zvana pogai. Balss vai video zvans zvana visiem grupas dalībniekiem, kuri ir brīvi; balss tērzēšana nezvana nevienam, un citi pievienojas, kad vēlas. Ikviens grupas dalībnieks var pievienoties notiekošam zvanam no banera tērzēšanas augšdaļā. Līdz 64 cilvēkiem.",
  "help.q6": "Kā paslēpt tērzēšanu?",
  "help.a6": "Atveriet tās informācijas ekrānu un ieslēdziet Tērzēšanas slēgšanu. Tā pārvietojas uz Slēgtajām tērzēšanām tērzēšanu sarakstā augšdaļā, un to atver ar jūsu PIN kodu.",
  "help.version": "Parley {version}", // en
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
  "privacy.seenNote": "Mani kontakti ir cilvēki, ar kuriem esat tērzējuši vai zvanījuši.",
  "privacy.everyoneSub": "Ikviens Parley",
  "privacy.contactsSub": "Cilvēki, ar kuriem esat tērzējis vai zvanījis",
  "privacy.hiddenSub": "Paslēpts no visiem",
  "privacy.noAddSub": "Neviens nevar jūs pievienot",
  "privacy.photoNote": "Cilvēki, kas nevar redzēt jūsu fotoattēlu, redz jūsu iniciāļus.",
  "privacy.blockedTitle": "Bloķētie",
  "privacy.blockedNote": "Bloķēti cilvēki nevar jums rakstīt, zvanīt vai redzēt jūsu profilu.",
  "privacy.howToBlock": "Lai bloķētu kādu, atveriet viņa tērzēšanas informāciju.",
  "privacy.unblock": "Atbloķēt",
  "privacy.unblockName": "Atbloķēt {name}",
  "notify.style": "Brīdinājumu stils",
  "home.invite": "Uzaicini draugu",
  "home.inviteSub": "Nosūtīt kādam saiti uz Parley",
  "home.inviteText": "Pievienojies man Parley",
  "help.feedbackSub": "Pastāsti komandai, kas darbojas un kas ne",
  "help.privacy": "Privātuma politika",
  "help.privacySub": "Kā Parley apstrādā tavus datus",
  "section.manageStorage": "Pārvaldīt krātuvi",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "Kad izslēgts, fotoattēli pirms nosūtīšanas tiek samazināti.",
  "storage.device": "Šajā ierīcē",
  "storage.manage": "Pārvaldīt krātuvi",
  "storage.manageSub": "{size} multivides šajā ierīcē",
  "storage.manageSubNone": "Šajā ierīcē vēl nav saglabātas multivides",
  "storage.network": "Tīkls",
  "autoDownload.title": "Automātiska multivides lejupielāde",
  "autoDownload.mobile": "Izmantojot mobilos datus",
  "autoDownload.wifi": "Pieslēdzoties Wi-Fi tīklam",
  "autoDownload.none": "Nekāda multivide",
  "autoDownload.all": "Visa multivide",
  "autoDownload.photos": "Fotoattēli",
  "autoDownload.audio": "Audio", // en
  "autoDownload.videos": "Video",
  "autoDownload.documents": "Dokumenti",
  "autoDownload.audioSub": "Balss ziņas un audio faili",
  "autoDownload.documentsSub": "Glabājas šajā ierīcē, tāpēc atveras uzreiz",
  "autoDownload.note": "Jūsu pašu multivide vienmēr tiek rādīta. Datori vienmēr tiek uzskatīti par Wi-Fi.",
  "autoDownload.sheetNote": "Atzīmētais šajā tīklā tiek lejupielādēts pats. Pārējais gaida pieskārienu.",
  "quality.title": "Multivides augšupielādes kvalitāte",
  "quality.row": "Fotoattēli un video",
  "quality.standard": "Standarta kvalitāte",
  "quality.standardSub": "Mazāki un ātrāk nosūtāmi, vislabāk mobilajiem datiem",
  "quality.hd": "HD kvalitāte",
  "quality.hdSub": "Asāki un aptuveni četras reizes lielāki",
  "quality.note": "Katru fotoattēlu un video joprojām var sūtīt citādi: pirms sūtīšanas pieskarieties HD.",
  "manage.onDevice": "Multivide šajā ierīcē",
  "manage.legendMedia": "Multivide",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Krātuve, ko šī pārlūkprogramma piešķir Parley: {media} multivides, {other} citu datu, {free} brīvs",
  "manage.honest": "Dzēšana šeit atbrīvo vietu tikai šajā ierīcē. Faili tiek lejupielādēti vēlreiz, kad tos atverat.",
  "manage.review": "Pārskatīt un dzēst vienumus",
  "manage.large": "Lielāki par 5 MB",
  "manage.chats": "Tērzēšanas",
  "manage.statuses": "Statusa atjauninājumi",
  "manage.other": "Other media",
  "manage.otherSub": "No tērzēšanām, ko šī pārlūkprogramma nesen nav atvērusi",
  "manage.count_one": "{count} fails · {size}",
  "manage.count_other": "{count} faili · {size}",
  "manage.count_zero": "{count} failu · {size}",
  "manage.files_one": "{count} fails",
  "manage.files_other": "{count} faili",
  "manage.files_zero": "{count} failu",
  "manage.emptyTitle": "Šeit vēl nekas nav saglabāts",
  "manage.emptyText": "Multivide, ko atverat, tiek glabāta šajā ierīcē, tāpēc to nekad nelejupielādē divreiz.",
  "manage.sort": "Kārtot",
  "manage.largest": "Lielākie",
  "manage.newest": "Jaunākie",
  "manage.selectAll": "Atlasīt visu",
  "manage.selectNone": "Neatlasīt nevienu",
  "manage.selected_one": "Atlasīts: {count} · {size}",
  "manage.selected_other": "Atlasīts: {count} · {size}",
  "manage.selected_zero": "Atlasīts: {count} · {size}",
  "manage.delete": "Dzēst no šīs ierīces",
  "manage.deleteTitle_one": "Dzēst {count} failu no šīs ierīces?",
  "manage.deleteTitle_other": "Dzēst {count} failus no šīs ierīces?",
  "manage.deleteTitle_zero": "Dzēst {count} failu no šīs ierīces?",
  "manage.deleteBody": "Tie paliek tērzēšanā. Tie tiek lejupielādēti no Parley servera vēlreiz, kad tos atverat.",
  "manage.freeUp": "Atbrīvot vietu",
  "manage.freeUpTitle": "Atbrīvot {size}?",
  "manage.freeUpBody": "Ziņas paliek. Šīs tērzēšanas fotoattēli, video, balss ziņas un dokumenti tiek noņemti no šīs ierīces un lejupielādēti vēlreiz, kad tos atverat.",
  "manage.freed": "Atbrīvots: {size}",
  "manage.pick": "Atlasīt: {name}",
  "manage.chatEmpty": "No šīs tērzēšanas šajā ierīcē nekā nav",
  "manage.back": "Atpakaļ uz sadaļu Pārvaldīt krātuvi",
  "manage.file": "Fails",
  "section.payments": "Maksājumi",
  "home.paymentsSub": "Jūsu UPI ID maksājumu pieprasījumiem",
  "payments.yourId": "Jūsu UPI ID",
  "payments.idLabel": "UPI ID", // en
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "Ievadiet UPI ID, piemēram, name@bank.",
  "payments.nameLabel": "Maksātājiem rādītais vārds",
  "payments.sealedNote": "Šifrēts tikai jūsu pašu ierīcēm. Citi to redz tikai maksājumu kartēs, ko tiem nosūtāt.",
  "payments.saved": "UPI ID saglabāts",
  "payments.cantSave": "Šī ierīce to vēl nevar saglabāt. Atveriet Parley kādā no citām savām ierīcēm un mēģiniet vēlreiz.",
  "payments.emptyTitle": "Pievienojiet savu UPI ID",
  "payments.emptyBody": "Lai cilvēki varētu jums maksāt no maksājuma pieprasījuma savā UPI lietotnē. Tas ir šifrēts jūsu ierīcēm; citi to redz tikai kartēs, ko tiem nosūtāt.",
  "payments.add": "Pievienot UPI ID",
  "payments.change": "Mainīt UPI ID",
  "payments.shownAs": "Rādīts kā {name}",
  "payments.idNote": "Jūsu nosūtītie maksājumu pieprasījumi satur šo UPI ID, šifrētu kartē.",
  "payments.showQr": "Rādīt manu UPI QR kodu",
  "payments.showQrSub": "Kods, ko ikviens var noskenēt, lai jums maksātu",
  "payments.qrLabel": "UPI QR kods maksājumam lietotājam {name}",
  "payments.qrScan": "Noskenējiet ar jebkuru UPI lietotni, lai maksātu",
  "payments.remove": "Noņemt UPI ID",
  "payments.removeTitle": "Noņemt jūsu UPI ID?",
  "payments.removeBody": "Tas tiek noņemts no visām jūsu ierīcēm. Jau nosūtītās kartes saglabā tajās esošo UPI ID.",
  "payments.lockedTitle": "Saglabāts jūsu citās ierīcēs",
  "payments.lockedSub": "Šifrēts tā, lai to varētu nolasīt tikai jūsu ierīces",
  "payments.lockedNote": "Tas tiks rādīts šeit, kad kāda no jūsu citām ierīcēm ar atvērtu Parley būs nosūtījusi šai ierīcei atslēgu.",
  "payments.lockedForm": "Jūsu saglabātais UPI ID ir šifrēts jūsu citām ierīcēm, un šeit to vēl nevar nolasīt. Atveriet Parley kādā no tām vai ierakstiet to šeit.",
  "payments.howTitle": "Kā darbojas maksājumi",
  "payments.how1": "Izvēlne Pievienot → Maksājums tērzēšanā lūdz kādam jums samaksāt, sadala rēķinu grupā vai maksā kādam. Poga „Maksāt ar UPI“ atver maksātāja paša UPI lietotni ar jau ievadītu summu; datorā tiek rādīts UPI QR kods skenēšanai.",
  "payments.how2": "Parley nepārvieto naudu un neredz maksājumus. „Samaksāts“ un „Saņemts“ ir tas, uz ko cilvēki pieskaras kartē, tāpēc pārliecinieties savā UPI lietotnē vai bankā.",
  "payments.how3": "Kartes ir šifrētas no gala līdz galam: serveris nekad neredz summu, piezīmi vai kāda UPI ID.",
  "import.auto": "Katra faila tērzēšana tiek ievietota uzreiz. Parley atrod jūsu vārdu katrā no tām.",
  "import.source.whatsapp": "Izvēlieties eksportēto .zip vai .txt",
  "import.source.telegram": "Izvēlieties eksportēto result.json",
  "chatBackup.downloaded": "Lejupielādēts",
  "chats.callLogKeep": "Glabāt, līdz izdzēšu",
  "chats.callLogKeepSub": "Zvani paliek, līdz tos izdzēšat.",
  "chats.callLogDay": "1 diena",
  "chats.callLogDaySub": "Zvani tiek dzēsti pēc vienas dienas.",
  "chats.callLogWeek": "1 nedēļa",
  "chats.callLogWeekSub": "Zvani tiek dzēsti pēc nedēļas.",
  "chats.callLogQuarter": "3 mēneši",
  "chats.callLogQuarterSub": "Zvani tiek dzēsti pēc trim mēnešiem.",
  "data.downloadAction": "Lejupielādēt",
  "data.started": "Lejupielāde sākta",
  "data.preparing": "Sagatavo jūsu lejupielādi",
  "notify.status": "Statuss",
  "notify.statusSub": "Paziņojumi, kad kāds jūs piemin statusa atjauninājumā",
  "notify.outgoingSound": "Izejošo ziņu skaņa",
  "notify.outgoingSoundSub": "Atskaņo tērzēšanas signālu, kad sūtāt ziņu",
  "security.title": "Drošība",
  "security.notify": "Drošības paziņojumi",
  "appearance.themeAuto": "Automātiski",
  "appearance.themeNote": "Automātiski seko jūsu tālruņa gaišajam vai tumšajam iestatījumam.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "Saņemiet paziņojumu savās citās ierīcēs, kad jūsu kontā kāds pierakstās jaunā vietā.",
  "security.alertTitle": "Jauna pierakstīšanās jūsu kontā",
  "security.alertBody": "{device}. Ja tas nebijāt jūs, izrakstiet to sadaļā Iestatījumi → Saistītās ierīces.",
  "strict.group": "Stingrais režīms",
  "strict.title": "Stingrais režīms",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "Tiem, kas var tikt izvēlēti par mērķi: žurnālistiem, aktīvistiem, publiskām personām vai cilvēkiem, kurus ļaunprātīgi vajā.",
  "strict.onNote": "Tā mainītie iestatījumi tiek paturēti, kamēr tas ir ieslēgts. Izslēdzot tie atgriežas tādi, kādi bija.",
  "strict.held": "Šo iestata stingrais režīms. Izslēdziet to, lai mainītu.",
  "strict.heldShort": "Izslēgts, kamēr stingrais režīms ir ieslēgts",
  "strict.askTitle": "Ieslēgt stingro režīmu?",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "Drošības paziņojumi paliek ieslēgti",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "Ieslēgt",
  "strict.turnedOn": "Stingrais režīms ir ieslēgts",
  "strict.turnedOff": "Stingrais režīms ir izslēgts. Jūsu iestatījumi ir atgriezti tādi, kādi bija.",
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
