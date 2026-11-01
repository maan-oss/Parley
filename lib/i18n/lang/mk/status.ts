import type { Translation } from "../../types";
import type { en } from "../../ns/status";

export const mk: Translation<typeof en> = {
  privacyButton: "Приватност на новостите",
  newText: "Нова текстуална новост",
  "mine.title": "Мојата новост",
  "mine.label_one": "Мојата новост, {count} новост",
  "mine.label_other": "Мојата новост, {count} новости",
  "mine.add": "Мојата новост: додај новост",
  "mine.summary_one": "{count} новост · {time}",
  "mine.summary_other": "{count} новости · {time}",
  "mine.tapToAdd": "Допрете за да додадете новост",
  "mine.addMore": "Додај во мојата новост",
  recent: "Неодамнешни новости",
  viewed: "Видени новости",
  muted: "Исклучени новости",
  "empty.title": "Сè уште нема новости од вашите контакти.",
  "empty.text": "Споделете мисла, фотографија или кратко видео за да започнете.",
  mute: "Исклучи новости",
  unmute: "Вклучи новости",
  mutedToast: "Новостите на {name} се исклучени",
  unmutedToast: "Новостите на {name} се вклучени",
  newUpdate: "Нова новост",
  "tile.photo": "новост со фотографија",
  "tile.video": "новост со видео",
  "tile.label": "{name}: {what}",
  "tile.labelMany_one": "{name}: {what}, {count} новост",
  "tile.labelMany_other": "{name}: {what}, {count} новости",
  "tile.more": "Повеќе за {name}",
  "audience.contacts": "Вашите контакти",
  "audience.except_one": "Вашите контакти, освен {count} лице",
  "audience.except_other": "Вашите контакти, освен {count} лица",
  "audience.only_one": "Само {count} лице",
  "audience.only_other": "Само {count} лица",
  "audience.noOne": "Никој за сега",
  "audience.change": "Промени",
  "compose.videoType": "Споделете видео во MP4, WebM или QuickTime.",
  "compose.videoSize": "Видеата во новости може да бидат до {size}.",
  "compose.lengthUnknown": "Должината на тоа видео не можеше да се прочита.",
  "compose.tooLong": "Видеата во новости може да траат до {max} секунди. Ова трае {length}.",
  "compose.unreadable": "Таа датотека не можеше да се прочита.",
  "compose.failed": "Таа новост не можеше да се сподели. Обидете се повторно.",
  "compose.photoAlt": "Фотографијата за споделување",
  "compose.videoAlt": "Видеото за споделување",
  "compose.captionPlaceholder": "Додајте наслов",
  "compose.caption": "Наслов",
  "compose.sharing": "Се споделува…",
  "compose.shareVideo": "Сподели видео",
  "compose.sharePhoto": "Сподели фотографија",
  "compose.placeholder": "Напишете статус",
  "compose.textLabel": "Текст на статусот",
  "compose.share": "Сподели новост",
  "compose.photoOrVideo": "Фотографија или видео",
  "story.label": "Новост на {name}",
  "story.reacted": "Реагиравте со {emoji} на новоста на {name}",
  "story.replySent": "Одговорот е испратен до {name}",
  "story.paused": "Паузирано",
  "story.play": "Пушти",
  "story.pause": "Паузирај",
  "story.mute": "Исклучи звук",
  "story.unmute": "Вклучи звук",
  "story.delete": "Избриши новост",
  "story.close": "Затвори новости",
  "story.photoFrom": "Фотографија од {name}",
  "story.videoFrom": "Видео од {name}",
  "story.playVideo": "Пушти видео",
  "story.previous": "Претходна новост",
  "story.next": "Следна новост",
  "story.noViews": "Сè уште нема прегледи",
  "story.views_one": "{count} преглед",
  "story.views_other": "{count} прегледи",
  "story.reactions_one": "{count} реакција",
  "story.reactions_other": "{count} реакции",
  "story.viewsAndReactions": "{views}, {reactions}",
  "story.quick": "Брзи реакции",
  "story.reactWith": "Реагирај со {emoji}",
  "story.moreReactions": "Повеќе реакции",
  "story.reactTo": "Реагирај на новоста",
  "story.reactToMine": "Реагирај на новоста (реагиравте со {emoji})",
  "story.replyTo": "Одговори на {name}",
  "story.replyLabel": "Одговори на новоста",
  "story.sendReply": "Испрати одговор",
  "story.deleteTitle": "Да се избрише оваа новост?",
  "story.deleteBody": "Исчезнува веднаш за сите што можат да ја видат. Одговорите што веќе се испратени остануваат во нивните разговори.",
  "story.deleted": "Новоста е избришана",
  "viewers.title_one": "Видено од {count}",
  "viewers.title_other": "Видено од {count}",
  "viewers.views": "Прегледи",
  "viewers.reactions": "Реакции",
  "viewers.none": "Никој сè уште не ја видел оваа новост.",
  "viewers.reacted": "Реагираше со {emoji}",
  "privacy.title": "Статус",
  "privacy.question": "Кој може да ги гледа моите новости",
  "privacy.contactsSub": "Сите со кои разговарате или сте повикувале",
  "privacy.except": "Моите контакти, освен…",
  "privacy.exceptSub": "Скриено од {who}",
  "privacy.exceptEmpty": "Изберете кој нема да ги гледа вашите новости",
  "privacy.only": "Сподели само со…",
  "privacy.onlySub": "Споделено со {who}",
  "privacy.onlyEmpty": "Изберете кој ги гледа вашите новости",
  "privacy.people_one": "{count} лице",
  "privacy.people_other": "{count} лица",
  "privacy.sharedAll": "Статусот е споделен со сите ваши контакти",
  "privacy.hiddenFrom": "Статусот е скриен од {who}",
  "privacy.sharedOnly": "Статусот е споделен само со {who}",
  "privacy.sharedNone": "Статусот не е споделен со никого",
  "privacy.note": "Промените важат и за новостите што веќе сте ги споделиле. Некој што е исклучен веднаш престанува да ги гледа.",
  "privacy.exceptAll": "Сите ваши контакти ќе ги гледаат вашите новости",
  "privacy.exceptCount_one": "{count} лице нема да ги гледа вашите новости",
  "privacy.exceptCount_other": "{count} лица нема да ги гледаат вашите новости",
  "privacy.onlyNone": "Никој нема да ги гледа вашите новости",
  "privacy.onlyCount_one": "{count} лице ќе ги гледа вашите новости",
  "privacy.onlyCount_other": "{count} лица ќе ги гледаат вашите новости",
  "privacy.hideFrom": "Скриј статус од…",
  "privacy.shareWith": "Сподели статус со…",
  "privacy.search": "Пребарајте ги вашите контакти",
  "privacy.loading": "Се вчитуваат вашите контакти…",
  "privacy.noContacts": "Сè уште нема контакти. Луѓето стануваат ваши контакти кога ќе споделите разговор или група, или ќе ги повикате.",
  "privacy.noMatch": "Ниеден контакт не одговара на тоа.",
  "mine.sending": "Се испраќа… {percent}",
  "mine.failed": "Не можеше да се испрати. Допрете за да се обидете повторно",
  "mine.retryLabel": "Мојот статус: новоста не беше испратена. Обидете се повторно",
  "mine.discard": "Отфрли ја новоста што не беше испратена",
  "time.justNow": "Управо сега",
  "time.dayAt": "{day}, {time}",
  "compose.close": "Затвори без споделување",
  "compose.emoji": "Емоџи",
  "compose.font": "Фонт: {name}",
  "compose.backgrounds": "Позадини",
  "compose.audience": "Кој може да го види ова: {audience}",
  "compose.tooLongTitle": "Ова видео трае {length}",
  "compose.tooLongText": "Видеата во новости може да траат до {max} секунди. Изберете пократок клип.",
  "compose.chooseAnother": "Изберете друго видео",
  "font.sans": "Чист",
  "font.serif": "Серифен",
  "font.hand": "Ракопис",
  "font.condensed": "Збиен",
  "font.mono": "Машина за пишување",
  "story.more": "Повеќе опции",
  "story.message": "Порака до {name}",
  "bg.teal": "Тиркизна",
  "bg.green": "Зелена",
  "bg.blue": "Сина",
  "bg.indigo": "Индиго",
  "bg.violet": "Виолетова",
  "bg.magenta": "Магента",
  "bg.rose": "Розова",
  "bg.coral": "Корална",
  "bg.orange": "Портокалова",
  "bg.amber": "Килибарна",
  "bg.slate": "Сиво-сина",
  "bg.midnight": "Полноќ",
  "bg.cream": "Крем",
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
  "strip.yourStory": "Твојата приказна",
  "empty.addStory": "Додај приказна",
  "story.replyPill": "Испрати порака",
  "story.seenBy": "Погледнале",
  "compose.tools": "Алатки за приказната",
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
