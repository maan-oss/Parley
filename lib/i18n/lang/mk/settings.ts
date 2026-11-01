import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const mk: Translation<typeof en> = {
  "appLock.biometric": "Отклучете со отпечаток или лице",
  "appLock.useBiometric": "Користете отпечаток или лице",
  "appLock.biometricReason": "Отклучете го Parley",
  "import.media.clear": "Исчисти медиуми",
  "import.media.clearTitle": "Да се избрише медиумот од сите ваши уреди?",
  "import.media.clearText": "Фотографиите, видеата и датотеките во овој разговор ќе се отстранат од сите ваши уреди. Пораките остануваат.",
  "import.media.clearConfirm": "Исчисти медиуми",
  "import.media.cleared": "Медиумот е избришан",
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
  "chats.showUpdates": "Прикажи ажурирања",
  "chats.showUpdatesOn": "Ажурирањата се прикажуваат во вашата листа на разговори",
  "chats.showUpdatesOff": "Ажурирањата се скриени од вашата листа на разговори",
  "notify.testAlert": "Испрати тест известување",
  "notify.testAlertSub": "Испраќа по едно на секој ваш уред",
  "notify.testAlertOff": "Прво вклучете ги известувањата погоре",
  "notify.testAlertSend": "Испрати",
  "notify.testSent": "Тест известувањето е испратено. Треба да пристигне за неколку секунди.",
  "notify.testNone": "Сè уште нема уред поставен за известувања.",
  "notify.testBody": "Известувањата работат на овој уред.",
  "privacy.messagesQuestion": "Кој може да ви пишува",
  "privacy.messagesNote": "Someone who can’t message you is told when they try to start a chat.", // en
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
  back: "Назад до поставките",
  title: "Поставки",
  "section.account": "Сметка",
  "section.privacy": "Приватност",
  "section.devices": "Поврзани уреди",
  "section.chats": "Разговори",
  "section.notifications": "Известувања",
  "section.appearance": "Appearance preferences", // en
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
  "twoStep.setupText": "Add this key to an authenticator app, then enter the six-digit code it shows.", // en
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
  "privacy.lastSeenNote": "Choosing Nobody also hides other people’s last-seen times from you.", // en
  "privacy.photo": "Профилна фотографија",
  "privacy.photoQuestion": "Кој може да ја види вашата профилна фотографија",
  "privacy.about": "За мене",
  "privacy.aboutQuestion": "Кој може да го види вашиот ред „За мене“",
  "privacy.groups": "Групи",
  "privacy.groupsQuestion": "Кој може да ве додаде во групи",
  "privacy.groupsNote": "Anyone who can’t add you can send you a link to join instead.", // en
  "privacy.calls": "Повици",
  "privacy.silenceCalls": "Утишај непознати повикувачи",
  "privacy.silenceCallsSub": "They don’t ring and show as missed calls.", // en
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
  "chats.timerNote": "Each chat can change its own timer from its info screen.", // en
  "chats.archive": "Архива",
  "chats.keepArchived": "Задржувај разговори во архива",
  "chats.keepArchivedOn": "Новите пораки не ги отархивираат",
  "chats.keepArchivedOff": "Новите пораки ги враќаат",
  "chats.links": "Врски",
  "chats.linkPreviews": "Прегледи на врски",
  "chats.linkPreviewsOn": "Картички за веб-врски во разговорите",
  "chats.linkPreviewsOff": "Без картички, и ништо не се презема за врските што ги испраќате",
  "chats.voiceTranscripts": "Транскрипти на гласовни пораки",
  "chats.voiceTranscriptsOn": "Гласовните пораки добиваат напишана верзија, испратена со нив.",
  "chats.voiceTranscriptsOff": "Гласовните пораки се испраќаат без напишана верзија.",
  "chats.voiceTranscriptsNote": "Chrome and Edge send the audio to their speech service. Other browsers send no text.", // en
  "chats.linkPreviewsNote": "Parley’s server fetches each link once to make its card.", // en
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
  "notify.blocked": "Блокирано во поставките на сајтот во вашиот прелистувач",
  "notify.closedUnsupported": "Овој прелистувач не може да прикажува известувања кога Parley е затворен",
  "notify.messages": "Пораки",
  "notify.messagesSub": "Нови пораки во разговори меѓу двајца",
  "notify.groups": "Групи",
  "notify.groupsSub": "Нови пораки во групи и известувања",
  "notify.calls": "Повици",
  "notify.callsSub": "Дојдовни гласовни и видео повици",
  "notify.previews": "Прикажи преглед",
  "notify.previewsSub": "Show the text of new messages in the alert", // en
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
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Зачувано за вашата сметка",
  "storage.chats": "Разговори",
  "storage.texts": "Текстуални пораки",
  "storage.media": "Фотографии, гласовни белешки и налепници",
  "storage.documents": "Документи",
  "storage.none": "Нема",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Новости",
  "storage.statusesValue": "{mine} ваши · {others} од други",
  "storage.calls": "Записи во дневникот на повици",
  "storage.note": "Chats live on Parley’s server, so every device you sign in to shows them.", // en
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
  "help.shortcutsSub": "Пребарување, нов разговор, архивирани, испраќање",
  "help.questions": "Чести прашања",
  "help.q1": "Како да најдам некого?",
  "help.a1": "Допрете го копчето за пишување во Разговори и пребарајте по име, корисничко име или телефонски број. Некој се прикажува само ако има сметка на Parley.",
  "help.q2": "Како да започнам група?",
  "help.a2": "Допрете го копчето за пишување, изберете Нова група, изберете луѓе, па дајте ѝ име.",
  "help.q3": "Што се заедниците?",
  "help.a3": "Заедницата содржи канал за известувања во кој објавуваат само нејзините администратори, и сите групи што ги започнуваат нејзините членови. Придружете се на една од Заедници.",
  "help.q4": "Како функционираат закажаните повици?",
  "help.q5": "Како функционираат групните повици?",
  "help.q6": "Како да скријам разговор?",
  "help.a6": "Отворете го неговиот екран со информации и вклучете Заклучување на разговор. Се префрла во Заклучени разговори на врвот на Разговори, кои се отвораат со вашиот PIN.",
  "help.version": "Parley {version}",
  "home.pick": "Изберете одделение за да ги видите и промените неговите поставки.",
  // Settings → Chats and the chat-theme sheet (pickers.tsx): the theme row, and a photo of your own as a theme.
  "chats.theme": "Тема на разговорот",
  "wallpaper.plain": "Едноставна",
  "wallpaper.photo": "Ваша фотографија",
  "wallpaper.upload": "Прикачи фотографија",
  "wallpaper.change": "Промени фотографија",
  "wallpaper.uploading": "Се прикачува фотографијата…",
  "wallpaper.photoSet": "Фотографијата е поставена како тема на разговорот",
  "wallpaper.photoRemoved": "Фотографијата е отстранета",
  "wallpaper.remove": "Отстрани фотографија",
  // Settings → Privacy: who sees what (each row opens its choices), and the people you’ve blocked.
  "privacy.seen": "Што гледаат другите",
  "privacy.seenNote": "My contacts are people you’ve chatted or called with.", // en
  "privacy.everyoneSub": "Секој на Parley",
  "privacy.contactsSub": "Луѓе со кои сте разговарале или сте повикувале",
  "privacy.hiddenSub": "Скриено од сите",
  "privacy.noAddSub": "Никој не може да ве додаде",
  "privacy.photoNote": "Луѓето што не можат да ја видат вашата фотографија ги гледаат вашите иницијали.",
  "privacy.blockedTitle": "Блокирани",
  "privacy.blockedNote": "Blocked people can’t message, call or see your profile.", // en
  "privacy.howToBlock": "За да блокирате некого, отворете ги информациите за неговиот разговор.",
  "privacy.unblock": "Одблокирај",
  "privacy.unblockName": "Одблокирај {name}",
  "notify.style": "Стил на известување",
  "notify.reactions": "Реакции",
  "notify.reactionsSub": "Кога некој ќе реагира на вашата порака",
  "chats.callLog": "Историја на повици",
  "chats.callLogNote": "Older calls are deleted automatically.", // en
  "chats.callLogOff": "Историјата на повици се чува додека не се избрише",
  "chats.callLogOn": "Евиденциите за повици се бришат по {length}",
  "chats.fullQuality": "Испраќај фотографии во полн квалитет",
  "chats.fullQualitySub": "Фотографиите ја задржуваат големината и деталите",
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
  "clockOff": "Часовникот на вашиот уред е {minutes} минути погрешен, па времињата на пораките што ги испраќате може да бидат неточни. Вклучете автоматски датум и време во поставките на уредот.",
  "home.invite": "Покани пријател",
  "home.inviteSub": "Испрати му на некого врската до Parley",
  "home.inviteText": "Придружи се на Parley со мене",
  "help.feedbackSub": "Кажи му на тимот што работи, а што не",
  "help.privacy": "Политика за приватност",
  "help.privacySub": "Како Parley ги користи вашите податоци",
  "storage.sent": "Испратено",
  "storage.received": "Примено",
  "storage.mediaSent": "Испратени фотографии, видеа, гласовни пораки и датотеки",
  "storage.mediaReceived": "Примени фотографии, видеа, гласовни пораки и датотеки",
  "storage.lessData": "Користи помалку податоци за повици",
  "storage.lessDataOn": "Понизок квалитет, помалку податоци",
  "storage.lessDataOff": "Целосен квалитет",
  "storage.lessDataNote": "Lowers call quality so calls use less mobile data.", // en
  "storage.usage": "Користење на мрежата",
  "storage.usageNote": "Counted since {date}. Calls aren’t included.", // en
  "storage.resetUsage": "Reset statistics", // en
  "privacy.protectIp": "Заштити ја IP-адресата во повиците",
  "privacy.protectIpSub": "Calls go through Parley’s relay, so your IP address stays hidden.", // en
  "privacy.cameraEffects": "Дозволи ефекти на камерата",
  "privacy.cameraEffectsSub": "Filters and backgrounds in video calls.", // en
  "privacy.callFiltering": "Повици од непознати луѓе",
  "privacy.callFilteringNote": "Calls from your contacts always ring.", // en
  "privacy.filterNever": "Ѕвони како обично",
  "privacy.filterNeverSub": "Ѕвонат повиците од сите што можат да ве повикаат.",
  "privacy.filterAsk": "Прашај зошто се јавуваат",
  "privacy.filterAskSub": "They say who they are and why they’re calling before it rings.", // en
  "help.setupSub": "Вашето име и фотографија, разговори за пренесување и известувања",
  "help.a4": "Отворете Повици и допрете Закажи или допрете Закажи во информациите за некого. Изберете кого, ден и време. Parley ве потсетува пет минути порано, а повикот почнува од неговата картичка под Претстоечки.",
  "help.a5": "Допрете го копчето за повик во група. Гласовен или видео повик ги повикува сите во неа што се слободни; гласовниот разговор не повикува никого, а другите се придружуваат кога сакаат. Секој во групата може да се придружи на повик во тек од банерот на врвот на разговорот. До 16 луѓе.",
  "locked.note": "Заклучувањето на разговори ги држи разговорите подалеку од поглед на вашите екрани, а нивните известувања не прикажуваат имиња или текст. Заклучените разговори се шифрирани од крај до крај како и секој друг разговор; PIN-от само ги крие на овој уред.",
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
  "data.preparing": "Се подготвува вашето преземање",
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
