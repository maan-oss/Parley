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
  "sticker.pack.moods": "Настроі",
  "sticker.pack.critters": "Жывёлкі",
  "sticker.pack.treats": "Ласункі і рэчы",
  "sticker.hi": "Прывітанне",
  "sticker.love": "Любоў",
  "sticker.lol": "LOL",
  "sticker.yay": "Ура",
  "sticker.lit": "Супер",
  "sticker.woo": "Ого",
  "sticker.aww": "Ой",
  "sticker.boo": "Бу",
  "sticker.ball": "Мяч",
  "sticker.up": "Уверх",
  "sticker.star": "Зорка",
  "sticker.waddle": "Перавальваецца",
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
