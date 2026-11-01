import type { Translation } from "../../types";
import type { en } from "../../ns/status";

export const zhTW: Translation<typeof en> = {
  privacyButton: "動態隱私設定",
  newText: "新增文字動態",
  "mine.title": "我的動態",
  "mine.label_one": "我的動態，{count} 則更新",
  "mine.label_other": "我的動態，{count} 則更新",
  "mine.add": "我的動態：新增動態",
  "mine.summary_one": "{count} 則更新 · {time}",
  "mine.summary_other": "{count} 則更新 · {time}",
  "mine.tapToAdd": "點選即可新增動態",
  "mine.addMore": "新增到我的動態",
  recent: "最近的動態",
  viewed: "已瀏覽的動態",
  muted: "已靜音的動態",
  "empty.title": "你的聯絡人還沒有發布動態。",
  "empty.text": "分享一段想法、一張照片或一段短片，即可開始。",
  mute: "靜音動態",
  unmute: "取消靜音動態",
  mutedToast: "已將 {name} 的動態靜音",
  unmutedToast: "已取消 {name} 動態的靜音",
  newUpdate: "新動態",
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
  "story.collageFrom_one": "Collage of {count} photo from {name}", // en
  "story.collageFrom_other": "Collage of {count} photos from {name}", // en
  "tile.voice": "voice update", // en
  "tile.collage": "collage update", // en
  "compose.removeLink": "Remove the link’s preview", // en
  "compose.videoSmaller": "About {size} once made smaller", // en
  "mention.list": "People to mention", // en
  "mention.add": "Mention someone", // en
  "mention.you": "Mentioned you", // en
  "mention.alert": "{name} mentioned you in their status", // en
  "mention.alertBody": "Status update", // en
  "reshare.from": "Reshared from {name}", // en
  "reshare.button": "Reshare", // en
  "reshare.failed": "That update couldn’t be opened to reshare.", // en
  "reshare.gone": "That update isn’t available any more.", // en
  "sticker.add": "Add a question or poll", // en
  "sticker.title": "Add a sticker", // en
  "sticker.editTitle": "Change the sticker", // en
  "sticker.remove": "Remove the sticker", // en
  "sticker.kind": "Sticker", // en
  "sticker.question": "Question", // en
  "sticker.poll": "Poll", // en
  "sticker.questionDefault": "Ask me anything", // en
  "sticker.questionLabel": "Your question", // en
  "sticker.questionNote": "Answers come to you as private replies in your chats. Nobody else sees them.", // en
  "sticker.pollQuestion": "Ask a question", // en
  "sticker.pollNote": "Only you see the results and who voted for what. Votes are end-to-end encrypted.", // en
  "sticker.answerPlaceholder": "Type something…", // en
  "sticker.answerLabel": "Answer {name}’s question", // en
  "sticker.answerSend": "Send answer", // en
  "sticker.answerSent": "Sent to {name}", // en
  "sticker.answersToChats": "Answers come to your chats", // en
  "sticker.votes_one": "{count} vote", // en
  "sticker.votes_other": "{count} votes", // en
  "sticker.votesFor_one": "{count} vote", // en
  "sticker.votesFor_other": "{count} votes", // en
  "sticker.noVotes": "No votes yet", // en
  "sticker.onlyOwner": "Only {name} sees the results", // en
  "sticker.results": "Poll results", // en
  "sticker.votersFor": "Who voted for {option}", // en
  "sticker.voted": "You voted for {option}", // en
  "voice.title": "New voice update", // en
  "voice.record": "Record a voice update", // en
  "voice.prompt": "Say something", // en
  "voice.hint": "Up to {max} seconds", // en
  "voice.start": "Start recording", // en
  "voice.stop": "Stop recording", // en
  "voice.recording": "Recording…", // en
  "voice.ready": "Listen back, then share", // en
  "voice.again": "Record again", // en
  "voice.play": "Play", // en
  "voice.pause": "Pause", // en
  "voice.share": "Share voice update", // en
  "collage.open": "Make a collage", // en
  "collage.title": "New collage", // en
  "collage.layouts": "Layouts", // en
  "collage.layout.2-cols": "Side by side", // en
  "collage.layout.2-rows": "One above the other", // en
  "collage.layout.3-top": "One big, two below", // en
  "collage.layout.3-rows": "Three rows", // en
  "collage.layout.3-side": "One tall, two beside it", // en
  "collage.layout.4-grid": "Grid of four", // en
  "collage.layout.4-top": "One big, three below", // en
  "collage.layout.4-rows": "Four rows", // en
  "collage.layout.5-split": "Two above, three below", // en
  "collage.layout.5-top": "One big, four below", // en
  "collage.layout.6-grid": "Two across, three down", // en
  "collage.layout.6-tall": "Three across, two down", // en
  "collage.photo": "Photo {n} of {count}", // en
  "collage.swap": "Swap with the next photo", // en
  "collage.remove": "Take this photo out", // en
  "collage.add": "Add photos", // en
  "collage.share": "Share collage", // en
  "collage.tooMany": "A collage can have up to {max} photos.", // en
  "collage.needTwo": "Pick {min} to {max} photos for a collage.", // en
  "sticker.onlyYou": "Only you will see the results", // en
  "strip.yourStory": "你的動態",
  "empty.addStory": "新增動態",
  "story.replyPill": "傳送訊息",
  "story.seenBy": "已觀看",
  "compose.tools": "動態工具",
  "music.title": "Music", // en
  "music.add": "Add music", // en
  "music.change": "Music: {title}. Change it", // en
  "music.remove": "Remove music", // en
  "music.choose": "Choose a song", // en
  "music.chooseNote": "From the music on your phone or computer. The 15 seconds you pick play with your update.", // en
  "music.tooBig": "That file is too big. Choose a song under 60 MB.", // en
  "music.unreadable": "That file can’t be played. Choose another song.", // en
  "music.listen": "Listen", // en
  "music.stop": "Stop", // en
  "music.part": "The part of the song that plays", // en
  "music.dragNote": "Drag along the song to pick the 15 seconds that play.", // en
  "music.another": "Choose another", // en
};
