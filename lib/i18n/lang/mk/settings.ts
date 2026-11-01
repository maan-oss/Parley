import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const mk: Translation<typeof en> = {
  "import.contacts.title": "Контакти од датотека",
  "import.contacts.text": "Користете датотека со контакти (.vcf) од вашиот телефон, iCloud или Google Contacts.",
  "import.contacts.choose": "Изберете датотека со контакти",
  "import.contacts.count_one": "{count} контакт со број",
  "import.contacts.count_other": "{count} контакти со број",
  "import.contacts.find": "Најди во Parley",
  "import.contacts.error": "Оваа датотека нема контакти со број.",
  "import.row.title": "Увези разговори",
  "import.row.sub": "Увези разговори од WhatsApp или Telegram",
  "import.title": "Увезени разговори",
  "import.empty.title": "Нема увезени разговори",
  "import.empty.text": "Разговорите што ги увезувате се шифрирани од крај до крај. Се прикажуваат на сите ваши уреди, а Parley не може да ги чита.",
  "import.count_one": "{count} порака",
  "import.count_other": "{count} пораки",
  "import.files_one": "{count} датотека",
  "import.files_other": "{count} датотеки",
  "import.choose": "Избери датотека",
  "import.another": "Избери друга датотека",
  "import.reading": "Ја читам датотеката…",
  "import.review.title": "Избери што да се увезе",
  "import.review.text": "Означи ги разговорите што сакаш да ги увезеш. Потоа избери го своето име во секој.",
  "import.review.me": "Кое име е твоето?",
  "import.review.notSure": "Не знам",
  "import.review.import_one": "Увези {count} разговор",
  "import.review.import_other": "Увези {count} разговори",
  "import.review.none": "Избери разговор",
  "import.saving": "Се увезува… {done} / {total}",
  "import.done.title": "Разговорите се увезени",
  "import.done.text": "Тие се овде сега и стигнуваат до вашите други уреди при синхронизацијата.",
  "import.missing_one": "{count} датотека не беше во извозот, па не може да се прикаже.",
  "import.missing_other": "{count} датотеки не беа во извозот, па не може да се прикажат.",
  "import.error.notExport": "Ова не е извоз од WhatsApp или Telegram.",
  "import.error.read": "Parley не можеше да ја прочита датотеката.",
  "import.viewer.note": "Шифрирано од крај до крај. Parley не може да ги чита овие разговори, а тие се прикажуваат на сите ваши уреди.",
  "import.syncing": "Се испраќа на вашите други уреди…",
  "import.media.missing": "Нема во извозот",
  "import.media.open": "Отвори",
  "import.remove": "Отстрани разговор",
  "import.remove.title": "Да се отстрани овој разговор?",
  "import.remove.text": "Се отстранува од овој уред и од вашите други уреди. Вашата датотека за извоз не се менува.",
  "import.remove.confirm": "Отстрани",
  "import.how.title": "Како да извезете",
  "import.how.whatsapp": "Во WhatsApp отворете го разговорот и изберете Извези разговор. Изберете Вклучи медиуми за да ги увезете фотографиите и гласовните пораки, па зачувајте ја датотеката.",
  "import.how.telegram": "Во Telegram Desktop изберете Извези историја на разговори и изберете JSON. Потоа изберете ја таа датотека тука.",
  "privacy.messagesQuestion": "Кој може да ви пишува",
  "privacy.messagesNote": "Тој што не може да ви пишува добива известување за тоа кога ќе се обиде да започне разговор.",
  "privacy.noMessagesSub": "Никој не може да започне разговор со вас",
  "backup.sub": "Чувајте ги вашите пораки во датотека што ја отвора само вашата лозинка",
  "backup.saveTitle": "Зачувај резервна копија",
  "backup.saveBody": "Parley ги запишува пораките што овој прелистувач ги прочитал во една датотека и ја шифрира со вашата лозинка. Parley не ја задржува датотеката. Ако ја загубите лозинката, резервната копија не може да се отвори.",
  "backup.passphrase": "Лозинка",
  "backup.again": "Внесете ја повторно",
  "backup.save": "Зачувај резервна копија",
  "backup.saving": "Се прави резервната копија…",
  "backup.saved_one": "Зачувана е резервна копија од {count} порака.",
  "backup.saved_other": "Зачувана е резервна копија од {count} пораки.",
  "backup.restoreTitle": "Врати резервна копија",
  "backup.restoreBody": "Изберете датотека со резервна копија и внесете ја нејзината лозинка. Пораките се враќаат на овој прелистувач, а страницата се вчитува повторно.",
  "backup.file": "Датотека со резервна копија",
  "backup.restore": "Врати",
  "backup.restoring": "Се враќа…",
  "backup.restored_one": "Вратена е {count} порака. Се вчитува повторно…",
  "backup.restored_other": "Вратени се {count} пораки. Се вчитува повторно…",
  "section.chatBackup": "Резервна копија на разговорите",
  "chatBackup.row": "Резервна копија на разговорите",
  "chatBackup.rowOff": "Исклучено",
  "chatBackup.rowLast": "Последна резервна копија: {when}",
  "chatBackup.rowNone": "Вклучено, првата резервна копија сè уште не е завршена",
  "chatBackup.offTitle": "Направете резервна копија на вашите разговори",
  "chatBackup.offBody": "Вратете ги вашите пораки ако го изгубите или го смените телефонот, без да ви треба друг уред. Само вашиот клуч за обнова или пасклуч може да ја отвори резервната копија. Parley не може.",
  "chatBackup.turnOn": "Вклучи резервна копија",
  "chatBackup.onTitle": "Вашите разговори имаат резервна копија",
  "chatBackup.noneYetTitle": "Резервната копија е вклучена",
  "chatBackup.noneYet": "Првата резервна копија сè уште не е завршена.",
  "chatBackup.lastBackup": "Последна резервна копија",
  "chatBackup.size": "Големина",
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Направена на овој уред",
  "chatBackup.madeOn": "Направена на {device}",
  "chatBackup.otherDevice": "{device} ги прави вашите резервни копии. Направете резервна копија сега за тие да се прават на овој уред.",
  "chatBackup.deviceGone": "Уредот што ги правеше вашите резервни копии е одјавен. Направете резервна копија сега за да продолжите од овој уред.",
  "chatBackup.olderOnServer": "Серверот на Parley прикажува постара резервна копија од последната што ја направи овој уред, па сега е време за нова.",
  "chatBackup.backUpNow": "Направи копија сега",
  "chatBackup.preparing": "Се шифрираат вашите пораки…",
  "chatBackup.backingUp": "Се прави копија… {percent}",
  "chatBackup.sent": "{size} испратени, шифрирани од крај до крај",
  "chatBackup.finishing": "Се завршува…",
  "chatBackup.doneToast": "Резервната копија на вашите разговори е готова.",
  "chatBackup.settings": "Резервна копија",
  "chatBackup.frequency": "Автоматска резервна копија",
  "chatBackup.daily": "Секој ден",
  "chatBackup.dailySub": "Еднаш дневно, додека Parley е отворен",
  "chatBackup.weekly": "Секоја недела",
  "chatBackup.weeklySub": "Еднаш неделно, додека Parley е отворен",
  "chatBackup.monthly": "Секој месец",
  "chatBackup.monthlySub": "Еднаш месечно, додека Parley е отворен",
  "chatBackup.off": "Исклучено",
  "chatBackup.offSub": "Само кога ќе допрете „Направи копија сега“",
  "chatBackup.videos": "Вклучи видеа",
  "chatBackup.videosOn": "Видеата се пуштаат на нов телефон",
  "chatBackup.videosOff": "Видеата остануваат заклучени на нов телефон",
  "chatBackup.wifi": "Резервна копија само преку Wi-Fi",
  "chatBackup.wifiOn": "Автоматските копии чекаат Wi-Fi",
  "chatBackup.wifiOff": "Автоматските копии користат и мобилни податоци",
  "chatBackup.settingsNote": "Резервната копија го содржи текстот на вашите пораки и клучевите до вашите фотографии, видеа и документи. Самите датотеки остануваат на серверот на Parley, шифрирани, па резервната копија останува мала.",
  "chatBackup.protection": "Шифрирање од крај до крај",
  "chatBackup.byKey": "Заштитено со клуч за обнова",
  "chatBackup.byKeySub": "Се отвора со вашиот 64-цифрен клуч",
  "chatBackup.byPasskey": "Заштитено со пасклуч",
  "chatBackup.byPasskeySub": "Се отвора со вашиот отпечаток, лице или заклучување на екранот",
  "chatBackup.protectionNote": "Parley не може да ја отвори вашата резервна копија или да го ресетира нејзиниот клуч. Без вашиот клуч или пасклуч резервната копија не може да се врати.",
  "chatBackup.changeTitle": "Промени ја заштитата",
  "chatBackup.changeKey": "Промени го клучот за обнова",
  "chatBackup.changeKeySub": "Добијте нов клуч. Стариот престанува да работи.",
  "chatBackup.usePasskey": "Користи пасклуч наместо тоа",
  "chatBackup.usePasskeySub": "Отклучувајте ја со отпечаток, лице или заклучување на екранот",
  "chatBackup.useKey": "Користи клуч за обнова наместо тоа",
  "chatBackup.useKeySub": "64-цифрен клуч што работи на секој телефон",
  "chatBackup.changeNote": "Вашата резервна копија веднаш повторно се шифрира. Старата заштита престанува да работи штом тоа ќе заврши.",
  "chatBackup.restoreRow": "Врати од резервна копија",
  "chatBackup.restoreRowSub": "Вратете пораки од вашата резервна копија на овој уред",
  "chatBackup.fileGroup": "Датотека со резервна копија",
  "chatBackup.fileRow": "Датотека со резервна копија",
  "chatBackup.turnOff": "Исклучи резервна копија",
  "chatBackup.turnOffSub": "Ја брише вашата резервна копија од серверот на Parley",
  "chatBackup.turnOffTitle": "Да ја исклучите ли резервната копија на разговорите?",
  "chatBackup.turnOffBody": "Вашата резервна копија сега се брише од серверот на Parley. Пораките на вашите уреди остануваат.",
  "chatBackup.turnOffAction": "Исклучи",
  "chatBackup.turnedOff": "Резервната копија на разговорите е исклучена. Вашата резервна копија беше избришана.",
  "chatBackup.protectTitle": "Заштитете ја вашата резервна копија",
  "chatBackup.protectBody": "Изберете што ја отвора вашата резервна копија. Parley не може да ја отвори и не може да ја ресетира наместо вас.",
  "chatBackup.passkeyOption": "Пасклуч",
  "chatBackup.passkeyOptionSub": "Вашиот отпечаток, лице или заклучување на екранот. Најдобро кога вашите пасклучеви се префрлаат со вас на нов телефон.",
  "chatBackup.passkeyNo": "Овој прелистувач не може да заклучи резервна копија со пасклуч.",
  "chatBackup.keyOption": "64-цифрен клуч за обнова",
  "chatBackup.keyOptionSub": "Запишете го или чувајте го во менаџер за лозинки. Работи на секој телефон.",
  "chatBackup.recommended": "Препорачано",
  "chatBackup.continue": "Продолжи",
  "chatBackup.keyTitle": "Вашиот клуч за обнова",
  "chatBackup.keyBody": "Запишете го или зачувајте го на безбедно место, подалеку од овој телефон. Ќе ви треба за да ги вратите вашите разговори, а Parley не може повторно да го прикаже.",
  "chatBackup.keyAria": "Клуч за обнова, 16 групи од по 4 цифри",
  "chatBackup.copy": "Копирај",
  "chatBackup.copied": "Клучот е копиран. Залепете го на безбедно место.",
  "chatBackup.download": "Зачувај како датотека",
  "chatBackup.saved": "Зачувано е",
  "chatBackup.group": "Група {n}",
  "chatBackup.groupDigits": "Група {n}: {digits}",
  "chatBackup.confirmTitle": "Потврдете го вашиот клуч",
  "chatBackup.confirmBody": "Внесете ги групите {a} и {b} од вашиот клуч за обнова за да бидете сигурни дека го имате.",
  "chatBackup.confirmWrong": "Тоа не се совпаѓа со вашиот клуч. Проверете ги тие две групи и обидете се повторно.",
  "chatBackup.showAgain": "Прикажи го клучот",
  "chatBackup.confirm": "Вклучи резервна копија",
  "chatBackup.confirmChange": "Користи го новиот клуч",
  "chatBackup.passkeyWaiting": "Користете го пасклучот за да ја заклучите резервната копија…",
  "chatBackup.passkeyName": "Резервна копија на разговорите",
  "chatBackup.keyFileTitle": "Резервна копија на разговорите на Parley: клуч за обнова за @{handle}",
  "chatBackup.keyFileNote": "Чувајте го ова на безбедно место, подалеку од телефонот. Ја отвора вашата резервна копија на разговорите, а Parley не може да го ресетира.",
  "chatBackup.restoreTitle": "Вратете ги вашите разговори",
  "chatBackup.restoreFrom": "Резервна копија од {when}",
  "chatBackup.restoreSize": "{size}, направена на {device}",
  "chatBackup.restoreBody": "Внесете го клучот за обнова што го зачувавте кога ја вклучивте резервната копија.",
  "chatBackup.restorePasskeyBody": "Оваа резервна копија е заклучена со пасклуч. Користете го за да ги вратите вашите разговори.",
  "chatBackup.keyLabel": "Клуч за обнова",
  "chatBackup.keyPlaceholder": "64 цифри",
  "chatBackup.keyCount": "{count} од 64 цифри",
  "chatBackup.restore": "Врати",
  "chatBackup.restorePasskey": "Врати со пасклуч",
  "chatBackup.notNow": "Не сега",
  "chatBackup.checking": "Се проверува клучот…",
  "chatBackup.downloading": "{got} од {total}",
  "chatBackup.restoring": "Се враќа… {percent}",
  "chatBackup.restoredTitle": "Разговорите се вратени",
  "chatBackup.restored_one": "{count} порака се врати од вашата резервна копија.",
  "chatBackup.restored_other": "{count} пораки се вратија од вашата резервна копија.",
  "chatBackup.restoredNone": "Сè од вашата резервна копија веќе беше на овој уред.",
  "chatBackup.restoredNote": "Порака што пристигнала по {when} прикажува „Се чека оваа порака“ додека не допрете „Побарај повторно“, за телефонот на испраќачот повторно да ја испрати.",
  "chatBackup.close": "Готово",
  "chatBackup.unlockTitle": "Резервна копија од овој уред",
  "chatBackup.unlockBody": "Внесете го клучот за обнова еднаш за овој уред да може да ги прави вашите резервни копии.",
  "chatBackup.unlockPasskeyBody": "Користете го пасклучот еднаш за овој уред да може да ги прави вашите резервни копии.",
  "chatBackup.unlock": "Продолжи",
  "chatBackup.unlockPasskey": "Користи пасклуч",
  "chatBackup.offerOther": "Можете да го одобрите овој уред и од телефон или компјутер на кој сте најавени.",
  "back": "Назад до поставките",
  "title": "Поставки",
  "section.account": "Сметка",
  "section.privacy": "Приватност",
  "section.devices": "Поврзани уреди",
  "section.chats": "Разговори",
  "section.notifications": "Известувања",
  "section.appearance": "Appearance preferences",
  "section.accessibility": "Пристапност",
  "section.storage": "Вашите податоци",
  "section.help": "Помош и за апликацијата",
  "section.notFound": "Не е пронајдено",
  "section.missing": "Таа страница со поставки не постои.",
  "appearance.theme": "Тема",
  "appearance.themeLight": "Светла",
  "appearance.themeDark": "Темна",
  "appearance.languageHint": "Менито и ознаките се менуваат веднаш. Пораките остануваат на јазикот на којшто се напишани.",
  "home.aboutEmpty": "Додајте ред за „За мене“",
  "home.accountSub": "Фотографија, име, корисничко име, телефон, лозинка, вашите податоци",
  "home.privacySub": "Последно виден, фотографија, за мене, групи, статус, потврди за прочитано, блокирани луѓе",
  "home.devicesSub": "Каде сте најавени, поврзете нов уред",
  "home.chatsSub": "Нови разговори, архива, медиуми, заклучени разговори",
  "home.notificationsSub": "Пораки, групи, повици, тон на пораки",
  "home.accessibilitySub": "Движење, големина на текст, контраст",
  "home.helpSub": "Прашања, кратенки на тастатурата, што Parley сè уште не може да прави",
  "home.signOut": "Одјави се",
  "home.signingOut": "Се одјавувате…",
  "home.signOutTitle": "Да се одјавите од Parley?",
  "home.signOutBody": "Овој прелистувач ќе ги заборави вашите разговори и клучеви. Можете повторно да се најавите во секое време.",
  "home.signOutAction": "Одјави се",
  "home.signedInAs": "Најавени како {handle}",
  "account.photoUpdated": "Профилната фотографија е ажурирана",
  "account.photoRemoved": "Профилната фотографија е отстранета",
  "account.name": "Име",
  "account.about": "За мене",
  "account.saveProfile": "Зачувај профил",
  "account.profileSaved": "Профилот е зачуван",
  "account.saving": "Се зачувува…",
  "profile.editName": "Уреди име",
  "profile.editAbout": "Уреди „За мене“",
  "profile.addAbout": "Додајте ред за себе",
  "profile.hint": "Допрете го вашето име, вашиот ред или вашиот банер за да го промените.",
  "profile.bannerUpdated": "Банерот е ажуриран",
  "profile.bannerRemoved": "Банерот е отстранет",
  "qr.open": "QR код",
  "qr.title": "QR код",
  "qr.mine": "Мој код",
  "qr.scan": "Скенирај код",
  "qr.contact": "Контакт на Parley",
  "qr.codeLabel": "QR код за испраќање порака на {name} на Parley",
  "qr.private": "Вашиот QR код е приватен. Секој со кого ќе го споделите може да го скенира за да ви пише, дури и ако само вашите контакти можат да ви пишуваат.",
  "qr.copyLink": "Копирај врска",
  "qr.copied": "Врската е копирана",
  "qr.shareText": "Испратете порака на {name} на Parley",
  "qr.reset": "Ресетирај QR код",
  "qr.resetTitle": "Да се ресетира вашиот QR код?",
  "qr.resetBody": "Вашиот тековен QR код и врска ќе престанат да работат. Секој што ги има ќе треба да го добие вашиот нов код.",
  "qr.resetAction": "Ресетирај",
  "qr.resetDone": "QR кодот е ресетиран",
  "qr.pointCamera": "Насочете ја камерата кон QR код на Parley",
  "qr.scanHint": "Скенирајте нечиј QR код на Parley за да видите кој е и да му испратите порака.",
  "qr.fromPhoto": "Скенирај од фотографија",
  "qr.scanAgain": "Скенирај повторно",
  "qr.reading": "Се чита фотографијата…",
  "bump.open": "Удри за споделување",
  "bump.title": "Удри за споделување",
  "bump.listenTitle": "Допрете ги телефоните еден со друг",
  "bump.timeout": "Ниеден телефон не се приближи доволно",
  "bump.again": "Обиди се повторно",
  "bump.noSound": "Овој прелистувач не може да споделува со звук",
  "bump.micOff": "Дозволете го микрофонот за Parley за да работи ударањето",
  "bump.save": "Зачувај контакт",
  "bump.notNow": "Не сега",
  "bump.saved": "Зачувано во вашите контакти",
  "username.title": "Корисничко име",
  "username.changed": "Вашето корисничко име сега е {handle}",
  "username.wait": "Неодамна го променивте корисничкото име. Можете повторно да го промените на {date}.",
  "username.invalid": "Користете 3 до 24 мали букви, бројки, точки или долни црти.",
  "username.rules": "3 до 24 мали букви, бројки, точки или долни црти. Можете да го менувате еднаш на секои 14 дена.",
  "username.change": "Промени корисничко име",
  "phone.title": "Телефонски број",
  "phone.placeholder": "По избор, на пр. +61 400 000 000",
  "phone.hint": "Луѓето може да ве најдат по број кога пребаруваат на Parley. Вашиот број никогаш не се прикажува на никого во резултатите од пребарувањето.",
  "phone.save": "Зачувај број",
  "phone.saved": "Телефонскиот број е зачуван",
  "phone.removed": "Телефонскиот број е отстранет",
  "password.title": "Лозинка",
  "password.mismatch": "Новите лозинки не се совпаѓаат.",
  "password.changed": "Лозинката е променета. Другите уреди се одјавени.",
  "password.current": "Тековна лозинка",
  "password.newPlaceholder": "Нова лозинка ({min} или повеќе знаци)",
  "password.new": "Нова лозинка",
  "password.againPlaceholder": "Внесете ја новата лозинка повторно",
  "password.confirm": "Потврди нова лозинка",
  "password.changing": "Се менува…",
  "password.change": "Промени лозинка",
  "twoStep.title": "Двостепена потврда",
  "passkeys.title": "Пасклучеви",
  "passkeys.intro": "Најавете се со вашиот отпечаток, лице или заклучување на екранот наместо со лозинка.",
  "passkeys.none": "Сè уште нема пасклучеви.",
  "passkeys.addedOn": "Додаден {date}",
  "passkeys.lastUsed": "Последно користен {date}",
  "passkeys.neverUsed": "Сè уште не е користен",
  "passkeys.namePlaceholder": "Именувајте го овој пасклуч",
  "passkeys.add": "Додај пасклуч",
  "passkeys.remove": "Отстрани",
  "passkeys.removeTitle": "Да се отстрани овој пасклуч?",
  "passkeys.removeText": "Повеќе нема да можете да се најавите со него.",
  "passkeys.removed": "Пасклучот е отстранет",
  "passkeys.added": "Пасклучот е додаден",
  "passkeys.unsupported": "Овој прелистувач не може да користи пасклучеви.",
  "passkeys.defaultName": "Пасклуч",
  "twoStep.turnedOn": "Двостепената потврда е вклучена",
  "twoStep.turnedOff": "Двостепената потврда е исклучена",
  "twoStep.checking": "Се проверува…",
  "twoStep.onText": "Вклучено. Најавата бара код од вашата апликација за автентикација.",
  "twoStep.yourPassword": "Вашата лозинка",
  "twoStep.passwordLabel": "Лозинка за исклучување на двостепена потврда",
  "twoStep.turnOff": "Исклучи",
  "twoStep.turnOffButton": "Исклучи двостепена потврда",
  "twoStep.setupText": "Додајте го овој клуч во апликација за автентикација, па внесете го шестцифрениот код што го прикажува.",
  "twoStep.copyKey": "Копирај клуч за поставување",
  "twoStep.keyCopied": "Клучот за поставување е копиран",
  "twoStep.codePlaceholder": "Шестцифрен код",
  "twoStep.codeLabel": "Код од вашата апликација",
  "twoStep.turnOn": "Вклучи",
  "twoStep.offText": "Исклучено. Додајте втор чекор за да се најавувате од нов уред.",
  "twoStep.setUp": "Постави",
  "recovery.title": "Код за обнова",
  "recovery.created": "Создаден е нов код за обнова. Стариот повеќе не работи.",
  "recovery.text": "Користете го овој код со вашето корисничко име за да ресетирате заборавена лозинка. Создавањето нов код го прави стариот да престане да работи.",
  "recovery.passwordLabel": "Лозинка за создавање нов код за обнова",
  "recovery.createCode": "Создај нов код",
  "recovery.createNew": "Создај нов код за обнова",
  "recovery.sheetTitle": "Вашиот нов код за обнова",
  "recovery.sheetText": "Запишете го и чувајте го на безбедно место. Нема повторно да се прикаже.",
  "recovery.saved": "Го зачував",
  "data.download": "Преземи ги моите податоци",
  "data.downloadSub": "ZIP со вашите разговори, повици, новости, поставки и медиуми",
  "deleteAccount.row": "Избриши сметка",
  "deleteAccount.rowSub": "Го отстранува вашиот профил, разговорите што ги започнавте и вашите податоци",
  "deleteAccount.title": "Да ја избришете вашата сметка?",
  "deleteAccount.body": "Ова не може да се врати. Ја напуштате секоја група, вашите пораки се отстрануваат од разговорите, а вашите контакти гледаат „Избришана сметка“ на вашето место.",
  "deleteAccount.name": "Избришана сметка",
  "deleteAccount.passwordLabel": "Лозинка за бришење на сметката",
  "deleteAccount.keep": "Задржи сметка",
  "deleteAccount.deleting": "Се брише…",
  "visibility.everyone": "Секој",
  "visibility.contacts": "Моите контакти",
  "visibility.nobody": "Никој",
  "privacy.lastSeen": "Последно на линија",
  "privacy.lastSeenQuestion": "Кој може да види кога последен пат сте биле на линија",
  "privacy.lastSeenNote": "Ако изберете „Никој“, и вие нема да гледате кога други биле последен пат на линија.",
  "privacy.photo": "Профилна фотографија",
  "privacy.photoQuestion": "Кој може да ја види вашата профилна фотографија",
  "privacy.about": "За мене",
  "privacy.aboutQuestion": "Кој може да го види вашиот ред „За мене“",
  "privacy.groups": "Групи",
  "privacy.groupsQuestion": "Кој може да ве додаде во групи",
  "privacy.groupsNote": "Тој што не може да ве додаде може наместо тоа да ви испрати врска за придружување.",
  "privacy.calls": "Повици",
  "privacy.callFiltering": "Повици од непознати луѓе",
  "privacy.callFilteringNote": "Повиците од вашите контакти секогаш ѕвонат.",
  "privacy.filterNever": "Ѕвони како обично",
  "privacy.filterNeverSub": "Ѕвонат повиците од сите што можат да ве повикаат.",
  "privacy.filterAsk": "Прашај зошто се јавуваат",
  "privacy.filterAskSub": "Тие кажуваат кои се и зошто се јавуваат пред да заѕвони.",
  "privacy.silenceCalls": "Утишај непознати повикувачи",
  "privacy.silenceCallsSub": "Не ѕвонат и се прикажуваат како пропуштени повици.",
  "privacy.protectIp": "Заштити ја IP-адресата во повиците",
  "privacy.protectIpSub": "Повиците минуваат преку релето на Parley, па вашата IP-адреса останува скриена.",
  "privacy.cameraEffects": "Дозволи ефекти на камерата",
  "privacy.cameraEffectsSub": "Филтри и позадини во видео повиците.",
  "privacy.messages": "Пораки",
  "privacy.readReceipts": "Потврди за прочитано",
  "privacy.readReceiptsSub": "Сини ознаки кога ќе прочитате порака",
  "privacy.typing": "Индикатор за пишување",
  "privacy.typingSub": "Дозволете луѓето да гледаат кога пишувате",
  "privacy.blocked": "Блокирани ({count})",
  "privacy.noneBlocked": "Никој не е блокиран",
  "privacy.unknownPerson": "Непознато лице",
  "privacy.unblocked": "Одблокирано",
  "devices.title": "Користете Parley на друг прелистувач",
  "devices.text": "Прикажете код овде, скенирајте го или внесете го таму, па дозволете го. На новиот прелистувач не е потребна лозинка.",
  "devices.signedIn": "Најавени",
  "devices.thisDevice": "{device} · овој уред",
  "devices.activeNow": "Активен сега · од {since}",
  "devices.lastActive": "Последно активен {when} · од {since}",
  "devices.signOut": "Одјави {device}",
  "devices.signedOut": "Одјавено од тој уред",
  "devices.othersTitle": "Да се одјават другите уреди?",
  "devices.othersBody": "Насекаде освен на овој уред, ќе треба повторно да се најавите.",
  "devices.othersAction": "Одјави други",
  "devices.othersDone": "Другите уреди се одјавени",
  "devices.signOutAll": "Одјави се од сите други уреди",
  "devices.label": "{browser} на {os}",
  "devices.browser": "Прелистувач",
  "devices.unknownOs": "Непознат уред",
  "timer.off": "Исклучено",
  "timer.offSub": "Пораките остануваат додека некој не ги избрише",
  "timer.24h": "24 часа",
  "timer.24hSub": "Пораките исчезнуваат по еден ден",
  "timer.7d": "7 дена",
  "timer.7dSub": "Пораките исчезнуваат по една недела",
  "timer.90d": "90 дена",
  "timer.90dSub": "Пораките исчезнуваат по три месеци",
  "chats.display": "Приказ",
  "chats.enterSends": "Enter испраќа",
  "chats.enterSendsSub": "На компјутер: Enter испраќа, Shift+Enter додава ред",
  "chats.listOpensOn": "Листата на разговори се отвора на",
  "chats.newChats": "Нови разговори",
  "chats.timer": "Стандардни исчезнувачки пораки",
  "chats.timerOffSub": "Исклучено. Новите разговори ги задржуваат своите пораки",
  "chats.timerOn": "Новите разговори започнуваат со {length}",
  "chats.timerOff": "Новите разговори ги задржуваат своите пораки",
  "chats.timerNote": "Секој разговор може да го менува својот тајмер од екранот со информации.",
  "chats.archive": "Архива",
  "chats.keepArchived": "Задржувај разговори во архива",
  "chats.keepArchivedOn": "Новите пораки не ги отархивираат",
  "chats.keepArchivedOff": "Новите пораки ги враќаат",
  "chats.showUpdates": "Прикажи ажурирања",
  "chats.showUpdatesOn": "Ажурирањата се прикажуваат во вашата листа на разговори",
  "chats.showUpdatesOff": "Ажурирањата се скриени од вашата листа на разговори",
  "chats.links": "Врски",
  "chats.linkPreviews": "Прегледи на врски",
  "chats.linkPreviewsOn": "Картички за веб-врски во разговорите",
  "chats.linkPreviewsOff": "Без картички, и ништо не се презема за врските што ги испраќате",
  "chats.voiceTranscripts": "Транскрипти на гласовни пораки",
  "chats.voiceTranscriptsOn": "Гласовните пораки добиваат напишана верзија, испратена со нив.",
  "chats.voiceTranscriptsOff": "Гласовните пораки се испраќаат без напишана верзија.",
  "chats.voiceTranscriptsNote": "Chrome и Edge го испраќаат аудиото до својата услуга за препознавање говор. Другите прелистувачи не испраќаат текст.",
  "chats.linkPreviewsNote": "Серверот на Parley ја презема секоја врска еднаш за да ја направи нејзината картичка.",
  "chats.history": "Историја",
  "chats.clearAll": "Исчисти ги сите разговори",
  "chats.clearAllSub": "Ги празни сите разговори. Разговорите остануваат во вашата листа.",
  "chats.clearAllTitle": "Да се исчистат сите разговори?",
  "chats.clearAllBody": "Секоја порака се отстранува од вашите разговори. Групите и контактите остануваат.",
  "chats.clearAllAction": "Исчисти сè",
  "chats.cleared": "Сите разговори се исчистени",
  "locked.count_one": "{count} разговор, отворен со вашиот PIN",
  "locked.count_other": "{count} разговори, отворени со вашиот PIN",
  "locked.none": "Во моментов нема заклучени",
  "locked.start": "Заклучете разговор од екранот со информации за да почнете",
  "locked.show": "Прикажи во листата на разговори",
  "locked.showOn": "Ред на врвот на Разговори",
  "locked.showOff": "Отворајте ги само од овде",
  "locked.showLabel": "Прикажувај заклучени разговори во листата",
  "locked.changePin": "Промени PIN",
  "locked.changePinSub": "PIN-от што ги отвора сите заклучени разговори",
  "locked.turnOff": "Исклучи заклучување на разговори",
  "locked.turnOffSub": "Ги отклучува сите разговори и го заборава PIN-от",
  "locked.note": "Заклучувањето на разговори ги држи разговорите подалеку од поглед на вашите екрани, а нивните известувања не прикажуваат имиња или текст. Заклучените разговори се шифрирани од крај до крај како и секој друг разговор; PIN-от само ги крие на овој уред.",
  "locked.currentPin": "Внесете го тековниот PIN",
  "locked.currentPinHint": "Оној што го користите за да ги отворате заклучените разговори.",
  "locked.newPin": "Изберете нов PIN",
  "locked.newPinHint": "4 до 6 цифри.",
  "locked.newPinAgain": "Внесете го новиот PIN повторно",
  "locked.pinChanged": "PIN-от е променет",
  "locked.turnOffHint": "Секој заклучен разговор се враќа во Разговори, а PIN-от се заборава.",
  "locked.turnedOff": "Заклучувањето на разговори е исклучено. Заклучените разговори се вратени во Разговори.",
  "notify.desktopOn": "Известувањата на компјутер се вклучени",
  "notify.stayOff": "Известувањата остануваат исклучени",
  "notify.pushOn": "Известувањата се вклучени за овој прелистувач",
  "notify.pushOff": "Известувањата се исклучени за овој прелистувач",
  "notify.closedOn": "Вклучено за овој прелистувач, дури и кога Parley е затворен",
  "notify.closedOff": "Добивајте пораки и повици на овој прелистувач кога Parley е затворен",
  "notify.testAlert": "Испрати тест известување",
  "notify.testAlertSub": "Испраќа по едно на секој ваш уред",
  "notify.testAlertOff": "Прво вклучете ги известувањата погоре",
  "notify.testAlertSend": "Испрати",
  "notify.testSent": "Тест известувањето е испратено. Треба да пристигне за неколку секунди.",
  "notify.testNone": "Сè уште нема уред поставен за известувања.",
  "notify.testBody": "Известувањата работат на овој уред.",
  "notify.blocked": "Блокирано во поставките на сајтот во вашиот прелистувач",
  "notify.closedUnsupported": "Овој прелистувач не може да прикажува известувања кога Parley е затворен",
  "notify.messages": "Пораки",
  "notify.messagesSub": "Нови пораки во разговори меѓу двајца",
  "notify.groups": "Групи",
  "notify.groupsSub": "Нови пораки во групи и известувања",
  "notify.calls": "Повици",
  "notify.callsSub": "Дојдовни гласовни и видео повици",
  "clockOff": "Часовникот на вашиот уред е {minutes} минути погрешен, па времињата на пораките што ги испраќате може да бидат неточни. Вклучете автоматски датум и време во поставките на уредот.",
  "appLock.title": "Заклучување на апликацијата",
  "appLock.note": "Бара PIN за да се отвори Parley на овој уред. Ова не е заклучувањето на вашиот телефон. Се чува само на овој уред и го заклучува екранот; разговорите остануваат како што се.",
  "appLock.onSub": "Вклучено. Parley бара свој PIN откако ќе отсуствувате",
  "appLock.offSub": "Исклучено. Parley се отвора без PIN",
  "appLock.setTitle": "Вклучи заклучување на апликацијата",
  "appLock.turnOn": "Вклучи",
  "appLock.on": "Заклучувањето на апликацијата е вклучено",
  "appLock.off": "Заклучувањето на апликацијата е исклучено",
  "appLock.change": "Промени PIN",
  "appLock.changeSub": "Изберете нов PIN за заклучување на апликацијата",
  "appLock.changed": "PIN-от за заклучување на апликацијата е променет",
  "appLock.turnOff": "Исклучи заклучување на апликацијата",
  "appLock.offHint": "Внесете го PIN-от за заклучување на апликацијата за да го исклучите",
  "appLock.after": "Заклучи после",
  "appLock.now": "Веднаш",
  "appLock.oneMinute": "1 минута отсуство",
  "appLock.fiveMinutes": "5 минути отсуство",
  "appLock.newPin": "Нов PIN",
  "appLock.newPinHint": "4 до 6 цифри",
  "appLock.again": "Внесете повторно",
  "appLock.currentPin": "Тековен PIN",
  "appLock.currentPinHint": "PIN-от што го користите сега",
  "appLock.enter": "Внесете го вашиот PIN",
  "appLock.lockedHint": "4 до 6 цифри",
  "appLock.lockedTitle": "Parley е заклучен",
  "appLock.lockedSub": "Внесете го PIN-от за заклучување на апликацијата за да го отворите",
  "appLock.unlock": "Отклучи",
  "appLock.biometric": "Отклучете со отпечаток или лице",
  "appLock.useBiometric": "Користете отпечаток или лице",
  "appLock.biometricReason": "Отклучете го Parley",
  "import.media.clear": "Исчисти медиуми",
  "import.media.clearTitle": "Да се избрише медиумот од сите ваши уреди?",
  "import.media.clearText": "Фотографиите, видеата и датотеките во овој разговор ќе се отстранат од сите ваши уреди. Пораките остануваат.",
  "import.media.clearConfirm": "Исчисти медиуми",
  "import.media.cleared": "Медиумот е избришан",
  "chats.callLog": "Историја на повици",
  "chats.fullQuality": "Испраќај фотографии во полн квалитет",
  "chats.fullQualitySub": "Фотографиите ја задржуваат големината и деталите",
  "chats.callLogOff": "Историјата на повици се чува додека не се избрише",
  "chats.callLogOn": "Евиденциите за повици се бришат по {length}",
  "chats.callLogNote": "Постарите повици се бришат автоматски.",
  "notify.reactions": "Реакции",
  "notify.reactionsSub": "Кога некој ќе реагира на вашата порака",
  "notify.previews": "Прикажи преглед",
  "notify.previewsSub": "Прикажувај го текстот на новите пораки во известувањето",
  "notify.sounds": "Звуци",
  "notify.soundsSub": "Звук со секое известување",
  "notify.permGranted": "Вклучено додека Parley е отворен во друга картичка",
  "notify.permUnsupported": "Не е поддржано во овој прелистувач",
  "notify.permDefault": "Дозволете известувањата да се прикажуваат кога сте на друго место",
  "notify.desktop": "Известувања на компјутер",
  "notify.allow": "Дозволи",
  "notify.on": "Вклучено",
  "notify.off": "Исклучено",
  "notify.closed": "Известувања кога Parley е затворен",
  "notify.sendFor": "Испраќај ми известувања за",
  "notify.tone": "Тон на пораки",
  "notify.play": "Пушти {tone}",
  "notify.toneOn": "Се пушта кога ќе стигне порака додека Parley е отворен, освен ако тој разговор е на екранот или е исклучен.",
  "notify.toneOff": "Звуците се исклучени, затоа пораките пристигнуваат тивко. Вклучете ги Звуците погоре за да го слушнете овој тон.",
  "notify.footer": "Известувањата на компјутер се прикажуваат додека Parley е отворен во позадинска картичка. Известувањата кога Parley е затворен се поставуваат по прелистувач. На iPhone и iPad, прво додајте го Parley на почетниот екран, па вклучете ги таму.",
  "tone.glass": "Стакло",
  "tone.glassHint": "Два светли допири",
  "tone.pop": "Поп",
  "tone.popHint": "Брз растечки звук",
  "tone.chime": "Ѕвонче",
  "tone.chimeHint": "Три растечки тонови",
  "tone.drop": "Капка",
  "tone.dropHint": "Паѓачка капка вода",
  "tone.silent": "Тивко",
  "tone.silentHint": "Без звук",
  "storage.saved": "Зачувано за вашата сметка",
  "storage.chats": "Разговори",
  "storage.texts": "Текстуални пораки",
  "storage.media": "Фотографии, гласовни белешки и налепници",
  "storage.documents": "Документи",
  "storage.none": "Нема",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "Новости",
  "storage.statusesValue": "{mine} ваши · {others} од други",
  "storage.calls": "Записи во дневникот на повици",
  "storage.note": "Разговорите живеат на серверот на Parley, па секој уред на кој ќе се најавите ги прикажува.",
  "storage.sent": "Испратено",
  "storage.received": "Примено",
  "storage.mediaSent": "Испратени фотографии, видеа, гласовни пораки и датотеки",
  "storage.mediaReceived": "Примени фотографии, видеа, гласовни пораки и датотеки",
  "storage.lessData": "Користи помалку податоци за повици",
  "storage.lessDataOn": "Понизок квалитет, помалку податоци",
  "storage.lessDataOff": "Целосен квалитет",
  "storage.lessDataNote": "Го намалува квалитетот на повиците за да користат помалку мобилни податоци.",
  "storage.usage": "Користење на мрежата",
  "storage.usageNote": "Се брои од {date}. Повиците не се вклучени.",
  "storage.resetUsage": "Ресетирај статистика",
  "storage.power": "Штедење на енергија",
  "storage.powerOff": "Исклучено",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Автоматски",
  "storage.powerNote": "Запира најголем дел од движењето и сликите за Parley да троши помалку батерија.",
  "storage.powerAutoNote": "Се вклучува сам додека батеријата е под {percent} и не се полни.",
  "storage.powerAutoNow": "Вклучено сега: батеријата е на {percent}.",
  "storage.powerAutoUnknown": "Овој прелистувач не кажува колку е наполнета батеријата, па „Автоматски“ тука останува исклучено.",
  "a11y.motion": "Движење и контраст",
  "a11y.reduceMotion": "Намали го движењето",
  "a11y.reduceMotionSub": "Исклучи најголем дел од анимациите",
  "a11y.highContrast": "Висок контраст",
  "a11y.highContrastSub": "Посилни рабови и текст",
  "a11y.textSize": "Големина на текст",
  "a11y.sizeDefault": "Стандардна",
  "a11y.sizeLarger": "Поголема",
  "a11y.sizeLargest": "Најголема",
  "a11y.textNote": "Текстот расте низ целата апликација.",
  "help.setupSub": "Вашето име и фотографија, разговори за пренесување и известувања",
  "help.shortcutsSub": "Пребарување, нов разговор, архивирани, испраќање",
  "help.questions": "Чести прашања",
  "help.q1": "Како да најдам некого?",
  "help.a1": "Допрете го копчето за пишување во Разговори и пребарајте по име, корисничко име или телефонски број. Некој се прикажува само ако има сметка на Parley.",
  "help.q2": "Како да започнам група?",
  "help.a2": "Допрете го копчето за пишување, изберете Нова група, изберете луѓе, па дајте ѝ име.",
  "help.q3": "Што се заедниците?",
  "help.a3": "Заедницата содржи канал за известувања во кој објавуваат само нејзините администратори, и сите групи што ги започнуваат нејзините членови. Придружете се на една од Заедници.",
  "help.q4": "Како функционираат закажаните повици?",
  "help.a4": "Отворете Повици и допрете Закажи или допрете Закажи во информациите за некого. Изберете кого, ден и време. Parley ве потсетува пет минути порано, а повикот почнува од неговата картичка под Претстоечки.",
  "help.q5": "Како функционираат групните повици?",
  "help.a5": "Допрете го копчето за повик во група. Гласовен или видео повик ги повикува сите во неа што се слободни; гласовниот разговор не повикува никого, а другите се придружуваат кога сакаат. Секој во групата може да се придружи на повик во тек од банерот на врвот на разговорот. До 64 луѓе.",
  "help.q6": "Како да скријам разговор?",
  "help.a6": "Отворете го неговиот екран со информации и вклучете Заклучување на разговор. Се префрла во Заклучени разговори на врвот на Разговори, кои се отвораат со вашиот PIN.",
  "help.version": "Parley {version}", // en
  "home.pick": "Изберете одделение за да ги видите и промените неговите поставки.",
  "chats.theme": "Тема на разговорот",
  "wallpaper.plain": "Едноставна",
  "wallpaper.photo": "Ваша фотографија",
  "wallpaper.upload": "Прикачи фотографија",
  "wallpaper.change": "Промени фотографија",
  "wallpaper.uploading": "Се прикачува фотографијата…",
  "wallpaper.photoSet": "Фотографијата е поставена како тема на разговорот",
  "wallpaper.photoRemoved": "Фотографијата е отстранета",
  "wallpaper.remove": "Отстрани фотографија",
  "privacy.seen": "Што гледаат другите",
  "privacy.seenNote": "„Моите контакти“ се луѓе со кои сте разговарале или сте се јавувале.",
  "privacy.everyoneSub": "Секој на Parley",
  "privacy.contactsSub": "Луѓе со кои сте разговарале или сте повикувале",
  "privacy.hiddenSub": "Скриено од сите",
  "privacy.noAddSub": "Никој не може да ве додаде",
  "privacy.photoNote": "Луѓето што не можат да ја видат вашата фотографија ги гледаат вашите иницијали.",
  "privacy.blockedTitle": "Блокирани",
  "privacy.blockedNote": "Блокираните луѓе не можат да ви пишуваат, да ве повикуваат и да го гледаат вашиот профил.",
  "privacy.howToBlock": "За да блокирате некого, отворете ги информациите за неговиот разговор.",
  "privacy.unblock": "Одблокирај",
  "privacy.unblockName": "Одблокирај {name}",
  "notify.style": "Стил на известување",
  "home.invite": "Покани пријател",
  "home.inviteSub": "Испрати му на некого врската до Parley",
  "home.inviteText": "Придружи се на Parley со мене",
  "help.feedbackSub": "Кажи му на тимот што работи, а што не",
  "help.privacy": "Политика за приватност",
  "help.privacySub": "Како Parley ги користи вашите податоци",
  "section.manageStorage": "Управување со просторот",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "Кога е исклучено, фотографиите се намалуваат пред да се испратат.",
  "storage.device": "На овој уред",
  "storage.manage": "Управување со просторот",
  "storage.manageSub": "{size} медиуми на овој уред",
  "storage.manageSubNone": "Сè уште нема медиуми на овој уред",
  "storage.network": "Мрежа",
  "autoDownload.title": "Автоматско преземање медиуми",
  "autoDownload.mobile": "При мобилни податоци",
  "autoDownload.wifi": "Кога сте поврзани на Wi-Fi",
  "autoDownload.none": "Без медиуми",
  "autoDownload.all": "Сите медиуми",
  "autoDownload.photos": "Фотографии",
  "autoDownload.audio": "Аудио",
  "autoDownload.videos": "Видеа",
  "autoDownload.documents": "Документи",
  "autoDownload.audioSub": "Гласовни пораки и аудиодатотеки",
  "autoDownload.documentsSub": "Се чуваат на овој уред, па се отвораат веднаш",
  "autoDownload.note": "Вашите сопствени медиуми секогаш се прикажуваат. Компјутерите секогаш се сметаат за Wi-Fi.",
  "autoDownload.sheetNote": "Штиклираното се презема само во оваа мрежа. Сè друго чека допир.",
  "quality.title": "Квалитет на качување медиуми",
  "quality.row": "Фотографии и видеа",
  "quality.standard": "Стандарден квалитет",
  "quality.standardSub": "Помали и побрзи за испраќање, најдобро за мобилни податоци",
  "quality.hd": "HD квалитет",
  "quality.hdSub": "Поостро и околу четири пати поголемо",
  "quality.note": "Секоја фотографија и видео сè уште може да оди на другиот начин: допрете HD пред да ја испратите.",
  "manage.onDevice": "Медиуми на овој уред",
  "manage.legendMedia": "Медиуми",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Простор што овој прелистувач му го дава на Parley: {media} медиуми, {other} други податоци, {free} слободно",
  "manage.honest": "Бришењето тука ослободува простор само на овој уред. Датотеките се преземаат повторно кога ќе ги отворите.",
  "manage.review": "Прегледај и избриши ставки",
  "manage.large": "Поголеми од 5 MB",
  "manage.chats": "Разговори",
  "manage.statuses": "Новости",
  "manage.other": "Other media",
  "manage.otherSub": "Од разговори што овој прелистувач не ги отворил неодамна",
  "manage.count_one": "{count} датотека · {size}",
  "manage.count_other": "{count} датотеки · {size}",
  "manage.files_one": "{count} датотека",
  "manage.files_other": "{count} датотеки",
  "manage.emptyTitle": "Тука сè уште ништо не е зачувано",
  "manage.emptyText": "Медиумите што ги отворате се чуваат на овој уред и никогаш не се преземаат двапати.",
  "manage.sort": "Подреди",
  "manage.largest": "Најголеми",
  "manage.newest": "Најнови",
  "manage.selectAll": "Избери ги сите",
  "manage.selectNone": "Не избирај ништо",
  "manage.selected_one": "{count} избрана · {size}",
  "manage.selected_other": "{count} избрани · {size}",
  "manage.delete": "Избриши од овој уред",
  "manage.deleteTitle_one": "Да се избрише ли {count} датотека од овој уред?",
  "manage.deleteTitle_other": "Да се избришат ли {count} датотеки од овој уред?",
  "manage.deleteBody": "Остануваат во разговорот. Повторно се преземаат од серверот на Parley кога ќе ги отворите.",
  "manage.freeUp": "Ослободи простор",
  "manage.freeUpTitle": "Да ослободите ли {size}?",
  "manage.freeUpBody": "Пораките остануваат. Фотографиите, видеата, гласовните пораки и документите од овој разговор го напуштаат овој уред и повторно се преземаат кога ќе ги отворите.",
  "manage.freed": "Ослободено {size}",
  "manage.pick": "Избери {name}",
  "manage.chatEmpty": "Ништо од овој разговор не е на овој уред",
  "manage.back": "Назад до Управување со просторот",
  "manage.file": "Датотека",
  "section.payments": "Плаќања",
  "home.paymentsSub": "Вашиот UPI ID за барања за плаќање",
  "payments.yourId": "Вашиот UPI ID",
  "payments.idLabel": "UPI ID", // en
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "Внесете UPI ID како name@bank.",
  "payments.nameLabel": "Име што им се прикажува на платците",
  "payments.sealedNote": "Шифрирано за вашите уреди. Другите го гледаат само на картичките за плаќање што им ги испраќате.",
  "payments.saved": "UPI ID е зачуван",
  "payments.cantSave": "Овој уред сè уште не може да го зачува. Отворете го Parley на друг ваш уред, па обидете се повторно.",
  "payments.emptyTitle": "Додајте го вашиот UPI ID",
  "payments.emptyBody": "За да можат луѓето да ви плаќаат од барање за плаќање, во својата UPI апликација. Шифрирано е за вашите уреди; другите го гледаат само на картичките што им ги испраќате.",
  "payments.add": "Додај UPI ID",
  "payments.change": "Промени UPI ID",
  "payments.shownAs": "Се прикажува како {name}",
  "payments.idNote": "Барањата за плаќање што ги испраќате го носат овој UPI ID, шифриран во картичката.",
  "payments.showQr": "Прикажи го мојот UPI QR",
  "payments.showQrSub": "Код што секој може да го скенира за да ви плати",
  "payments.qrLabel": "UPI QR код за плаќање на {name}",
  "payments.qrScan": "Скенирајте со која било UPI апликација за да платите",
  "payments.remove": "Отстрани UPI ID",
  "payments.removeTitle": "Да го отстраните ли вашиот UPI ID?",
  "payments.removeBody": "Се отстранува од сите ваши уреди. Картичките што веќе сте ги испратиле го задржуваат UPI ID што го носат.",
  "payments.lockedTitle": "Зачувано на вашите други уреди",
  "payments.lockedSub": "Шифрирано за да го читаат само вашите уреди",
  "payments.lockedNote": "Се прикажува тука штом некој од вашите други уреди со отворен Parley му го испрати клучот на овој.",
  "payments.lockedForm": "Вашиот зачуван UPI ID е шифриран за вашите други уреди и сè уште не може да се прочита тука. Отворете го Parley на некој од нив или внесете го тука.",
  "payments.howTitle": "Како функционираат плаќањата",
  "payments.how1": "„Прикачи → Плаќање“ во разговор бара од некого да ви плати, дели сметка во група или плаќа на некого. „Плати со UPI“ ја отвора UPI апликацијата на платецот со пополнет износ; на компјутер прикажува UPI QR код за скенирање.",
  "payments.how2": "Parley не преместува пари и не гледа плаќања. „Платено“ и „Примено“ е она што луѓето го допираат на картичката, затоа проверете ја вашата UPI апликација или банка за да бидете сигурни.",
  "payments.how3": "Картичките се шифрирани од крај до крај: серверот никогаш не го гледа износот, белешката или UPI ID на некого.",
  "import.auto": "Секој разговор во датотеката се увезува одеднаш. Parley го наоѓа вашето име во секој од нив.",
  "import.source.whatsapp": "Изберете го извезениот .zip или .txt",
  "import.source.telegram": "Изберете го извезениот result.json",
  "chatBackup.downloaded": "Преземено",
  "chats.callLogKeep": "Чувај додека не се избрише",
  "chats.callLogKeepSub": "Повиците остануваат додека не ги избришете.",
  "chats.callLogDay": "1 ден",
  "chats.callLogDaySub": "Повиците се бришат по еден ден.",
  "chats.callLogWeek": "1 недела",
  "chats.callLogWeekSub": "Повиците се бришат по една недела.",
  "chats.callLogQuarter": "3 месеци",
  "chats.callLogQuarterSub": "Повиците се бришат по три месеци.",
  "data.downloadAction": "Преземи",
  "data.started": "Преземањето започна",
  "data.preparing": "Се подготвува вашето преземање",
  "notify.status": "Новости",
  "notify.statusSub": "Известувања кога некој ве спомнува во новост",
  "notify.outgoingSound": "Звук за испратени пораки",
  "notify.outgoingSoundSub": "Го пушта тонот на разговорот кога ќе испратите порака",
  "security.title": "Безбедност",
  "security.notify": "Безбедносни известувања",
  "appearance.themeAuto": "Автоматски",
  "appearance.themeNote": "„Автоматски“ ја следи светлата или темната поставка на вашиот телефон.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "Добивајте известување на вашите други уреди кога вашата сметка ќе се најави од ново место.",
  "security.alertTitle": "Нова најава во вашата сметка",
  "security.alertBody": "{device}. Ако не сте вие, одјавете го во Поставки → Поврзани уреди.",
  "strict.group": "Строг режим",
  "strict.title": "Строг режим",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "За секој што може да биде мета: новинари, активисти, јавни личности или некој што е вознемируван.",
  "strict.onNote": "Поставките што ги променил се задржуваат додека е вклучен. Исклучувањето ги враќа како што биле.",
  "strict.held": "Строгиот режим го поставува ова. Исклучете го за да го промените.",
  "strict.heldShort": "Исклучено додека строгиот режим е вклучен",
  "strict.askTitle": "Да го вклучите ли строгиот режим?",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "Безбедносните известувања остануваат вклучени",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "Вклучи",
  "strict.turnedOn": "Строгиот режим е вклучен",
  "strict.turnedOff": "Строгиот режим е исклучен. Вашите поставки се вратени како што беа.",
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
