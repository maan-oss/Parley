import type { Translation } from "../../types";
import type { en } from "../../ns/status";

// Updates: the status list and muting (updates.tsx), sharing a text, photo or video update (status-composer.tsx),
// the viewer, replies, reactions and viewers (status-viewer.tsx), and who sees your updates (status-privacy.tsx,
// under "privacy.*"). The tab's own name is chats.nav.updates.

export const it: Translation<typeof en> = {
  privacyButton: "Privacy dello stato",
  newText: "Nuovo aggiornamento di testo",
  "mine.title": "Il mio stato",
  "mine.label_one": "Il mio stato, {count} aggiornamento",
  "mine.label_other": "Il mio stato, {count} aggiornamenti",
  "mine.add": "Il mio stato: aggiungi un aggiornamento di stato",
  "mine.summary_one": "{count} aggiornamento · {time}",
  "mine.summary_other": "{count} aggiornamenti · {time}",
  "mine.tapToAdd": "Tocchi per aggiungere un aggiornamento di stato",
  "mine.addMore": "Aggiungi al mio stato",
  recent: "Aggiornamenti recenti",
  viewed: "Aggiornamenti visti",
  muted: "Aggiornamenti silenziati",
  "empty.title": "Nessun aggiornamento dai contatti.",
  "empty.text": "Condivida un pensiero, una foto o un breve video per iniziare.",
  mute: "Silenzia aggiornamenti",
  unmute: "Riattiva aggiornamenti",
  mutedToast: "Aggiornamenti di {name} silenziati",
  unmutedToast: "Aggiornamenti di {name} riattivati",
  newUpdate: "Nuovo aggiornamento",
  "tile.photo": "aggiornamento con foto",
  "tile.video": "aggiornamento con video",
  "tile.label": "{name}: {what}",
  "tile.labelMany_one": "{name}: {what}, {count} aggiornamento",
  "tile.labelMany_other": "{name}: {what}, {count} aggiornamenti",
  "tile.more": "Altri di {name}",
  "audience.contacts": "I contatti",
  "audience.except_one": "I contatti tranne {count} persona",
  "audience.except_other": "I contatti tranne {count} persone",
  "audience.only_one": "Solo {count} persona",
  "audience.only_other": "Solo {count} persone",
  "audience.noOne": "Nessuno per ora",
  "audience.change": "Cambia",
  "compose.videoType": "Condivida un video MP4, WebM o QuickTime.",
  "compose.videoSize": "Gli aggiornamenti video possono arrivare fino a {size}.",
  "compose.lengthUnknown": "Impossibile leggere la durata di questo video.",
  "compose.tooLong": "Gli aggiornamenti video possono durare fino a {max} secondi. Questo dura {length}.",
  "compose.unreadable": "Impossibile leggere questo file.",
  "compose.failed": "Impossibile condividere l’aggiornamento. Riprovi.",
  "compose.photoAlt": "La foto da condividere",
  "compose.videoAlt": "Il video da condividere",
  "compose.captionPlaceholder": "Aggiungi una didascalia",
  "compose.caption": "Didascalia",
  "compose.sharing": "Condivisione…",
  "compose.shareVideo": "Condividi video",
  "compose.sharePhoto": "Condividi foto",
  "compose.placeholder": "Scriva uno stato",
  "compose.textLabel": "Testo dello stato",
  "compose.share": "Condividi aggiornamento",
  "compose.photoOrVideo": "Foto o video",
  "story.label": "Aggiornamento di {name}",
  "story.reacted": "Ha reagito con {emoji} all’aggiornamento di {name}",
  "story.replySent": "Risposta inviata a {name}",
  "story.paused": "In pausa",
  "story.play": "Riproduci",
  "story.pause": "Pausa",
  "story.mute": "Disattiva audio",
  "story.unmute": "Riattiva audio",
  "story.delete": "Elimina aggiornamento",
  "story.close": "Chiudi aggiornamenti",
  "story.photoFrom": "Foto di {name}",
  "story.videoFrom": "Video di {name}",
  "story.playVideo": "Riproduci video",
  "story.previous": "Aggiornamento precedente",
  "story.next": "Aggiornamento successivo",
  "story.noViews": "Ancora nessuna visualizzazione",
  "story.views_one": "{count} visualizzazione",
  "story.views_other": "{count} visualizzazioni",
  "story.reactions_one": "{count} reazione",
  "story.reactions_other": "{count} reazioni",
  "story.viewsAndReactions": "{views}, {reactions}",
  "story.quick": "Reazioni rapide",
  "story.reactWith": "Reagisci con {emoji}",
  "story.moreReactions": "Altre reazioni",
  "story.reactTo": "Reagisci all’aggiornamento",
  "story.reactToMine": "Reagisci all’aggiornamento (ha reagito con {emoji})",
  "story.replyTo": "Rispondi a {name}",
  "story.replyLabel": "Rispondi all’aggiornamento",
  "story.sendReply": "Invia risposta",
  "story.deleteTitle": "Eliminare questo aggiornamento?",
  "story.deleteBody": "Scompare subito per tutti quelli che possono vederlo. Le risposte già inviate restano nelle loro chat.",
  "story.deleted": "Aggiornamento eliminato",
  "viewers.title_one": "Visto da {count}",
  "viewers.title_other": "Visto da {count}",
  "viewers.views": "Visualizzazioni",
  "viewers.reactions": "Reazioni",
  "viewers.none": "Nessuno ha ancora visto questo aggiornamento.",
  "viewers.reacted": "Reazione {emoji}",
  "privacy.title": "Stato",
  "privacy.question": "Chi può vedere i suoi aggiornamenti di stato",
  "privacy.contactsSub": "Tutte le persone con cui ha chattato o che ha chiamato",
  "privacy.except": "I contatti, tranne…",
  "privacy.exceptSub": "Nascosto a {who}",
  "privacy.exceptEmpty": "Scelga chi non vedrà i suoi aggiornamenti",
  "privacy.only": "Condividi solo con…",
  "privacy.onlySub": "Condiviso con {who}",
  "privacy.onlyEmpty": "Scelga chi vede i suoi aggiornamenti",
  "privacy.people_one": "{count} persona",
  "privacy.people_other": "{count} persone",
  "privacy.sharedAll": "Stato condiviso con tutti i contatti",
  "privacy.hiddenFrom": "Stato nascosto a {who}",
  "privacy.sharedOnly": "Stato condiviso solo con {who}",
  "privacy.sharedNone": "Stato non condiviso con nessuno",
  "privacy.note": "Le modifiche valgono anche per gli aggiornamenti già condivisi. Chi viene escluso smette subito di vederli.",
  "privacy.exceptAll": "Tutti i contatti vedranno i suoi aggiornamenti",
  "privacy.exceptCount_one": "{count} persona non vedrà i suoi aggiornamenti",
  "privacy.exceptCount_other": "{count} persone non vedranno i suoi aggiornamenti",
  "privacy.onlyNone": "Nessuno vedrà i suoi aggiornamenti",
  "privacy.onlyCount_one": "{count} persona vedrà i suoi aggiornamenti",
  "privacy.onlyCount_other": "{count} persone vedranno i suoi aggiornamenti",
  "privacy.hideFrom": "Nascondi lo stato a…",
  "privacy.shareWith": "Condividi lo stato con…",
  "privacy.search": "Cerca tra i contatti",
  "privacy.loading": "Caricamento dei contatti…",
  "privacy.noContacts": "Ancora nessun contatto. Le persone diventano contatti quando condivide con loro una chat o un gruppo, oppure quando le chiama.",
  "privacy.noMatch": "Nessun contatto corrisponde.",
  "mine.sending": "Invio in corso… {percent}",
  "mine.failed": "Invio non riuscito. Tocchi per riprovare",
  "mine.retryLabel": "Il mio stato: un aggiornamento non è stato inviato. Riprovi",
  "mine.discard": "Scarta l’aggiornamento non inviato",
  "time.justNow": "Adesso",
  "time.dayAt": "{day}, {time}",
  "compose.close": "Chiudi senza condividere",
  "compose.emoji": "Emoji",
  "compose.font": "Carattere: {name}",
  "compose.backgrounds": "Sfondi",
  "compose.audience": "Chi può vedere: {audience}",
  "compose.tooLongTitle": "Questo video dura {length}",
  "compose.tooLongText": "Gli aggiornamenti video possono durare fino a {max} secondi. Scelga una clip più breve.",
  "compose.chooseAnother": "Scelga un altro video",
  "font.sans": "Pulito",
  "font.serif": "Con grazie",
  "font.hand": "Scrittura a mano",
  "font.condensed": "Compresso",
  "font.mono": "Macchina da scrivere",
  "story.more": "Altre opzioni",
  "story.message": "Scrivi a {name}",
  "bg.teal": "Verde acqua",
  "bg.green": "Verde",
  "bg.blue": "Blu",
  "bg.indigo": "Indaco",
  "bg.violet": "Violetto",
  "bg.magenta": "Magenta",
  "bg.rose": "Rosa",
  "bg.coral": "Corallo",
  "bg.orange": "Arancione",
  "bg.amber": "Ambra",
  "bg.slate": "Ardesia",
  "bg.midnight": "Blu notte",
  "bg.cream": "Crema",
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
  "strip.yourStory": "La tua storia",
  "empty.addStory": "Aggiungi una storia",
  "story.replyPill": "Invia messaggio",
  "story.seenBy": "Visto da",
  "compose.tools": "Strumenti della storia",
};
