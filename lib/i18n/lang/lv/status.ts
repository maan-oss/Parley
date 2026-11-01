import type { Translation } from "../../types";
import type { en } from "../../ns/status";

export const lv: Translation<typeof en> = {
  privacyButton: "Statusa konfidencialitāte",
  newText: "Jauns teksta atjauninājums",
  "mine.title": "Mans statuss",
  "mine.label_one": "Mans statuss, {count} atjauninājums",
  "mine.label_zero": "Mans statuss, {count} atjauninājumu",
  "mine.label_other": "Mans statuss, {count} atjauninājumi",
  "mine.add": "Mans statuss: pievienot statusa atjauninājumu",
  "mine.summary_one": "{count} atjauninājums · {time}",
  "mine.summary_zero": "{count} atjauninājumu · {time}",
  "mine.summary_other": "{count} atjauninājumi · {time}",
  "mine.tapToAdd": "Pieskarieties, lai pievienotu statusa atjauninājumu",
  "mine.addMore": "Pievienot manam statusam",
  recent: "Jaunākie atjauninājumi",
  viewed: "Skatītie atjauninājumi",
  muted: "Izslēgtie atjauninājumi",
  "empty.title": "Vēl nav atjauninājumu no jūsu kontaktiem.",
  "empty.text": "Lai sāktu, kopīgojiet domu, fotoattēlu vai īsu video.",
  mute: "Izslēgt atjauninājumus",
  unmute: "Ieslēgt atjauninājumus",
  mutedToast: "Atjauninājumi izslēgti: {name}",
  unmutedToast: "Atjauninājumi ieslēgti: {name}",
  newUpdate: "Jauns atjauninājums",
  "tile.photo": "fotoattēla atjauninājums",
  "tile.video": "video atjauninājums",
  "tile.label": "{name}: {what}",
  "tile.labelMany_one": "{name}: {what}, {count} atjauninājums",
  "tile.labelMany_zero": "{name}: {what}, {count} atjauninājumu",
  "tile.labelMany_other": "{name}: {what}, {count} atjauninājumi",
  "tile.more": "Vairāk no: {name}",
  "audience.contacts": "Jūsu kontakti",
  "audience.except_one": "Jūsu kontakti, izņemot {count} cilvēku",
  "audience.except_zero": "Jūsu kontakti, izņemot {count} cilvēku",
  "audience.except_other": "Jūsu kontakti, izņemot {count} cilvēkus",
  "audience.only_one": "Tikai {count} cilvēks",
  "audience.only_zero": "Tikai {count} cilvēku",
  "audience.only_other": "Tikai {count} cilvēki",
  "audience.noOne": "Vēl neviens",
  "audience.change": "Mainīt",
  "compose.videoType": "Kopīgojiet MP4, WebM vai QuickTime video.",
  "compose.videoSize": "Video atjauninājumi var būt līdz {size}.",
  "compose.lengthUnknown": "Šī video garumu nevarēja nolasīt.",
  "compose.tooLong": "Video atjauninājumi var ilgt ne vairāk kā {max} sekundes. Šis ilgst {length}.",
  "compose.unreadable": "Šo failu nevarēja nolasīt.",
  "compose.failed": "Šo atjauninājumu nevarēja kopīgot. Mēģiniet vēlreiz.",
  "compose.photoAlt": "Kopīgojamais fotoattēls",
  "compose.videoAlt": "Kopīgojamais video",
  "compose.captionPlaceholder": "Pievienot parakstu",
  "compose.caption": "Paraksts",
  "compose.sharing": "Kopīgo…",
  "compose.shareVideo": "Kopīgot video",
  "compose.sharePhoto": "Kopīgot fotoattēlu",
  "compose.placeholder": "Rakstiet statusu",
  "compose.textLabel": "Statusa teksts",
  "compose.share": "Kopīgot atjauninājumu",
  "compose.photoOrVideo": "Fotoattēls vai video",
  "story.label": "Atjauninājums: {name}",
  "story.reacted": "Jūs reaģējāt ar {emoji} uz atjauninājumu: {name}",
  "story.replySent": "Atbilde nosūtīta: {name}",
  "story.paused": "Apturēts",
  "story.play": "Atskaņot",
  "story.pause": "Pauzēt",
  "story.mute": "Izslēgt skaņu",
  "story.unmute": "Ieslēgt skaņu",
  "story.delete": "Dzēst atjauninājumu",
  "story.close": "Aizvērt atjauninājumus",
  "story.photoFrom": "Fotoattēls: {name}",
  "story.videoFrom": "Video: {name}",
  "story.playVideo": "Atskaņot video",
  "story.previous": "Iepriekšējais atjauninājums",
  "story.next": "Nākamais atjauninājums",
  "story.noViews": "Vēl nav skatījumu",
  "story.views_one": "{count} skatījums",
  "story.views_zero": "{count} skatījumu",
  "story.views_other": "{count} skatījumi",
  "story.reactions_one": "{count} reakcija",
  "story.reactions_zero": "{count} reakciju",
  "story.reactions_other": "{count} reakcijas",
  "story.viewsAndReactions": "{views}, {reactions}",
  "story.quick": "Ātrās reakcijas",
  "story.reactWith": "Reaģēt ar {emoji}",
  "story.moreReactions": "Vairāk reakciju",
  "story.reactTo": "Reaģēt uz atjauninājumu",
  "story.reactToMine": "Reaģēt uz atjauninājumu (jūs reaģējāt ar {emoji})",
  "story.replyTo": "Atbildēt: {name}",
  "story.replyLabel": "Atbildēt uz atjauninājumu",
  "story.sendReply": "Nosūtīt atbildi",
  "story.deleteTitle": "Vai dzēst šo atjauninājumu?",
  "story.deleteBody": "Tas uzreiz pazudīs visiem, kas to var redzēt. Jau nosūtītās atbildes paliks tērzēšanās.",
  "story.deleted": "Atjauninājums dzēsts",
  "viewers.title_one": "Skatīja {count} cilvēks",
  "viewers.title_zero": "Skatīja {count} cilvēku",
  "viewers.title_other": "Skatīja {count} cilvēki",
  "viewers.views": "Skatījumi",
  "viewers.reactions": "Reakcijas",
  "viewers.none": "Neviens vēl nav skatījis šo atjauninājumu.",
  "viewers.reacted": "Reaģēja {emoji}",
  "privacy.title": "Statuss",
  "privacy.question": "Kas var redzēt manus statusa atjauninājumus",
  "privacy.contactsSub": "Ikviens, ar ko jūs tērzējat vai esat zvanījis",
  "privacy.except": "Mani kontakti, izņemot…",
  "privacy.exceptSub": "Paslēpts: {who}",
  "privacy.exceptEmpty": "Izvēlieties, kas neredzēs jūsu atjauninājumus",
  "privacy.only": "Kopīgot tikai ar…",
  "privacy.onlySub": "Kopīgots ar: {who}",
  "privacy.onlyEmpty": "Izvēlieties, kas redz jūsu atjauninājumus",
  "privacy.people_one": "{count} cilvēks",
  "privacy.people_zero": "{count} cilvēku",
  "privacy.people_other": "{count} cilvēki",
  "privacy.sharedAll": "Statuss kopīgots ar visiem jūsu kontaktiem",
  "privacy.hiddenFrom": "Statuss paslēpts: {who}",
  "privacy.sharedOnly": "Statuss kopīgots tikai ar: {who}",
  "privacy.sharedNone": "Statuss nav kopīgots ar nevienu",
  "privacy.note": "Izmaiņas attiecas arī uz jau kopīgotajiem atjauninājumiem. Ikviens, kas nav iekļauts, uzreiz pārtrauks tos redzēt.",
  "privacy.exceptAll": "Visi jūsu kontakti redzēs jūsu atjauninājumus",
  "privacy.exceptCount_one": "{count} cilvēks neredzēs jūsu atjauninājumus",
  "privacy.exceptCount_zero": "{count} cilvēku neredzēs jūsu atjauninājumus",
  "privacy.exceptCount_other": "{count} cilvēki neredzēs jūsu atjauninājumus",
  "privacy.onlyNone": "Neviens neredzēs jūsu atjauninājumus",
  "privacy.onlyCount_one": "{count} cilvēks redzēs jūsu atjauninājumus",
  "privacy.onlyCount_zero": "{count} cilvēku redzēs jūsu atjauninājumus",
  "privacy.onlyCount_other": "{count} cilvēki redzēs jūsu atjauninājumus",
  "privacy.hideFrom": "Paslēpt statusu no…",
  "privacy.shareWith": "Kopīgot statusu ar…",
  "privacy.search": "Meklēt kontaktos",
  "privacy.loading": "Ielādē jūsu kontaktus…",
  "privacy.noContacts": "Vēl nav kontaktu. Cilvēki kļūst par jūsu kontaktiem, kad kopīgojat ar tiem tērzēšanu vai grupu vai zvanāt tiem.",
  "privacy.noMatch": "Neviens kontakts neatbilst.",
  "mine.sending": "Sūta… {percent}",
  "mine.failed": "Nevarēja nosūtīt. Pieskarieties, lai mēģinātu vēlreiz",
  "mine.retryLabel": "Mans statuss: atjauninājums netika nosūtīts. Mēģiniet vēlreiz",
  "mine.discard": "Atmest atjauninājumu, kas netika nosūtīts",
  "time.justNow": "Tikko",
  "time.dayAt": "{day}, {time}",
  "compose.close": "Aizvērt, nekopīgojot",
  "compose.emoji": "Emocijzīmes",
  "compose.font": "Fonts: {name}",
  "compose.backgrounds": "Fons",
  "compose.audience": "Kas to var redzēt: {audience}",
  "compose.tooLongTitle": "Šis video ilgst {length}",
  "compose.tooLongText": "Video atjauninājumi var ilgt ne vairāk kā {max} sekundes. Izvēlieties īsāku fragmentu.",
  "compose.chooseAnother": "Izvēlēties citu video",
  "font.sans": "Vienkāršs",
  "font.serif": "Serifs",
  "font.hand": "Rokraksts",
  "font.condensed": "Šaurs",
  "font.mono": "Rakstāmmašīna",
  "story.more": "Papildu iespējas",
  "story.message": "Rakstīt: {name}",
  "bg.teal": "Zilganzaļš",
  "bg.green": "Zaļš",
  "bg.blue": "Zils",
  "bg.indigo": "Indigo",
  "bg.violet": "Violets",
  "bg.magenta": "Fuksija",
  "bg.rose": "Rozā",
  "bg.coral": "Korallis",
  "bg.orange": "Oranžs",
  "bg.amber": "Dzintars",
  "bg.slate": "Pelēkzils",
  "bg.midnight": "Pusnakts",
  "bg.cream": "Krēmkrāsa",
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
  "strip.yourStory": "Jūsu stāsts",
  "empty.addStory": "Pievienot stāstu",
  "story.replyPill": "Sūtīt ziņu",
  "story.seenBy": "Redzējuši",
  "compose.tools": "Stāsta rīki",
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
