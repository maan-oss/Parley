import type { Translation } from "../../types";
import type { en } from "../../ns/thread";

export const fr: Translation<typeof en> = {
  "scam.title": "Faites attention à cette conversation",
  "scam.body": "{name} ne fait pas partie de vos contacts, et certains de ses messages ressemblent à une arnaque. Ne partagez ni codes ni PIN, et n’envoyez pas d’argent.",
  "scam.block": "Bloquer",
  "scam.report": "Signaler",
  "scam.trust": "Faire confiance à cette conversation",
  gone: "Cette discussion n’existe plus",
  "goneText": "Elle a peut-être été supprimée, ou le lien est incorrect. Vos autres discussions sont dans la liste.",
  label: "Discussion avec {name}",
  blocked: "Bloqué(e)",
  tapForInfo: "Touchez pour voir les infos",
  channelSubtitle_one: "{count} membre · Annonces",
  channelSubtitle_other: "{count} membres · Annonces",
  noLongerIn: "Vous ne faites plus partie de ce groupe",
  justYou: "Vous seul(e)",
  typingNames_one: "{names} est en train d’écrire",
  typingNames_other: "{names} sont en train d’écrire",
  typingNamed: "{name} est en train d’écrire",
  typingSomeone: "Quelqu’un est en train d’écrire",
  recordingNames_one: "{names} est en train d’enregistrer un audio",
  recordingNames_other: "{names} sont en train d’enregistrer un audio",
  moreOptions: "Plus d’options",
  youBlocked: "Vous avez bloqué {name}.",
  unblock: "Débloquer",
  adminsOnlyChannel: "Seuls les admins peuvent publier dans cette chaîne.",
  adminsOnlySend: "Seuls les admins peuvent envoyer des messages",
  clearBody: "Les messages sont supprimés de votre copie de cette discussion. La discussion reste dans votre liste.",
  edited: "Modifié",
  forwarded: "Transféré",
  someone: "Quelqu’un",
  statusQuote: "{name} · Statut",
  unreadDivider_one: "{count} message non lu",
  unreadDivider_other: "{count} messages non lus",
  deleteMany_one: "Supprimer {count} message ?",
  deleteMany_other: "Supprimer {count} messages ?",
  "call.video": "Appel vidéo",
  "call.voice": "Appel vocal",
  "search.inChat": "Rechercher dans la discussion",
  "search.placeholder": "Rechercher dans cette discussion",
  "search.found_one": "{count} résultat",
  "search.found_other": "{count} résultats",
  "search.close": "Fermer la recherche",
  "search.none": "Aucun message ne correspond.",
  "select.cancel": "Annuler la sélection",
  "pinned.go": "Aller au message épinglé",
  "pinned.one": "Message épinglé",
  "pinned.many_one": "Épinglés · {count} message",
  "pinned.many_other": "Épinglés · {count} messages",
  "pinSheet.title": "Épingler le message",
  "pinSheet.day": "Pendant 24 heures",
  "pinSheet.week": "Pendant 7 jours",
  "pinSheet.month": "Pendant 30 jours",
  "pinSheet.note": "Il reste en haut de la conversation pendant la durée choisie.",
  "pinSheet.full": "Cette conversation a déjà {count} messages épinglés. Désépinglez-en un d’abord.",
  "scheduled.edit": "Modifier l’appel programmé",
  "scheduled.today": "Appel aujourd’hui à {time}",
  "scheduled.tomorrow": "Appel demain à {time}",
  "scheduled.on": "Appel le {day} à {time}",
  "scheduled.video": "vidéo",
  "scheduled.voice": "vocal",
  "intro.channel": "Seuls les admins publient dans cette chaîne.",
  "intro.self": "Vous seul pouvez lire ce que vous écrivez ici.",
  "intro.disappearing": "Disparaissent au bout de {length}",
  "export.deleted": "(supprimé)",
  "forward.title": "Transférer à",
  "text.more": "Show more", // en
  "text.less": "Show less", // en
  "forward.done_one": "Transféré",
  "forward.done_other": "{count} messages transférés",
  "forward.partial_one": "{count} transféré. Les messages à vue unique et les positions en direct ne peuvent pas être transférés.",
  "forward.partial_other": "{count} transférés. Les messages à vue unique et les positions en direct ne peuvent pas être transférés.",
  "forward.none": "Les messages à vue unique et les positions en direct ne peuvent pas être transférés.",
  "react.bar": "Réagir au message",
  "react.with": "Réagir avec {emoji}",
  "react.open": "Réagir",
  "msg.reply": "Répondre",
  "msg.forward": "Transférer",
  "msg.saveToFiles": "Enregistrer dans mes fichiers",
  "msg.star": "Ajouter aux favoris",
  "msg.unstar": "Retirer des favoris",
  "msg.pin": "Épingler",
  "msg.unpin": "Désépingler",
  "msg.select": "Sélectionner",
  "msg.edit": "Modifier",
  "msg.info": "Infos du message",
  "msg.deleteForMe": "Supprimer pour moi",
  "msg.deleteForEveryone": "Supprimer pour tout le monde",
  "msg.options": "Options du message",
  "preview.deleted": "Ce message a été supprimé",
  "preview.photo": "Photo",
  "preview.photos_one": "{count} photo",
  "preview.photos_other": "{count} photos",
  "preview.video": "Vidéo",
  "preview.document": "Document",
  "preview.voice": "Message vocal",
  "preview.voiceLength": "Message vocal · {seconds} s",
  "preview.contact": "Contact",
  "preview.contactNamed": "Contact · {name}",
  "preview.poll": "Sondage",
  "preview.event": "Événement",
  "preview.eventNamed": "Événement · {title}",
  "preview.pollNamed": "Sondage · {question}",
  "preview.location": "Position",
  "preview.live": "Position en direct",
  "preview.liveEnded": "Position en direct terminée",
  "preview.sticker": "Autocollant",
  "preview.message": "Message",
  "waiting": "En attente de ce message. Cela peut prendre un moment.",
  "askAgain": "Redemander",
  "askedAgain": "Redemandé. Il arrivera dès que son appareil sera en ligne.",
  "askAgainFailed": "Ce message ne peut pas être redemandé d'ici.",
  "event.new": "Nouvel événement",
  "event.send": "Envoyer l’événement",
  "event.title": "Nom de l’événement",
  "event.place": "Lieu (facultatif)",
  "event.going": "Je viens",
  "event.maybe": "Peut-être",
  "event.cantGo": "Je ne peux pas",
  "event.goingNames": "Viennent : {names}",
  "doc.pages_one": "{count} page",
  "doc.pages_other": "{count} pages",
  "doc.download": "Télécharger",
  "contact.unavailable": "Contact indisponible",
  "contact.message": "Envoyer un message",
  "poll.single": "Choisissez une réponse",
  "poll.multi": "Choisissez une ou plusieurs réponses",
  "poll.votes_one": "{count} vote",
  "poll.votes_other": "{count} votes",
  "poll.new": "Nouveau sondage",
  "poll.send": "Envoyer le sondage",
  "schedule.menu": "Programmer un message",
  "schedule.title": "Programmer un message",
  "schedule.quickHour": "Dans une heure",
  "schedule.quickEvening": "Ce soir",
  "schedule.quickMorning": "Demain matin",
  "schedule.date": "Date",
  "schedule.time": "Heure",
  "schedule.note": "Parley l’envoie à l’heure choisie, même si vous avez fermé l’application.",
  "schedule.typeFirst": "Écrivez d’abord votre message, puis programmez-le.",
  "schedule.booked": "Envoi prévu le {when}.",
  "schedule.barTitle": "Programmés",
  "schedule.sendsAt": "Envoi le {when}",
  "schedule.hidden": "Message programmé",
  "schedule.sendNow": "Envoyer maintenant",
  "schedule.cancel": "Annuler",
  "poll.question": "Posez une question",
  "poll.option": "Option {n}",
  "poll.removeOption": "Retirer l’option",
  "poll.addOption": "Ajouter une option",
  "poll.multiple": "Autoriser plusieurs réponses",
  "voice.play": "Lire le message vocal",
  "voice.pause": "Mettre le message vocal en pause",
  "voice.yours": "Votre message vocal",
  "voice.transcript": "Transcription",
  "voice.theirs": "Un message vocal",
  "voice.record": "Enregistrer un message vocal",
  "voice.recording": "Enregistrement…",
  "voice.cancel": "Annuler l’enregistrement",
  "voice.send": "Envoyer le message vocal",
  "send.notSent": "Non envoyé",
  "send.retry": "Réessayer",
  "send.cancel": "Annuler l’envoi",
  "send.progress": "Envoi, {percent}",
  "voice.holdHint": "Maintenez pour enregistrer, relâchez pour envoyer",
  "voice.slideCancel": "Glissez pour annuler",
  "voice.lockHint": "Glissez vers le haut pour verrouiller",
  "voice.stop": "Arrêter et écouter",
  "voice.delete": "Supprimer l’enregistrement",
  "voice.playRecording": "Écouter l’enregistrement",
  "voice.pauseRecording": "Mettre l’enregistrement en pause",
  "voice.locked": "Enregistrement en cours. Envoyez-le quand vous avez fini.",
  "voice.cancelled": "Enregistrement supprimé",
  "voice.level": "Niveau sonore",
  "mention.message": "Envoyer un message à {name}",
  "mention.everyone": "Tous les membres de ce groupe",
  "mention.list": "Mentionner quelqu’un",
  "composer.placeholder": "Message",
  "composer.editPlaceholder": "Modifier le message",
  "composer.editing": "Modification du message",
  "composer.emoji": "Emoji et autocollants",
  "composer.attach": "Joindre",
  "composer.closeAttach": "Fermer les pièces jointes",
  "composer.send": "Envoyer",
  "composer.saveEdit": "Enregistrer la modification",
  "composer.exited": "Vous ne pouvez plus envoyer de messages à ce groupe.",
  "location.current": "Ma position actuelle",
  "location.openMaps": "Ouvrir dans Plans",
  "location.liveUntil": "En direct jusqu’à {time}",
  "location.updated": "Mise à jour à {time}",
  "location.lastUpdated": "Dernière mise à jour à {time}",
  "location.stop": "Arrêter le partage",
  "location.share": "Partager la position",
  "location.blockedTitle": "L’accès à la position est bloqué",
  "location.unavailableTitle": "Votre position n’est pas disponible",
  "location.blockedBody": "Ce navigateur ne laisse pas Parley voir où vous êtes. Autorisez la localisation pour ce site dans les paramètres du navigateur, puis réessayez.",
  "location.unavailableBody": "Cet appareil n’a pas pu déterminer où vous êtes. Vérifiez que la localisation est activée, puis réessayez.",
  "location.finding": "Recherche de votre position…",
  "location.sendCurrent": "Envoyer votre position actuelle",
  "location.accuracy": "Précision : {distance}",
  "location.waiting": "En attente de votre position",
  "location.shareLive": "Partager la position en direct",
  "location.liveHint": "Mise à jour ici toutes les 15 secondes environ tant que Parley est ouvert sur cet appareil.",
  "location.liveFor": "Partager la position en direct pendant",
  "emoji.smileys": "Smileys",
  "emoji.gestures": "Gestes",
  "emoji.hearts": "Cœurs",
  "emoji.food": "Nourriture",
  "emoji.nature": "Nature",
  "emoji.travel": "Voyages",
  "emoji.gifs": "GIF",
  "emoji.stickers": "Autocollants",
  "emoji.insert": "Insérer {emoji}",
  "emoji.tab": "Émojis",
  "emoji.search": "Rechercher un émoji",
  "emoji.recent": "Utilisés récemment",
  "emoji.activities": "Activités",
  "emoji.objects": "Objets",
  "emoji.noResults": "Aucun émoji ne correspond à « {query} »",
  "emoji.searchNote": "Cherche dans les noms anglais",
  "emoji.skinTone": "Teint",
  "emoji.tone0": "Par défaut",
  "emoji.tone1": "Clair",
  "emoji.tone2": "Moyennement clair",
  "emoji.tone3": "Intermédiaire",
  "emoji.tone4": "Moyennement foncé",
  "emoji.tone5": "Foncé",
  "composer.keyboard": "Afficher le clavier",
  "gif.search": "Rechercher des GIF",
  "gif.none": "Aucun GIF trouvé.",
  "gif.send": "Envoyer ce GIF",
  "gif.powered": "Propulsé par GIPHY",
  "contactSheet.title": "Partager un contact",
  "contactSheet.search": "Rechercher par nom, nom d’utilisateur ou numéro",
  "contactSheet.contacts": "Contacts",
  "contactSheet.noMatch": "Personne ne correspond pour l’instant.",
  "contactSheet.empty": "Vos contacts apparaîtront ici dès que vous aurez discuté avec quelqu’un ou l’aurez appelé.",
  "wallpaper.title": "Thème de la discussion",
  "wallpaper.applied": "Thème {name} appliqué",
  "wallpaper.chatOnly": "Les thèmes ne s’appliquent qu’à cette discussion.",
  "wallpaper.defaultHint": "Utilisé pour les discussions qui n’ont pas leur propre thème.",
  "wallpaper.default": "Par défaut",
  "wallpaper.paper": "Papier",
  "wallpaper.dusk": "Crépuscule",
  "wallpaper.ocean": "Océan",
  "wallpaper.ember": "Braise",
  "wallpaper.moss": "Mousse",
  "background.label": "Fond : {name}",
  "disappearing.title": "Messages éphémères",
  "disappearing.off": "Désactivés",
  "disappearing.offHint": "Les messages restent jusqu’à ce que vous les supprimiez",
  "disappearing.dayHint": "Les messages disparaissent au bout d’un jour",
  "disappearing.weekHint": "Les messages disparaissent au bout d’une semaine",
  "disappearing.monthsHint": "Les messages disparaissent au bout de trois mois",
  "disappearing.note": "Les nouveaux messages suivent ce réglage. Les messages existants ne changent pas.",
  "disappearing.offToast": "Messages éphémères désactivés",
  "disappearing.onToast": "Les messages disparaissent au bout de {length}",
  "info.sent": "Envoyé",
  "info.sending": "Envoi en cours",
  "info.delivered": "Distribué",
  "info.notDelivered": "Pas encore distribué",
  "info.read": "Lu",
  "info.notRead": "Pas encore lu",
  "info.sentToGroup_one": "Envoyé à {count} autre personne de ce groupe.",
  "info.sentToGroup_other": "Envoyé à {count} autres personnes de ce groupe.",
  "info.sentToChannel_one": "Envoyé à {count} autre personne de cette chaîne.",
  "info.sentToChannel_other": "Envoyé à {count} autres personnes de cette chaîne.",
  "preview.deletedYou": "Vous avez supprimé ce message",
  deleteOne: "Supprimer le message ?",
  scrollDown: "Aller au message le plus récent",
  "messages": "Messages",
  newBelow_one: "{count} nouveau message",
  newBelow_other: "{count} nouveaux messages",
  "react.more": "Plus de réactions",
  "react.title": "Réactions",
  "react.all": "Toutes {count}",
  "react.tapToRemove": "Touchez pour retirer",
  "react.summary_one": "{count} réaction. Voir qui a réagi",
  "react.summary_other": "{count} réactions. Voir qui a réagi",
  "voice.speed": "Vitesse de lecture {speed}",
  "voice.position": "Position dans le message vocal",
  "doc.open": "Ouvrir {name}",
  "poll.viewVotes": "Voir les votes",
  "poll.noVotes": "Aucun vote",
  "reply.label": "En réponse à {name} : {text}",
  "reply.labelYou": "En réponse à votre message : {text}",
  "contact.saveName": "Enregistrer {name} dans vos contacts",
  "pinned.of": "Message épinglé {index} sur {total}",
  "pinned.all": "Messages épinglés",
  "pinned.until": "Épinglé jusqu’au {when}",
  "tray.remove": "Retirer cette photo",
  "tray.photo": "Photo {index} sur {total}",
  "tray.previous": "Photo précédente",
  "tray.next": "Photo suivante",
  "tray.show": "Afficher la photo {index} sur {total}",
  "tray.add": "Ajouter des photos",
  "tray.caption": "Ajouter une légende",
  "contactSheet.unpick": "Retirer {name}",
  "contactSheet.send_one": "Envoyer le contact",
  "contactSheet.send_other": "Envoyer {count} contacts",
  "contactSheet.pick": "Choisissez qui partager",
  "schedule.actionAt": "Programmer pour {when}",
  "schedule.prevMonth": "Mois précédent",
  "schedule.nextMonth": "Mois suivant",
  "schedule.hour": "Heure",
  "schedule.minute": "Minute",
  "schedule.period": "Matin ou après-midi",
  "info.noTime": "Heure non enregistrée",
  "msg.privately": "Envoyer un message en privé",
  "recordingVideoNames_one": "{names} est en train d’enregistrer une vidéo",
  "recordingVideoNames_other": "{names} sont en train d’enregistrer une vidéo",
  "preview.videoNote": "Message vidéo",
  "videoNote.record": "Enregistrer un message vidéo",
  "videoNote.holdHint": "Maintenez pour enregistrer une vidéo, relâchez pour envoyer",
  "videoNote.switchToVideo": "Passer au message vidéo",
  "videoNote.switchToVoice": "Passer au message vocal",
  "videoNote.send": "Envoyer le message vidéo",
  "videoNote.flip": "Changer de caméra",
  "videoNote.camera": "Aperçu de la caméra",
  "videoNote.time": "Durée enregistrée",
  "videoNote.locked": "Enregistrement d’un message vidéo. Envoyez-le quand vous avez fini.",
  "videoNote.hold": "Enregistrement d’un message vidéo. Relâchez pour envoyer.",
  "videoNote.limitSent": "Les messages vidéo durent 1 minute maximum, le vôtre a donc été envoyé.",
  "videoNote.play": "Lire le message vidéo",
  "videoNote.pause": "Mettre le message vidéo en pause",
  "videoNote.length": "Message vidéo · {length}",
  "videoNote.load": "Charger le message vidéo",
  "videoNote.muted": "Lecture sans son",
  "videoNote.yours": "Votre message vidéo",
  "videoNote.theirs": "Un message vidéo",
  "intro.encrypted": "Les messages et les appels sont chiffrés de bout en bout. Seules les personnes de cette discussion peuvent les lire, les écouter ou les partager.",
  "intro.learnMore": "En savoir plus",
  "intro.encryptedGroup": "Les messages et les appels sont chiffrés de bout en bout. Seules les personnes de ce groupe peuvent les lire, les écouter ou les partager.",
  "event.past": "Choisissez une heure qui n’est pas encore passée.",
  "wallpaper.doodles": "Gribouillis",
  "wallpaper.sage": "Sauge",
  "wallpaper.mint": "Menthe",
  "wallpaper.sky": "Ciel",
  "wallpaper.iris": "Iris",
  "wallpaper.lavender": "Lavande",
  "wallpaper.blush": "Rose poudré",
  "wallpaper.peach": "Pêche",
  "wallpaper.butter": "Beurre",
  "sticker.search": "Rechercher des autocollants",
  "sticker.searchNote": "Cherche dans les noms des autocollants",
  "sticker.noResults": "Aucun autocollant ne correspond à « {query} »",
  "sticker.sections": "Packs d’autocollants",
  "sticker.recent": "Récents",
  "sticker.favourites": "Favoris",
  "sticker.yours": "Vos autocollants",
  "sticker.create": "Créer",
  "sticker.createLabel": "Créer un autocollant à partir d’une photo",
  "sticker.sendNamed": "Envoyer l’autocollant : {name}",
  "sticker.addFavourite": "Ajouter aux favoris",
  "sticker.removeFavourite": "Retirer des favoris",
  "sticker.favourited": "Ajouté aux autocollants favoris",
  "sticker.unfavourited": "Retiré des autocollants favoris",
  "sticker.favouriteFailed": "Impossible d’enregistrer cet autocollant sur cet appareil.",
  "sticker.delete": "Supprimer l’autocollant",
  "sticker.deleted": "Autocollant supprimé",
  "sticker.credit": "Autocollants animés issus de Noto Emoji de Google, sous licence CC BY 4.0",
  "stickerMaker.title": "Nouvel autocollant",
  "stickerMaker.preview": "Aperçu de votre autocollant",
  "stickerMaker.hint": "Faites glisser la photo pour la placer. Pincez ou utilisez le curseur pour zoomer.",
  "stickerMaker.zoom": "Zoom",
  "stickerMaker.zoomIn": "Zoom avant",
  "stickerMaker.zoomOut": "Zoom arrière",
  "stickerMaker.shape": "Forme de l’autocollant",
  "stickerMaker.rounded": "Arrondi",
  "stickerMaker.cutOut": "Détourer la personne",
  "stickerMaker.cutting": "Recherche de la personne…",
  "stickerMaker.noPerson": "Il n’y a personne à détourer sur cette photo, l’autocollant reste donc arrondi.",
  "stickerMaker.cutFailed": "Le détourage n’est pas disponible sur cet appareil, l’autocollant reste donc arrondi.",
  "stickerMaker.outline": "Contour blanc",
  "stickerMaker.send": "Envoyer l’autocollant",
  "sticker.sendPicture": "Envoyer cet autocollant",
  "forwardedMany": "Forwarded many times", // en
  "forward.search": "Search chats", // en
  "forward.picked": "Chosen chats", // en
  "forward.chats": "Chats", // en
  "forward.unpick": "Remove {name}", // en
  "forward.send": "Send", // en
  "forward.count": "{n} of {max}", // en
  "forward.pickOne": "Pick one chat", // en
  "forward.pickUpTo": "Pick up to {count} chats", // en
  "forward.forwardedNote": "This was forwarded before, so it can go to one group at a time.", // en
  "forward.manyNote": "Forwarded many times. To slow down rumours, it can go to one chat at a time.", // en
  "forward.limitChats": "You can forward to up to {count} chats at a time", // en
  "forward.limitGroups": "A forwarded message can go to one group at a time", // en
  "forward.noMatch": "No chats match “{query}”", // en
  "forward.noChats": "No chats to forward to yet", // en
  "forward.doneChats_one": "Forwarded to {count} chat", // en
  "forward.doneChats_other": "Forwarded to {count} chats", // en
  "searchWeb.action": "Search the web", // en
  "searchWeb.title": "Search the web?", // en
  "searchWeb.body": "The words of this message go to Google in a new tab, outside Parley, so you can check whether they’re true. Nothing else from the chat goes with them.", // en
  "searchWeb.go": "Search", // en
  "preview.payment": "Payment", // en
  "preview.paymentRequest": "Payment request", // en
  "pay.preview.request": "{amount} request", // en
  "pay.preview.send": "{amount} payment", // en
  "pay.preview.withNote": "{line} · {note}", // en
  "pay.attach": "Payment", // en
  "pay.copyId": "Copy UPI ID", // en
  "pay.note.unverified": "Parley doesn’t move money and can’t see payments. “Paid” and “Received” are what people tap here, so check your UPI app or bank before you count on them.", // en
  "pay.note.appRefuses": "If your UPI app won’t open this payment, pay {id} from the app yourself, or scan the QR code.", // en
  "pay.chooser": "Pay with", // en
  "pay.payShare": "Pay {amount}", // en
  "pay.payWithUpi": "Pay with UPI", // en
  "pay.iPaid": "I’ve paid", // en
  "pay.shareId": "Share my UPI ID", // en
  "pay.shared": "Your UPI ID is on the card", // en
  "pay.received": "Received", // en
  "pay.notReceived": "Not received", // en
  "pay.label.send": "Payment", // en
  "pay.label.split_one": "Split bill · {count} person", // en
  "pay.label.split_other": "Split bill · {count} people", // en
  "pay.label.request": "Payment request", // en
  "pay.stranger.title": "{name} isn’t in your contacts.", // en
  "pay.stranger.body": "Only pay people you know.", // en
  "pay.stranger.bodySend": "You never need a PIN or a code to receive money.", // en
  "pay.details": "Details", // en
  "pay.detailsTitle": "Payment details", // en
  "pay.qr.title": "Pay with UPI", // en
  "pay.qr.noApp": "No UPI app opened on this phone. Scan this code from a phone that has one.", // en
  "pay.qr.to": "to {name}", // en
  "pay.qr.toFor": "to {name} · {note}", // en
  "pay.qr.label": "UPI QR code to pay {amount} to {name}", // en
  "pay.qr.scan": "Scan with any UPI app", // en
  "pay.qr.scanShare": "Scan to pay {amount} from another phone", // en
  "pay.upiId": "UPI ID", // en
  "pay.strangerSheet.title": "Pay someone you don’t know?", // en
  "pay.strangerSheet.body": "{name} isn’t in your contacts. Scammers send payment requests that look real: only pay if you know who this is and what it’s for.", // en
  "pay.strangerSheet.tip1": "Your UPI app shows whose account you’re paying. Check the name before you enter your PIN.", // en
  "pay.strangerSheet.tip2": "You never enter your UPI PIN to receive money.", // en
  "pay.strangerSheet.payAnyway": "Pay anyway", // en
  "pay.cancel.title": "Cancel this request?", // en
  "pay.cancel.body": "The card will say it was cancelled, and nobody can pay it from Parley any more.", // en
  "pay.cancel.action": "Cancel request", // en
  "pay.cancel.sendTitle": "Cancel this payment?", // en
  "pay.cancel.sendBody": "The card will say it was cancelled. If you’ve already paid in your UPI app, this doesn’t undo it.", // en
  "pay.cancel.sendAction": "Cancel payment", // en
  "pay.status.due": "Not paid yet", // en
  "pay.status.dueYou": "Not paid yet", // en
  "pay.status.waiting": "Waiting for {name} to pay", // en
  "pay.status.paid": "Paid · waiting for {name} to confirm", // en
  "pay.status.paidYou": "Paid · waiting for you to confirm", // en
  "pay.status.received": "Received · confirmed by {name}", // en
  "pay.status.receivedYou": "Received · you confirmed it", // en
  "pay.status.missing": "{name} says it hasn’t arrived", // en
  "pay.status.missingYou": "You said it hasn’t arrived", // en
  "pay.status.declined": "{name} declined", // en
  "pay.status.declinedYou": "You declined", // en
  "pay.status.askedId": "{name} wants to pay you. Share your UPI ID to get it.", // en
  "pay.status.waitingId": "Waiting for {name}’s UPI ID", // en
  "pay.status.cancelled": "{name} cancelled this request", // en
  "pay.status.cancelledYou": "You cancelled this request", // en
  "pay.status.cancelledSend": "{name} cancelled this payment", // en
  "pay.status.cancelledSendYou": "You cancelled this payment", // en
  "pay.status.cancelledSplit": "Cancelled", // en
  "pay.tally": "{received} of {total} received", // en
  "pay.confirmShort": "Confirm", // en
  "pay.chip.due": "Not paid", // en
  "pay.chip.paid": "Paid", // en
  "pay.chip.received": "Received", // en
  "pay.chip.missing": "Not received", // en
  "pay.chip.declined": "Declined", // en
  "pay.paid.title": "Mark as paid", // en
  "pay.paid.body": "Let {name} know you’ve paid {amount}. They’ll be asked to confirm it arrived.", // en
  "pay.paid.utr": "UPI transaction ID (optional)", // en
  "pay.paid.utrHint": "The 12-digit UTR or transaction ID your UPI app shows after paying.", // en
  "pay.paid.notYet": "Not yet", // en
  "pay.confirm.title": "Payment from {name}", // en
  "pay.confirm.said": "{name} says they’ve paid you {amount}. Did it reach your account?", // en
  "pay.confirm.notSaid": "{name} hasn’t said they’ve paid {amount} yet. Mark it received if it reached you another way.", // en
  "pay.confirm.check": "Check your UPI app or bank first: Parley can’t see payments.", // en
  "pay.utr": "Transaction ID", // en
  "pay.utrShort": "UTR {utr}", // en
  "pay.detail.paid": "Paid · {time}", // en
  "pay.detail.received": "Received · {time}", // en
  "pay.detail.missing": "Not received · {time}", // en
  "pay.payTo": "Pay to", // en
  "pay.noIdYet": "No UPI ID shared yet", // en
  "pay.from": "From", // en
  "pay.who": "Who pays", // en
  "pay.markReceived": "Mark received", // en
  "pay.unpaid": "I haven’t paid yet", // en
  "pay.decline": "Decline request", // en
  "pay.declineSend": "Decline payment", // en
  "pay.sheetTitle": "Payment", // en
  "pay.form.request": "Request money", // en
  "pay.form.send": "Send money", // en
  "pay.form.payWho": "Pay who?", // en
  "pay.form.total": "Total", // en
  "pay.form.amount": "Amount", // en
  "pay.form.limit": "Up to {max} per payment", // en
  "pay.form.each_one": "{each} from 1 person", // en
  "pay.form.each_other": "{each} each from {count} people", // en
  "pay.form.eachWithYou_one": "{each} each, split {count} way with you", // en
  "pay.form.eachWithYou_other": "{each} each, split {count} ways with you", // en
  "pay.form.notePlaceholder": "What’s it for? (optional)", // en
  "pay.form.note": "Note", // en
  "pay.form.splitWith": "Split with", // en
  "pay.form.all": "All", // en
  "pay.form.none": "None", // en
  "pay.form.equally": "Equally", // en
  "pay.form.custom": "Custom amounts", // en
  "pay.form.withMe": "Count my share", // en
  "pay.form.withMeSub": "You paid the bill and keep your own part", // en
  "pay.form.shareOf": "{name}’s share", // en
  "pay.form.paidTo": "Paid to your UPI ID", // en
  "pay.form.change": "Change", // en
  "pay.form.savedForNext": "Saved in Settings → Payments for next time. People see it only on cards you send them.", // en
  "pay.form.idFromCard": "From a payment card {name} sent", // en
  "pay.form.noIdKnown": "{name} hasn’t shared a UPI ID with you yet. Parley will ask for it on the card, and you can pay once they share it.", // en
  "pay.form.footnote": "You pay and get paid in your own UPI app. Parley never sees your bank details or your PIN.", // en
  "pay.form.pickSomeone": "Pick at least one person.", // en
  "pay.form.pickPayee": "Pick who you’re paying.", // en
  "pay.form.enterAmount": "Enter an amount.", // en
  "pay.form.range": "Enter an amount between {min} and {max}.", // en
  "pay.form.shareRange": "Each person’s share must be between {min} and {max}.", // en
  "pay.form.requestAmount": "Request {amount}", // en
  "pay.form.requestAction": "Request money", // en
  "pay.form.payAmount": "Pay {amount}", // en
  "pay.form.payAction": "Pay", // en
  "pay.form.askId": "Ask {name} for their UPI ID", // en
  "pay.noAppToast": "No UPI app on this phone. The card’s Details has its QR code, to scan from another phone.", // en
  "statusAnswer": "{name} · Question", // en
  "statusMention.label": "Status mention", // en
  "statusMention.theirs": "{name} mentioned you in their status", // en
  "statusMention.mine": "You mentioned them in your status", // en
  "statusMention.view": "View", // en
  "statusMention.gone": "This status update has ended.", // en
  "preview.statusMention": "Status mention", // en
  "search.byDate": "Search by date", // en
  "search.byDateTitle": "Go to date", // en
  "search.byDateEmpty": "No messages here yet.", // en
  "search.byDateNote": "Pick a day with messages, back to {from}, to go to its first message.", // en
  "search.filters": "Search filters", // en
  "event.remind.title": "Remind me", // en
  "event.remind.atTime": "At the time", // en
  "event.remind.min15": "15 minutes before", // en
  "event.remind.hour1": "1 hour before", // en
  "event.remind.day1": "1 day before", // en
  "event.remind.none": "Don’t remind me", // en
  "event.remind.on": "Reminder · {when}", // en
  "event.remind.off": "Remind me", // en
  "event.remind.done": "You’ll be reminded {when}", // en
  "event.remind.alertTitle": "Event reminder", // en
  "event.remind.startsNow": "Starting now · {time}", // en
  "event.remind.startsAt": "Starts at {time}", // en
  "event.remind.startsTomorrow": "Starts tomorrow at {time}", // en
  "event.remind.open": "Open event", // en
  "event.remind.form": "Remind people who are going", // en
  "event.remind.formHint": "Everyone who answers Going is reminded then. Each person can change their own.", // en
  "event.calendar.action": "Add to calendar", // en
  "event.calendar.title": "Add to calendar", // en
  "event.calendar.google": "Google Calendar", // en
  "event.calendar.googleHint": "Opens Google Calendar with the event filled in", // en
  "event.calendar.file": "Calendar file (.ics)", // en
  "event.calendar.fileHint": "For Apple Calendar, Outlook and most calendar apps", // en
  "event.calendar.note": "The event’s name, time and place leave Parley for the calendar you pick.", // en
  "event.calendar.saved": "Calendar file saved", // en
  "event.calendar.from": "From a Parley chat", // en
  "event.past.card": "This event has passed", // en
  "location.openGoogle": "Open in Google Maps", // en
  "location.modes": "What to share", // en
  "location.mode.current": "Current", // en
  "location.mode.live": "Live", // en
  "location.mode.search": "Search", // en
  "location.mode.pin": "Pin a spot", // en
  "location.searchPlaceholder": "Search for a place", // en
  "location.searchTitle": "Search for a place", // en
  "location.searchHint": "Type a place or an address. Results appear as you type.", // en
  "location.searchEmpty": "Nothing matches “{query}”.", // en
  "location.searchFailed": "Place search isn’t available right now. Try again in a moment.", // en
  "location.sendPlace": "Send this place", // en
  "location.pinHint": "Drag the map until the pin is on the spot you want to send.", // en
  "location.sendSpot": "Send this spot", // en
  "location.pinned": "Pinned spot", // en
  "wallpaper.tabs": "Theme sections", // en
  "wallpaper.tabBackground": "Background", // en
  "wallpaper.tabChat": "Chat", // en
  "wallpaper.bubble.classic": "Classic", // en
  "wallpaper.bubble.soft": "Soft", // en
  "wallpaper.bubble.outline": "Outline", // en
  "wallpaper.bubble.glass": "Glass", // en
  "wallpaper.bubble.sharp": "Sharp", // en
  "wallpaper.bubble.pill": "Pill", // en
  "wallpaper.bubble.candy": "Candy", // en
  "wallpaper.bubble.forest": "Forest", // en
  "wallpaper.bubbleApplied": "{name} bubbles applied", // en
  "wallpaper.bubbleGroup": "Bubble styles", // en
  "wallpaper.bubbleHint": "Your messages and the ones you receive take this style.", // en
  "wallpaper.select": "Select", // en
  "wallpaper.cancel": "Cancel", // en
  "wallpaper.selected": "{n} selected", // en
  "wallpaper.deleteSelected": "Delete ({n})", // en
  "wallpaper.photosDeleted": "Photos deleted", // en
  "wallpaper.photoN": "Photo {n}", // en
  "wallpaper.summary": "{wall} · {bubble}", // en
};
