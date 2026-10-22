import type { Translation } from "../../types";
import type { en } from "../../ns/media";

// Photos, albums and video: the photo editor, the viewer, profile and group photo cropping, media placeholders (photo-editor.tsx, viewer.tsx, profile-photo.tsx, media-gate.ts).
// Also the built-in stickers' packs and names (pickers.tsx) and the location sheet's place name and accuracy ("location.*").
// Media inside a chat: the attach menu and upload progress (composer.tsx), photo and video tiles, the
// tap-to-load placeholders and view once bubbles (messages.tsx). "editor.*" is the photo editor, "viewer.*" the
// full-screen viewers, "photo.*" profile, group and channel photos and their cropping. The errors these
// screens show are in the errors namespace under "media.*". See lib/i18n/CONVENTIONS.md.

export const it: Translation<typeof en> = {
  "attach.photos": "Foto",
  "attach.camera": "Fotocamera",
  "attach.audio": "Audio",
  "sending.photo": "Invio della foto",
  "sending.photos_one": "Invio di {count} foto",
  "sending.photos_other": "Invio di {count} foto",
  "sending.video": "Invio del video",
  "sending.viewOncePhoto": "Invio della foto a visualizzazione singola",
  "sending.viewOnceVideo": "Invio del video a visualizzazione singola",
  openPhoto: "Apri foto",
  openPhotoOf: "Apri foto {index} di {count}",
  photoUnavailable: "Foto non disponibile",
  playVideo: "Riproduci video",
  videoLength: "Video · {length}",
  tapToLoad: "Tocchi per caricare",
  loadPhoto: "Carica foto",
  loadPhotos_one: "Carica {count} foto",
  loadPhotos_other: "Carica {count} foto",
  loadVideo: "Carica video",
  "viewOnce.title": "Visualizzazione singola",
  "viewOnce.photoTitle": "Foto a visualizzazione singola",
  "viewOnce.videoTitle": "Video a visualizzazione singola",
  "viewOnce.notOpened": "Non ancora aperta",
  "viewOnce.opened": "Aperta",
  "viewOnce.openedBy_one": "Aperta da {count}",
  "viewOnce.openedBy_other": "Aperta da {count}",
  "viewOnce.openPhoto": "Apri foto a visualizzazione singola",
  "viewOnce.openVideo": "Apri video a visualizzazione singola",

  "editor.label": "Modifica foto",
  "editor.close": "Chiudi editor",
  "editor.crop": "Ritaglia",
  "editor.cropZoom": "Ritaglia e ingrandisci",
  "editor.rotate": "Ruota di 90°",
  "editor.cropArea": "Area di ritaglio, {width} per {height}. I tasti freccia la spostano; Maiusc con i tasti freccia la ridimensiona; Invio conferma.",
  "editor.caption": "Aggiungi una didascalia",
  "editor.captionLabel": "Didascalia",
  "editor.noCaption": "Le foto a visualizzazione singola non hanno didascalia",
  "editor.viewOnceOn": "La visualizzazione singola è attiva",
  "editor.send": "Invia foto",
  "viewer.label": "Foto {index} di {count}",
  "viewer.position": "{index} di {count}",
  "viewer.close": "Chiudi foto",
  "viewer.save": "Salva foto",
  "viewer.photo": "Foto {index}",
  "viewer.previous": "Foto precedente",
  "viewer.next": "Foto successiva",
  "viewer.closeOncePhoto": "Chiudi foto a visualizzazione singola",
  "viewer.closeOnceVideo": "Chiudi video a visualizzazione singola",
  "viewer.oncePhoto": "Questa foto può essere vista una sola volta",
  "viewer.onceVideo": "Questo video può essere visto una sola volta",
  "viewer.sentAt": "{day}, {time}",
  "viewer.video": "Video",
  "viewer.saveVideo": "Salva video",
  "viewer.fullscreen": "Schermo intero",
  "viewer.exitFullscreen": "Esci da schermo intero",
  "viewer.play": "Riproduci",
  "viewer.pause": "Pausa",
  "viewer.seek": "Posizione di riproduzione",
  "viewer.mute": "Disattiva audio",
  "viewer.unmute": "Riattiva audio",
  "location.naming": "Ricerca del nome del luogo…",
  "location.accuracy": "Precisione di circa {distance}",
  "location.relocate": "Trova di nuovo la mia posizione",
  "photo.profile": "Foto profilo",
  "photo.group": "Foto del gruppo",
  "photo.channel": "Foto del canale",
  "photo.viewProfile": "Visualizza foto profilo",
  "photo.viewGroup": "Visualizza foto del gruppo",
  "photo.viewChannel": "Visualizza foto del canale",
  "photo.addProfile": "Aggiungi foto profilo",
  "photo.addGroup": "Aggiungi foto del gruppo",
  "photo.addChannel": "Aggiungi foto del canale",
  "photo.changeProfile": "Cambia foto profilo",
  "photo.changeGroup": "Cambia foto del gruppo",
  "photo.changeChannel": "Cambia foto del canale",
  "photo.removeProfile": "Rimuovere la foto profilo?",
  "photo.removeGroup": "Rimuovere la foto del gruppo?",
  "photo.removeChannel": "Rimuovere la foto del canale?",
  "photo.removeBodyProfile": "Le persone vedranno invece le sue iniziali.",
  "photo.removeBodyOther": "Tutti vedranno invece le iniziali.",
  "photo.uploadNew": "Carica nuova foto",
  "photo.upload": "Carica foto",
  "photo.take": "Scatta foto",
  "photo.gallery": "Scegli dalla galleria",
  "photo.view": "Visualizza foto",
  "photo.remove": "Rimuovi foto",
  "photo.removeAction": "Rimuovi",
  "banner.title": "Banner",
  "banner.add": "Aggiungi un banner",
  "banner.change": "Cambia banner",
  "banner.upload": "Scegli un banner",
  "banner.uploadNew": "Scegli un nuovo banner",
  "banner.view": "Visualizza banner",
  "banner.remove": "Rimuovi banner",
  "banner.removeBody": "Il banner viene rimosso per tutti quelli che possono vedere il suo profilo.",
  "banner.removeAction": "Rimuovi",
  "photo.cropLabel": "{title}: sposta e ridimensiona",
  "photo.hintDesktop": "Trascini per spostare. Usi la rotellina del mouse o il cursore per ingrandire.",
  "photo.hintPhone": "Trascini per spostare. Pizzichi o scorra per ingrandire.",
  "photo.stage": "Ritaglio della foto. I tasti freccia spostano la foto, + e − ingrandiscono o riducono, 0 ripristina.",
  "photo.stageRole": "area di ritaglio",
  "photo.zoomOut": "Riduci",
  "photo.zoomIn": "Ingrandisci",
  "photo.zoom": "Zoom",
  "photo.saving": "Salvataggio…",
  "photo.save": "Salva foto",
  "files.title": "File",
  "files.add": "Aggiungi file",
  "files.empty": "Nessun file salvato",
  "files.emptyText": "Salvi foto, video, messaggi vocali e documenti da qualsiasi chat con “Salva nei miei file”, oppure aggiunga qui un file. Solo Lei può vederli.",
  "files.total_one": "{count} file · {size}",
  "files.total_other": "{count} file · {size}",
  "files.saved": "Salvato nei miei file",
  "files.uploading": "Caricamento…",
  "sendOriginal": "Invia originale",
  "sendOriginalOn": "Invio del file originale, com’è stato scattato",
  "attach.gallery": "Galleria",
  "attach.event": "Evento",
  "videoSend.label": "Invia video",
  "videoSend.preview": "Il video che sta inviando",
  "videoSend.close": "Non inviare questo video",
  "editor.undoStep": "Annulla",
  "editor.reset": "Ripristina",
  "editor.originalNoEdits": "Invia originale invia la foto così com’è stata scattata, senza le Sue modifiche.",
  "editor.addText": "Aggiungi testo",
  "editor.draw": "Disegna",
  "editor.penSize": "Dimensione della penna",
  "editor.textSize": "Dimensione del testo",
  "editor.colour": "Colore",
  "editor.color.white": "Bianco",
  "editor.color.black": "Nero",
  "editor.color.red": "Rosso",
  "editor.color.orange": "Arancione",
  "editor.color.yellow": "Giallo",
  "editor.color.green": "Verde",
  "editor.color.blue": "Blu",
  "editor.color.purple": "Viola",
  "editor.textBox": "Testo su riquadro colorato",
  "editor.textField": "Testo",
  "editor.textPlaceholder": "Scriva qualcosa",
  "editor.textItem": "Testo: {text}",
  "editor.textHint": "Trascini per spostarlo, pizzichi per ridimensionarlo o ruotarlo, tocchi per modificarlo. Con la tastiera, i tasti freccia lo spostano, + e − lo ridimensionano, Invio lo modifica e Canc lo rimuove.",
  "editor.releaseToDelete": "Rilasci per eliminare il testo",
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
