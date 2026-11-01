import type { Translation } from "../../types";
import type { en } from "../../ns/status";

export const da: Translation<typeof en> = {
  privacyButton: "Statusprivatliv",
  newText: "Ny tekstopdatering",
  "mine.title": "Min status",
  "mine.label_one": "Min status, {count} opdatering",
  "mine.label_other": "Min status, {count} opdateringer",
  "mine.add": "Min status: tilføj en statusopdatering",
  "mine.summary_one": "{count} opdatering · {time}",
  "mine.summary_other": "{count} opdateringer · {time}",
  "mine.tapToAdd": "Tryk for at tilføje en statusopdatering",
  "mine.addMore": "Tilføj til min status",
  recent: "Seneste opdateringer",
  viewed: "Sete opdateringer",
  muted: "Opdateringer med lyden slået fra",
  "empty.title": "Ingen opdateringer fra dine kontakter endnu.",
  "empty.text": "Del en tanke, et foto eller en kort video for at komme i gang.",
  mute: "Slå lyd fra for opdateringer",
  unmute: "Slå lyd til for opdateringer",
  mutedToast: "Opdateringer fra {name} er slået fra",
  unmutedToast: "Opdateringer fra {name} er slået til",
  newUpdate: "Ny opdatering",
  "tile.photo": "fotoopdatering",
  "tile.video": "videoopdatering",
  "tile.label": "{name}: {what}",
  "tile.labelMany_one": "{name}: {what}, {count} opdatering",
  "tile.labelMany_other": "{name}: {what}, {count} opdateringer",
  "tile.more": "Flere fra {name}",
  "audience.contacts": "Dine kontakter",
  "audience.except_one": "Dine kontakter undtagen {count} person",
  "audience.except_other": "Dine kontakter undtagen {count} personer",
  "audience.only_one": "Kun {count} person",
  "audience.only_other": "Kun {count} personer",
  "audience.noOne": "Ingen endnu",
  "audience.change": "Skift",
  "compose.videoType": "Del en MP4-, WebM- eller QuickTime-video.",
  "compose.videoSize": "Videoopdateringer kan være op til {size}.",
  "compose.lengthUnknown": "Videoens længde kunne ikke læses.",
  "compose.tooLong": "Videoopdateringer kan være op til {max} sekunder. Denne er {length}.",
  "compose.unreadable": "Filen kunne ikke læses.",
  "compose.failed": "Opdateringen kunne ikke deles. Prøv igen.",
  "compose.photoAlt": "Fotoet, der skal deles",
  "compose.videoAlt": "Videoen, der skal deles",
  "compose.captionPlaceholder": "Tilføj en billedtekst",
  "compose.caption": "Billedtekst",
  "compose.sharing": "Deler…",
  "compose.shareVideo": "Del video",
  "compose.sharePhoto": "Del foto",
  "compose.placeholder": "Skriv en status",
  "compose.textLabel": "Statustekst",
  "compose.share": "Del opdatering",
  "compose.photoOrVideo": "Foto eller video",
  "story.label": "Opdatering fra {name}",
  "story.reacted": "Du reagerede {emoji} på opdatering fra {name}",
  "story.replySent": "Svar sendt til {name}",
  "story.paused": "Sat på pause",
  "story.play": "Afspil",
  "story.pause": "Pause",
  "story.mute": "Slå lyd fra",
  "story.unmute": "Slå lyd til",
  "story.delete": "Slet opdatering",
  "story.close": "Luk opdateringer",
  "story.photoFrom": "Foto fra {name}",
  "story.videoFrom": "Video fra {name}",
  "story.playVideo": "Afspil video",
  "story.previous": "Forrige opdatering",
  "story.next": "Næste opdatering",
  "story.noViews": "Ingen visninger endnu",
  "story.views_one": "{count} visning",
  "story.views_other": "{count} visninger",
  "story.reactions_one": "{count} reaktion",
  "story.reactions_other": "{count} reaktioner",
  "story.viewsAndReactions": "{views}, {reactions}",
  "story.quick": "Hurtige reaktioner",
  "story.reactWith": "Reagér med {emoji}",
  "story.moreReactions": "Flere reaktioner",
  "story.reactTo": "Reagér på opdatering",
  "story.reactToMine": "Reagér på opdatering (du reagerede {emoji})",
  "story.replyTo": "Svar {name}",
  "story.replyLabel": "Svar på opdatering",
  "story.sendReply": "Send svar",
  "story.deleteTitle": "Slet denne opdatering?",
  "story.deleteBody": "Den forsvinder for alle, der kan se den, med det samme. Svar, der allerede er sendt, bliver i deres chats.",
  "story.deleted": "Opdatering slettet",
  "viewers.title_one": "Set af {count}",
  "viewers.title_other": "Set af {count}",
  "viewers.views": "Visninger",
  "viewers.reactions": "Reaktioner",
  "viewers.none": "Ingen har set denne opdatering endnu.",
  "viewers.reacted": "Reagerede {emoji}",
  "privacy.title": "Status",
  "privacy.question": "Hvem kan se mine statusopdateringer",
  "privacy.contactsSub": "Alle, du har chattet med eller ringet til",
  "privacy.except": "Mine kontakter undtagen…",
  "privacy.exceptSub": "Skjult for {who}",
  "privacy.exceptEmpty": "Vælg hvem der ikke skal se dine opdateringer",
  "privacy.only": "Del kun med…",
  "privacy.onlySub": "Delt med {who}",
  "privacy.onlyEmpty": "Vælg hvem der kan se dine opdateringer",
  "privacy.people_one": "{count} person",
  "privacy.people_other": "{count} personer",
  "privacy.sharedAll": "Status deles med alle dine kontakter",
  "privacy.hiddenFrom": "Status skjult for {who}",
  "privacy.sharedOnly": "Status deles kun med {who}",
  "privacy.sharedNone": "Status deles med ingen",
  "privacy.note": "Ændringer gælder også for opdateringer, du allerede har delt. En person, der ikke er med, holder straks op med at se dem.",
  "privacy.exceptAll": "Alle dine kontakter vil se dine opdateringer",
  "privacy.exceptCount_one": "{count} person vil ikke se dine opdateringer",
  "privacy.exceptCount_other": "{count} personer vil ikke se dine opdateringer",
  "privacy.onlyNone": "Ingen vil se dine opdateringer",
  "privacy.onlyCount_one": "{count} person vil se dine opdateringer",
  "privacy.onlyCount_other": "{count} personer vil se dine opdateringer",
  "privacy.hideFrom": "Skjul status for…",
  "privacy.shareWith": "Del status med…",
  "privacy.search": "Søg i dine kontakter",
  "privacy.loading": "Indlæser dine kontakter…",
  "privacy.noContacts": "Ingen kontakter endnu. Personer bliver til dine kontakter, når du deler en chat eller en gruppe med dem, eller ringer til dem.",
  "privacy.noMatch": "Ingen kontakt matcher det.",
  "mine.sending": "Sender… {percent}",
  "mine.failed": "Kunne ikke sendes. Tryk for at prøve igen",
  "mine.retryLabel": "Min status: en opdatering blev ikke sendt. Prøv igen",
  "mine.discard": "Kassér opdateringen, der ikke blev sendt",
  "time.justNow": "Lige nu",
  "time.dayAt": "{day}, {time}",
  "compose.close": "Luk uden at dele",
  "compose.emoji": "Emoji",
  "compose.font": "Skrifttype: {name}",
  "compose.backgrounds": "Baggrunde",
  "compose.audience": "Hvem der kan se dette: {audience}",
  "compose.tooLongTitle": "Denne video er {length}",
  "compose.tooLongText": "Videoopdateringer kan være op til {max} sekunder. Vælg et kortere klip.",
  "compose.chooseAnother": "Vælg en anden video",
  "font.sans": "Ren",
  "font.serif": "Serif",
  "font.hand": "Håndskrift",
  "font.condensed": "Smal",
  "font.mono": "Skrivemaskine",
  "story.more": "Flere valg",
  "story.message": "Skriv til {name}",
  "bg.teal": "Blågrøn",
  "bg.green": "Grøn",
  "bg.blue": "Blå",
  "bg.indigo": "Indigo",
  "bg.violet": "Violet",
  "bg.magenta": "Magenta",
  "bg.rose": "Rosa",
  "bg.coral": "Koral",
  "bg.orange": "Orange",
  "bg.amber": "Rav",
  "bg.slate": "Skifer",
  "bg.midnight": "Midnatsblå",
  "bg.cream": "Creme",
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
  "strip.yourStory": "Din historie",
  "empty.addStory": "Tilføj en historie",
  "story.replyPill": "Send besked",
  "story.seenBy": "Set af",
  "compose.tools": "Værktøjer til historien",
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
