import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const zhCN: Translation<typeof en> = {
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
  "privacy.messagesQuestion": "谁可以给你发消息",
  "privacy.messagesNote": "无法给你发消息的人在尝试发起聊天时会收到提示。",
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
  "section.chatBackup": "聊天备份",
  "chatBackup.row": "聊天备份",
  "chatBackup.rowOff": "关闭",
  "chatBackup.rowLast": "上次备份：{when}",
  "chatBackup.rowNone": "已开启，首次备份尚未完成",
  "chatBackup.offTitle": "备份你的聊天",
  "chatBackup.offBody": "即使丢失或更换手机，也无需其他设备即可找回消息。只有你的恢复密钥或通行密钥能打开备份，Parley 无法打开。",
  "chatBackup.turnOn": "开启备份",
  "chatBackup.onTitle": "你的聊天已备份",
  "chatBackup.noneYetTitle": "备份已开启",
  "chatBackup.noneYet": "首次备份尚未完成。",
  "chatBackup.lastBackup": "上次备份",
  "chatBackup.size": "大小",
  "chatBackup.when": "{day} {time}",
  "chatBackup.madeHere": "在此设备上创建",
  "chatBackup.madeOn": "在 {device} 上创建",
  "chatBackup.otherDevice": "你的备份由 {device} 创建。立即备份，即可改为在此设备上创建。",
  "chatBackup.deviceGone": "创建备份的设备已退出登录。立即备份，即可在此设备上继续。",
  "chatBackup.olderOnServer": "Parley 服务器上的备份比此设备上次创建的备份更旧，因此现在需要进行一次新的备份。",
  "chatBackup.backUpNow": "立即备份",
  "chatBackup.preparing": "正在加密你的消息…",
  "chatBackup.backingUp": "正在备份… {percent}",
  "chatBackup.sent": "已发送 {size}，端到端加密",
  "chatBackup.finishing": "即将完成…",
  "chatBackup.doneToast": "你的聊天已备份。",
  "chatBackup.settings": "备份",
  "chatBackup.frequency": "自动备份",
  "chatBackup.daily": "每天",
  "chatBackup.dailySub": "在 Parley 打开时每天一次",
  "chatBackup.weekly": "每周",
  "chatBackup.weeklySub": "在 Parley 打开时每周一次",
  "chatBackup.monthly": "每月",
  "chatBackup.monthlySub": "在 Parley 打开时每月一次",
  "chatBackup.off": "关闭",
  "chatBackup.offSub": "仅在点击“立即备份”时",
  "chatBackup.videos": "包括视频",
  "chatBackup.videosOn": "视频可在新手机上播放",
  "chatBackup.videosOff": "视频在新手机上保持锁定",
  "chatBackup.wifi": "仅通过 Wi-Fi 备份",
  "chatBackup.wifiOn": "自动备份会等待连接 Wi-Fi",
  "chatBackup.wifiOff": "自动备份也会使用移动数据",
  "chatBackup.settingsNote": "备份包含消息文字以及照片、视频和文档的密钥。文件本身以加密形式保留在 Parley 服务器上，因此备份体积很小。",
  "chatBackup.protection": "端到端加密",
  "chatBackup.byKey": "使用恢复密钥保护",
  "chatBackup.byKeySub": "用你的 64 位密钥打开",
  "chatBackup.byPasskey": "使用通行密钥保护",
  "chatBackup.byPasskeySub": "用指纹、面容或屏幕锁打开",
  "chatBackup.protectionNote": "Parley 无法打开你的备份，也无法重置其密钥。没有密钥或通行密钥，就无法恢复备份。",
  "chatBackup.changeTitle": "更改保护方式",
  "chatBackup.changeKey": "更改恢复密钥",
  "chatBackup.changeKeySub": "获取新密钥。旧密钥将失效。",
  "chatBackup.usePasskey": "改用通行密钥",
  "chatBackup.usePasskeySub": "用指纹、面容或屏幕锁解锁",
  "chatBackup.useKey": "改用恢复密钥",
  "chatBackup.useKeySub": "可在任何手机上使用的 64 位密钥",
  "chatBackup.changeNote": "你的备份会立即重新加密。完成后，旧的保护方式将失效。",
  "chatBackup.restoreRow": "从备份恢复",
  "chatBackup.restoreRowSub": "在此设备上从备份找回消息",
  "chatBackup.fileGroup": "备份文件",
  "chatBackup.fileRow": "备份文件",
  "chatBackup.turnOff": "关闭备份",
  "chatBackup.turnOffSub": "从 Parley 服务器删除你的备份",
  "chatBackup.turnOffTitle": "要关闭聊天备份吗？",
  "chatBackup.turnOffBody": "你的备份将立即从 Parley 服务器删除。设备上的消息会保留。",
  "chatBackup.turnOffAction": "关闭",
  "chatBackup.turnedOff": "聊天备份已关闭，备份已删除。",
  "chatBackup.protectTitle": "保护你的备份",
  "chatBackup.protectBody": "选择用什么打开你的备份。Parley 无法打开它，也无法为你重置。",
  "chatBackup.passkeyOption": "通行密钥",
  "chatBackup.passkeyOptionSub": "指纹、面容或屏幕锁。如果你的通行密钥会随你同步到新手机，这是最佳选择。",
  "chatBackup.passkeyNo": "此浏览器无法使用通行密钥锁定备份。",
  "chatBackup.keyOption": "64 位恢复密钥",
  "chatBackup.keyOptionSub": "请抄写下来或存放在密码管理器中。可在任何手机上使用。",
  "chatBackup.recommended": "推荐",
  "chatBackup.continue": "继续",
  "chatBackup.keyTitle": "你的恢复密钥",
  "chatBackup.keyBody": "请抄写下来或保存在安全的地方，不要放在这部手机上。恢复聊天时需要用到它，Parley 无法再次显示。",
  "chatBackup.keyAria": "恢复密钥，16 组，每组 4 位数字",
  "chatBackup.copy": "复制",
  "chatBackup.copied": "密钥已复制。请粘贴到安全的地方。",
  "chatBackup.download": "保存为文件",
  "chatBackup.saved": "我已保存",
  "chatBackup.group": "第 {n} 组",
  "chatBackup.groupDigits": "第 {n} 组：{digits}",
  "chatBackup.confirmTitle": "确认你的密钥",
  "chatBackup.confirmBody": "输入恢复密钥的第 {a} 组和第 {b} 组，确认你已保存好密钥。",
  "chatBackup.confirmWrong": "与你的密钥不符。请检查这两组后重试。",
  "chatBackup.showAgain": "显示密钥",
  "chatBackup.confirm": "开启备份",
  "chatBackup.confirmChange": "使用新密钥",
  "chatBackup.passkeyWaiting": "请使用通行密钥锁定备份…",
  "chatBackup.passkeyName": "聊天备份",
  "chatBackup.keyFileTitle": "Parley 聊天备份：@{handle} 的恢复密钥",
  "chatBackup.keyFileNote": "请将此文件保存在安全的地方，不要放在手机上。它可以打开你的聊天备份，Parley 无法重置。",
  "chatBackup.restoreTitle": "恢复你的聊天",
  "chatBackup.restoreFrom": "{when}的备份",
  "chatBackup.restoreSize": "{size}，在 {device} 上创建",
  "chatBackup.restoreBody": "输入你开启备份时保存的恢复密钥。",
  "chatBackup.restorePasskeyBody": "此备份已用通行密钥锁定。请使用通行密钥恢复你的聊天。",
  "chatBackup.keyLabel": "恢复密钥",
  "chatBackup.keyPlaceholder": "64 位数字",
  "chatBackup.keyCount": "已输入 {count}/64 位",
  "chatBackup.restore": "恢复",
  "chatBackup.restorePasskey": "使用通行密钥恢复",
  "chatBackup.notNow": "以后再说",
  "chatBackup.checking": "正在检查你的密钥…",
  "chatBackup.downloading": "{got}/{total}",
  "chatBackup.restoring": "正在恢复… {percent}",
  "chatBackup.restoredTitle": "聊天已恢复",
  "chatBackup.restored_one": "已从备份中恢复 {count} 条消息。",
  "chatBackup.restored_other": "已从备份中恢复 {count} 条消息。",
  "chatBackup.restoredNone": "备份中的所有内容都已在此设备上。",
  "chatBackup.restoredNote": "{when}之后收到的消息会显示“正在等待此消息”，点击“再次请求”后，发送者的手机会重新发送。",
  "chatBackup.close": "完成",
  "chatBackup.unlockTitle": "从此设备备份",
  "chatBackup.unlockBody": "输入一次恢复密钥，此设备即可创建备份。",
  "chatBackup.unlockPasskeyBody": "使用一次通行密钥，此设备即可创建备份。",
  "chatBackup.unlock": "继续",
  "chatBackup.unlockPasskey": "使用通行密钥",
  "chatBackup.offerOther": "你也可以在已登录的手机或电脑上批准此设备。",
  "back": "返回设置",
  "title": "设置",
  "section.account": "账户",
  "section.privacy": "隐私",
  "section.devices": "已关联设备",
  "section.chats": "聊天",
  "section.notifications": "通知",
  "section.appearance": "外观",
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
  "home.accountSub": "个人资料、用户名、密码",
  "home.privacySub": "上次在线、已读回执",
  "home.devicesSub": "你在哪些地方登录",
  "home.chatsSub": "备份、记录、照片质量",
  "home.notificationsSub": "消息、群组和通话",
  "home.accessibilitySub": "主题、文字大小、语言",
  "home.helpSub": "常见问题、问题反馈、隐私",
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
  "twoStep.setupText": "将此密钥添加到身份验证器应用，然后输入其显示的六位数验证码。",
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
  "privacy.lastSeenNote": "选择“没有人”后，你也将看不到其他人的上次在线时间。",
  "privacy.photo": "头像",
  "privacy.photoQuestion": "谁可以看到你的头像",
  "privacy.about": "个性签名",
  "privacy.aboutQuestion": "谁可以看到你的个性签名",
  "privacy.groups": "群组",
  "privacy.groupsQuestion": "谁可以把你添加到群组",
  "privacy.groupsNote": "无法添加你的人可以改为向你发送加入链接。",
  "privacy.calls": "通话",
  "privacy.callFiltering": "陌生人来电",
  "privacy.callFilteringNote": "来自联系人的来电始终会响铃。",
  "privacy.filterNever": "照常响铃",
  "privacy.filterNeverSub": "任何可以呼叫你的人来电都会照常响铃。",
  "privacy.filterAsk": "询问来电原因",
  "privacy.filterAskSub": "响铃前，对方会先说明身份和来电原因。",
  "privacy.silenceCalls": "静音陌生来电",
  "privacy.silenceCallsSub": "这些来电不会响铃，并显示为未接来电。",
  "privacy.protectIp": "在通话中保护 IP 地址",
  "privacy.protectIpSub": "通话经由 Parley 中继，因此你的 IP 地址不会暴露。",
  "privacy.cameraEffects": "允许摄像头特效",
  "privacy.cameraEffectsSub": "视频通话中的滤镜和背景。",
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
  "chats.timerNote": "每个聊天都可以在其信息页面中更改自己的计时器。",
  "chats.archive": "归档",
  "chats.keepArchived": "保持聊天归档",
  "chats.keepArchivedOn": "新消息不会将其取消归档",
  "chats.keepArchivedOff": "新消息会将其重新放回列表",
  "chats.showUpdates": "显示动态",
  "chats.showUpdatesOn": "动态会显示在你的聊天列表中",
  "chats.showUpdatesOff": "动态已从你的聊天列表中隐藏",
  "chats.links": "链接",
  "chats.linkPreviews": "链接预览",
  "chats.linkPreviewsOn": "聊天中的网页链接显示卡片",
  "chats.linkPreviewsOff": "不显示卡片，也不为你发送的链接抓取内容",
  "chats.voiceTranscripts": "语音消息转写",
  "chats.voiceTranscriptsOn": "语音消息会附带文字版本一同发送。",
  "chats.voiceTranscriptsOff": "语音消息会在不附带文字版本的情况下发送。",
  "chats.voiceTranscriptsNote": "Chrome 和 Edge 会将音频发送到其语音识别服务。其他浏览器不会发送转写文字。",
  "chats.linkPreviewsNote": "Parley 服务器会抓取每个链接一次，以生成链接卡片。",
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
  "locked.note": "聊天锁会让聊天不显示在你的屏幕上，其提醒也不显示名称或内容。已锁定的聊天与其他所有聊天一样经过端到端加密；PIN 码只是在此设备上隐藏它们。",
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
  "notify.testAlert": "发送测试提醒",
  "notify.testAlertSub": "会向你的每台设备各发送一条",
  "notify.testAlertOff": "请先打开上方的提醒",
  "notify.testAlertSend": "发送",
  "notify.testSent": "测试提醒已发送，应会在几秒内送达。",
  "notify.testNone": "还没有设置提醒的设备。",
  "notify.testBody": "此设备上的提醒功能正常。",
  "notify.blocked": "已在浏览器的网站设置中被屏蔽",
  "notify.closedUnsupported": "此浏览器无法在 Parley 关闭时显示提醒",
  "notify.messages": "消息",
  "notify.messagesSub": "一对一聊天中的新消息",
  "notify.groups": "群组",
  "notify.groupsSub": "群组和公告中的新消息",
  "notify.calls": "通话",
  "notify.callsSub": "来电（语音和视频）",
  "clockOff": "你的设备时钟快了或慢了 {minutes} 分钟，因此你发送的消息时间可能不准确。请在设备设置中开启自动设置日期和时间。",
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
  "appLock.biometric": "使用指纹或人脸解锁",
  "appLock.useBiometric": "使用指纹或人脸",
  "appLock.biometricReason": "解锁 Parley",
  "import.media.clear": "清空媒体文件",
  "import.media.clearTitle": "要从所有设备中删除媒体吗？",
  "import.media.clearText": "此聊天中的图片、视频和文件将从所有设备中移除，消息会保留。",
  "import.media.clearConfirm": "清空媒体文件",
  "import.media.cleared": "媒体已删除",
  "chats.callLog": "通话记录",
  "chats.fullQuality": "以原画质发送照片",
  "chats.fullQualitySub": "照片保留原有尺寸和细节",
  "chats.callLogOff": "通话记录会一直保留，直到你将其删除",
  "chats.callLogOn": "通话记录将在 {length} 后删除",
  "chats.callLogNote": "较早的通话记录会自动删除。",
  "notify.reactions": "反应",
  "notify.reactionsSub": "有人回应你的消息时",
  "notify.previews": "显示预览",
  "notify.previewsSub": "在提醒中显示新消息的文字内容",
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
  "tone.silent": "静音",
  "tone.silentHint": "无声音",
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
  "storage.note": "聊天保存在 Parley 服务器上，因此你登录的每台设备都会显示它们。",
  "storage.sent": "已发送",
  "storage.received": "已接收",
  "storage.mediaSent": "已发送的照片、视频、语音和文件",
  "storage.mediaReceived": "已接收的照片、视频、语音和文件",
  "storage.lessData": "通话少用流量",
  "storage.lessDataOn": "较低画质，少用流量",
  "storage.lessDataOff": "原画质",
  "storage.lessDataNote": "降低通话质量，减少通话的移动数据用量。",
  "storage.usage": "网络用量",
  "storage.usageNote": "自 {date} 起统计。不包括通话。",
  "storage.resetUsage": "重置统计",
  "storage.power": "省电模式",
  "storage.powerOff": "关闭",
  "storage.powerOn": "On",
  "storage.powerAuto": "自动",
  "storage.powerNote": "停止大部分动画和图片，让 Parley 更省电。",
  "storage.powerAutoNote": "未充电且电量低于 {percent} 时自动开启。",
  "storage.powerAutoNow": "当前已开启：电量为 {percent}。",
  "storage.powerAutoUnknown": "此浏览器无法提供电量信息，因此“自动”在这里保持关闭。",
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
  "help.setupSub": "你的名字和照片、要导入的聊天以及提醒",
  "help.shortcutsSub": "搜索、新建聊天、已归档、发送",
  "help.questions": "常见问题",
  "help.q1": "如何找到某人？",
  "help.a1": "点按“聊天”中的撰写按钮，然后按姓名、用户名或电话号码搜索。只有拥有 Parley 账户的人才会显示出来。",
  "help.q2": "如何创建群组？",
  "help.a2": "点按撰写按钮，选择“新建群组”，选择成员，然后为群组命名。",
  "help.q3": "什么是社区？",
  "help.a3": "社区包含一个仅由管理员发布内容的公告频道，以及其成员创建的所有群组。在“社区”中加入即可。",
  "help.q4": "定时通话如何运作？",
  "help.a4": "打开“通话”并点按“安排”，或在某人的信息页面中点按“安排”。选择对象、日期和时间。Parley 会提前五分钟提醒你，通话可从“即将进行”下的卡片开始。",
  "help.q5": "群通话如何运作？",
  "help.a5": "在群组中点按通话按钮。语音或视频通话会呼叫群组中所有有空的人；语音聊天不会呼叫任何人，其他人可随时加入。群组中的任何人都可以通过聊天顶部的横幅加入正在进行的通话。最多 64 人。",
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
  "privacy.seenNote": "“我的联系人”是指与你聊过天或通过电话的人。",
  "privacy.everyoneSub": "Parley 上的任何人",
  "privacy.contactsSub": "你与之聊过天或通过话的人",
  "privacy.hiddenSub": "对所有人隐藏",
  "privacy.noAddSub": "没有人可以将你添加到群组",
  "privacy.photoNote": "无法看到你头像的人将看到你的姓名首字母。",
  "privacy.blockedTitle": "已屏蔽",
  "privacy.blockedNote": "被屏蔽的人无法给你发消息、打电话或查看你的个人资料。",
  "privacy.howToBlock": "若要屏蔽某人，请打开其聊天信息。",
  "privacy.unblock": "取消屏蔽",
  "privacy.unblockName": "取消屏蔽 {name}",
  "notify.style": "提醒样式",
  "home.invite": "邀请朋友",
  "home.inviteSub": "把 Parley 的链接发给别人",
  "home.inviteText": "来 Parley 和我一起聊天吧",
  "help.feedbackSub": "告诉团队哪些地方好用，哪些不好用",
  "help.privacy": "隐私政策",
  "help.privacySub": "Parley 如何处理你的数据",
  "section.manageStorage": "管理存储空间",
  "home.storageMediaSub": "存储、下载",
  "chats.fullQualityHdNote": "关闭时，照片会在发送前压缩。",
  "storage.device": "此设备",
  "storage.manage": "管理存储空间",
  "storage.manageSub": "此设备上有 {size} 的媒体",
  "storage.manageSubNone": "此设备上还没有保存媒体",
  "storage.network": "网络",
  "autoDownload.title": "媒体自动下载",
  "autoDownload.mobile": "使用移动数据时",
  "autoDownload.wifi": "连接 Wi-Fi 时",
  "autoDownload.none": "不下载媒体",
  "autoDownload.all": "所有媒体",
  "autoDownload.photos": "照片",
  "autoDownload.audio": "音频",
  "autoDownload.videos": "视频",
  "autoDownload.documents": "文档",
  "autoDownload.audioSub": "语音消息和音频文件",
  "autoDownload.documentsSub": "保存在此设备上，可立即打开",
  "autoDownload.note": "你自己的媒体始终显示。电脑始终视为 Wi-Fi。",
  "autoDownload.sheetNote": "勾选的内容会在此网络下自动下载，其他内容需点击后下载。",
  "quality.title": "媒体上传质量",
  "quality.row": "照片和视频",
  "quality.standard": "标准画质",
  "quality.standardSub": "文件更小，发送更快，最适合移动数据",
  "quality.hd": "高清画质",
  "quality.hdSub": "更清晰，文件约大四倍",
  "quality.note": "每张照片和每个视频仍可单独选择：发送前点击“高清”即可。",
  "manage.onDevice": "此设备上的媒体",
  "manage.legendMedia": "媒体",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "此浏览器为 Parley 分配的存储空间：媒体 {media}，其他数据 {other}，可用 {free}",
  "manage.honest": "在这里删除只会释放此设备上的空间。打开文件时会重新下载。",
  "manage.review": "查看并删除项目",
  "manage.large": "大于 5 MB",
  "manage.chats": "聊天",
  "manage.statuses": "动态",
  "manage.other": "Other media",
  "manage.otherSub": "来自此浏览器最近未打开的聊天",
  "manage.count_one": "{count} 个文件 · {size}",
  "manage.count_other": "{count} 个文件 · {size}",
  "manage.files_one": "{count} 个文件",
  "manage.files_other": "{count} 个文件",
  "manage.emptyTitle": "这里还没有保存任何内容",
  "manage.emptyText": "你打开过的媒体会保存在此设备上，因此不会重复下载。",
  "manage.sort": "排序",
  "manage.largest": "最大",
  "manage.newest": "最新",
  "manage.selectAll": "全选",
  "manage.selectNone": "全不选",
  "manage.selected_one": "已选择 {count} 个 · {size}",
  "manage.selected_other": "已选择 {count} 个 · {size}",
  "manage.delete": "从此设备删除",
  "manage.deleteTitle_one": "要从此设备删除 {count} 个文件吗？",
  "manage.deleteTitle_other": "要从此设备删除 {count} 个文件吗？",
  "manage.deleteBody": "它们仍保留在聊天中。打开时会从 Parley 服务器重新下载。",
  "manage.freeUp": "释放空间",
  "manage.freeUpTitle": "要释放 {size} 吗？",
  "manage.freeUpBody": "消息会保留。此聊天的照片、视频、语音消息和文档将从此设备移除，打开时会重新下载。",
  "manage.freed": "已释放 {size}",
  "manage.pick": "选择 {name}",
  "manage.chatEmpty": "此设备上没有来自此聊天的内容",
  "manage.back": "返回“管理存储空间”",
  "manage.file": "文件",
  "section.payments": "付款",
  "home.paymentsSub": "用于收款请求的 UPI ID",
  "payments.yourId": "你的 UPI ID",
  "payments.idLabel": "UPI ID",
  "payments.idPlaceholder": "yourname@bank",
  "payments.idInvalid": "请输入 UPI ID，格式如 name@bank。",
  "payments.nameLabel": "向付款人显示的名称",
  "payments.sealedNote": "仅为你自己的设备加密。其他人只能在你发给他们的付款卡片上看到。",
  "payments.saved": "UPI ID 已保存",
  "payments.cantSave": "此设备暂时无法保存。请在你的其他设备上打开 Parley，然后重试。",
  "payments.emptyTitle": "添加你的 UPI ID",
  "payments.emptyBody": "这样别人就能通过收款请求，在他们自己的 UPI 应用中向你付款。它仅为你的设备加密，其他人只能在你发送的卡片上看到。",
  "payments.add": "添加 UPI ID",
  "payments.change": "更改 UPI ID",
  "payments.shownAs": "显示为 {name}",
  "payments.idNote": "你发送的收款请求会附带此 UPI ID，加密在卡片中。",
  "payments.showQr": "显示我的 UPI 二维码",
  "payments.showQrSub": "任何人扫码即可向你付款",
  "payments.qrLabel": "向 {name} 付款的 UPI 二维码",
  "payments.qrScan": "使用任意 UPI 应用扫码付款",
  "payments.remove": "移除 UPI ID",
  "payments.removeTitle": "要移除你的 UPI ID 吗？",
  "payments.removeBody": "它将从你的所有设备中移除。已发送的卡片仍保留其中的 UPI ID。",
  "payments.lockedTitle": "已保存在你的其他设备上",
  "payments.lockedSub": "已加密，只有你的设备能读取",
  "payments.lockedNote": "当你的其他已打开 Parley 的设备向此设备发送密钥后，它就会显示在这里。",
  "payments.lockedForm": "你保存的 UPI ID 是为你的其他设备加密的，暂时无法在这里读取。请在其中一台设备上打开 Parley，或在这里输入。",
  "payments.howTitle": "付款功能说明",
  "payments.how1": "在聊天中选择“附件”→“付款”，即可向他人收款、在群组中分账或向他人付款。点击“使用 UPI 付款”会打开付款人自己的 UPI 应用并自动填好金额；在电脑上则会显示 UPI 二维码供扫码。",
  "payments.how2": "Parley 不会转移资金，也无法看到付款情况。“我已付款”和“已收到”只是大家在卡片上点击的状态，请以你的 UPI 应用或银行记录为准。",
  "payments.how3": "卡片经过端到端加密：服务器永远看不到金额、备注或任何人的 UPI ID。",
  "import.auto": "文件中的每个聊天都会一次性导入。Parley 会在每个聊天中找出你的名字。",
  "import.source.whatsapp": "选择你导出的 .zip 或 .txt 文件",
  "import.source.telegram": "选择你导出的 result.json 文件",
  "chatBackup.downloaded": "已下载",
  "chats.callLogKeep": "保留至删除",
  "chats.callLogKeepSub": "通话记录会一直保留，直到你删除。",
  "chats.callLogDay": "1 天",
  "chats.callLogDaySub": "通话记录会在一天后删除。",
  "chats.callLogWeek": "1 周",
  "chats.callLogWeekSub": "通话记录会在一周后删除。",
  "chats.callLogQuarter": "3 个月",
  "chats.callLogQuarterSub": "通话记录会在三个月后删除。",
  "data.downloadAction": "下载",
  "data.started": "已开始下载",
  "data.preparing": "正在准备下载",
  "notify.status": "动态",
  "notify.statusSub": "有人在动态中提到你时提醒",
  "notify.outgoingSound": "发送消息提示音",
  "notify.outgoingSoundSub": "发送消息时播放该聊天的提示音",
  "security.title": "安全",
  "security.notify": "安全通知",
  "appearance.themeAuto": "自动",
  "appearance.themeNote": "“自动”会跟随手机的浅色或深色模式设置。",
  "security.notifyOn": "当你的账号在新设备上登录时，在你的其他设备上收到提醒。",
  "security.alertTitle": "你的账号有新的登录",
  "security.alertBody": "{device}。如果不是你本人操作，请在“设置 → 已关联设备”中将其退出登录。",
  "strict.group": "严格模式",
  "strict.title": "严格模式",
  "strict.sub": "最严格的隐私与安全",
  "strict.onSub": "只有联系人能联系你",
  "strict.offNote": "适合可能成为攻击目标的人：记者、社会活动人士、公众人物，或正在遭受骚扰的人。",
  "strict.onNote": "开启期间，它更改的设置会被锁定。关闭后将恢复原样。",
  "strict.held": "此项由严格模式设置。关闭严格模式后才能更改。",
  "strict.heldShort": "严格模式开启期间为关闭",
  "strict.askTitle": "要开启严格模式吗？",
  "strict.askBody": "堵住陌生人用来诈骗和植入间谍软件的途径。",
  "strict.lineMessages": "只有联系人能给你发消息",
  "strict.lineProfile": "只有联系人能看到你的最后上线、头像和简介",
  "strict.lineGroups": "只有联系人能把你加进群组",
  "strict.lineCalls": "陌生人的来电不会响铃",
  "strict.lineIp": "通话经由 Parley 中继，隐藏你的 IP",
  "strict.lineLinks": "不显示链接预览",
  "strict.lineAlerts": "安全通知保持开启",
  "strict.askNote": "随时关闭，一切恢复原样。",
  "strict.turnOn": "开启",
  "strict.turnedOn": "严格模式已开启",
  "strict.turnedOff": "严格模式已关闭。你的设置已恢复原样。",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.directoryTitle": "A key you don’t know is listed for your account", // en
  "security.directoryBody": "Parley’s key directory lists a key for your account that isn’t one of your devices. Check Settings → Linked devices and sign out any you don’t recognise.", // en
  "security.directoryCheckTitle": "Your account’s keys couldn’t be confirmed", // en
  "security.directoryCheckBody": "Parley’s key directory showed this device something that doesn’t add up. Compare safety numbers in person before you share anything private.", // en
  "section.family": "Family", // en
  "home.familySub": "Supervise a teen’s account, or join a family", // en
  "home.familySupervising": "Supervising {name}", // en
  "home.familySupervisingMany_one": "Supervising {count} account", // en
  "home.familySupervisingMany_other": "Supervising {count} accounts", // en
  "home.familySupervisedBy": "Supervised by {name}", // en
  "home.familyWaiting": "Waiting for {name} to confirm", // en
  "family.alertTitle": "Family", // en
  "family.intro.title": "Family supervision", // en
  "family.intro.text": "A parent or carer can choose who reaches a teen on Parley. Messages stay end-to-end encrypted: nobody in the family can read them, and neither can Parley.", // en
  "family.start.group": "Get started", // en
  "family.start.supervise": "Supervise a teen’s account", // en
  "family.start.superviseSub": "Show a code for your teen to enter on their phone", // en
  "family.start.join": "Join a family", // en
  "family.start.joinSub": "Enter the code from your parent or carer", // en
  "family.sees.title": "What a parent sees", // en
  "family.sees.groups": "When the teen joins or leaves a group, and how many people are in it", // en
  "family.sees.size": "When a group the teen is in reaches 30, 100 or 250 people", // en
  "family.sees.requests": "When the teen gets a message request, but not who it’s from", // en
  "family.sees.approve": "Who wants to message the teen or add them to a group, if the parent chose to say yes or no to those", // en
  "family.never.title": "What a parent never sees", // en
  "family.never.messages": "Messages, photos, voice notes, calls or status updates", // en
  "family.never.who": "Who the teen talks to", // en
  "family.never.groups": "Group names, or who is in them", // en
  "family.never.note": "Parley can’t read messages either: they’re end-to-end encrypted. Every alert the parent gets also shows to the teen, in their chat with each other.", // en
  "family.code.title": "Supervise a teen’s account", // en
  "family.code.making": "Making a code…", // en
  "family.code.label": "Family code {digits}", // en
  "family.code.qr": "QR code for joining {name}’s family", // en
  "family.code.orType": "Or type this code on their phone", // en
  "family.code.until": "Works until {time}", // en
  "family.code.step1": "On your teen’s phone, open Parley and go to Settings → Family.", // en
  "family.code.step2": "Tap Join a family, then scan this code or type the six digits.", // en
  "family.code.step3": "They see your name and exactly what you can see, and say yes. Then you confirm here.", // en
  "family.code.expiredTitle": "This code has run out", // en
  "family.code.expiredText": "Codes work for 15 minutes. Make a new one when your teen is ready.", // en
  "family.code.new": "New code", // en
  "family.code.failed": "Couldn’t make a code", // en
  "family.confirm.title": "{name} entered your code", // en
  "family.confirm.text": "Confirm only if this is your teen’s account. Next you choose who can reach them.", // en
  "family.confirm.yes": "Confirm", // en
  "family.confirm.no": "Not my teen", // en
  "family.confirm.done": "You now supervise {name}’s account", // en
  "family.confirm.declined": "Done. {name} isn’t linked to you.", // en
  "family.join.title": "Join a family", // en
  "family.join.enter": "Enter the six-digit code from your parent or carer.", // en
  "family.join.codeLabel": "Family code", // en
  "family.join.continue": "Continue", // en
  "family.join.scan": "Scan their code", // en
  "family.join.type": "Type the code instead", // en
  "family.join.pointCamera": "Point your camera at the code on their phone", // en
  "family.join.who": "{name} will supervise your account", // en
  "family.join.can": "{name} will be able to", // en
  "family.join.canRules": "Choose who can message you and who can add you to groups", // en
  "family.join.canApps": "Turn channels and Meet people on or off, and set quiet hours", // en
  "family.join.canAlerts": "Get the alerts below. You’ll see each one too.", // en
  "family.join.cant": "{name} won’t be able to read your messages or see who you talk to.", // en
  "family.join.leave": "You can ask to end it at any time. It ends 7 days later, or sooner if {name} agrees.", // en
  "family.join.yes": "Join", // en
  "family.join.joining": "Joining…", // en
  "family.join.sent": "Now {name} confirms on their phone", // en
  "family.join.back": "Use another code", // en
  "family.pending.title": "Waiting for {name}", // en
  "family.pending.text": "{name} confirms on their phone. Nothing changes until they do.", // en
  "family.pending.cancel": "Cancel", // en
  "family.pending.cancelled": "Cancelled. You’re not in a family.", // en
  "family.teen.title": "Your account is supervised by {name}", // en
  "family.teen.since": "Since {date}", // en
  "family.teen.setTitle": "What {name} has set", // en
  "family.teen.messages": "Who can message you", // en
  "family.teen.groups": "Who can add you to groups", // en
  "family.teen.channels": "Channels", // en
  "family.teen.meet": "Meet people", // en
  "family.teen.profile": "Who sees your status, photo, about and last seen", // en
  "family.teen.quiet": "Quiet hours", // en
  "family.teen.media": "Media from people who aren’t your contacts", // en
  "family.teen.mediaValue": "Waits for you to tap it", // en
  "family.teen.lockedNote": "These stay as {name} set them while you’re supervised. Ask them if you’d like one changed.", // en
  "family.teen.messagesContacts": "Your contacts", // en
  "family.teen.messagesApprove": "Your contacts, and people {name} says yes to", // en
  "family.teen.groupsContacts": "Your contacts", // en
  "family.teen.groupsApprove": "Only with {name}’s yes", // en
  "family.teen.groupsNobody": "Nobody. Invite links still work.", // en
  "family.teen.profileContacts": "Your contacts", // en
  "family.teen.profileNobody": "Nobody", // en
  "family.teen.sees.title": "What {name} sees", // en
  "family.teen.sees.groups": "When you join or leave a group, and how many people are in it", // en
  "family.teen.sees.size": "When a group you’re in reaches 30, 100 or 250 people", // en
  "family.teen.sees.requests": "When you get a message request, but not who it’s from", // en
  "family.teen.sees.approve": "Who wants to message you or add you to a group, so they can say yes or no", // en
  "family.teen.never.title": "What {name} never sees", // en
  "family.teen.never.messages": "Your messages, photos, voice notes, calls or status updates", // en
  "family.teen.never.who": "Who you talk to", // en
  "family.teen.never.groups": "Group names, or who is in them", // en
  "family.teen.never.note": "Parley can’t read your messages either. Every alert {name} gets also shows to you, in your chat with them.", // en
  "family.teen.askEnd": "Ask to end supervision", // en
  "family.teen.askEndSub": "{name} is told. It ends after 7 days, or sooner if they agree.", // en
  "family.teen.askEndTitle": "Ask to end supervision?", // en
  "family.teen.askEndBody": "{name} will be told. Supervision ends on {date}, or sooner if they agree. You can change your mind until then.", // en
  "family.teen.askEndAction": "Ask to end", // en
  "family.teen.asked": "{name} was told", // en
  "family.teen.ending": "Supervision ends on {date}", // en
  "family.teen.endingSub": "Or sooner, if {name} agrees.", // en
  "family.teen.keep": "Keep supervision", // en
  "family.teen.kept": "Supervision stays on. {name} was told.", // en
  "family.on": "On", // en
  "family.off": "Off", // en
  "family.quiet.span": "{from} to {to}", // en
  "family.setBy": "Set by {name}", // en
  "family.held": "{name} set this in Family. Ask them if you’d like it changed.", // en
  "family.quietRow": "Quiet hours", // en
  "family.quietRowSub": "{span}, set by {name}. Only {name}’s calls ring then.", // en
  "family.parent.pick": "Whose account", // en
  "family.parent.since": "Supervised since {date}", // en
  "family.parent.reach": "Who can reach {name}", // en
  "family.parent.messages": "Who can message {name}", // en
  "family.parent.groups": "Who can add {name} to groups", // en
  "family.parent.messagesContacts": "Contacts only", // en
  "family.parent.messagesContactsSub": "People {name} doesn’t know can’t start a chat", // en
  "family.parent.messagesApprove": "Contacts, and people you say yes to", // en
  "family.parent.messagesApproveSub": "Someone new waits for your yes before {name} sees anything from them", // en
  "family.parent.groupsContacts": "Contacts only", // en
  "family.parent.groupsContactsSub": "Only people {name} knows can add them", // en
  "family.parent.groupsApprove": "Ask me first", // en
  "family.parent.groupsApproveSub": "Each time someone adds {name} to a group, you say yes or no", // en
  "family.parent.groupsNobody": "Nobody", // en
  "family.parent.groupsNobodySub": "{name} can still join with an invite link someone sends them", // en
  "family.parent.use": "What {name} can use", // en
  "family.parent.channels": "Channels", // en
  "family.parent.channelsSub": "Following public channels", // en
  "family.parent.meet": "Meet people", // en
  "family.parent.meetSub": "Finding, and being found by, people they don’t know", // en
  "family.parent.profile": "Who sees their status, photo, about and last seen", // en
  "family.parent.profileContacts": "Contacts only", // en
  "family.parent.profileContactsSub": "Anyone else sees only their name", // en
  "family.parent.profileNobody": "Nobody", // en
  "family.parent.profileNobodySub": "No one sees their status, photo, about or last seen", // en
  "family.parent.profileGroup": "Profile", // en
  "family.parent.quiet": "Quiet hours", // en
  "family.parent.quietSub": "No alerts on {name}’s phone between these times. Your calls still ring.", // en
  "family.parent.quietFrom": "From", // en
  "family.parent.quietTo": "To", // en
  "family.parent.quietNote": "On {name}’s own clock, wherever they are.", // en
  "family.parent.media": "Media from people they don’t know", // en
  "family.parent.mediaSub": "Photos, videos and files from people who aren’t {name}’s contacts wait for a tap. Always on.", // en
  "family.parent.waiting": "Waiting for you", // en
  "family.parent.askMessage": "Wants to message {name}", // en
  "family.parent.askGroup_one": "Wants to add {name} to a group of {count} person", // en
  "family.parent.askGroup_other": "Wants to add {name} to a group of {count} people", // en
  "family.parent.askNote": "You see who is asking, so you can decide. You never see what they wrote.", // en
  "family.parent.allow": "Say yes", // en
  "family.parent.decline": "Say no", // en
  "family.parent.allowLabel": "Say yes to {name}", // en
  "family.parent.declineLabel": "Say no to {name}", // en
  "family.parent.allowedMessage": "Done. {name} sees it in their message requests.", // en
  "family.parent.allowedGroup": "Done. {name} is in the group now.", // en
  "family.parent.declined": "Done. {name} won’t see it.", // en
  "family.parent.endAsked": "{name} asked to end supervision", // en
  "family.parent.endAskedSub": "It ends on {date}. You can agree and end it now.", // en
  "family.parent.agree": "End it now", // en
  "family.parent.end": "Stop supervising", // en
  "family.parent.endTitle": "Stop supervising {name}?", // en
  "family.parent.endBody": "Their settings stay as they are now, and become theirs to change. You’ll both be told.", // en
  "family.parent.endAction": "Stop supervising", // en
  "family.parent.ended": "You no longer supervise {name}’s account", // en
  "family.parent.another": "Supervise another account", // en
  "family.parent.anotherSub": "Each teen has their own settings", // en
  "family.channelsOff.title": "Channels are off", // en
  "family.channelsOff.text": "{name} turned off channels for your account in Family. You can ask them about it.", // en
  "family.meetOff.title": "Meet people is off", // en
  "family.meetOff.text": "{name} turned off Meet people for your account, so people you don’t know can’t find you here.", // en
  "chats.voiceTranscriptsNoteLocal": "Your voice messages are written down on this device. The recording doesn’t leave it.", // en
  "chats.voiceTranscriptsNoteSoon": "This browser can write {language} down on this device once it has downloaded it, which starts with your next voice message. Until then, its speech service hears each recording: Chrome sends it to Google, and Edge to Microsoft.", // en
  "chats.voiceTranscriptsNoteService": "To write a voice message down, this browser’s speech service hears the recording: Chrome sends it to Google, and Edge to Microsoft.", // en
  "chats.voiceTranscriptsNoteNone": "This browser can’t write voice messages down, so they’re sent without words.", // en
  "section.business": "Business tools", // en
  "home.businessSub": "Profile, hours, catalogue, labels", // en
  "home.businessOn": "On · {category}", // en
  "business.introTitle": "Parley for business", // en
  "business.introBody": "Everything a small shop needs, free: a business profile, opening hours, greeting and away notes, quick replies, labels and a catalogue. No fees per message, no ads, and your chats stay end-to-end encrypted.", // en
  "business.account": "Business account", // en
  "business.accountOn": "Customers see your business profile and the Business mark", // en
  "business.accountOff": "Turn on to use the tools below", // en
  "business.turnedOn": "Business tools are on", // en
  "business.turnedOff": "Business tools are off. Your profile is kept for when you turn them back on.", // en
  "business.cantLoad": "Business tools didn’t load. Check your connection and try again.", // en
  "business.profileTitle": "Business profile", // en
  "business.profileNote": "Your business profile is public: anyone on Parley who can see you can read it, as they can your name and photo.", // en
  "business.category": "Category", // en
  "business.description": "Description", // en
  "business.descriptionHint": "What you sell or do, in a line or two", // en
  "business.address": "Address", // en
  "business.addressHint": "Where customers can find you", // en
  "business.website": "Website", // en
  "business.websiteHint": "shop.example.com", // en
  "business.email": "Email", // en
  "business.emailHint": "orders@example.com", // en
  "business.notSet": "Not set", // en
  "business.saved": "Saved", // en
  "business.hoursTitle": "Opening hours", // en
  "business.hoursRow": "Hours", // en
  "business.hoursNone": "Not set, so customers never see you as closed", // en
  "business.hoursSummary": "{state} · {when}", // en
  "business.hoursSetHint": "While you’re closed, your away note shows by itself.", // en
  "business.hoursZone": "Time zone", // en
  "business.hoursZoneHint": "Your hours are kept in this time zone, so customers anywhere see when you’re open.", // en
  "business.hoursOpen": "Opens", // en
  "business.hoursClose": "Closes", // en
  "business.hoursOpenOn": "Opens on {day}", // en
  "business.hoursCloseOn": "Closes on {day}", // en
  "business.hoursAllDay": "Open 24 hours", // en
  "business.hoursClosed": "Closed", // en
  "business.hoursDay": "Open on {day}", // en
  "business.hoursPastMidnight": "Closes after midnight", // en
  "business.hoursSaved": "Opening hours saved", // en
  "business.hoursCleared": "Opening hours removed", // en
  "business.hoursRemove": "Remove opening hours", // en
  "business.hoursNoneOpen": "Open at least one day, or remove your opening hours.", // en
  "business.notesTitle": "Messages to customers", // en
  "business.notesNote": "These show in your customers’ own app. Nothing is sent as a message, so your chats stay end-to-end encrypted.", // en
  "business.greeting": "Greeting", // en
  "business.greetingSub": "Shows at the top of a new chat with you", // en
  "business.greetingPlaceholder": "Hi! Thanks for getting in touch. How can we help?", // en
  "business.away": "Away note", // en
  "business.awaySub": "Shows above the message box while you’re closed", // en
  "business.awayPlaceholder": "We’re closed right now. We’ll reply as soon as we open.", // en
  "business.awayNow": "Away now", // en
  "business.awayNowSub": "Show your away note now, whatever your hours say", // en
  "business.awayNowNeedsNote": "Write an away note first, then turn on Away now.", // en
  "business.toolsTitle": "Tools", // en
  "business.quickReplies": "Quick replies", // en
  "business.quickRepliesSub": "Type / in a chat to use one", // en
  "business.labels": "Labels", // en
  "business.labelsSub": "Sort your chats: New customer, Paid…", // en
  "business.catalogue": "Catalogue", // en
  "business.catalogueSub": "Show what you sell, and send it into any chat", // en
  "business.preview": "See your profile as customers do", // en
  "business.previewTitle": "Your business profile", // en
  "business.free": "Free for every business. No fees per message, no paid badges, no ads.", // en
  "business.category.shop": "Shop", // en
  "business.category.food": "Food and drink", // en
  "business.category.grocery": "Grocery", // en
  "business.category.clothing": "Clothing and shoes", // en
  "business.category.beauty": "Beauty, salon and spa", // en
  "business.category.health": "Health and medical", // en
  "business.category.education": "Education and tuition", // en
  "business.category.professional": "Professional services", // en
  "business.category.home": "Home services and repairs", // en
  "business.category.auto": "Cars and bikes", // en
  "business.category.travel": "Travel and hotels", // en
  "business.category.events": "Events and photography", // en
  "business.category.tech": "Phones, computers and electronics", // en
  "business.category.other": "Other business", // en
  "business.quick.title": "Quick replies", // en
  "business.quick.empty": "No quick replies yet. Save the answers you give most, then type / in any chat to send one.", // en
  "business.quick.add": "New quick reply", // en
  "business.quick.edit": "Edit quick reply", // en
  "business.quick.shortcut": "Shortcut", // en
  "business.quick.shortcutHint": "Letters and numbers, no spaces", // en
  "business.quick.text": "Reply", // en
  "business.quick.delete": "Delete quick reply", // en
  "business.quick.taken": "Another quick reply already has this shortcut.", // en
  "business.quick.limit": "You can save up to {max} quick replies.", // en
  "business.quick.defaultThanks": "Thank you for your order! We’ll let you know as soon as it’s ready.", // en
  "business.quick.defaultShortcut": "thanks", // en
  "business.quick.saved": "Quick reply saved", // en
  "business.quick.deleted": "Quick reply deleted", // en
  "business.labels.title": "Labels", // en
  "business.labels.hint": "Put labels on chats from a chat’s menu or its info, then filter by them in Chats.", // en
  "business.labels.add": "New label", // en
  "business.labels.edit": "Edit label", // en
  "business.labels.name": "Label name", // en
  "business.labels.color": "Colour", // en
  "business.labels.colorName": "Colour {n}", // en
  "business.labels.delete": "Delete label", // en
  "business.labels.deleteTitle": "Delete this label?", // en
  "business.labels.deleteBody": "It comes off every chat it’s on. The chats stay as they are.", // en
  "business.labels.chats_one": "{count} chat", // en
  "business.labels.chats_other": "{count} chats", // en
  "business.labels.limit": "You can have up to {max} labels.", // en
  "business.labels.empty": "No labels yet.", // en
  "business.labels.default.newCustomer": "New customer", // en
  "business.labels.default.newOrder": "New order", // en
  "business.labels.default.pendingPayment": "Pending payment", // en
  "business.labels.default.paid": "Paid", // en
  "business.labels.default.orderComplete": "Order complete", // en
  "business.items.title": "Catalogue", // en
  "business.items.empty": "Add what you sell: a photo, a name and a price. Customers see it on your profile, and you can send any item into a chat.", // en
  "business.items.add": "Add item", // en
  "business.items.edit": "Edit item", // en
  "business.items.count": "{count} of {max}", // en
  "business.items.photos": "Photos", // en
  "business.items.addPhoto": "Add photo", // en
  "business.items.removePhoto": "Remove photo", // en
  "business.items.photosHint": "Up to {max} photos. The first one shows in your catalogue.", // en
  "business.items.name": "Name", // en
  "business.items.price": "Price", // en
  "business.items.priceHint": "Leave empty to show no price", // en
  "business.items.currency": "Currency", // en
  "business.items.description": "Description", // en
  "business.items.link": "Link", // en
  "business.items.linkHint": "A web page for this item, if it has one", // en
  "business.items.delete": "Remove from catalogue", // en
  "business.items.deleteTitle": "Remove this item?", // en
  "business.items.deleteBody": "It goes from your catalogue. Cards you’ve already sent stay in their chats.", // en
  "business.items.saved": "Item saved", // en
  "business.items.removed": "Item removed", // en
  "business.items.uploading": "Adding photo…", // en
  "business.items.full": "Your catalogue is full ({max} items). Remove one to add another.", // en
  "business.items.photoFailed": "That photo couldn’t be added. Try another one.", // en
  "autoDownload.roaming": "When roaming", // en
  "autoDownload.roamingNote": "What’s ticked downloads by itself while your phone is roaming. Anything else waits for a tap.", // en
  "autoDownload.roamingUnknown": "What’s ticked downloads by itself while your phone is roaming. This device can’t tell when it’s roaming, so on mobile data it follows the mobile data list. The Android app can tell.", // en
  "autoDownload.strangers": "From people who aren’t your contacts", // en
  "autoDownload.strangersOn": "Only when you tap", // en
  "autoDownload.strangersOff": "As the lists above say", // en
  "autoDownload.strangersSwitch": "Only when you tap, from people who aren’t your contacts", // en
  "cleanup.title": "Remove old media from this device", // en
  "cleanup.off": "Off", // en
  "cleanup.30d": "After 30 days", // en
  "cleanup.90d": "After 90 days", // en
  "cleanup.1y": "After 1 year", // en
  "cleanup.offSub": "Media stays on this device until you delete it", // en
  "cleanup.30dSub": "For a phone that’s short on space", // en
  "cleanup.90dSub": "Keeps about the last three months", // en
  "cleanup.1ySub": "Keeps about the last year", // en
  "cleanup.note": "Media this device has kept for longer goes, when Parley opens and once a day. Starred messages, your saved files and chat theme photos keep theirs. Only the copy on this device goes: the message stays, and its media downloads again when you open it.", // en
  "cleanup.pending": "Runs when Parley opens, and once a day after that.", // en
  "cleanup.last_one": "Last run {when}: removed {count} file, freeing {size}.", // en
  "cleanup.last_other": "Last run {when}: removed {count} files, freeing {size}.", // en
  "cleanup.lastNone": "Last run {when}: nothing was old enough to remove.", // en
  "cleanup.done_one": "Removed {count} old file from this device, freeing {size}", // en
  "cleanup.done_other": "Removed {count} old files from this device, freeing {size}", // en
  "cleanup.doneNone": "Nothing on this device is old enough to remove yet", // en
  "manage.legendPhotos": "Photos", // en
  "manage.legendVideos": "Videos", // en
  "manage.legendAudio": "Audio", // en
  "manage.legendDocuments": "Documents", // en
  "manage.legendOtherMedia": "Other media", // en
  "manage.kindValue": "{kind} {size}", // en
  "manage.barKinds": "Storage this browser gives Parley. Media: {kinds}. Other data: {other}. Free: {free}.", // en
  "manage.biggest": "Biggest files", // en
  "manage.biggestSub": "Everything on this device, largest first, with its chat and date", // en
  "manage.rowLabel": "{name}, {place}, {date}, {size}", // en
  "manage.showMore_one": "Show {count} more", // en
  "manage.showMore_other": "Show {count} more", // en
  "manage.dupes": "Duplicates", // en
  "manage.dupesChecking": "Looking for copies…", // en
  "manage.dupesCheckingCount_one": "Comparing {count} file…", // en
  "manage.dupesCheckingCount_other": "Comparing {count} files…", // en
  "manage.dupesNone": "None found", // en
  "manage.dupesFound_one": "{count} extra copy · {size} to free", // en
  "manage.dupesFound_other": "{count} extra copies · {size} to free", // en
  "manage.dupesFree": "{size} to free", // en
  "manage.dupesSub_one": "{count} extra copy of a file kept here", // en
  "manage.dupesSub_other": "{count} extra copies of files kept here", // en
  "manage.dupesAll": "Keep one of each", // en
  "manage.dupesAllBody": "One copy of each file stays on this device. The others leave it: their messages stay, and download again when you open them.", // en
  "manage.copies_one": "{count} copy · {size}", // en
  "manage.copies_other": "{count} copies · {size} each", // en
  "manage.frees": "Frees {size}", // en
  "manage.keep": "Keep", // en
  "manage.keepWhich": "Which copy to keep", // en
  "manage.keepThis": "Keep this copy: {name}, {place}, {date}", // en
  "manage.keepOne": "Keep one, delete the rest", // en
  "manage.dupesEmptyTitle": "No duplicates on this device", // en
  "manage.dupesEmptyText": "When the same file is kept here twice, sent in two chats or sent again, it shows here.", // en
  "manage.dupesNote": "Copies are found by what’s in them, not their names, and only among files that are wholly on this device. The copies you delete stay in their chats and download again when you open them.", // en
  "strict.lineMedia": "Media from strangers waits until you tap it", // en
};
