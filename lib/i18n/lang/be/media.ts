import type { Translation } from "../../types";
import type { en } from "../../ns/media";

// Photos, albums and video: the photo editor, the viewer, profile and group photo cropping, media placeholders (photo-editor.tsx, viewer.tsx, profile-photo.tsx, media-gate.ts).
// Also the built-in stickers' packs and names (pickers.tsx) and the location sheet's place name and accuracy ("location.*").
// Media inside a chat: the attach menu and upload progress (composer.tsx), photo and video tiles, the
// tap-to-load placeholders and view once bubbles (messages.tsx). "editor.*" is the photo editor, "viewer.*" the
// full-screen viewers, "photo.*" profile, group and channel photos and their cropping. The errors these
// screens show are in the errors namespace under "media.*". See lib/i18n/CONVENTIONS.md.

export const be: Translation<typeof en> = {
  "attach.photos": "Фота",
  "attach.camera": "Камера",
  "attach.audio": "Аўдыё",
  "sending.photo": "Адпраўляем фота",
  "sending.photos_one": "Адпраўляем {count} фота",
  "sending.photos_other": "Адпраўляем {count} фота",
  "sending.video": "Адпраўляем відэа",
  "sending.viewOncePhoto": "Адпраўляем фота для аднаго прагляду",
  "sending.viewOnceVideo": "Адпраўляем відэа для аднаго прагляду",
  openPhoto: "Адкрыць фота",
  openPhotoOf: "Адкрыць фота {index} з {count}",
  photoUnavailable: "Фота недаступна",
  playVideo: "Прайграць відэа",
  videoLength: "Відэа · {length}",
  tapToLoad: "Націсніце, каб загрузіць",
  loadPhoto: "Загрузіць фота",
  loadPhotos_one: "Загрузіць {count} фота",
  loadPhotos_other: "Загрузіць {count} фота",
  loadVideo: "Загрузіць відэа",
  "viewOnce.title": "Адзін раз",
  "viewOnce.photoTitle": "Фота для аднаго прагляду",
  "viewOnce.videoTitle": "Відэа для аднаго прагляду",
  "viewOnce.notOpened": "Яшчэ не адкрывалі",
  "viewOnce.opened": "Адкрывалі",
  "viewOnce.openedBy_one": "Адкрыў {count} чалавек",
  "viewOnce.openedBy_few": "Адкрылі {count} чалавекі",
  "viewOnce.openedBy_many": "Адкрылі {count} чалавек",
  "viewOnce.openedBy_other": "Адкрылі {count} чалавек",
  "viewOnce.openPhoto": "Адкрыць фота для аднаго прагляду",
  "viewOnce.openVideo": "Адкрыць відэа для аднаго прагляду",

  "editor.label": "Рэдагаваць фота",
  "editor.close": "Зачыніць рэдактар",
  "editor.crop": "Абрэзаць",
  "editor.cropZoom": "Абрэзаць і павялічыць",
  "editor.rotate": "Павярнуць на 90°",
  "editor.cropArea": "Вобласць абрэзкі, {width} на {height}. Клавішы са стрэлкамі яе перамяшчаюць; Shift са стрэлкамі мяняе памер; Enter завяршае.",
  "editor.caption": "Дадаць подпіс",
  "editor.captionLabel": "Подпіс",
  "editor.noCaption": "Фота для аднаго прагляду адпраўляюцца без подпісу",
  "editor.viewOnceOn": "Адзін раз уключана",
  "editor.send": "Адправіць фота",
  "viewer.label": "Фота {index} з {count}",
  "viewer.position": "{index} з {count}",
  "viewer.close": "Закрыць фота",
  "viewer.save": "Захаваць фота",
  "viewer.photo": "Фота {index}",
  "viewer.previous": "Папярэдняе фота",
  "viewer.next": "Наступнае фота",
  "viewer.closeOncePhoto": "Закрыць фота для аднаго прагляду",
  "viewer.closeOnceVideo": "Закрыць відэа для аднаго прагляду",
  "viewer.oncePhoto": "Гэта фота можна паглядзець толькі адзін раз",
  "viewer.onceVideo": "Гэта відэа можна паглядзець толькі адзін раз",
  "viewer.sentAt": "{day}, {time}",
  "viewer.video": "Відэа",
  "viewer.saveVideo": "Захаваць відэа",
  "viewer.fullscreen": "Поўны экран",
  "viewer.exitFullscreen": "Выйсці з поўнага экрана",
  "viewer.play": "Прайграць",
  "viewer.pause": "Паўза",
  "viewer.seek": "Пазіцыя прайгравання",
  "viewer.mute": "Выключыць гук",
  "viewer.unmute": "Уключыць гук",
  "location.naming": "Шукаем назву месца…",
  "location.accuracy": "Дакладнасць каля {distance}",
  "location.relocate": "Знайсці маё месцазнаходжанне яшчэ раз",
  "photo.profile": "Фота профілю",
  "photo.group": "Фота групы",
  "photo.channel": "Фота канала",
  "photo.viewProfile": "Паглядзець фота профілю",
  "photo.viewGroup": "Паглядзець фота групы",
  "photo.viewChannel": "Паглядзець фота канала",
  "photo.addProfile": "Дадаць фота профілю",
  "photo.addGroup": "Дадаць фота групы",
  "photo.addChannel": "Дадаць фота канала",
  "photo.changeProfile": "Змяніць фота профілю",
  "photo.changeGroup": "Змяніць фота групы",
  "photo.changeChannel": "Змяніць фота канала",
  "photo.removeProfile": "Выдаліць фота профілю?",
  "photo.removeGroup": "Выдаліць фота групы?",
  "photo.removeChannel": "Выдаліць фота канала?",
  "photo.removeBodyProfile": "Людзі будуць бачыць замест яго вашы ініцыялы.",
  "photo.removeBodyOther": "Усе, хто ў ім, будуць бачыць замест яго ініцыялы.",
  "photo.uploadNew": "Загрузіць новае фота",
  "photo.upload": "Загрузіць фота",
  "photo.take": "Зрабіць фота",
  "photo.gallery": "Выбраць з галерэі",
  "photo.view": "Паглядзець фота",
  "photo.remove": "Выдаліць фота",
  "photo.removeAction": "Выдаліць",
  "banner.title": "Баннер",
  "banner.add": "Дадаць баннер",
  "banner.change": "Змяніць баннер",
  "banner.upload": "Выбраць баннер",
  "banner.uploadNew": "Выбраць новы баннер",
  "banner.view": "Паглядзець баннер",
  "banner.remove": "Выдаліць баннер",
  "banner.removeBody": "Баннер выдаляецца для ўсіх, хто бачыць ваш профіль.",
  "banner.removeAction": "Выдаліць",
  "photo.cropLabel": "{title}: перамясціць і змяніць памер",
  "photo.hintDesktop": "Перацягніце, каб перамясціць. Пракруціце або перасуньце, каб павялічыць.",
  "photo.hintPhone": "Перацягніце, каб перамясціць. Сашчыпніце або перасуньце, каб павялічыць.",
  "photo.stage": "Абрэзка фота. Клавішы са стрэлкамі перамяшчаюць фота, плюс і мінус змяняюць маштаб, 0 скідае.",
  "photo.stageRole": "вобласць абрэзкі",
  "photo.zoomOut": "Аддаліць",
  "photo.zoomIn": "Наблізіць",
  "photo.zoom": "Маштаб",
  "photo.saving": "Захаваем…",
  "photo.save": "Захаваць фота",
  "files.title": "Файлы",
  "files.add": "Дадаць файл",
  "files.empty": "Файлаў пакуль няма",
  "files.emptyText": "Захоўвайце фота, відэа, галасавыя паведамленні і дакументы з любога чата праз «Захаваць у мае файлы» або дадайце файл тут. Іх бачыце толькі вы.",
  "files.total_one": "{count} файл · {size}",
  "files.total_few": "{count} файлы · {size}",
  "files.total_many": "{count} файлаў · {size}",
  "files.total_other": "{count} файла · {size}",
  "files.saved": "Захавана ў мае файлы",
  "files.uploading": "Загрузка…",
  "sendOriginal": "Адпраўляць арыгінал",
  "sendOriginalOn": "Адпраўляецца арыгінальны файл, такім, як ён быў зняты",
  "attach.gallery": "Галерэя",
  "attach.event": "Падзея",
  "videoSend.label": "Адправіць відэа",
  "videoSend.preview": "Відэа, якое вы адпраўляеце",
  "videoSend.close": "Не адпраўляць гэта відэа",
  "editor.undoStep": "Адмяніць",
  "editor.reset": "Скінуць",
  "editor.originalNoEdits": "«Адпраўляць арыгінал» адпраўляе фота такім, якім яно было знята, без вашых правак.",
  "editor.addText": "Дадаць тэкст",
  "editor.draw": "Маляваць",
  "editor.penSize": "Памер пэндзля",
  "editor.textSize": "Памер тэксту",
  "editor.colour": "Колер",
  "editor.color.white": "Белы",
  "editor.color.black": "Чорны",
  "editor.color.red": "Чырвоны",
  "editor.color.orange": "Аранжавы",
  "editor.color.yellow": "Жоўты",
  "editor.color.green": "Зялёны",
  "editor.color.blue": "Сіні",
  "editor.color.purple": "Фіялетавы",
  "editor.textBox": "Тэкст на каляровым фоне",
  "editor.textField": "Тэкст",
  "editor.textPlaceholder": "Напішыце што-небудзь",
  "editor.textItem": "Тэкст: {text}",
  "editor.textHint": "Перацягніце, каб перамясціць, звядзіце або развядзіце пальцы, каб змяніць памер або павярнуць, націсніце, каб змяніць. З клавіятуры: стрэлкі перамяшчаюць, плюс і мінус змяняюць памер, Enter змяняе тэкст, а Delete выдаляе яго.",
  "editor.releaseToDelete": "Адпусціце, каб выдаліць тэкст",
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
