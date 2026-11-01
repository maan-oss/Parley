import type { Translation } from "../../types";
import type { en } from "../../ns/status";

export const ca: Translation<typeof en> = {
  privacyButton: "Privacitat de l’estat",
  newText: "Nova actualització de text",
  "mine.title": "El meu estat",
  "mine.label_one": "El meu estat, {count} actualització",
  "mine.label_other": "El meu estat, {count} actualitzacions",
  "mine.add": "El meu estat: afegir una actualització d’estat",
  "mine.summary_one": "{count} actualització · {time}",
  "mine.summary_other": "{count} actualitzacions · {time}",
  "mine.tapToAdd": "Toqui per afegir una actualització d’estat",
  "mine.addMore": "Afegir al meu estat",
  recent: "Actualitzacions recents",
  viewed: "Actualitzacions vistes",
  muted: "Actualitzacions silenciades",
  "empty.title": "Encara no hi ha actualitzacions dels seus contactes.",
  "empty.text": "Comparteixi un pensament, una foto o un vídeo curt per començar.",
  mute: "Silenciar les actualitzacions",
  unmute: "Deixar de silenciar les actualitzacions",
  mutedToast: "S’han silenciat les actualitzacions de {name}",
  unmutedToast: "Les actualitzacions de {name} ja no estan silenciades",
  newUpdate: "Nova actualització",
  "tile.photo": "actualització amb foto",
  "tile.video": "actualització amb vídeo",
  "tile.label": "{name}: {what}",
  "tile.labelMany_one": "{name}: {what}, {count} actualització",
  "tile.labelMany_other": "{name}: {what}, {count} actualitzacions",
  "tile.more": "Més de {name}",
  "audience.contacts": "Els seus contactes",
  "audience.except_one": "Els seus contactes, excepte {count} persona",
  "audience.except_other": "Els seus contactes, excepte {count} persones",
  "audience.only_one": "Només {count} persona",
  "audience.only_other": "Només {count} persones",
  "audience.noOne": "Ningú encara",
  "audience.change": "Canviar",
  "compose.videoType": "Comparteixi un vídeo en MP4, WebM o QuickTime.",
  "compose.videoSize": "Les actualitzacions de vídeo poden tenir una mida de fins a {size}.",
  "compose.lengthUnknown": "No s’ha pogut llegir la durada d’aquest vídeo.",
  "compose.tooLong": "Les actualitzacions de vídeo poden durar fins a {max} segons. Aquest dura {length}.",
  "compose.unreadable": "No s’ha pogut llegir aquest fitxer.",
  "compose.failed": "No s’ha pogut compartir aquesta actualització. Torni-ho a provar.",
  "compose.photoAlt": "La foto que es comparteix",
  "compose.videoAlt": "El vídeo que es comparteix",
  "compose.captionPlaceholder": "Afegir un peu de foto",
  "compose.caption": "Peu de foto",
  "compose.sharing": "Compartint…",
  "compose.shareVideo": "Compartir el vídeo",
  "compose.sharePhoto": "Compartir la foto",
  "compose.placeholder": "Escrigui un estat",
  "compose.textLabel": "Text de l’estat",
  "compose.share": "Compartir l’actualització",
  "compose.photoOrVideo": "Foto o vídeo",
  "story.label": "Actualització de {name}",
  "story.reacted": "Ha reaccionat amb {emoji} a l’actualització de {name}",
  "story.replySent": "Resposta enviada a {name}",
  "story.paused": "En pausa",
  "story.play": "Reproduir",
  "story.pause": "Pausa",
  "story.mute": "Silenciar",
  "story.unmute": "Deixar de silenciar",
  "story.delete": "Eliminar l’actualització",
  "story.close": "Tancar les actualitzacions",
  "story.photoFrom": "Foto de {name}",
  "story.videoFrom": "Vídeo de {name}",
  "story.playVideo": "Reproduir el vídeo",
  "story.previous": "Actualització anterior",
  "story.next": "Actualització següent",
  "story.noViews": "Encara no hi ha visualitzacions",
  "story.views_one": "{count} visualització",
  "story.views_other": "{count} visualitzacions",
  "story.reactions_one": "{count} reacció",
  "story.reactions_other": "{count} reaccions",
  "story.viewsAndReactions": "{views}, {reactions}",
  "story.quick": "Reaccions ràpides",
  "story.reactWith": "Reaccionar amb {emoji}",
  "story.moreReactions": "Més reaccions",
  "story.reactTo": "Reaccionar a l’actualització",
  "story.reactToMine": "Reaccionar a l’actualització (ha reaccionat amb {emoji})",
  "story.replyTo": "Respondre a {name}",
  "story.replyLabel": "Respondre a l’actualització",
  "story.sendReply": "Enviar la resposta",
  "story.deleteTitle": "Vol eliminar aquesta actualització?",
  "story.deleteBody": "Desapareix de seguida per a tothom que la pot veure. Les respostes ja enviades es mantenen als seus xats.",
  "story.deleted": "S’ha eliminat l’actualització",
  "viewers.title_one": "Vista per {count} persona",
  "viewers.title_other": "Vista per {count} persones",
  "viewers.views": "Visualitzacions",
  "viewers.reactions": "Reaccions",
  "viewers.none": "Encara no ho ha vist ningú.",
  "viewers.reacted": "Ha reaccionat amb {emoji}",
  "privacy.title": "Estat",
  "privacy.question": "Qui pot veure les actualitzacions del meu estat",
  "privacy.contactsSub": "Tothom amb qui xateja o ha trucat",
  "privacy.except": "Els meus contactes, excepte…",
  "privacy.exceptSub": "Amagat de {who}",
  "privacy.exceptEmpty": "Triï qui no veurà les seves actualitzacions",
  "privacy.only": "Compartir només amb…",
  "privacy.onlySub": "Compartit amb {who}",
  "privacy.onlyEmpty": "Triï qui veurà les seves actualitzacions",
  "privacy.people_one": "{count} persona",
  "privacy.people_other": "{count} persones",
  "privacy.sharedAll": "L’estat es comparteix amb tots els seus contactes",
  "privacy.hiddenFrom": "L’estat està amagat de {who}",
  "privacy.sharedOnly": "L’estat només es comparteix amb {who}",
  "privacy.sharedNone": "L’estat no es comparteix amb ningú",
  "privacy.note": "Els canvis també s’apliquen a les actualitzacions ja compartides. Qui queda exclòs deixa de veure-les de seguida.",
  "privacy.exceptAll": "Tots els seus contactes veuran les seves actualitzacions",
  "privacy.exceptCount_one": "{count} persona no veurà les seves actualitzacions",
  "privacy.exceptCount_other": "{count} persones no veuran les seves actualitzacions",
  "privacy.onlyNone": "Ningú no veurà les seves actualitzacions",
  "privacy.onlyCount_one": "{count} persona veurà les seves actualitzacions",
  "privacy.onlyCount_other": "{count} persones veuran les seves actualitzacions",
  "privacy.hideFrom": "Amagar l’estat de…",
  "privacy.shareWith": "Compartir l’estat amb…",
  "privacy.search": "Cercar als seus contactes",
  "privacy.loading": "Carregant els seus contactes…",
  "privacy.noContacts": "Encara no hi ha contactes. Les persones es converteixen en contactes quan comparteix un xat o un grup amb elles, o quan les truca.",
  "privacy.noMatch": "Cap contacte no coincideix.",
  "mine.sending": "Enviant… {percent}",
  "mine.failed": "No s’ha pogut enviar. Toqui per tornar-ho a provar",
  "mine.retryLabel": "El meu estat: una actualització no s’ha enviat. Torni-ho a provar",
  "mine.discard": "Descartar l’actualització que no s’ha enviat",
  "time.justNow": "Ara mateix",
  "time.dayAt": "{day}, {time}",
  "compose.close": "Tancar sense compartir",
  "compose.emoji": "Emoji",
  "compose.font": "Lletra: {name}",
  "compose.backgrounds": "Fons",
  "compose.audience": "Qui pot veure-ho: {audience}",
  "compose.tooLongTitle": "Aquest vídeo dura {length}",
  "compose.tooLongText": "Les actualitzacions de vídeo poden durar fins a {max} segons. Triï un fragment més curt.",
  "compose.chooseAnother": "Triar un altre vídeo",
  "font.sans": "Neta",
  "font.serif": "Amb serifa",
  "font.hand": "Lletra manuscrita",
  "font.condensed": "Condensada",
  "font.mono": "Màquina d’escriure",
  "story.more": "Més opcions",
  "story.message": "Escriure a {name}",
  "bg.teal": "Verd blavós",
  "bg.green": "Verd",
  "bg.blue": "Blau",
  "bg.indigo": "Indi",
  "bg.violet": "Violeta",
  "bg.magenta": "Magenta",
  "bg.rose": "Rosa",
  "bg.coral": "Corall",
  "bg.orange": "Taronja",
  "bg.amber": "Ambre",
  "bg.slate": "Pissarra",
  "bg.midnight": "Blau nit",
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
  "strip.yourStory": "La teva story",
  "empty.addStory": "Afegeix una story",
  "story.replyPill": "Envia un missatge",
  "story.seenBy": "Vista per",
  "compose.tools": "Eines de la story",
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
