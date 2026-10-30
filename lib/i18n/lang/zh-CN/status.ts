import type { Translation } from "../../types";
import type { en } from "../../ns/status";

export const zhCN: Translation<typeof en> = {
  privacyButton: "动态隐私",
  newText: "新建文字动态",
  "mine.title": "我的动态",
  "mine.label_one": "我的动态，{count} 条",
  "mine.label_other": "我的动态，{count} 条",
  "mine.add": "我的动态：添加动态",
  "mine.summary_one": "{count} 条动态 · {time}",
  "mine.summary_other": "{count} 条动态 · {time}",
  "mine.tapToAdd": "点击添加动态",
  "mine.addMore": "添加到我的动态",
  recent: "最近动态",
  viewed: "已查看的动态",
  muted: "已静音的动态",
  "empty.title": "你的联系人还没有发布动态。",
  "empty.text": "分享一段想法、一张照片或一段短视频即可开始。",
  mute: "静音动态",
  unmute: "取消静音动态",
  mutedToast: "已静音 {name} 的动态",
  unmutedToast: "已取消静音 {name} 的动态",
  newUpdate: "新动态",
  "tile.photo": "照片动态",
  "tile.video": "视频动态",
  "tile.label": "{name}：{what}",
  "tile.labelMany_one": "{name}：{what}，{count} 条动态",
  "tile.labelMany_other": "{name}：{what}，{count} 条动态",
  "tile.more": "查看 {name} 的更多动态",
  "audience.contacts": "你的联系人",
  "audience.except_one": "你的联系人，但不包括 {count} 人",
  "audience.except_other": "你的联系人，但不包括 {count} 人",
  "audience.only_one": "仅 {count} 人",
  "audience.only_other": "仅 {count} 人",
  "audience.noOne": "暂无人",
  "audience.change": "更改",
  "compose.videoType": "请分享 MP4、WebM 或 QuickTime 格式的视频。",
  "compose.videoSize": "视频动态最大为 {size}。",
  "compose.lengthUnknown": "无法读取该视频的时长。",
  "compose.tooLong": "视频动态最长为 {max} 秒。此视频时长为 {length}。",
  "compose.unreadable": "无法读取该文件。",
  "compose.failed": "无法分享此动态。请重试。",
  "compose.photoAlt": "要分享的照片",
  "compose.videoAlt": "要分享的视频",
  "compose.captionPlaceholder": "添加说明文字",
  "compose.caption": "说明文字",
  "compose.sharing": "正在分享…",
  "compose.shareVideo": "分享视频",
  "compose.sharePhoto": "分享照片",
  "compose.placeholder": "输入动态内容",
  "compose.textLabel": "动态文字",
  "compose.share": "分享动态",
  "compose.photoOrVideo": "照片或视频",
  "story.label": "{name} 的动态",
  "story.reacted": "你对 {name} 的动态表达了 {emoji}",
  "story.replySent": "已向 {name} 发送回复",
  "story.paused": "已暂停",
  "story.play": "播放",
  "story.pause": "暂停",
  "story.mute": "静音",
  "story.unmute": "取消静音",
  "story.delete": "删除动态",
  "story.close": "关闭动态",
  "story.photoFrom": "来自 {name} 的照片",
  "story.videoFrom": "来自 {name} 的视频",
  "story.playVideo": "播放视频",
  "story.previous": "上一条动态",
  "story.next": "下一条动态",
  "story.noViews": "暂无查看",
  "story.views_one": "{count} 次查看",
  "story.views_other": "{count} 次查看",
  "story.reactions_one": "{count} 个表情回应",
  "story.reactions_other": "{count} 个表情回应",
  "story.viewsAndReactions": "{views}，{reactions}",
  "story.quick": "快捷表情回应",
  "story.reactWith": "用 {emoji} 回应",
  "story.moreReactions": "更多表情回应",
  "story.reactTo": "回应动态",
  "story.reactToMine": "回应动态（你已用 {emoji} 回应）",
  "story.replyTo": "回复 {name}",
  "story.replyLabel": "回复动态",
  "story.sendReply": "发送回复",
  "story.deleteTitle": "删除此动态？",
  "story.deleteBody": "所有能看到它的人会立即看不到此动态。已发送的回复会保留在对方的聊天中。",
  "story.deleted": "动态已删除",
  "viewers.title_one": "{count} 人查看",
  "viewers.title_other": "{count} 人查看",
  "viewers.views": "查看",
  "viewers.reactions": "表情回应",
  "viewers.none": "还没有人看过此动态。",
  "viewers.reacted": "回应了 {emoji}",
  "privacy.title": "动态",
  "privacy.question": "谁可以看到我的动态",
  "privacy.contactsSub": "所有与你聊过天或通过电话联系过的人",
  "privacy.except": "我的联系人，但不包括…",
  "privacy.exceptSub": "对 {who} 隐藏",
  "privacy.exceptEmpty": "选择不能看到你动态的人",
  "privacy.only": "仅与…分享",
  "privacy.onlySub": "与 {who} 分享",
  "privacy.onlyEmpty": "选择可以看到你动态的人",
  "privacy.people_one": "{count} 人",
  "privacy.people_other": "{count} 人",
  "privacy.sharedAll": "动态与你的所有联系人分享",
  "privacy.hiddenFrom": "动态对 {who} 隐藏",
  "privacy.sharedOnly": "动态仅与 {who} 分享",
  "privacy.sharedNone": "动态不与任何人分享",
  "privacy.note": "更改也适用于你已分享的动态。被排除的人会立即无法看到它们。",
  "privacy.exceptAll": "你的所有联系人都能看到你的动态",
  "privacy.exceptCount_one": "{count} 人看不到你的动态",
  "privacy.exceptCount_other": "{count} 人看不到你的动态",
  "privacy.onlyNone": "没有人能看到你的动态",
  "privacy.onlyCount_one": "{count} 人可以看到你的动态",
  "privacy.onlyCount_other": "{count} 人可以看到你的动态",
  "privacy.hideFrom": "对…隐藏动态",
  "privacy.shareWith": "与…分享动态",
  "privacy.search": "搜索你的联系人",
  "privacy.loading": "正在加载你的联系人…",
  "privacy.noContacts": "还没有联系人。与他人分享聊天或群组，或与其通话后，对方就会成为你的联系人。",
  "privacy.noMatch": "没有符合的联系人。",
  "mine.sending": "正在发送… {percent}",
  "mine.failed": "发送失败。点击重试",
  "mine.retryLabel": "我的动态：有一条动态未能发送。请重试",
  "mine.discard": "丢弃未能发送的动态",
  "time.justNow": "刚刚",
  "time.dayAt": "{day} {time}",
  "compose.close": "关闭，不分享",
  "compose.emoji": "表情",
  "compose.font": "字体：{name}",
  "compose.backgrounds": "背景",
  "compose.audience": "谁可以看到：{audience}",
  "compose.tooLongTitle": "此视频时长为 {length}",
  "compose.tooLongText": "视频动态最长为 {max} 秒。请选择更短的片段。",
  "compose.chooseAnother": "选择其他视频",
  "font.sans": "简洁",
  "font.serif": "衬线",
  "font.hand": "手写",
  "font.condensed": "紧凑",
  "font.mono": "打字机",
  "story.more": "更多选项",
  "story.message": "给 {name} 发消息",
  "bg.teal": "蓝绿色",
  "bg.green": "绿色",
  "bg.blue": "蓝色",
  "bg.indigo": "靛蓝",
  "bg.violet": "紫罗兰色",
  "bg.magenta": "品红",
  "bg.rose": "玫瑰色",
  "bg.coral": "珊瑚色",
  "bg.orange": "橙色",
  "bg.amber": "琥珀色",
  "bg.slate": "石板灰",
  "bg.midnight": "午夜蓝",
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
  "strip.yourStory": "你的动态",
  "empty.addStory": "添加动态",
  "story.replyPill": "发送消息",
  "story.seenBy": "已查看",
  "compose.tools": "动态工具",
};
