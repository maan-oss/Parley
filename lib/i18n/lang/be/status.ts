import type { Translation } from "../../types";
import type { en } from "../../ns/status";

// Updates: the status list and muting (updates.tsx), sharing a text, photo or video update (status-composer.tsx),
// the viewer, replies, reactions and viewers (status-viewer.tsx), and who sees your updates (status-privacy.tsx,
// under "privacy.*"). The tab's own name is chats.nav.updates.

export const be: Translation<typeof en> = {
  privacyButton: "Прыватнасць статусаў",
  newText: "Новы тэкставы статус",
  "mine.title": "Мой статус",
  "mine.label_one": "Мой статус, {count} абнаўленне",
  "mine.label_few": "Мой статус, {count} абнаўленні",
  "mine.label_many": "Мой статус, {count} абнаўленняў",
  "mine.label_other": "Мой статус, {count} абнаўленняў",
  "mine.add": "Мой статус: дадаць статус",
  "mine.summary_one": "{count} абнаўленне · {time}",
  "mine.summary_few": "{count} абнаўленні · {time}",
  "mine.summary_many": "{count} абнаўленняў · {time}",
  "mine.summary_other": "{count} абнаўленняў · {time}",
  "mine.tapToAdd": "Націсніце, каб дадаць статус",
  "mine.addMore": "Дадаць у мой статус",
  recent: "Апошнія абнаўленні",
  viewed: "Прагледжаныя абнаўленні",
  muted: "Адключаныя абнаўленні",
  "empty.title": "Пакуль няма абнаўленняў ад вашых кантактаў.",
  "empty.text": "Падзяліцеся думкай, фота або кароткім відэа, каб пачаць.",
  mute: "Адключыць абнаўленні",
  unmute: "Уключыць абнаўленні",
  mutedToast: "Абнаўленні: {name} адключаны",
  unmutedToast: "Абнаўленні: {name} уключаны",
  newUpdate: "Новае абнаўленне",
  "tile.photo": "абнаўленне з фота",
  "tile.video": "абнаўленне з відэа",
  "tile.label": "{name}: {what}",
  "tile.labelMany_one": "{name}: {what}, {count} абнаўленне",
  "tile.labelMany_few": "{name}: {what}, {count} абнаўленні",
  "tile.labelMany_many": "{name}: {what}, {count} абнаўленняў",
  "tile.labelMany_other": "{name}: {what}, {count} абнаўленняў",
  "tile.more": "Яшчэ для: {name}",
  "audience.contacts": "Вашы кантакты",
  "audience.except_one": "Вашы кантакты, акрамя {count} чалавека",
  "audience.except_few": "Вашы кантакты, акрамя {count} чалавек",
  "audience.except_many": "Вашы кантакты, акрамя {count} чалавек",
  "audience.except_other": "Вашы кантакты, акрамя {count} чалавек",
  "audience.only_one": "Толькі {count} чалавек",
  "audience.only_few": "Толькі {count} чалавекі",
  "audience.only_many": "Толькі {count} чалавек",
  "audience.only_other": "Толькі {count} чалавек",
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
  "story.views_few": "{count} прагляды",
  "story.views_many": "{count} праглядаў",
  "story.views_other": "{count} праглядаў",
  "story.reactions_one": "{count} рэакцыя",
  "story.reactions_few": "{count} рэакцыі",
  "story.reactions_many": "{count} рэакцый",
  "story.reactions_other": "{count} рэакцый",
  "story.viewsAndReactions": "{views}, {reactions}",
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
  "privacy.people_few": "{count} чалавекі",
  "privacy.people_many": "{count} чалавек",
  "privacy.people_other": "{count} чалавек",
  "privacy.sharedAll": "Статус падзелены з усімі вашымі кантактамі",
  "privacy.hiddenFrom": "Статус схаваны ад: {who}",
  "privacy.sharedOnly": "Статус падзелены толькі з: {who}",
  "privacy.sharedNone": "Статус ні з кім не падзелены",
  "privacy.note": "Змены дзейнічаюць і для абнаўленняў, якімі вы ўжо падзяліліся. Той, каго прапусцілі, адразу перастане іх бачыць.",
  "privacy.exceptAll": "Усе вашы кантакты будуць бачыць вашыя абнаўленні",
  "privacy.exceptCount_one": "{count} чалавек не будзе бачыць вашыя абнаўленні",
  "privacy.exceptCount_few": "{count} чалавекі не будуць бачыць вашыя абнаўленні",
  "privacy.exceptCount_many": "{count} чалавек не будуць бачыць вашыя абнаўленні",
  "privacy.exceptCount_other": "{count} чалавек не будуць бачыць вашыя абнаўленні",
  "privacy.onlyNone": "Ніхто не будзе бачыць вашыя абнаўленні",
  "privacy.onlyCount_one": "{count} чалавек будзе бачыць вашыя абнаўленні",
  "privacy.onlyCount_few": "{count} чалавекі будуць бачыць вашыя абнаўленні",
  "privacy.onlyCount_many": "{count} чалавек будуць бачыць вашыя абнаўленні",
  "privacy.onlyCount_other": "{count} чалавек будуць бачыць вашыя абнаўленні",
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
  "time.dayAt": "{day}, {time}",
  "compose.close": "Зачыніць без адпраўкі",
  "compose.emoji": "Эмодзі",
  "compose.font": "Шрыфт: {name}",
  "compose.backgrounds": "Фоны",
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
  "story.collageFrom_one": "Collage of {count} photo from {name}", // en
  "story.collageFrom_other": "Collage of {count} photos from {name}", // en
  "tile.voice": "voice update", // en
  "tile.collage": "collage update", // en
  "compose.removeLink": "Remove the link’s preview", // en
  "compose.videoSmaller": "About {size} once made smaller", // en
  "mention.list": "People to mention", // en
  "mention.add": "Mention someone", // en
  "mention.you": "Mentioned you", // en
  "mention.alert": "{name} mentioned you in their status", // en
  "mention.alertBody": "Status update", // en
  "reshare.from": "Reshared from {name}", // en
  "reshare.button": "Reshare", // en
  "reshare.failed": "That update couldn’t be opened to reshare.", // en
  "reshare.gone": "That update isn’t available any more.", // en
  "sticker.add": "Add a question or poll", // en
  "sticker.title": "Add a sticker", // en
  "sticker.editTitle": "Change the sticker", // en
  "sticker.remove": "Remove the sticker", // en
  "sticker.kind": "Sticker", // en
  "sticker.question": "Question", // en
  "sticker.poll": "Poll", // en
  "sticker.questionDefault": "Ask me anything", // en
  "sticker.questionLabel": "Your question", // en
  "sticker.questionNote": "Answers come to you as private replies in your chats. Nobody else sees them.", // en
  "sticker.pollQuestion": "Ask a question", // en
  "sticker.pollNote": "Only you see the results and who voted for what. Votes are end-to-end encrypted.", // en
  "sticker.answerPlaceholder": "Type something…", // en
  "sticker.answerLabel": "Answer {name}’s question", // en
  "sticker.answerSend": "Send answer", // en
  "sticker.answerSent": "Sent to {name}", // en
  "sticker.answersToChats": "Answers come to your chats", // en
  "sticker.votes_one": "{count} vote", // en
  "sticker.votes_other": "{count} votes", // en
  "sticker.votesFor_one": "{count} vote", // en
  "sticker.votesFor_other": "{count} votes", // en
  "sticker.noVotes": "No votes yet", // en
  "sticker.onlyOwner": "Only {name} sees the results", // en
  "sticker.results": "Poll results", // en
  "sticker.votersFor": "Who voted for {option}", // en
  "sticker.voted": "You voted for {option}", // en
  "voice.title": "New voice update", // en
  "voice.record": "Record a voice update", // en
  "voice.prompt": "Say something", // en
  "voice.hint": "Up to {max} seconds", // en
  "voice.start": "Start recording", // en
  "voice.stop": "Stop recording", // en
  "voice.recording": "Recording…", // en
  "voice.ready": "Listen back, then share", // en
  "voice.again": "Record again", // en
  "voice.play": "Play", // en
  "voice.pause": "Pause", // en
  "voice.share": "Share voice update", // en
  "collage.open": "Make a collage", // en
  "collage.title": "New collage", // en
  "collage.layouts": "Layouts", // en
  "collage.layout.2-cols": "Side by side", // en
  "collage.layout.2-rows": "One above the other", // en
  "collage.layout.3-top": "One big, two below", // en
  "collage.layout.3-rows": "Three rows", // en
  "collage.layout.3-side": "One tall, two beside it", // en
  "collage.layout.4-grid": "Grid of four", // en
  "collage.layout.4-top": "One big, three below", // en
  "collage.layout.4-rows": "Four rows", // en
  "collage.layout.5-split": "Two above, three below", // en
  "collage.layout.5-top": "One big, four below", // en
  "collage.layout.6-grid": "Two across, three down", // en
  "collage.layout.6-tall": "Three across, two down", // en
  "collage.photo": "Photo {n} of {count}", // en
  "collage.swap": "Swap with the next photo", // en
  "collage.remove": "Take this photo out", // en
  "collage.add": "Add photos", // en
  "collage.share": "Share collage", // en
  "collage.tooMany": "A collage can have up to {max} photos.", // en
  "collage.needTwo": "Pick {min} to {max} photos for a collage.", // en
  "sticker.onlyYou": "Only you will see the results", // en
  "strip.yourStory": "Ваша гісторыя",
  "empty.addStory": "Дадаць гісторыю",
  "story.replyPill": "Адправіць паведамленне",
  "story.seenBy": "Праглядзелі",
  "compose.tools": "Інструменты гісторыі",
  "music.title": "Music", // en
  "music.add": "Add music", // en
  "music.change": "Music: {title}. Change it", // en
  "music.remove": "Remove music", // en
  "music.choose": "Choose a song", // en
  "music.chooseNote": "From the music on your phone or computer. The 15 seconds you pick play with your update.", // en
  "music.tooBig": "That file is too big. Choose a song under 60 MB.", // en
  "music.unreadable": "That file can’t be played. Choose another song.", // en
  "music.listen": "Listen", // en
  "music.stop": "Stop", // en
  "music.part": "The part of the song that plays", // en
  "music.dragNote": "Drag along the song to pick the 15 seconds that play.", // en
  "music.another": "Choose another", // en
};
