import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const kk: Translation<typeof en> = {
  "appLock.biometric": "Саусақ ізімен немесе бетпен құлыпты ашу",
  "appLock.useBiometric": "Саусақ ізін немесе бетті пайдалану",
  "appLock.biometricReason": "Parley құлпын ашу",
  "import.media.clear": "Медианы тазалау",
  "import.media.clearTitle": "Барлық құрылғыларыңыздан медианы өшіресіз бе?",
  "import.media.clearText": "Осы чаттағы суреттер, бейнелер және файлдар барлық құрылғыларыңыздан өшіріледі. Хабарламалар қалады.",
  "import.media.clearConfirm": "Медианы тазалау",
  "import.media.cleared": "Медиа өшірілді",
  "import.contacts.title": "Файлдан контактілер",
  "import.contacts.text": "Телефоныңыздан, iCloud-дан немесе Google Contacts-тан контактілер файлын (.vcf) пайдаланыңыз.",
  "import.contacts.choose": "Контактілер файлын таңдаңыз",
  "import.contacts.count_one": "Нөмірі бар {count} контакт",
  "import.contacts.count_other": "Нөмірі бар {count} контакт",
  "import.contacts.find": "Parley-де табу",
  "import.contacts.error": "Бұл файлда нөмірі бар контакт жоқ.",
  "import.row.title": "Чаттарды импорттау",
  "import.row.sub": "WhatsApp немесе Telegram чаттарын әкелу",
  "import.title": "Импортталған чаттар",
  "import.empty.title": "Импортталған чаттар жоқ",
  "import.empty.text": "Импорттаған чаттарыңыз соңынан соңына дейін шифрланған. Олар барлық құрылғыларыңызда көрінеді, ал Parley оларды оқи алмайды.",
  "import.count_one": "{count} хабарлама",
  "import.count_other": "{count} хабарлама",
  "import.files_one": "{count} файл",
  "import.files_other": "{count} файл",
  "import.choose": "Файлды таңдау",
  "import.another": "Басқа файлды таңдау",
  "import.reading": "Файл оқылып жатыр…",
  "import.review.title": "Нені әкелетінін таңдаңыз",
  "import.review.text": "Әкелетін чаттарға белгі қойыңыз. Содан кейін әр чатта өз атыңызды таңдаңыз.",
  "import.review.me": "Сіздің есіміңіз қайсы?",
  "import.review.notSure": "Белгісіз",
  "import.review.import_one": "{count} чатты импорттау",
  "import.review.import_other": "{count} чатты импорттау",
  "import.review.none": "Чатты таңдаңыз",
  "import.saving": "Импорттау… {done} / {total}",
  "import.done.title": "Чаттар импортталды",
  "import.done.text": "Олар қазір осында, және синхрондалған кезде басқа құрылғыларыңызға жетеді.",
  "import.missing_one": "{count} файл экспортта болмағандықтан, көрсетілмейді.",
  "import.missing_other": "{count} файл экспортта болмағандықтан, көрсетілмейді.",
  "import.error.notExport": "Бұл WhatsApp немесе Telegram экспорты емес.",
  "import.error.read": "Parley бұл файлды оқи алмады.",
  "import.viewer.note": "Соңынан соңына дейін шифрланған. Parley бұл чаттарды оқи алмайды, және олар барлық құрылғыларыңызда көрінеді.",
  "import.syncing": "Басқа құрылғыларыңызға жіберілуде…",
  "import.media.missing": "Экспортта жоқ",
  "import.media.open": "Ашу",
  "import.remove": "Чатты жою",
  "import.remove.title": "Бұл чатты жоясыз ба?",
  "import.remove.text": "Ол осы құрылғыдан және басқа құрылғыларыңыздан өшіріледі. Экспорт файлыңыз өзгермейді.",
  "import.remove.confirm": "Жою",
  "import.how.title": "Экспорттау жолы",
  "import.how.whatsapp": "WhatsApp-та чатты ашып, Чатты экспорттау тармағын таңдаңыз. Фото мен дауыстық хабарламаларды әкелу үшін Медиаларды қосу тармағын таңдап, файлды сақтаңыз.",
  "import.how.telegram": "Telegram Desktop-та Чат тарихын экспорттау тармағын таңдап, JSON таңдаңыз. Содан кейін осы жерде сол файлды таңдаңыз.",
  "chats.showUpdates": "Жаңартуларды көрсету",
  "chats.showUpdatesOn": "Жаңартулар чаттар тізімінде көрсетіледі",
  "chats.showUpdatesOff": "Жаңартулар чаттар тізімінен жасырылған",
  "notify.testAlert": "Сынақ ескертуін жіберу",
  "notify.testAlertSub": "Әр құрылғыңызға бір-бірден жіберіледі",
  "notify.testAlertOff": "Алдымен жоғарыдағы ескертулерді қосыңыз",
  "notify.testAlertSend": "Жіберу",
  "notify.testSent": "Сынақ ескертуі жіберілді. Бірнеше секундта келуі керек.",
  "notify.testNone": "Ескертулер үшін әлі бірде-бір құрылғы орнатылмаған.",
  "notify.testBody": "Ескертулер осы құрылғыда жұмыс істеп тұр.",
  "privacy.messagesQuestion": "Сізге кім хабар жаза алады",
  "privacy.messagesNote": "Someone who can’t message you is told when they try to start a chat.", // en
  "privacy.noMessagesSub": "Сізбен ешкім чат бастай алмайды",
  "backup.sub": "Хабарларыңызды тек құпия фразаңыз ашатын файлда сақтаңыз",
  "backup.saveTitle": "Резервтік көшірмені сақтау",
  "backup.saveBody": "Parley осы браузер оқыған хабарларды бір файлға жазады және оны құпия фразаңызбен шифрлайды. Parley файлды сақтамайды. Құпия фразаны ұмытсаңыз, резервтік көшірмені ашу мүмкін болмайды.",
  "backup.passphrase": "Құпия фраза",
  "backup.again": "Қайта теріңіз",
  "backup.save": "Резервтік көшірмені сақтау",
  "backup.saving": "Резервтік көшірме жасалуда…",
  "backup.saved_one": "{count} хабардың резервтік көшірмесі сақталды.",
  "backup.saved_other": "{count} хабардың резервтік көшірмесі сақталды.",
  "backup.restoreTitle": "Резервтік көшірмені қалпына келтіру",
  "backup.restoreBody": "Резервтік көшірме файлын таңдап, құпия фразасын енгізіңіз. Хабарлар осы браузерге қайтады, және бет қайта жүктеледі.",
  "backup.file": "Резервтік көшірме файлы",
  "backup.restore": "Қалпына келтіру",
  "backup.restoring": "Қалпына келтірілуде…",
  "backup.restored_one": "{count} хабар қалпына келтірілді. Қайта жүктелуде…",
  "backup.restored_other": "{count} хабар қалпына келтірілді. Қайта жүктелуде…",
  back: "Баптауларға қайту",
  title: "Баптаулар",
  "section.account": "Аккаунт",
  "section.privacy": "Құпиялылық",
  "section.devices": "Байланысқан құрылғылар",
  "section.chats": "Чаттар",
  "section.notifications": "Хабарландырулар",
  "section.appearance": "Appearance preferences", // en
  "section.accessibility": "Қолжетімділік",
  "section.storage": "Деректеріңіз",
  "section.help": "Анықтама және туралы",
  "section.notFound": "Табылмады",
  "section.missing": "Мұндай баптаулар беті жоқ.",
  "appearance.theme": "Тақырып",
  "appearance.themeLight": "Ашық",
  "appearance.themeDark": "Қараңғы",
  "appearance.languageHint": "Мәзірлер мен жазулар бірден өзгереді. Хабарлар жазылған тілінде қалады.",
  "home.aboutEmpty": "Өзі туралы жол қосу",
  "home.accountSub": "Фото, аты, пайдаланушы аты, телефон, құпия сөз, деректеріңіз",
  "home.privacySub": "Соңғы рет көрінуі, фото, өзі туралы, топтар, жаңалық, оқылғанын белгілеу, бөгелген адамдар",
  "home.devicesSub": "Қай жерде кірдіңіз, жаңа құрылғыны байланыстыру",
  "home.chatsSub": "Жаңа чаттар, мұрағат, медиа, құлыпталған чаттар",
  "home.notificationsSub": "Хабарлар, топтар, қоңыраулар, хабар әуені",
  "home.accessibilitySub": "Қозғалыс, мәтін өлшемі, контраст",
  "home.helpSub": "Сұрақтар, пернетақта жылдам пернелері, Parley әлі не істемейді",
  "home.signOut": "Шығу",
  "home.signingOut": "Шығу жасалуда…",
  "home.signOutTitle": "Parley-ден шығасыз ба?",
  "home.signOutBody": "Бұл браузер чаттарыңызды және кілттеріңізді ұмытады. Қалаған уақытта қайта кіре аласыз.",
  "home.signOutAction": "Шығу",
  "home.signedInAs": "{handle} ретінде кірдіңіз",
  "account.photoUpdated": "Профиль суреті жаңартылды",
  "account.photoRemoved": "Профиль суреті жойылды",
  "account.name": "Аты",
  "account.about": "Өзі туралы",
  "account.saveProfile": "Профильді сақтау",
  "account.profileSaved": "Профиль сақталды",
  "account.saving": "Сақталуда…",
  "profile.editName": "Атты өңдеу",
  "profile.editAbout": "Өзі туралы өңдеу",
  "profile.addAbout": "Өзіңіз туралы бір жол қосыңыз",
  "profile.hint": "Өзгерту үшін атыңызды, жолыңызды немесе баннеріңізді түртіңіз.",
  "profile.bannerUpdated": "Баннер жаңартылды",
  "profile.bannerRemoved": "Баннер жойылды",
  "bump.open": "Бөлісу үшін соғу",
  "bump.title": "Бөлісу үшін соғу",
  "bump.listenTitle": "Телефондарды бір-біріне тигізіңіз",
  "bump.timeout": "Ешбір телефон жеткілікті жақын келмеді",
  "bump.again": "Қайта көру",
  "bump.noSound": "Бұл браузер дыбыс арқылы бөлісе алмайды",
  "bump.micOff": "Parley соғу үшін микрофонға рұқсат беріңіз",
  "bump.save": "Контактіні сақтау",
  "bump.notNow": "Қазір емес",
  "bump.saved": "Контактілеріңізге сақталды",
  "username.title": "Пайдаланушы аты",
  "username.changed": "Пайдаланушы атыңыз енді {handle}",
  "username.wait": "Сіз пайдаланушы атыңызды жақында өзгерттіңіз. {date} күні қайта өзгерте аласыз.",
  "username.invalid": "3-тен 24-ке дейін кіші әріп, сан, нүкте немесе астын сызық қолданыңыз.",
  "username.rules": "3-тен 24-ке дейін кіші әріп, сан, нүкте немесе астын сызық. Оны 14 күнде бір рет өзгертуге болады.",
  "username.change": "Пайдаланушы атын өзгерту",
  "phone.title": "Телефон нөмірі",
  "phone.placeholder": "Міндетті емес, мысалы +61 400 000 000",
  "phone.hint": "Адамдар Parley-де іздегенде сізді нөмірмен таба алады. Нөміріңіз іздеу нәтижелерінде ешкімге көрсетілмейді.",
  "phone.save": "Нөмірді сақтау",
  "phone.saved": "Телефон нөмірі сақталды",
  "phone.removed": "Телефон нөмірі жойылды",
  "password.title": "Құпия сөз",
  "password.mismatch": "Жаңа құпия сөздер сәйкес келмейді.",
  "password.changed": "Құпия сөз өзгертілді. Басқа құрылғылардан шығарылды.",
  "password.current": "Ағымдағы құпия сөз",
  "password.newPlaceholder": "Жаңа құпия сөз ({min} немесе одан көп таңба)",
  "password.new": "Жаңа құпия сөз",
  "password.againPlaceholder": "Жаңа құпия сөзді қайта теріңіз",
  "password.confirm": "Жаңа құпия сөзді растау",
  "password.changing": "Өзгертілуде…",
  "password.change": "Құпия сөзді өзгерту",
  "twoStep.title": "Екі қадамды растау",
  "passkeys.title": "Passkey-лер",
  "passkeys.intro": "Құпия сөздің орнына саусақ ізі, бет немесе экран құлпы арқылы кіріңіз.",
  "passkeys.none": "Әзірге passkey жоқ.",
  "passkeys.addedOn": "{date} қосылды",
  "passkeys.lastUsed": "Соңғы рет {date} пайдаланылды",
  "passkeys.neverUsed": "Әлі пайдаланылмаған",
  "passkeys.namePlaceholder": "Бұл passkey-ге ат беріңіз",
  "passkeys.add": "Passkey қосу",
  "passkeys.remove": "Жою",
  "passkeys.removeTitle": "Бұл passkey жойылсын ба?",
  "passkeys.removeText": "Енді оны пайдаланып кіре алмайсыз.",
  "passkeys.removed": "Passkey жойылды",
  "passkeys.added": "Passkey қосылды",
  "passkeys.unsupported": "Бұл браузер passkey пайдалана алмайды.",
  "passkeys.defaultName": "Passkey",
  "twoStep.turnedOn": "Екі қадамды растау қосулы",
  "twoStep.turnedOff": "Екі қадамды растау өшірулі",
  "twoStep.checking": "Тексерілуде…",
  "twoStep.onText": "Қосулы. Кіру үшін аутентификатор қолданбаңыздың коды керек.",
  "twoStep.yourPassword": "Сіздің құпия сөзіңіз",
  "twoStep.passwordLabel": "Екі қадамды растауды өшіру үшін құпия сөз",
  "twoStep.turnOff": "Өшіру",
  "twoStep.turnOffButton": "Екі қадамды растауды өшіру",
  "twoStep.setupText": "Add this key to an authenticator app, then enter the six-digit code it shows.", // en
  "twoStep.copyKey": "Орнату кілтін көшіру",
  "twoStep.keyCopied": "Орнату кілті көшірілді",
  "twoStep.codePlaceholder": "6 таңбалы код",
  "twoStep.codeLabel": "Қолданбаңыздағы код",
  "twoStep.turnOn": "Қосу",
  "twoStep.offText": "Өшірулі. Жаңа құрылғыдан кіру үшін екінші қадам қосыңыз.",
  "twoStep.setUp": "Орнату",
  "recovery.title": "Қалпына келтіру коды",
  "recovery.created": "Жаңа қалпына келтіру коды жасалды. Ескісі енді жұмыс істемейді.",
  "recovery.text": "Ұмытылған құпия сөзді қалпына келтіру үшін осы кодты пайдаланушы атыңызбен бірге қолданыңыз. Жаңа код жасасаңыз, ескісі жұмысын тоқтатады.",
  "recovery.passwordLabel": "Жаңа қалпына келтіру кодын жасау үшін құпия сөз",
  "recovery.createCode": "Жаңа код жасау",
  "recovery.createNew": "Жаңа қалпына келтіру кодын жасау",
  "recovery.sheetTitle": "Жаңа қалпына келтіру коды",
  "recovery.sheetText": "Мұны жазып алып, қауіпсіз жерде сақтаңыз. Ол қайта көрсетілмейді.",
  "recovery.saved": "Сақтадым",
  "data.download": "Деректерімді жүктеу",
  "data.downloadSub": "Чаттарыңыздың, қоңыраулар, жаңалықтар, баптаулар және медиаңыздың ZIP файлы",
  "deleteAccount.row": "Аккаунтты жою",
  "deleteAccount.rowSub": "Профиліңізді, сіз бастаған чаттарды және деректеріңізді жояды",
  "deleteAccount.title": "Аккаунтыңызды жою керек пе?",
  "deleteAccount.body": "Мұны қайтару мүмкін емес. Сіз әр топтан шығасыз, хабарларыңыз чаттарыңыздан жойылады, ал контактілеріңіз сіз болған орында “Жойылған аккаунт” көреді.",
  "deleteAccount.name": "Жойылған аккаунт",
  "deleteAccount.passwordLabel": "Аккаунтты жою үшін құпия сөз",
  "deleteAccount.keep": "Аккаунтты сақтау",
  "deleteAccount.deleting": "Жойылуда…",
  "visibility.everyone": "Барлығы",
  "visibility.contacts": "Контактілерім",
  "visibility.nobody": "Ешкім",
  "privacy.lastSeen": "Соңғы рет желіде болуы",
  "privacy.lastSeenQuestion": "Соңғы рет желіде болғаныңызды кім көре алады",
  "privacy.lastSeenNote": "Choosing Nobody also hides other people’s last-seen times from you.", // en
  "privacy.photo": "Профиль суреті",
  "privacy.photoQuestion": "Профиль суретіңізді кім көре алады",
  "privacy.about": "Өзі туралы",
  "privacy.aboutQuestion": "Өзі туралы жолыңызды кім көре алады",
  "privacy.groups": "Топтар",
  "privacy.groupsQuestion": "Сізді топтарға кім қоса алады",
  "privacy.groupsNote": "Anyone who can’t add you can send you a link to join instead.", // en
  "privacy.calls": "Қоңыраулар",
  "privacy.silenceCalls": "Белгісіз қоңырау шалушыларды дыбыссыз ету",
  "privacy.silenceCallsSub": "They don’t ring and show as missed calls.", // en
  "privacy.messages": "Хабарлар",
  "privacy.readReceipts": "Оқылғанын белгілеу",
  "privacy.readReceiptsSub": "Хабарды оқығанда көк белгі көрінеді",
  "privacy.typing": "Жазып жатқанын көрсету",
  "privacy.typingSub": "Адамдарға сіздің жазып жатқаныңызды көрсетуге рұқсат беру",
  "privacy.blocked": "Бөгелген ({count})",
  "privacy.noneBlocked": "Ешкім бөгелмеген",
  "privacy.unknownPerson": "Белгісіз адам",
  "privacy.unblocked": "Бөгеуден шығарылды",
  "devices.title": "Басқа браузерде Parley-ді пайдалану",
  "devices.text": "Мұнда код көрсетіңіз, сонда сканерлеңіз немесе теріңіз, содан кейін рұқсат беріңіз. Жаңа браузерде құпия сөз қажет емес.",
  "devices.signedIn": "Кірген",
  "devices.thisDevice": "{device} · осы құрылғы",
  "devices.activeNow": "Қазір белсенді · {since} бастап",
  "devices.lastActive": "Соңғы белсенділігі: {when} · {since} бастап",
  "devices.signOut": "{device} құрылғысынан шығу",
  "devices.signedOut": "Сол құрылғыдан шығылды",
  "devices.othersTitle": "Басқа құрылғылардан шығасыз ба?",
  "devices.othersBody": "Осы құрылғыдан басқа барлық жерде қайта кіруіңіз керек болады.",
  "devices.othersAction": "Басқаларынан шығу",
  "devices.othersDone": "Басқа құрылғылардан шығылды",
  "devices.signOutAll": "Барлық басқа құрылғылардан шығу",
  "devices.label": "{os} жүйесіндегі {browser}",
  "devices.browser": "Браузер",
  "devices.unknownOs": "Белгісіз құрылғы",
  "timer.off": "Өшірулі",
  "timer.offSub": "Біреу жойғанша хабарлар сақталады",
  "timer.24h": "24 сағат",
  "timer.24hSub": "Хабарлар бір күннен кейін жоғалады",
  "timer.7d": "7 күн",
  "timer.7dSub": "Хабарлар бір аптадан кейін жоғалады",
  "timer.90d": "90 күн",
  "timer.90dSub": "Хабарлар үш айдан кейін жоғалады",
  "chats.display": "Көрініс",
  "chats.enterSends": "Enter жіберу",
  "chats.enterSendsSub": "Компьютерде: Enter жібереді, Shift+Enter жаңа жол қосады",
  "chats.listOpensOn": "Чаттар тізімі ашылатын жер",
  "chats.newChats": "Жаңа чаттар",
  "chats.timer": "Әдепкі жоғалатын хабарлар",
  "chats.timerOffSub": "Өшірулі. Жаңа чаттар хабарларын сақтайды",
  "chats.timerOn": "Жаңа чаттар {length} басталады",
  "chats.timerOff": "Жаңа чаттар хабарларын сақтайды",
  "chats.timerNote": "Each chat can change its own timer from its info screen.", // en
  "chats.archive": "Мұрағат",
  "chats.keepArchived": "Чаттарды мұрағатта ұстау",
  "chats.keepArchivedOn": "Жаңа хабарлар оларды мұрағаттан шығармайды",
  "chats.keepArchivedOff": "Жаңа хабарлар оларды қайтарады",
  "chats.links": "Сілтемелер",
  "chats.linkPreviews": "Сілтеме алдын ала көрінісі",
  "chats.linkPreviewsOn": "Чаттағы веб-сілтемелердің карточкалары",
  "chats.linkPreviewsOff": "Карточкалар жоқ, сіз жіберген сілтемелер үшін ешбір нәрсе жүктелмейді",
  "chats.voiceTranscripts": "Дауыстық хабарлардың мәтіндік жазбасы",
  "chats.voiceTranscriptsOn": "Дауыстық хабарлар оларға жіберілетін жазба нұсқасын алады.",
  "chats.voiceTranscriptsOff": "Дауыстық хабарлар жазба нұсқасынсыз жіберіледі.",
  "chats.voiceTranscriptsNote": "Chrome and Edge send the audio to their speech service. Other browsers send no text.", // en
  "chats.linkPreviewsNote": "Parley’s server fetches each link once to make its card.", // en
  "chats.history": "Тарих",
  "chats.clearAll": "Барлық чаттарды тазарту",
  "chats.clearAllSub": "Әр чатты бос етеді. Чаттар тізімде қалады.",
  "chats.clearAllTitle": "Барлық чаттарды тазарту керек пе?",
  "chats.clearAllBody": "Әр хабар чаттарыңыздан жойылады. Топтар мен контактілер қалады.",
  "chats.clearAllAction": "Барлығын тазарту",
  "chats.cleared": "Барлық чаттар тазартылды",
  "locked.count_one": "{count} чат, PIN-кодыңызбен ашылады",
  "locked.count_other": "{count} чат, PIN-кодыңызбен ашылады",
  "locked.none": "Қазір ешбір чат құлыптаулы емес",
  "locked.start": "Бастау үшін чатты ақпарат экранынан құлыптаңыз",
  "locked.show": "Чаттар тізімінде көрсету",
  "locked.showOn": "Чаттардың жоғарғы жағындағы жол",
  "locked.showOff": "Тек осы жерден ашыңыз",
  "locked.showLabel": "Құлыпталған чаттарды чаттар тізімінде көрсету",
  "locked.changePin": "PIN-кодты өзгерту",
  "locked.changePinSub": "Барлық құлыпталған чатты ашатын PIN-код",
  "locked.turnOff": "Чат құлпын өшіру",
  "locked.turnOffSub": "Барлық чатты ашады және PIN-кодты ұмытады",
  "locked.currentPin": "Ағымдағы PIN-кодыңызды енгізіңіз",
  "locked.currentPinHint": "Құлыпталған чаттарды ашатын PIN-код.",
  "locked.newPin": "Жаңа PIN-код таңдаңыз",
  "locked.newPinHint": "4-тен 6-ға дейін цифр.",
  "locked.newPinAgain": "Жаңа PIN-кодты қайта теріңіз",
  "locked.pinChanged": "PIN-код өзгертілді",
  "locked.turnOffHint": "Әр құлыпталған чат Чаттарға қайтады, ал PIN-код ұмытылады.",
  "locked.turnedOff": "Чат құлпы өшірулі. Құлыпталған чаттар Чаттарға қайтты.",
  "notify.desktopOn": "Компьютерге арналған ескертулер қосулы",
  "notify.stayOff": "Ескертулер өшірулі күйінде қалады",
  "notify.pushOn": "Бұл браузер үшін ескертулер қосулы",
  "notify.pushOff": "Бұл браузер үшін ескертулер өшірулі",
  "notify.closedOn": "Бұл браузерде, Parley жабық болса да қосулы",
  "notify.closedOff": "Parley жабық болғанда осы браузерде хабарлар мен қоңыраулар алыңыз",
  "notify.blocked": "Браузердің сайт баптауында бөгелген",
  "notify.closedUnsupported": "Бұл браузер Parley жабық кезде ескертулерді көрсете алмайды",
  "notify.messages": "Хабарлар",
  "notify.messagesSub": "Жеке чаттардағы жаңа хабарлар",
  "notify.groups": "Топтар",
  "notify.groupsSub": "Топтар мен хабарландырулардағы жаңа хабарлар",
  "notify.calls": "Қоңыраулар",
  "notify.callsSub": "Кіріс дауыстық және бейнеқоңыраулар",
  "notify.previews": "Алдын ала қарауды көрсету",
  "notify.previewsSub": "Show the text of new messages in the alert", // en
  "notify.sounds": "Дыбыстар",
  "notify.soundsSub": "Әр ескертумен бірге дыбыс",
  "notify.permGranted": "Parley басқа қойындада ашық тұрғанда қосулы",
  "notify.permUnsupported": "Бұл браузерде қолдау көрсетілмейді",
  "notify.permDefault": "Басқа жерде болғанда ескертулер көрсетілуіне рұқсат беріңіз",
  "notify.desktop": "Компьютерге арналған ескертулер",
  "notify.allow": "Рұқсат беру",
  "notify.on": "Қосулы",
  "notify.off": "Өшірулі",
  "notify.closed": "Parley жабық болғандағы ескертулер",
  "notify.sendFor": "Мына үшін ескертулер жіберу",
  "notify.tone": "Хабар әуені",
  "notify.play": "{tone} ойнату",
  "notify.toneOn": "Parley ашық тұрғанда хабар келгенде ойнайды, егер ол чат экранда болмаса немесе дыбысы өшірілмесе.",
  "notify.toneOff": "Дыбыстар өшірулі, сондықтан хабарлар үнсіз келеді. Бұл әуенді есту үшін жоғарыдағы Дыбыстарды қосыңыз.",
  "notify.footer": "Компьютерге арналған ескертулер Parley басқа қойындада ашық тұрғанда көрсетіледі. Parley жабық болғандағы ескертулер әр браузерде бөлек баптаулады. iPhone және iPad құрылғыларында алдымен Parley-ді Басты экранға қосыңыз, содан кейін осы жерде қосыңыз.",
  "tone.glass": "Шыны",
  "tone.glassHint": "Екі жарқын түрту",
  "tone.pop": "Поп",
  "tone.popHint": "Жылдам көтерілетін дыбыс",
  "tone.chime": "Қоңырау",
  "tone.chimeHint": "Үш көтерілетін нота",
  "tone.drop": "Тамшы",
  "tone.dropHint": "Құлап түсетін су тамшысы",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Аккаунтыңызда сақталған",
  "storage.chats": "Чаттар",
  "storage.texts": "Мәтіндік хабарлар",
  "storage.media": "Фото, дауыстық жазбалар және стикерлер",
  "storage.documents": "Құжаттар",
  "storage.none": "Жоқ",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Жаңалықтар",
  "storage.statusesValue": "{mine} сіздікі · {others} басқалардан",
  "storage.calls": "Қоңыраулар журналының жазбалары",
  "storage.note": "Chats live on Parley’s server, so every device you sign in to shows them.", // en
  "a11y.motion": "Қозғалыс және контраст",
  "a11y.reduceMotion": "Қозғалысты азайту",
  "a11y.reduceMotionSub": "Анимацияның көпшілігін өшіру",
  "a11y.highContrast": "Жоғары контраст",
  "a11y.highContrastSub": "Күшті жиектер мен мәтін",
  "a11y.textSize": "Мәтін өлшемі",
  "a11y.sizeDefault": "Әдепкі",
  "a11y.sizeLarger": "Үлкенірек",
  "a11y.sizeLargest": "Ең үлкен",
  "a11y.textNote": "Мәтін бүкіл қолданбада үлкейеді.",
  "help.shortcutsSub": "Іздеу, жаңа чат, мұрағат, жіберу",
  "help.questions": "Жиі қойылатын сұрақтар",
  "help.q1": "Адамды қалай табуға болады?",
  "help.a1": "Чаттардағы жазу түймесін түртіп, атымен, пайдаланушы атымен немесе телефон нөмірімен іздеңіз. Адам тек Parley аккаунты болса ғана көрінеді.",
  "help.q2": "Топты қалай бастауға болады?",
  "help.a2": "Жазу түймесін түртіп, Жаңа топ таңдаңыз, адамдарды таңдаңыз, содан кейін атын беріңіз.",
  "help.q3": "Қауымдастықтар дегеніміз не?",
  "help.a3": "Қауымдастық тек оның әкімшілері жаза алатын хабарландыру арнасын және оның мүшелері бастаған кез келген топты біріктіреді. Қосылу үшін Қауымдастықтар бөлімінен бірін таңдаңыз.",
  "help.q4": "Жоспарланған қоңыраулар қалай жұмыс істейді?",
  "help.q5": "Топтық қоңыраулар қалай жұмыс істейді?",
  "help.q6": "Чатты қалай жасыруға болады?",
  "help.a6": "Оның ақпарат экранын ашып, Чат құлпын қосыңыз. Ол Чаттардың жоғарғы жағындағы Құлыпталған чаттарға көшеді, оны PIN-кодыңызбен ашасыз.",
  "help.version": "Parley {version}",
  "home.pick": "Баптауын көру және өзгерту үшін бөлімді таңдаңыз.",
  "chats.theme": "Чат тақырыбы",
  "wallpaper.plain": "Қарапайым",
  "wallpaper.photo": "Сіздің фотоңыз",
  "wallpaper.upload": "Фото жүктеу",
  "wallpaper.change": "Фотоны өзгерту",
  "wallpaper.uploading": "Фото жүктелуде…",
  "wallpaper.photoSet": "Фото чат тақырыбы ретінде орнатылды",
  "wallpaper.photoRemoved": "Фото жойылды",
  "wallpaper.remove": "Фотоны жою",
  "privacy.seen": "Басқалар нені көреді",
  "privacy.seenNote": "My contacts are people you’ve chatted or called with.", // en
  "privacy.everyoneSub": "Parley-дегі кез келген адам",
  "privacy.contactsSub": "Сіз чаттасқан немесе қоңырау шалған адамдар",
  "privacy.hiddenSub": "Барлығынан жасырылған",
  "privacy.noAddSub": "Сізді ешкім қоса алмайды",
  "privacy.photoNote": "Фотоңызды көре алмайтын адамдар бас әріптеріңізді көреді.",
  "privacy.blockedTitle": "Бөгелген",
  "privacy.blockedNote": "Blocked people can’t message, call or see your profile.", // en
  "privacy.howToBlock": "Адамды бөгеу үшін оның чат ақпаратын ашыңыз.",
  "privacy.unblock": "Бөгеуден шығару",
  "privacy.unblockName": "{name} адамын бөгеуден шығару",
  "notify.style": "Ескерту стилі",
  "notify.reactions": "Реакциялар",
  "notify.reactionsSub": "Біреу хабарламаңызға реакция білдірсе",
  "chats.callLog": "Қоңыраулар тарихы",
  "chats.callLogNote": "Older calls are deleted automatically.", // en
  "chats.callLogOff": "Қоңыраулар тарихы жойылғанға дейін сақталады",
  "chats.callLogOn": "Қоңырау журналдары {length} кейін жойылады",
  "chats.fullQuality": "Фотоларды толық сапада жіберу",
  "chats.fullQualitySub": "Фотолар өлшемі мен бөлшектерін сақтайды",
  "appLock.title": "Қолданба құлпы",
  "appLock.note": "Осы құрылғыда Parley-ді ашу үшін PIN-код сұрайды. Бұл телефоныңыздың құлпы емес. Ол тек осы құрылғыда сақталады және экранды құлыптайды; чаттар бұрынғыша қалады.",
  "appLock.onSub": "Қосулы. Parley біраз уақыт қатысусыз болғаннан кейін өз PIN-кодын сұрайды",
  "appLock.offSub": "Өшірулі. Parley PIN-кодсыз ашылады",
  "appLock.setTitle": "Қолданба құлпын қосу",
  "appLock.turnOn": "Қосу",
  "appLock.on": "Қолданба құлпы қосулы",
  "appLock.off": "Қолданба құлпы өшірулі",
  "appLock.change": "PIN-кодты өзгерту",
  "appLock.changeSub": "Қолданба құлпына жаңа PIN-код таңдаңыз",
  "appLock.changed": "Қолданба құлпының PIN-коды өзгертілді",
  "appLock.turnOff": "Қолданба құлпын өшіру",
  "appLock.offHint": "Өшіру үшін қолданба құлпының PIN-кодын енгізіңіз",
  "appLock.after": "Құлыптау уақыты",
  "appLock.now": "Бірден",
  "appLock.oneMinute": "1 минут қатысусыз болғаннан кейін",
  "appLock.fiveMinutes": "5 минут қатысусыз болғаннан кейін",
  "appLock.newPin": "Жаңа PIN-код",
  "appLock.newPinHint": "4-тен 6-ға дейін цифр",
  "appLock.again": "Қайта енгізіңіз",
  "appLock.currentPin": "Ағымдағы PIN-код",
  "appLock.currentPinHint": "Қазір пайдаланып жүрген PIN-кодыңыз",
  "appLock.enter": "PIN-кодыңызды енгізіңіз",
  "appLock.lockedHint": "4-тен 6-ға дейін цифр",
  "appLock.lockedTitle": "Parley құлыпталған",
  "appLock.lockedSub": "Ашу үшін қолданба құлпының PIN-кодын енгізіңіз",
  "appLock.unlock": "Құлыпты ашу",
  "clockOff": "Құрылғыңыздың сағаты {minutes} минутқа адасқан, сондықтан жіберген хабарламаларыңыздың уақыты дұрыс емес болуы мүмкін. Құрылғы параметрлерінде автоматты күн мен уақытты қосыңыз.",
  "home.invite": "Досыңды шақыр",
  "home.inviteSub": "Біреуге Parley сілтемесін жібер",
  "home.inviteText": "Parley-де маған қосыл",
  "help.feedbackSub": "Командаға не жұмыс істеп тұрғанын және не істемей тұрғанын айтыңыз",
  "help.privacy": "Құпиялылық саясаты",
  "help.privacySub": "Parley деректеріңізбен қалай жұмыс істейді",
  "storage.sent": "Жіберілді",
  "storage.received": "Алынды",
  "storage.mediaSent": "Жіберілген фото, видео, дауыстық хабарлар мен файлдар",
  "storage.mediaReceived": "Алынған фото, видео, дауыстық хабарлар мен файлдар",
  "storage.lessData": "Қоңыраулар үшін аз дерек пайдалану",
  "storage.lessDataOn": "Төмен сапа, аз дерек",
  "storage.lessDataOff": "Толық сапа",
  "storage.lessDataNote": "Lowers call quality so calls use less mobile data.", // en
  "storage.usage": "Желі қолданысы",
  "storage.usageNote": "Counted since {date}. Calls aren’t included.", // en
  "storage.resetUsage": "Reset statistics", // en
  "privacy.protectIp": "Қоңырауларда IP мекенжайын қорғау",
  "privacy.protectIpSub": "Calls go through Parley’s relay, so your IP address stays hidden.", // en
  "privacy.cameraEffects": "Камера әсерлеріне рұқсат беру",
  "privacy.cameraEffectsSub": "Filters and backgrounds in video calls.", // en
  "privacy.callFiltering": "Белгісіз адамдардан келетін қоңыраулар",
  "privacy.callFilteringNote": "Calls from your contacts always ring.", // en
  "privacy.filterNever": "Әдеттегідей шалыну",
  "privacy.filterNeverSub": "Сізге қоңырау шала алатын кез келген адамның қоңырауы шалынады.",
  "privacy.filterAsk": "Неге қоңырау шалып жатқанын сұрау",
  "privacy.filterAskSub": "They say who they are and why they’re calling before it rings.", // en
  "help.setupSub": "Атыңыз бен суретіңіз, импортталатын чаттар және хабарландырулар",
  "help.a4": "Қоңырауларды ашып, “Жоспарлау” түймесін түртіңіз немесе біреудің ақпаратында “Жоспарлау” түймесін түртіңіз. Кіммен, қай күні және қай уақытта екенін таңдаңыз. Parley бес минут бұрын еске салады, ал қоңырау “Алдағы” бөліміндегі картасынан басталады.",
  "help.a5": "Топтағы қоңырау түймесін түртіңіз. Дауыстық немесе бейнеқоңырау топтағы бос адамдардың бәріне шалынады; дауыстық чат ешкімге шалынбайды, басқалар қалаған кезде қосылады. Топтағы кез келген адам чаттың жоғарғы жағындағы баннерден жүріп жатқан қоңырауға қосыла алады. 16 адамға дейін.",
  "locked.note": "Чат құлпы чаттарды экрандарыңызда көзден таса ұстайды, ал олардың хабарландыруларында аты немесе мәтіні көрсетілмейді. Құлыпталған чаттар басқа чаттар сияқты соңынан соңына дейін шифрланған; PIN-код оларды тек осы құрылғыда жасырады.",
  "qr.open": "QR коды",
  "qr.title": "QR коды",
  "qr.mine": "Менің кодым",
  "qr.scan": "Кодты сканерлеу",
  "qr.contact": "Parley контактісі",
  "qr.codeLabel": "Parley-де {name} адамына хабар жазуға арналған QR коды",
  "qr.private": "QR кодыңыз жеке. Оны кіммен бөліссеңіз де, ол адам кодты сканерлеп, сізге хабар жаза алады, тіпті сізге тек контактілеріңіз жаза алатын болса да.",
  "qr.copyLink": "Сілтемені көшіру",
  "qr.copied": "Сілтеме көшірілді",
  "qr.shareText": "Parley-де {name} адамына хабар жазыңыз",
  "qr.reset": "QR кодын қайта орнату",
  "qr.resetTitle": "QR кодыңызды қайта орнату керек пе?",
  "qr.resetBody": "Қазіргі QR кодыңыз бен сілтемеңіз жұмыс істемей қалады. Олар бар адамдарға жаңа кодыңыз керек болады.",
  "qr.resetAction": "Қайта орнату",
  "qr.resetDone": "QR коды қайта орнатылды",
  "qr.pointCamera": "Камераны Parley QR кодына бағыттаңыз",
  "qr.scanHint": "Біреудің Parley QR кодын сканерлеп, оның кім екенін көріңіз және оған хабар жазыңыз.",
  "qr.fromPhoto": "Суреттен сканерлеу",
  "qr.scanAgain": "Қайта сканерлеу",
  "qr.reading": "Сурет оқылуда…",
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
  "data.preparing": "Жүктеуіңіз дайындалуда",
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
