import type { Translation } from "../../types";
import type { en } from "../../ns/media";

export const ta: Translation<typeof en> = {
  "attach.photos": "படங்கள்",
  "attach.camera": "கேமரா",
  "attach.audio": "ஆடியோ",
  "sending.photo": "படம் அனுப்பப்படுகிறது",
  "sending.photos_one": "{count} படம் அனுப்பப்படுகிறது",
  "sending.photos_other": "{count} படங்கள் அனுப்பப்படுகின்றன",
  "sending.video": "வீடியோ அனுப்பப்படுகிறது",
  "sending.viewOncePhoto": "ஒருமுறை பார்க்கும் படம் அனுப்பப்படுகிறது",
  "sending.viewOnceVideo": "ஒருமுறை பார்க்கும் வீடியோ அனுப்பப்படுகிறது",
  openPhoto: "படத்தைத் திற",
  openPhotoOf: "படம் {index} / {count} ஐத் திற",
  photoUnavailable: "படம் கிடைக்கவில்லை",
  playVideo: "வீடியோவை இயக்கு",
  videoLength: "வீடியோ · {length}",
  tapToLoad: "ஏற்ற தட்டவும்",
  loadPhoto: "படத்தை ஏற்று",
  loadPhotos_one: "{count} படத்தை ஏற்று",
  loadPhotos_other: "{count} படங்களை ஏற்று",
  loadVideo: "வீடியோவை ஏற்று",
  "viewOnce.title": "ஒருமுறை பார்",
  "viewOnce.photoTitle": "ஒருமுறை பார்க்கும் படம்",
  "viewOnce.videoTitle": "ஒருமுறை பார்க்கும் வீடியோ",
  "viewOnce.notOpened": "இன்னும் திறக்கப்படவில்லை",
  "viewOnce.opened": "திறக்கப்பட்டது",
  "viewOnce.openedBy_one": "{count} நபர் திறந்தார்",
  "viewOnce.openedBy_other": "{count} பேர் திறந்தனர்",
  "viewOnce.openPhoto": "ஒருமுறை பார்க்கும் படத்தைத் திற",
  "viewOnce.openVideo": "ஒருமுறை பார்க்கும் வீடியோவைத் திற",

  "editor.label": "படத்தைத் திருத்து",
  "editor.close": "திருத்தியை மூடு",
  "editor.crop": "செதுக்கு",
  "editor.cropZoom": "செதுக்கு மற்றும் பெரிதாக்கு",
  "editor.rotate": "90° சுழற்று",
  "editor.cropArea": "செதுக்கும் பகுதி, {width} x {height}. அம்புக் குறிகள் இதை நகர்த்தும்; அம்புக் குறிகளுடன் Shift அழுத்தினால் அளவு மாறும்; Enter முடிக்கும்.",
  "editor.caption": "தலைப்பைச் சேர்",
  "editor.captionLabel": "தலைப்பு",
  "editor.noCaption": "ஒருமுறை பார்க்கும் படங்களுக்குத் தலைப்பு இருக்காது",
  "editor.viewOnceOn": "ஒருமுறை பார்ப்பது இயக்கத்தில் உள்ளது",
  "editor.send": "படத்தை அனுப்பு",
  "viewer.label": "படம் {index} / {count}",
  "viewer.position": "{index} / {count}",
  "viewer.close": "படத்தை மூடு",
  "viewer.save": "படத்தைச் சேமி",
  "viewer.photo": "படம் {index}",
  "viewer.previous": "முந்தைய படம்",
  "viewer.next": "அடுத்த படம்",
  "viewer.closeOncePhoto": "ஒருமுறை பார்க்கும் படத்தை மூடு",
  "viewer.closeOnceVideo": "ஒருமுறை பார்க்கும் வீடியோவை மூடு",
  "viewer.oncePhoto": "இந்தப் படத்தை ஒருமுறை மட்டுமே பார்க்க முடியும்",
  "viewer.onceVideo": "இந்த வீடியோவை ஒருமுறை மட்டுமே பார்க்க முடியும்",
  "viewer.sentAt": "{day}, {time}",
  "viewer.video": "வீடியோ",
  "viewer.saveVideo": "வீடியோவைச் சேமி",
  "viewer.fullscreen": "முழுத் திரை",
  "viewer.exitFullscreen": "முழுத் திரையிலிருந்து வெளியேறு",
  "viewer.play": "இயக்கு",
  "viewer.pause": "இடைநிறுத்து",
  "viewer.seek": "இயக்க நிலை",
  "viewer.mute": "ஒலியடக்கு",
  "viewer.unmute": "ஒலியடக்கத்தை நீக்கு",
  "location.naming": "இடத்தின் பெயரைக் கண்டறிகிறது…",
  "location.accuracy": "சுமார் {distance} வரை துல்லியம்",
  "location.relocate": "என் இருப்பிடத்தை மீண்டும் கண்டறி",
  "photo.profile": "சுயவிவரப் படம்",
  "photo.group": "குழுப் படம்",
  "photo.channel": "சேனல் படம்",
  "photo.viewProfile": "சுயவிவரப் படத்தைப் பார்",
  "photo.viewGroup": "குழுப் படத்தைப் பார்",
  "photo.viewChannel": "சேனல் படத்தைப் பார்",
  "photo.addProfile": "சுயவிவரப் படத்தைச் சேர்",
  "photo.addGroup": "குழுப் படத்தைச் சேர்",
  "photo.addChannel": "சேனல் படத்தைச் சேர்",
  "photo.changeProfile": "சுயவிவரப் படத்தை மாற்று",
  "photo.changeGroup": "குழுப் படத்தை மாற்று",
  "photo.changeChannel": "சேனல் படத்தை மாற்று",
  "photo.removeProfile": "சுயவிவரப் படத்தை நீக்கவா?",
  "photo.removeGroup": "குழுப் படத்தை நீக்கவா?",
  "photo.removeChannel": "சேனல் படத்தை நீக்கவா?",
  "photo.removeBodyProfile": "மக்கள் அதற்குப் பதில் உங்கள் பெயரின் ஆரம்ப எழுத்துகளைப் பார்ப்பார்கள்.",
  "photo.removeBodyOther": "அதில் உள்ள அனைவரும் அதற்குப் பதில் அதன் ஆரம்ப எழுத்துகளைப் பார்ப்பார்கள்.",
  "photo.uploadNew": "புதிய படத்தைப் பதிவேற்று",
  "photo.upload": "படத்தைப் பதிவேற்று",
  "photo.take": "படம் எடு",
  "photo.gallery": "கேலரியிலிருந்து தேர்ந்தெடு",
  "photo.view": "படத்தைப் பார்",
  "photo.remove": "படத்தை நீக்கு",
  "photo.removeAction": "நீக்கு",
  "banner.title": "பேனர்",
  "banner.add": "பேனரைச் சேர்",
  "banner.change": "பேனரை மாற்று",
  "banner.upload": "பேனரைத் தேர்ந்தெடு",
  "banner.uploadNew": "புதிய பேனரைத் தேர்ந்தெடு",
  "banner.view": "பேனரைப் பார்",
  "banner.remove": "பேனரை நீக்கு",
  "banner.removeBody": "உங்கள் சுயவிவரத்தைப் பார்க்கக்கூடிய அனைவருக்கும் பேனர் நீக்கப்படும்.",
  "banner.removeAction": "நீக்கு",
  "photo.cropLabel": "{title}: நகர்த்து மற்றும் அளவை மாற்று",
  "photo.hintDesktop": "நகர்த்த இழுக்கவும். பெரிதாக்க ஸ்குரோல் செய்யவும் அல்லது ஸ்லைடு செய்யவும்.",
  "photo.hintPhone": "நகர்த்த இழுக்கவும். பெரிதாக்க பிஞ்ச் செய்யவும் அல்லது ஸ்லைடு செய்யவும்.",
  "photo.stage": "படச் செதுக்கல். அம்புக் குறிகள் படத்தை நகர்த்தும், plus மற்றும் minus பெரிதாக்கும், 0 மீட்டமைக்கும்.",
  "photo.stageRole": "செதுக்கும் பகுதி",
  "photo.zoomOut": "சிறிதாக்கு",
  "photo.zoomIn": "பெரிதாக்கு",
  "photo.zoom": "பெரிதாக்கல்",
  "photo.saving": "சேமிக்கப்படுகிறது…",
  "photo.save": "படத்தைச் சேமி",
  "files.title": "கோப்புகள்",
  "files.add": "கோப்பைச் சேர்",
  "files.empty": "இதுவரை கோப்புகள் எதுவும் சேமிக்கப்படவில்லை",
  "files.emptyText": "எந்த உரையாடலிலிருந்தும் புகைப்படங்கள், வீடியோக்கள், குரல் செய்திகள் மற்றும் ஆவணங்களை என் கோப்புகளில் சேமியுங்கள், அல்லது இங்கே ஒரு கோப்பைச் சேர்க்கலாம். அவற்றை நீங்கள் மட்டுமே பார்க்க முடியும்.",
  "files.total_one": "{count} கோப்பு · {size}",
  "files.total_other": "{count} கோப்புகள் · {size}",
  "files.saved": "என் கோப்புகளில் சேமிக்கப்பட்டது",
  "files.uploading": "பதிவேற்றப்படுகிறது…",
  "sendOriginal": "அசல் கோப்பை அனுப்பு",
  "sendOriginalOn": "எடுக்கப்பட்ட அசல் கோப்பு அப்படியே அனுப்பப்படுகிறது",
  "attach.gallery": "கேலரி",
  "attach.event": "நிகழ்வு",
  "videoSend.label": "வீடியோவை அனுப்பு",
  "videoSend.preview": "நீங்கள் அனுப்பும் வீடியோ",
  "videoSend.close": "இந்த வீடியோவை அனுப்ப வேண்டாம்",
  "editor.undoStep": "செயல்தவிர்",
  "editor.reset": "மீட்டமை",
  "editor.originalNoEdits": "“அசல் கோப்பை அனுப்பு” படத்தை உங்கள் திருத்தங்கள் இல்லாமல், எடுத்தபடியே அனுப்பும்.",
  "editor.addText": "உரையைச் சேர்",
  "editor.draw": "வரை",
  "editor.penSize": "பேனா அளவு",
  "editor.textSize": "உரை அளவு",
  "editor.colour": "நிறம்",
  "editor.color.white": "வெள்ளை",
  "editor.color.black": "கருப்பு",
  "editor.color.red": "சிவப்பு",
  "editor.color.orange": "ஆரஞ்சு",
  "editor.color.yellow": "மஞ்சள்",
  "editor.color.green": "பச்சை",
  "editor.color.blue": "நீலம்",
  "editor.color.purple": "ஊதா",
  "editor.textBox": "வண்ணப் பெட்டியில் உரை",
  "editor.textField": "உரை",
  "editor.textPlaceholder": "ஏதாவது தட்டச்சு செய்யுங்கள்",
  "editor.textItem": "உரை: {text}",
  "editor.textHint": "நகர்த்த இழுக்கவும், அளவை மாற்ற அல்லது சுழற்ற இரு விரல்களால் கிள்ளவும், மாற்ற தட்டவும். விசைப்பலகையில், அம்புக்குறி விசைகள் அதை நகர்த்தும், கூட்டல், கழித்தல் விசைகள் அளவை மாற்றும், Enter அதை மாற்றும், Delete அதை நீக்கும்.",
  "editor.releaseToDelete": "உரையை நீக்க விடுவியுங்கள்",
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
