import type { Translation } from "../../types";
import type { en } from "../../ns/media";

export const bg: Translation<typeof en> = {
  "attach.photos": "Снимки",
  "attach.camera": "Камера",
  "attach.audio": "Аудио",
  "sending.photo": "Изпращане на снимка",
  "sending.photos_one": "Изпращане на {count} снимка",
  "sending.photos_other": "Изпращане на {count} снимки",
  "sending.video": "Изпращане на видео",
  "sending.viewOncePhoto": "Изпращане на снимка за еднократно гледане",
  "sending.viewOnceVideo": "Изпращане на видео за еднократно гледане",
  openPhoto: "Отвори снимката",
  openPhotoOf: "Отвори снимка {index} от {count}",
  photoUnavailable: "Снимката е недостъпна",
  playVideo: "Пусни видеото",
  videoLength: "Видео · {length}",
  tapToLoad: "Докоснете, за да се зареди",
  loadPhoto: "Зареди снимката",
  loadPhotos_one: "Зареди {count} снимка",
  loadPhotos_other: "Зареди {count} снимки",
  loadVideo: "Зареди видеото",
  "viewOnce.title": "Еднократно гледане",
  "viewOnce.photoTitle": "Снимка за еднократно гледане",
  "viewOnce.videoTitle": "Видео за еднократно гледане",
  "viewOnce.notOpened": "Още не е отворено",
  "viewOnce.opened": "Отворено",
  "viewOnce.openedBy_one": "Отворено от {count}",
  "viewOnce.openedBy_other": "Отворено от {count}",
  "viewOnce.openPhoto": "Отвори снимката за еднократно гледане",
  "viewOnce.openVideo": "Отвори видеото за еднократно гледане",

  "editor.label": "Редактиране на снимка",
  "editor.close": "Затвори редактора",
  "editor.crop": "Изрязване",
  "editor.cropZoom": "Изрязване и мащабиране",
  "editor.rotate": "Завърти на 90°",
  "editor.cropArea": "Зона за изрязване, {width} на {height}. Стрелките я местят; Shift със стрелките ѝ променя размера; Enter завършва.",
  "editor.caption": "Добавете надпис",
  "editor.captionLabel": "Надпис",
  "editor.noCaption": "Снимките за еднократно гледане се изпращат без надпис",
  "editor.viewOnceOn": "Еднократното гледане е включено",
  "editor.send": "Изпрати снимката",
  "viewer.label": "Снимка {index} от {count}",
  "viewer.position": "{index} от {count}",
  "viewer.close": "Затвори снимката",
  "viewer.save": "Запази снимката",
  "viewer.photo": "Снимка {index}",
  "viewer.previous": "Предишна снимка",
  "viewer.next": "Следваща снимка",
  "viewer.closeOncePhoto": "Затвори снимката за еднократно гледане",
  "viewer.closeOnceVideo": "Затвори видеото за еднократно гледане",
  "viewer.oncePhoto": "Тази снимка може да се види само веднъж",
  "viewer.onceVideo": "Това видео може да се види само веднъж",
  "viewer.sentAt": "{day}, {time}",
  "viewer.video": "Видео",
  "viewer.saveVideo": "Запази видеото",
  "viewer.fullscreen": "На цял екран",
  "viewer.exitFullscreen": "Излез от цял екран",
  "viewer.play": "Пусни",
  "viewer.pause": "Пауза",
  "viewer.seek": "Позиция на възпроизвеждане",
  "viewer.mute": "Заглуши",
  "viewer.unmute": "Включи звука",
  "location.naming": "Намиране на името на мястото…",
  "location.accuracy": "Точно до около {distance}",
  "location.relocate": "Намери отново моето местоположение",
  "photo.profile": "Профилна снимка",
  "photo.group": "Снимка на групата",
  "photo.channel": "Снимка на канала",
  "photo.viewProfile": "Вижте профилната снимка",
  "photo.viewGroup": "Вижте снимката на групата",
  "photo.viewChannel": "Вижте снимката на канала",
  "photo.addProfile": "Добавете профилна снимка",
  "photo.addGroup": "Добавете снимка на групата",
  "photo.addChannel": "Добавете снимка на канала",
  "photo.changeProfile": "Смени профилната снимка",
  "photo.changeGroup": "Смени снимката на групата",
  "photo.changeChannel": "Смени снимката на канала",
  "photo.removeProfile": "Да се премахне ли профилната снимка?",
  "photo.removeGroup": "Да се премахне ли снимката на групата?",
  "photo.removeChannel": "Да се премахне ли снимката на канала?",
  "photo.removeBodyProfile": "Хората ще виждат вместо нея инициалите ви.",
  "photo.removeBodyOther": "Вместо нея всички ще виждат инициали.",
  "photo.uploadNew": "Качи нова снимка",
  "photo.upload": "Качи снимка",
  "photo.take": "Направи снимка",
  "photo.gallery": "Избери от галерията",
  "photo.view": "Виж снимката",
  "photo.remove": "Премахни снимката",
  "photo.removeAction": "Премахни",
  "banner.title": "Банер",
  "banner.add": "Добавете банер",
  "banner.change": "Смени банера",
  "banner.upload": "Изберете банер",
  "banner.uploadNew": "Изберете нов банер",
  "banner.view": "Вижте банера",
  "banner.remove": "Премахни банера",
  "banner.removeBody": "Банерът се премахва за всеки, който може да вижда профила ви.",
  "banner.removeAction": "Премахни",
  "photo.cropLabel": "{title}: преместване и мащабиране",
  "photo.hintDesktop": "Влачете, за да местите. Превъртете или плъзнете, за да мащабирате.",
  "photo.hintPhone": "Влачете, за да местите. Разтворете или събере с пръсти, или плъзнете, за да мащабирате.",
  "photo.stage": "Изрязване на снимка. Стрелките местят снимката, плюс и минус мащабират, 0 връща в начало.",
  "photo.stageRole": "зона за изрязване",
  "photo.zoomOut": "Отдалечи",
  "photo.zoomIn": "Приближи",
  "photo.zoom": "Мащаб",
  "photo.saving": "Запазване…",
  "photo.save": "Запази снимката",
  "files.title": "Файлове",
  "files.add": "Добави файл",
  "files.empty": "Още няма запазени файлове",
  "files.emptyText": "Запазвайте снимки, видеа, гласови съобщения и документи от всеки чат с „Запази във файловете ми“ или добавете файл тук. Само вие можете да ги виждате.",
  "files.total_one": "{count} файл · {size}",
  "files.total_other": "{count} файла · {size}",
  "files.saved": "Запазено във файловете ми",
  "files.uploading": "Качване…",
  "sendOriginal": "Изпрати оригинала",
  "sendOriginalOn": "Изпраща се оригиналният файл, както е заснет",
  "attach.gallery": "Галерия",
  "attach.event": "Събитие",
  "videoSend.label": "Изпращане на видео",
  "videoSend.preview": "Видеото, което изпращате",
  "videoSend.close": "Не изпращай това видео",
  "editor.undoStep": "Отмяна",
  "editor.reset": "Нулиране",
  "editor.originalNoEdits": "„Изпрати оригинала“ изпраща снимката такава, каквато е заснета, без вашите редакции.",
  "editor.addText": "Добави текст",
  "editor.draw": "Рисуване",
  "editor.penSize": "Размер на писалката",
  "editor.textSize": "Размер на текста",
  "editor.colour": "Цвят",
  "editor.color.white": "Бял",
  "editor.color.black": "Черен",
  "editor.color.red": "Червен",
  "editor.color.orange": "Оранжев",
  "editor.color.yellow": "Жълт",
  "editor.color.green": "Зелен",
  "editor.color.blue": "Син",
  "editor.color.purple": "Лилав",
  "editor.textBox": "Текст в цветно поле",
  "editor.textField": "Текст",
  "editor.textPlaceholder": "Напишете нещо",
  "editor.textItem": "Текст: {text}",
  "editor.textHint": "Плъзнете, за да го преместите, съберете или разтворете пръсти, за да промените размера или да го завъртите, докоснете, за да го промените. С клавиатурата: стрелките го местят, плюс и минус променят размера, Enter го променя, а Delete го премахва.",
  "editor.releaseToDelete": "Пуснете, за да изтриете текста",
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
