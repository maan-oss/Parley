import type { Translation } from "../../types";
import type { en } from "../../ns/status";

export const fr: Translation<typeof en> = {
  privacyButton: "Confidentialité du statut",
  newText: "Nouveau statut texte",
  "mine.title": "Mon statut",
  "mine.label_one": "Mon statut, {count} statut",
  "mine.label_other": "Mon statut, {count} statuts",
  "mine.add": "Mon statut : ajouter un statut",
  "mine.summary_one": "{count} statut · {time}",
  "mine.summary_other": "{count} statuts · {time}",
  "mine.tapToAdd": "Touchez pour ajouter un statut",
  "mine.addMore": "Ajouter à mon statut",
  recent: "Récents",
  viewed: "Vus",
  muted: "En sourdine",
  "empty.title": "Vos contacts n’ont encore rien publié.",
  "empty.text": "Partagez une pensée, une photo ou une courte vidéo pour commencer.",
  mute: "Mettre les statuts en sourdine",
  unmute: "Réactiver les statuts",
  mutedToast: "Statuts de {name} en sourdine",
  unmutedToast: "Statuts de {name} réactivés",
  newUpdate: "Nouveau statut",
  "tile.photo": "statut photo",
  "tile.video": "statut vidéo",
  "tile.label": "{name} : {what}",
  "tile.labelMany_one": "{name} : {what}, {count} statut",
  "tile.labelMany_other": "{name} : {what}, {count} statuts",
  "tile.more": "Plus d’options pour {name}",
  "audience.contacts": "Vos contacts",
  "audience.except_one": "Vos contacts sauf {count} personne",
  "audience.except_other": "Vos contacts sauf {count} personnes",
  "audience.only_one": "{count} personne seulement",
  "audience.only_other": "{count} personnes seulement",
  "audience.noOne": "Personne pour l’instant",
  "audience.change": "Modifier",
  "compose.videoType": "Partagez une vidéo MP4, WebM ou QuickTime.",
  "compose.videoSize": "Les statuts vidéo peuvent faire jusqu’à {size}.",
  "compose.lengthUnknown": "Impossible de lire la durée de cette vidéo.",
  "compose.tooLong": "Les statuts vidéo peuvent durer jusqu’à {max} secondes. Celle-ci dure {length}.",
  "compose.unreadable": "Impossible de lire ce fichier.",
  "compose.failed": "Impossible de partager ce statut. Réessayez.",
  "compose.photoAlt": "La photo à partager",
  "compose.videoAlt": "La vidéo à partager",
  "compose.captionPlaceholder": "Ajouter une légende",
  "compose.caption": "Légende",
  "compose.sharing": "Partage…",
  "compose.shareVideo": "Partager la vidéo",
  "compose.sharePhoto": "Partager la photo",
  "compose.placeholder": "Écrivez un statut",
  "compose.textLabel": "Texte du statut",
  "compose.share": "Partager le statut",
  "compose.photoOrVideo": "Photo ou vidéo",
  "story.label": "Statut de {name}",
  "story.reacted": "Vous avez réagi {emoji} au statut de {name}",
  "story.replySent": "Réponse envoyée à {name}",
  "story.paused": "En pause",
  "story.play": "Lire",
  "story.pause": "Pause",
  "story.mute": "Couper le son",
  "story.unmute": "Rétablir le son",
  "story.delete": "Supprimer le statut",
  "story.close": "Fermer les statuts",
  "story.photoFrom": "Photo de {name}",
  "story.videoFrom": "Vidéo de {name}",
  "story.playVideo": "Lire la vidéo",
  "story.previous": "Statut précédent",
  "story.next": "Statut suivant",
  "story.noViews": "Pas encore de vues",
  "story.views_one": "{count} vue",
  "story.views_other": "{count} vues",
  "story.reactions_one": "{count} réaction",
  "story.reactions_other": "{count} réactions",
  "story.viewsAndReactions": "{views}, {reactions}",
  "story.quick": "Réactions rapides",
  "story.reactWith": "Réagir avec {emoji}",
  "story.moreReactions": "Plus de réactions",
  "story.reactTo": "Réagir au statut",
  "story.reactToMine": "Réagir au statut (vous avez réagi {emoji})",
  "story.replyTo": "Répondre à {name}",
  "story.replyLabel": "Répondre au statut",
  "story.sendReply": "Envoyer la réponse",
  "story.deleteTitle": "Supprimer ce statut ?",
  "story.deleteBody": "Il disparaît aussitôt pour tous ceux qui peuvent le voir. Les réponses déjà envoyées restent dans leurs discussions.",
  "story.deleted": "Statut supprimé",
  "viewers.title_one": "Vu par {count}",
  "viewers.title_other": "Vu par {count}",
  "viewers.views": "Vues",
  "viewers.reactions": "Réactions",
  "viewers.none": "Personne n’a encore vu ce statut.",
  "viewers.reacted": "A réagi {emoji}",
  "privacy.title": "Statut",
  "privacy.question": "Qui peut voir mes statuts",
  "privacy.contactsSub": "Toutes les personnes avec qui vous discutez ou que vous avez appelées",
  "privacy.except": "Mes contacts sauf…",
  "privacy.exceptSub": "Masqué pour {who}",
  "privacy.exceptEmpty": "Choisissez qui ne verra pas vos statuts",
  "privacy.only": "Partager seulement avec…",
  "privacy.onlySub": "Partagé avec {who}",
  "privacy.onlyEmpty": "Choisissez qui verra vos statuts",
  "privacy.people_one": "{count} personne",
  "privacy.people_other": "{count} personnes",
  "privacy.sharedAll": "Statut partagé avec tous vos contacts",
  "privacy.hiddenFrom": "Statut masqué pour {who}",
  "privacy.sharedOnly": "Statut partagé seulement avec {who}",
  "privacy.sharedNone": "Statut partagé avec personne",
  "privacy.note": "Les changements s’appliquent aussi aux statuts déjà partagés. Une personne exclue cesse aussitôt de les voir.",
  "privacy.exceptAll": "Tous vos contacts verront vos statuts",
  "privacy.exceptCount_one": "{count} personne ne verra pas vos statuts",
  "privacy.exceptCount_other": "{count} personnes ne verront pas vos statuts",
  "privacy.onlyNone": "Personne ne verra vos statuts",
  "privacy.onlyCount_one": "{count} personne verra vos statuts",
  "privacy.onlyCount_other": "{count} personnes verront vos statuts",
  "privacy.hideFrom": "Masquer mon statut pour…",
  "privacy.shareWith": "Partager mon statut avec…",
  "privacy.search": "Rechercher dans vos contacts",
  "privacy.loading": "Chargement de vos contacts…",
  "privacy.noContacts": "Pas encore de contacts. Une personne devient votre contact quand vous partagez une discussion ou un groupe, ou que vous l’appelez.",
  "privacy.noMatch": "Aucun contact ne correspond.",
  "mine.sending": "Envoi… {percent}",
  "mine.failed": "Échec de l’envoi. Touchez pour réessayer",
  "mine.retryLabel": "Mon statut : un statut n’a pas été envoyé. Réessayer",
  "mine.discard": "Supprimer le statut non envoyé",
  "empty.add": "Ajouter un statut",
  "time.justNow": "À l’instant",
  "time.dayAt": "{day}, {time}",
  "compose.close": "Fermer sans partager",
  "compose.emoji": "Emoji",
  "compose.font": "Police : {name}",
  "compose.backgrounds": "Fonds",
  "compose.audience": "Qui peut le voir : {audience}",
  "compose.tooLongTitle": "Cette vidéo dure {length}",
  "compose.tooLongText": "Les statuts vidéo peuvent durer jusqu’à {max} secondes. Choisissez un extrait plus court.",
  "compose.chooseAnother": "Choisir une autre vidéo",
  "font.sans": "Épurée",
  "font.serif": "Serif",
  "font.hand": "Manuscrite",
  "font.condensed": "Condensée",
  "font.mono": "Machine à écrire",
  "story.more": "Plus d’options",
  "story.message": "Envoyer un message à {name}",
  "bg.teal": "Bleu canard",
  "bg.green": "Vert",
  "bg.blue": "Bleu",
  "bg.indigo": "Indigo",
  "bg.violet": "Violet",
  "bg.magenta": "Magenta",
  "bg.rose": "Rose",
  "bg.coral": "Corail",
  "bg.orange": "Orange",
  "bg.amber": "Ambre",
  "bg.slate": "Ardoise",
  "bg.midnight": "Bleu nuit",
  "bg.cream": "Crème",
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
};
