import type { Translation } from "../../types";
import type { en } from "../../ns/status";

export const zhTW: Translation<typeof en> = {
  "privacyButton": "動態隱私設定",
  "newText": "新增文字動態",
  "mine.title": "我的動態",
  "mine.label_one": "我的動態，{count} 則更新",
  "mine.label_other": "我的動態，{count} 則更新",
  "mine.add": "我的動態：新增動態",
  "mine.summary_one": "{count} 則更新 · {time}",
  "mine.summary_other": "{count} 則更新 · {time}",
  "mine.tapToAdd": "點選即可新增動態",
  "mine.addMore": "新增到我的動態",
  "recent": "最近的動態",
  "viewed": "已瀏覽的動態",
  "muted": "已靜音的動態",
  "empty.title": "你的聯絡人還沒有發布動態",
  "empty.text": "分享一段想法、一張照片或一段短片，即可開始。",
  "mute": "靜音動態",
  "unmute": "取消靜音動態",
  "mutedToast": "已將 {name} 的動態靜音",
  "unmutedToast": "已取消 {name} 動態的靜音",
  "newUpdate": "新動態",
  "tile.photo": "照片動態",
  "tile.video": "影片動態",
  "tile.label": "{name}：{what}",
  "tile.labelMany_one": "{name}：{what}，{count} 則更新",
  "tile.labelMany_other": "{name}：{what}，{count} 則更新",
  "tile.more": "查看 {name} 的更多動態",
  "audience.contacts": "你的聯絡人",
  "audience.except_one": "你的聯絡人（不包括 {count} 人）",
  "audience.except_other": "你的聯絡人（不包括 {count} 人）",
  "audience.only_one": "僅 {count} 人",
  "audience.only_other": "僅 {count} 人",
  "audience.noOne": "尚無人",
  "audience.change": "變更",
  "compose.videoType": "請分享 MP4、WebM 或 QuickTime 影片。",
  "compose.videoSize": "影片動態的大小上限為 {size}。",
  "compose.lengthUnknown": "無法讀取這段影片的長度。",
  "compose.tooLong": "影片動態最長為 {max} 秒。這段影片長 {length}。",
  "compose.unreadable": "無法讀取這個檔案。",
  "compose.failed": "無法分享這則動態。請再試一次。",
  "compose.photoAlt": "要分享的照片",
  "compose.videoAlt": "要分享的影片",
  "compose.captionPlaceholder": "新增說明文字",
  "compose.caption": "說明文字",
  "compose.sharing": "分享中…",
  "compose.shareVideo": "分享影片",
  "compose.sharePhoto": "分享照片",
  "compose.placeholder": "輸入動態內容",
  "compose.textLabel": "動態文字",
  "compose.share": "分享動態",
  "compose.photoOrVideo": "照片或影片",
  "story.label": "{name}的動態",
  "story.reacted": "你對 {name} 的動態按了 {emoji}",
  "story.replySent": "已傳送回覆給 {name}",
  "story.paused": "已暫停",
  "story.play": "播放",
  "story.pause": "暫停",
  "story.mute": "靜音",
  "story.unmute": "取消靜音",
  "story.delete": "刪除動態",
  "story.close": "關閉動態",
  "story.photoFrom": "{name} 的照片",
  "story.videoFrom": "{name} 的影片",
  "story.playVideo": "播放影片",
  "story.previous": "上一則動態",
  "story.next": "下一則動態",
  "story.noViews": "尚無瀏覽",
  "story.views_one": "{count} 次瀏覽",
  "story.views_other": "{count} 次瀏覽",
  "story.reactions_one": "{count} 個反應",
  "story.reactions_other": "{count} 個反應",
  "story.viewsAndReactions": "{views}，{reactions}",
  "story.quick": "快速反應",
  "story.reactWith": "用 {emoji} 反應",
  "story.moreReactions": "更多反應",
  "story.reactTo": "對動態做出反應",
  "story.reactToMine": "對動態做出反應（你已用 {emoji} 反應）",
  "story.replyTo": "回覆 {name}",
  "story.replyLabel": "回覆動態",
  "story.sendReply": "傳送回覆",
  "story.deleteTitle": "要刪除這則動態嗎？",
  "story.deleteBody": "所有能看到它的人會立即看不到。已經傳送的回覆會保留在對方的聊天中。",
  "story.deleted": "已刪除動態",
  "viewers.title_one": "已有 {count} 人瀏覽",
  "viewers.title_other": "已有 {count} 人瀏覽",
  "viewers.views": "瀏覽",
  "viewers.reactions": "反應",
  "viewers.none": "還沒有人看過這則動態。",
  "viewers.reacted": "反應了 {emoji}",
  "privacy.title": "動態",
  "privacy.question": "誰可以看到我的動態",
  "privacy.contactsSub": "你聊天或通話過的所有人",
  "privacy.except": "我的聯絡人（不包括…）",
  "privacy.exceptSub": "對 {who} 隱藏",
  "privacy.exceptEmpty": "選擇誰不能看到你的動態",
  "privacy.only": "僅分享給…",
  "privacy.onlySub": "分享給 {who}",
  "privacy.onlyEmpty": "選擇誰可以看到你的動態",
  "privacy.people_one": "{count} 人",
  "privacy.people_other": "{count} 人",
  "privacy.sharedAll": "動態已分享給你所有的聯絡人",
  "privacy.hiddenFrom": "動態已對 {who} 隱藏",
  "privacy.sharedOnly": "動態僅分享給 {who}",
  "privacy.sharedNone": "動態未分享給任何人",
  "privacy.note": "變更也會套用到你已分享的動態。被排除的人會立即看不到。",
  "privacy.exceptAll": "你所有的聯絡人都可以看到你的動態",
  "privacy.exceptCount_one": "{count} 人看不到你的動態",
  "privacy.exceptCount_other": "{count} 人看不到你的動態",
  "privacy.onlyNone": "沒有人可以看到你的動態",
  "privacy.onlyCount_one": "{count} 人可以看到你的動態",
  "privacy.onlyCount_other": "{count} 人可以看到你的動態",
  "privacy.hideFrom": "對以下對象隱藏動態…",
  "privacy.shareWith": "將動態分享給…",
  "privacy.search": "搜尋你的聯絡人",
  "privacy.loading": "正在載入你的聯絡人…",
  "privacy.noContacts": "還沒有聯絡人。當你與他人分享聊天或群組，或與他人通話時，對方就會成為你的聯絡人。",
  "privacy.noMatch": "沒有符合的聯絡人。",
  "mine.sending": "傳送中… {percent}",
  "mine.failed": "無法傳送。點選即可再試一次",
  "mine.retryLabel": "我的動態：有一則動態未能傳送。請再試一次",
  "mine.discard": "捨棄未能傳送的動態",
  "time.justNow": "剛剛",
  "time.dayAt": "{day} {time}",
  "compose.close": "關閉，不分享",
  "compose.emoji": "表情符號",
  "compose.font": "字型：{name}",
  "compose.backgrounds": "背景",
  "bg.teal": "藍綠色",
  "bg.green": "綠色",
  "bg.blue": "藍色",
  "bg.indigo": "靛藍",
  "bg.violet": "紫羅蘭色",
  "bg.magenta": "洋紅",
  "bg.rose": "玫瑰色",
  "bg.coral": "珊瑚色",
  "bg.orange": "橘色",
  "bg.amber": "琥珀色",
  "bg.slate": "石板灰",
  "bg.midnight": "午夜藍",
  "bg.cream": "奶油色",
  "compose.audience": "可看到此動態的對象：{audience}",
  "compose.tooLongTitle": "這段影片長 {length}",
  "compose.tooLongText": "影片動態最長為 {max} 秒。請選擇較短的片段。",
  "compose.chooseAnother": "選擇另一段影片",
  "font.sans": "簡潔",
  "font.serif": "襯線",
  "font.hand": "手寫",
  "font.condensed": "窄體",
  "font.mono": "打字機",
  "story.more": "更多選項",
  "story.message": "傳訊息給 {name}",
  "story.collageFrom_one": "{name} 的 {count} 張照片拼貼",
  "story.collageFrom_other": "{name} 的 {count} 張照片拼貼",
  "tile.voice": "語音動態",
  "tile.collage": "拼貼動態",
  "compose.removeLink": "移除連結預覽",
  "compose.videoSmaller": "縮小後約 {size}",
  "mention.list": "可提及的人",
  "mention.add": "提及某人",
  "mention.you": "提到了你",
  "mention.alert": "{name} 在動態中提到了你",
  "mention.alertBody": "動態更新",
  "reshare.from": "轉貼自 {name}",
  "reshare.button": "轉貼",
  "reshare.failed": "無法開啟該動態以進行轉貼。",
  "reshare.gone": "該動態已無法使用。",
  "sticker.add": "新增問題或投票",
  "sticker.title": "新增貼圖",
  "sticker.editTitle": "變更貼圖",
  "sticker.remove": "移除貼圖",
  "sticker.kind": "貼圖",
  "sticker.question": "問題",
  "sticker.poll": "投票",
  "sticker.questionDefault": "問我任何事",
  "sticker.questionLabel": "你的問題",
  "sticker.questionNote": "回答會以私人回覆的形式傳到你的聊天中，其他人都看不到。",
  "sticker.pollQuestion": "提出問題",
  "sticker.pollNote": "只有你能看到結果，以及誰投給了什麼。投票採用端對端加密。",
  "sticker.answerPlaceholder": "輸入內容…",
  "sticker.answerLabel": "回答 {name} 的問題",
  "sticker.answerSend": "傳送回答",
  "sticker.answerSent": "已傳送給 {name}",
  "sticker.answersToChats": "回答會傳到你的聊天中",
  "sticker.votes_one": "{count} 票",
  "sticker.votes_other": "{count} 票",
  "sticker.votesFor_one": "{count} 票",
  "sticker.votesFor_other": "{count} 票",
  "sticker.noVotes": "還沒有投票",
  "sticker.onlyOwner": "只有 {name} 能看到結果",
  "sticker.onlyYou": "只有你能看到結果",
  "sticker.results": "投票結果",
  "sticker.votersFor": "投給「{option}」的人",
  "sticker.voted": "你投給了「{option}」",
  "voice.title": "新增語音動態",
  "voice.record": "錄製語音動態",
  "voice.prompt": "說點什麼吧",
  "voice.hint": "最長 {max} 秒",
  "voice.start": "開始錄音",
  "voice.stop": "停止錄音",
  "voice.recording": "錄音中…",
  "voice.ready": "先聽聽看，再分享",
  "voice.again": "重新錄製",
  "voice.play": "播放",
  "voice.pause": "暫停",
  "voice.share": "分享語音動態",
  "collage.open": "製作拼貼",
  "collage.title": "新增拼貼",
  "collage.layouts": "版面配置",
  "collage.layout.2-cols": "左右並排",
  "collage.layout.2-rows": "上下排列",
  "collage.layout.3-top": "上方一張大圖，下方兩張",
  "collage.layout.3-rows": "三列",
  "collage.layout.3-side": "一張直式大圖，旁邊兩張",
  "collage.layout.4-grid": "四宮格",
  "collage.layout.4-top": "上方一張大圖，下方三張",
  "collage.layout.4-rows": "四列",
  "collage.layout.5-split": "上方兩張，下方三張",
  "collage.layout.5-top": "上方一張大圖，下方四張",
  "collage.layout.6-grid": "兩欄三列",
  "collage.layout.6-tall": "三欄兩列",
  "collage.photo": "第 {n} 張，共 {count} 張",
  "collage.swap": "與下一張照片對調",
  "collage.remove": "移除這張照片",
  "collage.add": "新增照片",
  "collage.share": "分享拼貼",
  "collage.tooMany": "拼貼最多可放 {max} 張照片。",
  "collage.needTwo": "請為拼貼選擇 {min} 到 {max} 張照片。",
  "strip.yourStory": "你的動態",
  "empty.addStory": "新增動態",
  "story.replyPill": "傳送訊息",
  "story.seenBy": "已觀看",
  "compose.tools": "動態工具",
  "music.title": "音樂",
  "music.add": "新增音樂",
  "music.change": "音樂：{title}。點選即可變更",
  "music.remove": "移除音樂",
  "music.choose": "選擇歌曲",
  "music.chooseNote": "從你手機或電腦上的音樂中選擇。你選取的 15 秒會隨動態一同播放。",
  "music.tooBig": "檔案太大。請選擇小於 60 MB 的歌曲。",
  "music.unreadable": "無法播放該檔案。請選擇其他歌曲。",
  "music.listen": "試聽",
  "music.stop": "停止",
  "music.part": "要播放的歌曲片段",
  "music.dragNote": "沿著歌曲拖曳，選擇要播放的 15 秒。",
  "music.another": "選擇其他歌曲",
  "close.title": "Close friends", // en
  "close.empty": "Choose who gets your close friends updates", // en
  "close.edit": "Edit your close friends", // en
  "close.editShort": "Edit", // en
  "close.note": "When you share an update you can send it to your close friends only. They see a green ring on it, and nobody else gets it, whatever your status privacy says.", // en
  "close.saved": "Close friends: {who}", // en
  "close.cleared": "Your close friends list is empty", // en
  "close.none": "No close friends yet", // en
  "close.count_one": "{count} close friend", // en
  "close.count_other": "{count} close friends", // en
  "tile.closeLabel": "{label}, for close friends", // en
  "share.whoTitle": "Who gets this update", // en
  "share.rule": "My status privacy", // en
  "share.note": "A close friends update goes only to the people on your list, even if your status privacy changes later, and shows a green ring.", // en
  "schedule.button": "Schedule", // en
  "schedule.set": "Shares {when}. Change the time", // en
  "schedule.shortWhen": "{day} {time}", // en
  "schedule.clear": "Share now instead", // en
  "schedule.title": "Schedule update", // en
  "schedule.note": "The update is sealed on this device now, so Parley holds it without being able to read it. It’s shared at this time and lasts 24 hours from then. You can change or cancel it from My status.", // en
  "schedule.confirm": "Schedule for {when}", // en
  "schedule.shareLater": "Schedule update", // en
  "schedule.booked": "Update scheduled for {when}", // en
  "scheduled.title": "Scheduled", // en
  "scheduled.hidden": "Scheduled on another device", // en
  "scheduled.label": "Scheduled update: {what}, shares {when}", // en
  "scheduled.closeLine": "Close friends · {what}", // en
  "scheduled.edit": "Change the scheduled update", // en
  "scheduled.cancel": "Cancel the scheduled update", // en
  "scheduled.editTitle": "Scheduled update", // en
  "scheduled.editNote": "It’s shared at the new time and lasts 24 hours from then.", // en
  "scheduled.save": "Save for {when}", // en
  "scheduled.shareNow": "Share now", // en
  "scheduled.cancelShort": "Cancel it", // en
  "scheduled.moved": "Update now shares {when}", // en
  "scheduled.sharedNow": "Update shared", // en
  "scheduled.cancelTitle": "Cancel this scheduled update?", // en
  "scheduled.cancelBody": "It won’t be shared. Its photo or video is deleted from Parley’s server, and nobody it mentions gets a note.", // en
  "scheduled.keep": "Keep it", // en
  "scheduled.cancelConfirm": "Cancel update", // en
  "scheduled.cancelled": "Scheduled update cancelled", // en
  "scheduled.mentionNote": "Mention in your scheduled update", // en
  "archive.title": "Archive", // en
  "archive.open_one": "Archive, {count} update kept on this device", // en
  "archive.open_other": "Archive, {count} updates kept on this device", // en
  "archive.rowSub_one": "{count} update kept on this device", // en
  "archive.rowSub_other": "{count} updates kept on this device", // en
  "archive.onlyHere": "On this device only", // en
  "archive.settings": "Archive settings", // en
  "archive.offTitle": "The archive is off on this device", // en
  "archive.offText": "New updates aren’t kept here. Turn on “Keep my updates in the archive on this device” to keep them.", // en
  "archive.emptyTitle": "Nothing in your archive yet", // en
  "archive.emptyText": "Your updates are kept here after they leave your status, on this device only.", // en
  "archive.count_one": "{count} update", // en
  "archive.count_other": "{count} updates", // en
  "archive.tile": "{what}, {date}", // en
  "archive.liveLabel": "{label}, still on your status", // en
  "archive.viewer": "Archived update", // en
  "archive.shareAgain": "Share again", // en
  "archive.delete": "Delete from archive", // en
  "archive.deleteTitle": "Delete from the archive?", // en
  "archive.deleteBody": "It’s deleted from this device. If it’s still on your status, it stays there until it expires.", // en
  "archive.gone": "That update isn’t in the archive on this device any more.", // en
  "archive.setting": "Keep my updates in the archive on this device", // en
  "archive.settingNote": "Your updates are kept on this device only, never on Parley’s server, so you can see them and share them again after they expire. Up to your latest {max}. Signing out of this browser clears them.", // en
  "archive.clear": "Clear the archive on this device", // en
  "archive.clearTitle": "Clear the archive?", // en
  "archive.clearBody_one": "{count} update kept on this device will be deleted. Your status doesn’t change.", // en
  "archive.clearBody_other": "{count} updates kept on this device will be deleted. Your status doesn’t change.", // en
  "archive.clearConfirm": "Clear", // en
  "archive.cleared": "Archive cleared", // en
};
