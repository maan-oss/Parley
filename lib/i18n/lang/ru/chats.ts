import type { Translation } from "../../types";
import type { en } from "../../ns/chats";

export const ru: Translation<typeof en> = {
  "new.chooseContacts": "Выберите контакты",
  "new.checkContacts_one": "Проверить {count} контакт",
  "new.checkContacts_few": "Проверить {count} контакта",
  "new.checkContacts_many": "Проверить {count} контактов",
  "new.checkContacts_other": "Проверить {count} контакта",
  "new.noNumbers": "Ни у одного из ваших контактов нет номера.",
  "new.contactsDenied": "Parley нужен доступ к вашим контактам. Разрешите его в настройках телефона.",
  "imported": "Импортированные чаты",
  "new.fromContacts": "Из контактов телефона",
  "new.fromContactsHint": "Проверить номера из контактов",
  "new.importing": "Проверяем…",
  "new.importNote": "Parley проверяет эти номера один раз и не сохраняет их.",
  "new.importNone": "Ни один из этих номеров не зарегистрирован в Parley.",
  title: "Чаты",
  backToChats: "Назад к чатам",
  archived: "Архив",
  locked: "Закрытые чаты",
  starred: "Избранные сообщения",
  newChat: "Новый чат",
  messageYourself: "Написать себе",
  messageYourselfHint: "Заметки и напоминания для себя",
  hideList: "Скрыть чаты",
  showList: "Показать чаты",
  lockAgain: "Снова закрыть чаты",
  lockedHidden: "Закрытые чаты снова скрыты",
  lockedNote: "Они скрыты из списка чатов и поиска, пока вы не откроете их по PIN-коду. Уведомления из них не показывают ни имён, ни текста.",
  lockedNew: "Закрытые чаты, новые сообщения",
  typing: "печатает",
  typingNames_one: "{names} печатает",
  typingNames_other: "{names} печатают",
  recording: "записывает аудио",
  recordingNames_one: "{names} записывает аудио",
  recordingNames_other: "{names} записывают аудио",
  mentionYou: "@вы",
  mentioned: "Упомянули вас",
  unread_one: "{count} непрочитанное сообщение",
  unread_few: "{count} непрочитанных сообщения",
  unread_many: "{count} непрочитанных сообщений",
  unread_other: "{count} непрочитанных сообщения",
  unreadMuted_one: "{count} непрочитанное сообщение, без звука",
  unreadMuted_few: "{count} непрочитанных сообщения, без звука",
  unreadMuted_many: "{count} непрочитанных сообщений, без звука",
  unreadMuted_other: "{count} непрочитанных сообщения, без звука",
  selected_one: "Выбрано: {count}",
  selected_other: "Выбрано: {count}",
  "filter.label": "Фильтр чатов",
  "filter.all": "Все",
  "filter.unread": "Непрочитанные",
  "filter.groups": "Группы",
  "filter.personal": "Личные",
  "folders.new": "Новая папка",
  "folders.edit": "Изменить папку",
  "folders.name": "Название папки",
  "folders.chats": "Чаты в этой папке",
  "folders.hint": "Выберите чаты, которые будут показываться в этой папке в списке чатов.",
  "folders.delete": "Удалить папку",
  "folders.deleteTitle": "Удалить эту папку?",
  "folders.deleteBody": "Чаты останутся в списке чатов. Удалится только папка.",
  "folders.deleteAction": "Удалить",
  "folders.noChats": "Сначала начните чат, а потом добавьте его в папку.",
  "folders.limit": "Достигнут лимит папок. Удалите одну, чтобы создать новую.",
  "search.placeholder": "Поиск или новый чат",
  "search.locked": "Поиск в закрытых чатах",
  "search.label": "Поиск чатов",
  "search.clear": "Очистить поиск",
  "menu.newGroup": "Новая группа",
  "menu.newBroadcast": "Новый список рассылки",
  "menu.refresh": "Обновить",
  "menu.markAllRead": "Отметить все как прочитанные",
  "menu.settings": "Настройки чатов",
  "menu.keyboard": "Сочетания клавиш",
  "shortcut.add": "Добавить ярлык",
  "shortcut.remove": "Убрать ярлык",
  "shortcut.added": "Ярлык добавлен",
  "shortcut.removed": "Ярлык убран",
  "shortcut.list": "Ярлыки",
  "shortcut.open": "Открыть: {name}",
  "row.pin": "Закрепить чат",
  "row.unpin": "Открепить чат",
  "row.markRead": "Отметить как прочитанное",
  "row.markUnread": "Отметить как непрочитанное",
  "row.archive": "Архивировать чат",
  "row.unarchive": "Вернуть из архива",
  "row.delete": "Удалить чат",
  "row.options": "Действия с чатом «{name}»",
  "swipe.pin": "Закрепить",
  "swipe.unpin": "Открепить",
  "swipe.archive": "В архив",
  "swipe.restore": "Вернуть",
  "empty.title": "Чатов пока нет",
  "empty.text": "Найдите человека в Parley по имени, имени пользователя или номеру телефона, чтобы начать чат.",
  "empty.action": "Найти человека",
  "empty.noMatch": "Нет чатов, подходящих под запрос «{query}».",
  "empty.archived": "Архивных чатов нет.",
  "empty.locked": "Закрытых чатов нет.",
  "empty.filter": "В этом фильтре чатов нет.",
  "desktop.title": "Parley для компьютера",
  "desktop.hint": "Выберите чат, чтобы начать. Нажмите {keys}, чтобы искать по всем чатам и сообщениям.",
  "desktop.signedIn": "Вы вошли как {name}",
  "keys.ctrl": "Ctrl",
  "keys.alt": "Alt",
  "keys.shift": "Shift",
  "keys.enter": "Enter",
  "keys.esc": "Esc",
  "keys.space": "Пробел",
  "new.search": "Имя, имя пользователя или телефон",
  "new.broadcastHint": "Одно сообщение, каждому отдельно",
  "new.contacts": "Ваши контакты",
  "new.opening": "Открываем…",
  "new.onParley": "В Parley",
  "new.noMatch": "В Parley никого с таким запросом нет. Проверьте написание или попросите имя пользователя.",
  "new.emptyText": "Ищите по имени, имени пользователя или номеру телефона. Чтобы написать, человеку нужен аккаунт в Parley.",
  "group.search": "Поиск людей",
  "group.selected": "Выбрано",
  "group.hint": "Ищите людей в Parley, чтобы добавить их. Можно добавить только тех, у кого есть аккаунт.",
  "group.choose": "Выберите хотя бы одного человека",
  "group.name": "Название группы",
  "group.description": "Описание (необязательно)",
  "group.inCommunity": "Эта группа будет входить в сообщество «{name}».",
  "group.members_one": "Участники · {count}",
  "group.members_other": "Участники · {count}",
  "group.creating": "Создаём…",
  "group.create": "Создать группу",
  "group.created": "Группа «{name}» создана",
  "starredEmpty.title": "Избранных сообщений нет",
  "starredEmpty.text": "Нажмите и удерживайте сообщение, затем выберите «В избранное». Оно появится здесь.",
  starredUnstar: "Убрать из избранного",
  "nav.label": "Основное",
  "nav.chats": "Чаты",
  "nav.people": "Люди",
  "nav.updates": "Обновления",
  "nav.groups": "Группы",
  "nav.calls": "Звонки",
  "nav.settings": "Настройки",
  "nav.updatesNew": "{label}, новые обновления",
  "nav.badgeMax": "{count}+",
  "nav.profile": "Ваш профиль",
  "nav.search": "Поиск (Ctrl K)",
  "nav.themeLight": "Тема: светлая",
  "nav.themeDark": "Тема: тёмная",
  "nav.newChat": "Начать новый чат",
  "connection.connecting": "Подключаем…",
  "connection.waiting": "Ждём сеть",
  "connection.back": "Подключено",
  "nav.unread_one": "{label}, {count} непрочитанное сообщение",
  "nav.unread_few": "{label}, {count} непрочитанных сообщения",
  "nav.unread_many": "{label}, {count} непрочитанных сообщений",
  "nav.unread_other": "{label}, {count} непрочитанных сообщения",
  "palette.placeholder": "Поиск чатов и сообщений",
  "palette.noMessages": "Сообщений пока нет",
  "palette.fromYou": "Вы: {text}",
  "palette.contact": "Контакт",
  "palette.group": "Группа",
  "palette.messageIn": "{chat} · {sender}",
  "palette.noMatch": "Ничего не найдено по запросу «{query}».",
  "palette.move": "перемещение",
  "palette.open": "открыть",
  "palette.toggle": "переключить",
  "alert.locked": "Новое сообщение в закрытом чате",
  "alert.newMessage": "Новое сообщение",
  "alert.mentioned": "{name} упомянул(а) вас в чате «{chat}»",
  "alert.fromSender": "{name}: {text}",
  "refreshed": "Всё актуально",
  "search.archived": "Поиск в архиве",
  "search.messages": "Сообщения",
  "swipe.mute": "Без звука",
  "swipe.unmute": "Включить звук",
  "swipe.read": "Прочитано",
  "swipe.unread": "Непрочитано",
  archivedKeep: "Эти чаты останутся в архиве, даже когда в них приходят новые сообщения.",
  archivedReturn: "Чат вернётся в список чатов, когда в нём появится новое сообщение.",
  "palette.recent": "Недавние чаты",
  resizeList: "Изменить ширину списка чатов",
  "empty.showAll": "Показать все чаты",
  "feedback.title": "Сообщить о проблеме",
  "feedback.intro": "Расскажите, что пошло не так",
  "feedback.category": "О чём речь?",
  "feedback.optional": "Необязательно",
  "feedback.label": "Что случилось?",
  "feedback.placeholder": "Например: после того как я отправил чат в архив, список перестал прокручиваться.",
  "feedback.tooShort": "Напишите несколько слов о том, что случилось.",
  "feedback.limit": "Вы отправили несколько отчётов за последний час. Попробуйте чуть позже.",
  "feedback.note": "Отчёт отправляется вместе с экраном, который вы открыли, и данными браузера, но никогда вместе с вашими сообщениями.",
  "feedback.send": "Отправить отчёт",
  "feedback.sending": "Отправляем…",
  "feedback.thanksTitle": "Спасибо, что сообщили",
  "feedback.thanksText": "Ваш отчёт получила команда Parley. Мы читаем каждый.",
  "feedback.cat.messages": "Сообщения",
  "feedback.cat.chats": "Список чатов",
  "feedback.cat.calls": "Звонки",
  "feedback.cat.groups": "Группы",
  "feedback.cat.looks": "Выглядит неправильно",
  "feedback.cat.slow": "Медленно или зависает",
  "feedback.cat.other": "Другое",
  "nav.feedback": "Отзыв",
  "nav.themeCurrent": "Текущая",
  "menu.archive": "Архивные чаты",
  "menu.allReadDone": "Все чаты отмечены как прочитанные",
  "menu.allReadAlready": "Всё прочитано",
  "nav.theme": "Тема",
  "nav.themeLightShort": "Светлая",
  "nav.themeDarkShort": "Тёмная",
  "recordingVideo": "записывает видео",
  "recordingVideoNames_one": "{names} записывает видео",
  "recordingVideoNames_other": "{names} записывают видео",
  "new.scanQr": "Сканировать QR-код",
  "new.scanQrHint": "Отсканируйте чей-то код, чтобы написать этому человеку",
  "contactLink.message": "Написать",
  "contactLink.opening": "Открываем…",
  "contactLink.notNow": "Не сейчас",
  "contactLink.self": "Это ваш QR-код. Другие сканируют его, чтобы написать вам.",
  "contactLink.signedOut": "Войдите в Parley, чтобы написать {name}.",
  "contactLink.invalidTitle": "Этот QR-код больше не действителен",
  "contactLink.invalidText": "Возможно, его сбросили. Попросите у человека текущий код или ссылку.",
  "contactLink.openParley": "Открыть Parley",
  "requests.title": "Message requests", // en
  "requests.row_one": "Message requests, {count} waiting", // en
  "requests.row_other": "Message requests, {count} waiting", // en
  "requests.note": "Messages from people who aren’t in your contacts. They make no sound, and the sender won’t know you’ve read them until you accept.", // en
  "requests.search": "Search requests", // en
  "requests.empty": "No message requests", // en
  "requests.accept": "Accept", // en
  "requests.delete": "Delete", // en
  "requests.block": "Block", // en
  "requests.report": "Report", // en
  "requests.accepted": "{name} moved to Chats", // en
  "requests.deleted": "Request deleted", // en
  "requests.blocked": "{name} blocked", // en
  "requests.blockTitle": "Block {name}?", // en
  "requests.blockBody": "They won’t be able to message or call you, and this request is deleted.", // en
  "requests.panel": "Message request", // en
  "requests.notContact": "{name} isn’t in your contacts", // en
  "requests.noGroups": "No groups in common", // en
  "requests.oneGroup": "You’re both in {name}", // en
  "requests.groups_one": "{count} group in common", // en
  "requests.groups_other": "{count} groups in common", // en
  "requests.explain": "They won’t know you’ve read their messages until you accept. Replying accepts too.", // en
  "requests.scam": "Possible scam", // en
  "requests.addedBy": "Added by {name} · Tap to review", // en
  "requests.reviewGroup": "Waiting for you to review", // en
  "filter.favorites": "Favourites", // en
  "favorites.title": "Favourites", // en
  "favorites.add": "Add to Favourites", // en
  "favorites.remove": "Remove from Favourites", // en
  "favorites.added": "{name} added to Favourites", // en
  "favorites.removed": "{name} removed from Favourites", // en
  "favorites.full": "Favourites are full ({max}). Remove one first.", // en
  "favorites.edit": "Edit Favourites", // en
  "favorites.editNote": "The people and groups you pick, in your order. They show under Favourites in Chats, and the people at the top of Calls. Drag one by its handle to move it.", // en
  "favorites.none": "No favourites yet", // en
  "favorites.noneHint": "Add the people and groups you talk to most, to reach them in one tap.", // en
  "favorites.emptyText": "Add the chats you open most, and they wait here in your order.", // en
  "favorites.emptyAction": "Add favourites", // en
  "favorites.addTitle": "Add to Favourites", // en
  "favorites.addMore": "Add people or groups", // en
  "favorites.addOne": "Add {name}", // en
  "favorites.search": "Search chats", // en
  "favorites.noMatch": "No more chats to add", // en
  "favorites.count": "{shown} of {max}", // en
  "favorites.move": "Move {name}", // en
  "favorites.removeOne": "Remove {name} from Favourites", // en
  "favorites.group": "Group", // en
  "favorites.person": "Contact", // en
  "favorites.rowTitle": "Favourite", // en
  "favorites.rowHint": "Shows under Favourites in Chats", // en
  "search.groupsInCommon": "Groups in common", // en
  "search.withNames": "With {names}", // en
  "reminder.alertTitle": "Reminder", // en
  "reminder.alertBody": "You asked to be reminded about a message", // en
  "reminder.menu": "Remind me", // en
  "reminder.menuSet": "Reminder · {when}", // en
  "reminder.title": "Remind me about this message", // en
  "reminder.inHour": "In 1 hour", // en
  "reminder.tonight": "Tonight", // en
  "reminder.tomorrow": "Tomorrow morning", // en
  "reminder.custom": "Pick a day and time", // en
  "reminder.setAt": "Remind me {when}", // en
  "reminder.setFor": "Reminder set for {when}", // en
  "reminder.tomorrowAt": "Tomorrow, {time}", // en
  "reminder.dayAt": "{day}, {time}", // en
  "reminder.remove": "Remove reminder", // en
  "reminder.removed": "Reminder removed", // en
  "reminder.badTime": "Pick a time from a minute from now to a year ahead.", // en
  "reminder.note": "Only you see this reminder. What it’s about is sealed on your devices: Parley’s server keeps only when to remind you.", // en
  "reminder.body": "{name}: {text}", // en
  "reminder.bodyIn": "{name} in {chat}: {text}", // en
  "reminder.from": "A message from {name}", // en
  "reminder.fromIn": "A message from {name} in {chat}", // en
  "reminder.open": "Go to message", // en
  "reminder.dismiss": "Dismiss reminder", // en
  "reminder.gone": "This message is no longer in the chat", // en
  "reminder.set": "Reminder set", // en
  "reminder.yours": "Your message", // en
  "reminder.yoursIn": "Your message in {chat}", // en
  "update.ready": "Update ready", // en
  "update.restart": "Restart", // en
  "update.later": "Not now", // en
  "alerts.off": "Desktop alerts are off", // en
  "alerts.dismiss": "Dismiss", // en
  "select.start": "Select chats", // en
  "select.count": "{count} selected", // en
  "select.cancel": "Cancel selection", // en
  "select.bar": "Actions for the selected chats", // en
  "select.read": "Mark as read", // en
  "select.archive": "Archive", // en
  "select.favourite": "Favourite", // en
  "select.unfavourite": "Unfavourite", // en
  "select.mute": "Mute", // en
  "select.unmute": "Unmute", // en
  "select.delete": "Delete", // en
  "select.deleteTitle": "Delete the selected chats?", // en
  "select.deleteBody": "They leave your Chats list along with their messages. A group among them is left first.", // en
  "select.deleteAction": "Delete chats", // en
  "folders.addTo": "Add to folder", // en
  "folders.addToRow": "Show this chat under one of your folders", // en
  "folders.addToHint": "Tick the folders this chat should show under.", // en
  "folders.addToNone": "You don’t have any folders yet. Make one, then add this chat to it.", // en
  "folders.saved": "Folders saved", // en
  "select.marked_one": "{count} chat marked as read", // en
  "select.marked_other": "{count} chats marked as read", // en
  "select.archived_one": "{count} chat archived", // en
  "select.archived_other": "{count} chats archived", // en
  "select.deleted_one": "{count} chat deleted", // en
  "select.deleted_other": "{count} chats deleted", // en
  "select.muted_one": "{count} chat muted", // en
  "select.muted_other": "{count} chats muted", // en
  "select.unmuted_one": "{count} chat unmuted", // en
  "select.unmuted_other": "{count} chats unmuted", // en
  "select.favourited_one": "{count} chat added to favourites", // en
  "select.favourited_other": "{count} chats added to favourites", // en
  "select.unfavourited_one": "{count} chat taken out of favourites", // en
  "select.unfavourited_other": "{count} chats taken out of favourites", // en
};
