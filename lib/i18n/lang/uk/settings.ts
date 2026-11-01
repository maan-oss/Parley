import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const uk: Translation<typeof en> = {
  "import.contacts.title": "Контакти з файлу",
  "import.contacts.text": "Використайте файл контактів (.vcf) з телефона, iCloud або Google Contacts.",
  "import.contacts.choose": "Виберіть файл контактів",
  "import.contacts.count_one": "{count} контакт з номером",
  "import.contacts.count_other": "{count} контакту з номером",
  "import.contacts.count_few": "{count} контакти з номером",
  "import.contacts.count_many": "{count} контактів з номером",
  "import.contacts.find": "Знайти в Parley",
  "import.contacts.error": "У цьому файлі немає контактів з номером.",
  "import.row.title": "Імпорт чатів",
  "import.row.sub": "Перенесіть чати з WhatsApp або Telegram",
  "import.title": "Імпортовані чати",
  "import.empty.title": "Немає імпортованих чатів",
  "import.empty.text": "Імпортовані чати шифруються наскрізно. Вони відображаються на всіх ваших пристроях, а Parley не може їх прочитати.",
  "import.count_one": "{count} повідомлення",
  "import.count_other": "{count} повідомлення",
  "import.count_few": "{count} повідомлення",
  "import.count_many": "{count} повідомлень",
  "import.files_one": "{count} файл",
  "import.files_other": "{count} файлу",
  "import.files_few": "{count} файли",
  "import.files_many": "{count} файлів",
  "import.choose": "Вибрати файл",
  "import.another": "Вибрати інший файл",
  "import.reading": "Читання файлу…",
  "import.review.title": "Виберіть, що імпортувати",
  "import.review.text": "Позначте чати для імпорту. Потім виберіть своє ім'я в кожному з них.",
  "import.review.me": "Яке ім'я ваше?",
  "import.review.notSure": "Не впевнений",
  "import.review.import_one": "Імпортувати {count} чат",
  "import.review.import_other": "Імпортувати {count} чату",
  "import.review.import_few": "Імпортувати {count} чати",
  "import.review.import_many": "Імпортувати {count} чатів",
  "import.review.none": "Виберіть чат",
  "import.saving": "Імпорт… {done} з {total}",
  "import.done.title": "Чати імпортовано",
  "import.done.text": "Вони вже тут і з'являтимуться на ваших інших пристроях під час синхронізації.",
  "import.missing_one": "{count} файл не було в експорті, тому його не можна показати.",
  "import.missing_other": "{count} файлу не було в експорті, тому його не можна показати.",
  "import.missing_few": "{count} файли не були в експорті, тому їх не можна показати.",
  "import.missing_many": "{count} файлів не було в експорті, тому їх не можна показати.",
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
  "privacy.messagesQuestion": "Хто може писати вам",
  "privacy.messagesNote": "Той, хто не може писати вам, отримає повідомлення про це, коли спробує почати чат.",
  "privacy.noMessagesSub": "Ніхто не може почати з вами чат",
  "backup.sub": "Зберігайте повідомлення у файлі, який відкриває лише ваша парольна фраза",
  "backup.saveTitle": "Зберегти резервну копію",
  "backup.saveBody": "Parley записує в один файл повідомлення, які цей браузер уже прочитав, і шифрує його вашою парольною фразою. Parley не зберігає цей файл. Якщо ви втратите парольну фразу, резервну копію не можна буде відкрити.",
  "backup.passphrase": "Парольна фраза",
  "backup.again": "Введіть ще раз",
  "backup.save": "Зберегти резервну копію",
  "backup.saving": "Створюємо резервну копію…",
  "backup.saved_one": "Резервну копію збережено: {count} повідомлення.",
  "backup.saved_other": "Резервну копію збережено: {count} повідомлень.",
  "backup.saved_few": "Резервну копію збережено: {count} повідомлення.",
  "backup.saved_many": "Резервну копію збережено: {count} повідомлень.",
  "backup.restoreTitle": "Відновити резервну копію",
  "backup.restoreBody": "Виберіть файл резервної копії та введіть його парольну фразу. Повідомлення повернуться в цей браузер, а сторінку буде перезавантажено.",
  "backup.file": "Файл резервної копії",
  "backup.restore": "Відновити",
  "backup.restoring": "Відновлюємо…",
  "backup.restored_one": "Відновлено {count} повідомлення. Перезавантажуємо…",
  "backup.restored_other": "Відновлено {count} повідомлень. Перезавантажуємо…",
  "backup.restored_few": "Відновлено {count} повідомлення. Перезавантажуємо…",
  "backup.restored_many": "Відновлено {count} повідомлень. Перезавантажуємо…",
  "section.chatBackup": "Резервна копія чатів",
  "chatBackup.row": "Резервна копія чатів",
  "chatBackup.rowOff": "Вимкнено",
  "chatBackup.rowLast": "Остання резервна копія: {when}",
  "chatBackup.rowNone": "Увімкнено, першу резервну копію ще не завершено",
  "chatBackup.offTitle": "Створіть резервну копію чатів",
  "chatBackup.offBody": "Поверніть свої повідомлення, якщо загубите або зміните телефон, без потреби в іншому пристрої. Відкрити резервну копію можуть лише ваш ключ відновлення або ключ доступу. Parley не може.",
  "chatBackup.turnOn": "Увімкнути резервне копіювання",
  "chatBackup.onTitle": "Резервну копію чатів створено",
  "chatBackup.noneYetTitle": "Резервне копіювання увімкнено",
  "chatBackup.noneYet": "Першу резервну копію ще не завершено.",
  "chatBackup.lastBackup": "Остання резервна копія",
  "chatBackup.size": "Розмір",
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Створено на цьому пристрої",
  "chatBackup.madeOn": "Створено на пристрої {device}",
  "chatBackup.otherDevice": "Резервні копії створює {device}. Створіть копію зараз, щоб їх створював цей пристрій.",
  "chatBackup.deviceGone": "Пристрій, який створював ваші резервні копії, вийшов з облікового запису. Створіть копію зараз, щоб продовжити з цього пристрою.",
  "chatBackup.olderOnServer": "Сервер Parley показує старішу резервну копію, ніж остання, створена цим пристроєм, тож зараз час створити нову.",
  "chatBackup.backUpNow": "Створити копію зараз",
  "chatBackup.preparing": "Шифруємо ваші повідомлення…",
  "chatBackup.backingUp": "Створюємо копію… {percent}",
  "chatBackup.sent": "Надіслано {size}, із наскрізним шифруванням",
  "chatBackup.finishing": "Завершуємо…",
  "chatBackup.doneToast": "Резервну копію чатів створено.",
  "chatBackup.settings": "Резервне копіювання",
  "chatBackup.frequency": "Автоматичне копіювання",
  "chatBackup.daily": "Щодня",
  "chatBackup.dailySub": "Раз на день, поки Parley відкрито",
  "chatBackup.weekly": "Щотижня",
  "chatBackup.weeklySub": "Раз на тиждень, поки Parley відкрито",
  "chatBackup.monthly": "Щомісяця",
  "chatBackup.monthlySub": "Раз на місяць, поки Parley відкрито",
  "chatBackup.off": "Вимкнено",
  "chatBackup.offSub": "Лише коли ви торкнетеся «Створити копію зараз»",
  "chatBackup.videos": "Додавати відео",
  "chatBackup.videosOn": "Відео відтворюються на новому телефоні",
  "chatBackup.videosOff": "Відео залишаються заблокованими на новому телефоні",
  "chatBackup.wifi": "Копіювати лише через Wi-Fi",
  "chatBackup.wifiOn": "Автоматичні копії чекають на Wi-Fi",
  "chatBackup.wifiOff": "Автоматичні копії використовують і мобільний інтернет",
  "chatBackup.settingsNote": "Резервна копія містить текст ваших повідомлень і ключі до фото, відео та документів. Самі файли залишаються на сервері Parley у зашифрованому вигляді, тому копія невелика.",
  "chatBackup.protection": "Наскрізне шифрування",
  "chatBackup.byKey": "Захищено ключем відновлення",
  "chatBackup.byKeySub": "Відкривається вашим 64-значним ключем",
  "chatBackup.byPasskey": "Захищено ключем доступу",
  "chatBackup.byPasskeySub": "Відкривається відбитком пальця, обличчям або блокуванням екрана",
  "chatBackup.protectionNote": "Parley не може відкрити вашу резервну копію або скинути її ключ. Без вашого ключа чи ключа доступу копію не можна відновити.",
  "chatBackup.changeTitle": "Змінити захист",
  "chatBackup.changeKey": "Змінити ключ відновлення",
  "chatBackup.changeKeySub": "Отримайте новий ключ. Старий перестане працювати.",
  "chatBackup.usePasskey": "Використовувати натомість ключ доступу",
  "chatBackup.usePasskeySub": "Розблоковуйте відбитком пальця, обличчям або блокуванням екрана",
  "chatBackup.useKey": "Використовувати натомість ключ відновлення",
  "chatBackup.useKeySub": "64-значний ключ, що працює на будь-якому телефоні",
  "chatBackup.changeNote": "Вашу резервну копію одразу зашифровують знову. Щойно це завершиться, старий захист перестане працювати.",
  "chatBackup.restoreRow": "Відновити з резервної копії",
  "chatBackup.restoreRowSub": "Поверніть повідомлення з резервної копії на цей пристрій",
  "chatBackup.fileGroup": "Файл резервної копії",
  "chatBackup.fileRow": "Файл резервної копії",
  "chatBackup.turnOff": "Вимкнути резервне копіювання",
  "chatBackup.turnOffSub": "Видаляє вашу резервну копію із сервера Parley",
  "chatBackup.turnOffTitle": "Вимкнути резервне копіювання чатів?",
  "chatBackup.turnOffBody": "Вашу резервну копію зараз буде видалено із сервера Parley. Повідомлення на ваших пристроях залишаться.",
  "chatBackup.turnOffAction": "Вимкнути",
  "chatBackup.turnedOff": "Резервне копіювання чатів вимкнено. Вашу резервну копію видалено.",
  "chatBackup.protectTitle": "Захистіть резервну копію",
  "chatBackup.protectBody": "Виберіть, що відкриватиме вашу резервну копію. Parley не може її відкрити й не може скинути ключ замість вас.",
  "chatBackup.passkeyOption": "Ключ доступу",
  "chatBackup.passkeyOptionSub": "Відбиток пальця, обличчя або блокування екрана. Найкраще, коли ваші ключі доступу переходять разом з вами на новий телефон.",
  "chatBackup.passkeyNo": "Цей браузер не може захистити резервну копію ключем доступу.",
  "chatBackup.keyOption": "64-значний ключ відновлення",
  "chatBackup.keyOptionSub": "Запишіть його або зберігайте в менеджері паролів. Працює на будь-якому телефоні.",
  "chatBackup.recommended": "Рекомендовано",
  "chatBackup.continue": "Продовжити",
  "chatBackup.keyTitle": "Ваш ключ відновлення",
  "chatBackup.keyBody": "Запишіть його або збережіть у безпечному місці, окремо від цього телефона. Він знадобиться, щоб відновити чати, а Parley не зможе показати його знову.",
  "chatBackup.keyAria": "Ключ відновлення, 16 груп по 4 цифри",
  "chatBackup.copy": "Копіювати",
  "chatBackup.copied": "Ключ скопійовано. Вставте його в безпечне місце.",
  "chatBackup.download": "Зберегти як файл",
  "chatBackup.saved": "Збережено",
  "chatBackup.group": "Група {n}",
  "chatBackup.groupDigits": "Група {n}: {digits}",
  "chatBackup.confirmTitle": "Підтвердьте свій ключ",
  "chatBackup.confirmBody": "Введіть групи {a} і {b} вашого ключа відновлення, щоб переконатися, що він у вас є.",
  "chatBackup.confirmWrong": "Це не збігається з вашим ключем. Перевірте ці дві групи й спробуйте ще раз.",
  "chatBackup.showAgain": "Показати ключ",
  "chatBackup.confirm": "Увімкнути резервне копіювання",
  "chatBackup.confirmChange": "Використати новий ключ",
  "chatBackup.passkeyWaiting": "Використайте ключ доступу, щоб захистити резервну копію…",
  "chatBackup.passkeyName": "Резервна копія чатів",
  "chatBackup.keyFileTitle": "Резервна копія чатів Parley: ключ відновлення для @{handle}",
  "chatBackup.keyFileNote": "Зберігайте це в безпечному місці, окремо від телефона. Це відкриває резервну копію ваших чатів, а Parley не може його скинути.",
  "chatBackup.restoreTitle": "Відновлення чатів",
  "chatBackup.restoreFrom": "Резервна копія від {when}",
  "chatBackup.restoreSize": "{size}, створено на пристрої {device}",
  "chatBackup.restoreBody": "Введіть ключ відновлення, який ви зберегли, коли вмикали резервне копіювання.",
  "chatBackup.restorePasskeyBody": "Цю резервну копію захищено ключем доступу. Використайте його, щоб відновити чати.",
  "chatBackup.keyLabel": "Ключ відновлення",
  "chatBackup.keyPlaceholder": "64 цифри",
  "chatBackup.keyCount": "{count} із 64 цифр",
  "chatBackup.restore": "Відновити",
  "chatBackup.restorePasskey": "Відновити за ключем доступу",
  "chatBackup.notNow": "Не зараз",
  "chatBackup.checking": "Перевіряємо ключ…",
  "chatBackup.downloading": "{got} із {total}",
  "chatBackup.restoring": "Відновлюємо… {percent}",
  "chatBackup.restoredTitle": "Чати відновлено",
  "chatBackup.restored_one": "Із резервної копії повернуто {count} повідомлення.",
  "chatBackup.restored_other": "Із резервної копії повернуто {count} повідомлення.",
  "chatBackup.restored_few": "Із резервної копії повернуто {count} повідомлення.",
  "chatBackup.restored_many": "Із резервної копії повернуто {count} повідомлень.",
  "chatBackup.restoredNone": "Усе з вашої резервної копії вже було на цьому пристрої.",
  "chatBackup.restoredNote": "Повідомлення, що надійшло після {when}, показує «Очікуємо на це повідомлення», доки ви не торкнетеся «Запитати знову», щоб телефон відправника надіслав його ще раз.",
  "chatBackup.close": "Готово",
  "chatBackup.unlockTitle": "Резервне копіювання з цього пристрою",
  "chatBackup.unlockBody": "Один раз введіть ключ відновлення, щоб цей пристрій міг створювати ваші резервні копії.",
  "chatBackup.unlockPasskeyBody": "Один раз скористайтеся ключем доступу, щоб цей пристрій міг створювати ваші резервні копії.",
  "chatBackup.unlock": "Продовжити",
  "chatBackup.unlockPasskey": "Використати ключ доступу",
  "chatBackup.offerOther": "Ви також можете схвалити цей пристрій на телефоні чи комп’ютері, де ви ввійшли.",
  "back": "Назад до налаштувань",
  "title": "Налаштування",
  "section.account": "Обліковий запис",
  "section.privacy": "Приватність",
  "section.devices": "Під’єднані пристрої",
  "section.chats": "Чати",
  "section.notifications": "Сповіщення",
  "section.appearance": "Appearance preferences",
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
  "twoStep.setupText": "Додайте цей ключ до застосунку-автентифікатора, потім введіть шестизначний код, який він показує.",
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
  "privacy.lastSeenNote": "Якщо вибрати «Ніхто», ви також не бачитимете, коли інші люди були в мережі востаннє.",
  "privacy.photo": "Фото профілю",
  "privacy.photoQuestion": "Хто бачить ваше фото профілю",
  "privacy.about": "Опис",
  "privacy.aboutQuestion": "Хто бачить ваш рядок про себе",
  "privacy.groups": "Групи",
  "privacy.groupsQuestion": "Хто може додавати вас до груп",
  "privacy.groupsNote": "Той, хто не може додати вас, може натомість надіслати посилання для приєднання.",
  "privacy.calls": "Дзвінки",
  "privacy.callFiltering": "Дзвінки від невідомих",
  "privacy.callFilteringNote": "Дзвінки від ваших контактів завжди лунають.",
  "privacy.filterNever": "Дзвонити як завжди",
  "privacy.filterNeverSub": "Дзвінки від усіх, хто може вам дзвонити, надходять як звичайно.",
  "privacy.filterAsk": "Питати, чому дзвонять",
  "privacy.filterAskSub": "Вони називають себе й причину дзвінка до того, як телефон задзвонить.",
  "privacy.silenceCalls": "Беззвучні дзвінки від невідомих",
  "privacy.silenceCallsSub": "Вони не дзвонять і показуються як пропущені дзвінки.",
  "privacy.protectIp": "Захищати IP-адресу під час дзвінків",
  "privacy.protectIpSub": "Дзвінки проходять через ретранслятор Parley, тому вашу IP-адресу приховано.",
  "privacy.cameraEffects": "Дозволити ефекти камери",
  "privacy.cameraEffectsSub": "Фільтри та фони у відеодзвінках.",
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
  "chats.timerNote": "Кожен чат може змінити власний таймер на екрані з інформацією.",
  "chats.archive": "Архів",
  "chats.keepArchived": "Тримати чати в архіві",
  "chats.keepArchivedOn": "Нові повідомлення їх не повертають із архіву",
  "chats.keepArchivedOff": "Нові повідомлення повертають їх із архіву",
  "chats.showUpdates": "Показати оновлення",
  "chats.showUpdatesOn": "Оновлення відображаються у вашому списку чатів",
  "chats.showUpdatesOff": "Оновлення приховані зі списку чатів",
  "chats.links": "Посилання",
  "chats.linkPreviews": "Попередній перегляд посилань",
  "chats.linkPreviewsOn": "Картки для веб-посилань у чатах",
  "chats.linkPreviewsOff": "Без карток і без завантаження для посилань, які ви надсилаєте",
  "chats.voiceTranscripts": "Транскрипція голосових повідомлень",
  "chats.voiceTranscriptsOn": "Голосові повідомлення отримують текстову версію, яка надсилається разом із ними.",
  "chats.voiceTranscriptsOff": "Голосові повідомлення надсилаються без текстової версії.",
  "chats.voiceTranscriptsNote": "Chrome і Edge надсилають аудіо своїй службі розпізнавання мовлення. Інші браузери не надсилають жодного тексту.",
  "chats.linkPreviewsNote": "Сервер Parley один раз завантажує кожне посилання, щоб створити його картку.",
  "chats.history": "Історія",
  "chats.clearAll": "Очистити всі чати",
  "chats.clearAllSub": "Очищає кожен чат. Чати залишаються у вашому списку.",
  "chats.clearAllTitle": "Очистити всі чати?",
  "chats.clearAllBody": "Кожне повідомлення буде видалено з ваших чатів. Групи та контакти залишаться.",
  "chats.clearAllAction": "Очистити все",
  "chats.cleared": "Усі чати очищено",
  "locked.count_one": "{count} чат під замком, відкривається вашим PIN-кодом",
  "locked.count_other": "{count} чатів під замком, відкриваються вашим PIN-кодом",
  "locked.count_few": "{count} чати під замком, відкриваються вашим PIN-кодом",
  "locked.count_many": "{count} чатів під замком, відкриваються вашим PIN-кодом",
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
  "locked.note": "Замок для чатів приховує чати з ваших екранів, а їхні сповіщення не показують імен чи тексту. Чати під замком мають наскрізне шифрування, як і всі інші чати; PIN-код лише приховує їх на цьому пристрої.",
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
  "notify.testAlert": "Надіслати тестове сповіщення",
  "notify.testAlertSub": "Надсилається по одному на кожен ваш пристрій",
  "notify.testAlertOff": "Спершу увімкніть сповіщення вгорі",
  "notify.testAlertSend": "Надіслати",
  "notify.testSent": "Тестове сповіщення надіслано. Воно має надійти за кілька секунд.",
  "notify.testNone": "Жодного пристрою ще не налаштовано для сповіщень.",
  "notify.testBody": "Сповіщення працюють на цьому пристрої.",
  "notify.blocked": "Заблоковано в налаштуваннях сайту вашого браузера",
  "notify.closedUnsupported": "Цей браузер не може показувати сповіщення, коли Parley закрито",
  "notify.messages": "Повідомлення",
  "notify.messagesSub": "Нові повідомлення в чатах один на один",
  "notify.groups": "Групи",
  "notify.groupsSub": "Нові повідомлення в групах і оголошеннях",
  "notify.calls": "Дзвінки",
  "notify.callsSub": "Вхідні голосові та відеодзвінки",
  "clockOff": "Годинник на вашому пристрої відстає або поспішає на {minutes} хв, тож час на надісланих вами повідомленнях може бути неправильним. Увімкніть автоматичні дату й час у налаштуваннях пристрою.",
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
  "appLock.biometric": "Розблокувати відбитком пальця або обличчям",
  "appLock.useBiometric": "Використовувати відбиток пальця або обличчя",
  "appLock.biometricReason": "Розблокувати Parley",
  "import.media.clear": "Очистити медіа",
  "import.media.clearTitle": "Видалити медіа з усіх ваших пристроїв?",
  "import.media.clearText": "Фото, відео та файли в цьому чаті буде видалено з усіх ваших пристроїв. Повідомлення залишаться.",
  "import.media.clearConfirm": "Очистити медіа",
  "import.media.cleared": "Медіа видалено",
  "chats.callLog": "Історія дзвінків",
  "chats.fullQuality": "Надсилати фото в повній якості",
  "chats.fullQualitySub": "Фото зберігають розмір і деталі",
  "chats.callLogOff": "Історія дзвінків зберігається, доки її не видалять",
  "chats.callLogOn": "Журнали дзвінків видаляються через {length}",
  "chats.callLogNote": "Старіші дзвінки видаляються автоматично.",
  "notify.reactions": "Реакції",
  "notify.reactionsSub": "Коли хтось реагує на ваше повідомлення",
  "notify.previews": "Показувати попередній перегляд",
  "notify.previewsSub": "Показувати текст нових повідомлень у сповіщенні",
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
  "tone.silent": "Без звуку",
  "tone.silentHint": "Без звуку",
  "storage.saved": "Збережено для вашого облікового запису",
  "storage.chats": "Чати",
  "storage.texts": "Текстові повідомлення",
  "storage.media": "Фото, голосові повідомлення та стікери",
  "storage.documents": "Документи",
  "storage.none": "Немає",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "Статуси",
  "storage.statusesValue": "{mine} ваших · {others} від інших",
  "storage.calls": "Записи в журналі дзвінків",
  "storage.note": "Чати зберігаються на сервері Parley, тому їх показує кожен пристрій, на якому ви ввійшли.",
  "storage.sent": "Надіслано",
  "storage.received": "Отримано",
  "storage.mediaSent": "Надіслані фото, відео, голосові повідомлення та файли",
  "storage.mediaReceived": "Отримані фото, відео, голосові повідомлення та файли",
  "storage.lessData": "Економити трафік у дзвінках",
  "storage.lessDataOn": "Нижча якість, менше трафіку",
  "storage.lessDataOff": "Повна якість",
  "storage.lessDataNote": "Знижує якість дзвінків, щоб вони витрачали менше мобільного трафіку.",
  "storage.usage": "Використання мережі",
  "storage.usageNote": "Підрахунок від {date}. Дзвінки не враховано.",
  "storage.resetUsage": "Скинути статистику",
  "storage.power": "Економія заряду",
  "storage.powerOff": "Вимкнено",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Автоматично",
  "storage.powerNote": "Зупиняє більшість анімацій і зображень, щоб Parley менше розряджав батарею.",
  "storage.powerAutoNote": "Вмикається автоматично, поки заряд батареї нижче {percent} і пристрій не заряджається.",
  "storage.powerAutoNow": "Увімкнено зараз: заряд батареї — {percent}.",
  "storage.powerAutoUnknown": "Цей браузер не повідомляє рівень заряду батареї, тому «Автоматично» тут залишається вимкненим.",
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
  "help.setupSub": "Ваше ім’я та фото, чати для перенесення й сповіщення",
  "help.shortcutsSub": "Пошук, новий чат, архів, надсилання",
  "help.questions": "Поширені запитання",
  "help.q1": "Як знайти когось?",
  "help.a1": "Торкніться кнопки написання в чатах і шукайте за іменем, іменем користувача або номером телефону. Людина з’явиться, лише якщо в неї є обліковий запис у Parley.",
  "help.q2": "Як створити групу?",
  "help.a2": "Торкніться кнопки написання, виберіть «Нова група», додайте людей, а потім назвіть групу.",
  "help.q3": "Що таке спільноти?",
  "help.a3": "Спільнота має канал оголошень, у який пишуть лише її адміни, і будь-які групи, які створюють її учасники. Приєднатися можна в розділі «Спільноти».",
  "help.q4": "Як працюють заплановані дзвінки?",
  "help.a4": "Відкрийте «Дзвінки» й торкніться «Запланувати» або торкніться «Запланувати» в чиїйсь інформації. Виберіть, кому, день і час. Parley нагадає вам за п’ять хвилин, а дзвінок почнеться з його картки в розділі «Найближчі».",
  "help.q5": "Як працюють групові дзвінки?",
  "help.a5": "Торкніться кнопки дзвінка в групі. Голосовий або відеодзвінок дзвонить усім вільним учасникам групи; голосовий чат нікому не дзвонить, а інші приєднуються, коли захочуть. Будь-хто в групі може приєднатися до поточного дзвінка з банера вгорі чату. До 64 людей.",
  "help.q6": "Як приховати чат?",
  "help.a6": "Відкрийте його інформацію й увімкніть «Замок для чату». Чат перейде до «Чатів під замком» угорі списку чатів, які відкриваються вашим PIN-кодом.",
  "help.version": "Parley {version}", // en
  "home.pick": "Виберіть розділ, щоб переглянути та змінити його налаштування.",
  "chats.theme": "Тема чату",
  "wallpaper.plain": "Однотонна",
  "wallpaper.photo": "Ваше фото",
  "wallpaper.upload": "Завантажити фото",
  "wallpaper.change": "Змінити фото",
  "wallpaper.uploading": "Завантажуємо фото…",
  "wallpaper.photoSet": "Фото встановлено як тему чату",
  "wallpaper.photoRemoved": "Фото видалено",
  "wallpaper.remove": "Видалити фото",
  "privacy.seen": "Що бачать інші",
  "privacy.seenNote": "«Мої контакти» — це люди, з якими ви листувалися або розмовляли.",
  "privacy.everyoneSub": "Будь-хто в Parley",
  "privacy.contactsSub": "Люди, з якими ви спілкувалися або дзвонили",
  "privacy.hiddenSub": "Приховано від усіх",
  "privacy.noAddSub": "Ніхто не може додати вас",
  "privacy.photoNote": "Ті, хто не може бачити ваше фото, бачать ваші ініціали.",
  "privacy.blockedTitle": "Заблоковані",
  "privacy.blockedNote": "Заблоковані люди не можуть писати вам, телефонувати вам і бачити ваш профіль.",
  "privacy.howToBlock": "Щоб заблокувати когось, відкрийте інформацію про його чат.",
  "privacy.unblock": "Розблокувати",
  "privacy.unblockName": "Розблокувати: {name}",
  "notify.style": "Стиль сповіщень",
  "home.invite": "Запросити друга",
  "home.inviteSub": "Надіслати комусь посилання на Parley",
  "home.inviteText": "Приєднуйся до мене в Parley",
  "help.feedbackSub": "Розкажіть команді, що працює, а що ні",
  "help.privacy": "Політика конфіденційності",
  "help.privacySub": "Як Parley обробляє ваші дані",
  "section.manageStorage": "Керування сховищем",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "Коли вимкнено, фото зменшуються перед надсиланням.",
  "storage.device": "На цьому пристрої",
  "storage.manage": "Керування сховищем",
  "storage.manageSub": "{size} медіа на цьому пристрої",
  "storage.manageSubNone": "На цьому пристрої ще немає медіа",
  "storage.network": "Мережа",
  "autoDownload.title": "Автозавантаження медіа",
  "autoDownload.mobile": "У мобільній мережі",
  "autoDownload.wifi": "У мережі Wi-Fi",
  "autoDownload.none": "Без медіа",
  "autoDownload.all": "Усі медіа",
  "autoDownload.photos": "Фото",
  "autoDownload.audio": "Аудіо",
  "autoDownload.videos": "Відео",
  "autoDownload.documents": "Документи",
  "autoDownload.audioSub": "Голосові повідомлення й аудіофайли",
  "autoDownload.documentsSub": "Зберігаються на цьому пристрої, тому відкриваються одразу",
  "autoDownload.note": "Ваші власні медіа показуються завжди. Комп’ютери завжди вважаються Wi-Fi.",
  "autoDownload.sheetNote": "Позначене завантажується автоматично в цій мережі. Решта чекає на дотик.",
  "quality.title": "Якість завантажуваних медіа",
  "quality.row": "Фото та відео",
  "quality.standard": "Стандартна якість",
  "quality.standardSub": "Менші й швидші для надсилання, найкраще для мобільного трафіку",
  "quality.hd": "HD-якість",
  "quality.hdSub": "Чіткіше та приблизно вчетверо більше",
  "quality.note": "Кожне фото чи відео можна надіслати й інакше: торкніться HD перед надсиланням.",
  "manage.onDevice": "Медіа на цьому пристрої",
  "manage.legendMedia": "Медіа",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Сховище, яке цей браузер надає Parley: {media} медіа, {other} інших даних, {free} вільно",
  "manage.honest": "Видалення тут звільняє місце лише на цьому пристрої. Файли завантажуються знову, коли ви їх відкриваєте.",
  "manage.review": "Переглянути й видалити елементи",
  "manage.large": "Більші за 5 МБ",
  "manage.chats": "Чати",
  "manage.statuses": "Оновлення статусу",
  "manage.other": "Other media",
  "manage.otherSub": "З чатів, які цей браузер давно не відкривав",
  "manage.count_one": "{count} файл · {size}",
  "manage.count_other": "{count} файлу · {size}",
  "manage.count_few": "{count} файли · {size}",
  "manage.count_many": "{count} файлів · {size}",
  "manage.files_one": "{count} файл",
  "manage.files_other": "{count} файлу",
  "manage.files_few": "{count} файли",
  "manage.files_many": "{count} файлів",
  "manage.emptyTitle": "Тут поки нічого не збережено",
  "manage.emptyText": "Медіа, які ви відкриваєте, зберігаються на цьому пристрої, тому ніколи не завантажуються двічі.",
  "manage.sort": "Сортувати",
  "manage.largest": "Найбільші",
  "manage.newest": "Найновіші",
  "manage.selectAll": "Вибрати все",
  "manage.selectNone": "Зняти вибір",
  "manage.selected_one": "Вибрано: {count} · {size}",
  "manage.selected_other": "Вибрано: {count} · {size}",
  "manage.selected_few": "Вибрано: {count} · {size}",
  "manage.selected_many": "Вибрано: {count} · {size}",
  "manage.delete": "Видалити з цього пристрою",
  "manage.deleteTitle_one": "Видалити {count} файл із цього пристрою?",
  "manage.deleteTitle_other": "Видалити {count} файлу із цього пристрою?",
  "manage.deleteTitle_few": "Видалити {count} файли із цього пристрою?",
  "manage.deleteTitle_many": "Видалити {count} файлів із цього пристрою?",
  "manage.deleteBody": "Вони залишаються в чаті. Знову завантажуються із сервера Parley, коли ви їх відкриваєте.",
  "manage.freeUp": "Звільнити місце",
  "manage.freeUpTitle": "Звільнити {size}?",
  "manage.freeUpBody": "Повідомлення залишаються. Фото, відео, голосові повідомлення й документи цього чату зникнуть із цього пристрою та завантажаться знову, коли ви їх відкриєте.",
  "manage.freed": "Звільнено {size}",
  "manage.pick": "Вибрати {name}",
  "manage.chatEmpty": "Нічого з цього чату немає на цьому пристрої",
  "manage.back": "Назад до керування сховищем",
  "manage.file": "Файл",
  "section.payments": "Платежі",
  "home.paymentsSub": "Ваш UPI ID для запитів на оплату",
  "payments.yourId": "Ваш UPI ID",
  "payments.idLabel": "UPI ID", // en
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "Введіть UPI ID на кшталт name@bank.",
  "payments.nameLabel": "Ім’я, яке бачать платники",
  "payments.sealedNote": "Зашифровано для ваших пристроїв. Інші бачать його лише на платіжних картках, які ви їм надсилаєте.",
  "payments.saved": "UPI ID збережено",
  "payments.cantSave": "Цей пристрій поки не може його зберегти. Відкрийте Parley на іншому своєму пристрої й спробуйте ще раз.",
  "payments.emptyTitle": "Додайте свій UPI ID",
  "payments.emptyBody": "Щоб люди могли сплатити вам із запиту на оплату у власному UPI-застосунку. Його зашифровано для ваших пристроїв; інші бачать його лише на картках, які ви їм надсилаєте.",
  "payments.add": "Додати UPI ID",
  "payments.change": "Змінити UPI ID",
  "payments.shownAs": "Показується як {name}",
  "payments.idNote": "Запити на оплату, які ви надсилаєте, містять цей UPI ID, зашифрований у картці.",
  "payments.showQr": "Показати мій UPI QR",
  "payments.showQrSub": "Код, який кожен може відсканувати, щоб заплатити вам",
  "payments.qrLabel": "UPI QR-код для оплати: {name}",
  "payments.qrScan": "Скануйте будь-яким UPI-застосунком, щоб сплатити",
  "payments.remove": "Видалити UPI ID",
  "payments.removeTitle": "Видалити ваш UPI ID?",
  "payments.removeBody": "Його буде видалено з усіх ваших пристроїв. Картки, які ви вже надіслали, зберігають UPI ID, що в них є.",
  "payments.lockedTitle": "Збережено на ваших інших пристроях",
  "payments.lockedSub": "Зашифровано так, що його можуть прочитати лише ваші пристрої",
  "payments.lockedNote": "Він з’явиться тут, щойно один із ваших інших пристроїв із відкритим Parley надішле цьому ключ.",
  "payments.lockedForm": "Ваш збережений UPI ID зашифровано для інших пристроїв, і прочитати його тут поки не можна. Відкрийте Parley на одному з них або введіть його тут.",
  "payments.howTitle": "Як працюють платежі",
  "payments.how1": "«Додати вкладення → Платіж» у чаті просить когось заплатити вам, ділить рахунок у групі або платить комусь. «Сплатити через UPI» відкриває UPI-застосунок платника з уже введеною сумою; на комп’ютері показує UPI QR-код для сканування.",
  "payments.how2": "Parley не переказує гроші й не бачить платежів. «Сплачено» та «Отримано» — це те, що люди натискають на картці, тож перевірте свій UPI-застосунок або банк, щоб бути впевненими.",
  "payments.how3": "Картки мають наскрізне шифрування: сервер ніколи не бачить суму, нотатку чи чийсь UPI ID.",
  "import.auto": "Усі чати з файлу імпортуються одразу. Parley знаходить ваше ім’я в кожному з них.",
  "import.source.whatsapp": "Виберіть експортований файл .zip або .txt",
  "import.source.telegram": "Виберіть експортований файл result.json",
  "chatBackup.downloaded": "Завантажено",
  "chats.callLogKeep": "Зберігати, доки не видалю",
  "chats.callLogKeepSub": "Дзвінки залишаються, доки ви їх не видалите.",
  "chats.callLogDay": "1 день",
  "chats.callLogDaySub": "Дзвінки видаляються через день.",
  "chats.callLogWeek": "1 тиждень",
  "chats.callLogWeekSub": "Дзвінки видаляються через тиждень.",
  "chats.callLogQuarter": "3 місяці",
  "chats.callLogQuarterSub": "Дзвінки видаляються через три місяці.",
  "data.downloadAction": "Завантажити",
  "data.started": "Завантаження розпочато",
  "data.preparing": "Готуємо ваше завантаження",
  "notify.status": "Статус",
  "notify.statusSub": "Сповіщення, коли хтось згадує вас в оновленні статусу",
  "notify.outgoingSound": "Звук вихідних повідомлень",
  "notify.outgoingSoundSub": "Відтворює мелодію чату, коли ви надсилаєте повідомлення",
  "security.title": "Безпека",
  "security.notify": "Сповіщення безпеки",
  "appearance.themeAuto": "Автоматично",
  "appearance.themeNote": "«Автоматично» відповідає світлому чи темному режиму вашого телефона.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "Отримуйте сповіщення на інших пристроях, коли у ваш обліковий запис входять з нового місця.",
  "security.alertTitle": "Новий вхід у ваш обліковий запис",
  "security.alertBody": "{device}. Якщо це були не ви, вийдіть з нього в розділі «Налаштування → Під’єднані пристрої».",
  "strict.group": "Суворий режим",
  "strict.title": "Суворий режим",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "Для тих, кого можуть переслідувати: журналістів, активістів, публічних осіб або людей, яких цькують.",
  "strict.onNote": "Налаштування, які він змінив, зберігаються, поки режим увімкнено. Після вимкнення вони повертаються до попередніх значень.",
  "strict.held": "Це задає суворий режим. Вимкніть його, щоб змінити.",
  "strict.heldShort": "Вимкнено, поки увімкнено суворий режим",
  "strict.askTitle": "Увімкнути суворий режим?",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "Сповіщення безпеки залишаються ввімкненими",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "Увімкнути",
  "strict.turnedOn": "Суворий режим увімкнено",
  "strict.turnedOff": "Суворий режим вимкнено. Ваші налаштування повернуто до попередніх.",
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
