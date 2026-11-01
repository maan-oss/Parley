import type { Translation } from "../../types";
import type { en } from "../../ns/status";

export const bg: Translation<typeof en> = {
  privacyButton: "Поверителност на статуса",
  newText: "Нова текстова актуализация",
  "mine.title": "Моят статус",
  "mine.label_one": "Моят статус, {count} актуализация",
  "mine.label_other": "Моят статус, {count} актуализации",
  "mine.add": "Моят статус: добавете актуализация на статуса",
  "mine.summary_one": "{count} актуализация · {time}",
  "mine.summary_other": "{count} актуализации · {time}",
  "mine.tapToAdd": "Докоснете, за да добавите актуализация на статуса",
  "mine.addMore": "Добавете към моя статус",
  recent: "Последни актуализации",
  viewed: "Видени актуализации",
  muted: "Заглушени актуализации",
  "empty.title": "Още няма актуализации от вашите контакти.",
  "empty.text": "Споделете мисъл, снимка или кратко видео, за да започнете.",
  mute: "Заглуши актуализациите",
  unmute: "Включи звука на актуализациите",
  mutedToast: "Актуализациите на {name} са заглушени",
  unmutedToast: "Актуализациите на {name} отново са с включен звук",
  newUpdate: "Нова актуализация",
  "tile.photo": "актуализация със снимка",
  "tile.video": "актуализация с видео",
  "tile.label": "{name}: {what}",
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
  "story.viewsAndReactions": "{views}, {reactions}",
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
  "time.dayAt": "{day}, {time}",
  "compose.close": "Затвори без споделяне",
  "compose.emoji": "Емоджи",
  "compose.font": "Шрифт: {name}",
  "compose.backgrounds": "Фонове",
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
  "strip.yourStory": "Вашата история",
  "empty.addStory": "Добавяне на история",
  "story.replyPill": "Изпращане на съобщение",
  "story.seenBy": "Гледано от",
  "compose.tools": "Инструменти за историята",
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
