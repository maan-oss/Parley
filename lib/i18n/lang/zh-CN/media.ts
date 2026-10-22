import type { Translation } from "../../types";
import type { en } from "../../ns/media";

export const zhCN: Translation<typeof en> = {
  "attach.photos": "照片",
  "attach.camera": "相机",
  "attach.audio": "音频",
  "sending.photo": "正在发送照片",
  "sending.photos_one": "正在发送 {count} 张照片",
  "sending.photos_other": "正在发送 {count} 张照片",
  "sending.video": "正在发送视频",
  "sending.viewOncePhoto": "正在发送单次查看照片",
  "sending.viewOnceVideo": "正在发送单次查看视频",
  openPhoto: "打开照片",
  openPhotoOf: "打开第 {index} 张照片，共 {count} 张",
  photoUnavailable: "照片不可用",
  playVideo: "播放视频",
  videoLength: "视频 · {length}",
  tapToLoad: "点击加载",
  loadPhoto: "加载照片",
  loadPhotos_one: "加载 {count} 张照片",
  loadPhotos_other: "加载 {count} 张照片",
  loadVideo: "加载视频",
  "viewOnce.title": "单次查看",
  "viewOnce.photoTitle": "单次查看照片",
  "viewOnce.videoTitle": "单次查看视频",
  "viewOnce.notOpened": "尚未打开",
  "viewOnce.opened": "已打开",
  "viewOnce.openedBy_one": "{count} 人已打开",
  "viewOnce.openedBy_other": "{count} 人已打开",
  "viewOnce.openPhoto": "打开单次查看照片",
  "viewOnce.openVideo": "打开单次查看视频",

  "editor.label": "编辑照片",
  "editor.close": "关闭编辑器",
  "editor.crop": "裁剪",
  "editor.cropZoom": "裁剪和缩放",
  "editor.rotate": "旋转 90°",
  "editor.cropArea": "裁剪区域，{width} × {height}。方向键可移动；Shift 加方向键可调整大小；按 Enter 完成。",
  "editor.caption": "添加说明文字",
  "editor.captionLabel": "说明文字",
  "editor.noCaption": "单次查看的照片不附带说明文字",
  "editor.viewOnceOn": "已开启单次查看",
  "editor.send": "发送照片",
  "viewer.label": "第 {index} 张照片，共 {count} 张",
  "viewer.position": "{index} / {count}",
  "viewer.close": "关闭照片",
  "viewer.save": "保存照片",
  "viewer.photo": "照片 {index}",
  "viewer.previous": "上一张照片",
  "viewer.next": "下一张照片",
  "viewer.closeOncePhoto": "关闭单次查看照片",
  "viewer.closeOnceVideo": "关闭单次查看视频",
  "viewer.oncePhoto": "此照片只能查看一次",
  "viewer.onceVideo": "此视频只能查看一次",
  "viewer.sentAt": "{day} {time}",
  "viewer.video": "视频",
  "viewer.saveVideo": "保存视频",
  "viewer.fullscreen": "全屏",
  "viewer.exitFullscreen": "退出全屏",
  "viewer.play": "播放",
  "viewer.pause": "暂停",
  "viewer.seek": "播放进度",
  "viewer.mute": "静音",
  "viewer.unmute": "取消静音",
  "location.naming": "正在查找地点名称…",
  "location.accuracy": "精确到约 {distance}",
  "location.relocate": "重新定位",
  "photo.profile": "头像",
  "photo.group": "群组照片",
  "photo.channel": "频道照片",
  "photo.viewProfile": "查看头像",
  "photo.viewGroup": "查看群组照片",
  "photo.viewChannel": "查看频道照片",
  "photo.addProfile": "添加头像",
  "photo.addGroup": "添加群组照片",
  "photo.addChannel": "添加频道照片",
  "photo.changeProfile": "更换头像",
  "photo.changeGroup": "更换群组照片",
  "photo.changeChannel": "更换频道照片",
  "photo.removeProfile": "移除头像？",
  "photo.removeGroup": "移除群组照片？",
  "photo.removeChannel": "移除频道照片？",
  "photo.removeBodyProfile": "其他人将改为看到你的姓名缩写。",
  "photo.removeBodyOther": "其中的所有人将改为看到它的名称缩写。",
  "photo.uploadNew": "上传新照片",
  "photo.upload": "上传照片",
  "photo.take": "拍照",
  "photo.gallery": "从相册中选择",
  "photo.view": "查看照片",
  "photo.remove": "移除照片",
  "photo.removeAction": "移除",
  "banner.title": "横幅",
  "banner.add": "添加横幅",
  "banner.change": "更换横幅",
  "banner.upload": "选择横幅",
  "banner.uploadNew": "选择新横幅",
  "banner.view": "查看横幅",
  "banner.remove": "移除横幅",
  "banner.removeBody": "能看到你个人资料的所有人都将不再看到此横幅。",
  "banner.removeAction": "移除",
  "photo.cropLabel": "{title}：移动和缩放",
  "photo.hintDesktop": "拖动以移动。滚动或滑动以缩放。",
  "photo.hintPhone": "拖动以移动。双指捏合或滑动以缩放。",
  "photo.stage": "照片裁剪。方向键移动照片，加号和减号缩放，0 重置。",
  "photo.stageRole": "裁剪区域",
  "photo.zoomOut": "缩小",
  "photo.zoomIn": "放大",
  "photo.zoom": "缩放",
  "photo.saving": "正在保存…",
  "photo.save": "保存照片",
  "files.title": "文件",
  "files.add": "添加文件",
  "files.empty": "还没有保存的文件",
  "files.emptyText": "在任意聊天中点击“保存到我的文件”即可保存照片、视频、语音消息和文档，也可以在这里添加文件。只有你自己能看到这些文件。",
  "files.total_one": "{count} 个文件 · {size}",
  "files.total_other": "{count} 个文件 · {size}",
  "files.saved": "已保存到我的文件",
  "files.uploading": "正在上传…",
  "sendOriginal": "发送原文件",
  "sendOriginalOn": "正在发送拍摄时的原始文件",
  "attach.gallery": "相册",
  "attach.event": "活动",
  "videoSend.label": "发送视频",
  "videoSend.preview": "你要发送的视频",
  "videoSend.close": "不发送此视频",
  "editor.undoStep": "撤销",
  "editor.reset": "重置",
  "editor.originalNoEdits": "“发送原文件”会按拍摄时的样子发送照片，不包含你的编辑。",
  "editor.addText": "添加文字",
  "editor.draw": "画笔",
  "editor.penSize": "画笔粗细",
  "editor.textSize": "文字大小",
  "editor.colour": "颜色",
  "editor.color.white": "白色",
  "editor.color.black": "黑色",
  "editor.color.red": "红色",
  "editor.color.orange": "橙色",
  "editor.color.yellow": "黄色",
  "editor.color.green": "绿色",
  "editor.color.blue": "蓝色",
  "editor.color.purple": "紫色",
  "editor.textBox": "彩色底框文字",
  "editor.textField": "文字",
  "editor.textPlaceholder": "输入内容",
  "editor.textItem": "文字：{text}",
  "editor.textHint": "拖动可移动，双指捏合可调整大小或旋转，点按可修改。使用键盘时，方向键可移动，加号和减号可调整大小，Enter 可修改，Delete 可删除。",
  "editor.releaseToDelete": "松开即可删除文字",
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
