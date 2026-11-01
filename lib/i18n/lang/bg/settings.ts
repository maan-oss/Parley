import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const bg: Translation<typeof en> = {
  "appLock.biometric": "Отключване с пръстов отпечатък или лице",
  "appLock.useBiometric": "Използвай пръстов отпечатък или лице",
  "appLock.biometricReason": "Отключи Parley",
  "import.media.clear": "Изчисти медията",
  "import.media.clearTitle": "Да се изтрият ли медиите от всички ваши устройства?",
  "import.media.clearText": "Снимките, видеата и файловете в този чат ще бъдат премахнати от всичките ви устройства. Съобщенията остават.",
  "import.media.clearConfirm": "Изчисти медията",
  "import.media.cleared": "Медиите са изтрити",
  "import.contacts.title": "Контакти от файл",
  "import.contacts.text": "Използвайте файл с контакти (.vcf) от телефона си, iCloud или Google Contacts.",
  "import.contacts.choose": "Изберете файл с контакти",
  "import.contacts.count_one": "{count} контакт с номер",
  "import.contacts.count_other": "{count} контакта с номер",
  "import.contacts.find": "Намери в Parley",
  "import.contacts.error": "Този файл няма контакти с номер.",
  "import.row.title": "Импортиране на чатове",
  "import.row.sub": "Импортирайте чатове от WhatsApp или Telegram",
  "import.title": "Импортирани чатове",
  "import.empty.title": "Няма импортирани чатове",
  "import.empty.text": "Импортираните чатове са шифровани от край до край. Те се показват на всичките ви устройства и Parley не може да ги чете.",
  "import.count_one": "{count} съобщение",
  "import.count_other": "{count} съобщения",
  "import.files_one": "{count} файл",
  "import.files_other": "{count} файла",
  "import.choose": "Изберете файл",
  "import.another": "Изберете друг файл",
  "import.reading": "Файлът се чете…",
  "import.review.title": "Изберете какво да импортирате",
  "import.review.text": "Маркирайте чатовете за импортиране. После изберете името си във всеки от тях.",
  "import.review.me": "Кое име е вашето?",
  "import.review.notSure": "Не съм сигурен",
  "import.review.import_one": "Импортиране на {count} чат",
  "import.review.import_other": "Импортиране на {count} чата",
  "import.review.none": "Изберете чат",
  "import.saving": "Импортиране… {done} от {total}",
  "import.done.title": "Чатовете са импортирани",
  "import.done.text": "Вече са тук и стигат до другите ви устройства при синхронизация.",
  "import.missing_one": "{count} файл го няма в експорта, затова не може да се покаже.",
  "import.missing_other": "{count} файла ги няма в експорта, затова не могат да се покажат.",
  "import.error.notExport": "Това не е експорт от WhatsApp или Telegram.",
  "import.error.read": "Parley не можа да прочете този файл.",
  "import.viewer.note": "Шифровано от край до край. Parley не може да чете тези чатове, а те се показват на всичките ви устройства.",
  "import.syncing": "Изпраща се към другите ви устройства…",
  "import.media.missing": "Няма в експорта",
  "import.media.open": "Отвори",
  "import.remove": "Премахни чата",
  "import.remove.title": "Да премахнем ли този чат?",
  "import.remove.text": "Премахва се от това устройство и от другите ви устройства. Файлът ви с експорт не се променя.",
  "import.remove.confirm": "Премахни",
  "import.how.title": "Как да експортирате",
  "import.how.whatsapp": "В WhatsApp отворете чата и изберете Експортиране на чат. Изберете Включване на медия, за да импортирате снимки и гласови съобщения, после запазете файла.",
  "import.how.telegram": "В Telegram Desktop изберете Експортиране на историята на чата и изберете JSON. После изберете този файл тук.",
  "chats.showUpdates": "Показване на актуализации",
  "chats.showUpdatesOn": "Актуализациите се показват в списъка с чатове",
  "chats.showUpdatesOff": "Актуализациите са скрити от списъка с чатове",
  "notify.testAlert": "Изпрати тестово известие",
  "notify.testAlertSub": "Изпраща по едно на всяко от устройствата ви",
  "notify.testAlertOff": "Първо включете известията по-горе",
  "notify.testAlertSend": "Изпрати",
  "notify.testSent": "Тестовото известие е изпратено. Трябва да пристигне след няколко секунди.",
  "notify.testNone": "Все още няма устройство, настроено за известия.",
  "notify.testBody": "Известията работят на това устройство.",
  "privacy.messagesQuestion": "Кой може да ви пише",
  "privacy.messagesNote": "Someone who can’t message you is told when they try to start a chat.", // en
  "privacy.noMessagesSub": "Никой не може да започне чат с вас",
  "backup.sub": "Пазете съобщенията си във файл, който се отключва само с вашата фраза за достъп",
  "backup.saveTitle": "Запази резервно копие",
  "backup.saveBody": "Parley записва в един файл съобщенията, които този браузър е прочел, и го шифрова с вашата фраза за достъп. Parley не пази файла. Ако загубите фразата за достъп, резервното копие не може да се отвори.",
  "backup.passphrase": "Фраза за достъп",
  "backup.again": "Въведете я отново",
  "backup.save": "Запази резервното копие",
  "backup.saving": "Създаване на резервното копие…",
  "backup.saved_one": "Запазено е резервно копие на {count} съобщение.",
  "backup.saved_other": "Запазено е резервно копие на {count} съобщения.",
  "backup.restoreTitle": "Възстанови резервно копие",
  "backup.restoreBody": "Изберете файл с резервно копие и въведете фразата му за достъп. Съобщенията се връщат в този браузър и страницата се презарежда.",
  "backup.file": "Файл с резервно копие",
  "backup.restore": "Възстанови",
  "backup.restoring": "Възстановяване…",
  "backup.restored_one": "Възстановено е {count} съобщение. Презареждане…",
  "backup.restored_other": "Възстановени са {count} съобщения. Презареждане…",
  back: "Назад към настройките",
  title: "Настройки",
  "section.account": "Акаунт",
  "section.privacy": "Поверителност",
  "section.devices": "Свързани устройства",
  "section.chats": "Чатове",
  "section.notifications": "Известия",
  "section.appearance": "Appearance preferences", // en
  "section.accessibility": "Достъпност",
  "section.storage": "Вашите данни",
  "section.help": "Помощ и информация",
  "section.notFound": "Не е намерено",
  "section.missing": "Тази страница с настройки не съществува.",
  "appearance.theme": "Тема",
  "appearance.themeLight": "Светла",
  "appearance.themeDark": "Тъмна",
  "appearance.languageHint": "Менютата и етикетите се сменят веднага. Съобщенията остават на езика, на който са написани.",
  "home.aboutEmpty": "Добавете ред за себе си",
  "home.accountSub": "Снимка, име, потребителско име, телефон, парола, вашите данни",
  "home.privacySub": "Последно видян, снимка, информация, групи, статус, потвърждения за прочитане, блокирани хора",
  "home.devicesSub": "Къде сте влезли, свържете ново устройство",
  "home.chatsSub": "Нови чатове, архив, медия, заключени чатове",
  "home.notificationsSub": "Съобщения, групи, обаждания, звук на съобщенията",
  "home.accessibilitySub": "Анимации, размер на текста, контраст",
  "home.helpSub": "Въпроси, клавишни комбинации, какво Parley още не може",
  "home.signOut": "Излез",
  "home.signingOut": "Излизане…",
  "home.signOutTitle": "Да излезете ли от Parley?",
  "home.signOutBody": "Този браузър ще забрави чатовете и ключовете ви. Можете да влезете отново по всяко време.",
  "home.signOutAction": "Излез",
  "home.signedInAs": "Влезли сте като {handle}",
  "account.photoUpdated": "Профилната снимка е обновена",
  "account.photoRemoved": "Профилната снимка е премахната",
  "account.name": "Име",
  "account.about": "За мен",
  "account.saveProfile": "Запази профила",
  "account.profileSaved": "Профилът е запазен",
  "account.saving": "Запазване…",
  "profile.editName": "Редактирай името",
  "profile.editAbout": "Редактирай „За мен“",
  "profile.addAbout": "Добавете ред за себе си",
  "profile.hint": "Докоснете името, реда или банера си, за да ги промените.",
  "profile.bannerUpdated": "Банерът е обновен",
  "profile.bannerRemoved": "Банерът е премахнат",
  "bump.open": "Допиране за споделяне",
  "bump.title": "Допиране за споделяне",
  "bump.listenTitle": "Допрете телефоните един в друг",
  "bump.timeout": "Нито един телефон не се доближи достатъчно",
  "bump.again": "Опитайте отново",
  "bump.noSound": "Този браузър не може да споделя чрез звук",
  "bump.micOff": "Разрешете достъп до микрофона, за да може Parley да се допира",
  "bump.save": "Запази контакта",
  "bump.notNow": "Не сега",
  "bump.saved": "Запазено в контактите ви",
  "username.title": "Потребителско име",
  "username.changed": "Потребителското ви име вече е {handle}",
  "username.wait": "Наскоро сте променили потребителското си име. Можете да го смените отново на {date}.",
  "username.invalid": "Използвайте от 3 до 24 малки букви, цифри, точки или долни черти.",
  "username.rules": "От 3 до 24 малки букви, цифри, точки или долни черти. Можете да го променяте веднъж на 14 дни.",
  "username.change": "Смени потребителското име",
  "phone.title": "Телефонен номер",
  "phone.placeholder": "По желание, напр. +61 400 000 000",
  "phone.hint": "Хората могат да ви намерят по номер, когато търсят в Parley. Номерът ви никога не се показва на никого в резултатите от търсенето.",
  "phone.save": "Запази номера",
  "phone.saved": "Телефонният номер е запазен",
  "phone.removed": "Телефонният номер е премахнат",
  "password.title": "Парола",
  "password.mismatch": "Новите пароли не съвпадат.",
  "password.changed": "Паролата е сменена. Другите устройства бяха излезли.",
  "password.current": "Текуща парола",
  "password.newPlaceholder": "Нова парола (поне {min} символа)",
  "password.new": "Нова парола",
  "password.againPlaceholder": "Въведете новата парола отново",
  "password.confirm": "Потвърдете новата парола",
  "password.changing": "Смяна…",
  "password.change": "Смени паролата",
  "twoStep.title": "Двустепенна проверка",
  "passkeys.title": "Ключове за достъп",
  "passkeys.intro": "Влизайте с пръстов отпечатък, лице или заключване на екрана вместо с парола.",
  "passkeys.none": "Още нямате ключове за достъп.",
  "passkeys.addedOn": "Добавен на {date}",
  "passkeys.lastUsed": "Последно използван на {date}",
  "passkeys.neverUsed": "Още не е използван",
  "passkeys.namePlaceholder": "Наименувайте този ключ за достъп",
  "passkeys.add": "Добави ключ за достъп",
  "passkeys.remove": "Премахни",
  "passkeys.removeTitle": "Да се премахне ли този ключ за достъп?",
  "passkeys.removeText": "Вече няма да можете да влизате с него.",
  "passkeys.removed": "Ключът за достъп е премахнат",
  "passkeys.added": "Ключът за достъп е добавен",
  "passkeys.unsupported": "Този браузър не може да използва ключове за достъп.",
  "passkeys.defaultName": "Ключ за достъп",
  "twoStep.turnedOn": "Двустепенната проверка е включена",
  "twoStep.turnedOff": "Двустепенната проверка е изключена",
  "twoStep.checking": "Проверка…",
  "twoStep.onText": "Включена. За вход е нужен код от приложението ви за удостоверяване.",
  "twoStep.yourPassword": "Вашата парола",
  "twoStep.passwordLabel": "Парола за изключване на двустепенната проверка",
  "twoStep.turnOff": "Изключи",
  "twoStep.turnOffButton": "Изключи двустепенната проверка",
  "twoStep.setupText": "Add this key to an authenticator app, then enter the six-digit code it shows.", // en
  "twoStep.copyKey": "Копирай ключа за настройка",
  "twoStep.keyCopied": "Ключът за настройка е копиран",
  "twoStep.codePlaceholder": "6-цифрен код",
  "twoStep.codeLabel": "Код от приложението ви",
  "twoStep.turnOn": "Включи",
  "twoStep.offText": "Изключена. Добавете втора стъпка, за да влизате от ново устройство.",
  "twoStep.setUp": "Настрой",
  "recovery.title": "Код за възстановяване",
  "recovery.created": "Създаден е нов код за възстановяване. Старият вече не работи.",
  "recovery.text": "Използвайте този код заедно с потребителското си име, за да възстановите забравена парола. Създаването на нов код прави стария неработещ.",
  "recovery.passwordLabel": "Парола за създаване на нов код за възстановяване",
  "recovery.createCode": "Създай нов код",
  "recovery.createNew": "Създай нов код за възстановяване",
  "recovery.sheetTitle": "Вашият нов код за възстановяване",
  "recovery.sheetText": "Запишете го и го пазете на сигурно място. Няма да се покаже отново.",
  "recovery.saved": "Запазих го",
  "data.download": "Изтегли данните ми",
  "data.downloadSub": "ZIP файл с вашите чатове, обаждания, статуси, настройки и медия",
  "deleteAccount.row": "Изтрий акаунта",
  "deleteAccount.rowSub": "Премахва профила ви, започнатите от вас чатове и данните ви",
  "deleteAccount.title": "Да се изтрие ли акаунтът ви?",
  "deleteAccount.body": "Това не може да бъде отменено. Напускате всяка група, съобщенията ви се премахват от чатовете, а вашите контакти виждат „Изтрит акаунт“ на ваше място.",
  "deleteAccount.name": "Изтрит акаунт",
  "deleteAccount.passwordLabel": "Парола за изтриване на акаунта",
  "deleteAccount.keep": "Запази акаунта",
  "deleteAccount.deleting": "Изтриване…",
  "visibility.everyone": "Всички",
  "visibility.contacts": "Моите контакти",
  "visibility.nobody": "Никой",
  "privacy.lastSeen": "Последно видян онлайн",
  "privacy.lastSeenQuestion": "Кой може да вижда кога за последно сте били онлайн",
  "privacy.lastSeenNote": "Choosing Nobody also hides other people’s last-seen times from you.", // en
  "privacy.photo": "Профилна снимка",
  "privacy.photoQuestion": "Кой може да вижда профилната ви снимка",
  "privacy.about": "За мен",
  "privacy.aboutQuestion": "Кой може да вижда реда ви „За мен“",
  "privacy.groups": "Групи",
  "privacy.groupsQuestion": "Кой може да ви добавя в групи",
  "privacy.groupsNote": "Anyone who can’t add you can send you a link to join instead.", // en
  "privacy.calls": "Обаждания",
  "privacy.silenceCalls": "Заглушавай непознатите обаждащи се",
  "privacy.silenceCallsSub": "They don’t ring and show as missed calls.", // en
  "privacy.messages": "Съобщения",
  "privacy.readReceipts": "Потвърждения за прочитане",
  "privacy.readReceiptsSub": "Сини отметки, когато сте прочели съобщение",
  "privacy.typing": "Индикатор за писане",
  "privacy.typingSub": "Позволете на хората да виждат, когато пишете",
  "privacy.blocked": "Блокирани ({count})",
  "privacy.noneBlocked": "Никой не е блокиран",
  "privacy.unknownPerson": "Непознат човек",
  "privacy.unblocked": "Блокирането е премахнато",
  "devices.title": "Използвайте Parley в друг браузър",
  "devices.text": "Покажете код тук, сканирайте го или го въведете там, после разрешете. Не е нужна парола в новия браузър.",
  "devices.signedIn": "Влезли сте",
  "devices.thisDevice": "{device} · това устройство",
  "devices.activeNow": "Активно сега · от {since}",
  "devices.lastActive": "Последна активност {when} · от {since}",
  "devices.signOut": "Излез от {device}",
  "devices.signedOut": "Излязохте от това устройство",
  "devices.othersTitle": "Да се излезе ли от другите устройства?",
  "devices.othersBody": "Навсякъде, освен на това устройство, ще трябва да влезете отново.",
  "devices.othersAction": "Излез от другите",
  "devices.othersDone": "Другите устройства са излезли",
  "devices.signOutAll": "Излез от всички други устройства",
  "devices.label": "{browser} на {os}",
  "devices.browser": "Браузър",
  "devices.unknownOs": "Непознато устройство",
  "timer.off": "Изключено",
  "timer.offSub": "Съобщенията остават, докато някой не ги изтрие",
  "timer.24h": "24 часа",
  "timer.24hSub": "Съобщенията изчезват след един ден",
  "timer.7d": "7 дни",
  "timer.7dSub": "Съобщенията изчезват след една седмица",
  "timer.90d": "90 дни",
  "timer.90dSub": "Съобщенията изчезват след три месеца",
  "chats.display": "Показване",
  "chats.enterSends": "Enter изпраща",
  "chats.enterSendsSub": "На компютър: Enter изпраща, Shift+Enter добавя нов ред",
  "chats.listOpensOn": "Списъкът с чатове се отваря на",
  "chats.newChats": "Нови чатове",
  "chats.timer": "Изчезващи съобщения по подразбиране",
  "chats.timerOffSub": "Изключено. Новите чатове запазват съобщенията си",
  "chats.timerOn": "Новите чатове започват с {length}",
  "chats.timerOff": "Новите чатове запазват съобщенията си",
  "chats.timerNote": "Each chat can change its own timer from its info screen.", // en
  "chats.archive": "Архив",
  "chats.keepArchived": "Запазвай архивираните чатове",
  "chats.keepArchivedOn": "Новите съобщения не ги изваждат от архива",
  "chats.keepArchivedOff": "Новите съобщения ги връщат",
  "chats.links": "Връзки",
  "chats.linkPreviews": "Преглед на връзки",
  "chats.linkPreviewsOn": "Карти за уеб връзки в чатовете",
  "chats.linkPreviewsOff": "Без карти и без извличане на връзките, които изпращате",
  "chats.voiceTranscripts": "Транскрипции на гласови съобщения",
  "chats.voiceTranscriptsOn": "Гласовите съобщения получават написана версия, която се изпраща заедно с тях.",
  "chats.voiceTranscriptsOff": "Гласовите съобщения се изпращат без написана версия.",
  "chats.voiceTranscriptsNote": "Chrome and Edge send the audio to their speech service. Other browsers send no text.", // en
  "chats.linkPreviewsNote": "Parley’s server fetches each link once to make its card.", // en
  "chats.history": "История",
  "chats.clearAll": "Изчисти всички чатове",
  "chats.clearAllSub": "Изпразва всеки чат. Чатовете остават в списъка ви.",
  "chats.clearAllTitle": "Да се изчистят ли всички чатове?",
  "chats.clearAllBody": "Всяко съобщение се премахва от чатовете ви. Групите и контактите остават.",
  "chats.clearAllAction": "Изчисти всички",
  "chats.cleared": "Всички чатове са изчистени",
  "locked.count_one": "{count} чат, отворен с вашия ПИН",
  "locked.count_other": "{count} чата, отворени с вашия ПИН",
  "locked.none": "В момента няма заключени чатове",
  "locked.start": "Заключете чат от екрана му с информация, за да започнете",
  "locked.show": "Показвай в списъка с чатове",
  "locked.showOn": "Ред най-горе в Чатове",
  "locked.showOff": "Отваряйте ги само оттук",
  "locked.showLabel": "Показвай заключените чатове в списъка",
  "locked.changePin": "Смени ПИН",
  "locked.changePinSub": "ПИН-ът, който отваря всеки заключен чат",
  "locked.turnOff": "Изключи заключването на чатовете",
  "locked.turnOffSub": "Отключва всеки чат и забравя ПИН-а",
  "locked.currentPin": "Въведете текущия си ПИН",
  "locked.currentPinHint": "Този, с който отваряте заключените чатове.",
  "locked.newPin": "Изберете нов ПИН",
  "locked.newPinHint": "От 4 до 6 цифри.",
  "locked.newPinAgain": "Въведете новия ПИН отново",
  "locked.pinChanged": "ПИН-ът е сменен",
  "locked.turnOffHint": "Всеки заключен чат се връща в Чатове, а ПИН-ът се забравя.",
  "locked.turnedOff": "Заключването на чатове е изключено. Заключените чатове са върнати в Чатове.",
  "notify.desktopOn": "Известията на компютъра са включени",
  "notify.stayOff": "Известията остават изключени",
  "notify.pushOn": "Известията са включени за този браузър",
  "notify.pushOff": "Известията са изключени за този браузър",
  "notify.closedOn": "Включени за този браузър, дори когато Parley е затворен",
  "notify.closedOff": "Получавайте съобщения и обаждания в този браузър, когато Parley е затворен",
  "notify.blocked": "Блокирани в настройките на сайтовете на браузъра ви",
  "notify.closedUnsupported": "Този браузър не може да показва известия, когато Parley е затворен",
  "notify.messages": "Съобщения",
  "notify.messagesSub": "Нови съобщения в чатове между двама",
  "notify.groups": "Групи",
  "notify.groupsSub": "Нови съобщения в групи и обяви",
  "notify.calls": "Обаждания",
  "notify.callsSub": "Входящи гласови и видео обаждания",
  "notify.previews": "Показвай преглед",
  "notify.previewsSub": "Show the text of new messages in the alert", // en
  "notify.sounds": "Звуци",
  "notify.soundsSub": "Звук при всяко известие",
  "notify.permGranted": "Включени, докато Parley е отворен в друг раздел",
  "notify.permUnsupported": "Не се поддържа в този браузър",
  "notify.permDefault": "Разрешете известията да се показват, когато сте на друго място",
  "notify.desktop": "Известия на компютъра",
  "notify.allow": "Разреши",
  "notify.on": "Включено",
  "notify.off": "Изключено",
  "notify.closed": "Известия, когато Parley е затворен",
  "notify.sendFor": "Изпращай ми известия за",
  "notify.tone": "Звук на съобщенията",
  "notify.play": "Пусни {tone}",
  "notify.toneOn": "Звучи, когато пристигне съобщение, докато Parley е отворен, освен ако този чат не е на екрана или е заглушен.",
  "notify.toneOff": "Звуците са изключени, затова съобщенията пристигат тихо. Включете Звуци по-горе, за да чуете този звук.",
  "notify.footer": "Известията на компютъра се показват, докато Parley е отворен в фонов раздел. Известията, когато Parley е затворен, се настройват за всеки браузър. На iPhone и iPad първо добавете Parley към началния екран, после ги включете там.",
  "tone.glass": "Стъкло",
  "tone.glassHint": "Два ярки удара",
  "tone.pop": "Пукване",
  "tone.popHint": "Бързо изкачващо се изписукване",
  "tone.chime": "Звънче",
  "tone.chimeHint": "Три изкачващи се тона",
  "tone.drop": "Капка",
  "tone.dropHint": "Падаща водна капка",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Запазено за вашия акаунт",
  "storage.chats": "Чатове",
  "storage.texts": "Текстови съобщения",
  "storage.media": "Снимки, гласови съобщения и стикери",
  "storage.documents": "Документи",
  "storage.none": "Няма",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Статуси",
  "storage.statusesValue": "{mine} ваши · {others} от други",
  "storage.calls": "Записи в историята на обажданията",
  "storage.note": "Chats live on Parley’s server, so every device you sign in to shows them.", // en
  "a11y.motion": "Анимации и контраст",
  "a11y.reduceMotion": "Намали анимациите",
  "a11y.reduceMotionSub": "Изключва повечето анимации",
  "a11y.highContrast": "Висок контраст",
  "a11y.highContrastSub": "По-силни рамки и текст",
  "a11y.textSize": "Размер на текста",
  "a11y.sizeDefault": "По подразбиране",
  "a11y.sizeLarger": "По-голям",
  "a11y.sizeLargest": "Най-голям",
  "a11y.textNote": "Текстът се уголемява в цялото приложение.",
  "help.shortcutsSub": "Търсене, нов чат, архив, изпращане",
  "help.questions": "Често задавани въпроси",
  "help.q1": "Как да намеря някого?",
  "help.a1": "Докоснете бутона за нов чат в Чатове и търсете по име, потребителско име или телефонен номер. Някой се появява само ако има акаунт в Parley.",
  "help.q2": "Как да създам група?",
  "help.a2": "Докоснете бутона за нов чат, изберете Нова група, изберете хора и после ѝ дайте име.",
  "help.q3": "Какво са общностите?",
  "help.a3": "Общността съдържа канал за обяви, в който публикуват само нейните администратори, и всички групи, които членовете ѝ създават. Присъединете се към общност от Общности.",
  "help.q4": "Как работят насрочените обаждания?",
  "help.q5": "Как работят груповите обаждания?",
  "help.q6": "Как да скрия чат?",
  "help.a6": "Отворете екрана му с информация и включете Заключване на чата. Чатът се премества в Заключени чатове в горната част на Чатове, които се отварят с вашия ПИН.",
  "help.version": "Parley {version}",
  "home.pick": "Изберете раздел, за да видите и промените настройките му.",
  "chats.theme": "Тема на чата",
  "wallpaper.plain": "Еднотонна",
  "wallpaper.photo": "Ваша снимка",
  "wallpaper.upload": "Качи снимка",
  "wallpaper.change": "Смени снимката",
  "wallpaper.uploading": "Качване на снимка…",
  "wallpaper.photoSet": "Снимката е зададена като тема на чата",
  "wallpaper.photoRemoved": "Снимката е премахната",
  "wallpaper.remove": "Премахни снимката",
  "privacy.seen": "Какво виждат другите",
  "privacy.seenNote": "My contacts are people you’ve chatted or called with.", // en
  "privacy.everyoneSub": "Всеки в Parley",
  "privacy.contactsSub": "Хора, с които сте писали или сте се обаждали",
  "privacy.hiddenSub": "Скрито от всички",
  "privacy.noAddSub": "Никой не може да ви добави",
  "privacy.photoNote": "Хората, които не могат да видят снимката ви, виждат инициалите ви.",
  "privacy.blockedTitle": "Блокирани",
  "privacy.blockedNote": "Blocked people can’t message, call or see your profile.", // en
  "privacy.howToBlock": "За да блокирате някого, отворете информацията за чата му.",
  "privacy.unblock": "Отблокирай",
  "privacy.unblockName": "Отблокирай {name}",
  "notify.style": "Стил на известията",
  "notify.reactions": "Реакции",
  "notify.reactionsSub": "Когато някой реагира на вашето съобщение",
  "chats.callLog": "История на обажданията",
  "chats.callLogNote": "Older calls are deleted automatically.", // en
  "chats.callLogOff": "Историята на обажданията се пази, докато не бъде изтрита",
  "chats.callLogOn": "Записите за обаждания се изтриват след {length}",
  "chats.fullQuality": "Изпращай снимките с пълно качество",
  "chats.fullQualitySub": "Снимките запазват размера и детайлите си",
  "appLock.title": "Заключване на приложението",
  "appLock.note": "Иска ПИН, за да отвори Parley на това устройство. Това не е заключването на телефона ви. Пази се само на това устройство и заключва екрана; чатовете остават такива, каквито са.",
  "appLock.onSub": "Включено. Parley иска ПИН след като сте отсъствали",
  "appLock.offSub": "Изключено. Parley се отваря без ПИН",
  "appLock.setTitle": "Включване на заключването на приложението",
  "appLock.turnOn": "Включи",
  "appLock.on": "Заключването на приложението е включено",
  "appLock.off": "Заключването на приложението е изключено",
  "appLock.change": "Смени ПИН",
  "appLock.changeSub": "Изберете нов ПИН за заключване на приложението",
  "appLock.changed": "ПИН за заключване на приложението е сменен",
  "appLock.turnOff": "Изключи заключването на приложението",
  "appLock.offHint": "Въведете ПИН за заключване на приложението, за да го изключите",
  "appLock.after": "Заключи след",
  "appLock.now": "Веднага",
  "appLock.oneMinute": "1 минута отсъствие",
  "appLock.fiveMinutes": "5 минути отсъствие",
  "appLock.newPin": "Нов ПИН",
  "appLock.newPinHint": "От 4 до 6 цифри",
  "appLock.again": "Въведете го отново",
  "appLock.currentPin": "Текущ ПИН",
  "appLock.currentPinHint": "ПИН, който използвате сега",
  "appLock.enter": "Въведете ПИН",
  "appLock.lockedHint": "От 4 до 6 цифри",
  "appLock.lockedTitle": "Parley е заключен",
  "appLock.lockedSub": "Въведете ПИН за заключване на приложението, за да го отворите",
  "appLock.unlock": "Отключи",
  "clockOff": "Часовникът на устройството ви е с {minutes} минути разлика, затова времената на изпращаните от вас съобщения може да са грешни. Включете автоматичната дата и час в настройките на устройството.",
  "home.invite": "Покани приятел",
  "home.inviteSub": "Изпрати на някого връзката към Parley",
  "home.inviteText": "Включи се в Parley с мен",
  "help.feedbackSub": "Кажете на екипа какво работи и какво не",
  "help.privacy": "Декларация за поверителност",
  "help.privacySub": "Как Parley работи с вашите данни",
  "storage.sent": "Изпратени",
  "storage.received": "Получени",
  "storage.mediaSent": "Изпратени снимки, видеа, гласови съобщения и файлове",
  "storage.mediaReceived": "Получени снимки, видеа, гласови съобщения и файлове",
  "storage.lessData": "Използвай по-малко данни за обажданията",
  "storage.lessDataOn": "По-ниско качество, по-малко данни",
  "storage.lessDataOff": "Пълно качество",
  "storage.lessDataNote": "Lowers call quality so calls use less mobile data.", // en
  "storage.usage": "Мрежово използване",
  "storage.usageNote": "Counted since {date}. Calls aren’t included.", // en
  "storage.resetUsage": "Reset statistics", // en
  "privacy.protectIp": "Защита на IP адреса при обаждания",
  "privacy.protectIpSub": "Calls go through Parley’s relay, so your IP address stays hidden.", // en
  "privacy.cameraEffects": "Разрешавай ефекти за камерата",
  "privacy.cameraEffectsSub": "Filters and backgrounds in video calls.", // en
  "privacy.callFiltering": "Обаждания от непознати хора",
  "privacy.callFilteringNote": "Calls from your contacts always ring.", // en
  "privacy.filterNever": "Звъни както обикновено",
  "privacy.filterNeverSub": "Обажданията от всеки, който може да ви се обади, звънят нормално.",
  "privacy.filterAsk": "Питай защо се обаждат",
  "privacy.filterAskSub": "They say who they are and why they’re calling before it rings.", // en
  "help.setupSub": "Вашето име и снимка, чатове за импортиране и известия",
  "help.a4": "Отворете Обаждания и докоснете Насрочи или докоснете Насрочи в информацията за някого. Изберете с кого, ден и час. Parley ви напомня пет минути преди това, а обаждането започва от картата си в Предстоящи.",
  "help.a5": "Докоснете бутона за обаждане в група. Гласово или видео обаждане звъни на всички свободни в групата; гласовият чат не звъни на никого и другите се включват, когато поискат. Всеки в групата може да се включи в текущо обаждане от банера в горната част на чата. До 16 души.",
  "locked.note": "Заключването на чата скрива чатовете от екраните ви, а известията им не показват имена или текст. Заключените чатове са шифровани от край до край като всеки друг чат; ПИН кодът само ги скрива на това устройство.",
  "qr.open": "QR код",
  "qr.title": "QR код",
  "qr.mine": "Моят код",
  "qr.scan": "Сканирай код",
  "qr.contact": "Контакт в Parley",
  "qr.codeLabel": "QR код, за да пишете на {name} в Parley",
  "qr.private": "Вашият QR код е личен. Всеки, с когото го споделите, може да го сканира, за да ви пише, дори ако само контактите ви могат да ви пишат.",
  "qr.copyLink": "Копирай връзката",
  "qr.copied": "Връзката е копирана",
  "qr.shareText": "Пишете на {name} в Parley",
  "qr.reset": "Нулирай QR кода",
  "qr.resetTitle": "Да се нулира ли QR кодът ви?",
  "qr.resetBody": "Текущият ви QR код и връзка ще спрат да работят. Всеки, който ги има, ще се нуждае от новия ви код.",
  "qr.resetAction": "Нулирай",
  "qr.resetDone": "QR кодът е нулиран",
  "qr.pointCamera": "Насочете камерата към QR код на Parley",
  "qr.scanHint": "Сканирайте нечий QR код на Parley, за да видите кой е и да му пишете.",
  "qr.fromPhoto": "Сканирай от снимка",
  "qr.scanAgain": "Сканирай отново",
  "qr.reading": "Четене на снимката…",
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
  "data.preparing": "Подготовка на изтеглянето",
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
