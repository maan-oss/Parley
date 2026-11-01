import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const kk: Translation<typeof en> = {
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
  "privacy.messagesQuestion": "Сізге кім хабар жаза алады",
  "privacy.messagesNote": "Сізге жаза алмайтын адам чат бастауға тырысқанда, оған бұл туралы айтылады.",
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
  "section.chatBackup": "Чаттардың резервтік көшірмесі",
  "chatBackup.row": "Чаттардың резервтік көшірмесі",
  "chatBackup.rowOff": "Өшірулі",
  "chatBackup.rowLast": "Соңғы көшірме: {when}",
  "chatBackup.rowNone": "Қосулы, алғашқы көшірме әлі аяқталған жоқ",
  "chatBackup.offTitle": "Чаттарыңыздың көшірмесін жасаңыз",
  "chatBackup.offBody": "Телефоныңызды жоғалтсаңыз немесе ауыстырсаңыз, басқа құрылғысыз-ақ хабарларыңызды қайтарып алыңыз. Резервтік көшірмені тек қалпына келтіру кілтіңіз немесе passkey аша алады. Parley оны аша алмайды.",
  "chatBackup.turnOn": "Резервтік көшірмені қосу",
  "chatBackup.onTitle": "Чаттарыңыздың көшірмесі жасалды",
  "chatBackup.noneYetTitle": "Көшірме жасау қосулы",
  "chatBackup.noneYet": "Алғашқы көшірме әлі аяқталған жоқ.",
  "chatBackup.lastBackup": "Соңғы көшірме",
  "chatBackup.size": "Көлемі",
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Осы құрылғыда жасалған",
  "chatBackup.madeOn": "{device} құрылғысында жасалған",
  "chatBackup.otherDevice": "Көшірмелеріңізді {device} жасайды. Оларды осы құрылғыда жасау үшін қазір көшірме жасаңыз.",
  "chatBackup.deviceGone": "Көшірмелеріңізді жасаған құрылғы аккаунттан шықты. Осы құрылғыдан жалғастыру үшін қазір көшірме жасаңыз.",
  "chatBackup.olderOnServer": "Parley сервері осы құрылғы жасаған соңғы көшірмеден ескірек көшірмені көрсетіп тұр, сондықтан қазір жаңасын жасау керек.",
  "chatBackup.backUpNow": "Қазір көшірме жасау",
  "chatBackup.preparing": "Хабарларыңыз шифрленуде…",
  "chatBackup.backingUp": "Көшірме жасалуда… {percent}",
  "chatBackup.sent": "{size} жіберілді, соңынан соңына дейін шифрланған",
  "chatBackup.finishing": "Аяқталуда…",
  "chatBackup.doneToast": "Чаттарыңыздың көшірмесі жасалды.",
  "chatBackup.settings": "Резервтік көшіру",
  "chatBackup.frequency": "Автоматты түрде көшіру",
  "chatBackup.daily": "Күн сайын",
  "chatBackup.dailySub": "Parley ашық тұрғанда, күніне бір рет",
  "chatBackup.weekly": "Апта сайын",
  "chatBackup.weeklySub": "Parley ашық тұрғанда, аптасына бір рет",
  "chatBackup.monthly": "Ай сайын",
  "chatBackup.monthlySub": "Parley ашық тұрғанда, айына бір рет",
  "chatBackup.off": "Өшірулі",
  "chatBackup.offSub": "Тек “Қазір көшірме жасау” түймесін басқанда",
  "chatBackup.videos": "Бейнелерді қосу",
  "chatBackup.videosOn": "Бейнелер жаңа телефонда ойнатылады",
  "chatBackup.videosOff": "Бейнелер жаңа телефонда құлыпталған күйде қалады",
  "chatBackup.wifi": "Тек Wi-Fi арқылы көшіру",
  "chatBackup.wifiOn": "Автоматты көшірмелер Wi-Fi-ды күтеді",
  "chatBackup.wifiOff": "Автоматты көшірмелер мобильді интернетті де пайдаланады",
  "chatBackup.settingsNote": "Көшірмеде хабарларыңыздың мәтіні және фото, бейне мен құжаттарға арналған кілттер сақталады. Файлдардың өзі Parley серверінде шифрланған күйде қалады, сондықтан көшірме шағын болады.",
  "chatBackup.protection": "Соңынан соңына дейін шифрлау",
  "chatBackup.byKey": "Қалпына келтіру кілтімен қорғалған",
  "chatBackup.byKeySub": "Оны 64 санды кілтіңіз ашады",
  "chatBackup.byPasskey": "Passkey арқылы қорғалған",
  "chatBackup.byPasskeySub": "Оны саусақ ізіңіз, бет-әлпетіңіз немесе экран құлпыңыз ашады",
  "chatBackup.protectionNote": "Parley көшірмеңізді аша алмайды және оның кілтін қалпына келтіре алмайды. Кілтсіз немесе passkey-сіз көшірмені қалпына келтіру мүмкін емес.",
  "chatBackup.changeTitle": "Қорғауды өзгерту",
  "chatBackup.changeKey": "Қалпына келтіру кілтін өзгерту",
  "chatBackup.changeKeySub": "Жаңа кілт алыңыз. Ескісі жұмыс істемей қалады.",
  "chatBackup.usePasskey": "Орнына passkey пайдалану",
  "chatBackup.usePasskeySub": "Оны саусақ ізімен, бет-әлпетпен немесе экран құлпымен ашыңыз",
  "chatBackup.useKey": "Орнына қалпына келтіру кілтін пайдалану",
  "chatBackup.useKeySub": "Кез келген телефонда жұмыс істейтін 64 санды кілт",
  "chatBackup.changeNote": "Көшірмеңіз бірден қайта шифрланады. Ол аяқталғанда ескі қорғау жұмысын тоқтатады.",
  "chatBackup.restoreRow": "Көшірмеден қалпына келтіру",
  "chatBackup.restoreRowSub": "Көшірмеңіздегі хабарларды осы құрылғыға қайтару",
  "chatBackup.fileGroup": "Көшірме файлы",
  "chatBackup.fileRow": "Көшірме файлы",
  "chatBackup.turnOff": "Резервтік көшірмені өшіру",
  "chatBackup.turnOffSub": "Көшірмеңізді Parley серверінен жояды",
  "chatBackup.turnOffTitle": "Чаттардың көшірмесін өшіресіз бе?",
  "chatBackup.turnOffBody": "Көшірмеңіз Parley серверінен қазір жойылады. Құрылғыларыңыздағы хабарлар қалады.",
  "chatBackup.turnOffAction": "Өшіру",
  "chatBackup.turnedOff": "Чаттардың көшірмесі өшірулі. Көшірмеңіз жойылды.",
  "chatBackup.protectTitle": "Көшірмеңізді қорғаңыз",
  "chatBackup.protectBody": "Көшірмеңізді не ашатынын таңдаңыз. Parley оны аша алмайды және сіздің орныңызға қалпына келтіре алмайды.",
  "chatBackup.passkeyOption": "Passkey", // en
  "chatBackup.passkeyOptionSub": "Саусақ ізіңіз, бет-әлпетіңіз немесе экран құлпыңыз. Passkey-лер жаңа телефонға өзіңізбен бірге көшетін болса, ең қолайлысы осы.",
  "chatBackup.passkeyNo": "Бұл браузер көшірмені passkey арқылы құлыптай алмайды.",
  "chatBackup.keyOption": "64 санды қалпына келтіру кілті",
  "chatBackup.keyOptionSub": "Оны жазып қойыңыз немесе құпия сөз менеджерінде сақтаңыз. Кез келген телефонда жұмыс істейді.",
  "chatBackup.recommended": "Ұсынылады",
  "chatBackup.continue": "Жалғастыру",
  "chatBackup.keyTitle": "Қалпына келтіру кілтіңіз",
  "chatBackup.keyBody": "Оны жазып қойыңыз немесе осы телефоннан бөлек қауіпсіз жерде сақтаңыз. Чаттарыңызды қалпына келтіру үшін ол қажет болады, ал Parley оны қайта көрсете алмайды.",
  "chatBackup.keyAria": "Қалпына келтіру кілті, 4 саннан тұратын 16 топ",
  "chatBackup.copy": "Көшіру",
  "chatBackup.copied": "Кілт көшірілді. Оны қауіпсіз жерге қойыңыз.",
  "chatBackup.download": "Файл ретінде сақтау",
  "chatBackup.saved": "Сақтадым",
  "chatBackup.group": "{n}-топ",
  "chatBackup.groupDigits": "{n}-топ: {digits}",
  "chatBackup.confirmTitle": "Кілтті растаңыз",
  "chatBackup.confirmBody": "Кілтіңіз бар екеніне көз жеткізу үшін қалпына келтіру кілтінің {a}- және {b}-топтарын теріңіз.",
  "chatBackup.confirmWrong": "Бұл кілтіңізге сәйкес келмейді. Сол екі топты тексеріп, қайта көріңіз.",
  "chatBackup.showAgain": "Кілтті көрсету",
  "chatBackup.confirm": "Көшірмені қосу",
  "chatBackup.confirmChange": "Жаңа кілтті пайдалану",
  "chatBackup.passkeyWaiting": "Көшірмені құлыптау үшін passkey пайдаланыңыз…",
  "chatBackup.passkeyName": "Чаттардың көшірмесі",
  "chatBackup.keyFileTitle": "Parley чаттарының көшірмесі: @{handle} үшін қалпына келтіру кілті",
  "chatBackup.keyFileNote": "Мұны телефоныңыздан бөлек қауіпсіз жерде сақтаңыз. Ол чаттарыңыздың көшірмесін ашады, ал Parley оны қалпына келтіре алмайды.",
  "chatBackup.restoreTitle": "Чаттарды қалпына келтіру",
  "chatBackup.restoreFrom": "{when} көшірмесі",
  "chatBackup.restoreSize": "{size}, {device} құрылғысында жасалған",
  "chatBackup.restoreBody": "Көшірмені қосқанда сақтаған қалпына келтіру кілтін енгізіңіз.",
  "chatBackup.restorePasskeyBody": "Бұл көшірме passkey арқылы құлыпталған. Чаттарды қалпына келтіру үшін оны пайдаланыңыз.",
  "chatBackup.keyLabel": "Қалпына келтіру кілті",
  "chatBackup.keyPlaceholder": "64 сан",
  "chatBackup.keyCount": "64 саннан {count}",
  "chatBackup.restore": "Қалпына келтіру",
  "chatBackup.restorePasskey": "Passkey арқылы қалпына келтіру",
  "chatBackup.notNow": "Қазір емес",
  "chatBackup.checking": "Кілтіңіз тексерілуде…",
  "chatBackup.downloading": "{got} / {total}",
  "chatBackup.restoring": "Қалпына келтірілуде… {percent}",
  "chatBackup.restoredTitle": "Чаттар қалпына келтірілді",
  "chatBackup.restored_one": "Көшірмеңізден {count} хабар қайтарылды.",
  "chatBackup.restored_other": "Көшірмеңізден {count} хабар қайтарылды.",
  "chatBackup.restoredNone": "Көшірмеңіздегінің бәрі осы құрылғыда бұрыннан бар еді.",
  "chatBackup.restoredNote": "{when} кейін келген хабар сіз “Қайта сұрау” түймесін басқанша “Бұл хабарды күтуде” деп көрсетіледі, сонда жіберушінің телефоны оны қайта жібереді.",
  "chatBackup.close": "Дайын",
  "chatBackup.unlockTitle": "Осы құрылғыдан көшірме жасау",
  "chatBackup.unlockBody": "Осы құрылғы көшірмелеріңізді жасай алуы үшін қалпына келтіру кілтін бір рет енгізіңіз.",
  "chatBackup.unlockPasskeyBody": "Осы құрылғы көшірмелеріңізді жасай алуы үшін passkey-ді бір рет пайдаланыңыз.",
  "chatBackup.unlock": "Жалғастыру",
  "chatBackup.unlockPasskey": "Passkey пайдалану",
  "chatBackup.offerOther": "Сондай-ақ осы құрылғыны аккаунтқа кірген телефоннан немесе компьютерден мақұлдай аласыз.",
  "back": "Баптауларға қайту",
  "title": "Баптаулар",
  "section.account": "Аккаунт",
  "section.privacy": "Құпиялылық",
  "section.devices": "Байланысқан құрылғылар",
  "section.chats": "Чаттар",
  "section.notifications": "Хабарландырулар",
  "section.appearance": "Appearance preferences",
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
  "passkeys.defaultName": "Passkey", // en
  "twoStep.turnedOn": "Екі қадамды растау қосулы",
  "twoStep.turnedOff": "Екі қадамды растау өшірулі",
  "twoStep.checking": "Тексерілуде…",
  "twoStep.onText": "Қосулы. Кіру үшін аутентификатор қолданбаңыздың коды керек.",
  "twoStep.yourPassword": "Сіздің құпия сөзіңіз",
  "twoStep.passwordLabel": "Екі қадамды растауды өшіру үшін құпия сөз",
  "twoStep.turnOff": "Өшіру",
  "twoStep.turnOffButton": "Екі қадамды растауды өшіру",
  "twoStep.setupText": "Бұл кілтті аутентификатор қолданбасына қосып, содан кейін ол көрсететін алты таңбалы кодты енгізіңіз.",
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
  "privacy.lastSeenNote": "“Ешкім” таңдасаңыз, басқа адамдардың соңғы рет желіде болған уақыты да сізден жасырылады.",
  "privacy.photo": "Профиль суреті",
  "privacy.photoQuestion": "Профиль суретіңізді кім көре алады",
  "privacy.about": "Өзі туралы",
  "privacy.aboutQuestion": "Өзі туралы жолыңызды кім көре алады",
  "privacy.groups": "Топтар",
  "privacy.groupsQuestion": "Сізді топтарға кім қоса алады",
  "privacy.groupsNote": "Сізді қоса алмайтын адам оның орнына қосылу сілтемесін жібере алады.",
  "privacy.calls": "Қоңыраулар",
  "privacy.callFiltering": "Белгісіз адамдардан келетін қоңыраулар",
  "privacy.callFilteringNote": "Контактілеріңіздің қоңыраулары әрдайым шалынады.",
  "privacy.filterNever": "Әдеттегідей шалыну",
  "privacy.filterNeverSub": "Сізге қоңырау шала алатын кез келген адамның қоңырауы шалынады.",
  "privacy.filterAsk": "Неге қоңырау шалып жатқанын сұрау",
  "privacy.filterAskSub": "Қоңырау шалынбай тұрып, олар кім екенін және неге қоңырау шалып жатқанын айтады.",
  "privacy.silenceCalls": "Белгісіз қоңырау шалушыларды дыбыссыз ету",
  "privacy.silenceCallsSub": "Олар шалынбайды және өткізіп алынған қоңыраулар ретінде көрсетіледі.",
  "privacy.protectIp": "Қоңырауларда IP мекенжайын қорғау",
  "privacy.protectIpSub": "Қоңыраулар Parley релесі арқылы өтеді, сондықтан IP мекенжайыңыз жасырын қалады.",
  "privacy.cameraEffects": "Камера әсерлеріне рұқсат беру",
  "privacy.cameraEffectsSub": "Бейнеқоңыраулардағы сүзгілер мен фондар.",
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
  "chats.timerNote": "Әр чат өз таймерін ақпарат экранынан өзгерте алады.",
  "chats.archive": "Мұрағат",
  "chats.keepArchived": "Чаттарды мұрағатта ұстау",
  "chats.keepArchivedOn": "Жаңа хабарлар оларды мұрағаттан шығармайды",
  "chats.keepArchivedOff": "Жаңа хабарлар оларды қайтарады",
  "chats.showUpdates": "Жаңартуларды көрсету",
  "chats.showUpdatesOn": "Жаңартулар чаттар тізімінде көрсетіледі",
  "chats.showUpdatesOff": "Жаңартулар чаттар тізімінен жасырылған",
  "chats.links": "Сілтемелер",
  "chats.linkPreviews": "Сілтеме алдын ала көрінісі",
  "chats.linkPreviewsOn": "Чаттағы веб-сілтемелердің карточкалары",
  "chats.linkPreviewsOff": "Карточкалар жоқ, сіз жіберген сілтемелер үшін ешбір нәрсе жүктелмейді",
  "chats.voiceTranscripts": "Дауыстық хабарлардың мәтіндік жазбасы",
  "chats.voiceTranscriptsOn": "Дауыстық хабарлар оларға жіберілетін жазба нұсқасын алады.",
  "chats.voiceTranscriptsOff": "Дауыстық хабарлар жазба нұсқасынсыз жіберіледі.",
  "chats.voiceTranscriptsNote": "Chrome және Edge аудионы өздерінің сөйлеуді тану қызметіне жібереді. Басқа браузерлер мәтін жібермейді.",
  "chats.linkPreviewsNote": "Parley сервері әр сілтемені бір рет жүктеп, оның карточкасын жасайды.",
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
  "locked.note": "Чат құлпы чаттарды экрандарыңызда көзден таса ұстайды, ал олардың хабарландыруларында аты немесе мәтіні көрсетілмейді. Құлыпталған чаттар басқа чаттар сияқты соңынан соңына дейін шифрланған; PIN-код оларды тек осы құрылғыда жасырады.",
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
  "notify.testAlert": "Сынақ ескертуін жіберу",
  "notify.testAlertSub": "Әр құрылғыңызға бір-бірден жіберіледі",
  "notify.testAlertOff": "Алдымен жоғарыдағы ескертулерді қосыңыз",
  "notify.testAlertSend": "Жіберу",
  "notify.testSent": "Сынақ ескертуі жіберілді. Бірнеше секундта келуі керек.",
  "notify.testNone": "Ескертулер үшін әлі бірде-бір құрылғы орнатылмаған.",
  "notify.testBody": "Ескертулер осы құрылғыда жұмыс істеп тұр.",
  "notify.blocked": "Браузердің сайт баптауында бөгелген",
  "notify.closedUnsupported": "Бұл браузер Parley жабық кезде ескертулерді көрсете алмайды",
  "notify.messages": "Хабарлар",
  "notify.messagesSub": "Жеке чаттардағы жаңа хабарлар",
  "notify.groups": "Топтар",
  "notify.groupsSub": "Топтар мен хабарландырулардағы жаңа хабарлар",
  "notify.calls": "Қоңыраулар",
  "notify.callsSub": "Кіріс дауыстық және бейнеқоңыраулар",
  "clockOff": "Құрылғыңыздың сағаты {minutes} минутқа адасқан, сондықтан жіберген хабарламаларыңыздың уақыты дұрыс емес болуы мүмкін. Құрылғы параметрлерінде автоматты күн мен уақытты қосыңыз.",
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
  "appLock.biometric": "Саусақ ізімен немесе бетпен құлыпты ашу",
  "appLock.useBiometric": "Саусақ ізін немесе бетті пайдалану",
  "appLock.biometricReason": "Parley құлпын ашу",
  "import.media.clear": "Медианы тазалау",
  "import.media.clearTitle": "Барлық құрылғыларыңыздан медианы өшіресіз бе?",
  "import.media.clearText": "Осы чаттағы суреттер, бейнелер және файлдар барлық құрылғыларыңыздан өшіріледі. Хабарламалар қалады.",
  "import.media.clearConfirm": "Медианы тазалау",
  "import.media.cleared": "Медиа өшірілді",
  "chats.callLog": "Қоңыраулар тарихы",
  "chats.fullQuality": "Фотоларды толық сапада жіберу",
  "chats.fullQualitySub": "Фотолар өлшемі мен бөлшектерін сақтайды",
  "chats.callLogOff": "Қоңыраулар тарихы жойылғанға дейін сақталады",
  "chats.callLogOn": "Қоңырау журналдары {length} кейін жойылады",
  "chats.callLogNote": "Ескі қоңыраулар автоматты түрде жойылады.",
  "notify.reactions": "Реакциялар",
  "notify.reactionsSub": "Біреу хабарламаңызға реакция білдірсе",
  "notify.previews": "Алдын ала қарауды көрсету",
  "notify.previewsSub": "Хабарландыруда жаңа хабарлардың мәтінін көрсету",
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
  "tone.silent": "Дыбыссыз",
  "tone.silentHint": "Дыбыс жоқ",
  "storage.saved": "Аккаунтыңызда сақталған",
  "storage.chats": "Чаттар",
  "storage.texts": "Мәтіндік хабарлар",
  "storage.media": "Фото, дауыстық жазбалар және стикерлер",
  "storage.documents": "Құжаттар",
  "storage.none": "Жоқ",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "Жаңалықтар",
  "storage.statusesValue": "{mine} сіздікі · {others} басқалардан",
  "storage.calls": "Қоңыраулар журналының жазбалары",
  "storage.note": "Чаттар Parley серверінде сақталады, сондықтан кірген әр құрылғыда көрінеді.",
  "storage.sent": "Жіберілді",
  "storage.received": "Алынды",
  "storage.mediaSent": "Жіберілген фото, видео, дауыстық хабарлар мен файлдар",
  "storage.mediaReceived": "Алынған фото, видео, дауыстық хабарлар мен файлдар",
  "storage.lessData": "Қоңыраулар үшін аз дерек пайдалану",
  "storage.lessDataOn": "Төмен сапа, аз дерек",
  "storage.lessDataOff": "Толық сапа",
  "storage.lessDataNote": "Қоңыраулар мобильді интернетті аз пайдалануы үшін олардың сапасын төмендетеді.",
  "storage.usage": "Желі қолданысы",
  "storage.usageNote": "{date} бастап есептелген. Қоңыраулар кірмейді.",
  "storage.resetUsage": "Статистиканы тазалау",
  "storage.power": "Қуатты үнемдеу",
  "storage.powerOff": "Өшірулі",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Автоматты",
  "storage.powerNote": "Анимациялар мен суреттердің көбін тоқтатады, сонда Parley батареяны аз пайдаланады.",
  "storage.powerAutoNote": "Батарея заряды {percent} деңгейінен төмен болып, құрылғы зарядталмағанда өздігінен қосылады.",
  "storage.powerAutoNow": "Қазір қосулы: батарея заряды {percent}.",
  "storage.powerAutoUnknown": "Бұл браузер батарея зарядын көрсетпейді, сондықтан “Автоматты” мұнда өшулі қалады.",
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
  "help.setupSub": "Атыңыз бен суретіңіз, импортталатын чаттар және хабарландырулар",
  "help.shortcutsSub": "Іздеу, жаңа чат, мұрағат, жіберу",
  "help.questions": "Жиі қойылатын сұрақтар",
  "help.q1": "Адамды қалай табуға болады?",
  "help.a1": "Чаттардағы жазу түймесін түртіп, атымен, пайдаланушы атымен немесе телефон нөмірімен іздеңіз. Адам тек Parley аккаунты болса ғана көрінеді.",
  "help.q2": "Топты қалай бастауға болады?",
  "help.a2": "Жазу түймесін түртіп, Жаңа топ таңдаңыз, адамдарды таңдаңыз, содан кейін атын беріңіз.",
  "help.q3": "Қауымдастықтар дегеніміз не?",
  "help.a3": "Қауымдастық тек оның әкімшілері жаза алатын хабарландыру арнасын және оның мүшелері бастаған кез келген топты біріктіреді. Қосылу үшін Қауымдастықтар бөлімінен бірін таңдаңыз.",
  "help.q4": "Жоспарланған қоңыраулар қалай жұмыс істейді?",
  "help.a4": "Қоңырауларды ашып, “Жоспарлау” түймесін түртіңіз немесе біреудің ақпаратында “Жоспарлау” түймесін түртіңіз. Кіммен, қай күні және қай уақытта екенін таңдаңыз. Parley бес минут бұрын еске салады, ал қоңырау “Алдағы” бөліміндегі картасынан басталады.",
  "help.q5": "Топтық қоңыраулар қалай жұмыс істейді?",
  "help.a5": "Топтағы қоңырау түймесін түртіңіз. Дауыстық немесе бейнеқоңырау топтағы бос адамдардың бәріне шалынады; дауыстық чат ешкімге шалынбайды, басқалар қалаған кезде қосылады. Топтағы кез келген адам чаттың жоғарғы жағындағы баннерден жүріп жатқан қоңырауға қосыла алады. 64 адамға дейін.",
  "help.q6": "Чатты қалай жасыруға болады?",
  "help.a6": "Оның ақпарат экранын ашып, Чат құлпын қосыңыз. Ол Чаттардың жоғарғы жағындағы Құлыпталған чаттарға көшеді, оны PIN-кодыңызбен ашасыз.",
  "help.version": "Parley {version}", // en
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
  "privacy.seenNote": "“Контактілерім” — сіз чаттасқан немесе қоңырау шалған адамдар.",
  "privacy.everyoneSub": "Parley-дегі кез келген адам",
  "privacy.contactsSub": "Сіз чаттасқан немесе қоңырау шалған адамдар",
  "privacy.hiddenSub": "Барлығынан жасырылған",
  "privacy.noAddSub": "Сізді ешкім қоса алмайды",
  "privacy.photoNote": "Фотоңызды көре алмайтын адамдар бас әріптеріңізді көреді.",
  "privacy.blockedTitle": "Бөгелген",
  "privacy.blockedNote": "Бөгелген адамдар сізге жаза да, қоңырау шала да, профиліңізді көре де алмайды.",
  "privacy.howToBlock": "Адамды бөгеу үшін оның чат ақпаратын ашыңыз.",
  "privacy.unblock": "Бөгеуден шығару",
  "privacy.unblockName": "{name} адамын бөгеуден шығару",
  "notify.style": "Ескерту стилі",
  "home.invite": "Досыңды шақыр",
  "home.inviteSub": "Біреуге Parley сілтемесін жібер",
  "home.inviteText": "Parley-де маған қосыл",
  "help.feedbackSub": "Командаға не жұмыс істеп тұрғанын және не істемей тұрғанын айтыңыз",
  "help.privacy": "Құпиялылық саясаты",
  "help.privacySub": "Parley деректеріңізбен қалай жұмыс істейді",
  "section.manageStorage": "Жадты басқару",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "Өшірулі болса, фотолар жіберілмес бұрын кішірейтіледі.",
  "storage.device": "Осы құрылғыда",
  "storage.manage": "Жадты басқару",
  "storage.manageSub": "Осы құрылғыда {size} медиа",
  "storage.manageSubNone": "Осы құрылғыда әлі медиа сақталмаған",
  "storage.network": "Желі",
  "autoDownload.title": "Медиаларды автоматты жүктеу",
  "autoDownload.mobile": "Мобильді интернетті пайдаланғанда",
  "autoDownload.wifi": "Wi-Fi-ға қосылғанда",
  "autoDownload.none": "Медиа жоқ",
  "autoDownload.all": "Барлық медиа",
  "autoDownload.photos": "Фотолар",
  "autoDownload.audio": "Аудио",
  "autoDownload.videos": "Бейнелер",
  "autoDownload.documents": "Құжаттар",
  "autoDownload.audioSub": "Дауыстық хабарлар мен аудио файлдар",
  "autoDownload.documentsSub": "Осы құрылғыда сақталады, сондықтан бірден ашылады",
  "autoDownload.note": "Өзіңіздің медиаңыз әрдайым көрсетіледі. Компьютерлер әрдайым Wi-Fi болып саналады.",
  "autoDownload.sheetNote": "Белгіленгені осы желіде өздігінен жүктеледі. Қалғаны түртуді күтеді.",
  "quality.title": "Медиа жүктеу сапасы",
  "quality.row": "Фотолар мен бейнелер",
  "quality.standard": "Стандартты сапа",
  "quality.standardSub": "Кішірек және жіберуге жылдамырақ, мобильді интернетке ең қолайлы",
  "quality.hd": "HD сапасы",
  "quality.hdSub": "Анығырақ, бірақ шамамен төрт есе үлкен",
  "quality.note": "Әр фото мен бейнені бәрібір басқаша жіберуге болады: жібермес бұрын HD түймесін түртіңіз.",
  "manage.onDevice": "Осы құрылғыдағы медиа",
  "manage.legendMedia": "Медиа",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Бұл браузер Parley-ге беретін жад: {media} медиа, {other} басқа деректер, {free} бос",
  "manage.honest": "Мұнда жою тек осы құрылғыда орын босатады. Файлдарды ашқанда олар қайта жүктеледі.",
  "manage.review": "Элементтерді қарап шығу және жою",
  "manage.large": "5 MB-дан үлкен",
  "manage.chats": "Чаттар",
  "manage.statuses": "Статус жаңалықтары",
  "manage.other": "Other media",
  "manage.otherSub": "Бұл браузер жуырда ашпаған чаттардан",
  "manage.count_one": "{count} файл · {size}",
  "manage.count_other": "{count} файл · {size}",
  "manage.files_one": "{count} файл",
  "manage.files_other": "{count} файл",
  "manage.emptyTitle": "Мұнда әлі ештеңе сақталмаған",
  "manage.emptyText": "Сіз ашатын медиа осы құрылғыда сақталады, сондықтан екі рет жүктелмейді.",
  "manage.sort": "Сұрыптау",
  "manage.largest": "Ең үлкені",
  "manage.newest": "Ең жаңасы",
  "manage.selectAll": "Барлығын таңдау",
  "manage.selectNone": "Таңдауды алып тастау",
  "manage.selected_one": "{count} таңдалды · {size}",
  "manage.selected_other": "{count} таңдалды · {size}",
  "manage.delete": "Осы құрылғыдан жою",
  "manage.deleteTitle_one": "{count} файлды осы құрылғыдан жоясыз ба?",
  "manage.deleteTitle_other": "{count} файлды осы құрылғыдан жоясыз ба?",
  "manage.deleteBody": "Олар чатта қалады. Ашқанда олар Parley серверінен қайта жүктеледі.",
  "manage.freeUp": "Орын босату",
  "manage.freeUpTitle": "{size} босатасыз ба?",
  "manage.freeUpBody": "Хабарлар қалады. Осы чаттың фотолары, бейнелері, дауыстық хабарлары мен құжаттары құрылғыдан кетеді және ашқанда қайта жүктеледі.",
  "manage.freed": "{size} босатылды",
  "manage.pick": "{name} таңдау",
  "manage.chatEmpty": "Осы чаттан құрылғыда ештеңе жоқ",
  "manage.back": "“Жадты басқаруға” оралу",
  "manage.file": "Файл",
  "section.payments": "Төлемдер",
  "home.paymentsSub": "Төлем сұраулары үшін UPI ID-ңіз",
  "payments.yourId": "Сіздің UPI ID-ңіз",
  "payments.idLabel": "UPI ID", // en
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "UPI ID-ді name@bank түрінде енгізіңіз.",
  "payments.nameLabel": "Төлеушілерге көрсетілетін ат",
  "payments.sealedNote": "Тек өз құрылғыларыңыз үшін шифрланған. Басқалар оны тек өзіңіз жіберетін төлем карталарында көреді.",
  "payments.saved": "UPI ID сақталды",
  "payments.cantSave": "Бұл құрылғы оны әлі сақтай алмайды. Parley-ді басқа құрылғыларыңыздың бірінде ашып, қайта көріңіз.",
  "payments.emptyTitle": "UPI ID-ңізді қосыңыз",
  "payments.emptyBody": "Адамдар төлем сұрауынан өз UPI қолданбасында сізге төлей алуы үшін. Ол құрылғыларыңыз үшін шифрланған; басқалар оны тек өзіңіз жіберетін карталарда көреді.",
  "payments.add": "UPI ID қосу",
  "payments.change": "UPI ID өзгерту",
  "payments.shownAs": "{name} ретінде көрсетіледі",
  "payments.idNote": "Сіз жіберетін төлем сұраулары осы UPI ID-ді картада шифрланған күйде алып жүреді.",
  "payments.showQr": "Менің UPI QR кодымды көрсету",
  "payments.showQrSub": "Кез келген адам сізге төлеу үшін сканерлей алатын код",
  "payments.qrLabel": "{name} адамына төлейтін UPI QR коды",
  "payments.qrScan": "Төлеу үшін кез келген UPI қолданбасымен сканерлеңіз",
  "payments.remove": "UPI ID жою",
  "payments.removeTitle": "UPI ID-ңізді жоясыз ба?",
  "payments.removeBody": "Ол барлық құрылғыларыңыздан жойылады. Сіз бұрын жіберген карталарда ондағы UPI ID қалады.",
  "payments.lockedTitle": "Басқа құрылғыларыңызда сақталған",
  "payments.lockedSub": "Тек құрылғыларыңыз оқи алатындай шифрланған",
  "payments.lockedNote": "Parley ашық басқа құрылғыларыңыздың бірі бұл құрылғыға кілтті жібергенде, ол осында көрінеді.",
  "payments.lockedForm": "Сақталған UPI ID-ңіз басқа құрылғыларыңыз үшін шифрланған және мұнда әлі оқылмайды. Соның бірінде Parley-ді ашыңыз немесе оны осында теріңіз.",
  "payments.howTitle": "Төлемдер қалай жұмыс істейді",
  "payments.how1": "Чаттағы “Тіркеу → Төлем” біреуден сізге төлеуді сұрайды, топта шотты бөледі немесе біреуге төлейді. “UPI арқылы төлеу” төлеушінің өз UPI қолданбасын соманы толтырып ашады; компьютерде сканерлейтін UPI QR коды көрсетіледі.",
  "payments.how2": "Parley ақша жылжытпайды және төлемдерді көрмейді. “Төледім” және “Алынды” — адамдардың картада өздері басатын белгілері, сондықтан сенімді болу үшін UPI қолданбаңызды немесе банкті тексеріңіз.",
  "payments.how3": "Карталар соңынан соңына дейін шифрланған: сервер соманы, жазбаны немесе ешкімнің UPI ID-ін ешқашан көрмейді.",
  "import.auto": "Файлдағы әр чат бірден импортталады. Parley әрқайсысында атыңызды табады.",
  "import.source.whatsapp": "Экспорттаған .zip немесе .txt файлын таңдаңыз",
  "import.source.telegram": "Экспорттаған result.json файлын таңдаңыз",
  "chatBackup.downloaded": "Жүктелді",
  "chats.callLogKeep": "Жойылғанша сақтау",
  "chats.callLogKeepSub": "Қоңыраулар сіз жойғанша қалады.",
  "chats.callLogDay": "1 күн",
  "chats.callLogDaySub": "Қоңыраулар бір күннен кейін жойылады.",
  "chats.callLogWeek": "1 апта",
  "chats.callLogWeekSub": "Қоңыраулар бір аптадан кейін жойылады.",
  "chats.callLogQuarter": "3 ай",
  "chats.callLogQuarterSub": "Қоңыраулар үш айдан кейін жойылады.",
  "data.downloadAction": "Жүктеу",
  "data.started": "Жүктеу басталды",
  "data.preparing": "Жүктеуіңіз дайындалуда",
  "notify.status": "Статус",
  "notify.statusSub": "Біреу сізді статус жаңалығында атағанда хабарлау",
  "notify.outgoingSound": "Шығыс хабарлардың дыбысы",
  "notify.outgoingSoundSub": "Хабар жібергенде чаттың үнін ойнатады",
  "security.title": "Қауіпсіздік",
  "security.notify": "Қауіпсіздік хабарландырулары",
  "appearance.themeAuto": "Автоматты",
  "appearance.themeNote": "“Автоматты” телефоныңыздың ашық немесе қараңғы режиміне сәйкес келеді.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "Аккаунтыңызға жаңа жерден кірілгенде басқа құрылғыларыңызда хабарландыру алыңыз.",
  "security.alertTitle": "Аккаунтыңызға жаңа кіру",
  "security.alertBody": "{device}. Бұл сіз болмасаңыз, Баптаулар → Байланысқан құрылғылар бөлімінен сеансты аяқтаңыз.",
  "strict.group": "Қатаң режим",
  "strict.title": "Қатаң режим",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "Қудалануы мүмкін адамдарға: журналистерге, белсенділерге, қоғам қайраткерлеріне немесе қысым көріп жүргендерге.",
  "strict.onNote": "Ол өзгерткен баптаулар режим қосулы тұрғанда бекітіледі. Өшіргенде олар бұрынғы күйіне оралады.",
  "strict.held": "Мұны қатаң режим орнатады. Өзгерту үшін оны өшіріңіз.",
  "strict.heldShort": "Қатаң режим қосулы кезде өшірулі",
  "strict.askTitle": "Қатаң режимді қосасыз ба?",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "Қауіпсіздік хабарландырулары қосулы қалады",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "Қосу",
  "strict.turnedOn": "Қатаң режим қосулы",
  "strict.turnedOff": "Қатаң режим өшірулі. Баптауларыңыз бұрынғы күйіне оралды.",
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
