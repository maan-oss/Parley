import type { Translation } from "../../types";
import type { en } from "../../ns/media";

export const nb: Translation<typeof en> = {
  "attach.photos": "Bilder",
  "attach.camera": "Kamera",
  "attach.audio": "Lyd",
  "sending.photo": "Sender bilde",
  "sending.photos_one": "Sender {count} bilde",
  "sending.photos_other": "Sender {count} bilder",
  "sending.video": "Sender video",
  "sending.viewOncePhoto": "Sender bilde som vises én gang",
  "sending.viewOnceVideo": "Sender video som vises én gang",
  openPhoto: "Åpne bilde",
  openPhotoOf: "Åpne bilde {index} av {count}",
  photoUnavailable: "Bildet er ikke tilgjengelig",
  playVideo: "Spill av video",
  videoLength: "Video · {length}",
  tapToLoad: "Trykk for å laste",
  loadPhoto: "Last inn bilde",
  loadPhotos_one: "Last inn {count} bilde",
  loadPhotos_other: "Last inn {count} bilder",
  loadVideo: "Last inn video",
  "viewOnce.title": "Vis én gang",
  "viewOnce.photoTitle": "Bilde som vises én gang",
  "viewOnce.videoTitle": "Video som vises én gang",
  "viewOnce.notOpened": "Ikke åpnet ennå",
  "viewOnce.opened": "Åpnet",
  "viewOnce.openedBy_one": "Åpnet av {count}",
  "viewOnce.openedBy_other": "Åpnet av {count}",
  "viewOnce.openPhoto": "Åpne bilde som vises én gang",
  "viewOnce.openVideo": "Åpne video som vises én gang",

  "editor.label": "Rediger bilde",
  "editor.close": "Lukk redigeringen",
  "editor.crop": "Beskjær",
  "editor.cropZoom": "Beskjær og zoom",
  "editor.rotate": "Roter 90°",
  "editor.cropArea": "Beskjæringsområde, {width} x {height}. Piltastene flytter det. Shift med piltastene endrer størrelsen. Enter fullfører.",
  "editor.caption": "Legg til en bildetekst",
  "editor.captionLabel": "Bildetekst",
  "editor.noCaption": "Bilder som vises én gang, sendes uten bildetekst",
  "editor.viewOnceOn": "Vis én gang er på",
  "editor.send": "Send bilde",
  "viewer.label": "Bilde {index} av {count}",
  "viewer.position": "{index} av {count}",
  "viewer.close": "Lukk bildet",
  "viewer.save": "Lagre bildet",
  "viewer.photo": "Bilde {index}",
  "viewer.previous": "Forrige bilde",
  "viewer.next": "Neste bilde",
  "viewer.closeOncePhoto": "Lukk bildet som vises én gang",
  "viewer.closeOnceVideo": "Lukk videoen som vises én gang",
  "viewer.oncePhoto": "Dette bildet kan bare vises én gang",
  "viewer.onceVideo": "Denne videoen kan bare vises én gang",
  "viewer.sentAt": "{day}, {time}",
  "viewer.video": "Video",
  "viewer.saveVideo": "Lagre video",
  "viewer.fullscreen": "Fullskjerm",
  "viewer.exitFullscreen": "Avslutt fullskjerm",
  "viewer.play": "Spill av",
  "viewer.pause": "Pause",
  "viewer.seek": "Avspillingsposisjon",
  "viewer.mute": "Demp",
  "viewer.unmute": "Slå på lyd",
  "location.naming": "Finner stedsnavnet…",
  "location.accuracy": "Nøyaktig til ca. {distance}",
  "location.relocate": "Finn posisjonen min på nytt",
  "photo.profile": "Profilbilde",
  "photo.group": "Gruppebilde",
  "photo.channel": "Kanalbilde",
  "photo.viewProfile": "Vis profilbildet",
  "photo.viewGroup": "Vis gruppebildet",
  "photo.viewChannel": "Vis kanalbildet",
  "photo.addProfile": "Legg til profilbilde",
  "photo.addGroup": "Legg til gruppebilde",
  "photo.addChannel": "Legg til kanalbilde",
  "photo.changeProfile": "Endre profilbilde",
  "photo.changeGroup": "Endre gruppebilde",
  "photo.changeChannel": "Endre kanalbilde",
  "photo.removeProfile": "Fjerne profilbildet?",
  "photo.removeGroup": "Fjerne gruppebildet?",
  "photo.removeChannel": "Fjerne kanalbildet?",
  "photo.removeBodyProfile": "Folk ser initialene dine i stedet.",
  "photo.removeBodyOther": "Alle i den ser initialene i stedet.",
  "photo.uploadNew": "Last opp nytt bilde",
  "photo.upload": "Last opp bilde",
  "photo.take": "Ta bilde",
  "photo.gallery": "Velg fra galleriet",
  "photo.view": "Vis bilde",
  "photo.remove": "Fjern bilde",
  "photo.removeAction": "Fjern",
  "banner.title": "Banner",
  "banner.add": "Legg til en banner",
  "banner.change": "Endre banner",
  "banner.upload": "Velg en banner",
  "banner.uploadNew": "Velg en ny banner",
  "banner.view": "Vis banner",
  "banner.remove": "Fjern banner",
  "banner.removeBody": "Banneret fjernes for alle som kan se profilen din.",
  "banner.removeAction": "Fjern",
  "photo.cropLabel": "{title}: flytt og skaler",
  "photo.hintDesktop": "Dra for å flytte. Rull eller skyv for å zoome.",
  "photo.hintPhone": "Dra for å flytte. Klyp eller skyv for å zoome.",
  "photo.stage": "Beskjæring av bilde. Piltastene flytter bildet, pluss og minus zoomer, og 0 tilbakestiller.",
  "photo.stageRole": "beskjæringsområde",
  "photo.zoomOut": "Zoom ut",
  "photo.zoomIn": "Zoom inn",
  "photo.zoom": "Zoom",
  "photo.saving": "Lagrer…",
  "photo.save": "Lagre bilde",
  "files.title": "Filer",
  "files.add": "Legg til fil",
  "files.empty": "Ingen filer er lagret ennå",
  "files.emptyText": "Lagre bilder, videoer, talemeldinger og dokumenter fra en hvilken som helst chat med «Lagre i mine filer», eller legg til en fil her. Bare du kan se dem.",
  "files.total_one": "{count} fil · {size}",
  "files.total_other": "{count} filer · {size}",
  "files.saved": "Lagret i mine filer",
  "files.uploading": "Laster opp…",
  "sendOriginal": "Send originalen",
  "sendOriginalOn": "Sender originalfilen, slik den ble tatt",
  "attach.gallery": "Galleri",
  "attach.event": "Arrangement",
  "videoSend.label": "Send video",
  "videoSend.preview": "Videoen du sender",
  "videoSend.close": "Ikke send denne videoen",
  "editor.undoStep": "Angre",
  "editor.reset": "Tilbakestill",
  "editor.originalNoEdits": "«Send originalen» sender bildet slik det ble tatt, uten endringene dine.",
  "editor.addText": "Legg til tekst",
  "editor.draw": "Tegn",
  "editor.penSize": "Pennestørrelse",
  "editor.textSize": "Tekststørrelse",
  "editor.colour": "Farge",
  "editor.color.white": "Hvit",
  "editor.color.black": "Svart",
  "editor.color.red": "Rød",
  "editor.color.orange": "Oransje",
  "editor.color.yellow": "Gul",
  "editor.color.green": "Grønn",
  "editor.color.blue": "Blå",
  "editor.color.purple": "Lilla",
  "editor.textBox": "Tekst på farget boks",
  "editor.textField": "Tekst",
  "editor.textPlaceholder": "Skriv noe",
  "editor.textItem": "Tekst: {text}",
  "editor.textHint": "Dra for å flytte den, knip for å endre størrelse eller rotere den, trykk for å endre den. Med tastaturet flytter piltastene den, pluss og minus endrer størrelsen, Enter endrer den og Delete fjerner den.",
  "editor.releaseToDelete": "Slipp for å slette teksten",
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
