import type { Translation } from "../../types";
import type { en } from "../../ns/chats";

export const zhTW: Translation<typeof en> = {
  "new.chooseContacts": "選擇聯絡人",
  "new.checkContacts_one": "檢查 {count} 個聯絡人",
  "new.checkContacts_other": "檢查 {count} 個聯絡人",
  "new.noNumbers": "你的聯絡人中沒有任何人有號碼。",
  "new.contactsDenied": "Parley 需要存取你的聯絡人。請在手機設定中允許存取。",
  "imported": "已匯入的聊天",
  "new.fromContacts": "來自你手機的聯絡人",
  "new.fromContactsHint": "檢查聯絡人中的電話號碼",
  "new.importing": "檢查中…",
  "new.importNote": "Parley 只會檢查這些號碼一次，不會保存任何號碼。",
  "new.importNone": "這些號碼都不在 Parley 上。",
  title: "聊天",
  backToChats: "返回聊天",
  archived: "已封存",
  locked: "已鎖定的聊天",
  starred: "已加星號的訊息",
  newChat: "新增聊天",
  messageYourself: "傳訊息給自己",
  messageYourselfHint: "給自己的筆記和提醒",
  hideList: "隱藏聊天",
  showList: "顯示聊天",
  lockAgain: "重新鎖定聊天",
  lockedHidden: "已鎖定的聊天已重新隱藏",
  lockedNote: "在你以 PIN 碼開啟前，這些聊天會從「聊天」和搜尋中隱藏。來自這些聊天的通知不會顯示名稱或內容。",
  lockedNew: "已鎖定的聊天，有新訊息",
  typing: "輸入中",
  typingNames_one: "{names} 正在輸入",
  typingNames_other: "{names} 正在輸入",
  recording: "錄製語音中",
  recordingNames_one: "{names} 正在錄製語音",
  recordingNames_other: "{names} 正在錄製語音",
  mentionYou: "@你",
  mentioned: "提到了你",
  unread_one: "{count} 則未讀",
  unread_other: "{count} 則未讀",
  unreadMuted_one: "{count} 則未讀，已靜音",
  unreadMuted_other: "{count} 則未讀，已靜音",
  selected_one: "已選取 {count} 個",
  selected_other: "已選取 {count} 個",
  "filter.label": "篩選聊天",
  "filter.all": "全部",
  "filter.unread": "未讀",
  "filter.groups": "群組",
  "filter.personal": "個人",
  "folders.new": "新增資料夾",
  "folders.edit": "編輯資料夾",
  "folders.name": "資料夾名稱",
  "folders.chats": "此資料夾中的聊天",
  "folders.hint": "選擇要在「聊天」列表中顯示於此資料夾下的聊天。",
  "folders.delete": "刪除資料夾",
  "folders.deleteTitle": "要刪除此資料夾嗎？",
  "folders.deleteBody": "資料夾中的聊天會保留在你的「聊天」列表中，只會移除資料夾本身。",
  "folders.deleteAction": "刪除",
  "folders.noChats": "請先開始一個聊天，然後再將它加入資料夾。",
  "folders.limit": "你已達到資料夾數量上限。請先刪除一個資料夾，才能建立新的資料夾。",
  "search.placeholder": "搜尋或開始新聊天",
  "search.locked": "搜尋已鎖定的聊天",
  "search.label": "搜尋聊天",
  "search.clear": "清除搜尋",
  "menu.newGroup": "新增群組",
  "menu.newBroadcast": "新增廣播清單",
  "menu.refresh": "重新整理",
  "menu.markAllRead": "全部標示為已讀",
  "menu.settings": "聊天設定",
  "menu.keyboard": "鍵盤快速鍵",
  "shortcut.add": "新增快速鍵",
  "shortcut.remove": "移除快速鍵",
  "shortcut.added": "已新增快速鍵",
  "shortcut.removed": "已移除快速鍵",
  "shortcut.list": "快速鍵",
  "shortcut.open": "開啟 {name}",
  "row.pin": "釘選聊天",
  "row.unpin": "取消釘選聊天",
  "row.markRead": "標示為已讀",
  "row.markUnread": "標示為未讀",
  "row.archive": "封存聊天",
  "row.unarchive": "取消封存聊天",
  "row.delete": "刪除聊天",
  "row.options": "{name} 的選項",
  "swipe.pin": "釘選",
  "swipe.unpin": "取消釘選",
  "swipe.archive": "封存",
  "swipe.restore": "還原",
  "empty.title": "還沒有聊天",
  "empty.text": "在 Parley 上用名稱、使用者名稱或電話號碼找到某人，即可開始聊天。",
  "empty.action": "找人",
  "empty.noMatch": "沒有符合「{query}」的聊天。",
  "empty.archived": "沒有已封存的聊天。",
  "empty.locked": "沒有已鎖定的聊天。",
  "empty.filter": "這個篩選條件下沒有聊天。",
  "desktop.title": "Parley 桌面版",
  "desktop.hint": "選擇一個聊天開始。按 {keys} 即可搜尋所有聊天和訊息。",
  "desktop.signedIn": "已登入為 {name}",
  "keys.ctrl": "Ctrl",
  "keys.alt": "Alt",
  "keys.shift": "Shift",
  "keys.enter": "Enter",
  "keys.esc": "Esc",
  "keys.space": "空白鍵",
  "new.search": "名稱、使用者名稱或電話號碼",
  "new.broadcastHint": "一則訊息，分別傳送給每個人",
  "new.contacts": "你的聯絡人",
  "new.opening": "開啟中…",
  "new.onParley": "在 Parley 上",
  "new.noMatch": "Parley 上沒有符合的人。請檢查拼字，或請對方提供使用者名稱。",
  "new.emptyText": "用名稱、使用者名稱或電話號碼搜尋。對方需要有 Parley 帳號才能聊天。",
  "group.search": "搜尋人",
  "group.selected": "已選取",
  "group.hint": "搜尋 Parley 上的人並加入。你只能加入有帳號的人。",
  "group.choose": "請至少選擇一位成員",
  "group.name": "群組名稱",
  "group.description": "說明（選填）",
  "group.inCommunity": "這個群組會屬於 {name}。",
  "group.members_one": "成員 · {count}",
  "group.members_other": "成員 · {count}",
  "group.creating": "建立中…",
  "group.create": "建立群組",
  "group.created": "已建立群組「{name}」",
  "starredEmpty.title": "沒有已加星號的訊息",
  "starredEmpty.text": "按住一則訊息，然後選擇「加上星號」。它會顯示在這裡。",
  starredUnstar: "取消星號",
  "nav.label": "主要",
  "nav.chats": "聊天",
  "nav.people": "找人",
  "nav.updates": "動態",
  "nav.groups": "群組",
  "nav.calls": "通話",
  "nav.settings": "設定",
  "nav.updatesNew": "{label}，有新動態",
  "nav.badgeMax": "{count}+",
  "nav.profile": "你的個人資料",
  "nav.search": "搜尋（Ctrl K）",
  "nav.themeLight": "主題：淺色",
  "nav.themeDark": "主題：深色",
  "nav.newChat": "開始新聊天",
  "connection.connecting": "連線中…",
  "connection.waiting": "等待網路連線",
  "connection.back": "已連線",
  "nav.unread_one": "{label}，{count} 則未讀訊息",
  "nav.unread_other": "{label}，{count} 則未讀訊息",
  "palette.placeholder": "搜尋聊天和訊息",
  "palette.noMessages": "還沒有訊息",
  "palette.fromYou": "你：{text}",
  "palette.contact": "聯絡人",
  "palette.group": "群組",
  "palette.messageIn": "{chat} · {sender}",
  "palette.noMatch": "沒有符合「{query}」的內容。",
  "palette.move": "移動",
  "palette.open": "開啟",
  "palette.toggle": "切換",
  "alert.locked": "已鎖定的聊天有新訊息",
  "alert.newMessage": "新訊息",
  "alert.mentioned": "{name} 在 {chat} 中提到了你",
  "alert.fromSender": "{name}：{text}",
  "refreshed": "已是最新",
  "search.archived": "搜尋已封存的聊天",
  "search.messages": "訊息",
  "swipe.mute": "靜音",
  "swipe.unmute": "取消靜音",
  "swipe.read": "已讀",
  "swipe.unread": "未讀",
  archivedKeep: "有新訊息時，這些聊天仍會保持封存。",
  archivedReturn: "有新訊息時，聊天會回到「聊天」列表。",
  "palette.recent": "最近的聊天",
  resizeList: "調整聊天列表大小",
  "empty.showAll": "顯示所有聊天",
  "feedback.title": "回報錯誤",
  "feedback.intro": "告訴我們哪裡出了問題",
  "feedback.category": "這是關於什麼的問題？",
  "feedback.optional": "選填",
  "feedback.label": "發生了什麼事？",
  "feedback.placeholder": "例如：我封存聊天後，列表就無法捲動了。",
  "feedback.tooShort": "請簡單說明發生了什麼事。",
  "feedback.limit": "你在過去一小時內已傳送多則回報。請稍後再試。",
  "feedback.note": "會隨報告一併送出你所在的畫面和瀏覽器資訊，絕不包含你的訊息。",
  "feedback.send": "傳送回報",
  "feedback.sending": "傳送中…",
  "feedback.thanksTitle": "感謝你的回報",
  "feedback.thanksText": "你的回報已交給 Parley 團隊。我們每一則都會閱讀。",
  "feedback.cat.messages": "訊息",
  "feedback.cat.chats": "聊天列表",
  "feedback.cat.calls": "通話",
  "feedback.cat.groups": "群組",
  "feedback.cat.looks": "外觀有誤",
  "feedback.cat.slow": "速度慢或卡住",
  "feedback.cat.other": "其他問題",
  "nav.feedback": "意見回饋",
  "nav.themeCurrent": "目前",
  "menu.archive": "已封存的聊天",
  "menu.allReadDone": "所有聊天都已標示為已讀",
  "menu.allReadAlready": "你的訊息都已看完",
  "nav.theme": "主題",
  "nav.themeLightShort": "淺色",
  "nav.themeDarkShort": "深色",
  "recordingVideo": "錄製影片中",
  "recordingVideoNames_one": "{names} 正在錄製影片",
  "recordingVideoNames_other": "{names} 正在錄製影片",
  "new.scanQr": "掃描 QR code",
  "new.scanQrHint": "掃描對方的 QR code 即可傳訊息給對方",
  "contactLink.message": "傳訊息",
  "contactLink.opening": "開啟中…",
  "contactLink.notNow": "稍後再說",
  "contactLink.self": "這是你自己的 QR code。其他人掃描後即可傳訊息給你。",
  "contactLink.signedOut": "登入 Parley 即可傳訊息給 {name}。",
  "contactLink.invalidTitle": "這個 QR code 已失效",
  "contactLink.invalidText": "這個 QR code 可能已重設。請向對方索取目前的 QR code 或連結。",
  "contactLink.openParley": "開啟 Parley",
  "requests.title": "Message requests", // en
  "requests.row_one": "Message requests, {count} waiting", // en
  "requests.row_other": "Message requests, {count} waiting", // en
  "requests.note": "Messages from people who aren’t in your contacts. They make no sound, and the sender won’t know you’ve read them until you accept.", // en
  "requests.search": "Search requests", // en
  "requests.empty": "No message requests", // en
  "requests.accept": "Accept", // en
  "requests.delete": "Delete", // en
  "requests.block": "Block", // en
  "requests.report": "Report", // en
  "requests.accepted": "{name} moved to Chats", // en
  "requests.deleted": "Request deleted", // en
  "requests.blocked": "{name} blocked", // en
  "requests.blockTitle": "Block {name}?", // en
  "requests.blockBody": "They won’t be able to message or call you, and this request is deleted.", // en
  "requests.panel": "Message request", // en
  "requests.notContact": "{name} isn’t in your contacts", // en
  "requests.noGroups": "No groups in common", // en
  "requests.oneGroup": "You’re both in {name}", // en
  "requests.groups_one": "{count} group in common", // en
  "requests.groups_other": "{count} groups in common", // en
  "requests.explain": "They won’t know you’ve read their messages until you accept. Replying accepts too.", // en
  "requests.scam": "Possible scam", // en
  "requests.addedBy": "Added by {name} · Tap to review", // en
  "requests.reviewGroup": "Waiting for you to review", // en
  "filter.favorites": "Favourites", // en
  "favorites.title": "Favourites", // en
  "favorites.add": "Add to Favourites", // en
  "favorites.remove": "Remove from Favourites", // en
  "favorites.added": "{name} added to Favourites", // en
  "favorites.removed": "{name} removed from Favourites", // en
  "favorites.full": "Favourites are full ({max}). Remove one first.", // en
  "favorites.edit": "Edit Favourites", // en
  "favorites.editNote": "The people and groups you pick, in your order. They show under Favourites in Chats, and the people at the top of Calls. Drag one by its handle to move it.", // en
  "favorites.none": "No favourites yet", // en
  "favorites.noneHint": "Add the people and groups you talk to most, to reach them in one tap.", // en
  "favorites.emptyText": "Add the chats you open most, and they wait here in your order.", // en
  "favorites.emptyAction": "Add favourites", // en
  "favorites.addTitle": "Add to Favourites", // en
  "favorites.addMore": "Add people or groups", // en
  "favorites.addOne": "Add {name}", // en
  "favorites.search": "Search chats", // en
  "favorites.noMatch": "No more chats to add", // en
  "favorites.count": "{shown} of {max}", // en
  "favorites.move": "Move {name}", // en
  "favorites.removeOne": "Remove {name} from Favourites", // en
  "favorites.group": "Group", // en
  "favorites.person": "Contact", // en
  "favorites.rowTitle": "Favourite", // en
  "favorites.rowHint": "Shown in Favourites", // en
  "search.groupsInCommon": "Groups in common", // en
  "search.withNames": "With {names}", // en
  "reminder.alertTitle": "Reminder", // en
  "reminder.alertBody": "You asked to be reminded about a message", // en
  "reminder.menu": "Remind me", // en
  "reminder.menuSet": "Reminder · {when}", // en
  "reminder.title": "Remind me about this message", // en
  "reminder.inHour": "In 1 hour", // en
  "reminder.tonight": "Tonight", // en
  "reminder.tomorrow": "Tomorrow morning", // en
  "reminder.custom": "Pick a day and time", // en
  "reminder.setAt": "Remind me {when}", // en
  "reminder.setFor": "Reminder set for {when}", // en
  "reminder.tomorrowAt": "Tomorrow, {time}", // en
  "reminder.dayAt": "{day}, {time}", // en
  "reminder.remove": "Remove reminder", // en
  "reminder.removed": "Reminder removed", // en
  "reminder.badTime": "Pick a time from a minute from now to a year ahead.", // en
  "reminder.note": "Only you see this reminder. What it’s about is sealed on your devices: Parley’s server keeps only when to remind you.", // en
  "reminder.body": "{name}: {text}", // en
  "reminder.bodyIn": "{name} in {chat}: {text}", // en
  "reminder.from": "A message from {name}", // en
  "reminder.fromIn": "A message from {name} in {chat}", // en
  "reminder.open": "Go to message", // en
  "reminder.dismiss": "Dismiss reminder", // en
  "reminder.gone": "This message is no longer in the chat", // en
  "reminder.set": "Reminder set", // en
  "reminder.yours": "Your message", // en
  "reminder.yoursIn": "Your message in {chat}", // en
  "update.ready": "Update ready", // en
  "update.restart": "Restart", // en
  "update.later": "Not now", // en
  "alerts.off": "Desktop alerts are off", // en
  "alerts.dismiss": "Dismiss", // en
  "select.start": "Select chats", // en
  "select.count": "{count} selected", // en
  "select.cancel": "Cancel selection", // en
  "select.bar": "Actions for the selected chats", // en
  "select.read": "Mark as read", // en
  "select.archive": "Archive", // en
  "select.favourite": "Favourite", // en
  "select.unfavourite": "Unfavourite", // en
  "select.mute": "Mute", // en
  "select.unmute": "Unmute", // en
  "select.delete": "Delete", // en
  "select.deleteTitle": "Delete the selected chats?", // en
  "select.deleteBody": "They leave your Chats list along with their messages. A group among them is left first.", // en
  "select.deleteAction": "Delete chats", // en
  "folders.addTo": "Add to folder", // en
  "folders.addToRow": "Pick a folder for this chat", // en
  "folders.addToHint": "Tick the folders this chat should show under.", // en
  "folders.addToNone": "You don’t have any folders yet. Make one, then add this chat to it.", // en
  "folders.saved": "Folders saved", // en
  "select.marked_one": "{count} chat marked as read", // en
  "select.marked_other": "{count} chats marked as read", // en
  "select.archived_one": "{count} chat archived", // en
  "select.archived_other": "{count} chats archived", // en
  "select.deleted_one": "{count} chat deleted", // en
  "select.deleted_other": "{count} chats deleted", // en
  "select.muted_one": "{count} chat muted", // en
  "select.muted_other": "{count} chats muted", // en
  "select.unmuted_one": "{count} chat unmuted", // en
  "select.unmuted_other": "{count} chats unmuted", // en
  "select.favourited_one": "{count} chat added to favourites", // en
  "select.favourited_other": "{count} chats added to favourites", // en
  "select.unfavourited_one": "{count} chat taken out of favourites", // en
  "select.unfavourited_other": "{count} chats taken out of favourites", // en
  "alert.reacted": "Reacted to your message", // en
};
