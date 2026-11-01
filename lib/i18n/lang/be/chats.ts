import type { Translation } from "../../types";
import type { en } from "../../ns/chats";

// The chat list: filters, search, the new chat entries, Archived, Locked chats and the way into Starred
// (chat-list.tsx, chats-frame.tsx, new-chat.tsx, starred.tsx), and the app's frame around it: the tab bar,
// the rail and the search palette (shell.tsx). The key caps under "keys.*" are what the keyboard itself shows.
// "alert.*" are the words of message alerts, in the open tab (provider.tsx) and in Web Push (lib/server/engine.ts).
// "feedback.*" is the Report a bug sheet the rail opens (FeedbackSheet in chat-controls.tsx).

export const be: Translation<typeof en> = {
  "new.chooseContacts": "Выберыце кантакты",
  "new.checkContacts_one": "Праверыць {count} кантакт",
  "new.checkContacts_few": "Праверыць {count} кантакты",
  "new.checkContacts_many": "Праверыць {count} кантактаў",
  "new.checkContacts_other": "Праверыць {count} кантакта",
  "new.noNumbers": "Ні ў аднаго з вашых кантактаў няма нумара.",
  "new.contactsDenied": "Parley патрабуе доступ да вашых кантактаў. Дазвольце яго ў наладах тэлефона.",
  "imported": "Імпартаваныя чаты",
  "new.fromContacts": "З кантактаў вашага тэлефона",
  "new.fromContactsHint": "Праверыць нумары з кантактаў",
  "new.importing": "Правяраем…",
  "new.importNote": "Parley правярае гэтыя нумары адзін раз і не захоўвае ніводнага.",
  "new.importNone": "Ніводнага з гэтых нумароў няма ў Parley.",
  title: "Чаты",
  backToChats: "Назад да чатаў",
  archived: "Архіў",
  locked: "Замкнёныя чаты",
  starred: "Паведамленні са зоркай",
  newChat: "Новы чат",
  messageYourself: "Напісаць сабе",
  messageYourselfHint: "Нататкі і нагадванні для сябе",
  hideList: "Схаваць чаты",
  showList: "Паказаць чаты",
  lockAgain: "Зноў замкнуць чаты",
  lockedHidden: "Замкнёныя чаты зноў схаваны",
  lockedNote: "Схаваны з «Чатаў» і пошуку, пакуль вы не адкрыеце іх па PIN-коду. Апавяшчэнні з іх не паказваюць ні імёны, ні тэкст.",
  lockedNew: "Замкнёныя чаты, новыя паведамленні",
  typing: "друкуе",
  typingNames_one: "{names} друкуе",
  typingNames_other: "{names} друкуюць",
  recording: "запісвае аўдыё",
  recordingNames_one: "{names} запісвае аўдыё",
  recordingNames_other: "{names} запісваюць аўдыё",
  mentionYou: "@вы",
  mentioned: "Згадалі вас",
  unread_one: "{count} непрачытанае",
  unread_few: "{count} непрачытаныя",
  unread_many: "{count} непрачытаных",
  unread_other: "{count} непрачытаных",
  unreadMuted_one: "{count} непрачытанае, без гуку",
  unreadMuted_few: "{count} непрачытаныя, без гуку",
  unreadMuted_many: "{count} непрачытаных, без гуку",
  unreadMuted_other: "{count} непрачытаных, без гуку",
  selected_one: "Абрана: {count}",
  selected_other: "Абрана: {count}",
  "filter.label": "Фільтраваць чаты",
  "filter.all": "Усе",
  "filter.unread": "Непрачытаныя",
  "filter.groups": "Групы",
  "filter.personal": "Асабістыя",
  "folders.new": "Новая папка",
  "folders.edit": "Змяніць папку",
  "folders.name": "Назва папкі",
  "folders.chats": "Чаты ў гэтай папцы",
  "folders.hint": "Выберыце чаты, якія будуць паказвацца ў гэтай папцы ў спісе чатаў.",
  "folders.delete": "Выдаліць папку",
  "folders.deleteTitle": "Выдаліць гэту папку?",
  "folders.deleteBody": "Яе чаты застануцца ў спісе чатаў. Выдаляецца толькі папка.",
  "folders.deleteAction": "Выдаліць",
  "folders.noChats": "Спачатку пачніце чат, потым дадайце яго ў папку.",
  "folders.limit": "Вы дасягнулі ліміту папак. Выдаліце адну, каб стварыць іншую.",
  "search.placeholder": "Пошук або новы чат",
  "search.locked": "Пошук у замкнёных чатах",
  "search.label": "Пошук у чатах",
  "search.clear": "Ачысціць пошук",
  "menu.newGroup": "Новая група",
  "menu.newBroadcast": "Новы спіс рассылкі",
  "menu.refresh": "Абнавіць",
  "menu.markAllRead": "Пазначыць усё як прачытанае",
  "menu.settings": "Налады чатаў",
  "menu.keyboard": "Хуткія клавішы",
  "shortcut.add": "Дадаць хуткі доступ",
  "shortcut.remove": "Прыбраць хуткі доступ",
  "shortcut.added": "Хуткі доступ дададзены",
  "shortcut.removed": "Хуткі доступ прыбраны",
  "shortcut.list": "Хуткі доступ",
  "shortcut.open": "Адкрыць {name}",
  "row.pin": "Замацаваць чат",
  "row.unpin": "Адмацаваць чат",
  "row.markRead": "Пазначыць як прачытаны",
  "row.markUnread": "Пазначыць як непрачытаны",
  "row.archive": "Архіваваць чат",
  "row.unarchive": "Вярнуць чат з архіву",
  "row.delete": "Выдаліць чат",
  "row.options": "Параметры для {name}",
  "swipe.pin": "Замацаваць",
  "swipe.unpin": "Адмацаваць",
  "swipe.archive": "Архіваваць",
  "swipe.restore": "Вярнуць",
  "empty.title": "Чатаў пакуль няма",
  "empty.text": "Знайдзіце каго-небудзь у Parley па імені, імені карыстальніка або нумары тэлефона, каб пачаць чат.",
  "empty.action": "Знайсці каго-небудзь",
  "empty.noMatch": "Ніводны чат не адпавядае «{query}».",
  "empty.archived": "Архіўных чатаў няма.",
  "empty.locked": "Замкнёных чатаў няма.",
  "empty.filter": "У гэтым фільтры чатаў няма.",
  "desktop.title": "Parley для кампутара",
  "desktop.hint": "Выберыце чат, каб пачаць. Націсніце {keys}, каб шукаць па ўсіх чатах і паведамленнях.",
  "desktop.signedIn": "Вы ўвайшлі як {name}",
  "keys.ctrl": "Ctrl",
  "keys.alt": "Alt",
  "keys.shift": "Shift",
  "keys.enter": "Enter",
  "keys.esc": "Esc",
  "keys.space": "Прабел",
  "new.search": "Імя, імя карыстальніка або нумар тэлефона",
  "new.broadcastHint": "Адно паведамленне, кожнаму асобна",
  "new.contacts": "Вашы кантакты",
  "new.opening": "Адкрываем…",
  "new.onParley": "У Parley",
  "new.noMatch": "Ніхто ў Parley не адпавядае гэтаму запыту. Праверце напісанне або папрасіце іх імя карыстальніка.",
  "new.emptyText": "Шукайце па імені, імені карыстальніка або нумары тэлефона. Каб пісаць, у іх павінен быць уліковы запіс у Parley.",
  "group.search": "Пошук людзей",
  "group.selected": "Абраныя",
  "group.hint": "Шукайце людзей у Parley, каб дадаць іх. Можна дадаваць толькі тых, у каго ёсць уліковы запіс.",
  "group.choose": "Выберыце хаця б аднаго чалавека",
  "group.name": "Назва групы",
  "group.description": "Апісанне (неабавязкова)",
  "group.inCommunity": "Гэтая група будзе ў супольнасці «{name}».",
  "group.members_one": "Удзельнік · {count}",
  "group.members_few": "Удзельнікі · {count}",
  "group.members_many": "Удзельнікаў · {count}",
  "group.members_other": "Удзельнікаў · {count}",
  "group.creating": "Стварэнне…",
  "group.create": "Стварыць групу",
  "group.created": "Група «{name}» створана",
  "starredEmpty.title": "Няма паведамленняў са зоркай",
  "starredEmpty.text": "Націсніце і ўтрымлівайце паведамленне, затым выберыце «Паставіць зорку». Яно з’явіцца тут.",
  starredUnstar: "Прыбраць зорку",
  "nav.label": "Асноўныя",
  "nav.chats": "Чаты",
  "nav.people": "Людзі",
  "nav.updates": "Статусы",
  "nav.groups": "Групы",
  "nav.calls": "Званкі",
  "nav.settings": "Налады",
  "nav.updatesNew": "{label}, новыя статусы",
  "nav.badgeMax": "{count}+",
  "nav.profile": "Ваш профіль",
  "nav.search": "Пошук (Ctrl K)",
  "nav.themeLight": "Тэма: светлая",
  "nav.themeDark": "Тэма: цёмная",
  "nav.newChat": "Пачаць новы чат",
  "connection.connecting": "Злучаемся…",
  "connection.waiting": "Чакаем сетку",
  "connection.back": "Злучана",
  "nav.unread_one": "{label}, {count} непрачытанае паведамленне",
  "nav.unread_few": "{label}, {count} непрачытаныя паведамленні",
  "nav.unread_many": "{label}, {count} непрачытаных паведамленняў",
  "nav.unread_other": "{label}, {count} непрачытаных паведамленняў",
  "palette.placeholder": "Пошук чатаў і паведамленняў",
  "palette.noMessages": "Паведамленняў пакуль няма",
  "palette.fromYou": "Вы: {text}",
  "palette.contact": "Кантакт",
  "palette.group": "Група",
  "palette.messageIn": "{chat} · {sender}",
  "palette.noMatch": "Нічога не адпавядае «{query}».",
  "palette.move": "перайсці",
  "palette.open": "адкрыць",
  "palette.toggle": "пераключыць",
  "alert.locked": "Новае паведамленне ў замкнёным чаце",
  "alert.newMessage": "Новае паведамленне",
  "alert.mentioned": "{name} згадаў(-ла) вас у чаце «{chat}»",
  "alert.fromSender": "{name}: {text}",
  "refreshed": "Усё актуальна",
  "search.archived": "Пошук у архіўных чатах",
  "search.messages": "Паведамленні",
  "swipe.mute": "Адключыць",
  "swipe.unmute": "Уключыць",
  "swipe.read": "Прачытана",
  "swipe.unread": "Непрачытана",
  archivedKeep: "Гэтыя чаты застаюцца ў архіве, калі прыходзяць новыя паведамленні.",
  archivedReturn: "Чат вяртаецца ў «Чаты», калі прыходзіць новае паведамленне.",
  "palette.recent": "Апошнія чаты",
  resizeList: "Змяніць шырыню спісу чатаў",
  "empty.showAll": "Паказаць усе чаты",
  "feedback.title": "Паведаміць пра памылку",
  "feedback.intro": "Раскажыце, што пайшло не так",
  "feedback.category": "Пра што гэта?",
  "feedback.optional": "Неабавязкова",
  "feedback.label": "Што адбылося?",
  "feedback.placeholder": "Напрыклад: пасля таго як я архіваваў чат, спіс перастаў пракручвацца.",
  "feedback.tooShort": "Дадайце некалькі слоў пра тое, што адбылося.",
  "feedback.limit": "Вы адправілі некалькі паведамленняў пра памылкі за апошнюю гадзіну. Паспрабуйце трохі пазней.",
  "feedback.note": "Адпраўляецца разам з экранам, на якім вы былі, і вашым браўзерам, ніколі — вашыя паведамленні.",
  "feedback.send": "Адправіць паведамленне",
  "feedback.sending": "Адпраўляем…",
  "feedback.thanksTitle": "Дзякуй, што паведамілі",
  "feedback.thanksText": "Ваша паведамленне атрымала каманда Parley. Мы чытаем кожнае.",
  "feedback.cat.messages": "Паведамленні",
  "feedback.cat.chats": "Спіс чатаў",
  "feedback.cat.calls": "Званкі",
  "feedback.cat.groups": "Групы",
  "feedback.cat.looks": "Выглядае няправільна",
  "feedback.cat.slow": "Павольна або завісла",
  "feedback.cat.other": "Нешта іншае",
  "nav.feedback": "Зваротная сувязь",
  "nav.themeCurrent": "Цяперашняя",
  "menu.archive": "Архіўныя чаты",
  "menu.allReadDone": "Усе чаты пазначаны як прачытаныя",
  "menu.allReadAlready": "Вы ўсё прачыталі",
  "nav.theme": "Тэма",
  "nav.themeLightShort": "Светлая",
  "nav.themeDarkShort": "Цёмная",
  "recordingVideo": "запісвае відэа",
  "recordingVideoNames_one": "{names} запісвае відэа",
  "recordingVideoNames_other": "{names} запісваюць відэа",
  "new.scanQr": "Адсканіраваць QR-код",
  "new.scanQrHint": "Напішыце чалавеку, адсканіраваўшы яго код",
  "contactLink.message": "Напісаць",
  "contactLink.opening": "Адкрываем…",
  "contactLink.notNow": "Не зараз",
  "contactLink.self": "Гэта ваш уласны QR-код. Людзі скануюць яго, каб напісаць вам.",
  "contactLink.signedOut": "Увайдзіце ў Parley, каб напісаць {name}.",
  "contactLink.invalidTitle": "Гэты QR-код больш не дзейнічае",
  "contactLink.invalidText": "Магчыма, яго скінулі. Папрасіце ў чалавека яго цяперашні код або спасылку.",
  "contactLink.openParley": "Адкрыць Parley",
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
