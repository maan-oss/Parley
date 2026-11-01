import type { Translation } from "../../types";
import type { en } from "../../ns/status";

export const ca: Translation<typeof en> = {
  "privacyButton": "Privacitat de l’estat",
  "newText": "Nova actualització de text",
  "mine.title": "El meu estat",
  "mine.label_one": "El meu estat, {count} actualització",
  "mine.label_other": "El meu estat, {count} actualitzacions",
  "mine.add": "El meu estat: afegir una actualització d’estat",
  "mine.summary_one": "{count} actualització · {time}",
  "mine.summary_other": "{count} actualitzacions · {time}",
  "mine.tapToAdd": "Toqui per afegir una actualització d’estat",
  "mine.addMore": "Afegir al meu estat",
  "recent": "Actualitzacions recents",
  "viewed": "Actualitzacions vistes",
  "muted": "Actualitzacions silenciades",
  "empty.title": "Encara no hi ha actualitzacions dels seus contactes",
  "empty.text": "Comparteixi un pensament, una foto o un vídeo curt per començar.",
  "mute": "Silenciar les actualitzacions",
  "unmute": "Deixar de silenciar les actualitzacions",
  "mutedToast": "S’han silenciat les actualitzacions de {name}",
  "unmutedToast": "Les actualitzacions de {name} ja no estan silenciades",
  "newUpdate": "Nova actualització",
  "tile.photo": "actualització amb foto",
  "tile.video": "actualització amb vídeo",
  "tile.label": "{name}: {what}", // en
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
  "story.viewsAndReactions": "{views}, {reactions}", // en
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
  "time.dayAt": "{day}, {time}", // en
  "compose.close": "Tancar sense compartir",
  "compose.emoji": "Emoji", // en
  "compose.font": "Lletra: {name}",
  "compose.backgrounds": "Fons",
  "bg.teal": "Verd blavós",
  "bg.green": "Verd",
  "bg.blue": "Blau",
  "bg.indigo": "Indi",
  "bg.violet": "Violeta",
  "bg.magenta": "Magenta", // en
  "bg.rose": "Rosa",
  "bg.coral": "Corall",
  "bg.orange": "Taronja",
  "bg.amber": "Ambre",
  "bg.slate": "Pissarra",
  "bg.midnight": "Blau nit",
  "bg.cream": "Crema",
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
  "story.collageFrom_one": "Collage amb {count} foto de {name}",
  "story.collageFrom_other": "Collage amb {count} fotos de {name}",
  "story.collageFrom_many": "Collage amb {count} de fotos de {name}",
  "tile.voice": "actualització de veu",
  "tile.collage": "actualització amb collage",
  "compose.removeLink": "Eliminar la previsualització de l’enllaç",
  "compose.videoSmaller": "Uns {size} un cop reduït",
  "mention.list": "Persones per esmentar",
  "mention.add": "Esmentar algú",
  "mention.you": "L’ha esmentat",
  "mention.alert": "{name} l’ha esmentat al seu estat",
  "mention.alertBody": "Actualització d’estat",
  "reshare.from": "Tornat a compartir de {name}",
  "reshare.button": "Tornar a compartir",
  "reshare.failed": "No s’ha pogut obrir aquesta actualització per tornar-la a compartir.",
  "reshare.gone": "Aquesta actualització ja no està disponible.",
  "sticker.add": "Afegir una pregunta o una enquesta",
  "sticker.title": "Afegir un adhesiu",
  "sticker.editTitle": "Canviar l’adhesiu",
  "sticker.remove": "Eliminar l’adhesiu",
  "sticker.kind": "Adhesiu",
  "sticker.question": "Pregunta",
  "sticker.poll": "Enquesta",
  "sticker.questionDefault": "Pregunta’m el que vulguis",
  "sticker.questionLabel": "La seva pregunta",
  "sticker.questionNote": "Les respostes li arriben com a respostes privades als seus xats. Ningú més no les veu.",
  "sticker.pollQuestion": "Faci una pregunta",
  "sticker.pollNote": "Només vostè veu els resultats i qui ha votat què. Els vots estan xifrats d’extrem a extrem.",
  "sticker.answerPlaceholder": "Escrigui alguna cosa…",
  "sticker.answerLabel": "Respondre la pregunta de {name}",
  "sticker.answerSend": "Enviar la resposta",
  "sticker.answerSent": "Enviat a {name}",
  "sticker.answersToChats": "Les respostes arriben als seus xats",
  "sticker.votes_one": "{count} vot",
  "sticker.votes_other": "{count} vots",
  "sticker.votes_many": "{count} de vots",
  "sticker.votesFor_one": "{count} vot",
  "sticker.votesFor_other": "{count} vots",
  "sticker.votesFor_many": "{count} de vots",
  "sticker.noVotes": "Encara no hi ha vots",
  "sticker.onlyOwner": "Només {name} veu els resultats",
  "sticker.onlyYou": "Només vostè veurà els resultats",
  "sticker.results": "Resultats de l’enquesta",
  "sticker.votersFor": "Qui ha votat {option}",
  "sticker.voted": "Ha votat {option}",
  "voice.title": "Nova actualització de veu",
  "voice.record": "Gravar una actualització de veu",
  "voice.prompt": "Digui alguna cosa",
  "voice.hint": "Fins a {max} segons",
  "voice.start": "Començar a gravar",
  "voice.stop": "Aturar la gravació",
  "voice.recording": "Gravant…",
  "voice.ready": "Escolti-ho i després comparteixi-ho",
  "voice.again": "Tornar a gravar",
  "voice.play": "Reproduir",
  "voice.pause": "Pausa",
  "voice.share": "Compartir l’actualització de veu",
  "collage.open": "Fer un collage",
  "collage.title": "Collage nou",
  "collage.layouts": "Disposicions",
  "collage.layout.2-cols": "Un al costat de l’altre",
  "collage.layout.2-rows": "Un a sobre de l’altre",
  "collage.layout.3-top": "Una de gran i dues a sota",
  "collage.layout.3-rows": "Tres files",
  "collage.layout.3-side": "Una d’alta i dues al costat",
  "collage.layout.4-grid": "Quadrícula de quatre",
  "collage.layout.4-top": "Una de gran i tres a sota",
  "collage.layout.4-rows": "Quatre files",
  "collage.layout.5-split": "Dues a dalt i tres a sota",
  "collage.layout.5-top": "Una de gran i quatre a sota",
  "collage.layout.6-grid": "Dues d’ample i tres d’alt",
  "collage.layout.6-tall": "Tres d’ample i dues d’alt",
  "collage.photo": "Foto {n} de {count}",
  "collage.swap": "Canviar amb la foto següent",
  "collage.remove": "Treure aquesta foto",
  "collage.add": "Afegir fotos",
  "collage.share": "Compartir el collage",
  "collage.tooMany": "Un collage pot tenir fins a {max} fotos.",
  "collage.needTwo": "Triï de {min} a {max} fotos per a un collage.",
  "strip.yourStory": "La teva story",
  "empty.addStory": "Afegeix una story",
  "story.replyPill": "Envia un missatge",
  "story.seenBy": "Vista per",
  "compose.tools": "Eines de la story",
  "music.title": "Música",
  "music.add": "Afegir música",
  "music.change": "Música: {title}. Canviar-la",
  "music.remove": "Eliminar la música",
  "music.choose": "Triar una cançó",
  "music.chooseNote": "Dels fitxers de música del seu telèfon o ordinador. Els 15 segons que triï es reproduiran amb la seva actualització.",
  "music.tooBig": "Aquest fitxer és massa gran. Triï una cançó de menys de 60 MB.",
  "music.unreadable": "Aquest fitxer no es pot reproduir. Triï una altra cançó.",
  "music.listen": "Escoltar",
  "music.stop": "Aturar",
  "music.part": "La part de la cançó que es reprodueix",
  "music.dragNote": "Arrossegui per la cançó per triar els 15 segons que es reprodueixen.",
  "music.another": "Triar-ne una altra",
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
