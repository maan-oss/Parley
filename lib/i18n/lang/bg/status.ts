import type { Translation } from "../../types";
import type { en } from "../../ns/status";

export const bg: Translation<typeof en> = {
  "privacyButton": "Поверителност на статуса",
  "newText": "Нова текстова актуализация",
  "mine.title": "Моят статус",
  "mine.label_one": "Моят статус, {count} актуализация",
  "mine.label_other": "Моят статус, {count} актуализации",
  "mine.add": "Моят статус: добавете актуализация на статуса",
  "mine.summary_one": "{count} актуализация · {time}",
  "mine.summary_other": "{count} актуализации · {time}",
  "mine.tapToAdd": "Докоснете, за да добавите актуализация на статуса",
  "mine.addMore": "Добавете към моя статус",
  "recent": "Последни актуализации",
  "viewed": "Видени актуализации",
  "muted": "Заглушени актуализации",
  "empty.title": "Още няма актуализации от вашите контакти",
  "empty.text": "Споделете мисъл, снимка или кратко видео, за да започнете.",
  "mute": "Заглуши актуализациите",
  "unmute": "Включи звука на актуализациите",
  "mutedToast": "Актуализациите на {name} са заглушени",
  "unmutedToast": "Актуализациите на {name} отново са с включен звук",
  "newUpdate": "Нова актуализация",
  "tile.photo": "актуализация със снимка",
  "tile.video": "актуализация с видео",
  "tile.label": "{name}: {what}", // en
  "tile.labelMany_one": "{name}: {what}, {count} актуализация",
  "tile.labelMany_other": "{name}: {what}, {count} актуализации",
  "tile.more": "Още за {name}",
  "audience.contacts": "Вашите контакти",
  "audience.except_one": "Вашите контакти без {count} човек",
  "audience.except_other": "Вашите контакти без {count} души",
  "audience.only_one": "Само {count} човек",
  "audience.only_other": "Само {count} души",
  "audience.noOne": "Още никой",
  "audience.change": "Промени",
  "compose.videoType": "Споделете видео във формат MP4, WebM или QuickTime.",
  "compose.videoSize": "Видео актуализациите могат да са до {size}.",
  "compose.lengthUnknown": "Дължината на това видео не можа да се прочете.",
  "compose.tooLong": "Видео актуализациите могат да са до {max} секунди. Това е {length}.",
  "compose.unreadable": "Този файл не можа да се прочете.",
  "compose.failed": "Актуализацията не можа да се сподели. Опитайте отново.",
  "compose.photoAlt": "Снимката за споделяне",
  "compose.videoAlt": "Видеото за споделяне",
  "compose.captionPlaceholder": "Добавете надпис",
  "compose.caption": "Надпис",
  "compose.sharing": "Споделяне…",
  "compose.shareVideo": "Сподели видеото",
  "compose.sharePhoto": "Сподели снимката",
  "compose.placeholder": "Напишете статус",
  "compose.textLabel": "Текст на статуса",
  "compose.share": "Сподели актуализация",
  "compose.photoOrVideo": "Снимка или видео",
  "story.label": "Актуализация на {name}",
  "story.reacted": "Реагирахте с {emoji} на актуализацията на {name}",
  "story.replySent": "Отговорът е изпратен до {name}",
  "story.paused": "На пауза",
  "story.play": "Пусни",
  "story.pause": "Пауза",
  "story.mute": "Заглуши",
  "story.unmute": "Включи звука",
  "story.delete": "Изтрий актуализацията",
  "story.close": "Затвори актуализациите",
  "story.photoFrom": "Снимка от {name}",
  "story.videoFrom": "Видео от {name}",
  "story.playVideo": "Пусни видеото",
  "story.previous": "Предишна актуализация",
  "story.next": "Следваща актуализация",
  "story.noViews": "Още няма прегледи",
  "story.views_one": "{count} преглед",
  "story.views_other": "{count} прегледа",
  "story.reactions_one": "{count} реакция",
  "story.reactions_other": "{count} реакции",
  "story.viewsAndReactions": "{views}, {reactions}", // en
  "story.quick": "Бързи реакции",
  "story.reactWith": "Реагирай с {emoji}",
  "story.moreReactions": "Още реакции",
  "story.reactTo": "Реагирай на актуализацията",
  "story.reactToMine": "Реагирай на актуализацията (реагирахте с {emoji})",
  "story.replyTo": "Отговори на {name}",
  "story.replyLabel": "Отговори на актуализацията",
  "story.sendReply": "Изпрати отговор",
  "story.deleteTitle": "Да се изтрие ли тази актуализация?",
  "story.deleteBody": "Изчезва веднага за всички, които могат да я видят. Вече изпратените отговори остават в чатовете им.",
  "story.deleted": "Актуализацията е изтрита",
  "viewers.title_one": "Видяна от {count}",
  "viewers.title_other": "Видяна от {count}",
  "viewers.views": "Прегледи",
  "viewers.reactions": "Реакции",
  "viewers.none": "Никой още не е видял тази актуализация.",
  "viewers.reacted": "Реагира с {emoji}",
  "privacy.title": "Статус",
  "privacy.question": "Кой може да вижда моите актуализации на статуса",
  "privacy.contactsSub": "Всеки, с когото сте чатили или сте се обаждали",
  "privacy.except": "Моите контакти без…",
  "privacy.exceptSub": "Скрит от {who}",
  "privacy.exceptEmpty": "Изберете кой няма да вижда актуализациите ви",
  "privacy.only": "Споделяй само с…",
  "privacy.onlySub": "Споделено с {who}",
  "privacy.onlyEmpty": "Изберете кой вижда актуализациите ви",
  "privacy.people_one": "{count} човек",
  "privacy.people_other": "{count} души",
  "privacy.sharedAll": "Статусът е споделен с всички ваши контакти",
  "privacy.hiddenFrom": "Статусът е скрит от {who}",
  "privacy.sharedOnly": "Статусът е споделен само с {who}",
  "privacy.sharedNone": "Статусът не е споделен с никого",
  "privacy.note": "Промените важат и за вече споделените актуализации. Някой, който е пропуснат, спира да ги вижда веднага.",
  "privacy.exceptAll": "Всички ваши контакти ще виждат актуализациите ви",
  "privacy.exceptCount_one": "{count} човек няма да вижда актуализациите ви",
  "privacy.exceptCount_other": "{count} души няма да виждат актуализациите ви",
  "privacy.onlyNone": "Никой няма да вижда актуализациите ви",
  "privacy.onlyCount_one": "{count} човек ще вижда актуализациите ви",
  "privacy.onlyCount_other": "{count} души ще виждат актуализациите ви",
  "privacy.hideFrom": "Скрий статуса от…",
  "privacy.shareWith": "Сподели статуса с…",
  "privacy.search": "Търсете в контактите си",
  "privacy.loading": "Зареждане на контактите ви…",
  "privacy.noContacts": "Още нямате контакти. Хората стават ваши контакти, когато споделите с тях чат или група, или им се обадите.",
  "privacy.noMatch": "Никой контакт не отговаря на това.",
  "mine.sending": "Изпращане… {percent}",
  "mine.failed": "Не можа да се изпрати. Докоснете, за да опитате отново",
  "mine.retryLabel": "Моят статус: една актуализация не беше изпратена. Опитайте отново",
  "mine.discard": "Отхвърли актуализацията, която не беше изпратена",
  "time.justNow": "Току-що",
  "time.dayAt": "{day}, {time}", // en
  "compose.close": "Затвори без споделяне",
  "compose.emoji": "Емоджи",
  "compose.font": "Шрифт: {name}",
  "compose.backgrounds": "Фонове",
  "bg.teal": "Синьозелен",
  "bg.green": "Зелен",
  "bg.blue": "Син",
  "bg.indigo": "Индиго",
  "bg.violet": "Виолетов",
  "bg.magenta": "Маджента",
  "bg.rose": "Розов",
  "bg.coral": "Коралов",
  "bg.orange": "Оранжев",
  "bg.amber": "Кехлибарен",
  "bg.slate": "Синьосив",
  "bg.midnight": "Тъмносин",
  "bg.cream": "Кремав",
  "compose.audience": "Кой може да вижда това: {audience}",
  "compose.tooLongTitle": "Това видео е {length}",
  "compose.tooLongText": "Видео актуализациите могат да са до {max} секунди. Изберете по-кратък клип.",
  "compose.chooseAnother": "Изберете друго видео",
  "font.sans": "Чист",
  "font.serif": "С засечки",
  "font.hand": "Ръкописен",
  "font.condensed": "Стеснен",
  "font.mono": "Пишеща машина",
  "story.more": "Още опции",
  "story.message": "Съобщение до {name}",
  "story.collageFrom_one": "Колаж от {count} снимка от {name}",
  "story.collageFrom_other": "Колаж от {count} снимки от {name}",
  "tile.voice": "гласова актуализация",
  "tile.collage": "актуализация с колаж",
  "compose.removeLink": "Премахни визуализацията на връзката",
  "compose.videoSmaller": "Около {size} след свиване",
  "mention.list": "Хора за споменаване",
  "mention.add": "Спомени някого",
  "mention.you": "Споменаха ви",
  "mention.alert": "{name} ви спомена в статуса си",
  "mention.alertBody": "Актуализация на статуса",
  "reshare.from": "Споделено отново от {name}",
  "reshare.button": "Сподели отново",
  "reshare.failed": "Тази актуализация не можа да се отвори за повторно споделяне.",
  "reshare.gone": "Тази актуализация вече не е налична.",
  "sticker.add": "Добави въпрос или анкета",
  "sticker.title": "Добави стикер",
  "sticker.editTitle": "Промени стикера",
  "sticker.remove": "Премахни стикера",
  "sticker.kind": "Стикер",
  "sticker.question": "Въпрос",
  "sticker.poll": "Анкета",
  "sticker.questionDefault": "Питайте ме каквото и да е",
  "sticker.questionLabel": "Вашият въпрос",
  "sticker.questionNote": "Отговорите идват при вас като лични отговори в чатовете ви. Никой друг не ги вижда.",
  "sticker.pollQuestion": "Задайте въпрос",
  "sticker.pollNote": "Само вие виждате резултатите и кой за какво е гласувал. Гласовете са шифровани от край до край.",
  "sticker.answerPlaceholder": "Напишете нещо…",
  "sticker.answerLabel": "Отговорете на въпроса на {name}",
  "sticker.answerSend": "Изпрати отговора",
  "sticker.answerSent": "Изпратено до {name}",
  "sticker.answersToChats": "Отговорите идват във вашите чатове",
  "sticker.votes_one": "{count} глас",
  "sticker.votes_other": "{count} гласа",
  "sticker.votesFor_one": "{count} глас",
  "sticker.votesFor_other": "{count} гласа",
  "sticker.noVotes": "Още няма гласове",
  "sticker.onlyOwner": "Само {name} вижда резултатите",
  "sticker.onlyYou": "Само вие ще виждате резултатите",
  "sticker.results": "Резултати от анкетата",
  "sticker.votersFor": "Кой гласува за {option}",
  "sticker.voted": "Гласувахте за {option}",
  "voice.title": "Нова гласова актуализация",
  "voice.record": "Запиши гласова актуализация",
  "voice.prompt": "Кажете нещо",
  "voice.hint": "До {max} секунди",
  "voice.start": "Започни записа",
  "voice.stop": "Спри записа",
  "voice.recording": "Записване…",
  "voice.ready": "Чуйте го отново и го споделете",
  "voice.again": "Запиши отново",
  "voice.play": "Пусни",
  "voice.pause": "Пауза",
  "voice.share": "Сподели гласовата актуализация",
  "collage.open": "Направи колаж",
  "collage.title": "Нов колаж",
  "collage.layouts": "Подредби",
  "collage.layout.2-cols": "Една до друга",
  "collage.layout.2-rows": "Една над друга",
  "collage.layout.3-top": "Една голяма, две отдолу",
  "collage.layout.3-rows": "Три реда",
  "collage.layout.3-side": "Една висока, две до нея",
  "collage.layout.4-grid": "Мрежа от четири",
  "collage.layout.4-top": "Една голяма, три отдолу",
  "collage.layout.4-rows": "Четири реда",
  "collage.layout.5-split": "Две отгоре, три отдолу",
  "collage.layout.5-top": "Една голяма, четири отдолу",
  "collage.layout.6-grid": "Две по хоризонтала, три по вертикала",
  "collage.layout.6-tall": "Три по хоризонтала, две по вертикала",
  "collage.photo": "Снимка {n} от {count}",
  "collage.swap": "Размени със следващата снимка",
  "collage.remove": "Махни тази снимка",
  "collage.add": "Добави снимки",
  "collage.share": "Сподели колажа",
  "collage.tooMany": "Колажът може да има до {max} снимки.",
  "collage.needTwo": "Изберете от {min} до {max} снимки за колаж.",
  "strip.yourStory": "Вашата история",
  "empty.addStory": "Добавяне на история",
  "story.replyPill": "Изпращане на съобщение",
  "story.seenBy": "Гледано от",
  "compose.tools": "Инструменти за историята",
  "music.title": "Музика",
  "music.add": "Добави музика",
  "music.change": "Музика: {title}. Промени",
  "music.remove": "Премахни музиката",
  "music.choose": "Изберете песен",
  "music.chooseNote": "От музиката на телефона или компютъра ви. Избраните от вас 15 секунди се възпроизвеждат с актуализацията.",
  "music.tooBig": "Този файл е твърде голям. Изберете песен под 60 MB.",
  "music.unreadable": "Този файл не може да се възпроизведе. Изберете друга песен.",
  "music.listen": "Слушай",
  "music.stop": "Спри",
  "music.part": "Частта от песента, която се възпроизвежда",
  "music.dragNote": "Плъзгайте по песента, за да изберете 15-те секунди, които да се възпроизвеждат.",
  "music.another": "Избери друга",
  "close.title": "Close friends", // en
  "close.empty": "Choose who gets your close friends updates", // en
  "close.edit": "Edit your close friends", // en
  "close.editShort": "Edit", // en
  "close.note": "When you share an update you can send it to your close friends only. They see a green ring on it, and nobody else gets it, whatever your status privacy says.", // en
  "close.saved": "Close friends: {who}", // en
  "close.cleared": "Your close friends list is empty", // en
  "close.none": "No close friends yet", // en
  "close.count_one": "{count} close friend", // en
  "close.count_other": "{count} close friends", // en
  "tile.closeLabel": "{label}, for close friends", // en
  "share.whoTitle": "Who gets this update", // en
  "share.rule": "My status privacy", // en
  "share.note": "A close friends update goes only to the people on your list, even if your status privacy changes later, and shows a green ring.", // en
  "schedule.button": "Schedule", // en
  "schedule.set": "Shares {when}. Change the time", // en
  "schedule.shortWhen": "{day} {time}", // en
  "schedule.clear": "Share now instead", // en
  "schedule.title": "Schedule update", // en
  "schedule.note": "The update is sealed on this device now, so Parley holds it without being able to read it. It’s shared at this time and lasts 24 hours from then. You can change or cancel it from My status.", // en
  "schedule.confirm": "Schedule for {when}", // en
  "schedule.shareLater": "Schedule update", // en
  "schedule.booked": "Update scheduled for {when}", // en
  "scheduled.title": "Scheduled", // en
  "scheduled.hidden": "Scheduled on another device", // en
  "scheduled.label": "Scheduled update: {what}, shares {when}", // en
  "scheduled.closeLine": "Close friends · {what}", // en
  "scheduled.edit": "Change the scheduled update", // en
  "scheduled.cancel": "Cancel the scheduled update", // en
  "scheduled.editTitle": "Scheduled update", // en
  "scheduled.editNote": "It’s shared at the new time and lasts 24 hours from then.", // en
  "scheduled.save": "Save for {when}", // en
  "scheduled.shareNow": "Share now", // en
  "scheduled.cancelShort": "Cancel it", // en
  "scheduled.moved": "Update now shares {when}", // en
  "scheduled.sharedNow": "Update shared", // en
  "scheduled.cancelTitle": "Cancel this scheduled update?", // en
  "scheduled.cancelBody": "It won’t be shared. Its photo or video is deleted from Parley’s server, and nobody it mentions gets a note.", // en
  "scheduled.keep": "Keep it", // en
  "scheduled.cancelConfirm": "Cancel update", // en
  "scheduled.cancelled": "Scheduled update cancelled", // en
  "scheduled.mentionNote": "Mention in your scheduled update", // en
  "archive.title": "Archive", // en
  "archive.open_one": "Archive, {count} update kept on this device", // en
  "archive.open_other": "Archive, {count} updates kept on this device", // en
  "archive.rowSub_one": "{count} update kept on this device", // en
  "archive.rowSub_other": "{count} updates kept on this device", // en
  "archive.onlyHere": "On this device only", // en
  "archive.settings": "Archive settings", // en
  "archive.offTitle": "The archive is off on this device", // en
  "archive.offText": "New updates aren’t kept here. Turn on “Keep my updates in the archive on this device” to keep them.", // en
  "archive.emptyTitle": "Nothing in your archive yet", // en
  "archive.emptyText": "Your updates are kept here after they leave your status, on this device only.", // en
  "archive.count_one": "{count} update", // en
  "archive.count_other": "{count} updates", // en
  "archive.tile": "{what}, {date}", // en
  "archive.liveLabel": "{label}, still on your status", // en
  "archive.viewer": "Archived update", // en
  "archive.shareAgain": "Share again", // en
  "archive.delete": "Delete from archive", // en
  "archive.deleteTitle": "Delete from the archive?", // en
  "archive.deleteBody": "It’s deleted from this device. If it’s still on your status, it stays there until it expires.", // en
  "archive.gone": "That update isn’t in the archive on this device any more.", // en
  "archive.setting": "Keep my updates in the archive on this device", // en
  "archive.settingNote": "Your updates are kept on this device only, never on Parley’s server, so you can see them and share them again after they expire. Up to your latest {max}. Signing out of this browser clears them.", // en
  "archive.clear": "Clear the archive on this device", // en
  "archive.clearTitle": "Clear the archive?", // en
  "archive.clearBody_one": "{count} update kept on this device will be deleted. Your status doesn’t change.", // en
  "archive.clearBody_other": "{count} updates kept on this device will be deleted. Your status doesn’t change.", // en
  "archive.clearConfirm": "Clear", // en
  "archive.cleared": "Archive cleared", // en
};
