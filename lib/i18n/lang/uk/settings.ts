import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const uk: Translation<typeof en> = {
  "appLock.biometric": "Розблокувати відбитком пальця або обличчям",
  "appLock.useBiometric": "Використовувати відбиток пальця або обличчя",
  "appLock.biometricReason": "Розблокувати Parley",
  "import.media.clear": "Очистити медіа",
  "import.media.clearTitle": "Видалити медіа з усіх ваших пристроїв?",
  "import.media.clearText": "Фото, відео та файли в цьому чаті буде видалено з усіх ваших пристроїв. Повідомлення залишаться.",
  "import.media.clearConfirm": "Очистити медіа",
  "import.media.cleared": "Медіа видалено",
  "import.contacts.title": "Контакти з файлу",
  "import.contacts.text": "Використайте файл контактів (.vcf) з телефона, iCloud або Google Contacts.",
  "import.contacts.choose": "Виберіть файл контактів",
  "import.contacts.count_one": "{count} контакт з номером",
  "import.contacts.count_few": "{count} контакти з номером",
  "import.contacts.count_many": "{count} контактів з номером",
  "import.contacts.count_other": "{count} контакту з номером",
  "import.contacts.find": "Знайти в Parley",
  "import.contacts.error": "У цьому файлі немає контактів з номером.",
  "import.row.title": "Імпорт чатів",
  "import.row.sub": "Перенесіть чати з WhatsApp або Telegram",
  "import.title": "Імпортовані чати",
  "import.empty.title": "Немає імпортованих чатів",
  "import.empty.text": "Імпортовані чати шифруються наскрізно. Вони відображаються на всіх ваших пристроях, а Parley не може їх прочитати.",
  "import.count_one": "{count} повідомлення",
  "import.count_few": "{count} повідомлення",
  "import.count_many": "{count} повідомлень",
  "import.count_other": "{count} повідомлення",
  "import.files_one": "{count} файл",
  "import.files_few": "{count} файли",
  "import.files_many": "{count} файлів",
  "import.files_other": "{count} файлу",
  "import.choose": "Вибрати файл",
  "import.another": "Вибрати інший файл",
  "import.reading": "Читання файлу…",
  "import.review.title": "Виберіть, що імпортувати",
  "import.review.text": "Позначте чати для імпорту. Потім виберіть своє ім'я в кожному з них.",
  "import.review.me": "Яке ім'я ваше?",
  "import.review.notSure": "Не впевнений",
  "import.review.import_one": "Імпортувати {count} чат",
  "import.review.import_few": "Імпортувати {count} чати",
  "import.review.import_many": "Імпортувати {count} чатів",
  "import.review.import_other": "Імпортувати {count} чату",
  "import.review.none": "Виберіть чат",
  "import.saving": "Імпорт… {done} з {total}",
  "import.done.title": "Чати імпортовано",
  "import.done.text": "Вони вже тут і з'являтимуться на ваших інших пристроях під час синхронізації.",
  "import.missing_one": "{count} файл не було в експорті, тому його не можна показати.",
  "import.missing_few": "{count} файли не були в експорті, тому їх не можна показати.",
  "import.missing_many": "{count} файлів не було в експорті, тому їх не можна показати.",
  "import.missing_other": "{count} файлу не було в експорті, тому його не можна показати.",
  "import.error.notExport": "Це не експорт із WhatsApp чи Telegram.",
  "import.error.read": "Parley не зміг прочитати цей файл.",
  "import.viewer.note": "Наскрізне шифрування. Parley не може прочитати ці чати, але вони відображаються на всіх ваших пристроях.",
  "import.syncing": "Надсилання на ваші інші пристрої…",
  "import.media.missing": "Немає в експорті",
  "import.media.open": "Відкрити",
  "import.remove": "Видалити чат",
  "import.remove.title": "Видалити цей чат?",
  "import.remove.text": "Його буде видалено з цього пристрою та ваших інших пристроїв. Ваш файл експорту не змінюється.",
  "import.remove.confirm": "Видалити",
  "import.how.title": "Як експортувати",
  "import.how.whatsapp": "У WhatsApp відкрийте чат і виберіть «Експорт чату». Виберіть «Включити медіа», щоб перенести фото та голосові повідомлення, потім збережіть файл.",
  "import.how.telegram": "У Telegram Desktop виберіть «Експортувати історію чату» і оберіть JSON. Потім виберіть цей файл тут.",
  "chats.showUpdates": "Показати оновлення",
  "chats.showUpdatesOn": "Оновлення відображаються у вашому списку чатів",
  "chats.showUpdatesOff": "Оновлення приховані зі списку чатів",
  "notify.testAlert": "Надіслати тестове сповіщення",
  "notify.testAlertSub": "Надсилається по одному на кожен ваш пристрій",
  "notify.testAlertOff": "Спершу увімкніть сповіщення вгорі",
  "notify.testAlertSend": "Надіслати",
  "notify.testSent": "Тестове сповіщення надіслано. Воно має надійти за кілька секунд.",
  "notify.testNone": "Жодного пристрою ще не налаштовано для сповіщень.",
  "notify.testBody": "Сповіщення працюють на цьому пристрої.",
  "privacy.messagesQuestion": "Хто може писати вам",
  "privacy.messagesNote": "Someone who can’t message you is told when they try to start a chat.", // en
  "privacy.noMessagesSub": "Ніхто не може почати з вами чат",
  "backup.sub": "Зберігайте повідомлення у файлі, який відкриває лише ваша парольна фраза",
  "backup.saveTitle": "Зберегти резервну копію",
  "backup.saveBody": "Parley записує в один файл повідомлення, які цей браузер уже прочитав, і шифрує його вашою парольною фразою. Parley не зберігає цей файл. Якщо ви втратите парольну фразу, резервну копію не можна буде відкрити.",
  "backup.passphrase": "Парольна фраза",
  "backup.again": "Введіть ще раз",
  "backup.save": "Зберегти резервну копію",
  "backup.saving": "Створюємо резервну копію…",
  "backup.saved_one": "Резервну копію збережено: {count} повідомлення.",
  "backup.saved_few": "Резервну копію збережено: {count} повідомлення.",
  "backup.saved_many": "Резервну копію збережено: {count} повідомлень.",
  "backup.saved_other": "Резервну копію збережено: {count} повідомлень.",
  "backup.restoreTitle": "Відновити резервну копію",
  "backup.restoreBody": "Виберіть файл резервної копії та введіть його парольну фразу. Повідомлення повернуться в цей браузер, а сторінку буде перезавантажено.",
  "backup.file": "Файл резервної копії",
  "backup.restore": "Відновити",
  "backup.restoring": "Відновлюємо…",
  "backup.restored_one": "Відновлено {count} повідомлення. Перезавантажуємо…",
  "backup.restored_few": "Відновлено {count} повідомлення. Перезавантажуємо…",
  "backup.restored_many": "Відновлено {count} повідомлень. Перезавантажуємо…",
  "backup.restored_other": "Відновлено {count} повідомлень. Перезавантажуємо…",
  back: "Назад до налаштувань",
  title: "Налаштування",
  "section.account": "Обліковий запис",
  "section.privacy": "Приватність",
  "section.devices": "Під’єднані пристрої",
  "section.chats": "Чати",
  "section.notifications": "Сповіщення",
  "section.appearance": "Appearance preferences", // en
  "section.accessibility": "Доступність",
  "section.storage": "Ваші дані",
  "section.help": "Довідка та про застосунок",
  "section.notFound": "Не знайдено",
  "section.missing": "Такої сторінки налаштувань не існує.",
  "appearance.theme": "Тема",
  "appearance.themeLight": "Світла",
  "appearance.themeDark": "Темна",
  "appearance.languageHint": "Меню та написи змінюються одразу. Повідомлення залишаються мовою, якою їх написано.",
  "home.aboutEmpty": "Додайте рядок про себе",
  "home.accountSub": "Фото, ім’я, ім’я користувача, телефон, пароль, ваші дані",
  "home.privacySub": "Востаннє в мережі, фото, опис, групи, статус, підтвердження прочитання, заблоковані люди",
  "home.devicesSub": "Де ви ввійшли, під’єднати новий пристрій",
  "home.chatsSub": "Нові чати, архів, медіа, чати під замком",
  "home.notificationsSub": "Повідомлення, групи, дзвінки, сигнал повідомлень",
  "home.accessibilitySub": "Рух, розмір тексту, контрастність",
  "home.helpSub": "Запитання, клавіатурні скорочення, чого Parley ще не вміє",
  "home.signOut": "Вийти",
  "home.signingOut": "Виходимо…",
  "home.signOutTitle": "Вийти з Parley?",
  "home.signOutBody": "Цей браузер забуде ваші чати та ключі. Ви можете ввійти знову будь-коли.",
  "home.signOutAction": "Вийти",
  "home.signedInAs": "Ви ввійшли як {handle}",
  "account.photoUpdated": "Фото профілю оновлено",
  "account.photoRemoved": "Фото профілю видалено",
  "account.name": "Ім’я",
  "account.about": "Опис",
  "account.saveProfile": "Зберегти профіль",
  "account.profileSaved": "Профіль збережено",
  "account.saving": "Зберігаємо…",
  "profile.editName": "Змінити ім’я",
  "profile.editAbout": "Змінити опис",
  "profile.addAbout": "Додайте рядок про себе",
  "profile.hint": "Торкніться імені, рядка про себе або банера, щоб їх змінити.",
  "profile.bannerUpdated": "Банер оновлено",
  "profile.bannerRemoved": "Банер видалено",
  "bump.open": "Зіткнути телефони, щоб поділитися",
  "bump.title": "Поділитися зіткненням телефонів",
  "bump.listenTitle": "Торкніться телефонами один одного",
  "bump.timeout": "Жоден телефон не був достатньо близько",
  "bump.again": "Спробувати знову",
  "bump.noSound": "Цей браузер не може ділитися звуком",
  "bump.micOff": "Дозвольте доступ до мікрофона для Parley, щоб зіткнення працювало",
  "bump.save": "Зберегти контакт",
  "bump.notNow": "Не зараз",
  "bump.saved": "Збережено в контактах",
  "username.title": "Ім’я користувача",
  "username.changed": "Тепер ваше ім’я користувача: {handle}",
  "username.wait": "Ви нещодавно змінювали ім’я користувача. Змінити його знову можна буде {date}.",
  "username.invalid": "Використовуйте від 3 до 24 малих літер, цифр, крапок або підкреслень.",
  "username.rules": "Від 3 до 24 малих літер, цифр, крапок або підкреслень. Змінювати ім’я користувача можна раз на 14 днів.",
  "username.change": "Змінити ім’я користувача",
  "phone.title": "Номер телефону",
  "phone.placeholder": "Необов’язково, наприклад +380 50 000 00 00",
  "phone.hint": "Люди можуть знайти вас за номером, коли шукають у Parley. Ваш номер ніколи не показується в результатах пошуку.",
  "phone.save": "Зберегти номер",
  "phone.saved": "Номер телефону збережено",
  "phone.removed": "Номер телефону видалено",
  "password.title": "Пароль",
  "password.mismatch": "Нові паролі не збігаються.",
  "password.changed": "Пароль змінено. Інші пристрої вийшли з облікового запису.",
  "password.current": "Поточний пароль",
  "password.newPlaceholder": "Новий пароль (не менше {min} символів)",
  "password.new": "Новий пароль",
  "password.againPlaceholder": "Введіть новий пароль ще раз",
  "password.confirm": "Підтвердьте новий пароль",
  "password.changing": "Змінюємо…",
  "password.change": "Змінити пароль",
  "twoStep.title": "Двоетапна перевірка",
  "passkeys.title": "Ключі доступу",
  "passkeys.intro": "Входьте за відбитком пальця, обличчям або блокуванням екрана замість пароля.",
  "passkeys.none": "Ключів доступу ще немає.",
  "passkeys.addedOn": "Додано {date}",
  "passkeys.lastUsed": "Востаннє використано {date}",
  "passkeys.neverUsed": "Ще не використовувався",
  "passkeys.namePlaceholder": "Назвіть цей ключ доступу",
  "passkeys.add": "Додати ключ доступу",
  "passkeys.remove": "Видалити",
  "passkeys.removeTitle": "Видалити цей ключ доступу?",
  "passkeys.removeText": "Ви більше не зможете ввійти з його допомогою.",
  "passkeys.removed": "Ключ доступу видалено",
  "passkeys.added": "Ключ доступу додано",
  "passkeys.unsupported": "Цей браузер не може використовувати ключі доступу.",
  "passkeys.defaultName": "Ключ доступу",
  "twoStep.turnedOn": "Двоетапну перевірку увімкнено",
  "twoStep.turnedOff": "Двоетапну перевірку вимкнено",
  "twoStep.checking": "Перевіряємо…",
  "twoStep.onText": "Увімкнено. Для входу потрібен код із застосунку-автентифікатора.",
  "twoStep.yourPassword": "Ваш пароль",
  "twoStep.passwordLabel": "Пароль, щоб вимкнути двоетапну перевірку",
  "twoStep.turnOff": "Вимкнути",
  "twoStep.turnOffButton": "Вимкнути двоетапну перевірку",
  "twoStep.setupText": "Add this key to an authenticator app, then enter the six-digit code it shows.", // en
  "twoStep.copyKey": "Скопіювати ключ налаштування",
  "twoStep.keyCopied": "Ключ налаштування скопійовано",
  "twoStep.codePlaceholder": "Шестизначний код",
  "twoStep.codeLabel": "Код із застосунку",
  "twoStep.turnOn": "Увімкнути",
  "twoStep.offText": "Вимкнено. Додайте другий крок, щоб входити з нового пристрою.",
  "twoStep.setUp": "Налаштувати",
  "recovery.title": "Код відновлення",
  "recovery.created": "Створено новий код відновлення. Старий більше не працює.",
  "recovery.text": "Використовуйте цей код разом з іменем користувача, щоб скинути забутий пароль. Створення нового коду вимикає старий.",
  "recovery.passwordLabel": "Пароль, щоб створити новий код відновлення",
  "recovery.createCode": "Створити новий код",
  "recovery.createNew": "Створити новий код відновлення",
  "recovery.sheetTitle": "Ваш новий код відновлення",
  "recovery.sheetText": "Запишіть його й зберігайте в надійному місці. Його більше не буде показано.",
  "recovery.saved": "Код збережено",
  "data.download": "Завантажити мої дані",
  "data.downloadSub": "ZIP-архів із вашими чатами, дзвінками, статусами, налаштуваннями та медіа",
  "deleteAccount.row": "Видалити обліковий запис",
  "deleteAccount.rowSub": "Видаляє ваш профіль, чати, які ви почали, і ваші дані",
  "deleteAccount.title": "Видалити ваш обліковий запис?",
  "deleteAccount.body": "Цю дію не можна скасувати. Ви вийдете з кожної групи, ваші повідомлення буде видалено з чатів, а ваші контакти бачитимуть на вашому місці «Видалений обліковий запис».",
  "deleteAccount.name": "Видалений обліковий запис",
  "deleteAccount.passwordLabel": "Пароль, щоб видалити обліковий запис",
  "deleteAccount.keep": "Залишити обліковий запис",
  "deleteAccount.deleting": "Видаляємо…",
  "visibility.everyone": "Усі",
  "visibility.contacts": "Мої контакти",
  "visibility.nobody": "Ніхто",
  "privacy.lastSeen": "Востаннє в мережі",
  "privacy.lastSeenQuestion": "Хто бачить, коли ви востаннє були в мережі",
  "privacy.lastSeenNote": "Choosing Nobody also hides other people’s last-seen times from you.", // en
  "privacy.photo": "Фото профілю",
  "privacy.photoQuestion": "Хто бачить ваше фото профілю",
  "privacy.about": "Опис",
  "privacy.aboutQuestion": "Хто бачить ваш рядок про себе",
  "privacy.groups": "Групи",
  "privacy.groupsQuestion": "Хто може додавати вас до груп",
  "privacy.groupsNote": "Anyone who can’t add you can send you a link to join instead.", // en
  "privacy.calls": "Дзвінки",
  "privacy.silenceCalls": "Беззвучні дзвінки від невідомих",
  "privacy.silenceCallsSub": "They don’t ring and show as missed calls.", // en
  "privacy.messages": "Повідомлення",
  "privacy.readReceipts": "Підтвердження прочитання",
  "privacy.readReceiptsSub": "Сині галочки, коли ви прочитали повідомлення",
  "privacy.typing": "Індикатор набору тексту",
  "privacy.typingSub": "Дозволити людям бачити, коли ви друкуєте",
  "privacy.blocked": "Заблоковані ({count})",
  "privacy.noneBlocked": "Нікого не заблоковано",
  "privacy.unknownPerson": "Невідома людина",
  "privacy.unblocked": "Розблоковано",
  "devices.title": "Використовувати Parley в іншому браузері",
  "devices.text": "Покажіть тут код, введіть або відскануйте його там, а потім дозвольте вхід. Пароль на новому браузері не потрібен.",
  "devices.signedIn": "Ви ввійшли",
  "devices.thisDevice": "{device} · цей пристрій",
  "devices.activeNow": "Активний зараз · з {since}",
  "devices.lastActive": "Востаннє активний {when} · з {since}",
  "devices.signOut": "Вийти з пристрою: {device}",
  "devices.signedOut": "Вихід із цього пристрою виконано",
  "devices.othersTitle": "Вийти з інших пристроїв?",
  "devices.othersBody": "На всіх пристроях, крім цього, потрібно буде ввійти знову.",
  "devices.othersAction": "Вийти з інших",
  "devices.othersDone": "Вихід з інших пристроїв виконано",
  "devices.signOutAll": "Вийти з усіх інших пристроїв",
  "devices.label": "{browser} на {os}",
  "devices.browser": "Браузер",
  "devices.unknownOs": "Невідомий пристрій",
  "timer.off": "Вимкнено",
  "timer.offSub": "Повідомлення зберігаються, доки хтось їх не видалить",
  "timer.24h": "24 години",
  "timer.24hSub": "Повідомлення зникають через добу",
  "timer.7d": "7 днів",
  "timer.7dSub": "Повідомлення зникають через тиждень",
  "timer.90d": "90 днів",
  "timer.90dSub": "Повідомлення зникають через три місяці",
  "chats.display": "Відображення",
  "chats.enterSends": "Enter надсилає",
  "chats.enterSendsSub": "На комп’ютері: Enter надсилає, Shift+Enter додає рядок",
  "chats.listOpensOn": "Список чатів відкривається на",
  "chats.newChats": "Нові чати",
  "chats.timer": "Зникнення повідомлень за замовчуванням",
  "chats.timerOffSub": "Вимкнено. Нові чати зберігають свої повідомлення",
  "chats.timerOn": "Нові чати починаються з {length}",
  "chats.timerOff": "Нові чати зберігають свої повідомлення",
  "chats.timerNote": "Each chat can change its own timer from its info screen.", // en
  "chats.archive": "Архів",
  "chats.keepArchived": "Тримати чати в архіві",
  "chats.keepArchivedOn": "Нові повідомлення їх не повертають із архіву",
  "chats.keepArchivedOff": "Нові повідомлення повертають їх із архіву",
  "chats.links": "Посилання",
  "chats.linkPreviews": "Попередній перегляд посилань",
  "chats.linkPreviewsOn": "Картки для веб-посилань у чатах",
  "chats.linkPreviewsOff": "Без карток і без завантаження для посилань, які ви надсилаєте",
  "chats.voiceTranscripts": "Транскрипція голосових повідомлень",
  "chats.voiceTranscriptsOn": "Голосові повідомлення отримують текстову версію, яка надсилається разом із ними.",
  "chats.voiceTranscriptsOff": "Голосові повідомлення надсилаються без текстової версії.",
  "chats.voiceTranscriptsNote": "Chrome and Edge send the audio to their speech service. Other browsers send no text.", // en
  "chats.linkPreviewsNote": "Parley’s server fetches each link once to make its card.", // en
  "chats.history": "Історія",
  "chats.clearAll": "Очистити всі чати",
  "chats.clearAllSub": "Очищає кожен чат. Чати залишаються у вашому списку.",
  "chats.clearAllTitle": "Очистити всі чати?",
  "chats.clearAllBody": "Кожне повідомлення буде видалено з ваших чатів. Групи та контакти залишаться.",
  "chats.clearAllAction": "Очистити все",
  "chats.cleared": "Усі чати очищено",
  "locked.count_one": "{count} чат під замком, відкривається вашим PIN-кодом",
  "locked.count_few": "{count} чати під замком, відкриваються вашим PIN-кодом",
  "locked.count_many": "{count} чатів під замком, відкриваються вашим PIN-кодом",
  "locked.count_other": "{count} чатів під замком, відкриваються вашим PIN-кодом",
  "locked.none": "Зараз жодного чату під замком немає",
  "locked.start": "Щоб почати, поставте замок на чат у його інформації",
  "locked.show": "Показувати в списку чатів",
  "locked.showOn": "Рядок угорі «Чатів»",
  "locked.showOff": "Відкривати їх лише звідси",
  "locked.showLabel": "Показувати чати під замком у списку чатів",
  "locked.changePin": "Змінити PIN-код",
  "locked.changePinSub": "PIN-код, який відкриває кожен чат під замком",
  "locked.turnOff": "Вимкнути замок для чатів",
  "locked.turnOffSub": "Знімає замок з усіх чатів і забуває PIN-код",
  "locked.currentPin": "Введіть поточний PIN-код",
  "locked.currentPinHint": "Той, яким ви відкриваєте чати під замком.",
  "locked.newPin": "Виберіть новий PIN-код",
  "locked.newPinHint": "Від 4 до 6 цифр.",
  "locked.newPinAgain": "Введіть новий PIN-код ще раз",
  "locked.pinChanged": "PIN-код змінено",
  "locked.turnOffHint": "Кожен чат під замком повернеться до списку чатів, а PIN-код буде забуто.",
  "locked.turnedOff": "Замок для чатів вимкнено. Чати під замком повернулися до списку чатів.",
  "notify.desktopOn": "Сповіщення на комп’ютері увімкнено",
  "notify.stayOff": "Сповіщення залишаються вимкненими",
  "notify.pushOn": "Сповіщення для цього браузера увімкнено",
  "notify.pushOff": "Сповіщення для цього браузера вимкнено",
  "notify.closedOn": "Увімкнено для цього браузера, навіть коли Parley закрито",
  "notify.closedOff": "Отримувати повідомлення й дзвінки в цьому браузері, коли Parley закрито",
  "notify.blocked": "Заблоковано в налаштуваннях сайту вашого браузера",
  "notify.closedUnsupported": "Цей браузер не може показувати сповіщення, коли Parley закрито",
  "notify.messages": "Повідомлення",
  "notify.messagesSub": "Нові повідомлення в чатах один на один",
  "notify.groups": "Групи",
  "notify.groupsSub": "Нові повідомлення в групах і оголошеннях",
  "notify.calls": "Дзвінки",
  "notify.callsSub": "Вхідні голосові та відеодзвінки",
  "notify.previews": "Показувати попередній перегляд",
  "notify.previewsSub": "Show the text of new messages in the alert", // en
  "notify.sounds": "Звуки",
  "notify.soundsSub": "Звук із кожним сповіщенням",
  "notify.permGranted": "Увімкнено, поки Parley відкрито в іншій вкладці",
  "notify.permUnsupported": "Не підтримується в цьому браузері",
  "notify.permDefault": "Дозволити показ сповіщень, коли ви в іншій вкладці",
  "notify.desktop": "Сповіщення на комп’ютері",
  "notify.allow": "Дозволити",
  "notify.on": "Увімкнено",
  "notify.off": "Вимкнено",
  "notify.closed": "Сповіщення, коли Parley закрито",
  "notify.sendFor": "Надсилати мені сповіщення для",
  "notify.tone": "Сигнал повідомлень",
  "notify.play": "Відтворити: {tone}",
  "notify.toneOn": "Грає, коли надходить повідомлення, поки Parley відкрито, якщо цей чат не на екрані й для нього не вимкнено звук.",
  "notify.toneOff": "Звуки вимкнено, тож повідомлення надходять тихо. Щоб почути цей сигнал, увімкніть звуки вище.",
  "notify.footer": "Сповіщення на комп’ютері з’являються, коли Parley відкрито у фоновій вкладці. Сповіщення, коли Parley закрито, налаштовуються для кожного браузера. На iPhone та iPad спочатку додайте Parley на початковий екран, а потім увімкніть їх там.",
  "tone.glass": "Скло",
  "tone.glassHint": "Два яскраві дзвінкі звуки",
  "tone.pop": "Поп",
  "tone.popHint": "Короткий висхідний сигнал",
  "tone.chime": "Дзвіночок",
  "tone.chimeHint": "Три висхідні ноти",
  "tone.drop": "Крапля",
  "tone.dropHint": "Звук падаючої водяної краплі",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Збережено для вашого облікового запису",
  "storage.chats": "Чати",
  "storage.texts": "Текстові повідомлення",
  "storage.media": "Фото, голосові повідомлення та стікери",
  "storage.documents": "Документи",
  "storage.none": "Немає",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Статуси",
  "storage.statusesValue": "{mine} ваших · {others} від інших",
  "storage.calls": "Записи в журналі дзвінків",
  "storage.note": "Chats live on Parley’s server, so every device you sign in to shows them.", // en
  "a11y.motion": "Рух і контраст",
  "a11y.reduceMotion": "Зменшити рух",
  "a11y.reduceMotionSub": "Вимкнути більшість анімацій",
  "a11y.highContrast": "Висока контрастність",
  "a11y.highContrastSub": "Виразніші межі та текст",
  "a11y.textSize": "Розмір тексту",
  "a11y.sizeDefault": "Звичайний",
  "a11y.sizeLarger": "Більший",
  "a11y.sizeLargest": "Найбільший",
  "a11y.textNote": "Текст збільшується в усьому застосунку.",
  "help.shortcutsSub": "Пошук, новий чат, архів, надсилання",
  "help.questions": "Поширені запитання",
  "help.q1": "Як знайти когось?",
  "help.a1": "Торкніться кнопки написання в чатах і шукайте за іменем, іменем користувача або номером телефону. Людина з’явиться, лише якщо в неї є обліковий запис у Parley.",
  "help.q2": "Як створити групу?",
  "help.a2": "Торкніться кнопки написання, виберіть «Нова група», додайте людей, а потім назвіть групу.",
  "help.q3": "Що таке спільноти?",
  "help.a3": "Спільнота має канал оголошень, у який пишуть лише її адміни, і будь-які групи, які створюють її учасники. Приєднатися можна в розділі «Спільноти».",
  "help.q4": "Як працюють заплановані дзвінки?",
  "help.q5": "Як працюють групові дзвінки?",
  "help.q6": "Як приховати чат?",
  "help.a6": "Відкрийте його інформацію й увімкніть «Замок для чату». Чат перейде до «Чатів під замком» угорі списку чатів, які відкриваються вашим PIN-кодом.",
  "help.version": "Parley {version}",
  "home.pick": "Виберіть розділ, щоб переглянути та змінити його налаштування.",
  // Settings → Chats and the chat-theme sheet (pickers.tsx): the theme row, and a photo of your own as a theme.
  "chats.theme": "Тема чату",
  "wallpaper.plain": "Однотонна",
  "wallpaper.photo": "Ваше фото",
  "wallpaper.upload": "Завантажити фото",
  "wallpaper.change": "Змінити фото",
  "wallpaper.uploading": "Завантажуємо фото…",
  "wallpaper.photoSet": "Фото встановлено як тему чату",
  "wallpaper.photoRemoved": "Фото видалено",
  "wallpaper.remove": "Видалити фото",
  // Settings → Privacy: who sees what (each row opens its choices), and the people you’ve blocked.
  "privacy.seen": "Що бачать інші",
  "privacy.seenNote": "My contacts are people you’ve chatted or called with.", // en
  "privacy.everyoneSub": "Будь-хто в Parley",
  "privacy.contactsSub": "Люди, з якими ви спілкувалися або дзвонили",
  "privacy.hiddenSub": "Приховано від усіх",
  "privacy.noAddSub": "Ніхто не може додати вас",
  "privacy.photoNote": "Ті, хто не може бачити ваше фото, бачать ваші ініціали.",
  "privacy.blockedTitle": "Заблоковані",
  "privacy.blockedNote": "Blocked people can’t message, call or see your profile.", // en
  "privacy.howToBlock": "Щоб заблокувати когось, відкрийте інформацію про його чат.",
  "privacy.unblock": "Розблокувати",
  "privacy.unblockName": "Розблокувати: {name}",
  "notify.style": "Стиль сповіщень",
  "notify.reactions": "Реакції",
  "notify.reactionsSub": "Коли хтось реагує на ваше повідомлення",
  "chats.callLog": "Історія дзвінків",
  "chats.callLogNote": "Older calls are deleted automatically.", // en
  "chats.callLogOff": "Історія дзвінків зберігається, доки її не видалять",
  "chats.callLogOn": "Журнали дзвінків видаляються через {length}",
  "chats.fullQuality": "Надсилати фото в повній якості",
  "chats.fullQualitySub": "Фото зберігають розмір і деталі",
  "appLock.title": "Блокування застосунку",
  "appLock.note": "Просить PIN-код, щоб відкрити Parley на цьому пристрої. Це не блокування вашого телефона. PIN-код зберігається лише на цьому пристрої і блокує екран; чати залишаються як є.",
  "appLock.onSub": "Увімкнено. Parley просить PIN-код після того, як вас деякий час не було",
  "appLock.offSub": "Вимкнено. Parley відкривається без PIN-коду",
  "appLock.setTitle": "Увімкнути блокування застосунку",
  "appLock.turnOn": "Увімкнути",
  "appLock.on": "Блокування застосунку увімкнено",
  "appLock.off": "Блокування застосунку вимкнено",
  "appLock.change": "Змінити PIN-код",
  "appLock.changeSub": "Виберіть новий PIN-код блокування застосунку",
  "appLock.changed": "PIN-код блокування застосунку змінено",
  "appLock.turnOff": "Вимкнути блокування застосунку",
  "appLock.offHint": "Введіть PIN-код блокування застосунку, щоб вимкнути його",
  "appLock.after": "Блокувати через",
  "appLock.now": "Одразу",
  "appLock.oneMinute": "1 хвилина відсутності",
  "appLock.fiveMinutes": "5 хвилин відсутності",
  "appLock.newPin": "Новий PIN-код",
  "appLock.newPinHint": "Від 4 до 6 цифр",
  "appLock.again": "Введіть ще раз",
  "appLock.currentPin": "Поточний PIN-код",
  "appLock.currentPinHint": "PIN-код, який ви використовуєте зараз",
  "appLock.enter": "Введіть PIN-код",
  "appLock.lockedHint": "Від 4 до 6 цифр",
  "appLock.lockedTitle": "Parley заблоковано",
  "appLock.lockedSub": "Введіть PIN-код блокування застосунку, щоб відкрити",
  "appLock.unlock": "Розблокувати",
  "clockOff": "Годинник на вашому пристрої відстає або поспішає на {minutes} хв, тож час на надісланих вами повідомленнях може бути неправильним. Увімкніть автоматичні дату й час у налаштуваннях пристрою.",
  "home.invite": "Запросити друга",
  "home.inviteSub": "Надіслати комусь посилання на Parley",
  "home.inviteText": "Приєднуйся до мене в Parley",
  "help.feedbackSub": "Розкажіть команді, що працює, а що ні",
  "help.privacy": "Політика конфіденційності",
  "help.privacySub": "Як Parley обробляє ваші дані",
  "storage.sent": "Надіслано",
  "storage.received": "Отримано",
  "storage.mediaSent": "Надіслані фото, відео, голосові повідомлення та файли",
  "storage.mediaReceived": "Отримані фото, відео, голосові повідомлення та файли",
  "storage.lessData": "Економити трафік у дзвінках",
  "storage.lessDataOn": "Нижча якість, менше трафіку",
  "storage.lessDataOff": "Повна якість",
  "storage.lessDataNote": "Lowers call quality so calls use less mobile data.", // en
  "storage.usage": "Використання мережі",
  "storage.usageNote": "Counted since {date}. Calls aren’t included.", // en
  "storage.resetUsage": "Reset statistics", // en
  "privacy.protectIp": "Захищати IP-адресу під час дзвінків",
  "privacy.protectIpSub": "Calls go through Parley’s relay, so your IP address stays hidden.", // en
  "privacy.cameraEffects": "Дозволити ефекти камери",
  "privacy.cameraEffectsSub": "Filters and backgrounds in video calls.", // en
  "privacy.callFiltering": "Дзвінки від невідомих",
  "privacy.callFilteringNote": "Calls from your contacts always ring.", // en
  "privacy.filterNever": "Дзвонити як завжди",
  "privacy.filterNeverSub": "Дзвінки від усіх, хто може вам дзвонити, надходять як звичайно.",
  "privacy.filterAsk": "Питати, чому дзвонять",
  "privacy.filterAskSub": "They say who they are and why they’re calling before it rings.", // en
  "help.setupSub": "Ваше ім’я та фото, чати для перенесення й сповіщення",
  "help.a4": "Відкрийте «Дзвінки» й торкніться «Запланувати» або торкніться «Запланувати» в чиїйсь інформації. Виберіть, кому, день і час. Parley нагадає вам за п’ять хвилин, а дзвінок почнеться з його картки в розділі «Найближчі».",
  "help.a5": "Торкніться кнопки дзвінка в групі. Голосовий або відеодзвінок дзвонить усім вільним учасникам групи; голосовий чат нікому не дзвонить, а інші приєднуються, коли захочуть. Будь-хто в групі може приєднатися до поточного дзвінка з банера вгорі чату. До 16 людей.",
  "locked.note": "Замок для чатів приховує чати з ваших екранів, а їхні сповіщення не показують імен чи тексту. Чати під замком мають наскрізне шифрування, як і всі інші чати; PIN-код лише приховує їх на цьому пристрої.",
  "qr.open": "QR-код",
  "qr.title": "QR-код",
  "qr.mine": "Мій код",
  "qr.scan": "Сканувати код",
  "qr.contact": "Контакт Parley",
  "qr.codeLabel": "QR-код, щоб написати в Parley. Контакт: {name}",
  "qr.private": "Ваш QR-код приватний. Будь-хто, з ким ви ним поділитеся, зможе відсканувати його й написати вам, навіть якщо писати вам можуть лише ваші контакти.",
  "qr.copyLink": "Скопіювати посилання",
  "qr.copied": "Посилання скопійовано",
  "qr.shareText": "Написати контакту {name} у Parley",
  "qr.reset": "Скинути QR-код",
  "qr.resetTitle": "Скинути ваш QR-код?",
  "qr.resetBody": "Ваші поточні QR-код і посилання перестануть працювати. Усім, у кого вони є, знадобиться ваш новий код.",
  "qr.resetAction": "Скинути",
  "qr.resetDone": "QR-код скинуто",
  "qr.pointCamera": "Наведіть камеру на QR-код Parley",
  "qr.scanHint": "Відскануйте чийсь QR-код Parley, щоб побачити, хто це, і написати йому.",
  "qr.fromPhoto": "Сканувати з фото",
  "qr.scanAgain": "Сканувати ще раз",
  "qr.reading": "Зчитуємо фото…",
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
  "data.preparing": "Готуємо ваше завантаження",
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
