import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const ru: Translation<typeof en> = {
  "import.contacts.title": "Контакты из файла",
  "import.contacts.text": "Используйте файл контактов (.vcf) с телефона, iCloud или Google Contacts.",
  "import.contacts.choose": "Выберите файл контактов",
  "import.contacts.count_one": "{count} контакт с номером",
  "import.contacts.count_other": "{count} контакта с номером",
  "import.contacts.count_few": "{count} контакта с номером",
  "import.contacts.count_many": "{count} контактов с номером",
  "import.contacts.find": "Найти в Parley",
  "import.contacts.error": "В этом файле нет контактов с номером.",
  "import.row.title": "Импорт чатов",
  "import.row.sub": "Перенесите чаты из WhatsApp или Telegram",
  "import.title": "Импортированные чаты",
  "import.empty.title": "Нет импортированных чатов",
  "import.empty.text": "Импортированные чаты защищены сквозным шифрованием. Они отображаются на всех ваших устройствах, а Parley не может их прочитать.",
  "import.count_one": "{count} сообщение",
  "import.count_other": "{count} сообщения",
  "import.count_few": "{count} сообщения",
  "import.count_many": "{count} сообщений",
  "import.files_one": "{count} файл",
  "import.files_other": "{count} файла",
  "import.files_few": "{count} файла",
  "import.files_many": "{count} файлов",
  "import.choose": "Выбрать файл",
  "import.another": "Выбрать другой файл",
  "import.reading": "Чтение файла…",
  "import.review.title": "Выберите, что импортировать",
  "import.review.text": "Отметьте чаты для импорта. Затем выберите своё имя в каждом из них.",
  "import.review.me": "Какое имя ваше?",
  "import.review.notSure": "Не знаю",
  "import.review.import_one": "Импортировать {count} чат",
  "import.review.import_other": "Импортировать {count} чата",
  "import.review.import_few": "Импортировать {count} чата",
  "import.review.import_many": "Импортировать {count} чатов",
  "import.review.none": "Выберите чат",
  "import.saving": "Импорт… {done} из {total}",
  "import.done.title": "Чаты импортированы",
  "import.done.text": "Они уже здесь и будут появляться на других ваших устройствах по мере синхронизации.",
  "import.missing_one": "{count} файл не был в экспорте, поэтому его нельзя показать.",
  "import.missing_other": "{count} файла не были в экспорте, поэтому их нельзя показать.",
  "import.missing_few": "{count} файла не были в экспорте, поэтому их нельзя показать.",
  "import.missing_many": "{count} файлов не было в экспорте, поэтому их нельзя показать.",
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
  "privacy.messagesQuestion": "Кто может писать вам",
  "privacy.messagesNote": "Если человек не может вам написать, он узнает об этом при попытке начать чат.",
  "privacy.noMessagesSub": "Никто не может начать с вами чат",
  "backup.sub": "Храните сообщения в файле, который открывается только вашей кодовой фразой",
  "backup.saveTitle": "Сохранить резервную копию",
  "backup.saveBody": "Parley записывает сообщения, которые прочитал этот браузер, в один файл и шифрует его вашей кодовой фразой. Parley не хранит этот файл. Если вы потеряете кодовую фразу, резервную копию будет невозможно открыть.",
  "backup.passphrase": "Кодовая фраза",
  "backup.again": "Введите ещё раз",
  "backup.save": "Сохранить копию",
  "backup.saving": "Создаём резервную копию…",
  "backup.saved_one": "Сохранена резервная копия: {count} сообщение.",
  "backup.saved_other": "Сохранена резервная копия: {count} сообщения.",
  "backup.saved_few": "Сохранена резервная копия: {count} сообщения.",
  "backup.saved_many": "Сохранена резервная копия: {count} сообщений.",
  "backup.restoreTitle": "Восстановить резервную копию",
  "backup.restoreBody": "Выберите файл резервной копии и введите его кодовую фразу. Сообщения вернутся в этот браузер, и страница перезагрузится.",
  "backup.file": "Файл резервной копии",
  "backup.restore": "Восстановить",
  "backup.restoring": "Восстанавливаем…",
  "backup.restored_one": "Восстановлено сообщение: {count}. Перезагружаем…",
  "backup.restored_other": "Восстановлено сообщения: {count}. Перезагружаем…",
  "backup.restored_few": "Восстановлено сообщения: {count}. Перезагружаем…",
  "backup.restored_many": "Восстановлено сообщений: {count}. Перезагружаем…",
  "section.chatBackup": "Резервная копия чатов",
  "chatBackup.row": "Резервная копия чатов",
  "chatBackup.rowOff": "Выкл.",
  "chatBackup.rowLast": "Последняя копия: {when}",
  "chatBackup.rowNone": "Вкл., первая копия ещё не готова",
  "chatBackup.offTitle": "Сохраняйте копию чатов",
  "chatBackup.offBody": "Верните свои сообщения, если потеряете или смените телефон, — другое устройство не понадобится. Открыть копию можно только вашим ключом восстановления или ключом доступа. Parley этого не может.",
  "chatBackup.turnOn": "Включить резервное копирование",
  "chatBackup.onTitle": "Резервная копия чатов создана",
  "chatBackup.noneYetTitle": "Резервное копирование включено",
  "chatBackup.noneYet": "Первая резервная копия ещё не готова.",
  "chatBackup.lastBackup": "Последняя копия",
  "chatBackup.size": "Размер",
  "chatBackup.when": "{day}, {time}",
  "chatBackup.madeHere": "Создана на этом устройстве",
  "chatBackup.madeOn": "Создана на устройстве {device}",
  "chatBackup.otherDevice": "Резервные копии создаёт устройство {device}. Создайте копию сейчас, чтобы дальше их создавало это устройство.",
  "chatBackup.deviceGone": "Устройство, которое создавало резервные копии, вышло из аккаунта. Создайте копию сейчас, чтобы продолжить с этого устройства.",
  "chatBackup.olderOnServer": "На сервере Parley хранится более старая копия, чем последняя созданная этим устройством, поэтому пора создать новую.",
  "chatBackup.backUpNow": "Создать копию",
  "chatBackup.preparing": "Шифруем ваши сообщения…",
  "chatBackup.backingUp": "Создаём копию… {percent}",
  "chatBackup.sent": "Отправлено {size} со сквозным шифрованием",
  "chatBackup.finishing": "Завершаем…",
  "chatBackup.doneToast": "Резервная копия чатов создана.",
  "chatBackup.settings": "Резервное копирование",
  "chatBackup.frequency": "Автоматическое копирование",
  "chatBackup.daily": "Ежедневно",
  "chatBackup.dailySub": "Раз в день, пока Parley открыт",
  "chatBackup.weekly": "Еженедельно",
  "chatBackup.weeklySub": "Раз в неделю, пока Parley открыт",
  "chatBackup.monthly": "Ежемесячно",
  "chatBackup.monthlySub": "Раз в месяц, пока Parley открыт",
  "chatBackup.off": "Выкл.",
  "chatBackup.offSub": "Только когда вы нажимаете «Создать копию»",
  "chatBackup.videos": "Включать видео",
  "chatBackup.videosOn": "Видео будут воспроизводиться на новом телефоне",
  "chatBackup.videosOff": "Видео останутся заблокированными на новом телефоне",
  "chatBackup.wifi": "Только через Wi-Fi",
  "chatBackup.wifiOn": "Автоматическое копирование ждёт Wi-Fi",
  "chatBackup.wifiOff": "Автоматическое копирование использует и мобильный интернет",
  "chatBackup.settingsNote": "В резервной копии хранятся тексты сообщений и ключи к вашим фото, видео и документам. Сами файлы остаются на сервере Parley в зашифрованном виде, поэтому копия получается небольшой.",
  "chatBackup.protection": "Сквозное шифрование",
  "chatBackup.byKey": "Защищено ключом восстановления",
  "chatBackup.byKeySub": "Открывается вашим 64-значным ключом",
  "chatBackup.byPasskey": "Защищено ключом доступа",
  "chatBackup.byPasskeySub": "Открывается отпечатком пальца, лицом или блокировкой экрана",
  "chatBackup.protectionNote": "Parley не может открыть вашу резервную копию или сбросить её ключ. Без ключа восстановления или ключа доступа копию нельзя восстановить.",
  "chatBackup.changeTitle": "Изменить защиту",
  "chatBackup.changeKey": "Сменить ключ восстановления",
  "chatBackup.changeKeySub": "Получите новый ключ. Старый перестанет работать.",
  "chatBackup.usePasskey": "Использовать ключ доступа",
  "chatBackup.usePasskeySub": "Открывайте копию отпечатком пальца, лицом или блокировкой экрана",
  "chatBackup.useKey": "Использовать ключ восстановления",
  "chatBackup.useKeySub": "64-значный ключ, который работает на любом телефоне",
  "chatBackup.changeNote": "Резервная копия сразу будет зашифрована заново. После этого старая защита перестанет работать.",
  "chatBackup.restoreRow": "Восстановить из копии",
  "chatBackup.restoreRowSub": "Вернуть сообщения из резервной копии на это устройство",
  "chatBackup.fileGroup": "Файл резервной копии",
  "chatBackup.fileRow": "Файл резервной копии",
  "chatBackup.turnOff": "Выключить резервное копирование",
  "chatBackup.turnOffSub": "Удаляет вашу копию с сервера Parley",
  "chatBackup.turnOffTitle": "Выключить резервное копирование чатов?",
  "chatBackup.turnOffBody": "Резервная копия будет сразу удалена с сервера Parley. Сообщения на ваших устройствах останутся.",
  "chatBackup.turnOffAction": "Выключить",
  "chatBackup.turnedOff": "Резервное копирование чатов выключено. Копия удалена.",
  "chatBackup.protectTitle": "Защитите резервную копию",
  "chatBackup.protectBody": "Выберите, чем будет открываться резервная копия. Parley не может её открыть и не сможет сбросить защиту за вас.",
  "chatBackup.passkeyOption": "Ключ доступа",
  "chatBackup.passkeyOptionSub": "Отпечаток пальца, лицо или блокировка экрана. Лучший вариант, если ваши ключи доступа переносятся на новый телефон.",
  "chatBackup.passkeyNo": "В этом браузере нельзя защитить резервную копию ключом доступа.",
  "chatBackup.keyOption": "64-значный ключ восстановления",
  "chatBackup.keyOptionSub": "Запишите его или сохраните в менеджере паролей. Работает на любом телефоне.",
  "chatBackup.recommended": "Рекомендуется",
  "chatBackup.continue": "Продолжить",
  "chatBackup.keyTitle": "Ваш ключ восстановления",
  "chatBackup.keyBody": "Запишите его или сохраните в надёжном месте, не на этом телефоне. Он понадобится, чтобы восстановить чаты, а Parley не сможет показать его снова.",
  "chatBackup.keyAria": "Ключ восстановления: 16 групп по 4 цифры",
  "chatBackup.copy": "Копировать",
  "chatBackup.copied": "Ключ скопирован. Вставьте его в надёжное место.",
  "chatBackup.download": "Сохранить как файл",
  "chatBackup.saved": "Я сохранил(а) ключ",
  "chatBackup.group": "Группа {n}",
  "chatBackup.groupDigits": "Группа {n}: {digits}",
  "chatBackup.confirmTitle": "Подтвердите ключ",
  "chatBackup.confirmBody": "Введите группы {a} и {b} ключа восстановления, чтобы убедиться, что он у вас есть.",
  "chatBackup.confirmWrong": "Не совпадает с вашим ключом. Проверьте эти две группы и попробуйте снова.",
  "chatBackup.showAgain": "Показать ключ",
  "chatBackup.confirm": "Включить резервное копирование",
  "chatBackup.confirmChange": "Использовать новый ключ",
  "chatBackup.passkeyWaiting": "Используйте ключ доступа, чтобы защитить копию…",
  "chatBackup.passkeyName": "Резервная копия чатов",
  "chatBackup.keyFileTitle": "Резервная копия чатов Parley: ключ восстановления для @{handle}",
  "chatBackup.keyFileNote": "Храните его в надёжном месте, не на телефоне. Он открывает резервную копию чатов, и Parley не может его сбросить.",
  "chatBackup.restoreTitle": "Восстановите чаты",
  "chatBackup.restoreFrom": "Копия от {when}",
  "chatBackup.restoreSize": "{size}, создана на устройстве {device}",
  "chatBackup.restoreBody": "Введите ключ восстановления, который вы сохранили при включении резервного копирования.",
  "chatBackup.restorePasskeyBody": "Эта копия защищена ключом доступа. Используйте его, чтобы восстановить чаты.",
  "chatBackup.keyLabel": "Ключ восстановления",
  "chatBackup.keyPlaceholder": "64 цифры",
  "chatBackup.keyCount": "{count} из 64 цифр",
  "chatBackup.restore": "Восстановить",
  "chatBackup.restorePasskey": "Восстановить с ключом доступа",
  "chatBackup.notNow": "Не сейчас",
  "chatBackup.checking": "Проверяем ключ…",
  "chatBackup.downloading": "{got} из {total}",
  "chatBackup.restoring": "Восстановление… {percent}",
  "chatBackup.restoredTitle": "Чаты восстановлены",
  "chatBackup.restored_one": "Из резервной копии восстановлено {count} сообщение.",
  "chatBackup.restored_other": "Из резервной копии восстановлено {count} сообщения.",
  "chatBackup.restored_few": "Из резервной копии восстановлено {count} сообщения.",
  "chatBackup.restored_many": "Из резервной копии восстановлено {count} сообщений.",
  "chatBackup.restoredNone": "Всё из резервной копии уже было на этом устройстве.",
  "chatBackup.restoredNote": "Сообщение, пришедшее после {when}, будет показано как «Ждём это сообщение», пока вы не нажмёте «Запросить снова» — тогда телефон отправителя пришлёт его ещё раз.",
  "chatBackup.close": "Готово",
  "chatBackup.unlockTitle": "Копирование с этого устройства",
  "chatBackup.unlockBody": "Введите ключ восстановления один раз, чтобы это устройство могло создавать резервные копии.",
  "chatBackup.unlockPasskeyBody": "Используйте ключ доступа один раз, чтобы это устройство могло создавать резервные копии.",
  "chatBackup.unlock": "Продолжить",
  "chatBackup.unlockPasskey": "Использовать ключ доступа",
  "chatBackup.offerOther": "Можно также подтвердить это устройство на телефоне или компьютере, где вы вошли в аккаунт.",
  "back": "Назад к настройкам",
  "title": "Настройки",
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
  "home.accountSub": "Профиль, имя пользователя, пароль",
  "home.privacySub": "Время посещения, отчёты о прочтении",
  "home.devicesSub": "Где выполнен вход",
  "home.chatsSub": "Резервная копия, история, качество фото",
  "home.notificationsSub": "Сообщения, группы и звонки",
  "home.accessibilitySub": "Тема, размер текста, язык",
  "home.helpSub": "Вопросы, ошибки, конфиденциальность",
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
  "bump.open": "Коснуться, чтобы поделиться",
  "bump.title": "Коснитесь, чтобы поделиться",
  "bump.listenTitle": "Прикоснитесь телефонами друг к другу",
  "bump.timeout": "Ни один телефон не оказался достаточно близко",
  "bump.again": "Попробовать снова",
  "bump.noSound": "Этот браузер не может передавать контакт звуком",
  "bump.micOff": "Разрешите Parley доступ к микрофону, чтобы использовать касание",
  "bump.save": "Сохранить контакт",
  "bump.notNow": "Не сейчас",
  "bump.saved": "Сохранено в контактах",
  "username.title": "Имя пользователя",
  "username.changed": "Теперь ваше имя пользователя: {handle}",
  "username.wait": "Вы недавно меняли имя пользователя. Изменить его снова можно будет {date}.",
  "username.invalid": "Используйте от 3 до 24 строчных букв, цифр, точек или подчёркиваний.",
  "username.rules": "От 3 до 24 строчных букв, цифр, точек или подчёркиваний. Менять имя можно раз в 14 дней.",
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
  "twoStep.setupText": "Добавьте этот ключ в приложение-аутентификатор, затем введите шестизначный код, который оно покажет.",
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
  "privacy.lastSeenNote": "Если выбрать «Никто», вы тоже не будете видеть время последнего посещения других.",
  "privacy.photo": "Фото профиля",
  "privacy.photoQuestion": "Кто может видеть ваше фото профиля",
  "privacy.about": "О себе",
  "privacy.aboutQuestion": "Кто может видеть вашу строку «О себе»",
  "privacy.groups": "Группы",
  "privacy.groupsQuestion": "Кто может добавлять вас в группы",
  "privacy.groupsNote": "Те, кто не может добавить вас, могут вместо этого прислать ссылку для вступления.",
  "privacy.calls": "Звонки",
  "privacy.callFiltering": "Звонки от неизвестных",
  "privacy.callFilteringNote": "Звонки от ваших контактов всегда проходят.",
  "privacy.filterNever": "Принимать как обычно",
  "privacy.filterNeverSub": "Звонки от всех, кто может вам позвонить, приходят как обычно.",
  "privacy.filterAsk": "Спрашивать, зачем звонят",
  "privacy.filterAskSub": "Прежде чем зазвонит, человек сообщит, кто он и зачем звонит.",
  "privacy.silenceCalls": "Отключать звонки от неизвестных",
  "privacy.silenceCallsSub": "Они проходят без звонка и показываются как пропущенные.",
  "privacy.protectIp": "Защищать IP-адрес в звонках",
  "privacy.protectIpSub": "Звонки идут через ретранслятор Parley, поэтому ваш IP-адрес скрыт.",
  "privacy.cameraEffects": "Разрешить эффекты камеры",
  "privacy.cameraEffectsSub": "Фильтры и фоны в видеозвонках.",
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
  "chats.timerNote": "Таймер каждого чата можно изменить на экране информации о нём.",
  "chats.archive": "Архив",
  "chats.keepArchived": "Оставлять чаты в архиве",
  "chats.keepArchivedOn": "Новые сообщения их не возвращают из архива",
  "chats.keepArchivedOff": "Новые сообщения возвращают их из архива",
  "chats.showUpdates": "Показать обновления",
  "chats.showUpdatesOn": "Обновления отображаются в списке чатов",
  "chats.showUpdatesOff": "Обновления скрыты из списка чатов",
  "chats.links": "Ссылки",
  "chats.linkPreviews": "Предпросмотр ссылок",
  "chats.linkPreviewsOn": "Карточки веб-ссылок в чатах",
  "chats.linkPreviewsOff": "Без карточек и без загрузки ссылок, которые вы отправляете",
  "chats.voiceTranscripts": "Расшифровка голосовых сообщений",
  "chats.voiceTranscriptsOn": "Голосовые сообщения отправляются вместе с текстовой версией.",
  "chats.voiceTranscriptsOff": "Голосовые сообщения отправляются без текстовой версии.",
  "chats.voiceTranscriptsNote": "Chrome и Edge отправляют аудио в свой сервис распознавания речи. В других браузерах расшифровки нет.",
  "chats.linkPreviewsNote": "Сервер Parley один раз загружает каждую ссылку, чтобы сделать для неё карточку.",
  "chats.history": "История",
  "chats.clearAll": "Очистить все чаты",
  "chats.clearAllSub": "Очищает каждый чат. Чаты остаются в вашем списке.",
  "chats.clearAllTitle": "Очистить все чаты?",
  "chats.clearAllBody": "Каждое сообщение будет удалено из ваших чатов. Группы и контакты остаются.",
  "chats.clearAllAction": "Очистить всё",
  "chats.cleared": "Все чаты очищены",
  "locked.count_one": "{count} чат открывается вашим PIN-кодом",
  "locked.count_other": "{count} чата открываются вашим PIN-кодом",
  "locked.count_few": "{count} чата открываются вашим PIN-кодом",
  "locked.count_many": "{count} чатов открываются вашим PIN-кодом",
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
  "locked.note": "Блокировка чата скрывает чаты с ваших экранов, а в их уведомлениях не видно имён и текста. Заблокированные чаты защищены сквозным шифрованием, как и все остальные; PIN-код лишь скрывает их на этом устройстве.",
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
  "notify.testAlert": "Отправить тестовое уведомление",
  "notify.testAlertSub": "Отправляется по одному на каждое ваше устройство",
  "notify.testAlertOff": "Сначала включите уведомления выше",
  "notify.testAlertSend": "Отправить",
  "notify.testSent": "Тестовое уведомление отправлено. Оно должно прийти в течение нескольких секунд.",
  "notify.testNone": "Ни одно устройство пока не настроено на получение уведомлений.",
  "notify.testBody": "Уведомления работают на этом устройстве.",
  "notify.blocked": "Заблокировано в настройках сайтов браузера",
  "notify.closedUnsupported": "Этот браузер не может показывать оповещения, когда Parley закрыт",
  "notify.messages": "Сообщения",
  "notify.messagesSub": "Новые сообщения в чатах один на один",
  "notify.groups": "Группы",
  "notify.groupsSub": "Новые сообщения в группах и объявлениях",
  "notify.calls": "Звонки",
  "notify.callsSub": "Входящие голосовые и видеозвонки",
  "clockOff": "Часы на вашем устройстве отстают или спешат на {minutes} мин, поэтому время на отправленных вами сообщениях может быть неверным. Включите автоматическую дату и время в настройках устройства.",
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
  "appLock.biometric": "Разблокировать отпечатком или лицом",
  "appLock.useBiometric": "Использовать отпечаток или лицо",
  "appLock.biometricReason": "Разблокировать Parley",
  "import.media.clear": "Очистить медиа",
  "import.media.clearTitle": "Удалить медиафайлы со всех ваших устройств?",
  "import.media.clearText": "Фото, видео и файлы из этого чата будут удалены со всех ваших устройств. Сообщения останутся.",
  "import.media.clearConfirm": "Очистить медиа",
  "import.media.cleared": "Медиафайлы удалены",
  "chats.callLog": "История звонков",
  "chats.fullQuality": "Отправлять фото в полном качестве",
  "chats.fullQualitySub": "Фото сохраняют размер и детали",
  "chats.callLogOff": "История звонков хранится, пока её не удалят",
  "chats.callLogOn": "Журналы звонков удаляются через {length}",
  "chats.callLogNote": "Более старые звонки удаляются автоматически.",
  "notify.reactions": "Реакции",
  "notify.reactionsSub": "Когда кто-то реагирует на ваше сообщение",
  "notify.previews": "Показывать предпросмотр",
  "notify.previewsSub": "Показывать текст новых сообщений в уведомлении",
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
  "tone.silent": "Без звука",
  "tone.silentHint": "Звук не воспроизводится",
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
  "storage.note": "Чаты хранятся на сервере Parley, поэтому они видны на каждом устройстве, где вы входите в аккаунт.",
  "storage.sent": "Отправлено",
  "storage.received": "Получено",
  "storage.mediaSent": "Отправленные фото, видео, голосовые сообщения и файлы",
  "storage.mediaReceived": "Полученные фото, видео, голосовые сообщения и файлы",
  "storage.lessData": "Экономить трафик на звонках",
  "storage.lessDataOn": "Ниже качество, меньше трафика",
  "storage.lessDataOff": "Полное качество",
  "storage.lessDataNote": "Снижает качество звонков, чтобы они расходовали меньше мобильного трафика.",
  "storage.usage": "Использование сети",
  "storage.usageNote": "Подсчитано с {date}. Звонки не учитываются.",
  "storage.resetUsage": "Сбросить статистику",
  "storage.power": "Энергосбережение",
  "storage.powerOff": "Выкл.",
  "storage.powerOn": "On",
  "storage.powerAuto": "Автоматически",
  "storage.powerNote": "Отключает большинство анимаций и изображений, чтобы Parley расходовал меньше заряда.",
  "storage.powerAutoNote": "Включается само, когда заряд батареи ниже {percent} и устройство не заряжается.",
  "storage.powerAutoNow": "Сейчас включено: заряд батареи {percent}.",
  "storage.powerAutoUnknown": "Этот браузер не сообщает уровень заряда батареи, поэтому режим «Автоматически» здесь не работает.",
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
  "help.setupSub": "Ваше имя и фото, чаты для переноса и уведомления",
  "help.shortcutsSub": "Поиск, новый чат, архив, отправка",
  "help.questions": "Частые вопросы",
  "help.q1": "Как найти человека?",
  "help.a1": "Нажмите кнопку создания сообщения в «Чатах» и ищите по имени, имени пользователя или номеру телефона. Человек появится в результатах, только если у него есть аккаунт в Parley.",
  "help.q2": "Как создать группу?",
  "help.a2": "Нажмите кнопку создания сообщения, выберите «Новая группа», отметьте людей, затем дайте группе название.",
  "help.q3": "Что такое сообщества?",
  "help.a3": "Сообщество содержит канал объявлений, в который пишут только его администраторы, и любые группы, которые создали его участники. Вступить в сообщество можно в разделе «Сообщества».",
  "help.q4": "Как работают запланированные звонки?",
  "help.a4": "Откройте «Звонки» и нажмите «Запланировать» или нажмите «Запланировать» в информации о человеке. Выберите, кому звонить, день и время. Parley напомнит вам за пять минут, и звонок начнётся с его карточки в разделе «Предстоящие».",
  "help.q5": "Как работают групповые звонки?",
  "help.a5": "Нажмите кнопку звонка в группе. Голосовой или видеозвонок звонит всем участникам, которые свободны; голосовой чат никому не звонит, и остальные присоединяются, когда захотят. Любой участник группы может присоединиться к идущему звонку через баннер вверху чата. До 64 человек.",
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
  "privacy.seenNote": "«Мои контакты» — это люди, с которыми вы переписывались или созванивались.",
  "privacy.everyoneSub": "Любой в Parley",
  "privacy.contactsSub": "Люди, с которыми вы переписывались или созванивались",
  "privacy.hiddenSub": "Скрыто от всех",
  "privacy.noAddSub": "Никто не может вас добавить",
  "privacy.photoNote": "Люди, которые не видят ваше фото, видят ваши инициалы.",
  "privacy.blockedTitle": "Заблокированные",
  "privacy.blockedNote": "Заблокированные люди не могут писать вам, звонить и видеть ваш профиль.",
  "privacy.howToBlock": "Чтобы заблокировать человека, откройте информацию о его чате.",
  "privacy.unblock": "Разблокировать",
  "privacy.unblockName": "Разблокировать {name}",
  "notify.style": "Стиль оповещений",
  "home.invite": "Пригласить друга",
  "home.inviteSub": "Отправить кому-нибудь ссылку на Parley",
  "home.inviteText": "Присоединяйся ко мне в Parley",
  "help.feedbackSub": "Расскажите команде, что работает, а что нет",
  "help.privacy": "Политика конфиденциальности",
  "help.privacySub": "Как Parley обращается с вашими данными",
  "section.manageStorage": "Управление хранилищем",
  "home.storageMediaSub": "Хранилище, загрузки",
  "chats.fullQualityHdNote": "Если выключено, фото перед отправкой сжимаются.",
  "storage.device": "На этом устройстве",
  "storage.manage": "Управление хранилищем",
  "storage.manageSub": "{size} медиа на этом устройстве",
  "storage.manageSubNone": "На этом устройстве пока нет медиа",
  "storage.network": "Сеть",
  "autoDownload.title": "Автозагрузка медиа",
  "autoDownload.mobile": "Через мобильную сеть",
  "autoDownload.wifi": "Через Wi-Fi",
  "autoDownload.none": "Ничего",
  "autoDownload.all": "Все медиа",
  "autoDownload.photos": "Фото",
  "autoDownload.audio": "Аудио",
  "autoDownload.videos": "Видео",
  "autoDownload.documents": "Документы",
  "autoDownload.audioSub": "Голосовые сообщения и аудиофайлы",
  "autoDownload.documentsSub": "Хранятся на этом устройстве и открываются сразу",
  "autoDownload.note": "Ваши собственные медиа видны всегда. Компьютеры всегда считаются подключёнными к Wi-Fi.",
  "autoDownload.sheetNote": "Отмеченное скачивается в этой сети автоматически. Остальное — по нажатию.",
  "quality.title": "Качество отправляемых медиа",
  "quality.row": "Фото и видео",
  "quality.standard": "Стандартное качество",
  "quality.standardSub": "Меньше по размеру и отправляется быстрее, лучше для мобильного интернета",
  "quality.hd": "HD-качество",
  "quality.hdSub": "Чётче, но примерно в четыре раза больше",
  "quality.note": "Для каждого фото и видео можно выбрать иначе: нажмите HD перед отправкой.",
  "manage.onDevice": "Медиа на этом устройстве",
  "manage.legendMedia": "Медиа",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Хранилище, которое этот браузер выделяет Parley: медиа — {media}, другие данные — {other}, свободно — {free}",
  "manage.honest": "Удаление здесь освобождает место только на этом устройстве. Файлы снова скачаются, когда вы их откроете.",
  "manage.review": "Просмотреть и удалить",
  "manage.large": "Больше 5 МБ",
  "manage.chats": "Чаты",
  "manage.statuses": "Обновления статусов",
  "manage.other": "Other media",
  "manage.otherSub": "Из чатов, которые этот браузер давно не открывал",
  "manage.count_one": "{count} файл · {size}",
  "manage.count_other": "{count} файла · {size}",
  "manage.count_few": "{count} файла · {size}",
  "manage.count_many": "{count} файлов · {size}",
  "manage.files_one": "{count} файл",
  "manage.files_other": "{count} файла",
  "manage.files_few": "{count} файла",
  "manage.files_many": "{count} файлов",
  "manage.emptyTitle": "Здесь пока ничего нет",
  "manage.emptyText": "Открытые медиа хранятся на этом устройстве, поэтому не скачиваются дважды.",
  "manage.sort": "Сортировка",
  "manage.largest": "Сначала большие",
  "manage.newest": "Сначала новые",
  "manage.selectAll": "Выбрать все",
  "manage.selectNone": "Снять выбор",
  "manage.selected_one": "Выбрано: {count} · {size}",
  "manage.selected_other": "Выбрано: {count} · {size}",
  "manage.selected_few": "Выбрано: {count} · {size}",
  "manage.selected_many": "Выбрано: {count} · {size}",
  "manage.delete": "Удалить с этого устройства",
  "manage.deleteTitle_one": "Удалить {count} файл с этого устройства?",
  "manage.deleteTitle_other": "Удалить {count} файла с этого устройства?",
  "manage.deleteTitle_few": "Удалить {count} файла с этого устройства?",
  "manage.deleteTitle_many": "Удалить {count} файлов с этого устройства?",
  "manage.deleteBody": "Они останутся в чате и снова скачаются с сервера Parley, когда вы их откроете.",
  "manage.freeUp": "Освободить место",
  "manage.freeUpTitle": "Освободить {size}?",
  "manage.freeUpBody": "Сообщения останутся. Фото, видео, голосовые сообщения и документы этого чата будут удалены с этого устройства и снова скачаются, когда вы их откроете.",
  "manage.freed": "Освобождено {size}",
  "manage.pick": "Выбрать: {name}",
  "manage.chatEmpty": "На этом устройстве нет ничего из этого чата",
  "manage.back": "Назад к управлению хранилищем",
  "manage.file": "Файл",
  "section.payments": "Платежи",
  "home.paymentsSub": "Ваш UPI ID для запросов на оплату",
  "payments.yourId": "Ваш UPI ID",
  "payments.idLabel": "UPI ID",
  "payments.idPlaceholder": "yourname@bank",
  "payments.idInvalid": "Введите UPI ID в формате name@bank.",
  "payments.nameLabel": "Имя, которое видят плательщики",
  "payments.sealedNote": "Зашифровано для ваших устройств. Другие видят его только на платёжных карточках, которые вы им отправляете.",
  "payments.saved": "UPI ID сохранён",
  "payments.cantSave": "Это устройство пока не может его сохранить. Откройте Parley на другом своём устройстве и попробуйте снова.",
  "payments.emptyTitle": "Добавьте свой UPI ID",
  "payments.emptyBody": "Чтобы вам могли заплатить по запросу на оплату через своё UPI-приложение. ID зашифрован для ваших устройств: другие видят его только на карточках, которые вы им отправляете.",
  "payments.add": "Добавить UPI ID",
  "payments.change": "Изменить UPI ID",
  "payments.shownAs": "Показывается как {name}",
  "payments.idNote": "Отправленные вами запросы на оплату содержат этот UPI ID в зашифрованной карточке.",
  "payments.showQr": "Показать мой UPI QR-код",
  "payments.showQrSub": "Код, отсканировав который, вам может заплатить кто угодно",
  "payments.qrLabel": "UPI QR-код для оплаты: {name}",
  "payments.qrScan": "Отсканируйте любым UPI-приложением, чтобы заплатить",
  "payments.remove": "Удалить UPI ID",
  "payments.removeTitle": "Удалить ваш UPI ID?",
  "payments.removeBody": "Он будет удалён со всех ваших устройств. На уже отправленных карточках останется указанный в них UPI ID.",
  "payments.lockedTitle": "Сохранено на других ваших устройствах",
  "payments.lockedSub": "Зашифровано: прочитать могут только ваши устройства",
  "payments.lockedNote": "Он появится здесь, когда одно из ваших устройств с открытым Parley передаст сюда ключ.",
  "payments.lockedForm": "Сохранённый UPI ID зашифрован для других ваших устройств и пока не может быть прочитан здесь. Откройте Parley на одном из них или введите ID здесь.",
  "payments.howTitle": "Как работают платежи",
  "payments.how1": "«Прикрепить» → «Платёж» в чате позволяет попросить кого-то заплатить вам, разделить счёт в группе или заплатить кому-то. «Оплатить через UPI» открывает UPI-приложение плательщика с уже указанной суммой, а на компьютере показывает UPI QR-код для сканирования.",
  "payments.how2": "Parley не переводит деньги и не видит платежи. «Я оплатил(а)» и «Получено» — это лишь отметки, которые люди ставят на карточке, поэтому для уверенности проверяйте UPI-приложение или банк.",
  "payments.how3": "Карточки защищены сквозным шифрованием: сервер никогда не видит сумму, примечание и чей-либо UPI ID.",
  "import.auto": "Каждый чат из файла переносится сразу. Parley находит ваше имя в каждом из них.",
  "import.source.whatsapp": "Выберите экспортированный файл .zip или .txt",
  "import.source.telegram": "Выберите экспортированный файл result.json",
  "chatBackup.downloaded": "Скачано",
  "chats.callLogKeep": "Хранить, пока не удалю",
  "chats.callLogKeepSub": "Звонки хранятся, пока вы их не удалите.",
  "chats.callLogDay": "1 день",
  "chats.callLogDaySub": "Звонки удаляются через день.",
  "chats.callLogWeek": "1 неделя",
  "chats.callLogWeekSub": "Звонки удаляются через неделю.",
  "chats.callLogQuarter": "3 месяца",
  "chats.callLogQuarterSub": "Звонки удаляются через три месяца.",
  "data.downloadAction": "Скачать",
  "data.started": "Скачивание началось",
  "data.preparing": "Готовим загрузку",
  "notify.status": "Статус",
  "notify.statusSub": "Уведомления, когда кто-то упоминает вас в статусе",
  "notify.outgoingSound": "Звук исходящих сообщений",
  "notify.outgoingSoundSub": "Воспроизводит звук чата, когда вы отправляете сообщение",
  "security.title": "Безопасность",
  "security.notify": "Уведомления безопасности",
  "appearance.themeAuto": "Автоматически",
  "appearance.themeNote": "«Автоматически» — светлая или тёмная, как настроено на вашем телефоне.",
  "security.notifyOn": "Получайте уведомление на других устройствах, когда в ваш аккаунт входят с нового устройства.",
  "security.alertTitle": "Новый вход в ваш аккаунт",
  "security.alertBody": "{device}. Если это были не вы, отключите это устройство в разделе «Настройки» → «Подключённые устройства».",
  "strict.group": "Строгий режим",
  "strict.title": "Строгий режим",
  "strict.sub": "Максимальная приватность и защита",
  "strict.onSub": "Связаться с вами могут только контакты",
  "strict.offNote": "Для тех, кто может стать мишенью: журналистов, активистов, публичных людей или тех, кого преследуют.",
  "strict.onNote": "Изменённые им настройки зафиксированы, пока он включён. Если его выключить, они вернутся к прежним значениям.",
  "strict.held": "Это задаёт строгий режим. Выключите его, чтобы изменить.",
  "strict.heldShort": "Выключено, пока включён строгий режим",
  "strict.askTitle": "Включить строгий режим?",
  "strict.askBody": "Закрывает пути, которыми незнакомцы рассылают мошенничество и шпионские программы.",
  "strict.lineMessages": "Писать вам могут только контакты",
  "strict.lineProfile": "Время посещения, фото и сведения видят только контакты",
  "strict.lineGroups": "Добавлять вас в группы могут только контакты",
  "strict.lineCalls": "Звонки от незнакомцев не звонят",
  "strict.lineIp": "Звонки идут через ретранслятор Parley и скрывают ваш IP",
  "strict.lineLinks": "Без предпросмотра ссылок",
  "strict.lineAlerts": "Уведомления о безопасности остаются включены",
  "strict.askNote": "Выключите в любой момент — всё вернётся как было.",
  "strict.turnOn": "Включить",
  "strict.turnedOn": "Строгий режим включён",
  "strict.turnedOff": "Строгий режим выключен. Ваши настройки вернулись к прежним.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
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
