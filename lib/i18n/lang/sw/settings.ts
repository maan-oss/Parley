import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const sw: Translation<typeof en> = {
  "import.contacts.title": "Anwani kutoka faili",
  "import.contacts.text": "Tumia faili la anwani (.vcf) kutoka kwenye simu yako, iCloud au Google Contacts.",
  "import.contacts.choose": "Chagua faili la anwani",
  "import.contacts.count_one": "Anwani {count} yenye nambari",
  "import.contacts.count_other": "Anwani {count} zenye nambari",
  "import.contacts.find": "Tafuta kwenye Parley",
  "import.contacts.error": "Faili hili halina anwani zenye nambari.",
  "import.row.title": "Ingiza mazungumzo",
  "import.row.sub": "Leta mazungumzo kutoka WhatsApp au Telegram",
  "import.title": "Mazungumzo yaliyoingizwa",
  "import.empty.title": "Hakuna mazungumzo yaliyoingizwa",
  "import.empty.text": "Mazungumzo unayoleta yamesimbwa fiche kutoka mwanzo hadi mwisho. Yanaonekana kwenye vifaa vyako vyote, na Parley haiwezi kuyasoma.",
  "import.count_one": "ujumbe {count}",
  "import.count_other": "ujumbe {count}",
  "import.files_one": "faili {count}",
  "import.files_other": "faili {count}",
  "import.choose": "Chagua faili",
  "import.another": "Chagua faili nyingine",
  "import.reading": "Inasoma faili…",
  "import.review.title": "Chagua cha kuingiza",
  "import.review.text": "Weka alama kwenye mazungumzo utakayoingiza. Kisha chagua jina lako katika kila moja.",
  "import.review.me": "Jina lipi ni lako?",
  "import.review.notSure": "Sina uhakika",
  "import.review.import_one": "Ingiza mazungumzo {count}",
  "import.review.import_other": "Ingiza mazungumzo {count}",
  "import.review.none": "Chagua mazungumzo",
  "import.saving": "Inaingiza… {done} kati ya {total}",
  "import.done.title": "Mazungumzo yameingizwa",
  "import.done.text": "Yako hapa sasa, na yanafika kwenye vifaa vyako vingine yanaposawazishwa.",
  "import.missing_one": "Faili {count} haikuwa kwenye usafirishaji, kwa hiyo haiwezi kuonyeshwa.",
  "import.missing_other": "Faili {count} hazikuwa kwenye usafirishaji, kwa hiyo haziwezi kuonyeshwa.",
  "import.error.notExport": "Hii si usafirishaji kutoka WhatsApp au Telegram.",
  "import.error.read": "Parley imeshindwa kusoma faili hiyo.",
  "import.viewer.note": "Yamesimbwa fiche kutoka mwanzo hadi mwisho. Parley haiwezi kusoma mazungumzo haya, na yanaonekana kwenye vifaa vyako vyote.",
  "import.syncing": "Yanatumwa kwenye vifaa vyako vingine…",
  "import.media.missing": "Haipo kwenye usafirishaji",
  "import.media.open": "Fungua",
  "import.remove": "Ondoa mazungumzo",
  "import.remove.title": "Ondoa mazungumzo haya?",
  "import.remove.text": "Yanaondolewa kwenye kifaa hiki na vifaa vyako vingine. Faili lako la kuhamisha halibadiliki.",
  "import.remove.confirm": "Ondoa",
  "import.how.title": "Jinsi ya kusafirisha",
  "import.how.whatsapp": "Katika WhatsApp, fungua mazungumzo kisha uchague Hamisha mazungumzo. Chagua Jumuisha media ili kuleta picha na ujumbe wa sauti, kisha hifadhi faili.",
  "import.how.telegram": "Katika Telegram Desktop, chagua Hamisha historia ya mazungumzo kisha uchague JSON. Kisha chagua faili hiyo hapa.",
  "privacy.messagesQuestion": "Nani anaweza kukutumia ujumbe",
  "privacy.messagesNote": "Mtu asiyeweza kukutumia ujumbe anaambiwa anapojaribu kuanzisha mazungumzo.",
  "privacy.noMessagesSub": "Hakuna anayeweza kuanzisha mazungumzo nawe",
  "backup.sub": "Hifadhi ujumbe wako kwenye faili linalofunguliwa na nenosiri lako la siri pekee",
  "backup.saveTitle": "Hifadhi nakala rudufu",
  "backup.saveBody": "Parley inaandika ujumbe ambao kivinjari hiki kimeusoma kwenye faili moja, kisha inausimba fiche kwa nenosiri lako la siri. Parley haihifadhi faili hilo. Ukipoteza nenosiri la siri, nakala rudufu haitafunguka.",
  "backup.passphrase": "Nenosiri la siri",
  "backup.again": "Liandike tena",
  "backup.save": "Hifadhi nakala rudufu",
  "backup.saving": "Inatengeneza nakala rudufu…",
  "backup.saved_one": "Nakala rudufu ya ujumbe {count} imehifadhiwa.",
  "backup.saved_other": "Nakala rudufu ya ujumbe {count} imehifadhiwa.",
  "backup.restoreTitle": "Rejesha nakala rudufu",
  "backup.restoreBody": "Chagua faili la nakala rudufu kisha uweke nenosiri lake la siri. Ujumbe utarudi kwenye kivinjari hiki, na ukurasa utapakiwa upya.",
  "backup.file": "Faili la nakala rudufu",
  "backup.restore": "Rejesha",
  "backup.restoring": "Inarejesha…",
  "backup.restored_one": "Ujumbe {count} umerejeshwa. Inapakia upya…",
  "backup.restored_other": "Ujumbe {count} umerejeshwa. Inapakia upya…",
  "section.chatBackup": "Nakala rudufu ya mazungumzo",
  "chatBackup.row": "Nakala rudufu ya mazungumzo",
  "chatBackup.rowOff": "Imezimwa",
  "chatBackup.rowLast": "Nakala ya mwisho: {when}",
  "chatBackup.rowNone": "Imewashwa, nakala ya kwanza haijakamilika",
  "chatBackup.offTitle": "Hifadhi nakala rudufu ya mazungumzo yako",
  "chatBackup.offBody": "Pata ujumbe wako tena ukipoteza au kubadilisha simu, bila kuhitaji kifaa kingine. Ni ufunguo wako wa kurejesha au passkey yako pekee vinavyoweza kufungua nakala rudufu. Parley haiwezi.",
  "chatBackup.turnOn": "Washa nakala rudufu",
  "chatBackup.onTitle": "Mazungumzo yako yamehifadhiwa nakala rudufu",
  "chatBackup.noneYetTitle": "Nakala rudufu imewashwa",
  "chatBackup.noneYet": "Nakala rudufu ya kwanza bado haijakamilika.",
  "chatBackup.lastBackup": "Nakala rudufu ya mwisho",
  "chatBackup.size": "Ukubwa",
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Imetengenezwa kwenye kifaa hiki",
  "chatBackup.madeOn": "Imetengenezwa kwenye {device}",
  "chatBackup.otherDevice": "{device} ndicho kinachotengeneza nakala zako rudufu. Hifadhi nakala sasa ili zitengenezwe kwenye kifaa hiki badala yake.",
  "chatBackup.deviceGone": "Kifaa kilichotengeneza nakala zako rudufu kimetoka. Hifadhi nakala sasa ili uendelee kutoka kwenye kifaa hiki.",
  "chatBackup.olderOnServer": "Seva ya Parley inaorodhesha nakala rudufu ya zamani zaidi kuliko ya mwisho iliyotengenezwa na kifaa hiki, kwa hiyo mpya inahitajika sasa.",
  "chatBackup.backUpNow": "Hifadhi nakala sasa",
  "chatBackup.preparing": "Inasimba fiche ujumbe wako…",
  "chatBackup.backingUp": "Inahifadhi nakala rudufu… {percent}",
  "chatBackup.sent": "{size} imetumwa, imesimbwa fiche kutoka mwanzo hadi mwisho",
  "chatBackup.finishing": "Inamalizia…",
  "chatBackup.doneToast": "Mazungumzo yako yamehifadhiwa nakala rudufu.",
  "chatBackup.settings": "Hifadhi nakala",
  "chatBackup.frequency": "Hifadhi nakala kiotomatiki",
  "chatBackup.daily": "Kila siku",
  "chatBackup.dailySub": "Mara moja kwa siku, Parley ikiwa imefunguliwa",
  "chatBackup.weekly": "Kila wiki",
  "chatBackup.weeklySub": "Mara moja kwa wiki, Parley ikiwa imefunguliwa",
  "chatBackup.monthly": "Kila mwezi",
  "chatBackup.monthlySub": "Mara moja kwa mwezi, Parley ikiwa imefunguliwa",
  "chatBackup.off": "Imezimwa",
  "chatBackup.offSub": "Ukigusa Hifadhi nakala sasa pekee",
  "chatBackup.videos": "Jumuisha video",
  "chatBackup.videosOn": "Video zinachezeka kwenye simu mpya",
  "chatBackup.videosOff": "Video zinabaki zimefungwa kwenye simu mpya",
  "chatBackup.wifi": "Hifadhi nakala kwenye Wi-Fi pekee",
  "chatBackup.wifiOn": "Nakala za kiotomatiki zinasubiri Wi-Fi",
  "chatBackup.wifiOff": "Nakala za kiotomatiki hutumia data ya simu pia",
  "chatBackup.settingsNote": "Nakala rudufu ina maandishi ya ujumbe wako na funguo za picha, video na hati zako. Faili zenyewe zinabaki kwenye seva ya Parley, zimesimbwa fiche, kwa hiyo nakala rudufu inabaki ndogo.",
  "chatBackup.protection": "Usimbaji fiche kutoka mwanzo hadi mwisho",
  "chatBackup.byKey": "Imelindwa kwa ufunguo wa kurejesha",
  "chatBackup.byKeySub": "Ufunguo wako wa tarakimu 64 unaifungua",
  "chatBackup.byPasskey": "Imelindwa kwa passkey",
  "chatBackup.byPasskeySub": "Alama yako ya kidole, uso au kufunga skrini kunaifungua",
  "chatBackup.protectionNote": "Parley haiwezi kufungua nakala rudufu yako wala kuweka upya ufunguo wake. Bila ufunguo au passkey yako, nakala rudufu haiwezi kurejeshwa.",
  "chatBackup.changeTitle": "Badilisha ulinzi",
  "chatBackup.changeKey": "Badilisha ufunguo wa kurejesha",
  "chatBackup.changeKeySub": "Pata ufunguo mpya. Wa zamani utaacha kufanya kazi.",
  "chatBackup.usePasskey": "Tumia passkey badala yake",
  "chatBackup.usePasskeySub": "Ifungue kwa alama ya kidole, uso au kufunga skrini",
  "chatBackup.useKey": "Tumia ufunguo wa kurejesha badala yake",
  "chatBackup.useKeySub": "Ufunguo wa tarakimu 64 unaofanya kazi kwenye simu yoyote",
  "chatBackup.changeNote": "Nakala rudufu yako inasimbwa fiche tena mara moja. Ulinzi wa zamani unaacha kufanya kazi mara hilo likikamilika.",
  "chatBackup.restoreRow": "Rejesha kutoka kwenye nakala rudufu",
  "chatBackup.restoreRowSub": "Rudisha ujumbe kutoka kwenye nakala rudufu yako kwenye kifaa hiki",
  "chatBackup.fileGroup": "Faili la nakala rudufu",
  "chatBackup.fileRow": "Faili la nakala rudufu",
  "chatBackup.turnOff": "Zima nakala rudufu",
  "chatBackup.turnOffSub": "Inafuta nakala rudufu yako kutoka kwenye seva ya Parley",
  "chatBackup.turnOffTitle": "Uzime nakala rudufu ya mazungumzo?",
  "chatBackup.turnOffBody": "Nakala rudufu yako inafutwa kutoka kwenye seva ya Parley sasa. Ujumbe ulio kwenye vifaa vyako unabaki.",
  "chatBackup.turnOffAction": "Zima",
  "chatBackup.turnedOff": "Nakala rudufu ya mazungumzo imezimwa. Nakala yako ilifutwa.",
  "chatBackup.protectTitle": "Linda nakala rudufu yako",
  "chatBackup.protectBody": "Chagua kinachofungua nakala rudufu yako. Parley haiwezi kuifungua, wala kuiweka upya kwa ajili yako.",
  "chatBackup.passkeyOption": "Passkey", // en
  "chatBackup.passkeyOptionSub": "Alama yako ya kidole, uso au kufunga skrini. Bora zaidi passkey zako zinapohamia nawe kwenye simu mpya.",
  "chatBackup.passkeyNo": "Kivinjari hiki hakiwezi kufunga nakala rudufu kwa passkey.",
  "chatBackup.keyOption": "Ufunguo wa kurejesha wa tarakimu 64",
  "chatBackup.keyOptionSub": "Uandike au uuhifadhi kwenye kidhibiti cha manenosiri. Unafanya kazi kwenye simu yoyote.",
  "chatBackup.recommended": "Inapendekezwa",
  "chatBackup.continue": "Endelea",
  "chatBackup.keyTitle": "Ufunguo wako wa kurejesha",
  "chatBackup.keyBody": "Uandike au uuhifadhi mahali salama, mbali na simu hii. Utauhitaji ili kurejesha mazungumzo yako, na Parley haiwezi kuuonyesha tena.",
  "chatBackup.keyAria": "Ufunguo wa kurejesha, makundi 16 ya tarakimu 4",
  "chatBackup.copy": "Nakili",
  "chatBackup.copied": "Ufunguo umenakiliwa. Ubandike mahali salama.",
  "chatBackup.download": "Hifadhi kama faili",
  "chatBackup.saved": "Nimeuhifadhi",
  "chatBackup.group": "Kundi {n}",
  "chatBackup.groupDigits": "Kundi {n}: {digits}",
  "chatBackup.confirmTitle": "Thibitisha ufunguo wako",
  "chatBackup.confirmBody": "Andika makundi {a} na {b} ya ufunguo wako wa kurejesha, ili ujue unao.",
  "chatBackup.confirmWrong": "Hilo halilingani na ufunguo wako. Angalia makundi hayo mawili kisha ujaribu tena.",
  "chatBackup.showAgain": "Onyesha ufunguo",
  "chatBackup.confirm": "Washa nakala rudufu",
  "chatBackup.confirmChange": "Tumia ufunguo mpya",
  "chatBackup.passkeyWaiting": "Tumia passkey yako kufunga nakala rudufu…",
  "chatBackup.passkeyName": "Nakala rudufu ya mazungumzo",
  "chatBackup.keyFileTitle": "Nakala rudufu ya mazungumzo ya Parley: ufunguo wa kurejesha wa @{handle}",
  "chatBackup.keyFileNote": "Uhifadhi mahali salama, mbali na simu yako. Unafungua nakala rudufu ya mazungumzo yako, na Parley haiwezi kuuweka upya.",
  "chatBackup.restoreTitle": "Rejesha mazungumzo yako",
  "chatBackup.restoreFrom": "Nakala rudufu ya {when}",
  "chatBackup.restoreSize": "{size}, imetengenezwa kwenye {device}",
  "chatBackup.restoreBody": "Weka ufunguo wa kurejesha uliouhifadhi ulipowasha nakala rudufu.",
  "chatBackup.restorePasskeyBody": "Nakala rudufu hii imefungwa kwa passkey. Itumie kurejesha mazungumzo yako.",
  "chatBackup.keyLabel": "Ufunguo wa kurejesha",
  "chatBackup.keyPlaceholder": "Tarakimu 64",
  "chatBackup.keyCount": "{count} kati ya tarakimu 64",
  "chatBackup.restore": "Rejesha",
  "chatBackup.restorePasskey": "Rejesha kwa passkey",
  "chatBackup.notNow": "Si sasa",
  "chatBackup.checking": "Inakagua ufunguo wako…",
  "chatBackup.downloading": "{got} kati ya {total}",
  "chatBackup.restoring": "Inarejesha… {percent}",
  "chatBackup.restoredTitle": "Mazungumzo yamerejeshwa",
  "chatBackup.restored_one": "Ujumbe {count} umerudi kutoka kwenye nakala rudufu yako.",
  "chatBackup.restored_other": "Ujumbe {count} umerudi kutoka kwenye nakala rudufu yako.",
  "chatBackup.restoredNone": "Kila kitu kwenye nakala rudufu yako kilikuwa tayari kwenye kifaa hiki.",
  "chatBackup.restoredNote": "Ujumbe uliofika baada ya {when} unaonyesha “Inasubiri ujumbe huu” hadi ugusa Omba tena, ili simu ya mtumaji iutume tena.",
  "chatBackup.close": "Imekamilika",
  "chatBackup.unlockTitle": "Hifadhi nakala kutoka kwenye kifaa hiki",
  "chatBackup.unlockBody": "Weka ufunguo wako wa kurejesha mara moja, ili kifaa hiki kiweze kutengeneza nakala zako rudufu.",
  "chatBackup.unlockPasskeyBody": "Tumia passkey yako mara moja, ili kifaa hiki kiweze kutengeneza nakala zako rudufu.",
  "chatBackup.unlock": "Endelea",
  "chatBackup.unlockPasskey": "Tumia passkey",
  "chatBackup.offerOther": "Unaweza pia kuidhinisha kifaa hiki kwenye simu au kompyuta iliyoingia.",
  "back": "Rudi kwenye mipangilio",
  "title": "Mipangilio",
  "section.account": "Akaunti",
  "section.privacy": "Faragha",
  "section.devices": "Vifaa vilivyounganishwa",
  "section.chats": "Mazungumzo",
  "section.notifications": "Arifa",
  "section.appearance": "Appearance preferences",
  "section.accessibility": "Upatikanaji",
  "section.storage": "Data yako",
  "section.help": "Msaada na kuhusu",
  "section.notFound": "Haijapatikana",
  "section.missing": "Ukurasa huo wa mipangilio haupo.",
  "appearance.theme": "Mandhari",
  "appearance.themeLight": "Angavu",
  "appearance.themeDark": "Giza",
  "appearance.languageHint": "Menyu na lebo zinabadilika mara moja. Ujumbe unabaki kwenye lugha uliyoandikwa.",
  "home.aboutEmpty": "Ongeza mstari wa kuhusu",
  "home.accountSub": "Picha, jina, jina la mtumiaji, simu, nenosiri, data yako",
  "home.privacySub": "Mara ya mwisho kuonekana, picha, kuhusu, vikundi, hali, risiti za kusoma, watu waliozuiwa",
  "home.devicesSub": "Mahali ulipoingia, unganisha kifaa kipya",
  "home.chatsSub": "Mazungumzo mapya, kumbukumbu, midia, mazungumzo yaliyofungwa",
  "home.notificationsSub": "Ujumbe, vikundi, simu, sauti ya ujumbe",
  "home.accessibilitySub": "Mwendo, ukubwa wa maandishi, utofautishaji",
  "home.helpSub": "Maswali, njia za mkato za kibodi, Parley bado haifanyi nini",
  "home.signOut": "Toka",
  "home.signingOut": "Inatoka…",
  "home.signOutTitle": "Utoke kwenye Parley?",
  "home.signOutBody": "Kivinjari hiki kitasahau mazungumzo yako na funguo zako. Unaweza kuingia tena wakati wowote.",
  "home.signOutAction": "Toka",
  "home.signedInAs": "Umeingia kama {handle}",
  "account.photoUpdated": "Picha ya wasifu imesasishwa",
  "account.photoRemoved": "Picha ya wasifu imeondolewa",
  "account.name": "Jina",
  "account.about": "Kuhusu",
  "account.saveProfile": "Hifadhi wasifu",
  "account.profileSaved": "Wasifu umehifadhiwa",
  "account.saving": "Inahifadhi…",
  "profile.editName": "Hariri jina",
  "profile.editAbout": "Hariri kuhusu",
  "profile.addAbout": "Ongeza mstari kukuhusu",
  "profile.hint": "Gusa jina lako, mstari wako au bango lako ili ubadilishe.",
  "profile.bannerUpdated": "Bango limesasishwa",
  "profile.bannerRemoved": "Bango limeondolewa",
  "qr.open": "Msimbo wa QR",
  "qr.title": "Msimbo wa QR",
  "qr.mine": "Msimbo wangu",
  "qr.scan": "Changanua msimbo",
  "qr.contact": "Anwani ya Parley",
  "qr.codeLabel": "Msimbo wa QR wa kumtumia {name} ujumbe kwenye Parley",
  "qr.private": "Msimbo wako wa QR ni wa faragha. Mtu yeyote utakayemshirikisha anaweza kuuchanganua ili kukutumia ujumbe, hata kama anwani zako pekee ndizo zinazoweza kufanya hivyo.",
  "qr.copyLink": "Nakili kiungo",
  "qr.copied": "Kiungo kimenakiliwa",
  "qr.shareText": "Mtumie {name} ujumbe kwenye Parley",
  "qr.reset": "Weka upya msimbo wa QR",
  "qr.resetTitle": "Ungependa kuweka upya msimbo wako wa QR?",
  "qr.resetBody": "Msimbo wako wa sasa wa QR na kiungo vitaacha kufanya kazi. Yeyote aliye navyo atahitaji msimbo wako mpya.",
  "qr.resetAction": "Weka upya",
  "qr.resetDone": "Msimbo wa QR umewekwa upya",
  "qr.pointCamera": "Elekeza kamera kwenye msimbo wa QR wa Parley",
  "qr.scanHint": "Changanua msimbo wa QR wa Parley wa mtu ili uone ni nani na umtumie ujumbe.",
  "qr.fromPhoto": "Changanua kutoka kwenye picha",
  "qr.scanAgain": "Changanua tena",
  "qr.reading": "Inasoma picha…",
  "bump.open": "Gusanisha kushiriki",
  "bump.title": "Gusanisha kushiriki",
  "bump.listenTitle": "Gusa simu pamoja",
  "bump.timeout": "Hakuna simu iliyokaribia vya kutosha",
  "bump.again": "Jaribu tena",
  "bump.noSound": "Kivinjari hiki hakiwezi kushiriki kwa sauti",
  "bump.micOff": "Ruhusu maikrofoni ili Parley igusanishe",
  "bump.save": "Hifadhi anwani",
  "bump.notNow": "Sio sasa",
  "bump.saved": "Imehifadhiwa kwenye anwani zako",
  "username.title": "Jina la mtumiaji",
  "username.changed": "Jina lako la mtumiaji sasa ni {handle}",
  "username.wait": "Umebadilisha jina lako la mtumiaji hivi karibuni. Unaweza kulibadilisha tena tarehe {date}.",
  "username.invalid": "Tumia herufi 3 hadi 24 ndogo, namba, nukta au mstari wa chini.",
  "username.rules": "Herufi 3 hadi 24 ndogo, namba, nukta au mstari wa chini. Unaweza kulibadilisha mara moja kila siku 14.",
  "username.change": "Badilisha jina la mtumiaji",
  "phone.title": "Namba ya simu",
  "phone.placeholder": "Si lazima, mfano +255 700 000 000",
  "phone.hint": "Watu wanaweza kukupata kwa namba yako wanapotafuta kwenye Parley. Namba yako haioneshwi kamwe kwenye matokeo ya utafutaji.",
  "phone.save": "Hifadhi namba",
  "phone.saved": "Namba ya simu imehifadhiwa",
  "phone.removed": "Namba ya simu imeondolewa",
  "password.title": "Nenosiri",
  "password.mismatch": "Manenosiri mapya hayalingani.",
  "password.changed": "Nenosiri limebadilishwa. Vifaa vingine vimetolewa.",
  "password.current": "Nenosiri la sasa",
  "password.newPlaceholder": "Nenosiri jipya (herufi {min} au zaidi)",
  "password.new": "Nenosiri jipya",
  "password.againPlaceholder": "Andika nenosiri jipya tena",
  "password.confirm": "Thibitisha nenosiri jipya",
  "password.changing": "Inabadilisha…",
  "password.change": "Badilisha nenosiri",
  "twoStep.title": "Uthibitishaji wa hatua mbili",
  "passkeys.title": "Passkey",
  "passkeys.intro": "Ingia kwa alama ya kidole, uso au kufuli ya skrini badala ya nenosiri lako.",
  "passkeys.none": "Bado hakuna passkeys.",
  "passkeys.addedOn": "Imeongezwa {date}",
  "passkeys.lastUsed": "Imetumika mara ya mwisho {date}",
  "passkeys.neverUsed": "Bado haijatumika",
  "passkeys.namePlaceholder": "Ipe passkey hii jina",
  "passkeys.add": "Ongeza passkey",
  "passkeys.remove": "Ondoa",
  "passkeys.removeTitle": "Ondoa passkey hii?",
  "passkeys.removeText": "Hutaweza tena kuingia kwa kutumia passkey hii.",
  "passkeys.removed": "Passkey imeondolewa",
  "passkeys.added": "Passkey imeongezwa",
  "passkeys.unsupported": "Kivinjari hiki hakiwezi kutumia passkeys.",
  "passkeys.defaultName": "Passkey", // en
  "twoStep.turnedOn": "Uthibitishaji wa hatua mbili umewashwa",
  "twoStep.turnedOff": "Uthibitishaji wa hatua mbili umezimwa",
  "twoStep.checking": "Inakagua…",
  "twoStep.onText": "Imewashwa. Kuingia kunahitaji msimbo kutoka kwenye programu yako ya uthibitishaji.",
  "twoStep.yourPassword": "Nenosiri lako",
  "twoStep.passwordLabel": "Nenosiri la kuzima hatua mbili",
  "twoStep.turnOff": "Zima",
  "twoStep.turnOffButton": "Zima hatua mbili",
  "twoStep.setupText": "Ongeza ufunguo huu kwenye programu ya uthibitishaji, kisha weka msimbo wa tarakimu sita unaoonyesha.",
  "twoStep.copyKey": "Nakili ufunguo wa usanidi",
  "twoStep.keyCopied": "Ufunguo wa usanidi umenakiliwa",
  "twoStep.codePlaceholder": "Msimbo wa tarakimu 6",
  "twoStep.codeLabel": "Msimbo kutoka kwenye programu yako",
  "twoStep.turnOn": "Washa",
  "twoStep.offText": "Imezimwa. Ongeza hatua ya pili ili kuingia kutoka kwenye kifaa kipya.",
  "twoStep.setUp": "Sanidi",
  "recovery.title": "Msimbo wa urejeshaji",
  "recovery.created": "Msimbo mpya wa urejeshaji umetengenezwa. Cha zamani hakifanyi kazi tena.",
  "recovery.text": "Tumia msimbo huu pamoja na jina lako la mtumiaji kuweka upya nenosiri ulilosahau. Kutengeneza msimbo mpya kunasimamisha ule wa zamani.",
  "recovery.passwordLabel": "Nenosiri la kutengeneza msimbo mpya wa urejeshaji",
  "recovery.createCode": "Tengeneza msimbo mpya",
  "recovery.createNew": "Tengeneza msimbo mpya wa urejeshaji",
  "recovery.sheetTitle": "Msimbo wako mpya wa urejeshaji",
  "recovery.sheetText": "Andika hili na uliweke mahali salama. Halitaonyeshwa tena.",
  "recovery.saved": "Nimeuhifadhi",
  "data.download": "Pakua data yangu",
  "data.downloadSub": "Faili la ZIP lenye mazungumzo, simu, hali, mipangilio na midia yako",
  "deleteAccount.row": "Futa akaunti",
  "deleteAccount.rowSub": "Inaondoa wasifu wako, mazungumzo uliyoanzisha na data yako",
  "deleteAccount.title": "Ufute akaunti yako?",
  "deleteAccount.body": "Hili haliwezi kutenduliwa. Unaondoka kwenye kila kikundi, ujumbe wako unaondolewa kwenye mazungumzo yako, na anwani zako zinaona “Akaunti imefutwa” mahali ulipokuwa.",
  "deleteAccount.name": "Akaunti imefutwa",
  "deleteAccount.passwordLabel": "Nenosiri la kufuta akaunti",
  "deleteAccount.keep": "Endelea kuwa na akaunti",
  "deleteAccount.deleting": "Inafuta…",
  "visibility.everyone": "Kila mtu",
  "visibility.contacts": "Anwani zangu",
  "visibility.nobody": "Hakuna mtu",
  "privacy.lastSeen": "Mara ya mwisho mtandaoni",
  "privacy.lastSeenQuestion": "Nani anaweza kuona ulipokuwa mtandaoni mara ya mwisho",
  "privacy.lastSeenNote": "Kuchagua Hakuna mtu pia kunakuficha nyakati za mwisho kuonekana za watu wengine.",
  "privacy.photo": "Picha ya wasifu",
  "privacy.photoQuestion": "Nani anaweza kuona picha yako ya wasifu",
  "privacy.about": "Kuhusu",
  "privacy.aboutQuestion": "Nani anaweza kuona mstari wako wa kuhusu",
  "privacy.groups": "Vikundi",
  "privacy.groupsQuestion": "Nani anaweza kukuongeza kwenye vikundi",
  "privacy.groupsNote": "Yeyote asiyeweza kukuongeza anaweza kukutumia kiungo cha kujiunga badala yake.",
  "privacy.calls": "Simu",
  "privacy.callFiltering": "Simu kutoka kwa watu wasiojulikana",
  "privacy.callFilteringNote": "Simu kutoka kwa anwani zako huita kila wakati.",
  "privacy.filterNever": "Zilie kama kawaida",
  "privacy.filterNeverSub": "Simu za yeyote anayeweza kukupigia zinalia kama kawaida.",
  "privacy.filterAsk": "Uliza kwa nini wanapiga simu",
  "privacy.filterAskSub": "Wanasema wao ni nani na kwa nini wanapiga kabla simu haijalia.",
  "privacy.silenceCalls": "Zima simu za watu wasiojulikana",
  "privacy.silenceCallsSub": "Hazilii na zinaonekana kama simu ambazo hazikupokelewa.",
  "privacy.protectIp": "Linda anwani ya IP kwenye simu",
  "privacy.protectIpSub": "Simu zinapita kwenye relay ya Parley, kwa hiyo anwani yako ya IP inabaki imefichwa.",
  "privacy.cameraEffects": "Ruhusu madoido ya kamera",
  "privacy.cameraEffectsSub": "Vichujio na mandharinyuma kwenye simu za video.",
  "privacy.messages": "Ujumbe",
  "privacy.readReceipts": "Risiti za kusoma",
  "privacy.readReceiptsSub": "Alama za bluu unapokuwa umesoma ujumbe",
  "privacy.typing": "Kiashiria cha kuandika",
  "privacy.typingSub": "Ruhusu watu waone unapoandika",
  "privacy.blocked": "Waliozuiwa ({count})",
  "privacy.noneBlocked": "Hakuna aliyezuiwa",
  "privacy.unknownPerson": "Mtu asiyejulikana",
  "privacy.unblocked": "Amefunguliwa",
  "devices.title": "Tumia Parley kwenye kivinjari kingine",
  "devices.text": "Onyesha msimbo hapa, uchanganue au uandike huko, kisha uruhusu. Hakuna nenosiri linalohitajika kwenye kivinjari kipya.",
  "devices.signedIn": "Umeingia",
  "devices.thisDevice": "{device} · kifaa hiki",
  "devices.activeNow": "Kinatumika sasa · tangu {since}",
  "devices.lastActive": "Kilitumika mara ya mwisho {when} · tangu {since}",
  "devices.signOut": "Toa {device}",
  "devices.signedOut": "Kimetolewa kwenye kifaa hicho",
  "devices.othersTitle": "Utoe vifaa vingine?",
  "devices.othersBody": "Kila mahali isipokuwa kifaa hiki, utahitaji kuingia tena.",
  "devices.othersAction": "Toa vifaa vingine",
  "devices.othersDone": "Vifaa vingine vimetolewa",
  "devices.signOutAll": "Toa vifaa vyote vingine",
  "devices.label": "{browser} kwenye {os}",
  "devices.browser": "Kivinjari",
  "devices.unknownOs": "Kifaa kisichojulikana",
  "timer.off": "Imezimwa",
  "timer.offSub": "Ujumbe unabaki hadi mtu afute",
  "timer.24h": "Saa 24",
  "timer.24hSub": "Ujumbe unatoweka baada ya siku moja",
  "timer.7d": "Siku 7",
  "timer.7dSub": "Ujumbe unatoweka baada ya wiki moja",
  "timer.90d": "Siku 90",
  "timer.90dSub": "Ujumbe unatoweka baada ya miezi mitatu",
  "chats.display": "Onyesho",
  "chats.enterSends": "Enter kutuma",
  "chats.enterSendsSub": "Kwenye kompyuta: Enter inatuma, Shift+Enter inaongeza mstari",
  "chats.listOpensOn": "Orodha ya mazungumzo inafunguka kwenye",
  "chats.newChats": "Mazungumzo mapya",
  "chats.timer": "Ujumbe unaotoweka kwa chaguo-msingi",
  "chats.timerOffSub": "Imezimwa. Mazungumzo mapya yanabaki na ujumbe wake",
  "chats.timerOn": "Mazungumzo mapya yanaanza na {length}",
  "chats.timerOff": "Mazungumzo mapya yanabaki na ujumbe wake",
  "chats.timerNote": "Kila mazungumzo yanaweza kubadilisha kipima muda chake kutoka kwenye skrini yake ya taarifa.",
  "chats.archive": "Kumbukumbu",
  "chats.keepArchived": "Weka mazungumzo kwenye kumbukumbu",
  "chats.keepArchivedOn": "Ujumbe mpya haufunguli kumbukumbu",
  "chats.keepArchivedOff": "Ujumbe mpya unazirudisha",
  "chats.showUpdates": "Onyesha masasisho",
  "chats.showUpdatesOn": "Masasisho yanaonekana kwenye orodha yako ya mazungumzo",
  "chats.showUpdatesOff": "Masasisho yamefichwa kwenye orodha yako ya mazungumzo",
  "chats.links": "Viungo",
  "chats.linkPreviews": "Muhtasari wa viungo",
  "chats.linkPreviewsOn": "Kadi za viungo vya wavuti kwenye mazungumzo",
  "chats.linkPreviewsOff": "Hakuna kadi, na hakuna kinachopakuliwa kwa viungo unavyotuma",
  "chats.voiceTranscripts": "Maandishi ya ujumbe wa sauti",
  "chats.voiceTranscriptsOn": "Ujumbe wa sauti unapata toleo la maandishi, linalotumwa nao.",
  "chats.voiceTranscriptsOff": "Ujumbe wa sauti unatumwa bila toleo la maandishi.",
  "chats.voiceTranscriptsNote": "Chrome na Edge hutuma sauti kwa huduma yao ya usemi. Vivinjari vingine havitumi maandishi.",
  "chats.linkPreviewsNote": "Seva ya Parley hupakua kila kiungo mara moja ili kutengeneza kadi yake.",
  "chats.history": "Historia",
  "chats.clearAll": "Futa mazungumzo yote",
  "chats.clearAllSub": "Inatoa ujumbe kwenye kila mazungumzo. Mazungumzo yanabaki kwenye orodha yako.",
  "chats.clearAllTitle": "Ufute mazungumzo yote?",
  "chats.clearAllBody": "Kila ujumbe unaondolewa kwenye mazungumzo yako. Vikundi na anwani vinabaki.",
  "chats.clearAllAction": "Futa yote",
  "chats.cleared": "Mazungumzo yote yamefutwa",
  "locked.count_one": "Mazungumzo {count}, yanafunguliwa kwa PIN yako",
  "locked.count_other": "Mazungumzo {count}, yanafunguliwa kwa PIN yako",
  "locked.none": "Hakuna yaliyofungwa kwa sasa",
  "locked.start": "Funga mazungumzo kutoka kwenye skrini yake ya taarifa ili uanze",
  "locked.show": "Onyesha kwenye orodha ya mazungumzo",
  "locked.showOn": "Mstari juu ya Mazungumzo",
  "locked.showOff": "Yafungue kutoka hapa tu",
  "locked.showLabel": "Onyesha mazungumzo yaliyofungwa kwenye orodha ya mazungumzo",
  "locked.changePin": "Badilisha PIN",
  "locked.changePinSub": "PIN inayofungua kila mazungumzo yaliyofungwa",
  "locked.turnOff": "Zima kufunga mazungumzo",
  "locked.turnOffSub": "Inafungua kila mazungumzo na kusahau PIN",
  "locked.note": "Kufunga mazungumzo kunaficha mazungumzo kwenye skrini zako, na arifa zake hazionyeshi majina wala maandishi. Mazungumzo yaliyofungwa yamesimbwa fiche kutoka mwisho hadi mwisho kama mazungumzo mengine yote; PIN inayaficha tu kwenye kifaa hiki.",
  "locked.currentPin": "Weka PIN yako ya sasa",
  "locked.currentPinHint": "PIN unayotumia kufungua mazungumzo yaliyofungwa.",
  "locked.newPin": "Chagua PIN mpya",
  "locked.newPinHint": "Tarakimu 4 hadi 6.",
  "locked.newPinAgain": "Andika PIN mpya tena",
  "locked.pinChanged": "PIN imebadilishwa",
  "locked.turnOffHint": "Kila mazungumzo yaliyofungwa yanarudi kwenye Mazungumzo, na PIN inasahauliwa.",
  "locked.turnedOff": "Kufunga mazungumzo kumezimwa. Mazungumzo yaliyofungwa yamerudi kwenye Mazungumzo.",
  "notify.desktopOn": "Arifa za kompyuta zimewashwa",
  "notify.stayOff": "Arifa zinabaki zimezimwa",
  "notify.pushOn": "Arifa zimewashwa kwa kivinjari hiki",
  "notify.pushOff": "Arifa zimezimwa kwa kivinjari hiki",
  "notify.closedOn": "Zimewashwa kwa kivinjari hiki, hata Parley ikiwa imefungwa",
  "notify.closedOff": "Pokea ujumbe na simu kwenye kivinjari hiki Parley ikiwa imefungwa",
  "notify.testAlert": "Tuma arifa ya majaribio",
  "notify.testAlertSub": "Itatumwa moja kwa kila kifaa chako",
  "notify.testAlertOff": "Washa arifa zilizo juu kwanza",
  "notify.testAlertSend": "Tuma",
  "notify.testSent": "Arifa ya majaribio imetumwa. Inapaswa kufika ndani ya sekunde chache.",
  "notify.testNone": "Bado hakuna kifaa kilichowekwa kupokea arifa.",
  "notify.testBody": "Arifa zinafanya kazi kwenye kifaa hiki.",
  "notify.blocked": "Imezuiwa kwenye mipangilio ya tovuti ya kivinjari chako",
  "notify.closedUnsupported": "Kivinjari hiki hakiwezi kuonyesha arifa Parley ikiwa imefungwa",
  "notify.messages": "Ujumbe",
  "notify.messagesSub": "Ujumbe mpya kwenye mazungumzo ya watu wawili",
  "notify.groups": "Vikundi",
  "notify.groupsSub": "Ujumbe mpya kwenye vikundi na matangazo",
  "notify.calls": "Simu",
  "notify.callsSub": "Simu za sauti na video zinazoingia",
  "clockOff": "Saa ya kifaa chako imechelewa au imetangulia kwa dakika {minutes}, kwa hivyo saa kwenye ujumbe unaotuma huenda zikawa si sahihi. Washa tarehe na saa otomatiki kwenye mipangilio ya kifaa chako.",
  "appLock.title": "Kufuli ya programu",
  "appLock.note": "Inaomba PIN ili kufungua Parley kwenye kifaa hiki. Si kufuli ya simu yako. Huhifadhiwa kwenye kifaa hiki pekee na hufunga skrini; mazungumzo yanabaki jinsi yalivyo.",
  "appLock.onSub": "Imewashwa. Parley huomba PIN yake baada ya kuwa mbali kwa muda",
  "appLock.offSub": "Imezimwa. Parley hufunguka bila PIN",
  "appLock.setTitle": "Washa kufuli ya programu",
  "appLock.turnOn": "Washa",
  "appLock.on": "Kufuli ya programu imewashwa",
  "appLock.off": "Kufuli ya programu imezimwa",
  "appLock.change": "Badilisha PIN",
  "appLock.changeSub": "Chagua PIN mpya ya kufuli ya programu",
  "appLock.changed": "PIN ya kufuli ya programu imebadilishwa",
  "appLock.turnOff": "Zima kufuli ya programu",
  "appLock.offHint": "Weka PIN ya kufuli ya programu ili kuizima",
  "appLock.after": "Funga baada ya",
  "appLock.now": "Mara moja",
  "appLock.oneMinute": "Dakika 1 mbali",
  "appLock.fiveMinutes": "Dakika 5 mbali",
  "appLock.newPin": "PIN mpya",
  "appLock.newPinHint": "Tarakimu 4 hadi 6",
  "appLock.again": "Iweke tena",
  "appLock.currentPin": "PIN ya sasa",
  "appLock.currentPinHint": "PIN unayotumia sasa",
  "appLock.enter": "Weka PIN yako",
  "appLock.lockedHint": "Tarakimu 4 hadi 6",
  "appLock.lockedTitle": "Parley imefungwa",
  "appLock.lockedSub": "Weka PIN ya kufuli ya programu ili kuifungua",
  "appLock.unlock": "Fungua",
  "appLock.biometric": "Fungua kwa alama ya kidole au uso",
  "appLock.useBiometric": "Tumia alama ya kidole au uso",
  "appLock.biometricReason": "Fungua Parley",
  "import.media.clear": "Futa midia",
  "import.media.clearTitle": "Ondoa midia kwenye vifaa vyako vyote?",
  "import.media.clearText": "Picha, video na faili za mazungumzo haya zitaondolewa kwenye vifaa vyako vyote. Ujumbe utabaki.",
  "import.media.clearConfirm": "Futa midia",
  "import.media.cleared": "Midia imeondolewa",
  "chats.callLog": "Historia ya simu",
  "chats.fullQuality": "Tuma picha katika ubora kamili",
  "chats.fullQualitySub": "Picha huhifadhi ukubwa na maelezo yake",
  "chats.callLogOff": "Historia ya simu huhifadhiwa hadi ifutwe",
  "chats.callLogOn": "Kumbukumbu za simu hufutwa baada ya {length}",
  "chats.callLogNote": "Simu za zamani hufutwa kiotomatiki.",
  "notify.reactions": "Hisia",
  "notify.reactionsSub": "Mtu anapojibu ujumbe wako",
  "notify.previews": "Onyesha muhtasari",
  "notify.previewsSub": "Onyesha maandishi ya ujumbe mpya kwenye arifa",
  "notify.sounds": "Sauti",
  "notify.soundsSub": "Sauti kwa kila arifa",
  "notify.permGranted": "Zimewashwa Parley ikiwa wazi kwenye kichupo kingine",
  "notify.permUnsupported": "Haitumiki kwenye kivinjari hiki",
  "notify.permDefault": "Ruhusu arifa zionekane ukiwa mahali pengine",
  "notify.desktop": "Arifa za kompyuta",
  "notify.allow": "Ruhusu",
  "notify.on": "Imewashwa",
  "notify.off": "Imezimwa",
  "notify.closed": "Arifa Parley ikiwa imefungwa",
  "notify.sendFor": "Nitumie arifa za",
  "notify.tone": "Sauti ya ujumbe",
  "notify.play": "Cheza {tone}",
  "notify.toneOn": "Inacheza ujumbe unapofika Parley ikiwa wazi, isipokuwa mazungumzo hayo yako kwenye skrini au yamenyamazishwa.",
  "notify.toneOff": "Sauti zimezimwa, kwa hiyo ujumbe unafika kimya. Washa Sauti hapo juu ili usikie sauti hii.",
  "notify.footer": "Arifa za kompyuta zinaonekana Parley ikiwa wazi kwenye kichupo cha nyuma. Arifa Parley ikiwa imefungwa zinawekwa kwa kila kivinjari. Kwenye iPhone na iPad, ongeza Parley kwenye Skrini yako ya Nyumbani kwanza, kisha uziwashe hapo.",
  "tone.glass": "Kioo",
  "tone.glassHint": "Miguso miwili angavu",
  "tone.pop": "Pop", // en
  "tone.popHint": "Mlio mfupi unaopanda",
  "tone.chime": "Kengele",
  "tone.chimeHint": "Noti tatu zinazopanda",
  "tone.drop": "Tone",
  "tone.dropHint": "Tone la maji linaloanguka",
  "tone.silent": "Kimya",
  "tone.silentHint": "Hakuna sauti",
  "storage.saved": "Imehifadhiwa kwa akaunti yako",
  "storage.chats": "Mazungumzo",
  "storage.texts": "Ujumbe wa maandishi",
  "storage.media": "Picha, ujumbe wa sauti na stika",
  "storage.documents": "Hati",
  "storage.none": "Hakuna",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "Hali",
  "storage.statusesValue": "{mine} zako · {others} kutoka kwa wengine",
  "storage.calls": "Vipengele vya kumbukumbu ya simu",
  "storage.note": "Mazungumzo yako kwenye seva ya Parley, kwa hiyo kila kifaa unachoingia nacho kinayaonyesha.",
  "storage.sent": "Zilizotumwa",
  "storage.received": "Zilizopokelewa",
  "storage.mediaSent": "Picha, video, jumbe za sauti na faili zilizotumwa",
  "storage.mediaReceived": "Picha, video, jumbe za sauti na faili zilizopokelewa",
  "storage.lessData": "Tumia data kidogo kwa simu",
  "storage.lessDataOn": "Ubora wa chini, data kidogo",
  "storage.lessDataOff": "Ubora kamili",
  "storage.lessDataNote": "Inapunguza ubora wa simu ili simu zitumie data ndogo ya simu.",
  "storage.usage": "Matumizi ya mtandao",
  "storage.usageNote": "Imehesabiwa tangu {date}. Simu hazijajumuishwa.",
  "storage.resetUsage": "Weka upya takwimu",
  "storage.power": "Kuokoa nishati",
  "storage.powerOff": "Imezimwa",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Kiotomatiki",
  "storage.powerNote": "Inasimamisha mwendo na picha nyingi ili Parley itumie betri kidogo.",
  "storage.powerAutoNote": "Inawaka yenyewe betri ikiwa chini ya {percent} na haichajiwi.",
  "storage.powerAutoNow": "Imewashwa sasa: betri iko {percent}.",
  "storage.powerAutoUnknown": "Kivinjari hiki hakisemi betri imechajiwa kiasi gani, kwa hiyo Kiotomatiki kinabaki kimezimwa hapa.",
  "a11y.motion": "Mwendo na utofautishaji",
  "a11y.reduceMotion": "Punguza mwendo",
  "a11y.reduceMotionSub": "Zima uhuishaji mwingi",
  "a11y.highContrast": "Utofautishaji wa juu",
  "a11y.highContrastSub": "Mipaka na maandishi yenye nguvu zaidi",
  "a11y.textSize": "Ukubwa wa maandishi",
  "a11y.sizeDefault": "Chaguo-msingi",
  "a11y.sizeLarger": "Kubwa zaidi",
  "a11y.sizeLargest": "Kubwa zaidi kabisa",
  "a11y.textNote": "Maandishi yanakua kote kwenye programu.",
  "help.setupSub": "Jina na picha yako, mazungumzo ya kuleta, na arifa",
  "help.shortcutsSub": "Tafuta, mazungumzo mapya, kumbukumbu, kutuma",
  "help.questions": "Maswali ya kawaida",
  "help.q1": "Ninamtafutaje mtu?",
  "help.a1": "Gusa kitufe cha kuandika kwenye Mazungumzo na utafute kwa jina, jina la mtumiaji au namba ya simu. Mtu anaonekana tu ikiwa ana akaunti ya Parley.",
  "help.q2": "Ninaanzaje kikundi?",
  "help.a2": "Gusa kitufe cha kuandika, chagua Kikundi kipya, chagua watu, kisha ukipe jina.",
  "help.q3": "Jumuiya ni nini?",
  "help.a3": "Jumuiya ina chaneli ya matangazo ambayo wasimamizi wake pekee wanachapisha, pamoja na vikundi vyovyote ambavyo wanachama wake wanaanzisha. Jiunge na moja kutoka kwenye Jumuiya.",
  "help.q4": "Simu zilizopangwa zinafanyaje kazi?",
  "help.a4": "Fungua Simu kisha uguse Panga, au uguse Panga kwenye taarifa za mtu. Chagua nani, siku na saa. Parley inakukumbusha dakika tano kabla, na simu inaanza kutoka kwenye kadi yake chini ya Zijazo.",
  "help.q5": "Simu za kikundi zinafanyaje kazi?",
  "help.a5": "Gusa kitufe cha simu kwenye kikundi. Simu ya sauti au video inampigia kila mtu kwenye kikundi aliye huru; gumzo la sauti halimpigii mtu yeyote na wengine hujiunga wanapotaka. Mtu yeyote kwenye kikundi anaweza kujiunga na simu inayoendelea kupitia bango lililo juu ya mazungumzo. Hadi watu 64.",
  "help.q6": "Ninafichaje mazungumzo?",
  "help.a6": "Fungua skrini yake ya taarifa, kisha uwashe Kufunga mazungumzo. Yanahamia kwenye Mazungumzo yaliyofungwa juu ya Mazungumzo, ambayo hufunguka kwa PIN yako.",
  "help.version": "Parley {version}", // en
  "home.pick": "Chagua sehemu ili uone na ubadilishe mipangilio yake.",
  "chats.theme": "Mandhari ya mazungumzo",
  "wallpaper.plain": "Rahisi",
  "wallpaper.photo": "Picha yako",
  "wallpaper.upload": "Pakia picha",
  "wallpaper.change": "Badilisha picha",
  "wallpaper.uploading": "Inapakia picha…",
  "wallpaper.photoSet": "Picha imewekwa kuwa mandhari ya mazungumzo",
  "wallpaper.photoRemoved": "Picha imeondolewa",
  "wallpaper.remove": "Ondoa picha",
  "privacy.seen": "Wengine wanaona nini",
  "privacy.seenNote": "Anwani zangu ni watu ambao umezungumza au kupiga simu nao.",
  "privacy.everyoneSub": "Yeyote kwenye Parley",
  "privacy.contactsSub": "Watu ambao umezungumza au umepiga nao simu",
  "privacy.hiddenSub": "Imefichwa kwa kila mtu",
  "privacy.noAddSub": "Hakuna anayeweza kukuongeza",
  "privacy.photoNote": "Watu wasioweza kuona picha yako wanaona herufi zako za kwanza.",
  "privacy.blockedTitle": "Waliozuiwa",
  "privacy.blockedNote": "Watu waliozuiwa hawawezi kukutumia ujumbe, kukupigia simu wala kuona wasifu wako.",
  "privacy.howToBlock": "Ili kumzuia mtu, fungua taarifa za mazungumzo yake.",
  "privacy.unblock": "Acha kuzuia",
  "privacy.unblockName": "Acha kumzuia {name}",
  "notify.style": "Mtindo wa arifa",
  "home.invite": "Mwalike rafiki",
  "home.inviteSub": "Mtumie mtu kiungo cha Parley",
  "home.inviteText": "Jiunge nami kwenye Parley",
  "help.feedbackSub": "Iambie timu kinachofanya kazi na kisichofanya kazi",
  "help.privacy": "Sera ya faragha",
  "help.privacySub": "Jinsi Parley inavyoshughulikia data yako",
  "section.manageStorage": "Simamia hifadhi",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "Ikiwa imezimwa, picha hupunguzwa ukubwa kabla ya kutumwa.",
  "storage.device": "Kwenye kifaa hiki",
  "storage.manage": "Simamia hifadhi",
  "storage.manageSub": "{size} ya midia kwenye kifaa hiki",
  "storage.manageSubNone": "Bado hakuna midia iliyohifadhiwa kwenye kifaa hiki",
  "storage.network": "Mtandao",
  "autoDownload.title": "Upakuaji wa midia kiotomatiki",
  "autoDownload.mobile": "Ukitumia data ya simu",
  "autoDownload.wifi": "Ukiwa umeunganishwa kwenye Wi-Fi",
  "autoDownload.none": "Hakuna midia",
  "autoDownload.all": "Midia yote",
  "autoDownload.photos": "Picha",
  "autoDownload.audio": "Sauti",
  "autoDownload.videos": "Video",
  "autoDownload.documents": "Hati",
  "autoDownload.audioSub": "Ujumbe wa sauti na faili za sauti",
  "autoDownload.documentsSub": "Zinahifadhiwa kwenye kifaa hiki, kwa hiyo zinafunguka mara moja",
  "autoDownload.note": "Midia yako mwenyewe huonekana kila wakati. Kompyuta huhesabiwa kila wakati kama Wi-Fi.",
  "autoDownload.sheetNote": "Kilichowekewa alama kinapakuliwa chenyewe kwenye mtandao huu. Chochote kingine kinasubiri uguse.",
  "quality.title": "Ubora wa kupakia midia",
  "quality.row": "Picha na video",
  "quality.standard": "Ubora wa kawaida",
  "quality.standardSub": "Ndogo zaidi na za haraka kutuma, bora kwa data ya simu",
  "quality.hd": "Ubora wa HD",
  "quality.hdSub": "Wazi zaidi, na kubwa mara nne hivi",
  "quality.note": "Kila picha na video bado inaweza kutumwa kwa njia nyingine: gusa HD kabla ya kutuma.",
  "manage.onDevice": "Midia kwenye kifaa hiki",
  "manage.legendMedia": "Midia",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Hifadhi ambayo kivinjari hiki kinaipa Parley: {media} za midia, {other} za data nyingine, {free} zilizo wazi",
  "manage.honest": "Kufuta hapa kunafungua nafasi kwenye kifaa hiki pekee. Faili zinapakuliwa tena unapozifungua.",
  "manage.review": "Kagua na ufute vitu",
  "manage.large": "Kubwa kuliko MB 5",
  "manage.chats": "Mazungumzo",
  "manage.statuses": "Masasisho ya hali",
  "manage.other": "Other media",
  "manage.otherSub": "Kutoka kwenye mazungumzo ambayo kivinjari hiki hakijafungua hivi karibuni",
  "manage.count_one": "Faili {count} · {size}",
  "manage.count_other": "Faili {count} · {size}",
  "manage.files_one": "Faili {count}",
  "manage.files_other": "Faili {count}",
  "manage.emptyTitle": "Bado hakuna kilichohifadhiwa hapa",
  "manage.emptyText": "Midia unayofungua inahifadhiwa kwenye kifaa hiki, kwa hiyo haipakuliwi mara mbili.",
  "manage.sort": "Panga",
  "manage.largest": "Kubwa zaidi",
  "manage.newest": "Mpya zaidi",
  "manage.selectAll": "Chagua zote",
  "manage.selectNone": "Usichague yoyote",
  "manage.selected_one": "{count} imechaguliwa · {size}",
  "manage.selected_other": "{count} zimechaguliwa · {size}",
  "manage.delete": "Futa kutoka kwenye kifaa hiki",
  "manage.deleteTitle_one": "Ufute faili {count} kutoka kwenye kifaa hiki?",
  "manage.deleteTitle_other": "Ufute faili {count} kutoka kwenye kifaa hiki?",
  "manage.deleteBody": "Zinabaki kwenye mazungumzo. Zinapakuliwa tena kutoka kwenye seva ya Parley unapozifungua.",
  "manage.freeUp": "Fungua nafasi",
  "manage.freeUpTitle": "Ufungue {size}?",
  "manage.freeUpBody": "Ujumbe unabaki. Picha, video, ujumbe wa sauti na hati za mazungumzo haya zinaondoka kwenye kifaa hiki, na zinapakuliwa tena unapozifungua.",
  "manage.freed": "Imefunguliwa {size}",
  "manage.pick": "Chagua {name}",
  "manage.chatEmpty": "Hakuna kutoka kwenye mazungumzo haya kilicho kwenye kifaa hiki",
  "manage.back": "Rudi kwenye Simamia hifadhi",
  "manage.file": "Faili",
  "section.payments": "Malipo",
  "home.paymentsSub": "UPI ID yako kwa maombi ya malipo",
  "payments.yourId": "UPI ID yako",
  "payments.idLabel": "UPI ID", // en
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "Weka UPI ID kama name@bank.",
  "payments.nameLabel": "Jina linaloonyeshwa kwa wanaolipa",
  "payments.sealedNote": "Imesimbwa fiche kwa vifaa vyako pekee. Wengine wanaiona tu kwenye kadi za malipo unazowatumia.",
  "payments.saved": "UPI ID imehifadhiwa",
  "payments.cantSave": "Kifaa hiki hakiwezi kuihifadhi bado. Fungua Parley kwenye kimojawapo cha vifaa vyako vingine, kisha ujaribu tena.",
  "payments.emptyTitle": "Ongeza UPI ID yako",
  "payments.emptyBody": "Ili watu waweze kukulipa kutoka kwenye ombi la malipo, kwenye programu yao ya UPI. Imesimbwa fiche kwa vifaa vyako; wengine wanaiona tu kwenye kadi unazowatumia.",
  "payments.add": "Ongeza UPI ID",
  "payments.change": "Badilisha UPI ID",
  "payments.shownAs": "Inaonyeshwa kama {name}",
  "payments.idNote": "Maombi ya malipo unayotuma yanabeba UPI ID hii, iliyosimbwa fiche kwenye kadi.",
  "payments.showQr": "Onyesha QR yangu ya UPI",
  "payments.showQrSub": "Msimbo ambao yeyote anaweza kuuchanganua ili akulipe",
  "payments.qrLabel": "Msimbo wa QR wa UPI wa kumlipa {name}",
  "payments.qrScan": "Changanua kwa programu yoyote ya UPI ili ulipe",
  "payments.remove": "Ondoa UPI ID",
  "payments.removeTitle": "Uondoe UPI ID yako?",
  "payments.removeBody": "Inaondolewa kwenye vifaa vyako vyote. Kadi ulizokwisha kutuma zinabaki na UPI ID waliyobeba.",
  "payments.lockedTitle": "Imehifadhiwa kwenye vifaa vyako vingine",
  "payments.lockedSub": "Imesimbwa fiche ili vifaa vyako pekee viweze kuisoma",
  "payments.lockedNote": "Itaonekana hapa mara kimojawapo cha vifaa vyako vingine ambacho Parley imefunguliwa kikiwa kimeutuma ufunguo kwa kifaa hiki.",
  "payments.lockedForm": "UPI ID yako uliyohifadhi imesimbwa fiche kwa vifaa vyako vingine na haiwezi kusomwa hapa bado. Fungua Parley kwenye kimojawapo, au iandike hapa.",
  "payments.howTitle": "Jinsi malipo yanavyofanya kazi",
  "payments.how1": "Ambatisha → Malipo kwenye mazungumzo huomba mtu akulipe, hugawanya bili kwenye kikundi, au humlipa mtu. Lipa kwa UPI hufungua programu ya UPI ya anayelipa ikiwa na kiasi kimejazwa; kwenye kompyuta huonyesha msimbo wa QR wa UPI wa kuchanganua.",
  "payments.how2": "Parley haihamishi pesa wala haiwezi kuona malipo. “Nimelipa” na “Imepokelewa” ni vitufe ambavyo watu wanagusa kwenye kadi, kwa hiyo angalia programu yako ya UPI au benki ili uwe na uhakika.",
  "payments.how3": "Kadi zimesimbwa fiche kutoka mwanzo hadi mwisho: seva haioni kamwe kiasi, maelezo wala UPI ID ya mtu yeyote.",
  "import.auto": "Kila mazungumzo kwenye faili yanaingizwa mara moja. Parley inapata jina lako katika kila moja.",
  "import.source.whatsapp": "Chagua .zip au .txt uliyosafirisha",
  "import.source.telegram": "Chagua result.json uliyosafirisha",
  "chatBackup.downloaded": "Imepakuliwa",
  "chats.callLogKeep": "Weka hadi nifute",
  "chats.callLogKeepSub": "Simu zinabaki hadi uzifute.",
  "chats.callLogDay": "Siku 1",
  "chats.callLogDaySub": "Simu hufutwa baada ya siku moja.",
  "chats.callLogWeek": "Wiki 1",
  "chats.callLogWeekSub": "Simu hufutwa baada ya wiki moja.",
  "chats.callLogQuarter": "Miezi 3",
  "chats.callLogQuarterSub": "Simu hufutwa baada ya miezi mitatu.",
  "data.downloadAction": "Pakua",
  "data.started": "Upakuaji umeanza",
  "data.preparing": "Inaandaa upakuaji wako",
  "notify.status": "Hali",
  "notify.statusSub": "Arifa mtu anapokutaja kwenye sasisho la hali",
  "notify.outgoingSound": "Sauti ya ujumbe unaotoka",
  "notify.outgoingSoundSub": "Inacheza mlio wa mazungumzo unapotuma ujumbe",
  "security.title": "Usalama",
  "security.notify": "Arifa za usalama",
  "appearance.themeAuto": "Kiotomatiki",
  "appearance.themeNote": "Kiotomatiki hufuata mpangilio wa mwanga au giza wa simu yako.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "Pata arifa kwenye vifaa vyako vingine akaunti yako inapoingia mahali papya.",
  "security.alertTitle": "Kuingia kwingine kwenye akaunti yako",
  "security.alertBody": "{device}. Kama hukuwa wewe, mtoe kwenye Mipangilio → Vifaa vilivyounganishwa.",
  "strict.group": "Hali kali",
  "strict.title": "Hali kali",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "Kwa yeyote anayeweza kulengwa: waandishi wa habari, wanaharakati, watu mashuhuri, au mtu anayenyanyaswa.",
  "strict.onNote": "Mipangilio iliyobadilishwa inashikiliwa wakati imewashwa. Kuizima kunairudisha kama ilivyokuwa.",
  "strict.held": "Hali kali inaweka hii. Izime ili uibadilishe.",
  "strict.heldShort": "Imezimwa wakati hali kali imewashwa",
  "strict.askTitle": "Uwashe hali kali?",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "Arifa za usalama zinabaki zimewashwa",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "Washa",
  "strict.turnedOn": "Hali kali imewashwa",
  "strict.turnedOff": "Hali kali imezimwa. Mipangilio yako imerudi kama ilivyokuwa.",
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
