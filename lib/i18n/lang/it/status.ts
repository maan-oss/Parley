import type { Translation } from "../../types";
import type { en } from "../../ns/status";

// Updates: the status list and muting (updates.tsx), sharing a text, photo or video update (status-composer.tsx),
// the viewer, replies, reactions and viewers (status-viewer.tsx), and who sees your updates (status-privacy.tsx,
// under "privacy.*"). The tab's own name is chats.nav.updates.

export const it: Translation<typeof en> = {
  "privacyButton": "Privacy dello stato",
  "newText": "Nuovo aggiornamento di testo",
  "mine.title": "Il mio stato",
  "mine.label_one": "Il mio stato, {count} aggiornamento",
  "mine.label_other": "Il mio stato, {count} aggiornamenti",
  "mine.add": "Il mio stato: aggiungi un aggiornamento di stato",
  "mine.summary_one": "{count} aggiornamento · {time}",
  "mine.summary_other": "{count} aggiornamenti · {time}",
  "mine.tapToAdd": "Tocchi per aggiungere un aggiornamento di stato",
  "mine.addMore": "Aggiungi al mio stato",
  "recent": "Aggiornamenti recenti",
  "viewed": "Aggiornamenti visti",
  "muted": "Aggiornamenti silenziati",
  "empty.title": "Nessun aggiornamento dai contatti",
  "empty.text": "Condivida un pensiero, una foto o un breve video per iniziare.",
  "mute": "Silenzia aggiornamenti",
  "unmute": "Riattiva aggiornamenti",
  "mutedToast": "Aggiornamenti di {name} silenziati",
  "unmutedToast": "Aggiornamenti di {name} riattivati",
  "newUpdate": "Nuovo aggiornamento",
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
  "story.collageFrom_one": "Collage di {count} foto di {name}",
  "story.collageFrom_other": "Collage di {count} foto di {name}",
  "tile.voice": "aggiornamento vocale",
  "tile.collage": "aggiornamento con collage",
  "compose.removeLink": "Rimuovi l’anteprima del link",
  "compose.videoSmaller": "Circa {size} una volta ridotto",
  "mention.list": "Persone da menzionare",
  "mention.add": "Menziona qualcuno",
  "mention.you": "Ha menzionato Lei",
  "mention.alert": "{name} ha menzionato Lei nel suo stato",
  "mention.alertBody": "Aggiornamento di stato",
  "reshare.from": "Ricondiviso da {name}",
  "reshare.button": "Ricondividi",
  "reshare.failed": "Impossibile aprire l’aggiornamento per ricondividerlo.",
  "reshare.gone": "Questo aggiornamento non è più disponibile.",
  "sticker.add": "Aggiungi una domanda o un sondaggio",
  "sticker.title": "Aggiungi un adesivo",
  "sticker.editTitle": "Cambia l’adesivo",
  "sticker.remove": "Rimuovi l’adesivo",
  "sticker.kind": "Adesivo",
  "sticker.question": "Domanda",
  "sticker.poll": "Sondaggio",
  "sticker.questionDefault": "Chiedimi qualsiasi cosa",
  "sticker.questionLabel": "La Sua domanda",
  "sticker.questionNote": "Le risposte Le arrivano come risposte private nelle Sue chat. Nessun altro le vede.",
  "sticker.pollQuestion": "Faccia una domanda",
  "sticker.pollNote": "Solo Lei vede i risultati e chi ha votato cosa. I voti sono protetti dalla crittografia end-to-end.",
  "sticker.answerPlaceholder": "Scriva qualcosa…",
  "sticker.answerLabel": "Rispondi alla domanda di {name}",
  "sticker.answerSend": "Invia risposta",
  "sticker.answerSent": "Inviata a {name}",
  "sticker.answersToChats": "Le risposte arrivano nelle Sue chat",
  "sticker.votes_one": "{count} voto",
  "sticker.votes_other": "{count} voti",
  "sticker.votesFor_one": "{count} voto",
  "sticker.votesFor_other": "{count} voti",
  "sticker.noVotes": "Ancora nessun voto",
  "sticker.onlyOwner": "Solo {name} vede i risultati",
  "sticker.onlyYou": "Solo Lei vedrà i risultati",
  "sticker.results": "Risultati del sondaggio",
  "sticker.votersFor": "Chi ha votato {option}",
  "sticker.voted": "Ha votato {option}",
  "voice.title": "Nuovo aggiornamento vocale",
  "voice.record": "Registra un aggiornamento vocale",
  "voice.prompt": "Dica qualcosa",
  "voice.hint": "Fino a {max} secondi",
  "voice.start": "Avvia registrazione",
  "voice.stop": "Interrompi registrazione",
  "voice.recording": "Registrazione…",
  "voice.ready": "Riascolti, poi condivida",
  "voice.again": "Registra di nuovo",
  "voice.play": "Riproduci",
  "voice.pause": "Pausa",
  "voice.share": "Condividi aggiornamento vocale",
  "collage.open": "Crea un collage",
  "collage.title": "Nuovo collage",
  "collage.layouts": "Layout",
  "collage.layout.2-cols": "Affiancate",
  "collage.layout.2-rows": "Una sopra l’altra",
  "collage.layout.3-top": "Una grande, due sotto",
  "collage.layout.3-rows": "Tre righe",
  "collage.layout.3-side": "Una alta, due accanto",
  "collage.layout.4-grid": "Griglia da quattro",
  "collage.layout.4-top": "Una grande, tre sotto",
  "collage.layout.4-rows": "Quattro righe",
  "collage.layout.5-split": "Due sopra, tre sotto",
  "collage.layout.5-top": "Una grande, quattro sotto",
  "collage.layout.6-grid": "Due colonne, tre righe",
  "collage.layout.6-tall": "Tre colonne, due righe",
  "collage.photo": "Foto {n} di {count}",
  "collage.swap": "Scambia con la foto successiva",
  "collage.remove": "Togli questa foto",
  "collage.add": "Aggiungi foto",
  "collage.share": "Condividi collage",
  "collage.tooMany": "Un collage può contenere fino a {max} foto.",
  "collage.needTwo": "Scelga da {min} a {max} foto per un collage.",
  "strip.yourStory": "La tua storia",
  "empty.addStory": "Aggiungi una storia",
  "story.replyPill": "Invia messaggio",
  "story.seenBy": "Visto da",
  "compose.tools": "Strumenti della storia",
  "music.title": "Musica",
  "music.add": "Aggiungi musica",
  "music.change": "Musica: {title}. Cambia",
  "music.remove": "Rimuovi musica",
  "music.choose": "Scelga un brano",
  "music.chooseNote": "Dalla musica sul Suo telefono o computer. I 15 secondi che sceglie vengono riprodotti con il Suo aggiornamento.",
  "music.tooBig": "Il file è troppo grande. Scelga un brano sotto i 60 MB.",
  "music.unreadable": "Impossibile riprodurre il file. Scelga un altro brano.",
  "music.listen": "Ascolta",
  "music.stop": "Interrompi",
  "music.part": "La parte del brano che viene riprodotta",
  "music.dragNote": "Trascini lungo il brano per scegliere i 15 secondi da riprodurre.",
  "music.another": "Scegli un altro",
  "close.title": "Close friends", // en
  "close.empty": "Choose who gets your close friends updates", // en
  "close.edit": "Edit your close friends", // en
  "close.editShort": "Edit", // en
  "close.note": "When you share an update you can send it to your close friends only. They see a green ring on it, and nobody else gets it, whatever your status privacy says.", // en
  "close.saved": "Close friends: {who}", // en
  "close.cleared": "Your close friends list is empty", // en
  "close.none": "No close friends yet", // en
  "close.count_one": "{count} close friend", // en
  "close.count_other": "{count} close friends", // en
  "tile.closeLabel": "{label}, for close friends", // en
  "share.whoTitle": "Who gets this update", // en
  "share.rule": "My status privacy", // en
  "share.note": "A close friends update goes only to the people on your list, even if your status privacy changes later, and shows a green ring.", // en
  "schedule.button": "Schedule", // en
  "schedule.set": "Shares {when}. Change the time", // en
  "schedule.shortWhen": "{day} {time}", // en
  "schedule.clear": "Share now instead", // en
  "schedule.title": "Schedule update", // en
  "schedule.note": "The update is sealed on this device now, so Parley holds it without being able to read it. It’s shared at this time and lasts 24 hours from then. You can change or cancel it from My status.", // en
  "schedule.confirm": "Schedule for {when}", // en
  "schedule.shareLater": "Schedule update", // en
  "schedule.booked": "Update scheduled for {when}", // en
  "scheduled.title": "Scheduled", // en
  "scheduled.hidden": "Scheduled on another device", // en
  "scheduled.label": "Scheduled update: {what}, shares {when}", // en
  "scheduled.closeLine": "Close friends · {what}", // en
  "scheduled.edit": "Change the scheduled update", // en
  "scheduled.cancel": "Cancel the scheduled update", // en
  "scheduled.editTitle": "Scheduled update", // en
  "scheduled.editNote": "It’s shared at the new time and lasts 24 hours from then.", // en
  "scheduled.save": "Save for {when}", // en
  "scheduled.shareNow": "Share now", // en
  "scheduled.cancelShort": "Cancel it", // en
  "scheduled.moved": "Update now shares {when}", // en
  "scheduled.sharedNow": "Update shared", // en
  "scheduled.cancelTitle": "Cancel this scheduled update?", // en
  "scheduled.cancelBody": "It won’t be shared. Its photo or video is deleted from Parley’s server, and nobody it mentions gets a note.", // en
  "scheduled.keep": "Keep it", // en
  "scheduled.cancelConfirm": "Cancel update", // en
  "scheduled.cancelled": "Scheduled update cancelled", // en
  "scheduled.mentionNote": "Mention in your scheduled update", // en
  "archive.title": "Archive", // en
  "archive.open_one": "Archive, {count} update kept on this device", // en
  "archive.open_other": "Archive, {count} updates kept on this device", // en
  "archive.rowSub_one": "{count} update kept on this device", // en
  "archive.rowSub_other": "{count} updates kept on this device", // en
  "archive.onlyHere": "On this device only", // en
  "archive.settings": "Archive settings", // en
  "archive.offTitle": "The archive is off on this device", // en
  "archive.offText": "New updates aren’t kept here. Turn on “Keep my updates in the archive on this device” to keep them.", // en
  "archive.emptyTitle": "Nothing in your archive yet", // en
  "archive.emptyText": "Your updates are kept here after they leave your status, on this device only.", // en
  "archive.count_one": "{count} update", // en
  "archive.count_other": "{count} updates", // en
  "archive.tile": "{what}, {date}", // en
  "archive.liveLabel": "{label}, still on your status", // en
  "archive.viewer": "Archived update", // en
  "archive.shareAgain": "Share again", // en
  "archive.delete": "Delete from archive", // en
  "archive.deleteTitle": "Delete from the archive?", // en
  "archive.deleteBody": "It’s deleted from this device. If it’s still on your status, it stays there until it expires.", // en
  "archive.gone": "That update isn’t in the archive on this device any more.", // en
  "archive.setting": "Keep my updates in the archive on this device", // en
  "archive.settingNote": "Your updates are kept on this device only, never on Parley’s server, so you can see them and share them again after they expire. Up to your latest {max}. Signing out of this browser clears them.", // en
  "archive.clear": "Clear the archive on this device", // en
  "archive.clearTitle": "Clear the archive?", // en
  "archive.clearBody_one": "{count} update kept on this device will be deleted. Your status doesn’t change.", // en
  "archive.clearBody_other": "{count} updates kept on this device will be deleted. Your status doesn’t change.", // en
  "archive.clearConfirm": "Clear", // en
  "archive.cleared": "Archive cleared", // en
};
