import type { Translation } from "../../types";
import type { en } from "../../ns/chats";

export const zhCN: Translation<typeof en> = {
  "new.chooseContacts": "选择联系人",
  "new.checkContacts_one": "检查 {count} 个联系人",
  "new.checkContacts_other": "检查 {count} 个联系人",
  "new.noNumbers": "你的联系人中没有任何人有号码。",
  "new.contactsDenied": "Parley 需要访问你的联系人。请在手机设置中允许访问。",
  "imported": "已导入的聊天",
  "new.fromContacts": "来自手机通讯录",
  "new.fromContactsHint": "检查通讯录中的号码",
  "new.importing": "正在检查…",
  "new.importNote": "Parley 只检查这些号码一次，不会保存任何号码。",
  "new.importNone": "这些号码都没有使用 Parley。",
  title: "聊天",
  backToChats: "返回聊天",
  archived: "已归档",
  locked: "已锁定的聊天",
  starred: "星标消息",
  newChat: "新建聊天",
  messageYourself: "给自己发消息",
  messageYourselfHint: "为自己记录笔记和提醒",
  hideList: "隐藏聊天列表",
  showList: "显示聊天列表",
  lockAgain: "重新锁定聊天",
  lockedHidden: "已锁定的聊天已重新隐藏",
  lockedNote: "在你用 PIN 码打开之前，这些聊天不会显示在聊天列表和搜索结果中。来自它们的提醒不显示名称或内容。",
  lockedNew: "已锁定的聊天，有新消息",
  typing: "正在输入",
  typingNames_one: "{names} 正在输入",
  typingNames_other: "{names} 正在输入",
  recording: "正在录制语音",
  recordingNames_one: "{names} 正在录制语音",
  recordingNames_other: "{names} 正在录制语音",
  mentionYou: "@你",
  mentioned: "提到了你",
  unread_one: "{count} 条未读",
  unread_other: "{count} 条未读",
  unreadMuted_one: "{count} 条未读，已静音",
  unreadMuted_other: "{count} 条未读，已静音",
  selected_one: "已选择 {count} 项",
  selected_other: "已选择 {count} 项",
  "filter.label": "筛选聊天",
  "filter.all": "全部",
  "filter.unread": "未读",
  "filter.groups": "群组",
  "filter.personal": "个人",
  "folders.new": "新建文件夹",
  "folders.edit": "编辑文件夹",
  "folders.name": "文件夹名称",
  "folders.chats": "此文件夹中的聊天",
  "folders.hint": "选择要在聊天列表中显示在此文件夹下的聊天。",
  "folders.delete": "删除文件夹",
  "folders.deleteTitle": "删除此文件夹？",
  "folders.deleteBody": "其中的聊天会保留在聊天列表中，只删除文件夹本身。",
  "folders.deleteAction": "删除",
  "folders.noChats": "请先开始一个聊天，再把它添加到文件夹。",
  "folders.limit": "文件夹数量已达上限。请先删除一个，再创建新的文件夹。",
  "search.placeholder": "搜索或开始新聊天",
  "search.locked": "搜索已锁定的聊天",
  "search.label": "搜索聊天",
  "search.clear": "清除搜索",
  "menu.newGroup": "新建群组",
  "menu.newBroadcast": "新建广播列表",
  "menu.refresh": "刷新",
  "menu.markAllRead": "全部标为已读",
  "menu.settings": "聊天设置",
  "menu.keyboard": "键盘快捷键",
  "shortcut.add": "添加快捷方式",
  "shortcut.remove": "移除快捷方式",
  "shortcut.added": "已添加快捷方式",
  "shortcut.removed": "已移除快捷方式",
  "shortcut.list": "快捷方式",
  "shortcut.open": "打开 {name}",
  "row.pin": "置顶聊天",
  "row.unpin": "取消置顶",
  "row.markRead": "标为已读",
  "row.markUnread": "标为未读",
  "row.archive": "归档聊天",
  "row.unarchive": "取消归档",
  "row.delete": "删除聊天",
  "row.options": "{name} 的选项",
  "swipe.pin": "置顶",
  "swipe.unpin": "取消置顶",
  "swipe.archive": "归档",
  "swipe.restore": "恢复",
  "empty.title": "还没有聊天",
  "empty.text": "通过名字、用户名或电话号码在 Parley 上找到朋友，即可开始聊天。",
  "empty.action": "找人",
  "empty.noMatch": "没有与“{query}”匹配的聊天。",
  "empty.archived": "没有已归档的聊天。",
  "empty.locked": "没有已锁定的聊天。",
  "empty.filter": "此筛选下没有聊天。",
  "desktop.title": "Parley 桌面版",
  "desktop.hint": "选择一个聊天开始。使用 {keys} 可搜索所有聊天和消息。",
  "desktop.signedIn": "已登录为 {name}",
  "keys.ctrl": "Ctrl",
  "keys.alt": "Alt",
  "keys.shift": "Shift",
  "keys.enter": "Enter",
  "keys.esc": "Esc",
  "keys.space": "空格",
  "new.search": "名字、用户名或电话号码",
  "new.broadcastHint": "发送一条消息，分别发给每个人",
  "new.contacts": "你的联系人",
  "new.opening": "正在打开…",
  "new.onParley": "在 Parley 上",
  "new.noMatch": "Parley 上没有符合的人。请检查拼写，或向对方索取用户名。",
  "new.emptyText": "按名字、用户名或电话号码搜索。对方需要在 Parley 上有账号才能聊天。",
  "group.search": "搜索用户",
  "group.selected": "已选择",
  "group.hint": "搜索 Parley 上的用户并添加。只能添加有账号的用户。",
  "group.choose": "至少选择一位用户",
  "group.name": "群组名称",
  "group.description": "描述（可选）",
  "group.inCommunity": "此群组将加入 {name}。",
  "group.members_one": "成员 · {count}",
  "group.members_other": "成员 · {count}",
  "group.creating": "正在创建…",
  "group.create": "创建群组",
  "group.created": "已创建群组“{name}”",
  "starredEmpty.title": "没有星标消息",
  "starredEmpty.text": "长按一条消息，然后选择“星标”。它会出现在这里。",
  starredUnstar: "取消星标",
  "nav.label": "主导航",
  "nav.chats": "聊天",
  "nav.people": "用户",
  "nav.updates": "动态",
  "nav.groups": "群组",
  "nav.calls": "通话",
  "nav.settings": "设置",
  "nav.updatesNew": "{label}，有新动态",
  "nav.badgeMax": "{count}+",
  "nav.profile": "你的个人资料",
  "nav.search": "搜索（Ctrl K）",
  "nav.themeLight": "主题：浅色",
  "nav.themeDark": "主题：深色",
  "nav.newChat": "开始新聊天",
  "connection.connecting": "正在连接…",
  "connection.waiting": "等待网络",
  "connection.back": "已连接",
  "nav.unread_one": "{label}，{count} 条未读消息",
  "nav.unread_other": "{label}，{count} 条未读消息",
  "palette.placeholder": "搜索聊天和消息",
  "palette.noMessages": "还没有消息",
  "palette.fromYou": "你：{text}",
  "palette.contact": "联系人",
  "palette.group": "群组",
  "palette.messageIn": "{chat} · {sender}",
  "palette.noMatch": "没有与“{query}”匹配的内容。",
  "palette.move": "移动",
  "palette.open": "打开",
  "palette.toggle": "切换",
  "alert.locked": "已锁定的聊天中有新消息",
  "alert.newMessage": "新消息",
  "alert.mentioned": "{name} 在 {chat} 中提到了你",
  "alert.fromSender": "{name}：{text}",
  "refreshed": "已是最新",
  "search.archived": "搜索已归档的聊天",
  "search.messages": "消息",
  "swipe.mute": "静音",
  "swipe.unmute": "取消静音",
  "swipe.read": "已读",
  "swipe.unread": "未读",
  archivedKeep: "有新消息时，这些聊天会保持已归档。",
  archivedReturn: "有新消息时，聊天会回到聊天列表。",
  "palette.recent": "最近的聊天",
  resizeList: "调整聊天列表大小",
  "empty.showAll": "显示所有聊天",
  "feedback.title": "报告问题",
  "feedback.intro": "告诉我们哪里出了问题",
  "feedback.category": "这是关于什么的？",
  "feedback.optional": "可选",
  "feedback.label": "发生了什么？",
  "feedback.placeholder": "例如：我归档了一个聊天后，列表就无法滚动了。",
  "feedback.tooShort": "请简单描述一下发生了什么。",
  "feedback.limit": "你在过去一小时内已提交多份报告。请稍后再试。",
  "feedback.note": "将随你所在的页面和浏览器信息一同发送，绝不包含你的消息。",
  "feedback.send": "发送报告",
  "feedback.sending": "正在发送…",
  "feedback.thanksTitle": "感谢你告诉我们",
  "feedback.thanksText": "你的报告已交给 Parley 团队。我们会阅读每一份报告。",
  "feedback.cat.messages": "消息",
  "feedback.cat.chats": "聊天列表",
  "feedback.cat.calls": "通话",
  "feedback.cat.groups": "群组",
  "feedback.cat.looks": "显示有误",
  "feedback.cat.slow": "缓慢或卡住",
  "feedback.cat.other": "其他",
  "nav.feedback": "反馈",
  "nav.themeCurrent": "当前",
  "menu.archive": "已归档的聊天",
  "menu.allReadDone": "所有聊天已标为已读",
  "menu.allReadAlready": "所有消息都已读",
  "nav.theme": "主题",
  "nav.themeLightShort": "浅色",
  "nav.themeDarkShort": "深色",
  "recordingVideo": "正在录制视频",
  "recordingVideoNames_one": "{names} 正在录制视频",
  "recordingVideoNames_other": "{names} 正在录制视频",
  "new.scanQr": "扫描二维码",
  "new.scanQrHint": "扫描对方的二维码即可给对方发消息",
  "contactLink.message": "发消息",
  "contactLink.opening": "正在打开…",
  "contactLink.notNow": "以后再说",
  "contactLink.self": "这是你自己的二维码。别人扫描它即可给你发消息。",
  "contactLink.signedOut": "登录 Parley 即可给 {name} 发消息。",
  "contactLink.invalidTitle": "此二维码已失效",
  "contactLink.invalidText": "它可能已被重置。请向对方索取当前的二维码或链接。",
  "contactLink.openParley": "打开 Parley",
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
  "favorites.rowHint": "Shows under Favourites in Chats", // en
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
  "folders.addToRow": "Show this chat under one of your folders", // en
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
};
