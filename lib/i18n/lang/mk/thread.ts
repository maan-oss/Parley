import type { Translation } from "../../types";
import type { en } from "../../ns/thread";

export const mk: Translation<typeof en> = {
  "scam.title": "Внимавајте со овој разговор",
  "scam.body": "{name} не е во вашите контакти, а некои од нивните пораки личат на измама. Не споделувајте кодови или PIN-кодови и не праќајте пари.",
  "scam.block": "Блокирај",
  "scam.report": "Пријави",
  "scam.trust": "Верувај му на овој разговор",
  gone: "Овој разговор повеќе не е тука",
  "goneText": "Можеби е избришан, или врската е погрешна. Вашите други разговори се во листата.",
  label: "Разговор со {name}",
  blocked: "Блокиран",
  tapForInfo: "Допрете за информации",
  channelSubtitle_one: "{count} член · Известувања",
  channelSubtitle_other: "{count} членови · Известувања",
  noLongerIn: "Повеќе не сте во оваа група",
  justYou: "Само вие",
  typingNames_one: "{names} пишува",
  typingNames_other: "{names} пишуваат",
  typingNamed: "{name} пишува",
  typingSomeone: "Некој пишува",
  recordingNames_one: "{names} снима аудио",
  recordingNames_other: "{names} снимаат аудио",
  moreOptions: "Повеќе опции",
  youBlocked: "Го блокиравте {name}.",
  unblock: "Одблокирај",
  adminsOnlyChannel: "Само администраторите можат да објавуваат во овој канал.",
  adminsOnlySend: "Само администраторите можат да испраќаат пораки",
  clearBody: "Пораките се отстрануваат од вашата копија на овој разговор. Разговорот останува во вашата листа.",
  edited: "Уредено",
  forwarded: "Проследено",
  someone: "Некој",
  statusQuote: "{name} · Статус",
  unreadDivider_one: "{count} непрочитана порака",
  unreadDivider_other: "{count} непрочитани пораки",
  deleteMany_one: "Да се избрише {count} порака?",
  deleteMany_other: "Да се избришат {count} пораки?",
  "call.video": "Видео повик",
  "call.voice": "Гласовен повик",
  "search.inChat": "Пребарај во разговорот",
  "search.placeholder": "Пребарај во овој разговор",
  "search.found_one": "Најдена {count}",
  "search.found_other": "Најдени {count}",
  "search.close": "Затвори пребарување",
  "search.none": "Нема пораки што одговараат.",
  "select.cancel": "Откажи избор",
  "pinned.go": "Оди до закачената порака",
  "pinned.one": "Закачена порака",
  "pinned.many_one": "Закачена · {count} порака",
  "pinned.many_other": "Закачени · {count} пораки",
  "pinSheet.title": "Закачи порака",
  "pinSheet.day": "За 24 часа",
  "pinSheet.week": "За 7 дена",
  "pinSheet.month": "За 30 дена",
  "pinSheet.note": "Останува на врвот на разговорот за времето што ќе го изберете.",
  "pinSheet.full": "Овој разговор веќе има {count} закачени пораки. Прво откачете една.",
  "scheduled.edit": "Уреди закажан повик",
  "scheduled.today": "Повик денес во {time}",
  "scheduled.tomorrow": "Повик утре во {time}",
  "scheduled.on": "Повик на {day} во {time}",
  "scheduled.video": "видео",
  "scheduled.voice": "гласовен",
  "intro.channel": "Само администраторите објавуваат во овој канал.",
  "intro.self": "Само вие можете да го читате она што го пишувате овде.",
  "intro.disappearing": "Исчезнува по {length}",
  "export.deleted": "(избришано)",
  "forward.title": "Проследи до",
  "text.more": "Show more", // en
  "text.less": "Show less", // en
  "forward.done_one": "Проследено",
  "forward.done_other": "Проследени {count} пораки",
  "forward.partial_one": "Проследено {count}. Пораките за еднократен преглед и живите локации не можат да се проследуваат.",
  "forward.partial_other": "Проследено {count}. Пораките за еднократен преглед и живите локации не можат да се проследуваат.",
  "forward.none": "Пораките за еднократен преглед и живите локации не можат да се проследуваат.",
  "react.bar": "Реагирај на порака",
  "react.with": "Реагирај со {emoji}",
  "react.open": "Реагирај",
  "msg.reply": "Одговори",
  "msg.forward": "Проследи",
  "msg.saveToFiles": "Зачувај во моите датотеки",
  "msg.star": "Означи",
  "msg.unstar": "Отстрани ознака",
  "msg.pin": "Закачи",
  "msg.unpin": "Откачи",
  "msg.select": "Избери",
  "msg.edit": "Уреди",
  "msg.info": "Информации за порака",
  "msg.deleteForMe": "Избриши за мене",
  "msg.deleteForEveryone": "Избриши за сите",
  "msg.options": "Опции за порака",
  "preview.deleted": "Оваа порака е избришана",
  "preview.photo": "Фотографија",
  "preview.photos_one": "{count} фотографија",
  "preview.photos_other": "{count} фотографии",
  "preview.video": "Видео",
  "preview.document": "Документ",
  "preview.voice": "Гласовна порака",
  "preview.voiceLength": "Гласовна порака · {seconds} с",
  "preview.contact": "Контакт",
  "preview.contactNamed": "Контакт · {name}",
  "preview.poll": "Анкета",
  "preview.event": "Настан",
  "preview.eventNamed": "Настан · {title}",
  "preview.pollNamed": "Анкета · {question}",
  "preview.location": "Локација",
  "preview.live": "Жива локација",
  "preview.liveEnded": "Живата локација заврши",
  "preview.sticker": "Налепница",
  "preview.message": "Порака",
  "waiting": "Се чека оваа порака. Може да потрае.",
  "askAgain": "Побарај повторно",
  "askedAgain": "Побарано повторно. Ќе пристигне кога нивниот уред ќе биде на линија.",
  "askAgainFailed": "Оваа порака не може да се побара повторно од овде.",
  "event.new": "Нов настан",
  "event.send": "Испрати настан",
  "event.title": "Име на настанот",
  "event.place": "Место (по избор)",
  "event.going": "Доаѓам",
  "event.maybe": "Можеби",
  "event.cantGo": "Не можам",
  "event.goingNames": "Доаѓаат: {names}",
  "doc.pages_one": "{count} страница",
  "doc.pages_other": "{count} страници",
  "doc.download": "Преземи",
  "contact.unavailable": "Контактот не е достапен",
  "contact.message": "Порака",
  "poll.single": "Изберете една",
  "poll.multi": "Изберете една или повеќе",
  "poll.votes_one": "{count} глас",
  "poll.votes_other": "{count} гласа",
  "poll.new": "Нова анкета",
  "poll.send": "Испрати анкета",
  "schedule.menu": "Закажи порака",
  "schedule.title": "Закажи порака",
  "schedule.quickHour": "За еден час",
  "schedule.quickEvening": "Оваа вечер",
  "schedule.quickMorning": "Утре наутро",
  "schedule.date": "Датум",
  "schedule.time": "Време",
  "schedule.note": "Parley ја испраќа во времето што ќе го изберете, дури и ако сте ја затвориле апликацијата.",
  "schedule.typeFirst": "Прво напишете ја вашата порака, па закажете ја.",
  "schedule.booked": "Ќе се испрати {when}.",
  "schedule.barTitle": "Закажано",
  "schedule.sendsAt": "Се испраќа {when}",
  "schedule.hidden": "Закажана порака",
  "schedule.sendNow": "Испрати сега",
  "schedule.cancel": "Откажи",
  "poll.question": "Поставете прашање",
  "poll.option": "Опција {n}",
  "poll.removeOption": "Отстрани опција",
  "poll.addOption": "Додај опција",
  "poll.multiple": "Дозволи повеќе одговори",
  "voice.play": "Пушти гласовна порака",
  "voice.pause": "Паузирај гласовна порака",
  "voice.yours": "Вашата гласовна порака",
  "voice.transcript": "Транскрипт",
  "voice.theirs": "Гласовна порака",
  "voice.record": "Снимете гласовна порака",
  "voice.recording": "Се снима…",
  "voice.cancel": "Откажи снимање",
  "voice.send": "Испрати гласовна порака",
  "send.notSent": "Не е испратено",
  "send.retry": "Обиди се повторно",
  "send.cancel": "Откажи прикачување",
  "send.progress": "Се испраќа, {percent}",
  "voice.holdHint": "Држете за да снимате, пуштете за да испратите",
  "voice.slideCancel": "Лизгајте за да откажете",
  "voice.lockHint": "Лизгајте нагоре за да заклучите",
  "voice.stop": "Запри и слушај",
  "voice.delete": "Избриши снимка",
  "voice.playRecording": "Пушти снимка",
  "voice.pauseRecording": "Паузирај снимка",
  "voice.locked": "Се снима. Испратете ја кога ќе завршите.",
  "voice.cancelled": "Снимката е избришана",
  "voice.level": "Ниво на звук",
  "mention.message": "Порака до {name}",
  "mention.everyone": "Сите во оваа група",
  "mention.list": "Спомнете некого",
  "composer.placeholder": "Порака",
  "composer.editPlaceholder": "Уреди порака",
  "composer.editing": "Се уредува порака",
  "composer.emoji": "Емоџи и налепници",
  "composer.attach": "Прикачи",
  "composer.closeAttach": "Затвори прилози",
  "composer.send": "Испрати",
  "composer.saveEdit": "Зачувај уредување",
  "composer.exited": "Повеќе не можете да испраќате пораки во оваа група.",
  "location.current": "Мојата тековна локација",
  "location.openMaps": "Отвори во Карти",
  "location.liveUntil": "Жива до {time}",
  "location.updated": "Ажурирано {time}",
  "location.lastUpdated": "Последно ажурирано {time}",
  "location.stop": "Прекини споделување",
  "location.share": "Сподели локација",
  "location.blockedTitle": "Пристапот до локација е блокиран",
  "location.unavailableTitle": "Вашата локација не е достапна",
  "location.blockedBody": "Овој прелистувач не му дозволува на Parley да види каде сте. Дозволете локација за оваа страница во поставките на прелистувачот, па обидете се повторно.",
  "location.unavailableBody": "Уредот не можеше да одреди каде сте. Проверете дали локацијата е вклучена, па обидете се повторно.",
  "location.finding": "Се бара каде сте…",
  "location.sendCurrent": "Испрати ја вашата тековна локација",
  "location.accuracy": "Точно до {distance}",
  "location.waiting": "Се чека вашата позиција",
  "location.shareLive": "Сподели жива локација",
  "location.liveHint": "Се ажурира овде секои 15 секунди додека Parley е отворен на овој уред.",
  "location.liveFor": "Сподели жива локација за",
  "emoji.smileys": "Смешковци",
  "emoji.gestures": "Гестови",
  "emoji.hearts": "Срца",
  "emoji.food": "Храна",
  "emoji.nature": "Природа",
  "emoji.travel": "Патувања",
  "emoji.gifs": "GIF-ови",
  "emoji.stickers": "Налепници",
  "emoji.insert": "Вметни {emoji}",
  "emoji.tab": "Емоџи",
  "emoji.search": "Пребарај емоџи",
  "emoji.recent": "Неодамна користени",
  "emoji.activities": "Активности",
  "emoji.objects": "Предмети",
  "emoji.noResults": "Нема емоџи што одговараат на „{query}“",
  "emoji.searchNote": "Пребарува по англиските имиња",
  "emoji.skinTone": "Тон на кожа",
  "emoji.tone0": "Стандарден",
  "emoji.tone1": "Светол",
  "emoji.tone2": "Средно светол",
  "emoji.tone3": "Среден",
  "emoji.tone4": "Средно темен",
  "emoji.tone5": "Темен",
  "composer.keyboard": "Прикажи тастатура",
  "gif.search": "Пребарај GIF-ови",
  "gif.none": "Не се најдени GIF-ови.",
  "gif.send": "Испрати го овој GIF",
  "gif.powered": "Овозможено од GIPHY",
  "contactSheet.title": "Сподели контакт",
  "contactSheet.search": "Пребарај по име, корисничко име или број",
  "contactSheet.contacts": "Контакти",
  "contactSheet.noMatch": "Уште никој не одговара на тоа.",
  "contactSheet.empty": "Вашите контакти се прикажуваат овде штом ќе разговарате или ќе повикате некого.",
  "wallpaper.title": "Тема на разговорот",
  "wallpaper.applied": "{name} е применета",
  "wallpaper.chatOnly": "Темите на разговорот важат само за овој разговор.",
  "wallpaper.defaultHint": "Се користи за разговори без своја тема.",
  "wallpaper.default": "Стандардна",
  "wallpaper.paper": "Хартија",
  "wallpaper.dusk": "Самрак",
  "wallpaper.ocean": "Океан",
  "wallpaper.ember": "Жар",
  "wallpaper.moss": "Мов",
  "background.label": "Позадина {name}",
  "disappearing.title": "Исчезнувачки пораки",
  "disappearing.off": "Исклучено",
  "disappearing.offHint": "Пораките остануваат додека не ги избришете",
  "disappearing.dayHint": "Пораките исчезнуваат по еден ден",
  "disappearing.weekHint": "Пораките исчезнуваат по една недела",
  "disappearing.monthsHint": "Пораките исчезнуваат по три месеци",
  "disappearing.note": "Новите пораки ја следат оваа поставка. Постојните пораки не се засегнати.",
  "disappearing.offToast": "Исчезнувачките пораки се исклучени",
  "disappearing.onToast": "Пораките исчезнуваат по {length}",
  "info.sent": "Испратено",
  "info.sending": "Се испраќа",
  "info.delivered": "Испорачано",
  "info.notDelivered": "Сè уште не е испорачано",
  "info.read": "Прочитано",
  "info.notRead": "Сè уште не е прочитано",
  "info.sentToGroup_one": "Испратено до {count} друго лице во оваа група.",
  "info.sentToGroup_other": "Испратено до {count} други луѓе во оваа група.",
  "info.sentToChannel_one": "Испратено до {count} друго лице во овој канал.",
  "info.sentToChannel_other": "Испратено до {count} други луѓе во овој канал.",
  "preview.deletedYou": "Ја избришавте оваа порака",
  deleteOne: "Да се избрише пораката?",
  scrollDown: "Оди до најновата порака",
  "messages": "Пораки",
  newBelow_one: "{count} нова порака",
  newBelow_other: "{count} нови пораки",
  "react.more": "Повеќе реакции",
  "react.title": "Реакции",
  "react.all": "Сите {count}",
  "react.tapToRemove": "Допрете за отстранување",
  "react.summary_one": "{count} реакција. Прикажи кој реагирал",
  "react.summary_other": "{count} реакции. Прикажи кој реагирал",
  "voice.speed": "Брзина на репродукција {speed}",
  "voice.position": "Позиција на гласовната порака",
  "doc.open": "Отвори {name}",
  "poll.viewVotes": "Види гласови",
  "poll.noVotes": "Нема гласови",
  "reply.label": "Како одговор на {name}: {text}",
  "reply.labelYou": "Како одговор на вашата порака: {text}",
  "contact.saveName": "Зачувај го {name} во контакти",
  "pinned.of": "Закачена порака {index} од {total}",
  "pinned.all": "Закачени пораки",
  "pinned.until": "Закачено до {when}",
  "tray.remove": "Отстрани ја оваа фотографија",
  "tray.photo": "Фотографија {index} од {total}",
  "tray.previous": "Претходна фотографија",
  "tray.next": "Следна фотографија",
  "tray.show": "Прикажи фотографија {index} од {total}",
  "tray.add": "Додај фотографии",
  "tray.caption": "Додај наслов",
  "contactSheet.unpick": "Отстрани {name}",
  "contactSheet.send_one": "Испрати контакт",
  "contactSheet.send_other": "Испрати {count} контакти",
  "contactSheet.pick": "Изберете со кого да споделите",
  "schedule.actionAt": "Закажи за {when}",
  "schedule.prevMonth": "Претходен месец",
  "schedule.nextMonth": "Следен месец",
  "schedule.hour": "Час",
  "schedule.minute": "Минута",
  "schedule.period": "AM или PM",
  "info.noTime": "Времето не е забележано",
  "msg.privately": "Пишувај приватно",
  "recordingVideoNames_one": "{names} снима видео",
  "recordingVideoNames_other": "{names} снимаат видео",
  "preview.videoNote": "Видео порака",
  "videoNote.record": "Снимете видео порака",
  "videoNote.holdHint": "Држете за да снимате видео, пуштете за да испратите",
  "videoNote.switchToVideo": "Префрли на видео порака",
  "videoNote.switchToVoice": "Префрли на гласовна порака",
  "videoNote.send": "Испрати видео порака",
  "videoNote.flip": "Смени камера",
  "videoNote.camera": "Преглед од камерата",
  "videoNote.time": "Време на снимање",
  "videoNote.locked": "Се снима видео порака. Испратете ја кога ќе завршите.",
  "videoNote.hold": "Се снима видео порака. Пуштете за да испратите.",
  "videoNote.limitSent": "Видео пораките можат да траат до 1 минута, па вашата е испратена.",
  "videoNote.play": "Пушти видео порака",
  "videoNote.pause": "Паузирај видео порака",
  "videoNote.length": "Видео порака · {length}",
  "videoNote.load": "Вчитај видео порака",
  "videoNote.muted": "Се пушта без звук",
  "videoNote.yours": "Вашата видео порака",
  "videoNote.theirs": "Видео порака",
  "intro.encrypted": "Пораките и повиците се шифрирани од крај до крај. Само луѓето во овој разговор можат да ги читаат, слушаат или споделуваат.",
  "intro.learnMore": "Дознајте повеќе",
  "intro.encryptedGroup": "Пораките и повиците се шифрирани од крај до крај. Само луѓето во оваа група можат да ги читаат, слушаат или споделуваат.",
  "intro.sealed": "Messages and calls are end-to-end encrypted.", // en
  "intro.sealedGroup": "Messages and calls in this group are end-to-end encrypted.", // en
  "event.past": "Изберете време што сè уште не поминало.",
  "wallpaper.doodles": "Цртежи",
  "wallpaper.sage": "Жалфија",
  "wallpaper.mint": "Нане",
  "wallpaper.sky": "Небо",
  "wallpaper.iris": "Перуника",
  "wallpaper.lavender": "Лаванда",
  "wallpaper.blush": "Руменило",
  "wallpaper.peach": "Праска",
  "wallpaper.butter": "Путер",
  "sticker.search": "Пребарај налепници",
  "sticker.searchNote": "Пребарува по имињата на налепниците",
  "sticker.noResults": "Нема налепници што одговараат на „{query}“",
  "sticker.sections": "Пакети налепници",
  "sticker.recent": "Неодамнешни",
  "sticker.favourites": "Омилени",
  "sticker.yours": "Ваши налепници",
  "sticker.create": "Создај",
  "sticker.createLabel": "Направи налепница од фотографија",
  "sticker.sendNamed": "Испрати налепница: {name}",
  "sticker.addFavourite": "Додај во омилени",
  "sticker.removeFavourite": "Отстрани од омилени",
  "sticker.favourited": "Додадена во омилени налепници",
  "sticker.unfavourited": "Отстранета од омилени налепници",
  "sticker.favouriteFailed": "Таа налепница не можеше да се зачува на овој уред.",
  "sticker.delete": "Избриши налепница",
  "sticker.deleted": "Налепницата е избришана",
  "sticker.credit": "Анимирани налепници од Noto Emoji на Google, под лиценца CC BY 4.0",
  "stickerMaker.title": "Нова налепница",
  "stickerMaker.preview": "Вака ќе изгледа вашата налепница",
  "stickerMaker.hint": "Повлечете ја фотографијата за да ја поставите. Штипнете или користете го лизгачот за зум.",
  "stickerMaker.zoom": "Зум",
  "stickerMaker.zoomIn": "Приближи",
  "stickerMaker.zoomOut": "Отдалечи",
  "stickerMaker.shape": "Облик на налепницата",
  "stickerMaker.rounded": "Заоблена",
  "stickerMaker.cutOut": "Исечи ја личноста",
  "stickerMaker.cutting": "Се бара личноста…",
  "stickerMaker.noPerson": "На оваа фотографија нема никој за исекување, па налепницата останува заоблена.",
  "stickerMaker.cutFailed": "Исекувањето не е достапно на овој уред, па налепницата останува заоблена.",
  "stickerMaker.outline": "Бела контура",
  "stickerMaker.send": "Испрати налепница",
  "sticker.sendPicture": "Испрати ја оваа налепница",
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
