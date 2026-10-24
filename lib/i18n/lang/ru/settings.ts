import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const ru: Translation<typeof en> = {
  "appLock.biometric": "Разблокировать отпечатком или лицом",
  "appLock.useBiometric": "Использовать отпечаток или лицо",
  "appLock.biometricReason": "Разблокировать Parley",
  "import.media.clear": "Очистить медиа",
  "import.media.clearTitle": "Удалить медиафайлы со всех ваших устройств?",
  "import.media.clearText": "Фото, видео и файлы из этого чата будут удалены со всех ваших устройств. Сообщения останутся.",
  "import.media.clearConfirm": "Очистить медиа",
  "import.media.cleared": "Медиафайлы удалены",
  "import.contacts.title": "Контакты из файла",
  "import.contacts.text": "Используйте файл контактов (.vcf) с телефона, iCloud или Google Contacts.",
  "import.contacts.choose": "Выберите файл контактов",
  "import.contacts.count_one": "{count} контакт с номером",
  "import.contacts.count_few": "{count} контакта с номером",
  "import.contacts.count_many": "{count} контактов с номером",
  "import.contacts.count_other": "{count} контакта с номером",
  "import.contacts.find": "Найти в Parley",
  "import.contacts.error": "В этом файле нет контактов с номером.",
  "import.row.title": "Импорт чатов",
  "import.row.sub": "Перенесите чаты из WhatsApp или Telegram",
  "import.title": "Импортированные чаты",
  "import.empty.title": "Нет импортированных чатов",
  "import.empty.text": "Импортированные чаты защищены сквозным шифрованием. Они отображаются на всех ваших устройствах, а Parley не может их прочитать.",
  "import.count_one": "{count} сообщение",
  "import.count_few": "{count} сообщения",
  "import.count_many": "{count} сообщений",
  "import.count_other": "{count} сообщения",
  "import.files_one": "{count} файл",
  "import.files_few": "{count} файла",
  "import.files_many": "{count} файлов",
  "import.files_other": "{count} файла",
  "import.choose": "Выбрать файл",
  "import.another": "Выбрать другой файл",
  "import.reading": "Чтение файла…",
  "import.review.title": "Выберите, что импортировать",
  "import.review.text": "Отметьте чаты для импорта. Затем выберите своё имя в каждом из них.",
  "import.review.me": "Какое имя ваше?",
  "import.review.notSure": "Не знаю",
  "import.review.import_one": "Импортировать {count} чат",
  "import.review.import_few": "Импортировать {count} чата",
  "import.review.import_many": "Импортировать {count} чатов",
  "import.review.import_other": "Импортировать {count} чата",
  "import.review.none": "Выберите чат",
  "import.saving": "Импорт… {done} из {total}",
  "import.done.title": "Чаты импортированы",
  "import.done.text": "Они уже здесь и будут появляться на других ваших устройствах по мере синхронизации.",
  "import.missing_one": "{count} файл не был в экспорте, поэтому его нельзя показать.",
  "import.missing_few": "{count} файла не были в экспорте, поэтому их нельзя показать.",
  "import.missing_many": "{count} файлов не было в экспорте, поэтому их нельзя показать.",
  "import.missing_other": "{count} файла не были в экспорте, поэтому их нельзя показать.",
  "import.error.notExport": "Это не экспорт из WhatsApp или Telegram.",
  "import.error.read": "Parley не смог прочитать этот файл.",
  "import.viewer.note": "Сквозное шифрование. Parley не может прочитать эти чаты, но они отображаются на всех ваших устройствах.",
  "import.syncing": "Отправка на другие ваши устройства…",
  "import.media.missing": "Нет в экспорте",
  "import.media.open": "Открыть",
  "import.remove": "Удалить чат",
  "import.remove.title": "Удалить этот чат?",
  "import.remove.text": "Чат будет удалён с этого устройства и с других ваших устройств. Файл экспорта не изменится.",
  "import.remove.confirm": "Удалить",
  "import.how.title": "Как экспортировать",
  "import.how.whatsapp": "В WhatsApp откройте чат и выберите «Экспорт чата». Выберите «Включить медиафайлы», чтобы перенести фото и голосовые сообщения, затем сохраните файл.",
  "import.how.telegram": "В Telegram Desktop выберите «Экспорт истории чата» и укажите JSON. Затем выберите этот файл здесь.",
  "chats.showUpdates": "Показать обновления",
  "chats.showUpdatesOn": "Обновления отображаются в списке чатов",
  "chats.showUpdatesOff": "Обновления скрыты из списка чатов",
  "notify.testAlert": "Отправить тестовое уведомление",
  "notify.testAlertSub": "Отправляется по одному на каждое ваше устройство",
  "notify.testAlertOff": "Сначала включите уведомления выше",
  "notify.testAlertSend": "Отправить",
  "notify.testSent": "Тестовое уведомление отправлено. Оно должно прийти в течение нескольких секунд.",
  "notify.testNone": "Ни одно устройство пока не настроено на получение уведомлений.",
  "notify.testBody": "Уведомления работают на этом устройстве.",
  "privacy.messagesQuestion": "Кто может писать вам",
  "privacy.messagesNote": "Тот, кто не может написать вам, узнает об этом, когда попробует начать чат. Чат, которым вы уже обмениваетесь, остаётся открытым.",
  "privacy.noMessagesSub": "Никто не может начать с вами чат",
  "backup.sub": "Храните сообщения в файле, который открывается только вашей кодовой фразой",
  "backup.saveTitle": "Сохранить резервную копию",
  "backup.saveBody": "Parley записывает сообщения, которые прочитал этот браузер, в один файл и шифрует его вашей кодовой фразой. Parley не хранит этот файл. Если вы потеряете кодовую фразу, резервную копию будет невозможно открыть.",
  "backup.passphrase": "Кодовая фраза",
  "backup.again": "Введите ещё раз",
  "backup.save": "Сохранить копию",
  "backup.saving": "Создаём резервную копию…",
  "backup.saved_one": "Сохранена резервная копия: {count} сообщение.",
  "backup.saved_few": "Сохранена резервная копия: {count} сообщения.",
  "backup.saved_many": "Сохранена резервная копия: {count} сообщений.",
  "backup.saved_other": "Сохранена резервная копия: {count} сообщения.",
  "backup.restoreTitle": "Восстановить резервную копию",
  "backup.restoreBody": "Выберите файл резервной копии и введите его кодовую фразу. Сообщения вернутся в этот браузер, и страница перезагрузится.",
  "backup.file": "Файл резервной копии",
  "backup.restore": "Восстановить",
  "backup.restoring": "Восстанавливаем…",
  "backup.restored_one": "Восстановлено сообщение: {count}. Перезагружаем…",
  "backup.restored_few": "Восстановлено сообщения: {count}. Перезагружаем…",
  "backup.restored_many": "Восстановлено сообщений: {count}. Перезагружаем…",
  "backup.restored_other": "Восстановлено сообщения: {count}. Перезагружаем…",
  back: "Назад к настройкам",
  title: "Настройки",
  "section.account": "Аккаунт",
  "section.privacy": "Конфиденциальность",
  "section.devices": "Подключённые устройства",
  "section.chats": "Чаты",
  "section.notifications": "Уведомления",
  "section.appearance": "Оформление",
  "section.accessibility": "Специальные возможности",
  "section.storage": "Ваши данные",
  "section.help": "Помощь и о приложении",
  "section.notFound": "Не найдено",
  "section.missing": "Такой страницы настроек нет.",
  "appearance.theme": "Тема",
  "appearance.themeLight": "Светлая",
  "appearance.themeDark": "Тёмная",
  "appearance.languageHint": "Меню и подписи меняются сразу. Сообщения остаются на том языке, на котором были написаны.",
  "home.aboutEmpty": "Добавить строку о себе",
  "home.accountSub": "Фото, имя, имя пользователя, телефон, пароль, ваши данные",
  "home.privacySub": "Время последнего посещения, фото, «О себе», группы, статусы, отчёты о прочтении, заблокированные",
  "home.devicesSub": "Где вы вошли, подключение нового устройства",
  "home.chatsSub": "Новые чаты, архив, медиа, закрытые чаты",
  "home.notificationsSub": "Сообщения, группы, звонки, сигнал сообщений",
  "home.accessibilitySub": "Анимации, размер текста, контраст",
  "home.helpSub": "Вопросы, сочетания клавиш, что Parley пока не умеет",
  "home.signOut": "Выйти",
  "home.signingOut": "Выходим…",
  "home.signOutTitle": "Выйти из Parley?",
  "home.signOutBody": "Этот браузер забудет ваши чаты и ключи. Войти снова можно в любое время.",
  "home.signOutAction": "Выйти",
  "home.signedInAs": "Вы вошли как {handle}",
  "account.photoUpdated": "Фото профиля обновлено",
  "account.photoRemoved": "Фото профиля удалено",
  "account.name": "Имя",
  "account.about": "О себе",
  "account.saveProfile": "Сохранить профиль",
  "account.profileSaved": "Профиль сохранён",
  "account.saving": "Сохраняем…",
  "profile.editName": "Изменить имя",
  "profile.editAbout": "Изменить «О себе»",
  "profile.addAbout": "Добавить строку о себе",
  "profile.hint": "Нажмите на имя, строку о себе или баннер, чтобы их изменить.",
  "profile.bannerUpdated": "Баннер обновлён",
  "profile.bannerRemoved": "Баннер удалён",
  "bump.open": "Коснуться, чтобы поделиться",
  "bump.title": "Коснитесь, чтобы поделиться",
  "bump.listenTitle": "Прикоснитесь телефонами друг к другу",
  "bump.timeout": "Ни один телефон не оказался достаточно близко",
  "bump.again": "Попробовать снова",
  "bump.desktop": "Касание работает между двумя телефонами, на каждом из которых открыт Parley",
  "bump.noSound": "Этот браузер не может передавать контакт звуком",
  "bump.micOff": "Разрешите Parley доступ к микрофону, чтобы использовать касание",
  "bump.save": "Сохранить контакт",
  "bump.notNow": "Не сейчас",
  "bump.saved": "Сохранено в контактах",
  "username.title": "Имя пользователя",
  "username.changed": "Теперь ваше имя пользователя: {handle}",
  "username.wait": "Вы недавно меняли имя пользователя. Изменить его снова можно будет {date}.",
  "username.invalid": "Используйте от 3 до 24 строчных букв, цифр, точек или подчёркиваний.",
  "username.rules": "От 3 до 24 строчных букв, цифр, точек или подчёркиваний. Менять имя можно раз в 14 дней. Старое имя освобождается, и его может занять любой, а люди, которые вас знают, увидят новое.",
  "username.change": "Изменить имя пользователя",
  "phone.title": "Номер телефона",
  "phone.placeholder": "Необязательно, например +7 900 000-00-00",
  "phone.hint": "Люди могут найти вас по номеру, когда ищут в Parley. Ваш номер никогда не показывается в результатах поиска.",
  "phone.save": "Сохранить номер",
  "phone.saved": "Номер телефона сохранён",
  "phone.removed": "Номер телефона удалён",
  "password.title": "Пароль",
  "password.mismatch": "Новые пароли не совпадают.",
  "password.changed": "Пароль изменён. Другие устройства вышли из аккаунта.",
  "password.current": "Текущий пароль",
  "password.newPlaceholder": "Новый пароль (не менее {min} символов)",
  "password.new": "Новый пароль",
  "password.againPlaceholder": "Введите новый пароль ещё раз",
  "password.confirm": "Подтвердите новый пароль",
  "password.changing": "Меняем…",
  "password.change": "Изменить пароль",
  "twoStep.title": "Двухэтапная проверка",
  "passkeys.title": "Ключи доступа",
  "passkeys.intro": "Входите по отпечатку пальца, распознаванию лица или блокировке экрана вместо пароля.",
  "passkeys.none": "Ключей доступа пока нет.",
  "passkeys.addedOn": "Добавлен {date}",
  "passkeys.lastUsed": "Последний раз использован {date}",
  "passkeys.neverUsed": "Ещё не использовался",
  "passkeys.namePlaceholder": "Назовите этот ключ доступа",
  "passkeys.add": "Добавить ключ доступа",
  "passkeys.remove": "Удалить",
  "passkeys.removeTitle": "Удалить этот ключ доступа?",
  "passkeys.removeText": "Войти с его помощью вы больше не сможете.",
  "passkeys.removed": "Ключ доступа удалён",
  "passkeys.added": "Ключ доступа добавлен",
  "passkeys.unsupported": "Этот браузер не может использовать ключи доступа.",
  "passkeys.defaultName": "Ключ доступа",
  "twoStep.turnedOn": "Двухэтапная проверка включена",
  "twoStep.turnedOff": "Двухэтапная проверка выключена",
  "twoStep.checking": "Проверяем…",
  "twoStep.onText": "Включено. Для входа нужен код из приложения-аутентификатора.",
  "twoStep.yourPassword": "Ваш пароль",
  "twoStep.passwordLabel": "Пароль для выключения двухэтапной проверки",
  "twoStep.turnOff": "Выключить",
  "twoStep.turnOffButton": "Выключить двухэтапную проверку",
  "twoStep.setupText": "Добавьте этот ключ в приложение-аутентификатор (Google Authenticator, 1Password, Authy), затем введите шестизначный код, который оно покажет.",
  "twoStep.copyKey": "Скопировать ключ настройки",
  "twoStep.keyCopied": "Ключ настройки скопирован",
  "twoStep.codePlaceholder": "Шестизначный код",
  "twoStep.codeLabel": "Код из приложения",
  "twoStep.turnOn": "Включить",
  "twoStep.offText": "Выключено. Добавьте второй шаг, чтобы входить с нового устройства.",
  "twoStep.setUp": "Настроить",
  "recovery.title": "Код восстановления",
  "recovery.created": "Создан новый код восстановления. Старый больше не работает.",
  "recovery.text": "Используйте этот код вместе с именем пользователя, чтобы сбросить забытый пароль. Если создать новый код, старый перестанет работать.",
  "recovery.passwordLabel": "Пароль для создания нового кода восстановления",
  "recovery.createCode": "Создать новый код",
  "recovery.createNew": "Создать новый код восстановления",
  "recovery.sheetTitle": "Ваш новый код восстановления",
  "recovery.sheetText": "Запишите его и храните в надёжном месте. Он больше не будет показан.",
  "recovery.saved": "Я его сохранил",
  "data.download": "Скачать мои данные",
  "data.downloadSub": "ZIP-архив с вашими чатами, звонками, статусами, настройками и медиа",
  "data.preparing": "Готовим загрузку",
  "deleteAccount.row": "Удалить аккаунт",
  "deleteAccount.rowSub": "Удаляет профиль, начатые вами чаты и ваши данные",
  "deleteAccount.title": "Удалить ваш аккаунт?",
  "deleteAccount.body": "Это нельзя отменить. Вы выйдете из всех групп, ваши сообщения будут удалены из чатов, а ваши контакты будут видеть на вашем месте «Удалённый аккаунт».",
  "deleteAccount.name": "Удалённый аккаунт",
  "deleteAccount.passwordLabel": "Пароль для удаления аккаунта",
  "deleteAccount.keep": "Оставить аккаунт",
  "deleteAccount.deleting": "Удаляем…",
  "visibility.everyone": "Все",
  "visibility.contacts": "Мои контакты",
  "visibility.nobody": "Никто",
  "privacy.lastSeen": "Время последнего посещения",
  "privacy.lastSeenQuestion": "Кто может видеть, когда вы были в сети",
  "privacy.lastSeenNote": "Если выбрать «Никто», вы также не сможете видеть время последнего посещения других людей.",
  "privacy.photo": "Фото профиля",
  "privacy.photoQuestion": "Кто может видеть ваше фото профиля",
  "privacy.about": "О себе",
  "privacy.aboutQuestion": "Кто может видеть вашу строку «О себе»",
  "privacy.groups": "Группы",
  "privacy.groupsQuestion": "Кто может добавлять вас в группы",
  "privacy.groupsNote": "Тот, кто не может вас добавить, узнает об этом и сможет отправить вам ссылку для вступления.",
  "privacy.calls": "Звонки",
  "privacy.silenceCalls": "Отключать звонки от неизвестных",
  "privacy.silenceCallsSub": "Звонки от людей, которых нет в ваших контактах, не звонят. Они показываются в «Звонках» как пропущенные.",
  "privacy.messages": "Сообщения",
  "privacy.readReceipts": "Отчёты о прочтении",
  "privacy.readReceiptsSub": "Синие галочки, когда вы прочитали сообщение",
  "privacy.typing": "Индикатор набора текста",
  "privacy.typingSub": "Показывать людям, когда вы печатаете",
  "privacy.blocked": "Заблокированные ({count})",
  "privacy.noneBlocked": "Никто не заблокирован",
  "privacy.unknownPerson": "Неизвестный человек",
  "privacy.unblocked": "Разблокирован",
  "devices.title": "Использовать Parley в другом браузере",
  "devices.text": "Покажите код здесь, отсканируйте его или введите там, затем разрешите вход. В новом браузере пароль не нужен.",
  "devices.signedIn": "Вход выполнен",
  "devices.thisDevice": "{device} · это устройство",
  "devices.activeNow": "Активен сейчас · с {since}",
  "devices.lastActive": "Последняя активность: {when} · с {since}",
  "devices.signOut": "Выйти на устройстве {device}",
  "devices.signedOut": "Вы вышли на этом устройстве",
  "devices.othersTitle": "Выйти на других устройствах?",
  "devices.othersBody": "Везде, кроме этого устройства, придётся войти снова.",
  "devices.othersAction": "Выйти на других устройствах",
  "devices.othersDone": "Выход на других устройствах выполнен",
  "devices.signOutAll": "Выйти на всех других устройствах",
  "devices.label": "{browser} на {os}",
  "devices.browser": "Браузер",
  "devices.unknownOs": "Неизвестное устройство",
  "timer.off": "Выкл.",
  "timer.offSub": "Сообщения остаются, пока кто-нибудь их не удалит",
  "timer.24h": "24 часа",
  "timer.24hSub": "Сообщения исчезают через сутки",
  "timer.7d": "7 дней",
  "timer.7dSub": "Сообщения исчезают через неделю",
  "timer.90d": "90 дней",
  "timer.90dSub": "Сообщения исчезают через три месяца",
  "chats.display": "Отображение",
  "chats.enterSends": "Enter отправляет",
  "chats.enterSendsSub": "На компьютере: Enter отправляет, Shift+Enter добавляет строку",
  "chats.listOpensOn": "Список чатов открывается на",
  "chats.newChats": "Новые чаты",
  "chats.timer": "Исчезающие сообщения по умолчанию",
  "chats.timerOffSub": "Выкл. Новые чаты сохраняют свои сообщения",
  "chats.timerOn": "Новые чаты начинаются с режима: {length}",
  "chats.timerOff": "Новые чаты сохраняют сообщения",
  "chats.timerNote": "Относится к чатам, которых нет в вашем списке. Каждый чат по-прежнему может сам менять таймер на экране информации.",
  "chats.archive": "Архив",
  "chats.keepArchived": "Оставлять чаты в архиве",
  "chats.keepArchivedOn": "Новые сообщения их не возвращают из архива",
  "chats.keepArchivedOff": "Новые сообщения возвращают их из архива",
  "chats.links": "Ссылки",
  "chats.linkPreviews": "Предпросмотр ссылок",
  "chats.linkPreviewsOn": "Карточки веб-ссылок в чатах",
  "chats.linkPreviewsOff": "Без карточек и без загрузки ссылок, которые вы отправляете",
  "chats.voiceTranscripts": "Расшифровка голосовых сообщений",
  "chats.voiceTranscriptsOn": "Голосовые сообщения отправляются вместе с текстовой версией.",
  "chats.voiceTranscriptsOff": "Голосовые сообщения отправляются без текстовой версии.",
  "chats.voiceTranscriptsNote": "Chrome и Edge отправляют аудио в свою службу распознавания речи, чтобы записать его, поэтому текст создаёт эта служба. Другие браузеры текст не отправляют.",
  "chats.linkPreviewsNote": "Когда вы отправляете ссылку, сервер Parley один раз загружает страницу, чтобы создать карточку, поэтому сайт видит сервер, а не вас. Если выключить эту функцию, ссылки, которые вы отправляете, не загружаются.",
  "chats.history": "История",
  "chats.clearAll": "Очистить все чаты",
  "chats.clearAllSub": "Очищает каждый чат. Чаты остаются в вашем списке.",
  "chats.clearAllTitle": "Очистить все чаты?",
  "chats.clearAllBody": "Каждое сообщение будет удалено из ваших чатов. Группы и контакты остаются.",
  "chats.clearAllAction": "Очистить всё",
  "chats.cleared": "Все чаты очищены",
  "locked.count_one": "{count} чат открывается вашим PIN-кодом",
  "locked.count_few": "{count} чата открываются вашим PIN-кодом",
  "locked.count_many": "{count} чатов открываются вашим PIN-кодом",
  "locked.count_other": "{count} чата открываются вашим PIN-кодом",
  "locked.none": "Сейчас ничего не заблокировано",
  "locked.start": "Чтобы начать, заблокируйте чат на экране его информации",
  "locked.show": "Показывать в списке чатов",
  "locked.showOn": "Строка вверху «Чатов»",
  "locked.showOff": "Открывать их только отсюда",
  "locked.showLabel": "Показывать заблокированные чаты в списке чатов",
  "locked.changePin": "Изменить PIN-код",
  "locked.changePinSub": "PIN-код, который открывает все заблокированные чаты",
  "locked.turnOff": "Выключить блокировку чатов",
  "locked.turnOffSub": "Разблокирует все чаты и забывает PIN-код",
  "locked.currentPin": "Введите текущий PIN-код",
  "locked.currentPinHint": "Тот, которым вы открываете заблокированные чаты.",
  "locked.newPin": "Выберите новый PIN-код",
  "locked.newPinHint": "От 4 до 6 цифр.",
  "locked.newPinAgain": "Введите новый PIN-код ещё раз",
  "locked.pinChanged": "PIN-код изменён",
  "locked.turnOffHint": "Все заблокированные чаты вернутся в «Чаты», а PIN-код будет забыт.",
  "locked.turnedOff": "Блокировка чатов выключена. Заблокированные чаты вернулись в «Чаты».",
  "notify.desktopOn": "Оповещения на компьютере включены",
  "notify.stayOff": "Оповещения выключены",
  "notify.pushOn": "Оповещения включены для этого браузера",
  "notify.pushOff": "Оповещения выключены для этого браузера",
  "notify.closedOn": "Включено для этого браузера, даже когда Parley закрыт",
  "notify.closedOff": "Получать сообщения и звонки в этом браузере, когда Parley закрыт",
  "notify.blocked": "Заблокировано в настройках сайтов браузера",
  "notify.closedUnsupported": "Этот браузер не может показывать оповещения, когда Parley закрыт",
  "notify.messages": "Сообщения",
  "notify.messagesSub": "Новые сообщения в чатах один на один",
  "notify.groups": "Группы",
  "notify.groupsSub": "Новые сообщения в группах и объявлениях",
  "notify.calls": "Звонки",
  "notify.callsSub": "Входящие голосовые и видеозвонки",
  "notify.previews": "Показывать предпросмотр",
  "notify.previewsSub": "Текст сообщения в оповещении",
  "notify.sounds": "Звуки",
  "notify.soundsSub": "Звук при каждом оповещении",
  "notify.permGranted": "Включено, пока Parley открыт в другой вкладке",
  "notify.permUnsupported": "Не поддерживается в этом браузере",
  "notify.permDefault": "Разрешите показывать оповещения, когда вы заняты другим делом",
  "notify.desktop": "Оповещения на компьютере",
  "notify.allow": "Разрешить",
  "notify.on": "Вкл.",
  "notify.off": "Выкл.",
  "notify.closed": "Оповещения, когда Parley закрыт",
  "notify.sendFor": "Присылать оповещения о",
  "notify.tone": "Сигнал сообщений",
  "notify.play": "Воспроизвести: {tone}",
  "notify.toneOn": "Звучит, когда приходит сообщение и Parley открыт, если этот чат не на экране и не отключён.",
  "notify.toneOff": "Звуки выключены, поэтому сообщения приходят беззвучно. Включите «Звуки» выше, чтобы слышать этот сигнал.",
  "notify.footer": "Оповещения на компьютере показываются, пока Parley открыт в фоновой вкладке. Оповещения при закрытом Parley настраиваются для каждого браузера. На iPhone и iPad сначала добавьте Parley на главный экран, а затем включите их там.",
  "tone.glass": "Стекло",
  "tone.glassHint": "Два ярких щелчка",
  "tone.pop": "Хлопок",
  "tone.popHint": "Короткий восходящий звук",
  "tone.chime": "Колокольчик",
  "tone.chimeHint": "Три восходящие ноты",
  "tone.drop": "Капля",
  "tone.dropHint": "Падающая капля воды",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Сохранено для вашего аккаунта",
  "storage.chats": "Чаты",
  "storage.texts": "Текстовые сообщения",
  "storage.media": "Фото, голосовые сообщения и стикеры",
  "storage.documents": "Документы",
  "storage.none": "Нет",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Статусы",
  "storage.statusesValue": "{mine} ваших · {others} от других",
  "storage.calls": "Записи в журнале звонков",
  "storage.note": "Ваши чаты хранятся на сервере Parley, поэтому они есть на каждом устройстве, с которого вы входите. Статусы исчезают через 24 часа. Исчезающие сообщения следуют настройке каждого чата.",
  "storage.zipNote": "ZIP содержит файл JSON со всем, что есть в вашем аккаунте, а также фото, видео, голосовые сообщения и документы, которые вы видите. Чтобы удалить всё, удалите аккаунт в разделе «Аккаунт».",
  "a11y.motion": "Анимации и контраст",
  "a11y.reduceMotion": "Уменьшить анимацию",
  "a11y.reduceMotionSub": "Отключить большую часть анимаций",
  "a11y.highContrast": "Высокий контраст",
  "a11y.highContrastSub": "Более заметные границы и текст",
  "a11y.textSize": "Размер текста",
  "a11y.sizeDefault": "Обычный",
  "a11y.sizeLarger": "Крупнее",
  "a11y.sizeLargest": "Самый крупный",
  "a11y.textNote": "Текст увеличивается во всём приложении.",
  "help.shortcutsSub": "Поиск, новый чат, архив, отправка",
  "help.questions": "Частые вопросы",
  "help.q1": "Как найти человека?",
  "help.a1": "Нажмите кнопку создания сообщения в «Чатах» и ищите по имени, имени пользователя или номеру телефона. Человек появится в результатах, только если у него есть аккаунт в Parley.",
  "help.q2": "Как создать группу?",
  "help.a2": "Нажмите кнопку создания сообщения, выберите «Новая группа», отметьте людей, затем дайте группе название.",
  "help.q3": "Что такое сообщества?",
  "help.a3": "Сообщество содержит канал объявлений, в который пишут только его администраторы, и любые группы, которые создали его участники. Вступить в сообщество можно в разделе «Сообщества».",
  "help.q4": "Как работают запланированные звонки?",
  "help.q5": "Как работают групповые звонки?",
  "help.q6": "Как скрыть чат?",
  "help.a6": "Откройте экран информации о чате и включите «Блокировку чата». Чат переместится в «Закрытые чаты» вверху «Чатов», которые открываются вашим PIN-кодом.",
  "help.version": "Parley {version}",
  "home.pick": "Выберите раздел, чтобы посмотреть и изменить его настройки.",
  "chats.theme": "Тема чата",
  "wallpaper.plain": "Однотонная",
  "wallpaper.photo": "Ваше фото",
  "wallpaper.upload": "Загрузить фото",
  "wallpaper.change": "Заменить фото",
  "wallpaper.uploading": "Загружаем фото…",
  "wallpaper.photoSet": "Фото установлено как тема чата",
  "wallpaper.photoRemoved": "Фото удалено",
  "wallpaper.remove": "Удалить фото",
  "privacy.seen": "Что видят другие",
  "privacy.seenNote": "«Мои контакты» — это люди, с которыми вы переписывались или созванивались. Заблокированные люди не видят ничего из этого.",
  "privacy.everyoneSub": "Любой в Parley",
  "privacy.contactsSub": "Люди, с которыми вы переписывались или созванивались",
  "privacy.hiddenSub": "Скрыто от всех",
  "privacy.noAddSub": "Никто не может вас добавить",
  "privacy.photoNote": "Люди, которые не видят ваше фото, видят ваши инициалы.",
  "privacy.blockedTitle": "Заблокированные",
  "privacy.blockedNote": "Заблокированные люди не могут писать вам или звонить и не видят время последнего посещения, фото или «О себе».",
  "privacy.howToBlock": "Чтобы заблокировать человека, откройте информацию о его чате.",
  "privacy.unblock": "Разблокировать",
  "privacy.unblockName": "Разблокировать {name}",
  "notify.style": "Стиль оповещений",
  "notify.reactions": "Реакции",
  "notify.reactionsSub": "Когда кто-то реагирует на ваше сообщение",
  "chats.callLog": "История звонков",
  "chats.callLogNote": "Журналы звонков старше этого срока удаляются, как и исчезающие сообщения. Пропущенный звонок остаётся в чате, пока не исчезнут его сообщения.",
  "chats.callLogOff": "История звонков хранится, пока её не удалят",
  "chats.callLogOn": "Журналы звонков удаляются через {length}",
  "chats.fullQuality": "Отправлять фото в полном качестве",
  "chats.fullQualitySub": "Фото сохраняют размер и детали",
  "appLock.title": "Блокировка приложения",
  "appLock.note": "Запрашивает PIN-код, чтобы открыть Parley на этом устройстве. Это не блокировка телефона. PIN-код хранится только на этом устройстве и блокирует экран; чаты остаются как есть.",
  "appLock.onSub": "Включено. Parley запрашивает PIN-код после того, как вас какое-то время не было",
  "appLock.offSub": "Выключено. Parley открывается без PIN-кода",
  "appLock.setTitle": "Включить блокировку приложения",
  "appLock.turnOn": "Включить",
  "appLock.on": "Блокировка приложения включена",
  "appLock.off": "Блокировка приложения выключена",
  "appLock.change": "Изменить PIN-код",
  "appLock.changeSub": "Выберите новый PIN-код блокировки приложения",
  "appLock.changed": "PIN-код блокировки приложения изменён",
  "appLock.turnOff": "Выключить блокировку приложения",
  "appLock.offHint": "Введите PIN-код блокировки приложения, чтобы её выключить",
  "appLock.after": "Блокировать через",
  "appLock.now": "Сразу",
  "appLock.oneMinute": "1 минута неактивности",
  "appLock.fiveMinutes": "5 минут неактивности",
  "appLock.newPin": "Новый PIN-код",
  "appLock.newPinHint": "От 4 до 6 цифр",
  "appLock.again": "Введите ещё раз",
  "appLock.currentPin": "Текущий PIN-код",
  "appLock.currentPinHint": "PIN-код, который вы используете сейчас",
  "appLock.enter": "Введите PIN-код",
  "appLock.lockedHint": "От 4 до 6 цифр",
  "appLock.lockedTitle": "Parley заблокирован",
  "appLock.lockedSub": "Введите PIN-код блокировки приложения, чтобы открыть",
  "appLock.unlock": "Разблокировать",
  "clockOff": "Часы на вашем устройстве отстают или спешат на {minutes} мин, поэтому время на отправленных вами сообщениях может быть неверным. Включите автоматическую дату и время в настройках устройства.",
  "home.invite": "Пригласить друга",
  "home.inviteSub": "Отправить кому-нибудь ссылку на Parley",
  "home.inviteText": "Присоединяйся ко мне в Parley",
  "help.feedbackSub": "Расскажите команде, что работает, а что нет",
  "help.privacy": "Политика конфиденциальности",
  "help.privacySub": "Как Parley обращается с вашими данными",
  "storage.sent": "Отправлено",
  "storage.received": "Получено",
  "storage.mediaSent": "Отправленные фото, видео, голосовые сообщения и файлы",
  "storage.mediaReceived": "Полученные фото, видео, голосовые сообщения и файлы",
  "storage.lessData": "Экономить трафик на звонках",
  "storage.lessDataOn": "Ниже качество, меньше трафика",
  "storage.lessDataOff": "Полное качество",
  "storage.lessDataNote": "Снижает качество изображения и звука в звонках, чтобы расходовать меньше мобильного трафика. Действует со следующего звонка.",
  "storage.usage": "Использование сети",
  "storage.usageNote": "Что этот браузер отправил и получил с {date}. Звонки не учитываются: их звук и изображение передаются напрямую между устройствами.",
  "storage.resetUsage": "Сбросить счётчики",
  "privacy.protectIp": "Защищать IP-адрес в звонках",
  "privacy.protectIpSub": "Ваши звонки идут через ретранслятор Parley, поэтому собеседники не видят ваш IP-адрес. Качество звонка может быть немного ниже.",
  "privacy.cameraEffects": "Разрешить эффекты камеры",
  "privacy.cameraEffectsSub": "Фильтры и фоны для камеры в видеозвонках. Если выключено, кнопка эффектов скрыта.",
  "privacy.callFiltering": "Звонки от неизвестных",
  "privacy.callFilteringNote": "Неизвестные — это люди, которых нет в ваших контактах. Звонки от ваших контактов всегда приходят как обычно.",
  "privacy.filterNever": "Принимать как обычно",
  "privacy.filterNeverSub": "Звонки от всех, кто может вам позвонить, приходят как обычно.",
  "privacy.filterAsk": "Спрашивать, зачем звонят",
  "privacy.filterAskSub": "Звонящего попросят сказать, кто он и зачем звонит. Вы увидите его слова во время звонка и решите, отвечать ли.",
  "help.setupSub": "Ваше имя и фото, чаты для переноса и уведомления",
  "help.a4": "Откройте «Звонки» и нажмите «Запланировать» или нажмите «Запланировать» в информации о человеке. Выберите, кому звонить, день и время. Parley напомнит вам за пять минут, и звонок начнётся с его карточки в разделе «Предстоящие».",
  "help.a5": "Нажмите кнопку звонка в группе. Голосовой или видеозвонок звонит всем участникам, которые свободны; голосовой чат никому не звонит, и остальные присоединяются, когда захотят. Любой участник группы может присоединиться к идущему звонку через баннер вверху чата. До 16 человек.",
  "locked.note": "Блокировка чата скрывает чаты с ваших экранов, а в их уведомлениях не видно имён и текста. Заблокированные чаты защищены сквозным шифрованием, как и все остальные; PIN-код лишь скрывает их на этом устройстве.",
  "qr.open": "QR-код",
  "qr.title": "QR-код",
  "qr.mine": "Мой код",
  "qr.scan": "Сканировать код",
  "qr.contact": "Контакт в Parley",
  "qr.codeLabel": "QR-код, чтобы написать {name} в Parley",
  "qr.private": "Ваш QR-код личный. Любой, с кем вы им поделитесь, сможет отсканировать его и написать вам, даже если писать вам могут только ваши контакты.",
  "qr.copyLink": "Копировать ссылку",
  "qr.copied": "Ссылка скопирована",
  "qr.shareText": "Напишите {name} в Parley",
  "qr.reset": "Сбросить QR-код",
  "qr.resetTitle": "Сбросить QR-код?",
  "qr.resetBody": "Ваш текущий QR-код и ссылка перестанут работать. Всем, у кого они есть, понадобится ваш новый код.",
  "qr.resetAction": "Сбросить",
  "qr.resetDone": "QR-код сброшен",
  "qr.pointCamera": "Наведите камеру на QR-код Parley",
  "qr.scanHint": "Отсканируйте чей-то QR-код Parley, чтобы увидеть, кто это, и написать ему.",
  "qr.fromPhoto": "Сканировать с фото",
  "qr.scanAgain": "Сканировать снова",
  "qr.reading": "Считываем фото…",
  "section.manageStorage": "Manage storage", // en
  "home.storageMediaSub": "Storage on this device, network usage, auto-download", // en
  "chats.fullQualityHdNote": "Off, photos are made smaller before they go: standard or HD, as Your data → Media upload quality says. On, they go up as they were taken, which takes more data. Documents always go up as they are.", // en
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
  "autoDownload.note": "Your own media always shows. Media that waits shows a small blurred picture and its size; tap it to download. Most computers don’t tell the browser which network they’re on, so Parley counts them as Wi-Fi, and no browser can tell when a phone is roaming.", // en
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
  "manage.honest": "Your chats and their files stay on Parley’s server, sealed so only the people in each chat can open them. Deleting here frees space on this device only: a file downloads again when you open it.", // en
  "manage.review": "Review and delete items", // en
  "manage.large": "Larger than 5 MB", // en
  "manage.chats": "Chats", // en
  "manage.statuses": "Status updates", // en
  "manage.other": "Other media", // en
  "manage.otherSub": "From chats this browser hasn’t opened lately", // en
  "manage.count_one": "{count} file · {size}", // en
  "manage.count_other": "{count} files · {size}", // en
  "manage.emptyTitle": "Nothing kept here yet", // en
  "manage.emptyText": "Photos, videos, voice messages and documents you open are kept on this device, so they never download twice.", // en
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
  "storage.powerNote": "Stickers and GIFs show a still picture, video messages don’t play by themselves, most motion stops and surfaces are drawn solid instead of blurred, so Parley uses less battery.", // en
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
};
