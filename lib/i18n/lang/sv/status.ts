import type { Translation } from "../../types";
import type { en } from "../../ns/status";

export const sv: Translation<typeof en> = {
  privacyButton: "Sekretess för status",
  newText: "Ny textuppdatering",
  "mine.title": "Min status",
  "mine.label_one": "Min status, {count} uppdatering",
  "mine.label_other": "Min status, {count} uppdateringar",
  "mine.add": "Min status: lägg till en statusuppdatering",
  "mine.summary_one": "{count} uppdatering · {time}",
  "mine.summary_other": "{count} uppdateringar · {time}",
  "mine.tapToAdd": "Tryck för att lägga till en statusuppdatering",
  "mine.addMore": "Lägg till i min status",
  recent: "Senaste uppdateringar",
  viewed: "Visade uppdateringar",
  muted: "Tystade uppdateringar",
  "empty.title": "Inga uppdateringar från era kontakter än.",
  "empty.text": "Dela en tanke, ett foto eller en kort video för att komma igång.",
  mute: "Tysta uppdateringar",
  unmute: "Ljud på för uppdateringar",
  mutedToast: "Uppdateringarna från {name} är tystade",
  unmutedToast: "Uppdateringarna från {name} är inte tystade längre",
  newUpdate: "Ny uppdatering",
  "tile.photo": "fotouppdatering",
  "tile.video": "videouppdatering",
  "tile.label": "{name}: {what}",
  "tile.labelMany_one": "{name}: {what}, {count} uppdatering",
  "tile.labelMany_other": "{name}: {what}, {count} uppdateringar",
  "tile.more": "Mer från {name}",
  "audience.contacts": "Era kontakter",
  "audience.except_one": "Era kontakter utom {count} person",
  "audience.except_other": "Era kontakter utom {count} personer",
  "audience.only_one": "Bara {count} person",
  "audience.only_other": "Bara {count} personer",
  "audience.noOne": "Ingen än",
  "audience.change": "Ändra",
  "compose.videoType": "Dela en MP4-, WebM- eller QuickTime-video.",
  "compose.videoSize": "Videouppdateringar kan vara upp till {size}.",
  "compose.lengthUnknown": "Videons längd kunde inte läsas.",
  "compose.tooLong": "Videouppdateringar kan vara upp till {max} sekunder. Den här är {length}.",
  "compose.unreadable": "Filen kunde inte läsas.",
  "compose.failed": "Uppdateringen kunde inte delas. Försök igen.",
  "compose.photoAlt": "Fotot som ska delas",
  "compose.videoAlt": "Videon som ska delas",
  "compose.captionPlaceholder": "Lägg till en bildtext",
  "compose.caption": "Bildtext",
  "compose.sharing": "Delar…",
  "compose.shareVideo": "Dela video",
  "compose.sharePhoto": "Dela foto",
  "compose.placeholder": "Skriv en status",
  "compose.textLabel": "Statustext",
  "compose.share": "Dela uppdatering",
  "compose.photoOrVideo": "Foto eller video",
  "story.label": "Uppdatering från {name}",
  "story.reacted": "Ni reagerade {emoji} på uppdateringen från {name}",
  "story.replySent": "Svar skickat till {name}",
  "story.paused": "Pausad",
  "story.play": "Spela upp",
  "story.pause": "Pausa",
  "story.mute": "Stäng av ljudet",
  "story.unmute": "Sätt på ljudet",
  "story.delete": "Ta bort uppdatering",
  "story.close": "Stäng uppdateringar",
  "story.photoFrom": "Foto från {name}",
  "story.videoFrom": "Video från {name}",
  "story.playVideo": "Spela upp video",
  "story.previous": "Föregående uppdatering",
  "story.next": "Nästa uppdatering",
  "story.noViews": "Inga visningar än",
  "story.views_one": "{count} visning",
  "story.views_other": "{count} visningar",
  "story.reactions_one": "{count} reaktion",
  "story.reactions_other": "{count} reaktioner",
  "story.viewsAndReactions": "{views}, {reactions}",
  "story.quick": "Snabbreaktioner",
  "story.reactWith": "Reagera med {emoji}",
  "story.moreReactions": "Fler reaktioner",
  "story.reactTo": "Reagera på uppdateringen",
  "story.reactToMine": "Reagera på uppdateringen (ni reagerade {emoji})",
  "story.replyTo": "Svara {name}",
  "story.replyLabel": "Svara på uppdateringen",
  "story.sendReply": "Skicka svar",
  "story.deleteTitle": "Ta bort den här uppdateringen?",
  "story.deleteBody": "Den försvinner direkt för alla som kan se den. Svar som redan skickats finns kvar i deras chattar.",
  "story.deleted": "Uppdateringen är borttagen",
  "viewers.title_one": "Visad av {count}",
  "viewers.title_other": "Visad av {count}",
  "viewers.views": "Visningar",
  "viewers.reactions": "Reaktioner",
  "viewers.none": "Ingen har sett uppdateringen än.",
  "viewers.reacted": "Reagerade {emoji}",
  "privacy.title": "Status",
  "privacy.question": "Vem kan se mina statusuppdateringar",
  "privacy.contactsSub": "Alla ni chattar med eller har ringt",
  "privacy.except": "Mina kontakter utom…",
  "privacy.exceptSub": "Dold för {who}",
  "privacy.exceptEmpty": "Välj vilka som inte ska se uppdateringarna",
  "privacy.only": "Dela bara med…",
  "privacy.onlySub": "Delad med {who}",
  "privacy.onlyEmpty": "Välj vilka som ser uppdateringarna",
  "privacy.people_one": "{count} person",
  "privacy.people_other": "{count} personer",
  "privacy.sharedAll": "Status delas med alla era kontakter",
  "privacy.hiddenFrom": "Status dold för {who}",
  "privacy.sharedOnly": "Status delas bara med {who}",
  "privacy.sharedNone": "Status delas med ingen",
  "privacy.note": "Ändringarna gäller även uppdateringar ni redan delat. Den som utelämnas slutar se dem direkt.",
  "privacy.exceptAll": "Alla era kontakter kommer att se era uppdateringar",
  "privacy.exceptCount_one": "{count} person kommer inte att se era uppdateringar",
  "privacy.exceptCount_other": "{count} personer kommer inte att se era uppdateringar",
  "privacy.onlyNone": "Ingen kommer att se era uppdateringar",
  "privacy.onlyCount_one": "{count} person kommer att se era uppdateringar",
  "privacy.onlyCount_other": "{count} personer kommer att se era uppdateringar",
  "privacy.hideFrom": "Dölj status för…",
  "privacy.shareWith": "Dela status med…",
  "privacy.search": "Sök bland era kontakter",
  "privacy.loading": "Laddar era kontakter…",
  "privacy.noContacts": "Inga kontakter än. Personer blir era kontakter när ni delar en chatt eller en grupp med dem, eller ringer dem.",
  "privacy.noMatch": "Ingen kontakt matchar det.",
  "mine.sending": "Skickar… {percent}",
  "mine.failed": "Kunde inte skickas. Tryck för att försöka igen",
  "mine.retryLabel": "Min status: en uppdatering skickades inte. Försök igen",
  "mine.discard": "Ta bort uppdateringen som inte skickades",
  "time.justNow": "Just nu",
  "time.dayAt": "{day}, {time}",
  "compose.close": "Stäng utan att dela",
  "compose.emoji": "Emoji",
  "compose.font": "Typsnitt: {name}",
  "compose.backgrounds": "Bakgrunder",
  "compose.audience": "Vem som kan se det här: {audience}",
  "compose.tooLongTitle": "Den här videon är {length}",
  "compose.tooLongText": "Videouppdateringar kan vara upp till {max} sekunder. Välj ett kortare klipp.",
  "compose.chooseAnother": "Välj en annan video",
  "font.sans": "Ren",
  "font.serif": "Serif",
  "font.hand": "Handskrift",
  "font.condensed": "Smal",
  "font.mono": "Skrivmaskin",
  "story.more": "Fler alternativ",
  "story.message": "Skicka meddelande till {name}",
  "bg.teal": "Blågrön",
  "bg.green": "Grön",
  "bg.blue": "Blå",
  "bg.indigo": "Indigo",
  "bg.violet": "Violett",
  "bg.magenta": "Magenta",
  "bg.rose": "Rosa",
  "bg.coral": "Korall",
  "bg.orange": "Orange",
  "bg.amber": "Bärnsten",
  "bg.slate": "Skiffergrå",
  "bg.midnight": "Midnattsblå",
  "bg.cream": "Gräddvit",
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
  "strip.yourStory": "Din berättelse",
  "empty.addStory": "Lägg till en berättelse",
  "story.replyPill": "Skicka meddelande",
  "story.seenBy": "Sedd av",
  "compose.tools": "Verktyg för berättelsen",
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
