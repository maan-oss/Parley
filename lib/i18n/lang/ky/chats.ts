import type { Translation } from "../../types";
import type { en } from "../../ns/chats";

export const ky: Translation<typeof en> = {
  "new.chooseContacts": "Байланыштарды тандаңыз",
  "new.checkContacts_one": "{count} байланышты текшериңиз",
  "new.checkContacts_other": "{count} байланышты текшериңиз",
  "new.noNumbers": "Байланыштарыңыздын ешкайсынын номери жок.",
  "new.contactsDenied": "Parley'ге байланыштарыңызга кирүү уруксаты керек. Телефондун жөндөөлөрүнөн уруксат бериңиз.",
  "imported": "Импорттолгон чаттар",
  "new.fromContacts": "Телефондогу байланыштардан",
  "new.fromContactsHint": "Байланыштарыңыздагы номерлерди текшерүү",
  "new.importing": "Текшерилүүдө…",
  "new.importNote": "Parley бул номерлерди бир жолу текшерет жана эч кайсысын сактабайт.",
  "new.importNone": "Бул номерлердин бирөөсү да Parley'де жок.",
  title: "Чаттар",
  backToChats: "Чаттарга кайтуу",
  archived: "Архивделгендер",
  locked: "Кулпуланган чаттар",
  starred: "Жылдыздалган билдирүүлөр",
  newChat: "Жаңы чат",
  messageYourself: "Өзүңүзгө жазуу",
  messageYourselfHint: "Өзүңүз үчүн эскертмелер жана эстеткичтер",
  hideList: "Чаттарды жашыруу",
  showList: "Чаттарды көрсөтүү",
  lockAgain: "Чаттарды кайра кулпулоо",
  lockedHidden: "Кулпуланган чаттар кайра жашырылды",
  lockedNote: "PIN кодуңуз менен ачмайынча, алар Чаттардан жана издөөдөн жашырылат. Алардан келген билдирмелерде аты же текст көрсөтүлбөйт.",
  lockedNew: "Кулпуланган чаттар, жаңы билдирүүлөр",
  typing: "жазып жатат",
  typingNames_one: "{names} жазып жатат",
  typingNames_other: "{names} жазып жатышат",
  recording: "үн жаздырып жатат",
  recordingNames_one: "{names} үн жаздырып жатат",
  recordingNames_other: "{names} үн жаздырып жатышат",
  mentionYou: "@сиз",
  mentioned: "Сизди атап өттү",
  unread_one: "{count} окулбаган",
  unread_other: "{count} окулбаган",
  unreadMuted_one: "{count} окулбаган, үнсүз",
  unreadMuted_other: "{count} окулбаган, үнсүз",
  selected_one: "{count} тандалды",
  selected_other: "{count} тандалды",
  "filter.label": "Чаттарды чыпкалоо",
  "filter.all": "Баары",
  "filter.unread": "Окулбагандар",
  "filter.groups": "Топтор",
  "filter.personal": "Жеке",
  "folders.new": "Жаңы папка",
  "folders.edit": "Папканы түзөтүү",
  "folders.name": "Папканын аты",
  "folders.chats": "Бул папкадагы чаттар",
  "folders.hint": "Чаттар тизмеңиздеги бул папкада көрүнүүчү чаттарды тандаңыз.",
  "folders.delete": "Папканы өчүрүү",
  "folders.deleteTitle": "Бул папка өчүрүлсүнбү?",
  "folders.deleteBody": "Анын чаттары Чаттар тизмесинде калат. Папка гана алынып салынат.",
  "folders.deleteAction": "Өчүрүү",
  "folders.noChats": "Адегенде чат баштаңыз, андан кийин аны папкага кошуңуз.",
  "folders.limit": "Папкалардын чегине жеттиңиз. Жаңысын түзүү үчүн бирин өчүрүңүз.",
  "search.placeholder": "Издөө же жаңы чат баштоо",
  "search.locked": "Кулпуланган чаттарды издөө",
  "search.label": "Чаттарды издөө",
  "search.clear": "Издөөнү тазалоо",
  "menu.newGroup": "Жаңы топ",
  "menu.newBroadcast": "Жаңы таратуу тизмеси",
  "menu.refresh": "Жаңыртуу",
  "menu.markAllRead": "Баарын окулду деп белгилөө",
  "menu.settings": "Чат жөндөөлөрү",
  "menu.keyboard": "Клавиатуранын кыска жолдору",
  "shortcut.add": "Кыска жолду кошуу",
  "shortcut.remove": "Кыска жолду алып салуу",
  "shortcut.added": "Кыска жол кошулду",
  "shortcut.removed": "Кыска жол алынып салынды",
  "shortcut.list": "Кыска жолдор",
  "shortcut.open": "{name} ачуу",
  "row.pin": "Чатты бекитүү",
  "row.unpin": "Чатты бекитүүнү алып салуу",
  "row.markRead": "Окулду деп белгилөө",
  "row.markUnread": "Окулбаган деп белгилөө",
  "row.archive": "Чатты архивдөө",
  "row.unarchive": "Чатты архивден чыгаруу",
  "row.delete": "Чатты өчүрүү",
  "row.options": "{name} үчүн параметрлер",
  "swipe.pin": "Бекитүү",
  "swipe.unpin": "Бекитүүнү алып салуу",
  "swipe.archive": "Архивдөө",
  "swipe.restore": "Калыбына келтирүү",
  "empty.title": "Азырынча чаттар жок",
  "empty.text": "Чат баштоо үчүн Parley'де адамды аты, колдонуучу аты же телефон номери менен табыңыз.",
  "empty.action": "Адам табуу",
  "empty.noMatch": "«{query}» менен дал келген чаттар жок.",
  "empty.archived": "Архивделген чаттар жок.",
  "empty.locked": "Кулпуланган чаттар жок.",
  "empty.filter": "Бул чыпкада чаттар жок.",
  "desktop.title": "Компьютер үчүн Parley",
  "desktop.hint": "Баштоо үчүн чатты тандаңыз. Бардык чаттар жана билдирүүлөрдү издөө үчүн {keys} колдонуңуз.",
  "desktop.signedIn": "{name} катары кирилди",
  "keys.ctrl": "Ctrl",
  "keys.alt": "Alt",
  "keys.shift": "Shift",
  "keys.enter": "Enter",
  "keys.esc": "Esc",
  "keys.space": "Бош орун",
  "new.search": "Аты, колдонуучу аты же телефон",
  "new.broadcastHint": "Бир билдирүү, ар бир адамга өз алдынча жөнөтүлөт",
  "new.contacts": "Сиздин байланыштар",
  "new.opening": "Ачылууда…",
  "new.onParley": "Parley'де",
  "new.noMatch": "Parley'де ушундай адам жок. Жазылышын текшерип көрүңүз же колдонуучу атын сураңыз.",
  "new.emptyText": "Аты, колдонуучу аты же телефон номери менен издеңиз. Сүйлөшүү үчүн алардын Parley'де аккаунту болушу керек.",
  "group.search": "Адамдарды издөө",
  "group.selected": "Тандалган",
  "group.hint": "Адамдарды кошуу үчүн Parley'де издеңиз. Аккаунту бар адамдарды гана кошсо болот.",
  "group.choose": "Кеминде бир адамды тандаңыз",
  "group.name": "Топтун аты",
  "group.description": "Сүрөттөмө (милдеттүү эмес)",
  "group.inCommunity": "Бул топ {name} коомчулугунун ичинде болот.",
  "group.members_one": "Мүчөлөр · {count}",
  "group.members_other": "Мүчөлөр · {count}",
  "group.creating": "Түзүлүүдө…",
  "group.create": "Топ түзүү",
  "group.created": "«{name}» тобу түзүлдү",
  "starredEmpty.title": "Жылдыздалган билдирүүлөр жок",
  "starredEmpty.text": "Билдирүүнү басып туруп, Жылдыздоону тандаңыз. Ал ушул жерде пайда болот.",
  starredUnstar: "Билдирүүнүн жылдызын алып салуу",
  "nav.label": "Негизги",
  "nav.chats": "Чаттар",
  "nav.people": "Адамдар",
  "nav.updates": "Жаңылыктар",
  "nav.groups": "Топтор",
  "nav.calls": "Чалуулар",
  "nav.settings": "Жөндөөлөр",
  "nav.updatesNew": "{label}, жаңы жаңылыктар",
  "nav.badgeMax": "{count}+",
  "nav.profile": "Сиздин профиль",
  "nav.search": "Издөө (Ctrl K)",
  "nav.themeLight": "Тема: жарык",
  "nav.themeDark": "Тема: караңгы",
  "nav.newChat": "Жаңы чат баштоо",
  "connection.connecting": "Туташууда…",
  "connection.waiting": "Тармак күтүлүүдө",
  "connection.back": "Туташты",
  "nav.unread_one": "{label}, {count} окулбаган билдирүү",
  "nav.unread_other": "{label}, {count} окулбаган билдирүү",
  "palette.placeholder": "Чаттарды жана билдирүүлөрдү издөө",
  "palette.noMessages": "Азырынча билдирүү жок",
  "palette.fromYou": "Сиз: {text}",
  "palette.contact": "Байланыш",
  "palette.group": "Топ",
  "palette.messageIn": "{chat} · {sender}",
  "palette.noMatch": "«{query}» менен эч нерсе дал келген жок.",
  "palette.move": "жылдыруу",
  "palette.open": "ачуу",
  "palette.toggle": "которуу",
  "alert.locked": "Кулпуланган чатта жаңы билдирүү",
  "alert.newMessage": "Жаңы билдирүү",
  "alert.mentioned": "{name} сизди {chat} чатында атап өттү",
  "alert.fromSender": "{name}: {text}",
  refreshed: "Жаңыртылды",
  "search.archived": "Архивделген чаттарды издөө",
  "search.messages": "Билдирүүлөр",
  "swipe.mute": "Үнүн өчүрүү",
  "swipe.unmute": "Үнүн кайтаруу",
  "swipe.read": "Окулду",
  "swipe.unread": "Окулбаган",
  archivedKeep: "Жаңы билдирүүлөр келсе да, бул чаттар архивде калат.",
  archivedReturn: "Жаңы билдирүү келгенде чат Чаттарга кайтып келет.",
  "palette.recent": "Акыркы чаттар",
  resizeList: "Чаттар тизмесинин өлчөмүн өзгөртүү",
  "empty.showAll": "Бардык чаттарды көрсөтүү",
  "feedback.title": "Ката жөнүндө кабарлоо",
  "feedback.intro": "Эмне туура иштебей калганын айтыңыз",
  "feedback.category": "Эмне жөнүндө?",
  "feedback.optional": "Милдеттүү эмес",
  "feedback.label": "Эмне болду?",
  "feedback.placeholder": "Мисалы: чатты архивдегенден кийин тизме жылбай калды.",
  "feedback.tooShort": "Эмне болгонун бир нече сөз менен жазыңыз.",
  "feedback.limit": "Акыркы бир сааттын ичинде бир нече кабар жөнөттүңүз. Бир аздан кийин кайра аракет кылыңыз.",
  "feedback.note": "Сиз турган экран жана браузериңиз менен жөнөтүлөт, билдирүүлөрүңүз эч качан жөнөтүлбөйт.",
  "feedback.send": "Кабарды жөнөтүү",
  "feedback.sending": "Жөнөтүлүүдө…",
  "feedback.thanksTitle": "Кабарлаганыңыз үчүн рахмат",
  "feedback.thanksText": "Кабарыңыз Parley командасына жетти. Ар бирин окуйбуз.",
  "feedback.cat.messages": "Билдирүүлөр",
  "feedback.cat.chats": "Чаттар тизмеси",
  "feedback.cat.calls": "Чалуулар",
  "feedback.cat.groups": "Топтор",
  "feedback.cat.looks": "Туура эмес көрүнөт",
  "feedback.cat.slow": "Жай же токтоп калат",
  "feedback.cat.other": "Башка нерсе",
  "nav.feedback": "Пикир",
  "nav.themeCurrent": "Учурдагы",
  "menu.archive": "Архивделген чаттар",
  "menu.allReadDone": "Бардык чаттар окулду деп белгиленди",
  "menu.allReadAlready": "Бардык нерсе окулган",
  "nav.theme": "Тема",
  "nav.themeLightShort": "Жарык",
  "nav.themeDarkShort": "Караңгы",
  "recordingVideo": "видео жаздырып жатат",
  "recordingVideoNames_one": "{names} видео жаздырып жатат",
  "recordingVideoNames_other": "{names} видео жаздырып жатышат",
  "new.scanQr": "QR кодду сканерлөө",
  "new.scanQrHint": "Бирөөнүн кодун сканерлеп, ага жазыңыз",
  "contactLink.message": "Билдирүү жазуу",
  "contactLink.opening": "Ачылууда…",
  "contactLink.notNow": "Азыр эмес",
  "contactLink.self": "Бул — өзүңүздүн QR кодуңуз. Адамдар сизге жазуу үчүн аны сканерлешет.",
  "contactLink.signedOut": "{name} адамга жазуу үчүн Parley'ге кириңиз.",
  "contactLink.invalidTitle": "Бул QR код мындан ары жарактуу эмес",
  "contactLink.invalidText": "Ал кайра орнотулган болушу мүмкүн. Адамдан анын учурдагы кодун же шилтемесин сураңыз.",
  "contactLink.openParley": "Parley'ди ачуу",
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
