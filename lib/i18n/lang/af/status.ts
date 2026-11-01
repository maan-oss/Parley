import type { Translation } from "../../types";
import type { en } from "../../ns/status";

export const af: Translation<typeof en> = {
  privacyButton: "Statusprivaatheid",
  newText: "Nuwe teksopdatering",
  "mine.title": "My status",
  "mine.label_one": "My status, {count} opdatering",
  "mine.label_other": "My status, {count} opdaterings",
  "mine.add": "My status: voeg ’n statusopdatering by",
  "mine.summary_one": "{count} opdatering · {time}",
  "mine.summary_other": "{count} opdaterings · {time}",
  "mine.tapToAdd": "Tik om ’n statusopdatering by te voeg",
  "mine.addMore": "Voeg by my status",
  recent: "Onlangse opdaterings",
  viewed: "Bekykte opdaterings",
  muted: "Gedempte opdaterings",
  "empty.title": "Nog geen opdaterings van u kontakte nie.",
  "empty.text": "Deel ’n gedagte, ’n foto of ’n kort video om te begin.",
  mute: "Demp opdaterings",
  unmute: "Hef demp op opdaterings",
  mutedToast: "{name} se opdaterings is gedemp",
  unmutedToast: "{name} se opdaterings is ontdemp",
  newUpdate: "Nuwe opdatering",
  "tile.photo": "fotoopdatering",
  "tile.video": "videoopdatering",
  "tile.label": "{name}: {what}",
  "tile.labelMany_one": "{name}: {what}, {count} opdatering",
  "tile.labelMany_other": "{name}: {what}, {count} opdaterings",
  "tile.more": "Meer van {name}",
  "audience.contacts": "U kontakte",
  "audience.except_one": "U kontakte behalwe {count} persoon",
  "audience.except_other": "U kontakte behalwe {count} mense",
  "audience.only_one": "Net {count} persoon",
  "audience.only_other": "Net {count} mense",
  "audience.noOne": "Nog niemand nie",
  "audience.change": "Verander",
  "compose.videoType": "Deel ’n MP4-, WebM- of QuickTime-video.",
  "compose.videoSize": "Videoopdaterings kan tot {size} wees.",
  "compose.lengthUnknown": "Die video se lengte kon nie gelees word nie.",
  "compose.tooLong": "Videoopdaterings kan tot {max} sekondes wees. Hierdie een is {length}.",
  "compose.unreadable": "Daardie lêer kon nie gelees word nie.",
  "compose.failed": "Daardie opdatering kon nie gedeel word nie. Probeer weer.",
  "compose.photoAlt": "Die foto om te deel",
  "compose.videoAlt": "Die video om te deel",
  "compose.captionPlaceholder": "Voeg ’n onderskrif by",
  "compose.caption": "Onderskrif",
  "compose.sharing": "Deel…",
  "compose.shareVideo": "Deel video",
  "compose.sharePhoto": "Deel foto",
  "compose.placeholder": "Tik ’n status",
  "compose.textLabel": "Statusteks",
  "compose.share": "Deel opdatering",
  "compose.photoOrVideo": "Foto of video",
  "story.label": "{name} se opdatering",
  "story.reacted": "U het {emoji} op {name} se opdatering gereageer",
  "story.replySent": "Antwoord aan {name} gestuur",
  "story.paused": "Onderbreek",
  "story.play": "Speel",
  "story.pause": "Onderbreek",
  "story.mute": "Demp",
  "story.unmute": "Hef demp op",
  "story.delete": "Vee opdatering uit",
  "story.close": "Sluit opdaterings",
  "story.photoFrom": "Foto van {name}",
  "story.videoFrom": "Video van {name}",
  "story.playVideo": "Speel video",
  "story.previous": "Vorige opdatering",
  "story.next": "Volgende opdatering",
  "story.noViews": "Nog geen kyke nie",
  "story.views_one": "{count} kyk",
  "story.views_other": "{count} kyke",
  "story.reactions_one": "{count} reaksie",
  "story.reactions_other": "{count} reaksies",
  "story.viewsAndReactions": "{views}, {reactions}",
  "story.quick": "Vinnige reaksies",
  "story.reactWith": "Reageer met {emoji}",
  "story.moreReactions": "Meer reaksies",
  "story.reactTo": "Reageer op opdatering",
  "story.reactToMine": "Reageer op opdatering (u het met {emoji} gereageer)",
  "story.replyTo": "Antwoord aan {name}",
  "story.replyLabel": "Antwoord op opdatering",
  "story.sendReply": "Stuur antwoord",
  "story.deleteTitle": "Vee hierdie opdatering uit?",
  "story.deleteBody": "Dit verdwyn dadelik vir almal wat dit kan sien. Antwoorde wat reeds gestuur is, bly in hul klette.",
  "story.deleted": "Opdatering uitgevee",
  "viewers.title_one": "Gesien deur {count}",
  "viewers.title_other": "Gesien deur {count}",
  "viewers.views": "Kyke",
  "viewers.reactions": "Reaksies",
  "viewers.none": "Niemand het hierdie opdatering nog gesien nie.",
  "viewers.reacted": "Gereageer {emoji}",
  "privacy.title": "Status",
  "privacy.question": "Wie kan my statusopdaterings sien",
  "privacy.contactsSub": "Almal met wie u klets of wat u gebel het",
  "privacy.except": "My kontakte behalwe…",
  "privacy.exceptSub": "Verborge vir {who}",
  "privacy.exceptEmpty": "Kies wie u opdaterings nie sal sien nie",
  "privacy.only": "Deel net met…",
  "privacy.onlySub": "Gedeel met {who}",
  "privacy.onlyEmpty": "Kies wie u opdaterings sien",
  "privacy.people_one": "{count} persoon",
  "privacy.people_other": "{count} mense",
  "privacy.sharedAll": "Status gedeel met al u kontakte",
  "privacy.hiddenFrom": "Status verborge vir {who}",
  "privacy.sharedOnly": "Status net gedeel met {who}",
  "privacy.sharedNone": "Status met niemand gedeel nie",
  "privacy.note": "Veranderinge geld ook vir opdaterings wat u reeds gedeel het. Iemand wat uitgelaat word, hou dadelik op om hulle te sien.",
  "privacy.exceptAll": "Al u kontakte sal u opdaterings sien",
  "privacy.exceptCount_one": "{count} persoon sal u opdaterings nie sien nie",
  "privacy.exceptCount_other": "{count} mense sal u opdaterings nie sien nie",
  "privacy.onlyNone": "Niemand sal u opdaterings sien nie",
  "privacy.onlyCount_one": "{count} persoon sal u opdaterings sien",
  "privacy.onlyCount_other": "{count} mense sal u opdaterings sien",
  "privacy.hideFrom": "Verberg status vir…",
  "privacy.shareWith": "Deel status met…",
  "privacy.search": "Soek u kontakte",
  "privacy.loading": "Laai u kontakte…",
  "privacy.noContacts": "Nog geen kontakte nie. Mense word u kontakte wanneer u ’n klets of groep met hulle deel, of hulle bel.",
  "privacy.noMatch": "Geen kontak pas daarby nie.",
  "mine.sending": "Stuur… {percent}",
  "mine.failed": "Kon nie stuur nie. Tik om weer te probeer",
  "mine.retryLabel": "My status: ’n opdatering is nie gestuur nie. Probeer weer",
  "mine.discard": "Gooi die opdatering weg wat nie gestuur is nie",
  "time.justNow": "Net nou",
  "time.dayAt": "{day}, {time}",
  "compose.close": "Sluit sonder om te deel",
  "compose.emoji": "Emoji",
  "compose.font": "Lettertipe: {name}",
  "compose.backgrounds": "Agtergronde",
  "compose.audience": "Wie kan dit sien: {audience}",
  "compose.tooLongTitle": "Hierdie video is {length}",
  "compose.tooLongText": "Videoopdaterings kan tot {max} sekondes wees. Kies ’n korter snit.",
  "compose.chooseAnother": "Kies ’n ander video",
  "font.sans": "Skoon",
  "font.serif": "Serif",
  "font.hand": "Handskrif",
  "font.condensed": "Saamgepers",
  "font.mono": "Tikmasjien",
  "story.more": "Meer opsies",
  "story.message": "Stuur boodskap aan {name}",
  "bg.teal": "Blougroen",
  "bg.green": "Groen",
  "bg.blue": "Blou",
  "bg.indigo": "Indigo",
  "bg.violet": "Violet",
  "bg.magenta": "Magenta",
  "bg.rose": "Roos",
  "bg.coral": "Koraal",
  "bg.orange": "Oranje",
  "bg.amber": "Amber",
  "bg.slate": "Leigrys",
  "bg.midnight": "Middernag",
  "bg.cream": "Room",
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
  "strip.yourStory": "Jou storie",
  "empty.addStory": "Voeg 'n storie by",
  "story.replyPill": "Stuur boodskap",
  "story.seenBy": "Gesien deur",
  "compose.tools": "Storie-gereedskap",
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
