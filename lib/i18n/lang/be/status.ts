import type { Translation } from "../../types";
import type { en } from "../../ns/status";

// Updates: the status list and muting (updates.tsx), sharing a text, photo or video update (status-composer.tsx),
// the viewer, replies, reactions and viewers (status-viewer.tsx), and who sees your updates (status-privacy.tsx,
// under "privacy.*"). The tab's own name is chats.nav.updates.

export const be: Translation<typeof en> = {
  "privacyButton": "Прыватнасць статусаў",
  "newText": "Новы тэкставы статус",
  "mine.title": "Мой статус",
  "mine.label_one": "Мой статус, {count} абнаўленне",
  "mine.label_other": "Мой статус, {count} абнаўленняў",
  "mine.label_few": "Мой статус, {count} абнаўленні",
  "mine.label_many": "Мой статус, {count} абнаўленняў",
  "mine.add": "Мой статус: дадаць статус",
  "mine.summary_one": "{count} абнаўленне · {time}",
  "mine.summary_other": "{count} абнаўленняў · {time}",
  "mine.summary_few": "{count} абнаўленні · {time}",
  "mine.summary_many": "{count} абнаўленняў · {time}",
  "mine.tapToAdd": "Націсніце, каб дадаць статус",
  "mine.addMore": "Дадаць у мой статус",
  "recent": "Апошнія абнаўленні",
  "viewed": "Прагледжаныя абнаўленні",
  "muted": "Адключаныя абнаўленні",
  "empty.title": "Пакуль няма абнаўленняў ад вашых кантактаў",
  "empty.text": "Падзяліцеся думкай, фота або кароткім відэа, каб пачаць.",
  "mute": "Адключыць абнаўленні",
  "unmute": "Уключыць абнаўленні",
  "mutedToast": "Абнаўленні: {name} адключаны",
  "unmutedToast": "Абнаўленні: {name} уключаны",
  "newUpdate": "Новае абнаўленне",
  "tile.photo": "абнаўленне з фота",
  "tile.video": "абнаўленне з відэа",
  "tile.label": "{name}: {what}", // en
  "tile.labelMany_one": "{name}: {what}, {count} абнаўленне",
  "tile.labelMany_other": "{name}: {what}, {count} абнаўленняў",
  "tile.labelMany_few": "{name}: {what}, {count} абнаўленні",
  "tile.labelMany_many": "{name}: {what}, {count} абнаўленняў",
  "tile.more": "Яшчэ для: {name}",
  "audience.contacts": "Вашы кантакты",
  "audience.except_one": "Вашы кантакты, акрамя {count} чалавека",
  "audience.except_other": "Вашы кантакты, акрамя {count} чалавек",
  "audience.except_few": "Вашы кантакты, акрамя {count} чалавек",
  "audience.except_many": "Вашы кантакты, акрамя {count} чалавек",
  "audience.only_one": "Толькі {count} чалавек",
  "audience.only_other": "Толькі {count} чалавек",
  "audience.only_few": "Толькі {count} чалавекі",
  "audience.only_many": "Толькі {count} чалавек",
  "audience.noOne": "Пакуль ніхто",
  "audience.change": "Змяніць",
  "compose.videoType": "Падзяліцеся відэа ў фармаце MP4, WebM або QuickTime.",
  "compose.videoSize": "Відэа ў статусах можа быць да {size}.",
  "compose.lengthUnknown": "Не ўдалося вызначыць даўжыню гэтага відэа.",
  "compose.tooLong": "Відэа ў статусах можа доўжыцца да {max} секунд. Гэта — {length}.",
  "compose.unreadable": "Не ўдалося прачытаць гэты файл.",
  "compose.failed": "Не ўдалося падзяліцца гэтым абнаўленнем. Паспрабуйце яшчэ раз.",
  "compose.photoAlt": "Фота, якім падзеліцца",
  "compose.videoAlt": "Відэа, якім падзеліцца",
  "compose.captionPlaceholder": "Дадайце подпіс",
  "compose.caption": "Подпіс",
  "compose.sharing": "Дзелімся…",
  "compose.shareVideo": "Падзяліцца відэа",
  "compose.sharePhoto": "Падзяліцца фота",
  "compose.placeholder": "Напішыце статус",
  "compose.textLabel": "Тэкст статусу",
  "compose.share": "Падзяліцца абнаўленнем",
  "compose.photoOrVideo": "Фота або відэа",
  "story.label": "Абнаўленне: {name}",
  "story.reacted": "Вы адрэагавалі {emoji} на абнаўленне: {name}",
  "story.replySent": "Адказ адпраўлены: {name}",
  "story.paused": "Паўза",
  "story.play": "Прайграць",
  "story.pause": "Паўза",
  "story.mute": "Выключыць гук",
  "story.unmute": "Уключыць гук",
  "story.delete": "Выдаліць абнаўленне",
  "story.close": "Закрыць абнаўленні",
  "story.photoFrom": "Фота ад: {name}",
  "story.videoFrom": "Відэа ад: {name}",
  "story.playVideo": "Прайграць відэа",
  "story.previous": "Папярэдняе абнаўленне",
  "story.next": "Наступнае абнаўленне",
  "story.noViews": "Праглядаў пакуль няма",
  "story.views_one": "{count} прагляд",
  "story.views_other": "{count} праглядаў",
  "story.views_few": "{count} прагляды",
  "story.views_many": "{count} праглядаў",
  "story.reactions_one": "{count} рэакцыя",
  "story.reactions_other": "{count} рэакцый",
  "story.reactions_few": "{count} рэакцыі",
  "story.reactions_many": "{count} рэакцый",
  "story.viewsAndReactions": "{views}, {reactions}", // en
  "story.quick": "Хуткія рэакцыі",
  "story.reactWith": "Рэагаваць: {emoji}",
  "story.moreReactions": "Яшчэ рэакцыі",
  "story.reactTo": "Рэагаваць на абнаўленне",
  "story.reactToMine": "Рэагаваць на абнаўленне (вы адрэагавалі {emoji})",
  "story.replyTo": "Адказаць: {name}",
  "story.replyLabel": "Адказаць на абнаўленне",
  "story.sendReply": "Адправіць адказ",
  "story.deleteTitle": "Выдаліць гэта абнаўленне?",
  "story.deleteBody": "Яно знікне адразу для ўсіх, хто можа яго бачыць. Адказы, якія ўжо адпраўлены, застануцца ў іх чатах.",
  "story.deleted": "Абнаўленне выдалена",
  "viewers.title_one": "Прагледжана: {count}",
  "viewers.title_other": "Прагледжана: {count}",
  "viewers.views": "Прагляды",
  "viewers.reactions": "Рэакцыі",
  "viewers.none": "Яго пакуль ніхто не бачыў.",
  "viewers.reacted": "Рэакцыя {emoji}",
  "privacy.title": "Статус",
  "privacy.question": "Хто можа бачыць мае абнаўленні статусу",
  "privacy.contactsSub": "Усе, з кім вы пішаце або каму тэлефанавалі",
  "privacy.except": "Мае кантакты, акрамя…",
  "privacy.exceptSub": "Схавана ад: {who}",
  "privacy.exceptEmpty": "Выберыце, хто не будзе бачыць вашыя абнаўленні",
  "privacy.only": "Дзяліцца толькі з…",
  "privacy.onlySub": "Падзелена з: {who}",
  "privacy.onlyEmpty": "Выберыце, хто будзе бачыць вашыя абнаўленні",
  "privacy.people_one": "{count} чалавек",
  "privacy.people_other": "{count} чалавек",
  "privacy.people_few": "{count} чалавекі",
  "privacy.people_many": "{count} чалавек",
  "privacy.sharedAll": "Статус падзелены з усімі вашымі кантактамі",
  "privacy.hiddenFrom": "Статус схаваны ад: {who}",
  "privacy.sharedOnly": "Статус падзелены толькі з: {who}",
  "privacy.sharedNone": "Статус ні з кім не падзелены",
  "privacy.note": "Змены дзейнічаюць і для абнаўленняў, якімі вы ўжо падзяліліся. Той, каго прапусцілі, адразу перастане іх бачыць.",
  "privacy.exceptAll": "Усе вашы кантакты будуць бачыць вашыя абнаўленні",
  "privacy.exceptCount_one": "{count} чалавек не будзе бачыць вашыя абнаўленні",
  "privacy.exceptCount_other": "{count} чалавек не будуць бачыць вашыя абнаўленні",
  "privacy.exceptCount_few": "{count} чалавекі не будуць бачыць вашыя абнаўленні",
  "privacy.exceptCount_many": "{count} чалавек не будуць бачыць вашыя абнаўленні",
  "privacy.onlyNone": "Ніхто не будзе бачыць вашыя абнаўленні",
  "privacy.onlyCount_one": "{count} чалавек будзе бачыць вашыя абнаўленні",
  "privacy.onlyCount_other": "{count} чалавек будуць бачыць вашыя абнаўленні",
  "privacy.onlyCount_few": "{count} чалавекі будуць бачыць вашыя абнаўленні",
  "privacy.onlyCount_many": "{count} чалавек будуць бачыць вашыя абнаўленні",
  "privacy.hideFrom": "Схаваць статус ад…",
  "privacy.shareWith": "Падзяліцца статусам з…",
  "privacy.search": "Пошук у кантактах",
  "privacy.loading": "Загружаем вашы кантакты…",
  "privacy.noContacts": "Кантактаў пакуль няма. Людзі становяцца вашымі кантактамі, калі вы дзеліцеся з імі чатам або групай, або тэлефануеце ім.",
  "privacy.noMatch": "Ніводзін кантакт не адпавядае.",
  "mine.sending": "Адпраўляем… {percent}",
  "mine.failed": "Не ўдалося адправіць. Націсніце, каб паспрабаваць яшчэ раз",
  "mine.retryLabel": "Мой статус: абнаўленне не адправілася. Паспрабуйце яшчэ раз",
  "mine.discard": "Адкінуць абнаўленне, якое не адправілася",
  "time.justNow": "Толькі што",
  "time.dayAt": "{day}, {time}", // en
  "compose.close": "Зачыніць без адпраўкі",
  "compose.emoji": "Эмодзі",
  "compose.font": "Шрыфт: {name}",
  "compose.backgrounds": "Фоны",
  "bg.teal": "Бірузовы",
  "bg.green": "Зялёны",
  "bg.blue": "Сіні",
  "bg.indigo": "Індыга",
  "bg.violet": "Фіялкавы",
  "bg.magenta": "Пурпурны",
  "bg.rose": "Ружовы",
  "bg.coral": "Каралавы",
  "bg.orange": "Аранжавы",
  "bg.amber": "Бурштынавы",
  "bg.slate": "Шыферны",
  "bg.midnight": "Цёмна-сіні",
  "bg.cream": "Крэмавы",
  "compose.audience": "Хто гэта бачыць: {audience}",
  "compose.tooLongTitle": "Гэта відэа доўжыцца {length}",
  "compose.tooLongText": "Відэа ў статусах можа доўжыцца да {max} секунд. Выберыце карацейшы ўрывак.",
  "compose.chooseAnother": "Выберыце іншае відэа",
  "font.sans": "Просты",
  "font.serif": "З засечкамі",
  "font.hand": "Рукапісны",
  "font.condensed": "Вузкі",
  "font.mono": "Машынапіс",
  "story.more": "Яшчэ параметры",
  "story.message": "Напісаць: {name}",
  "story.collageFrom_one": "Калаж з {count} фота ад {name}",
  "story.collageFrom_other": "Калаж з {count} фота ад {name}",
  "story.collageFrom_few": "Калаж з {count} фота ад {name}",
  "story.collageFrom_many": "Калаж з {count} фота ад {name}",
  "tile.voice": "галасавое абнаўленне",
  "tile.collage": "абнаўленне-калаж",
  "compose.removeLink": "Выдаліць папярэдні прагляд спасылкі",
  "compose.videoSmaller": "Каля {size} пасля сціскання",
  "mention.list": "Людзі для згадвання",
  "mention.add": "Згадаць каго-небудзь",
  "mention.you": "Згадалі вас",
  "mention.alert": "{name} згадаў(-ла) вас у сваім статусе",
  "mention.alertBody": "Абнаўленне статусу",
  "reshare.from": "Перапублікавана: {name}",
  "reshare.button": "Перапублікаваць",
  "reshare.failed": "Не ўдалося адкрыць гэтае абнаўленне, каб перапублікаваць яго.",
  "reshare.gone": "Гэтае абнаўленне больш недаступнае.",
  "sticker.add": "Дадаць пытанне або апытанне",
  "sticker.title": "Дадаць стыкер",
  "sticker.editTitle": "Змяніць стыкер",
  "sticker.remove": "Выдаліць стыкер",
  "sticker.kind": "Стыкер",
  "sticker.question": "Пытанне",
  "sticker.poll": "Апытанне",
  "sticker.questionDefault": "Пытайце мяне пра што заўгодна",
  "sticker.questionLabel": "Ваша пытанне",
  "sticker.questionNote": "Адказы прыходзяць вам асабістымі паведамленнямі ў чатах. Больш іх ніхто не бачыць.",
  "sticker.pollQuestion": "Задайце пытанне",
  "sticker.pollNote": "Вынікі і тое, хто за што прагаласаваў, бачыце толькі вы. Галасы маюць скразное шыфраванне.",
  "sticker.answerPlaceholder": "Напішыце што-небудзь…",
  "sticker.answerLabel": "Адказаць на пытанне: {name}",
  "sticker.answerSend": "Адправіць адказ",
  "sticker.answerSent": "Адпраўлена: {name}",
  "sticker.answersToChats": "Адказы прыходзяць у вашы чаты",
  "sticker.votes_one": "{count} голас",
  "sticker.votes_other": "{count} голасу",
  "sticker.votes_few": "{count} галасы",
  "sticker.votes_many": "{count} галасоў",
  "sticker.votesFor_one": "{count} голас",
  "sticker.votesFor_other": "{count} голасу",
  "sticker.votesFor_few": "{count} галасы",
  "sticker.votesFor_many": "{count} галасоў",
  "sticker.noVotes": "Галасоў пакуль няма",
  "sticker.onlyOwner": "Вынікі бачыць толькі {name}",
  "sticker.onlyYou": "Вынікі будзеце бачыць толькі вы",
  "sticker.results": "Вынікі апытання",
  "sticker.votersFor": "Хто прагаласаваў за «{option}»",
  "sticker.voted": "Вы прагаласавалі за «{option}»",
  "voice.title": "Новае галасавое абнаўленне",
  "voice.record": "Запісаць галасавое абнаўленне",
  "voice.prompt": "Скажыце што-небудзь",
  "voice.hint": "Да {max} секунд",
  "voice.start": "Пачаць запіс",
  "voice.stop": "Спыніць запіс",
  "voice.recording": "Ідзе запіс…",
  "voice.ready": "Праслухайце, а потым падзяліцеся",
  "voice.again": "Запісаць яшчэ раз",
  "voice.play": "Прайграць",
  "voice.pause": "Паўза",
  "voice.share": "Падзяліцца галасавым абнаўленнем",
  "collage.open": "Стварыць калаж",
  "collage.title": "Новы калаж",
  "collage.layouts": "Макеты",
  "collage.layout.2-cols": "Побач",
  "collage.layout.2-rows": "Адно над другім",
  "collage.layout.3-top": "Адно вялікае, два ўнізе",
  "collage.layout.3-rows": "Тры радкі",
  "collage.layout.3-side": "Адно высокае, два збоку",
  "collage.layout.4-grid": "Сетка з чатырох",
  "collage.layout.4-top": "Адно вялікае, тры ўнізе",
  "collage.layout.4-rows": "Чатыры радкі",
  "collage.layout.5-split": "Два зверху, тры ўнізе",
  "collage.layout.5-top": "Адно вялікае, чатыры ўнізе",
  "collage.layout.6-grid": "Два ў шырыню, тры ўніз",
  "collage.layout.6-tall": "Тры ў шырыню, два ўніз",
  "collage.photo": "Фота {n} з {count}",
  "collage.swap": "Памяняць месцамі з наступным фота",
  "collage.remove": "Прыбраць гэта фота",
  "collage.add": "Дадаць фота",
  "collage.share": "Падзяліцца калажам",
  "collage.tooMany": "У калажы можа быць не больш за {max} фота.",
  "collage.needTwo": "Абярыце ад {min} да {max} фота для калажа.",
  "strip.yourStory": "Ваша гісторыя",
  "empty.addStory": "Дадаць гісторыю",
  "story.replyPill": "Адправіць паведамленне",
  "story.seenBy": "Праглядзелі",
  "compose.tools": "Інструменты гісторыі",
  "music.title": "Музыка",
  "music.add": "Дадаць музыку",
  "music.change": "Музыка: {title}. Змяніць",
  "music.remove": "Выдаліць музыку",
  "music.choose": "Выберыце песню",
  "music.chooseNote": "З музыкі на вашым тэлефоне або кампутары. 15 секунд, якія вы абярэце, будуць гучаць разам з вашым абнаўленнем.",
  "music.tooBig": "Файл занадта вялікі. Выберыце песню менш за 60 МБ.",
  "music.unreadable": "Гэты файл нельга прайграць. Выберыце іншую песню.",
  "music.listen": "Праслухаць",
  "music.stop": "Спыніць",
  "music.part": "Фрагмент песні, які будзе гучаць",
  "music.dragNote": "Правядзіце па песні, каб выбраць 15 секунд, якія будуць гучаць.",
  "music.another": "Выбраць іншую",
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
