import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const zhCN: Translation<typeof en> = {
  "appLock.biometric": "使用指纹或人脸解锁",
  "appLock.useBiometric": "使用指纹或人脸",
  "appLock.biometricReason": "解锁 Parley",
  "import.media.clear": "清空媒体文件",
  "import.media.clearTitle": "要从所有设备中删除媒体吗？",
  "import.media.clearText": "此聊天中的图片、视频和文件将从所有设备中移除，消息会保留。",
  "import.media.clearConfirm": "清空媒体文件",
  "import.media.cleared": "媒体已删除",
  "import.contacts.title": "来自文件的联系人",
  "import.contacts.text": "使用来自手机、iCloud 或 Google Contacts 的联系人文件（.vcf）。",
  "import.contacts.choose": "选择联系人文件",
  "import.contacts.count_one": "{count} 个有号码的联系人",
  "import.contacts.count_other": "{count} 个有号码的联系人",
  "import.contacts.find": "在 Parley 中查找",
  "import.contacts.error": "此文件中没有带号码的联系人。",
  "import.row.title": "导入聊天",
  "import.row.sub": "从 WhatsApp 或 Telegram 导入聊天",
  "import.title": "已导入的聊天",
  "import.empty.title": "没有已导入的聊天",
  "import.empty.text": "你导入的聊天采用端到端加密，会显示在你的所有设备上，Parley 无法读取。",
  "import.count_one": "{count} 条消息",
  "import.count_other": "{count} 条消息",
  "import.files_one": "{count} 个文件",
  "import.files_other": "{count} 个文件",
  "import.choose": "选择文件",
  "import.another": "选择其他文件",
  "import.reading": "正在读取文件…",
  "import.review.title": "选择要导入的内容",
  "import.review.text": "勾选要导入的聊天，然后在每个聊天中选择您的名字。",
  "import.review.me": "哪个名字是您？",
  "import.review.notSure": "不确定",
  "import.review.import_one": "导入 {count} 个聊天",
  "import.review.import_other": "导入 {count} 个聊天",
  "import.review.none": "选择一个聊天",
  "import.saving": "正在导入… {done} / {total}",
  "import.done.title": "聊天已导入",
  "import.done.text": "聊天已在此处，并会在同步时同步到你的其他设备。",
  "import.missing_one": "有 {count} 个文件不在导出内容中，因此无法显示。",
  "import.missing_other": "有 {count} 个文件不在导出内容中，因此无法显示。",
  "import.error.notExport": "这不是 WhatsApp 或 Telegram 的导出文件。",
  "import.error.read": "Parley 无法读取该文件。",
  "import.viewer.note": "端到端加密。Parley 无法读取这些聊天，它们会显示在你的所有设备上。",
  "import.syncing": "正在发送到你的其他设备…",
  "import.media.missing": "导出内容中没有",
  "import.media.open": "打开",
  "import.remove": "移除聊天",
  "import.remove.title": "移除此聊天？",
  "import.remove.text": "将从此设备和你的其他设备中移除。你的导出文件不会改变。",
  "import.remove.confirm": "移除",
  "import.how.title": "如何导出",
  "import.how.whatsapp": "在 WhatsApp 中打开聊天，选择“导出聊天”。选择“包括媒体”即可导入照片和语音消息，然后保存文件。",
  "import.how.telegram": "在 Telegram Desktop 中选择“导出聊天记录”，然后选择 JSON。接着在这里选择该文件。",
  "chats.showUpdates": "显示动态",
  "chats.showUpdatesOn": "动态会显示在你的聊天列表中",
  "chats.showUpdatesOff": "动态已从你的聊天列表中隐藏",
  "notify.testAlert": "发送测试提醒",
  "notify.testAlertSub": "会向你的每台设备各发送一条",
  "notify.testAlertOff": "请先打开上方的提醒",
  "notify.testAlertSend": "发送",
  "notify.testSent": "测试提醒已发送，应会在几秒内送达。",
  "notify.testNone": "还没有设置提醒的设备。",
  "notify.testBody": "此设备上的提醒功能正常。",
  "privacy.messagesQuestion": "谁可以给你发消息",
  "privacy.messagesNote": "Someone who can’t message you is told when they try to start a chat.", // en
  "privacy.noMessagesSub": "没有人可以与你发起聊天",
  "backup.sub": "将你的消息保存在只能用口令打开的文件中",
  "backup.saveTitle": "保存备份",
  "backup.saveBody": "Parley 会将此浏览器已读取的消息写入一个文件，并使用你的口令加密。Parley 不会保存该文件。如果你忘记了口令，备份将无法打开。",
  "backup.passphrase": "口令",
  "backup.again": "再次输入",
  "backup.save": "保存备份",
  "backup.saving": "正在创建备份…",
  "backup.saved_one": "已保存 {count} 条消息的备份。",
  "backup.saved_other": "已保存 {count} 条消息的备份。",
  "backup.restoreTitle": "恢复备份",
  "backup.restoreBody": "选择备份文件并输入口令。消息将恢复到此浏览器，页面将重新加载。",
  "backup.file": "备份文件",
  "backup.restore": "恢复",
  "backup.restoring": "正在恢复…",
  "backup.restored_one": "已恢复 {count} 条消息。正在重新加载…",
  "backup.restored_other": "已恢复 {count} 条消息。正在重新加载…",
  back: "返回设置",
  title: "设置",
  "section.account": "账户",
  "section.privacy": "隐私",
  "section.devices": "已关联设备",
  "section.chats": "聊天",
  "section.notifications": "通知",
  "section.appearance": "Appearance preferences", // en
  "section.accessibility": "无障碍",
  "section.storage": "你的数据",
  "section.help": "帮助与关于",
  "section.notFound": "未找到",
  "section.missing": "该设置页面不存在。",
  "appearance.theme": "主题",
  "appearance.themeLight": "浅色",
  "appearance.themeDark": "深色",
  "appearance.languageHint": "菜单和标签会立即更改。消息保持其撰写时的语言。",
  "home.aboutEmpty": "添加个性签名",
  "home.accountSub": "头像、名称、用户名、电话、密码、你的数据",
  "home.privacySub": "上次在线、头像、签名、群组、动态、已读回执、被屏蔽的人",
  "home.devicesSub": "你已登录的位置，关联新设备",
  "home.chatsSub": "新聊天、归档、媒体、已锁定的聊天",
  "home.notificationsSub": "消息、群组、通话、消息提示音",
  "home.accessibilitySub": "动效、文字大小、对比度",
  "home.helpSub": "常见问题、键盘快捷键、Parley 尚未支持的功能",
  "home.signOut": "退出登录",
  "home.signingOut": "正在退出登录…",
  "home.signOutTitle": "退出 Parley 登录？",
  "home.signOutBody": "此浏览器将忘记你的聊天和密钥。你随时可以重新登录。",
  "home.signOutAction": "退出登录",
  "home.signedInAs": "当前登录账户：{handle}",
  "account.photoUpdated": "头像已更新",
  "account.photoRemoved": "头像已移除",
  "account.name": "名称",
  "account.about": "个性签名",
  "account.saveProfile": "保存资料",
  "account.profileSaved": "资料已保存",
  "account.saving": "正在保存…",
  "profile.editName": "编辑名称",
  "profile.editAbout": "编辑个性签名",
  "profile.addAbout": "添加一句关于自己的话",
  "profile.hint": "点按你的名称、签名或横幅即可更改。",
  "profile.bannerUpdated": "横幅已更新",
  "profile.bannerRemoved": "横幅已移除",
  "bump.open": "碰一碰分享",
  "bump.title": "碰一碰分享",
  "bump.listenTitle": "将两部手机碰在一起",
  "bump.timeout": "没有手机靠得足够近",
  "bump.again": "重试",
  "bump.noSound": "此浏览器无法通过声音分享",
  "bump.micOff": "请允许 Parley 使用麦克风以进行碰一碰",
  "bump.save": "保存联系人",
  "bump.notNow": "暂不",
  "bump.saved": "已保存到你的联系人",
  "username.title": "用户名",
  "username.changed": "你的用户名现在是 {handle}",
  "username.wait": "你最近已更改过用户名。你可以在 {date} 再次更改。",
  "username.invalid": "请使用 3 至 24 个小写字母、数字、点或下划线。",
  "username.rules": "3 至 24 个小写字母、数字、点或下划线。每 14 天可以更改一次。",
  "username.change": "更改用户名",
  "phone.title": "电话号码",
  "phone.placeholder": "可选，例如 +61 400 000 000",
  "phone.hint": "其他人在 Parley 上搜索时可以通过号码找到你。你的号码永远不会显示在搜索结果中。",
  "phone.save": "保存号码",
  "phone.saved": "电话号码已保存",
  "phone.removed": "电话号码已移除",
  "password.title": "密码",
  "password.mismatch": "两次输入的新密码不一致。",
  "password.changed": "密码已更改。其他设备已退出登录。",
  "password.current": "当前密码",
  "password.newPlaceholder": "新密码（至少 {min} 个字符）",
  "password.new": "新密码",
  "password.againPlaceholder": "再次输入新密码",
  "password.confirm": "确认新密码",
  "password.changing": "正在更改…",
  "password.change": "更改密码",
  "twoStep.title": "两步验证",
  "passkeys.title": "通行密钥",
  "passkeys.intro": "使用指纹、面部识别或屏幕锁代替密码登录。",
  "passkeys.none": "还没有通行密钥。",
  "passkeys.addedOn": "添加于 {date}",
  "passkeys.lastUsed": "上次使用于 {date}",
  "passkeys.neverUsed": "尚未使用",
  "passkeys.namePlaceholder": "为此通行密钥命名",
  "passkeys.add": "添加通行密钥",
  "passkeys.remove": "移除",
  "passkeys.removeTitle": "移除此通行密钥？",
  "passkeys.removeText": "你将无法再使用它登录。",
  "passkeys.removed": "通行密钥已移除",
  "passkeys.added": "通行密钥已添加",
  "passkeys.unsupported": "此浏览器无法使用通行密钥。",
  "passkeys.defaultName": "通行密钥",
  "twoStep.turnedOn": "两步验证已开启",
  "twoStep.turnedOff": "两步验证已关闭",
  "twoStep.checking": "正在检查…",
  "twoStep.onText": "已开启。登录时需要输入验证器应用中的验证码。",
  "twoStep.yourPassword": "你的密码",
  "twoStep.passwordLabel": "关闭两步验证所需的密码",
  "twoStep.turnOff": "关闭",
  "twoStep.turnOffButton": "关闭两步验证",
  "twoStep.setupText": "Add this key to an authenticator app, then enter the six-digit code it shows.", // en
  "twoStep.copyKey": "复制设置密钥",
  "twoStep.keyCopied": "设置密钥已复制",
  "twoStep.codePlaceholder": "6 位验证码",
  "twoStep.codeLabel": "来自你的应用的验证码",
  "twoStep.turnOn": "开启",
  "twoStep.offText": "已关闭。添加第二步验证，可在新设备上更安全地登录。",
  "twoStep.setUp": "设置",
  "recovery.title": "恢复码",
  "recovery.created": "已创建新的恢复码。旧的恢复码将不再有效。",
  "recovery.text": "忘记密码时，请将此码与用户名一起使用以重置密码。创建新码后，旧码将失效。",
  "recovery.passwordLabel": "创建新恢复码所需的密码",
  "recovery.createCode": "创建新码",
  "recovery.createNew": "创建新的恢复码",
  "recovery.sheetTitle": "你的新恢复码",
  "recovery.sheetText": "请将其抄写下来并妥善保管。它不会再次显示。",
  "recovery.saved": "我已保存",
  "data.download": "下载我的数据",
  "data.downloadSub": "包含你的聊天、通话、动态、设置和媒体的 ZIP 文件",
  "deleteAccount.row": "删除账户",
  "deleteAccount.rowSub": "删除你的资料、你发起的聊天以及你的数据",
  "deleteAccount.title": "删除你的账户？",
  "deleteAccount.body": "此操作无法撤销。你将退出所有群组，你的消息将从聊天中删除，联系人会在你原来的位置看到“已删除的账户”。",
  "deleteAccount.name": "已删除的账户",
  "deleteAccount.passwordLabel": "删除账户所需的密码",
  "deleteAccount.keep": "保留账户",
  "deleteAccount.deleting": "正在删除…",
  "visibility.everyone": "所有人",
  "visibility.contacts": "我的联系人",
  "visibility.nobody": "没有人",
  "privacy.lastSeen": "上次在线时间",
  "privacy.lastSeenQuestion": "谁可以看到你上次在线的时间",
  "privacy.lastSeenNote": "Choosing Nobody also hides other people’s last-seen times from you.", // en
  "privacy.photo": "头像",
  "privacy.photoQuestion": "谁可以看到你的头像",
  "privacy.about": "个性签名",
  "privacy.aboutQuestion": "谁可以看到你的个性签名",
  "privacy.groups": "群组",
  "privacy.groupsQuestion": "谁可以把你添加到群组",
  "privacy.groupsNote": "Anyone who can’t add you can send you a link to join instead.", // en
  "privacy.calls": "通话",
  "privacy.silenceCalls": "静音陌生来电",
  "privacy.silenceCallsSub": "They don’t ring and show as missed calls.", // en
  "privacy.messages": "消息",
  "privacy.readReceipts": "已读回执",
  "privacy.readReceiptsSub": "阅读消息后显示蓝色勾号",
  "privacy.typing": "正在输入提示",
  "privacy.typingSub": "让他人看到你正在输入",
  "privacy.blocked": "已屏蔽（{count}）",
  "privacy.noneBlocked": "没有屏蔽任何人",
  "privacy.unknownPerson": "未知用户",
  "privacy.unblocked": "已取消屏蔽",
  "devices.title": "在其他浏览器上使用 Parley",
  "devices.text": "在此显示代码，然后在另一台设备上扫描或输入，再允许登录。新浏览器无需输入密码。",
  "devices.signedIn": "已登录",
  "devices.thisDevice": "{device} · 此设备",
  "devices.activeNow": "当前活动 · 自 {since} 起",
  "devices.lastActive": "上次活动于 {when} · 自 {since} 起",
  "devices.signOut": "退出 {device}",
  "devices.signedOut": "已退出该设备",
  "devices.othersTitle": "退出其他设备？",
  "devices.othersBody": "除此设备以外，其他设备都需要重新登录。",
  "devices.othersAction": "退出其他设备",
  "devices.othersDone": "已退出其他设备",
  "devices.signOutAll": "退出所有其他设备",
  "devices.label": "{os} 上的 {browser}",
  "devices.browser": "浏览器",
  "devices.unknownOs": "未知设备",
  "timer.off": "关闭",
  "timer.offSub": "消息会一直保留，直到有人删除",
  "timer.24h": "24 小时",
  "timer.24hSub": "消息将在一天后消失",
  "timer.7d": "7 天",
  "timer.7dSub": "消息将在一周后消失",
  "timer.90d": "90 天",
  "timer.90dSub": "消息将在三个月后消失",
  "chats.display": "显示",
  "chats.enterSends": "按 Enter 发送",
  "chats.enterSendsSub": "在电脑上：按 Enter 发送，按 Shift+Enter 换行",
  "chats.listOpensOn": "聊天列表打开时显示",
  "chats.newChats": "新聊天",
  "chats.timer": "默认限时消息",
  "chats.timerOffSub": "已关闭。新聊天保留其消息",
  "chats.timerOn": "新聊天以 {length} 开始",
  "chats.timerOff": "新聊天保留其消息",
  "chats.timerNote": "Each chat can change its own timer from its info screen.", // en
  "chats.archive": "归档",
  "chats.keepArchived": "保持聊天归档",
  "chats.keepArchivedOn": "新消息不会将其取消归档",
  "chats.keepArchivedOff": "新消息会将其重新放回列表",
  "chats.links": "链接",
  "chats.linkPreviews": "链接预览",
  "chats.linkPreviewsOn": "聊天中的网页链接显示卡片",
  "chats.linkPreviewsOff": "不显示卡片，也不为你发送的链接抓取内容",
  "chats.voiceTranscripts": "语音消息转写",
  "chats.voiceTranscriptsOn": "语音消息会附带文字版本一同发送。",
  "chats.voiceTranscriptsOff": "语音消息会在不附带文字版本的情况下发送。",
  "chats.voiceTranscriptsNote": "Chrome and Edge send the audio to their speech service. Other browsers send no text.", // en
  "chats.linkPreviewsNote": "Parley’s server fetches each link once to make its card.", // en
  "chats.history": "历史记录",
  "chats.clearAll": "清空所有聊天",
  "chats.clearAllSub": "清空每个聊天。聊天仍保留在你的列表中。",
  "chats.clearAllTitle": "清空所有聊天？",
  "chats.clearAllBody": "所有消息都将从你的聊天中删除。群组和联系人保持不变。",
  "chats.clearAllAction": "全部清空",
  "chats.cleared": "已清空所有聊天",
  "locked.count_one": "{count} 个聊天，需输入 PIN 码打开",
  "locked.count_other": "{count} 个聊天，需输入 PIN 码打开",
  "locked.none": "目前没有锁定的聊天",
  "locked.start": "在聊天信息页面锁定聊天即可开始使用",
  "locked.show": "在聊天列表中显示",
  "locked.showOn": "显示在“聊天”顶部的一行",
  "locked.showOff": "仅可从此处打开",
  "locked.showLabel": "在聊天列表中显示已锁定的聊天",
  "locked.changePin": "更改 PIN 码",
  "locked.changePinSub": "用于打开所有已锁定聊天的 PIN 码",
  "locked.turnOff": "关闭聊天锁",
  "locked.turnOffSub": "解锁所有聊天并忘记 PIN 码",
  "locked.currentPin": "输入当前 PIN 码",
  "locked.currentPinHint": "用于打开已锁定聊天的那个 PIN 码。",
  "locked.newPin": "设置新的 PIN 码",
  "locked.newPinHint": "4 至 6 位数字。",
  "locked.newPinAgain": "再次输入新的 PIN 码",
  "locked.pinChanged": "PIN 码已更改",
  "locked.turnOffHint": "所有已锁定的聊天都将回到“聊天”，并且 PIN 码将被忘记。",
  "locked.turnedOff": "聊天锁已关闭。已锁定的聊天已回到“聊天”。",
  "notify.desktopOn": "桌面提醒已开启",
  "notify.stayOff": "提醒保持关闭",
  "notify.pushOn": "此浏览器的提醒已开启",
  "notify.pushOff": "此浏览器的提醒已关闭",
  "notify.closedOn": "此浏览器已开启，即使 Parley 已关闭",
  "notify.closedOff": "在 Parley 关闭时，通过此浏览器接收消息和通话",
  "notify.blocked": "已在浏览器的网站设置中被屏蔽",
  "notify.closedUnsupported": "此浏览器无法在 Parley 关闭时显示提醒",
  "notify.messages": "消息",
  "notify.messagesSub": "一对一聊天中的新消息",
  "notify.groups": "群组",
  "notify.groupsSub": "群组和公告中的新消息",
  "notify.calls": "通话",
  "notify.callsSub": "来电（语音和视频）",
  "notify.previews": "显示预览",
  "notify.previewsSub": "Show the text of new messages in the alert", // en
  "notify.sounds": "声音",
  "notify.soundsSub": "每次提醒时发出声音",
  "notify.permGranted": "在 Parley 于其他标签页中打开时开启",
  "notify.permUnsupported": "此浏览器不支持",
  "notify.permDefault": "允许在你切换到其他页面时显示提醒",
  "notify.desktop": "桌面提醒",
  "notify.allow": "允许",
  "notify.on": "开启",
  "notify.off": "关闭",
  "notify.closed": "Parley 关闭时的提醒",
  "notify.sendFor": "为以下内容发送提醒",
  "notify.tone": "消息提示音",
  "notify.play": "播放{tone}",
  "notify.toneOn": "当 Parley 打开时收到消息，若该聊天不在屏幕上或未被静音，则播放提示音。",
  "notify.toneOff": "声音已关闭，消息将无声到达。请在上方开启“声音”以听到此提示音。",
  "notify.footer": "桌面提醒会在 Parley 于后台标签页中打开时显示。Parley 关闭时的提醒按浏览器单独设置。在 iPhone 和 iPad 上，请先将 Parley 添加到主屏幕，然后在那里开启。",
  "tone.glass": "玻璃",
  "tone.glassHint": "两声清脆的轻敲",
  "tone.pop": "气泡",
  "tone.popHint": "一声快速上扬的提示音",
  "tone.chime": "钟声",
  "tone.chimeHint": "三个上扬的音符",
  "tone.drop": "水滴",
  "tone.dropHint": "一滴下落的水滴声",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "已保存到你的账户",
  "storage.chats": "聊天",
  "storage.texts": "文字消息",
  "storage.media": "照片、语音消息和贴纸",
  "storage.documents": "文档",
  "storage.none": "无",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "动态",
  "storage.statusesValue": "你的 {mine} 条 · 他人的 {others} 条",
  "storage.calls": "通话记录条目",
  "storage.note": "Chats live on Parley’s server, so every device you sign in to shows them.", // en
  "a11y.motion": "动效和对比度",
  "a11y.reduceMotion": "减少动效",
  "a11y.reduceMotionSub": "关闭大部分动画",
  "a11y.highContrast": "高对比度",
  "a11y.highContrastSub": "更清晰的边框和文字",
  "a11y.textSize": "文字大小",
  "a11y.sizeDefault": "默认",
  "a11y.sizeLarger": "较大",
  "a11y.sizeLargest": "最大",
  "a11y.textNote": "文字将在整个应用中放大。",
  "help.shortcutsSub": "搜索、新建聊天、已归档、发送",
  "help.questions": "常见问题",
  "help.q1": "如何找到某人？",
  "help.a1": "点按“聊天”中的撰写按钮，然后按姓名、用户名或电话号码搜索。只有拥有 Parley 账户的人才会显示出来。",
  "help.q2": "如何创建群组？",
  "help.a2": "点按撰写按钮，选择“新建群组”，选择成员，然后为群组命名。",
  "help.q3": "什么是社区？",
  "help.a3": "社区包含一个仅由管理员发布内容的公告频道，以及其成员创建的所有群组。在“社区”中加入即可。",
  "help.q4": "定时通话如何运作？",
  "help.q5": "群通话如何运作？",
  "help.q6": "如何隐藏聊天？",
  "help.a6": "打开其信息页面并开启“聊天锁”。它会移到“聊天”顶部的“已锁定的聊天”中，需输入 PIN 码才能打开。",
  "help.version": "Parley {version}",
  "home.pick": "选择一个部分以查看和更改其设置。",
  "chats.theme": "聊天主题",
  "wallpaper.plain": "纯色",
  "wallpaper.photo": "你的照片",
  "wallpaper.upload": "上传照片",
  "wallpaper.change": "更换照片",
  "wallpaper.uploading": "正在上传照片…",
  "wallpaper.photoSet": "照片已设为聊天主题",
  "wallpaper.photoRemoved": "照片已移除",
  "wallpaper.remove": "移除照片",
  "privacy.seen": "其他人可以看到的内容",
  "privacy.seenNote": "My contacts are people you’ve chatted or called with.", // en
  "privacy.everyoneSub": "Parley 上的任何人",
  "privacy.contactsSub": "你与之聊过天或通过话的人",
  "privacy.hiddenSub": "对所有人隐藏",
  "privacy.noAddSub": "没有人可以将你添加到群组",
  "privacy.photoNote": "无法看到你头像的人将看到你的姓名首字母。",
  "privacy.blockedTitle": "已屏蔽",
  "privacy.blockedNote": "Blocked people can’t message, call or see your profile.", // en
  "privacy.howToBlock": "若要屏蔽某人，请打开其聊天信息。",
  "privacy.unblock": "取消屏蔽",
  "privacy.unblockName": "取消屏蔽 {name}",
  "notify.style": "提醒样式",
  "notify.reactions": "反应",
  "notify.reactionsSub": "有人回应你的消息时",
  "chats.callLog": "通话记录",
  "chats.callLogNote": "Older calls are deleted automatically.", // en
  "chats.callLogOff": "通话记录会一直保留，直到你将其删除",
  "chats.callLogOn": "通话记录将在 {length} 后删除",
  "chats.fullQuality": "以原画质发送照片",
  "chats.fullQualitySub": "照片保留原有尺寸和细节",
  "appLock.title": "应用锁",
  "appLock.note": "打开此设备上的 Parley 时需要输入 PIN 码。这不是手机的锁屏密码。PIN 码仅保存在此设备上，用于锁定屏幕；聊天内容保持不变。",
  "appLock.onSub": "已开启。Parley 离开一段时间后会要求输入 PIN 码",
  "appLock.offSub": "已关闭。Parley 无需 PIN 码即可打开",
  "appLock.setTitle": "开启应用锁",
  "appLock.turnOn": "开启",
  "appLock.on": "应用锁已开启",
  "appLock.off": "应用锁已关闭",
  "appLock.change": "更改 PIN 码",
  "appLock.changeSub": "设置新的应用锁 PIN 码",
  "appLock.changed": "应用锁 PIN 码已更改",
  "appLock.turnOff": "关闭应用锁",
  "appLock.offHint": "输入应用锁 PIN 码以关闭",
  "appLock.after": "锁定时间",
  "appLock.now": "立即",
  "appLock.oneMinute": "离开 1 分钟后",
  "appLock.fiveMinutes": "离开 5 分钟后",
  "appLock.newPin": "新 PIN 码",
  "appLock.newPinHint": "4 到 6 位数字",
  "appLock.again": "再次输入",
  "appLock.currentPin": "当前 PIN 码",
  "appLock.currentPinHint": "你目前使用的 PIN 码",
  "appLock.enter": "输入你的 PIN 码",
  "appLock.lockedHint": "4 到 6 位数字",
  "appLock.lockedTitle": "Parley 已锁定",
  "appLock.lockedSub": "输入应用锁 PIN 码以打开",
  "appLock.unlock": "解锁",
  "clockOff": "你的设备时钟快了或慢了 {minutes} 分钟，因此你发送的消息时间可能不准确。请在设备设置中开启自动设置日期和时间。",
  "home.invite": "邀请朋友",
  "home.inviteSub": "把 Parley 的链接发给别人",
  "home.inviteText": "来 Parley 和我一起聊天吧",
  "help.feedbackSub": "告诉团队哪些地方好用，哪些不好用",
  "help.privacy": "隐私政策",
  "help.privacySub": "Parley 如何处理你的数据",
  "storage.sent": "已发送",
  "storage.received": "已接收",
  "storage.mediaSent": "已发送的照片、视频、语音和文件",
  "storage.mediaReceived": "已接收的照片、视频、语音和文件",
  "storage.lessData": "通话少用流量",
  "storage.lessDataOn": "较低画质，少用流量",
  "storage.lessDataOff": "原画质",
  "storage.lessDataNote": "Lowers call quality so calls use less mobile data.", // en
  "storage.usage": "网络用量",
  "storage.usageNote": "Counted since {date}. Calls aren’t included.", // en
  "storage.resetUsage": "Reset statistics", // en
  "privacy.protectIp": "在通话中保护 IP 地址",
  "privacy.protectIpSub": "Calls go through Parley’s relay, so your IP address stays hidden.", // en
  "privacy.cameraEffects": "允许摄像头特效",
  "privacy.cameraEffectsSub": "Filters and backgrounds in video calls.", // en
  "privacy.callFiltering": "陌生人来电",
  "privacy.callFilteringNote": "Calls from your contacts always ring.", // en
  "privacy.filterNever": "照常响铃",
  "privacy.filterNeverSub": "任何可以呼叫你的人来电都会照常响铃。",
  "privacy.filterAsk": "询问来电原因",
  "privacy.filterAskSub": "They say who they are and why they’re calling before it rings.", // en
  "help.setupSub": "你的名字和照片、要导入的聊天以及提醒",
  "help.a4": "打开“通话”并点按“安排”，或在某人的信息页面中点按“安排”。选择对象、日期和时间。Parley 会提前五分钟提醒你，通话可从“即将进行”下的卡片开始。",
  "help.a5": "在群组中点按通话按钮。语音或视频通话会呼叫群组中所有有空的人；语音聊天不会呼叫任何人，其他人可随时加入。群组中的任何人都可以通过聊天顶部的横幅加入正在进行的通话。最多 16 人。",
  "locked.note": "聊天锁会让聊天不显示在你的屏幕上，其提醒也不显示名称或内容。已锁定的聊天与其他所有聊天一样经过端到端加密；PIN 码只是在此设备上隐藏它们。",
  "qr.open": "二维码",
  "qr.title": "二维码",
  "qr.mine": "我的二维码",
  "qr.scan": "扫描二维码",
  "qr.contact": "Parley 联系人",
  "qr.codeLabel": "在 Parley 上给 {name} 发消息的二维码",
  "qr.private": "你的二维码是私密的。你分享给的任何人都可以扫描它给你发消息，即使你设置了只有联系人可以给你发消息。",
  "qr.copyLink": "复制链接",
  "qr.copied": "链接已复制",
  "qr.shareText": "在 Parley 上给 {name} 发消息",
  "qr.reset": "重置二维码",
  "qr.resetTitle": "要重置你的二维码吗？",
  "qr.resetBody": "你当前的二维码和链接将失效。持有它们的人都需要你的新二维码。",
  "qr.resetAction": "重置",
  "qr.resetDone": "二维码已重置",
  "qr.pointCamera": "将摄像头对准 Parley 二维码",
  "qr.scanHint": "扫描对方的 Parley 二维码，查看对方是谁并给对方发消息。",
  "qr.fromPhoto": "从照片扫描",
  "qr.scanAgain": "重新扫描",
  "qr.reading": "正在读取照片…",
  "section.manageStorage": "Manage storage", // en
  "home.storageMediaSub": "Storage on this device, network usage, auto-download", // en
  "chats.fullQualityHdNote": "Off, photos are made smaller before they’re sent.", // en
  "storage.device": "On this device", // en
  "storage.manage": "Manage storage", // en
  "storage.manageSub": "{size} of media on this device", // en
  "storage.manageSubNone": "No media kept on this device yet", // en
  "storage.network": "Network", // en
  "autoDownload.title": "Media auto-download", // en
  "autoDownload.mobile": "When using mobile data", // en
  "autoDownload.wifi": "When connected on Wi-Fi", // en
  "autoDownload.none": "No media", // en
  "autoDownload.all": "All media", // en
  "autoDownload.photos": "Photos", // en
  "autoDownload.audio": "Audio", // en
  "autoDownload.videos": "Videos", // en
  "autoDownload.documents": "Documents", // en
  "autoDownload.audioSub": "Voice messages and audio files", // en
  "autoDownload.documentsSub": "Kept on this device, so they open at once", // en
  "autoDownload.note": "Your own media always shows. Computers always count as Wi-Fi.", // en
  "autoDownload.sheetNote": "What’s ticked downloads by itself on this network. Anything else waits for a tap.", // en
  "quality.title": "Media upload quality", // en
  "quality.row": "Photos and videos", // en
  "quality.standard": "Standard quality", // en
  "quality.standardSub": "Smaller and quicker to send, best on mobile data", // en
  "quality.hd": "HD quality", // en
  "quality.hdSub": "Sharper, and about four times larger", // en
  "quality.note": "Each photo and video can still go the other way: tap HD before you send it.", // en
  "manage.onDevice": "Media on this device", // en
  "manage.legendMedia": "Media", // en
  "manage.legendOther": "Other Parley data", // en
  "manage.legendFree": "Free for Parley", // en
  "manage.barLabel": "Storage this browser gives Parley: {media} of media, {other} of other data, {free} free", // en
  "manage.honest": "Deleting here frees space on this device only. Files download again when you open them.", // en
  "manage.review": "Review and delete items", // en
  "manage.large": "Larger than 5 MB", // en
  "manage.chats": "Chats", // en
  "manage.statuses": "Status updates", // en
  "manage.other": "Other media", // en
  "manage.otherSub": "From chats this browser hasn’t opened lately", // en
  "manage.count_one": "{count} file · {size}", // en
  "manage.count_other": "{count} files · {size}", // en
  "manage.emptyTitle": "Nothing kept here yet", // en
  "manage.emptyText": "Media you open is kept on this device, so it never downloads twice.", // en
  "manage.sort": "Sort", // en
  "manage.largest": "Largest", // en
  "manage.newest": "Newest", // en
  "manage.selectAll": "Select all", // en
  "manage.selectNone": "Select none", // en
  "manage.selected_one": "{count} selected · {size}", // en
  "manage.selected_other": "{count} selected · {size}", // en
  "manage.delete": "Delete from this device", // en
  "manage.deleteTitle_one": "Delete {count} file from this device?", // en
  "manage.deleteTitle_other": "Delete {count} files from this device?", // en
  "manage.deleteBody": "They stay in the chat. They download again from Parley’s server when you open them.", // en
  "manage.freeUp": "Free up space", // en
  "manage.freeUpTitle": "Free up {size}?", // en
  "manage.freeUpBody": "The messages stay. This chat’s photos, videos, voice messages and documents leave this device, and download again when you open them.", // en
  "manage.freed": "Freed {size}", // en
  "manage.pick": "Select {name}", // en
  "manage.chatEmpty": "Nothing from this chat is on this device", // en
  "manage.back": "Back to Manage storage", // en
  "manage.file": "File", // en
  "manage.files_one": "{count} file", // en
  "manage.files_other": "{count} files", // en
  "section.payments": "Payments", // en
  "home.paymentsSub": "Your UPI ID for payment requests", // en
  "payments.yourId": "Your UPI ID", // en
  "payments.idLabel": "UPI ID", // en
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "Enter a UPI ID like name@bank.", // en
  "payments.nameLabel": "Name shown to payers", // en
  "payments.sealedNote": "Sealed for your own devices. Others see it only on payment cards you send them.", // en
  "payments.saved": "UPI ID saved", // en
  "payments.cantSave": "This device can’t save it yet. Open Parley on one of your other devices, then try again.", // en
  "payments.emptyTitle": "Add your UPI ID", // en
  "payments.emptyBody": "So people can pay you from a payment request, in their own UPI app. It’s sealed for your devices; others see it only on the cards you send them.", // en
  "payments.add": "Add UPI ID", // en
  "payments.change": "Change UPI ID", // en
  "payments.shownAs": "Shown as {name}", // en
  "payments.idNote": "Payment requests you send carry this UPI ID, sealed in the card.", // en
  "payments.showQr": "Show my UPI QR", // en
  "payments.showQrSub": "A code anyone can scan to pay you", // en
  "payments.qrLabel": "UPI QR code to pay {name}", // en
  "payments.qrScan": "Scan with any UPI app to pay", // en
  "payments.remove": "Remove UPI ID", // en
  "payments.removeTitle": "Remove your UPI ID?", // en
  "payments.removeBody": "It’s removed from all your devices. Cards you’ve already sent keep the UPI ID they carry.", // en
  "payments.lockedTitle": "Saved on your other devices", // en
  "payments.lockedSub": "Sealed so only your devices can read it", // en
  "payments.lockedNote": "It shows here once one of your other devices with Parley open has sent this one the key.", // en
  "payments.lockedForm": "Your saved UPI ID is sealed for your other devices and can’t be read here yet. Open Parley on one of them, or type it here.", // en
  "payments.howTitle": "How payments work", // en
  "payments.how1": "Attach → Payment in a chat asks someone to pay you, splits a bill in a group, or pays someone. Pay with UPI opens the payer’s own UPI app with the amount filled in; on a computer it shows a UPI QR code to scan.", // en
  "payments.how2": "Parley doesn’t move money and can’t see payments. “I’ve paid” and “Received” are what people tap on the card, so check your UPI app or bank to be sure.", // en
  "payments.how3": "Cards are end-to-end encrypted: the server never sees the amount, the note or anyone’s UPI ID.", // en
  "storage.power": "Power saving", // en
  "storage.powerOff": "Off", // en
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Automatic", // en
  "storage.powerNote": "Stops most motion and images so Parley uses less battery.", // en
  "storage.powerAutoNote": "Turns on by itself while the battery is below {percent} and not charging.", // en
  "storage.powerAutoNow": "On now: the battery is at {percent}.", // en
  "storage.powerAutoUnknown": "This browser doesn’t say how charged the battery is, so Automatic stays off here.", // en
  "section.chatBackup": "Chat backup", // en
  "chatBackup.row": "Chat backup", // en
  "chatBackup.rowOff": "Off", // en
  "chatBackup.rowLast": "Last backup: {when}", // en
  "chatBackup.rowNone": "On, the first backup hasn’t finished", // en
  "chatBackup.offTitle": "Back up your chats", // en
  "chatBackup.offBody": "Get your messages back if you lose or change your phone, with no other device needed. Only your recovery key or passkey can open the backup. Parley can’t.", // en
  "chatBackup.turnOn": "Turn on backup", // en
  "chatBackup.onTitle": "Your chats are backed up", // en
  "chatBackup.noneYetTitle": "Backup is on", // en
  "chatBackup.noneYet": "The first backup hasn’t finished yet.", // en
  "chatBackup.lastBackup": "Last backup", // en
  "chatBackup.size": "Size", // en
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Made on this device", // en
  "chatBackup.madeOn": "Made on {device}", // en
  "chatBackup.otherDevice": "{device} makes your backups. Back up now to make them on this device instead.", // en
  "chatBackup.deviceGone": "The device that made your backups has signed out. Back up now to carry on from this device.", // en
  "chatBackup.olderOnServer": "Parley’s server lists an older backup than the last one this device made, so a new one is due now.", // en
  "chatBackup.backUpNow": "Back up now", // en
  "chatBackup.preparing": "Sealing your messages…", // en
  "chatBackup.backingUp": "Backing up… {percent}", // en
  "chatBackup.sent": "{size} sent, end-to-end encrypted", // en
  "chatBackup.finishing": "Finishing…", // en
  "chatBackup.doneToast": "Your chats are backed up.", // en
  "chatBackup.settings": "Back up", // en
  "chatBackup.frequency": "Back up automatically", // en
  "chatBackup.daily": "Daily", // en
  "chatBackup.dailySub": "Once a day, while Parley is open", // en
  "chatBackup.weekly": "Weekly", // en
  "chatBackup.weeklySub": "Once a week, while Parley is open", // en
  "chatBackup.monthly": "Monthly", // en
  "chatBackup.monthlySub": "Once a month, while Parley is open", // en
  "chatBackup.off": "Off", // en
  "chatBackup.offSub": "Only when you tap Back up now", // en
  "chatBackup.videos": "Include videos", // en
  "chatBackup.videosOn": "Videos play on a new phone", // en
  "chatBackup.videosOff": "Videos stay locked on a new phone", // en
  "chatBackup.wifi": "Back up on Wi-Fi only", // en
  "chatBackup.wifiOn": "Automatic backups wait for Wi-Fi", // en
  "chatBackup.wifiOff": "Automatic backups use mobile data too", // en
  "chatBackup.settingsNote": "A backup holds your messages’ text and the keys to your photos, videos and documents. The files themselves stay on Parley’s server, sealed, so a backup stays small.", // en
  "chatBackup.protection": "End-to-end encryption", // en
  "chatBackup.byKey": "Protected with a recovery key", // en
  "chatBackup.byKeySub": "Your 64-digit key opens it", // en
  "chatBackup.byPasskey": "Protected with a passkey", // en
  "chatBackup.byPasskeySub": "Your fingerprint, face or screen lock opens it", // en
  "chatBackup.protectionNote": "Parley can’t open your backup or reset its key. Without your key or passkey, the backup can’t be restored.", // en
  "chatBackup.changeTitle": "Change protection", // en
  "chatBackup.changeKey": "Change recovery key", // en
  "chatBackup.changeKeySub": "Get a new key. The old one stops working.", // en
  "chatBackup.usePasskey": "Use a passkey instead", // en
  "chatBackup.usePasskeySub": "Unlock it with your fingerprint, face or screen lock", // en
  "chatBackup.useKey": "Use a recovery key instead", // en
  "chatBackup.useKeySub": "A 64-digit key that works on any phone", // en
  "chatBackup.changeNote": "Your backup is sealed again right away. The old protection stops working once that’s done.", // en
  "chatBackup.restoreRow": "Restore from backup", // en
  "chatBackup.restoreRowSub": "Bring back messages from your backup on this device", // en
  "chatBackup.fileGroup": "Backup file", // en
  "chatBackup.fileRow": "Backup file", // en
  "chatBackup.turnOff": "Turn off backup", // en
  "chatBackup.turnOffSub": "Deletes your backup from Parley’s server", // en
  "chatBackup.turnOffTitle": "Turn off chat backup?", // en
  "chatBackup.turnOffBody": "Your backup is deleted from Parley’s server now. The messages on your devices stay.", // en
  "chatBackup.turnOffAction": "Turn off", // en
  "chatBackup.turnedOff": "Chat backup is off. Your backup was deleted.", // en
  "chatBackup.protectTitle": "Protect your backup", // en
  "chatBackup.protectBody": "Choose what opens your backup. Parley can’t open it, and can’t reset it for you.", // en
  "chatBackup.passkeyOption": "Passkey", // en
  "chatBackup.passkeyOptionSub": "Your fingerprint, face or screen lock. Best when your passkeys move with you to a new phone.", // en
  "chatBackup.passkeyNo": "This browser can’t lock a backup with a passkey.", // en
  "chatBackup.keyOption": "64-digit recovery key", // en
  "chatBackup.keyOptionSub": "Write it down or keep it in a password manager. Works on any phone.", // en
  "chatBackup.recommended": "Recommended", // en
  "chatBackup.continue": "Continue", // en
  "chatBackup.keyTitle": "Your recovery key", // en
  "chatBackup.keyBody": "Write it down or save it somewhere safe, away from this phone. You’ll need it to restore your chats, and Parley can’t show it again.", // en
  "chatBackup.keyAria": "Recovery key, 16 groups of 4 digits", // en
  "chatBackup.copy": "Copy", // en
  "chatBackup.copied": "Key copied. Paste it somewhere safe.", // en
  "chatBackup.download": "Save as file", // en
  "chatBackup.saved": "I’ve saved it", // en
  "chatBackup.group": "Group {n}", // en
  "chatBackup.groupDigits": "Group {n}: {digits}", // en
  "chatBackup.confirmTitle": "Confirm your key", // en
  "chatBackup.confirmBody": "Type groups {a} and {b} of your recovery key, so you know you have it.", // en
  "chatBackup.confirmWrong": "That doesn’t match your key. Check those two groups and try again.", // en
  "chatBackup.showAgain": "Show key", // en
  "chatBackup.confirm": "Turn on backup", // en
  "chatBackup.confirmChange": "Use the new key", // en
  "chatBackup.passkeyWaiting": "Use your passkey to lock the backup…", // en
  "chatBackup.passkeyName": "Chat backup", // en
  "chatBackup.keyFileTitle": "Parley chat backup: recovery key for @{handle}", // en
  "chatBackup.keyFileNote": "Keep this somewhere safe, away from your phone. It opens your chat backup, and Parley can’t reset it.", // en
  "chatBackup.restoreTitle": "Restore your chats", // en
  "chatBackup.restoreFrom": "Backup from {when}", // en
  "chatBackup.restoreSize": "{size}, made on {device}", // en
  "chatBackup.restoreBody": "Enter the recovery key you saved when you turned on backup.", // en
  "chatBackup.restorePasskeyBody": "This backup is locked with a passkey. Use it to restore your chats.", // en
  "chatBackup.keyLabel": "Recovery key", // en
  "chatBackup.keyPlaceholder": "64 digits", // en
  "chatBackup.keyCount": "{count} of 64 digits", // en
  "chatBackup.restore": "Restore", // en
  "chatBackup.restorePasskey": "Restore with passkey", // en
  "chatBackup.notNow": "Not now", // en
  "chatBackup.checking": "Checking your key…", // en
  "chatBackup.downloading": "{got} of {total}", // en
  "chatBackup.restoring": "Restoring… {percent}", // en
  "chatBackup.restoredTitle": "Chats restored", // en
  "chatBackup.restored_one": "{count} message came back from your backup.", // en
  "chatBackup.restored_other": "{count} messages came back from your backup.", // en
  "chatBackup.restoredNone": "Everything in your backup was already on this device.", // en
  "chatBackup.restoredNote": "A message that arrived after {when} shows “Waiting for this message” until you tap Ask again, so the sender’s phone sends it again.", // en
  "chatBackup.close": "Done", // en
  "chatBackup.unlockTitle": "Back up from this device", // en
  "chatBackup.unlockBody": "Enter your recovery key once, so this device can make your backups.", // en
  "chatBackup.unlockPasskeyBody": "Use your passkey once, so this device can make your backups.", // en
  "chatBackup.unlock": "Continue", // en
  "chatBackup.unlockPasskey": "Use passkey", // en
  "chatBackup.offerOther": "You can also approve this device on a phone or computer that’s signed in.", // en
  "import.auto": "Each chat in the file comes in at once. Parley finds your name in each one.", // en
  "import.source.whatsapp": "Pick the .zip or .txt you exported", // en
  "import.source.telegram": "Pick the result.json you exported", // en
  "chatBackup.downloaded": "Downloaded", // en
  "chats.callLogKeep": "Keep until deleted", // en
  "chats.callLogKeepSub": "Calls stay until you delete them.", // en
  "chats.callLogDay": "1 day", // en
  "chats.callLogDaySub": "Calls are deleted after a day.", // en
  "chats.callLogWeek": "1 week", // en
  "chats.callLogWeekSub": "Calls are deleted after a week.", // en
  "chats.callLogQuarter": "3 months", // en
  "chats.callLogQuarterSub": "Calls are deleted after three months.", // en
  "data.downloadAction": "Download", // en
  "data.started": "Download started", // en
  "data.preparing": "正在准备下载",
  "notify.status": "Status", // en
  "notify.statusSub": "Alerts when someone mentions you in a status update", // en
  "notify.outgoingSound": "Sound for outgoing messages", // en
  "notify.outgoingSoundSub": "Plays the chat’s tone when you send a message", // en
  "security.title": "Security", // en
  "security.notify": "Security notifications", // en
  "security.notifySub": "Alerts for new sign-ins aren’t sent yet. Your choice is saved for when they are.", // en
  "appearance.themeAuto": "Automatic", // en
  "appearance.themeNote": "Automatic follows your phone’s light or dark setting.", // en
};
