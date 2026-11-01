import type { Translation } from "../../types";
import type { en } from "../../ns/thread";

export const zhTW: Translation<typeof en> = {
  "scam.title": "請小心此聊天",
  "scam.body": "{name} 不在你的聯絡人中，而且他們的部分訊息看起來像詐騙。請勿分享代碼或 PIN 碼，也不要匯款。",
  "scam.block": "封鎖",
  "scam.report": "檢舉",
  "scam.trust": "信任此聊天",
  gone: "此聊天已不存在",
  "goneText": "可能已被刪除，或連結有誤。你的其他聊天仍在清單中。",
  label: "與 {name} 的聊天",
  blocked: "已封鎖",
  tapForInfo: "點選查看資訊",
  channelSubtitle_one: "{count} 位成員 · 公告",
  channelSubtitle_other: "{count} 位成員 · 公告",
  noLongerIn: "你已不在此群組中",
  justYou: "只有你",
  typingNames_one: "{names} 正在輸入…",
  typingNames_other: "{names} 正在輸入…",
  typingNamed: "{name} 正在輸入…",
  typingSomeone: "有人正在輸入…",
  recordingNames_one: "{names} 正在錄製語音",
  recordingNames_other: "{names} 正在錄製語音",
  moreOptions: "更多選項",
  youBlocked: "你已封鎖 {name}。",
  unblock: "解除封鎖",
  adminsOnlyChannel: "只有管理員可以在此頻道發文。",
  adminsOnlySend: "只有管理員可以傳送訊息",
  clearBody: "訊息將從你的此聊天副本中移除。聊天仍會保留在你的清單中。",
  edited: "已編輯",
  forwarded: "已轉寄",
  someone: "某人",
  statusQuote: "{name} · 動態",
  unreadDivider_one: "{count} 則未讀訊息",
  unreadDivider_other: "{count} 則未讀訊息",
  deleteMany_one: "要刪除 {count} 則訊息嗎？",
  deleteMany_other: "要刪除 {count} 則訊息嗎？",
  "call.video": "視訊通話",
  "call.voice": "語音通話",
  "search.inChat": "搜尋聊天內容",
  "search.placeholder": "搜尋此聊天",
  "search.found_one": "找到 {count} 則",
  "search.found_other": "找到 {count} 則",
  "search.close": "關閉搜尋",
  "search.none": "沒有符合的訊息。",
  "select.cancel": "取消選取",
  "pinned.go": "前往釘選的訊息",
  "pinned.one": "釘選訊息",
  "pinned.many_one": "釘選 · {count} 則訊息",
  "pinned.many_other": "釘選 · {count} 則訊息",
  "pinSheet.title": "釘選訊息",
  "pinSheet.day": "24 小時",
  "pinSheet.week": "7 天",
  "pinSheet.month": "30 天",
  "pinSheet.note": "訊息會在你選擇的時間內保持在聊天頂端。",
  "pinSheet.full": "此聊天已有 {count} 則釘選訊息。請先取消釘選一則。",
  "scheduled.edit": "編輯排程通話",
  "scheduled.today": "今天 {time} 通話",
  "scheduled.tomorrow": "明天 {time} 通話",
  "scheduled.on": "{day} {time} 通話",
  "scheduled.video": "視訊",
  "scheduled.voice": "語音",
  "intro.channel": "只有管理員可以在此頻道發文。",
  "intro.self": "只有你可以閱讀你在此寫的內容。",
  "intro.disappearing": "{length}後消失",
  "export.deleted": "（已刪除）",
  "forward.title": "轉寄給",
  "text.more": "Show more", // en
  "text.less": "Show less", // en
  "forward.done_one": "已轉寄",
  "forward.done_other": "已轉寄 {count} 則訊息",
  "forward.partial_one": "已轉寄 {count} 則。「僅限查看一次」的訊息和即時位置無法轉寄。",
  "forward.partial_other": "已轉寄 {count} 則。「僅限查看一次」的訊息和即時位置無法轉寄。",
  "forward.none": "「僅限查看一次」的訊息和即時位置無法轉寄。",
  "react.bar": "對訊息做出回應",
  "react.with": "以 {emoji} 回應",
  "react.open": "回應",
  "msg.reply": "回覆",
  "msg.forward": "轉寄",
  "msg.saveToFiles": "儲存到我的檔案",
  "msg.star": "加上星號",
  "msg.unstar": "取消星號",
  "msg.pin": "釘選",
  "msg.unpin": "取消釘選",
  "msg.select": "選取",
  "msg.edit": "編輯",
  "msg.info": "訊息資訊",
  "msg.deleteForMe": "為我刪除",
  "msg.deleteForEveryone": "為所有人刪除",
  "msg.options": "訊息選項",
  "preview.deleted": "此訊息已被刪除",
  "preview.photo": "照片",
  "preview.photos_one": "{count} 張照片",
  "preview.photos_other": "{count} 張照片",
  "preview.video": "影片",
  "preview.document": "文件",
  "preview.voice": "語音訊息",
  "preview.voiceLength": "語音訊息 · {seconds} 秒",
  "preview.contact": "聯絡人",
  "preview.contactNamed": "聯絡人 · {name}",
  "preview.poll": "投票",
  "preview.event": "活動",
  "preview.eventNamed": "活動 · {title}",
  "preview.pollNamed": "投票 · {question}",
  "preview.location": "位置",
  "preview.live": "即時位置",
  "preview.liveEnded": "即時位置已結束",
  "preview.sticker": "貼圖",
  "preview.message": "訊息",
  "waiting": "正在等待此訊息。可能需要一些時間。",
  "askAgain": "再次索取",
  "askedAgain": "已再次索取。對方的裝置上線後即會送達。",
  "askAgainFailed": "無法從此處再次索取此訊息。",
  "event.new": "新增活動",
  "event.send": "傳送活動",
  "event.title": "活動名稱",
  "event.place": "地點（選填）",
  "event.going": "參加",
  "event.maybe": "可能參加",
  "event.cantGo": "無法參加",
  "event.goingNames": "參加：{names}",
  "doc.pages_one": "{count} 頁",
  "doc.pages_other": "{count} 頁",
  "doc.download": "下載",
  "contact.unavailable": "聯絡人無法使用",
  "contact.message": "傳訊",
  "poll.single": "選擇一項",
  "poll.multi": "選擇一項或多項",
  "poll.votes_one": "{count} 票",
  "poll.votes_other": "{count} 票",
  "poll.new": "新增投票",
  "poll.send": "傳送投票",
  "schedule.menu": "排程訊息",
  "schedule.title": "排程訊息",
  "schedule.quickHour": "一小時後",
  "schedule.quickEvening": "今晚",
  "schedule.quickMorning": "明天早上",
  "schedule.date": "日期",
  "schedule.time": "時間",
  "schedule.note": "即使你已關閉應用程式，Parley 仍會在你選擇的時間傳送。",
  "schedule.typeFirst": "請先輸入訊息，再進行排程。",
  "schedule.booked": "將於 {when} 傳送。",
  "schedule.barTitle": "已排程",
  "schedule.sendsAt": "傳送時間：{when}",
  "schedule.hidden": "已排程的訊息",
  "schedule.sendNow": "立即傳送",
  "schedule.cancel": "取消",
  "poll.question": "提出問題",
  "poll.option": "選項 {n}",
  "poll.removeOption": "移除選項",
  "poll.addOption": "新增選項",
  "poll.multiple": "允許多個答案",
  "voice.play": "播放語音訊息",
  "voice.pause": "暫停語音訊息",
  "voice.yours": "你的語音訊息",
  "voice.transcript": "逐字稿",
  "voice.theirs": "一則語音訊息",
  "voice.record": "錄製語音訊息",
  "voice.recording": "錄音中…",
  "voice.cancel": "取消錄音",
  "voice.send": "傳送語音訊息",
  "send.notSent": "未傳送",
  "send.retry": "重試",
  "send.cancel": "取消上傳",
  "send.progress": "傳送中，{percent}",
  "voice.holdHint": "按住錄音，放開即傳送",
  "voice.slideCancel": "滑動即可取消",
  "voice.lockHint": "向上滑動即可鎖定",
  "voice.stop": "停止並聆聽",
  "voice.delete": "刪除錄音",
  "voice.playRecording": "播放錄音",
  "voice.pauseRecording": "暫停錄音",
  "voice.locked": "錄音中。完成後請傳送。",
  "voice.cancelled": "已刪除錄音",
  "voice.level": "音量",
  "mention.message": "傳訊給 {name}",
  "mention.everyone": "此群組中的所有人",
  "mention.list": "提及某人",
  "composer.placeholder": "訊息",
  "composer.editPlaceholder": "編輯訊息",
  "composer.editing": "正在編輯訊息",
  "composer.emoji": "表情符號與貼圖",
  "composer.attach": "附加",
  "composer.closeAttach": "關閉附件",
  "composer.send": "傳送",
  "composer.saveEdit": "儲存編輯",
  "composer.exited": "你已無法傳送訊息到此群組。",
  "location.current": "我目前的位置",
  "location.openMaps": "在地圖中開啟",
  "location.liveUntil": "即時分享至 {time}",
  "location.updated": "已更新於 {time}",
  "location.lastUpdated": "最後更新於 {time}",
  "location.stop": "停止分享",
  "location.share": "分享位置",
  "location.blockedTitle": "位置存取已被封鎖",
  "location.unavailableTitle": "無法取得你的位置",
  "location.blockedBody": "此瀏覽器未允許 Parley 查看你的位置。請在瀏覽器設定中允許此網站存取位置，然後再試一次。",
  "location.unavailableBody": "此裝置無法判斷你的位置。請確認已開啟定位，然後再試一次。",
  "location.finding": "正在確認你的位置…",
  "location.sendCurrent": "傳送你目前的位置",
  "location.accuracy": "精確度 {distance}",
  "location.waiting": "正在等待你的位置",
  "location.shareLive": "分享即時位置",
  "location.liveHint": "Parley 在此裝置上開啟時，此處約每 15 秒更新一次。",
  "location.liveFor": "即時分享時長",
  "emoji.smileys": "表情",
  "emoji.gestures": "手勢",
  "emoji.hearts": "愛心",
  "emoji.food": "食物",
  "emoji.nature": "自然",
  "emoji.travel": "旅遊",
  "emoji.gifs": "GIF",
  "emoji.stickers": "貼圖",
  "emoji.insert": "插入 {emoji}",
  "emoji.tab": "表情符號",
  "emoji.search": "搜尋表情符號",
  "emoji.recent": "最近使用",
  "emoji.activities": "活動",
  "emoji.objects": "物件",
  "emoji.noResults": "沒有符合「{query}」的表情符號",
  "emoji.searchNote": "依英文名稱搜尋",
  "emoji.skinTone": "膚色",
  "emoji.tone0": "預設",
  "emoji.tone1": "淺",
  "emoji.tone2": "中淺",
  "emoji.tone3": "中",
  "emoji.tone4": "中深",
  "emoji.tone5": "深",
  "composer.keyboard": "顯示鍵盤",
  "gif.search": "搜尋 GIF",
  "gif.none": "找不到 GIF。",
  "gif.send": "傳送此 GIF",
  "gif.powered": "由 GIPHY 提供",
  "contactSheet.title": "分享聯絡人",
  "contactSheet.search": "依名稱、使用者名稱或號碼搜尋",
  "contactSheet.contacts": "聯絡人",
  "contactSheet.noMatch": "目前沒有符合的人。",
  "contactSheet.empty": "當你與某人聊天或通話後，你的聯絡人就會顯示在這裡。",
  "wallpaper.title": "聊天主題",
  "wallpaper.applied": "已套用 {name}",
  "wallpaper.chatOnly": "聊天主題僅套用於此聊天。",
  "wallpaper.defaultHint": "用於沒有自訂主題的聊天。",
  "wallpaper.default": "預設",
  "wallpaper.paper": "紙張",
  "wallpaper.dusk": "黃昏",
  "wallpaper.ocean": "海洋",
  "wallpaper.ember": "餘燼",
  "wallpaper.moss": "苔蘚",
  "background.label": "背景 {name}",
  "disappearing.title": "限時訊息",
  "disappearing.off": "關閉",
  "disappearing.offHint": "訊息會保留，直到你刪除為止",
  "disappearing.dayHint": "訊息將在一天後消失",
  "disappearing.weekHint": "訊息將在一週後消失",
  "disappearing.monthsHint": "訊息將在三個月後消失",
  "disappearing.note": "新訊息將依此設定運作。現有訊息不受影響。",
  "disappearing.offToast": "已關閉限時訊息",
  "disappearing.onToast": "訊息將在 {length} 後消失",
  "info.sent": "已傳送",
  "info.sending": "傳送中",
  "info.delivered": "已送達",
  "info.notDelivered": "尚未送達",
  "info.read": "已讀",
  "info.notRead": "尚未讀取",
  "info.sentToGroup_one": "已傳送給此群組中的其他 {count} 人。",
  "info.sentToGroup_other": "已傳送給此群組中的其他 {count} 人。",
  "info.sentToChannel_one": "已傳送給此頻道中的其他 {count} 人。",
  "info.sentToChannel_other": "已傳送給此頻道中的其他 {count} 人。",
  "preview.deletedYou": "你已刪除此訊息",
  deleteOne: "要刪除訊息嗎？",
  scrollDown: "前往最新訊息",
  "messages": "訊息",
  newBelow_one: "{count} 則新訊息",
  newBelow_other: "{count} 則新訊息",
  "react.more": "更多回應",
  "react.title": "回應",
  "react.all": "全部 {count}",
  "react.tapToRemove": "點選即可移除",
  "react.summary_one": "{count} 個回應。顯示回應者",
  "react.summary_other": "{count} 個回應。顯示回應者",
  "voice.speed": "播放速度 {speed}",
  "voice.position": "語音訊息播放位置",
  "doc.open": "開啟 {name}",
  "poll.viewVotes": "查看投票",
  "poll.noVotes": "尚無投票",
  "reply.label": "回覆 {name}：{text}",
  "reply.labelYou": "回覆你的訊息：{text}",
  "contact.saveName": "將 {name} 儲存到你的聯絡人",
  "pinned.of": "第 {index} 則（共 {total} 則）釘選訊息",
  "pinned.all": "釘選訊息",
  "pinned.until": "釘選至 {when}",
  "tray.remove": "移除此照片",
  "tray.photo": "第 {index} 張（共 {total} 張）照片",
  "tray.previous": "上一張照片",
  "tray.next": "下一張照片",
  "tray.show": "顯示第 {index} 張（共 {total} 張）照片",
  "tray.add": "新增照片",
  "tray.caption": "新增說明文字",
  "contactSheet.unpick": "移除 {name}",
  "contactSheet.send_one": "傳送聯絡人",
  "contactSheet.send_other": "傳送 {count} 位聯絡人",
  "contactSheet.pick": "選擇要分享的對象",
  "schedule.actionAt": "排程於 {when}",
  "schedule.prevMonth": "上個月",
  "schedule.nextMonth": "下個月",
  "schedule.hour": "時",
  "schedule.minute": "分",
  "schedule.period": "上午或下午",
  "info.noTime": "未記錄時間",
  "msg.privately": "私下傳訊息",
  "recordingVideoNames_one": "{names} 正在錄製影片",
  "recordingVideoNames_other": "{names} 正在錄製影片",
  "preview.videoNote": "影片訊息",
  "videoNote.record": "錄製影片訊息",
  "videoNote.holdHint": "按住錄製影片，放開即傳送",
  "videoNote.switchToVideo": "切換為影片訊息",
  "videoNote.switchToVoice": "切換為語音訊息",
  "videoNote.send": "傳送影片訊息",
  "videoNote.flip": "切換相機",
  "videoNote.camera": "相機預覽",
  "videoNote.time": "錄製時間",
  "videoNote.locked": "正在錄製影片訊息。完成後請傳送。",
  "videoNote.hold": "正在錄製影片訊息。放開即傳送。",
  "videoNote.limitSent": "影片訊息最長 1 分鐘，因此已傳送你的影片訊息。",
  "videoNote.play": "播放影片訊息",
  "videoNote.pause": "暫停影片訊息",
  "videoNote.length": "影片訊息 · {length}",
  "videoNote.load": "載入影片訊息",
  "videoNote.muted": "正以靜音播放",
  "videoNote.yours": "你的影片訊息",
  "videoNote.theirs": "一則影片訊息",
  "intro.encrypted": "訊息和通話採用端對端加密。只有此聊天中的成員可以閱讀、收聽或分享這些內容。",
  "intro.learnMore": "瞭解詳情",
  "intro.encryptedGroup": "訊息和通話採用端對端加密。只有此群組中的成員可以閱讀、收聽或分享這些內容。",
  "intro.sealed": "Messages and calls are end-to-end encrypted.", // en
  "intro.sealedGroup": "Messages and calls in this group are end-to-end encrypted.", // en
  "event.past": "請選擇尚未過去的時間。",
  "wallpaper.doodles": "塗鴉",
  "wallpaper.sage": "鼠尾草",
  "wallpaper.mint": "薄荷",
  "wallpaper.sky": "天空",
  "wallpaper.iris": "鳶尾",
  "wallpaper.lavender": "薰衣草",
  "wallpaper.blush": "腮紅",
  "wallpaper.peach": "蜜桃",
  "wallpaper.butter": "奶油黃",
  "sticker.search": "搜尋貼圖",
  "sticker.searchNote": "依貼圖名稱搜尋",
  "sticker.noResults": "沒有符合「{query}」的貼圖",
  "sticker.sections": "貼圖組",
  "sticker.recent": "最近使用",
  "sticker.favourites": "我的最愛",
  "sticker.yours": "你的貼圖",
  "sticker.create": "建立",
  "sticker.createLabel": "用照片製作貼圖",
  "sticker.sendNamed": "傳送貼圖：{name}",
  "sticker.addFavourite": "加入我的最愛",
  "sticker.removeFavourite": "從我的最愛移除",
  "sticker.favourited": "已將貼圖加入我的最愛",
  "sticker.unfavourited": "已將貼圖從我的最愛移除",
  "sticker.favouriteFailed": "無法在此裝置上儲存該貼圖。",
  "sticker.delete": "刪除貼圖",
  "sticker.deleted": "已刪除貼圖",
  "sticker.credit": "動態貼圖來自 Google 的 Noto Emoji，採用 CC BY 4.0 授權",
  "stickerMaker.title": "新增貼圖",
  "stickerMaker.preview": "貼圖完成後的樣子",
  "stickerMaker.hint": "拖曳照片即可調整位置。用兩指撥動或使用滑桿即可縮放。",
  "stickerMaker.zoom": "縮放",
  "stickerMaker.zoomIn": "放大",
  "stickerMaker.zoomOut": "縮小",
  "stickerMaker.shape": "貼圖形狀",
  "stickerMaker.rounded": "圓角",
  "stickerMaker.cutOut": "人物去背",
  "stickerMaker.cutting": "正在尋找人物…",
  "stickerMaker.noPerson": "這張照片中沒有可去背的人物，因此維持圓角。",
  "stickerMaker.cutFailed": "此裝置不支援去背，因此維持圓角。",
  "stickerMaker.outline": "白色外框",
  "stickerMaker.send": "傳送貼圖",
  "sticker.sendPicture": "傳送此貼圖",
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
  "pinSheet.always": "Until I unpin it", // en
  "pinned.noEnd": "Until someone unpins it", // en
  "poll.ends": "Voting closes", // en
  "poll.end.never": "Never", // en
  "poll.end.hour": "In 1 hour", // en
  "poll.end.day": "In 24 hours", // en
  "poll.end.threeDays": "In 3 days", // en
  "poll.end.week": "In 7 days", // en
  "poll.endsAt": "{choice} · Closes {when}", // en
  "poll.closed": "Voting closed", // en
  "keyChanged": "{name}’s safety number changed. Tap to check it.", // en
};
