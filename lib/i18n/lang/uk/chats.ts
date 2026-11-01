import type { Translation } from "../../types";
import type { en } from "../../ns/chats";

export const uk: Translation<typeof en> = {
  "new.chooseContacts": "Виберіть контакти",
  "new.checkContacts_one": "Перевірити {count} контакт",
  "new.checkContacts_few": "Перевірити {count} контакти",
  "new.checkContacts_many": "Перевірити {count} контактів",
  "new.checkContacts_other": "Перевірити {count} контакту",
  "new.noNumbers": "Жоден з ваших контактів не має номера.",
  "new.contactsDenied": "Parley потрібен доступ до ваших контактів. Дозвольте його в налаштуваннях телефона.",
  "imported": "Імпортовані чати",
  "new.fromContacts": "З контактів вашого телефона",
  "new.fromContactsHint": "Перевірити номери з ваших контактів",
  "new.importing": "Перевіряємо…",
  "new.importNote": "Parley перевіряє ці номери один раз і не зберігає жодного з них.",
  "new.importNone": "Жоден із цих номерів не є в Parley.",
  title: "Чати",
  backToChats: "Назад до чатів",
  archived: "Архів",
  locked: "Заблоковані чати",
  starred: "Позначені зірочкою повідомлення",
  newChat: "Новий чат",
  messageYourself: "Написати собі",
  messageYourselfHint: "Нотатки й нагадування для себе",
  hideList: "Сховати чати",
  showList: "Показати чати",
  lockAgain: "Знову заблокувати чати",
  lockedHidden: "Заблоковані чати знову приховано",
  lockedNote: "Їх приховано зі списку чатів і пошуку, доки ви не відкриєте їх за допомогою PIN-коду. Сповіщення з них не показують імен чи тексту.",
  lockedNew: "Заблоковані чати, нові повідомлення",
  typing: "друкує",
  typingNames_one: "{names} друкує",
  typingNames_few: "{names} друкують",
  typingNames_many: "{names} друкують",
  typingNames_other: "{names} друкують",
  recording: "записує аудіо",
  recordingNames_one: "{names} записує аудіо",
  recordingNames_few: "{names} записують аудіо",
  recordingNames_many: "{names} записують аудіо",
  recordingNames_other: "{names} записують аудіо",
  mentionYou: "@ви",
  mentioned: "Згадали вас",
  unread_one: "{count} непрочитане повідомлення",
  unread_few: "{count} непрочитані повідомлення",
  unread_many: "{count} непрочитаних повідомлень",
  unread_other: "{count} непрочитаного повідомлення",
  unreadMuted_one: "{count} непрочитане, без звуку",
  unreadMuted_few: "{count} непрочитані, без звуку",
  unreadMuted_many: "{count} непрочитаних, без звуку",
  unreadMuted_other: "{count} непрочитаного, без звуку",
  selected_one: "Вибрано: {count}",
  selected_few: "Вибрано: {count}",
  selected_many: "Вибрано: {count}",
  selected_other: "Вибрано: {count}",
  "filter.label": "Фільтр чатів",
  "filter.all": "Усі",
  "filter.unread": "Непрочитані",
  "filter.groups": "Групи",
  "filter.personal": "Особисті",
  "folders.new": "Нова папка",
  "folders.edit": "Редагувати папку",
  "folders.name": "Назва папки",
  "folders.chats": "Чати в цій папці",
  "folders.hint": "Оберіть чати, які відображатимуться в цій папці у вашому списку чатів.",
  "folders.delete": "Видалити папку",
  "folders.deleteTitle": "Видалити цю папку?",
  "folders.deleteBody": "Її чати залишаться у вашому списку чатів. Видаляється лише папка.",
  "folders.deleteAction": "Видалити",
  "folders.noChats": "Спершу почніть чат, а потім додайте його до папки.",
  "folders.limit": "Ви досягли ліміту папок. Видаліть одну, щоб створити нову.",
  "search.placeholder": "Шукати або почати новий чат",
  "search.locked": "Шукати в заблокованих чатах",
  "search.label": "Шукати в чатах",
  "search.clear": "Очистити пошук",
  "menu.newGroup": "Нова група",
  "menu.newBroadcast": "Новий список розсилки",
  "menu.refresh": "Оновити",
  "menu.markAllRead": "Позначити все як прочитане",
  "menu.settings": "Налаштування чатів",
  "menu.keyboard": "Комбінації клавіш",
  "shortcut.add": "Додати комбінацію",
  "shortcut.remove": "Видалити комбінацію",
  "shortcut.added": "Комбінацію додано",
  "shortcut.removed": "Комбінацію видалено",
  "shortcut.list": "Комбінації клавіш",
  "shortcut.open": "Відкрити {name}",
  "row.pin": "Закріпити чат",
  "row.unpin": "Відкріпити чат",
  "row.markRead": "Позначити як прочитане",
  "row.markUnread": "Позначити як непрочитане",
  "row.archive": "Архівувати чат",
  "row.unarchive": "Вилучити чат з архіву",
  "row.delete": "Видалити чат",
  "row.options": "Параметри для {name}",
  "swipe.pin": "Закріпити",
  "swipe.unpin": "Відкріпити",
  "swipe.archive": "В архів",
  "swipe.restore": "Повернути",
  "empty.title": "Чатів ще немає",
  "empty.text": "Щоб почати чат, знайдіть когось у Parley за іменем, ім’ям користувача або номером телефону.",
  "empty.action": "Знайти когось",
  "empty.noMatch": "Жоден чат не відповідає запиту “{query}”.",
  "empty.archived": "Архівних чатів немає.",
  "empty.locked": "Заблокованих чатів немає.",
  "empty.filter": "У цьому фільтрі немає чатів.",
  "desktop.title": "Parley для комп’ютера",
  "desktop.hint": "Оберіть чат, щоб почати. Натисніть {keys}, щоб шукати в усіх чатах і повідомленнях.",
  "desktop.signedIn": "Ви ввійшли як {name}",
  "keys.ctrl": "Ctrl",
  "keys.alt": "Alt",
  "keys.shift": "Shift",
  "keys.enter": "Enter",
  "keys.esc": "Esc",
  "keys.space": "Пробіл",
  "new.search": "Ім’я, ім’я користувача або номер телефону",
  "new.broadcastHint": "Одне повідомлення, яке надсилається кожній людині окремо",
  "new.contacts": "Ваші контакти",
  "new.opening": "Відкриваємо…",
  "new.onParley": "У Parley",
  "new.noMatch": "У Parley нікого не знайдено за цим запитом. Перевірте написання або попросіть у людини її ім’я користувача.",
  "new.emptyText": "Шукайте за іменем, ім’ям користувача або номером телефону. Щоб написати, людина має мати обліковий запис у Parley.",
  "group.search": "Пошук людей",
  "group.selected": "Обрано",
  "group.hint": "Щоб додати людей, знайдіть їх у Parley. Можна додавати лише тих, хто має обліковий запис.",
  "group.choose": "Оберіть принаймні одну людину",
  "group.name": "Назва групи",
  "group.description": "Опис (необов’язково)",
  "group.inCommunity": "Ця група буде в спільноті {name}.",
  "group.members_one": "Учасник · {count}",
  "group.members_few": "Учасники · {count}",
  "group.members_many": "Учасників · {count}",
  "group.members_other": "Учасника · {count}",
  "group.creating": "Створюємо…",
  "group.create": "Створити групу",
  "group.created": "Групу “{name}” створено",
  "starredEmpty.title": "Позначених зірочкою повідомлень немає",
  "starredEmpty.text": "Натисніть і утримуйте повідомлення, а потім оберіть «Позначити зірочкою». Воно з’явиться тут.",
  starredUnstar: "Прибрати зірочку",
  "nav.label": "Головна навігація",
  "nav.chats": "Чати",
  "nav.people": "Люди",
  "nav.updates": "Оновлення",
  "nav.groups": "Групи",
  "nav.calls": "Дзвінки",
  "nav.settings": "Налаштування",
  "nav.updatesNew": "{label}, нові оновлення",
  "nav.badgeMax": "{count}+",
  "nav.profile": "Ваш профіль",
  "nav.search": "Пошук (Ctrl K)",
  "nav.themeLight": "Тема: світла",
  "nav.themeDark": "Тема: темна",
  "nav.newChat": "Почати новий чат",
  "connection.connecting": "Підключаємося…",
  "connection.waiting": "Очікуємо на мережу",
  "connection.back": "Підключено",
  "nav.unread_one": "{label}, {count} непрочитане повідомлення",
  "nav.unread_few": "{label}, {count} непрочитані повідомлення",
  "nav.unread_many": "{label}, {count} непрочитаних повідомлень",
  "nav.unread_other": "{label}, {count} непрочитаного повідомлення",
  "palette.placeholder": "Шукати в чатах і повідомленнях",
  "palette.noMessages": "Повідомлень ще немає",
  "palette.fromYou": "Ви: {text}",
  "palette.contact": "Контакт",
  "palette.group": "Група",
  "palette.messageIn": "{chat} · {sender}",
  "palette.noMatch": "Нічого не відповідає запиту “{query}”.",
  "palette.move": "переміщення",
  "palette.open": "відкрити",
  "palette.toggle": "перемкнути",
  "alert.locked": "Нове повідомлення в заблокованому чаті",
  "alert.newMessage": "Нове повідомлення",
  "alert.mentioned": "{name} згадав(ла) вас у чаті {chat}",
  "alert.fromSender": "{name}: {text}",
  "refreshed": "Усе актуально",
  "search.archived": "Шукати в архівних чатах",
  "search.messages": "Повідомлення",
  "swipe.mute": "Вимкнути звук",
  "swipe.unmute": "Увімкнути звук",
  "swipe.read": "Прочитано",
  "swipe.unread": "Непрочитано",
  archivedKeep: "Ці чати залишаються в архіві, коли надходять нові повідомлення.",
  archivedReturn: "Чат повертається до списку чатів, коли надходить нове повідомлення.",
  "palette.recent": "Нещодавні чати",
  resizeList: "Змінити ширину списку чатів",
  "empty.showAll": "Показати всі чати",
  "feedback.title": "Повідомити про помилку",
  "feedback.intro": "Розкажіть, що пішло не так",
  "feedback.category": "Про що це?",
  "feedback.optional": "Необов’язково",
  "feedback.label": "Що сталося?",
  "feedback.placeholder": "Наприклад: після архівування чату список перестав прокручуватися.",
  "feedback.tooShort": "Додайте кілька слів про те, що сталося.",
  "feedback.limit": "Ви надіслали кілька звітів за останню годину. Спробуйте трохи пізніше.",
  "feedback.note": "Надсилається разом з екраном, на якому ви були, і вашим браузером, але ніколи вашими повідомленнями.",
  "feedback.send": "Надіслати звіт",
  "feedback.sending": "Надсилаємо…",
  "feedback.thanksTitle": "Дякуємо, що повідомили",
  "feedback.thanksText": "Ваш звіт передано команді Parley. Ми читаємо кожен із них.",
  "feedback.cat.messages": "Повідомлення",
  "feedback.cat.chats": "Список чатів",
  "feedback.cat.calls": "Дзвінки",
  "feedback.cat.groups": "Групи",
  "feedback.cat.looks": "Виглядає неправильно",
  "feedback.cat.slow": "Повільно або зависає",
  "feedback.cat.other": "Інше",
  "nav.feedback": "Відгук",
  "nav.themeCurrent": "Поточна",
  "menu.archive": "Архівні чати",
  "menu.allReadDone": "Усі чати позначено як прочитані",
  "menu.allReadAlready": "Усі чати вже прочитано",
  "nav.theme": "Тема",
  "nav.themeLightShort": "Світла",
  "nav.themeDarkShort": "Темна",
  "recordingVideo": "записує відео",
  "recordingVideoNames_one": "{names} записує відео",
  "recordingVideoNames_other": "{names} записують відео",
  "recordingVideoNames_many": "{names} записують відео",
  "recordingVideoNames_few": "{names} записують відео",
  "new.scanQr": "Сканувати QR-код",
  "new.scanQrHint": "Напишіть комусь, відсканувавши його код",
  "contactLink.message": "Написати",
  "contactLink.opening": "Відкриваємо…",
  "contactLink.notNow": "Не зараз",
  "contactLink.self": "Це ваш QR-код. Люди сканують його, щоб написати вам.",
  "contactLink.signedOut": "Увійдіть у Parley, щоб написати контакту {name}.",
  "contactLink.invalidTitle": "Цей QR-код більше не дійсний",
  "contactLink.invalidText": "Можливо, його скинули. Попросіть у людини її поточний код або посилання.",
  "contactLink.openParley": "Відкрити Parley",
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
  "favorites.rowHint": "Shown in Favourites", // en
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
  "folders.addToRow": "Pick a folder for this chat", // en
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
  "alert.reacted": "Reacted to your message", // en
};
