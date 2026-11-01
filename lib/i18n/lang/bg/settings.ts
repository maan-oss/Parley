import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const bg: Translation<typeof en> = {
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
  "privacy.messagesQuestion": "Кой може да ви пише",
  "privacy.messagesNote": "Който не може да ви пише, получава съобщение за това, когато се опита да започне чат.",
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
  "section.chatBackup": "Резервно копие на чатовете",
  "chatBackup.row": "Резервно копие на чатовете",
  "chatBackup.rowOff": "Изключено",
  "chatBackup.rowLast": "Последно резервно копие: {when}",
  "chatBackup.rowNone": "Включено, първото резервно копие още не е завършило",
  "chatBackup.offTitle": "Направете резервно копие на чатовете си",
  "chatBackup.offBody": "Върнете съобщенията си, ако загубите или смените телефона си, без да ви трябва друго устройство. Само ключът ви за възстановяване или ключът за достъп може да отвори резервното копие. Parley не може.",
  "chatBackup.turnOn": "Включи резервното копиране",
  "chatBackup.onTitle": "Чатовете ви имат резервно копие",
  "chatBackup.noneYetTitle": "Резервното копиране е включено",
  "chatBackup.noneYet": "Първото резервно копие още не е завършило.",
  "chatBackup.lastBackup": "Последно резервно копие",
  "chatBackup.size": "Размер",
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Направено на това устройство",
  "chatBackup.madeOn": "Направено на {device}",
  "chatBackup.otherDevice": "{device} прави резервните ви копия. Направете копие сега, за да се правят от това устройство.",
  "chatBackup.deviceGone": "Устройството, което правеше резервните ви копия, е излязло от акаунта. Направете копие сега, за да продължите от това устройство.",
  "chatBackup.olderOnServer": "Сървърът на Parley показва по-старо резервно копие от последното, направено от това устройство, затова сега е време за ново.",
  "chatBackup.backUpNow": "Направи копие сега",
  "chatBackup.preparing": "Шифроване на съобщенията ви…",
  "chatBackup.backingUp": "Създава се копие… {percent}",
  "chatBackup.sent": "{size} изпратени, шифровани от край до край",
  "chatBackup.finishing": "Завършване…",
  "chatBackup.doneToast": "Резервното копие на чатовете ви е готово.",
  "chatBackup.settings": "Резервно копиране",
  "chatBackup.frequency": "Автоматично резервно копиране",
  "chatBackup.daily": "Всеки ден",
  "chatBackup.dailySub": "Веднъж дневно, докато Parley е отворен",
  "chatBackup.weekly": "Всяка седмица",
  "chatBackup.weeklySub": "Веднъж седмично, докато Parley е отворен",
  "chatBackup.monthly": "Всеки месец",
  "chatBackup.monthlySub": "Веднъж месечно, докато Parley е отворен",
  "chatBackup.off": "Изключено",
  "chatBackup.offSub": "Само когато докоснете „Направи копие сега“",
  "chatBackup.videos": "Включи видеата",
  "chatBackup.videosOn": "Видеата се възпроизвеждат на нов телефон",
  "chatBackup.videosOff": "Видеата остават заключени на нов телефон",
  "chatBackup.wifi": "Копиране само по Wi-Fi",
  "chatBackup.wifiOn": "Автоматичните копия изчакват Wi-Fi",
  "chatBackup.wifiOff": "Автоматичните копия използват и мобилни данни",
  "chatBackup.settingsNote": "Резервното копие съдържа текста на съобщенията ви и ключовете към снимките, видеата и документите ви. Самите файлове остават на сървъра на Parley, шифровани, така че копието остава малко.",
  "chatBackup.protection": "Шифроване от край до край",
  "chatBackup.byKey": "Защитено с ключ за възстановяване",
  "chatBackup.byKeySub": "Отваря се с вашия 64-цифрен ключ",
  "chatBackup.byPasskey": "Защитено с ключ за достъп",
  "chatBackup.byPasskeySub": "Отваря се с отпечатъка, лицето или заключването на екрана ви",
  "chatBackup.protectionNote": "Parley не може да отвори резервното ви копие или да нулира ключа му. Без вашия ключ или ключ за достъп копието не може да бъде възстановено.",
  "chatBackup.changeTitle": "Промяна на защитата",
  "chatBackup.changeKey": "Смени ключа за възстановяване",
  "chatBackup.changeKeySub": "Получете нов ключ. Старият спира да работи.",
  "chatBackup.usePasskey": "Използвай ключ за достъп",
  "chatBackup.usePasskeySub": "Отключвайте го с отпечатъка, лицето или заключването на екрана",
  "chatBackup.useKey": "Използвай ключ за възстановяване",
  "chatBackup.useKeySub": "64-цифрен ключ, който работи на всеки телефон",
  "chatBackup.changeNote": "Резервното ви копие се шифрира наново веднага. Старата защита спира да работи, щом това приключи.",
  "chatBackup.restoreRow": "Възстанови от резервно копие",
  "chatBackup.restoreRowSub": "Върнете съобщения от резервното копие на това устройство",
  "chatBackup.fileGroup": "Файл с резервно копие",
  "chatBackup.fileRow": "Файл с резервно копие",
  "chatBackup.turnOff": "Изключи резервното копиране",
  "chatBackup.turnOffSub": "Изтрива резервното ви копие от сървъра на Parley",
  "chatBackup.turnOffTitle": "Да изключите ли резервното копиране на чатовете?",
  "chatBackup.turnOffBody": "Резервното ви копие се изтрива от сървъра на Parley веднага. Съобщенията на устройствата ви остават.",
  "chatBackup.turnOffAction": "Изключи",
  "chatBackup.turnedOff": "Резервното копиране на чатовете е изключено. Резервното ви копие беше изтрито.",
  "chatBackup.protectTitle": "Защитете резервното си копие",
  "chatBackup.protectBody": "Изберете какво отваря резервното ви копие. Parley не може да го отвори и не може да го нулира вместо вас.",
  "chatBackup.passkeyOption": "Ключ за достъп",
  "chatBackup.passkeyOptionSub": "Отпечатъкът, лицето или заключването на екрана ви. Най-добре, когато ключовете ви за достъп се местят с вас на нов телефон.",
  "chatBackup.passkeyNo": "Този браузър не може да заключи резервно копие с ключ за достъп.",
  "chatBackup.keyOption": "64-цифрен ключ за възстановяване",
  "chatBackup.keyOptionSub": "Запишете го или го пазете в мениджър на пароли. Работи на всеки телефон.",
  "chatBackup.recommended": "Препоръчително",
  "chatBackup.continue": "Продължи",
  "chatBackup.keyTitle": "Вашият ключ за възстановяване",
  "chatBackup.keyBody": "Запишете го или го запазете на сигурно място, далеч от този телефон. Ще ви трябва, за да възстановите чатовете си, а Parley не може да го покаже отново.",
  "chatBackup.keyAria": "Ключ за възстановяване, 16 групи по 4 цифри",
  "chatBackup.copy": "Копирай",
  "chatBackup.copied": "Ключът е копиран. Поставете го на сигурно място.",
  "chatBackup.download": "Запази като файл",
  "chatBackup.saved": "Запазих го",
  "chatBackup.group": "Група {n}",
  "chatBackup.groupDigits": "Група {n}: {digits}",
  "chatBackup.confirmTitle": "Потвърдете ключа си",
  "chatBackup.confirmBody": "Въведете групи {a} и {b} от ключа си за възстановяване, за да сте сигурни, че го имате.",
  "chatBackup.confirmWrong": "Това не съвпада с ключа ви. Проверете тези две групи и опитайте отново.",
  "chatBackup.showAgain": "Покажи ключа",
  "chatBackup.confirm": "Включи резервното копиране",
  "chatBackup.confirmChange": "Използвай новия ключ",
  "chatBackup.passkeyWaiting": "Използвайте ключа си за достъп, за да заключите резервното копие…",
  "chatBackup.passkeyName": "Резервно копие на чатовете",
  "chatBackup.keyFileTitle": "Резервно копие на чатовете в Parley: ключ за възстановяване за @{handle}",
  "chatBackup.keyFileNote": "Пазете това на сигурно място, далеч от телефона си. Отваря резервното копие на чатовете ви, а Parley не може да го нулира.",
  "chatBackup.restoreTitle": "Възстановяване на чатовете",
  "chatBackup.restoreFrom": "Резервно копие от {when}",
  "chatBackup.restoreSize": "{size}, направено на {device}",
  "chatBackup.restoreBody": "Въведете ключа за възстановяване, който сте запазили при включването на резервното копиране.",
  "chatBackup.restorePasskeyBody": "Това резервно копие е заключено с ключ за достъп. Използвайте го, за да възстановите чатовете си.",
  "chatBackup.keyLabel": "Ключ за възстановяване",
  "chatBackup.keyPlaceholder": "64 цифри",
  "chatBackup.keyCount": "{count} от 64 цифри",
  "chatBackup.restore": "Възстанови",
  "chatBackup.restorePasskey": "Възстанови с ключ за достъп",
  "chatBackup.notNow": "Не сега",
  "chatBackup.checking": "Проверка на ключа…",
  "chatBackup.downloading": "{got} от {total}",
  "chatBackup.restoring": "Възстановяване… {percent}",
  "chatBackup.restoredTitle": "Чатовете са възстановени",
  "chatBackup.restored_one": "{count} съобщение се върна от резервното ви копие.",
  "chatBackup.restored_other": "{count} съобщения се върнаха от резервното ви копие.",
  "chatBackup.restoredNone": "Всичко от резервното ви копие вече беше на това устройство.",
  "chatBackup.restoredNote": "Съобщение, пристигнало след {when}, показва „Чакаме това съобщение“, докато не докоснете „Поискай отново“, за да го изпрати отново телефонът на подателя.",
  "chatBackup.close": "Готово",
  "chatBackup.unlockTitle": "Резервно копиране от това устройство",
  "chatBackup.unlockBody": "Въведете ключа си за възстановяване веднъж, за да може това устройство да прави резервните ви копия.",
  "chatBackup.unlockPasskeyBody": "Използвайте ключа си за достъп веднъж, за да може това устройство да прави резервните ви копия.",
  "chatBackup.unlock": "Продължи",
  "chatBackup.unlockPasskey": "Използвай ключ за достъп",
  "chatBackup.offerOther": "Можете да одобрите това устройство и от телефон или компютър, на който сте влезли.",
  "back": "Назад към настройките",
  "title": "Настройки",
  "section.account": "Акаунт",
  "section.privacy": "Поверителност",
  "section.devices": "Свързани устройства",
  "section.chats": "Чатове",
  "section.notifications": "Известия",
  "section.appearance": "Appearance preferences",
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
  "twoStep.setupText": "Добавете този ключ към приложение за удостоверяване, после въведете шестцифрения код, който показва.",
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
  "privacy.lastSeenNote": "Ако изберете „Никой“, и вие няма да виждате кога други хора са били последно онлайн.",
  "privacy.photo": "Профилна снимка",
  "privacy.photoQuestion": "Кой може да вижда профилната ви снимка",
  "privacy.about": "За мен",
  "privacy.aboutQuestion": "Кой може да вижда реда ви „За мен“",
  "privacy.groups": "Групи",
  "privacy.groupsQuestion": "Кой може да ви добавя в групи",
  "privacy.groupsNote": "Който не може да ви добави, може вместо това да ви изпрати връзка за присъединяване.",
  "privacy.calls": "Обаждания",
  "privacy.callFiltering": "Обаждания от непознати хора",
  "privacy.callFilteringNote": "Обажданията от контактите ви винаги звънят.",
  "privacy.filterNever": "Звъни както обикновено",
  "privacy.filterNeverSub": "Обажданията от всеки, който може да ви се обади, звънят нормално.",
  "privacy.filterAsk": "Питай защо се обаждат",
  "privacy.filterAskSub": "Те казват кои са и защо се обаждат, преди да звънне.",
  "privacy.silenceCalls": "Заглушавай непознатите обаждащи се",
  "privacy.silenceCallsSub": "Не звънят и се показват като пропуснати обаждания.",
  "privacy.protectIp": "Защита на IP адреса при обаждания",
  "privacy.protectIpSub": "Обажданията минават през релето на Parley, така че IP адресът ви остава скрит.",
  "privacy.cameraEffects": "Разрешавай ефекти за камерата",
  "privacy.cameraEffectsSub": "Филтри и фонове във видеообажданията.",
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
  "chats.timerNote": "Всеки чат може да променя собствения си таймер от екрана си с информация.",
  "chats.archive": "Архив",
  "chats.keepArchived": "Запазвай архивираните чатове",
  "chats.keepArchivedOn": "Новите съобщения не ги изваждат от архива",
  "chats.keepArchivedOff": "Новите съобщения ги връщат",
  "chats.showUpdates": "Показване на актуализации",
  "chats.showUpdatesOn": "Актуализациите се показват в списъка с чатове",
  "chats.showUpdatesOff": "Актуализациите са скрити от списъка с чатове",
  "chats.links": "Връзки",
  "chats.linkPreviews": "Преглед на връзки",
  "chats.linkPreviewsOn": "Карти за уеб връзки в чатовете",
  "chats.linkPreviewsOff": "Без карти и без извличане на връзките, които изпращате",
  "chats.voiceTranscripts": "Транскрипции на гласови съобщения",
  "chats.voiceTranscriptsOn": "Гласовите съобщения получават написана версия, която се изпраща заедно с тях.",
  "chats.voiceTranscriptsOff": "Гласовите съобщения се изпращат без написана версия.",
  "chats.voiceTranscriptsNote": "Chrome и Edge изпращат аудиото към своята услуга за разпознаване на реч. Другите браузъри не изпращат текст.",
  "chats.linkPreviewsNote": "Сървърът на Parley зарежда всяка връзка веднъж, за да направи нейната карта.",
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
  "locked.note": "Заключването на чата скрива чатовете от екраните ви, а известията им не показват имена или текст. Заключените чатове са шифровани от край до край като всеки друг чат; ПИН кодът само ги скрива на това устройство.",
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
  "notify.testAlert": "Изпрати тестово известие",
  "notify.testAlertSub": "Изпраща по едно на всяко от устройствата ви",
  "notify.testAlertOff": "Първо включете известията по-горе",
  "notify.testAlertSend": "Изпрати",
  "notify.testSent": "Тестовото известие е изпратено. Трябва да пристигне след няколко секунди.",
  "notify.testNone": "Все още няма устройство, настроено за известия.",
  "notify.testBody": "Известията работят на това устройство.",
  "notify.blocked": "Блокирани в настройките на сайтовете на браузъра ви",
  "notify.closedUnsupported": "Този браузър не може да показва известия, когато Parley е затворен",
  "notify.messages": "Съобщения",
  "notify.messagesSub": "Нови съобщения в чатове между двама",
  "notify.groups": "Групи",
  "notify.groupsSub": "Нови съобщения в групи и обяви",
  "notify.calls": "Обаждания",
  "notify.callsSub": "Входящи гласови и видео обаждания",
  "clockOff": "Часовникът на устройството ви е с {minutes} минути разлика, затова времената на изпращаните от вас съобщения може да са грешни. Включете автоматичната дата и час в настройките на устройството.",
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
  "appLock.biometric": "Отключване с пръстов отпечатък или лице",
  "appLock.useBiometric": "Използвай пръстов отпечатък или лице",
  "appLock.biometricReason": "Отключи Parley",
  "import.media.clear": "Изчисти медията",
  "import.media.clearTitle": "Да се изтрият ли медиите от всички ваши устройства?",
  "import.media.clearText": "Снимките, видеата и файловете в този чат ще бъдат премахнати от всичките ви устройства. Съобщенията остават.",
  "import.media.clearConfirm": "Изчисти медията",
  "import.media.cleared": "Медиите са изтрити",
  "chats.callLog": "История на обажданията",
  "chats.fullQuality": "Изпращай снимките с пълно качество",
  "chats.fullQualitySub": "Снимките запазват размера и детайлите си",
  "chats.callLogOff": "Историята на обажданията се пази, докато не бъде изтрита",
  "chats.callLogOn": "Записите за обаждания се изтриват след {length}",
  "chats.callLogNote": "По-старите обаждания се изтриват автоматично.",
  "notify.reactions": "Реакции",
  "notify.reactionsSub": "Когато някой реагира на вашето съобщение",
  "notify.previews": "Показвай преглед",
  "notify.previewsSub": "Показвай текста на новите съобщения в известието",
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
  "tone.silent": "Безшумно",
  "tone.silentHint": "Без звук",
  "storage.saved": "Запазено за вашия акаунт",
  "storage.chats": "Чатове",
  "storage.texts": "Текстови съобщения",
  "storage.media": "Снимки, гласови съобщения и стикери",
  "storage.documents": "Документи",
  "storage.none": "Няма",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "Статуси",
  "storage.statusesValue": "{mine} ваши · {others} от други",
  "storage.calls": "Записи в историята на обажданията",
  "storage.note": "Чатовете живеят на сървъра на Parley, затова всяко устройство, на което влезете, ги показва.",
  "storage.sent": "Изпратени",
  "storage.received": "Получени",
  "storage.mediaSent": "Изпратени снимки, видеа, гласови съобщения и файлове",
  "storage.mediaReceived": "Получени снимки, видеа, гласови съобщения и файлове",
  "storage.lessData": "Използвай по-малко данни за обажданията",
  "storage.lessDataOn": "По-ниско качество, по-малко данни",
  "storage.lessDataOff": "Пълно качество",
  "storage.lessDataNote": "Намалява качеството на обажданията, за да използват по-малко мобилни данни.",
  "storage.usage": "Мрежово използване",
  "storage.usageNote": "Броено от {date}. Обажданията не са включени.",
  "storage.resetUsage": "Нулирай статистиката",
  "storage.power": "Икономия на енергия",
  "storage.powerOff": "Изключено",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Автоматично",
  "storage.powerNote": "Спира повечето движение и изображения, така че Parley да използва по-малко батерия.",
  "storage.powerAutoNote": "Включва се сам, докато батерията е под {percent} и не се зарежда.",
  "storage.powerAutoNow": "Включено сега: батерията е на {percent}.",
  "storage.powerAutoUnknown": "Този браузър не съобщава колко е заредена батерията, затова „Автоматично“ остава изключено тук.",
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
  "help.setupSub": "Вашето име и снимка, чатове за импортиране и известия",
  "help.shortcutsSub": "Търсене, нов чат, архив, изпращане",
  "help.questions": "Често задавани въпроси",
  "help.q1": "Как да намеря някого?",
  "help.a1": "Докоснете бутона за нов чат в Чатове и търсете по име, потребителско име или телефонен номер. Някой се появява само ако има акаунт в Parley.",
  "help.q2": "Как да създам група?",
  "help.a2": "Докоснете бутона за нов чат, изберете Нова група, изберете хора и после ѝ дайте име.",
  "help.q3": "Какво са общностите?",
  "help.a3": "Общността съдържа канал за обяви, в който публикуват само нейните администратори, и всички групи, които членовете ѝ създават. Присъединете се към общност от Общности.",
  "help.q4": "Как работят насрочените обаждания?",
  "help.a4": "Отворете Обаждания и докоснете Насрочи или докоснете Насрочи в информацията за някого. Изберете с кого, ден и час. Parley ви напомня пет минути преди това, а обаждането започва от картата си в Предстоящи.",
  "help.q5": "Как работят груповите обаждания?",
  "help.a5": "Докоснете бутона за обаждане в група. Гласово или видео обаждане звъни на всички свободни в групата; гласовият чат не звъни на никого и другите се включват, когато поискат. Всеки в групата може да се включи в текущо обаждане от банера в горната част на чата. До 64 души.",
  "help.q6": "Как да скрия чат?",
  "help.a6": "Отворете екрана му с информация и включете Заключване на чата. Чатът се премества в Заключени чатове в горната част на Чатове, които се отварят с вашия ПИН.",
  "help.version": "Parley {version}", // en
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
  "privacy.seenNote": "„Моите контакти“ са хора, с които сте си писали или говорили.",
  "privacy.everyoneSub": "Всеки в Parley",
  "privacy.contactsSub": "Хора, с които сте писали или сте се обаждали",
  "privacy.hiddenSub": "Скрито от всички",
  "privacy.noAddSub": "Никой не може да ви добави",
  "privacy.photoNote": "Хората, които не могат да видят снимката ви, виждат инициалите ви.",
  "privacy.blockedTitle": "Блокирани",
  "privacy.blockedNote": "Блокираните хора не могат да ви пишат, да ви се обаждат и да виждат профила ви.",
  "privacy.howToBlock": "За да блокирате някого, отворете информацията за чата му.",
  "privacy.unblock": "Отблокирай",
  "privacy.unblockName": "Отблокирай {name}",
  "notify.style": "Стил на известията",
  "home.invite": "Покани приятел",
  "home.inviteSub": "Изпрати на някого връзката към Parley",
  "home.inviteText": "Включи се в Parley с мен",
  "help.feedbackSub": "Кажете на екипа какво работи и какво не",
  "help.privacy": "Декларация за поверителност",
  "help.privacySub": "Как Parley работи с вашите данни",
  "section.manageStorage": "Управление на хранилището",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "Когато е изключено, снимките се смаляват преди изпращане.",
  "storage.device": "На това устройство",
  "storage.manage": "Управление на хранилището",
  "storage.manageSub": "{size} медия на това устройство",
  "storage.manageSubNone": "Още няма медия на това устройство",
  "storage.network": "Мрежа",
  "autoDownload.title": "Автоматично изтегляне на медия",
  "autoDownload.mobile": "При мобилни данни",
  "autoDownload.wifi": "При връзка с Wi-Fi",
  "autoDownload.none": "Без медия",
  "autoDownload.all": "Цялата медия",
  "autoDownload.photos": "Снимки",
  "autoDownload.audio": "Аудио",
  "autoDownload.videos": "Видеа",
  "autoDownload.documents": "Документи",
  "autoDownload.audioSub": "Гласови съобщения и аудиофайлове",
  "autoDownload.documentsSub": "Пазят се на това устройство, затова се отварят веднага",
  "autoDownload.note": "Вашата собствена медия винаги се показва. Компютрите винаги се считат за Wi-Fi.",
  "autoDownload.sheetNote": "Отметнатото се изтегля само в тази мрежа. Всичко останало чака докосване.",
  "quality.title": "Качество на качваната медия",
  "quality.row": "Снимки и видеа",
  "quality.standard": "Стандартно качество",
  "quality.standardSub": "По-малки и по-бързи за изпращане, най-подходящо за мобилни данни",
  "quality.hd": "HD качество",
  "quality.hdSub": "По-ясно и около четири пъти по-голямо",
  "quality.note": "Всяка снимка и видео може да мине и по другия начин: докоснете HD, преди да я изпратите.",
  "manage.onDevice": "Медия на това устройство",
  "manage.legendMedia": "Медия",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Хранилище, което този браузър дава на Parley: {media} медия, {other} други данни, {free} свободно",
  "manage.honest": "Изтриването тук освобождава място само на това устройство. Файловете се изтеглят отново, когато ги отворите.",
  "manage.review": "Прегледай и изтрий елементи",
  "manage.large": "По-големи от 5 MB",
  "manage.chats": "Чатове",
  "manage.statuses": "Актуализации на статуса",
  "manage.other": "Other media",
  "manage.otherSub": "От чатове, които този браузър не е отварял напоследък",
  "manage.count_one": "{count} файл · {size}",
  "manage.count_other": "{count} файла · {size}",
  "manage.files_one": "{count} файл",
  "manage.files_other": "{count} файла",
  "manage.emptyTitle": "Тук още няма нищо запазено",
  "manage.emptyText": "Медията, която отваряте, се пази на това устройство и никога не се изтегля два пъти.",
  "manage.sort": "Подреди",
  "manage.largest": "Най-големи",
  "manage.newest": "Най-нови",
  "manage.selectAll": "Избери всички",
  "manage.selectNone": "Не избирай нищо",
  "manage.selected_one": "Избрани: {count} · {size}",
  "manage.selected_other": "Избрани: {count} · {size}",
  "manage.delete": "Изтрий от това устройство",
  "manage.deleteTitle_one": "Да се изтрие ли {count} файл от това устройство?",
  "manage.deleteTitle_other": "Да се изтрият ли {count} файла от това устройство?",
  "manage.deleteBody": "Остават в чата. Изтеглят се отново от сървъра на Parley, когато ги отворите.",
  "manage.freeUp": "Освободи място",
  "manage.freeUpTitle": "Да освободите ли {size}?",
  "manage.freeUpBody": "Съобщенията остават. Снимките, видеата, гласовите съобщения и документите на този чат излизат от това устройство и се изтеглят отново, когато ги отворите.",
  "manage.freed": "Освободени {size}",
  "manage.pick": "Избери {name}",
  "manage.chatEmpty": "Нищо от този чат не е на това устройство",
  "manage.back": "Назад към Управление на хранилището",
  "manage.file": "Файл",
  "section.payments": "Плащания",
  "home.paymentsSub": "Вашият UPI ID за искания за плащане",
  "payments.yourId": "Вашият UPI ID",
  "payments.idLabel": "UPI ID", // en
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "Въведете UPI ID като name@bank.",
  "payments.nameLabel": "Име, показвано на платците",
  "payments.sealedNote": "Шифровано за вашите устройства. Другите го виждат само на платежните карти, които им изпращате.",
  "payments.saved": "UPI ID е запазен",
  "payments.cantSave": "Това устройство още не може да го запази. Отворете Parley на друго от устройствата си и опитайте отново.",
  "payments.emptyTitle": "Добавете своя UPI ID",
  "payments.emptyBody": "За да могат хората да ви плащат от искане за плащане в собственото си UPI приложение. Шифровано е за вашите устройства; другите го виждат само на картите, които им изпращате.",
  "payments.add": "Добави UPI ID",
  "payments.change": "Промени UPI ID",
  "payments.shownAs": "Показва се като {name}",
  "payments.idNote": "Исканията за плащане, които изпращате, носят този UPI ID, шифрован в картата.",
  "payments.showQr": "Покажи моя UPI QR",
  "payments.showQrSub": "Код, който всеки може да сканира, за да ви плати",
  "payments.qrLabel": "UPI QR код за плащане на {name}",
  "payments.qrScan": "Сканирайте с което и да е UPI приложение, за да платите",
  "payments.remove": "Премахни UPI ID",
  "payments.removeTitle": "Да премахнете ли своя UPI ID?",
  "payments.removeBody": "Премахва се от всичките ви устройства. Картите, които вече сте изпратили, запазват UPI ID, който носят.",
  "payments.lockedTitle": "Запазено на другите ви устройства",
  "payments.lockedSub": "Шифровано, за да го четат само вашите устройства",
  "payments.lockedNote": "Показва се тук, щом някое от другите ви устройства с отворен Parley изпрати ключа на това.",
  "payments.lockedForm": "Запазеният ви UPI ID е шифрован за другите ви устройства и още не може да се прочете тук. Отворете Parley на някое от тях или го въведете тук.",
  "payments.howTitle": "Как работят плащанията",
  "payments.how1": "„Прикачи → Плащане“ в чат поиска пари от някого, разделя сметка в група или плаща на някого. „Плати с UPI“ отваря собственото UPI приложение на платеца с попълнена сума; на компютър показва UPI QR код за сканиране.",
  "payments.how2": "Parley не премества пари и не вижда плащания. „Платено“ и „Получено“ са това, което хората докосват върху картата, затова проверете UPI приложението или банката си, за да сте сигурни.",
  "payments.how3": "Картите са шифровани от край до край: сървърът никога не вижда сумата, бележката или чий да е UPI ID.",
  "import.auto": "Всеки чат във файла се импортира наведнъж. Parley намира името ви във всеки от тях.",
  "import.source.whatsapp": "Изберете експортирания .zip или .txt",
  "import.source.telegram": "Изберете експортирания result.json",
  "chatBackup.downloaded": "Изтеглено",
  "chats.callLogKeep": "Пази, докато не бъде изтрито",
  "chats.callLogKeepSub": "Обажданията остават, докато не ги изтриете.",
  "chats.callLogDay": "1 ден",
  "chats.callLogDaySub": "Обажданията се изтриват след един ден.",
  "chats.callLogWeek": "1 седмица",
  "chats.callLogWeekSub": "Обажданията се изтриват след една седмица.",
  "chats.callLogQuarter": "3 месеца",
  "chats.callLogQuarterSub": "Обажданията се изтриват след три месеца.",
  "data.downloadAction": "Изтегли",
  "data.started": "Изтеглянето започна",
  "data.preparing": "Подготовка на изтеглянето",
  "notify.status": "Статус",
  "notify.statusSub": "Известия, когато някой ви спомене в актуализация на статуса",
  "notify.outgoingSound": "Звук за изходящи съобщения",
  "notify.outgoingSoundSub": "Възпроизвежда тона на чата, когато изпратите съобщение",
  "security.title": "Сигурност",
  "security.notify": "Известия за сигурност",
  "appearance.themeAuto": "Автоматично",
  "appearance.themeNote": "„Автоматично“ следва светлата или тъмната настройка на телефона ви.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "Получавайте известие на другите си устройства, когато акаунтът ви влезе от ново място.",
  "security.alertTitle": "Нов вход във вашия акаунт",
  "security.alertBody": "{device}. Ако не сте били вие, излезте от него в Настройки → Свързани устройства.",
  "strict.group": "Строг режим",
  "strict.title": "Строг режим",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "За всеки, който може да бъде мишена: журналисти, активисти, публични личности или човек, който е тормозен.",
  "strict.onNote": "Настройките, които е променил, се задържат, докато е включен. Изключването ги връща както са били.",
  "strict.held": "Строгият режим задава това. Изключете го, за да го промените.",
  "strict.heldShort": "Изключено, докато строгият режим е включен",
  "strict.askTitle": "Да включите ли строгия режим?",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "Известията за сигурност остават включени",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "Включи",
  "strict.turnedOn": "Строгият режим е включен",
  "strict.turnedOff": "Строгият режим е изключен. Настройките ви са върнати както бяха.",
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
