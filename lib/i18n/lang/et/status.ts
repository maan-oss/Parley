import type { Translation } from "../../types";
import type { en } from "../../ns/status";

export const et: Translation<typeof en> = {
  privacyButton: "Oleku privaatsus",
  newText: "Uus tekstiline olek",
  "mine.title": "Minu olek",
  "mine.label_one": "Minu olek, {count} uuendus",
  "mine.label_other": "Minu olek, {count} uuendust",
  "mine.add": "Minu olek: lisa olekuuendus",
  "mine.summary_one": "{count} uuendus · {time}",
  "mine.summary_other": "{count} uuendust · {time}",
  "mine.tapToAdd": "Olekuuenduse lisamiseks puudutage",
  "mine.addMore": "Lisa minu olekule",
  recent: "Hiljutised uuendused",
  viewed: "Vaadatud uuendused",
  muted: "Vaigistatud uuendused",
  "empty.title": "Teie kontaktidelt pole veel uuendusi.",
  "empty.text": "Alustamiseks jagage mõtet, fotot või lühikest videot.",
  mute: "Vaigista uuendused",
  unmute: "Tühista uuenduste vaigistus",
  mutedToast: "{name} uuendused vaigistatud",
  unmutedToast: "{name} uuenduste vaigistus tühistatud",
  newUpdate: "Uus uuendus",
  "tile.photo": "fotouuendus",
  "tile.video": "videouuendus",
  "tile.label": "{name}: {what}",
  "tile.labelMany_one": "{name}: {what}, {count} uuendus",
  "tile.labelMany_other": "{name}: {what}, {count} uuendust",
  "tile.more": "Veel: {name}",
  "audience.contacts": "Teie kontaktid",
  "audience.except_one": "Teie kontaktid, välja arvatud {count} inimene",
  "audience.except_other": "Teie kontaktid, välja arvatud {count} inimest",
  "audience.only_one": "Ainult {count} inimene",
  "audience.only_other": "Ainult {count} inimest",
  "audience.noOne": "Veel mitte keegi",
  "audience.change": "Muuda",
  "compose.videoType": "Jagage MP4, WebM või QuickTime’i videot.",
  "compose.videoSize": "Videouuendus võib olla kuni {size}.",
  "compose.lengthUnknown": "Selle video pikkust ei õnnestunud lugeda.",
  "compose.tooLong": "Videouuendus võib olla kuni {max} sekundit. See video on {length}.",
  "compose.unreadable": "Seda faili ei õnnestunud lugeda.",
  "compose.failed": "Seda uuendust ei õnnestunud jagada. Proovige uuesti.",
  "compose.photoAlt": "Jagatav foto",
  "compose.videoAlt": "Jagatav video",
  "compose.captionPlaceholder": "Lisa pealdis",
  "compose.caption": "Pealdis",
  "compose.sharing": "Jagamine…",
  "compose.shareVideo": "Jaga videot",
  "compose.sharePhoto": "Jaga fotot",
  "compose.placeholder": "Kirjutage olek",
  "compose.textLabel": "Oleku tekst",
  "compose.share": "Jaga uuendust",
  "compose.photoOrVideo": "Foto või video",
  "story.label": "{name} uuendus",
  "story.reacted": "Reageerisite {emoji} {name} uuendusele",
  "story.replySent": "Vastus saadetud: {name}",
  "story.paused": "Peatatud",
  "story.play": "Esita",
  "story.pause": "Peata",
  "story.mute": "Vaigista",
  "story.unmute": "Tühista vaigistus",
  "story.delete": "Kustuta uuendus",
  "story.close": "Sulge uuendused",
  "story.photoFrom": "Foto: {name}",
  "story.videoFrom": "Video: {name}",
  "story.playVideo": "Esita video",
  "story.previous": "Eelmine uuendus",
  "story.next": "Järgmine uuendus",
  "story.noViews": "Vaatamisi pole veel",
  "story.views_one": "{count} vaatamine",
  "story.views_other": "{count} vaatamist",
  "story.reactions_one": "{count} reaktsioon",
  "story.reactions_other": "{count} reaktsiooni",
  "story.viewsAndReactions": "{views}, {reactions}",
  "story.quick": "Kiirreaktsioonid",
  "story.reactWith": "Reageeri: {emoji}",
  "story.moreReactions": "Rohkem reaktsioone",
  "story.reactTo": "Reageeri uuendusele",
  "story.reactToMine": "Reageeri uuendusele (reageerisite: {emoji})",
  "story.replyTo": "Vasta: {name}",
  "story.replyLabel": "Vasta uuendusele",
  "story.sendReply": "Saada vastus",
  "story.deleteTitle": "Kas kustutada see uuendus?",
  "story.deleteBody": "See kaob kõigilt, kes seda näevad, kohe. Juba saadetud vastused jäävad nende vestlustesse.",
  "story.deleted": "Uuendus kustutatud",
  "viewers.title_one": "Vaadanud {count} inimene",
  "viewers.title_other": "Vaadanud {count} inimest",
  "viewers.views": "Vaatamised",
  "viewers.reactions": "Reaktsioonid",
  "viewers.none": "Keegi pole seda uuendust veel näinud.",
  "viewers.reacted": "Reageeris: {emoji}",
  "privacy.title": "Olek",
  "privacy.question": "Kes näeb minu olekuuendusi",
  "privacy.contactsSub": "Kõik, kellega olete vestelnud või kellele helistanud",
  "privacy.except": "Minu kontaktid, välja arvatud…",
  "privacy.exceptSub": "Peidetud: {who}",
  "privacy.exceptEmpty": "Valige, kes ei näe teie uuendusi",
  "privacy.only": "Jaga ainult…",
  "privacy.onlySub": "Jagatud: {who}",
  "privacy.onlyEmpty": "Valige, kes näeb teie uuendusi",
  "privacy.people_one": "{count} inimene",
  "privacy.people_other": "{count} inimest",
  "privacy.sharedAll": "Olek on jagatud kõigi teie kontaktidega",
  "privacy.hiddenFrom": "Olek on peidetud: {who}",
  "privacy.sharedOnly": "Olek on jagatud ainult: {who}",
  "privacy.sharedNone": "Olek ei ole jagatud kellegagi",
  "privacy.note": "Muudatused kehtivad ka juba jagatud uuendustele. Välja jäetud inimesed lakkavad need kohe nägemast.",
  "privacy.exceptAll": "Kõik teie kontaktid näevad teie uuendusi",
  "privacy.exceptCount_one": "{count} inimene ei näe teie uuendusi",
  "privacy.exceptCount_other": "{count} inimest ei näe teie uuendusi",
  "privacy.onlyNone": "Keegi ei näe teie uuendusi",
  "privacy.onlyCount_one": "{count} inimene näeb teie uuendusi",
  "privacy.onlyCount_other": "{count} inimest näevad teie uuendusi",
  "privacy.hideFrom": "Peida olek…",
  "privacy.shareWith": "Jaga olekut…",
  "privacy.search": "Otsi oma kontaktide hulgast",
  "privacy.loading": "Kontaktide laadimine…",
  "privacy.noContacts": "Kontakte pole veel. Inimesed muutuvad teie kontaktideks, kui jagate nendega vestlust või gruppi või helistate neile.",
  "privacy.noMatch": "Ükski kontakt ei vasta sellele.",
  "mine.sending": "Saatmine… {percent}",
  "mine.failed": "Ei õnnestunud saata. Uuesti proovimiseks puudutage",
  "mine.retryLabel": "Minu olek: uuendust ei saadetud. Proovige uuesti",
  "mine.discard": "Loobu saatmata uuendusest",
  "time.justNow": "Just praegu",
  "time.dayAt": "{day}, {time}",
  "compose.close": "Sulge jagamata",
  "compose.emoji": "Emoji",
  "compose.font": "Kirjatüüp: {name}",
  "compose.backgrounds": "Taustad",
  "compose.audience": "Kes seda näeb: {audience}",
  "compose.tooLongTitle": "See video on {length}",
  "compose.tooLongText": "Videouuendus võib olla kuni {max} sekundit. Valige lühem klipp.",
  "compose.chooseAnother": "Vali teine video",
  "font.sans": "Lihtne",
  "font.serif": "Seriifidega",
  "font.hand": "Käekiri",
  "font.condensed": "Kitsas",
  "font.mono": "Kirjutusmasin",
  "story.more": "Veel valikuid",
  "story.message": "Saada sõnum: {name}",
  "bg.teal": "Sinakasroheline",
  "bg.green": "Roheline",
  "bg.blue": "Sinine",
  "bg.indigo": "Indigo",
  "bg.violet": "Violetne",
  "bg.magenta": "Magenta",
  "bg.rose": "Roosa",
  "bg.coral": "Korall",
  "bg.orange": "Oranž",
  "bg.amber": "Merevaik",
  "bg.slate": "Hallikassinine",
  "bg.midnight": "Tumesinine",
  "bg.cream": "Kreem",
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
  "strip.yourStory": "Sinu lugu",
  "empty.addStory": "Lisa lugu",
  "story.replyPill": "Saada sõnum",
  "story.seenBy": "Vaatas",
  "compose.tools": "Loo tööriistad",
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
