import type { Translation } from "../../types";
import type { en } from "../../ns/thread";

export const bg: Translation<typeof en> = {
  "scam.title": "Внимавайте с този чат",
  "scam.body": "{name} не е във вашите контакти, а някои от съобщенията изглеждат като измама. Не споделяйте кодове или ПИН, и не изпращайте пари.",
  "scam.block": "Блокирай",
  "scam.report": "Докладвай",
  "scam.trust": "Довери се на този чат",
  gone: "Този чат вече не съществува",
  "goneText": "Може да е бил изтрит или връзката да е грешна. Другите ви чатове са в списъка.",
  label: "Чат с {name}",
  blocked: "Блокиран",
  tapForInfo: "Докоснете за информация",
  channelSubtitle_one: "{count} участник · Обяви",
  channelSubtitle_other: "{count} участника · Обяви",
  noLongerIn: "Вече не сте в тази група",
  justYou: "Само вие",
  typingNames_one: "{names} пише",
  typingNames_other: "{names} пишат",
  typingNamed: "{name} пише",
  typingSomeone: "Някой пише",
  recordingNames_one: "{names} записва аудио",
  recordingNames_other: "{names} записват аудио",
  moreOptions: "Още опции",
  youBlocked: "Блокирахте {name}.",
  unblock: "Отблокирай",
  adminsOnlyChannel: "Само администраторите могат да публикуват в този канал.",
  adminsOnlySend: "Само администраторите могат да изпращат съобщения",
  clearBody: "Съобщенията се премахват от вашето копие на този чат. Чатът остава във вашия списък.",
  edited: "Редактирано",
  forwarded: "Препратено",
  someone: "Някой",
  statusQuote: "{name} · Статус",
  unreadDivider_one: "{count} непрочетено съобщение",
  unreadDivider_other: "{count} непрочетени съобщения",
  deleteMany_one: "Да се изтрие ли {count} съобщение?",
  deleteMany_other: "Да се изтрият ли {count} съобщения?",
  "call.video": "Видео обаждане",
  "call.voice": "Гласово обаждане",
  "search.inChat": "Търсене в чата",
  "search.placeholder": "Търсете в този чат",
  "search.found_one": "Намерено: {count}",
  "search.found_other": "Намерени: {count}",
  "search.close": "Затвори търсенето",
  "search.none": "Няма съвпадащи съобщения.",
  "select.cancel": "Отмени избора",
  "pinned.go": "Към закаченото съобщение",
  "pinned.one": "Закачено съобщение",
  "pinned.many_one": "Закачено · {count} съобщение",
  "pinned.many_other": "Закачено · {count} съобщения",
  "pinSheet.title": "Закачи съобщение",
  "pinSheet.day": "За 24 часа",
  "pinSheet.week": "За 7 дни",
  "pinSheet.month": "За 30 дни",
  "pinSheet.note": "Съобщението остава най-горе в чата за избрания период.",
  "pinSheet.full": "Този чат вече има {count} закачени съобщения. Първо откачете едно.",
  "scheduled.edit": "Редактирайте насроченото обаждане",
  "scheduled.today": "Обаждане днес в {time}",
  "scheduled.tomorrow": "Обаждане утре в {time}",
  "scheduled.on": "Обаждане на {day} в {time}",
  "scheduled.video": "видео",
  "scheduled.voice": "глас",
  "intro.channel": "В този канал публикуват само администраторите.",
  "intro.self": "Само вие можете да четете това, което пишете тук.",
  "intro.disappearing": "Изчезват след {length}",
  "export.deleted": "(изтрито)",
  "forward.title": "Препрати на",
  "text.more": "Show more", // en
  "text.less": "Show less", // en
  "forward.done_one": "Препратено",
  "forward.done_other": "Препратени са {count} съобщения",
  "forward.partial_one": "Препратени: {count}. Съобщенията за еднократно гледане и живите локации не могат да се препращат.",
  "forward.partial_other": "Препратени: {count}. Съобщенията за еднократно гледане и живите локации не могат да се препращат.",
  "forward.none": "Съобщенията за еднократно гледане и живите локации не могат да се препращат.",
  "react.bar": "Реагирай на съобщението",
  "react.with": "Реагирай с {emoji}",
  "react.open": "Реагирай",
  "msg.reply": "Отговори",
  "msg.forward": "Препрати",
  "msg.saveToFiles": "Запази във файловете ми",
  "msg.star": "Маркирай със звезда",
  "msg.unstar": "Махни звездата",
  "msg.pin": "Закачи",
  "msg.unpin": "Откачи",
  "msg.select": "Избери",
  "msg.edit": "Редактирай",
  "msg.info": "Информация за съобщението",
  "msg.deleteForMe": "Изтрий за мен",
  "msg.deleteForEveryone": "Изтрий за всички",
  "msg.options": "Опции за съобщението",
  "preview.deleted": "Това съобщение е изтрито",
  "preview.photo": "Снимка",
  "preview.photos_one": "{count} снимка",
  "preview.photos_other": "{count} снимки",
  "preview.video": "Видео",
  "preview.document": "Документ",
  "preview.voice": "Гласово съобщение",
  "preview.voiceLength": "Гласово съобщение · {seconds} сек.",
  "preview.contact": "Контакт",
  "preview.contactNamed": "Контакт · {name}",
  "preview.poll": "Анкета",
  "preview.event": "Събитие",
  "preview.eventNamed": "Събитие · {title}",
  "preview.pollNamed": "Анкета · {question}",
  "preview.location": "Местоположение",
  "preview.live": "Жива локация",
  "preview.liveEnded": "Живата локация приключи",
  "preview.sticker": "Стикер",
  "preview.message": "Съобщение",
  "waiting": "Чакаме това съобщение. Може да отнеме известно време.",
  "askAgain": "Поискай отново",
  "askedAgain": "Поискано отново. Ще пристигне, когато устройството на изпращача е онлайн.",
  "askAgainFailed": "Това съобщение не може да се поиска отново оттук.",
  "event.new": "Ново събитие",
  "event.send": "Изпрати събитието",
  "event.title": "Име на събитието",
  "event.place": "Място (по желание)",
  "event.going": "Ще дойда",
  "event.maybe": "Може би",
  "event.cantGo": "Не мога",
  "event.goingNames": "Ще дойдат: {names}",
  "doc.pages_one": "{count} страница",
  "doc.pages_other": "{count} страници",
  "doc.download": "Изтегли",
  "contact.unavailable": "Контактът не е достъпен",
  "contact.message": "Съобщение",
  "poll.single": "Изберете един",
  "poll.multi": "Изберете един или повече",
  "poll.votes_one": "{count} глас",
  "poll.votes_other": "{count} гласа",
  "poll.new": "Нова анкета",
  "poll.send": "Изпрати анкетата",
  "schedule.menu": "Насрочи съобщение",
  "schedule.title": "Насрочи съобщение",
  "schedule.quickHour": "След един час",
  "schedule.quickEvening": "Тази вечер",
  "schedule.quickMorning": "Утре сутринта",
  "schedule.date": "Дата",
  "schedule.time": "Час",
  "schedule.note": "Parley го изпраща в избрания час, дори ако сте затворили приложението.",
  "schedule.typeFirst": "Първо напишете съобщението, после го насрочете.",
  "schedule.booked": "Ще се изпрати {when}.",
  "schedule.barTitle": "Насрочено",
  "schedule.sendsAt": "Изпраща се {when}",
  "schedule.hidden": "Насрочено съобщение",
  "schedule.sendNow": "Изпрати сега",
  "schedule.cancel": "Отмени",
  "poll.question": "Задайте въпрос",
  "poll.option": "Опция {n}",
  "poll.removeOption": "Премахни опцията",
  "poll.addOption": "Добави опция",
  "poll.multiple": "Позволи няколко отговора",
  "voice.play": "Пусни гласовото съобщение",
  "voice.pause": "Паузирай гласовото съобщение",
  "voice.yours": "Вашето гласово съобщение",
  "voice.transcript": "Транскрипция",
  "voice.theirs": "Гласово съобщение",
  "voice.record": "Запиши гласово съобщение",
  "voice.recording": "Записване…",
  "voice.cancel": "Отмени записа",
  "voice.send": "Изпрати гласовото съобщение",
  "send.notSent": "Не е изпратено",
  "send.retry": "Опитай отново",
  "send.cancel": "Отмени качването",
  "send.progress": "Изпращане, {percent}",
  "voice.holdHint": "Задръжте, за да записвате, и пуснете, за да изпратите",
  "voice.slideCancel": "Плъзнете, за да отмените",
  "voice.lockHint": "Плъзнете нагоре, за да заключите",
  "voice.stop": "Спри и слушай",
  "voice.delete": "Изтрий записа",
  "voice.playRecording": "Пусни записа",
  "voice.pauseRecording": "Паузирай записа",
  "voice.locked": "Записване. Изпратете го, когато приключите.",
  "voice.cancelled": "Записът е изтрит",
  "voice.level": "Сила на звука",
  "mention.message": "Съобщение до {name}",
  "mention.everyone": "Всички в групата",
  "mention.list": "Споменете някого",
  "composer.placeholder": "Съобщение",
  "composer.editPlaceholder": "Редактирайте съобщението",
  "composer.editing": "Редактиране на съобщение",
  "composer.emoji": "Емоджи и стикери",
  "composer.attach": "Прикачи",
  "composer.closeAttach": "Затвори прикачените",
  "composer.send": "Изпрати",
  "composer.saveEdit": "Запази промяната",
  "composer.exited": "Вече не можете да изпращате съобщения в тази група.",
  "location.current": "Моето текущо местоположение",
  "location.openMaps": "Отвори в Карти",
  "location.liveUntil": "Жива до {time}",
  "location.updated": "Обновено {time}",
  "location.lastUpdated": "Последно обновено {time}",
  "location.stop": "Спри споделянето",
  "location.share": "Сподели местоположение",
  "location.blockedTitle": "Достъпът до местоположението е блокиран",
  "location.unavailableTitle": "Местоположението ви не е налично",
  "location.blockedBody": "Този браузър не позволява на Parley да определи къде се намирате. Разрешете достъп до местоположението за този сайт в настройките на браузъра и опитайте отново.",
  "location.unavailableBody": "Устройството не можа да определи къде се намирате. Проверете дали местоположението е включено и опитайте отново.",
  "location.finding": "Определяне на местоположението…",
  "location.sendCurrent": "Изпрати текущото местоположение",
  "location.accuracy": "Точност до {distance}",
  "location.waiting": "Изчакване на позицията ви",
  "location.shareLive": "Сподели жива локация",
  "location.liveHint": "Обновява се тук на около 15 секунди, докато Parley е отворен на това устройство.",
  "location.liveFor": "Споделяне на жива локация за",
  "emoji.smileys": "Усмивки",
  "emoji.gestures": "Жестове",
  "emoji.hearts": "Сърца",
  "emoji.food": "Храна",
  "emoji.nature": "Природа",
  "emoji.travel": "Пътуване",
  "emoji.gifs": "GIF",
  "emoji.stickers": "Стикери",
  "emoji.insert": "Добави {emoji}",
  "emoji.tab": "Емоджи",
  "emoji.search": "Търсене на емоджи",
  "emoji.recent": "Използвани наскоро",
  "emoji.activities": "Дейности",
  "emoji.objects": "Предмети",
  "emoji.noResults": "Няма емоджи за „{query}“",
  "emoji.searchNote": "Търси по английските имена",
  "emoji.skinTone": "Цвят на кожата",
  "emoji.tone0": "По подразбиране",
  "emoji.tone1": "Светъл",
  "emoji.tone2": "Средно светъл",
  "emoji.tone3": "Среден",
  "emoji.tone4": "Средно тъмен",
  "emoji.tone5": "Тъмен",
  "composer.keyboard": "Покажи клавиатурата",
  "gif.search": "Търсене на GIF",
  "gif.none": "Не са намерени GIF-ове.",
  "gif.send": "Изпрати този GIF",
  "gif.powered": "Осигурено от GIPHY",
  "contactSheet.title": "Сподели контакт",
  "contactSheet.search": "Търсете по име, потребителско име или номер",
  "contactSheet.contacts": "Контакти",
  "contactSheet.noMatch": "Още никой не съвпада с това.",
  "contactSheet.empty": "Вашите контакти се появяват тук, след като сте писали или сте се обаждали на някого.",
  "wallpaper.title": "Тема на чата",
  "wallpaper.applied": "Приложена е {name}",
  "wallpaper.chatOnly": "Темите на чата важат само за този чат.",
  "wallpaper.defaultHint": "Използва се за чатовете без собствена тема.",
  "wallpaper.default": "По подразбиране",
  "wallpaper.paper": "Хартия",
  "wallpaper.dusk": "Здрач",
  "wallpaper.ocean": "Океан",
  "wallpaper.ember": "Жар",
  "wallpaper.moss": "Мъх",
  "background.label": "Фон {name}",
  "disappearing.title": "Изчезващи съобщения",
  "disappearing.off": "Изключено",
  "disappearing.offHint": "Съобщенията остават, докато не ги изтриете",
  "disappearing.dayHint": "Съобщенията изчезват след един ден",
  "disappearing.weekHint": "Съобщенията изчезват след една седмица",
  "disappearing.monthsHint": "Съобщенията изчезват след три месеца",
  "disappearing.note": "Новите съобщения следват тази настройка. Съществуващите съобщения не се засягат.",
  "disappearing.offToast": "Изчезващите съобщения са изключени",
  "disappearing.onToast": "Съобщенията изчезват след {length}",
  "info.sent": "Изпратено",
  "info.sending": "Изпраща се",
  "info.delivered": "Доставено",
  "info.notDelivered": "Още не е доставено",
  "info.read": "Прочетено",
  "info.notRead": "Още не е прочетено",
  "info.sentToGroup_one": "Изпратено до {count} друг човек в тази група.",
  "info.sentToGroup_other": "Изпратено до {count} други хора в тази група.",
  "info.sentToChannel_one": "Изпратено до {count} друг човек в този канал.",
  "info.sentToChannel_other": "Изпратено до {count} други хора в този канал.",
  "preview.deletedYou": "Вие изтрихте това съобщение",
  deleteOne: "Да се изтрие ли съобщението?",
  scrollDown: "Към най-новото съобщение",
  "messages": "Съобщения",
  newBelow_one: "{count} ново съобщение",
  newBelow_other: "{count} нови съобщения",
  "react.more": "Още реакции",
  "react.title": "Реакции",
  "react.all": "Всички {count}",
  "react.tapToRemove": "Докоснете, за да премахнете",
  "react.summary_one": "{count} реакция. Покажи кой реагира",
  "react.summary_other": "{count} реакции. Покажи кой реагира",
  "voice.speed": "Скорост на възпроизвеждане {speed}",
  "voice.position": "Позиция в гласовото съобщение",
  "doc.open": "Отвори {name}",
  "poll.viewVotes": "Виж гласовете",
  "poll.noVotes": "Няма гласове",
  "reply.label": "В отговор на {name}: {text}",
  "reply.labelYou": "В отговор на вашето съобщение: {text}",
  "contact.saveName": "Запази {name} в контактите",
  "pinned.of": "Закачено съобщение {index} от {total}",
  "pinned.all": "Закачени съобщения",
  "pinned.until": "Закачено до {when}",
  "tray.remove": "Премахни тази снимка",
  "tray.photo": "Снимка {index} от {total}",
  "tray.previous": "Предишна снимка",
  "tray.next": "Следваща снимка",
  "tray.show": "Покажи снимка {index} от {total}",
  "tray.add": "Добави снимки",
  "tray.caption": "Добави описание",
  "contactSheet.unpick": "Премахни {name}",
  "contactSheet.send_one": "Изпрати контакт",
  "contactSheet.send_other": "Изпрати {count} контакта",
  "contactSheet.pick": "Изберете с кого да споделите",
  "schedule.actionAt": "Насрочи за {when}",
  "schedule.prevMonth": "Предишен месец",
  "schedule.nextMonth": "Следващ месец",
  "schedule.hour": "Час",
  "schedule.minute": "Минута",
  "schedule.period": "AM или PM",
  "info.noTime": "Часът не е записан",
  "msg.privately": "Пиши лично",
  "recordingVideoNames_one": "{names} записва видео",
  "recordingVideoNames_other": "{names} записват видео",
  "preview.videoNote": "Видеосъобщение",
  "videoNote.record": "Запиши видеосъобщение",
  "videoNote.holdHint": "Задръжте, за да записвате видео, и пуснете, за да изпратите",
  "videoNote.switchToVideo": "Превключи на видеосъобщение",
  "videoNote.switchToVoice": "Превключи на гласово съобщение",
  "videoNote.send": "Изпрати видеосъобщението",
  "videoNote.flip": "Смени камерата",
  "videoNote.camera": "Преглед от камерата",
  "videoNote.time": "Записано време",
  "videoNote.locked": "Записване на видеосъобщение. Изпратете го, когато приключите.",
  "videoNote.hold": "Записване на видеосъобщение. Пуснете, за да изпратите.",
  "videoNote.limitSent": "Видеосъобщенията могат да са до 1 минута, затова вашето беше изпратено.",
  "videoNote.play": "Пусни видеосъобщението",
  "videoNote.pause": "Паузирай видеосъобщението",
  "videoNote.length": "Видеосъобщение · {length}",
  "videoNote.load": "Зареди видеосъобщението",
  "videoNote.muted": "Възпроизвежда се без звук",
  "videoNote.yours": "Вашето видеосъобщение",
  "videoNote.theirs": "Видеосъобщение",
  "intro.encrypted": "Съобщенията и обажданията са шифровани от край до край. Само хората в този чат могат да ги четат, слушат или споделят.",
  "intro.learnMore": "Научете повече",
  "intro.encryptedGroup": "Съобщенията и обажданията са шифровани от край до край. Само хората в тази група могат да ги четат, слушат или споделят.",
  "intro.sealed": "Messages and calls are end-to-end encrypted.", // en
  "intro.sealedGroup": "Messages and calls in this group are end-to-end encrypted.", // en
  "event.past": "Изберете час, който още не е минал.",
  "wallpaper.doodles": "Драсканици",
  "wallpaper.sage": "Салвия",
  "wallpaper.mint": "Мента",
  "wallpaper.sky": "Небе",
  "wallpaper.iris": "Ирис",
  "wallpaper.lavender": "Лавандула",
  "wallpaper.blush": "Пудра",
  "wallpaper.peach": "Праскова",
  "wallpaper.butter": "Маслено жълто",
  "sticker.search": "Търсене на стикери",
  "sticker.searchNote": "Търси по имената на стикерите",
  "sticker.noResults": "Няма стикери за „{query}“",
  "sticker.sections": "Пакети стикери",
  "sticker.recent": "Скорошни",
  "sticker.favourites": "Любими",
  "sticker.yours": "Вашите стикери",
  "sticker.create": "Създай",
  "sticker.createLabel": "Направи стикер от снимка",
  "sticker.sendNamed": "Изпрати стикер: {name}",
  "sticker.addFavourite": "Добави към любими",
  "sticker.removeFavourite": "Премахни от любими",
  "sticker.favourited": "Добавен към любимите стикери",
  "sticker.unfavourited": "Премахнат от любимите стикери",
  "sticker.favouriteFailed": "Този стикер не можа да бъде запазен на това устройство.",
  "sticker.delete": "Изтрий стикера",
  "sticker.deleted": "Стикерът е изтрит",
  "sticker.credit": "Анимирани стикери от Noto Emoji на Google, лиценз CC BY 4.0",
  "stickerMaker.title": "Нов стикер",
  "stickerMaker.preview": "Как ще изглежда стикерът ви",
  "stickerMaker.hint": "Влачете снимката, за да я поставите. Разтворете или съберете пръсти или използвайте плъзгача, за да мащабирате.",
  "stickerMaker.zoom": "Мащаб",
  "stickerMaker.zoomIn": "Приближи",
  "stickerMaker.zoomOut": "Отдалечи",
  "stickerMaker.shape": "Форма на стикера",
  "stickerMaker.rounded": "Заоблен",
  "stickerMaker.cutOut": "Изрежи човека",
  "stickerMaker.cutting": "Търсене на човека…",
  "stickerMaker.noPerson": "На тази снимка няма кого да изрежете, затова стикерът остава заоблен.",
  "stickerMaker.cutFailed": "Изрязването не е налично на това устройство, затова стикерът остава заоблен.",
  "stickerMaker.outline": "Бял контур",
  "stickerMaker.send": "Изпрати стикера",
  "sticker.sendPicture": "Изпрати този стикер",
  "forwardedMany": "Forwarded many times", // en
  "forward.search": "Search chats", // en
  "forward.picked": "Chosen chats", // en
  "forward.chats": "Chats", // en
  "forward.unpick": "Remove {name}", // en
  "forward.send": "Send", // en
  "forward.count": "{n} of {max}", // en
  "forward.pickOne": "Pick one chat", // en
  "forward.pickUpTo": "Pick up to {count} chats", // en
  "forward.forwardedNote": "This was forwarded before, so it can go to one group at a time.", // en
  "forward.manyNote": "Forwarded many times. To slow down rumours, it can go to one chat at a time.", // en
  "forward.limitChats": "You can forward to up to {count} chats at a time", // en
  "forward.limitGroups": "A forwarded message can go to one group at a time", // en
  "forward.noMatch": "No chats match “{query}”", // en
  "forward.noChats": "No chats to forward to yet", // en
  "forward.doneChats_one": "Forwarded to {count} chat", // en
  "forward.doneChats_other": "Forwarded to {count} chats", // en
  "searchWeb.action": "Search the web", // en
  "searchWeb.title": "Search the web?", // en
  "searchWeb.body": "The words of this message go to Google in a new tab, outside Parley, so you can check whether they’re true. Nothing else from the chat goes with them.", // en
  "searchWeb.go": "Search", // en
  "preview.payment": "Payment", // en
  "preview.paymentRequest": "Payment request", // en
  "pay.preview.request": "{amount} request", // en
  "pay.preview.send": "{amount} payment", // en
  "pay.preview.withNote": "{line} · {note}", // en
  "pay.attach": "Payment", // en
  "pay.copyId": "Copy UPI ID", // en
  "pay.note.unverified": "Parley doesn’t move money and can’t see payments. “Paid” and “Received” are what people tap here, so check your UPI app or bank before you count on them.", // en
  "pay.note.appRefuses": "If your UPI app won’t open this payment, pay {id} from the app yourself, or scan the QR code.", // en
  "pay.chooser": "Pay with", // en
  "pay.payShare": "Pay {amount}", // en
  "pay.payWithUpi": "Pay with UPI", // en
  "pay.iPaid": "I’ve paid", // en
  "pay.shareId": "Share my UPI ID", // en
  "pay.shared": "Your UPI ID is on the card", // en
  "pay.received": "Received", // en
  "pay.notReceived": "Not received", // en
  "pay.label.send": "Payment", // en
  "pay.label.split_one": "Split bill · {count} person", // en
  "pay.label.split_other": "Split bill · {count} people", // en
  "pay.label.request": "Payment request", // en
  "pay.stranger.title": "{name} isn’t in your contacts.", // en
  "pay.stranger.body": "Only pay people you know.", // en
  "pay.stranger.bodySend": "You never need a PIN or a code to receive money.", // en
  "pay.details": "Details", // en
  "pay.detailsTitle": "Payment details", // en
  "pay.qr.title": "Pay with UPI", // en
  "pay.qr.noApp": "No UPI app opened on this phone. Scan this code from a phone that has one.", // en
  "pay.qr.to": "to {name}", // en
  "pay.qr.toFor": "to {name} · {note}", // en
  "pay.qr.label": "UPI QR code to pay {amount} to {name}", // en
  "pay.qr.scan": "Scan with any UPI app", // en
  "pay.qr.scanShare": "Scan to pay {amount} from another phone", // en
  "pay.upiId": "UPI ID", // en
  "pay.strangerSheet.title": "Pay someone you don’t know?", // en
  "pay.strangerSheet.body": "{name} isn’t in your contacts. Scammers send payment requests that look real: only pay if you know who this is and what it’s for.", // en
  "pay.strangerSheet.tip1": "Your UPI app shows whose account you’re paying. Check the name before you enter your PIN.", // en
  "pay.strangerSheet.tip2": "You never enter your UPI PIN to receive money.", // en
  "pay.strangerSheet.payAnyway": "Pay anyway", // en
  "pay.cancel.title": "Cancel this request?", // en
  "pay.cancel.body": "The card will say it was cancelled, and nobody can pay it from Parley any more.", // en
  "pay.cancel.action": "Cancel request", // en
  "pay.cancel.sendTitle": "Cancel this payment?", // en
  "pay.cancel.sendBody": "The card will say it was cancelled. If you’ve already paid in your UPI app, this doesn’t undo it.", // en
  "pay.cancel.sendAction": "Cancel payment", // en
  "pay.status.due": "Not paid yet", // en
  "pay.status.dueYou": "Not paid yet", // en
  "pay.status.waiting": "Waiting for {name} to pay", // en
  "pay.status.paid": "Paid · waiting for {name} to confirm", // en
  "pay.status.paidYou": "Paid · waiting for you to confirm", // en
  "pay.status.received": "Received · confirmed by {name}", // en
  "pay.status.receivedYou": "Received · you confirmed it", // en
  "pay.status.missing": "{name} says it hasn’t arrived", // en
  "pay.status.missingYou": "You said it hasn’t arrived", // en
  "pay.status.declined": "{name} declined", // en
  "pay.status.declinedYou": "You declined", // en
  "pay.status.askedId": "{name} wants to pay you. Share your UPI ID to get it.", // en
  "pay.status.waitingId": "Waiting for {name}’s UPI ID", // en
  "pay.status.cancelled": "{name} cancelled this request", // en
  "pay.status.cancelledYou": "You cancelled this request", // en
  "pay.status.cancelledSend": "{name} cancelled this payment", // en
  "pay.status.cancelledSendYou": "You cancelled this payment", // en
  "pay.status.cancelledSplit": "Cancelled", // en
  "pay.tally": "{received} of {total} received", // en
  "pay.confirmShort": "Confirm", // en
  "pay.chip.due": "Not paid", // en
  "pay.chip.paid": "Paid", // en
  "pay.chip.received": "Received", // en
  "pay.chip.missing": "Not received", // en
  "pay.chip.declined": "Declined", // en
  "pay.paid.title": "Mark as paid", // en
  "pay.paid.body": "Let {name} know you’ve paid {amount}. They’ll be asked to confirm it arrived.", // en
  "pay.paid.utr": "UPI transaction ID (optional)", // en
  "pay.paid.utrHint": "The 12-digit UTR or transaction ID your UPI app shows after paying.", // en
  "pay.paid.notYet": "Not yet", // en
  "pay.confirm.title": "Payment from {name}", // en
  "pay.confirm.said": "{name} says they’ve paid you {amount}. Did it reach your account?", // en
  "pay.confirm.notSaid": "{name} hasn’t said they’ve paid {amount} yet. Mark it received if it reached you another way.", // en
  "pay.confirm.check": "Check your UPI app or bank first: Parley can’t see payments.", // en
  "pay.utr": "Transaction ID", // en
  "pay.utrShort": "UTR {utr}", // en
  "pay.detail.paid": "Paid · {time}", // en
  "pay.detail.received": "Received · {time}", // en
  "pay.detail.missing": "Not received · {time}", // en
  "pay.payTo": "Pay to", // en
  "pay.noIdYet": "No UPI ID shared yet", // en
  "pay.from": "From", // en
  "pay.who": "Who pays", // en
  "pay.markReceived": "Mark received", // en
  "pay.unpaid": "I haven’t paid yet", // en
  "pay.decline": "Decline request", // en
  "pay.declineSend": "Decline payment", // en
  "pay.sheetTitle": "Payment", // en
  "pay.form.request": "Request money", // en
  "pay.form.send": "Send money", // en
  "pay.form.payWho": "Pay who?", // en
  "pay.form.total": "Total", // en
  "pay.form.amount": "Amount", // en
  "pay.form.limit": "Up to {max} per payment", // en
  "pay.form.each_one": "{each} from 1 person", // en
  "pay.form.each_other": "{each} each from {count} people", // en
  "pay.form.eachWithYou_one": "{each} each, split {count} way with you", // en
  "pay.form.eachWithYou_other": "{each} each, split {count} ways with you", // en
  "pay.form.notePlaceholder": "What’s it for? (optional)", // en
  "pay.form.note": "Note", // en
  "pay.form.splitWith": "Split with", // en
  "pay.form.all": "All", // en
  "pay.form.none": "None", // en
  "pay.form.equally": "Equally", // en
  "pay.form.custom": "Custom amounts", // en
  "pay.form.withMe": "Count my share", // en
  "pay.form.withMeSub": "You paid the bill and keep your own part", // en
  "pay.form.shareOf": "{name}’s share", // en
  "pay.form.paidTo": "Paid to your UPI ID", // en
  "pay.form.change": "Change", // en
  "pay.form.savedForNext": "Saved in Settings → Payments for next time. People see it only on cards you send them.", // en
  "pay.form.idFromCard": "From a payment card {name} sent", // en
  "pay.form.noIdKnown": "{name} hasn’t shared a UPI ID with you yet. Parley will ask for it on the card, and you can pay once they share it.", // en
  "pay.form.footnote": "You pay and get paid in your own UPI app. Parley never sees your bank details or your PIN.", // en
  "pay.form.pickSomeone": "Pick at least one person.", // en
  "pay.form.pickPayee": "Pick who you’re paying.", // en
  "pay.form.enterAmount": "Enter an amount.", // en
  "pay.form.range": "Enter an amount between {min} and {max}.", // en
  "pay.form.shareRange": "Each person’s share must be between {min} and {max}.", // en
  "pay.form.requestAmount": "Request {amount}", // en
  "pay.form.requestAction": "Request money", // en
  "pay.form.payAmount": "Pay {amount}", // en
  "pay.form.payAction": "Pay", // en
  "pay.form.askId": "Ask {name} for their UPI ID", // en
  "pay.noAppToast": "No UPI app on this phone. The card’s Details has its QR code, to scan from another phone.", // en
  "statusAnswer": "{name} · Question", // en
  "statusMention.label": "Status mention", // en
  "statusMention.theirs": "{name} mentioned you in their status", // en
  "statusMention.mine": "You mentioned them in your status", // en
  "statusMention.view": "View", // en
  "statusMention.gone": "This status update has ended.", // en
  "preview.statusMention": "Status mention", // en
  "search.byDate": "Search by date", // en
  "search.byDateTitle": "Go to date", // en
  "search.byDateEmpty": "No messages here yet.", // en
  "search.byDateNote": "Pick a day with messages, back to {from}, to go to its first message.", // en
  "search.filters": "Search filters", // en
  "event.remind.title": "Remind me", // en
  "event.remind.atTime": "At the time", // en
  "event.remind.min15": "15 minutes before", // en
  "event.remind.hour1": "1 hour before", // en
  "event.remind.day1": "1 day before", // en
  "event.remind.none": "Don’t remind me", // en
  "event.remind.on": "Reminder · {when}", // en
  "event.remind.off": "Remind me", // en
  "event.remind.done": "You’ll be reminded {when}", // en
  "event.remind.alertTitle": "Event reminder", // en
  "event.remind.startsNow": "Starting now · {time}", // en
  "event.remind.startsAt": "Starts at {time}", // en
  "event.remind.startsTomorrow": "Starts tomorrow at {time}", // en
  "event.remind.open": "Open event", // en
  "event.remind.form": "Remind people who are going", // en
  "event.remind.formHint": "Everyone who answers Going is reminded then. Each person can change their own.", // en
  "event.calendar.action": "Add to calendar", // en
  "event.calendar.title": "Add to calendar", // en
  "event.calendar.google": "Google Calendar", // en
  "event.calendar.googleHint": "Opens Google Calendar with the event filled in", // en
  "event.calendar.file": "Calendar file (.ics)", // en
  "event.calendar.fileHint": "For Apple Calendar, Outlook and most calendar apps", // en
  "event.calendar.note": "The event’s name, time and place leave Parley for the calendar you pick.", // en
  "event.calendar.saved": "Calendar file saved", // en
  "event.calendar.from": "From a Parley chat", // en
  "event.past.card": "This event has passed", // en
  "location.openGoogle": "Open in Google Maps", // en
  "location.modes": "What to share", // en
  "location.mode.current": "Current", // en
  "location.mode.live": "Live", // en
  "location.mode.search": "Search", // en
  "location.mode.pin": "Pin a spot", // en
  "location.searchPlaceholder": "Search for a place", // en
  "location.searchTitle": "Search for a place", // en
  "location.searchHint": "Type a place or an address. Results appear as you type.", // en
  "location.searchEmpty": "Nothing matches “{query}”.", // en
  "location.searchFailed": "Place search isn’t available right now. Try again in a moment.", // en
  "location.sendPlace": "Send this place", // en
  "location.pinHint": "Drag the map until the pin is on the spot you want to send.", // en
  "location.sendSpot": "Send this spot", // en
  "location.pinned": "Pinned spot", // en
  "wallpaper.tabs": "Theme sections", // en
  "wallpaper.tabBackground": "Background", // en
  "wallpaper.tabChat": "Chat", // en
  "wallpaper.bubble.classic": "Classic", // en
  "wallpaper.bubble.soft": "Soft", // en
  "wallpaper.bubble.outline": "Outline", // en
  "wallpaper.bubble.glass": "Glass", // en
  "wallpaper.bubble.sharp": "Sharp", // en
  "wallpaper.bubble.pill": "Pill", // en
  "wallpaper.bubble.plain": "Plain", // en
  "wallpaper.bubble.original": "Original", // en
  "wallpaper.bubble.candy": "Candy", // en
  "wallpaper.bubble.forest": "Forest", // en
  "wallpaper.bubbleApplied": "{name} bubbles applied", // en
  "wallpaper.bubbleGroup": "Bubble styles", // en
  "wallpaper.bubbleColours": "Colours", // en
  "wallpaper.customColour": "Custom colour", // en
  "wallpaper.hue": "Hue", // en
  "wallpaper.shade": "Saturation and brightness", // en
  "wallpaper.bubbleHint": "Your messages and the ones you receive take this style.", // en
  "wallpaper.bubbleDefault": "Default ({name})", // en
  "wallpaper.uploadTile": "Upload", // en
  "wallpaper.cat.basic": "Basic", // en
  "wallpaper.poppy": "Poppy", // en
  "wallpaper.reeds": "Reeds", // en
  "wallpaper.wheat": "Wheat", // en
  "wallpaper.dots": "Dots", // en
  "wallpaper.grid": "Grid", // en
  "wallpaper.waves": "Waves", // en
  "wallpaper.rings": "Rings", // en
  "wallpaper.circles": "Circles", // en
  "wallpaper.triangles": "Triangles", // en
  "wallpaper.diamonds": "Diamonds", // en
  "wallpaper.cream": "Cream", // en
  "wallpaper.stone": "Stone", // en
  "wallpaper.coral": "Coral", // en
  "wallpaper.teal": "Teal", // en
  "wallpaper.rose": "Rose", // en
  "wallpaper.fog": "Fog", // en
  "wallpaper.sand": "Sand", // en
  "wallpaper.pearl": "Pearl", // en
  "wallpaper.cat.shapes": "Shapes", // en
  "wallpaper.fern": "Fern", // en
  "wallpaper.olive": "Olive", // en
  "wallpaper.arches": "Arches", // en
  "wallpaper.bands": "Bands", // en
  "wallpaper.blocks": "Blocks", // en
  "wallpaper.orbit": "Orbit", // en
  "wallpaper.cat.art": "Artwork", // en
  "wallpaper.leaves": "Leaves", // en
  "wallpaper.sleepyOtter": "Sleepy otter", // en
  "wallpaper.paperBoats": "Paper boats", // en
  "wallpaper.mossHillside": "Moss hillside", // en
  "wallpaper.tangerineDunes": "Tangerine dunes", // en
  "wallpaper.blueTiles": "Blue tiles", // en
  "wallpaper.cherryBlossom": "Cherry blossom", // en
  "wallpaper.nightHarbour": "Night harbour", // en
  "wallpaper.lavenderClouds": "Lavender clouds", // en
  "wallpaper.mistyPines": "Misty pines", // en
  "wallpaper.openOcean": "Open ocean", // en
  "wallpaper.creamMarble": "Cream marble", // en
  "wallpaper.linenPaper": "Linen paper", // en
  "wallpaper.rainyNight": "Rainy night", // en
  "wallpaper.desertDunes": "Desert dunes", // en
  "wallpaper.inkMountains": "Ink mountains", // en
  "wallpaper.plumSilk": "Plum silk", // en
  "wallpaper.watercolourWash": "Watercolour wash", // en
  "wallpaper.milkyWayLake": "Milky Way lake", // en
  "wallpaper.northernLights": "Northern lights", // en
  "wallpaper.autumnBirches": "Autumn birches", // en
  "wallpaper.pastelTerrazzo": "Pastel terrazzo", // en
  "wallpaper.monsteraShadow": "Monstera shadow", // en
  "wallpaper.monstera": "Monstera", // en
  "wallpaper.garden": "Garden", // en
  "wallpaper.scribbles": "Sketch", // en
  "wallpaper.bars": "Bars", // en
  "wallpaper.moon": "Moon", // en
  "wallpaper.bubble.sticker": "Sticker", // en
  "wallpaper.bubble.pop": "Pop", // en
  "wallpaper.bubble.neon": "Neon", // en
  "wallpaper.bubble.auto": "Match theme", // en
  "wallpaper.cat.basics": "Basics", // en
  "wallpaper.cat.colours": "Colours", // en
  "wallpaper.cat.custom": "Custom colour", // en
  "wallpaper.cat.live": "Live", // en
  "wallpaper.cat.photos": "Your photos", // en
  "wallpaper.custom": "Custom colour", // en
  "wallpaper.custom.brightness": "Brightness", // en
  "wallpaper.custom.swatch": "Colour {n}", // en
  "wallpaper.live": "Live", // en
  "wallpaper.aurora": "Aurora", // en
  "wallpaper.tide": "Tide", // en
  "wallpaper.glow": "Glow", // en
  "wallpaper.select": "Select", // en
  "wallpaper.cancel": "Cancel", // en
  "wallpaper.selected": "{n} selected", // en
  "wallpaper.deleteSelected": "Delete ({n})", // en
  "wallpaper.photosDeleted": "Photos deleted", // en
  "wallpaper.photoN": "Photo {n}", // en
  "wallpaper.summary": "{wall} · {bubble}", // en
  "pdf.pageOf": "Page {n} of {count}", // en
  "pdf.cantOpen": "This PDF can't be opened here.", // en
  "pdf.share": "Share", // en
  "pdf.zoomIn": "Zoom in", // en
  "pdf.zoomOut": "Zoom out", // en
  "pdf.label": "{name}, PDF", // en
  "doc.viewerLabel": "{name}", // en
  "doc.noPreview": "Parley can't show this kind of file. Open it in another app, or save it.", // en
  "doc.openElsewhere": "Open in another app", // en
  "doc.cantRead": "This file can't be shown here.", // en
  "doc.cutShort": "Showing the start of a long file. Save it to see all of it.", // en
  "pinSheet.always": "Until I unpin it", // en
  "pinned.noEnd": "Until someone unpins it", // en
  "poll.ends": "Voting closes", // en
  "poll.end.never": "Never", // en
  "poll.end.hour": "In 1 hour", // en
  "poll.end.day": "In 24 hours", // en
  "poll.end.threeDays": "In 3 days", // en
  "poll.end.week": "In 7 days", // en
  "poll.endsAt": "{choice} · Closes {when}", // en
  "poll.closed": "Voting closed", // en
  "keyChanged": "{name}’s safety number changed. Tap to check it.", // en
};
