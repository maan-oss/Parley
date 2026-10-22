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
  "sticker.pack.moods": "Stati d’animo",
  "sticker.pack.critters": "Animaletti",
  "sticker.pack.treats": "Sfizi e cose",
  "sticker.hi": "Ciao",
  "sticker.love": "Amore",
  "sticker.lol": "Ahah",
  "sticker.yay": "Evviva",
  "sticker.lit": "Alla grande",
  "sticker.woo": "Urrà",
  "sticker.aww": "Che dolce",
  "sticker.boo": "Buuu",
  "sticker.ball": "Palla",
  "sticker.up": "Su",
  "sticker.star": "Stella",
  "sticker.waddle": "Dondolio",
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
  "attach.gallery": "Gallery", // en
  "attach.event": "Event", // en
  "videoSend.label": "Send video", // en
  "videoSend.preview": "The video you’re sending", // en
  "videoSend.close": "Don’t send this video", // en
  "editor.undoStep": "Undo", // en
  "editor.reset": "Reset", // en
  "editor.originalNoEdits": "Send original sends the photo as it was taken, without your edits.", // en
  "editor.addText": "Add text", // en
  "editor.draw": "Draw", // en
  "editor.penSize": "Pen size", // en
  "editor.textSize": "Text size", // en
  "editor.colour": "Colour", // en
  "editor.color.white": "White", // en
  "editor.color.black": "Black", // en
  "editor.color.red": "Red", // en
  "editor.color.orange": "Orange", // en
  "editor.color.yellow": "Yellow", // en
  "editor.color.green": "Green", // en
  "editor.color.blue": "Blue", // en
  "editor.color.purple": "Purple", // en
  "editor.textBox": "Text on a colour box", // en
  "editor.textField": "Text", // en
  "editor.textPlaceholder": "Type something", // en
  "editor.textItem": "Text: {text}", // en
  "editor.textHint": "Drag to move it, pinch to resize or turn it, tap to change it. With the keyboard, arrow keys move it, plus and minus resize it, Enter changes it and Delete removes it.", // en
  "editor.releaseToDelete": "Let go to delete the text", // en
};
