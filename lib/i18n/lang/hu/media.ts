import type { Translation } from "../../types";
import type { en } from "../../ns/media";

export const hu: Translation<typeof en> = {
  "attach.photos": "Fényképek",
  "attach.camera": "Kamera",
  "attach.audio": "Hang",
  "sending.photo": "Fénykép küldése",
  "sending.photos_one": "{count} fénykép küldése",
  "sending.photos_other": "{count} fénykép küldése",
  "sending.video": "Videó küldése",
  "sending.viewOncePhoto": "Egyszeri megtekintésű fénykép küldése",
  "sending.viewOnceVideo": "Egyszeri megtekintésű videó küldése",
  openPhoto: "Fénykép megnyitása",
  openPhotoOf: "Fénykép megnyitása: {index} / {count}",
  photoUnavailable: "A fénykép nem érhető el",
  playVideo: "Videó lejátszása",
  videoLength: "Videó · {length}",
  tapToLoad: "Koppintson a betöltéshez",
  loadPhoto: "Fénykép betöltése",
  loadPhotos_one: "{count} fénykép betöltése",
  loadPhotos_other: "{count} fénykép betöltése",
  loadVideo: "Videó betöltése",
  "viewOnce.title": "Egyszeri megtekintés",
  "viewOnce.photoTitle": "Egyszeri megtekintésű fénykép",
  "viewOnce.videoTitle": "Egyszeri megtekintésű videó",
  "viewOnce.notOpened": "Még nincs megnyitva",
  "viewOnce.opened": "Megnyitva",
  "viewOnce.openedBy_one": "Megnyitotta: {count}",
  "viewOnce.openedBy_other": "Megnyitotta: {count}",
  "viewOnce.openPhoto": "Egyszeri megtekintésű fénykép megnyitása",
  "viewOnce.openVideo": "Egyszeri megtekintésű videó megnyitása",

  "editor.label": "Fénykép szerkesztése",
  "editor.close": "Szerkesztő bezárása",
  "editor.crop": "Kivágás",
  "editor.cropZoom": "Kivágás és nagyítás",
  "editor.rotate": "Forgatás 90°",
  "editor.cropArea": "Kivágási terület: {width} × {height}. A nyilakkal mozgatható; a Shift és a nyilak átméretezik; az Enter befejezi.",
  "editor.caption": "Felirat hozzáadása",
  "editor.captionLabel": "Felirat",
  "editor.noCaption": "Az egyszeri megtekintésű fényképekhez nem kerül felirat",
  "editor.viewOnceOn": "Az egyszeri megtekintés be van kapcsolva",
  "editor.send": "Fénykép küldése",
  "viewer.label": "Fénykép: {index} / {count}",
  "viewer.position": "{index} / {count}",
  "viewer.close": "Fénykép bezárása",
  "viewer.save": "Fénykép mentése",
  "viewer.photo": "{index}. fénykép",
  "viewer.previous": "Előző fénykép",
  "viewer.next": "Következő fénykép",
  "viewer.closeOncePhoto": "Egyszeri megtekintésű fénykép bezárása",
  "viewer.closeOnceVideo": "Egyszeri megtekintésű videó bezárása",
  "viewer.oncePhoto": "Ez a fénykép csak egyszer tekinthető meg",
  "viewer.onceVideo": "Ez a videó csak egyszer tekinthető meg",
  "viewer.sentAt": "{day}, {time}",
  "viewer.video": "Videó",
  "viewer.saveVideo": "Videó mentése",
  "viewer.fullscreen": "Teljes képernyő",
  "viewer.exitFullscreen": "Kilépés a teljes képernyőből",
  "viewer.play": "Lejátszás",
  "viewer.pause": "Szünet",
  "viewer.seek": "Lejátszási pozíció",
  "viewer.mute": "Némítás",
  "viewer.unmute": "Némítás feloldása",
  "location.naming": "Helynév keresése…",
  "location.accuracy": "Pontosság: körülbelül {distance}",
  "location.relocate": "Tartózkodási hely újbóli meghatározása",
  "photo.profile": "Profilkép",
  "photo.group": "Csoportkép",
  "photo.channel": "Csatornakép",
  "photo.viewProfile": "Profilkép megtekintése",
  "photo.viewGroup": "Csoportkép megtekintése",
  "photo.viewChannel": "Csatornakép megtekintése",
  "photo.addProfile": "Profilkép hozzáadása",
  "photo.addGroup": "Csoportkép hozzáadása",
  "photo.addChannel": "Csatornakép hozzáadása",
  "photo.changeProfile": "Profilkép módosítása",
  "photo.changeGroup": "Csoportkép módosítása",
  "photo.changeChannel": "Csatornakép módosítása",
  "photo.removeProfile": "Eltávolítja a profilképet?",
  "photo.removeGroup": "Eltávolítja a csoportképet?",
  "photo.removeChannel": "Eltávolítja a csatornaképet?",
  "photo.removeBodyProfile": "Az emberek helyette a kezdőbetűit fogják látni.",
  "photo.removeBodyOther": "Mindenki, aki tag, helyette a kezdőbetűit fogja látni.",
  "photo.uploadNew": "Új fénykép feltöltése",
  "photo.upload": "Fénykép feltöltése",
  "photo.take": "Fénykép készítése",
  "photo.gallery": "Választás a galériából",
  "photo.view": "Fénykép megtekintése",
  "photo.remove": "Fénykép eltávolítása",
  "photo.removeAction": "Eltávolítás",
  "banner.title": "Borítókép",
  "banner.add": "Borítókép hozzáadása",
  "banner.change": "Borítókép módosítása",
  "banner.upload": "Borítókép kiválasztása",
  "banner.uploadNew": "Új borítókép kiválasztása",
  "banner.view": "Borítókép megtekintése",
  "banner.remove": "Borítókép eltávolítása",
  "banner.removeBody": "A borítókép eltávolításra kerül mindenki számára, aki láthatja a profilját.",
  "banner.removeAction": "Eltávolítás",
  "photo.cropLabel": "{title}: mozgatás és méretezés",
  "photo.hintDesktop": "Húzással mozgathatja. Görgessen vagy csúsztasson a nagyításhoz.",
  "photo.hintPhone": "Húzással mozgathatja. Csippentsen vagy csúsztasson a nagyításhoz.",
  "photo.stage": "Fénykép kivágása. A nyilakkal mozgatható a fénykép, a plusz és a mínusz jel nagyít, a 0 visszaállít.",
  "photo.stageRole": "kivágási terület",
  "photo.zoomOut": "Kicsinyítés",
  "photo.zoomIn": "Nagyítás",
  "photo.zoom": "Nagyítás",
  "photo.saving": "Mentés…",
  "photo.save": "Fénykép mentése",
  "files.title": "Fájlok",
  "files.add": "Fájl hozzáadása",
  "files.empty": "Még nincs mentett fájl",
  "files.emptyText": "Fényképeket, videókat, hangüzeneteket és dokumentumokat bármely csevegésből a „Mentés a fájljaim közé” művelettel menthet el, vagy ide is hozzáadhat fájlt. Csak Ön láthatja őket.",
  "files.total_one": "{count} fájl · {size}",
  "files.total_other": "{count} fájl · {size}",
  "files.saved": "A fájljaim közé mentve",
  "files.uploading": "Feltöltés…",
  "sendOriginal": "Eredeti küldése",
  "sendOriginalOn": "Az eredeti fájl küldése, ahogy készült",
  "attach.gallery": "Galéria",
  "attach.event": "Esemény",
  "videoSend.label": "Videó küldése",
  "videoSend.preview": "Az elküldendő videó",
  "videoSend.close": "Ne küldje el ezt a videót",
  "editor.undoStep": "Visszavonás",
  "editor.reset": "Visszaállítás",
  "editor.originalNoEdits": "Az Eredeti küldése a fényképet úgy küldi el, ahogy készült, a szerkesztései nélkül.",
  "editor.addText": "Szöveg hozzáadása",
  "editor.draw": "Rajzolás",
  "editor.penSize": "Tollméret",
  "editor.textSize": "Szövegméret",
  "editor.colour": "Szín",
  "editor.color.white": "Fehér",
  "editor.color.black": "Fekete",
  "editor.color.red": "Piros",
  "editor.color.orange": "Narancs",
  "editor.color.yellow": "Sárga",
  "editor.color.green": "Zöld",
  "editor.color.blue": "Kék",
  "editor.color.purple": "Lila",
  "editor.textBox": "Szöveg színes dobozban",
  "editor.textField": "Szöveg",
  "editor.textPlaceholder": "Írjon valamit",
  "editor.textItem": "Szöveg: {text}",
  "editor.textHint": "Húzással mozgathatja, csippentéssel átméretezheti vagy elforgathatja, koppintással módosíthatja. Billentyűzettel a nyilak mozgatják, a plusz és a mínusz átméretezi, az Enter módosítja, a Delete pedig eltávolítja.",
  "editor.releaseToDelete": "Engedje el a szöveg törléséhez",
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
