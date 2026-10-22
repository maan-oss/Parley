import type { Translation } from "../../types";
import type { en } from "../../ns/media";

export const fr: Translation<typeof en> = {
  "attach.photos": "Photos",
  "attach.camera": "Appareil photo",
  "attach.audio": "Audio",
  "sending.photo": "Envoi de la photo",
  "sending.photos_one": "Envoi de {count} photo",
  "sending.photos_other": "Envoi de {count} photos",
  "sending.video": "Envoi de la vidéo",
  "sending.viewOncePhoto": "Envoi de la photo à vue unique",
  "sending.viewOnceVideo": "Envoi de la vidéo à vue unique",
  openPhoto: "Ouvrir la photo",
  openPhotoOf: "Ouvrir la photo {index} sur {count}",
  photoUnavailable: "Photo indisponible",
  playVideo: "Lire la vidéo",
  videoLength: "Vidéo · {length}",
  tapToLoad: "Touchez pour charger",
  loadPhoto: "Charger la photo",
  loadPhotos_one: "Charger {count} photo",
  loadPhotos_other: "Charger {count} photos",
  loadVideo: "Charger la vidéo",
  "viewOnce.title": "Vue unique",
  "viewOnce.photoTitle": "Photo à vue unique",
  "viewOnce.videoTitle": "Vidéo à vue unique",
  "viewOnce.notOpened": "Pas encore ouverte",
  "viewOnce.opened": "Ouverte",
  "viewOnce.openedBy_one": "Ouverte par {count} personne",
  "viewOnce.openedBy_other": "Ouverte par {count} personnes",
  "viewOnce.openPhoto": "Ouvrir la photo à vue unique",
  "viewOnce.openVideo": "Ouvrir la vidéo à vue unique",

  "editor.label": "Modifier la photo",
  "editor.close": "Fermer l’éditeur",
  "editor.crop": "Recadrer",
  "editor.cropZoom": "Recadrer et zoomer",
  "editor.rotate": "Pivoter de 90°",
  "editor.cropArea": "Zone de recadrage, {width} sur {height}. Les flèches la déplacent\u00a0; Maj avec les flèches la redimensionne\u00a0; Entrée valide.",
  "editor.caption": "Ajouter une légende",
  "editor.captionLabel": "Légende",
  "editor.noCaption": "Les photos à vue unique partent sans légende",
  "editor.viewOnceOn": "Vue unique activée",
  "editor.send": "Envoyer la photo",
  "viewer.label": "Photo {index} sur {count}",
  "viewer.position": "{index} sur {count}",
  "viewer.close": "Fermer la photo",
  "viewer.save": "Enregistrer la photo",
  "viewer.photo": "Photo {index}",
  "viewer.previous": "Photo précédente",
  "viewer.next": "Photo suivante",
  "viewer.closeOncePhoto": "Fermer la photo à vue unique",
  "viewer.closeOnceVideo": "Fermer la vidéo à vue unique",
  "viewer.oncePhoto": "Cette photo ne peut être vue qu’une seule fois",
  "viewer.onceVideo": "Cette vidéo ne peut être vue qu’une seule fois",
  "viewer.sentAt": "{day} à {time}",
  "viewer.video": "Vidéo",
  "viewer.saveVideo": "Enregistrer la vidéo",
  "viewer.fullscreen": "Plein écran",
  "viewer.exitFullscreen": "Quitter le plein écran",
  "viewer.play": "Lire",
  "viewer.pause": "Pause",
  "viewer.seek": "Position de lecture",
  "viewer.mute": "Couper le son",
  "viewer.unmute": "Rétablir le son",
  "location.naming": "Recherche du nom du lieu…",
  "location.accuracy": "Précis à environ {distance}",
  "location.relocate": "Relocaliser ma position",
  "photo.profile": "Photo de profil",
  "photo.group": "Photo du groupe",
  "photo.channel": "Photo de la chaîne",
  "photo.viewProfile": "Voir la photo de profil",
  "photo.viewGroup": "Voir la photo du groupe",
  "photo.viewChannel": "Voir la photo de la chaîne",
  "photo.addProfile": "Ajouter une photo de profil",
  "photo.addGroup": "Ajouter une photo de groupe",
  "photo.addChannel": "Ajouter une photo de chaîne",
  "photo.changeProfile": "Changer la photo de profil",
  "photo.changeGroup": "Changer la photo du groupe",
  "photo.changeChannel": "Changer la photo de la chaîne",
  "photo.removeProfile": "Supprimer la photo de profil\u00a0?",
  "photo.removeGroup": "Supprimer la photo du groupe\u00a0?",
  "photo.removeChannel": "Supprimer la photo de la chaîne\u00a0?",
  "photo.removeBodyProfile": "Les autres verront vos initiales à la place.",
  "photo.removeBodyOther": "Tous ses membres verront ses initiales à la place.",
  "photo.uploadNew": "Importer une nouvelle photo",
  "photo.upload": "Importer une photo",
  "photo.take": "Prendre une photo",
  "photo.gallery": "Choisir dans la galerie",
  "photo.view": "Voir la photo",
  "photo.remove": "Supprimer la photo",
  "photo.removeAction": "Supprimer",
  "banner.title": "Bannière",
  "banner.add": "Ajouter une bannière",
  "banner.change": "Changer la bannière",
  "banner.upload": "Choisir une bannière",
  "banner.uploadNew": "Choisir une nouvelle bannière",
  "banner.view": "Voir la bannière",
  "banner.remove": "Supprimer la bannière",
  "banner.removeBody": "La bannière est supprimée pour toutes les personnes qui peuvent voir votre profil.",
  "banner.removeAction": "Supprimer",
  "photo.cropLabel": "{title}\u00a0: déplacer et redimensionner",
  "photo.hintDesktop": "Faites glisser pour déplacer. Faites défiler ou utilisez le curseur pour zoomer.",
  "photo.hintPhone": "Faites glisser pour déplacer. Pincez ou utilisez le curseur pour zoomer.",
  "photo.stage": "Recadrage de la photo. Les flèches déplacent la photo, plus et moins zooment, 0 réinitialise.",
  "photo.stageRole": "zone de recadrage",
  "photo.zoomOut": "Zoom arrière",
  "photo.zoomIn": "Zoom avant",
  "photo.zoom": "Zoom",
  "photo.saving": "Enregistrement…",
  "photo.save": "Enregistrer la photo",
  "files.title": "Fichiers",
  "files.add": "Ajouter un fichier",
  "files.empty": "Aucun fichier enregistré pour le moment",
  "files.emptyText": "Enregistrez des photos, vidéos, messages vocaux et documents depuis n’importe quelle discussion avec «\u00a0Enregistrer dans mes fichiers\u00a0», ou ajoutez un fichier ici. Vous seul pouvez les voir.",
  "files.total_one": "{count} fichier · {size}",
  "files.total_other": "{count} fichiers · {size}",
  "files.saved": "Enregistré dans mes fichiers",
  "files.uploading": "Envoi en cours…",
  "sendOriginal": "Envoyer l’original",
  "sendOriginalOn": "Envoi du fichier original, tel qu’il a été pris",
  "attach.gallery": "Galerie",
  "attach.event": "Événement",
  "videoSend.label": "Envoyer la vidéo",
  "videoSend.preview": "La vidéo que vous envoyez",
  "videoSend.close": "Ne pas envoyer cette vidéo",
  "editor.undoStep": "Annuler",
  "editor.reset": "Réinitialiser",
  "editor.originalNoEdits": "« Envoyer l’original » envoie la photo telle qu’elle a été prise, sans vos modifications.",
  "editor.addText": "Ajouter du texte",
  "editor.draw": "Dessiner",
  "editor.penSize": "Taille du crayon",
  "editor.textSize": "Taille du texte",
  "editor.colour": "Couleur",
  "editor.color.white": "Blanc",
  "editor.color.black": "Noir",
  "editor.color.red": "Rouge",
  "editor.color.orange": "Orange",
  "editor.color.yellow": "Jaune",
  "editor.color.green": "Vert",
  "editor.color.blue": "Bleu",
  "editor.color.purple": "Violet",
  "editor.textBox": "Texte sur fond coloré",
  "editor.textField": "Texte",
  "editor.textPlaceholder": "Écrivez quelque chose",
  "editor.textItem": "Texte : {text}",
  "editor.textHint": "Faites-le glisser pour le déplacer, pincez pour le redimensionner ou le faire pivoter, touchez-le pour le modifier. Au clavier, les flèches le déplacent, plus et moins le redimensionnent, Entrée le modifie et Suppr le supprime.",
  "editor.releaseToDelete": "Relâchez pour supprimer le texte",
  "sticker.pack.reactions": "Reactions", // en
  "sticker.pack.love": "Love", // en
  "sticker.pack.celebrate": "Celebrate", // en
  "sticker.pack.feelings": "Feelings", // en
  "sticker.pack.daily": "Greetings & daily", // en
  "sticker.pack.animals": "Animals & food", // en
  "sticker.name.laughing": "Laughing", // en
  "sticker.name.rofl": "Rolling on the floor", // en
  "sticker.name.heartEyes": "Heart eyes", // en
  "sticker.name.thumbsUp": "Thumbs up", // en
  "sticker.name.clapping": "Clapping", // en
  "sticker.name.thankYou": "Thank you", // en
  "sticker.name.mindBlown": "Mind blown", // en
  "sticker.name.shocked": "Shocked", // en
  "sticker.name.eyeRoll": "Eye roll", // en
  "sticker.name.awkward": "Awkward", // en
  "sticker.name.peeking": "Peeking", // en
  "sticker.name.cool": "Cool", // en
  "sticker.name.fire": "Fire", // en
  "sticker.name.hundred": "Hundred", // en
  "sticker.name.eyes": "Eyes", // en
  "sticker.name.hooray": "Hooray", // en
  "sticker.name.ok": "OK", // en
  "sticker.name.salute": "Salute", // en
  "sticker.name.redHeart": "Red heart", // en
  "sticker.name.inLove": "In love", // en
  "sticker.name.blowingKiss": "Blowing a kiss", // en
  "sticker.name.heartHands": "Heart hands", // en
  "sticker.name.twoHearts": "Two hearts", // en
  "sticker.name.sparklingHeart": "Sparkling heart", // en
  "sticker.name.beatingHeart": "Beating heart", // en
  "sticker.name.revolvingHearts": "Hearts going round", // en
  "sticker.name.cupid": "Cupid", // en
  "sticker.name.loveLetter": "Love letter", // en
  "sticker.name.heartOnFire": "Heart on fire", // en
  "sticker.name.hug": "Hug", // en
  "sticker.name.bigHug": "Big hug", // en
  "sticker.name.heartEyesCat": "Cat in love", // en
  "sticker.name.rose": "Rose", // en
  "sticker.name.bouquet": "Bouquet", // en
  "sticker.name.kiss": "Kiss", // en
  "sticker.name.brokenHeart": "Broken heart", // en
  "sticker.name.partyPopper": "Party popper", // en
  "sticker.name.partyFace": "Party face", // en
  "sticker.name.birthdayCake": "Birthday cake", // en
  "sticker.name.balloon": "Balloon", // en
  "sticker.name.gift": "Gift", // en
  "sticker.name.confetti": "Confetti", // en
  "sticker.name.pinata": "Piñata", // en
  "sticker.name.discoBall": "Disco ball", // en
  "sticker.name.champagne": "Champagne", // en
  "sticker.name.cheers": "Cheers", // en
  "sticker.name.trophy": "Trophy", // en
  "sticker.name.goldMedal": "Gold medal", // en
  "sticker.name.sparkles": "Sparkles", // en
  "sticker.name.diya": "Diya", // en
  "sticker.name.dancing": "Dancing", // en
  "sticker.name.starStruck": "Star-struck", // en
  "sticker.name.graduation": "Graduation", // en
  "sticker.name.blushing": "Blushing", // en
  "sticker.name.wink": "Wink", // en
  "sticker.name.innocent": "Innocent", // en
  "sticker.name.silly": "Silly", // en
  "sticker.name.sad": "Sad", // en
  "sticker.name.crying": "Crying", // en
  "sticker.name.pleading": "Pleading", // en
  "sticker.name.touched": "Touched", // en
  "sticker.name.pensive": "Pensive", // en
  "sticker.name.angry": "Angry", // en
  "sticker.name.cursing": "Cursing", // en
  "sticker.name.huffing": "Huffing", // en
  "sticker.name.sleeping": "Sleeping", // en
  "sticker.name.yawning": "Yawning", // en
  "sticker.name.thinking": "Thinking", // en
  "sticker.name.nervous": "Nervous", // en
  "sticker.name.phew": "Phew", // en
  "sticker.name.embarrassed": "Embarrassed", // en
  "sticker.name.melting": "Melting", // en
  "sticker.name.sick": "Sick", // en
  "sticker.name.hi": "Hi", // en
  "sticker.name.goodMorning": "Good morning", // en
  "sticker.name.goodNight": "Good night", // en
  "sticker.name.coffee": "Coffee", // en
  "sticker.name.chai": "Chai", // en
  "sticker.name.callMe": "Call me", // en
  "sticker.name.peace": "Peace", // en
  "sticker.name.fingersCrossed": "Fingers crossed", // en
  "sticker.name.wakeUp": "Wake up", // en
  "sticker.name.wait": "Wait", // en
  "sticker.name.onMyWay": "On my way", // en
  "sticker.name.flying": "Flying", // en
  "sticker.name.home": "Home", // en
  "sticker.name.working": "Working", // en
  "sticker.name.studying": "Studying", // en
  "sticker.name.foodTime": "Food time", // en
  "sticker.name.letsTalk": "Let’s talk", // en
  "sticker.name.rainy": "Rainy day", // en
  "sticker.name.rainbow": "Rainbow", // en
  "sticker.name.onIt": "On it", // en
  "sticker.name.seeNoEvil": "See no evil", // en
  "sticker.name.dog": "Dog", // en
  "sticker.name.laughingCat": "Laughing cat", // en
  "sticker.name.panda": "Panda", // en
  "sticker.name.fox": "Fox", // en
  "sticker.name.bear": "Bear", // en
  "sticker.name.lion": "Lion", // en
  "sticker.name.frog": "Frog", // en
  "sticker.name.penguin": "Penguin", // en
  "sticker.name.unicorn": "Unicorn", // en
  "sticker.name.butterfly": "Butterfly", // en
  "sticker.name.sloth": "Sloth", // en
  "sticker.name.pizza": "Pizza", // en
  "sticker.name.burger": "Burger", // en
  "sticker.name.doughnut": "Doughnut", // en
  "sticker.name.iceCream": "Ice cream", // en
  "sticker.name.bubbleTea": "Bubble tea", // en
  "sticker.name.mango": "Mango", // en
  "sticker.name.watermelon": "Watermelon", // en
  "sticker.name.popcorn": "Popcorn", // en
  "sticker.name.deal": "Deal", // en
  "sticker.name.thumbsDown": "Thumbs down", // en
  "sticker.name.crown": "Crown", // en
};
