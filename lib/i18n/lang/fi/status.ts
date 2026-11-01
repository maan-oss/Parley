import type { Translation } from "../../types";
import type { en } from "../../ns/status";

export const fi: Translation<typeof en> = {
  privacyButton: "Tilan yksityisyys",
  newText: "Uusi tekstipäivitys",
  "mine.title": "Oma tila",
  "mine.label_one": "Oma tila, {count} päivitys",
  "mine.label_other": "Oma tila, {count} päivitystä",
  "mine.add": "Oma tila: lisää tilapäivitys",
  "mine.summary_one": "{count} päivitys · {time}",
  "mine.summary_other": "{count} päivitystä · {time}",
  "mine.tapToAdd": "Lisää tilapäivitys napauttamalla",
  "mine.addMore": "Lisää omaan tilaan",
  recent: "Viimeisimmät päivitykset",
  viewed: "Katsotut päivitykset",
  muted: "Mykistetyt päivitykset",
  "empty.title": "Yhteystietojenne päivityksiä ei ole vielä.",
  "empty.text": "Aloita jakamalla ajatus, kuva tai lyhyt video.",
  mute: "Mykistä päivitykset",
  unmute: "Poista päivitysten mykistys",
  mutedToast: "{name}:n päivitykset mykistettiin",
  unmutedToast: "{name}:n päivitysten mykistys poistettiin",
  newUpdate: "Uusi päivitys",
  "tile.photo": "kuvapäivitys",
  "tile.video": "videopäivitys",
  "tile.label": "{name}: {what}",
  "tile.labelMany_one": "{name}: {what}, {count} päivitys",
  "tile.labelMany_other": "{name}: {what}, {count} päivitystä",
  "tile.more": "Lisää henkilöltä {name}",
  "audience.contacts": "Yhteystietonne",
  "audience.except_one": "Yhteystietonne paitsi {count} henkilö",
  "audience.except_other": "Yhteystietonne paitsi {count} henkilöä",
  "audience.only_one": "Vain {count} henkilö",
  "audience.only_other": "Vain {count} henkilöä",
  "audience.noOne": "Ei vielä ketään",
  "audience.change": "Muuta",
  "compose.videoType": "Jaa MP4-, WebM- tai QuickTime-video.",
  "compose.videoSize": "Videopäivitys voi olla enintään {size}.",
  "compose.lengthUnknown": "Videon kestoa ei voitu lukea.",
  "compose.tooLong": "Videopäivitys voi kestää enintään {max} sekuntia. Tämä on kestoltaan {length}.",
  "compose.unreadable": "Tiedostoa ei voitu lukea.",
  "compose.failed": "Päivitystä ei voitu jakaa. Yritä uudelleen.",
  "compose.photoAlt": "Jaettava kuva",
  "compose.videoAlt": "Jaettava video",
  "compose.captionPlaceholder": "Lisää kuvateksti",
  "compose.caption": "Kuvateksti",
  "compose.sharing": "Jaetaan…",
  "compose.shareVideo": "Jaa video",
  "compose.sharePhoto": "Jaa kuva",
  "compose.placeholder": "Kirjoita tila",
  "compose.textLabel": "Tilan teksti",
  "compose.share": "Jaa päivitys",
  "compose.photoOrVideo": "Kuva tai video",
  "story.label": "{name}:n päivitys",
  "story.reacted": "Reagoitte henkilön {name} päivitykseen: {emoji}",
  "story.replySent": "Vastaus lähetetty henkilölle {name}",
  "story.paused": "Tauko",
  "story.play": "Toista",
  "story.pause": "Keskeytä",
  "story.mute": "Mykistä",
  "story.unmute": "Poista mykistys",
  "story.delete": "Poista päivitys",
  "story.close": "Sulje päivitykset",
  "story.photoFrom": "Kuva henkilöltä {name}",
  "story.videoFrom": "Video henkilöltä {name}",
  "story.playVideo": "Toista video",
  "story.previous": "Edellinen päivitys",
  "story.next": "Seuraava päivitys",
  "story.noViews": "Ei vielä katselukertoja",
  "story.views_one": "{count} katselukerta",
  "story.views_other": "{count} katselukertaa",
  "story.reactions_one": "{count} reaktio",
  "story.reactions_other": "{count} reaktiota",
  "story.viewsAndReactions": "{views}, {reactions}",
  "story.quick": "Pikareaktiot",
  "story.reactWith": "Reagoi emojilla {emoji}",
  "story.moreReactions": "Lisää reaktioita",
  "story.reactTo": "Reagoi päivitykseen",
  "story.reactToMine": "Reagoi päivitykseen (reagoitte emojilla {emoji})",
  "story.replyTo": "Vastaa henkilölle {name}",
  "story.replyLabel": "Vastaa päivitykseen",
  "story.sendReply": "Lähetä vastaus",
  "story.deleteTitle": "Poistetaanko tämä päivitys?",
  "story.deleteBody": "Se katoaa heti kaikilta, jotka voivat nähdä sen. Jo lähetetyt vastaukset säilyvät keskusteluissa.",
  "story.deleted": "Päivitys poistettu",
  "viewers.title_one": "Katsoneet: {count}",
  "viewers.title_other": "Katsoneet: {count}",
  "viewers.views": "Katselut",
  "viewers.reactions": "Reaktiot",
  "viewers.none": "Kukaan ei ole vielä katsonut tätä päivitystä.",
  "viewers.reacted": "Reagoi emojilla {emoji}",
  "privacy.title": "Tila",
  "privacy.question": "Kuka voi nähdä tilapäivitykseni",
  "privacy.contactsSub": "Kaikki, joiden kanssa olette keskustelleet tai joille olette soittaneet",
  "privacy.except": "Yhteystietoni paitsi…",
  "privacy.exceptSub": "Piilotettu: {who}",
  "privacy.exceptEmpty": "Valitse, ketkä eivät näe päivityksiänne",
  "privacy.only": "Jaa vain henkilöille…",
  "privacy.onlySub": "Jaettu: {who}",
  "privacy.onlyEmpty": "Valitse, ketkä näkevät päivityksenne",
  "privacy.people_one": "{count} henkilö",
  "privacy.people_other": "{count} henkilöä",
  "privacy.sharedAll": "Tila jaetaan kaikille yhteystiedoillenne",
  "privacy.hiddenFrom": "Tila piilotettu henkilöltä {who}",
  "privacy.sharedOnly": "Tila jaetaan vain: {who}",
  "privacy.sharedNone": "Tilaa ei jaeta kenellekään",
  "privacy.note": "Muutokset koskevat myös jo jaettuja päivityksiä. Ohitettu henkilö lakkaa näkemästä niitä heti.",
  "privacy.exceptAll": "Kaikki yhteystietonne näkevät päivityksenne",
  "privacy.exceptCount_one": "{count} henkilö ei näe päivityksiänne",
  "privacy.exceptCount_other": "{count} henkilöä ei näe päivityksiänne",
  "privacy.onlyNone": "Kukaan ei näe päivityksiänne",
  "privacy.onlyCount_one": "{count} henkilö näkee päivityksenne",
  "privacy.onlyCount_other": "{count} henkilöä näkee päivityksenne",
  "privacy.hideFrom": "Piilota tila henkilöiltä…",
  "privacy.shareWith": "Jaa tila henkilöille…",
  "privacy.search": "Hae yhteystietojanne",
  "privacy.loading": "Ladataan yhteystietojanne…",
  "privacy.noContacts": "Ei vielä yhteystietoja. Ihmiset tulevat yhteystiedoiksenne, kun jaatte heidän kanssaan keskustelun tai ryhmän tai soitatte heille.",
  "privacy.noMatch": "Mikään yhteystieto ei vastaa hakua.",
  "mine.sending": "Lähetetään… {percent}",
  "mine.failed": "Lähetys epäonnistui. Yritä uudelleen napauttamalla",
  "mine.retryLabel": "Oma tila: päivitystä ei lähetetty. Yritä uudelleen",
  "mine.discard": "Hylkää lähettämätön päivitys",
  "time.justNow": "Juuri nyt",
  "time.dayAt": "{day} klo {time}",
  "compose.close": "Sulje jakamatta",
  "compose.emoji": "Emoji",
  "compose.font": "Fontti: {name}",
  "compose.backgrounds": "Taustat",
  "compose.audience": "Kuka näkee tämän: {audience}",
  "compose.tooLongTitle": "Tämä video on kestoltaan {length}",
  "compose.tooLongText": "Videopäivitys voi olla enintään {max} sekuntia. Valitse lyhyempi pätkä.",
  "compose.chooseAnother": "Valitse toinen video",
  "font.sans": "Selkeä",
  "font.serif": "Serif",
  "font.hand": "Käsiala",
  "font.condensed": "Kapea",
  "font.mono": "Kirjoituskone",
  "story.more": "Lisää vaihtoehtoja",
  "story.message": "Viesti henkilölle {name}",
  "bg.teal": "Sinivihreä",
  "bg.green": "Vihreä",
  "bg.blue": "Sininen",
  "bg.indigo": "Indigo",
  "bg.violet": "Violetti",
  "bg.magenta": "Magenta",
  "bg.rose": "Ruusu",
  "bg.coral": "Koralli",
  "bg.orange": "Oranssi",
  "bg.amber": "Meripihka",
  "bg.slate": "Siniharmaa",
  "bg.midnight": "Yönsininen",
  "bg.cream": "Kerma",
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
  "strip.yourStory": "Oma tarinasi",
  "empty.addStory": "Lisää tarina",
  "story.replyPill": "Lähetä viesti",
  "story.seenBy": "Nähnyt",
  "compose.tools": "Tarinan työkalut",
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
