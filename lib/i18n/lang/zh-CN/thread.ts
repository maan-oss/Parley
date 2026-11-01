import type { Translation } from "../../types";
import type { en } from "../../ns/thread";

export const zhCN: Translation<typeof en> = {
  "scam.title": "请留意此聊天",
  "scam.body": "{name} 不在你的联系人中，其中一些消息看起来像诈骗。请勿分享验证码或 PIN 码，也不要转账。",
  "scam.block": "屏蔽",
  "scam.report": "举报",
  "scam.trust": "信任此聊天",
  gone: "此聊天已不存在",
  "goneText": "它可能已被删除，或链接有误。你的其他聊天都在列表中。",
  label: "与 {name} 的聊天",
  blocked: "已屏蔽",
  tapForInfo: "点按查看信息",
  channelSubtitle_one: "{count} 位成员 · 公告",
  channelSubtitle_other: "{count} 位成员 · 公告",
  noLongerIn: "你已不在此群组中",
  justYou: "只有你",
  typingNames_one: "{names} 正在输入",
  typingNames_other: "{names} 正在输入",
  typingNamed: "{name} 正在输入",
  typingSomeone: "有人正在输入",
  recordingNames_one: "{names} 正在录制语音",
  recordingNames_other: "{names} 正在录制语音",
  moreOptions: "更多选项",
  youBlocked: "你已屏蔽 {name}。",
  unblock: "取消屏蔽",
  adminsOnlyChannel: "只有管理员可以在此频道发布内容。",
  adminsOnlySend: "只有管理员可以发送消息",
  clearBody: "消息将从你的此聊天副本中删除。聊天仍保留在你的列表中。",
  edited: "已编辑",
  forwarded: "已转发",
  someone: "某人",
  statusQuote: "{name} · 动态",
  unreadDivider_one: "{count} 条未读消息",
  unreadDivider_other: "{count} 条未读消息",
  deleteMany_one: "删除 {count} 条消息？",
  deleteMany_other: "删除 {count} 条消息？",
  "call.video": "视频通话",
  "call.voice": "语音通话",
  "search.inChat": "在聊天中搜索",
  "search.placeholder": "搜索此聊天",
  "search.found_one": "找到 {count} 条",
  "search.found_other": "找到 {count} 条",
  "search.close": "关闭搜索",
  "search.none": "没有匹配的消息。",
  "select.cancel": "取消选择",
  "pinned.go": "前往置顶消息",
  "pinned.one": "置顶消息",
  "pinned.many_one": "置顶 · {count} 条消息",
  "pinned.many_other": "置顶 · {count} 条消息",
  "pinSheet.title": "置顶消息",
  "pinSheet.day": "24 小时",
  "pinSheet.week": "7 天",
  "pinSheet.month": "30 天",
  "pinSheet.note": "在你选择的时间内，该消息将保持在聊天顶部。",
  "pinSheet.full": "此聊天已有 {count} 条置顶消息。请先取消置顶一条。",
  "scheduled.edit": "编辑定时通话",
  "scheduled.today": "今天 {time} 通话",
  "scheduled.tomorrow": "明天 {time} 通话",
  "scheduled.on": "{day} {time} 通话",
  "scheduled.video": "视频",
  "scheduled.voice": "语音",
  "intro.channel": "只有管理员可以在此频道发布内容。",
  "intro.self": "只有你能看到你在这里写的内容。",
  "intro.disappearing": "{length} 后消失",
  "export.deleted": "（已删除）",
  "forward.title": "转发给",
  "text.more": "Show more", // en
  "text.less": "Show less", // en
  "forward.done_one": "已转发",
  "forward.done_other": "已转发 {count} 条消息",
  "forward.partial_one": "已转发 {count} 条。阅后即焚的消息和实时位置无法转发。",
  "forward.partial_other": "已转发 {count} 条。阅后即焚的消息和实时位置无法转发。",
  "forward.none": "阅后即焚的消息和实时位置无法转发。",
  "react.bar": "对消息做出回应",
  "react.with": "以 {emoji} 回应",
  "react.open": "回应",
  "msg.reply": "回复",
  "msg.forward": "转发",
  "msg.saveToFiles": "保存到我的文件",
  "msg.star": "加星标",
  "msg.unstar": "取消星标",
  "msg.pin": "置顶",
  "msg.unpin": "取消置顶",
  "msg.select": "选择",
  "msg.edit": "编辑",
  "msg.info": "消息信息",
  "msg.deleteForMe": "为我删除",
  "msg.deleteForEveryone": "为所有人删除",
  "msg.options": "消息选项",
  "preview.deleted": "此消息已被删除",
  "preview.photo": "照片",
  "preview.photos_one": "{count} 张照片",
  "preview.photos_other": "{count} 张照片",
  "preview.video": "视频",
  "preview.document": "文档",
  "preview.voice": "语音消息",
  "preview.voiceLength": "语音消息 · {seconds} 秒",
  "preview.contact": "联系人",
  "preview.contactNamed": "联系人 · {name}",
  "preview.poll": "投票",
  "preview.event": "活动",
  "preview.eventNamed": "活动 · {title}",
  "preview.pollNamed": "投票 · {question}",
  "preview.location": "位置",
  "preview.live": "实时位置",
  "preview.liveEnded": "实时位置已结束",
  "preview.sticker": "贴纸",
  "preview.message": "消息",
  "waiting": "正在等待此消息。可能需要一些时间。",
  "askAgain": "再次请求",
  "askedAgain": "已再次请求。对方设备上线后即会送达。",
  "askAgainFailed": "无法从此处再次请求此消息。",
  "event.new": "新建活动",
  "event.send": "发送活动",
  "event.title": "活动名称",
  "event.place": "地点（可选）",
  "event.going": "参加",
  "event.maybe": "也许",
  "event.cantGo": "无法参加",
  "event.goingNames": "参加：{names}",
  "doc.pages_one": "{count} 页",
  "doc.pages_other": "{count} 页",
  "doc.download": "下载",
  "contact.unavailable": "联系人不可用",
  "contact.message": "发消息",
  "poll.single": "单选",
  "poll.multi": "可多选",
  "poll.votes_one": "{count} 票",
  "poll.votes_other": "{count} 票",
  "poll.new": "新建投票",
  "poll.send": "发送投票",
  "schedule.menu": "定时发送消息",
  "schedule.title": "定时发送消息",
  "schedule.quickHour": "一小时后",
  "schedule.quickEvening": "今晚",
  "schedule.quickMorning": "明天早上",
  "schedule.date": "日期",
  "schedule.time": "时间",
  "schedule.note": "即使你已关闭应用，Parley 也会在你选择的时间发送。",
  "schedule.typeFirst": "请先输入消息，然后再定时发送。",
  "schedule.booked": "将于 {when} 发送。",
  "schedule.barTitle": "定时消息",
  "schedule.sendsAt": "将于 {when} 发送",
  "schedule.hidden": "定时消息",
  "schedule.sendNow": "立即发送",
  "schedule.cancel": "取消",
  "poll.question": "提出一个问题",
  "poll.option": "选项 {n}",
  "poll.removeOption": "移除选项",
  "poll.addOption": "添加选项",
  "poll.multiple": "允许多选",
  "voice.play": "播放语音消息",
  "voice.pause": "暂停语音消息",
  "voice.yours": "你的语音消息",
  "voice.transcript": "转写",
  "voice.theirs": "一条语音消息",
  "voice.record": "录制语音消息",
  "voice.recording": "正在录音…",
  "voice.cancel": "取消录音",
  "voice.send": "发送语音消息",
  "send.notSent": "未发送",
  "send.retry": "重试",
  "send.cancel": "取消上传",
  "send.progress": "正在发送，{percent}",
  "voice.holdHint": "按住录音，松开发送",
  "voice.slideCancel": "滑动取消",
  "voice.lockHint": "上滑锁定",
  "voice.stop": "停止并试听",
  "voice.delete": "删除录音",
  "voice.playRecording": "播放录音",
  "voice.pauseRecording": "暂停录音",
  "voice.locked": "正在录音。完成后请发送。",
  "voice.cancelled": "录音已删除",
  "voice.level": "音量级别",
  "mention.message": "发消息给 {name}",
  "mention.everyone": "此群组中的所有人",
  "mention.list": "提及某人",
  "composer.placeholder": "消息",
  "composer.editPlaceholder": "编辑消息",
  "composer.editing": "正在编辑消息",
  "composer.emoji": "表情符号和贴纸",
  "composer.attach": "附件",
  "composer.closeAttach": "关闭附件",
  "composer.send": "发送",
  "composer.saveEdit": "保存编辑",
  "composer.exited": "你已无法在此群组中发送消息。",
  "location.current": "我的当前位置",
  "location.openMaps": "在地图中打开",
  "location.liveUntil": "实时共享至 {time}",
  "location.updated": "更新于 {time}",
  "location.lastUpdated": "上次更新于 {time}",
  "location.stop": "停止分享",
  "location.share": "分享位置",
  "location.blockedTitle": "位置访问已被屏蔽",
  "location.unavailableTitle": "无法获取你的位置",
  "location.blockedBody": "此浏览器未允许 Parley 获取你的位置。请在浏览器设置中允许此网站访问位置，然后重试。",
  "location.unavailableBody": "此设备无法确定你的位置。请检查位置服务是否已开启，然后重试。",
  "location.finding": "正在查找你的位置…",
  "location.sendCurrent": "发送你的当前位置",
  "location.accuracy": "精确到 {distance} 以内",
  "location.waiting": "正在等待你的位置",
  "location.shareLive": "分享实时位置",
  "location.liveHint": "在此设备上打开 Parley 期间，大约每 15 秒更新一次。",
  "location.liveFor": "实时分享时长",
  "emoji.smileys": "表情",
  "emoji.gestures": "手势",
  "emoji.hearts": "爱心",
  "emoji.food": "食物",
  "emoji.nature": "自然",
  "emoji.travel": "旅行",
  "emoji.gifs": "GIF",
  "emoji.stickers": "贴纸",
  "emoji.insert": "插入 {emoji}",
  "emoji.tab": "表情",
  "emoji.search": "搜索表情符号",
  "emoji.recent": "最近使用",
  "emoji.activities": "活动",
  "emoji.objects": "物品",
  "emoji.noResults": "没有与“{query}”匹配的表情符号",
  "emoji.searchNote": "按英文名称搜索",
  "emoji.skinTone": "肤色",
  "emoji.tone0": "默认",
  "emoji.tone1": "浅色",
  "emoji.tone2": "中浅色",
  "emoji.tone3": "中等",
  "emoji.tone4": "中深色",
  "emoji.tone5": "深色",
  "composer.keyboard": "显示键盘",
  "gif.search": "搜索 GIF",
  "gif.none": "未找到 GIF。",
  "gif.send": "发送此 GIF",
  "gif.powered": "由 GIPHY 提供支持",
  "contactSheet.title": "分享联系人",
  "contactSheet.search": "按姓名、用户名或号码搜索",
  "contactSheet.contacts": "联系人",
  "contactSheet.noMatch": "目前没有符合的人。",
  "contactSheet.empty": "你与某人聊过天或通过话后，他们的联系人会显示在这里。",
  "wallpaper.title": "聊天主题",
  "wallpaper.applied": "已应用{name}",
  "wallpaper.chatOnly": "聊天主题仅应用于此聊天。",
  "wallpaper.defaultHint": "用于没有自定义主题的聊天。",
  "wallpaper.default": "默认",
  "wallpaper.paper": "纸张",
  "wallpaper.dusk": "黄昏",
  "wallpaper.ocean": "海洋",
  "wallpaper.ember": "余烬",
  "wallpaper.moss": "苔藓",
  "background.label": "背景{name}",
  "disappearing.title": "限时消息",
  "disappearing.off": "关闭",
  "disappearing.offHint": "消息会一直保留，直到你删除",
  "disappearing.dayHint": "消息将在一天后消失",
  "disappearing.weekHint": "消息将在一周后消失",
  "disappearing.monthsHint": "消息将在三个月后消失",
  "disappearing.note": "新消息将遵循此设置。已有消息不受影响。",
  "disappearing.offToast": "限时消息已关闭",
  "disappearing.onToast": "消息将在 {length} 后消失",
  "info.sent": "已发送",
  "info.sending": "发送中",
  "info.delivered": "已送达",
  "info.notDelivered": "尚未送达",
  "info.read": "已读",
  "info.notRead": "尚未阅读",
  "info.sentToGroup_one": "已发送给此群组中的另外 {count} 人。",
  "info.sentToGroup_other": "已发送给此群组中的另外 {count} 人。",
  "info.sentToChannel_one": "已发送给此频道中的另外 {count} 人。",
  "info.sentToChannel_other": "已发送给此频道中的另外 {count} 人。",
  "preview.deletedYou": "你删除了此消息",
  deleteOne: "删除消息？",
  scrollDown: "前往最新消息",
  "messages": "消息",
  newBelow_one: "{count} 条新消息",
  newBelow_other: "{count} 条新消息",
  "react.more": "更多回应",
  "react.title": "回应",
  "react.all": "全部 {count}",
  "react.tapToRemove": "点按可移除",
  "react.summary_one": "{count} 个回应。查看是谁回应的",
  "react.summary_other": "{count} 个回应。查看是谁回应的",
  "voice.speed": "播放速度 {speed}",
  "voice.position": "语音消息进度",
  "doc.open": "打开{name}",
  "poll.viewVotes": "查看投票",
  "poll.noVotes": "暂无投票",
  "reply.label": "回复 {name}：{text}",
  "reply.labelYou": "回复你的消息：{text}",
  "contact.saveName": "将 {name} 保存到你的联系人",
  "pinned.of": "第 {index} 条置顶消息，共 {total} 条",
  "pinned.all": "置顶消息",
  "pinned.until": "置顶至 {when}",
  "tray.remove": "移除此照片",
  "tray.photo": "第 {index} 张，共 {total} 张",
  "tray.previous": "上一张照片",
  "tray.next": "下一张照片",
  "tray.show": "显示第 {index} 张，共 {total} 张",
  "tray.add": "添加照片",
  "tray.caption": "添加说明",
  "contactSheet.unpick": "移除 {name}",
  "contactSheet.send_one": "发送联系人",
  "contactSheet.send_other": "发送 {count} 位联系人",
  "contactSheet.pick": "选择分享对象",
  "schedule.actionAt": "定时于 {when} 发送",
  "schedule.prevMonth": "上个月",
  "schedule.nextMonth": "下个月",
  "schedule.hour": "小时",
  "schedule.minute": "分钟",
  "schedule.period": "上午或下午",
  "info.noTime": "未记录时间",
  "msg.privately": "私下发消息",
  "recordingVideoNames_one": "{names} 正在录制视频",
  "recordingVideoNames_other": "{names} 正在录制视频",
  "preview.videoNote": "视频消息",
  "videoNote.record": "录制视频消息",
  "videoNote.holdHint": "按住录制视频，松开发送",
  "videoNote.switchToVideo": "切换到视频消息",
  "videoNote.switchToVoice": "切换到语音消息",
  "videoNote.send": "发送视频消息",
  "videoNote.flip": "切换摄像头",
  "videoNote.camera": "摄像头预览",
  "videoNote.time": "录制时长",
  "videoNote.locked": "正在录制视频消息。完成后请发送。",
  "videoNote.hold": "正在录制视频消息。松开即可发送。",
  "videoNote.limitSent": "视频消息最长 1 分钟，因此你的视频消息已发送。",
  "videoNote.play": "播放视频消息",
  "videoNote.pause": "暂停视频消息",
  "videoNote.length": "视频消息 · {length}",
  "videoNote.load": "加载视频消息",
  "videoNote.muted": "正在静音播放",
  "videoNote.yours": "你的视频消息",
  "videoNote.theirs": "一条视频消息",
  "intro.encrypted": "消息和通话已端到端加密。只有此聊天中的成员可以阅读、收听或分享它们。",
  "intro.learnMore": "了解详情",
  "intro.encryptedGroup": "消息和通话已端到端加密。只有此群组中的成员可以阅读、收听或分享它们。",
  "intro.sealed": "Messages and calls are end-to-end encrypted.", // en
  "intro.sealedGroup": "Messages and calls in this group are end-to-end encrypted.", // en
  "event.past": "请选择一个尚未过去的时间。",
  "wallpaper.doodles": "涂鸦",
  "wallpaper.sage": "鼠尾草",
  "wallpaper.mint": "薄荷",
  "wallpaper.sky": "天空",
  "wallpaper.iris": "鸢尾",
  "wallpaper.lavender": "薰衣草",
  "wallpaper.blush": "腮红",
  "wallpaper.peach": "蜜桃",
  "wallpaper.butter": "奶油黄",
  "sticker.search": "搜索贴纸",
  "sticker.searchNote": "按贴纸名称搜索",
  "sticker.noResults": "没有与“{query}”匹配的贴纸",
  "sticker.sections": "贴纸包",
  "sticker.recent": "最近使用",
  "sticker.favourites": "收藏",
  "sticker.yours": "你的贴纸",
  "sticker.create": "创建",
  "sticker.createLabel": "用照片制作贴纸",
  "sticker.sendNamed": "发送贴纸：{name}",
  "sticker.addFavourite": "添加到收藏",
  "sticker.removeFavourite": "从收藏中移除",
  "sticker.favourited": "已添加到收藏的贴纸",
  "sticker.unfavourited": "已从收藏的贴纸中移除",
  "sticker.favouriteFailed": "无法在此设备上保存该贴纸。",
  "sticker.delete": "删除贴纸",
  "sticker.deleted": "贴纸已删除",
  "sticker.credit": "动画贴纸来自 Google 的 Noto Emoji，采用 CC BY 4.0 许可",
  "stickerMaker.title": "新建贴纸",
  "stickerMaker.preview": "贴纸效果预览",
  "stickerMaker.hint": "拖动照片以调整位置。双指捏合或使用滑块进行缩放。",
  "stickerMaker.zoom": "缩放",
  "stickerMaker.zoomIn": "放大",
  "stickerMaker.zoomOut": "缩小",
  "stickerMaker.shape": "贴纸形状",
  "stickerMaker.rounded": "圆角",
  "stickerMaker.cutOut": "抠出人物",
  "stickerMaker.cutting": "正在识别人物…",
  "stickerMaker.noPerson": "这张照片中没有可抠出的人物，因此保持圆角。",
  "stickerMaker.cutFailed": "此设备不支持抠图，因此保持圆角。",
  "stickerMaker.outline": "白色描边",
  "stickerMaker.send": "发送贴纸",
  "sticker.sendPicture": "发送此贴纸",
  "forwardedMany": "Forwarded many times", // en
  "forward.search": "Search chats", // en
  "forward.picked": "Chosen chats", // en
  "forward.chats": "Chats", // en
  "forward.unpick": "Remove {name}", // en
  "forward.send": "Send", // en
  "forward.count": "{n} of {max}", // en
  "forward.pickOne": "Pick one chat", // en
  "forward.pickUpTo": "Pick up to {count} chats", // en
  "forward.forwardedNote": "This was forwarded before, so it can go to one group at a time.", // en
  "forward.manyNote": "Forwarded many times. To slow down rumours, it can go to one chat at a time.", // en
  "forward.limitChats": "You can forward to up to {count} chats at a time", // en
  "forward.limitGroups": "A forwarded message can go to one group at a time", // en
  "forward.noMatch": "No chats match “{query}”", // en
  "forward.noChats": "No chats to forward to yet", // en
  "forward.doneChats_one": "Forwarded to {count} chat", // en
  "forward.doneChats_other": "Forwarded to {count} chats", // en
  "searchWeb.action": "Search the web", // en
  "searchWeb.title": "Search the web?", // en
  "searchWeb.body": "The words of this message go to Google in a new tab, outside Parley, so you can check whether they’re true. Nothing else from the chat goes with them.", // en
  "searchWeb.go": "Search", // en
  "preview.payment": "Payment", // en
  "preview.paymentRequest": "Payment request", // en
  "pay.preview.request": "{amount} request", // en
  "pay.preview.send": "{amount} payment", // en
  "pay.preview.withNote": "{line} · {note}", // en
  "pay.attach": "Payment", // en
  "pay.copyId": "Copy UPI ID", // en
  "pay.note.unverified": "Parley doesn’t move money and can’t see payments. “Paid” and “Received” are what people tap here, so check your UPI app or bank before you count on them.", // en
  "pay.note.appRefuses": "If your UPI app won’t open this payment, pay {id} from the app yourself, or scan the QR code.", // en
  "pay.chooser": "Pay with", // en
  "pay.payShare": "Pay {amount}", // en
  "pay.payWithUpi": "Pay with UPI", // en
  "pay.iPaid": "I’ve paid", // en
  "pay.shareId": "Share my UPI ID", // en
  "pay.shared": "Your UPI ID is on the card", // en
  "pay.received": "Received", // en
  "pay.notReceived": "Not received", // en
  "pay.label.send": "Payment", // en
  "pay.label.split_one": "Split bill · {count} person", // en
  "pay.label.split_other": "Split bill · {count} people", // en
  "pay.label.request": "Payment request", // en
  "pay.stranger.title": "{name} isn’t in your contacts.", // en
  "pay.stranger.body": "Only pay people you know.", // en
  "pay.stranger.bodySend": "You never need a PIN or a code to receive money.", // en
  "pay.details": "Details", // en
  "pay.detailsTitle": "Payment details", // en
  "pay.qr.title": "Pay with UPI", // en
  "pay.qr.noApp": "No UPI app opened on this phone. Scan this code from a phone that has one.", // en
  "pay.qr.to": "to {name}", // en
  "pay.qr.toFor": "to {name} · {note}", // en
  "pay.qr.label": "UPI QR code to pay {amount} to {name}", // en
  "pay.qr.scan": "Scan with any UPI app", // en
  "pay.qr.scanShare": "Scan to pay {amount} from another phone", // en
  "pay.upiId": "UPI ID", // en
  "pay.strangerSheet.title": "Pay someone you don’t know?", // en
  "pay.strangerSheet.body": "{name} isn’t in your contacts. Scammers send payment requests that look real: only pay if you know who this is and what it’s for.", // en
  "pay.strangerSheet.tip1": "Your UPI app shows whose account you’re paying. Check the name before you enter your PIN.", // en
  "pay.strangerSheet.tip2": "You never enter your UPI PIN to receive money.", // en
  "pay.strangerSheet.payAnyway": "Pay anyway", // en
  "pay.cancel.title": "Cancel this request?", // en
  "pay.cancel.body": "The card will say it was cancelled, and nobody can pay it from Parley any more.", // en
  "pay.cancel.action": "Cancel request", // en
  "pay.cancel.sendTitle": "Cancel this payment?", // en
  "pay.cancel.sendBody": "The card will say it was cancelled. If you’ve already paid in your UPI app, this doesn’t undo it.", // en
  "pay.cancel.sendAction": "Cancel payment", // en
  "pay.status.due": "Not paid yet", // en
  "pay.status.dueYou": "Not paid yet", // en
  "pay.status.waiting": "Waiting for {name} to pay", // en
  "pay.status.paid": "Paid · waiting for {name} to confirm", // en
  "pay.status.paidYou": "Paid · waiting for you to confirm", // en
  "pay.status.received": "Received · confirmed by {name}", // en
  "pay.status.receivedYou": "Received · you confirmed it", // en
  "pay.status.missing": "{name} says it hasn’t arrived", // en
  "pay.status.missingYou": "You said it hasn’t arrived", // en
  "pay.status.declined": "{name} declined", // en
  "pay.status.declinedYou": "You declined", // en
  "pay.status.askedId": "{name} wants to pay you. Share your UPI ID to get it.", // en
  "pay.status.waitingId": "Waiting for {name}’s UPI ID", // en
  "pay.status.cancelled": "{name} cancelled this request", // en
  "pay.status.cancelledYou": "You cancelled this request", // en
  "pay.status.cancelledSend": "{name} cancelled this payment", // en
  "pay.status.cancelledSendYou": "You cancelled this payment", // en
  "pay.status.cancelledSplit": "Cancelled", // en
  "pay.tally": "{received} of {total} received", // en
  "pay.confirmShort": "Confirm", // en
  "pay.chip.due": "Not paid", // en
  "pay.chip.paid": "Paid", // en
  "pay.chip.received": "Received", // en
  "pay.chip.missing": "Not received", // en
  "pay.chip.declined": "Declined", // en
  "pay.paid.title": "Mark as paid", // en
  "pay.paid.body": "Let {name} know you’ve paid {amount}. They’ll be asked to confirm it arrived.", // en
  "pay.paid.utr": "UPI transaction ID (optional)", // en
  "pay.paid.utrHint": "The 12-digit UTR or transaction ID your UPI app shows after paying.", // en
  "pay.paid.notYet": "Not yet", // en
  "pay.confirm.title": "Payment from {name}", // en
  "pay.confirm.said": "{name} says they’ve paid you {amount}. Did it reach your account?", // en
  "pay.confirm.notSaid": "{name} hasn’t said they’ve paid {amount} yet. Mark it received if it reached you another way.", // en
  "pay.confirm.check": "Check your UPI app or bank first: Parley can’t see payments.", // en
  "pay.utr": "Transaction ID", // en
  "pay.utrShort": "UTR {utr}", // en
  "pay.detail.paid": "Paid · {time}", // en
  "pay.detail.received": "Received · {time}", // en
  "pay.detail.missing": "Not received · {time}", // en
  "pay.payTo": "Pay to", // en
  "pay.noIdYet": "No UPI ID shared yet", // en
  "pay.from": "From", // en
  "pay.who": "Who pays", // en
  "pay.markReceived": "Mark received", // en
  "pay.unpaid": "I haven’t paid yet", // en
  "pay.decline": "Decline request", // en
  "pay.declineSend": "Decline payment", // en
  "pay.sheetTitle": "Payment", // en
  "pay.form.request": "Request money", // en
  "pay.form.send": "Send money", // en
  "pay.form.payWho": "Pay who?", // en
  "pay.form.total": "Total", // en
  "pay.form.amount": "Amount", // en
  "pay.form.limit": "Up to {max} per payment", // en
  "pay.form.each_one": "{each} from 1 person", // en
  "pay.form.each_other": "{each} each from {count} people", // en
  "pay.form.eachWithYou_one": "{each} each, split {count} way with you", // en
  "pay.form.eachWithYou_other": "{each} each, split {count} ways with you", // en
  "pay.form.notePlaceholder": "What’s it for? (optional)", // en
  "pay.form.note": "Note", // en
  "pay.form.splitWith": "Split with", // en
  "pay.form.all": "All", // en
  "pay.form.none": "None", // en
  "pay.form.equally": "Equally", // en
  "pay.form.custom": "Custom amounts", // en
  "pay.form.withMe": "Count my share", // en
  "pay.form.withMeSub": "You paid the bill and keep your own part", // en
  "pay.form.shareOf": "{name}’s share", // en
  "pay.form.paidTo": "Paid to your UPI ID", // en
  "pay.form.change": "Change", // en
  "pay.form.savedForNext": "Saved in Settings → Payments for next time. People see it only on cards you send them.", // en
  "pay.form.idFromCard": "From a payment card {name} sent", // en
  "pay.form.noIdKnown": "{name} hasn’t shared a UPI ID with you yet. Parley will ask for it on the card, and you can pay once they share it.", // en
  "pay.form.footnote": "You pay and get paid in your own UPI app. Parley never sees your bank details or your PIN.", // en
  "pay.form.pickSomeone": "Pick at least one person.", // en
  "pay.form.pickPayee": "Pick who you’re paying.", // en
  "pay.form.enterAmount": "Enter an amount.", // en
  "pay.form.range": "Enter an amount between {min} and {max}.", // en
  "pay.form.shareRange": "Each person’s share must be between {min} and {max}.", // en
  "pay.form.requestAmount": "Request {amount}", // en
  "pay.form.requestAction": "Request money", // en
  "pay.form.payAmount": "Pay {amount}", // en
  "pay.form.payAction": "Pay", // en
  "pay.form.askId": "Ask {name} for their UPI ID", // en
  "pay.noAppToast": "No UPI app on this phone. The card’s Details has its QR code, to scan from another phone.", // en
  "statusAnswer": "{name} · Question", // en
  "statusMention.label": "Status mention", // en
  "statusMention.theirs": "{name} mentioned you in their status", // en
  "statusMention.mine": "You mentioned them in your status", // en
  "statusMention.view": "View", // en
  "statusMention.gone": "This status update has ended.", // en
  "preview.statusMention": "Status mention", // en
  "search.byDate": "Search by date", // en
  "search.byDateTitle": "Go to date", // en
  "search.byDateEmpty": "No messages here yet.", // en
  "search.byDateNote": "Pick a day with messages, back to {from}, to go to its first message.", // en
  "search.filters": "Search filters", // en
  "event.remind.title": "Remind me", // en
  "event.remind.atTime": "At the time", // en
  "event.remind.min15": "15 minutes before", // en
  "event.remind.hour1": "1 hour before", // en
  "event.remind.day1": "1 day before", // en
  "event.remind.none": "Don’t remind me", // en
  "event.remind.on": "Reminder · {when}", // en
  "event.remind.off": "Remind me", // en
  "event.remind.done": "You’ll be reminded {when}", // en
  "event.remind.alertTitle": "Event reminder", // en
  "event.remind.startsNow": "Starting now · {time}", // en
  "event.remind.startsAt": "Starts at {time}", // en
  "event.remind.startsTomorrow": "Starts tomorrow at {time}", // en
  "event.remind.open": "Open event", // en
  "event.remind.form": "Remind people who are going", // en
  "event.remind.formHint": "Everyone who answers Going is reminded then. Each person can change their own.", // en
  "event.calendar.action": "Add to calendar", // en
  "event.calendar.title": "Add to calendar", // en
  "event.calendar.google": "Google Calendar", // en
  "event.calendar.googleHint": "Opens Google Calendar with the event filled in", // en
  "event.calendar.file": "Calendar file (.ics)", // en
  "event.calendar.fileHint": "For Apple Calendar, Outlook and most calendar apps", // en
  "event.calendar.note": "The event’s name, time and place leave Parley for the calendar you pick.", // en
  "event.calendar.saved": "Calendar file saved", // en
  "event.calendar.from": "From a Parley chat", // en
  "event.past.card": "This event has passed", // en
  "location.openGoogle": "Open in Google Maps", // en
  "location.modes": "What to share", // en
  "location.mode.current": "Current", // en
  "location.mode.live": "Live", // en
  "location.mode.search": "Search", // en
  "location.mode.pin": "Pin a spot", // en
  "location.searchPlaceholder": "Search for a place", // en
  "location.searchTitle": "Search for a place", // en
  "location.searchHint": "Type a place or an address. Results appear as you type.", // en
  "location.searchEmpty": "Nothing matches “{query}”.", // en
  "location.searchFailed": "Place search isn’t available right now. Try again in a moment.", // en
  "location.sendPlace": "Send this place", // en
  "location.pinHint": "Drag the map until the pin is on the spot you want to send.", // en
  "location.sendSpot": "Send this spot", // en
  "location.pinned": "Pinned spot", // en
  "wallpaper.tabs": "Theme sections", // en
  "wallpaper.tabBackground": "Background", // en
  "wallpaper.tabChat": "Chat", // en
  "wallpaper.bubble.classic": "Classic", // en
  "wallpaper.bubble.soft": "Soft", // en
  "wallpaper.bubble.outline": "Outline", // en
  "wallpaper.bubble.glass": "Glass", // en
  "wallpaper.bubble.sharp": "Sharp", // en
  "wallpaper.bubble.pill": "Pill", // en
  "wallpaper.bubble.plain": "Plain", // en
  "wallpaper.bubble.original": "Original", // en
  "wallpaper.bubble.candy": "Candy", // en
  "wallpaper.bubble.forest": "Forest", // en
  "wallpaper.bubbleApplied": "{name} bubbles applied", // en
  "wallpaper.bubbleGroup": "Bubble styles", // en
  "wallpaper.bubbleColours": "Colours", // en
  "wallpaper.customColour": "Custom colour", // en
  "wallpaper.hue": "Hue", // en
  "wallpaper.shade": "Saturation and brightness", // en
  "wallpaper.bubbleHint": "Your messages and the ones you receive take this style.", // en
  "wallpaper.bubbleDefault": "Default ({name})", // en
  "wallpaper.uploadTile": "Upload", // en
  "wallpaper.cat.basic": "Basic", // en
  "wallpaper.poppy": "Poppy", // en
  "wallpaper.reeds": "Reeds", // en
  "wallpaper.wheat": "Wheat", // en
  "wallpaper.dots": "Dots", // en
  "wallpaper.grid": "Grid", // en
  "wallpaper.waves": "Waves", // en
  "wallpaper.rings": "Rings", // en
  "wallpaper.circles": "Circles", // en
  "wallpaper.triangles": "Triangles", // en
  "wallpaper.diamonds": "Diamonds", // en
  "wallpaper.cream": "Cream", // en
  "wallpaper.stone": "Stone", // en
  "wallpaper.coral": "Coral", // en
  "wallpaper.teal": "Teal", // en
  "wallpaper.rose": "Rose", // en
  "wallpaper.fog": "Fog", // en
  "wallpaper.sand": "Sand", // en
  "wallpaper.pearl": "Pearl", // en
  "wallpaper.cat.shapes": "Shapes", // en
  "wallpaper.fern": "Fern", // en
  "wallpaper.olive": "Olive", // en
  "wallpaper.arches": "Arches", // en
  "wallpaper.bands": "Bands", // en
  "wallpaper.blocks": "Blocks", // en
  "wallpaper.orbit": "Orbit", // en
  "wallpaper.cat.art": "Artwork", // en
  "wallpaper.leaves": "Leaves", // en
  "wallpaper.sleepyOtter": "Sleepy otter", // en
  "wallpaper.paperBoats": "Paper boats", // en
  "wallpaper.mossHillside": "Moss hillside", // en
  "wallpaper.tangerineDunes": "Tangerine dunes", // en
  "wallpaper.blueTiles": "Blue tiles", // en
  "wallpaper.cherryBlossom": "Cherry blossom", // en
  "wallpaper.nightHarbour": "Night harbour", // en
  "wallpaper.lavenderClouds": "Lavender clouds", // en
  "wallpaper.mistyPines": "Misty pines", // en
  "wallpaper.openOcean": "Open ocean", // en
  "wallpaper.creamMarble": "Cream marble", // en
  "wallpaper.linenPaper": "Linen paper", // en
  "wallpaper.rainyNight": "Rainy night", // en
  "wallpaper.desertDunes": "Desert dunes", // en
  "wallpaper.inkMountains": "Ink mountains", // en
  "wallpaper.plumSilk": "Plum silk", // en
  "wallpaper.watercolourWash": "Watercolour wash", // en
  "wallpaper.milkyWayLake": "Milky Way lake", // en
  "wallpaper.northernLights": "Northern lights", // en
  "wallpaper.autumnBirches": "Autumn birches", // en
  "wallpaper.pastelTerrazzo": "Pastel terrazzo", // en
  "wallpaper.monsteraShadow": "Monstera shadow", // en
  "wallpaper.monstera": "Monstera", // en
  "wallpaper.garden": "Garden", // en
  "wallpaper.scribbles": "Sketch", // en
  "wallpaper.bars": "Bars", // en
  "wallpaper.moon": "Moon", // en
  "wallpaper.bubble.sticker": "Sticker", // en
  "wallpaper.bubble.pop": "Pop", // en
  "wallpaper.bubble.neon": "Neon", // en
  "wallpaper.bubble.auto": "Match theme", // en
  "wallpaper.cat.basics": "Basics", // en
  "wallpaper.cat.colours": "Colours", // en
  "wallpaper.cat.custom": "Custom colour", // en
  "wallpaper.cat.live": "Live", // en
  "wallpaper.cat.photos": "Your photos", // en
  "wallpaper.custom": "Custom colour", // en
  "wallpaper.custom.brightness": "Brightness", // en
  "wallpaper.custom.swatch": "Colour {n}", // en
  "wallpaper.live": "Live", // en
  "wallpaper.aurora": "Aurora", // en
  "wallpaper.tide": "Tide", // en
  "wallpaper.glow": "Glow", // en
  "wallpaper.select": "Select", // en
  "wallpaper.cancel": "Cancel", // en
  "wallpaper.selected": "{n} selected", // en
  "wallpaper.deleteSelected": "Delete ({n})", // en
  "wallpaper.photosDeleted": "Photos deleted", // en
  "wallpaper.photoN": "Photo {n}", // en
  "wallpaper.summary": "{wall} · {bubble}", // en
  "pdf.pageOf": "Page {n} of {count}", // en
  "pdf.cantOpen": "This PDF can't be opened here.", // en
  "pdf.share": "Share", // en
  "pdf.zoomIn": "Zoom in", // en
  "pdf.zoomOut": "Zoom out", // en
  "pdf.label": "{name}, PDF", // en
  "doc.viewerLabel": "{name}", // en
  "doc.noPreview": "Parley can't show this kind of file. Open it in another app, or save it.", // en
  "doc.openElsewhere": "Open in another app", // en
  "doc.cantRead": "This file can't be shown here.", // en
  "doc.cutShort": "Showing the start of a long file. Save it to see all of it.", // en
};
